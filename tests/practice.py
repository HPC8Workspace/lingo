"""V0.25 PR C: today's practice (five questions, paid once a real day, can be finished later, no microphone) and the level
check (six questions, offered once to a new player, can be skipped, sets only the help)."""
from playwright.sync_api import sync_playwright
import json, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
KEY = 'lingo-town-homes-v1'
def save(**more):
    return {'name': 'Mali', 'coins': 100, 'stars': 5, 'wear': 100, 'own': [0, 100], 'pal': 0, 'pets': [0], 'auto': False, 'book': [0, 1, 2, 3],
            'growth': {'xp': 9000, 'shown': 20, 'got': {}, 'today': {'day': 0, 'by': {}}, 'open': [1]}, **more}
NEXT = "(()=>{const day=dayPlus(realDay(),-1);s.clock.day=day;s.clock.used={};if(s.learn?.today)s.learn.today.day=day})()"   # as if yesterday's set were left
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    errors = []
    def start(data, size=(390, 805)):
        page = browser.new_page(viewport={'width': size[0], 'height': size[1]}, has_touch=True, reduced_motion='reduce')
        page.on('pageerror', lambda err: errors.append(str(err)))
        if data:
            page.add_init_script("localStorage.getItem('%s')||localStorage.setItem('%s',%s)" % (KEY, KEY, json.dumps(json.dumps(data))))
        page.goto(url)
        page.wait_for_selector('#world .map')
        return page
    def answer(page, right=True):
        """Answers the question on the screen by real taps and typing."""
        p = page.evaluate
        if p('!!bookNow.build'):
            if p('bookNow.typed'):
                page.locator('#reply').fill(p('bookNow.right').lower().rstrip('.?!') if right else 'no idea')
                page.get_by_role('button', name='ส่งคำตอบ').tap()
            else:
                order = p("(()=>{const left=bookNow.words.map((w,i)=>[w,i]),out=[];for(const w of bookNow.right.split(' ').map(x=>x.replace(/[.,!?]+$/,''))){const k=left.findIndex(x=>x[0]===w);out.push(left.splice(k,1)[0][1])}return out})()")
                for i in order if right else order[::-1]:
                    page.locator('.riderWords button').nth(i).tap()
                page.get_by_role('button', name='ตอบ', exact=True).tap()
        else:
            i = p('bookNow.options.findIndex(o=>(o===bookNow.right)===%s)' % str(right).lower())
            page.locator('.trailchoice button, .stack button.choice').nth(i).tap()

    # ---- 1. The daily set: due rows first, then the lowest skill three times and the others once.
    page = start(save())
    p = page.evaluate
    d = page.locator('dialog')
    assert p("s.learn={skill:[6,2,0,5],step:[1,0,0,1],fell:['','','','']},practicePick().map(x=>'wo'.includes(x[0])||/^e:.-1/.test(x)?1:x[0]==='y'?3:0).sort()") == [0, 1, 1, 1, 3]
    for _ in range(30):
        rows = p('practicePick()')
        assert len(set(rows)) == 5 and p('r=>r.every(id=>bookTask(id)&&bookPattern.test(id))', rows), rows
    assert p("(()=>{s.learn.book=[['g:1',0,realDay()],['g:2',1,dayPlus(realDay(),2)],['l:0-0-1',0,dayPlus(realDay(),-3)]];return practicePick()})()")[:2] == ['l:0-0-1', 'g:1'], 'oldest first'
    assert all('g:2' not in p('practicePick()') for _ in range(20)), 'a row that waits for its day is left alone'
    assert p("(()=>{s.learn.book=Array.from({length:9},(_,i)=>['r:'+i,0,realDay()]);return practicePick().every(x=>x[0]==='r')})()")
    # A beginner with an empty word book still gets five, from the first lessons only.
    assert p("(()=>{const b=s.book;s.book=[];s.learn.book=[];const r=Array.from({length:20},()=>practicePick());s.book=b;return r.every(x=>x.length===5&&!x.some(id=>/^(w|e|r|l:[12])/.test(id)))})()")
    p("delete s.learn;save();quests()")

    # By hand: the set, a slip on the second, a break with a reload after the third, the rest, one reward.
    d.get_by_role('button', name='ฝึกวันนี้').tap()
    page.get_by_role('button', name='เริ่มฝึก').tap()
    rows = p('s.learn.today.rows')
    for n in range(5):
        assert f'{n + 1}/5' in d.inner_text() and 'ไมค์' not in d.inner_text()
        assert page.get_by_role('button', name='พูดตอบ').count() == 0
        if n == 1:
            answer(page, False)
            assert p('bookNow.slip') and page.locator('#warning').inner_text()
        answer(page)
        assert p('s.coins') == (115 if n == 4 else 100), n
        if n == 2:
            page.reload()
            page.wait_for_selector('#world .map')
            assert p('s.learn.today.rows') == rows
            p('practicePage()')
            assert page.locator('.practiceDots .on').count() == 3
            page.get_by_role('button', name='ทำต่อจากข้อ 4').tap()
        elif n < 4:
            page.get_by_role('button', name='ข้อต่อไป').tap()
    assert 'ฝึกครบ 5 ข้อของวันนี้' in d.inner_text() and p('s.growth.today.by.practice') == 1
    assert p('s.learn.book.map(x=>x[0])') == [rows[1]], 'the slip went to the book'
    p('practicePage()')
    assert page.locator('.practiceDots .on').count() == 5
    xp = p('s.growth.xp')
    page.get_by_role('button', name='ฝึกอีกชุด').tap()
    for n in range(5):
        answer(page)
        if n < 4:
            page.get_by_role('button', name='ข้อต่อไป').tap()
    assert p('[s.coins,s.growth.xp]') == [115, xp], 'a second set pays nothing'
    # Midnight in the middle of a set: no crash, a new set, a new reward.
    p('practiceStart()')
    p(NEXT)
    answer(page)
    assert 'เริ่มฝึก' in d.inner_text() and p('practiceSet()') is None and p("quotaLeft('practice')") == 1
    # A row asked in the book and in the practice on one day moves one round only.
    assert p("(()=>{s.learn.book=[['g:1',0,realDay()]];bookPass('g:1');bookPass('g:1');return s.learn.book[0][1]})()") == 1

    # ---- 2. Sentences to build: order at the first stages, typing for a good typist, and help after two slips.
    p("s.learn={skill:[9,9,0,9],step:[2,2,0,2],fell:['','','',''],book:[],today:{day:realDay(),rows:['y:5','y:1','g:0','g:1','g:2'],at:0}};practiceStart()")
    assert p('bookNow.typed') and 'Duck' not in d.inner_text() and 'duck' not in d.inner_text()
    answer(page, False)
    assert p('bookNow.typed')
    answer(page, False)
    assert p('bookNow.typed') is False and 'ลองเรียงจากคำเหล่านี้' in page.locator('#warning').inner_text()
    answer(page)
    assert p('[s.learn.skill,s.learn.book.length]') == [[9, 9, 0, 8], 1]
    page.get_by_role('button', name='ข้อต่อไป').tap()
    answer(page)
    assert p('s.learn.skill[3]') == 9
    for i in range(35):
        assert p('i=>{const t=bookTask("y:"+i);return !!t&&!!voice[t.q]&&equal(t.right.split(" ").map(w=>w.replace(/[.,!?]+$/,"")).join(" "),t.right)}', i), i
    assert p('bookTask("y:35")') is None
    p('closePanel()')

    # ---- 3. Backups.
    good = p('(()=>{s.learn.today={day:realDay(),rows:["y:5","w:1","g:0","g:1","g:2"],at:3};return dailyValidateBackup(JSON.parse(JSON.stringify(s))).learn.today})()')
    assert good['at'] == 3 and good['rows'][0] == 'y:5'
    for bad in ('null', '{day:"x",rows:[],at:0}', '{day:"2027-01-01",rows:["q:1"],at:0}', '{day:"2027-01-01",rows:["w:1"],at:2}', '{day:"2027-01-01",rows:["w:1","w:2","w:3","g:1","g:2","g:3"],at:0}'):
        assert p('(()=>{const o=JSON.parse(JSON.stringify(s));o.learn.today=%s;try{dailyValidateBackup(o);return false}catch{return true}})()' % bad), bad
    page.close()

    # ---- 4. The level check. Every row of it can be asked.
    page = start(save(learn={'skill': [5, 5, 7, 5], 'step': [1, 1, 1, 1], 'fell': ['', '', '', '']}, skills=[3, 3, 3, 3]))
    p = page.evaluate
    d = page.locator('dialog')
    assert not p('panel.open'), 'an old save is not asked'
    assert p('testRows.flatMap(r=>r[1]).every(id=>!!bookTask(id))')
    def check(marks):
        p('testOffer(true)')
        page.get_by_role('button', name='เริ่มวัดระดับ').tap()
        for n, ok in enumerate(marks):
            assert f'{n + 1}/6' in d.inner_text() and 'ดูคำแปล' not in d.inner_text() and 'ดูข้อความ' not in d.inner_text()
            if p('bookNow.listen&&!bookNow.build'):
                assert p('bookNow.q') not in d.inner_text(), 'the text stays hidden'
            if ok is None:
                page.get_by_role('button', name='ไม่แน่ใจ ข้ามข้อนี้').tap()
            else:
                answer(page, bool(ok))
        return p('[s.learn.skill,s.learn.step]')
    before = p('[s.coins,s.growth.xp,s.skills]')
    assert check([1, 1, 1, 1, 1, 1]) == [[8, 8, 7, 8], [2, 2, 1, 2]] and p('rank()') == 2
    assert check([1, 1, 1, 0, 0, 0]) == [[4, 4, 7, 4], [1, 1, 1, 1]] and p('rank()') == 1
    assert check([0, 1, None, None, 1, None]) == [[0, 8, 7, 0], [0, 2, 1, 0]] and p('[rank(),rank(1)]') == [0, 2]
    assert p('[s.coins,s.growth.xp,s.skills]') == before and p('"book" in s.learn') is False, 'no reward, no count, nothing in the book'
    # Leaving in the middle changes nothing.
    p('testOffer(true);testStart();closePanel()')
    assert p('s.learn.step') == [0, 2, 1, 0]
    p('s.mode=0')
    check([1, 1, 1, 1, 1, 1])
    assert 'ตั้งระดับการฝึกเอง' in d.inner_text() and p('rank()') == 0
    page.close()

    # ---- 5. A new player: offered right after the start screen, once.
    page = start(None)
    p = page.evaluate
    page.fill('#startName', 'Nok')
    page.get_by_role('button', name='เข้าเกม').tap()
    page.get_by_role('button', name='ข้าม เริ่มเล่นเลย').tap()
    assert p('[panel.open,s.ready,"learn" in s]') == [False, True, False]
    page.reload()
    page.wait_for_selector('#world .map')
    page.wait_for_timeout(400)
    assert not p('panel.open'), 'not offered again'
    p('profile()')
    page.get_by_role('button', name='วัดระดับใหม่').tap()
    assert page.get_by_role('button', name='เริ่มวัดระดับ').is_visible()
    page.close()

    # ---- 6. It fits the screen.
    for size in ((320, 568), (390, 805), (915, 412)):
        page = start(save(), size)
        p = page.evaluate
        for name, js in (('page', 'practicePage()'), ('build', 's.learn={skill:[0,0,0,0],step:[0,0,0,0],fell:["","","",""],today:{day:realDay(),rows:["y:5"],at:0}};practiceAsk();askWord(0);askWord(3)'),
                         ('offer', 'testOffer()'), ('typed', 'testStart();testNow.at=5;testAsk()'), ('result', 'testStart();testNow.at=5;testNow.got=[2,1,0,0];testAsk();testMark(true)')):
            p(js)
            assert p('panel.scrollWidth<=panel.clientWidth+1'), (size, name)
            page.wait_for_timeout(250)
            page.screenshot(path=f'/tmp/pr_{size[0]}_{name}.png')
        page.close()
    assert not errors, errors
    browser.close()
print('practice ok')
