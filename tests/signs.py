"""Shop signs and the marks around them on the town map (V0.20 PR A, after the phone test).
The "งาน" chip (top edge, middle) and the tick (top-right corner) hang on a sign without widening it, no sign or chip covers a speech bubble
(! or tick) above a head, and the bubbles are on top. Checked in portrait and landscape, at three times of day:
Mia and Lily swap shops in the afternoon. Boxes of the sprites themselves are not compared: they include
transparent margins, and the people stand beside the signs by design.
Needs the normal build served at the URL (default http://127.0.0.1:8000/trails/) like the other tests."""
from playwright.sync_api import sync_playwright
import json, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
KEY = 'lingo-town-homes-v1'
SAVE = {'name': 'Mali', 'coins': 300, 'wear': 100, 'own': [0, 100], 'hair': 1, 'tone': 2, 'done': {'0-0': 3, '0-1': 3, '0-2': 3, '0-3': 3}}
SIZES = [(390, 805), (360, 640), (844, 390), (1024, 768)]
CHECK = """()=>{
 const box=e=>{const b=e.getBoundingClientRect();return {l:b.left,t:b.top,r:b.right,b:b.bottom}}
 const hit=(a,b)=>a.l<b.r&&b.l<a.r&&a.t<b.b&&b.t<a.b
 const bad=[],signs=[...document.querySelectorAll('.spot')].map(sp=>({name:sp.getAttribute('aria-label'),tag:sp.querySelector('.tag'),chip:sp.querySelector('.jobChip')}))
 const covers=[]
 for(const s of signs){
  const tag=box(s.tag);covers.push([s.name,tag])
  if(s.chip){
   const c=box(s.chip);covers.push([s.name+' chip',c])
   // The chip hangs on the top-left corner: it does not widen the sign and stays off the name and the lesson tick.
   const w=s.tag.getBoundingClientRect().width
   s.chip.hidden=true;s.chip.style.display='none'
   const w2=s.tag.getBoundingClientRect().width
   s.chip.style.display=''
   if(Math.abs(w-w2)>.5)bad.push(s.name+': chip widens the sign '+w2+' to '+w)
   const mid=(c.l+c.r)/2
   if(mid<tag.l+(tag.r-tag.l)*.35||mid>tag.l+(tag.r-tag.l)*.65||c.b>tag.t+(tag.b-tag.t)*.6)bad.push(s.name+': chip is not on the middle of the top edge')
   // No character (people, the player, the pet) may stand on it: their boxes are checked here because a chip is small.
   for(const w of document.querySelectorAll('.person img.actor,.follower'))if(hit(c,box(w)))bad.push(s.name+': chip is under a character '+(w.alt||w.className))
   const range=document.createRange()
   for(const n of s.tag.childNodes)if(n.nodeType===3&&n.textContent.trim()){range.selectNodeContents(n);const r=range.getBoundingClientRect()
    if(hit(c,{l:r.left,t:r.top,r:r.right,b:r.bottom}))bad.push(s.name+': chip covers the name')}
   const st=s.tag.querySelector('.status');if(st&&hit(c,box(st)))bad.push(s.name+': chip covers the lesson tick')
   if(c.r-c.l>(tag.r-tag.l)*.45)bad.push(s.name+': chip is too big')
  }
 }
 for(const p of document.querySelectorAll('.person')){
  const b=p.querySelector('.badge');if(!b)continue
  const r=box(b),who=p.getAttribute('aria-label')
  for(const [n,x] of covers)if(hit(r,x))bad.push('bubble of '+who+' touches '+n)
  const top=document.elementFromPoint((r.l+r.r)/2,(r.t+r.b)/2)
  if(!(top===b||b.contains(top)))bad.push('bubble of '+who+' is covered by '+(top&&(top.className||top.tagName)))
  if(r.l<0||r.r>innerWidth||r.t<0)bad.push('bubble of '+who+' is off screen')
 }
 // Sparkle (explore) markers sit under every character: on a face or a head the sparkle must not be the top element.
 for(const w of document.querySelectorAll('.person img.actor,.follower img,.person.main img')){
  const r=box(w);if(r.r-r.l<2)continue
  for(const f of [.15,.3,.45]){
   const top=document.elementFromPoint((r.l+r.r)/2,r.t+(r.b-r.t)*f)
   if(top&&top.closest&&top.closest('.beacon'))bad.push('a sparkle covers a character at '+f+' '+(w.alt||w.className||w.src.slice(-20)))
  }
 }
 return {bad,signs:signs.length,chips:signs.filter(s=>s.chip).length,bubbles:document.querySelectorAll('.person .badge').length}
}"""
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    errors = []
    for w, h in SIZES:
        for period in range(3):
            page = browser.new_page(viewport={'width': w, 'height': h}, has_touch=True, reduced_motion='reduce')
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.add_init_script("localStorage.setItem('%s',%s)" % (KEY, json.dumps(json.dumps(SAVE))))
            page.goto(url)
            page.wait_for_selector('#world .spot')
            # Open friend tasks give "!", a done one gives a tick, one shift is done so both chip looks are checked.
            page.evaluate("""p=>{const d=dailyState();d.period=p;s.night=p===2;d.quests=[d.day,0];jobState().lastDay=[jobDay(),0,0];save();map()}""", period)
            page.wait_for_timeout(250)
            got = page.evaluate(CHECK)
            assert got['signs'] == 5 and got['chips'] == 3 and got['bubbles'] >= 2, got
            assert not got['bad'], (w, h, period, got['bad'])
            page.close()
    assert not errors, errors
    print('signs ok', len(SIZES) * 3, 'layouts')
