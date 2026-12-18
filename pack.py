"""Embed local media in the web page shared by browser and Android."""
from pathlib import Path
import base64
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
for name in ('theme.css', 'game.js'):
    page = page.replace('@@' + name + '@@', (web / name).read_text(encoding='utf8'))
page = re.sub(r'@@(assets/[\w./-]+)@@', embed, page)
if '@@' in page or used != {p for p in (web / 'assets').rglob('*') if p.is_file()}:
    raise ValueError('Unresolved template or unused media')
out = root / 'build/trails/index.html'
out.parent.mkdir(parents=True, exist_ok=True)
out.write_bytes(page.encode())
print(out, len(used), 'media files')
