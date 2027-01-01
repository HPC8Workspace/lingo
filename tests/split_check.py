"""Checks the web/js split: names, syntax, and that the build is the same page as V0.17.1.
Needs Python 3.10+; uses node for the syntax check when it is installed."""
from pathlib import Path
import hashlib, re, shutil, subprocess, sys
root = Path(__file__).resolve().parent.parent
parts = sorted((root / 'web/js').glob('*.js'))
names = [p.name for p in parts]
assert parts, 'web/js is empty'
assert all(re.fullmatch(r'\d\d-[\w-]+\.js', n) for n in names), names
assert len({n[:2] for n in names}) == len(names), 'two files share a number'
assert names[-1].startswith('80-boot'), 'the boot file must be last'
assert not (root / 'web/game.js').exists(), 'web/game.js should not exist beside web/js'
if shutil.which('node'):
    for p in parts:
        r = subprocess.run(['node', '--check', str(p)], capture_output=True, text=True)
        assert r.returncode == 0, p.name + ' ' + r.stderr
subprocess.run([sys.executable, str(root / 'pack.py')], check=True, stdout=subprocess.DEVNULL)
if '--baseline' in sys.argv:
    # V0.17.1 values, recorded before the split. Only valid for the split PR, so the
    # script is run with --baseline there and without it afterwards.
    joined = b''.join(p.read_bytes() for p in parts)
    game = hashlib.sha256(joined).hexdigest()
    page = hashlib.sha256((root / 'build/trails/index.html').read_bytes()).hexdigest()
    assert game == '0ba567201457a094ee8fca0adbe396f48bd4daa52fae5c0f4bae75b058abd6c6', game
    assert page == '488f65f64dc9af7806b5220f1c4c5cc1b38c1a0ad6aea070c07e31bf50dcfda6', page
print('split ok', len(parts), 'files')
# All files become one script: a second function of the same name would silently replace the first.
import re
seen = {}
for f in sorted((Path(__file__).resolve().parents[1] / 'web/js').glob('*.js')):
    for name in re.findall(r'^(?:async )?function (\w+)', f.read_text(encoding='utf8'), re.M):
        assert name not in seen, f'{name} is in {seen[name]} and {f.name}'
        seen[name] = f.name
