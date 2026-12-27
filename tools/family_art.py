"""Puts the owner's pictures of the family into the game: python3 tools/family_art.py <folder>

File names are those of docs/v0.23-art-prompts.md (PNG, JPG or WebP): inside3, storkScene, babyAwake, babySleep. Any of them can
come first; the game goes on with its stand-in for the others. The two scenes are cut to 16:9. The baby pictures need a
transparent background or the plain magenta one of the prompts, which is taken out here. Everything is made smaller, turned into
webp and written to web/js/49-family-art.js, which 46-family.js and 48-kids.js read by key. Running it again replaces only the
pictures in the folder. Needs Pillow. Then run pack.py and tests/familyart.py."""
from pathlib import Path
import hashlib, io, json, re, sys
from PIL import Image, ImageChops

root = Path(__file__).resolve().parent.parent
table = root / 'web/js/49-family-art.js'
# name: size in the game. A pair is a scene that fills its frame, one number is the longest side of a cut-out figure.
files = {'inside3': (1672, 941), 'storkScene': (1100, 619), 'babyAwake': 480, 'babySleep': 480}


def scene(im, size, name):
    im, (w, h) = im.convert('RGB'), im.size
    want = size[0] / size[1]
    if not .9 < w / h / want < 1.1 or w < size[0] * .6:
        raise SystemExit(f'{name}: needs a wide picture, 16:9 and at least {round(size[0] * .6)} pixels wide, this one is {w}x{h}')
    cw, ch = min(w, round(h * want)), min(h, round(w / want))
    left, top = (w - cw) // 2, (h - ch) // 2
    return im.crop((left, top, left + cw, top + ch)).resize(size, Image.LANCZOS)


def unmix(im):
    """Magenta (#FF00FF) out: how much of it a pixel holds is min(red, blue) - green, so soft edges stay soft and lose the pink."""
    red, green, blue = im.convert('RGB').split()
    share = ImageChops.subtract(ImageChops.darker(red, blue), green)
    out, spill = im.convert('RGBA'), share.load()
    px = out.load()
    for y in range(out.height):
        for x in range(out.width):
            m = spill[x, y]
            if m <= 14:
                continue
            a = 1 - min(1, (m - 14) / 200)
            if a < .04:
                px[x, y] = (0, 0, 0, 0)
                continue
            r, g, b, _ = px[x, y]
            clean = [round(max(0, min(255, (v - (1 - a) * k) / a))) for v, k in ((r, 255), (g, 0), (b, 255))]
            limit = clean[1] + 14
            px[x, y] = (min(clean[0], max(limit, clean[2])), clean[1], min(clean[2], limit), round(a * 255))
    return out


def figure(im, side, name):
    im = im.convert('RGBA')
    corners = [im.getpixel(p) for p in ((3, 3), (im.width - 4, 3), (3, im.height - 4), (im.width - 4, im.height - 4))]
    if all(c[3] > 250 for c in corners):
        if not all(c[0] > 200 and c[1] < 70 and c[2] > 200 for c in corners):
            raise SystemExit(f'{name}: the background is neither transparent nor plain magenta (#FF00FF)')
        im = unmix(im)
    box = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
    if not box or (box[2] - box[0]) * (box[3] - box[1]) < im.width * im.height * .05:
        raise SystemExit(f'{name}: nothing is left after the background')
    im = im.crop(box)
    im.thumbnail((side, side), Image.LANCZOS)
    return im


def main(folder):
    found = {name: next((p for e in ('png', 'jpg', 'jpeg', 'webp') if (p := Path(folder) / f'{name}.{e}').exists()), None) for name in files}
    found = {name: path for name, path in found.items() if path}
    if not found:
        raise SystemExit('none of these is in the folder: ' + ', '.join(files))
    rows = dict(re.findall(r'"(\w+)": "(@@assets/webp/\w+\.webp@@)"', table.read_text(encoding='utf8'))) if table.exists() else {}
    made = {name: (scene if isinstance(files[name], tuple) else figure)(Image.open(path), files[name], name) for name, path in found.items()}     # all are checked before one is written
    for name, im in made.items():
        out = io.BytesIO()
        im.save(out, 'WEBP', quality=82, method=6)
        key = hashlib.sha1(out.getvalue()).hexdigest()[:16]
        old = rows.get(name)
        rows[name] = f'@@assets/webp/{key}.webp@@'
        if old and old not in rows.values():
            (root / 'web' / old.strip('@')).unlink(missing_ok=True)
        (root / f'web/assets/webp/{key}.webp').write_bytes(out.getvalue())
        print(name, im.size, len(out.getvalue()) // 1024, 'KB')
    table.write_text('// Written by tools/family_art.py. Do not edit by hand.\nObject.assign(art,' + json.dumps(rows) + ')\n', encoding='utf8')
    print('still a stand-in:', ', '.join(n for n in files if n not in rows) or 'none')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    main(sys.argv[1])
