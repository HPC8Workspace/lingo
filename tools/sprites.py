"""Character art pipeline (V0.19). Python 3.10+, needs Pillow, numpy, scipy and opencv-python.

  python3 tools/sprites.py girls            one-time: trim and equalise the existing woman sprites in web/assets/webp
  python3 tools/sprites.py boys DIR         build the man's parts from the owner's PNG set (DIR holds boy/ and outfits/)
  python3 tools/sprites.py girls-hi DIR     large (512px wide) woman pictures for the salon mirror only. DIR holds PNGs named
                                            like the sprites: 0.png 1.png 2.png 3.png, s0.png .. s11.png, f0-0.png .. f1-2.png
                                            and, if you have them, a dye each: s0-1.png, f0-0-3.png (dye 0,1,2,3,5; 4 = base)

Rules
- Every sprite is trimmed to its visible pixels (alpha > 8) and scaled so that the character is TARGET_H tall.
- Women: the sprite is the unit. All dye variants of a sprite share one transform, so the ornament positions that were
  tuned on the old canvases are carried over exactly (girlFit: x' = x*sx+ox, y' = y*sy+oy, size' = size*sx).
- Man: one scale for every part, so changing hat or hair never changes the body. A look is a head (hair x hat x dye)
  drawn over a body (outfit x hat), cut at CUT, with a short fade so the seam does not show. Two sizes are made: the
  small one for scenes and a 512px wide one used only for the salon mirror.
- Output: new hashed .webp files in web/assets/webp and web/js/36-sprites.js (generated, do not edit by hand).
"""
from pathlib import Path
import hashlib, io, json, re, sys
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
WEBP = ROOT / 'web/assets/webp'
TARGET_H = 294          # same as the tallest old sprite with its hat
LARGE_W = 512
CUT = 752               # chin line in the 1024x1536 man art
FADE = 14
DYES = ['#894c34', '#383346', '#ebb950', '#ea7491', '#a844b1', '#599fac']   # same as dyeColors in 35-salon.js
BROWN_REF = (20.5, 0.61, 0.53)
OUTFITS = ['adventurer', 'chef', 'farmer', 'gardener', 'prince', 'raincoat', 'sailor', 'winter']
HAIRS = ['short-fluffy', 'bowl', 'curly', 'wavy']          # hair index 0..3 in the game
GIRL_TONES = (0, 1, 2, 3, 5)                               # tone 4 is the base image

def save_webp(img, q=86):
    buf = io.BytesIO()
    img.save(buf, 'WEBP', quality=q, alpha_quality=92, method=6)
    data = buf.getvalue()
    name = hashlib.sha1(data).hexdigest()[:16] + '.webp'
    (WEBP / name).write_bytes(data)
    return name

def token(name):
    return f'@@assets/webp/{name}@@'

def bbox(rgba, thr=8):
    ys, xs = np.where(rgba[:, :, 3] > thr)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1

def resize(rgba, w, h):
    """Premultiplied resize, so transparent edges do not leave a halo."""
    f = rgba.astype(np.float32)
    f[:, :, :3] *= f[:, :, 3:4] / 255
    interp = cv2.INTER_AREA if w < rgba.shape[1] else cv2.INTER_CUBIC
    f = cv2.resize(f, (w, h), interpolation=interp)
    a = f[:, :, 3:4]
    f[:, :, :3] = np.where(a > 0, f[:, :, :3] * 255 / np.maximum(a, 1e-3), 0)
    return np.clip(f, 0, 255).astype(np.uint8)

# ------------------------------------------------------------------ women
def girls():
    src_files = [ROOT / 'web/js/00-data.js', ROOT / 'web/js/35-salon.js']
    texts = {p: p.read_text(encoding='utf8') for p in src_files}
    table = {}
    for t in texts.values():
        for k, n in re.findall(r'"([^"]+)": "@@assets/webp/(\w+\.webp)@@"', t):
            if re.fullmatch(r'[0-3]|s\d+(-\d)?|f\d-\d(-\d)?', k):
                table[k] = n
    base_of = lambda k: re.sub(r'(?<=^s\d)-\d$|(?<=^s\d\d)-\d$|(?<=^f\d-\d)-\d$', '', k)
    families = {}
    for k in table:
        families.setdefault(base_of(k), []).append(k)
    fits, renames = {}, {}
    for base, keys in sorted(families.items()):
        imgs = {k: np.array(Image.open(WEBP / table[k]).convert('RGBA')) for k in keys}
        H0, W0 = imgs[base].shape[:2]
        x0, y0, x1, y1 = bbox(imgs[base])
        for k in keys:                                  # dye variants must have the same shape
            assert imgs[k].shape == imgs[base].shape, k
        x0, y0, x1, y1 = max(0, x0 - 1), max(0, y0 - 1), min(W0, x1 + 1), min(H0, y1 + 1)
        scale = TARGET_H / (y1 - y0)
        w, h = round((x1 - x0) * scale), TARGET_H
        for k in keys:
            out = resize(imgs[k][y0:y1, x0:x1], w, h)
            renames[table[k]] = save_webp(Image.fromarray(out))
        fits[base] = [round(W0 * scale / w, 5), round(-x0 * scale / w, 5), round(H0 * scale / h, 5), round(-y0 * scale / h, 5)]
        print(base, (W0, H0), '->', (w, h), 'x%.3f' % scale)
    for p, t in texts.items():
        for old, new in renames.items():
            t = t.replace(old, new)
        p.write_text(t, encoding='utf8')
    for old in renames:
        (WEBP / old).unlink()
    return fits

# ------------------------------------------------------------------ man
def hex_hsv(x):
    import colorsys
    h, s, v = colorsys.rgb_to_hsv(*[int(x[i:i + 2], 16) / 255 for i in (1, 3, 5)])
    return h * 360, s, v

EYES = ((417, 626), (624, 626))       # identical in every head image of the set

def hair_mask(rgba, ymax=742):
    hsv = cv2.cvtColor(rgba[:, :, :3], cv2.COLOR_RGB2HSV_FULL).astype(np.float32)
    h, s, v = hsv[:, :, 0] * 360 / 255, hsv[:, :, 1] / 255, hsv[:, :, 2] / 255
    m = (rgba[:, :, 3] > 128) & (h <= 38) & (s > .42) & (v > .12) & (v < .9)
    m[ymax:] = False
    yy, xx = np.mgrid[:m.shape[0], :m.shape[1]]
    for ex, ey in EYES:                                       # the eyes are the same brown as dark hair
        m &= ((xx - ex) / 42.0) ** 2 + ((yy - ey) / 48.0) ** 2 > 1
    lab, n = ndi.label(m)                                   # keep the hair, drop eyes and mouth
    sizes = ndi.sum(m, lab, range(1, n + 1))
    keep = np.zeros(n + 1, bool)
    keep[1:] = sizes > .05 * sizes.max()
    return keep[lab]

def dye(rgba, mask, tone):
    if tone == 0:
        return rgba.copy()
    ht, st, vt = hex_hsv(DYES[tone])
    w = cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 1.3)[:, :, None]
    hsv = cv2.cvtColor(rgba[:, :, :3], cv2.COLOR_RGB2HSV_FULL).astype(np.float32)
    h, s, v = hsv[:, :, 0] * 360 / 255, hsv[:, :, 1] / 255, hsv[:, :, 2] / 255
    k = vt / BROWN_REF[2]
    v2 = v * k if k <= 1 else 1 - (1 - v) * (1 - vt) / (1 - BROWN_REF[2])
    new = np.stack([((ht + (h - BROWN_REF[0]) * .25) % 360) / 360 * 255, np.clip(s * st / BROWN_REF[1], 0, 1) * 255,
                    np.clip(v2, 0, 1) * 255], -1).astype(np.uint8)
    rgb = cv2.cvtColor(new, cv2.COLOR_HSV2RGB_FULL).astype(np.float32)
    out = rgba.astype(np.float32)
    out[:, :, :3] = out[:, :, :3] * (1 - w) + rgb * w
    return np.clip(out, 0, 255).astype(np.uint8)

def boys(folder):
    folder = Path(folder)
    files = {}
    for hat in (1, 0):
        pre = '' if hat else 'nohat-'
        files[('hair', 0, hat)] = folder / ('boy/boy-starter.png' if hat else 'boy/boy-nohat-short-fluffy.png')
        for i, name in enumerate(HAIRS[1:], 1):
            files[('hair', i, hat)] = folder / f'boy/boy-{pre}{name}.png'
        for o in OUTFITS:
            files[('outfit', o, hat)] = folder / f'outfits/outfit-{o}{"" if hat else "-nohat"}.png'
    imgs = {k: np.array(Image.open(f).convert('RGBA')) for k, f in files.items()}
    boxes = [bbox(i) for i in imgs.values()]
    x0, y0 = min(b[0] for b in boxes) - 2, min(b[1] for b in boxes) - 2
    x1, y1 = max(b[2] for b in boxes) + 2, max(b[3] for b in boxes) + 2
    sb = bbox(imgs[('hair', 0, 1)])
    small = TARGET_H / (sb[3] - sb[1])                      # starter with hat = the tallest woman
    tiers = {}
    for name, sc in (('s', small), ('l', LARGE_W / (x1 - x0))):
        W, Hh = round((x1 - x0) * sc), round((y1 - y0) * sc)
        cut = round((CUT - y0) * sc)
        tiers[name] = dict(sc=sc, W=W, H=Hh, cut=cut, fade=max(2, round(FADE * sc)))
    heads_src = {(i, hat): imgs[('hair', i, hat)] for i in range(4) for hat in (0, 1)}
    parts = {}
    def piece(rgba, tier, rows):
        t = tiers[tier]
        full = resize(rgba[y0:y1, x0:x1], t['W'], t['H'])
        return full[rows[0]:rows[1]]
    for tier, t in tiers.items():
        # bodies
        for hat in (0, 1):
            for o in ['starter'] + OUTFITS:
                src = imgs[('hair', 0, hat)] if o == 'starter' else imgs[('outfit', o, hat)]
                body = piece(src, tier, (t['cut'], t['H']))
                parts[(f'b-{o}-{hat}', tier)] = save_webp(Image.fromarray(body))
        # heads (6 dyes baked, the same way the woman's are)
        for (i, hat), src in heads_src.items():
            mask = hair_mask(src)
            for tone in range(6):
                head = piece(dye(src, mask, tone), tier, (0, t['cut'] + t['fade']))
                a = head[:, :, 3].astype(np.float32)
                ramp = np.ones(head.shape[0], np.float32)
                ramp[t['cut']:] = np.linspace(1, 0, head.shape[0] - t['cut'], endpoint=False)
                head[:, :, 3] = (a * ramp[:, None]).astype(np.uint8)
                parts[(f'h-{i}-{hat}-{tone}', tier)] = save_webp(Image.fromarray(head))
        print('tier', tier, t)
    keys = sorted({k for k, _ in parts})
    art = {k: [token(parts[(k, 's')]), token(parts[(k, 'l')])] for k in keys}
    box = {k: tiers['s'][k] for k in ('W', 'H', 'cut', 'fade')}
    box.update({'L' + k: tiers['l'][k] for k in ('W', 'H', 'cut', 'fade')})
    return box, art

def girls_hi(folder):
    out = {}
    for f in sorted(Path(folder).glob('*.png')):
        key = f.stem
        if not re.fullmatch(r'[0-3]|s\d+(-\d)?|f\d-\d(-\d)?', key):
            raise SystemExit('unknown sprite name: ' + f.name)
        rgba = np.array(Image.open(f).convert('RGBA'))
        x0, y0, x1, y1 = bbox(rgba)
        rgba = rgba[max(0, y0 - 1):y1 + 1, max(0, x0 - 1):x1 + 1]
        h = round(rgba.shape[0] * LARGE_W / rgba.shape[1])
        out[key] = token(save_webp(Image.fromarray(resize(rgba, LARGE_W, h))))
        print(key, rgba.shape[1], 'x', rgba.shape[0], '->', LARGE_W, 'x', h, '(source width', 'LOW)' if rgba.shape[1] < LARGE_W * .8 else 'ok)')
    return out

def write_js(girl_fit=None, boy=None, hi=None):
    p = ROOT / 'web/js/36-sprites.js'
    old = {}
    if p.exists():
        m = re.search(r'const girlFit=(.*)\nconst girlHi=(.*)\nconst boyBox=(.*)\nconst boyArt=(.*)\n', p.read_text(encoding='utf8'))
        if m:
            old = dict(girlFit=json.loads(m[1]), girlHi=json.loads(m[2]), boyBox=json.loads(m[3]), boyArt=json.loads(m[4]))
    girl_fit = girl_fit or old.get('girlFit', {})
    box, art = boy or (old.get('boyBox', {}), old.get('boyArt', {}))
    hi = hi if hi is not None else old.get('girlHi', {})
    p.write_text('// Generated by tools/sprites.py. Do not edit by hand.\n'
                 'const girlFit=' + json.dumps(girl_fit, separators=(',', ':')) + '\n'
                 'const girlHi=' + json.dumps(hi, separators=(',', ':')) + '\n'
                 'const boyBox=' + json.dumps(box, separators=(',', ':')) + '\n'
                 'const boyArt=' + json.dumps(art, separators=(',', ':')) + '\n', encoding='utf8')

if __name__ == '__main__':
    what = sys.argv[1]
    if what == 'girls':
        write_js(girl_fit=girls())
    elif what == 'girls-hi':
        js = ROOT / 'web/js/36-sprites.js'
        m = re.search(r'const girlHi=(.*)\n', js.read_text(encoding='utf8'))
        for tok in json.loads(m[1]).values():
            (WEBP / tok[len('@@assets/webp/'):-2]).unlink(missing_ok=True)
        write_js(hi=girls_hi(sys.argv[2]))
    elif what == 'boys':
        js = ROOT / 'web/js/36-sprites.js'
        if js.exists():                                   # drop the parts of an earlier run
            m = re.search(r'const boyArt=(.*)\n', js.read_text(encoding='utf8'))
            for pair in (json.loads(m[1]).values() if m else []):
                for tok in pair:
                    (WEBP / tok[len('@@assets/webp/'):-2]).unlink(missing_ok=True)
        write_js(boy=boys(sys.argv[2]))
    else:
        raise SystemExit(__doc__)
