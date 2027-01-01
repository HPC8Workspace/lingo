"""V0.24 PR B2: the festival squares. All four seasons can be walked, only the one now on; words and talks pay once; the
activity keeps its stamp; old and new backups; no star or person under a button; every line has a voice."""
from playwright.sync_api import sync_playwright
import json, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
KEY = 'lingo-town-homes-v1'
SAVE = {'name': 'Mali', 'coins': 100, 'stars': 5, 'wear': 100, 'own': [0, 100], 'pal': 0, 'pets': [0], 'auto': False, 'seasons': {'stamps': [3]},
        'growth': {'xp': 9000, 'shown': 20, 'got': {}, 'today': {'day': 0, 'by': {}}, 'open': [1]}}
HIT = '''sel=>[...document.querySelectorAll(sel)].map(e=>{const b=e.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
 if(x<0||x>innerWidth)return 'away';const top=document.elementFromPoint(x,y)?.closest('button');return top===e?'ok':top?.className||'none'})'''
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    errors = []
    def start(size=(390, 805)):
        page = browser.new_page(viewport={'width': size[0], 'height': size[1]}, has_touch=True, reduced_motion='reduce')
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.add_init_script("localStorage.getItem('%s')||localStorage.setItem('%s',%s)" % (KEY, KEY, json.dumps(json.dumps(SAVE))))
        page.goto(url)
        page.wait_for_selector('#world .map')
        return page

    page = start()
    p = page.evaluate
    # From the calendar, through the town, into the square.
    p('seasonCalendar()')
    page.get_by_role('button', name='เดินไปงาน', exact=True).tap()
    page.wait_for_function('region?.fair')
    assert p('[region.d,region.season,s.seasons]') == [10, 0, {'stamps': [3]}], 'walking in writes nothing'
    coins = 100
    for season in range(4):
        p(f'dailyState().day={season * 3 + 1};journey(10)')
        assert p('region.season') == season and p('seasonContent[region.season].fair') in page.locator('.fieldName').inner_text()
        for j in range(3):
            for again in (False, True):
                p(f'fieldStop({j})')
                page.wait_for_function('panel.open')
                assert p(f'fairWords[{season}][{j}][0]') in page.locator('dialog').inner_text()
                coins += 0 if again else 10
                assert p('s.coins') == coins, (season, j, again)
                p('closePanel()')
        for g in range(2):
            guest = page.locator('.fairGuest').nth(g)
            assert guest.locator('.badge').is_visible()
            for again in (False, True):
                p(f'seekGuest({g})')
                page.wait_for_function('panel.open')
                page.get_by_role('button', name=p(f'fairTalks[{season}][{g}][5][0]'), exact=True).tap()
                assert 'ยังไม่เข้ากับคำถาม' in page.locator('#warning').inner_text() and p('s.coins') == coins
                page.get_by_role('button', name=p(f'fairTalks[{season}][{g}][3]'), exact=True).tap()
                coins += 0 if again else 8
                assert p('s.coins') == coins and p(f'fairTalks[{season}][{g}][6]') in page.locator('dialog').inner_text()
                p('closePanel()')
            assert not guest.locator('.badge').is_visible()
    assert p('[s.seasons.words.length,s.seasons.talks.length,s.seasons.stamps]') == [12, 8, [3]]
    # Winter already has its stamp: the activity can be played, without a second reward. Finishing leaves the player in the square.
    p('closePanel();seekHost()')
    page.wait_for_function('panel.open')
    page.get_by_role('button', name='ดูกิจกรรม').tap()
    assert 'รับรางวัลฤดูนี้แล้ว' in page.locator('dialog').inner_text()
    page.get_by_role('button', name='เริ่มกิจกรรม', exact=True).tap()
    for name in ('กลาง', 'ซ้าย', 'ขวา'):
        page.get_by_role('button', name=name, exact=True).tap()
    assert p('s.coins') == coins and p('region.fair')
    # The season ends while the player is still inside: the old festival is then only a rehearsal.
    p('closePanel();dailyState().day=13;seekHost()')
    page.wait_for_function('panel.open')
    page.get_by_role('button', name='ดูกิจกรรม').tap()
    assert 'โหมดลองเล่น' in page.locator('dialog').inner_text()
    p('closePanel()')

    # Backups.
    back = p('dailyValidateBackup(JSON.parse(JSON.stringify(s)))')
    assert sorted(back['seasons']['words']) == list(range(12)) and sorted(back['seasons']['talks']) == list(range(8))
    assert back['growth']['got']['fairWord:11'] == 1 and back['growth']['got']['fairTalk:7'] == 1
    assert p('(()=>{const o=JSON.parse(JSON.stringify(s));o.seasons={stamps:[1]};return dailyValidateBackup(o).seasons})()') == {'stamps': [1]}
    for bad in ('{stamps:[],words:[12]}', '{stamps:[],talks:[8]}', '{stamps:[],words:3}'):
        assert p('(()=>{const o=JSON.parse(JSON.stringify(s));o.seasons=%s;try{dailyValidateBackup(o);return false}catch{return true}})()' % bad), bad
    page.reload()
    page.wait_for_selector('#world .map')
    assert p('[s.seasons.words.length,s.seasons.talks.length]') == [12, 8]
    missing = p('''[...fairWords.flat().flatMap(w=>[w[0],w[2]]),...fairHello.map(h=>h[0]),...fairTalks.flat().flatMap(t=>[t[1],t[6]])].filter(t=>!voice[t])''')
    gaps = p('[[29,79],...fairWords.flat().map(w=>w[5]),...fairGuestAt.map(a=>a[1])].map(q=>fairGraph.snap(q).gap)')
    assert max(gaps) < 1, gaps
    assert p('''(()=>{const g=fairGraph,seen=new Set([0]),todo=[0];while(todo.length)for(const i of g.links[todo.pop()])if(!seen.has(i)){seen.add(i);todo.push(i)};return seen.size===g.nodes.length})()'''), 'one network'
    page.close()

    # Nothing of the square lies under another button, wherever the view is.
    for size in ((320, 568), (390, 805), (740, 360), (915, 412), (1280, 720)):
        page = start(size)
        p = page.evaluate
        for season in range(4):
            p(f'dailyState().day={season * 3 + 1};journey(10)')
            for j in range(3):
                p(f'walkField(region.stops[{j}])')
                page.wait_for_function('!region.frame&&!region.route.length')
                hit = p(HIT, '.fieldPins .beacon')
                assert hit[j] == 'ok', (size, season, j, hit)
            for sel, q in (('.fieldHost:not(.fairGuest)', 'region.host'), ('.fairGuest', 'fairGuestAt[0][1]'), ('.fairGuest', 'fairGuestAt[1][1]')):
                p(f'walkField({q})')
                page.wait_for_function('!region.frame&&!region.route.length')
                hit = p(HIT, sel)
                assert hit[1 if '[1][1]' in q else 0] == 'ok', (size, season, q, hit)
        page.close()
    assert not errors, errors
    assert not missing, missing
    browser.close()
print('fairwalk ok')
