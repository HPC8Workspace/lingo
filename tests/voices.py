"""V0.20 PR E: docs/audio-todo.md lists exactly the new sentences the game can play, and the two import tools (voices, farm
art) work on a copy of the project with stand-in sounds and pictures. Nothing is generated or downloaded for real.
Needs the normal build served at the URL (default http://127.0.0.1:8000/trails/), ffmpeg and Pillow; without ffmpeg the voice import is skipped."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
import importlib.util, json, re, shutil, subprocess, sys, tempfile
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'
root = Path(__file__).resolve().parent.parent


def tool(project, name):
    spec = importlib.util.spec_from_file_location(name, project / f'tools/{name}.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


voices = tool(root, 'voices')
listed = dict(voices.wanted((root / 'docs/audio-todo.md').read_text(encoding='utf8'), ('ในโค้ด', 'มีเสียง')))
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page()
    page.goto(url)
    page.wait_for_selector('#world')
    p = page.evaluate
    ben = p('''[...benLetters.map(x=>x[0]),benWaiting[0],...benOrders.map(x=>x[0]),
      ...cropTable.map((c,i)=>'How many '+(i===3?'ears of corn':c.plural)+' do you have?')]''')
    other = p('''[...cropTable.map(c=>c.line),...cropTable.map(c=>'Your '+c.plural+(c.plural==='corn'?' is':' are')+' ready to harvest!')]''')
    code = ''.join(f.read_text(encoding='utf8') for f in (root / 'web/js').glob('7[2-6]-*.js'))+''.join(f.read_text(encoding='utf8') for f in (root / 'web/js').glob('4[1-46-8]-*.js')) + ''.join((root / 'web/js' / f).read_text(encoding='utf8') for f in ('20-home.js', '52-sleep.js', '62-station.js', '64-fair.js', '65-station-job.js'))
    known = p('Object.keys(voice)')
    for text in ben:
        assert listed.get(text) == 'joe' or text in known, text
    for text in other:
        assert listed.get(text) == 'ljspeech' or text in known, text
    orders = p('[0,1,2,3,4,5].flatMap(c=>[1,2,3].map(n=>guestOrderText([[c,n]])))')+p('[0,1,2].flatMap(q=>cropTable.map((_,c)=>guestQuestion(q,c).say))')
    said = p('''[...guestGreets.flatMap(g=>cropTable.map((_,c)=>g.reply(c))),...guestOtherReplies,...[0,1,2].flatMap(q=>cropTable.map((_,c)=>guestQuestion(q,c).right)),
      ...guestGreets.map(g=>g.say),...Object.values(guestAsks).map(x=>x[0]),...guestPays.map(x=>x[0]),...guestThanks.map(x=>x[0]),guestWrongKind[0],guestWrongCount[0],guestSoldOut[0],noSales[0],'Welcome to my shop!',...words.map((_,j)=>teachLine(j)[0])]''')
    # Everything a customer or the player says (also when teaching a child a word) exists in both voices, and nothing else is listed.
    for text in orders + said:
        for spoken in (text, 'joe:' + text):
            assert spoken in listed or spoken in known, spoken
    riders = p('Array.from({length:24},(_,i)=>riderLine(i)).flatMap(l=>[l.say,l.right])')
    for text in set(listed) - set(ben) - set(other):
        text = text.removeprefix('joe:')
        assert text in orders + said + riders or text in code, 'listed but not in the game: ' + text
    # Single lines said in the shop, the letters and the morning card.
    for text in re.findall(r'''!!voice\[(?:'([^']+)'|"([^"]+)")\]''', code):
        assert (text[0] or text[1]) in listed or (text[0] or text[1]) in known, text
    todo = dict(voices.wanted((root / 'docs/audio-todo.md').read_text(encoding='utf8')))
    assert all((text in known) == (text not in todo) for text in listed), 'the status column does not match the sounds in the game'
    for line in (root / 'docs/voices-joe.txt').read_text(encoding='utf8').splitlines():
        assert line in known, line

    copy = Path(tempfile.mkdtemp()) / 'lingo'
    shutil.copytree(root, copy, ignore=shutil.ignore_patterns('.git', 'build', 'shots', 'android'))

    # ---- The art tool: 19 pictures (18 and the watering can) in two parts, wrong files refused, the plot shows them.
    art = tool(copy, 'farm_art')
    folder = Path(tempfile.mkdtemp())
    assert len(art.files) == 19

    def draw(name, size, shade=0):
        im = Image.new('RGBA', size, (0, 0, 0, 0))
        ImageDraw.Draw(im).ellipse((size[0] * .2, size[1] * .2, size[0] * .8, size[1] * .8), fill=(hash(name) % 200, 90 + shade, 60, 255))
        im.save(folder / f'{name}.png')
    names = list(art.files)
    for n in names[:5]:
        draw(n, art.files[n][1])
    art.main(folder)
    for n in names:
        draw(n, tuple(2 * v for v in art.files[n][1]), 40)
    art.main(folder)
    table = (copy / 'web/js/71-farm-art.js').read_text(encoding='utf8')
    assert table.count('@@assets/webp/') == 19
    solid = Path(tempfile.mkdtemp())
    Image.new('RGB', (256, 256)).save(solid / 'crop-sprout.png')
    try:
        art.main(solid)
        raise AssertionError('a picture without transparency was accepted')
    except SystemExit as stop:
        assert 'transparent' in str(stop)

    # ---- The voice tool with a beep instead of Piper: new lines in the table, a redone line replaced in place.
    if shutil.which('ffmpeg'):
        v = tool(copy, 'voices')
        spoken = []

        def beep(folder, voice, text, wav):
            spoken.append(text)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f'sine=frequency={200 + len(spoken) * 7}:duration=0.3', str(wav)], check=True)
        old = (copy / 'docs/voices-joe.txt').read_text(encoding='utf8').splitlines()
        old = next(t for t in old if '’' in t)            # one that the source writes with an escape
        v.write(v.make('', [*listed.items(), (old, 'joe')], beep))
        kept = len(re.findall(r'@@assets/mp3/', (copy / 'web/js/58-voices.js').read_text(encoding='utf8')))
        v.write(v.make('', [('A new line.', 'joe')], beep))
        assert len(re.findall(r'@@assets/mp3/', (copy / 'web/js/58-voices.js').read_text(encoding='utf8'))) == kept + 1, 'a later run must keep the earlier lines'
        assert spoken.pop() == 'A new line.' and not any(t.startswith('joe:') for t in spoken)
        assert not any('— Ben' in t for t in spoken) and len(spoken) == len(listed) + 1
        cards = Path(tempfile.mkdtemp())
        for card, fine in (('Finetuned from the rdh base model', True), ('Finetuned from U.S. English lessac voice', False)):
            (cards / 'joe.MODEL_CARD').write_text(card)
            try:
                v.check_card(cards, 'joe')
                assert fine
            except SystemExit:
                assert not fine

    # ---- pack.py accepts the result (it refuses unused or missing media) and the game uses it.
    subprocess.run([sys.executable, 'pack.py'], cwd=copy, check=True, capture_output=True)
    errors = []
    page = browser.new_page(viewport={'width': 390, 'height': 805}, reduced_motion='reduce')
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((copy / 'build/trails/index.html').as_uri())
    page.wait_for_selector('#world')
    p = page.evaluate
    p('s.ready=true;panel.open&&closePanel();farm().plots[0]={c:3,g:3,w:0};farm().plots[1]={c:0,g:0,w:1};farmBoard()')
    assert page.locator('.plot img.plant').count() == 2 and page.locator('.plot .cropEmoji').count() == 0 and page.locator('.soil.drawn').count() == 4
    if shutil.which('ffmpeg'):
        p('farmWord(0)')
        assert page.locator('dialog button', has_text='ฟังอีกครั้ง').count() == 1, 'a sentence with a sound gets its play button'
    assert not errors, errors
    browser.close()
print('voices ok', len(listed), 'lines,', len(todo), 'waiting')
