"""V0.21 PR E: the owner's stall art and the two voices. Every picture is used and drawn, baskets and board stay inside the
scene, a customer speaks with the voice of their sex and the player with the player's, the bell and coin sounds are made.
Needs the normal build served at the URL like the other tests."""
from playwright.sync_api import sync_playwright
import json, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
KEY = 'lingo-town-homes-v1'


def save(tier=3, sex='f', mode=0):
    shelf = [{'c': c, 'n': n} for c, n in ((0, 9), (5, 9), (3, 9), (-1, 0))][:tier + 1]
    return {'name': 'Mali', 'sex': sex, 'coins': 5000, 'own': [0], 'auto': False, 'mode': mode,
            'growth': {'xp': 2700, 'shown': 13, 'got': {}, 'today': {'day': '', 'by': {}}, 'open': [1]},
            'farm': {'plots': [{'c': -1, 'g': 0, 'w': 0}] * 8, 'seeds': [0] * 6, 'box': [9] * 6, 'book': [], 'gift': True, 'sold': 0, 'grown': 0},
            'stall': {'tier': tier, 'shelf': shelf, 'sign': {'c': 5, 'open': True}, 'day': 0, 'guests': []}}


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
        page.wait_for_selector('.myShop img')
        return page

    # ---- 1. The scene: nothing sticks out, the board keeps its text, baskets do not cover each other.
    for size in ((360, 640), (915, 412), (740, 360)):
        for tier in (1, 2, 3):
            page = open_page(save(tier), size)
            p = page.evaluate
            p('myShop()')
            page.wait_for_timeout(150)
            page.screenshot(path='/tmp/e-shop%d-%dx%d.png' % (tier, *size))
            out = p('''(()=>{const box=e=>e.getBoundingClientRect(),scene=box($('.stallScene')),all=[...document.querySelectorAll('.stallBoard,.stallCounter,.stallSpot')],bad=[];
              for(const e of all){const r=box(e);if(r.left<scene.left-1||r.right>scene.right+1||r.top<scene.top-1||r.bottom>scene.bottom+1)bad.push(e.className)}
              const spots=[...document.querySelectorAll('.stallSpot')].map(box);spots.slice(1).forEach((r,i)=>{if(r.left<spots[i].right-1)bad.push('spot '+i)});
              const board=box($('.stallBoard'));if(spots.some(r=>r.top<board.bottom-1&&r.left<board.right&&r.right>board.left))bad.push('board over baskets');
              const text=$('.stallBoard>div');if(text.scrollHeight>text.clientHeight+1)bad.push('text');
              if([...document.querySelectorAll('.stallScene img')].some(i=>!i.naturalWidth))bad.push('picture');return bad})()''')
            assert not out, (size, tier, out)
            assert p('panel.scrollWidth<=panel.clientWidth'), size
            if tier == 3:
                p('stallWrite(5);stallPick("word",0);stallPick("price",0)')
                page.wait_for_timeout(100)
                page.screenshot(path='/tmp/e-sign-%dx%d.png' % size)
                assert p("$('.stallBoard>div').scrollHeight<=$('.stallBoard>div').clientHeight+1")
                p('myShop();guestStart()')
                page.wait_for_timeout(100)
                page.screenshot(path='/tmp/e-greet-%dx%d.png' % size)
                assert p('panel.scrollWidth<=panel.clientWidth'), size
                p('guestOrderStep();guestBag(guestTalk.c,1)')
                page.wait_for_timeout(100)
                page.screenshot(path='/tmp/e-order-%dx%d.png' % size)
                p('guestTalk.bag=noItems();guestTalk.items.forEach(([c,n])=>{guestTalk.bag[c]=n});guestPack();guestPrice(priceSay(priceCount(guestTalk.items),orderTotal(guestTalk.items)),"choice")')
                page.wait_for_timeout(100)
                page.screenshot(path='/tmp/e-sold-%dx%d.png' % size)
                p('stallSummary()')
                page.wait_for_timeout(100)
                page.screenshot(path='/tmp/e-sales-%dx%d.png' % size)
                assert p("[...document.querySelectorAll('dialog img')].every(i=>i.naturalWidth)")
                p('closePanel()')
                page.wait_for_timeout(100)
                page.screenshot(path='/tmp/e-market-%dx%d.png' % size)
            page.close()

    # ---- 2. Voices: a man's key is 'joe:' + the sentence, and only the sound of the speaker is played.
    for sex in ('f', 'm'):
        page = open_page(save(1, sex))
        p = page.evaluate
        p('''window.heard=[];HTMLMediaElement.prototype.play=function(){heard.push(this.src);return Promise.resolve()};
          guestGreets.forEach(g=>{voice[g.say]='data:f';voice['joe:'+g.say]='data:m'});guestGreets.forEach(g=>{for(let c=0;c<6;c++){voice[g.reply(c)]='data:f';voice['joe:'+g.reply(c)]='data:m'}})''')
        for who in (4, 5, 6, 7):
            p('s.stall.guests=[];s.stall.day=0;stallGuests();s.stall.guests[0].who=%d;guestStart();heard.length=0;play();playerSay(guestGreets[s.stall.guests[0].greet].reply(guestTalk.c));play()' % who)
            guest, player = ('data:m' if who in (5, 7) else 'data:f'), ('data:m' if sex == 'm' else 'data:f')
            assert p('heard') == [guest, player, guest], (sex, who, p('heard'))
        page.locator('.sayRow .round').first.click()
        assert p('guestTalk.step') == 'greet' and p('heard.length') == 4      # listening is not answering
        p('closePanel();notebook()')
        assert p('speakAs') == ''
        page.close()

    # ---- 3. The bell and the coins.
    page = open_page(save(1))
    p = page.evaluate
    p('''()=>{window.tones=0;const make=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){tones++;return make.call(this)}}''')
    p('s.music.on=false;musicApply();tones=0;shopBell()')
    assert p('tones') >= 2
    p('tones=0;coinSound()')
    assert p('tones') >= 5
    page.close()

    assert not errors, errors
    browser.close()
print('stallart ok')
