"""V0.19 music: gentle Web Audio music, Settings, ducking, pause, microphone, and music from other apps."""
from playwright.sync_api import sync_playwright
import sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
SAVE = "if(!localStorage.getItem('lingo-town-homes-v1'))localStorage.setItem('lingo-town-homes-v1','{\"name\":\"Mali\"}')"
# The app bridge, as TownActivity gives it: it only answers whether another app plays music.
BRIDGE = "window.otherMusic=false;window.TownAudio={otherMusicActive:()=>window.otherMusic}"

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium',
                                 args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
    errors = []

    def open_page(bridge=None, other=False, save=SAVE):
        page = browser.new_page(viewport={'width': 390, 'height': 805}, has_touch=True, reduced_motion='reduce')
        page.on('pageerror', lambda err: errors.append(str(err)) or print(err))
        page.add_init_script(save)
        if bridge:
            page.add_init_script(bridge + ';window.otherMusic=' + ('true' if other else 'false'))
        page.goto(url)
        page.wait_for_selector('#world')
        return page

    def wait_music(page, running, timeout=6000):
        page.wait_for_function(f'musicStats().running=={str(running).lower()}', timeout=timeout)

    # ---- 1. Old saves get music on at 35%, and it plays in the browser build (no bridge).
    page = open_page()
    p = page.evaluate
    assert p('s.music') == {'on': True, 'vol': 35}
    wait_music(page, True)
    st = p('musicStats()')
    assert st['holds'] == [] and not st['suppressed']
    page.wait_for_function('musicStats().level>0.01 && musicStats().level<0.1')   # 35% is quiet
    assert 0.02 < p('musicLevel(35)') < 0.06 and p('musicLevel(100)') <= 0.3 and p('musicLevel(0)') == 0
    # ---- 2. Settings: off, volume, saved and kept after reload.
    p('settings()')
    page.wait_for_selector('#musicOn')
    assert page.locator('#musicOn').is_checked() and page.locator('#musicVol').input_value() == '35'
    page.locator('#musicOn').uncheck()
    wait_music(page, False)                       # the switch is heard at once, before saving
    page.locator('#musicOn').check()
    page.evaluate("document.querySelector('#musicVol').value=70;document.querySelector('#musicVol').dispatchEvent(new Event('input'))")
    wait_music(page, True)
    page.locator('#musicOn').uncheck()
    page.get_by_role('button', name='บันทึก').first.click()
    wait_music(page, False)
    assert p('s.music') == {'on': False, 'vol': 70}
    assert page.evaluate("JSON.parse(localStorage.getItem('lingo-town-homes-v1')).music") == {'on': False, 'vol': 70}
    page.reload(); page.wait_for_selector('#world')
    assert p('s.music') == {'on': False, 'vol': 70}
    page.wait_for_timeout(1200)
    assert not p('musicStats().running')
    # Settings shows the version and, for a local build, no run number.
    p('settings()')
    assert '0.19.0' in page.locator('dialog').inner_text()
    page.close()

    # ---- 3. Backgrounding the page stops the music; coming back starts it.
    page = open_page()
    p = page.evaluate
    wait_music(page, True)
    p("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))")
    wait_music(page, False)
    assert 'hidden' in p('musicStats().holds')
    p("Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))")
    wait_music(page, True)

    # ---- 4. Voice: the music goes down while a lesson clip plays, and up again afterwards.
    page.wait_for_function('musicStats().level>0.054')
    base = p('musicStats().level')
    p("clipSource={}")                              # a clip is playing
    page.wait_for_function(f'musicStats().ducked && musicStats().level<{base}*0.5', timeout=6000)
    p("clipSource=null")
    page.wait_for_function(f'!musicStats().ducked && musicStats().level>{base}*0.9', timeout=6000)

    # ---- 5. The microphone: music is off while it listens, and returns afterwards.
    p("rec={}")
    wait_music(page, False)
    assert 'mic' in p('musicStats().holds')
    p("rec=null")
    wait_music(page, True)
    page.close()

    # ---- 6. App: another app plays music when the game starts, so the game's music stays off for this visit.
    page = open_page(BRIDGE, other=True)
    p = page.evaluate
    page.wait_for_timeout(1500)
    assert p('musicStats().suppressed') and not p('musicStats().running')
    assert p('s.music') == {'on': True, 'vol': 35}            # the saved choice is untouched
    assert not p('typeof audio!=="undefined"&&audio.currentSrc')
    p('settings()')
    page.get_by_role('button', name='เปิดเพลงในเกม').click()   # the player can still turn it on
    wait_music(page, True)
    assert p('s.music.on') is True
    # Folding the app and coming back: the check is made again.
    p('appPause()')
    wait_music(page, False)
    assert 'app' in p('musicStats().holds')
    p('window.otherMusic=true;appResume()')
    page.wait_for_timeout(800)
    assert p('musicStats().suppressed') and not p('musicStats().running')
    p('window.otherMusic=false;appPause();appResume()')
    wait_music(page, True)
    # Lesson voice in the app goes through Web Audio: no <audio> element, so no audio focus is taken.
    p("play('hello')") if p("typeof voice!=='undefined'&&!!voice['hello']") else p("play(Object.keys(voice)[0])")
    page.wait_for_function('clipToken>0')
    assert p('audio.paused') and not p('audio.currentSrc')
    page.close()

    # ---- 7. App without other music: music starts at once.
    page = open_page(BRIDGE, other=False)
    wait_music(page, True)
    page.close()

    # ---- 8. Slow and fast playback keep the pitch: the clip is stretched, not resampled.
    page = open_page(BRIDGE)
    p = page.evaluate
    r = p("""async()=>{
      ctx??=new AudioContext()
      const rate=ctx.sampleRate,b=ctx.createBuffer(1,rate,rate),d=b.getChannelData(0)
      for(let i=0;i<rate;i++)d[i]=Math.sin(2*Math.PI*440*i/rate)*.5
      const out={}
      for(const k of [.73,1.15]){
        const t=stretchClip(b,k),x=t.getChannelData(0)
        let z=0;for(let i=2000;i<t.length-2000;i++)if(x[i-1]<=0&&x[i]>0)z++
        out[k]={len:t.length/rate,hz:z/((t.length-4000)/rate)}
      }
      return out}""")
    assert abs(r['0.73']['len'] - 1 / .73) < .08 and abs(r['1.15']['len'] - 1 / 1.15) < .08, r
    assert abs(r['0.73']['hz'] - 440) < 12 and abs(r['1.15']['hz'] - 440) < 12, r
    page.close()

    assert not errors, errors
    print('music ok')
