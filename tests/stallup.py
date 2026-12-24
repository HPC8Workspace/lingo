"""V0.21 PR D: stall tiers 2 and 3. Level and coins, paid once, the shelf is kept, orders for two kinds, questions about the
goods, the level-up card, backups. Needs the normal build served at the URL like the other tests."""
from playwright.sync_api import sync_playwright
import json, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
KEY = 'lingo-town-homes-v1'
STEP = 30


def xp(lv):
    return sum(60 + STEP * i for i in range(lv - 1))


def save(lv=9, coins=5000, tier=1, mode=0, shelf=((0, 9), (2, 9))):
    return {'name': 'Mali', 'coins': coins, 'own': [0], 'auto': False, 'mode': mode,
            'growth': {'xp': xp(lv), 'shown': lv, 'got': {}, 'today': {'day': '', 'by': {}}, 'open': [1]},
            'farm': {'plots': [{'c': -1, 'g': 0, 'w': 0}] * 8, 'seeds': [0] * 6, 'box': [9] * 6, 'book': [], 'gift': True, 'sold': 0, 'grown': 0},
            'stall': {'tier': tier, 'shelf': [{'c': c, 'n': n} for c, n in shelf], 'sign': {'c': 0, 'open': True}, 'day': 0, 'guests': []}}


FOUR = ((0, 9), (2, 9), (3, 9), (5, 9))
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    errors = []

    def open_page(data, size=(390, 805)):
        page = browser.new_page(viewport={'width': size[0], 'height': size[1]}, has_touch=True, reduced_motion='reduce')
        page.on('pageerror', lambda err: errors.append(str(err)) or print(err))
        page.add_init_script("if(!localStorage.getItem('%s'))localStorage.setItem('%s',%s)" % (KEY, KEY, json.dumps(json.dumps(data))))
        page.goto(url)
        page.wait_for_selector('#world')
        page.evaluate('journey(5);myShop()')
        return page

    text = lambda page: page.locator('dialog').inner_text()
    greet = "guestGreet(guestGreets[s.stall.guests[guestTalk.i].greet].reply(guestTalk.c),'choice')"
    pack = 'guestTalk.bag=noItems();guestTalk.items.forEach(([c,n])=>{guestTalk.bag[c]=n});guestPack()'
    price = 'priceSay(priceCount(guestTalk.items),orderTotal(guestTalk.items))'
    fresh = 'clockCheck().used={};s.stall.shelf.forEach(x=>{x.n=9});s.stall.guests=[];s.stall.day=0;guestStart()'

    # ---- 1. Level first, then coins; each tier is paid once even when pressed again; the shelf and the sign stay.
    for lv, tier, coins, cost in ((9, 1, 500, 500), (13, 2, 900, 900)):
        shelf = ((0, 9), (2, 4)) if tier == 1 else ((0, 9), (2, 4), (3, 1))
        for data, said in ((save(lv - 1, 5000, tier, shelf=shelf), 'ปลดล็อกที่ Lv %d' % lv), (save(lv, coins - 1, tier, shelf=shelf), 'ขาดอีก 1 เหรียญ')):
            page = open_page(data)
            page.get_by_role('button', name='ขยายร้านเป็นขั้น %d' % (tier + 1)).click()
            assert said in text(page) and page.get_by_role('button', name='ขยายร้าน', exact=True).is_disabled(), text(page)
            page.evaluate('stallGrowBuy(%d)' % (tier + 1))
            assert page.evaluate('s.stall.tier') == tier and page.evaluate('s.coins') == data['coins']
            page.close()
        page = open_page(save(lv, coins + 5000, tier, shelf=shelf))
        p = page.evaluate
        kept = p('[s.stall.shelf,s.stall.sign,s.farm.box]')
        page.get_by_role('button', name='ขยายร้านเป็นขั้น %d' % (tier + 1)).click()
        page.get_by_role('button', name='ขยายร้าน', exact=True).click()
        p('stallGrowBuy(%d);stallGrowBuy(%d);stallGrowBuy(4)' % (tier + 1, tier))
        assert p('s.coins') == 5000 and p('s.stall.tier') == tier + 1
        assert p('[s.stall.shelf.slice(0,-1),s.stall.sign,s.farm.box]') == kept and p('s.stall.shelf.at(-1)') == {'c': -1, 'n': 0}
        p('stallMove(4,1)')
        assert p('stallCount(4)') == 1 and page.locator('.stallSpot').count() == tier + 2
        assert p('dailyValidateBackup(JSON.parse(JSON.stringify(s))).stall') == p('s.stall')
        page.reload()
        page.wait_for_selector('#world')
        assert p('s.stall.tier') == tier + 1 and p('s.stall.shelf.length') == tier + 2
        page.close()

    # ---- 2. Tier 1 never asks for two kinds. Tier 2 does, only what is there and fits in the limit.
    page = open_page(save(9))
    p = page.evaluate
    for _ in range(25):
        p(fresh)
        assert p('guestTalk.items.length') == 1
    page.close()
    page = open_page(save(9, tier=2, shelf=((0, 9), (2, 1), (3, 9))))
    p = page.evaluate
    seen = set()
    for _ in range(40):
        p('s.stall.shelf[1].n=1;s.stall.guests=[];s.stall.day=0;guestStart()')
        seen.add(p('guestTalk.items.length'))
        assert p('guestTalk.items.every(([c,n])=>n<=stallCount(c))&&orderTotal(guestTalk.items)<=stallLeft()')
    assert seen == {1, 2}, seen
    page.close()

    # ---- 3. A sale of two kinds at every stage: goods, coins, limit and the card agree; wrong bags take nothing.
    for mode in (0, 1, 2):
        page = open_page(save(13, tier=2, mode=mode, shelf=((0, 9), (2, 9), (3, 9))))
        p = page.evaluate
        p('do{%s}while(guestTalk.items.length<2)' % fresh)
        p(greet)
        items = p('guestTalk.items')
        assert p('guestTalk.step') == 'order' and ' and ' in p('guestOrderText(guestTalk.items)')
        before = p('[s.coins,s.stall.shelf.map(x=>x.n).join()]')
        p('guestTalk.bag=noItems();guestTalk.bag[guestTalk.c]=guestTalk.n;guestPack()')
        assert 'something else' in text(page)
        p('guestTalk.bag=noItems();guestTalk.items.forEach(([c,n])=>{guestTalk.bag[c]=n+1});guestPack()')
        assert 'right number' in text(page) and p('[s.coins,s.stall.shelf.map(x=>x.n).join()]') == before
        p(pack)
        assert "What's the total, please?" in text(page) and page.locator('.orderGoods .goods').count() == 2
        total = p('orderTotal(guestTalk.items)')
        p("guestPrice('It is 1 coins.')")
        if mode == 1:
            p('for(let i=0;i<guestTalk.words.length;i++)guestWord(i)')
            page.get_by_role('button', name='บอกราคา').click()
        elif mode == 2:
            page.locator('#reply').fill('The total is %d coins.' % total)
            page.get_by_role('button', name='ส่งคำตอบ').click()
        else:
            p(f"guestPrice({price},'choice')")
        assert p('s.stall.guests[guestTalk?.i??0].done') == 'sold' and p('s.coins') == before[0] + total == before[0] + p('clockCheck().used.stall')
        assert all(p('stallCount(%d)' % c) == 9 - n for c, n in items)
        assert p('stallSales().coins') == total
        assert [i.split(':')[0] for i in p('s.stall.review')] == ['order', 'price'] and all(len(i.split(':')) == 5 for i in p('s.stall.review'))
        assert p('dailyValidateBackup(JSON.parse(JSON.stringify(s))).stall') == p('s.stall')
        for bad in ('d.stall.guests[0].order=[0,1,0,1]', 'd.stall.guests[0].order=[0,1,2]', 'd.stall.guests[0].order=[0,1,2,4]',
                    "d.stall.review=['order:0:1:0:2']", "d.stall.review=['greet:0:1:0:2']", "d.stall.review=['ask:3:1']"):
            assert p("(()=>{const d=JSON.parse(JSON.stringify(s));%s;try{dailyValidateBackup(d);return false}catch{return true}})()" % bad), bad
        page.close()

    # ---- 4. Tier 3 asks about the goods before the order, at every stage; tier 2 does not.
    for mode in (0, 1, 2):
        page = open_page(save(13, tier=3, mode=mode, shelf=FOUR))
        p = page.evaluate
        p('guestStart();' + greet)
        assert p('guestTalk.step') == 'ask' and '?' in text(page)
        assert page.locator('.choice').count() == (2 if mode == 0 else 3)
        said = p('guestAskNow().say')
        p("guestAsked('Goodbye.')")
        assert p('guestTalk.step') == 'ask' and p('s.stall.review[0]').startswith('ask:')
        p('myShop();guestStart();' + greet)
        assert p('guestAskNow().say') == said
        if mode == 2:
            page.locator('#reply').fill(p('guestAskNow().right'))
            page.get_by_role('button', name='ส่งคำตอบ').click()
        else:
            p("guestAsked(guestAskNow().right,'choice')")
        assert p('guestTalk.step') == 'order'
        p(pack + f";guestPrice({price},'choice')")
        assert p('s.stall.guests[0].done') == 'sold'
        page.close()
    page = open_page(save(13, tier=3, shelf=FOUR))
    p = page.evaluate
    # Every question accepts its own answer and refuses the two others; corn takes the singular.
    assert p("[0,1,2].every(q=>cropTable.every((_,c)=>{const a=guestQuestion(q,c);return a.ok.test(norm(a.right))&&a.wrong.every(w=>!a.ok.test(norm(w)))}))")
    assert p('guestQuestion(0,3).say') == 'Is this corn fresh?' and p('guestQuestion(1,3).right') == 'It is yellow.' and p('guestQuestion(2,1).say') == 'Where do the daisies come from?'
    # Every sentence that can be saved for practice makes a quiz with one right answer among three.
    assert p("""(()=>{const ids=[];cropTable.forEach((_,c)=>{[0,1,2].forEach(q=>ids.push('ask:'+q+':'+c));cropTable.forEach((_,d)=>{if(d!==c)for(const n of [1,2])for(const m of [1,2])ids.push('order:'+[c,n,d,m].join(':'),'price:'+[c,n,d,m].join(':'))})})
     return ids.every(id=>{const t=reviewTask(id);return new Set(t.options).size===3&&t.options.includes(t.right)})})()""")
    assert page.get_by_role('button', name='ขยายร้านเป็นขั้น').count() == 0
    page.close()

    # ---- 5. The level-up card names the stall at Lv 6, 9 and 13.
    page = open_page(save(5))
    p = page.evaluate
    for lv, words in ((6, 'ร้านของคุณเองในตลาด'), (9, 'ขยายร้านของคุณเป็นขั้น 2'), (13, 'ขยายร้านของคุณเป็นขั้น 3')):
        p('growth().xp=xpTotalFor(%d);growth().shown=%d;map();quests()' % (lv, lv - 1))
        assert words in page.locator('.levelNote').inner_text(), lv
    page.close()

    # ---- 6. Screens.
    for size in ((360, 640), (915, 412)):
        page = open_page(save(13, tier=3, mode=1, shelf=FOUR), size)
        p = page.evaluate
        def shot(name):
            page.wait_for_timeout(150)
            page.screenshot(path='/tmp/d-%s-%dx%d.png' % (name, *size))
            assert p('panel.scrollWidth<=panel.clientWidth'), (name, size)
        shot('shop')
        p('do{%s}while(guestTalk.items.length<2)' % fresh)
        p(greet)
        shot('ask')
        p("guestAsked(guestAskNow().right,'choice')")
        shot('order')
        p(pack)
        shot('price')
        p('panel.scrollTop=9999')
        shot('price-end')
        p("guestPrice('x');s.stall.tier=2;s.stall.shelf.pop();stallGrow()")
        shot('grow')
        p("stallReview()")
        shot('review')
        page.close()

    assert not errors, errors
    browser.close()
print('stallup ok')
