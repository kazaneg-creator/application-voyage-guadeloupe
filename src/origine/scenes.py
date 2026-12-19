import sys, json, math
sys.path.insert(0, '/tmp/claude-0/s/121878052145/scratchpad')
from render import *

def beach(img, r, t='midi', islet=False, boats=0, palms=2, shore_y=None, hy=None):
    hy = hy or r.u(120, 150); sunx = r.u(.15, .85)
    sky(img, t, hy, r, (sunx, r.u(.12, .3) if t != 'dore' else hy / H - .05), r.u(.45, .8))
    if r.u() < .5: mountains(img, r, t, [(hy + 2, r.u(15, 40), .55, '#3f7a45')], hy)
    sh = shore_y or r.u(240, 290); shl = shoreline(r, sh)
    sea(img, t, hy, r, shore=sh, sunx=sunx)
    if islet:
        ix = r.u(.3, .7) * W; iy = hy + r.u(10, 22)
        comp(img, C('#efe0b5'), ellipse_m(ix, iy, r.u(60, 110), 6))
        for k in range(3): palm(img, r, ix + r.u(-50, 50), iy, r.u(30, 45), r.u(-.3, .3))
    for k in range(boats): boat(img, r.u(.1, .9) * W, hy + r.u(14, 60), r.u(.35, .8))
    shm = (YY >= shl[None, :])
    tmp = img.copy(); sand(tmp, r, sh); img[shm] = tmp[shm]
    sand_wet_fix = None
    for k in range(palms):
        side = k % 2; x = r.u(10, 220) if side == 0 else r.u(740, 950)
        palm(img, r, x, H + 10, r.u(220, 330), (.45 if side == 0 else -.45) * r.u(.5, 1.2))

def underwater(img, r):
    k = (YY / H)[..., None]
    img[:] = lerp(C('#3fc2d8'), C('#06345a'), k ** .8)
    n = fbm(W, H, 50, r, 5)
    ca = np.abs(np.sin(n * 22)) ; caus = sstep(.92, 1, 1 - ca) * sstep(H * .9, 0, YY)
    img += (caus * .35)[..., None] * C('#dff9ff')
    for j in range(6):
        x0 = r.u(0, W); rays = mask_poly([[(x0, 0), (x0 + 50, 0), (x0 - 120 + 60, H), (x0 - 200, H)]], 18)
        img += (rays * sstep(H, 0, YY) * .12)[..., None]
    sb = H - r.u(60, 90); u, v, z = plane_coords(sb - 40)
    sd = sample(tex(r), u, v); mb = sstep(sb - 4, sb + 4, YY + (fbm(W, H, 80, r, 3) - .5) * 30)
    comp(img, lerp(C('#3a8f9a'), C('#c9c29a'), (sd * .6 + sstep(sb, H, YY) * .5)[..., None]), mb)
    for j in range(r.i(6, 10)):
        x = r.u(0, W); y = sb + r.u(-10, 40); col = r.c(['#e2634b', '#f0a23a', '#c74a8a', '#d9c55a', '#7a5ac9'])
        for b in range(r.i(4, 9)):
            sphere(img, x + r.u(-30, 30), y - r.u(0, 40), r.u(6, 16), col, .15)
        if r.u() < .5:
            m = mask_draw(lambda d, s: [d.line([(x * s, y * s), ((x + r.u(-30, 30)) * s, (y - r.u(30, 70)) * s)], fill=255, width=int(4 * s)) for _ in range(5)])
            comp(img, C(col) * .8, m)
    for j in range(r.i(8, 16)):
        x, y, s = r.u(0, W), r.u(40, sb - 20), r.u(5, 12); col = r.c(['#f7d23a', '#2a6fd6', '#f28a2a', '#e8e8e8', '#4ac0e0'])
        m = mask_poly([[(x - s * 1.6, y), (x, y - s * .8), (x + s * 1.2, y), (x, y + s * .8)], [(x + s, y), (x + s * 2, y - s * .7), (x + s * 2, y + s * .7)]], 0 if s > 8 else 1)
        comp(img, C(col), m)
    pts = r.g.random((60, 3))
    for x, y, s in pts:
        comp(img, C('#ffffff'), ellipse_m(x * W, y * H * .9, 1 + s * 1.5, 1 + s * 1.5, 1) * .4)
    img[:] = lerp(img, C('#0a4f72'), (sstep(0, W, np.abs(XX - W / 2) * 2) * .25)[..., None])

def rainforest_bg(img, r, t='midi', hy=None):
    hy = hy or r.u(90, 130)
    sky(img, t, hy, r, (r.u(.2, .8), .15), r.u(.3, .7))
    mountains(img, r, t, [(hy + 10, 60, .55, '#4b8a52'), (hy + 60, 70, .3, '#2f6e3a'), (hy + 130, 60, .12, '#245c2e')], hy)
    return hy

def waterfall_scene(img, r, t='midi'):
    hy = rainforest_bg(img, r, t, r.u(40, 70))
    x0 = r.u(.35, .55) * W; w = r.u(28, 60); y0 = r.u(60, 110)
    cliff = mask_poly([[(x0 - 160, y0 - 10), (x0 + w + 160, y0 - 14), (x0 + w + 230, H), (x0 - 230, H)]])
    g = fbm(W, H, 14, r, 5)
    comp(img, lerp(C('#2a3a2c'), C('#4f6a46'), g[..., None]), cliff)
    foliage(img, r, 60, y0 + 5, H * .8, 1.0, avoid=(x0, x0 + w))
    waterfall(img, r, x0, x0 + w, y0, H - r.u(70, 90), H - 40)
    rocks(img, r, 7, H - 20, .8, '#55524a')
    foliage(img, r, 30, H * .7, H + 30, 1.6, -.05)

def volcano(img, r, t='matin'):
    hy = 210; sky(img, t, hy, r, (.8, .2), .35)
    x = W * r.u(.42, .55); top = 70
    pk = [(x - 380, hy + 60)]
    for k in range(25):
        tt = k / 24; pk.append((x - 380 + 760 * tt, hy + 60 - (hy + 60 - top) * math.exp(-((tt - .5) / .22) ** 2) + r.u(-5, 5)))
    pk += [(x + 380, H), (x - 380, H)]
    m = mask_poly([pk]); g = fbm(W, H, 16, r, 5)
    veg = sstep(top + 80, top + 150, YY)[..., None]
    comp(img, lerp(lerp(C('#6d6358'), C('#a3998a'), g[..., None]), C('#3b6b3b') * (0.7 + .5 * g[..., None]), veg), m)
    pl = fbm(W, H, 40, r, 5) * np.exp(-((XX - x - (top - YY) * .6) / (40 + (top - YY) * .9)) ** 2) * sstep(top + 10, top - 120, YY)
    comp(img, C('#f4f4f2'), np.clip(pl * 1.6, 0, .9))
    foliage(img, r, 50, H * .7, H + 10, 1.0)
    foliage(img, r, 16, H * .9, H + 40, 1.4)

def peak(img, r, t='midi'):
    hy = 200; sky(img, t, hy, r, (.25, .2), .4)
    sea(img, t, hy, r, sunx=.25)
    for k in range(3):
        cx = r.u(.1, .9) * W; comp(img, C('#3f7a45'), ellipse_m(cx, hy + 18 + k * 8, r.u(50, 120), r.u(6, 14)))
    x = W * .58; pk = [(x - 360, H)]
    for k in range(25):
        tt = k / 24; pk.append((x - 360 + 720 * tt, H - (H - 60) * math.exp(-((tt - .5) / .2) ** 2) + r.u(-4, 4)))
    pk.append((x + 360, H)); g = fbm(W, H, 9, r, 5)
    comp(img, C('#3c7a42') * (0.65 + .55 * g[..., None]), mask_poly([pk]))
    comp(img, C('#d9d6cf'), mask_poly([[(x - 6, 50), (x + 6, 50), (x + 6, 66), (x - 6, 66)]]))
    foliage(img, r, 20, H * .8, H + 40, 1.3)

def river(img, r, t='midi', pool=False):
    hy = rainforest_bg(img, r, t, r.u(40, 70))
    foliage(img, r, 80, 95, H * .6, 1.0)
    wy = H * .58
    w = sstep(wy - 2, wy + 2, YY)
    n = fbm(W, H, 30, r, 5, 3, .5)
    comp(img, lerp(C('#1c6b6a'), C('#79d2c9') if pool else C('#6fb8b0'), n[..., None]) * (0.9 + .2 * sstep(wy, H, YY)[..., None]), w)
    comp(img, C('#ffffff'), w * sstep(.68, .8, n) * .5)
    rocks(img, r, 10, H - 30, 1.1, '#6a655a'); rocks(img, r, 5, wy + 10, .7, '#5d584f')
    if pool: waterfall(img, r, W * .45, W * .5, 30, wy + 4, wy + 30)

def mangrove(img, r, t='matin', kayak=True):
    hy = 150; sky(img, t, hy, r, (r.u(.2, .8), .2), .4)
    rg = ridge(r, hy + 10, 50, 120)
    m = sstep(rg - .8, rg + .8, YY) * (YY < hy + 30)
    g = fbm(W, H, 8, r, 5)
    comp(img, C('#24502c') * (0.6 + .6 * g[..., None]), m)
    roots = mask_draw(lambda d, s: [d.arc([(x - 18) * s, (hy + 18) * s, (x + 18) * s, (hy + 50) * s], 180, 360, fill=255, width=int(2 * s)) for x in np.linspace(0, W, 60) + r.u(0, 10)])
    comp(img, C('#3a2e22'), roots)
    wtr = (YY >= hy + 30).astype(np.float32)
    refl = img[np.clip((2 * (hy + 30) - YY).astype(int), 0, H - 1), XX.astype(int)]
    n = fbm(W, H, 20, r, 4, 4, .4)
    comp(img, refl * .65 + C('#2a5a52') * .25 + (n[..., None] - .5) * .06, wtr)
    if kayak:
        x, y = W * r.u(.35, .6), H - 70
        comp(img, C(r.c(['#e8542f', '#f2b705', '#1f8fd1'])), mask_poly([[(x - 110, y), (x + 120, y - 4), (x + 90, y + 12), (x - 80, y + 14)]]))
        comp(img, C('#2a2a2a'), ellipse_m(x, y - 2, 26, 6))
        comp(img, C('#2e3b48'), ellipse_m(x, y - 26, 13, 22)); comp(img, C('#7a5338'), ellipse_m(x, y - 54, 10, 11))
        comp(img, C('#e9e9e9'), mask_draw(lambda d, s: d.line([((x - 70) * s, (y - 50) * s), ((x + 70) * s, (y - 10) * s)], fill=255, width=int(4 * s))))

def creole_street(img, r, t='midi', n=2):
    hy = 220; sky(img, t, hy, r, (r.u(.2, .8), .15), .4)
    rainforest = r.u() < .5
    if rainforest: mountains(img, r, t, [(hy - 20, 50, .45, '#4b8a52')], hy)
    comp(img, C('#8b8a82') * (0.85 + .2 * fbm(W, H, 6, r, 3)[..., None]), sstep(hy + 40, hy + 42, YY))
    cols = [('#f3e6c8', '#2f7f6f'), ('#cfe8e0', '#b2443a'), ('#f6d6a8', '#2b5f8a'), ('#e9d3ec', '#3a7a4a'), ('#fff3b0', '#8a3a6a')]
    x = r.u(20, 120)
    for k in range(n):
        w = r.u(200, 300); hh = r.u(110, 150); wall, sh = cols[(k + r.i(0, 5)) % 5]
        house(img, r, x, hy + 42, w, hh, wall, sh); x += w + r.u(40, 120)
    for k in range(r.i(3, 7)):
        bx, by = r.u(0, W), hy + r.u(10, 40)
        for b in range(14): sphere(img, bx + r.u(-30, 30), by + r.u(-20, 20), r.u(4, 9), r.c(['#d6337a', '#e8508f', '#c92a6a']), .1)
    palm(img, r, r.u(860, 950), H + 10, 300, -.5)

def fort(img, r, t='midi'):
    hy = 200; sky(img, t, hy, r, (.7, .2), .35); sea(img, t, hy, r, sunx=.7)
    rg = ridge(r, 280, 40, 200); comp(img, C('#4f8a4a') * (0.7 + .5 * fbm(W, H, 8, r, 4)[..., None]), sstep(rg - 1, rg + 1, YY))
    x0, x1, top = 220, 760, 170
    g = fbm(W, H, 5, r, 3); blocks = ((np.sin(YY * .5) > .9) | (np.sin(XX * .2 + (YY // 12) * 1.7) > .97)).astype(np.float32)
    stone = C('#b8a27e') * (0.75 + .4 * g[..., None]) - blocks[..., None] * .12
    poly = [(x0, top), (x1, top)]
    comp(img, stone, mask_poly([[(x0, top), (x1, top), (x1 + 20, 290), (x0 - 20, 290)]]))
    for k in range(int((x1 - x0) / 34)):
        cx = x0 + k * 34 + 6; comp(img, stone, mask_poly([[(cx, top - 18), (cx + 20, top - 18), (cx + 20, top), (cx, top)]]))
    comp(img, C('#3a2e22'), mask_draw(lambda d, s: d.rounded_rectangle([470 * s, 220 * s, 520 * s, 290 * s], radius=int(24 * s), fill=255)))
    comp(img, C('#000000'), sstep(top + 5, top, YY) * (XX > x0) * (XX < x1) * .0)
    foliage(img, r, 20, H * .8, H + 30, 1.4)

def distillery(img, r, t='midi'):
    hy = 200; sky(img, t, hy, r, (.75, .2), .45)
    mountains(img, r, t, [(hy, 60, .5, '#4b8a52'), (hy + 40, 30, .25, '#3a7a42')], hy)
    comp(img, C('#7a7a70'), sstep(hy + 60, hy + 62, YY))
    comp(img, C('#9a4a32') * (0.85 + .2 * fbm(W, H, 4, r, 3)[..., None]), mask_poly([[(680, 40), (712, 40), (720, hy + 70), (672, hy + 70)]]))
    house(img, r, 520, hy + 70, 260, 120, '#d8cdb4', '#6a4a2a', '#7a3a2a')
    for k in range(3):
        for j in range(2 - (k > 1)):
            barrel(img, r, 120 + k * 80 + j * 40, H - 70 - j * 70, 34, 70)
    cane = mask_draw(lambda d, s: [d.line([(x * s, H * s), ((x + r.u(-15, 15)) * s, (H - r.u(70, 160)) * s)], fill=255, width=int(3 * s)) for x in np.linspace(330, W, 120) + r.u(0, 5)])
    comp(img, C('#5fa04a'), cane)
    foliage(img, r, 40, H - 120, H + 20, .9, .1)

def cemetery(img, r, t='midi'):
    hy = 170; sky(img, t, hy, r, (.3, .2), .3)
    mountains(img, r, t, [(hy, 30, .45, '#4b8a52')], hy)
    comp(img, C('#c9c3b2'), sstep(hy + 10, hy + 12, YY))
    for row in range(4):
        y = hy + 55 + row * (28 + row * 18); s = .6 + row * .4
        for k in range(int(16 / s)):
            x = -20 + k * 70 * s + (row % 2) * 30 * s; w, h = 50 * s, 46 * s
            cell = 12 * s
            chk = ((((XX - x) // cell) + ((YY - (y - h)) // cell)) % 2 == 0).astype(np.float32)[..., None]
            m = mask_poly([[(x, y - h), (x + w, y - h), (x + w, y), (x, y)]])
            comp(img, lerp(C('#f4f4f2'), C('#141414'), chk), m)
            comp(img, C('#f0f0ee'), mask_poly([[(x - 4 * s, y - h), (x + w / 2, y - h - 20 * s), (x + w + 4 * s, y - h)]]))
            comp(img, C('#000000'), mask_poly([[(x + w, y - h), (x + w + 8 * s, y - h + 4 * s), (x + w + 8 * s, y + 2 * s), (x + w, y)]], 1) * .3)

def petroglyph(img, r, t='midi', glyph=True):
    rainforest_bg(img, r, t, 60); foliage(img, r, 70, 80, H, 1.0)
    img[:] = blur_img(img, 5)
    x, y = W * .5, H * .62
    m = mask_draw(lambda d, s: d.ellipse([(x - 300) * s, (y - 120) * s, (x + 300) * s, (y + 160) * s], fill=255))
    g = fbm(W, H, 12, r, 6); sh = sstep(y + 120, y - 120, YY)[..., None]
    comp(img, C('#7d776a') * (0.55 + .55 * g[..., None]) * (0.7 + .45 * sh), m)
    if glyph:
        gl = mask_draw(lambda d, s: [d.arc([(x - 60 - rr) * s, (y - 20 - rr) * s, (x - 60 + rr) * s, (y - 20 + rr) * s], a, a + 300, fill=255, width=int(4 * s)) for rr, a in ((14, 0), (28, 40), (42, 80))] + [d.line([((x + 70) * s, (y - 50) * s), ((x + 95) * s, (y - 10) * s), ((x + 120) * s, (y - 50) * s)], fill=255, width=int(4 * s)), d.line([((x + 95) * s, (y - 10) * s), ((x + 95) * s, (y + 40) * s)], fill=255, width=int(4 * s)), d.line([((x + 70) * s, (y + 15) * s), ((x + 120) * s, (y + 15) * s)], fill=255, width=int(4 * s)), d.arc([(x + 150 - 16) * s, (y - 40 - 16) * s, (x + 150 + 16) * s, (y - 40 + 16) * s], 30, 330, fill=255, width=int(4 * s))])
        comp(img, C('#2d2a24'), gl * .85)
    foliage(img, r, 18, H * .85, H + 40, 1.5)

def garden(img, r, t='midi', pods=False):
    rainforest_bg(img, r, t, 50); foliage(img, r, 90, 60, H, 1.1)
    img[:] = blur_img(img, 6)
    foliage(img, r, 40, H * .2, H + 40, 2.2)
    for k in range(r.i(4, 8)):
        x, y = r.u(0, W), r.u(60, H - 40)
        if pods:
            comp(img, C(r.c(['#e08a2a', '#c9a12a', '#b84a2a'])) * (0.8 + .3 * fbm(W, H, 4, r, 2)[..., None]), ellipse_m(x, y, 22, 40))
        else:
            for p in range(5):
                a = p / 5 * math.tau; sphere(img, x + math.cos(a) * 14, y + math.sin(a) * 14, 13, r.c(['#d93a5b', '#e8742b', '#c9245a']), .2)
            sphere(img, x, y, 6, '#f2d24a', .3)

def aquarium(img, r):
    img[:] = C('#04121c')
    x0, y0, x1, y1 = 60, 30, W - 60, H - 70
    sub = np.zeros_like(img); underwater(sub, r)
    m = mask_draw(lambda d, s: d.rounded_rectangle([x0 * s, y0 * s, x1 * s, y1 * s], radius=int(20 * s), fill=255))
    comp(img, sub, m)
    for k in range(r.i(3, 6)):
        x = r.u(120, W - 120); h = r.u(120, 170)
        comp(img, C('#03090e'), ellipse_m(x, H - h + 8, 20, 24)); comp(img, C('#03090e'), mask_draw(lambda d, s: d.rounded_rectangle([(x - 34) * s, (H - h + 30) * s, (x + 34) * s, (H + 20) * s], radius=int(20 * s), fill=255)))

def blurred_beach(img, r, t, rr=7):
    beach(img, r, t, boats=1, palms=2); img[:] = blur_img(img, rr)

def resto(img, r, t='dore', night=False):
    if night:
        img[:] = lerp(C('#0d1b33'), C('#2a3f66'), (YY / H)[..., None]); bokeh(img, r, 40, ['#ffcf7a', '#ff9a5a', '#fff1c0'], 20, H * .55, 8, 30, .6)
    else: blurred_beach(img, r, t, 8)
    lights = mask_draw(lambda d, s: d.line([(x * s, (24 + 10 * math.sin(x / 60)) * s) for x in range(0, W + 20, 20)], fill=255, width=int(1 * s)))
    comp(img, C('#222222'), lights * .6)
    for x in range(10, W, 48):
        y = 24 + 10 * math.sin(x / 60) + 8
        comp(img, C('#fff2c2'), ellipse_m(x, y, 4, 5)); img += (np.exp(-(((XX - x) ** 2 + (YY - y) ** 2) / 300.)) * .35)[..., None] * C('#ffcf7a')
    table(img, r, H * .62)
    px, py = W * r.u(.38, .55), H * .8
    plate(img, r, px, py, 150)
    for k in range(r.i(9, 14)): sphere(img, px + r.u(-90, 90), py - r.u(0, 24), r.u(14, 24), r.c(['#c9842a', '#d9a03a', '#b8601e']), .35)
    comp(img, C('#f6f0dc'), ellipse_m(px - 30, py - 6, 50, 14))
    for k in range(6): sphere(img, px + 40 + r.u(-20, 30), py - r.u(0, 14), r.u(6, 10), r.c(['#0f8f5a', '#e84a2a', '#f2b705']), .3)
    gx = px + 240; comp(img, C('#ffffff'), mask_poly([[(gx - 28, py - 120), (gx + 28, py - 120), (gx + 22, py - 10), (gx - 22, py - 10)]]) * .35)
    comp(img, C('#f2a23a'), mask_poly([[(gx - 25, py - 80), (gx + 25, py - 80), (gx + 22, py - 12), (gx - 22, py - 12)]]) * .85)
    comp(img, C('#7fd04a'), ellipse_m(gx + 18, py - 120, 12, 8))

def snack(img, r, id):
    blurred_beach(img, r, r.c(['midi', 'matin']), 9)
    table(img, r, H * .6, r.c(['#7a4b2a', '#8a5a34', '#6b4226']))
    x, y = W * .45, H * .8
    if id == 16:
        comp(img, C('#000000'), ellipse_m(x + 8, y + 18, 170, 26, 8) * .3)
        comp(img, C('#e2b36a') * (0.85 + .3 * fbm(W, H, 5, r, 3)[..., None]), ellipse_m(x, y - 10, 160, 46))
        comp(img, C('#7a3a1a'), ellipse_m(x, y + 6, 150, 10)); comp(img, C('#5ab04a'), ellipse_m(x - 20, y + 14, 140, 7))
        comp(img, C('#d9a35a'), ellipse_m(x, y + 22, 158, 18))
    elif id in (18,):
        for k in range(3): comp(img, C('#c9b46a') * (0.8 + .2 * k), mask_poly([[(x - 260 + k * 18, y + 40), (x - 250 + k * 18, y + 40), (x - 120 + k * 22, 20), (x - 130 + k * 22, 20)]]))
        comp(img, C('#ffffff'), mask_poly([[(x - 40, y - 150), (x + 40, y - 150), (x + 32, y + 30), (x - 32, y + 30)]]) * .35)
        comp(img, C('#d8d48a'), mask_poly([[(x - 37, y - 110), (x + 37, y - 110), (x + 32, y + 28), (x - 32, y + 28)]]) * .9)
        sphere(img, x + 140, y - 30, 70, '#6b4a26', .2); comp(img, C('#f4f0e4'), ellipse_m(x + 140, y - 60, 46, 16))
    elif id in (19, 17):
        comp(img, C('#ffffff'), mask_poly([[(x - 60, y - 60), (x + 60, y - 60), (x + 40, y + 40), (x - 40, y + 40)]]) * .9)
        for k in range(3): sphere(img, x - 30 + k * 30, y - 80 - (k == 1) * 22, 38, r.c(['#f6f2e8', '#f2e8d0', '#fbe9c9']), .25)
        sphere(img, x + 200, y - 10, 60, '#6b4a26', .2); comp(img, C('#f6f2e8'), ellipse_m(x + 200, y - 40, 40, 14))
    elif id == 20:
        comp(img, C('#000000'), ellipse_m(x + 8, y + 22, 150, 30, 8) * .3)
        comp(img, C('#c9893a'), ellipse_m(x, y, 150, 44)); comp(img, C('#e9b45a') * (0.85 + .3 * fbm(W, H, 4, r, 3)[..., None]), ellipse_m(x, y - 12, 130, 34))
        comp(img, C('#f4dfa0'), mask_draw(lambda d, s: [d.line([((x - 110 + k * 30) * s, (y - 36) * s), ((x - 90 + k * 30) * s, (y + 12) * s)], fill=255, width=int(5 * s)) for k in range(8)]) * .7)
    else:
        for k in range(3):
            cx = x - 120 + k * 120
            comp(img, C('#efe4c8') * (0.85 + .25 * fbm(W, H, 3, r, 3)[..., None]), ellipse_m(cx, y - k * 6, 100, 30))
            for s_ in range(12): comp(img, C('#a8743a'), ellipse_m(cx + r.u(-80, 80), y - k * 6 + r.u(-20, 20), 4, 2))

def market(img, r, spices=False, night=False):
    if night:
        img[:] = lerp(C('#101d36'), C('#33466a'), (YY / H)[..., None]); bokeh(img, r, 50, ['#ffd27a', '#ff9a4a', '#fff4d0', '#9ad0ff'], 10, H * .6, 6, 26, .55)
    else:
        sky(img, 'midi', 120, r, (.7, .1), .3)
        for k in range(5):
            x = k * 210 - r.u(0, 60); col = r.c(['#d93a5b', '#0f8f5a', '#f2b705', '#1f73c2', '#e8742b'])
            st = ((np.sin((XX - x) * .18) > 0).astype(np.float32))[..., None]
            comp(img, lerp(C('#ffffff'), C(col), st), mask_poly([[(x, 40), (x + 200, 40), (x + 190, 110), (x + 10, 110)]]))
            comp(img, C('#3a2e26'), mask_poly([[(x + 10, 110), (x + 190, 110), (x + 190, 230), (x + 10, 230)]]) * .7)
        img[:] = blur_img(img, 7)
    table(img, r, H * .55, '#6b4a2a')
    if spices:
        for k in range(6):
            x = 80 + k * 160; col = r.c(['#d9a02a', '#c9452a', '#8a5a2a', '#e8c23a', '#7a2a1a', '#4a7a2a'])
            comp(img, C('#8a6a3a'), ellipse_m(x, H * .86, 70, 20))
            g = fbm(W, H, 3, r, 3)
            comp(img, C(col) * (0.75 + .4 * g[..., None]), mask_poly([[(x - 66, H * .86), (x, H * .62), (x + 66, H * .86)]]))
            comp(img, C(col) * .9, ellipse_m(x, H * .86, 66, 16))
    else:
        for k in range(110):
            x = r.u(0, W); y = r.u(H * .62, H * .98)
            sphere(img, x, y, r.u(10, 22), r.c(['#e8742b', '#f2b705', '#0f8f5a', '#d93a5b', '#9ac43a', '#c9452a', '#6b3a1a']), .35)

def night_bar(img, r, drums=False):
    img[:] = lerp(C('#06101f'), C('#22365a'), (YY / H)[..., None] ** 1.5)
    hy = 190; sea(img, 'pluie', hy, r, sunx=.5, far='#0a1a30', near='#14304a', calm=.5)
    img[YY.astype(int) < hy] = img[YY.astype(int) < hy]
    for k in range(80): comp(img, C('#ffffff'), ellipse_m(r.u(0, W), r.u(0, hy - 20), .9, .9) * r.u(.3, .9))
    bokeh(img, r, 45, ['#ff5a8a', '#ffd04a', '#4ad0ff', '#ff8a3a', '#a06aff'], 20, H * .6, 8, 30, .65)
    table(img, r, H * .66, '#5a3a22')
    if drums:
        for k in range(3):
            x = 260 + k * 200; y = H - 40
            m = mask_poly([[(x - 60, y - 130), (x + 60, y - 130), (x + 50, y + 30), (x - 50, y + 30)]])
            comp(img, C('#7a4a26') * (0.8 + .3 * fbm(W, H, 4, r, 3)[..., None]), m)
            comp(img, C('#e9d7a5'), ellipse_m(x, y - 130, 60, 14))
            comp(img, C('#3a2a1a'), mask_draw(lambda d, s: [d.line([((x - 58 + j * 12) * s, (y - 126) * s), ((x - 48 + j * 10) * s, (y + 28) * s)], fill=255, width=int(2 * s)) for j in range(10)]) * .6)
    else:
        for k in range(7):
            x = 200 + k * 85; h = r.u(110, 160); col = r.c(['#5a2a10', '#8a5a2a', '#2a3a1a', '#c08a3a', '#3a1a0a'])
            m = mask_draw(lambda d, s: (d.rounded_rectangle([(x - 18) * s, (H * .66 - h + 40) * s, (x + 18) * s, (H * .66) * s], radius=int(8 * s), fill=255), d.rectangle([(x - 6) * s, (H * .66 - h) * s, (x + 6) * s, (H * .66 - h + 44) * s], fill=255)))
            comp(img, C(col) * .9, m)
            comp(img, C('#ffd9a0'), mask_poly([[(x - 14, H * .66 - h + 50), (x - 9, H * .66 - h + 50), (x - 9, H * .66 - 10), (x - 14, H * .66 - 10)]]) * .35)

def cliffs(img, r, t='midi', lagoon=False):
    hy = 150; sky(img, t, hy, r, (r.u(.2, .8), .2), .4)
    sh = 290 if lagoon else None
    sea(img, t, hy, r, shore=sh, sunx=.6, near='#4fd8d0' if lagoon else '#2a9ab0')
    g = fbm(W, H, 8, r, 5)
    lc = ridge(r, 120, 30, 200)
    L = [(0, 110)] + [(x, 110 + 12 * math.sin(x / 70)) for x in range(0, 380, 20)] + [(400, 150), (430, H), (0, H)]
    comp(img, C('#8f7e64') * (0.6 + .55 * g[..., None]), mask_poly([L]))
    comp(img, C('#4f8a4a') * (0.7 + .4 * g[..., None]), mask_poly([[(0, 100), (380, 110), (400, 150), (390, 158), (0, 128)]]))
    if lagoon:
        R2 = [(W, 120), (620, 130), (580, 170), (560, H), (W, H)]
        comp(img, C('#9b8a70') * (0.6 + .55 * g[..., None]), mask_poly([R2]))
        comp(img, C('#4f8a4a'), mask_poly([[(W, 112), (620, 124), (600, 140), (W, 132)]]))
        sand(img, r, H - 30)
    fo = fbm(W, H, 14, r, 4, 3, .6)
    comp(img, C('#ffffff'), (sstep(.6, .75, fo) * (YY > hy + 40) * (np.abs(XX - 430) < 160) * .5).astype(np.float32))

def cat_scene(img, r, p):
    c, i = p['cat'], p['id']; t = r.c(['matin', 'midi', 'midi', 'dore'])
    night = c == 'soiree' or 'nocturne' in p['nom'].lower()
    if i in (101,): cliffs(img, r, t)
    elif i == 102: cliffs(img, r, t, True)
    elif i == 22: cliffs(img, r, 'midi')
    elif c == 'marin' or i == 35: underwater(img, r)
    elif i in (46, 48, 49, 50): waterfall_scene(img, r, t)
    elif i == 47: river(img, r, t, True)
    elif i == 44: river(img, r, t)
    elif i == 51: volcano(img, r, 'matin')
    elif i == 45: peak(img, r, t)
    elif i in (4, 5, 6): mangrove(img, r, 'matin', True)
    elif c == 'nautique' or i == 43: beach(img, r, t, islet=r.u() < .6, boats=r.i(1, 3), palms=1)
    elif i in (26, 27): beach(img, r, 'midi', islet=True, boats=1, palms=1)
    elif c == 'plage' and night: beach(img, r, 'dore', palms=2, boats=1)
    elif c in ('plage', 'insolite') and i not in (24, 25): beach(img, r, t, boats=r.i(0, 2), palms=r.i(1, 3))
    elif i == 7: fort(img, r, 'midi')
    elif i == 103: cemetery(img, r, 'midi')
    elif i in (68, 69): petroglyph(img, r, 'midi', i == 69)
    elif i in (10, 65, 106, 107, 109): distillery(img, r, t)
    elif i == 105: aquarium(img, r)
    elif i == 8: garden(img, r, 'midi', True)
    elif i in (9, 15, 24, 25): garden(img, r, 'midi')
    elif i == 11: river(img, r, 'midi')
    elif c in ('culture', 'histoire'): creole_street(img, r, t, 2)
    elif c == 'marche': market(img, r, spices=i == 31, night=night)
    elif c == 'gouter': snack(img, r, i)
    elif c == 'resto': resto(img, r, 'dore', False)
    elif c == 'soiree': night_bar(img, r, drums=i == 66)
    else: beach(img, r, t)

def render(p, out):
    r = R(p['id'] * 1013 + 7)
    img = np.zeros((H, W, 3), np.float32)
    cat_scene(img, r, p)
    grade(img, r)
    Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)).save(out, quality=80, optimize=True, progressive=True)


# ================= variantes : plages =================
def headlands(img, r, t, hy, left=True, right=True, h=70, col='#3c7a42'):
    T = TOD[t]
    for side in ([0] if left else []) + ([1] if right else []):
        pts = []
        for k in range(30):
            tt = k / 29; x = (tt * W * .38) if side == 0 else (W - tt * W * .38)
            y = hy - h * (1 - tt) ** .8 * (0.85 + .3 * r.u()) + 2
            pts.append((x, y))
        pts += [((W * .38) if side == 0 else (W * .62), hy + 4), (0 if side == 0 else W, hy + 4)]
        m = mask_poly([pts]); g = fbm(W, H, 7, r, 4)
        comp(img, lerp(C(col) * (0.7 + .5 * g[..., None]), C(T['hor']), .25), m)

def parasol(img, r, x, y, s, col):
    comp(img, C('#000000'), ellipse_m(x + 20 * s, y + 4 * s, 46 * s, 9 * s, 4) * .25)
    comp(img, C('#e9e4da'), mask_poly([[(x - 2 * s, y), (x + 2 * s, y), (x + 2 * s, y - 80 * s), (x - 2 * s, y - 80 * s)]]))
    st = (np.sin((XX - x) / (9 * s)) > 0).astype(np.float32)[..., None]
    comp(img, lerp(C(col), C('#ffffff'), st * .85), mask_poly([[(x - 55 * s, y - 70 * s), (x, y - 95 * s), (x + 55 * s, y - 70 * s)]]))

def seagrape(img, r, x, y, s):
    for k in range(9):
        sphere(img, x + r.u(-60, 60) * s, y - r.u(10, 60) * s, r.u(18, 32) * s, r.c(['#3d6b2a', '#4f7d33', '#5a8a3a']), .05)
    comp(img, C('#5b4630'), mask_poly([[(x - 4 * s, y), (x + 4 * s, y), (x + 2 * s, y - 30 * s), (x - 2 * s, y - 30 * s)]]))

def lighthouse(img, x, y, s):
    comp(img, C('#f4f2ec'), mask_poly([[(x - 7 * s, y), (x + 7 * s, y), (x + 4 * s, y - 48 * s), (x - 4 * s, y - 48 * s)]]))
    comp(img, C('#c9302c'), mask_poly([[(x - 5 * s, y - 48 * s), (x + 5 * s, y - 48 * s), (x + 5 * s, y - 56 * s), (x - 5 * s, y - 56 * s)]]))

def night_lights(img, r, hy, n=30):
    for k in range(n):
        x = r.u(0, W); col = r.c(['#ffd27a', '#ffb35a', '#fff1c4'])
        comp(img, C(col), ellipse_m(x, hy - r.u(2, 12), 2, 2))
        refl = np.exp(-((XX - x) / 3) ** 2) * sstep(hy, hy + 4, YY) * sstep(hy + r.u(40, 110), hy, YY) * (0.6 + .4 * fbm(W, H, 6, r, 2, 3, .3))
        img += (refl * .5)[..., None] * C(col)

def beach_v(img, r, p):
    i = p['id']; night = 'nocturne' in p['nom'].lower()
    if i == 37:   # Grande Anse : longue anse entre mornes verts
        hy = 130; sky(img, 'dore', hy, r, (.5, .3), .55); sea(img, 'dore', hy, r, shore=250, sunx=.5)
        headlands(img, r, 'dore', hy, h=95); tmp = img.copy(); sand(tmp, r, 250); sh = shoreline(r, 250, 10); m = YY >= sh[None, :]; img[m] = tmp[m]
        for k in range(6): palm(img, r, r.u(0, 200) if k % 2 else r.u(760, 960), 262, r.u(60, 100), r.u(-.4, .4))
    elif i == 34:  # Pain de Sucre : piton rocheux dans une baie claire
        hy = 150; sky(img, 'midi', hy, r, (.8, .2), .45); sea(img, 'midi', hy, r, shore=300, sunx=.8, near='#5fe0d2')
        x = W * .58; pk = [(x - 120, hy + 70)] + [(x - 120 + 240 * k / 24, hy + 70 - 150 * math.exp(-((k / 24 - .5) / .2) ** 2)) for k in range(25)] + [(x + 120, hy + 70)]
        g = fbm(W, H, 6, r, 5); comp(img, lerp(C('#4f7d3a'), C('#8a7a5e'), sstep(hy + 10, hy - 60, YY)[..., None]) * (0.7 + .5 * g[..., None]), mask_poly([pk]))
        tmp = img.copy(); sand(tmp, r, 300); sh = shoreline(r, 300, 8); m = YY >= sh[None, :]; img[m] = tmp[m]
        rocks(img, r, 5, 290, .6, '#6a6252'); palm(img, r, 60, H + 10, 260, .5)
    elif i == 33:  # Pompierre : baie fermée, rochers, cocotiers
        hy = 140; sky(img, 'matin', hy, r, (.3, .2), .5); sea(img, 'matin', hy, r, shore=270, sunx=.3, near='#55d6c8')
        headlands(img, r, 'matin', hy, h=60); rocks(img, r, 6, hy + 30, .5, '#77705f')
        tmp = img.copy(); sand(tmp, r, 270); sh = shoreline(r, 270, 18); m = YY >= sh[None, :]; img[m] = tmp[m]
        for k in range(4): palm(img, r, r.u(0, W), H + 10, r.u(200, 280), r.u(-.5, .5))
    elif i == 40:  # Souffleur : côte rocheuse et embruns
        hy = 150; sky(img, 'midi', hy, r, (.6, .2), .4); sea(img, 'midi', hy, r, sunx=.6, far='#0b5a86')
        rocks(img, r, 9, H - 60, 1.4, '#4f4a42'); rocks(img, r, 5, H - 10, 1.8, '#3f3b35')
        spray = fbm(W, H, 18, r, 5) * np.exp(-((XX - W * .5) / 120) ** 2) * sstep(H - 40, 140, YY) * sstep(110, 200, YY)
        comp(img, C('#ffffff'), np.clip(spray * 1.4, 0, .85))
    elif i == 36:  # Anse Laborde : falaise et barrière de corail
        hy = 140; sky(img, 'midi', hy, r, (.75, .2), .45); sea(img, 'midi', hy, r, shore=275, sunx=.75, near='#5ae0d0')
        reef = sstep(hy + 22, hy + 24, YY) * sstep(hy + 30, hy + 26, YY) * sstep(.45, .6, fbm(W, H, 20, r, 4, 3, .5))
        comp(img, C('#ffffff'), reef * .9); headlands(img, r, 'midi', hy, left=True, right=False, h=90, col='#7a6e58')
        tmp = img.copy(); sand(tmp, r, 275); sh = shoreline(r, 275, 10); m = YY >= sh[None, :]; img[m] = tmp[m]
        seagrape(img, r, 880, 310, 1.2)
    elif i == 42:  # Caravelle : lagon turquoise et parasols
        hy = 135; sky(img, 'midi', hy, r, (.2, .18), .35); sea(img, 'midi', hy, r, shore=245, sunx=.2, near='#7ae8da')
        reef = sstep(hy + 15, hy + 17, YY) * sstep(hy + 22, hy + 18, YY) * sstep(.5, .62, fbm(W, H, 20, r, 4, 3, .5)); comp(img, C('#ffffff'), reef * .8)
        tmp = img.copy(); sand(tmp, r, 245); sh = shoreline(r, 245, 6); m = YY >= sh[None, :]; img[m] = tmp[m]
        for k in range(5): parasol(img, r, 140 + k * 170 + r.u(-20, 20), 300 + r.u(-10, 30), .9, r.c(['#d93a5b', '#1f73c2', '#f2b705', '#0f8f5a']))
        palm(img, r, 930, H + 10, 300, -.5)
    elif i == 28:  # Anse Canot : plage sauvage, raisiniers
        hy = 150; sky(img, 'matin', hy, r, (.7, .22), .55); sea(img, 'matin', hy, r, shore=275, sunx=.7)
        tmp = img.copy(); sand(tmp, r, 275); sh = shoreline(r, 275, 14); m = YY >= sh[None, :]; img[m] = tmp[m]
        for k in range(3): seagrape(img, r, r.u(0, 300), 300 + r.u(0, 30), r.u(.9, 1.4))
        for k in range(2): seagrape(img, r, r.u(700, W), 310, 1.2)
    elif i == 23:  # Anse à la Barque : baie abritée, bateaux au mouillage
        hy = 150; sky(img, 'dore', hy, r, (.5, .35), .5); sea(img, 'dore', hy, r, sunx=.5, calm=.5)
        headlands(img, r, 'dore', hy, h=110, col='#335f36')
        for k in range(5): boat(img, r.u(.2, .8) * W, hy + r.u(30, 150), r.u(.5, 1.1), sail=r.u() < .4, col=r.c(['#ffffff', '#f2b705', '#2a7fd1']))
    elif i == 108:  # Bois Jolan : eau très peu profonde, ombrage
        hy = 140; sky(img, 'matin', hy, r, (.4, .2), .4); sea(img, 'matin', hy, r, shore=230, sunx=.4, near='#bff3ea', far='#3cb8c4', calm=.4)
        tmp = img.copy(); sand(tmp, r, 230, colA='#f4e6c4'); sh = shoreline(r, 230, 6); m = YY >= sh[None, :]; img[m] = tmp[m]
        seagrape(img, r, 120, 330, 1.6); seagrape(img, r, 330, 320, 1.1); seagrape(img, r, 860, 340, 1.5)
    elif i == 43:  # Petite-Terre : îlets, phare, catamaran
        hy = 150; sky(img, 'midi', hy, r, (.3, .2), .4); sea(img, 'midi', hy, r, sunx=.3, near='#6fe0d4', shore=330)
        comp(img, C('#efe0b5'), ellipse_m(W * .6, hy + 14, 190, 9)); lighthouse(img, W * .66, hy + 10, 1.4)
        for k in range(4): palm(img, r, W * .5 + r.u(-120, 60), hy + 12, r.u(28, 40), r.u(-.3, .3))
        boat(img, W * .25, hy + 90, 1.2)
    elif night:    # plages nocturnes : crépuscule et lumières
        hy = 170; sky(img, 'dore', hy, r, (.5, hy / H - .02), .4)
        img[:] = img * np.array([.55, .5, .7], np.float32)
        sea(img, 'dore', hy, r, sunx=.5, far='#1a2f4a', near='#2a4a5a', calm=.6); img[YY.astype(int) >= hy] *= .7
        night_lights(img, r, hy, 35)
        tmp = img.copy(); sand(tmp, r, 290, colA='#8a7a64', colB='#6a5c4a'); sh = shoreline(r, 290, 8); m = YY >= sh[None, :]; img[m] = tmp[m]
        if i == 38:
            comp(img, C('#f4f1de'), ellipse_m(W * .22, 50, 14, 14)); palm(img, r, 70, H + 10, 300, .5, dark=.75); palm(img, r, 880, H + 10, 260, -.4, dark=.75)
        else:
            for k in range(4): boat(img, r.u(.15, .85) * W, hy + r.u(20, 70), r.u(.4, .7), sail=False, col='#3a4a5a')
            for k in range(4): parasol(img, r, 120 + k * 230, 330, .8, '#5a3a4a')
            palm(img, r, 930, H + 10, 300, -.5, dark=.75)
    elif i == 39:  # Petit-Havre : petite crique
        hy = 145; sky(img, 'midi', hy, r, (.55, .2), .5); sea(img, 'midi', hy, r, shore=280, sunx=.55)
        headlands(img, r, 'midi', hy, h=45, col='#567a40'); rocks(img, r, 4, 300, .9, '#6a6252')
        tmp = img.copy(); sand(tmp, r, 280); sh = shoreline(r, 280, 22); m = YY >= sh[None, :]; img[m] = tmp[m]
        palm(img, r, 820, H + 10, 280, -.6)
    else:
        return False
    return True

# ================= variantes : restaurants =================
def madras(img, top):
    yy, xx = YY - top, XX
    a = ((np.sin(xx / 9) > .2) * .5 + (np.sin(yy / 6) > .2) * .5)[..., None]
    base = lerp(C('#d9322e'), C('#f2b705'), (np.sin(xx / 23) > 0).astype(np.float32)[..., None])
    base = lerp(base, C('#0f8f5a'), ((np.sin(yy / 14) > .6) * .7).astype(np.float32)[..., None])
    comp(img, base * (0.75 + .3 * a), sstep(top - .5, top + .5, YY))

def fish_plate(img, r, x, y, s=1.):
    plate(img, r, x, y, 160 * s)
    comp(img, C('#b8752e') * (0.85 + .3 * fbm(W, H, 4, r, 3)[..., None]), mask_poly([[(x - 110 * s, y - 8 * s), (x - 40 * s, y - 30 * s), (x + 60 * s, y - 22 * s), (x + 80 * s, y - 6 * s), (x + 60 * s, y + 8 * s), (x - 40 * s, y + 10 * s)], [(x + 76 * s, y - 6 * s), (x + 120 * s, y - 28 * s), (x + 116 * s, y + 18 * s)]]))
    comp(img, C('#5a3418'), mask_draw(lambda d, ss: [d.line([((x + (-60 + k * 24) * s) * ss, (y - 22 * s) * ss), ((x + (-72 + k * 24) * s) * ss, (y + 6 * s) * ss)], fill=255, width=int(3 * ss)) for k in range(6)]) * .7)
    for k in range(2):
        cx = x - 90 * s + k * 26 * s; comp(img, C('#7fc23a'), ellipse_m(cx, y + 18 * s, 16 * s, 8 * s)); comp(img, C('#dff0a0'), ellipse_m(cx, y + 18 * s, 11 * s, 5 * s))

def rice_plate(img, r, x, y, curry='#e0a82a'):
    plate(img, r, x, y, 160)
    comp(img, C('#f6f2e6') * (0.9 + .15 * fbm(W, H, 2, r, 2)[..., None]), ellipse_m(x - 50, y - 6, 60, 22))
    comp(img, C(curry) * (0.8 + .3 * fbm(W, H, 5, r, 3)[..., None]), ellipse_m(x + 40, y - 2, 70, 22))
    for k in range(8): sphere(img, x + 40 + r.u(-50, 50), y - r.u(0, 14), r.u(7, 12), r.c(['#c9842a', '#9a5a20', '#e8742b']), .3)
    comp(img, C('#3a8a3a'), ellipse_m(x + 20, y - 18, 8, 4))

def accras_plate(img, r, x, y):
    plate(img, r, x, y, 140)
    for k in range(10): sphere(img, x + r.u(-70, 70), y - r.u(0, 18), r.u(13, 19), r.c(['#c9842a', '#d99a3a', '#b8701e']), .4)
    comp(img, C('#d93a2a'), ellipse_m(x + 95, y + 4, 18, 8))

def tipunch(img, r, x, y):
    comp(img, C('#ffffff'), mask_poly([[(x - 22, y - 70), (x + 22, y - 70), (x + 20, y), (x - 20, y)]]) * .3)
    comp(img, C('#f2e2a0'), mask_poly([[(x - 20, y - 34), (x + 20, y - 34), (x + 19, y - 2), (x - 19, y - 2)]]) * .8)
    comp(img, C('#7fc23a'), ellipse_m(x - 4, y - 30, 10, 6))

def candle(img, x, y):
    comp(img, C('#f4efe0'), mask_poly([[(x - 8, y - 40), (x + 8, y - 40), (x + 8, y), (x - 8, y)]]))
    comp(img, C('#ffcf5a'), ellipse_m(x, y - 48, 4, 8))
    img += (np.exp(-(((XX - x) ** 2 + (YY - y + 48) ** 2) / 1800.)) * .55)[..., None] * C('#ffb04a')

def resto_v(img, r, p):
    i = p['id']
    if i == 52:   # Kabana Beach : pieds dans le sable, plein jour
        blurred_beach(img, r, 'midi', 6); table(img, r, H * .66, '#c9a06a'); fish_plate(img, r, W * .45, H * .84); tipunch(img, r, W * .78, H * .86)
        parasol(img, r, 120, H * .66, 1.6, '#d93a5b')
    elif i == 53:  # Le Chill : coucher de soleil, cocktail
        beach(img, r, 'dore', boats=1, palms=2, hy=170); img[:] = blur_img(img, 5)
        table(img, r, H * .7, '#5a3a22'); accras_plate(img, r, W * .35, H * .86)
        gx = W * .7; comp(img, C('#ffffff'), mask_poly([[(gx - 30, H * .4), (gx + 30, H * .4), (gx + 4, H * .62), (gx - 4, H * .62)]]) * .35)
        comp(img, C('#e8542f'), mask_poly([[(gx - 26, H * .42), (gx + 26, H * .42), (gx + 4, H * .6), (gx - 4, H * .6)]]) * .9)
        comp(img, C('#ffffff'), mask_poly([[(gx - 2, H * .62), (gx + 2, H * .62), (gx + 2, H * .8), (gx - 2, H * .8)]]) * .5)
    elif i == 54:  # Paradise Kafé : jardin tropical
        garden(img, r, 'midi'); img[:] = blur_img(img, 4); madras(img, H * .64); rice_plate(img, r, W * .45, H * .84, '#d98a2a'); tipunch(img, r, W * .8, H * .86)
    elif i == 55:  # La Touna : face à la mer, poisson grillé
        hy = 140; sky(img, 'midi', hy, r, (.6, .2), .5); sea(img, 'midi', hy, r, sunx=.6); boat(img, W * .3, hy + 40, .7); img[:] = blur_img(img, 3)
        table(img, r, H * .6, '#e9e4d8'); fish_plate(img, r, W * .5, H * .8, 1.1); comp(img, C('#7fc23a'), ellipse_m(W * .82, H * .82, 22, 12))
    elif i == 56:  # Le Balaou : dîner aux chandelles
        img[:] = lerp(C('#0b1426'), C('#2a3346'), (YY / H)[..., None]); bokeh(img, r, 35, ['#ffcf7a', '#ff9a5a', '#fff1c0'], 10, H * .55, 10, 34, .55)
        table(img, r, H * .62, '#f2ece0'); img[YY.astype(int) >= int(H * .62)] *= .55
        fish_plate(img, r, W * .45, H * .82, .9); candle(img, W * .78, H * .78); candle(img, W * .16, H * .74)
    elif i == 57:  # Chez Fernande : cuisine créole, nappe madras
        house(img, r, 0, H * .62, W, 200, '#f3e6c8', '#2f7f6f'); img[:] = blur_img(img, 6)
        madras(img, H * .6); rice_plate(img, r, W * .42, H * .82); accras_plate(img, r, W * .8, H * .9)
    elif i == 58:  # Le Reflet : vue plongeante sur la côte
        hy = 120; sky(img, 'dore', hy, r, (.4, .28), .5); sea(img, 'dore', hy, r, sunx=.4)
        headlands(img, r, 'dore', hy + 60, left=True, right=True, h=90, col='#2f5f35'); img[:] = blur_img(img, 3)
        comp(img, C('#f4f4f2'), mask_poly([[(0, H * .58), (W, H * .58), (W, H * .6), (0, H * .6)]]))
        table(img, r, H * .66, '#3a2a1e'); rice_plate(img, r, W * .55, H * .86, '#c9452a'); tipunch(img, r, W * .2, H * .88)
    elif i == 59:  # Chez Coco : terrasse face aux falaises
        cliffs(img, r, 'midi', True); img[:] = blur_img(img, 4)
        table(img, r, H * .64, '#8a5a34'); accras_plate(img, r, W * .3, H * .84); fish_plate(img, r, W * .72, H * .86, .8)
    elif i == 60:  # Le Mabouya : gastronomique, petite assiette dressée
        img[:] = lerp(C('#141a22'), C('#2a2a2e'), (YY / H)[..., None]); bokeh(img, r, 25, ['#ffd9a0', '#ffffff'], 10, H * .5, 10, 40, .35)
        table(img, r, H * .58, '#1e1a18')
        x, y = W * .5, H * .8; comp(img, C('#000000'), ellipse_m(x + 8, y + 12, 190, 46, 8) * .4)
        comp(img, C('#f4f2ee'), ellipse_m(x, y, 190, 50)); comp(img, C('#ebe7df'), ellipse_m(x, y + 2, 80, 20))
        comp(img, C('#d9a35a'), mask_poly([[(x - 40, y - 4), (x + 40, y - 10), (x + 44, y + 2), (x - 36, y + 8)]]))
        for k in range(7): sphere(img, x + r.u(-60, 60), y + r.u(-8, 10), r.u(3, 6), r.c(['#0f8f5a', '#d93a5b', '#f2b705']), .4)
        comp(img, C('#7a1a2a'), mask_draw(lambda d, s: d.arc([(x - 70) * s, (y - 20) * s, (x + 70) * s, (y + 20) * s], 20, 160, fill=255, width=int(3 * s))) * .8)
        candle(img, W * .85, H * .76)
    else:
        return False
    return True

_old_cat_scene = cat_scene
def cat_scene(img, r, p):
    if p['cat'] in ('plage', 'insolite', 'nautique') and beach_v(img, r, p): return
    if p['cat'] == 'resto' and resto_v(img, r, p): return
    _old_cat_scene(img, r, p)



# ================= variantes : distilleries, cascades, jardins, etc. =================
def cane_field(img, r, ytop, col='#5fa04a', n=160, dark=False):
    m = mask_draw(lambda d, s: [d.line([(x * s, H * s), ((x + r.u(-18, 18)) * s, (ytop + r.u(-30, 30)) * s)], fill=255, width=int(r.u(2, 4) * s)) for x in np.linspace(-20, W + 20, n) + r.u(0, 6)])
    comp(img, C(col), m)
    lv = mask_draw(lambda d, s: [d.line([(x * s, (ytop + r.u(-20, 40)) * s), ((x + r.u(-40, 40)) * s, (ytop + r.u(-50, 10)) * s)], fill=255, width=int(2 * s)) for x in np.linspace(-20, W + 20, n)])
    comp(img, C('#7fbf4a') if not dark else C('#5a3a6a'), lv)

def interior(img, r, wall='#3a2a1e', floor='#2a1e14'):
    img[:] = C(wall) * (0.7 + .4 * fbm(W, H, 20, r, 4)[..., None]); comp(img, C(floor), sstep(H * .72, H * .73, YY))
    img += (np.exp(-(((XX - W * .5) / 400) ** 2 + ((YY - 40) / 160) ** 2)) * .35)[..., None] * C('#ffcf8a')

def misc_v(img, r, p):
    i = p['id']
    if i == 10:   # Bologne : canne noire, maison de maître, Soufrière derrière
        hy = 200; sky(img, 'matin', hy, r, (.8, .2), .5); volcano_bg = mountains(img, r, 'matin', [(hy - 40, 120, .45, '#4b7a52')], hy)
        house(img, r, 330, hy + 30, 300, 110, '#f4efe4', '#2f5f4a', '#5a5a5a')
        cane_field(img, r, hy + 40, '#4a2a4a', 180, dark=True)
    elif i == 65:  # Karukera : chai de vieillissement
        interior(img, r)
        for row in range(3):
            for k in range(7):
                barrel(img, r, 90 + k * 130 + (row % 2) * 60, H - 50 - row * 80, 44 - row * 6, 70 - row * 8)
        img[:] = img * (0.65 + .5 * np.exp(-((XX - W * .5) / 500) ** 2))[..., None]
    elif i == 106:  # Damoiseau : moulin et mur peint
        hy = 220; sky(img, 'midi', hy, r, (.2, .2), .45)
        comp(img, C('#f4efe4'), mask_poly([[(0, hy - 90), (W * .55, hy - 90), (W * .55, hy + 60), (0, hy + 60)]]))
        mur = img.copy()
        for k in range(22):
            cx, cy = r.u(0, W * .55), r.u(hy - 90, hy + 60); rr = r.u(30, 80)
            pts = [(cx + rr * r.u(.5, 1.2) * math.cos(a), cy + rr * r.u(.5, 1.2) * math.sin(a) * .7) for a in np.linspace(0, math.tau, 9)[:-1]]
            comp(mur, C(r.c(['#d93a5b', '#f2b705', '#1f73c2', '#0f8f5a', '#e8742b', '#7a3e9d', '#2ec4c4'])), mask_poly([pts], 1))
        for k in range(6):
            ax = r.u(0, W * .45); a0 = r.u(0, 180); a1 = r.u(200, 360)
            comp(mur, C('#151515'), mask_draw(lambda d, s: d.arc([ax * s, (hy - 80) * s, (ax + 140) * s, (hy + 40) * s], a0, a1, fill=255, width=int(4 * s))))
        wm = mask_poly([[(0, hy - 90), (W * .55, hy - 90), (W * .55, hy + 60), (0, hy + 60)]]); comp(img, mur, wm)
        x = W * .75; comp(img, C('#a08a6a') * (0.8 + .3 * fbm(W, H, 4, r, 3)[..., None]), mask_poly([[(x - 50, hy + 60), (x + 50, hy + 60), (x + 34, hy - 110), (x - 34, hy - 110)]]))
        comp(img, C('#5a3a2a'), mask_poly([[(x - 40, hy - 110), (x + 40, hy - 110), (x, hy - 150)]]))
        comp(img, C('#7a7a70'), sstep(hy + 60, hy + 62, YY)); cane_field(img, r, hy + 80, '#5fa04a', 80)
    elif i == 107:  # Musée du Rhum : vitrines de bouteilles, maquette de bateau
        interior(img, r, '#4a3424', '#2e2016')
        for sh in range(3):
            y = 80 + sh * 70; comp(img, C('#6a4a2a'), mask_poly([[(60, y), (W * .55, y), (W * .55, y + 6), (60, y + 6)]]))
            for k in range(12):
                x = 80 + k * 38; h = r.u(36, 54); col = r.c(['#7a3a10', '#c08a3a', '#3a5a2a', '#5a1a0a', '#e0c070'])
                comp(img, C(col), mask_draw(lambda d, s: (d.rounded_rectangle([(x - 10) * s, (y - h + 14) * s, (x + 10) * s, y * s], radius=int(5 * s), fill=255), d.rectangle([(x - 3) * s, (y - h) * s, (x + 3) * s, (y - h + 16) * s], fill=255))))
        x, y = W * .78, H * .62
        comp(img, C('#6a3a1a'), mask_poly([[(x - 110, y), (x + 110, y), (x + 80, y + 30), (x - 80, y + 30)]]))
        for k, hh in enumerate((120, 150, 110)):
            mx = x - 60 + k * 60; comp(img, C('#3a2a1a'), mask_poly([[(mx - 2, y), (mx + 2, y), (mx + 2, y - hh), (mx - 2, y - hh)]]))
            comp(img, C('#f0e6cc'), mask_poly([[(mx - 30, y - hh + 20), (mx + 30, y - hh + 20), (mx + 26, y - 20), (mx - 26, y - 20)]]))
    elif i == 109:  # Séverin : roue à aubes et petit train dans les cannes
        hy = 190; sky(img, 'midi', hy, r, (.7, .2), .5); mountains(img, r, 'midi', [(hy, 60, .45, '#4b8a52')], hy)
        cane_field(img, r, hy + 70, '#5fa04a', 160)
        x, y = W * .25, H * .55
        comp(img, C('#5a3a22'), mask_draw(lambda d, s: (d.ellipse([(x - 90) * s, (y - 90) * s, (x + 90) * s, (y + 90) * s], outline=255, width=int(10 * s)), [d.line([(x * s, y * s), ((x + 90 * math.cos(a)) * s, (y + 90 * math.sin(a)) * s)], fill=255, width=int(6 * s)) for a in np.linspace(0, math.tau, 13)])))
        for k in range(4):
            tx = W * .5 + k * 110; comp(img, C(['#d93a2a', '#f2b705', '#1f73c2', '#0f8f5a'][k]), mask_poly([[(tx, H - 90), (tx + 96, H - 90), (tx + 96, H - 40), (tx, H - 40)]]))
            comp(img, C('#f4efe4'), mask_poly([[(tx - 4, H - 104), (tx + 100, H - 104), (tx + 100, H - 94), (tx - 4, H - 94)]]))
            for wx in (tx + 20, tx + 76): comp(img, C('#222222'), ellipse_m(wx, H - 36, 12, 12))
    elif i == 46:  # Carbet : chute très haute dans la brume
        rainforest_bg(img, r, 'matin', 30); x0 = W * .52
        cliff = mask_poly([[(x0 - 200, 20), (x0 + 220, 10), (x0 + 300, H), (x0 - 300, H)]]); g = fbm(W, H, 14, r, 5)
        comp(img, lerp(C('#2a3a2c'), C('#4f6a46'), g[..., None]), cliff); foliage(img, r, 70, 40, H * .8, 1.0, avoid=(x0, x0 + 26))
        waterfall(img, r, x0, x0 + 26, 14, H - 80, H - 50)
        comp(img, C('#eef4f4'), np.clip(fbm(W, H, 60, r, 4) * sstep(H * .1, 0, YY) * 1.4, 0, .8))
        rocks(img, r, 5, H - 15, .9, '#55524a')
    elif i == 48:  # Moreau : chute large en gorge
        rainforest_bg(img, r, 'midi', 60)
        comp(img, C('#3a3a30') * (0.7 + .5 * fbm(W, H, 10, r, 5)[..., None]), mask_poly([[(0, 30), (W * .3, 60), (W * .35, H), (0, H)]]))
        comp(img, C('#3a3a30') * (0.7 + .5 * fbm(W, H, 10, r, 5)[..., None]), mask_poly([[(W, 40), (W * .7, 70), (W * .65, H), (W, H)]]))
        foliage(img, r, 30, 20, 140, 1.0)
        waterfall(img, r, W * .38, W * .62, 70, H - 90, H - 60); rocks(img, r, 8, H - 25, 1.0, '#5d584f')
    elif i == 49:  # Cascade aux écrevisses : petite chute, bassin, baigneurs
        rainforest_bg(img, r, 'midi', 50); foliage(img, r, 80, 60, H * .55, 1.0, avoid=(W * .4, W * .56))
        comp(img, C('#4a4a40'), mask_poly([[(W * .3, 150), (W * .66, 150), (W * .7, 210), (W * .26, 210)]]))
        waterfall(img, r, W * .4, W * .56, 150, 220, 300)
        for k in range(3):
            x = W * (.35 + k * .14); comp(img, C('#6a4a32'), ellipse_m(x, 268, 8, 9)); comp(img, C('#2a8a9a'), ellipse_m(x, 280, 16, 5))
        rocks(img, r, 6, H - 15, .9, '#5d584f'); foliage(img, r, 14, H * .85, H + 40, 1.5)
    elif i == 50:  # Saut de la Lézarde : gorge sombre et bassin profond
        img[:] = lerp(C('#bcd8c8'), C('#1a2a1e'), (YY / H)[..., None] ** .6)
        for side in (0, 1):
            pts = [(0 if side == 0 else W, 0)] + [((W * .38 + r.u(-20, 20)) if side == 0 else (W * .62 + r.u(-20, 20)), y) for y in range(0, H + 1, 30)] + [(0 if side == 0 else W, H)]
            comp(img, C('#2e3a2c') * (0.6 + .6 * fbm(W, H, 8, r, 5)[..., None]), mask_poly([pts]))
        foliage(img, r, 40, 0, 120, 1.0)
        waterfall(img, r, W * .46, W * .54, 20, H - 110, H - 80)
        pm = ellipse_m(W * .5, H - 40, 200, 50); comp(img, lerp(C('#0e3a3a'), C('#2a7a6a'), fbm(W, H, 20, r, 4)[..., None]), pm)
    elif i == 47:  # Bassins Bleus : vasques bleues en escalier
        rainforest_bg(img, r, 'midi', 40); foliage(img, r, 80, 50, H * .5, 1.0)
        for k, (y, w) in enumerate(((170, 140), (240, 220), (320, 330))):
            comp(img, C('#6a655a') * (0.7 + .4 * fbm(W, H, 8, r, 4)[..., None]), ellipse_m(W * .5, y + 8, w + 30, 26 + k * 6))
            comp(img, lerp(C('#1f8fb0'), C('#7ee0e8'), fbm(W, H, 18, r, 4)[..., None]), ellipse_m(W * .5, y, w, 18 + k * 6))
            if k < 2: waterfall(img, r, W * .5 - 10, W * .5 + 10, y, y + 60, y + 70)
    elif i == 8:   # Maison du Cacao : cabosses sur le tronc
        garden(img, r, 'midi', False); img[:] = blur_img(img, 3)
        tx = W * .45; comp(img, C('#5a4632') * (0.7 + .5 * fbm(W, H, 4, r, 4, .3, 2)[..., None]), mask_poly([[(tx - 40, 0), (tx + 40, 0), (tx + 50, H), (tx - 50, H)]]))
        for k in range(7):
            y = 40 + k * 44 + r.u(-10, 10); side = 1 if k % 2 else -1; x = tx + side * 62
            g = fbm(W, H, 3, r, 2); comp(img, C(r.c(['#e08a2a', '#d9a32a', '#b8502a', '#9ab83a'])) * (0.75 + .4 * g[..., None]) * (0.8 + .35 * sstep(x + 30 * side, x - 30 * side, XX)[..., None]), ellipse_m(x, y, 26, 44))
            comp(img, C('#000000'), mask_draw(lambda d, s: [d.arc([(x - 26 + j * 8) * s, (y - 44) * s, (x - 10 + j * 8) * s, (y + 44) * s], 270, 90, fill=255, width=int(1.5 * s)) for j in range(4)]) * .25)
    elif i == 9:   # Grand Café : rangs de bananiers
        hy = 150; sky(img, 'midi', hy, r, (.6, .15), .5); mountains(img, r, 'midi', [(hy, 70, .45, '#4b8a52')], hy)
        comp(img, C('#7a6a4a'), sstep(hy + 20, hy + 22, YY))
        for row in range(4):
            y = hy + 60 + row * 60; s = .5 + row * .35
            for k in range(int(10 / s)):
                x = k * 110 * s + (row % 2) * 50 * s + r.u(-10, 10)
                comp(img, C('#6a7a3a'), mask_poly([[(x - 6 * s, y), (x + 6 * s, y), (x + 4 * s, y - 90 * s), (x - 4 * s, y - 90 * s)]]))
                for a in np.linspace(-2.8, -.3, 6):
                    ex, ey = x + math.cos(a) * 90 * s, y - 90 * s + math.sin(a) * 70 * s
                    comp(img, C(r.c(['#4f8a3a', '#5f9a44', '#3f7a32'])), mask_poly([[(x, y - 90 * s), ((x + ex) / 2 - 14 * s, (y - 90 * s + ey) / 2 - 10 * s), (ex, ey), ((x + ex) / 2 + 14 * s, (y - 90 * s + ey) / 2 + 10 * s)]]))
    elif i == 15:  # Valombreuse : allée fleurie, héliconias, kiosque
        garden(img, r, 'midi', False); img[:] = blur_img(img, 5)
        comp(img, C('#c9b48a') * (0.85 + .2 * fbm(W, H, 4, r, 3)[..., None]), mask_poly([[(W * .45, H * .45), (W * .55, H * .45), (W * .8, H), (W * .2, H)]]))
        x = W * .5; comp(img, C('#f4efe4'), mask_poly([[(x - 50, 150), (x + 50, 150), (x + 50, 156), (x - 50, 156)]])); comp(img, C('#7a3a2a'), mask_poly([[(x - 60, 150), (x, 110), (x + 60, 150)]]))
        for k in range(10):
            hx = r.u(0, W * .3) if k % 2 else r.u(W * .7, W); hy2 = r.u(H * .5, H * .9)
            for j in range(5): comp(img, C(r.c(['#e2343a', '#f2b705', '#e8742b'])), mask_poly([[(hx, hy2 - j * 16), (hx + 22, hy2 - j * 16 - 6), (hx, hy2 - j * 16 - 12)]]))
    elif i == 25:  # Jardin de Deshaies : bassin de nénuphars et flamants
        rainforest_bg(img, r, 'midi', 60); foliage(img, r, 70, 60, H * .55, 1.0)
        pm = sstep(H * .55, H * .56, YY); comp(img, lerp(C('#2a6a5a'), C('#6ab0a0'), fbm(W, H, 30, r, 4, 3, .5)[..., None]), pm)
        for k in range(14): comp(img, C('#3f8a3a'), ellipse_m(r.u(0, W), r.u(H * .6, H * .95), r.u(14, 26), r.u(5, 9)))
        for k in range(5): sphere(img, r.u(0, W), r.u(H * .62, H * .95), 7, '#f2a0c0', .4)
        for k in range(3):
            x, y = W * (.55 + k * .1), H * .62
            comp(img, C('#f08aa0'), ellipse_m(x, y - 40, 20, 13)); comp(img, C('#f08aa0'), mask_draw(lambda d, s: (d.line([((x + 12) * s, (y - 46) * s), ((x + 22) * s, (y - 80) * s)], fill=255, width=int(4 * s)), d.line([(x * s, (y - 28) * s), (x * s, (y + 6) * s)], fill=255, width=int(2 * s)))))
            comp(img, C('#f08aa0'), ellipse_m(x + 24, y - 82, 6, 5))
    elif i == 24:  # Parc des Mamelles : canopée et raton laveur sur une branche
        garden(img, r, 'matin', False); img[:] = blur_img(img, 5)
        comp(img, C('#5a4632') * (0.8 + .3 * fbm(W, H, 4, r, 3)[..., None]), mask_poly([[(0, H * .62), (W, H * .55), (W, H * .62), (0, H * .7)]]))
        x, y = W * .5, H * .55
        comp(img, C('#6e6a64'), ellipse_m(x, y, 60, 30)); comp(img, C('#7a766e'), ellipse_m(x - 60, y - 14, 26, 22))
        comp(img, C('#1e1c1a'), ellipse_m(x - 64, y - 16, 18, 7)); comp(img, C('#f4f2ee'), ellipse_m(x - 64, y - 26, 16, 5))
        comp(img, C('#111111'), ellipse_m(x - 82, y - 10, 4, 4))
        for k in range(5): comp(img, C('#3a3632' if k % 2 else '#8a867e'), mask_poly([[(x + 54 + k * 10, y - 10), (x + 64 + k * 10, y - 10), (x + 66 + k * 10, y + 14), (x + 56 + k * 10, y + 14)]]))
    elif i == 14:  # Mémorial ACTe : bâtiment noir à résille argentée
        hy = 220; sky(img, 'midi', hy, r, (.75, .2), .4); sea(img, 'midi', hy, r, sunx=.75)
        comp(img, C('#151515') * (0.85 + .2 * fbm(W, H, 3, r, 2)[..., None]), mask_poly([[(80, hy - 110), (W - 80, hy - 120), (W - 80, hy + 70), (80, hy + 70)]]))
        mesh = mask_draw(lambda d, s: [d.line([((120 + k * 26) * s, (hy - 110) * s), ((100 + k * 26 + r.u(-20, 20)) * s, (hy + 60) * s)], fill=255, width=int(2 * s)) for k in range(30)])
        comp(img, C('#cfd4d8'), mesh * .9)
        comp(img, C('#9a9a92'), sstep(hy + 70, hy + 72, YY)); palm(img, r, 40, H + 10, 260, .4)
    elif i == 104:  # Habitation Murat : maison de maître et moulin en pierre
        hy = 210; sky(img, 'midi', hy, r, (.3, .2), .45); comp(img, C('#6aa04a') * (0.8 + .3 * fbm(W, H, 6, r, 3)[..., None]), sstep(hy - 2, hy, YY))
        house(img, r, 120, hy + 30, 360, 130, '#f4efe4', '#3a5a6a', '#7a3a2a')
        x = W * .74; comp(img, C('#a8977a') * (0.7 + .4 * fbm(W, H, 4, r, 4)[..., None]), mask_poly([[(x - 70, hy + 60), (x + 70, hy + 60), (x + 50, hy - 100), (x - 50, hy - 100)]]))
        comp(img, C('#2a1e14'), mask_draw(lambda d, s: d.rounded_rectangle([(x - 14) * s, (hy + 10) * s, (x + 14) * s, (hy + 60) * s], radius=int(12 * s), fill=255)))
        palm(img, r, 920, H + 10, 280, -.5)
    elif i in (4, 6):  # Bel'Mangrov en bateau / paddle debout
        mangrove(img, r, 'matin', False); x, y = W * .5, H - 70
        if i == 4:
            comp(img, C('#f4f2ec'), mask_poly([[(x - 150, y), (x + 160, y - 6), (x + 130, y + 18), (x - 120, y + 22)]]))
            comp(img, C('#1f73c2'), mask_poly([[(x - 140, y - 50), (x + 140, y - 56), (x + 140, y - 46), (x - 140, y - 40)]]))
            for k in range(5): comp(img, C('#2e3b48'), ellipse_m(x - 100 + k * 50, y - 16, 10, 16)); comp(img, C('#7a5338'), ellipse_m(x - 100 + k * 50, y - 36, 8, 8))
        else:
            comp(img, C('#f2b705'), mask_poly([[(x - 120, y), (x + 120, y - 2), (x + 110, y + 8), (x - 110, y + 10)]]))
            comp(img, C('#2e3b48'), mask_poly([[(x - 10, y - 4), (x + 10, y - 4), (x + 8, y - 70), (x - 8, y - 70)]])); comp(img, C('#7a5338'), ellipse_m(x, y - 82, 10, 12))
            comp(img, C('#e9e9e9'), mask_draw(lambda d, s: d.line([((x + 30) * s, (y - 110) * s), ((x + 40) * s, (y + 10) * s)], fill=255, width=int(4 * s))))
    else:
        return False
    return True

_old_cat_scene2 = cat_scene
def cat_scene(img, r, p):
    if misc_v(img, r, p): return
    _old_cat_scene2(img, r, p)

if __name__ == '__main__':
    P = json.load(open(sys.argv[1])); outdir = sys.argv[2]
    only = set(int(x) for x in sys.argv[3].split(',')) if len(sys.argv) > 3 else None
    for p in P:
        if only and p['id'] not in only: continue
        render(p, f"{outdir}/{p['id']}.jpg"); print(p['id'], end=' ', flush=True)
