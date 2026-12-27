"""V0.23 PR C: the family talk and "not ready", the letter, the stork on the next real day, naming the child, today's care,
parting, old saves and the backup file. Needs the normal build served at the URL."""
from playwright.sync_api import sync_playwright
import json, sys
from pathlib import Path
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
root = Path(__file__).resolve().parent.parent
KEY = 'lingo-town-homes-v1'
answer = "loveReply(loveTask.right,loveTask.level===0?'choice':loveTask.level===1?'order':undefined)"
tomorrow = 's.clock.day="2001-01-01";s.clock.used={}'      # the count of the old day is gone, today is a new real day
BABY = {'name': 'Lily', 'sex': 'f', 'hair': 1, 'tone': 2, 'care': 3, 'day': 4, 'words': []}


def married(d=4, family=None, **more):
    one = lambda n: [n if i == d else 0 for i in range(8)]
    return {'name': 'Mali', 'coins': 100, 'own': [0], 'auto': False, 'mode': 0, 'house': 1, 'daily': {'day': 5, 'period': 0, 'friend': [0, 0], 'quests': [0, 0], 'gifts': [0, 0], 'bag': [], 'memories': [0, 0], 'words': []},
            'love': {'adult': True, 'path': one(2), 'hearts': one(5), 'warm': one(0), 'talks': one(30), 'chap': one(2), 'end': one(2), 'partner': d, 'tie': 15, 'prep': 3, 'ring': 1, 'wed': 3, 'review': []},
            'family': {'home': True, 'pts': 7, 'room': True, 'stork': '', 'kids': [], **(family or {})}, **more}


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
    ready = lambda page: page.wait_for_selector('.loveBox:not([inert])')
    bad_backup = 't=>{try{dailyValidateBackup(t);return false}catch{return true}}'

    # ---- 1. Every sentence is in the file; every row can be answered in the three ways, and its wrong choice is wrong.
    page = open_page(married())
    p = page.evaluate
    doc = (root / 'docs/v0.23-lines.md').read_text(encoding='utf8')
    rows = p('[...storkRows.flatMap(r=>[...r.talk,r.letter]),storkHello,...Object.values(babyCare).flat().flatMap(x=>x.rows)]')
    lines = p('[...Object.values(storkSay),...Object.values(babyCare).flat().map(x=>x.end)]')
    assert len(rows) == 19 and all(len(r) == 6 for r in rows)
    for en, th in lines + [r[:2] for r in rows if r[0]] + [r[2:4] for r in rows]:
        assert f'| {en} | {th} |' in doc, en
    for row in rows:
        assert p('r=>loveMatch(r[5],r[2])&&!loveMatch(r[5],r[4])&&!!loveOdd[r[4]]', row), row
    assert p('storkRows.every(r=>r.talk.every(x=>!loveRefusal(x[2])))')

    # ---- 2. The talk needs seven points, a partner at home, the nursery, and no letter or baby already.
    big = {**BABY, 'care': 10}
    for family, open_now in (({}, True), ({'pts': 6}, False), ({'room': False}, False), ({'home': False, 'pts': 0}, False), ({'stork': '2099-01-01', 'pts': 0}, False),
                             ({'kids': [BABY]}, False), ({'kids': [big]}, True), ({'kids': [big, {**big, 'name': 'Max'}]}, False)):
        p('f=>{s.family=f}', married(family=family)['family'])
        assert p('storkOpen()') is open_now, family
        p('meet(4)')
        assert (page.get_by_role('button', name='คุยเรื่องครอบครัว', exact=True).count() == 1) is open_now, family
        if not open_now:
            p('storkTalk();storkSend();storkArrive();kidBorn()')
            assert p('[s.family.pts,s.family.kids.length]') == [family.get('pts', 7), len(family.get('kids', []))], family
    p('f=>{s.family=f;meet(4)}', married(family={'room': False})['family'])
    page.get_by_role('button', name='เมื่อมีห้องเด็ก').click()
    assert 'บ้าน 3 ขนาด' in text(page)

    # ---- 3. "Not ready" by the button and in one's own words: a kind answer, nothing is lost, the talk stays open.
    p('f=>{s.family=f}', married()['family'])
    before = p('JSON.stringify([s.family,s.love,s.coins])')
    p('storkTalk()')
    page.get_by_role('button', name='ยังไม่พร้อม').click()
    assert "That's okay" in text(page) and 'แต้มครอบครัวอยู่ครบ' in text(page)
    for step in (0, 1):
        for words in ("I'm not ready yet", 'maybe later', 'no'):
            p('s.mode=2;storkTalk()')
            if step:
                p(answer)
                ready(page)
            page.locator('#reply').fill(words)
            page.get_by_role('button', name='ส่งคำตอบ').click()
            assert "That's okay" in text(page), words
    p('s.mode=0')
    assert p('JSON.stringify([s.family,s.love,s.coins])') == before and p('storkOpen()')

    # ---- 4. The whole talk by the buttons. Nothing is saved before the last one; the letter is dated today.
    p('storkTalk()')
    page.locator('.loveChoice').filter(has_text='Yes, I would love that.').click()
    ready(page)
    page.locator('.loveChoice').filter(has_text='I am ready.').click()
    ready(page)
    page.get_by_role('button', name='เขียนจดหมาย').click()
    ready(page)
    for word in 'Please bring us a little one to love.'.split():
        page.locator('.wordBank button:not([disabled])').get_by_text(word, exact=True).first.click()
    page.get_by_role('button', name='ส่งคำตอบ').click()
    ready(page)
    assert 'I can hardly wait' in text(page)
    assert p('JSON.stringify([s.family,s.love,s.coins])') == before
    page.get_by_role('button', name='ส่งจดหมาย').click()
    assert 'วันจริงถัดไป' in text(page) and p('[s.family.stork===realDay(),s.family.pts]') == [True, 0]
    p('storkSend();storkTalk()')
    assert p('[s.family.stork===realDay(),s.family.pts,kidScene]') == [True, 0, None]

    # ---- 5. It comes on the next real day: not today, not by sleeping, not while the device clock is wrong.
    p('for(let i=0;i<4;i++)sleepNight(false)')
    p('morningCard()')
    assert not p('storkHere()') and 'นกกระสามาถึงแล้ว' not in text(page)
    p('storkArrive()')
    assert p('s.family.kids.length') == 0 and page.locator('.babyBasket').count() == 0
    p('s.family.stork="2099-01-01"')
    assert not p('storkHere()') and p('s.family.stork===realDay()'), 'a letter from the future counts from today'
    p('s.family.stork="2001-01-01"')
    assert p('storkHere()')
    assert p('()=>{const real=clockCheck,c=clock();clockCheck=()=>({...c,hold:true});const here=storkHere();clockCheck=real;return [here,storkHere()]}') == [False, True]
    p('closePanel();map()')
    assert 'นกกระสามาแล้ว' in page.locator('#world').inner_text()
    p('morningCard()')
    assert page.get_by_role('button', name='นกกระสามาถึงแล้ว').count() == 1

    # ---- 6. Arrival: leaving anywhere brings the stork again. Names are checked. Three presses make one child.
    for stop in range(5):
        p('storkArrive()')
        for step in range(stop):
            p(('kidScene.next()', answer, "kidPick('sex','m');kidPick('hair',3);kidPick('tone',4);kidDraft.name='Max';kidForm()", 'kidNamed(new Event("submit"))')[step])
        p('closePanel()')
        assert p('[s.family.kids.length,storkHere(),s.growth.got.kid0]') == [0, True, None], stop
    p('storkArrive();kidScene.next()')
    p(answer)
    assert p('kidDraft.name') == ''
    for name in ('', '   ', 'น้องมะลิ', 'Lily2', '<b>'):
        p('n=>{kidDraft.name=n;kidNamed(new Event("submit"))}', name)
        assert '1–12' in page.locator('#kidWarn').inner_text(), name
    page.get_by_role('button', name='เด็กชาย').click()
    page.get_by_role('button', name='Max').click()
    page.locator('.hair button').nth(1).click()
    page.locator('.paints button').nth(2).click()
    assert page.locator('#kidName').input_value() == 'Max', 'the name stays when another look is chosen'
    page.get_by_role('button', name='ต่อไป').click()
    assert 'Max' in text(page) and p('s.family.kids.length') == 0
    xp = p('s.growth.xp')
    p('kidBorn();kidBorn();kidBorn()')
    assert p('s.family.kids') == [{'name': 'Max', 'sex': 'm', 'hair': 1, 'tone': 2, 'care': 0, 'day': 9, 'words': []}]
    assert p('[s.family.stork,s.family.pts,s.growth.xp,storkHere(),storkOpen()]') == ['', 0, xp + 40, False, False]

    # ---- 7. Care: one point a real day, practice after that; the talk gives no family point while there is a baby.
    p('kidPage(0)')
    page.get_by_role('button', name='ป้อนนม').click()
    page.locator('.loveChoice').filter(has_text=p('loveTask.right')).click()
    ready(page)
    page.locator('.loveChoice').filter(has_text=p('loveTask.right')).click()
    assert '+1 ดูแล' in text(page) and p('s.family.kids[0].care') == 1
    for act in ('milk', 'sleep', 'peek', 'sleep'):
        p(f"kidStart(0,'{act}')")
        p(answer)
        p('closePanel()')                       # half way: nothing
        p(f"kidStart(0,'{act}')")
        p(answer)
        p(answer)
        assert 'รอบฝึก' in text(page) and p('s.family.kids[0].care') == 1
    p('loveTalk(4)')
    p(answer)
    assert p('s.family.pts') == 0 and 'ครอบครัว' not in page.locator('dialog .center').first.inner_text()
    for day in range(2, 6):
        p(tomorrow)
        p("kidStart(0,'peek')")
        p(answer)
        p(answer)
        assert p('s.family.kids[0].care') == day
    p('s.mode=1')
    for act in ('milk', 'sleep', 'peek') * 2:       # both versions of each, in the two other ways of answering
        for mode in (1, 2):
            p(f"s.mode={mode};kidStart(0,'{act}')")
            p(answer)
            p(answer)
            assert 'รอบฝึก' in text(page), (act, mode)
    p('s.mode=0')
    stay = p('JSON.stringify(s.family)')
    p('for(let i=0;i<40;i++){s.clock.day="2001-01-01";clockCheck();sleepNight(false)}')
    assert p('JSON.stringify(s.family)') == stay, 'nothing is lost by staying away'
    p('kidPage(0)')
    p('kidRename(0)')
    page.locator('#kidName').fill('Toby')
    page.get_by_role('button', name='บันทึก').click()
    assert p('s.family.kids[0].name') == 'Toby' and 'Toby' in text(page)
    p('s.family.kids[0].name="<img src=x>";kidPage(0);familyPage();meet(4)')
    assert page.locator('dialog img[src="x"]').count() == 0
    p('s.family.kids[0].name="Toby";save()')

    # ---- 8. The backup file and the save of the parts before this one.
    saved = p('JSON.parse(JSON.stringify(s))')
    back = p('t=>{const r=dailyValidateBackup(t);return [r.family,r.growth.got.kid0,r.growth.today.by]}', saved)
    assert back == [saved['family'], 1, saved['growth']['today']['by']] and 'kid' in back[2]
    fam = saved['family']
    baby = fam['kids'][0]
    for change in ({'stork': 1}, {'stork': '2026'}, {'kids': {}}, {'kids': [baby, baby, baby]}, {'kids': [baby, {**baby, 'name': 'Max'}]}, {'stork': '2026-12-27'}, {'room': False},
                   {'kids': [{**baby, 'name': '<b>'}]}, {'kids': [{**baby, 'name': ' Max'}]}, {'kids': [{**baby, 'sex': 'x'}]}, {'kids': [{**baby, 'care': 11}]}, {'kids': [{**baby, 'hair': 4}]},
                   {'kids': [{**baby, 'tone': 6}]}, {'kids': [{**baby, 'day': 9999}]}, {'kids': [{**baby, 'words': [18]}]}, {'kids': [None]}):
        assert p(bad_backup, {**saved, 'family': {**fam, **change}}), change
    grown = {**baby, 'care': 10}
    for change in ({'kids': [grown], 'stork': '2026-12-27'}, {'kids': [grown, {**baby, 'name': 'Max'}]}, {'kids': []}):
        assert p('t=>dailyValidateBackup(t).family', {**saved, 'family': {**fam, **change}}) == {**fam, **change}
    for old in ({'home': True, 'pts': 3}, {'home': True, 'pts': 3, 'room': True}):
        assert p('t=>dailyValidateBackup(t).family', {**saved, 'family': old}) == {'home': True, 'pts': 3, 'room': old.get('room', False), 'stork': '', 'kids': []}
        p('f=>{s.family=f;meet(4);familyPage();enterHouse(1,0);morningCard();closePanel()}', old)
    p('f=>{s.family=f;save()}', fam)
    page.reload()
    page.wait_for_selector('#world')
    assert p('s.family') == fam

    # ---- 9. Parting: the child stays and is cared for alone; a letter on its way is not followed by a child.
    p('loveLeave(4,1)')
    assert p('s.family') == {**fam, 'home': False}
    p(tomorrow)
    p('social()')
    page.get_by_role('button', name='ครอบครัวของฉัน').click()
    assert 'Toby' in text(page) and 'Mina' not in text(page)
    p("kidStart(0,'milk')")
    p(answer)
    p(answer)
    assert p('s.family.kids[0].care') == baby['care'] + 1
    p('Object.assign(s.love,{partner:4,tie:15,prep:3,wed:1});s.family={...familyFresh(),home:true,room:true,stork:"2001-01-01"}')
    assert p('storkHere()')
    p('loveLeave(4,1)')
    assert p('[s.family.stork,storkHere()]') == ['', False]
    page.close()

    # ---- 10. In the house: the basket at the front door, the baby in the nursery at every time of the day; nothing is covered.
    for size in ((360, 640), (412, 915), (915, 412), (740, 360), (1280, 800)):
        page = open_page(married(house=2, family={'kids': [BABY], 'pts': 0}), size)
        p = page.evaluate
        for period in (0, 1, 2):
            p(f'dailyState().period={period}')
            for room in (0, 1, 2):
                p(f'enterHouse(2,{room})')
                assert page.locator('.roomKid').count() == 0
            for slots in ([], [1], [1, 2], [0, 1, 2, 3]):
                p('''slots=>{const solid=decorItems.map((x,i)=>i).filter(i=>!decorItems[i].flat);homeDecor().rooms[3]=slots.map((slot,k)=>({item:solid[k],slot,flip:false}));enterHouse(2,3)}''', slots)
                assert page.locator('.roomKid').count() == 1, (size, period, slots)
                bad = p('''()=>{const r=e=>e.getBoundingClientRect(),me=r($('.roomKid')),bad=[]
                  const hit=b=>b.left<me.right-6&&b.right>me.left+6&&b.top<me.bottom-6&&b.bottom>me.top+6
                  document.querySelectorAll('.homeStar,.houseBar button,.houseCloset,.houseDecor,.roomTabs').forEach(e=>{if(r(e).width&&hit(r(e)))bad.push(e.className)})
                  if(me.width<44||me.height<44)bad.push('small '+me.width+' '+me.height);if(me.left<0||me.right>innerWidth)bad.push('outside');return bad}''')
                assert not bad, (size, period, slots, bad)
        p('homeDecor().rooms[3]=[];enterHouse(2,3)')
        page.locator('.roomKid').click()
        page.wait_for_selector('dialog[open]')
        assert 'Lily' in text(page)
        p('s.family.kids=[];s.family.stork="2001-01-01";closePanel();enterHouse(2,0)')
        assert page.locator('.roomKid.stork').count() == 1
        page.locator('.roomKid.stork').click()
        page.wait_for_selector('dialog[open]')
        assert 'The stork is here' in text(page)
        page.close()

    assert not errors, errors
    browser.close()
print('kids ok')
