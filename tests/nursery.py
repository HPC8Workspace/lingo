"""V0.23 PR B: the nursery (room 3): when it can be built, paid once, its words, furniture in four rooms, saves and backup
files with three and four rooms, and the four new things of the furniture shop."""
from playwright.sync_api import sync_playwright
import json, sys
from pathlib import Path
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
root = Path(__file__).resolve().parent.parent
KEY = 'lingo-town-homes-v1'
DECOR = {'owned': [0, 2, 5], 'rooms': [[{'item': 2, 'slot': 1, 'flip': False}], [{'item': 0, 'slot': 6, 'flip': True}], []]}


def level(xp):
    """The level whose card was already seen, so that no level-up card opens with the windows of this test."""
    lv, step = 1, 60
    while xp >= step and lv < 20:
        xp, step, lv = xp - step, step + 30, lv + 1
    return lv


def married(house=1, coins=1000, xp=0, wed=3, family={'home': True, 'pts': 2}, **more):
    one = lambda n: [0, 0, 0, 0, n, 0, 0, 0]
    save = {'name': 'Mali', 'coins': coins, 'own': [0], 'auto': False, 'mode': 0, 'house': house, 'homeBook': [0, 4, 8], 'decor': DECOR,
            'growth': {'xp': xp, 'shown': level(xp), 'got': {'home:4': 1}, 'today': {'day': '', 'by': {}}, 'open': []},
            'jobs': {'shifts': [0, 0, 0], 'lastDay': [0, 0, 0], 'savings': 150, 'earned': 0, 'history': []},
            'daily': {'day': 5, 'period': 0, 'friend': [0, 0], 'quests': [0, 0], 'gifts': [0, 0], 'bag': [], 'memories': [0, 0], 'words': []},
            'love': {'adult': True, 'path': one(2), 'hearts': one(5), 'warm': one(0), 'talks': one(30), 'chap': one(2), 'end': one(2), 'partner': 4, 'tie': 15, 'prep': 3, 'ring': 1, 'wed': wed, 'review': []}, **more}
    if family:
        save['family'] = family
    return save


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

    # ---- 1. The sentences are the ones of the file, the price table is the only place of the price.
    page = open_page(married())
    p = page.evaluate
    doc = (root / 'docs/v0.23-lines.md').read_text(encoding='utf8')
    for en, th in p('[...cottageWords[3].flatMap(w=>[[w[2],w[3]],[w[4],w[5]]]),...decorItems.slice(10).flatMap(d=>[[d.en,d.th],[d.line,d.thai]])]'):
        assert f'| {en} | {th} |' in doc, en
    ten = p('xpTotalFor(10)')
    assert p('[priceOf("nursery").coins,priceOf("nursery").lv]') == [400, 10]
    page.close()

    # ---- 2. Not possible yet: nobody lives here, one floor, too low a level, too few coins. Nothing is paid.
    for save, why in ((married(family=None, xp=ten), 'คู่สมรส'), (married(house=0, xp=ten, decor=None), 'ชั้นสอง'), (married(xp=ten - 1), 'Lv 10'), (married(coins=249, xp=ten), 'เก็บเพิ่มอีก 1 เหรียญ')):
        page = open_page({k: v for k, v in save.items() if v is not None})
        p = page.evaluate
        before = p('JSON.stringify([s.coins,s.jobs.savings,s.growth.xp])')
        p('housePlans()')
        assert ('ห้องเด็ก' in text(page)) == ('คู่สมรส' not in why)
        p('nurseryAsk();nurseryBuild()')
        assert why in page.locator('#toast').inner_text(), why
        assert p('[hasNursery(),JSON.stringify([s.coins,s.jobs.savings,s.growth.xp])]') == [False, before]
        page.close()

    # ---- 3. Built by the buttons: savings first, paid once, XP once. The room opens; the other rooms are as before.
    page = open_page(married(xp=ten))
    p = page.evaluate
    p('enterHouse(1,0)')
    assert page.locator('.roomTabs button').count() == 3 and '3 / 9' in page.locator('.homeWords').inner_text()
    p('housePlans()')
    page.locator('.nurseryPlan').click()
    assert 'จ่ายครั้งเดียว' in text(page) and '750 เหรียญ' in text(page)
    page.get_by_role('button', name='ยืนยัน').click()
    p('nurseryBuild();nurseryBuild()')
    assert p('[s.coins,s.jobs.savings,s.family.room,s.growth.got.nursery,s.growth.xp,s.house]') == [750, 0, True, 1, ten + 20, 1]
    assert p('[indoors.room,indoors.size]') == [3, 1] and page.locator('.roomTabs button').count() == 4
    assert 'บ้านของฉัน' in page.locator('.plans').inner_text() and '3 / 12' in page.locator('.homeWords').inner_text()
    assert p('JSON.stringify(s.decor.rooms.slice(0,3))').replace('"', "'") == json.dumps(DECOR['rooms'], separators=(',', ':')).replace('"', "'")

    # ---- 4. Three new words with numbers of their own; the words of before stay.
    for i, word in enumerate(('Blanket', 'Curtain', 'Toy box')):
        p(f'visitObject({i})')
        page.wait_for_selector('dialog[open]')
        assert word in text(page)
        p('closePanel()')
    assert p('s.homeBook') == [0, 4, 8, 9, 10, 11] and '6 / 12' in page.locator('.homeWords').inner_text()
    assert p('[9,10,11].map(i=>s.growth.got["home:"+i])') == [1, 1, 1]
    p('roomBook()')
    assert text(page).count('สำรวจ') >= 6 and 'Blanket' in text(page)
    p('closePanel()')

    # ---- 5. Doors: every tab leads to its room, an example room does not make the nursery an example.
    for room, size in ((2, 2), (3, 1), (0, 1), (3, 1), (1, 1)):
        page.locator('.roomTabs button').nth(room).click()
        page.wait_for_function(f'indoors.room==={room}')
        assert p('indoors.size') == size, room
    p('enterHouse(1,3)')

    # ---- 6. Furniture: bought once, placed here, moved between rooms; the backup file keeps four rooms.
    coins = p('s.coins')
    p('buyDecor(10);buyDecor(10)')
    assert p('s.coins') == coins - 35 and p('decorItems.slice(10).every((d,i)=>art["dec"+(10+i)]&&d.price>0)')
    p('startDecor(10);decorChoose(4);commitDecor()')
    p('startDecor(2);decorChoose(0);commitDecor()')
    assert p('s.decor.rooms.map(r=>r.map(e=>[e.item,e.slot]))') == [[], [[0, 6]], [], [[10, 4], [2, 0]]]
    assert page.locator('.decorFloor .decorSprite').count() == 2
    p('browseHomeDecor()')
    assert 'ตกแต่งห้องเด็ก' in text(page)
    p('decorWord(10)')
    assert 'toy duck' in text(page)
    p('closePanel()')
    saved = p('JSON.parse(JSON.stringify(s))')
    back = p('t=>{const r=dailyValidateBackup(t);return [r.family.room,r.decor.rooms,r.homeBook,r.growth.got]}', saved)
    assert back == [True, saved['decor']['rooms'], saved['homeBook'], saved['growth']['got']]
    empty = {**saved, 'decor': {**saved['decor'], 'rooms': saved['decor']['rooms'][:3] + [[]]}}
    assert not p(bad_backup, {**empty, 'family': {'home': True, 'pts': 0}}), 'an empty fourth list is harmless'
    for change in ({'family': {'home': True, 'pts': 0}}, {'family': {**saved['family'], 'room': 1}}, {'house': 0},
                   {'decor': {**saved['decor'], 'rooms': saved['decor']['rooms'] + [[]]}}, {'decor': {**saved['decor'], 'rooms': [[], []]}}):
        assert p(bad_backup, {**saved, **change}), change
    page.reload()
    page.wait_for_selector('#world')
    assert p('JSON.stringify([s.decor,s.family,s.homeBook])') == json.dumps([saved['decor'], saved['family'], saved['homeBook']], separators=(',', ':'), ensure_ascii=False)

    # ---- 7. Parting: the nursery and its furniture stay, only the partner leaves.
    p('enterHouse(1,3);loveLeave(4,1)')
    assert p('[s.family.home,s.family.pts,s.family.room,s.decor.rooms[3].length]') == [False, 0, True, 2]
    p('closePanel();enterHouse(1,3);housePlans()')
    assert 'เดินชม' in page.locator('.nurseryPlan').inner_text()
    assert not p(bad_backup, p('JSON.parse(JSON.stringify(s))'))
    page.close()

    # ---- 8. Saves with three rooms (older versions) open unchanged, and their backup files too.
    for save in (married(family=None), married(), married(house=2)):
        page = open_page(save)
        p = page.evaluate
        assert p('s.decor') == DECOR and p('hasNursery()') is False
        p('enterHouse(s.house,0)')
        assert page.locator('.roomTabs button').count() == 3 and page.locator('.decorFloor .decorSprite').count() == 1
        assert p('t=>dailyValidateBackup(t).decor', save) == DECOR
        page.close()

    # ---- 9. Four doors fit on every screen; the stars are on the screen in the room and nothing covers them.
    for size in ((320, 640), (360, 640), (390, 805), (412, 915), (740, 360), (915, 412), (1280, 800)):
        page = open_page(married(house=2, family={'home': True, 'pts': 0, 'room': True}), size)
        p = page.evaluate
        p('enterHouse(2,3)')
        assert p('''()=>{const w=innerWidth,b=[...document.querySelectorAll('.roomTabs button')].map(e=>e.getBoundingClientRect())
          return b.length===4&&b.every((r,i)=>r.left>=0&&r.right<=w+1&&r.height>=30&&(!i||r.left>=b[i-1].right-1)&&r.top>=b[0].top-1&&r.top<=b[0].top+1)}'''), size
        for i in range(3):
            p(f'()=>{{indoors.x=cottageWords[3][{i}][0];layoutHouse()}}')
            assert p('''i=>{const e=document.querySelectorAll('.homeStar')[i],r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2
              return x>0&&x<innerWidth&&y>0&&e.contains(document.elementFromPoint(x,y))}''', i), (size, i)
        page.close()

    assert not errors, errors
    browser.close()
print('nursery ok')
