"""V0.22 PR A: eight friends, hearts, today's talk in three stages, one point a real day, friend or partner with the age
check, backups. Also checks every sentence row against its key. Needs the normal build served at the URL."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, re, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
root = Path(__file__).resolve().parent.parent
KEY = 'lingo-town-homes-v1'
OLD = {'name': 'Mali', 'coins': 100, 'own': [0], 'auto': False, 'mode': 0, 'bonds': [4, 2, 0, 0], 'dates': [0], 'chats': [3, 0, 0, 0], 'returned': [0]}
kept = '[s.bonds,s.dates,s.chats,s.returned]'
norm = lambda t: re.sub(r'[^a-z0-9]+', ' ', t.lower()).strip()

# Every table of the story file: the right reply matches its key and the wrong one does not.
rows = []
for line in (root / 'docs/v0.22-lines.md').read_text(encoding='utf8').splitlines():
    c = [x.strip().replace('\\|', '|') for x in re.split(r'(?<!\\)\|', line.strip())[1:-1]]
    if len(c) == 7 and c[0] != 'รหัส' and c[3] != '–' and not c[0].startswith('-'):
        rows.append((c[1], c[3], c[5], c[6].strip('`')))
assert len(rows) == 8 * 10, len(rows)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    errors = []

    def open_page(data=OLD, size=(390, 805)):
        page = browser.new_page(viewport={'width': size[0], 'height': size[1]}, has_touch=True, reduced_motion='reduce')
        page.on('pageerror', lambda err: errors.append(str(err)) or print(err))
        page.add_init_script("if(!localStorage.getItem('%s'))localStorage.setItem('%s',%s)" % (KEY, KEY, json.dumps(json.dumps(data))))
        page.goto(url)
        page.wait_for_selector('#world')
        return page

    text = lambda page: page.locator('dialog').inner_text()
    tomorrow = 's.test={realShift:(s.test?.realShift||0)+1};clock().day="";clock().used={}'
    answer = "loveReply(loveTask.right,loveTask.level===0?'choice':loveTask.level===1?'order':undefined)"

    # ---- 1. The rows of the file and of the game.
    page = open_page()
    p = page.evaluate
    for q, right, odd, key in rows:
        assert p('([k,t])=>loveMatch(k,t)', [key, right]), (right, key)
        assert not p('([k,t])=>loveMatch(k,t)', [key, odd]), (odd, key)
    game = p("lovers.flatMap(x=>['D1','D2','D3'].map(k=>x[k]))")
    assert len(game) == 24 and len({r[0] for r in game}) == 24
    for r in game:
        assert (r[0], r[2], r[4], r[5]) in rows, r[0]
        assert p('t=>t in loveOdd', r[4])

    # ---- 2. An older save: eight friends, the old hearts, the old fields untouched.
    before = p(kept)
    assert p('s.love') is None
    p('social()')
    cards = page.locator('.suitors .card')
    assert cards.count() == 8 and all(f'{a} ปี' in cards.nth(i).inner_text() for i, a in enumerate((28, 27, 30, 32, 26, 27, 29, 31)))
    assert p('s.love.hearts') == [4, 2, 0, 0, 0, 0, 0, 0] and p(kept) == before and not p('s.love.adult')
    for d in range(4):
        p(f'lovePick({d})')
        assert page.locator('.suitors .card').count() == 2
    # Without the age check: no date, no sweet talk, no tick of an old date.
    p('meet(0)')
    said = text(page)
    assert 'เดต' not in said and 'หวาน' not in said and '✓' not in said and 'คนพิเศษ' not in said, said
    p('flirt(0,3)')
    p('s.love.chap[0]=1')                              # the path opens after chapter 1

    assert page.locator('#heading').inner_text().startswith('Kai ·')
    p('lovePath(0,2)')
    assert 'อายุ 18 ปีขึ้นไป' in text(page)
    page.get_by_role('button', name='เล่นแบบเพื่อน').click()
    assert p('[s.love.adult,s.love.path[0]]') == [False, 1] and 'เดต' not in text(page)
    p('lovePath(0,2)')
    page.get_by_role('button', name='ฉันอายุ 18 ปีขึ้นไป').click()
    assert p('[s.love.adult,s.love.path[0]]') == [True, 2]
    said = text(page)
    assert 'เดตอีกครั้ง' in said and 'ชวนคุยแบบหวาน' in said, said
    p('flirt(0);flirt(0,1);flirt(0,2);flirt(0,4)')
    assert p(kept) == before and p('s.love.hearts[0]') == 4
    p('meet(4)')                                        # no hearts yet: no path to choose
    assert page.locator('[aria-pressed]').count() == 0
    page.close()

    # ---- 3. Today's talk: three stages, one point however fast it is pressed, three points make a heart.
    for mode in (0, 1, 2):
        page = open_page({**OLD, 'mode': mode})
        p = page.evaluate
        p('love();loveTalk(4)')
        if mode == 0:
            assert page.locator('.loveChoice').count() == 2
            wrong = page.locator('.loveChoice').filter(has_text=p('lovers[4].D1[4]'))
            wrong.click()
            assert 'Sorry, could you say that another way?' in text(page) and p('s.love.warm[4]') == 0
            page.locator('.loveChoice').filter(has_text=p('loveTask.right')).dblclick()
        elif mode == 1:
            assert not page.locator('.loveMore').is_visible()
            for _ in range(2):
                p("loveSend()")
            assert page.locator('.loveMore .loveChoice').first.is_visible()
            for word in p('loveTask.right').split(' '):
                page.locator('.wordBank button:not([disabled])').filter(has_text=re.compile('^' + re.escape(word) + '$')).first.click()
            page.get_by_role('button', name='ส่งคำตอบ').dblclick()
        else:
            page.fill('#reply', p('loveOdd && loveTask.choices.find(c=>c[0]!==loveTask.right)[0]'))
            page.get_by_role('button', name='ส่งคำตอบ').click()
            assert p('s.love.warm[4]') == 0
            page.fill('#reply', p('loveTask.right').upper())
            page.get_by_role('button', name='ส่งคำตอบ').click()
        assert p('[s.love.warm[4],s.love.talks[4],s.love.hearts[4]]') == [1, 1, 0], mode
        assert 'ความสนิท 1/3' in text(page)
        # The same real day: practice only, also after sleeping.
        for _ in range(3):
            p('sleepNight(false);loveTalk(4)')
            p(answer)
        assert p('[s.love.warm[4],s.love.talks[4]]') == [1, 1] and 'รอบฝึก' in text(page)
        for _ in range(2):
            p(tomorrow)
            p('loveTalk(4)')
            p(answer)
        assert p('[s.love.warm[4],s.love.hearts[4]]') == [0, 1], mode
        assert p('s.bonds') == [4, 2, 0, 0]
        page.close()

    # ---- 4. Talk, flowers and the lost thing share one point a day. The gift needs its English sentence.
    page = open_page()
    p = page.evaluate
    give = "s.bouquet={flowers:[26,27,28]};giveFlowers(1)"
    p('love();' + give)
    page.locator('.choice').filter(has_text='I had eggs and toast.').click()
    assert p('[!!s.bouquet,s.love.warm[1]]') == [True, 0]
    page.locator('.choice').filter(has_text='These flowers are for you.').click()
    assert p('[s.bouquet,s.love.warm[1],s.love.hearts[1]]') == [None, 1, 2]
    p('loveTalk(1)')
    p(answer)
    p('foundItem(1)')
    page.locator('.choice').filter(has_text='I think this is yours.').click()
    assert p('[s.love.warm[1],s.love.hearts[1]]') == [1, 2] and p('s.bonds') == [4, 2, 0, 0]
    # A clock set back gives nothing new.
    p('const n=Date.now();Date.now=()=>n-3*86400000')
    p('loveTalk(1)')
    p(answer)
    assert p('s.love.warm[1]') == 1
    p('closePanel();lost(5)')                            # the lost thing is one place only
    assert page.locator('.findIt[onclick^=foundItem]').count() == 1
    assert page.locator('.findIt img').evaluate_all('l=>l.filter(e=>e.src===art[20]).length') == 1
    page.close()

    # ---- 5. No question twice in the first 24 talks, five hearts stay full.
    page = open_page()
    p = page.evaluate
    p('love()')
    for d in (0, 5):
        asked = []
        for _ in range(24):
            p(tomorrow)
            p(f'loveTalk({d})')
            asked.append(p('loveTask.q'))
            p(answer)
        assert len(set(asked)) == 24 and asked[0] == p(f'lovers[{d}].D1[0]'), d
    assert p('[s.love.hearts[5],s.love.warm[5],s.love.talks[5]]') == [5, 0, 24]

    # ---- 6. Backups: with and without "love"; wrong values are refused; restoring gives no new point.
    p('s.love.adult=true;s.love.path[5]=2;s.love.review=["4:D1"]')
    saved = p('JSON.parse(JSON.stringify(s))')
    assert p('t=>dailyValidateBackup(t).love', saved) == saved['love']
    assert p('t=>dailyValidateBackup(t).love', {k: v for k, v in saved.items() if k != 'love'}) is None
    for change in ({'hearts': [6] + [0] * 7}, {'hearts': [0] * 4}, {'warm': [3] + [0] * 7}, {'adult': 1}, {'partner': 8}, {'partner': 2},
                   {'tie': 3}, {'wed': 99999}, {'review': ['9:D1']}, {'review': ['0:D1'] * 13}, {'path': [3] + [0] * 7}):
        bad = {**saved, 'love': {**saved['love'], **change}}
        assert p('t=>{try{dailyValidateBackup(t);return false}catch{return true}}', bad), change
    p('loveTalk(2)')
    p(answer)
    used = p('clock().used.heart2')
    p('t=>{dailyPendingSave=dailyValidateBackup(t);dailyRestore()}', saved)
    assert p('clock().used.heart2') == used == 1
    p('loveTalk(2)')
    p(answer)
    assert p('s.love.warm[2]') == 0
    page.close()

    # ---- 7. Narrow and landscape screens: nothing wider than the window; Android back closes the pages.
    for size in ((360, 640), (915, 412)):
        page = open_page({**OLD, 'mode': 1}, size)
        p = page.evaluate
        for show in ('social()', 'meet(0)', 'loveTalk(7)', 'lovePick(1)', 'love().chap[4]=1;lovePath(4,2)'):
            p(show)
            assert p('panel.scrollWidth<=panel.clientWidth+1'), (size, show)
            assert p('nativeBack()') and not p('panel.open')
        page.close()
    # ---- 8. On the map: the host gives the mission until it is stamped, then a tap opens the friend page.
    page = open_page({**OLD, 'mode': 1})
    p = page.evaluate
    p('s.stamps=[];journey(0);s.book=[...new Set([...s.book,6,7,8])];region.dailyIndex=-1;talkLocal()')
    assert 'ภารกิจ' in p('panel.querySelector("h2,header").textContent')
    p('closePanel();s.stamps.push(mark(0));refreshRegion();region.dailyIndex=-1;talkLocal()')
    assert p('panel.textContent.includes("คุยวันนี้")&&panel.textContent.includes("ทำภารกิจอีกครั้ง")')
    page.close()
    assert not errors, errors
    browser.close()
print('love ok')
