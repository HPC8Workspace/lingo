"""V0.18 fixes: house arrow buttons walk, the purple sparkle opens the pet's secret mission while the
out-of-town friend pages stay reachable from their own entry points, and the beach is free."""
from playwright.sync_api import sync_playwright, expect
import sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
# A new save now meets the start screen (tests/start.py covers that). These tests need the game itself, so they start
# from the smallest old save: it opens as Mali with the defaults a brand new game used to have.
BLANK = """if(!localStorage.getItem('lingo-town-homes-v1'))localStorage.setItem('lingo-town-homes-v1','{"name":"Mali"}')"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    errors = []

    def open_page():
        page = browser.new_page(viewport={'width': 390, 'height': 805}, has_touch=True, reduced_motion='reduce')
        page.on('pageerror', lambda err: errors.append(str(err)) or print(err))
        page.add_init_script(BLANK)
        page.goto(url)
        page.wait_for_selector('#world')
        return page

    # ---- 1. House arrows: both buttons walk Mali, and the names no longer collide with the race.
    page = open_page()
    p = page.evaluate
    assert p('typeof homeStride') == 'function' and p('typeof stride') == 'function' and p('stride.length') == 2
    p('home()')
    page.wait_for_function('indoors&&indoors.x===50')
    right = page.get_by_role('button', name='เดินไปทางขวา')
    left = page.get_by_role('button', name='เดินไปทางซ้าย')
    assert right.get_attribute('onclick') == 'homeStride(1)' and left.get_attribute('onclick') == 'homeStride(-1)'
    right.tap()
    page.wait_for_function('indoors.x>50')
    x_right = p('indoors.x')
    page.wait_for_function('!indoors.route.length', timeout=8000)
    left.tap()
    page.wait_for_function(f'indoors.x<{x_right}')
    page.wait_for_function('!indoors.route.length', timeout=8000)
    assert p('indoors.x') < x_right

    # ---- 2. Purple sparkle on the map -> the pet's secret mission (not the friend page).
    page.close()
    page = open_page()
    p = page.evaluate
    assert p('typeof meetPet') == 'function' and p('typeof meet') == 'function'
    assert p('[0,1,2].every(j=>!pending(j))')
    p('pets[0][3].forEach(k=>{if(!s.book.includes(k))s.book.push(k)});s.coins=0;save();map()')
    assert p('pending(0)')
    beacon = page.locator('.beacon.mystery')
    assert beacon.count() == 1 and beacon.get_attribute('onclick') == 'seek(0)'
    beacon.tap()
    expect(page.locator('#heading')).to_have_text('ภารกิจลับ', timeout=15000)
    right_word, wrong_word = p('words[pets[0][6]][0]'), p('words[pets[0][3].find(k=>k!==pets[0][6])][0]')
    page.get_by_role('button', name=wrong_word, exact=True).tap()
    assert 'ลองอีกครั้ง' in page.locator('#warning').inner_text() and p('s.pets.includes(0)') is False
    page.get_by_role('button', name=right_word, exact=True).tap()
    expect(page.locator('#heading')).to_have_text('ได้เพื่อนใหม่!')
    assert p('[s.pets.includes(0),s.coins]') == [True, 30]
    p('closePanel()')
    # Walking onto the secret spot opens the same mission for the next pet.
    p('pets[1][3].forEach(k=>{if(!s.book.includes(k))s.book.push(k)});save();arrival(secretNodes[1])')
    expect(page.locator('#heading')).to_have_text('ภารกิจลับ')
    p('closePanel()')

    # ---- The out-of-town friend pages still open from their own entry points.
    p('social()')
    expect(page.locator('#heading')).to_have_text('เพื่อนต่างเมือง')
    page.locator('.suitors .card').first.tap()
    expect(page.locator('#heading')).to_have_text(p('locals[0][0]+" · "+locals[0][1]'))
    p('closePanel()')
    p('journey(0)')
    page.wait_for_function('region&&region.d===0')
    page.locator('.fieldLove').tap()
    expect(page.locator('.suitors .card')).to_have_count(2, timeout=15000)
    page.locator('.suitors .card').first.tap()
    expect(page.locator('#heading')).to_have_text(p('locals[0][0]+" · "+locals[0][1]'), timeout=15000)
    p('closePanel()')
    page.close()

    # ---- 3. Beach is free; the farm, mountain and cave still cost 200 once.
    page = open_page()
    p = page.evaluate
    assert p('[playerLevel(),s.coins]') == [1, 120]
    assert p('priceTable.area.slice(0,4).map(x=>x.coins)') == [0, 200, 200, 200]
    assert p("priceTable.area[9].coins") == 300
    assert p('[areaOpen(0),areaOpen(1),areaOpen(2),areaOpen(3)]') == [True, False, False, False]
    p('s.coins=0;save();journey(0)')
    page.wait_for_function('region&&region.d===0')
    assert p('[s.coins,s.growth.open]') == [0, []]
    assert page.locator('dialog[open]').count() == 0, 'no gate in front of the beach'
    for d, level in [(1, 4), (2, 7), (3, 12)]:
        p(f'map();s.coins=199;s.growth.xp=xpTotalFor({level});save();journey({d})')
        gate = page.get_by_role('button', name='เปิดและเดินทาง')
        expect(gate).to_be_disabled()
        assert 'ขาดอีก 1 เหรียญ' in page.locator('dialog').inner_text()
        p('closePanel();s.coins=200;save()')
        p(f'journey({d})')
        gate.tap()
        page.wait_for_function(f'region&&region.d=={d}')
        assert p('s.coins') == 0 and p('s.growth.open.includes(%d)' % d)
    assert not errors, errors
print('regress ok')
