"""V0.20 PR C: the real day, changed device clocks (web and Android bridge), daily limits, the morning letter, backups,
and the test panel's real-day button. Date.now is replaced by a clock the test moves.
Needs the normal build served at the URL (default http://127.0.0.1:8000/trails/) like the other tests."""
from playwright.sync_api import sync_playwright
import functools, http.server, json, os, pathlib, subprocess, sys, tempfile, threading
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
root = pathlib.Path(__file__).resolve().parent.parent
KEY, COPY = 'lingo-town-homes-v1', 'lingo-town-clock-v1'
HOUR, DAY = 3600000, 86400000
NOON = 1797829200000       # 21 Dec 2026, 12:00 in Bangkok
OLD = {'name': 'Mali', 'coins': 300, 'wear': 100, 'own': [0, 100], 'hair': 1, 'tone': 2, 'done': {'0-0': 3, '0-1': 3, '0-2': 3},
       'growth': {'xp': 1050, 'shown': 8, 'got': {}, 'today': {'day': 3, 'by': {'replay': 4}}, 'open': [1]}}

# The time lives in sessionStorage, so it survives a reload. `phone` adds the Android bridge with its own uptime.
FAKE = """(()=>{const get=k=>Number(sessionStorage.getItem(k));if(!sessionStorage.getItem('now')){sessionStorage.setItem('now',%d);sessionStorage.setItem('up',5000000);sessionStorage.setItem('boot',7)}
 Date.now=()=>get('now');
 window.tPass=ms=>{sessionStorage.setItem('now',get('now')+ms);sessionStorage.setItem('up',get('up')+ms)};   // time really passes
 window.tAdjust=ms=>sessionStorage.setItem('now',get('now')+ms);                                              // the user changes the clock
 window.tReboot=()=>{sessionStorage.setItem('boot',get('boot')+1);sessionStorage.setItem('up',1000)};
 if(%s)window.TownClock={elapsed:()=>get('up'),boot:()=>get('boot')};
 if(!localStorage.getItem('%s'))localStorage.setItem('%s',%s)})()"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    errors = []

    def open_page(data=OLD, phone=False, base=url):
        page = browser.new_page(viewport={'width': 390, 'height': 805}, has_touch=True, reduced_motion='reduce', timezone_id='Asia/Bangkok')
        page.on('pageerror', lambda err: errors.append(str(err)) or print(err))
        page.add_init_script(FAKE % (NOON, 'true' if phone else 'false', KEY, KEY, json.dumps(json.dumps(data))))
        page.goto(base)
        page.wait_for_selector('#world')
        return page

    text = lambda page: page.locator('dialog').inner_text()

    # ---- 1. The real day follows the local calendar, and sleeping does not move it.
    page = open_page()
    p = page.evaluate
    assert p('realDay()') == '2026-12-21' and p('clock().hold') is False
    p('sleepNight();sleepNight()')
    assert p('realDay()') == '2026-12-21'
    p('quotaTake("shift")')
    p('tPass(%d)' % (11 * HOUR + 1800000))                  # 23:30, the same day
    assert p('realDay()') == '2026-12-21' and p('quotaLeft("shift")') == 2
    p('tPass(%d)' % HOUR)                                   # 00:30
    assert p('realDay()') == '2026-12-22' and p('quotaLeft("shift")') == 3

    # ---- 2. Clock turned back: the day stays, the counts stay, no letter. Small corrections are ignored. A reload changes nothing.
    p('quotaTake("shift");tAdjust(%d)' % (-5 * 60000))
    assert p('clockCheck().hold') is False
    p('tAdjust(%d)' % (-DAY))
    assert p('clockCheck().hold') is True and p('realDay()') == '2026-12-22' and p('quotaLeft("shift")') == 2 and p('mailReady()') is False
    p('save()')
    page.reload()
    page.wait_for_selector('#world')
    assert p('clock().hold') is True and p('quotaLeft("shift")') == 2 and page.locator('.townPhone .dot').count() == 0
    p('mailbox()')
    assert page.locator('.morningMail').is_disabled() and 'ตรวจวันที่และเวลาของเครื่อง' in text(page)
    p('closePanel();tPass(%d)' % (DAY + HOUR))              # the time passes what was seen: everything works again
    assert p('clockCheck().hold') is False and p('mailReady()') is True
    # Forward for a reward and back again: the reward was early, not extra.
    day = p('realDay()')
    p('tAdjust(%d);clockCheck()' % (3 * DAY))
    ahead = p('realDay()')
    assert ahead > day
    p('quotaTake("mini");tAdjust(%d)' % (-3 * DAY))
    assert p('realDay()') == ahead and p('quotaLeft("mini")') == 4
    p('tPass(%d)' % DAY)
    assert p('realDay()') == ahead and p('quotaLeft("mini")') == 4 and p('mailReady()') is False
    page.close()

    # ---- 3. Android: the uptime catches both directions while the phone is not restarted.
    page = open_page(phone=True)
    p = page.evaluate
    p('clockCheck();quotaTake("shift")')
    for jump in (3 * DAY, -4 * DAY):
        p('tAdjust(%d)' % jump)
        assert p('clockCheck().hold') is True and p('realDay()') == '2026-12-21' and p('quotaLeft("shift")') == 2, jump
    p('tAdjust(%d)' % DAY)                                  # the clock is right again
    assert p('clockCheck().hold') is False
    p('tPass(%d)' % DAY)
    assert p('realDay()') == '2026-12-22' and p('quotaLeft("shift")') == 3 and p('clock().hold') is False
    p('tReboot();tAdjust(%d)' % (-DAY))                      # restarted and turned back: the highest time seen still counts
    assert p('clockCheck().hold') is True and p('realDay()') == '2026-12-22'
    page.close()

    # A phone whose date was years ahead: on hold after the correction, and believed again after seven days, not years.
    for phone in (False, True):
        page = open_page(phone=phone)
        p = page.evaluate
        p('tAdjust(%d);tReboot();clockCheck();quotaTake("shift");save();tAdjust(%d);tReboot()' % (1000 * DAY, -1000 * DAY))
        assert p('clockCheck().hold') is True and p('mailReady()') is False and p('quotaLeft("shift")') == 2
        for _ in range(6):
            p('tPass(%d);clockCheck();save()' % DAY)
        assert p('clock().hold') is True, phone
        page.reload()
        page.wait_for_selector('#world')
        p('tPass(%d)' % DAY)
        assert p('clockCheck().hold') is False and p('realDay()') == '2026-12-28', (phone, p('clock()'))
        assert p('quotaLeft("shift")') == 3 and p('mailReady()') is True and p("Number(localStorage.getItem('%s'))===Date.now()" % COPY)
        p('tPass(%d)' % DAY)
        assert p('realDay()') == '2026-12-29' and p('clock().hold') is False
        page.close()

    # ---- 4. Limits. The first three shifts of a real day pay in full, later ones a fifth with no tip and 5 XP.
    page = open_page()
    p = page.evaluate
    WORK = """i=>{jobDrafts[i]=null;if(region?.d!==i+4)journey(i+4);clockIn(i);const before=s.coins,xp=growth().xp,lv=playerLevel();
      while(jobDrafts[i]){const d=jobDrafts[i];d.items=[...jobsData[i].orders[d.orders[d.number]][2]];jobDeliver(i)}
      return [s.coins-before-(playerLevel()>lv?levelBonus(playerLevel()):0),growth().xp-xp]}"""
    assert [p(WORK, i) for i in range(3)] == [[35, 25]] * 3
    p('sleepNight()')
    got = [p(WORK, 0), 'ครบโควตา' in text(page), p('s.jobs.shifts')]
    assert got == [[6, 5], True, [2, 1, 1]], got           # the shift still counts for the skill
    p('jobsBoard()')
    assert 'ครบโควตา' in text(page)
    p('sleepNight()')
    assert p(WORK, 0) == [10, 5]
    # Friend tasks: two in full, then 5 coins and 5 XP, no heart and no star.
    TASK = """i=>{const st=dailyState();dailyRun={index:i,shop:dailyLocation(i),day:st.day,items:[...dailyOrder(i).sequence],method:'choice'};
      const b=[s.coins,growth().xp,st.friend[i],s.stars],lv=playerLevel();dailyFinish();return [s.coins-b[0]-(playerLevel()>lv?levelBonus(playerLevel()):0),growth().xp-b[1],st.friend[i]-b[2],s.stars-b[3]]}"""
    assert p(TASK, 0) == [25, 20, 1, 0] and p(TASK, 1) == [25, 20, 1, 1]
    p('sleepNight()')
    assert p(TASK, 0) == [5, 5, 0, 0] and 'ครบโควตา' in text(page) and p(TASK, 1) == [5, 5, 0, 0]
    # Reduced XP stops after 10 a day, coins go on.
    p('growth().today.by.workAgain=10;sleepNight()')
    assert p(TASK, 0) == [5, 0, 0, 0]
    # Mini games: five full wins counted over all games, then 20%, at least 1.
    MINI = """([g,n])=>{const b=s.coins,lv=playerLevel();prize(g,n,'x','');return s.coins-b-(playerLevel()>lv?levelBonus(playerLevel()):0)}"""
    assert [p(MINI, [g, 35]) for g in (0, 1, 2, 3, 4)] == [35] * 5
    assert p(MINI, [0, 35]) == 7 and p(MINI, [2, 8]) == 2 and p(MINI, [1, 1]) == 1 and 'ครบโควตา' in text(page)
    # Pets, the thank-you envelope and the fashion show pay in full once.
    assert p("(()=>{palProgress();const b=s.coins;palWord(3,true);palWord(4,true);palWord(3,true);return s.coins-b})()") == 12 + 5 + 5
    assert p("(()=>{const d=dailyState();d.day=5;d.period=1;const b=s.coins;dailySurprise();d.day=8;dailySurprise();return s.coins-b})()") == 10
    # Lessons have no limit on coins.
    assert p("(()=>{const pay=[];for(let n=0;n<7;n++){go(0,0);const b=s.coins,lv=playerLevel();finish();pay.push(s.coins-b-(playerLevel()>lv?levelBonus(playerLevel()):0))}return new Set(pay).size})()") == 1
    p('tPass(%d);sleepNight()' % DAY)                       # tomorrow everything pays in full again
    assert p(TASK, 0)[:2] == [25, 20] and p(MINI, [0, 35]) == 35 and p(WORK, 1)[0] == 35
    page.close()

    # ---- 5. The letter: one a day, marks on the phone and the dock, a translation, two cheap seeds the player's level allows.
    page = open_page()
    p = page.evaluate
    assert page.locator('.townPhone .dot').count() == 1 and page.locator('.dock button').nth(3).locator('.dot').count() == 1
    p('sleepNight()')
    assert p("document.querySelector('.townPhone span:not(.dot)').textContent") == '09:00' and page.locator('.townPhone .dot').inner_text() == ''
    p('townPhone()')
    page.get_by_role('button', name='กล่องจดหมาย').click()
    page.locator('.morningMail').click()
    letter = text(page)
    assert '— Ben' in letter and 'แนบเมล็ดมา 2 ซอง' in letter and page.locator('#translation').is_hidden()
    assert page.locator('dialog button', has_text='ฟังอีกครั้ง').count() == 0
    page.get_by_role('button', name='ดูคำแปล').click()
    assert page.locator('#translation').is_visible() and 'เบน' in page.locator('#translation').inner_text()
    seeds = p('s.farm.seeds')
    assert sum(seeds) == 2 and seeds[3:] == [0, 0, 0]
    page.get_by_role('button', name='กลับกล่องจดหมาย').click()
    page.locator('.morningMail').click()                   # reading again gives nothing more
    assert p('s.farm.seeds') == seeds and 'แนบเมล็ด' not in text(page) and page.locator('.townPhone .dot').count() == 0
    seen = set()
    for _ in range(7):
        p('tPass(%d);benLetter()' % DAY)
        seen.add(page.locator('.bubble .english').inner_text())
    assert len(seen) == 7 and sum(p('s.farm.seeds')) == 16
    page.close()
    new = {**OLD, 'growth': {'xp': 0, 'shown': 1, 'got': {}, 'today': {'day': '', 'by': {}}, 'open': []}}
    page = open_page(new)                                  # the farm is closed: a letter to read, no seeds, no farm in the save
    p = page.evaluate
    p('benLetter()')
    assert 'Your farm opens at level 4.' in text(page) and p('s.farm===undefined') and p('mailReady()') is False
    page.close()

    # ---- 6. Old saves and backups. A game-day count from before starts again; a backup never brings a clock with it.
    page = open_page()
    p = page.evaluate
    assert p("grantXp('replay',5,4)") == 5 and p('s.growth.today') == {'day': '2026-12-21', 'by': {'replay': 1}}
    text_old = json.dumps({'game': 'Magic Lingo Town', 'progress': {**OLD, 'clock': {'seen': 0, 'day': '2020-01-01', 'used': {}}, 'test': {'realShift': 5}, 'daily': {
        'day': 7, 'period': 0, 'friend': [0, 0], 'quests': [0, 0], 'gifts': [0, 0], 'bag': [], 'memories': [0, 0], 'words': []}}})
    clean = p('t=>{const r=dailyValidateBackup(JSON.parse(t).progress);return [r.growth.today,r.clock===undefined,r.test===undefined]}', text_old)
    assert clean == [{'day': '', 'by': {}}, True, True], clean
    assert p('dailyValidateBackup(JSON.parse(JSON.stringify(s))).growth.today') == {'day': '2026-12-21', 'by': {'replay': 1}}
    for bad in ('"tomorrow"', '-1', 'null', '10**8'):
        assert p("(()=>{const x=JSON.parse(JSON.stringify(s));x.growth.today.day=%s;try{dailyValidateBackup(x);return false}catch{return true}})()" % bad), bad
    p('quotaTake("mini");benLetter();dailyBackup()')
    p("t=>dailyReadSave(new File([t],'save.json',{type:'application/json'}))", text_old)
    page.get_by_role('button', name='ยืนยันกู้คืน').click()
    page.wait_for_timeout(200)
    assert p('s.daily.day') == 7 and p('quotaLeft("mini")') == 4 and p('mailReady()') is False, 'restoring gives no second round of rewards'
    page.close()

    # ---- 7. The test build moves the real day; the normal build ignores that value and has no such button.
    page = open_page({**OLD, 'test': {'realShift': 5}})
    assert page.evaluate('realDay()') == '2026-12-21'
    page.close()
    assert 'trialDay' not in (root / 'build/trails/index.html').read_text(encoding='utf8')
    out = pathlib.Path(tempfile.mkdtemp()) / 'trails'
    subprocess.run([sys.executable, 'pack.py'], cwd=root, check=True, capture_output=True, env={**os.environ, 'LINGO_TRIAL': '1', 'LINGO_OUT': str(out)})
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(out.parent))
    handler.log_message = lambda *a: None
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    page = open_page(base='http://127.0.0.1:%d/trails/' % server.server_address[1])
    p = page.evaluate
    p('for(let i=0;i<4;i++)quotaTake("shift");benLetter();trialPanel()')
    assert p('quotaLeft("shift")') == 0 and '2026-12-21' in text(page)
    page.get_by_role('button', name='เลื่อนวันจริง +1').click()
    assert p('realDay()') == '2026-12-22' and p('quotaLeft("shift")') == 3 and p('mailReady()') is True and p('clock().hold') is False
    p('quotaTake("shift");trialPanel()')
    page.get_by_role('button', name='ล้างโควตาวันนี้').click()
    assert p('quotaLeft("shift")') == 3
    page.close()
    server.shutdown()
    assert not errors, errors
    browser.close()
print('clock ok')
