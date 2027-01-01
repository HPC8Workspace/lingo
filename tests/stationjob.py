"""V0.24 PR C: passengers at Lake Station. Three kinds of job at three levels of help, three paid a real day, answers that mean
the same pass and wrong ones do not, slips come back first, backups, and the windows fit the screen."""
from playwright.sync_api import sync_playwright
import json, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
KEY = 'lingo-town-homes-v1'
def save(words=(0, 1, 2), mode=0):
    return {'name': 'Mali', 'coins': 100, 'stars': 5, 'wear': 100, 'own': [0, 100], 'pal': 0, 'pets': [0], 'auto': False, 'mode': mode,
            'station': {'words': list(words), 'stamps': []},
            'growth': {'xp': 9000, 'shown': 20, 'got': {}, 'today': {'day': 0, 'by': {}}, 'open': [1, 9]}}
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    errors = []
    def start(data, size=(390, 805)):
        page = browser.new_page(viewport={'width': size[0], 'height': size[1]}, has_touch=True, reduced_motion='reduce')
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.add_init_script("localStorage.getItem('%s')||localStorage.setItem('%s',%s)" % (KEY, KEY, json.dumps(json.dumps(data))))
        page.goto(url)
        page.wait_for_selector('#world .map')
        page.evaluate('journey(9)')
        return page

    # Closed until the three words are found.
    page = start(save((0, 1)))
    assert page.locator('.riderGuest').count() == 0
    page.evaluate('riderStart()')
    assert page.evaluate('rider') is None and 'เหลืออีก 1 คำ' in page.locator('dialog').inner_text()
    page.close()

    for mode in range(3):
        page = start(save(mode=mode))
        p = page.evaluate
        d = page.locator('dialog')
        p('walkField(riderAt[1])')
        page.wait_for_function('!region.frame&&!region.route.length')
        page.locator('.riderGuest').tap()
        for n in range(4):
            page.wait_for_function('panel.open&&rider&&!rider.locked')
            if n < 3:
                assert p('rider.line.kind') == n and f'{n + 1}/3' in d.inner_text()
            else:
                assert 'รอบฝึก' in d.inner_text()
            if p('rider.line.kind') == 0:
                place, count = p('[rider.line.place,rider.line.n]')
                page.locator('.riderPlaces button').nth((place + 1) % 4).tap()
                page.get_by_role('button', name='หยิบตั๋ว').tap()
                assert 'ปลายทางยังไม่ตรง' in page.locator('#warning').inner_text() and p('s.station.miss.includes(rider.id)')
                page.locator('.riderPlaces button').nth(place).tap()
                for _ in range(count - 1):
                    page.get_by_role('button', name='เพิ่มจำนวน').tap()
                page.get_by_role('button', name='หยิบตั๋ว').tap()
            right = p('rider.line.right')
            if mode == 0:
                page.get_by_role('button', name=p('rider.line.wrong[0]'), exact=True).tap()
                assert p('$("#warning").textContent===rider.line.hint')
                page.get_by_role('button', name=right, exact=True).tap()
            elif mode == 1:
                for word in right.rstrip('.').split(' '):
                    page.locator('.riderWords button:not([disabled])').get_by_text(word, exact=True).first.tap()
                page.get_by_role('button', name='ตอบ', exact=True).tap()
            else:
                assert not page.locator('.riderHelp').is_visible()
                for _ in range(2):
                    page.locator('#reply').fill('I do not know')
                    page.get_by_role('button', name='ส่งคำตอบ').tap()
                assert page.locator('.riderHelp').is_visible(), 'help after two slips'
                page.locator('#reply').fill(right.lower().rstrip('.'))
                page.get_by_role('button', name='ส่งคำตอบ').tap()
            assert p('s.coins') == 100 + 8 * min(n + 1, 3), (mode, n)
            p('riderReply(rider.line.right)')
            assert p('s.coins') == 100 + 8 * min(n + 1, 3), 'one answer pays once'
            if n < 3:
                d.get_by_role('button', name='ผู้โดยสารคนต่อไป' if n < 2 else 'ฝึกต่อ').tap()
        assert p('[s.clock.used.station,s.growth.today.by.station]') == [4, 3]
        p('closePanel()')
        assert page.locator('.riderGuest .badge').count() == 0
        p("s.clock.day='2001-01-01';clockCheck();journey(9)")
        assert p("quotaLeft('station')") == 3 and page.locator('.riderGuest .badge').count() == 1, 'a new real day'
        back = p('dailyValidateBackup(JSON.parse(JSON.stringify(s)))')
        assert sorted(back['station']['miss']) == sorted(p('s.station.miss'))
        page.close()

    # Meaning, not spelling.
    page = start(save())
    p = page.evaluate
    ok = {14: ['10:30', '10.30', 'It leaves at 10:30', 'ten thirty', 'at half past 10', 'thirty minutes past ten', 'It leaves at 10:30 a.m.'], 13: ['8:15', 'eight fifteen', 'quarter past eight', 'fifteen past eight'],
          15: ['11:45', 'eleven forty-five', 'quarter to twelve', '15 to 12'], 12: ['7', "7 o'clock", 'seven', '7:00'], 17: ['2:05', 'two oh five', 'five past two'], 19: ['6:50', 'six fifty', 'ten to seven'],
          0: ['Here is your ticket', "Here's your ticket!"], 1: ['here are your tickets', 'Here are the two tickets'], 20: ['Turn left.', 'It is on your left'], 21: ['Go straight'], 22: ['Turn right'], 23: ['Turn around', 'It is behind you']}
    no = {14: ['10:20', 'half past eleven', 'ten', '30', 'hello', ''], 13: ['8:45', 'quarter to eight'], 15: ['quarter to eleven', '12:45'], 12: ['8', 'half past seven'], 0: ['Here are your tickets', 'ticket'], 1: ['Here is your ticket'],
          20: ['Turn right', 'left or right'], 21: ['Turn left', 'go straight and turn left'], 22: ['Turn left'], 23: ['Go straight ahead']}
    for table, want in ((ok, True), (no, False)):
        for i, texts in table.items():
            for text in texts:
                assert p('([i,t])=>riderRight(riderLine(i),t)', [i, text]) is want, (i, text, want)
    for i in range(24):
        assert p('i=>{const l=riderLine(i);return riderRight(l,l.right)&&l.wrong.length===2&&!l.wrong.some(t=>riderRight(l,t))}', i), i
    # A slip comes back first, and leaves the list after a clean answer.
    p('s.station.miss=[7];riderStart()')
    assert p('rider.id') == 7
    p('rider.place=rider.line.place;rider.n=rider.line.n;riderGive();riderReply(rider.line.right)')
    assert p('s.station.miss') == []
    for bad in ('[24]', '"x"'):
        assert p('(()=>{const o=JSON.parse(JSON.stringify(s));o.station.miss=%s;try{dailyValidateBackup(o);return false}catch{return true}})()' % bad)
    missing = p("Array.from({length:24},(_,i)=>riderLine(i)).flatMap(l=>[l.say,'joe:'+l.say,l.right]).filter(t=>!voice[t])")
    page.close()

    # Screens: the clock is readable, nothing runs over the side, the bottom bar stays clear of the corner buttons.
    for size in ((320, 568), (390, 805), (740, 360), (915, 412)):
        page = start(save(), size)
        p = page.evaluate
        for n in range(3):
            p(f'clockCheck().used.station={n};riderStart()')
            assert p('panel.scrollWidth<=panel.clientWidth+1'), (size, n)
            if n == 1:
                assert page.locator('.riderClock').bounding_box()['width'] >= 110
        p('closePanel()')
        gap = p('''(()=>{const a=$('.fieldDock').getBoundingClientRect();return ['.fieldPassport','.fieldOverview'].every(q=>{const b=$(q).getBoundingClientRect();return a.right<=b.left+1||b.right<=a.left+1||a.bottom<=b.top+1||b.bottom<=a.top+1})})()''')
        assert gap, size
        page.close()
    assert not errors, errors
    assert not missing, missing
    browser.close()
print('stationjob ok')
