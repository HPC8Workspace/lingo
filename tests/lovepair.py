"""V0.22 PR C: chapters 2 and 3, being partners and parting. Order and hearts of the chapters, 15 real days from nothing to a
partner, one partner only, "not ready yet", the friend ending for all eight, the bond, the picture book, sentences to practise
again. Needs the normal build served at the URL."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, re, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
root = Path(__file__).resolve().parent.parent
KEY = 'lingo-town-homes-v1'
SAVE = {'name': 'Mali', 'coins': 100, 'own': [0], 'auto': False, 'mode': 0}
answer = "loveReply(loveTask.right,loveTask.level===0?'choice':loveTask.level===1?'order':undefined)"
tomorrow = 'clock().day="";clock().used={}'

# The rows of the story file by person, to compare with the game.
doc = {}
for line in (root / 'docs/v0.22-lines.md').read_text(encoding='utf8').splitlines():
    if line.startswith('## '):
        name = line[3:].split(' ')[0]
    c = [x.strip().replace('\\|', '|') for x in re.split(r'(?<!\\)\|', line.strip())[1:-1]]
    if len(c) == 7 and re.fullmatch(r'[12RF][12abz]', c[0]):
        doc[name, c[0]] = c[1:3] if c[3] == '–' else [*c[1:6], c[6].strip('`')]
assert len(doc) == 8 * 11, len(doc)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    errors = []

    def open_page(size=(390, 805), **data):
        page = browser.new_page(viewport={'width': size[0], 'height': size[1]}, has_touch=True, reduced_motion='reduce')
        page.on('pageerror', lambda err: errors.append(str(err)) or print(err))
        page.add_init_script("if(!localStorage.getItem('%s'))localStorage.setItem('%s',%s)" % (KEY, KEY, json.dumps(json.dumps({**SAVE, **data}))))
        page.goto(url)
        page.wait_for_selector('#world')
        page.evaluate('love()')
        return page

    text = lambda page: page.locator('dialog').inner_text()

    def finish(page):
        """Answers to the end of the open scene and closes it."""
        while page.evaluate('!!loveTask'):
            page.evaluate(answer)
        page.evaluate('loveFinish();loveFinish()')

    def ready(page, *who):
        """Everybody in the list is on the partner path with chapter 3 open."""
        page.evaluate('l=>{const v=love();v.adult=true;for(const d of l){v.hearts[d]=5;v.chap[d]=2;v.path[d]=2}save()}', list(who))

    # ---- 1. The sentences are the ones of the file. Every right answer to R2 is a yes, every refusal is a refusal.
    page = open_page()
    p = page.evaluate
    for (name, code), row in doc.items():
        assert p('([n,c])=>loveRow(lovers.findIndex(x=>x.name===n),c)', [name, code]) == row, (name, code)
        if code == 'R2':
            assert not p('t=>loveRefusal(t)', row[2]), row[2]
    for no in ('No.', "I'm not ready.", "I don't know", 'No, thank you', 'Not yet', "I can't", 'I will think about it', 'Maybe later'):
        assert p('t=>loveRefusal(t)', no), no
    assert not p('loveRefusal("Yes! I can\'t wait")')

    # ---- 2. An older save with five hearts: 1, 2, 3 in order, one new chapter a real day.
    page.close()
    page = open_page(bonds=[5, 0, 0, 0])
    p = page.evaluate
    for n in (2, 3):
        p(f'loveStart(0,{n})')
        assert p('loveScene') is None, n
    for n in (1, 2, 3):
        p('meet(0)')
        assert f'ตอน {n} ·' in text(page), n
        p(f'loveStart(0,{n})')
        assert p('loveScene.n') == n
        finish(page)
        if n < 3:
            p('closePanel();meet(0)')
            assert f'ตอน {n + 1} ·' in text(page) and 'ดูได้พรุ่งนี้' in text(page)
            p(f'loveStart(0,{n + 1})')
            assert p('loveScene') is None, 'one new chapter a day'
            p(tomorrow)
    assert p('[s.love.chap[0],s.love.end[0],s.love.partner]') == [2, 1, -1], 'no path chosen: the friend ending'
    assert p('Object.keys(s.growth.got).filter(k=>k.startsWith("love:")).length') == 3
    p('s.love.hearts[1]=2;s.love.chap[1]=1;meet(1)')
    assert 'ตอน 2 เปิดเมื่อมี 3 หัวใจ' in text(page)
    p('s.love.hearts[1]=4;s.love.chap[1]=2;meet(1)')
    assert 'ตอน 3 เปิดเมื่อมี 5 หัวใจ' in text(page)
    page.close()

    # ---- 3. From nothing, everything possible every real day: partners on day 15 and not before. Then the bond, one a day.
    page = open_page()
    p = page.evaluate
    paired = None
    for day in range(1, 32):
        p(tomorrow)
        for _ in range(2):
            p('loveTalk(4)')
            p(answer)
        for n in (1, 2, 3):
            p(f'loveScene=null;loveTask=null;if(!loveSeen(4,{n},loveKind(4,{n})))loveStart(4,{n})')
            if p('!!loveScene'):
                finish(page)
                if n == 1:
                    p('lovePath(4,2);loveAdult(4)')
        if p('s.love.partner') == 4 and not paired:
            paired = day
            p('loveTalk(4)')
            p(answer)
            assert p('s.love.tie') == 0, 'the bond starts the next day'
        if paired:
            assert p('s.love.tie') == min(15, day - paired), day
    assert paired == 15, paired
    p('meet(4)')
    assert 'ความผูกพัน 15/15' in text(page) and 'แฟน' in text(page)
    # A gift to the partner does not use up the point of the talk.
    p('s.love.tie=3;' + tomorrow)
    p('s.bouquet={flowers:[26,27,28]};giveFlowers(4);deliver(4,loveGive.flowers[0])')
    assert p('[s.love.tie,s.bouquet,quotaLeft("heart4")]') == [3, None, 1]
    p('loveTalk(4)')
    p(answer)
    assert p('s.love.tie') == 4 and '+1 ความผูกพัน' in text(page)
    page.close()

    # ---- 4. One partner only, also with fast taps, a scene left open and a restored save.
    page = open_page()
    p = page.evaluate
    ready(page, 0, 4)
    p('loveStart(0,3)')
    finish(page)
    p('loveFinish()')
    assert p('[s.love.partner,s.love.end[0]]') == [0, 2]
    p('meet(4)')
    page.get_by_role('button', name='คุยกับ Kai ก่อน').click()
    assert 'คบได้ครั้งละ 1 คน' in text(page) and p('loveScene') is None
    p('loveStart(4,3)')
    assert p('loveScene') is None and p('s.love.partner') == 0
    page.get_by_role('button', name='เป็นเพื่อนกับ Mina').click()
    page.get_by_role('button', name='ตอน 3 · เพื่อนสนิท').click()
    finish(page)
    assert p('[s.love.partner,s.love.end[4]]') == [0, 1]
    together = p('JSON.parse(JSON.stringify(s))')
    assert p('t=>dailyValidateBackup(t).love', together) == together['love']
    for change in ({'partner': 4}, {'adult': False}, {'partner': -1, 'tie': 2}):
        assert p('t=>{try{dailyValidateBackup(t);return false}catch{return true}}', {**together, 'love': {**together['love'], **change}}), change
    # A proposal is open while a save with another partner comes back: the end of the scene changes nothing.
    p('loveLeave(0,1);s.love.path[4]=2;' + tomorrow + ';loveStart(4,3)')
    p(answer)
    p(answer)
    p('t=>{const v=loveScene;dailyPendingSave=dailyValidateBackup(t);dailyRestore();s.love.path[4]=2;loveScene=v}', together)
    p('loveFinish()')
    assert p('[s.love.partner,s.love.end[4]]') == [0, 1]
    page.close()

    # ---- 5. "Not ready yet" by button (three stages) and in words: polite, no mistake, no heart lost, the chapter stays open.
    for mode in (0, 1, 2):
        page = open_page(mode=mode)
        p = page.evaluate
        ready(page, 7)
        for said in (None, "No, I'm not ready.", "Sorry, I don't think so."):
            if said and mode < 2:
                continue
            p('loveStart(7,3)')
            assert 'ยังไม่พร้อม' not in text(page)
            p(answer)
            page.wait_for_selector('.loveBox:not([inert])')
            if said:
                page.fill('#reply', said)
                page.get_by_role('button', name='ส่งคำตอบ').click()
            else:
                page.get_by_role('button', name='ยังไม่พร้อม').click()
            assert 'Thank you for being honest' in text(page), (mode, said)
            assert p('[s.love.partner,s.love.end[7],s.love.hearts[7],s.love.review.length,quotaLeft("chap7")]') == [-1, 0, 5, 0, 1]
        p('loveStart(7,3)')
        finish(page)
        assert p('s.love.partner') == 7
        page.close()

    # ---- 6. The friend ending for all eight without one partner line; long text fits on small and landscape screens.
    for mode, size in ((0, (360, 640)), (1, (915, 412)), (2, (390, 805))):
        page = open_page(size=size, mode=mode)
        p = page.evaluate
        p('s.love.hearts=Array(8).fill(5);s.love.path=Array(8).fill(1)')
        sweet = p('lovers.flatMap(x=>[x.R1[0],x.R2[0],x.Rz[0]])')

        def fits():
            assert p('panel.scrollWidth<=panel.clientWidth+1'), size
            if page.locator('.loveBox').count():
                assert page.locator('.loveBox').evaluate('e=>e.scrollWidth<=e.clientWidth+1'), size
                last = page.locator('.loveBox button:visible').last
                last.scroll_into_view_if_needed()
                r = last.bounding_box()
                assert r['y'] >= 0 and r['y'] + r['height'] <= size[1] + 1, (size, r)
            assert not any(t in text(page) for t in sweet) or p('s.love.adult')

        for d in range(8):
            for n in (1, 2, 3):
                p(tomorrow)
                p(f'loveStart({d},{n})')
                for _ in range(3):
                    fits()
                    if p('!!loveTask'):
                        p(answer)
                p('loveFinish()')
                fits()
            p(f"loveStart({d},3,'R')")                  # no age check yet: never
            assert p('loveScene') is None
        assert p('s.love.end') == [1] * 8 and p('s.love.partner') == -1
        p('loveAlbum()')
        assert 'คนพิเศษ' not in text(page) and page.get_by_role('button', name='ตอน 3').count() == 8
        fits()
        # The partner ending of everybody, and the pages around it.
        ready(page, *range(8))
        for d in range(8):
            p(tomorrow)
            p(f'loveStart({d},3)')
            for _ in range(3):
                fits()
                if p('!!loveTask'):
                    p(answer)
            p('loveFinish()')
            assert p('s.love.partner') == d
            for show in ('0', f'meet({d})', f'loveBusy({(d + 1) % 8})', f'loveLeave({d})', f'loveLeave({d},1)', f'loveLeave({d},2)'):
                p(show)
                fits()
            assert p('nativeBack()') and not p('panel.open')
        page.close()

    # ---- 7. Parting: hearts, chapters and the picture book stay; the bond starts again; together again by playing R again.
    page = open_page()
    p = page.evaluate
    ready(page, 6)
    p('loveStart(6,3)')
    finish(page)
    xp = p('s.growth.xp')
    p('s.love.tie=9;s.love.prep=1;s.love.ring=1;meet(6)')
    page.get_by_role('button', name='ขอกลับไปเป็นเพื่อน').click()
    page.get_by_role('button', name='ยังก่อน').click()
    assert p('s.love.partner') == 6
    p('lovePath(6,1)')                                  # the friend path of a partner also asks first
    assert p('s.love.partner') == 6
    page.locator('.loveChoice').filter(has_text='I think we should be friends.').click()
    assert 'Thank you for being honest' in text(page)
    page.get_by_role('button', name='ต่อไป').click()
    assert 'We can still be good friends.' in text(page)
    assert p('[s.love.partner,s.love.tie,s.love.prep,s.love.ring,s.love.wed]') == [-1, 0, 0, 0, 0]
    assert p('[s.love.hearts[6],s.love.chap[6],s.love.end[6]]') == [5, 2, 2]
    saved = p('JSON.parse(JSON.stringify(s))')
    assert p('t=>dailyValidateBackup(t).love', saved) == saved['love']
    p('loveAlbum()')
    page.get_by_role('button', name='ดูซ้ำ ตอน 3 · คนพิเศษ').click()
    finish(page)
    assert p('s.love.partner') == -1 and page.locator('#heading').inner_text() == 'สมุดภาพ', 'looking again changes nothing'
    p('lovePath(6,2)')
    page.get_by_role('button', name='กลับมาคบกัน').click()
    finish(page)
    assert p('[s.love.partner,s.love.tie,s.growth.xp]') == [6, 0, xp]
    page.reload()
    page.wait_for_selector('#world')
    assert p('s.love.partner') == 6

    # ---- 8. Wrong answers of the new chapters come back in the word book; partner lines only after the age check.
    p('s.love.partner=-1;s.love.chap[1]=1;s.love.hearts[1]=5;' + tomorrow)
    p('loveStart(1,2);loveReply("It costs ten coins!!","choice")')
    p('loveStart(6,3)')
    p(answer)
    p('loveReply("I had eggs and toast.","choice")')
    assert p('s.love.review') == ['1:2a', '6:R2']
    p('s.love.adult=false')
    assert p('loveToReview()') == ['1:2a']
    p('s.love.adult=true;notebook()')
    page.get_by_role('button', name='ทบทวนประโยคกับเพื่อน').click()
    for left in (1, 0):
        p(answer)
        assert p('s.love.review.length') == left
        if left:
            page.get_by_role('button', name='ประโยคต่อไป').click()
    assert p('s.love.partner') == -1
    page.close()
    assert not errors, errors
    browser.close()
print('lovepair ok')
