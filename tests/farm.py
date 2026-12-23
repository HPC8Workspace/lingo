"""V0.20 PR B: the farm. Opening it, free seeds, planting, watering, growing only on watered nights, harvest, the box, the
vegetable book, more plots by level, both ways in, the morning card, backups, old saves and the test panel's seed button.
Needs the normal build served at the URL (default http://127.0.0.1:8000/trails/) like the other tests."""
from playwright.sync_api import sync_playwright
import functools, http.server, json, os, pathlib, subprocess, sys, tempfile, threading
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
root = pathlib.Path(__file__).resolve().parent.parent
KEY = 'lingo-town-homes-v1'
XP = {1: 0, 4: 270, 8: 1050, 12: 2310}       # XP at the start of each level


def save(lv=4, **more):
    return {'name': 'Mali', 'coins': 500, 'wear': 100, 'own': [0, 100], 'hair': 1, 'tone': 2,
            'growth': {'xp': XP[lv], 'shown': lv, 'got': {}, 'today': {'day': 0, 'by': {}}, 'open': []}, **more}


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    errors = []

    def open_page(data, base=url, size=(390, 805)):
        page = browser.new_page(viewport={'width': size[0], 'height': size[1]}, has_touch=True, reduced_motion='reduce')
        page.on('pageerror', lambda err: errors.append(str(err)) or print(err))
        page.add_init_script("if(!localStorage.getItem('%s'))localStorage.setItem('%s',%s)" % (KEY, KEY, json.dumps(json.dumps(data))))
        page.goto(base)
        page.wait_for_selector('#world')
        return page

    text = lambda page: page.locator('dialog').inner_text()

    def sleep(page):
        page.evaluate('phoneSleep()')
        page.wait_for_function("!document.querySelector('.scene')")
        page.wait_for_selector('dialog[open]')
        return text(page)

    # ---- 1. The levels in the test match the game, the farm costs 200 at Lv4, and opening it gives 4 carrot seeds once.
    page = open_page(save(1))
    p = page.evaluate
    assert [p('levelAt(%d)' % XP[n]) for n in (1, 4, 8, 12)] == [1, 4, 8, 12]
    p('journey(1)')
    assert not p('!!region') and 'Lv 4' in text(page) and p('s.farm===undefined'), 'Lv1 cannot enter, and no farm is saved yet'
    page.close()
    page = open_page(save())
    p = page.evaluate
    p('journey(1)')
    page.get_by_role('button', name='เปิดและเดินทาง').click()
    assert p('s.coins') == 300 and p('region.d') == 1 and p('s.farm.seeds') == [4, 0, 0, 0, 0, 0] and p('s.farm.gift') is True
    assert 'เมล็ดแครอตฟรี 4 ซอง' in p("document.querySelector('#toast').textContent")
    p('map();journey(1)')
    assert p('s.farm.seeds[0]') == 4, 'the gift comes once'

    # ---- 2. Two ways in: the dock button opens the plots at once, tapping the bed in the picture walks there first.
    page.locator('.farmShort').click()
    page.wait_for_selector('.plots')
    assert page.locator('.plot').count() == 4 and page.get_by_role('button', name='Water all').count() == 0
    p('closePanel()')
    p('fieldTap([37,42])')
    page.wait_for_selector('.plots')
    p('closePanel()')
    page.locator('.farmPin').click()
    page.wait_for_selector('.plots')

    # ---- 3. Plant, water, sleep. The button of a plot follows its state, in English and Thai.
    plot = lambda i: page.locator('.plot').nth(i)
    plot(0).get_by_role('button', name='Plant · ปลูก').click()
    assert 'Carrot · แครอต' in text(page) and '4 ซอง' in text(page) and 'Tulip' not in text(page)
    page.locator('dialog .card.row').first.click()
    assert p('s.farm.seeds[0]') == 3 and p('s.farm.plots[0]') == {'c': 0, 'g': 0, 'w': 0}
    p('farmPlant(1,0)')
    p('farmPlant(1,0)')                                   # an occupied plot takes no second seed
    p('farmPlant(5,0)')                                   # a plot that is not open yet
    p('farmPlant(2,3)')                                   # a seed the player does not have
    assert p('s.farm.seeds[0]') == 2 and p('s.farm.plots.filter(p=>p.c>=0).length') == 2
    assert 'โตแล้ว 0/2 คืน' in plot(0).inner_text() and p('farmWaiting()') == 2
    plot(0).get_by_role('button', name='Water · รดน้ำ').click()
    assert plot(0).get_by_role('button', name='Watered · รดแล้ว').is_disabled() and p('farmWaiting()') == 1
    assert p("document.querySelector('.farmShort em').textContent") == '1'
    card = sleep(page)                                    # plot 0 was watered, plot 1 was not
    assert p('s.farm.plots.slice(0,2).map(p=>p.g)') == [1, 0], 'only a watered plant grows'
    assert 'Your plants grew overnight!' in card and "Don't forget to water your plants." in card and 'ready to harvest' not in card, card
    page.get_by_role('button', name='ไปที่ไร่').click()
    assert p('region.d') == 1
    card = sleep(page)                                    # nothing was watered: nothing grows, nothing dies
    assert p('s.farm.plots.slice(0,2).map(p=>[p.c,p.g])') == [[0, 1], [0, 0]] and 'grew overnight' not in card
    p('farmWater(0)')
    card = sleep(page)
    assert 'Your carrots are ready to harvest!' in card and p('cropReady(s.farm.plots[0])'), card
    p('farmWater(0)')
    assert p('s.farm.plots[0].g') == 2, 'a ripe plant waits, it does not grow or need water'
    sleep(page)
    assert p('s.farm.plots[0].g') == 2

    # ---- 4. Harvest: the first of a kind goes in the book with +5 coins and 15 XP once, the crop goes in the box.
    p('farmBoard()')
    coins, xp = p('s.coins'), p('growth().xp')
    plot(0).get_by_role('button', name='Harvest · เก็บเกี่ยว').click()
    assert 'These carrots are crunchy and sweet.' in text(page) and '+15 XP' in text(page)
    assert page.locator('dialog button', has_text='ฟังอีกครั้ง').count() == 0, 'a new sentence has no sound yet'
    assert p('s.coins') == coins + 5 and p('growth().xp') == xp + 15 and p('s.farm.box[0]') == 1 and p('s.farm.book') == [0]
    assert p('s.farm.plots[0].c') == -1
    p('farmHarvest(0)')
    assert p('s.farm.box[0]') == 1, 'an empty plot gives nothing'
    p('Object.assign(s.farm.plots[1],{c:0,g:2});farmBoard();farmHarvest(1)')
    assert p('s.coins') == coins + 5 and p('growth().xp') == xp + 15 and p('s.farm.box[0]') == 2 and p('s.farm.grown') == 2
    p('farmBox()')
    assert 'Carrot · แครอต' in text(page) and '× 2' in text(page)
    p('farmBook()')
    assert text(page).count('เก็บเกี่ยวครั้งแรกเพื่อเปิด') == 5
    # Sleeping quickly through many days: the box grows with the seeds spent, no coins come from it here.
    assert p('s.coins') == coins + 5

    # ---- 5. The sleep sheet names the dry plots.
    p('closePanel();Object.assign(s.farm.plots[0],{c:0,g:0,w:0});save();sleepAsk()')
    assert 'แปลงผักที่ยังไม่รดน้ำ 1 แปลง' in text(page)

    # ---- 6. Reload and backup: the plots are still there; broken files are refused; a file without a farm restores.
    before = p('JSON.parse(JSON.stringify(s.farm))')
    page.reload()
    page.wait_for_selector('#world')
    assert p('s.farm') == before
    assert p('dailyValidateBackup(JSON.parse(JSON.stringify(s))).farm') == before and p("dailyValidateBackup(JSON.parse(JSON.stringify(s))).growth.got['crop:0']") == 1
    refused = lambda change: p("(()=>{const x=JSON.parse(JSON.stringify(s));%s;try{dailyValidateBackup(x);return false}catch{return true}})()" % change)
    for change in ['x.farm.plots.pop()', 'x.farm.plots[0].c=6', 'x.farm.plots[0].g=9', 'x.farm.plots[0].w=9999', 'x.farm.seeds[0]=1000',
                   'x.farm.seeds.push(1)', 'x.farm.box[1]=-1', 'x.farm.book=[7]', 'x.farm.gift=1', 'x.farm.sold=-1', 'x.farm=[]']:
        assert refused(change), change
    assert not refused('0')
    assert p("(()=>{const x=JSON.parse(JSON.stringify(s));delete x.farm;return dailyValidateBackup(x).farm===undefined})()")
    page.close()

    # ---- 7. A V0.19 save that already opened the farm gets its seeds on the first visit. Sleeping before that adds no farm.
    old = save(4)
    old['growth']['open'] = [1]
    page = open_page(old)
    p = page.evaluate
    card = sleep(page)
    assert p('s.farm===undefined') and 'ไปที่ไร่' not in card
    p('closePanel();journey(1)')
    assert p('s.farm.seeds[0]') == 4 and p('s.coins') == 500
    page.close()

    # ---- 8. Level 8 has 6 plots and "Water all", level 12 has 8.
    for lv, n in ((8, 6), (12, 8)):
        data = save(lv)
        data['growth']['open'] = [1]
        page = open_page(data)
        p = page.evaluate
        p('journey(1);farm().plots.forEach(p=>{p.c=0});farmBoard()')
        assert page.locator('.plot').count() == n and p('farmDry()') == n
        page.get_by_role('button', name='Water all').click()
        assert p('farmDry()') == 0 and p('s.farm.plots.filter(p=>p.w).length') == n, 'plots that are not open are not touched'
        page.close()

    # ---- 9. The board fits: 2 columns upright, 4 across, no text wider than its button, nothing past the edge.
    for size, columns in (((320, 568), 2), ((360, 640), 2), ((390, 805), 2), ((844, 390), 4)):
        data = save(12, farm={'plots': [{'c': c, 'g': g, 'w': 0} for c, g in ((0, 0), (1, 1), (2, 3), (3, 3), (4, 4), (5, 5), (5, 1), (-1, 0))],
                              'seeds': [1] * 6, 'box': [0] * 6, 'book': [], 'gift': True, 'sold': 0, 'grown': 0})
        page = open_page(data, size=size)
        p = page.evaluate
        p('farmBoard()')
        page.wait_for_timeout(300)
        assert p("getComputedStyle(document.querySelector('.plots')).gridTemplateColumns.split(' ').length") == columns, size
        bad = p("""()=>[...document.querySelectorAll('.plot button,.plot .soil,.plot')].filter(e=>{const r=e.getBoundingClientRect(),d=panel.getBoundingClientRect();
          return e.scrollWidth>e.clientWidth+2&&!e.matches('.soil')||r.right>d.right||r.left<d.left}).map(e=>e.textContent.trim())""")
        assert not bad, (size, bad)
        page.close()

    # ---- 10. The test build has the seed button, the normal build does not.
    assert 'trialSeeds' not in (root / 'build/trails/index.html').read_text(encoding='utf8')
    out = pathlib.Path(tempfile.mkdtemp()) / 'trails'
    subprocess.run([sys.executable, 'pack.py'], cwd=root, check=True, capture_output=True, env={**os.environ, 'LINGO_TRIAL': '1', 'LINGO_OUT': str(out)})
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(out.parent))
    handler.log_message = lambda *a: None
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    page = open_page(save(), 'http://127.0.0.1:%d/trails/' % server.server_address[1])
    p = page.evaluate
    p('trialPanel()')
    page.get_by_role('button', name='+เมล็ดอย่างละ 5').click()
    assert p('s.farm.seeds') == [5] * 6 and p('s.farm.gift') is False
    page.close()
    server.shutdown()
    assert not errors, errors
    browser.close()
print('farm ok')
