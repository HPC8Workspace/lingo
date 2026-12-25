"""Puts the owner's stall art into the game: python3 tools/stall_art.py <folder with the PNG files>

File names are those of docs/v0.21-plan.md section 6; the originals are on the branch v0.21-art. All ten are needed. Each is
trimmed, made smaller, turned into webp and written to web/js/69-stall-art.js, which 74-my-shop.js and 76-shop-talk.js
read by key. Running it again replaces the old pictures. Needs Pillow. Then run pack.py and tests/stallart.py."""
from pathlib import Path
import hashlib, io, json, re, sys
from PIL import Image

root = Path(__file__).resolve().parent.parent
table = root / 'web/js/69-stall-art.js'
# name: widest side in the game. stallBg fills its frame and has no transparent background.
files = {'stallBg': 1200, 'stallCounter1': 440, 'stallCounter2': 480, 'stallCounter3': 540, 'stallBasket': 220, 'stallTag': 200,
         'stallBoard': 440, 'stallBag': 240, 'stallTin': 240, 'stallGate': 240}


def convert(path, side):
    im = Image.open(path)
    if path.stem == 'stallBg':
        im = im.convert('RGB')
    else:
        im = im.convert('RGBA')
        if im.getchannel('A').getextrema()[0] > 10:
            raise SystemExit(f'{path.name}: the background is not transparent')
        im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox())
    im.thumbnail((side, side), Image.LANCZOS)
    out = io.BytesIO()
    im.save(out, 'WEBP', quality=84, method=6)
    return out.getvalue()


def main(folder):
    folder = Path(folder)
    missing = [n for n in files if not (folder / f'{n}.png').exists()]
    if missing:
        raise SystemExit('missing: ' + ', '.join(missing))
    old = set(re.findall(r'webp/(\w+)\.webp', table.read_text(encoding='utf8'))) if table.exists() else set()
    rows = {}
    for name, side in files.items():
        data = convert(folder / f'{name}.png', side)
        key = hashlib.sha1(data).hexdigest()[:16]
        (root / f'web/assets/webp/{key}.webp').write_bytes(data)
        rows[name] = f'@@assets/webp/{key}.webp@@'
        print(name, len(data) // 1024, 'KB')
    for key in old - {re.search(r'webp/(\w+)', v)[1] for v in rows.values()}:
        (root / f'web/assets/webp/{key}.webp').unlink(missing_ok=True)
    table.write_text('// Written by tools/stall_art.py. Do not edit by hand.\nObject.assign(art,' + json.dumps(rows) + ')\n', encoding='utf8')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    main(sys.argv[1])
