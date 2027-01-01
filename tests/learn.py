"""V0.25 PR A: four skills with a level each. Old saves keep their help, every activity reports once per question, one skill
does not pull another down, steps are steady, the setting wins, rewards are unchanged, backups."""
from playwright.sync_api import sync_playwright
import json, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
KEY = 'lingo-town-homes-v1'
def save(**more):
    return {'name': 'Mali', 'coins': 500, 'stars': 5, 'wear': 100, 'own': [0, 100], 'pal': 0, 'pets': [0], 'auto': False, 'book': [0, 1, 2, 3, 6, 7, 8],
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

    # Old saves: the same help as before for every old score, and opening the game writes nothing new.
    page = start(save())
    p = page.evaluate
    for ability in range(12):
        want = min(2, ability // 4)
        assert p('a=>{s.ability=a;delete s.learn;return [rank(),rank(1),"learn" in s]}', ability) == [want, want, False], ability
    assert p('s.mode=0,s.ability=10,[rank(),rank(1)]') == [0, 0] and p('s.mode=2,s.ability=0,[rank(),rank(1)]') == [2, 2], 'the setting wins'
    p('s.mode=-1;s.ability=0;delete s.learn')

    # Steps: up one past the start, down two below it, one step down a real day.
    up = p('(()=>{const out=[];for(let i=0;i<10;i++){practised(0,true);out.push(s.learn.step[0])}return out})()')
    assert up == [0, 0, 0, 0, 1, 1, 1, 1, 2, 2], up
    down = p('(()=>{const out=[];for(let i=0;i<10;i++){practised(0,false);out.push(s.learn.step[0])}return out})()')
    assert down == [2, 2, 2, 1, 1, 1, 1, 1, 1, 1], down
    p("s.learn.fell[0]='2001-01-01';practised(0,false)")
    assert p('s.learn.step[0]') == 0 and p('s.learn.skill') == [0, 0, 0, 0], 'the next real day'
    # Listening down, the others stay; choices only go away for a good typist.
    p('s.learn={skill:[9,9,0,9],step:[2,2,0,2],fell:["","","",""]}')
    assert p('rank()') == 2
    p('for(let i=0;i<9;i++)practised(1,false)')
    assert p('[rank(),rank(1),s.learn.skill]') == [2, 1, [9, 0, 0, 9]]
    assert p('(s.learn.step=[2,2,0,0],rank())') == 1 and p('(s.learn.step=[0,2,0,2],rank())') == 0
    # A microphone that misheard does not count.
    p('s.learn={skill:[5,5,5,5],step:[1,1,1,1],fell:["","","",""]};learnAnswer("voice",false,2)')
    assert p('s.learn.skill') == [5, 5, 5, 5]

    # Each activity: one report per question, for the right skill. clean=first try, slip=after a wrong answer.
    base = 's.learn={skill:[5,5,5,5],step:[1,1,1,1],fell:["","","",""]};'
    def change(js):
        return p('()=>{' + base + js + ';return s.learn.skill.map(n=>n-5)}')
    assert change('go(0,0);answer(run.opts.find(o=>o===run.line[2]),true)') == [1, 0, 0, 0], 'lesson, chosen'
    assert change('go(0,0);answer(run.line[2])') == [0, 0, 0, 1], 'lesson, typed'
    assert change('go(0,0);answer("zzz");answer("zzz");answer(run.line[2])') == [0, 0, 0, -1], 'two slips are one question'
    assert change('go(0,0);run.idx=0;mini();pick(run.target)') == [0, 1, 0, 0], 'listening game'
    assert change('go(0,0);run.idx=0;mini();pick((run.target+1)%3);pick(run.target)') == [0, -1, 0, 0]
    assert change('review();solve(puzzle.right)') == [0, 1, 0, 0], 'word review'
    assert change('journey(9);stationTask();stationAnswer(0);stationAnswer(stationTasks[Number(s.night)][2])') == [-1, 0, 0, 0], 'station task'
    job = 'journey(9);clockCheck().used.station=1;riderStart();'
    assert change(job + 'riderReply(rider.line.right,"choice")') == [1, 0, 0, 0]
    assert change(job + 'riderReply(rider.line.right,"order")') == [0, 0, 0, 1]
    assert change(job + 'riderReply("zzz");riderReply(rider.line.right)') == [0, 0, 0, -1]
    assert change(job + 'run.spoken=rider.line.right;riderReply(rider.line.right)') == [0, 0, 1, 0]
    assert change('journey(10);fairTalk(0);fairReply(0,fairTalks[region.season][0][3])') == [1, 0, 0, 0], 'festival guest'
    love = 'loveTask=loveTurn(["Hi","","Hello there","","Bye","hello"],()=>{});'
    assert change(love + 'loveReply("Hello there","order")') == [0, 0, 0, 1], 'friend, words in order'
    assert change(love + 'loveReply("hello")') == [0, 0, 0, 1]
    assert change('benTask={right:"Two",parts:[],hint:"",locked:false,done(){},choices:[]};run={miss:0};journey(5);benReply("Two","choice")') == [1, 0, 0, 0], 'the shop of Ben'
    # Exercises at any help pay the same.
    pay = [p('m=>{s.mode=m;s.station={words:[0,1,2],stamps:[]};journey(9);clockCheck().used.station=0;const c=s.coins;riderStart();if(rider.step==="pick"){rider.place=rider.line.place;rider.n=rider.line.n;riderGive()}riderReply(rider.line.right);return s.coins-c}', m) for m in range(3)]
    assert pay == [8, 8, 8], pay
    p('s.mode=-1;closePanel()')

    # Profile: four bars, one suggestion, speaking only for who has tried the microphone.
    p('s.skills=[3,2,0,1];s.learn={skill:[9,2,0,6],step:[2,0,0,1],fell:["","","",""]};profile()')
    bars = p("[...document.querySelectorAll('.skillGrid .progress')].map(e=>[e.offsetWidth,e.firstChild.getBoundingClientRect().width/e.offsetWidth])")
    assert all(w > 90 for w, _ in bars) and [round(n, 1) for _, n in bars] == [.9, .2, 0, .6], bars
    text = page.locator('dialog').inner_text()
    assert page.locator('.skillGrid .card').count() == 4 and 'แนะนำ: ฝึกฟัง' in text and 'ยังไม่ได้ลอง' in text, text
    assert p('(s.skills[2]=1,weakSkill())') == 2 and p('(s.learn.step=[2,2,2,2],weakSkill())') == -1
    p('profile()')
    assert 'คล่องทุกทักษะแล้ว' in page.locator('dialog').inner_text()

    # Backups and reload.
    p('s.learn={skill:[9,2,0,6],step:[2,0,0,1],fell:["2027-01-01","","",""]};save()')
    assert p('dailyValidateBackup(JSON.parse(JSON.stringify(s))).learn') == {'skill': [9, 2, 0, 6], 'step': [2, 0, 0, 1], 'fell': ['2027-01-01', '', '', '']}
    assert p('(()=>{const o=JSON.parse(JSON.stringify(s));delete o.learn;return "learn" in dailyValidateBackup(o)})()') is False
    for bad in ('null', '{}', '{skill:[1,2,3],step:[0,0,0,0],fell:["","","",""]}', '{skill:[11,0,0,0],step:[0,0,0,0],fell:["","","",""]}', '{skill:[1,0,0,0],step:[3,0,0,0],fell:["","","",""]}', '{skill:[1,0,0,0],step:[0,0,0,0],fell:["x","","",""]}'):
        assert p('(()=>{const o=JSON.parse(JSON.stringify(s));o.learn=%s;try{dailyValidateBackup(o);return false}catch{return true}})()' % bad), bad
    page.reload()
    page.wait_for_selector('#world .map')
    assert p('s.learn.skill') == [9, 2, 0, 6]
    page.close()
    for size in ((320, 568), (390, 805), (915, 412)):
        page = start(save(), size)
        page.evaluate('s.skills=[12,5,0,7];s.learn={skill:[9,4,0,6],step:[2,0,0,1],fell:["","","",""]};profile();$(".skillGrid").scrollIntoView()')
        assert page.evaluate('panel.scrollWidth<=panel.clientWidth+1'), size
        page.screenshot(path=f'/tmp/prof{size[0]}.png')
        page.close()
    assert not errors, errors
    browser.close()
print('learn ok')
