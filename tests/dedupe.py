"""web/js is one script, so a name declared twice is not an error: the later one silently wins.
This checks that no top-level name is declared twice, and that meet and stride (which used to exist
twice) are still exactly the definitions the game ran before the duplicates were removed."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import collections, hashlib, re, sys
root = Path(__file__).resolve().parent.parent
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/trails/'

# Static: column-0 `function name` and the first name of a column-0 const/let/var.
seen = collections.defaultdict(list)
for part in sorted((root / 'web/js').glob('*.js')):
    for number, line in enumerate(part.read_text(encoding='utf8').splitlines(), 1):
        found = re.match(r'(?:async\s+)?function\*?\s+(\w+)', line) or re.match(r'(?:const|let|var)\s+(\w+)', line)
        if found:
            seen[found[1]].append(f'{part.name}:{number}')
twice = {name: where for name, where in seen.items() if len(where) > 1}
assert not twice, twice

# Runtime: sha256 of the function source taken from the V0.17.1 build, where the later
# definitions in 40-social-games.js were the ones in effect.
# meet was rewritten on purpose in V0.22 PR A and again in PR B for the chapter button and PR C and D for the partner and the wedding button (eight friends, hearts in s.love, partner path only for sweet talk),
# so its digest is the one of that version; stride is still the original.
expected = {
    'meet': ('a0cbe30edc0af085e261d3791549ac421ed9754c9cd368fa620ffbcdfd68a7f8', 1),
    'stride': ('bcc5b0e6562dd3ee812e1c0732085a0d68c5bc4fa0f3ae1132eddb864f843926', 2),
}
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = b.new_page(viewport={'width': 390, 'height': 805}, has_touch=True, reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.goto(url)
    page.wait_for_selector('#world')
    p = page.evaluate
    for name, (digest, arity) in expected.items():
        source = p(f'{name}.toString()')
        assert hashlib.sha256(source.encode()).hexdigest() == digest, name
        assert p(f'{name}.length') == arity, name
    # Same behaviour as before: meet(d) opens the friend page, and stride(r,t) is still the race
    # step: called with a number it does nothing in the house (the house arrows use homeStride now).
    p('meet(0)')
    assert page.locator('#heading').inner_text() == 'Kai · กัปตันเรือ'
    p('closePanel();enterHouse(0,0)')
    page.wait_for_function('indoors&&indoors.x===50')
    p('stride(1)')
    page.wait_for_timeout(300)
    assert p('indoors.x') == 50
    assert not errors, errors
print('dedupe ok', len(seen), 'top-level names, meet and stride unchanged')
