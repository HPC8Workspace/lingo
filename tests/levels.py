"""Player levels (V0.18): XP, level-up, daily caps, locks and prices, old saves, backup and restore."""
from playwright.sync_api import sync_playwright, expect
import json, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'

# A save from before levels existed (the one seasons.py uses, plus one explored beach word).
OLD_SAVE = """if(!localStorage.getItem('lingo-town-homes-v1'))localStorage.setItem('lingo-town-homes-v1',JSON.stringify(
{name:'Mali',coins:101,stars:5,auto:false,house:1,wear:100,own:[0,100],pets:[0],pal:0,care:[7,0,0,0],fieldBook:[0],
decor:{owned:[0,2],rooms:[[{item:2,slot:1,flip:false}],[],[]]},
jobs:{shifts:[1,0,0],lastDay:[1,0,0],savings:32,earned:35,history:[{day:1,shop:0,wage:28,tip:7}]}}))"""
# A new save now meets the start screen (tests/start.py covers that). These tests need the game itself, so they start
# from the smallest old save: it opens as Mali with the defaults a brand new game used to have.
BLANK = """if(!localStorage.getItem('lingo-town-homes-v1'))localStorage.setItem('lingo-town-homes-v1','{"name":"Mali"}')"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    errors = []

    def open_page(seed=None, path=''):
        page = browser.new_page(viewport={'width': 390, 'height': 805}, has_touch=True, reduced_motion='reduce')
        page.on('pageerror', lambda err: errors.append(str(err)) or print(err))
        page.add_init_script(seed or BLANK)
        page.goto(url + path)
        page.wait_for_selector('#world')
        return page

    def dialog_text(page):
        return page.locator('dialog').inner_text()

    # ---- Tables: same prices as V0.17.1 plus the owner's decisions, every gate has an unlock line.
    page = open_page()
    p = page.evaluate
    assert p('levelSteps.reduce((a,b)=>a+b,0)') == 6270 and p('levelMax') == 20
    assert p('priceTable.outfit.map(x=>x.coins)') == [0, 90, 150, 240, 0, 85, 165, 115, 55, 75]
    assert p('priceTable.ornament.map(x=>x.coins)') == [0, 18, 24, 32]
    assert p('priceTable.build.map(x=>x.coins)') == [180, 330]
    assert p('priceOf("hair").coins') == 60 and p('priceTable.area.slice(0,4).map(x=>x.coins)') == [0, 200, 200, 200]
    assert p('''(()=>{const all=Object.values(priceTable).flat().map(x=>x.lv),listed=levelUnlocks.map(x=>x[0])
        return [all.filter(lv=>lv>1&&!listed.includes(lv)),listed.filter(lv=>!all.includes(lv)&&![gates.badge,gates.plot6,gates.plot8,...cropTable.map(c=>c.lv)].includes(lv))]})()''') == [[], []]   # the badge and the farm plots come with the level, nothing to buy

    # ---- 1. New save starts at Lv1 and the closet says when it opens.
    assert p('[playerLevel(),s.growth.xp,s.growth.shown]') == [1, 0, 1]
    page.locator('.dock button', has_text='แต่งตัว').tap()
    assert 'ปลดล็อกที่ Lv 3' in page.locator('.dockLock').get_attribute('aria-label')
    expect(page.locator('#heading')).to_have_text('ร้านเสริมสวยมะลิ')
    text = dialog_text(page)
    assert 'ปลดล็อกที่ Lv 3' in text and 'เหลืออีก 150 XP' in text, text
    p('closePanel();storeMenu()')
    assert 'ปลดล็อกที่ Lv 3' in dialog_text(page)
    p('closePanel()')
    # Lesson stage keeps its own saved fields but is no longer called Lv.
    p('quests()')
    assert 'ขั้น 1' in dialog_text(page) and 'Lv. 1' not in dialog_text(page)
    p('closePanel();profile()')
    text = dialog_text(page)
    assert 'Lv 1' in text and 'บทเรียนขั้น 1' in text and '0 / 60 XP' in text, text
    p('closePanel()')

    # ---- 2. Lessons give XP; passing the exam reaches 150+ XP and the level-up window says what opened.
    for shop in range(3):
        p(f'go({shop})')
        p('finish()')
    assert p('[s.growth.xp,playerLevel()]') == [120, 2]
    p('go(3)')
    p('finish()')
    assert p('[s.growth.xp,playerLevel(),s.growth.shown]') == [200, 3, 3]
    p('finish()')   # same run pressed again: nothing more
    assert p('[s.growth.xp,s.coins]') == [200, 120 + 180 + 100 + 50]
    note = page.locator('.levelNote')
    expect(note).to_contain_text('เลเวลอัป! Lv 3')
    expect(note).to_contain_text('เปลี่ยนชุดและซื้อเครื่องประดับที่ห้องแต่งตัว')
    # 120 start + 3 x 60 + 100 exam + level bonuses 20 (Lv2) and 30 (Lv3)
    assert p('s.coins') == 120 + 180 + 100 + 50
    assert p('[s.lv,s.xp]') == [1, 0]
    p('closePanel()')
    expect(page.locator('.dockLock')).to_have_count(0)
    page.locator('.dock button', has_text='แต่งตัว').tap()
    expect(page.locator('#heading')).to_have_text('ร้านเสริมสวยมะลิ')
    assert 'ปลดล็อก' not in page.locator('.salonDetails').inner_text()
    p('closePanel()')

    # ---- 3. No second reward after a reload either.
    page.reload()
    page.wait_for_selector('#world')
    assert p('[s.growth.xp,s.growth.shown,playerLevel()]') == [200, 3, 3]

    # ---- 4. Daily caps. Replays: 4 a day. Repeat mini game wins: 5 a day. Only a new real day clears them, not sleeping (V0.20 PR C).
    def replay():
        before = p('s.growth.xp')
        p('go(0,0)')   # stage 1 again: the exam moved the player to stage 2
        p('finish()')
        return p('s.growth.xp') - before
    assert [replay() for _ in range(5)] == [5, 5, 5, 5, 0]
    assert p('s.growth.today.by.replay') == 4
    def mini():
        before = p('s.growth.xp')
        p('prize(0,35,"ชนะ","<p>ทดสอบ</p>","race()")')
        return p('s.growth.xp') - before
    assert [mini() for _ in range(7)] == [30, 8, 8, 8, 8, 8, 0]
    assert p('s.miniWins') == [0]
    p('for(let i=0;i<3;i++)dailyAdvance()')
    assert p('dailyState().day') == 2 and replay() == 0 and mini() == 0
    p('Date.now=(now=>()=>now()+864e5)(Date.now)')
    assert replay() == 5 and mini() == 8
    assert p('s.growth.today.day') == p('realDay()')
    assert p('Object.keys(s.growth.today.by).sort()') == ['miniAgain', 'replay']
    # Friend quests and shifts are once a day per person / shop.
    assert p('[grantXp("quest:0",xpRules.quest,1),grantXp("quest:0",xpRules.quest,1),grantXp("shift:1",xpRules.shift,1),grantXp("shift:1",xpRules.shift,1)]') == [20, 0, 25, 0]
    # One-time rewards (words, stamps, fair) pay once per key however often they are called.
    assert p('[grantXp("field:3",5),grantXp("field:3",5),grantXp("stamp:2",15),grantXp("stamp:2",15)]') == [5, 0, 15, 0]
    page.close()

    # ---- 5. An old save: starts at Lv1, opens, and nothing it has is locked.
    page = open_page(OLD_SAVE)
    p = page.evaluate
    assert p('[playerLevel(),s.growth.xp,s.house,s.wear,s.own.join(),s.coins]') == [1, 0, 1, 100, '0,100', 101]
    assert p('closetOpen()') is True
    p('closet()')
    expect(page.locator('#heading')).to_have_text('ร้านเสริมสวยมะลิ')
    p('styleChange("id",0)')
    p('buyLook()')
    assert p('[s.wear,s.coins]') == [0, 101]
    p('closet()')
    p('styleChange("id",100)')
    p('buyLook()')
    assert p('[s.wear,s.coins]') == [100, 101]
    p('closet()')
    p('styleChange("id",106)')
    assert 'ปลดล็อกที่ Lv 3' in page.locator('.salonDetails').inner_text()
    p('buyLook()')
    assert p('[s.wear,s.own.join(),s.coins]') == [100, '0,100', 101]
    p('closePanel()')
    assert p('homeDecor().rooms[0].length') == 1 and p('s.jobs.savings') == 32
    p('enterHouse(1,1)')
    page.wait_for_function('indoors&&indoors.size===1')
    p('leaveHome()')
    # The beach word already found keeps the beach open; the farm was never visited.
    assert p('[areaOpen(0),areaOpen(1),areaOpen(2),areaOpen(3),areaOpen(5)]') == [True, False, False, False, True]
    p('journey(0)')
    page.wait_for_function('region&&region.d===0')
    p('map()')
    # The greenhouse is a new purchase, so it still needs Lv15.
    p('confirmBuild(1)')
    assert p('s.house') == 1 and 'ปลดล็อกที่ Lv 15' in page.locator('#toast').inner_text()
    p('expandHome(1)')
    assert p('[s.house,s.coins]') == [1, 101]
    page.close()

    # ---- 6. Prices and locks. Hair is 60 coins a change from Lv5; things owned stay free.
    page = open_page()
    p = page.evaluate
    p('Object.assign(s,{coins:500,own:[0,100],wear:100});s.growth.xp=xpTotalFor(4);save()')   # Lv4
    p('closet();styleTab("hair");styleChange("h",1)')
    assert p('lookNeeds(trial)') == {'coins': 60, 'lv': 5}
    assert 'ปลดล็อกที่ Lv 5' in page.locator('.salonDetails').inner_text()
    p('buyLook()')
    assert p('[s.coins,s.hair]') == [500, 0]
    p('s.growth.xp=xpTotalFor(5);save();closet();styleTab("hair");styleChange("h",1)')
    p('saveFavorite(0)')
    assert p('wardrobe().favorites[0]') is None, 'unpaid hair cannot be saved as a favourite'
    p('buyLook()')
    assert p('[s.coins,s.hair]') == [440, 1]
    p('closet();styleChange("h",1)')
    assert p('lookNeeds(trial).coins') == 0
    p('saveFavorite(0)')
    p('closet();styleChange("h",2);styleChange("id",0);buyLook()')
    assert p('[s.wear,s.hair,s.coins]') == [0, 1, 440], 'hair is not applied to an outfit without hair, nor charged'
    p('closet();loadFavorite(0)')
    assert p('lookNeeds(trial).coins') == 0
    p('closePanel()')
    # Outside areas: the beach is free (first area); the others cost Lv and 200 coins once.
    p('Object.assign(s,{coins:0});s.growth.xp=0;save()')
    assert p('[areaOpen(0),areaOpen(1)]') == [True, False]
    assert p('areaTag(0)') == '' and 'Lv 4' in p('areaTag(1)')
    p('journey(0)')
    page.wait_for_function('region&&region.d===0')
    assert p('[s.coins,s.growth.open]') == [0, []], 'beach opens at Lv1 with no coins and no charge'
    p('map();passport()')
    assert 'เหรียญ' not in p('areaTag(0)') and 'Lv 4' in dialog_text(page)
    p('closePanel();s.growth.xp=xpTotalFor(4)')
    assert '200 เหรียญ' in p('areaTag(1)')
    p('map();s.coins=1000;s.growth.xp=0;save();journey(1)')
    gate = page.get_by_role('button', name='เปิดและเดินทาง')
    expect(gate).to_be_disabled()
    assert 'ปลดล็อกที่ Lv 4 · เหลืออีก 270 XP' in dialog_text(page)
    p('openArea(1)')
    assert p('[s.coins,s.growth.open]') == [1000, []], 'cannot be opened below the level'
    p('closePanel();s.growth.xp=xpTotalFor(4);save();journey(1)')
    expect(gate).to_be_enabled()
    gate.tap()
    page.wait_for_function('region&&region.d===1')
    assert p('[s.coins,s.growth.open]') == [800, [1]]
    p('map();passport()')
    text = dialog_text(page)
    assert 'Lv 7' in text and 'Lv 12' in text, text
    p('closePanel()')
    # Home extensions: second floor Lv10, greenhouse Lv15, prices unchanged.
    p('Object.assign(s,{coins:500,house:0});s.growth.xp=xpTotalFor(9);save()')
    p('housePlans()')
    assert 'ปลดล็อกที่ Lv 10' in dialog_text(page)
    p('confirmBuild(0);expandHome(0)')
    assert p('[s.house,s.coins]') == [0, 500]
    p('s.growth.xp=xpTotalFor(10);save();confirmBuild(0)')
    expect(page.locator('#heading')).to_have_text('ยืนยันการขยายบ้าน')
    p('expandHome(0)')
    assert p('[s.house,homeBalance()]') == [1, 500 - 180 + p('jobState().savings')]
    p('housePlans()')
    assert 'ปลดล็อกที่ Lv 15' in dialog_text(page)
    p('closePanel()')

    # ---- 7. Profile at Lv20, and the cap of the table.
    p('s.growth.xp=xpTotalFor(20)+5000;save();profile()')
    text = dialog_text(page)
    assert 'Lv 20' in text and 'Town Star' in text and 'เลเวลสูงสุด' in text, text
    assert p('playerLevel()') == 20 and p('levelInfo().pct') == 100
    page.close()

    # ---- 8. Backup and restore keep growth; malformed growth is rejected; old files restore at Lv1.
    page = open_page()
    p = page.evaluate
    for shop in range(3):
        p(f'go({shop});finish()')
    p('prize(1,35,"ชนะ","<p>ทดสอบ</p>","")')
    before = p('JSON.stringify(s.growth)')
    assert p('s.growth.xp') == 150 and p('Object.keys(s.growth.got).length') == 4
    text = p('JSON.stringify({game:"Magic Lingo Town",progress:s})')
    p('s.growth.xp=0;s.growth.got={};save()')
    p('dailyBackup()')
    p('t=>dailyReadSave(new File([t],"save.json",{type:"application/json"}))', text)
    expect(page.locator('#heading')).to_have_text('กู้คืนเซฟนี้ไหม')
    assert 'Lv. 3' in dialog_text(page)
    page.get_by_role('button', name='ยืนยันกู้คืน').tap()
    assert p('JSON.stringify(s.growth)') == before
    page.reload()
    page.wait_for_selector('#world')
    assert p('JSON.stringify(s.growth)') == before

    progress = json.loads(text)['progress']
    check = 'x=>{try{dailyValidateBackup(x);return true}catch{return false}}'
    def variant(change):
        copy = json.loads(json.dumps(progress))
        change(copy['growth'])
        return p(check, copy)
    assert p(check, progress) is True
    bad = [
        lambda g: g.update(xp=-1), lambda g: g.update(xp=1.5), lambda g: g.update(xp='9'), lambda g: g.update(xp=10**8),
        lambda g: g.update(shown=0), lambda g: g.update(shown=21), lambda g: g.update(shown=9),
        lambda g: g['got'].update({'free:xp': 1}), lambda g: g['got'].update({'lesson:0-0': 2}),
        lambda g: g.update(got=[]),
        lambda g: g['today']['by'].update({'cheat': 1}), lambda g: g['today']['by'].update({'replay': 99}),
        lambda g: g['today'].update(day=-1), lambda g: g['today'].update(day=10**7), lambda g: g.pop('today'),
        lambda g: g.update(open=[4]), lambda g: g.update(open=[8]), lambda g: g.update(open=[0, 1, 2, 3, 9, 0]), lambda g: g.update(open='all'),
    ]
    results = [variant(change) for change in bad]
    assert results == [False] * len(bad), results
    old = json.loads(json.dumps(progress))
    del old['growth']
    assert p('x=>{const r=dailyValidateBackup(x);return [r.growth.xp,levelAt(r.growth.xp),r.growth.shown,r.growth.open.length]}', old) == [0, 1, 1, 0]

    # ---- 9. Version text.
    p('safetyInfo()')
    assert '0.24.0-b2' in dialog_text(page) and '0.19.0' not in dialog_text(page)
    assert not errors, errors
print('levels ok')
