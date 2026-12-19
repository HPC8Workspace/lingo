"""Character art pipeline (V0.19). Python 3.10+, needs Pillow, numpy, scipy and opencv-python.

  python3 tools/sprites.py pack DIR       build the woman's and the man's parts from the owner's art pack
                                          (DIR holds girl/ and boy/, each with hair/ and outfits/, 1024x1536 PNG)

A character on screen is put together at run time from parts (web/js/35-salon.js, figurePicture):
  body  = the outfit picture below the chin   (outfit x hat)
  head  = the hair picture above the chin     (hair x hat x 6 dyes), faded out just below the chin
  low   = woman only: the hair that hangs below the chin (braids, long waves, ponytail), drawn over the body
So any hair can be worn with any outfit, and no combined picture needs to be stored.

Rules
- The pack's pictures are aligned by their face. The woman's no-hat pictures are drawn 7% larger and lower than the hat
  ones, so they are first moved into the hat frame (NOHAT_*), and a no-hat body is stretched in height to end where its
  hat body ends. Then toggling the hat never moves the face or the feet.
- The outfit pictures all wear a bob. Its ends below the chin are erased from the body (and the hole filled) so that a
  short or tied-up hairstyle does not show a bob underneath. The chosen hair brings its own low part.
- One scale for all parts of a sex. Two sizes are made: the small one for scenes (the starter with its hat is TARGET_H
  tall) and a 512px wide one used only for the salon mirror and the start screen.
- Hair dyes: the six game colours are painted over the hair pixels (HSV), eyes, mouth and the leather bag are left alone.
- Output: hashed .webp files in web/assets/webp and web/js/36-sprites.js (generated, do not edit by hand).
"""
from pathlib import Path
import colorsys, hashlib, io, json, re, sys
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
WEBP = ROOT / 'web/assets/webp'
TARGET_H = 294          # the starter with its hat, small tier
LARGE_W = 512
DYES = ['#894c34', '#383346', '#ebb950', '#ea7491', '#a844b1', '#599fac']   # same as dyeColors in 35-salon.js
OUTFITS = ['adventurer', 'chef', 'farmer', 'gardener', 'prince', 'raincoat', 'sailor', 'winter']
# hair index in the game -> name in the pack. The woman keeps her three old styles in the old order.
HAIRS = {'m': ['fluffy', 'bowl', 'curly', 'wavy'], 'f': ['bob', 'longwavy', 'braids', 'ponytail']}
SEX_NAME = {'m': 'boy', 'f': 'girl'}

# man: chin line and eye centres, identical in every picture of his set
BOY = dict(cut=752, fade=14, eyes=((417, 626), (624, 626)), ref=(20.5, 0.61, 0.53))
# woman: same, in the hat frame
GIRL = dict(cut=770, fade=14, eyes=((431, 656), (624, 656)), ref=None)
NOHAT_S, NOHAT_T = 1.070, (351, 505)      # a no-hat picture: face template found at NOHAT_T, 1.07x larger, vs (370,615) with hat
HAT_T = (370, 615)
LOBE_ROWS = (770, 880)                    # the bob's ends below the chin end above row 880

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

def hex_hsv(x):
    h, s, v = colorsys.rgb_to_hsv(*[int(x[i:i + 2], 16) / 255 for i in (1, 3, 5)])
    return h * 360, s, v

def hsv_of(rgba):
    hsv = cv2.cvtColor(rgba[:, :, :3], cv2.COLOR_RGB2HSV_FULL).astype(np.float32)
    return hsv[:, :, 0] * 360 / 255, hsv[:, :, 1] / 255, hsv[:, :, 2] / 255

def brown(rgba):
    h, s, v = hsv_of(rgba)
    return (rgba[:, :, 3] > 128) & (h <= 38) & (s > .42) & (v > .12) & (v < .86)

def without_eyes(m, eyes):
    yy, xx = np.mgrid[:m.shape[0], :m.shape[1]]
    for ex, ey in eyes:                                       # the eyes are the same brown as dark hair
        m &= ((xx - ex) / 46.0) ** 2 + ((yy - ey) / 52.0) ** 2 > 1
    return m

def hair_mask_boy(rgba, ymax=742):
    m = brown(rgba)
    m[ymax:] = False
    m = without_eyes(m, BOY['eyes'])
    lab, n = ndi.label(m)                                   # keep the hair, drop eyes and mouth
    sizes = ndi.sum(m, lab, range(1, n + 1))
    keep = np.zeros(n + 1, bool)
    keep[1:] = sizes > .05 * sizes.max()
    return keep[lab]

def bag_mask(bob):
    """The leather bag and its strap: the brown piece of the bob picture that is not the hair or the boots."""
    m = without_eyes(brown(bob), GIRL['eyes'])
    lab, n = ndi.label(m, structure=np.ones((3, 3)))
    best = None
    for i in range(1, n + 1):
        ys, xs = np.where(lab == i)
        if len(ys) > 8000 and 880 < ys.mean() < 1150 and xs.mean() > 520:
            best = lab == i if best is None or len(ys) > best.sum() else best
    assert best is not None, 'bag not found'
    return ndi.binary_dilation(best, iterations=5)

def hair_mask_girl(rgba, bag, strict=False):
    """All the hair, also below the chin: the biggest brown piece once eyes and bag are taken out.
    strict: only hair-coloured pixels (used to erase the bob from an outfit, so that a tan vest is not taken for hair)."""
    m = without_eyes(brown(rgba), GIRL['eyes']) & ~bag
    h, s, v = hsv_of(rgba)
    if strict:
        m &= (s > .5) & (h >= 12) & (h <= 30)
    # The shadow of the neck and the jaw line are brown too, but they are skin (hue 25+, hair 18-23). Left in the mask they
    # take the dye colour. Under the chin only hair-coloured pixels count; the hair ends at the sides keep their darker edge.
    skin = np.zeros(m.shape, bool)
    skin[735:845, 430:620] = True
    skin[735:790, 390:710] = True
    before = m
    m = m & ~(skin & (h > 24))
    m |= ndi.binary_closing(m, structure=np.ones((5, 5)), iterations=1) & skin & before     # small gaps between hair strands stay hair
    lab, n = ndi.label(m, structure=np.ones((3, 3)))
    sizes = ndi.sum(m, lab, range(1, n + 1))
    return lab == (int(np.argmax(sizes)) + 1)

def dye(rgba, mask, tone, ref):
    if tone == 0:
        return rgba.copy()
    ht, st, vt = hex_hsv(DYES[tone])
    w = cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 1.3)[:, :, None]
    h, s, v = hsv_of(rgba)
    k = vt / ref[2]
    v2 = v * k if k <= 1 else 1 - (1 - v) * (1 - vt) / (1 - ref[2])
    new = np.stack([((ht + (h - ref[0]) * .25) % 360) / 360 * 255, np.clip(s * st / ref[1], 0, 1) * 255,
                    np.clip(v2, 0, 1) * 255], -1).astype(np.uint8)
    rgb = cv2.cvtColor(new, cv2.COLOR_HSV2RGB_FULL).astype(np.float32)
    out = rgba.astype(np.float32)
    out[:, :, :3] = out[:, :, :3] * (1 - w) + rgb * w
    return np.clip(out, 0, 255).astype(np.uint8)

# ------------------------------------------------------------------ the woman's frame
def to_hat_frame(rgba):
    """Move a no-hat picture of the woman into the hat frame (same face place and size)."""
    s, (tx, ty) = NOHAT_S, NOHAT_T
    M = np.float32([[1 / s, 0, HAT_T[0] - tx / s], [0, 1 / s, HAT_T[1] - ty / s]])
    f = rgba.astype(np.float32)
    f[:, :, :3] *= f[:, :, 3:4] / 255
    f = cv2.warpAffine(f, M, (rgba.shape[1], rgba.shape[0]), flags=cv2.INTER_LINEAR)
    a = f[:, :, 3:4]
    f[:, :, :3] = np.where(a > 0, f[:, :, :3] * 255 / np.maximum(a, 1e-3), 0)
    return np.clip(f, 0, 255).astype(np.uint8)

def bottom_of(rgba):
    return int(np.where((rgba[:, :, 3] > 128).any(1))[0].max())

def stretch_to(rgba, cut, bottom):
    """Stretch the rows below the cut so that the feet end at `bottom`. Widths are kept."""
    now = bottom_of(rgba)
    if now == bottom:
        return rgba
    f = rgba.astype(np.float32)
    f[:, :, :3] *= f[:, :, 3:4] / 255
    H, W = rgba.shape[:2]
    ys = np.arange(H, dtype=np.float32)
    src = np.where(ys < cut, ys, cut + (ys - cut) * (now - cut) / (bottom - cut)).astype(np.float32)
    out = cv2.remap(f, np.tile(np.arange(W, dtype=np.float32), (H, 1)), np.tile(src[:, None], (1, W)),
                    cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
    a = out[:, :, 3:4]
    out[:, :, :3] = np.where(a > 0, out[:, :, :3] * 255 / np.maximum(a, 1e-3), 0)
    return np.clip(out, 0, 255).astype(np.uint8)

def lobe_region(bob, bag):
    """Where the bob's ends are: the hair of the starter's bob picture below row 700, a little widened."""
    m = np.ones(bob.shape[:2], bool)
    m[:700] = False
    m[LOBE_ROWS[1]:] = False
    return m

def erase_bob_ends(rgba, bag, region):
    """Remove the bob's ends below the chin from an outfit picture and fill the place with what is behind them:
    the shoulder where there is one, nothing where there is not."""
    cut = GIRL['cut']
    hair = hair_mask_girl(rgba, bag, strict=True) & region
    hole = ndi.binary_dilation(hair, iterations=4)
    body = (rgba[:, :, 3] > 128) & ~ndi.binary_dilation(hair_mask_girl(rgba, bag, strict=True), iterations=2)
    body[:cut] = False
    disk = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (51, 51))
    inside = cv2.morphologyEx(body.astype(np.uint8), cv2.MORPH_CLOSE, disk).astype(bool)   # the shoulder line goes on
    keep = hole & inside
    # colours come from the body only: the hair above and the empty picture around it are not used
    unknown = hole | (ndi.binary_dilation(hole, iterations=14) & (rgba[:, :, 3] <= 128)) | (hair & False)
    mask = (unknown * 255).astype(np.uint8)
    rgb = cv2.inpaint(np.ascontiguousarray(rgba[:, :, :3]), mask, 9, cv2.INPAINT_TELEA)
    out = rgba.copy()
    sel = hole.copy()
    sel[:cut] = False
    out[:, :, :3] = np.where(sel[:, :, None], rgb, out[:, :, :3])
    out[:, :, 3] = np.where(sel, np.where(keep, 255, 0), out[:, :, 3])
    return out

# ------------------------------------------------------------------ both sexes
def load_set(folder, sex):
    """Every picture of one sex, in the frame of the hat pictures: {('hair', i, hat): rgba, ('outfit', name, hat): rgba}"""
    folder, name = Path(folder) / SEX_NAME[sex], SEX_NAME[sex]
    imgs = {}
    for hat in (1, 0):
        tag = 'hat' if hat else 'nohat'
        files = {('hair', i, hat): folder / f'hair/{name}-hair-{n}-{tag}.png' for i, n in enumerate(HAIRS[sex])}
        files.update({('outfit', o, hat): folder / f'outfits/{name}-outfit-{o}-{tag}.png' for o in OUTFITS})
        for k, f in files.items():
            rgba = np.array(Image.open(f).convert('RGBA'))
            imgs[k] = to_hat_frame(rgba) if (sex == 'f' and not hat) else rgba
    return imgs

def starter_hair(sex):
    return 0                      # the pack's first hair of each sex wears the starter outfit and is the starter's own hair

def figure(folder, sex):
    imgs = load_set(folder, sex)
    cfg = BOY if sex == 'm' else GIRL
    cut, fade = cfg['cut'], cfg['fade']
    n_hair = len(HAIRS[sex])
    bodies, ref = {}, cfg['ref']
    bag = {}
    if sex == 'f':
        lobes = {}
        for hat in (0, 1):
            bag[hat] = bag_mask(imgs[('hair', 0, hat)])
            lobes[hat] = lobe_region(imgs[('hair', 0, hat)], bag[hat])
        # hair colour of the woman: the mean of her bob
        h, s, v = hsv_of(imgs[('hair', 0, 1)])
        m = hair_mask_girl(imgs[('hair', 0, 1)], bag[1])
        ref = (float(h[m].mean()), float(s[m].mean()), float(v[m].mean()))
        print('woman hair colour', ref)
    for hat in (0, 1):
        for o in ['starter'] + OUTFITS:
            src = imgs[('hair', starter_hair(sex), hat)] if o == 'starter' else imgs[('outfit', o, hat)]
            if sex == 'f':
                src = erase_bob_ends(src, bag[hat], lobes[hat])
            bodies[(o, hat)] = src
    if sex == 'f':                                           # a no-hat body ends where the same body with a hat ends
        for o in ['starter'] + OUTFITS:
            target = bottom_of(bodies[(o, 1)])
            bodies[(o, 0)] = stretch_to(bodies[(o, 0)], cut, target)
    # one box for everything, so every part has the same size
    boxes = [bbox(b) for b in bodies.values()] + [bbox(imgs[('hair', i, hat)]) for i in range(n_hair) for hat in (0, 1)]
    x0, y0 = max(0, min(b[0] for b in boxes) - 2), max(0, min(b[1] for b in boxes) - 2)
    x1, y1 = min(1024, max(b[2] for b in boxes) + 2), min(1536, max(b[3] for b in boxes) + 2)
    sb = bbox(imgs[('hair', starter_hair(sex), 1)])
    small = TARGET_H / (sb[3] - sb[1])
    tiers = {}
    for name, sc in (('s', small), ('l', LARGE_W / (x1 - x0))):
        W, Hh = round((x1 - x0) * sc), round((y1 - y0) * sc)
        tiers[name] = dict(sc=sc, W=W, H=Hh, cut=round((cut - y0) * sc), fade=max(2, round(fade * sc)))
    parts = {}
    def piece(rgba, tier, rows):
        t = tiers[tier]
        full = resize(rgba[y0:y1, x0:x1], t['W'], t['H'])
        return full[rows[0]:rows[1]]
    masks = {}
    for i in range(n_hair):
        for hat in (0, 1):
            src = imgs[('hair', i, hat)]
            masks[(i, hat)] = hair_mask_boy(src) if sex == 'm' else hair_mask_girl(src, bag[hat])
    for tier, t in tiers.items():
        for (o, hat), src in bodies.items():
            parts[(f'b-{o}-{hat}', tier)] = save_webp(Image.fromarray(piece(src, tier, (t['cut'], t['H']))))
        for i in range(n_hair):
            for hat in (0, 1):
                src, mask = imgs[('hair', i, hat)], masks[(i, hat)]
                for tone in range(6):
                    dyed = dye(src, mask, tone, ref)
                    head = piece(dyed, tier, (0, t['cut'] + t['fade']))
                    ramp = np.ones(head.shape[0], np.float32)
                    ramp[t['cut']:] = np.linspace(1, 0, head.shape[0] - t['cut'], endpoint=False)
                    head[:, :, 3] = (head[:, :, 3].astype(np.float32) * ramp[:, None]).astype(np.uint8)
                    parts[(f'h-{i}-{hat}-{tone}', tier)] = save_webp(Image.fromarray(head))
                    if sex == 'f':                           # the hair that hangs below the chin
                        low = dyed.copy()
                        soft = cv2.GaussianBlur(ndi.binary_dilation(mask, iterations=1).astype(np.float32), (0, 0), .8)
                        low[:, :, 3] = (low[:, :, 3] * soft).astype(np.uint8)
                        low[:cut] = 0
                        part = piece(low, tier, (t['cut'], t['H']))
                        rows = np.where((part[:, :, 3] > 6).any(1))[0]
                        if len(rows):
                            parts[(f'l-{i}-{hat}-{tone}', tier)] = save_webp(Image.fromarray(part[:rows.max() + 3]))
        print(SEX_NAME[sex], 'tier', tier, t)
    keys = sorted({k for k, _ in parts})
    art = {k: [token(parts[(k, 's')]), token(parts[(k, 'l')])] for k in keys}
    box = {k: tiers['s'][k] for k in ('W', 'H', 'cut', 'fade')}
    box.update({'L' + k: tiers['l'][k] for k in ('W', 'H', 'cut', 'fade')})
    return box, art

def write_js(figs):
    (ROOT / 'web/js/36-sprites.js').write_text(
        '// Generated by tools/sprites.py. Do not edit by hand.\n'
        'const figBox=' + json.dumps({s: b for s, (b, _) in figs.items()}, separators=(',', ':')) + '\n'
        'const figArt=' + json.dumps({s: a for s, (_, a) in figs.items()}, separators=(',', ':')) + '\n', encoding='utf8')

def old_parts():
    js = ROOT / 'web/js/36-sprites.js'
    return set(re.findall(r'@@assets/webp/(\w+\.webp)@@', js.read_text(encoding='utf8'))) if js.exists() else set()

if __name__ == '__main__':
    if len(sys.argv) == 3 and sys.argv[1] == 'pack':
        before = old_parts()
        built = {s: figure(sys.argv[2], s) for s in ('m', 'f')}
        write_js(built)
        for name in before - old_parts():                      # parts of an earlier run that this run no longer uses
            (WEBP / name).unlink(missing_ok=True)
    else:
        raise SystemExit(__doc__)
