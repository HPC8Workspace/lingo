"""V0.23 PR A: moving in, the right room at each time, places that cover nothing, one family point a real day, parting,
old saves and the backup file. Needs the normal build served at the URL."""
from playwright.sync_api import sync_playwright
import json, sys
from pathlib import Path
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
root = Path(__file__).resolve().parent.parent
KEY = 'lingo-town-homes-v1'
answer = "loveReply(loveTask.right,loveTask.level===0?'choice':loveTask.level===1?'order':undefined)"
tomorrow = 'clock().day="";clock().used={}'


def married(d=4, wed=3, **more):
    """A save of V0.22 made after the wedding: no "family" in it."""
    one = lambda n: [n if i == d else 0 for i in range(8)]
    return {'name': 'Mali', 'coins': 100, 'own': [0], 'auto': False, 'mode': 0, 'daily': {'day': 5, 'period': 0, 'friend': [0, 0], 'quests': [0, 0], 'gifts': [0, 0], 'bag': [], 'memories': [0, 0], 'words': []},
            'love': {'adult': True, 'path': one(2), 'hearts': one(5), 'warm': one(0), 'talks': one(30), 'chap': one(2), 'end': one(2), 'partner': d, 'tie': 15, 'prep': 3, 'ring': 1, 'wed': wed, 'review': []}, **more}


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

    # ---- 1. The sentences are the ones of the file.
    page = open_page(married())
    p = page.evaluate
    doc = (root / 'docs/v0.23-lines.md').read_text(encoding='utf8')
    for en, th in p('[familySay.ask.slice(2,4),familySay.yes,familySay.in,...familyHello.flat()]'):
        assert f'| {en} | {th} |' in doc, en
    assert p('loveMatch(familySay.ask[5],familySay.ask[2])')

    # ---- 2. A V0.22 save: ask to move in by the buttons; nothing is saved before the last one; XP once.
    before = p('JSON.stringify([s.love,s.coins,s.own,s.daily.day])')
    p('meet(4)')
    page.get_by_role('button', name='ชวนมาอยู่ด้วยกัน').click()
    page.locator('.loveChoice').filter(has_text='Would you like to live with me?').click()
    assert 'I would love to' in text(page) and not p('familyHome()')
    p('closePanel()')
    assert not p('familyHome()')
    p('moveIn(4)')
    p(answer)
    p('moveInDone();moveInDone()')
    assert p('[s.family.home,s.family.pts,s.growth.got.movein]') == [True, 0, 1]
    assert p('JSON.stringify([s.love,s.coins,s.own,s.daily.day])') == before
    page.get_by_role('button', name='ดูที่บ้าน').click()
    assert page.locator('.roomSpouse').count() == 1
    page.locator('.roomSpouse').click()
    page.wait_for_selector('dialog[open]')
    assert 'ที่บ้าน' in text(page) and 'แต้มครอบครัว 0/7' in text(page)

    # ---- 3. One point a real day by the talk, a gift takes none away, seven at most.
    for day in range(1, 10):
        p(tomorrow)
        p('s.bouquet={flowers:[26,27,28]};giveFlowers(4);deliver(4,loveGive.flowers[0])')
        for _ in range(3):
            p('loveTalk(4)')
            p(answer)
        assert p('s.family.pts') == min(7, day), day
        assert ('+1 ครอบครัว' in text(page)) is False      # the last of the three talks is practice
    p('s.family.pts=2;' + tomorrow + ';loveTalk(4)')
    p(answer)
    assert '+1 ครอบครัว' in text(page) and p('s.family.pts') == 3
    saved = p('JSON.parse(JSON.stringify(s))')
    point = 't=>{const f=dailyValidateBackup(t).family;return [f.home,f.pts]}'
    assert p(point, saved) == [True, 3]
    assert p(point, {**saved, 'family': {'home': True, 'pts': 3}}) == [True, 3], 'a save of 0.23.0-a'
    for bad in ({'home': 1, 'pts': 0}, {'home': True, 'pts': 8}, {'home': False, 'pts': 2}, [], None):
        assert p('t=>{try{dailyValidateBackup(t);return false}catch{return true}}', {**saved, 'family': bad}), bad
    assert p('t=>{try{dailyValidateBackup(t);return false}catch{return true}}', {**saved, 'love': {**saved['love'], 'wed': 0}})
    old = {k: v for k, v in saved.items() if k != 'family'}
    assert p('t=>dailyValidateBackup(t).family===undefined', old)
    page.reload()
    page.wait_for_selector('#world')
    assert p('[familyHome(),s.family.pts]') == [True, 3]

    # ---- 4. Parting: gone from the house at once, the points start again; marrying again asks again, no XP twice.
    p('familyVisit()')
    assert page.locator('.roomSpouse').count() == 1
    p('loveLeave(4)')
    assert 'จะย้ายออก' in text(page)
    p('loveLeave(4,1)')
    assert page.locator('.roomSpouse').count() == 0 and p('[s.family.home,s.family.pts]') == [False, 0]
    after = p('JSON.parse(JSON.stringify(s))')
    assert p(point, after) == [False, 0]
    xp = p('s.growth.xp')
    p('Object.assign(s.love,{partner:4,tie:15,prep:3,wed:dailyState().day});meet(4)')
    assert page.get_by_role('button', name='ชวนมาอยู่ด้วยกัน').is_disabled(), 'not on the wedding day'
    p('sleepNight(false);morningCard()')
    page.get_by_role('button', name='ชวนมาอยู่ด้วยกัน').click()
    p(answer)
    p('moveInDone()')
    assert p('[s.family.home,s.growth.xp]') == [True, xp]
    p('sleepNight(false);morningCard()')
    assert 'ชวนมาอยู่' not in text(page)
    page.close()

    # ---- 5. The room of the time of day in each house; no star, door, button or furniture is covered; example houses are empty.
    want = {0: [0, 0, 0], 1: [0, 0, 1], 2: [0, 2, 1]}
    for size in ((360, 640), (360, 800), (412, 915), (915, 412), (740, 360), (1280, 800)):
        for house in (0, 1, 2):
            page = open_page(married(house, house=house, family={'home': True, 'pts': 0}), size)
            p = page.evaluate
            for period in (0, 1, 2):
                p(f'dailyState().period={period};s.night={str(period == 2).lower()}')
                for room in range(house + 1):
                    p(f'enterHouse({house},{room})')
                    assert page.locator('.roomSpouse').count() == (1 if room == want[house][period] else 0), (house, period, room)
                    if room != want[house][period]:
                        continue
                    for things in ([], [0], [1], [0, 2, 8]):
                        # furniture on these places of the floor
                        p('''([room,slots])=>{const solid=decorItems.map((x,i)=>i).filter(i=>!decorItems[i].flat);homeDecor().rooms[room]=slots.map((slot,k)=>({item:solid[k],slot:[1,2,0,3,4,5,7,8][slot%8],flip:false}));renderDecor()}''', [room, things])
                        page.wait_for_timeout(30)
                        bad = p('''()=>{const r=e=>e.getBoundingClientRect(),me=r($('.roomSpouse')),bad=[],pic=r($('.roomSpouse img'))
                          const hit=(b,m)=>b.left<pic.right-m&&b.right>pic.left+m&&b.top<pic.bottom-m&&b.bottom>pic.top+m
                          document.querySelectorAll('.homeStar,.frontDoor').forEach(e=>{if(hit(r(e),6))bad.push(e.getAttribute('aria-label')||'door')})
                          document.querySelectorAll('.houseBar button,.houseCloset,.houseDecor,.roomTabs,.panorama').forEach(e=>{if(r(e).width&&hit(r(e),6))bad.push(e.className)})
                          if(pic.width<30||pic.height<80)bad.push('small');return bad}''')
                        if not things:                        # seen at once from where the player comes in
                            left, right = p("(()=>{const r=$('.roomSpouse').getBoundingClientRect();return [r.left,r.right]})()")
                            assert left >= -2 and right <= size[0] + 2, (size, house, period, left, right)
                        assert not bad, (size, house, period, room, things, bad)
                    p(f'homeDecor().rooms[{room}]=[]')
            if house < 2:
                p(f'dailyState().period=0;enterHouse(2,0)')
                assert page.locator('.roomSpouse').count() == 0, 'an example house is empty'
            page.close()
    assert not errors, errors
    browser.close()
print('family ok')
