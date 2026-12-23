"""Puts the owner's farm art into the game: python3 tools/farm_art.py <folder with the PNG files>

File names are those of docs/v0.20-plan.md section 10. Every file found is checked, turned into webp and written to the
table in web/js/71-farm-art.js, which the farm code reads by key (72-farm.js). Files that are not there yet keep their
stand-in picture, so the art can come in parts. Running it again with a new picture replaces the old one.
Needs Pillow. Then run pack.py and tests/farm.py."""
from pathlib import Path
import hashlib, io, json, re, sys
from PIL import Image

root = Path(__file__).resolve().parent.parent
table = root / 'web/js/71-farm-art.js'
crops = ['carrot', 'daisy', 'tulip', 'corn', 'rose', 'pumpkin']       # the order of cropTable
files = {'farm-soil-dry': ('soilDry', (384, 256)), 'farm-soil-wet': ('soilWet', (384, 256)), 'crop-sprout': ('cropSprout', (256, 256)),
         'item-corn': ('crop3item', (240, 176)), 'item-pumpkin': ('crop5item', (240, 176)), 'seed-packet': ('seedPacket', (180, 180)), 'icon-watering-can': ('wateringCan', (180, 180))}
for i, crop in enumerate(crops):
    for step in ('grow', 'ready'):
        files[f'crop-{crop}-{step}'] = (f'crop{i}{step}', (256, 256))


def convert(path, size):
    im = Image.open(path)
    if im.mode not in ('RGBA', 'LA', 'PA') and 'transparency' not in im.info:
        raise SystemExit(f'{path.name}: no transparent background')
    im = im.convert('RGBA')
    if im.getchannel('A').getextrema()[0] > 10:
        raise SystemExit(f'{path.name}: the background is not transparent')
    if abs(im.width / im.height - size[0] / size[1]) > .02:
        raise SystemExit(f'{path.name}: {im.width}x{im.height}, expected the shape of {size[0]}x{size[1]}')
    if im.width < size[0]:
        print(f'note: {path.name} is smaller than {size[0]}x{size[1]} and may look soft')
    else:
        im = im.resize(size, Image.LANCZOS)
    out = io.BytesIO()
    im.save(out, 'WEBP', quality=88, method=6)
    return out.getvalue()


def main(folder):
    art = dict(re.findall(r'"(\w+)": "@@assets/webp/(\w+)\.webp@@"', table.read_text(encoding='utf8'))) if table.exists() else {}
    found, dropped = [], set()
    for path in sorted(Path(folder).rglob('*.png')):
        if path.stem not in files:
            print('skipped (unknown name):', path.name)
            continue
        key, size = files[path.stem]
        data = convert(path, size)
        name = hashlib.sha1(data).hexdigest()[:16]
        if art.get(key) not in (None, name):
            dropped.add(art[key])
        (root / f'web/assets/webp/{name}.webp').write_bytes(data)
        art[key] = name
        found.append(path.stem)
    if not found:
        raise SystemExit('no farm art found in ' + str(folder))
    for name in dropped - set(art.values()):
        (root / f'web/assets/webp/{name}.webp').unlink(missing_ok=True)
    rows = {k: f'@@assets/webp/{v}.webp@@' for k, v in sorted(art.items())}
    table.write_text('// Written by tools/farm_art.py. Do not edit by hand.\nObject.assign(art,' + json.dumps(rows) + ')\n', encoding='utf8')
    missing = [n for n, (key, _) in files.items() if key not in art]
    print(len(found), 'added.', 'Still missing: ' + ', '.join(missing) if missing else 'All farm art is in.')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    main(sys.argv[1])
