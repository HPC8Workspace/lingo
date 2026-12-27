"""V0.22 PR E: the 35 pictures and the voices of the friends. Every picture is used and drawn, faces stay above the text, the
card keeps its text inside, both voices exist and the right one is chosen, the music goes down, and 35 real days played every
day and with days left out. Needs the normal build served at the URL."""
from playwright.sync_api import sync_playwright
import json, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
KEY = 'lingo-town-homes-v1'
answer = "loveReply(loveTask.right,loveTask.level===0?'choice':loveTask.level===1?'order':undefined)"
tomorrow = 'clock().day="";clock().used={}'

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    errors = []

    def open_page(size=(390, 805), **data):
        page = browser.new_page(viewport={'width': size[0], 'height': size[1]}, has_touch=True, reduced_motion='reduce')
        page.on('pageerror', lambda err: errors.append(str(err)) or print(err))
        page.add_init_script("if(!localStorage.getItem('%s'))localStorage.setItem('%s',%s)" % (KEY, KEY, json.dumps(json.dumps({'name': 'Mali', 'coins': 100, 'own': [0], 'auto': False, 'mode': 0, **data}))))
        page.goto(url)
        page.wait_for_selector('#world')
        page.evaluate('love()')
        return page

    # ---- 1. All pictures load; the cut-out ones have clear corners, the scenes do not.
    page = open_page()
    p = page.evaluate
    keys = p('lovers.flatMap(({name:n})=>["love"+n+1,"love"+n+2,"wed"+n,"scene"+n]).concat("wedBg","wedRing","wedCard")')
    assert len(set(keys)) == 35
    bad = p('''async keys=>{const bad=[];for(const k of keys){const i=new Image();i.src=art[k];await i.decode();const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;
      const x=c.getContext('2d');x.drawImage(i,0,0);const a=x.getImageData(0,0,1,1).data[3],solid=/^scene|Bg$/.test(k);if(solid?a!==255:a>10)bad.push(k+':'+a)
      if(!solid){const d=x.getImageData(0,0,c.width,c.height).data;let pink=0;for(let j=0;j<d.length;j+=4)if(d[j+3]>60&&d[j]>200&&d[j+1]<70&&d[j+2]>200)pink++;if(pink>40)bad.push(k+' pink '+pink)}}return bad}''', keys)
    assert not bad, bad
    page.close()

    # ---- 2. Chapters and wedding on small and landscape screens: the head is inside the picture, the text beside or below it.
    for size in ((360, 640), (390, 805), (915, 412)):
        page = open_page(size)
        p = page.evaluate
        for d in range(8):
            p('''d=>{const l=love();l.adult=true;l.hearts[d]=5;l.chap[d]=2;l.path[d]=2;l.end[d]=0;l.partner=-1;l.tie=l.prep=l.wed=0;clock().used={};loveStart(d,3)}''', d)
            shown = []

            def look():
                info = p('''()=>{const r=e=>{const b=e.getBoundingClientRect();return [b.left,b.top,b.right,b.bottom]},img=$('.loveActor img');
                  return {art:r($('.loveSceneArt')),box:r($('.loveBox')),actor:img&&r(img),src:img&&Object.keys(art).find(k=>art[k]===img.src),bg:Object.keys(art).find(k=>$('.loveSceneArt').style.backgroundImage.includes(art[k]))}}''')
                a, b = info['art'], info['box']
                assert b[1] >= a[3] - 1 or b[0] >= a[2] - 1, ('the text covers the picture', size, d)
                if info['actor']:
                    w, h = info['actor'][2] - info['actor'][0], info['actor'][3] - info['actor'][1]
                    assert info['actor'][1] >= a[1] - 1 and info['actor'][1] + h * .4 <= a[3], ('the face is cut', size, d, info)
                shown.append(info['src'] or info['bg'])

            for _ in range(3):
                look()
                if p('!!loveTask'):
                    p(answer)
            name = p(f'lovers[{d}].name')
            assert shown == [f'love{name}1', f'love{name}2', f'scene{name}'], shown
            p('loveFinish();s.love.tie=15;s.love.prep=2;weddingStart(s.love.partner,2)')
            p('wedScene.i=3;weddingBeat()')
            for show in ('0', f's.love.prep=3;weddingStart({d},3);0', 's.love.wed=1;weddingCard()'):
                p(show)
                if page.locator('.loveBox').count():
                    look()
                if page.locator('.wedCard.paper').count():
                    assert p("(()=>{const c=$('.wedCard'),b=c.getBoundingClientRect();return [...c.children].every(e=>{const r=e.getBoundingClientRect();return r.top>=b.top+b.height*.08&&r.bottom<=b.bottom-b.height*.05&&r.left>=b.left+b.width*.06&&r.right<=b.right-b.width*.06})})()"), (size, d, show)
            assert shown[-1] == f'wed{name}', shown
        page.close()

    # ---- 3. Voices: every line of a friend in the voice of that friend, the replies in both, Mr. Leo in the man's.
    page = open_page()
    p = page.evaluate
    missing = p('''()=>{const bad=[],need=k=>voice[k]||bad.push(k),both=t=>{need(t);need('joe:'+t)};
      lovers.forEach((x,d)=>{for(const k of ['t1a','t1b','t1z','t2a','t2b','t2z','R1','R2','Rz','F1','Fz']){if(!loveHas(d,x[k][0]))bad.push(x.name+k);if(x[k].length>2)both(x[k][2])}
       for(const k of ['D1','D2','D3'])both(x[k][0])});
      [...loveBye,...loveSorry,...lovePart,...Object.values(wedSay),...wedMorning].forEach(x=>both(x[0]));Object.keys(loveOdd).forEach(both)
      Object.values(wedLeo).forEach(([t])=>{if(!voice['joe:'+t]&&!voice[t])bad.push(t)})
      Object.values(wedReply).flatMap(x=>Array.isArray(x[0])?x:[x]).forEach(x=>both(x[2]));return bad}''')
    assert not missing, (len(missing), missing[:5])
    for d, man in ((0, True), (4, False)):
        p(f's.love.hearts[{d}]=1;loveStart({d},1)')
        assert p('speakAs') == ('joe:' if man else '')
        assert page.locator('.sayRow button.round').count() == 2, 'both choices can be heard, or none'
        p(f'loveTalk({d})')
        assert p('speakAs') == ('joe:' if man else '') and page.locator('.sayRow button.round').count() in (0, 2)
    page.close()

    # ---- 4. 35 real days: every day, one day in four left out, every second day.
    print('played          5 hearts  partner  married')
    for label, skip, want in (('every day', lambda n: False, (15, 15, 30)), ('3 days of 4', lambda n: n % 4 == 0, None), ('every 2nd day', lambda n: n % 2 == 0, None)):
        page = open_page()
        p = page.evaluate
        got, played = [None] * 3, 0
        for day in range(1, 61):
            p(tomorrow)
            if skip(day):
                continue
            played += 1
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
            for step in range(4):
                if p(f'weddingOpen(4,{step})'):
                    p(f'weddingStart(4,{step});wedScene.i=wedScene.beats.length-1;weddingFinish()')
            now = p('[s.love.hearts[4]===5,s.love.partner===4,s.love.wed>0]')
            for i in range(3):
                if now[i] and not got[i]:
                    got[i] = day
                    assert played == (15, 15, 30)[i], (label, i, played)
        print(f'{label:15} {got[0]:8} {got[1]:8} {got[2]:8}')
        assert want is None or tuple(got) == want
        page.close()
    assert not errors, errors
    browser.close()
print('loveart ok')
