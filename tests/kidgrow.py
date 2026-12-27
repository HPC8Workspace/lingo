"""V0.23 PR D: growing up once, teaching the words of the player's book, stories and tidying, the second child, never a third,
the rooms, the child's voice, and the real days it all takes when somebody plays every day. Needs the normal build at the URL."""
from playwright.sync_api import sync_playwright
import json, sys
from pathlib import Path
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
root = Path(__file__).resolve().parent.parent
KEY = 'lingo-town-homes-v1'
answer = "loveReply(loveTask.right,loveTask.level===0?'choice':loveTask.level===1?'order':undefined)"
tomorrow = 's.clock.day="2001-01-01";s.clock.used={}'
BABY = {'name': 'Lily', 'sex': 'f', 'hair': 3, 'tone': 2, 'care': 9, 'day': 4, 'words': []}
BIG = {**BABY, 'care': 10}
BOY = {**BIG, 'name': 'Max', 'sex': 'm', 'hair': 0, 'day': 5}
PAID = {'xp': 500, 'shown': 1, 'got': {'grow0': 1, 'grow1': 1}, 'today': {'day': '', 'by': {}}, 'open': []}


def married(d=4, family=None, **more):
    one = lambda n: [n if i == d else 0 for i in range(8)]
    return {'name': 'Mali', 'coins': 100, 'own': [0], 'auto': False, 'mode': 0, 'house': 1, 'book': [0, 1, 2, 5, 6], 'daily': {'day': 5, 'period': 0, 'friend': [0, 0], 'quests': [0, 0], 'gifts': [0, 0], 'bag': [], 'memories': [0, 0], 'words': []},
            'love': {'adult': True, 'path': one(2), 'hearts': one(5), 'warm': one(0), 'talks': one(30), 'chap': one(2), 'end': one(2), 'partner': d, 'tie': 15, 'prep': 3, 'ring': 1, 'wed': 3, 'review': []},
            'family': {'home': True, 'pts': 0, 'room': True, 'stork': '', 'kids': [], **(family or {})}, **more}


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    errors = []

    def open_page(data, size=(390, 805)):
        page = browser.new_page(viewport={'width': size[0], 'height': size[1]}, has_touch=True, reduced_motion='reduce')
        page.on('pageerror', lambda err: errors.append(str(err)) or print(err))
        page.add_init_script("if(!localStorage.getItem('%s'))localStorage.setItem('%s',%s)" % (KEY, KEY, json.dumps(json.dumps(data))))
        page.goto(url)
        page.wait_for_selector('#world')
        return page

    text = lambda page: page.locator('dialog').inner_text()
    bad_backup = 't=>{try{dailyValidateBackup(t);return false}catch{return true}}'

    # ---- 1. The sentences are the ones of the file; every row can be answered, its wrong choice is wrong, no name is in one.
    page = open_page(married(family={'kids': [BABY]}))
    p = page.evaluate
    doc = (root / 'docs/v0.23-lines.md').read_text(encoding='utf8')
    rows = p('Object.values(toddlerCare).flat().flatMap(x=>x.rows)')
    assert len(rows) == 14
    for en, th in p('[...childHello.flat(),...Object.values(childGrow),teachAsk,teachAgain.slice(2,4),...words.map((_,j)=>teachLine(j)),...Object.values(toddlerCare).flat().flatMap(x=>[x.open,x.end].filter(Boolean))]') + [r[:2] for r in rows] + [r[2:4] for r in rows]:
        assert f'| {en} | {th} |' in doc, en
    for row in rows + [p('teachAgain')]:
        assert p('r=>loveMatch(r[5],r[2])&&!loveMatch(r[5],r[4])&&!!loveOdd[r[4]]', row), row
    assert p('words.every((w,j)=>loveMatch(w[0],teachLine(j)[0])&&words.every((x,n)=>n===j||!loveMatch(w[0],teachLine(n)[0])))')
    assert p('teachLine(6)[0]') == 'This is an umbrella.'

    # ---- 2. The tenth point makes a toddler, once: 40 XP, the little party, and it stays so.
    xp = p('s.growth.xp')
    p("kidStart(0,'milk')")
    p(answer)
    p(answer)
    page.wait_for_function('!!kidScene&&panel.open')
    assert p('[s.family.kids[0].care,s.growth.got.grow0,s.growth.xp]') == [10, 1, xp + 45]
    assert 'Look who can walk now!' in text(page) and p('speakAs') == ''
    page.get_by_role('button', name='ดูสิ').click()
    page.wait_for_selector('.loveBox:not([inert])')
    assert "I'm big now!" in text(page) and '+40 XP' in text(page) and p('speakAs') == 'kid:'
    page.get_by_role('button', name='กอด Lily').click()
    assert 'สอนพูด' in text(page) and p('[s.growth.xp,speakAs]') == [xp + 45, 'kid:']
    p('kidPage(0);kidPage(0)')
    assert p('[kidScene,s.growth.xp]') == [None, xp + 45]
    for act in ('milk', 'sleep', 'peek'):
        p(f"kidScene=null;kidStart(0,'{act}')")
        assert p('[kidScene,s.family.kids[0].care]') == [None, 10], 'the activities of a baby are over'
    # Closed right after the last point (or a save of 0.23.0-c): the party comes with the next visit, once.
    p('closePanel();s.growth.got={};kidPage(0)')
    page.wait_for_function('!!kidScene&&panel.open')
    p('closePanel()')
    page.reload()
    page.wait_for_selector('#world')
    p('kidPage(0)')
    assert 'สอนพูด' in text(page) and p('s.growth.got.grow0') == 1
    page.close()

    # ---- 3. Teaching: a word answered wrong before comes first, then new ones, only from the player's book.
    page = open_page(married(family={'kids': [BIG]}, growth=PAID, missed=[5, 9]))
    p = page.evaluate
    p('kidPage(0)')
    page.get_by_role('button', name='สอนพูด').click()
    assert "What's this?" in text(page) and p('loveTask.right') == 'This is a duck.'
    page.locator('.loveChoice').filter(has_text='This is a duck.').click()
    page.wait_for_selector('.loveBox:not([inert])')
    assert 'Duck!' in text(page) and p('[current,speakAs,s.missed,s.family.kids[0].words]') == ['duck', 'kid:', [9], []]
    page.locator('.loveChoice').filter(has_text='Good job!').click()
    assert 'พูดคำว่า duck ได้แล้ว' in text(page) and p('s.family.kids[0].words') == [5] and p('current===words[5][2]&&!!voice[current]')
    taught = [5]
    for _ in range(4):
        p("kidStart(0,'teach')")
        j = p('words.findIndex(w=>teachLine(words.indexOf(w))[0]===loveTask.right)')
        assert j in (0, 1, 2, 6) and j not in taught
        p("loveReply(loveTask.choices.find(c=>c[0]!==loveTask.right)[0],'choice')")       # a mistake first
        assert p('s.missed') == [9], 'only noted when the turn ends'
        p(answer)
        assert p('s.missed') == [9, j]
        p(answer)
        taught.append(j)
        p(f's.missed=[9]')
    assert p('s.family.kids[0].words') == taught and 'พูดได้ 5/18' in text(page)
    p("kidStart(0,'teach')")
    assert p('words.findIndex(w=>teachLine(words.indexOf(w))[0]===loveTask.right)') in taught
    p('closePanel()')
    p('kidPage(0)')
    page.locator('.kidAlbum summary').click()
    assert page.locator('.kidWords .card').count() == 5
    p("s.book=[];kidStart(0,'teach')")
    assert 'ยังไม่มีคำ' in text(page)
    p('s.book=[...words.keys()]')
    for mode in (0, 1, 2):                             # all 18 words in each way of answering
        p(f's.mode={mode};s.family.kids[0].words=[]')
        for _ in range(18):
            p("kidStart(0,'teach')")
            p(answer)
            p(answer)
        assert p('s.family.kids[0].words.length') == 18, mode

    # ---- 4. Stories and tidying in the three ways; the player reads, the child asks. Two times 5 XP a real day, no more.
    p(tomorrow + ';s.growth.today={day:"",by:{}}')
    xp = p('s.growth.xp')
    for mode in (0, 1, 2):
        p(f's.mode={mode}')
        for act, sets in (('story', 4), ('tidy', 3)):
            seen = set()
            for _ in range(sets):
                p(f"kidStart(0,'{act}')")
                if act == 'story':
                    assert p('speakAs===playerVoice()')
                    page.get_by_role('button', name='อ่านต่อ').click()
                seen.add(p('current'))
                assert p('speakAs') == 'kid:'
                p(answer)
                p(answer)
                assert 'กลับไปหา Lily' in text(page) and p('speakAs') == 'kid:'
            assert len(seen) == sets, (act, seen)
    assert p('s.growth.xp') == xp + 10 and p('s.family.kids[0].care') == 10
    p('for(let i=0;i<40;i++){s.clock.day="2001-01-01";clockCheck();sleepNight(false)}')
    assert p('[s.family.kids[0].care,s.family.kids[0].words.length]') == [10, 18]

    # ---- 5. The child's voice is the woman's clip played higher at the same pace; everybody else is as before.
    played = p('''()=>{const log=[],real=clipPlay,web=audio.play;clipPlay=(u,r,x)=>{log.push([u===voice.duck,r,x])};audio.play=()=>{log.push(['web',audio.playbackRate]);return Promise.resolve()}
      speakAs='kid:';play('duck');play('duck',true);speakAs='';play('duck');speakAs='joe:';play('duck');clipPlay=real;audio.play=web;speakAs='';return log}''')
    assert played == [[True, 1, 1.18], [True, .73, 1.18], ['web', 1], ['web', 1]], played
    made = p('''async()=>{ctx??=new AudioContext();const len=async(r,x)=>{const b=await clipBuffer(voice.duck,r/x);return b.duration/x};return [await len(1,1),await len(1,kidPitch)]}''')
    assert abs(made[0] - made[1]) < .08, made

    # ---- 6. The second child: seven new points after the first is a toddler, its own words of the talk, another name.
    p(tomorrow + ';s.mode=0;loveTalk(4)')
    p(answer)
    assert '+1 ครอบครัว' in text(page) and p('s.family.pts') == 1
    p('s.family.pts=7;storkTalk()')
    assert 'Would you like to have another child?' in text(page)
    p(answer)
    p(answer)
    p('kidScene.next()')
    assert p('loveTask.right') == 'Please bring us another little one.'
    p(answer)
    p('kidScene.next()')
    p('s.family.stork="2001-01-01";storkArrive();kidScene.next()')
    p(answer)
    p("kidDraft.name='lily';kidNamed(new Event('submit'))")
    assert 'ชื่อนี้แล้ว' in page.locator('#kidWarn').inner_text()
    p("kidPick('sex','m');kidDraft.name='Max';kidNamed(new Event('submit'));kidBorn()")
    assert p('s.family.kids.map(k=>[k.name,k.care])') == [['Lily', 10], ['Max', 0]] and p('s.growth.got.kid1') == 1
    for i in (0, 1):                                   # each has its own point of the day
        assert p(f'kidFree({i})')
        p(f"kidStart({i},'{'story' if i == 0 else 'peek'}');if(!loveTask)kidScene.next()")
        p(answer)
        p(answer)
        assert not p(f'kidFree({i})')
    assert p('s.family.kids[1].care') == 1

    # ---- 7. Never a third: not by points, not by the letter, not after parting and marrying again.
    p('s.family.kids[1].care=10;s.growth.got.grow1=1;s.family.pts=7')
    for _ in range(2):
        assert not p('familyGrows()||storkOpen()||storkHere()')
        p('storkTalk();storkSend();s.family.stork="2001-01-01"')
        assert not p('storkHere()')
        p('storkArrive();kidDraft={sex:"f",hair:0,tone:0,name:"Rosie"};kidBorn();s.family.stork="";s.family.pts=0')
        assert p('s.family.kids.length') == 2
        p(tomorrow + ';loveTalk(4)')
        p(answer)
        assert p('s.family.pts') == 0
        p('loveLeave(4)')
        assert 'ลูกอยู่กับคุณเหมือนเดิม' in text(page)
        p('loveLeave(4,1)')
        assert p('[s.family.kids.length,s.family.room,s.family.home]') == [2, True, False]
        p('Object.assign(s.love,{partner:4,tie:15,prep:3,wed:dailyState().day-1});moveIn(4)')
        p(answer)
        p('moveInDone()')
    p('familyPage()')
    assert text(page).count('เด็กเล็ก') == 2
    saved = p('JSON.parse(JSON.stringify(s))')
    back = p('t=>{const r=dailyValidateBackup(t);return [r.family,r.growth.got]}', saved)
    assert back == [saved['family'], saved['growth']['got']]
    assert p(bad_backup, {**saved, 'growth': {**saved['growth'], 'got': {'grow2': 1}}}) and p(bad_backup, {**saved, 'growth': {**saved['growth'], 'got': {'kid2': 1}}})
    page.close()

    # ---- 8. Rooms: toddlers in the living room in the morning, else in the nursery; a baby always there. Nobody covers the face
    # of another, a star, the door or a button.
    for size in ((360, 640), (412, 915), (915, 412), (740, 360), (1280, 800)):
        page = open_page(married(house=2, growth=PAID), size)
        p = page.evaluate
        for family, morning in (([BIG], (1, 0)), ([BIG, BOY], (2, 0)), ([BIG, {**BOY, 'care': 2}], (1, 1))):
            p('k=>{s.family.kids=k}', family)
            for period in (0, 1, 2):
                p(f'dailyState().period={period}')
                want = morning if period == 0 else (0, len(family))
                for room, count in ((0, want[0]), (3, want[1]), (1, 0), (2, 0)):
                    for slots in ([], [1], [1, 2], [0, 1, 2, 3]) if room in (0, 3) and count else ([],):
                        p('''([room,slots])=>{const solid=decorItems.map((x,i)=>i).filter(i=>!decorItems[i].flat);homeDecor().rooms[room]=slots.map((slot,k)=>({item:solid[k],slot,flip:false}));enterHouse(2,room)}''', [room, slots])
                        assert page.locator('.roomKid').count() == count, (size, period, room, slots)
                        bad = p('''()=>{const r=e=>e.getBoundingClientRect(),bad=[],all=[...document.querySelectorAll('.roomKid,.roomSpouse')].map(e=>[e,r(e)])
                          const hit=(a,b,m)=>b.left<a.right-m&&b.right>a.left+m&&b.top<a.bottom-m&&b.bottom>a.top+m
                          for(const [e,me] of all){
                           if(e.matches('.roomKid'))document.querySelectorAll('.homeStar,.frontDoor,.houseBar button,.houseCloset,.houseDecor,.roomTabs').forEach(x=>{if(r(x).width&&hit(me,r(x),6))bad.push(e.className+' on '+x.className)})
                           if(me.width<44||me.height<44)bad.push('small')
                           const w=me.width*.18;for(const [o,you] of all)if(o!==e&&hit({left:me.left+w,right:me.right-w,top:me.top,bottom:me.top+me.height*.5},{left:you.left+you.width*.18,right:you.right-you.width*.18,top:you.top,bottom:you.bottom},2))bad.push(o.className+' on the face of '+e.className)
                          }return bad}''')
                        assert not bad, (size, period, room, slots, len(family), bad)
                        p('r=>{homeDecor().rooms[r]=[]}', room)
        p('dailyState().period=0;enterHouse(2,0)')
        page.locator('.roomKid').first.click()
        page.wait_for_selector('dialog[open]')
        assert 'Lily' in text(page)
        page.close()

    # Every window of the family fits a small screen, also with the longest names.
    LONG = 'Maximilianna'
    for size in ((320, 640), (360, 640), (740, 360)):
        page = open_page(married(name=LONG, growth=PAID, coins=2000), size)
        p = page.evaluate
        one_big, both = [{**BIG, 'name': LONG, 'words': list(range(18))}], [{**BIG, 'name': LONG}, {**BOY, 'name': 'Wilhelminaaa', 'care': 4}]
        views = [('s.family.kids=[];s.family.pts=7', ['spouseTalk()', 'meet(4)', 'familyPage()', 'storkTalk()', answer, answer, 'kidScene.next()', answer, 'kidScene.next()']),
                 ('s.family.stork="2001-01-01"', ['morningCard()', 'meet(4)', 'storkArrive()', 'kidScene.next()', answer, f"kidDraft.name='{LONG}';kidForm()", 'kidNamed(new Event("submit"))', 'kidBorn()']),
                 (f's.family.stork="";s.family.kids={json.dumps(one_big)}', ['kidPage(0);$(".kidAlbum").open=true', "kidStart(0,'teach')", "s.mode=1;kidStart(0,'story');kidScene.next()", "s.mode=2;kidStart(0,'tidy')", 'kidRename(0)', 'familyPage()', 'social()']),
                 (f's.mode=0;s.family.kids={json.dumps(both)}', ['familyPage()', 'kidPage(1)', "kidStart(1,'sleep')", 'morningCard()', 'spouseTalk()', 'meet(4)', 'loveLeave(4)', 'housePlans()']),
                 ('s.family.kids=[];s.family.room=false;s.growth.xp=9999', ['housePlans()', 'nurseryAsk()'])]
        for setup, steps in views:
            p(setup)
            for step in steps:
                p(step)
                wide = p('[panel.open,panel.scrollWidth-panel.clientWidth,innerWidth-document.documentElement.scrollWidth]')
                assert wide[0] and wide[1] <= 1 and wide[2] >= 0, (size, setup[:40], step[:60], wide)
        page.close()

    # ---- 9. Played for real, day by day from the wedding: the table of docs/v0.23-plan.md 2.5.
    print('played          moved in  letter  child 1  toddler 1  child 2  toddler 2')
    for label, skip, want in (('every day', lambda n: False, [31, 37, 38, 47, 54, 63]), ('3 days of 4', lambda n: n % 4 == 0, None), ('every 2nd day', lambda n: n % 2 == 0, None)):
        page = open_page(married(family={'home': False}, daily={**married()['daily'], 'day': 3}))
        p = page.evaluate
        got, played = {}, 0
        for day in range(31, 31 + 80):
            p('n=>{const real=Date.real??=Date.now;Date.now=()=>real.call(Date)+n*864e5;clockCheck();sleepNight(false)}', day)       # the device date goes on
            if skip(day - 30):
                continue
            played += 1
            if p('moveInOpen(4)'):
                p('moveIn(4)')
                p(answer)
                p('moveInDone()')
                got['in'] = day
            if p('storkHere()'):
                p('storkArrive();kidScene.next()')
                p(answer)
                p(f"kidDraft.name=['Lily','Max'][kids().length];kidNamed(new Event('submit'));kidBorn()")
                got[f"child{p('kids().length')}"] = day
            for i in range(p('kids().length')):
                p(f"closePanel();kidStart({i},kidBig(kids()[{i}])?'tidy':'peek')")
                p(answer)
                p(answer)
                if p(f'kidBig(kids()[{i}])') and f'big{i + 1}' not in got:
                    got[f'big{i + 1}'] = day
                    page.wait_for_function('!sceneNow&&!!kidScene')
            p('loveTalk(4)')
            p(answer)
            if p('storkOpen()'):
                p('storkTalk()')
                p(answer)
                p(answer)
                p('kidScene.next()')
                p(answer)
                p('kidScene.next()')
                got.setdefault('letter', day)
            if 'big2' in got:
                break
        line = [got[k] for k in ('in', 'letter', 'child1', 'big1', 'child2', 'big2')]
        print(f'{label:15}' + ''.join(f'{n:9}' for n in line), ' played', played)
        assert want is None or line == want
        assert played == 33 or want is None and played in (33, 34)
        page.close()

    assert not errors, errors
    browser.close()
print('kidgrow ok')
