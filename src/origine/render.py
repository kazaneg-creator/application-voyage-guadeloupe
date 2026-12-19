"""Images de synthèse « style photo » pour chaque activité (rendu procédural, aucune photo réelle)."""
import numpy as np, json, sys, math
from PIL import Image, ImageDraw, ImageFilter

W, H = 960, 360
SS = 2  # suréchantillonnage des masques

def C(h):
    h = h.lstrip('#'); return np.array([int(h[i:i+2], 16) / 255 for i in (0, 2, 4)], np.float32)

def lerp(a, b, t): return a + (b - a) * t
def sstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)

class R:
    def __init__(s, seed): s.g = np.random.default_rng(seed)
    def u(s, a=0., b=1.): return float(s.g.uniform(a, b))
    def i(s, a, b): return int(s.g.integers(a, b))
    def c(s, L): return L[s.i(0, len(L))]

def vnoise(w, h, sx, sy, r):
    gw, gh = max(2, int(w / sx)) + 3, max(2, int(h / sy)) + 3
    a = r.g.random((gh, gw)).astype(np.float32)
    im = Image.fromarray(a, 'F').resize((w + int(2 * sx), h + int(2 * sy)), Image.BICUBIC)
    return np.asarray(im)[int(sy):int(sy) + h, int(sx):int(sx) + w]

def fbm(w, h, s, r, oct=5, ax=1., ay=1.):
    out = np.zeros((h, w), np.float32); amp = 1.; tot = 0.
    for o in range(oct):
        out += amp * vnoise(w, h, max(1.5, s * ax), max(1.5, s * ay), r); tot += amp; amp *= .5; s /= 2
    return out / tot

def fbm1(n, s, r, oct=6):
    return fbm(n, 1, s, r, oct)[0] if False else fbm(n, 4, s, r, oct, 1, 1)[1]

def mask_poly(polys, blur=0):
    m = Image.new('L', (W * SS, H * SS), 0); d = ImageDraw.Draw(m)
    for p in polys: d.polygon([(x * SS, y * SS) for x, y in p], fill=255)
    m = m.resize((W, H), Image.LANCZOS)
    if blur: m = m.filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(m, np.float32) / 255

def mask_draw(fn, blur=0):
    m = Image.new('L', (W * SS, H * SS), 0); d = ImageDraw.Draw(m); fn(d, SS)
    m = m.resize((W, H), Image.LANCZOS)
    if blur: m = m.filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(m, np.float32) / 255

def comp(img, col, m):
    m = m[..., None]; img[:] = img * (1 - m) + (col if np.ndim(col) == 3 else np.broadcast_to(col, img.shape)) * m

def blur_img(img, r):
    im = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))
    return np.asarray(im, np.float32) / 255

def blur_m(m, r):
    return np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255

YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)

# ---------- ciel ----------
TOD = {
 'matin': dict(top='#5d9fd6', hor='#e6eef0', sun='#fff3d6', sea='#2aa9b8'),
 'midi': dict(top='#1f73c2', hor='#bfe3f2', sun='#ffffff', sea='#18a3b5'),
 'dore': dict(top='#3b6ea8', hor='#ffc98a', sun='#ffe0a0', sea='#2b8fa6'),
 'pluie': dict(top='#6c7a86', hor='#b9c3c9', sun='#d8dde0', sea='#4f8790'),
}
def sky(img, t, hy, r, sun=(0.7, 0.25), clouds=0.5):
    T = TOD[t]; k = np.clip(YY / max(hy, 1), 0, 1)[..., None] ** 1.3
    img[:] = lerp(C(T['top']), C(T['hor']), k)
    sx, sy = sun[0] * W, sun[1] * H
    d = np.sqrt((XX - sx) ** 2 + (YY - sy) ** 2)
    if t != 'pluie':
        img += (np.exp(-(d / (W * .22)) ** 2) * (.35 if t == 'dore' else .18))[..., None] * C(T['sun'])
        img += (np.exp(-(d / 18) ** 2) * 1.2)[..., None] * C(T['sun'])
    if clouds > 0:
        n = fbm(W, H, 260, r, 6, 2.2, 1)
        cov = sstep(1 - clouds * .62, 1 - clouds * .62 + .2, n) * sstep(hy * 1.05, hy * .25, YY)
        sh = fbm(W, H, 120, r, 4, 2, 1)
        cc = lerp(C('#ffffff') if t != 'pluie' else C('#c9d0d4'), C('#9aa7b3') if t != 'dore' else C('#d98f6a'), np.clip(sh - .35, 0, 1)[..., None])
        comp(img, cc, cov * .92)
    return T

# ---------- mer (projection en perspective) ----------
TEX = None
def tex(r):
    global TEX
    if TEX is None: TEX = fbm(512, 512, 64, R(7), 6, 2.5, 1)
    return TEX
def plane_coords(hy, k=1.):
    z = 1.0 / np.maximum(YY - hy + 1.5, 1.5)
    u = (XX - W / 2) * z * 9 * k; v = z * 900 * k
    return u, v, z
def sample(T, u, v):
    return T[(v.astype(int)) % 512, (u.astype(int)) % 512]

def sea(img, t, hy, r, shore=None, sunx=.7, near='#3fd0c9', far='#0d5f8a', calm=1.):
    T = TOD[t]; u, v, z = plane_coords(hy)
    tx = tex(r); n = sample(tx, u + r.u(0, 500), v + r.u(0, 500))
    depth = np.clip((YY - hy) / (H - hy), 0, 1)
    base = lerp(lerp(C(T['hor']), C(far), .65), C(far), np.clip(depth * 3, 0, 1)[..., None])
    if shore is not None:
        dn = np.clip((YY - hy) / np.maximum(shore - hy, 1), 0, 1)
        base = lerp(base, C(near), (dn ** 2.2)[..., None])
    col = base * (0.86 + 0.28 * n[..., None] * calm)
    col += (sstep(.62, .8, n) * .12 * calm)[..., None]
    sx = sunx * W
    if t != 'pluie':
        refl = np.exp(-((XX - sx) / (30 + (YY - hy) * .9)) ** 2) * sstep(.5, .75, n) * (1 - depth * .6)
        col += refl[..., None] * C(T['sun']) * (1.1 if t == 'dore' else .8)
    m = (YY >= hy).astype(np.float32)
    comp(img, col, m)
    return n

def sand(img, r, shore, wet=True, colA='#f1dfb3', colB='#d9c08a'):
    g = fbm(W, H, 6, r, 3); big = fbm(W, H, 120, r, 4, 3, 1)
    col = lerp(C(colA), C(colB), (big * .7 + g * .3)[..., None]) * (0.95 + 0.1 * g[..., None])
    m = sstep(shore - .5, shore + 1.5, YY)
    comp(img, col, m)
    if wet:
        band = sstep(shore - 1, shore + 2, YY) * sstep(shore + 22, shore + 4, YY)
        comp(img, C('#b8a274') * .9, band * .45)
        fo = fbm(W, H, 18, r, 4, 3, .6)
        foam = sstep(shore - 6, shore - 1, YY) * sstep(shore + 3, shore, YY) * sstep(.42, .6, fo)
        comp(img, C('#ffffff'), foam * .9)
        foam2 = sstep(shore - 18, shore - 12, YY) * sstep(shore - 6, shore - 10, YY) * sstep(.55, .7, fo)
        comp(img, C('#f4ffff'), foam2 * .6)

def shoreline(r, y, amp=14):
    n = fbm(W, 4, 300, r, 4)[1]
    return y + (n - .5) * amp * 2 + (XX[0] / W - .5) * r.u(-30, 30)

# ---------- relief ----------
def ridge(r, base, amp, s=240, oct=6):
    n = fbm(W, 4, s, r, oct)[1]; return base - amp * (n - .2)

def mountains(img, r, t, layers, hy):
    T = TOD[t]; hz = C(T['hor'])
    for i, (base, amp, haze, col) in enumerate(layers):
        rg = ridge(r, base, amp, 260 - i * 40)
        m = sstep(rg - .8, rg + .8, YY)
        can = fbm(W, H, 10 + i * 3, r, 4)
        c0 = C(col) * (0.72 + 0.5 * can[..., None])
        lit = sstep(rg[None, :] + 40, rg[None, :], YY)[..., None] * .12
        c = lerp(c0 + lit, hz, haze)
        comp(img, c, m)

def palm(img, r, x, y, h, lean=0., fronds=9, dark=0.):
    def draw(d, s):
        cx, cy = x + lean * h * .35, y - h
        pts = []
        for k in range(21):
            t = k / 20; px = x + lean * h * .35 * t ** 1.6 + math.sin(t * 3) * h * .015; py = y - h * t
            pts.append((px, py, (h * .045) * (1 - .45 * t) + 1))
        L = [(p[0] - p[2], p[1]) for p in pts] + [(p[0] + p[2], p[1]) for p in pts[::-1]]
        d.polygon([(a * s, b * s) for a, b in L], fill=255)
        for f in range(fronds):
            ang = -math.pi / 2 + (f / (fronds - 1) - .5) * math.pi * 1.9 + r.u(-.15, .15)
            ln = h * r.u(.42, .6); droop = r.u(.25, .55)
            sp = []
            for k in range(16):
                t = k / 15; a = ang + droop * t * t * (1 if math.cos(ang) >= 0 else -1) * 1.6
                sp.append((cx + math.cos(ang) * ln * t, cy + math.sin(ang) * ln * t + droop * ln * t * t * .9))
            for k in range(1, 16):
                (x0, y0), (x1, y1) = sp[k - 1], sp[k]
                dx, dy = x1 - x0, y1 - y0; L2 = math.hypot(dx, dy) + 1e-6; nx, ny = -dy / L2, dx / L2
                w = h * .12 * math.sin(math.pi * min(1, k / 15 * 1.1)) + 1
                for sgn in (1, -1):
                    tip = (x1 + nx * w * sgn + dx * .6, y1 + ny * w * sgn + h * .02 + dy * .6)
                    d.polygon([(x0 * s, y0 * s), (x1 * s, y1 * s), (tip[0] * s, tip[1] * s)], fill=255)
                d.line([(x0 * s, y0 * s), (x1 * s, y1 * s)], fill=255, width=max(1, int(2 * s)))
        d.ellipse([(cx - h * .04) * s, (cy - h * .03) * s, (cx + h * .04) * s, (cy + h * .05) * s], fill=255)
    m = mask_draw(draw)
    g = fbm(W, H, 8, r, 3)
    col = lerp(C('#2f5a2a'), C('#78a04a'), (g * .8 + .1)[..., None]) * (1 - dark)
    trunk = sstep(y - h * .85, y - h * .8, YY)[..., None]
    col = lerp(col, C('#6b5338') * (1 - dark) * (0.8 + .4 * g[..., None]), trunk)
    comp(img, col, m)

def boat(img, x, y, s, sail=True, col='#ffffff'):
    hull = [(x - 40 * s, y), (x + 44 * s, y), (x + 34 * s, y + 9 * s), (x - 32 * s, y + 9 * s)]
    comp(img, C(col), mask_poly([hull]))
    comp(img, C('#20303a'), mask_poly([[(x - 32 * s, y + 7 * s), (x + 35 * s, y + 7 * s), (x + 34 * s, y + 9 * s), (x - 32 * s, y + 9 * s)]]) * .8)
    if sail:
        comp(img, C('#fbfbf6'), mask_poly([[(x + 2 * s, y - 2 * s), (x + 2 * s, y - 70 * s), (x + 34 * s, y - 4 * s)]]))
        comp(img, C('#e9ece6'), mask_poly([[(x - 1 * s, y - 2 * s), (x - 1 * s, y - 60 * s), (x - 26 * s, y - 4 * s)]]))
    refl = mask_poly([[(x - 36 * s, y + 10 * s), (x + 40 * s, y + 10 * s), (x + 30 * s, y + 26 * s), (x - 28 * s, y + 26 * s)]], 3)
    comp(img, C('#ffffff'), refl * .22)

# ---------- éléments ----------
def waterfall(img, r, x0, x1, y0, y1, pool_y):
    st = fbm(W, H, 40, r, 5, .08, 3)
    band = sstep(x0 - 2, x0 + 3, XX) * sstep(x1 + 2, x1 - 3, XX) * sstep(y0 - 2, y0 + 2, YY) * sstep(y1 + 4, y1 - 2, YY)
    col = lerp(C('#b8d8e0'), C('#ffffff'), sstep(.35, .7, st)[..., None])
    comp(img, col, band * .95)
    mist = np.exp(-(((XX - (x0 + x1) / 2) / ((x1 - x0) * 1.6)) ** 2 + ((YY - y1) / 26) ** 2))
    comp(img, C('#f2f8fa'), mist * .8)
    pm = sstep(pool_y - 30, pool_y - 28, YY) * np.exp(-((XX - (x0 + x1) / 2) / (W * .28)) ** 6)
    n = fbm(W, H, 20, r, 4, 3, 1)
    comp(img, lerp(C('#1b6f6e'), C('#5cc2bd'), n[..., None]), pm * sstep(pool_y + 60, pool_y - 30, YY))

def rocks(img, r, n, ybase, scale=1., col='#5f5a52'):
    for k in range(n):
        x = r.u(-20, W + 20); y = ybase + r.u(-10, 40); w = r.u(30, 90) * scale; h = w * r.u(.4, .7)
        m = mask_draw(lambda d, s: d.ellipse([(x - w) * s, (y - h) * s, (x + w) * s, (y + h * .4) * s], fill=255))
        g = fbm(W, H, 10, r, 4)
        sh = sstep(y + h * .3, y - h, YY)[..., None]
        comp(img, C(col) * (0.6 + .5 * g[..., None]) * (0.75 + .4 * sh), m)

def foliage(img, r, n, ymin, ymax, big=1., hue=0.):
    for k in range(n):
        x = r.u(-40, W + 40); y = r.u(ymin, ymax); L = r.u(40, 110) * big; a = r.u(-2.6, -.5)
        def dr(d, s):
            ex, ey = x + math.cos(a) * L, y + math.sin(a) * L
            nx, ny = -math.sin(a) * L * .32, math.cos(a) * L * .32
            mx, my = (x + ex) / 2, (y + ey) / 2
            d.polygon([(x * s, y * s), ((mx + nx) * s, (my + ny) * s), (ex * s, ey * s), ((mx - nx) * s, (my - ny) * s)], fill=255)
        m = mask_draw(dr)
        g = r.u(.15, .55)
        comp(img, lerp(C('#1f4d22'), C('#7fb54e'), g + hue), m)

def bokeh(img, r, n, cols, ymin, ymax, rmin=6, rmax=26, inten=.8):
    lay = np.zeros_like(img)
    for k in range(n):
        x, y, rr = r.u(0, W), r.u(ymin, ymax), r.u(rmin, rmax)
        m = mask_draw(lambda d, s: d.ellipse([(x - rr) * s, (y - rr) * s, (x + rr) * s, (y + rr) * s], fill=255), 1.2)
        lay += m[..., None] * C(r.c(cols)) * r.u(.4, 1.)
    img += lay * inten

def table(img, r, top, col='#7a4b2a'):
    gr = fbm(W, H, 30, r, 5, 6, .25)
    c = C(col) * (0.7 + 0.55 * gr[..., None]) * (0.85 + 0.25 * sstep(H, top, YY)[..., None])
    comp(img, c, sstep(top - .5, top + .5, YY))
    comp(img, C('#000000'), sstep(top - 1, top + 1, YY) * sstep(top + 14, top + 1, YY) * .25)

def ellipse_m(x, y, a, b, blur=0):
    return mask_draw(lambda d, s: d.ellipse([(x - a) * s, (y - b) * s, (x + a) * s, (y + b) * s], fill=255), blur)

def sphere(img, x, y, rad, col, spec=.6):
    m = ellipse_m(x, y, rad, rad)
    d = np.sqrt((XX - x + rad * .35) ** 2 + (YY - y + rad * .35) ** 2) / rad
    shade = np.clip(1.15 - d * .55, .35, 1.15)[..., None]
    c = C(col) * shade + (np.exp(-(d / .25) ** 2) * spec)[..., None]
    comp(img, c, m)

def plate(img, r, x, y, a):
    comp(img, C('#000000'), ellipse_m(x + 6, y + 10, a * 1.02, a * .3, 6) * .35)
    comp(img, C('#f4f2ee'), ellipse_m(x, y, a, a * .3))
    comp(img, C('#e2ded6'), ellipse_m(x, y + 2, a * .72, a * .2))

def house(img, r, x, base, w, h, wall, shut, roof='#9b3b2b'):
    wl = fbm(W, H, 4, r, 2)
    lines = (np.sin(YY * 1.4) > .82).astype(np.float32) * .12
    m = mask_poly([[(x, base - h), (x + w, base - h), (x + w, base), (x, base)]])
    comp(img, C(wall) * (0.9 + .12 * wl[..., None]) - lines[..., None], m)
    rf = mask_poly([[(x - w * .08, base - h), (x + w * 1.08, base - h), (x + w * .9, base - h - h * .45), (x + w * .1, base - h - h * .45)]])
    cor = (np.sin(XX * 1.2) * .5 + .5)[..., None] * .18
    comp(img, C(roof) * (0.85 + cor), rf)
    comp(img, C('#000000'), mask_poly([[(x, base - h), (x + w, base - h), (x + w, base - h + h * .16), (x, base - h + h * .16)]], 4) * .32)
    nwin = max(2, int(w / 55))
    for k in range(nwin):
        wx = x + w * (k + .5) / nwin - 13; wy = base - h * .78
        comp(img, C('#ffffff'), mask_poly([[(wx - 3, wy - 3), (wx + 29, wy - 3), (wx + 29, wy + h * .5 + 3), (wx - 3, wy + h * .5 + 3)]]))
        lv = (np.sin(YY * 2.2) > 0).astype(np.float32)[..., None] * .1
        comp(img, C(shut) - lv, mask_poly([[(wx, wy), (wx + 26, wy), (wx + 26, wy + h * .5), (wx, wy + h * .5)]]))
    comp(img, C('#ffffff'), mask_poly([[(x - 4, base - h * .22), (x + w + 4, base - h * .22), (x + w + 4, base - h * .19), (x - 4, base - h * .19)]]))
    for k in range(int(w / 18) + 1):
        px = x + k * 18
        comp(img, C('#f6f6f2'), mask_poly([[(px, base - h * .22), (px + 3, base - h * .22), (px + 3, base), (px, base)]]))

def barrel(img, r, x, y, rad, L):
    m = mask_poly([[(x - rad, y - L / 2), (x + rad, y - L / 2), (x + rad, y + L / 2), (x - rad, y + L / 2)]])
    sh = np.clip(1 - np.abs((XX - x) / rad) ** 2 * .6, .3, 1)[..., None]
    st = ((np.sin((XX - x) / rad * 9) > .92) * .25)[..., None]
    g = fbm(W, H, 6, r, 3, .3, 2)
    comp(img, C('#8a5a30') * sh * (0.85 + .3 * g[..., None]) - st, m)
    for hy in (y - L * .32, y + L * .32):
        comp(img, C('#3a3a3a') * sh, mask_poly([[(x - rad, hy - 3), (x + rad, hy - 3), (x + rad, hy + 3), (x - rad, hy + 3)]]))

def grade(img, r, warm=0.03, vig=.35, grain=.035, contrast=1.06):
    img[:] = np.clip((img - .5) * contrast + .5, 0, 1.4)
    img[..., 0] += warm; img[..., 2] -= warm * .6
    d = np.sqrt(((XX - W / 2) / (W * .62)) ** 2 + ((YY - H / 2) / (H * .9)) ** 2)
    img *= (1 - vig * sstep(.55, 1.25, d))[..., None]
    img += (r.g.normal(0, grain, (H, W, 1))).astype(np.float32)
    img[:] = 1 - np.exp(-np.clip(img, 0, None) * 1.25)   # tonemapping doux
    img[:] /= (1 - math.exp(-1.25))

# ---------- végétation v2 ----------
def _rgb(c, k=1.):
    c = C(c) * k; return tuple(int(max(0, min(1, v)) * 255) for v in c)

def foliage(img, r, n, ymin, ymax, big=1., hue=0., blur=None, avoid=None):
    lay = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    greens = ['#1f4a22', '#2a5e2a', '#356f30', '#3f7d36', '#4f8a3a', '#5c9a44']
    if big < 1.2:   # cimes d'arbres : cercles ombrés, du fond vers l'avant
        items = sorted([(r.u(ymin, ymax), r.u(-30, W + 30), r.u(5, 13) * big) for _ in range(int(n * 7))])
        if avoid: items = [it for it in items if not (avoid[0] - 8 < it[1] < avoid[1] + 8)]
        for y, x, rr in items:
            dp = (y - ymin) / max(1, ymax - ymin); rr *= .45 + .9 * dp
            g0 = C(r.c(greens)); g = '#%02x%02x%02x' % tuple(int(v * 255) for v in lerp(g0, C('#9fbfa0'), (1 - dp) * .55)); s = SS
            for k, (dx, dy, f, sc) in enumerate(((0, 0, .7, 1.), (-.15, -.2, 1., .8), (-.3, -.38, 1.25, .45))):
                R_ = rr * sc
                d.ellipse([(x + dx * rr - R_) * s, (y + dy * rr - R_) * s, (x + dx * rr + R_) * s, (y + dy * rr + R_) * s], fill=_rgb(g, f) + (255,))
    else:           # grandes feuilles au premier plan
        for _ in range(n):
            x, y = r.u(-60, W + 60), r.u(ymin, ymax); L = r.u(70, 150) * big / 2; a = r.u(-2.8, -.35); wd = r.u(.22, .34)
            ex, ey = x + math.cos(a) * L, y + math.sin(a) * L
            nx, ny = -math.sin(a) * L * wd, math.cos(a) * L * wd
            pts = []
            for k in range(13):
                t = k / 12; b = math.sin(math.pi * t)
                pts.append((x + (ex - x) * t + nx * b, y + (ey - y) * t + ny * b + L * .12 * t * t))
            for k in range(12, -1, -1):
                t = k / 12; b = math.sin(math.pi * t)
                pts.append((x + (ex - x) * t - nx * b, y + (ey - y) * t - ny * b + L * .12 * t * t))
            g = r.c(greens[2:]); s = SS
            d.polygon([(px * s, py * s) for px, py in pts], fill=_rgb(g, r.u(.75, 1.15)) + (255,))
            d.line([(x * s, y * s)] + [((x + (ex - x) * t) * s, (y + (ey - y) * t + L * .12 * t * t) * s) for t in (.5, 1.)], fill=_rgb(g, .6) + (255,), width=max(1, int(2 * s)))
    lay = lay.resize((W, H), Image.LANCZOS)
    if blur is None: blur = 0 if big < 1.2 else 2.5
    if blur: lay = lay.filter(ImageFilter.GaussianBlur(blur))
    a = np.asarray(lay, np.float32) / 255
    tx = fbm(W, H, 3, r, 2)
    col = a[..., :3] * (0.85 + .3 * tx[..., None])
    col = col + hue * .2
    comp(img, col, a[..., 3])
