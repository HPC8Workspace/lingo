"""V0.22 PR B: chapter 1 of all eight friends in the three stages, portrait and landscape, leaving half way, rewards once,
the picture book, sentences to practise again. Needs the normal build served at the URL."""
from playwright.sync_api import sync_playwright
import json, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
KEY = 'lingo-town-homes-v1'
SAVE = {'name': 'Mali', 'coins': 100, 'own': [0], 'auto': False, 'mode': 0}
answer = "loveReply(loveTask.right,loveTask.level===0?'choice':loveTask.level===1?'order':undefined)"

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    errors = []

    def open_page(mode=0, size=(390, 805), motion='reduce'):
        page = browser.new_page(viewport={'width': size[0], 'height': size[1]}, has_touch=True, reduced_motion=motion)
        page.on('pageerror', lambda err: errors.append(str(err)) or print(err))
        page.add_init_script("if(!localStorage.getItem('%s'))localStorage.setItem('%s',%s)" % (KEY, KEY, json.dumps(json.dumps({**SAVE, 'mode': mode}))))
        page.goto(url)
        page.wait_for_selector('#world')
        page.evaluate('love()')
        return page

    text = lambda page: page.locator('dialog').inner_text()

    # ---- 1. Locked before one heart; then all eight, three stages, three screens; the text never leaves the screen.
    for mode, size in ((0, (360, 640)), (1, (915, 412)), (2, (390, 805))):
        page = open_page(mode, size)
        p = page.evaluate
        p('meet(0)')
        assert 'ตอน 1 เปิดเมื่อมี 1 หัวใจ' in text(page)
        p('loveStart(0,1)')
        assert p('loveScene') is None
        p('s.love.hearts=Array(8).fill(1)')
        for d in range(8):
            p(f'loveStart({d},1)')
            for i in range(3):
                assert page.locator('.loveSceneArt .loveActor img').count() == 1 and page.locator('.bubble').count() == 1
                assert page.locator('.bubble .english').inner_text() == p(f'lovers[{d}]["t1"+"abz"[{i}]][0]')
                assert p('panel.scrollWidth<=panel.clientWidth+1'), (d, size)
                box = page.locator('.loveBox')
                assert box.evaluate('e=>e.scrollWidth<=e.clientWidth+1'), (d, size)
                # Every button can be scrolled to.
                last = box.locator('button:visible').last
                last.scroll_into_view_if_needed()
                r = last.bounding_box()
                assert r['y'] >= 0 and r['y'] + r['height'] <= size[1] + 1, (d, i, size, r)
                page.locator('.bubble').get_by_role('button', name='ดูคำแปล').click()
                assert page.locator('#translation').is_visible()
                if i < 2:
                    p(answer)
            page.get_by_role('button', name='จบตอน').dblclick()
            assert p(f'[s.love.chap[{d}],clockCheck().used.chap{d}]') == [1, 1]
            assert page.locator('[aria-pressed]').count() == 2, ('the path is offered after chapter 1', size, text(page))
        assert p('Object.keys(s.growth.got).filter(k=>k.startsWith("love:")).length') == 8
        assert p('s.love.hearts') == [1] * 8 and p('s.coins') >= 100
        p('meet(1)')
        assert not page.locator('dialog.loveFull').count(), 'the full window is only for scenes'
        page.close()

    # ---- 2. Leaving half way, by the button, by closing or by closing the app: it starts again, nothing was given.
    page = open_page()
    p = page.evaluate
    p('s.love.hearts[4]=1;save();loveStart(4,1)')
    p(answer)
    assert p('nativeBack()') and not p('panel.open')
    p('loveStart(4,1)')
    assert page.locator('.bubble .english').inner_text() == p('lovers[4].t1a[0]')
    p(answer)
    page.reload()
    page.wait_for_selector('#world')
    assert p('[s.love.chap[4],s.growth.got["love:4-1"]||0]') == [0, 0]
    p('loveStart(4,1)')
    p(answer)
    p(answer)
    p('loveFinish();loveFinish()')
    xp = p('s.growth.xp')
    assert p('s.love.chap[4]') == 1

    # ---- 3. Again from the picture book: no XP twice.
    p('loveAlbum()')
    page.get_by_role('button', name='ดูซ้ำ ตอน 1').click()
    p(answer)
    p(answer)
    page.get_by_role('button', name='จบตอน').click()
    assert page.locator('#heading').inner_text() == 'สมุดภาพ' and p('s.growth.xp') == xp

    # ---- 4. A wrong answer waits in the word book until it is answered right.
    p('loveStart(4,1)')
    p('loveReply("It costs ten coins.","choice");loveReply("It costs ten coins.","choice")')
    assert p('s.love.review') == ['4:1a'] and 'another way' in text(page) or 'catch that' in text(page)
    p('notebook()')
    page.get_by_role('button', name='ทบทวนประโยคกับเพื่อน').click()
    p(answer)
    assert p('s.love.review') == [] and p('t=>!!dailyValidateBackup(t).love', p('s'))
    page.close()

    # ---- 5. The slide-in is off for reduced motion.
    for motion, name in (('reduce', 'none'), ('no-preference', 'loveEnter')):
        page = open_page(motion=motion)
        page.evaluate('s.love.hearts[0]=1;loveStart(0,1)')
        assert page.eval_on_selector('.loveActor', 'e=>getComputedStyle(e).animationName') == name
        page.close()
    assert not errors, errors
    browser.close()
print('lovescene ok')
