"""Town map taps on a phone (after the V0.21 phone test): sparkles are clear of friends, signs and the dock and can be
tapped; a ground tap near a door only walks; the red "!" goes away once the friend's task is done; leaving a shop."""
from playwright.sync_api import sync_playwright
import json, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
KEY = 'lingo-town-homes-v1'
save = {'name': 'Poom', 'sex': 'm', 'coins': 72, 'book': [], 'met': [0], 'auto': False}

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    errors = []
    for size in ((360, 640), (386, 767), (412, 860)):
        page = browser.new_page(viewport={'width': size[0], 'height': size[1]}, has_touch=True, reduced_motion='reduce')
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.add_init_script("localStorage.setItem('%s',%s)" % (KEY, json.dumps(json.dumps(save))))
        page.goto(url)
        page.wait_for_selector('.map .beacon')
        p = page.evaluate
        # The centre of every word sparkle belongs to the sparkle, and it touches no friend, sign or the dock.
        bad = p('''(()=>{const hit=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1
          return [...document.querySelectorAll('.map .beacon:not(.mystery):not(.palBeacon)')].flatMap(e=>{const r=e.getBoundingClientRect()
            const out=[...document.querySelectorAll('.map .person:not(.main):not(.follower),.spot .tag,.dock')].filter(o=>hit(r,o.getBoundingClientRect())).map(o=>o.className+' '+e.getAttribute('aria-label'))
            if(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('button')!==e)out.push('covered '+e.getAttribute('aria-label'))
            return out})})()''')
        assert not bad, (size, bad)
        # A tap on the ground by the café door walks there and stays in town.
        p('''(()=>{const m=$('.map'),r=m.getBoundingClientRect(),[x,y]=xyTrail(points[8])
          m.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.left+x/100*r.width,clientY:r.top+y/100*r.height}))})()''')
        page.wait_for_function('!mode&&s.where===8')
        assert p('!region&&!panel.open'), size
        # "!" before the task, gone after it, even while the café lesson is not cleared.
        mia = page.locator('.map .person[aria-label="Mia"] .badge')
        assert mia.inner_text() == '!'
        p('dailyState().quests[0]=dailyState().day;map()')
        assert mia.inner_text() != '!' and not p('cleared(0)')
        # In the café the talk window can take the player back to town.
        p('journey(4)')
        p('dailyMeet(0,0)')
        page.locator('.leaveShop').click()
        assert p('!region&&!panel.open') and page.locator('.map').count() == 1
        # Tapping a friend talks on the spot; the sign goes inside.
        p('map();greet(0)')
        page.wait_for_function('panel.open')
        assert p('!region') and 'ช่วยงาน' in page.locator('dialog').inner_text() or 'ทบทวนงาน' in page.locator('dialog').inner_text()
        p('closePanel();visit(0)')
        page.wait_for_function('region&&region.d===4')
        # After handing in, the green button leaves.
        p('dailyState().quests=[0,0];dailyChallenge(0,0);dailyReply(dailyOrder(0).answers[0]);dailyRun.items=[...dailyOrder(0).sequence];dailyFinish()')
        assert 'primary' in page.locator('.leaveShop').get_attribute('class')
        assert 'soft' in page.get_by_role('button', name='กลับไปคุย').get_attribute('class')
        page.close()
    assert not errors, errors
    browser.close()
print('townmap ok')
