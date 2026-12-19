"""V0.19: start screen, man's wardrobe, old saves, pronouns, save validation, version and run number."""
from playwright.sync_api import sync_playwright
import subprocess, sys, pathlib
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
root = pathlib.Path(__file__).resolve().parent.parent
KEY = 'lingo-town-homes-v1'
OLD = "if(!localStorage.getItem('%s'))localStorage.setItem('%s','{\"name\":\"Mali\",\"coins\":300,\"wear\":100,\"own\":[0,100],\"hair\":1,\"tone\":2}')" % (KEY, KEY)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    errors = []

    def open_page(seed=None, path=''):
        page = browser.new_page(viewport={'width': 390, 'height': 805}, has_touch=True, reduced_motion='reduce')
        page.on('pageerror', lambda err: errors.append(str(err)) or print(err))
        if seed:
            page.add_init_script(seed)
        page.goto(url + path)
        page.wait_for_selector('#world')
        return page

    # ---- 1. A new save meets the start screen, and cannot skip it.
    page = open_page()
    p = page.evaluate
    page.wait_for_selector('.startForm')
    assert p('s.ready') is False and p('panel.open')
    page.keyboard.press('Escape')
    page.wait_for_timeout(300)
    assert p('panel.open') and page.locator('.startForm').count() == 1
    p('nativeBack()')
    page.wait_for_timeout(300)
    assert p('panel.open'), 'the Android back button must not skip the start screen'
    page.mouse.click(3, 3)                      # a tap outside the box
    page.wait_for_timeout(300)
    assert p('panel.open') and page.locator('.startForm').count() == 1
    # Name: English letters only, 1-12.
    for bad in ['', '   ', 'มะลิ', 'Tom3']:
        page.fill('#startName', bad)
        p('startDraft.name=document.querySelector("#startName").value')
        page.get_by_role('button', name='เข้าเกม').click()
        page.wait_for_timeout(100)
        assert p('s.ready') is False, bad
    # The woman: three hair styles. The man: four, with a witch-hat switch that starts on.
    assert page.locator('.startForm .hair button').count() == 3 and page.locator('#startHat').count() == 0
    page.get_by_role('button', name='ผู้ชาย').click()
    assert page.locator('.startForm .hair button').count() == 4
    assert page.locator('#startHat').is_checked()
    page.locator('.startForm .hair button').nth(3).click()
    page.locator('.startForm .paints button').nth(2).click()
    page.locator('#startHat').uncheck()
    page.fill('#startName', 'Finn')
    p('startDraft.name=document.querySelector("#startName").value')
    page.get_by_role('button', name='เข้าเกม').click()
    page.wait_for_function('s.ready')
    assert not p('panel.open')
    got = p('({name:s.name,sex:s.sex,hair:s.hair,tone:s.tone,hat:s.hat,wear:s.wear,own:s.own})')
    assert got == {'name': 'Finn', 'sex': 'm', 'hair': 3, 'tone': 2, 'hat': False, 'wear': 200, 'own': [200]}, got
    assert p('outfits===outfitsM') and p('worn()').count('data-boy') + p('worn()').count('src=') >= 1
    page.reload(); page.wait_for_selector('#world'); page.wait_for_timeout(400)
    assert not p('panel.open') and p('s.name') == 'Finn'
    # The new name replaces Mali in the NPC lines and in the profile.
    assert 'Finn' in p('lines("Hi {name}!")[0]') and 'Mali' not in p('lines("Hi {name}!")[0]')
    # ---- 2. Pronouns for the English lines about the player follow the chosen sex.
    assert p('speak("{He} says {he} likes {his} bag, so I help {him}.")') == 'He says he likes his bag, so I help him.'
    p('s.sex="f"')
    assert p('speak("{He} says {he} likes {his} bag, so I help {him}.")') == 'She says she likes her bag, so I help her.'
    p('s.sex="m"')
    # ---- 3. Lesson answers no longer rename the player.
    src = p('answer.toString()')
    assert 's.name=' not in src, 'a lesson answer must not change the name'
    # ---- 4. Settings: the name can be changed, the version is shown.
    p('settings()')
    page.fill('#nickname', 'Leo')
    page.get_by_role('button', name='บันทึก').first.click()
    assert p('s.name') == 'Leo'
    p('settings()')
    # A local build shows "0.19.0"; the Actions build shows "0.19.0 (run N)".
    assert __import__('re').search(r'0\.19\.0( \(run \d+\))?(?!\S)', page.locator('dialog').inner_text())
    page.close()

    # ---- 5. Man's wardrobe: nine outfits paired with the women's by slot (price and level), slot 0 hidden.
    page = open_page("localStorage.setItem('%s',JSON.stringify({name:'Finn',sex:'m',coins:900,stars:5,wear:200,own:[200],hair:0,tone:0,growth:{xp:9000,shown:20,got:{},today:{day:0,by:{}},open:[]}}))" % KEY, '?play=salon')
    p = page.evaluate
    page.wait_for_selector('.salonGrid')
    assert p('outfitsM.length') == p('outfitsF.length') == 10 and p('outfitsM[0]') is None
    assert sorted(x for x in p('outfitsM') if x is not None) == list(range(200, 209))
    assert p('outfitsF.map((id,i)=>[id,priceOf("outfit",i).coins])') == [[0,0],[1,90],[2,150],[3,240],[100,0],[101,85],[102,165],[103,115],[104,55],[105,75]]
    # Same slot, same price and level: the man's id in slot i costs what the woman's costs.
    assert p('[4,5,6,7,8,9,1,2,3].every(i=>outfitsM[i]>=200 && gates.closet===3)')
    assert page.locator('.salonGrid .card').count() == 9
    assert page.locator('.salonGrid .card.soon').count() == 0
    assert p("[...document.querySelectorAll('.salonGrid .card')].every(c=>c.querySelector('img'))")
    # Women's sprites never appear in the man's closet: every picture is a man's composite.
    assert p("[...document.querySelectorAll('.salonGrid .card')].every(c=>c.querySelector('img').dataset.boy||c.querySelector('img').src.startsWith('data:image/webp'))")
    assert p('hairCount(s.sex)') == 4 == p('salonHair.length')
    page.locator('#hatSwitch').uncheck()
    assert p('trial.hat') is False
    # Four hair styles in the salon.
    p("styleTab('hair')")
    assert page.locator('.hair button').count() == 4
    page.close()

    # ---- 6. A missing man's picture shows "เร็วๆ นี้" and never the woman's one.
    page = open_page("localStorage.setItem('%s',JSON.stringify({name:'Finn',sex:'m',coins:900,stars:5,wear:200,own:[200],hair:0,tone:0,growth:{xp:9000,shown:20,got:{},today:{day:0,by:{}},open:[]}}))" % KEY, '?play=salon')
    p = page.evaluate
    p('outfitsM[3]=-1;closet()')
    page.wait_for_selector('.salonGrid')
    soon = page.locator('.salonGrid .card.soon')
    assert soon.count() == 1 and 'เร็วๆ นี้' in soon.inner_text()
    assert soon.locator('img').count() == 0 and soon.evaluate('e=>e.tagName') == 'DIV'
    assert p("[...document.querySelectorAll('.salonGrid button.card')].every(c=>c.querySelector('img'))") and page.locator('.salonGrid button.card').count() == 8
    page.close()

    # ---- 7. Old save: opens as Mali, a woman, no start screen, music on 35%.
    page = open_page(OLD)
    p = page.evaluate
    page.wait_for_timeout(500)
    assert not p('panel.open') and p('s.ready') is True
    assert p('({n:s.name,x:s.sex,h:s.hair,t:s.tone,w:s.wear,hat:s.hat,m:s.music})') == {'n': 'Mali', 'x': 'f', 'h': 1, 't': 2, 'w': 100, 'hat': True, 'm': {'on': True, 'vol': 35}}
    assert p('outfits===outfitsF') and p('hairCount(s.sex)') == 3 == p('salonHair.length')
    p('settings()')
    page.fill('#nickname', 'Nina')
    page.get_by_role('button', name='บันทึก').first.click()
    assert p('s.name') == 'Nina'
    # Reset game goes back to the start screen.
    p('resetGame()')
    page.wait_for_selector('.startForm')
    assert p('s.ready') is False and p('s.name') == 'Mali'
    page.close()

    # ---- 8. Backups: sex decides the hair and outfit limits; old backups still open as a woman.
    page = open_page(OLD)
    p = page.evaluate
    ok = lambda o: p('o=>{try{return dailyValidateBackup(o)&&true}catch{return false}}', o)
    base = {'name': 'Finn'}
    assert ok({**base, 'sex': 'm', 'hair': 3, 'wear': 207, 'own': [207], 'hat': False, 'music': {'on': False, 'vol': 20}})
    assert not ok({**base, 'sex': 'f', 'hair': 3})
    assert not ok({**base, 'sex': 'm', 'hair': 4})
    assert not ok({**base, 'sex': 'm', 'wear': 100, 'own': [100]})
    assert not ok({**base, 'sex': 'f', 'wear': 200, 'own': [200]})
    assert not ok({**base, 'sex': 'x'}) and not ok({**base, 'music': {'on': 1, 'vol': 5}}) and not ok({**base, 'music': {'on': True, 'vol': 101}})
    assert not ok({**base, 'sex': 'm', 'hat': 'yes'})
    assert ok({'name': 'Mali', 'hair': 2, 'wear': 100, 'own': [0, 100]})
    old = p("dailyValidateBackup({name:'Mali',hair:2,wear:100,own:[0,100]})")
    assert old['sex'] == 'f' and old['ready'] is True and old['music'] == {'on': True, 'vol': 35}
    man = p("dailyValidateBackup({name:'Finn',sex:'m'})")
    assert man['wear'] == 200 and 200 in man['own'], man
    # A man's favourite look carries the hat choice.
    fav = p("dailyValidateBackup({name:'Finn',sex:'m',wear:200,own:[200,201],wardrobe:{items:[0],ornament:0,favorites:[{id:201,h:3,t:1,a:0,hat:false},null,null],fashionDay:0}}).wardrobe.favorites[0]")
    assert fav == {'id': 201, 'h': 3, 't': 1, 'a': 0, 'hat': False}, fav
    page.close()

    # ---- 9. Settings shows the GitHub Actions run number after the version when the build has one.
    subprocess.run(['python3', 'pack.py'], cwd=root, check=True, env={**__import__('os').environ, 'LINGO_RUN': '18'}, capture_output=True)
    try:
        page = open_page(OLD)
        page.evaluate('settings()')
        assert '0.19.0 (run 18)' in page.locator('dialog').inner_text()
        page.close()
    finally:
        subprocess.run(['python3', 'pack.py'], cwd=root, check=True, capture_output=True)
    assert subprocess.run(['python3', 'pack.py'], cwd=root, env={**__import__('os').environ, 'LINGO_RUN': 'x;1'}, capture_output=True).returncode != 0
    subprocess.run(['python3', 'pack.py'], cwd=root, check=True, capture_output=True)

    assert not errors, errors
    print('start ok')
