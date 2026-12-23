"""V0.20 PR D: Ben's seed shop. Buying with an English answer, selling inside his daily budget, orders, the microphone bonus.
Needs the normal build served at the URL (default http://127.0.0.1:8000/trails/) like the other tests."""
from playwright.sync_api import sync_playwright
import json, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
KEY = 'lingo-town-homes-v1'
XP = {1: 0, 4: 270, 8: 1050, 12: 2310}


def save(lv=8, box=(0,) * 6, coins=500, **more):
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
        page.wait_for_selector('.seedShop')
        return page

    text = lambda page: page.locator('dialog').inner_text()
    nav = lambda p, n=1: p("(()=>{const now=Date.now;Date.now=()=>now()+%d*864e5})()" % n)
    MIC = "t=>{run.spoken=t;benReply(t)}"            # what record() leaves when the player sends what was heard

    # ---- 1. The button is at Ben's stall only and does not cover the job button; the shop does not open elsewhere.
    page = open_page(save())
    p = page.evaluate
    a, b = page.locator('.seedShop').bounding_box(), page.locator('.shopWork:not(.seedShop):not(.myShop)').bounding_box()
    assert a['y'] + a['height'] <= b['y'] + .5, (a, b)
    p('journey(4)')
    assert page.locator('.seedShop').count() == 0
    p('benShop()')
    assert not p('panel.open')

    # ---- 2. Buy: only crops of the player's level, three kinds at once, never more than the coins.
    p('journey(5)')
    page.locator('.seedShop').click()
    assert 'Welcome to my seed shop!' in text(page) and text(page).count('ปลดล็อกที่ Lv') == 2 and page.locator('.goods .workQuantity').count() == 4
    plus = lambda th: page.get_by_role('button', name='เพิ่ม ' + th, exact=True)
    for th in ('แครอต', 'แครอต', 'ทิวลิป', 'เดซี่'):
        plus(th).click()
    assert plus('ข้าวโพด').is_disabled() and p('benCart') == [2, 1, 1, 0, 0, 0] and p("cartSum(benCart,'seed')") == 50
    p('benCartStep(5,1);benCartStep(3,1)')
    assert p('benCart') == [2, 1, 1, 0, 0, 0]
    page.get_by_role('button', name='จ่ายเงิน').click()
    right = 'Two carrot seeds, one daisy seed and one tulip seed, please.'
    options = page.locator('.choice').all_inner_texts()
    assert 'What would you like?' in text(page) and len(options) == 3 and options.count(right) == 1, options
    wrong = next(o for o in options if o != right)
    page.locator('.choice', has_text=wrong).first.click()
    assert p('s.coins') == 500 and 'บอกจำนวนก่อน' in page.locator('#warning').inner_text(), 'a wrong answer costs nothing'
    page.locator('.choice', has_text=right).click()
    assert 'Here you are. Happy planting!' in text(page) and p('s.coins') == 450 and p('s.farm.seeds') == [2, 1, 1, 0, 0, 0]
    # The same visit asks only once; leaving and coming back asks again.
    page.get_by_role('button', name='ซื้อต่อ').click()
    plus('แครอต').click()
    page.get_by_role('button', name='จ่ายเงิน').click()
    assert p('s.farm.seeds[0]') == 3 and p('s.coins') == 440
    p('journey(5);benShop();benCartStep(0,1);benCheckout()')
    assert 'What would you like?' in text(page) and p('s.coins') == 440
    page.close()
    page = open_page(save(coins=25))
    p = page.evaluate
    p('benShop();for(let i=0;i<5;i++)benCartStep(0,1)')
    assert p('benCart[0]') == 2
    page.close()

    # ---- 3. Typed answers: digits, order and politeness are free; number, kind and plural are not. Harder ranks hide the choices.
    page = open_page(save())
    p = page.evaluate
    check = lambda reply, parts: p('([r,x])=>sameItems(r,x)', [reply, parts])
    parts = ['three carrot seeds', 'one tulip seed']
    for ok in ('Three carrot seeds and one tulip seed, please.', 'a tulip seed and 3 carrot seeds', "I'd like three carrot seeds and a tulip seed please",
               'can i have 1 tulip seed, three carrot seeds'):
        assert check(ok, parts), ok
    for no in ('three carrot seeds', 'two carrot seeds and one tulip seed', 'three carrot seed and one tulip seed', 'three carrot seeds and one tulip seeds',
               'three carrots and one tulip', 'three carrot seeds and one tulip seed and one rose seed', ''):
        assert not check(no, parts), no
    assert check('I have 5 corn', ['five ears of corn']) and check('I have five ears of corn.', ['five ears of corn']) and check('24 carrots', ['twenty-four carrots'])
    assert p('[numberText(1),numberText(20),numberText(35),cropText(1,2),cropText(3,1),seedText(4,1)]') == ['one', 'twenty', 'thirty-five', 'two daisies', 'one ear of corn', 'one rose seed']
    p('s.mode=1;benShop();benCartStep(0,1);benCheckout()')
    assert not page.locator('.choice').first.is_visible() and page.locator('.benMore').is_visible()
    p('s.mode=2;benShop();benCartStep(0,1);benCheckout()')
    assert not page.locator('.benMore').is_visible()
    for _ in range(2):
        page.fill('#reply', 'two apples')
        page.get_by_role('button', name='ส่งคำตอบ').click()
    assert page.locator('.choice').first.is_visible(), 'two wrong answers bring the choices back'
    page.fill('#reply', '1 carrot seed please')
    page.get_by_role('button', name='ส่งคำตอบ').click()
    assert p('s.farm.seeds[0]') == 1 and p('s.skills') == [0, 0, 0, 1] and p('s.coins') == 490
    page.close()

    # ---- 4. Sell: one question about the biggest pile, never past the budget, the rest stays in the box until the next real day.
    page = open_page(save(8, (12, 1, 0, 0, 0, 0)))
    p = page.evaluate
    p("benShop('sell')")
    assert p('[benCap(),benLeft()]') == [180, 180]
    p('for(let i=0;i<20;i++)benSellStep(0,1);benSellStep(1,1)')
    assert p('benSell') == [8, 0, 0, 0, 0, 0] and plus('แครอต').is_disabled()
    page.get_by_role('button', name='ขาย ').last.click()
    assert 'How many carrots do you have?' in text(page) and page.locator('.choice').count() == 3
    page.locator('.choice', has_text='I have eight carrots.').click()
    assert 'Thank you! These look fresh.' in text(page) and p('s.coins') == 676 and p('s.farm.box') == [4, 1, 0, 0, 0, 0] and p('s.farm.sold') == 8 and p('benLeft()') == 4
    p("benShop('sell');benSellStep(0,1);benOffer()")
    assert p('s.coins') == 676
    p('sleepNight()')
    assert p('benLeft()') == 4, 'sleeping does not refill the budget'
    p('benSpend(4);journey(5)')
    p("benShop('sell')")
    assert "Sorry, I can't buy any more today. Come back tomorrow!" in text(page)
    nav(p)
    p("journey(5);benShop('sell');benSellStep(0,1);benSellStep(1,1);benOffer()")
    assert p('benLeft()') == 180
    p(MIC, 'I have one carrot')
    assert p('s.coins') == 676 + 48 + 2 and p('s.skills[2]') == 1 and 'พูดชัดเจน' in text(page), 'the microphone gives +2'
    page.close()
    assert True
    page = open_page(save(8, (0, 9, 0, 0, 0, 0)))          # the microphone bonus: three a day
    p = page.evaluate
    got = []
    for _ in range(4):
        before = p('s.coins')
        p("journey(5);benShop('sell');benSellStep(1,1);benOffer()")
        p(MIC, 'I have a daisy')
        got.append(p('s.coins') - before)
    assert got == [28, 28, 28, 26], got
    page.close()

    # ---- 5. Orders: two a real day, crops of the player's level, pay up to 1.5 times but never past the budget, XP 10.
    for lv in (1, 4, 8, 12):
        page = open_page(save(lv))
        p = page.evaluate
        for _ in range(6):
            ids = p('dayOrders().map(o=>o.id)')
            assert len(set(ids)) == 2 and p('dayOrders().every(o=>benOrders[o.id][2].every(([c])=>c<2||hasLevel(cropTable[c].lv))&&orderBase(benOrders[o.id])<=benCap())'), (lv, ids)
            nav(p)
        page.close()
    # Every order's numbers match its English sentence.
    words = {'one': 1, 'a': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5}
    page = open_page(save(12, (9, 9, 9, 9, 9, 9)))
    p = page.evaluate
    for line, thai, items in p('benOrders'):
        low = line.lower()
        for c, n in items:
            name = ['carrot', 'dais', 'tulip', 'corn', 'rose', 'pumpkin'][c]
            assert name in low and (any(words.get(w.strip('.,?')) == n for w in low.split())), (line, items)
    p("clockCheck();s.clock.orders=[{id:1,done:false},{id:9,done:false}];benShop('orders')")
    assert 'Could you bring me two daisies, please?' in text(page) and '78' in text(page)
    page.get_by_role('button', name='จัดของ').first.click()
    plus('เดซี่').click()
    page.get_by_role('button', name='ส่งของ').click()
    assert 'ยังไม่ตรงกับใบสั่ง' in page.locator('#warning').inner_text() and p('s.farm.box[1]') == 9
    plus('เดซี่').click()
    coins, xp = p('s.coins'), p('growth().xp')
    page.get_by_role('button', name='ส่งของ').click()
    assert "Thank you! That's exactly what I needed." in text(page) and p('s.coins') == coins + 78 and p('growth().xp') == xp + 10
    assert p('s.farm.box[1]') == 7 and p('benLeft()') == 240 - 78 and p('ordersOpen()') == 1
    p("benShop('orders')")
    assert '✓ ส่งแล้ว' in text(page) and 'เหลือไม่พอสำหรับใบนี้' in text(page), 'two pumpkins cost more than what is left'
    p('benOrder(1,true);benGive=[0,0,0,0,0,2];benDeliver(1);benDeliver(0)')
    assert p('s.coins') == coins + 78 and p('s.farm.box[5]') == 9
    p("clockCheck().used.sell=0")
    p('benOrder(1,true);benGiveStep(5,1,1);benGiveStep(5,1,1);benDeliver(1)')
    assert p('s.coins') == coins + 78 + 240 and p('benLeft()') == 0, 'paid 240, not 345'
    page.reload()
    page.wait_for_selector('#world')
    assert p('ordersOpen()') == 0
    page.close()

    # ---- 6. The whole loop: no seeds -> the plot page leads to Ben. The backup keeps the farm and refuses nothing.
    page = open_page(save())
    p = page.evaluate
    p('journey(1);farmSeeds(0)')
    page.get_by_role('button', name='ไปที่แผงของ Ben').click()
    assert p('region.d') == 5 and p('dailyValidateBackup(JSON.parse(JSON.stringify(s))).clock===undefined')
    page.close()

    # ---- 7. Fits narrow and wide screens.
    for size in ((320, 568), (360, 740), (844, 390)):
        page = open_page(save(12, (99, 99, 99, 99, 99, 99)), size)
        p = page.evaluate
        a, b = page.locator('.seedShop').bounding_box(), page.locator('.fieldDock').bounding_box()
        assert a['x'] >= 0 and a['x'] + a['width'] <= size[0], size
        for js in ("benShop('buy')", "benShop('sell')", "benShop('orders')", 'benOrder(0,true)', "benShop('buy');benCartStep(5,1);benCheckout()"):
            p(js)
            page.wait_for_timeout(260)
            bad = p("[...panel.querySelectorAll('button,.goods,output')].filter(e=>e.getClientRects().length&&(e.getBoundingClientRect().right>panel.getBoundingClientRect().right+1||e.scrollWidth>e.clientWidth+2)).map(e=>e.textContent.trim())")
            assert not bad, (size, js, bad)
        page.close()
    assert not errors, errors
    browser.close()
print('shop ok')
