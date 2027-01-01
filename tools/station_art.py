"""Puts the owner's two pictures of Lake Station (V0.24) into the game: python3 tools/station_art.py <folder>

The folder holds place4 (the map, 16:9) and olive (the station keeper on plain magenta or transparent), see
docs/v0.24-art-prompts.md. The pictures of the five words are cut from the map. Writes web/js/61-station-art.js. Then run
pack.py and tests/station.py. If the paths of a new map differ, the roads in 62-station.js must be traced again."""
from pathlib import Path
import hashlib, io, json, re, sys
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parent))
from family_art import figure, root, scene

table = root / 'web/js/61-station-art.js'
# Squares on the 1672x941 map: left, top, side. In the order of stationWords in 62-station.js.
crops = [(80, 185, 330), (680, 25, 315), (1395, 325, 215), (450, 55, 195), (1160, 590, 285)]


def main(folder):
    def load(name):
        return Image.open(next(p for e in ('png', 'jpg', 'jpeg', 'webp') if (p := Path(folder) / f'{name}.{e}').exists()))
    place = scene(load('place4'), (1672, 941), 'place4')
    body = figure(load('olive'), 436, 'olive')
    olive = Image.new('RGBA', (448, 448))
    olive.alpha_composite(body, ((448 - body.width) // 2, 444 - body.height))
    made = {'place4': place, 'olive': olive}
    for i, (x, y, side) in enumerate(crops):
        made[f'station{i}'] = place.crop((x, y, x + side, y + side)).resize((240, 240), Image.LANCZOS)
    for old in re.findall(r'assets/webp/\w+\.webp', table.read_text(encoding='utf8')) if table.exists() else []:
        (root / 'web' / old).unlink(missing_ok=True)
    rows = {}
    for name, im in made.items():
        out = io.BytesIO()
        im.save(out, 'WEBP', quality=84, method=6)
        key = hashlib.sha1(out.getvalue()).hexdigest()[:16]
        (root / f'web/assets/webp/{key}.webp').write_bytes(out.getvalue())
        rows[name] = f'@@assets/webp/{key}.webp@@'
        print(name, im.size, len(out.getvalue()) // 1024, 'KB')
    table.write_text('// Written by tools/station_art.py. Do not edit by hand.\nObject.assign(art,' + json.dumps(rows) + ')\n', encoding='utf8')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    main(sys.argv[1])
