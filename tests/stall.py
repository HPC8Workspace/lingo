"""V0.21 PR A: the player's stall. Buying it once, shelf and box, the English sign, reload, backups, button overlap.
Needs the normal build served at the URL (default http://127.0.0.1:8000/trails/) like the other tests."""
from playwright.sync_api import sync_playwright
import json, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
KEY = 'lingo-town-homes-v1'
XP = {1: 0, 4: 270, 6: 600, 12: 2310}


def save(lv=6, box=(12, 0, 3, 2, 0, 1), coins=500, **more):
    return {'name': 'Mali', 'coins': coins, 'wear': 100, 'own': [0, 100], 'hair': 1, 'tone': 2, 'auto': False,
            'growth': {'xp': XP[lv], 'shown': lv, 'got': {}, 'today': {'day': '', 'by': {}}, 'open': [1]},
            'farm': {'plots': [{'c': -1, 'g': 0, 'w': 0}] * 8, 'seeds': [0] * 6, 'box': list(box), 'book': [], 'gift': True, 'sold': 0, 'grown': 0}, **more}


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    errors = []

    def open_page(data, size=(390, 805)):
        page = browser.new_page(viewport={'width': size[0], 'height': size[1]}, has_touch=True, reduced_motion='reduce')
        page.on('pageerror', lambda err: errors.append(str(err)) or print(err))
        page.add_init_script("if(!localStorage.getItem('%s'))localStorage.setItem('%s',%s)" % (KEY, KEY, json.dumps(json.dumps(data))))
        page.goto(url)
        page.wait_for_selector('#world')
        page.evaluate('journey(5)')
        page.wait_for_selector('.myShop')
        return page

    text = lambda page: page.locator('dialog').inner_text()

    # ---- 1. Below Lv6 or short of coins: the condition is shown and nothing is taken.
    for data, said in ((save(lv=4), 'ปลดล็อกที่ Lv 6'), (save(coins=299), 'ขาดอีก 1 เหรียญ')):
        page = open_page(data)
        page.locator('.myShop').click()
        assert said in text(page) and page.get_by_role('button', name='เปิดร้าน').is_disabled(), text(page)
        page.evaluate('stallBuy()')
        assert page.evaluate('s.stall===undefined&&s.coins===%d' % data['coins'])
        page.close()

    # ---- 2. Paid once. Only the market opens it.
    page = open_page(save())
    p = page.evaluate
    page.locator('.myShop').click()
    page.get_by_role('button', name='เปิดร้าน').click()
    p('stallBuy();stallBuy()')
    assert p('s.coins') == 200 and p('s.stall.shelf.length') == 2 and 'Closed' in text(page)
    assert page.get_by_role('button', name='เขียนป้าย').is_disabled()

    # ---- 3. Shelf and box always add up; two kinds in two slots, nine a slot.
    total = '(()=>s.farm.box.map((n,c)=>n+stallCount(c)))()'
    before = p(total)
    plus = lambda th: page.get_by_role('button', name='วาง ' + th, exact=True)
    for _ in range(9):
        plus('แครอต').click()
    assert plus('แครอต').is_disabled()
    plus('ทิวลิป').click()
    assert plus('ข้าวโพด').is_disabled()
    p('stallMove(0,1);stallMove(3,1);stallMove(0,5);stallMove(4,-1)')
    assert p('s.stall.shelf') == [{'c': 0, 'n': 9}, {'c': 2, 'n': 1}] and p(total) == before
    page.get_by_role('button', name='เก็บ แครอต คืน').click()
    assert p('s.farm.box[0]') == 4 and p(total) == before

    # ---- 4. The sign: a wrong word or price is refused and can be tried again; then the stall opens.
    page.get_by_role('button', name='เขียนป้าย').click()
    pick = lambda t: page.locator('.stallPicks').get_by_role('button', name=t, exact=True).click()
    pick('carrot')
    pick('twenty-six')
    page.get_by_role('button', name='ติดป้าย').click()
    assert 'พหูพจน์' in page.locator('#warning').inner_text() and p('s.stall.sign.c') == -1
    pick('carrots')
    pick('sixteen' if page.get_by_role('button', name='sixteen', exact=True).count() else 'thirty-six')
    page.get_by_role('button', name='ติดป้าย').click()
    assert 'ราคา' in page.locator('#warning').inner_text() and p('s.stall.sign.c') == -1
    p('stallFlip()')
    assert not p('s.stall.sign.open')
    pick('twenty-six')
    page.get_by_role('button', name='ติดป้าย').click()
    assert 'Fresh carrots • twenty-six coins each' in text(page)
    page.get_by_role('button', name='เปิดร้าน', exact=True).click()
    assert p('s.stall.sign') == {'c': 0, 'open': True} and 'Open' in text(page)
    assert p('[0,1,2,3,4,5].map(stallPrice)') == [26, 31, 48, 66, 84, 138] and p('priceWords(138)') == 'one hundred and thirty-eight'

    # ---- 5. Closing the app keeps the shelf and the sign.
    kept = p('s.stall')
    page.reload()
    page.wait_for_selector('#world')
    assert p('s.stall') == kept and p('s.coins') == 200

    # ---- 6. Backups: the stall comes back; a file without it restores; a broken one is refused.
    assert p('dailyValidateBackup(JSON.parse(JSON.stringify(s))).stall') == kept
    assert p('(()=>{const d=JSON.parse(JSON.stringify(s));delete d.stall;return dailyValidateBackup(d).stall===undefined})()')
    for bad in ('d.stall.shelf[0].n=10', 'd.stall.shelf[1]={c:0,n:1}', 'd.stall.shelf.pop()', 'd.stall.sign={c:5,open:false}',
                'd.stall.sign={c:-1,open:true}', 'd.stall.tier=4', 'delete d.stall.sign'):
        assert p("(()=>{const d=JSON.parse(JSON.stringify(s));%s;try{dailyValidateBackup(d);return false}catch{return true}})()" % bad), bad

    # ---- 7. Taking the advertised goods back takes the sign down.
    p('journey(5);myShop();for(let i=0;i<9;i++)stallMove(0,-1)')
    assert p('s.stall.sign') == {'c': -1, 'open': False} and p(total) == before
    p('journey(4);myShop()')
    assert not p('panel.open') and page.locator('.myShop').count() == 0
    page.close()

    # ---- 8. The market buttons do not cover each other or the corner buttons, from 360 px to 915x412.
    for size in ((360, 640), (390, 805), (915, 412), (740, 360)):
        page = open_page(save(), size)
        boxes = page.evaluate('''[...document.querySelectorAll('.fieldView .shopWork,.fieldCorner>*,.fieldBar>.townBack,.fieldBar>.fieldName,.fieldDock')]
          .map(e=>{const r=e.getBoundingClientRect();return [e.className,r.left,r.top,r.right,r.bottom]}).filter(b=>b[3]>b[1])''')
        for i, a in enumerate(boxes):
            for b in boxes[i + 1:]:
                if 'myShop' in a[0] or 'myShop' in b[0]:
                    assert a[3] <= b[1] + .5 or b[3] <= a[1] + .5 or a[4] <= b[2] + .5 or b[4] <= a[2] + .5, (size, a, b)
        page.screenshot(path='/tmp/stall-%dx%d.png' % size)
        page.evaluate('myShop();stallBuy();stallMove(0,1);stallMove(2,1)')
        assert page.evaluate('panel.scrollWidth<=panel.clientWidth'), size
        page.screenshot(path='/tmp/stallpanel-%dx%d.png' % size)
        page.close()

    assert not errors, errors
    browser.close()
print('stall ok')
