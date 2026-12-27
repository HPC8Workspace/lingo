"""V0.22 PR D: ring, engagement, invitation, ceremony. Order and bond of the steps, 30 real days from nothing to the wedding,
nothing paid, leaving half way, XP once, names on the card, the morning greeting, parting and marrying again.
Needs the normal build served at the URL."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, re, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
root = Path(__file__).resolve().parent.parent
KEY = 'lingo-town-homes-v1'
SAVE = {'name': 'Mali', 'coins': 100, 'stars': 7, 'own': [0], 'auto': False, 'mode': 0}
answer = "loveReply(loveTask.right,loveTask.level===0?'choice':loveTask.level===1?'order':undefined)"
tomorrow = 'clock().day="";clock().used={}'

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    errors = []

    def open_page(size=(390, 805), partner=4, tie=0, prep=0, **data):
        page = browser.new_page(viewport={'width': size[0], 'height': size[1]}, has_touch=True, reduced_motion='reduce')
        page.on('pageerror', lambda err: errors.append(str(err)) or print(err))
        page.add_init_script("if(!localStorage.getItem('%s'))localStorage.setItem('%s',%s)" % (KEY, KEY, json.dumps(json.dumps({**SAVE, **data}))))
        page.goto(url)
        page.wait_for_selector('#world')
        if partner >= 0:
            page.evaluate('''([d,tie,prep])=>{const l=love();l.adult=true;l.hearts[d]=5;l.chap[d]=2;l.path[d]=2;l.end[d]=2;l.partner=d;l.tie=tie;l.prep=prep;save()}''', [partner, tie, prep])
        return page

    text = lambda page: page.locator('dialog').inner_text()

    def fits(page, size):
        assert page.evaluate('panel.scrollWidth<=panel.clientWidth+1'), size
        for box in ('.loveBox', '.wedCard', '.wedNames'):
            for one in page.locator(box).all():
                assert one.evaluate('e=>e.scrollWidth<=e.clientWidth+1'), (size, box, text(page))
        last = page.locator('dialog button:visible').last
        last.scroll_into_view_if_needed()
        r = last.bounding_box()
        assert r['y'] >= 0 and r['y'] + r['height'] <= size[1] + 1, (size, r)

    def play(page, step, ring=0, check=lambda: None, until=99):
        """Plays one step to its last button, or stops at a beat."""
        p = page.evaluate
        p(f'weddingStart(s.love.partner,{step})')
        assert p('!!wedScene'), step
        while p('wedScene.i') < min(until, p('wedScene.beats.length') - 1):
            check()
            at = p('wedScene.i')
            if p('!!loveTask'):
                p(answer)
            elif p('!!wedScene.beats[wedScene.i].pick'):
                p(f'weddingPick({ring})')
            elif p('!!wedScene.beats[wedScene.i].fill'):
                p("weddingFill([...panel.querySelectorAll('.wedWords button')].find(b=>b.textContent==='invite'))")
                assert p('wedScene.i') == at and 'another way' in text(page)
                p("weddingFill([...panel.querySelectorAll('.wedWords button')].find(b=>b.textContent==='invited'))")
            else:
                p(f'weddingNext({at});weddingNext({at})')
            assert p('wedScene.i') == at + 1
        check()
        if until == 99:
            p('weddingFinish();weddingFinish()')

    # ---- 1. The sentences are the ones of the file and match their keys.
    page = open_page()
    p = page.evaluate
    doc = (root / 'docs/v0.22-lines.md').read_text(encoding='utf8')
    pairs = p('[...Object.values(wedSay),...Object.values(wedLeo),...wedMorning,...Object.values(wedReply).flatMap(x=>Array.isArray(x[0])?x:[x]).map(r=>[r[2],r[3]])]')
    assert len(pairs) == 7 + 3 + 5 + 9
    for en, th in pairs:
        assert f'| {en} | {th} |' in doc, en
    for r in p('Object.values(wedReply).flatMap(x=>Array.isArray(x[0])?x:[x])'):
        assert p('([k,t])=>loveMatch(k,t)', [r[5], r[2]]) and not p('([k,t])=>loveMatch(k,t)', [r[5], r[4]]) and p('t=>t in loveOdd', r[4]), r[2]

    # ---- 2. Every step waits for its bond and for the step before it.
    for step, (need, name) in enumerate(p('weddingSteps')):
        for tie, prep in ((need - 1, step), (15, step - 1), (15, step + 1)):
            if not 0 <= prep <= 3:
                continue
            p(f's.love.tie={tie};s.love.prep={prep};wedScene=null;weddingStart(4,{step})')
            assert p('wedScene') is None, (step, tie, prep)
        p(f's.love.tie={need - 1};s.love.prep={step};meet(4)')
        assert f'{name} เมื่อความผูกพันครบ {need}' in text(page)
        p(f's.love.tie={need};meet(4)')
        page.get_by_role('button', name=name).click()
        assert p('wedScene.step') == step
    p('wedScene=null;weddingStart(0,3)')
    assert p('wedScene') is None, 'only with the partner'
    page.close()

    # ---- 3. From nothing, all that is possible every real day: partners on day 15, married on day 30, nothing paid.
    page = open_page(partner=-1)
    p = page.evaluate
    p('love()')
    paired = married = None
    paid = p('[s.coins,s.stars,s.own.length]')
    for day in range(1, 32):
        p(tomorrow)
        p('loveTalk(4)')
        p(answer)
        for n in (1, 2, 3):
            p(f'loveScene=null;loveTask=null;if(!loveSeen(4,{n},loveKind(4,{n})))loveStart(4,{n})')
            if p('!!loveScene'):
                while p('!!loveTask'):
                    p(answer)
                p('loveFinish()')
                if n == 1:
                    p('lovePath(4,2);loveAdult(4)')
        paired = paired or (day if p('s.love.partner') == 4 else None)
        for step in range(4):
            if p(f'weddingOpen(4,{step})'):
                assert day == paired + p('weddingSteps')[step][0], (day, step)
                play(page, step, ring=1)
        married = married or (day if p('s.love.wed') else None)
    assert (paired, married) == (15, 30), (paired, married)
    # Level-ups on the way add coins; nothing may be taken.
    assert all(now >= was for now, was in zip(p('[s.coins,s.stars,s.own.length]'), paid)) and p('s.love.ring') == 1
    saved = p('JSON.parse(JSON.stringify(s))')
    assert p('t=>dailyValidateBackup(t).love', saved) == saved['love']
    page.close()

    # ---- 4. Three stages and three screens with a long name; leaving the ceremony costs nothing; XP once.
    for mode, size, who in ((0, (360, 640), 4), (1, (915, 412), 3), (2, (390, 805), 0)):
        page = open_page(size, partner=who, tie=15, mode=mode, name='WWWWWWWWWWWW')
        p = page.evaluate
        for step in range(3):
            play(page, step, check=lambda: fits(page, size))
            assert p('s.love.prep') == step + 1
            fits(page, size)
        for until in (2, 5, 8):
            play(page, 3, until=until)
            assert p('nativeBack()') and not p('panel.open') and p('[s.love.wed,s.growth.got.wed||0]') == [0, 0]
        play(page, 3, check=lambda: fits(page, size))
        assert p('[s.love.wed,s.growth.got.wed]') == [p('dailyState().day'), 1]
        said = text(page)
        assert 'WWWWWWWWWWWW' in said and p(f'lovers[{who}].name') in said and '+80 XP' in said
        fits(page, size)
        assert p('[s.stars,s.own.length]') == [7, 1] and p('s.coins') >= 100
        xp = p('s.growth.xp')
        p(f'wedScene=null;weddingStart({who},3);weddingFinish()')
        assert p('wedScene') is None and p('s.growth.xp') == xp
        p(f'meet({who})')
        assert 'คู่สมรส' in text(page)
        page.get_by_role('button', name='การ์ดแต่งงานของเรา').click()
        assert '+80 XP' not in text(page)
        fits(page, size)
        page.close()

    # ---- 5. "No" at the ceremony ends it kindly. A restored save in the middle of a ceremony is not married.
    page = open_page(tie=15, prep=3, mode=2)
    p = page.evaluate
    play(page, 3, until=5)
    p('loveReply("No, not yet")')
    assert p('[wedScene,s.love.wed,s.love.partner]') == [None, 0, 4]
    before = p('JSON.parse(JSON.stringify(s))')
    play(page, 3, until=8)
    p('t=>{const v=wedScene;t.love.tie=9;t.love.prep=1;dailyPendingSave=dailyValidateBackup(t);dailyRestore();wedScene=v;weddingFinish()}', before)
    assert p('s.love.wed') == 0

    # ---- 6. The morning card: a greeting of the partner, five of them, gone after parting. Then marrying again, no XP twice.
    p('s.love.tie=15;s.love.prep=3')
    play(page, 3)
    xp = p('s.growth.xp')
    heard = set()
    for _ in range(5):
        p('sleepNight(false);morningCard()')
        assert page.locator('.wedMorning>img').bounding_box()['height'] < 120
        assert page.locator('.wedMorning .english').count() == 1 and "It's a new day" not in text(page)
        page.get_by_role('button', name='ดูคำแปล').click()
        heard.add(page.locator('.wedMorning .english').inner_text())
    assert len(heard) == 5
    p('loveLeave(4)')
    assert 'การ์ดแต่งงานจะหายไป' in text(page)
    p('loveLeave(4,1)')
    assert p('[s.love.partner,s.love.tie,s.love.prep,s.love.ring,s.love.wed]') == [-1, 0, 0, 0, 0]
    p('morningCard()')
    assert page.locator('.wedMorning').count() == 0 and "It's a new day" in text(page)
    p('meet(4)')
    assert 'การ์ดแต่งงาน' not in text(page)
    p('loveAlbum()')
    assert 'การ์ดแต่งงาน' not in text(page)
    p('lovePath(4,2);loveStart(4,3)')
    while p('!!loveTask'):
        p(answer)
    p('loveFinish()')
    assert p('[s.love.partner,s.love.prep]') == [4, 0]
    p('weddingStart(4,3)')
    assert p('wedScene') is None
    p('s.love.tie=15')
    for step in range(4):
        play(page, step)
    assert p('s.love.wed') > 0 and p('s.growth.xp') == xp
    page.reload()
    page.wait_for_selector('#world')
    assert p('s.love.wed') > 0
    page.close()
    assert not errors, errors
    browser.close()
print('wedding ok')
