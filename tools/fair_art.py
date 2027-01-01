"""Cuts the twelve word pictures of the festival squares (V0.24) and, when the owner's full-size pictures come, puts those in:
  python3 tools/fair_art.py            the pictures the game has now
  python3 tools/fair_art.py <folder>   season0 to season3 (spring, summer, autumn, winter), 16:9, from 1672 wide; some or all
Writes web/js/63-fair-art.js. Then run pack.py and tests/fairwalk.py."""
from pathlib import Path
import hashlib, io, json, re, sys
from PIL import Image
root = Path(__file__).resolve().parents[1]
table = root / 'web/js/63-fair-art.js'
# Centre and side in percent of the width and height (side: of the width), in the order of fairWords in 64-fair.js.
crops = [[(17, 55, 21), (54, 29, 15), (92, 44, 15)], [(16, 58, 24), (56, 36, 15), (90, 56, 15)],
         [(36, 30, 20), (89, 67, 15), (29, 88, 8)], [(66.5, 11, 11), (37, 28, 18), (88, 22, 17)]]


def keep(im, size=None):
    out = io.BytesIO()
    (im.resize(size, Image.LANCZOS) if size else im).save(out, 'WEBP', quality=84, method=6)
    name = f'assets/webp/{hashlib.sha1(out.getvalue()).hexdigest()[:16]}.webp'
    (root / 'web' / name).write_bytes(out.getvalue())
    return f'@@{name}@@'


def main(folder=None):
    rows = json.loads(re.search(r'art,(\{.*\})', table.read_text(encoding='utf8'))[1]) if table.exists() else {}
    first = dict(re.findall(r'"(season[0-3])": "@@(.*?)@@"', (root / 'web/js/75-seasons.js').read_text(encoding='utf8')))
    made = {}
    for i, words in enumerate(crops):
        name = f'season{i}'
        new = next((p for e in ('png', 'jpg', 'jpeg', 'webp') if folder and (p := Path(folder) / f'{name}.{e}').exists()), None)
        if new:
            im = Image.open(new).convert('RGB')
            if im.width < 1672 or abs(im.width / im.height - 16 / 9) > .03:
                raise SystemExit(f'{name}: 16:9 and 1672 wide or more, this is {im.size}')
            im = im.resize((1672, 941), Image.LANCZOS)
            made['full' + str(i)] = keep(im)
        else:
            old = rows.get('full' + str(i))
            im = Image.open(root / 'web' / (old.strip('@') if old else first[name])).convert('RGB')
            if old:
                made['full' + str(i)] = old
        for j, (x, y, side) in enumerate(words):
            w = im.width * side / 100
            left = min(max(0, im.width * x / 100 - w / 2), im.width - w)
            top = min(max(0, im.height * y / 100 - w / 2), im.height - w)
            made[f'fair{i}{j}'] = keep(im.crop((round(left), round(top), round(left + w), round(top + w))), (240, 240))
    for old in set(rows.values()) - set(made.values()):
        (root / 'web' / old.strip('@')).unlink(missing_ok=True)
    table.write_text('// Written by tools/fair_art.py. Do not edit by hand. full0-3: larger pictures of the squares, when the owner has sent them.\nObject.assign(art,' + json.dumps(made) + ')\n', encoding='utf8')
    print(len(made), 'pictures')


if __name__ == '__main__':
    main(*sys.argv[1:2])
