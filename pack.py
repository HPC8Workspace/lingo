"""Embed local media in the web page shared by browser and Android."""
from pathlib import Path
import base64
import os
import re

root = Path(__file__).resolve().parent
web = root / 'web'
types = {'.webp': 'image/webp', '.ttf': 'font/ttf', '.mp3': 'audio/mpeg'}
used = set()

def embed(match):
    path = web / match[1]
    used.add(path)
    return 'data:' + types[path.suffix] + ';base64,' + base64.b64encode(path.read_bytes()).decode()

page = (web / 'frame.html').read_text(encoding='utf8')
parts = sorted((web / 'js').glob('*.js'))
if not parts or any(not re.match(r'\d\d-[\w-]+\.js$', p.name) for p in parts):
    raise ValueError('web/js needs files named like 00-name.js')
# The files are one plain script, joined in name order. Keep bytes exact: no separators added.
script = ''.join(p.read_text(encoding='utf8') for p in parts)
# The GitHub Actions run number, shown in Settings after the version. A local build has none.
run_number = os.environ.get('LINGO_RUN', '')
if run_number and not re.fullmatch(r'\d{1,9}', run_number):
    raise ValueError('LINGO_RUN must be a number')
script = script.replace('@@run@@', run_number)
page = page.replace('@@theme.css@@', (web / 'theme.css').read_text(encoding='utf8'))
page = page.replace('@@game.js@@', script)
page = re.sub(r'@@(assets/[\w./-]+)@@', embed, page)
if '@@' in page or used != {p for p in (web / 'assets').rglob('*') if p.is_file()}:
    raise ValueError('Unresolved template or unused media')
out = root / 'build/trails/index.html'
out.parent.mkdir(parents=True, exist_ok=True)
out.write_bytes(page.encode())
print(out, len(used), 'media files')
