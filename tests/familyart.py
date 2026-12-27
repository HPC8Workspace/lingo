"""V0.23 PR E: every sentence of the family has its sound in the right voice, and the owner's four pictures can be put in one by
one with tools/family_art.py (tried on a copy of the project with drawn stand-ins). Needs the normal build at the URL and Pillow."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
import importlib.util, json, shutil, subprocess, sys, tempfile
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
root = Path(__file__).resolve().parent.parent
KEY = 'lingo-town-homes-v1'
one = lambda n: [0, 0, 0, 0, n, 0, 0, 0]
BABY = {'name': 'Lily', 'sex': 'f', 'hair': 3, 'tone': 2, 'care': 2, 'day': 4, 'words': []}
SAVE = {'name': 'Mali', 'coins': 100, 'own': [0], 'auto': False, 'mode': 0, 'house': 1, 'daily': {'day': 5, 'period': 0, 'friend': [0, 0], 'quests': [0, 0], 'gifts': [0, 0], 'bag': [], 'memories': [0, 0], 'words': []},
        'love': {'adult': True, 'path': one(2), 'hearts': one(5), 'warm': one(0), 'talks': one(30), 'chap': one(2), 'end': one(2), 'partner': 4, 'tie': 15, 'prep': 3, 'ring': 1, 'wed': 3, 'review': []},
        'family': {'home': True, 'pts': 0, 'room': True, 'stork': '', 'kids': [BABY]}}

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    errors = []

    def open_page(address, size=(390, 805)):
        page = browser.new_page(viewport={'width': size[0], 'height': size[1]}, has_touch=True, reduced_motion='reduce')
        page.on('pageerror', lambda err: errors.append(str(err)) or print(err))
        page.add_init_script("if(!localStorage.getItem('%s'))localStorage.setItem('%s',%s)" % (KEY, KEY, json.dumps(json.dumps(SAVE))))
        page.goto(address)
        page.wait_for_selector('#world')
        return page

    # ---- 1. Sounds: what the partner or the player says in both voices, what the child says and the words of the room in the woman's.
    page = open_page(url)
    p = page.evaluate
    missing = p('''()=>{const bad=[],need=k=>voice[k]||bad.push(k),both=t=>{need(t);need('joe:'+t)},rows=r=>{if(r[0])both(r[0]);both(r[2])}
      both(familySay.ask[2]);[familySay.yes,familySay.in,...familyHello.flat(),...Object.values(storkSay)].forEach(x=>both(x[0]))
      storkRows.forEach(r=>[...r.talk,r.letter].forEach(rows));rows(storkHello)
      Object.values(babyCare).flat().forEach(x=>{x.rows.forEach(rows);both(x.end[0])})
      both(childGrow.mate[0]);both(teachAgain[2]);words.forEach((w,j)=>{both(teachLine(j)[0]);need(w[0]);need(w[2])})
      Object.values(toddlerCare).flat().forEach(x=>{if(x.open)both(x.open[0]);x.rows.forEach(r=>{need(r[0]);both(r[2])});need(x.end[0])})
      ;[...childHello.flat(),childGrow.kid,teachAsk].forEach(x=>need(x[0]))
      cottageWords[3].forEach(w=>{need(w[2]);need(w[4])});decorItems.slice(10).forEach(d=>{need(d.en);need(d.line)});return bad}''')
    assert not missing, (len(missing), missing[:5])
    p("kidStart(0,'milk')")
    assert page.get_by_role('button', name='ฟังอีกครั้ง').count() == 1 and page.locator('.sayRow button.round').count() == 2, 'the question and both answers can be heard'
    p('s.family.kids[0].care=10;s.growth.got.grow0=1;kidPage(0)')
    assert page.get_by_role('button', name='ฟังช้า').count() == 1 and p('speakAs') == 'kid:'
    page.close()

    # ---- 2. The art tool: wrong files are refused and change nothing, one picture can come alone, a second run replaces it.
    copy = Path(tempfile.mkdtemp()) / 'lingo'
    shutil.copytree(root, copy, ignore=shutil.ignore_patterns('.git', 'build', 'shots', 'android'))
    spec = importlib.util.spec_from_file_location('family_art', copy / 'tools/family_art.py')
    tool = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(tool)
    table, webp = copy / 'web/js/49-family-art.js', copy / 'web/assets/webp'
    if table.exists():                                     # the real pictures are already in: start the trial without them
        for line in __import__('re').findall(r'webp/(\w+)\.webp', table.read_text(encoding='utf8')):
            (webp / f'{line}.webp').unlink()
        table.unlink()
    before = {f.name for f in webp.iterdir()}
    folder = lambda: Path(tempfile.mkdtemp())

    def baby(back, tint=(236, 190, 90)):
        big = Image.new('RGBA', (2048, 2048), back)
        d = ImageDraw.Draw(big)
        d.ellipse((500, 300, 1550, 1700), fill=(*tint, 255))
        d.ellipse((760, 640, 1290, 1180), fill=(250, 214, 190, 255))
        d.ellipse((800, 960, 900, 1040), fill=(252, 160, 165, 255))
        return big.resize((1024, 1024), Image.LANCZOS)

    def refused(name, im):
        f = folder()
        im.save(f / f'{name}.png')
        try:
            tool.main(f)
        except SystemExit as e:
            return str(e)
        raise AssertionError(name + ' was taken')
    assert 'neither' in refused('babyAwake', baby((255, 255, 255, 255)))
    assert 'nothing is left' in refused('babySleep', Image.new('RGBA', (600, 600), (255, 0, 255, 255)))
    assert 'wide picture' in refused('inside3', Image.new('RGB', (1024, 1024), (90, 160, 90)))
    assert 'none of these' in refused('other', Image.new('RGB', (10, 10)))
    assert not table.exists() and {f.name for f in webp.iterdir()} == before

    first = folder()
    baby((255, 0, 255, 255)).save(first / 'babyAwake.png')
    tool.main(first)
    assert table.read_text(encoding='utf8').count('@@assets/webp/') == 1
    cut = Image.open(webp / (({f.name for f in webp.iterdir()} - before).pop())).convert('RGBA')
    assert max(cut.size) == 480 and cut.getpixel((2, 2))[3] == 0 and cut.getpixel((cut.width // 2, cut.height // 2))[3] == 255
    pink = [c for c in (cut.getpixel((x, y)) for y in range(0, cut.height, 2) for x in range(0, cut.width, 2)) if c[3] > 40 and min(c[0], c[2]) - c[1] > 40]
    assert not pink, ('a pink edge is left', len(pink), pink[:3])
    second = folder()
    baby((0, 0, 0, 0), (200, 220, 160)).save(second / 'babyAwake.png')
    baby((255, 0, 255, 255), (170, 200, 230)).save(second / 'babySleep.png')
    for name, size, colour in (('inside3', (1672, 941), (120, 190, 160)), ('storkScene', (1536, 864), (240, 190, 140))):
        Image.new('RGB', size, colour).save(second / f'{name}.jpg')
    tool.main(second)
    assert table.read_text(encoding='utf8').count('@@assets/webp/') == 4 and len({f.name for f in webp.iterdir()} - before) == 4, 'the replaced picture is gone'

    # ---- 3. The game made with them shows them by itself, in every place, and the stand-ins are gone.
    subprocess.run([sys.executable, 'pack.py'], cwd=copy, check=True, capture_output=True)
    page = open_page((copy / 'build/trails/index.html').as_uri())
    p = page.evaluate
    shows = lambda key: p('k=>[...document.querySelectorAll("*")].some(e=>e.src===art[k]||(e.style&&e.style.backgroundImage.includes(art[k])))', key)
    p('enterHouse(1,3)')
    assert shows('inside3') and shows('babyAwake') and page.locator('.nurseryProp,.babyBasket').count() == 0
    assert p('$(".houseScene").style.backgroundImage.startsWith("url(")')
    p('dailyState().period=2;enterHouse(1,3)')
    assert shows('babySleep') and not shows('babyAwake')
    p("dailyState().period=0;kidStart(0,'sleep')")
    assert shows('babySleep') and shows('inside3')
    p('familyPage()')
    assert shows('babyAwake')
    p('closePanel();s.family.kids=[];s.family.stork="2001-01-01";storkArrive()')
    assert shows('storkScene') and page.locator('.babyBasket').count() == 0
    p('kidScene.next()')
    p("loveReply(loveTask.right,'choice')")
    assert shows('babyAwake') and page.locator('.kidForm .fig').count() == 5
    page.close()
    shutil.rmtree(copy.parent)
    assert not errors, errors
    browser.close()
print('familyart ok')
