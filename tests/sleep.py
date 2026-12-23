"""V0.20 PR A: sleeping, the game day, the bed and sofa, the phone button, the night hint, old saves and backups,
and the test panel, which only a test build (LINGO_TRIAL=1) may contain.
Needs the normal build served at the URL (default http://127.0.0.1:8000/trails/) like the other tests."""
from playwright.sync_api import sync_playwright
import functools, http.server, json, os, pathlib, subprocess, sys, tempfile, threading
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
root = pathlib.Path(__file__).resolve().parent.parent
KEY = 'lingo-town-homes-v1'
# A save as V0.17 wrote it: no start screen fields, no growth, no daily.
# Fields older code creates on first use (phone, jobs board, house, wardrobe). Sleeping must add nothing else.
LAZY = {'daily', 'jobs', 'wardrobe', 'decor', 'clock'}
OLD = {'name': 'Mali', 'coins': 300, 'wear': 100, 'own': [0, 100], 'hair': 1, 'tone': 2}


def seed(save):
    return "if(!localStorage.getItem('%s'))localStorage.setItem('%s',%s)" % (KEY, KEY, json.dumps(json.dumps(save)))


def serve_trial_build():
    """Builds the test build into a temporary folder and serves it. Returns (server, url)."""
    out = pathlib.Path(tempfile.mkdtemp()) / 'trails'
    subprocess.run(['python3', 'pack.py'], cwd=root, check=True, capture_output=True,
                   env={**os.environ, 'LINGO_TRIAL': '1', 'LINGO_OUT': str(out)})
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(out.parent))
    handler.log_message = lambda *a: None
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, 'http://127.0.0.1:%d/trails/' % server.server_address[1]


def sleeping_done(page):
    page.wait_for_function("!document.querySelector('.scene')", timeout=8000)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    errors = []

    def open_page(save=None, base=url, path='', reduced='reduce'):
        page = browser.new_page(viewport={'width': 390, 'height': 805}, has_touch=True, reduced_motion=reduced)
        page.on('pageerror', lambda err: errors.append(str(err)) or print(err))
        if save is not None:
            page.add_init_script(seed(save))
        page.goto(base + path)
        page.wait_for_selector('#world')
        return page

    # ---- 1. The normal build has no test panel at all: not hidden, absent.
    html = (root / 'build/trails/index.html').read_text(encoding='utf8')
    for marker in ['trialPanel', 'trialLevel', 'trialSleep', 'แผงทดสอบ']:
        assert marker not in html, 'normal build contains ' + marker
    page = open_page(OLD)
    p = page.evaluate
    assert p('buildTrial') is False and p('typeof trialPanel') == 'undefined'
    p('settings()')
    assert 'แผงทดสอบ' not in page.locator('dialog').inner_text()
    page.close()

    # ---- 2. A build made with LINGO_TRIAL=1 has it, and so does only that build. LINGO_TRIAL=2 is refused.
    assert subprocess.run(['python3', 'pack.py'], cwd=root, capture_output=True, env={**os.environ, 'LINGO_TRIAL': '2'}).returncode != 0
    server, trial_url = serve_trial_build()
    page = open_page(OLD, trial_url)
    p = page.evaluate
    assert p('buildTrial') is True
    p('settings()')
    page.get_by_role('button', name='แผงทดสอบ (แอปทดลอง)').click()
    assert 'ตั้งเลเวล' in page.locator('dialog').inner_text() and '+200 เหรียญ' in page.locator('dialog').inner_text()
    coins = p('s.coins')
    page.get_by_role('button', name='+200 เหรียญ').click()
    assert p('s.coins') == coins + 200
    page.select_option('#trialLv', '10')
    page.get_by_role('button', name='ตั้งเลเวล').click()
    assert p('playerLevel()') == 10 and p('growth().shown') == 10 and not p("!!document.querySelector('.levelCard')")
    p('dailyState();jobState()')             # these two exist in every save that has met the phone or the jobs board
    before_keys = set(p('Object.keys(s)'))
    # "นอนทันที" sleeps at once from the panel.
    day = p('dailyState().day')
    page.get_by_role('button', name='นอนทันที').click()
    assert p('dailyState().day') == day + 1
    sleeping_done(page)
    page.wait_for_selector('dialog[open]')
    assert 'Good morning! · Day %d' % (day + 1) in page.locator('dialog').inner_text()
    # The test panel adds nothing to the save: a normal build opens it and the keys are the ones a normal save has.
    assert set(p('Object.keys(s)')) - before_keys <= LAZY, p('Object.keys(s)')
    saved = p("localStorage.getItem('%s')" % KEY)
    assert 'trial' not in saved.lower()
    page.close()
    page = open_page(json.loads(saved))      # the same save opens in the normal build (served at `url`)
    assert page.evaluate('dailyState().day') == day + 1 and page.evaluate('playerLevel()') == 10
    page.close()
    server.shutdown()

    # ---- 3. Small house: the sofa asks first, "ยังก่อน" changes nothing, the word is still there, "นอนเลย" sleeps.
    page = open_page(OLD)
    p = page.evaluate
    p('enterHouse(0,0)')
    assert p('s.house') == 0 and p('isSleepSpot(0,1)') and not p('isSleepSpot(0,0)') and not p('isSleepSpot(1,0)')
    p('dailyState();jobState()')
    keys_before = set(p('Object.keys(s)'))
    day0 = p('dailyState().day')
    p('document.querySelectorAll(".homeStar")[0].click()')          # the lamp is only a word
    page.wait_for_selector('dialog[open]')
    assert 'Lamp' in page.locator('dialog').inner_text() and 'นอนพักไหม' not in page.locator('dialog').inner_text()
    p('closePanel()')
    words = p('s.homeBook.length')
    p('document.querySelectorAll(".homeStar")[1].click()')          # a new sofa gives its word first
    page.wait_for_selector('dialog[open]')
    assert 'Sofa' in page.locator('dialog').inner_text() and p('s.homeBook.length') == words + 1 and p('s.homeBook.includes(1)')
    assert page.get_by_role('button', name='นอนพัก', exact=True).count() == 1
    p('closePanel()')
    p('document.querySelectorAll(".homeStar")[1].click()')          # from then on the sofa asks
    page.wait_for_selector('dialog[open]')
    text = page.locator('dialog').inner_text()
    assert 'นอนพักไหม' in text and 'Good night! · นอนเลย' in text and 'ยังก่อน' in text and 'ดูคำศัพท์' in text and 'โซฟา' in text, text
    page.get_by_role('button', name='ยังก่อน').click()
    assert p('dailyState().day') == day0 and not p('panel.open')
    p('document.querySelectorAll(".homeStar")[1].click()')
    page.wait_for_selector('dialog[open]')
    page.get_by_role('button', name='ดูคำศัพท์').click()
    assert 'Sofa' in page.locator('dialog').inner_text()
    p('closePanel()')
    p('document.querySelectorAll(".homeStar")[1].click()')
    page.wait_for_selector('dialog[open]')
    page.get_by_role('button', name='Good night! · นอนเลย').click()
    assert p('dailyState().day') == day0 + 1 and p('dailyState().period') == 0 and p('s.night') is False
    sleeping_done(page)
    page.wait_for_selector('dialog[open]')
    text = page.locator('dialog').inner_text()
    assert 'Good morning! · Day %d' % (day0 + 1) in text and "Good morning! It's a new day." in text, text
    assert 'ภารกิจเพื่อนเปิดใหม่: Mia และ Lily' in text and 'งานพิเศษเปิดใหม่: คาเฟ่ · ตลาด · ร้านดอกไม้' in text, text
    assert 'ดูภารกิจวันนี้' in text
    assert page.locator('dialog button', has_text='ฟังอีกครั้ง').count() == 1       # it has a sound since PR E
    page.get_by_role('button', name='เริ่มวันใหม่').click()
    assert p('!!indoors') and p('indoors.room') == 0 and p('indoors.size') == 0 and not p('document.body.classList.contains("night")')
    assert set(p('Object.keys(s)')) - keys_before <= LAZY, 'sleeping must not add save fields'
    page.close()

    # ---- 4. Two-storey house: the bed asks, the sofa does not, and the player wakes in the bedroom.
    save = {**OLD, 'house': 1, 'growth': {'xp': 3000, 'shown': 10, 'got': {}, 'today': {'day': 0, 'by': {}}, 'open': []}}
    page = open_page(save)
    p = page.evaluate
    assert p('s.house') == 1 and p('isSleepSpot(1,0)') and not p('isSleepSpot(0,1)')
    p('enterHouse(1,0)')
    p('document.querySelectorAll(".homeStar")[1].click()')           # the sofa is a word now
    page.wait_for_selector('dialog[open]')
    assert 'Sofa' in page.locator('dialog').inner_text() and 'นอนพักไหม' not in page.locator('dialog').inner_text()
    p('closePanel()')
    p('enterHouse(1,1)')
    day0 = p('dailyState().day')
    p('document.querySelectorAll(".homeStar")[0].click()')           # a new bed gives its word first
    page.wait_for_selector('dialog[open]')
    assert 'Bed' in page.locator('dialog').inner_text() and p('s.homeBook.includes(3)')
    p('closePanel()')
    p('document.querySelectorAll(".homeStar")[0].click()')           # the bed
    page.wait_for_selector('dialog[open]')
    assert 'นอนพักไหม' in page.locator('dialog').inner_text() and 'เตียงในห้องนอน' in page.locator('dialog').inner_text()
    page.get_by_role('button', name='Good night! · นอนเลย').click()
    sleeping_done(page)
    page.wait_for_selector('dialog[open]')
    page.get_by_role('button', name='เริ่มวันใหม่').click()
    assert p('dailyState().day') == day0 + 1 and p('indoors.room') == 1 and p('indoors.size') == 1
    # The bed is not a sleeping spot in the demo of a house the player does not own yet, but the word still works.
    page.close()
    page = open_page(OLD)
    p = page.evaluate
    p('enterHouse(1,1)')
    p('document.querySelectorAll(".homeStar")[0].click()')
    page.wait_for_selector('dialog[open]')
    assert 'Bed' in page.locator('dialog').inner_text() and 'นอนพักไหม' not in page.locator('dialog').inner_text()
    page.close()

    # ---- 5. The moon button: day and night swap inside one day, with the hint, never a new day.
    page = open_page(OLD)
    p = page.evaluate
    day0 = p('dailyState().day')
    page.locator('.clock').click()
    assert p('s.night') is True and p('dailyState().day') == day0 and p('dailyState().period') == 2
    toast = p("document.querySelector('#toast').textContent")
    assert 'กลับบ้านไปนอนเพื่อเริ่มวันใหม่' in toast and "It's late. Go home and get some sleep." in toast, toast
    page.locator('.clock').click()
    assert p('s.night') is False and p('dailyState().day') == day0
    # "รอถึงเย็น" shows the same hint, and the phone button then is the main button "กลับบ้านไปนอน".
    p('townPhone()')
    page.get_by_role('button', name='รอถึงบ่าย').click()
    page.get_by_role('button', name='รอถึงเย็น').click()
    assert p('s.night') is True and p('dailyState().day') == day0 and p('dailyState().period') == 2
    assert 'กลับบ้านไปนอนเพื่อเริ่มวันใหม่' in p("document.querySelector('#toast').textContent")
    button = page.get_by_role('button', name='กลับบ้านไปนอน')
    assert 'primary' in button.get_attribute('class') and 'เริ่มวันใหม่' not in page.locator('dialog .spread').first.inner_text()
    assert "It's late. Go home and get some sleep." in page.locator('dialog').inner_text()
    # One press: the day is saved and the scene is up in the same moment, with no question and no walking.
    p('closePanel();townPhone()')
    stats = p("""()=>{const t=performance.now();document.querySelector('dialog .primary').click();
      return {ms:performance.now()-t,day:dailyState().day,scene:!!document.querySelector('.scene'),panel:panel.open,night:s.night,
      saved:JSON.parse(localStorage.getItem('%s')).daily.day}}""" % KEY)
    assert stats['day'] == day0 + 1 and stats['saved'] == day0 + 1 and stats['scene'] and not stats['panel'] and stats['night'] is False, stats
    assert stats['ms'] < 100, stats
    assert p('goSleep()') is False                                   # a second press during the scene does nothing
    sleeping_done(page)
    page.wait_for_selector('dialog[open]')
    assert 'Good morning! · Day %d' % (day0 + 1) in page.locator('dialog').inner_text()
    page.get_by_role('button', name='เริ่มวันใหม่').click()
    assert p('!!indoors') and not p('!!region')
    # Work and Mia/Lily are open again; sleeping as often as wanted is allowed.
    assert not any(p('jobPaid(%d)' % i) for i in range(3)) and p('dailyState().quests.every(d=>d!==dailyState().day)')
    for n in range(3):
        p('goSleep()')
        sleeping_done(page)
        page.wait_for_selector('dialog[open]')
        p('closePanel()')
    assert p('dailyState().day') == day0 + 4 and p('s.night') is False
    page.close()

    # ---- 6. Sleeping from the field (outside the town) ends the field scene and wakes up at home.
    page = open_page(OLD)
    p = page.evaluate
    p('journey(0)')
    page.wait_for_selector('.fieldTime')
    day0 = p('dailyState().day')
    page.locator('.fieldTime').click()
    assert p('s.night') is True and 'กลับบ้านไปนอนเพื่อเริ่มวันใหม่' in p("document.querySelector('#toast').textContent")
    page.locator('.fieldTime').click()
    assert p('dailyState().day') == day0
    p('s.night=true;dailySyncNight()')
    p('phoneSleep()')
    sleeping_done(page)
    page.wait_for_selector('dialog[open]')
    page.get_by_role('button', name='เริ่มวันใหม่').click()
    assert not p('!!region') and p('!!indoors') and p('dailyState().day') == day0 + 1
    page.close()

    # ---- 7. The scene: the Android back button cannot leave it half way, a tap skips it, reduced motion is half a second.
    page = open_page(OLD, reduced='no-preference')
    p = page.evaluate
    day0 = p('dailyState().day')
    p('goSleep()')
    assert p('nativeBack()') is True and p("!!document.querySelector('.scene')") is False   # back skips the scene
    page.wait_for_selector('dialog[open]')
    p('closePanel()')
    p('goSleep()')
    page.wait_for_timeout(1300)
    assert p("!!document.querySelector('.scene')") and p('!!indoors'), 'at the darkest moment the screen changes under the scene'
    page.mouse.click(200, 400)                                       # a tap skips
    sleeping_done(page)
    page.wait_for_selector('dialog[open]')
    p('closePanel()')
    start = p('performance.now()')
    p('goSleep()')
    sleeping_done(page)
    assert p('performance.now()') - start > 2300, 'the full scene is 2.5 seconds'
    p('closePanel()')
    page.close()
    page = open_page(OLD, reduced='reduce')
    p = page.evaluate
    start = p('performance.now()')
    p('goSleep()')
    sleeping_done(page)
    assert 400 < p('performance.now()') - start < 1500
    page.close()

    # ---- 8. overlayScene is generic: a reward scene can use it later. It resolves, `at` runs once, it can be unskippable.
    page = open_page(OLD, reduced='no-preference')
    p = page.evaluate
    got = p("""async()=>{
      let calls=0
      const a=overlayScene({title:'Well done!',icon:27,tone:'celebrate',ms:300,at:()=>calls++})
      const celebrate=document.querySelector('.scene').classList.contains('celebrate')
      await a
      const b=overlayScene({title:'Wait',ms:400,skippable:false})
      document.querySelector('.scene').click()
      const stillThere=!!document.querySelector('.scene')
      await b
      return {calls,celebrate,stillThere,gone:!document.querySelector('.scene'),day:dailyState().day}}""")
    assert got == {'calls': 1, 'celebrate': True, 'stillThere': True, 'gone': True, 'day': 1}, got
    page.close()

    # ---- 9. Old saves and old backups. Same key; a save made before this PR opens, sleeps and still backs up and restores.
    old_v019 = {'name': 'Mali', 'sex': 'f', 'ready': True, 'coins': 420, 'wear': 100, 'own': [0, 100], 'hair': 1, 'tone': 2, 'house': 1,
                'night': True, 'daily': {'day': 7, 'period': 2, 'friend': [2, 1], 'quests': [7, 6], 'gifts': [0, 0], 'bag': [], 'memories': [0, 0], 'words': []},
                'jobs': {'shifts': [2, 0, 0], 'lastDay': [7, 0, 0], 'savings': 20, 'earned': 90, 'history': []},
                'growth': {'xp': 700, 'shown': 6, 'got': {}, 'today': {'day': 7, 'by': {}}, 'open': []}}
    page = open_page(old_v019)
    p = page.evaluate
    assert p('s.name') == 'Mali' and p('dailyState().day') == 7 and p('s.night') is True and not p('panel.open')
    page.evaluate("townPhone()")
    page.get_by_role('button', name='กลับบ้านไปนอน').click()
    sleeping_done(page)
    page.wait_for_selector('dialog[open]')
    assert 'Day 8' in page.locator('dialog').inner_text()
    p('closePanel()')
    assert p('s.daily.day') == 8 and p('s.jobs.lastDay') == [7, 0, 0] and p('jobPaid(0)') is False
    after = p('JSON.parse(JSON.stringify(s))')
    # A backup made after sleeping validates, and so does the backup an older build wrote before this PR.
    for name, progress, day in [('new', after, 8), ('old', old_v019, 7)]:
        text = json.dumps({'game': 'Magic Lingo Town', 'progress': progress})
        p("window.__t=%s" % json.dumps(text))
        p('dailyBackup()')                                           # the restore reads into this page's status line
        p("dailyReadSave(new File([window.__t],'save.json',{type:'application/json'}))")
        page.wait_for_selector('dialog[open] .primary', timeout=5000)
        page.get_by_role('button', name='ยืนยันกู้คืน').click()
        page.wait_for_timeout(300)
        assert p('s.daily.day') == day and p('s.name') == 'Mali', name
        assert p("JSON.parse(localStorage.getItem('%s')).daily.day" % KEY) == day, name
    # The restored V0.19 backup can sleep too, and nothing in it changed key.
    assert p("localStorage.getItem('lingo-town-homes-v1')!==null")
    page.close()


    # ---- 10. Today's marks come back after sleeping; the lesson tick (for good) never goes. (UX fixes after the first phone test.)
    cleared_all = {**OLD, 'done': {'0-0': 3, '0-1': 3, '0-2': 3, '0-3': 3}}
    page = open_page(cleared_all)
    p = page.evaluate
    badge = lambda who: p("""(n)=>{const b=document.querySelector('.person[aria-label="'+n+'"] .badge');return b?{t:b.textContent.trim(),c:b.className}:null}""", who)
    chip = lambda shop: p("""(n)=>{const c=document.querySelector('.spot[aria-label^="'+n+'"] .jobChip');return c?{t:c.textContent.trim(),done:c.classList.contains('done')}:null}""", shop)
    ticks = lambda: p("document.querySelectorAll('.spot .tag .status').length")
    assert p('count()') == 3 and p('cleared(0)') and p('cleared(1)') and p('cleared(2)')
    # Day 1, every lesson cleared for good: the friends still have a "!", Ben has no daily task, the shops show "งาน".
    assert badge('Mia')['t'] == '!' and 'ready' not in badge('Mia')['c'], badge('Mia')
    assert badge('Lily')['t'] == '!' and badge('Ben') is None, (badge('Lily'), badge('Ben'))
    assert chip('Café') == {'t': 'งาน', 'done': False} and chip('Flower') == {'t': 'งาน', 'done': False} and chip('Market')['t'] == 'งาน'
    assert chip('School') is None and ticks() == 4
    assert p('shopTaskDone(0,dailyVisitor(0))') is False and p('shopTaskDone(1,-1)') is False   # a cleared lesson is not "done today"
    assert p('dailyPending()') == 5 and p("document.querySelectorAll('.dock button:nth-child(2) .dot').length") == 1
    # Doing Mia's task and the café shift turns their marks into today's small ticks.
    p('dailyState().quests[0]=dailyState().day;jobState().lastDay[0]=jobDay();save();map()')
    assert badge('Mia')['t'] == '✓' and 'today' in badge('Mia')['c'] and badge('Lily')['t'] == '!'
    assert chip('Café') == {'t': '✓', 'done': True} and chip('Market')['t'] == 'งาน' and ticks() == 4
    # The task list and the sleep sheet read the same data.
    p('quests()')
    page.get_by_role('button', name='ภารกิจวันนี้').click()
    text = page.locator('dialog').inner_text()
    assert 'ภารกิจวันนี้' in text and 'Mia' in text and 'Lily' in text and 'บาริสต้า' in text and 'เหลือ 3 งาน' in text, text
    assert text.count('✓ ทำแล้ว') == 2, text
    p('closePanel();s.homeBook.includes(1)||s.homeBook.push(1);enterHouse(0,0)')   # the sofa word is collected already
    p('document.querySelectorAll(".homeStar")[1].click()')
    page.wait_for_selector('dialog[open]')
    ask = page.locator('dialog').inner_text()
    assert 'Lily' in ask and 'Mia' not in ask and 'ตลาด' in ask and 'ร้านดอกไม้' in ask and 'คาเฟ่' not in ask, ask
    page.get_by_role('button', name='Good night! · นอนเลย').click()
    sleeping_done(page)
    page.wait_for_selector('dialog[open]')
    page.get_by_role('button', name='ดูภารกิจวันนี้').click()                  # the morning card leads to the list
    assert 'เหลือ 5 งาน' in page.locator('dialog').inner_text() and page.locator('dialog').inner_text().count('✓ ทำแล้ว') == 0
    p('closePanel();map()')
    assert badge('Mia')['t'] == '!' and 'ready' not in badge('Mia')['c'] and badge('Lily')['t'] == '!'
    assert chip('Café') == {'t': 'งาน', 'done': False}
    assert ticks() == 4 and p('cleared(0)') and p('count()') == 3, 'the lesson tick must not reset'
    # The dot on the task button means "work left today", and goes when all of it is done.
    assert p("document.querySelectorAll('.dock button:nth-child(2) .dot').length") == 1
    p('dailyState().quests=[dailyState().day,dailyState().day];jobState().lastDay=[jobDay(),jobDay(),jobDay()];save();map()')
    assert p("document.querySelectorAll('.dock button:nth-child(2) .dot').length") == 0 and p('dailyPending()') == 0
    assert badge('Mia')['t'] == '✓' and badge('Lily')['t'] == '✓'
    # Inside the café (a friend visits): "!" until today's task is done, then the check, and the next day "!" again.
    p('dailyState().quests=[0,0];save()')
    p('journey(4)')
    page.wait_for_selector('.fieldHost .badge')
    host = lambda: p("(()=>{const b=document.querySelector('.fieldHost .badge');return {t:b.textContent.trim(),hidden:b.hidden}})()")
    assert host() == {'t': '!', 'hidden': False}, host()
    p('dailyState().quests[0]=dailyState().day;refreshRegion()')
    assert host()['hidden'] is True
    p('goSleep()')
    sleeping_done(page)
    page.wait_for_selector('dialog[open]')
    p('closePanel();journey(4)')
    page.wait_for_selector('.fieldHost .badge')
    assert host() == {'t': '!', 'hidden': False}, host()
    # Ben's market has no visiting friend: a cleared lesson still means nothing is open there.
    p('journey(5)')
    page.wait_for_selector('.fieldHost .badge', state='attached')
    assert host()['hidden'] is True
    page.close()

    assert not errors, errors
    print('sleep ok')
