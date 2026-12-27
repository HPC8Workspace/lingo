"""V0.24 PR A: Mina, Hana, Ruby and Iris stand in the four outside areas, across the plaza from the first friend.
They cover no star, sign, host or button at any size; a tap walks there and opens the right friend page; "!" is there while
today's talk counts; the host's mission and the save stay as they were."""
from playwright.sync_api import sync_playwright
import json, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
KEY = 'lingo-town-homes-v1'
save = {'name': 'Mali', 'coins': 900, 'stars': 5, 'wear': 100, 'own': [0, 100], 'pal': 1, 'pets': [0, 1], 'auto': False,
        'growth': {'xp': 9000, 'shown': 20, 'got': {}, 'today': {'day': 0, 'by': {}}, 'open': [1, 2, 3]}}
NAMES = ['Mina', 'Hana', 'Ruby', 'Iris']
SIZES = [(320, 568), (360, 740), (390, 805), (412, 915), (740, 360), (915, 412), (1280, 720)]
# The drawn figure is narrower than its square button, so the middle 44% of the button counts as the person.
CLASH = '''()=>{const box=e=>{const r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom}}
 const body=e=>{const b=box(e),w=b.r-b.l;return {...b,l:b.l+w*.28,r:b.r-w*.28}}
 const hit=(a,b)=>a.l<b.r-1&&b.l<a.r-1&&a.t<b.b-1&&b.t<a.b-1
 const me=$('.fieldFriend'),mine=[body(me),box(me.querySelector('strong'))]
 const others=[...document.querySelectorAll('.fieldPins button,.fieldHost:not(.fieldFriend) strong')].map(e=>[e,box(e)])
 others.push([$('.fieldHost'),body($('.fieldHost'))])
 return others.filter(([,b])=>mine.some(m=>hit(m,b))).map(([e])=>e.className+' '+(e.getAttribute('aria-label')||e.textContent))}'''
HUD = '''()=>{const r=$('.fieldFriend').getBoundingClientRect(),w=r.width,m={l:r.left+w*.28,r:r.right-w*.28,t:r.top,b:r.bottom}
 return [...document.querySelectorAll('.townBack,.fieldName,.fieldCorner>*,.fieldPassport,.fieldDock,.fieldOverview')].filter(e=>{const b=e.getBoundingClientRect()
  return m.l<b.right&&b.left<m.r&&m.t<b.bottom&&b.top<m.b}).map(e=>e.className)}'''

def start(browser, size, data, errors):
    page = browser.new_page(viewport={'width': size[0], 'height': size[1]}, has_touch=True, reduced_motion='reduce')
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.add_init_script("localStorage.getItem('%s')||localStorage.setItem('%s',%s)" % (KEY, KEY, json.dumps(json.dumps(data))))
    page.goto(url)
    page.wait_for_selector('#world .map')
    return page

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    errors = []
    for size in SIZES:
        page = start(browser, size, save, errors)
        p = page.evaluate
        for d, name in enumerate(NAMES):
            where = f'{name} {size}'
            p(f'journey({d})')
            page.wait_for_selector('.fieldFriend')
            assert page.locator('.fieldFriend strong').inner_text() == name, where
            assert not (bad := p(CLASH)), (where, bad)
            # The player walks to her side, then she is fully in view and free of the buttons around the scene.
            p('walkField(region.friend[1])')
            page.wait_for_function('!region.frame&&!region.route.length')
            box = page.locator('.fieldFriend').bounding_box()
            assert box['x'] + box['width'] * .28 >= 0 and box['x'] + box['width'] * .72 <= size[0], (where, box)
            assert not (bad := p(HUD)), (where, bad)
            stop = p('[region.p,region.land.graph.snap(region.friend[1]).xy]')
            assert stop[0] == stop[1], (where, 'the stop is on a path', stop)
        page.close()

    page = start(browser, (390, 805), save, errors)
    p = page.evaluate
    before = json.loads(p(f"localStorage.getItem('{KEY}')"))
    for d, name in enumerate(NAMES):
        p(f'journey({d})')
        badge = page.locator('.fieldFriend .badge')
        assert badge.is_visible(), name
        # A real tap, after dragging her into view.
        p('region.pan=Math.min(region.maxPan,region.width*region.friend[0][0]/100-world.clientWidth/2);drawRegion(region)')
        page.locator('.fieldFriend').tap()
        page.wait_for_function('panel.open')
        assert name in page.locator('#heading').inner_text(), name
        # Today's talk is used up: the "!" goes at once, and stays away when the area opens again.
        p(f'loveWarm({d + 4},true)')
        assert not badge.is_visible(), name
        p(f'closePanel();journey({d})')
        assert not page.locator('.fieldFriend .badge').is_visible(), name
        # The first friend still has his own mission window, not the friend page.
        p('seekHost()')
        page.wait_for_function('panel.open')
        assert 'ภารกิจของ' in page.locator('#heading').inner_text(), name
        p('closePanel()')
        # The map window shows both and goes to the right one.
        p('fieldOverview()')
        assert page.locator('.miniHost').count() == 2
        page.locator('.fieldList').get_by_role('button', name=name, exact=True).click()
        page.wait_for_function("panel.open&&!document.querySelector('.fieldMini')")
        assert name in page.locator('#heading').inner_text(), name
        p('closePanel()')
        # The E key opens the nearest: the player stands beside her.
        page.keyboard.press('e')
        page.wait_for_function('panel.open')
        assert name in page.locator('#heading').inner_text(), name
        p('closePanel()')
    after = json.loads(p(f"localStorage.getItem('{KEY}')"))
    assert not {k for k in after if k not in before} - {'love', 'farm', 'daily', 'clock', 'palLog', 'wardrobe', 'jobs'}, set(after) - set(before)
    # Shops and the firefly garden have no second friend.
    p('palProgress().grove=true')
    for d in (4, 5, 6, 7, 8):
        p(f'journey({d})')
        assert page.locator('.fieldFriend').count() == 0, d
    # The picture of the cave gate is in front of its glow.
    p('palProgress().grove=false;journey(3)')
    assert p("getComputedStyle($('.fieldPins .groveGate img')).position") == 'relative'
    page.close()
    assert not errors, errors
    browser.close()
print('areafriends ok')
