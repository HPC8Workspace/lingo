"""V0.24 PR B: Lake Station. The gate (level 14, 300 coins, once), the five words, a stamp by day and by night, old and new
saves and backups, and that nothing of the map lies under the buttons or outside the paths."""
from playwright.sync_api import sync_playwright
import json, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
KEY = 'lingo-town-homes-v1'
def save(xp=9000, coins=900, **more):
    return {'name': 'Mali', 'coins': coins, 'stars': 5, 'wear': 100, 'own': [0, 100], 'pal': 0, 'pets': [0], 'auto': False,
            'growth': {'xp': xp, 'shown': 20 if xp > 5000 else 1, 'got': {}, 'today': {'day': 0, 'by': {}}, 'open': [1]}, **more}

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

    # ---- 1. The gate.
    page = start(save(xp=100))
    p = page.evaluate
    p('passport()')
    assert page.locator('.postcard').count() == 5 and 'Lv 14' in page.locator('.postcard').nth(4).inner_text()
    p('journey(9)')
    assert p('region') is None and page.get_by_role('button', name='เปิดและเดินทาง').is_disabled()
    p('openArea(9)')
    assert p('[s.coins,s.growth.open]') == [900, [1]] and p('s.station') is None, 'closed below the level'
    page.close()
    page = start(save(coins=299))
    page.evaluate('openArea(9)')
    assert page.evaluate('[s.coins,s.growth.open]') == [299, [1]], 'not enough coins'
    page.close()

    # ---- 2. Words and stamps, by real taps.
    page = start(save())
    p = page.evaluate
    p('passport()')
    page.locator('.postcard').nth(4).tap()
    page.get_by_role('button', name='เปิดและเดินทาง').tap()
    page.wait_for_function('region?.d===9')
    assert p('[s.coins,s.growth.open]') == [600, [1, 9]]
    p('openArea(9)')
    assert p('s.coins') == 600, 'paid once'
    page.locator('.fieldHost').tap()
    page.wait_for_function('panel.open')
    assert 'เหลืออีก 3 คำ' in page.locator('dialog').inner_text()
    p('stationAnswer(1);closePanel()')
    assert p('s.station.stamps') == [], 'no stamp before the words'
    for j in range(5):
        p(f'fieldStop({j})')
        page.wait_for_function('panel.open')
        assert p(f'stationWords[{j}][0]') in page.locator('dialog').inner_text()
        page.get_by_role('button', name='เดินสำรวจต่อ').tap()
    assert p('[s.coins,s.station.words]') == [640, [0, 1, 2, 3, 4]], 'three words of 10 and two of 5'
    p('fieldStop(0)')
    page.wait_for_function('panel.open')
    p('closePanel()')
    assert p('s.coins') == 640, 'a word pays once'
    for night, right, wrong in ((0, 'Ticket booth', 'Train'), (1, 'Rowing boat', 'Ticket booth')):
        if night:
            p('toggleFieldTime()')
        coins, stars = p('[s.coins,s.stars]')
        p('seekHost()')
        page.wait_for_function('panel.open')
        page.get_by_role('button', name=wrong, exact=True).tap()
        assert 'ยังไม่ใช่' in page.locator('#warning').inner_text() and p('s.coins') == coins
        page.get_by_role('button', name=right, exact=True).tap()
        assert f'{night + 1} / 10' in page.locator('dialog').inner_text()
        p('closePanel();seekHost()')
        page.wait_for_function('panel.open')
        page.get_by_role('button', name=right, exact=True).tap()
        assert p('[s.coins,s.stars]') == [coins + 35, stars + 1], 'a stamp pays once'
        p('closePanel()')
    p('fieldOverview()')
    assert page.locator('.fieldList').get_by_role('button', name='Bench').count() == 1
    p('closePanel()')

    # ---- 3. Backups: the new fields survive, old files open without them, broken ones are refused. A reload keeps everything.
    back = p('dailyValidateBackup(JSON.parse(JSON.stringify(s)))')
    assert back['station'] == {'words': [0, 1, 2, 3, 4], 'stamps': [0, 1]} and back['growth']['open'] == [1, 9]
    assert back['growth']['got']['station:0'] == 1 and back['growth']['got']['stationStamp:1'] == 1
    assert p('(()=>{const o=JSON.parse(JSON.stringify(s));delete o.station;o.growth.open=[1];o.growth.got={};return "station" in dailyValidateBackup(o)})()') is False
    for bad in ('{words:[5],stamps:[]}', '{words:[],stamps:[2]}', 'null', '3'):
        assert p('(()=>{const o=JSON.parse(JSON.stringify(s));o.station=%s;try{dailyValidateBackup(o);return false}catch{return true}})()' % bad), bad
    page.reload()
    page.wait_for_selector('#world .map')
    assert p('[s.station,s.growth.open,stampCount()]') == [{'words': [0, 1, 2, 3, 4], 'stamps': [0, 1]}, [1, 9], 2]
    missing = p('''()=>[...stationWords.flatMap(w=>[w[0],w[2]]),...stationTasks.map(t=>t[0]),stationHello[0],stationThanks[0]].filter(t=>!voice[t])''')
    assert not missing, missing
    page.close()

    # ---- 4. The map: every stop is on a path that is joined to the start, and no star is under a button when the player is there.
    for size in ((320, 568), (390, 805), (740, 360), (915, 412), (1280, 720)):
        page = start(save(growth={'xp': 9000, 'shown': 20, 'got': {}, 'today': {'day': 0, 'by': {}}, 'open': [1, 9]}), size)
        p = page.evaluate
        p('journey(9)')
        gaps = p('[region.host,...region.stops].map(q=>region.land.graph.snap(q).gap)')
        assert max(gaps) < .01, gaps
        assert p('''()=>{const g=region.land.graph,seen=new Set([0]),todo=[0];while(todo.length)for(const i of g.links[todo.pop()])if(!seen.has(i)){seen.add(i);todo.push(i)};return seen.size===g.nodes.length}'''), 'one network'
        for j in range(5):
            p(f'walkField(region.stops[{j}])')
            page.wait_for_function('!region.frame&&!region.route.length')
            hit = p('''j=>{const b=document.querySelectorAll('.fieldPins .beacon')[j].getBoundingClientRect(),e=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return e?.closest('button')?.getAttribute('aria-label')||e?.className}''', j)
            assert hit == (f'สำรวจ {j + 1}' if j < 3 else f'จุดลับ {j - 2}'), (size, j, hit)
        page.close()
    assert not errors, errors
    browser.close()
print('station ok')
