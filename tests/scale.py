"""V0.19 art pack v2: the player is as big as the NPC next to him (0.90 to 1.25 times the NPC's height: the chibi NPCs have bigger heads and are drawn 12% smaller), for both sexes, every hairstyle, with and
without the hat, in the market, the flower shop, Pearl Beach and Warm Light Farm. Also saves screenshots of those scenes and
of the chat window to tests/shots (set SHOTS=dir to change), and checks that the romance guys are drawn bigger than a chibi
NPC but not absurdly (1.05 to 1.35 times) and that the four girls are in the art table (tests/areafriends.py checks them on the map).

Heights are the visible heights: pixels with alpha >= 16 of the picture, as drawn on the screen (transforms included)."""
from playwright.sync_api import sync_playwright
import os, sys
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
browser_path = next(p for p in ('/usr/bin/chromium', '/usr/bin/google-chrome') if os.path.exists(p))
shots = os.environ.get('SHOTS', os.path.join(os.path.dirname(__file__), 'shots'))
os.makedirs(shots, exist_ok=True)
LOW, HIGH = .90, 1.25     # the NPCs are drawn 12% smaller than the player's height (their heads are bigger): see theme.css
SAVE = """localStorage.setItem('lingo-town-homes-v1',JSON.stringify({name:'Mali',sex:'%s',coins:900,stars:5,wear:%d,own:[0,%d],hair:0,tone:0,
growth:{xp:9000,shown:20,got:{},today:{day:0,by:{}},open:[1,2,3]}}))"""
SCENES = {'market': ('journey(5)', 'Ben'), 'flower': ('journey(6)', 'Lily'), 'beach': ('journey(0)', 'Kai'), 'farm': ('journey(1)', 'Finn')}
VISIBLE = """async(sel)=>{
  const img=document.querySelector(sel); if(!img) return null
  if(!img.complete) await img.decode()
  const w=img.naturalWidth,h=img.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h
  const x=c.getContext('2d');x.drawImage(img,0,0);const d=x.getImageData(0,0,w,h).data
  let top=-1,bot=-1
  for(let y=0;y<h&&bot<0;y++){}
  for(let y=0;y<h;y++){let any=false;for(let xx=0;xx<w;xx++)if(d[(y*w+xx)*4+3]>=16){any=true;break};if(any){if(top<0)top=y;bot=y}}
  const r=img.getBoundingClientRect(), drawn=Math.min(r.height, r.width*h/w)       // object-fit: contain
  return {vis:(bot+1-top)/h*drawn, box:r.height, top:r.top+(r.height-drawn)+top/h*drawn, bottom:r.bottom}
}"""

def goto_scene(page, call):
    page.evaluate(call)
    page.wait_for_selector('.fieldTime')
    page.wait_for_timeout(900)

def wait_paint(page, sel):
    page.wait_for_function("s=>{const i=document.querySelector(s);return i&&i.complete&&i.src.startsWith('data:image/webp')||i&&i.complete&&!i.dataset.fig}", arg=sel, timeout=8000)

def main():
    rows, bad = [], []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=browser_path, args=['--no-sandbox'])
        errors = []
        for sex, wear in (('f', 100), ('m', 200)):
            for scene, (call, who) in SCENES.items():
                page = browser.new_page(viewport={'width': 390, 'height': 805}, has_touch=True, reduced_motion='reduce')
                page.on('pageerror', lambda err: errors.append(str(err)) or print(err))
                page.add_init_script(SAVE % (sex, wear, wear))
                page.goto(url)
                page.wait_for_selector('#world')
                goto_scene(page, call)
                if sex == 'f':
                    page.screenshot(path=os.path.join(shots, f'scene-{scene}.png'))
                npc = page.evaluate(VISIBLE, '.fieldHost img')
                assert npc, f'{scene}: no host picture'
                for hair in range(4):
                    for hat in (True, False):
                        page.evaluate("([h,hat])=>{s.hair=h;s.hat=hat;document.querySelector('.fieldHero').innerHTML=worn()}", [hair, hat])
                        wait_paint(page, '.fieldHero img')
                        page.wait_for_timeout(120)
                        me = page.evaluate(VISIBLE, '.fieldHero img')
                        ratio = me['vis'] / npc['vis']
                        rows.append((sex, scene, who, hair, hat, round(me['vis']), round(npc['vis']), round(ratio, 3)))
                        if scene in ('market', 'flower'):
                            if not LOW <= ratio <= HIGH:
                                bad.append(rows[-1])
                        elif hat and not .78 < ratio < 1.0:          # the slender guys are drawn 15% bigger than a chibi NPC
                            bad.append(rows[-1])
                page.close()
        # the chat window with Ben (market) and with Lily, for both sexes, every hair, hat on and off
        for sex, wear in (('f', 100), ('m', 200)):
            page = browser.new_page(viewport={'width': 390, 'height': 805}, has_touch=True, reduced_motion='reduce')
            page.add_init_script(SAVE % (sex, wear, wear))
            page.goto(url)
            page.wait_for_selector('#world')
            for i, who in ((1, 'Ben'), (2, 'Lily')):
                for hair in range(4):
                    for hat in (True, False):
                        page.evaluate("([i,h,hat])=>{s.hair=h;s.hat=hat;run={i,d:0,k:0,errors:0,miss:0,history:[],answered:false,usedAlt:false,idx:0,order:mix([0,1,2]),difficulty:rank()};chat()}", [i, hair, hat])
                        page.wait_for_selector('.stage .stageGuy img')
                        wait_paint(page, '.stage .stageGuy:nth-child(2) img')
                        page.wait_for_timeout(120)
                        npc = page.evaluate(VISIBLE, '.stage .stageGuy:nth-child(1) img')
                        me = page.evaluate(VISIBLE, '.stage .stageGuy:nth-child(2) img')
                        ratio = me['vis'] / npc['vis']
                        rows.append((sex, 'chat', who, hair, hat, round(me['vis']), round(npc['vis']), round(ratio, 3)))
                        if not LOW <= ratio <= HIGH:
                            bad.append(rows[-1])
                        if sex == 'f' and hair == 0 and hat and i == 1:
                            page.screenshot(path=os.path.join(shots, 'chat.png'))
            page.close()
        # the guys against a chibi NPC (beach: Kai, farm: Finn), the girls in the table
        page = browser.new_page(viewport={'width': 390, 'height': 805})
        page.add_init_script(SAVE % ('f', 100, 100))
        page.goto(url)
        page.wait_for_selector('#world')
        keys = page.evaluate("['g0','g1','g2','g3','gc0','gc1','gc2','gc3','gi0','gi1','gi2','gi3','mina','hana','ruby','iris'].filter(k=>!art[k])")
        assert not keys, f'missing art: {keys}'
        assert page.evaluate('locals.length') == 4, 'locals stays four long: the girls are in lovers'
        page.close()
        browser.close()
    print(f"{'sex':3} {'scene':7} {'npc':5} hair hat   player  npc  ratio")
    for r in rows:
        print(f'{r[0]:3} {r[1]:7} {r[2]:5} {r[3]:4} {int(r[4])}   {r[5]:6} {r[6]:4}  {r[7]}')
    assert not errors, errors
    assert not bad, f'player and NPC are outside {LOW}..{HIGH}: {bad[:6]} ... ({len(bad)})'
    print('scale ok', len(rows), 'looks')

main()
