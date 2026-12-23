"""Portrait HUD (V0.20 PR A, after the phone test): the travel button, the clock, the fun button, the season label and
the logo must not cover the avatar or each other. Phones that report a status-bar inset (here simulated as 42px, the case that
failed on a real phone: the travel button covered the avatar face) are checked as well as phones with none.
Needs the normal build served at the URL (default http://127.0.0.1:8000/trails/)."""
from playwright.sync_api import sync_playwright
import json, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
SAVE = {'name': 'Mali', 'coins': 300, 'wear': 100, 'own': [0, 100], 'hair': 1, 'tone': 2, 'done': {'0-0': 3, '0-1': 3, '0-2': 3, '0-3': 3}}
JS = """()=>{const B=e=>{const b=e.getBoundingClientRect();return {l:b.left,t:b.top,r:b.right,b:b.bottom}}
const hit=(a,b)=>a.l<b.r&&b.l<a.r&&a.t<b.b&&b.t<a.b
const out=[];const hud=[...document.querySelectorAll('.portrait,.profile,.wallet,.settings,.logo,.tripBar button,.seasonCity,.funEntry,.dock')]
for(let i=0;i<hud.length;i++)for(let j=i+1;j<hud.length;j++){if(hud[i].contains(hud[j])||hud[j].contains(hud[i]))continue;
 const a=B(hud[i]),b=B(hud[j]);if(a.r-a.l<2||b.r-b.l<2)continue;if(hit(a,b))out.push((hud[i].className||hud[i].tagName)+' x '+(hud[j].className||hud[j].tagName))}
return out}"""
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    n = 0
    for sat in (0, 42):
        for w, h in [(390, 774), (360, 700), (360, 640), (412, 915), (375, 667)]:
            page = browser.new_page(viewport={'width': w, 'height': h}, has_touch=True, reduced_motion='reduce')
            page.add_init_script("localStorage.setItem('lingo-town-homes-v1',%s)" % json.dumps(json.dumps(SAVE)))
            page.goto(url)
            page.wait_for_selector('#world .spot')
            page.add_style_tag(content=":root{--sat:%dpx!important}.top{top:max(1.7%%,%dpx)!important}" % (sat, sat))
            page.wait_for_timeout(200)
            got = page.evaluate(JS)
            assert not got, (sat, w, h, got)
            n += 1
            page.close()
    print('portrait hud ok', n, 'layouts')
