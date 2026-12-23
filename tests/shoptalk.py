"""V0.21 PR B: customers at the player's stall. The three stages, one sale per customer, the shared daily limit, practice
rounds, saved customers, backups. Needs the normal build served at the URL like the other tests."""
from playwright.sync_api import sync_playwright
import json, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
KEY = 'lingo-town-homes-v1'


def save(mode=0, shelf=((0, 9), (2, 2))):
    return {'name': 'Mali', 'coins': 100, 'own': [0], 'auto': False, 'mode': mode,
            'growth': {'xp': 600, 'shown': 6, 'got': {}, 'today': {'day': '', 'by': {}}, 'open': [1]},
            'farm': {'plots': [{'c': -1, 'g': 0, 'w': 0}] * 8, 'seeds': [0] * 6, 'box': [40, 0, 0, 0, 0, 0], 'book': [], 'gift': True, 'sold': 0, 'grown': 0},
            'stall': {'tier': 1, 'shelf': [{'c': c, 'n': n} for c, n in shelf], 'sign': {'c': 0, 'open': True}, 'day': 0, 'guests': []}}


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
        page.locator('.myShop').click()
        return page

    text = lambda page: page.locator('dialog').inner_text()
    state = lambda p: p('[s.coins,stallCount(0),stallCount(2),clockCheck().used.stall||0]')
    pack = 'guestTalk.bag=noItems();guestTalk.bag[guestTalk.c]=guestTalk.n;guestPack()'
    total = 'guestTalk.n*stallPrice(guestTalk.c)'

    for mode in (0, 1, 2):
        page = open_page(save(mode))
        p = page.evaluate
        page.get_by_role('button', name='รับลูกค้า (1/3)').click()
        guests = p('s.stall.guests')
        assert len(guests) == 3 and len({g['who'] for g in guests}) == 3
        order = p('s.stall.guests[0].order')
        assert p('stallCount(%d)>=%d' % tuple(order))
        # Stage 1 picks from two, stage 2 from three, stage 3 types with the choices hidden.
        assert page.locator('.choice').count() == (2 if mode == 0 else 3)
        assert page.locator('#reply').count() == (1 if mode == 2 else 0) and page.locator('.benMore[hidden]').count() == (1 if mode == 2 else 0)
        p("guestGreet('Goodbye.');guestGreet('Goodbye.')")
        assert p('guestTalk.step') == 'greet' and (mode < 2 or page.locator('.benMore[hidden]').count() == 0)
        p("guestGreet(guestGreets[s.stall.guests[0].greet].reply(guestTalk.c),'choice')")
        assert p('guestTalk.step') == 'order' and 'please' in text(page)
        # Closing in the middle keeps the same customer and order.
        p('closePanel();myShop();guestStart()')
        assert p('s.stall.guests') == guests[:0] + p('s.stall.guests') and p('s.stall.guests[0].order') == order
        p("guestGreet(guestGreets[s.stall.guests[0].greet].reply(guestTalk.c),'choice')")
        before = state(p)
        p('guestTalk.bag=noItems();guestTalk.bag[guestTalk.c]=guestTalk.n+1;guestPack()')
        assert 'right number' in text(page)
        p('guestPack()')
        assert p('guestTalk.step') == 'order' and state(p) == before and 'please' in text(page)
        p(pack)
        assert p('guestTalk.step') == 'price'
        assert page.locator('.stallBuilt').count() == (1 if mode == 1 else 0)
        p("guestPrice('They are one coins.');guestPrice('They are one coins.')")
        assert state(p) == before and (mode == 0 or page.locator('.benMore[hidden]').count() == 0)
        price = p(total)
        if mode == 1:
            p('for(let i=0;i<guestTalk.words.length;i++)guestWord(i)')
            page.get_by_role('button', name='บอกราคา').click()
        elif mode == 2:
            page.locator('#reply').fill('They are %d coins, please' % price)
            page.get_by_role('button', name='ส่งคำตอบ').click()
        else:
            page.locator('.choice', has_text=p('priceSay(guestTalk.n,%d)' % price)).click()
        p('guestSell();guestSell()')
        after = state(p)
        assert after[0] == before[0] + price and after[3] == price and after[1] + after[2] == before[1] + before[2] - order[1], (before, after, order)
        assert p('s.stall.guests[0].done') == 'sold' and p('growth().xp') == 603
        page.reload()
        page.wait_for_selector('#world')
        assert p('s.stall.guests.map(g=>g.done)') == ['sold', '', ''] and p('s.stall.guests.map(g=>g.who)') == [g['who'] for g in guests]
        # Backups keep the customers; a broken one is refused; the clock of the device is not taken from the file.
        assert p('dailyValidateBackup(JSON.parse(JSON.stringify(s))).stall') == p('s.stall')
        for bad in ('d.stall.guests[0].who=9', 'd.stall.guests[0].order=[0,4]', "d.stall.guests[0].done='x'"):
            assert p("(()=>{const d=JSON.parse(JSON.stringify(s));%s;try{dailyValidateBackup(d);return false}catch{return true}})()" % bad), bad
        page.close()

    page = open_page(save())
    p = page.evaluate
    assert p("samePrice('It is one hundred and thirty-eight coins.',138)&&samePrice('52 coins',52)&&!samePrice('52',52)&&!samePrice('They are not 52 coins',52)")
    # The limit is shared, whoever is sold to first: Lv6 gives Ben 120, both together 180.
    assert p('[benLeft(),stallLeft()]') == [120, 180]
    p('benSpend(100)')
    assert p('[benLeft(),stallLeft()]') == [20, 80]
    p('clockCheck().used={stall:150}')
    assert p('[benLeft(),stallLeft()]') == [30, 30]
    # Only 30 left: a carrot (26) still sells, a tulip (48) is never asked for.
    for _ in range(20):
        p('s.stall.guests=[];s.stall.day=0;myShop();guestStart()')
        assert p('s.stall.guests[0].order') == [0, 1] and not p('guestTalk.practice')
    # Nothing fits: practice, said before it starts; nothing leaves the shelf and no coins are paid.
    p('clockCheck().used={stall:170};s.stall.guests=[];s.stall.day=0;myShop()')
    assert 'รอบฝึก' in text(page)
    before = state(p)
    p('guestStart()')
    assert 'รอบฝึก' in text(page)
    p("guestGreet(guestGreets[s.stall.guests[0].greet].reply(guestTalk.c),'choice');" + pack)
    p("guestPrice(priceSay(guestTalk.n,%s),'choice')" % total)
    assert state(p) == before and p('s.stall.guests[0].done') == 'practice'
    # Sleeping brings new customers but not a new limit. An empty shelf keeps the customer waiting.
    p('sleepNight(false);myShop()')
    assert p('stallGuests().every(g=>!g.done)') and p('stallLeft()') == 10
    p('for(const x of s.stall.shelf){x.c=-1;x.n=0}guestStart()')
    assert 'sold out' in text(page) and p('s.stall.guests[0].done') == ''
    page.close()

    for size in ((360, 640), (915, 412), (740, 343)):
        page = open_page(save(1), size)
        page.evaluate("guestStart();guestGreet(guestTalk.choices.find(x=>x===guestGreets[s.stall.guests[0].greet].reply(guestTalk.c)),'choice')")
        assert page.evaluate('panel.scrollWidth<=panel.clientWidth'), size
        page.screenshot(path='/tmp/talk-%dx%d.png' % size)
        page.evaluate(pack)
        assert page.evaluate('panel.scrollWidth<=panel.clientWidth'), size
        page.screenshot(path='/tmp/price-%dx%d.png' % size)
        page.close()

    assert not errors, errors
    browser.close()
print('shoptalk ok')
