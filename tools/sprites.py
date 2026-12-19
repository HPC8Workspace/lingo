"""Character art pipeline (V0.19). Python 3.10+, needs Pillow, numpy, scipy and opencv-python.

  python3 tools/sprites.py pack DIR       build the woman's and the man's parts from the owner's art pack
                                          (DIR holds girl/ and boy/, each with hair/ and outfits/, 1024x1536 PNG)

A character on screen is put together at run time from parts (web/js/35-salon.js, figurePicture):
  body  = the outfit picture below the chin   (outfit x hat)
  head  = the hair picture above the chin     (hair x hat x 6 dyes), faded out just below the chin
  low   = woman only: the hair that hangs below the chin (braids, long waves, ponytail), drawn over the body
So any hair can be worn with any outfit, and no combined picture needs to be stored.

Rules
- Pack v2: every picture is scaled by its boots (290 px wide), so heads differ a little in size and place from picture to
  picture. Each picture is registered to the starter hair with the hat by its face (register(), ORB + ECC), faint alpha
  below 16 is cleared, and a no-hat body is stretched in height to end where its hat body ends. Then toggling the hat or
  changing hair never moves the face, and parts never show a seam at the chin.
- The outfit pictures all wear a bob. Its ends below the chin are erased from the body (and the hole filled) so that a
  short or tied-up hairstyle does not show a bob underneath. The chosen hair brings its own low part.
- One scale for all parts of a sex. Two sizes are made: the small one for scenes (one boot is 66 px wide: SMALL_SC) and a 512px wide one used only for the salon mirror and the start screen.
- Hair dyes: the six game colours are painted over the hair pixels (HSV), eyes, mouth and the leather bag are left alone.
- Output: hashed .webp files in web/assets/webp and web/js/36-sprites.js (generated, do not edit by hand).
"""
from pathlib import Path
import colorsys, hashlib, io, json, os, re, sys
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
WEBP = ROOT / 'web/assets/webp'
LARGE_W = 512
DYES = ['#894c34', '#383346', '#ebb950', '#ea7491', '#a844b1', '#599fac']   # same as dyeColors in 35-salon.js
OUTFITS = ['adventurer', 'chef', 'farmer', 'gardener', 'prince', 'raincoat', 'sailor', 'winter']
# hair index in the game -> name in the pack. The woman keeps her three old styles in the old order.
HAIRS = {'m': ['fluffy', 'bowl', 'curly', 'wavy'], 'f': ['bob', 'longwavy', 'braids', 'ponytail']}
SEX_NAME = {'m': 'boy', 'f': 'girl'}

# V0.19 art pack v2 (cleaned, every picture scaled to the same boot width). The frame of each sex is its starter hair
# with the hat (hair 0, hat). Every other picture is registered to it (register()) before anything is cut.
# man: chin line and eye centres, in that frame
BOY = dict(cut=812, fade=13, eyes=((423, 695), (616, 695)), eye_ax=(43, 48), ref=(20.5, 0.61, 0.53), face=(400, 650, 660, 820))
# woman: same
GIRL = dict(cut=872, fade=15, eyes=((425, 750), (631, 750)), eye_ax=(49, 55), ref=None, face=(400, 710, 660, 880))
LOBE_ROWS = (872, 989)                    # the bob's ends below the chin end above row 989
ALPHA_MIN = 16                            # alpha below this is noise: it is not counted and it is cleared
ISLAND_MIN = 150                          # a loose piece of the picture smaller than this (px) is a speck
PAD = 200                                 # empty rows added on top and below the frame: a picture may be moved out of it
FOOT_W = 290                              # boot width of every picture of the pack, in pack pixels: the scale reference
SMALL_SC = 0.2284                         # small tier: pack pixels -> game pixels (one boot is 66 px wide)

def save_webp(img, q=86):
    buf = io.BytesIO()
    img.save(buf, 'WEBP', quality=q, alpha_quality=92, method=6)
    data = buf.getvalue()
    name = hashlib.sha1(data).hexdigest()[:16] + '.webp'
    (WEBP / name).write_bytes(data)
    return name

def token(name):
    return f'@@assets/webp/{name}@@'

def bbox(rgba, thr=ALPHA_MIN - 1):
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

def without_eyes(m, cfg):
    yy, xx = np.mgrid[:m.shape[0], :m.shape[1]]
    ax, ay = cfg['eye_ax']
    for ex, ey in cfg['eyes']:                                # the eyes are the same brown as dark hair
        m &= ((xx - ex) / ax) ** 2 + ((yy - ey) / ay) ** 2 > 1
    return m

def shadow_of(rgba, m, row0, iters=4):
    """Hair has a dark shadow line where it meets the ear, the neck or the other hair. It is too dark to count as 'brown'
    (v <= .12), so it did not take the dye and stayed black beside the ears. Dark pixels next to the hair, below the eyes,
    are hair too."""
    h, s, v = hsv_of(rgba)
    dark = (rgba[:, :, 3] > 128) & (v <= .34) & ~((h > 24) & (s < .45))
    dark[:row0] = False
    near = ndi.binary_dilation(m, iterations=iters)
    return m | (dark & near)

def hair_mask_boy(rgba, ymax=803):
    h, s, v = hsv_of(rgba)
    m = brown(rgba)
    below = m & (h <= 24) & (s > .5)                        # the tufts under the ears: hair hue only, the neck is skin hue
    below[:ymax] = False
    below[ymax + 90:] = False
    below[:, 430:610] = False
    m[ymax:] = False
    m |= below
    m = without_eyes(m, BOY)
    lab, n = ndi.label(m)                                   # keep the hair, drop eyes and mouth
    sizes = ndi.sum(m, lab, range(1, n + 1))
    keep = np.zeros(n + 1, bool)
    keep[1:] = sizes > .05 * sizes.max()
    cy, cx = np.array(ndi.center_of_mass(m, lab, range(1, n + 1))).T
    beside = (sizes >= 40) & (cy > 740) & ((cx < 430) | (cx > 610))    # the small curls beside the ears are hair too
    keep[1:] |= beside
    return shadow_of(rgba, keep[lab], 740)

def bag_mask(bob):
    """The leather bag and its strap: the brown piece of the bob picture that is not the hair or the boots."""
    m = without_eyes(brown(bob), GIRL)
    lab, n = ndi.label(m, structure=np.ones((3, 3)))
    best = None
    for i in range(1, n + 1):
        ys, xs = np.where(lab == i)
        if len(ys) > 9000 and 990 < ys.mean() < 1280 and xs.mean() > 520:
            best = lab == i if best is None or len(ys) > best.sum() else best
    assert best is not None, 'bag not found'
    return ndi.binary_dilation(best, iterations=5)

def hair_mask_girl(rgba, bag, strict=False):
    """All the hair, also below the chin: the biggest brown piece once eyes and bag are taken out.
    strict: only hair-coloured pixels (used to erase the bob from an outfit, so that a tan vest is not taken for hair)."""
    m = without_eyes(brown(rgba), GIRL) & ~bag
    h, s, v = hsv_of(rgba)
    if strict:
        m &= (s > .5) & (h >= 12) & (h <= 30)
    # The shadow of the neck and the jaw line are brown too, but they are skin (hue 25+, hair 18-23). Left in the mask they
    # take the dye colour. Under the chin only hair-coloured pixels count; the hair ends at the sides keep their darker edge.
    skin = np.zeros(m.shape, bool)
    skin[835:952, 424:627] = True
    skin[835:893, 381:722] = True
    before = m
    m = m & ~(skin & (h > 24))
    m |= ndi.binary_closing(m, structure=np.ones((5, 5)), iterations=1) & skin & before     # small gaps between hair strands stay hair
    lab, n = ndi.label(m, structure=np.ones((3, 3)))
    sizes = ndi.sum(m, lab, range(1, n + 1))
    m = lab == (int(np.argmax(sizes)) + 1)
    return m if strict else shadow_of(rgba, m, 800, iters=6)

def dye(rgba, mask, tone, ref):
    if tone == 0:
        return rgba.copy()
    ht, st, vt = hex_hsv(DYES[tone])
    h0, _, _ = hsv_of(rgba)
    edge = ndi.binary_dilation(mask, iterations=1) & (h0 <= 30)             # the edge pixel of the hair is still hair
    soft = cv2.GaussianBlur((mask | edge).astype(np.float32), (0, 0), .8)
    w = np.where(mask | edge, np.maximum(soft, .9), soft * .2)[:, :, None]  # full dye on the hair, almost none on the skin
    h, s, v = hsv_of(rgba)
    k = vt / ref[2]
    v2 = v * k if k <= 1 else 1 - (1 - v) * (1 - vt) / (1 - ref[2])
    new = np.stack([((ht + (h - ref[0]) * .25) % 360) / 360 * 255, np.clip(s * st / ref[1], 0, 1) * 255,
                    np.clip(v2, 0, 1) * 255], -1).astype(np.uint8)
    rgb = cv2.cvtColor(new, cv2.COLOR_HSV2RGB_FULL).astype(np.float32)
    out = rgba.astype(np.float32)
    out[:, :, :3] = out[:, :, :3] * (1 - w) + rgb * w
    return np.clip(out, 0, 255).astype(np.uint8)

# ------------------------------------------------------------------ registration
def _gray(rgba):
    a = rgba[:, :, 3:4] / 255.
    return cv2.cvtColor((rgba[:, :, :3] * a + 128 * (1 - a)).astype(np.uint8), cv2.COLOR_RGB2GRAY)

def _invert(M):
    return np.linalg.inv(np.vstack([M, [0, 0, 1]]))[:2].astype(np.float32)

def _warp(rgba, W, shape):
    """W maps frame coordinates to picture coordinates (cv2 WARP_INVERSE_MAP)."""
    f = rgba.astype(np.float32)
    f[:, :, :3] *= f[:, :, 3:4] / 255
    f = cv2.warpAffine(f, W, (shape[1], shape[0]), flags=cv2.INTER_CUBIC + cv2.WARP_INVERSE_MAP)
    a = f[:, :, 3:4]
    f[:, :, :3] = np.where(a > 0, f[:, :, :3] * 255 / np.maximum(a, 1e-3), 0)
    return np.clip(f, 0, 255).astype(np.uint8)

def register(ref, img, face):
    """The affine map from the frame of `ref` to `img`, found on the face (eyes, nose, mouth), which is the same in every
    picture of a sex. The pack has every picture scaled by its boots, so heads differ a little in size and place."""
    x0, y0, x1, y1 = face
    mk = np.zeros(ref.shape[:2], np.uint8)
    mk[y0:y1, x0:x1] = 255
    a, b = _gray(ref), _gray(img)
    inits = [np.eye(2, 3, dtype=np.float32)]
    orb = cv2.ORB_create(4000)
    k1, d1 = orb.detectAndCompute(a, mk)
    k2, d2 = orb.detectAndCompute(b, mk)
    if d1 is not None and d2 is not None:
        m = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True).match(d1, d2)
        if len(m) >= 8:
            M, _ = cv2.estimateAffinePartial2D(np.float32([k2[q.trainIdx].pt for q in m]), np.float32([k1[q.queryIdx].pt for q in m]),
                                               ransacReprojThreshold=2)
            if M is not None:
                inits.insert(0, _invert(M))
    tpl = a[y0:y1, x0:x1]                                                  # a template search over scale, if ORB failed
    best_t = (-1, None)
    for sc in np.arange(.88, 1.14, .02):
        r = cv2.resize(b, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA)
        res = cv2.matchTemplate(r, tpl, cv2.TM_CCOEFF_NORMED)
        _, mx, _, loc = cv2.minMaxLoc(res)
        if mx > best_t[0]:
            best_t = (mx, (sc, loc))
    sc, (lx, ly) = best_t[1]
    inits.append(np.float32([[1 / sc, 0, (lx - x0) / sc], [0, 1 / sc, (ly - y0) / sc]]))
    best = None
    cands = []
    for init in inits:
        cands.append(init.copy())                                          # the start itself is a candidate too
        try:
            cc, W = cv2.findTransformECC(a.astype(np.float32), b.astype(np.float32), init.copy(), cv2.MOTION_AFFINE,
                                         (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 300, 1e-7), mk, 5)
            cands.append(W)
        except cv2.error:
            pass
    for W in cands:
        w = _gray(_warp(img, W, ref.shape))
        res = float(np.abs(w[y0:y1, x0:x1].astype(int) - a[y0:y1, x0:x1].astype(int)).mean())
        if best is None or res < best[0]:
            best = (res, W, 0)
    assert best is not None and best[0] < 9, ('registration failed', best and best[0])
    return best[1], best[0]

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
    """Where the bob's ends are: the hair of the starter's bob picture below row 797."""
    m = np.ones(bob.shape[:2], bool)
    m[:797] = False
    m[LOBE_ROWS[1]:] = False
    return m

def tufts_boy(rgba, strict=True):
    """The man's hair that hangs below the chin line, beside the neck (under the ears): hair hue only, outside the jaw."""
    h, s, v = hsv_of(rgba)
    m = brown(rgba) & (h <= 24) & (s > .5)
    m[:BOY['cut'] - 9] = False
    m[BOY['cut'] + 91:] = False
    m[:, 430:610] = False
    return m

def erase_hair_ends(rgba, strict_hair, region, cut):
    """Remove the hair that hangs below the chin from an outfit picture (the woman's bob ends, the man's tufts under the
    ears) and fill the place with what is behind it: the shoulder where there is one, nothing where there is not.
    strict_hair(rgba) is the mask of the hair-coloured pixels."""
    hair = shadow_of(rgba, strict_hair(rgba) & region, cut, 3) & region   # with its dark shadow line
    hole = ndi.binary_dilation(hair, iterations=4)
    body = (rgba[:, :, 3] > 128) & ~ndi.binary_dilation(strict_hair(rgba), iterations=2)
    body[:cut] = False
    disk = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (51, 51))
    inside = cv2.morphologyEx(body.astype(np.uint8), cv2.MORPH_CLOSE, disk).astype(bool)   # the shoulder line goes on
    keep = hole & inside
    # colours come from the body only: the hair above and the empty picture around it are not used
    unknown = hole | (ndi.binary_dilation(hole, iterations=14) & (rgba[:, :, 3] <= 128))
    mask = (unknown * 255).astype(np.uint8)
    rgb = cv2.inpaint(np.ascontiguousarray(rgba[:, :, :3]), mask, 9, cv2.INPAINT_TELEA)
    out = rgba.copy()
    sel = hole.copy()
    sel[:cut] = False
    out[:, :, :3] = np.where(sel[:, :, None], rgb, out[:, :, :3])
    out[:, :, 3] = np.where(sel, np.where(keep, 255, 0), out[:, :, 3])
    return out

# ------------------------------------------------------------------ both sexes
REG_CACHE = json.loads(Path(os.environ['SPRITES_CACHE']).read_text()) if os.environ.get('SPRITES_CACHE') and Path(os.environ['SPRITES_CACHE']).exists() else {}

def load_set(folder, sex):
    """Every picture of one sex, cleaned (alpha below ALPHA_MIN cleared) and registered to the frame of the starter hair with
    the hat: {('hair', i, hat): rgba, ('outfit', name, hat): rgba}"""
    folder, name = Path(folder) / SEX_NAME[sex], SEX_NAME[sex]
    cfg = BOY if sex == 'm' else GIRL
    imgs, raw = {}, {}
    for hat in (1, 0):
        tag = 'hat' if hat else 'nohat'
        files = {('hair', i, hat): folder / f'hair/{name}-hair-{n}-{tag}.png' for i, n in enumerate(HAIRS[sex])}
        files.update({('outfit', o, hat): folder / f'outfits/{name}-outfit-{o}-{tag}.png' for o in OUTFITS})
        for k, f in files.items():
            raw[k] = clean_alpha(np.array(Image.open(f).convert('RGBA')))
    ref = raw[('hair', 0, 1)]
    for k, rgba in raw.items():
        if k == ('hair', 0, 1):
            imgs[k] = np.pad(rgba, ((PAD, PAD), (0, 0), (0, 0)))
            continue
        ck = f'{sex}-{k[0]}-{k[1]}-{k[2]}'
        if ck in REG_CACHE:                                           # SPRITES_CACHE=file keeps the (slow) result between runs
            W, res = np.array(REG_CACHE[ck][0], np.float32), REG_CACHE[ck][1]
        else:
            W, res = register(ref, rgba, cfg['face'])
            REG_CACHE[ck] = [W.tolist(), res]
            if os.environ.get('SPRITES_CACHE'):
                Path(os.environ['SPRITES_CACHE']).write_text(json.dumps(REG_CACHE))
        Wp = W.copy()
        Wp[:, 2] -= W[:, 1] * PAD                                    # the frame starts PAD rows higher
        out = clean_alpha(_warp(rgba, Wp, (ref.shape[0] + 2 * PAD, ref.shape[1])))
        lost = 1 - out[:, :, 3].astype(np.float64).sum() * abs(np.linalg.det(W[:, :2])) / max(1, rgba[:, :, 3].astype(np.float64).sum())
        assert lost < .002, ('part of the picture is moved out of the frame', k, lost)
        print('  registered', SEX_NAME[sex], k, 'scale %.3f' % np.sqrt(abs(np.linalg.det(W[:, :2]))), 'shift', np.round(W[:, 2]), 'residual %.1f' % res)
        imgs[k] = out
    return imgs

def clean_alpha(rgba):
    """The pack still has faint specks (alpha 1..15). They are not part of the picture: clear them, so that trimming and
    measuring never see them."""
    out = rgba.copy()
    out[out[:, :, 3] < ALPHA_MIN] = 0
    lab, n = ndi.label(out[:, :, 3] > 0, structure=np.ones((3, 3)))     # and small loose specks of the picture itself
    if n:
        sizes = ndi.sum(out[:, :, 3] > 0, lab, range(1, n + 1))
        small = np.concatenate([[False], sizes < ISLAND_MIN])
        out[small[lab]] = 0
    return out

def starter_hair(sex):
    return 0                      # the pack's first hair of each sex wears the starter outfit and is the starter's own hair

def figure(folder, sex):
    imgs = load_set(folder, sex)
    cfg = BOY if sex == 'm' else GIRL
    cut, fade = cfg['cut'] + PAD, cfg['fade']
    un = lambda rgba: rgba[PAD:-PAD]                              # the frame without the padding: constants are in it
    up = lambda m: np.pad(m, ((PAD, PAD), (0, 0)))
    n_hair = len(HAIRS[sex])
    bodies, ref = {}, cfg['ref']
    bag = {}
    if sex == 'f':
        lobes = {}
        for hat in (0, 1):
            bag[hat] = bag_mask(un(imgs[('hair', 0, hat)]))
            lobes[hat] = lobe_region(un(imgs[('hair', 0, hat)]), bag[hat])
        # hair colour of the woman: the mean of her bob
        h, s, v = hsv_of(un(imgs[('hair', 0, 1)]))
        m = hair_mask_girl(un(imgs[('hair', 0, 1)]), bag[1])
        ref = (float(h[m].mean()), float(s[m].mean()), float(v[m].mean()))
        print('woman hair colour', ref)
    for hat in (0, 1):
        for o in ['starter'] + OUTFITS:
            src = imgs[('hair', starter_hair(sex), hat)] if o == 'starter' else imgs[('outfit', o, hat)]
            if sex == 'f':
                strict = lambda a, bg=bag[hat]: hair_mask_girl(a, bg, strict=True)
                src = np.pad(erase_hair_ends(un(src), strict, lobes[hat], GIRL['cut']), ((PAD, PAD), (0, 0), (0, 0)))
            else:
                reg = np.ones(un(src).shape[:2], bool)
                src = np.pad(erase_hair_ends(un(src), tufts_boy, reg, BOY['cut']), ((PAD, PAD), (0, 0), (0, 0)))
            bodies[(o, hat)] = src
    # Every picture of the pack has its boots at the same place and width, but the heads are not drawn at the same height, so
    # after the faces are registered the feet end at different rows. Every body is stretched (below the chin only) so that
    # all feet end where the starter's end: the feet of the player never move when the outfit or the hat is changed.
    target = bottom_of(bodies[('starter', 1)])
    for key in list(bodies):
        now = bottom_of(bodies[key])
        k = (target - cut) / (now - cut)
        assert .86 < k < 1.16, ('body is stretched too much', key, k)
        print('  body', SEX_NAME[sex], key, 'vertical stretch %.3f' % k)
        bodies[key] = stretch_to(bodies[key], cut, target)
    # one box for everything, so every part has the same size
    boxes = [bbox(b) for b in bodies.values()] + [bbox(imgs[('hair', i, hat)]) for i in range(n_hair) for hat in (0, 1)]
    x0, y0 = max(0, min(b[0] for b in boxes) - 2), max(0, min(b[1] for b in boxes) - 2)
    x1, y1 = min(1024, max(b[2] for b in boxes) + 2), min(1536 + 2 * PAD, max(b[3] for b in boxes) + 2)
    small = SMALL_SC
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
            masks[(i, hat)] = up(hair_mask_boy(un(src)) if sex == 'm' else hair_mask_girl(un(src), bag[hat]))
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
                    if True:                                 # the hair that hangs below the chin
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
