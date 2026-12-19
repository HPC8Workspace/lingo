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
# LINGO_TRIAL=1 makes a test build (package th.lingotown.adventure.trial). Files named like 53-trial.js hold the
# test panel. They are read only for a test build: every other build never contains their code, not even hidden.
trial = os.environ.get('LINGO_TRIAL', '')
if trial not in ('', '0', '1'):
    raise ValueError('LINGO_TRIAL must be 1 or 0')
is_trial = trial == '1'
trial_only = lambda p: re.match(r'\d\d-trial(-[\w-]+)?\.js$', p.name) is not None
if not is_trial:
    parts = [p for p in parts if not trial_only(p)]
# The files are one plain script, joined in name order. Keep bytes exact: no separators added.
script = ''.join(p.read_text(encoding='utf8') for p in parts)
# The GitHub Actions run number, shown in Settings after the version. A local build has none.
run_number = os.environ.get('LINGO_RUN', '')
if run_number and not re.fullmatch(r'\d{1,9}', run_number):
    raise ValueError('LINGO_RUN must be a number')
script = script.replace('@@run@@', run_number)
script = script.replace('@@trial@@', 'trial' if is_trial else 'none')
page = page.replace('@@theme.css@@', (web / 'theme.css').read_text(encoding='utf8'))
page = page.replace('@@game.js@@', script)
page = re.sub(r'@@(assets/[\w./-]+)@@', embed, page)
if '@@' in page or used != {p for p in (web / 'assets').rglob('*') if p.is_file()}:
    raise ValueError('Unresolved template or unused media')
out = Path(os.environ['LINGO_OUT']) / 'index.html' if os.environ.get('LINGO_OUT') else root / 'build/trails/index.html'
out.parent.mkdir(parents=True, exist_ok=True)
out.write_bytes(page.encode())
print(out, len(used), 'media files' + (', trial build' if is_trial else ''))
