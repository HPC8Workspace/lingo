"""V0.25 PR B: the review book. Old lists move in, every activity adds to it, 1-3-7 real days, a slip starts again, 60 rows at
most, every row of the game can be asked, no coins, backups, and it fits the screen."""
from playwright.sync_api import sync_playwright
import json, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
KEY = 'lingo-town-homes-v1'
def save(**more):
    return {'name': 'Mali', 'coins': 500, 'stars': 5, 'wear': 100, 'own': [0, 100], 'pal': 0, 'pets': [0], 'auto': False, 'book': list(range(18)),
            'station': {'words': [0, 1, 2], 'stamps': []},
            'growth': {'xp': 9000, 'shown': 20, 'got': {}, 'today': {'day': 0, 'by': {}}, 'open': [1, 9]}, **more}
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    errors = []
    def start(data, size=(390, 805)):
        page = browser.new_page(viewport={'width': size[0], 'height': size[1]}, has_touch=True, reduced_motion='reduce')
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.add_init_script("localStorage.getItem('%s')||localStorage.setItem('%s',%s)" % (KEY, KEY, json.dumps(json.dumps(data))))
        page.goto(url)
        page.wait_for_selector('#world .map')
        return page

    # Old lists: due at once, nothing written by looking, and none lost at the first new slip.
    page = start(save(missed=[2, 7], station={'words': [0, 1, 2], 'stamps': [], 'miss': [14]}))
    p = page.evaluate
    d = page.locator('dialog')
    p('notebook()')
    page.get_by_role('button', name='สมุดทบทวน · ถึงเวลา 3 ข้อ').tap()
    assert p('"learn" in s') is False
    p('bookMiss("g:3")')
    assert p('s.learn.book.map(x=>x[0])') == ['w:2', 'w:7', 'r:14', 'g:3'] and p('bookDue().length') == 3, 'the new one waits a day'

    # One word through three rounds by real taps. Days move by setting the due day back.
    coins = p('s.coins')
    p('s.learn.book=[["w:2",0,realDay()]];bookPage()')
    for round_, wait in ((0, 3), (1, 7), (2, None)):
        page.get_by_role('button', name='ทบทวน 1 ข้อ').tap()
        assert page.locator('.bookText').is_hidden(), 'listening first'
        page.locator('.trailchoice button').nth(p('bookNow.options.indexOf(bookNow.right)')).tap()
        if wait:
            assert p('s.learn.book') == [['w:2', round_ + 1, p(f'dayPlus(realDay(),{wait})')]] and f'อีก {wait} วัน' in d.inner_text()
            p('bookPage()')
            assert 'วันนี้ทบทวนครบแล้ว' in d.inner_text() and f'อีก {wait} วัน' in d.inner_text()
            p('s.learn.book[0][2]=realDay();bookPage()')
    assert p('[s.learn.book,s.missed]') == [[], [7]] and 'ออกจากสมุด' in d.inner_text(), 'it also leaves the old list'
    assert p('s.coins') == coins, 'no coins'
    # A slip starts again tomorrow, even in the last round.
    p('s.learn.book=[["l:0-1-0",2,realDay()]];bookAsk()')
    wrong = p('bookNow.options.findIndex(x=>x!==bookNow.right)')
    for _ in range(2):
        page.locator('.stack button').nth(wrong).tap()
    page.locator('.stack button').nth(1 - wrong).tap()
    assert p('s.learn.book') == [['l:0-1-0', 0, p('dayPlus(realDay(),1)')]] and 'พรุ่งนี้' in d.inner_text()
    assert p('[dayPlus("2027-01-31",1),dayPlus("2027-12-31",3),dayPlus("2028-02-28",1)]') == ['2027-02-01', '2028-01-03', '2028-02-29']
    p('s.learn.book=[["w:2",1,"2099-01-01"]]')
    assert p('bookDue().length') == 1, 'a clock that was wrong does not lock a row away'

    # Every activity writes its row, once, and the row can be asked.
    def ids(js):
        return p('()=>{s.learn={skill:[5,5,5,5],step:[1,1,1,1],fell:["","","",""],book:[]};' + js + ';return s.learn.book.map(x=>x[0])}')
    assert ids('go(1,0);answer("zzz");answer("zzz")') == ['l:0-1-0']
    assert ids('go(1,0);answer("")') == [], 'nothing typed is not a mistake'
    assert ids('go(0,0);run.idx=0;mini();pick((run.target+1)%3)') == ['o:0-' + str(p('run.target'))]
    assert ids('s.done={"0-0":1,"0-1":1,"0-2":1};go(3,0);run.k=1;test();chooseTest(run.opts.findIndex(x=>x!==run.right))') == ['e:0-1']
    assert ids('review();solve((puzzle.right+1)%18)') == ['w:' + str(p('puzzle.right'))]
    assert ids('s.night=false;journey(9);stationTask();stationAnswer(0)') == ['t:0']
    assert ids('journey(9);clockCheck().used.station=2;riderStart();riderReply("zzz");riderReply("zzz")') == ['r:' + str(p('rider.id'))]
    assert ids('journey(10);fairTalk(1);fairReply(1,"zzz")') == ['g:' + str(p('region.season*2+1'))]
    assert ids('loveMissed("3:D2")') == ['f:3:D2']
    p('closePanel();map()')
    # Every row the game can write has a question with its right answer once among the choices.
    every = ([f'w:{i}' for i in range(18)] + [f'l:{a}-{b}-{c}' for a in range(3) for b in range(3) for c in range(2)] + [f'o:{a}-{b}' for a in range(3) for b in range(3)]
             + [f'e:{a}-{b}' for a in range(3) for b in range(2)] + ['t:0', 't:1'] + [f'r:{i}' for i in range(24)] + [f'g:{i}' for i in range(8)] + [f'd:{a}-{b}' for a in range(2) for b in range(2)]
             + ['s:greet:0:1', 's:ask:1:3', 's:order:2:2', 's:price:0:1', 's:order:0:1:2:2', 's:price:1:2:3:1'] + [f'f:{a}:{c}' for a in range(8) for c in ('1a', '1b', '2a', '2b', 'F1', 'D1', 'D2', 'D3')])
    p('s.love??=love()')
    broken = p('''ids=>ids.filter(id=>{const t=bookTask(id);return !bookPattern.test(id)||!t||!t.q||!t.th||!t.ask||!t.hint||t.options.length<2||new Set(t.options).size!==t.options.length||t.options.filter(x=>x===t.right).length!==1})''', every)
    assert broken == [], broken
    silent = p('ids=>ids.filter(id=>{const t=bookTask(id);return t.listen&&!voice[t.q]})', every)
    assert silent == [], silent
    assert p('[bookTask("r:99"),bookTask("g:9"),s.love.adult?0:bookTask("f:0:R1")]') == [None, None, None if not p('s.love.adult') else 0]

    # Sixty at most; the one nearest to leaving goes.
    size = p('ids=>{s.learn.book=ids.slice(0,60).map((id,i)=>[id,i===5?2:0,realDay()]);bookMiss("g:7");return [s.learn.book.length,s.learn.book.some(x=>x[0]===ids[5]),s.learn.book.at(-1)[0]]}', every)
    assert size == [60, False, 'g:7']
    back = p('dailyValidateBackup(JSON.parse(JSON.stringify(s))).learn.book')
    assert back == p('s.learn.book')
    for bad in ('3', '[["x:1",0,"2027-01-01"]]', '[["w:1",3,"2027-01-01"]]', '[["w:1",0,"soon"]]', '[["w:1",0,"2027-01-01"],["w:1",1,"2027-01-01"]]', '["w:1"]', '[["w:<b>",0,"2027-01-01"]]'):
        assert p('(()=>{const o=JSON.parse(JSON.stringify(s));o.learn.book=%s;try{dailyValidateBackup(o);return false}catch{return true}})()' % bad), bad
    p('save()')
    page.reload()
    page.wait_for_selector('#world .map')
    assert p('s.learn.book.length') == 60
    p('quests()')
    assert 'สมุดทบทวน' in d.inner_text()
    page.close()

    for size in ((320, 568), (390, 805), (915, 412)):
        page = start(save(), size)
        for name, rows in (('page', '[["w:2",0,realDay()],["g:1",1,realDay()]]'), ('word', '[["w:2",0,realDay()]]'), ('rider', '[["r:14",0,realDay()]]')):
            page.evaluate("s.learn={skill:[0,0,0,0],step:[0,0,0,0],fell:['','','',''],book:%s};%s" % (rows, 'bookPage()' if name == 'page' else 'bookAsk()'))
            assert page.evaluate('panel.scrollWidth<=panel.clientWidth+1'), (size, name)
            page.wait_for_timeout(250)
            page.screenshot(path=f'/tmp/book_{size[0]}_{name}.png')
        page.close()
    assert not errors, errors
    browser.close()
print('reviewbook ok')
