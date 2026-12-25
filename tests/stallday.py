"""V0.21 PR C: the microphone bonus at the player's stall, Today's sales, sentences to practise again, the daily task and
its dot, backups. Needs the normal build served at the URL like the other tests."""
from playwright.sync_api import sync_playwright
import json, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
KEY = 'lingo-town-homes-v1'
# A stand-in recognizer: window.heard is what it hears, null means the permission was refused.
MIC = """window.heard=null;window.webkitSpeechRecognition=window.SpeechRecognition=class{
 start(){setTimeout(()=>{if(window.heard===null)this.onerror?.({error:'not-allowed'});else{this.onresult?.({results:[[{transcript:window.heard}]]});this.onend?.()}},0)}abort(){}}"""


def save(mode=0, shelf=((0, 9), (2, 9)), stall=True, box=(40, 0, 0, 0, 0, 0)):
    data = {'name': 'Mali', 'coins': 100, 'own': [0], 'auto': False, 'mode': mode,
            'growth': {'xp': 600, 'shown': 6, 'got': {}, 'today': {'day': '', 'by': {}}, 'open': [1]},
            'farm': {'plots': [{'c': -1, 'g': 0, 'w': 0}] * 8, 'seeds': [0] * 6, 'box': list(box), 'book': [], 'gift': True, 'sold': 0, 'grown': 0}}
    if stall:
        # Without "review", like a save of PR B.
        data['stall'] = {'tier': 1, 'shelf': [{'c': c, 'n': n} for c, n in shelf], 'sign': {'c': shelf[0][0], 'open': shelf[0][0] >= 0}, 'day': 0, 'guests': []}
    return data


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    errors = []

    def open_page(data, size=(390, 805), market=True):
        page = browser.new_page(viewport={'width': size[0], 'height': size[1]}, has_touch=True, reduced_motion='reduce')
        page.on('pageerror', lambda err: errors.append(str(err)) or print(err))
        page.add_init_script(MIC)
        page.add_init_script("if(!localStorage.getItem('%s'))localStorage.setItem('%s',%s)" % (KEY, KEY, json.dumps(json.dumps(data))))
        page.goto(url)
        page.wait_for_selector('#world')
        if market:
            page.evaluate('micSeen=true;journey(5);myShop()')
        return page

    text = lambda page: page.locator('dialog').inner_text()
    greet = "guestGreets[s.stall.guests[guestTalk.i].greet].reply(guestTalk.c)"
    pack = 'guestTalk.bag=noItems();guestTalk.bag[guestTalk.c]=guestTalk.n;guestPack()'
    price = 'priceSay(guestTalk.n,guestTalk.n*stallPrice(guestTalk.c))'
    serve = f"guestStart();guestGreet({greet},'choice');{pack};guestPrice({price},'choice')"

    def say(page, words):
        page.evaluate('t=>{heard=t}', words)
        if page.locator('.guestSpeak').count():
            page.locator('.guestSpeak').click()
        else:
            page.get_by_role('button', name='พูดตอบ', exact=True).click()
        page.wait_for_function("document.querySelector('#reply').value!==''")
        page.get_by_role('button', name='ส่งคำตอบ').click()

    # ---- 1. The microphone pays 2 coins three times a real day, at every stage; the card shows the same coins.
    for mode in (0, 1, 2):
        page = open_page(save(mode))
        p = page.evaluate
        # Two customers always fit in the limit of the day; the third may be a practice round.
        for n in range(2):
            p('guestStart()')
            say(page, p(greet))
            p(pack)
            say(page, p(price))
        p(serve)
        assert p('clockCheck().used.stallSpeak') == 4 and p('stallSales().tips') == 6, mode
        sales = p('stallSales()')
        assert p('s.coins') == 100 + sales['coins'] + 6 and sales['coins'] == p('clockCheck().used.stall'), (mode, sales)
        assert p('s.skills[2]') == 4
        page.get_by_role('button', name='สรุปยอดวันนี้').click()
        said = text(page)
        assert "Today's sales" in said and str(sales['coins']) in said and '3 / 3' in said and '+6' in said and 'ไม่มีประโยคที่ต้องทบทวน' in said, said
        page.get_by_role('button', name='ดูคำแปล').click()
        assert 'วันนี้ฉันขาย' in text(page)
        # Sleeping gives no new microphone bonus: it is counted per real day.
        before = p('sleepNight(false);myShop();guestStart();s.coins')
        say(page, p(greet))
        assert p('s.coins') == before and p('guestTalk.step') == 'order'
        page.close()

    # ---- 2. Microphone refused: a message, and the choices still finish the sale.
    page = open_page(save(0))
    p = page.evaluate
    p('guestStart()')
    page.locator('.guestSpeak').click()
    page.wait_for_function("document.querySelector('#warning').textContent.includes('ไมค์')")
    assert page.locator('.choice').count() == 2
    page.locator('.choice', has_text=p(greet)).click()
    p(pack)
    page.locator('.choice', has_text=p(price)).click()
    assert p('s.stall.guests[0].done') == 'sold' and p('stallSales().tips') == 0 and not p('clockCheck().used.stallSpeak||0')

    # ---- 3. Wrong answers come back once each, survive a reload, and leave when answered right.
    p(f"guestStart();guestGreet('Goodbye.');guestGreet('Goodbye.');guestGreet({greet},'choice');guestTalk.bag=noItems();guestPack();{pack};guestPrice('It is 1 coins.')")
    ids = p('s.stall.review')
    assert [i.split(':')[0] for i in ids] == ['greet', 'order', 'price'], ids
    p(f"guestPrice({price},'choice')")
    p('stallFlip()')                                           # closing the stall ends the day with the card
    assert 'ประโยคที่ควรทบทวน' in text(page) and '2 / 3' in text(page)
    assert p('dailyValidateBackup(JSON.parse(JSON.stringify(s))).stall') == p('s.stall')
    for bad in ("['price:0:9']", "['order:7:1']", "['x:0:1']", "[1]", "'x'", "Array.from({length:13},(_,i)=>'order:0:1')"):
        assert p("(()=>{const d=JSON.parse(JSON.stringify(s));d.stall.review=%s;try{dailyValidateBackup(d);return false}catch{return true}})()" % bad), bad
    page.reload()
    page.wait_for_selector('#world')
    p('notebook()')
    page.get_by_role('button', name='ทบทวนประโยคจากร้าน · 3').click()
    coins = p('s.coins')
    for left in (2, 1, 0):
        p('stallReviewAnswer(stallQuiz.options.findIndex(x=>x!==stallQuiz.right))')
        assert p('s.stall.review.length') == left + 1 and 'ลองอีกครั้ง' in text(page)
        p('stallReviewAnswer(stallQuiz.options.indexOf(stallQuiz.right));stallReviewAnswer(0)')
        assert p('s.stall.review.length') == left
        if left:
            page.get_by_role('button', name='ประโยคต่อไป').click()
    assert p('s.coins') == coins
    p('notebook()')
    assert 'ทบทวนประโยคจากร้าน' not in text(page)
    # Every sentence that can be saved makes a quiz with one right answer.
    assert p("""[0,1,2,3].every(g=>cropTable.every((_,c)=>{const t=reviewTask('greet:'+g+':'+c);return new Set(t.options).size===3&&t.options.includes(t.right)}))
     &&['order','price'].every(k=>cropTable.every((_,c)=>[1,2,3].every(n=>{const t=reviewTask([k,c,n].join(':'));return new Set(t.options).size===3&&t.options.includes(t.right)})))""")
    page.close()

    # ---- 4. The daily task: from the list to the stall; the dot goes when all three were served, back after sleeping.
    page = open_page(save(0), market=False)
    p = page.evaluate
    dot = lambda: p("document.querySelectorAll('.dock button:nth-child(2) .dot').length")
    p('dailyState().quests=[dailyState().day,dailyState().day];jobState().lastDay=[jobDay(),jobDay(),jobDay()];save();map()')
    assert dot() == 1 and p('dailyPending()') == 1
    p('dailyBoard()')
    assert 'รับแล้ว 0 / 3 คน' in text(page)
    page.get_by_role('button', name='รับลูกค้าที่ร้าน').click()
    assert 'รับลูกค้า (1/3)' in text(page)
    for _ in range(3):
        p(serve)
    p('closePanel();map()')
    assert dot() == 0 and p('dailyPending()') == 0
    p('sleepNight(false);map()')
    assert p('stallPending(dailyTasks())') and 'ลูกค้า' in p('openTasksText()+morningNotes().join()')
    # From inside the home too.
    p('enterHouse(0,0);stallGo()')
    assert 'ร้านของฉัน' in text(page)
    page.close()
    # Nothing to sell at all, or no stall: no dot that cannot be cleared.
    for data in (save(0, ((-1, 0), (-1, 0)), box=(0,) * 6), save(0, stall=False)):
        page = open_page(data, market=False)
        assert not page.evaluate('stallPending(dailyTasks())')
        page.evaluate('dailyBoard()')
        assert ('ยังไม่มีของขาย' in text(page)) == ('stall' in data)
        page.close()

    # ---- 5. A practice round pays no microphone bonus and is not counted as a sale.
    page = open_page(save(0))
    p = page.evaluate
    p('clockCheck().used={stall:175};myShop();guestStart()')
    say(page, p(greet))
    p(f"{pack};guestPrice({price},'choice');stallSummary()")
    assert p('s.coins') == 100 and p('stallSales()')['practice'] == 1 and 'No sales today' in text(page)
    page.close()

    # ---- 6. Screens: nothing wider than the window, at both phone sizes.
    for size in ((360, 640), (915, 412)):
        page = open_page(save(1), size)
        p = page.evaluate
        shot = lambda name: (page.wait_for_timeout(150), page.screenshot(path='/tmp/c-%s-%dx%d.png' % (name, *size)))
        fits = lambda: p('panel.scrollWidth<=panel.clientWidth')
        p("guestStart();guestGreet('Goodbye.')")
        shot('greet'); assert fits(), size
        p(f"guestGreet({greet},'choice');guestTalk.bag=noItems();guestPack();{pack}")
        shot('price'); assert fits(), size
        p("panel.scrollTop=9999"); shot('price-end')
        p("guestPrice('It is 1 coins.')")
        p(f"guestPrice({price},'choice')")
        p(serve + ';' + serve)
        shot('sold'); assert fits(), size
        p('stallSummary()'); shot('sales'); assert fits(), size
        p('panel.scrollTop=9999'); shot('sales-end')
        p('myShop()'); shot('shop'); assert fits(), size
        p('stallReview()'); shot('review'); assert fits(), size
        p('stallReviewAnswer(stallQuiz.options.indexOf(stallQuiz.right))'); shot('review-ok')
        p('dailyBoard();panel.scrollTop=9999'); shot('board'); assert fits(), size
        page.close()

    assert not errors, errors
    browser.close()
print('stallday ok')
