"""Top-right buttons in outdoor scenes (moon, time/phone, the suitor's name) are one flex column: no overlap at any size."""
from playwright.sync_api import sync_playwright
import os, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
browser_path = next(p for p in ('/usr/bin/chromium', '/usr/bin/google-chrome') if os.path.exists(p))

SAVE = """localStorage.setItem('lingo-town-homes-v1',JSON.stringify({name:'Mali',coins:900,stars:5,wear:100,own:[0,100],
growth:{xp:9000,shown:20,got:{},today:{day:0,by:{}},open:[1,2,3]}}))"""
VIEWS = {'narrow 360x740': (360, 740), 'narrow 360x800': (360, 800), 'tall 20:9 portrait': (412, 915),
         'phone 390x805': (390, 805), 'long 20:9 landscape': (915, 412), 'small landscape': (740, 360),
         '20:9 360x800': (360, 800), '20:9 landscape 800x360': (800, 360), 'tiny 320x568': (320, 568)}
SCENES = {'beach': (0, 3), 'farm': (1, 3), 'pine': (2, 3), 'cave': (3, 3), 'market': (5, 2)}   # scene: (journey id, buttons expected in the corner)
GAP = 0.5   # em, the same for every pair

def box(page, selector):
    return page.eval_on_selector(selector, 'e=>{const r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom}}')

def overlap(a, b):
    return a['l'] < b['r'] - .5 and b['l'] < a['r'] - .5 and a['t'] < b['b'] - .5 and b['t'] < a['b'] - .5

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=browser_path, args=['--no-sandbox'])
    errors = []
    for view, (w, h) in VIEWS.items():
        for scene, (d, count) in SCENES.items():
            page = browser.new_page(viewport={'width': w, 'height': h}, has_touch=True, reduced_motion='reduce')
            page.on('pageerror', lambda err: errors.append(str(err)) or print(err))
            page.add_init_script(SAVE)
            page.goto(url)
            page.wait_for_selector('#world')
            page.evaluate(f'journey({d})')
            page.wait_for_selector('.fieldTime')
            where = f'{scene} @ {view}'
            # The three buttons by name, so the check also bites on a layout that is not a column.
            kids = page.locator('.fieldTime, .townPhone, .fieldLove')
            assert page.locator('.fieldCorner > *').count() == count, f'{scene} @ {view}: the buttons are not in .fieldCorner'
            assert kids.count() == count, f'{where}: expected {count} buttons, got {kids.count()}'
            boxes = [kids.nth(i).evaluate('e=>{const r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom}}') for i in range(count)]
            for i in range(count):
                assert kids.nth(i).evaluate('e=>getComputedStyle(e).position') != 'absolute', f'{where}: button {i} is still absolute'
                assert boxes[i]['l'] >= 0 and boxes[i]['r'] <= w and boxes[i]['t'] >= 0 and boxes[i]['b'] <= h, f'{where}: button {i} off screen'
                for j in range(i + 1, count):
                    assert not overlap(boxes[i], boxes[j]), f'{where}: buttons {i} and {j} overlap {boxes[i]} {boxes[j]}'
            # One column, right edges lined up, equal gaps (fixed gap in em of the scene's font size).
            em = page.eval_on_selector('.fieldCorner', 'e=>parseFloat(getComputedStyle(e).fontSize)')
            gaps = [boxes[i + 1]['t'] - boxes[i]['b'] for i in range(count - 1)]
            assert all(abs(g - GAP * em) < 1.5 for g in gaps), f'{where}: gaps {gaps} should all be {GAP * em}'
            assert all(abs(b['r'] - boxes[0]['r']) < 1.5 for b in boxes), f'{where}: right edges differ'
            # The group also stays clear of the other controls around the scene.
            for other in ('.townBack', '.fieldName', '.fieldOverview', '.fieldPassport', '.fieldDock'):
                o = box(page, other)
                for i, b in enumerate(boxes):
                    assert not overlap(b, o), f'{where}: button {i} overlaps {other}'
            # The bottom row: the farm has one more button in the dock, and it must still fit between the round buttons.
            dock = box(page, '.fieldDock')
            for other in ('.fieldPassport', '.fieldOverview'):
                assert not overlap(dock, box(page, other)), f'{where}: the dock overlaps {other}'
            if scene == 'farm':
                assert page.locator('.farmShort').count() == 1 and page.locator('.farmPin').count() == 1, where
                for own in ('.farmPin',):
                    pin = box(page, own)
                    assert pin['l'] >= 0 and pin['r'] <= w, f'{where}: the farm sign is cut off {pin}'
                    assert not any(overlap(pin, b) for b in boxes), f'{where}: the farm sign is under a corner button'
            else:
                assert page.locator('.farmShort, .farmPin').count() == 0, where
            if scene == 'farm':
                assert 'Finn' in kids.nth(2).inner_text() or kids.nth(2).get_attribute('class').startswith('fieldLove') or 'fieldLove' in kids.nth(2).get_attribute('class')
            page.close()
    assert not errors, errors
    browser.close()
print('hud ok')
