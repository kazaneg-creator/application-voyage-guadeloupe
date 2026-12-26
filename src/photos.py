"""Fabrique les tailles de photo de l'appli à partir des originaux (24/12/2026).
Pour chaque lieu : vignette t/ 240, moyenne 1200 (gardée hors connexion), h/ 1800 (bandeaux plein écran, gardée hors
connexion) et x/ jusqu'à 2400 (chargée seulement sur tablette et ordinateur). Une image n'est jamais agrandie.
Entrée : src/photos_src.json {nom dans l'appli: [original, position du recadrage 3:2 de 0 à 1]} et tout fichier
photos/originales/galerie-2-69/N.(jpg|png|webp). Sortie : src/photos_tailles.json, lu par base_patch.py.
  python3 src/photos.py          → tout ce qui manque ou dont l'original est plus récent
  python3 src/photos.py --force  → tout refaire"""
import glob, json, os, re, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageOps
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
A = 'app/img/'
FORCE = '--force' in sys.argv

def table():
    T = json.load(open('src/photos_src.json'))
    for f in glob.glob('photos/originales/galerie-2-69/*'):
        m = re.fullmatch(r'0*(\d+)(?:[_ -].*)?\.(jpe?g|png|webp)', os.path.basename(f), re.I)
        if m and 2 <= int(m[1]) <= 69: T[m[1]] = [f, .5]
    return T

def one(a):
    k, (src, pos) = a
    im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
    w, h = im.size; cw, ch = (h * 1.5, h) if w / h > 1.5 else (w, w / 1.5)
    box = ((w - cw) * pos, (h - ch) * pos); box = (box[0], box[1], box[0] + cw, box[1] + ch)
    maison = k.startswith('m/')
    def save(p, W, q):
        if not FORCE and os.path.exists(p) and os.path.getmtime(p) >= os.path.getmtime(src) and Image.open(p).width >= min(W, int(cw)) - 1: return
        W = min(W, int(cw)); os.makedirs(os.path.dirname(p), exist_ok=True)
        r = im.resize((W, round(W / 1.5)), Image.LANCZOS, box=box)
        r.save(p, quality=q, method=6) if p.endswith('webp') else r.save(p, quality=q, progressive=True, optimize=True)
    if maison: save(f'{A}x/{k[2:]}.webp', 2400, 80); return
    if k == 'h/des': save(A + 'h/des.jpg', 1800, 80); return
    old = Image.open(f'{A}{k}.jpg').width if os.path.exists(f'{A}{k}.jpg') else 0
    if old < min(1200, int(cw)): save(f'{A}{k}.jpg', 1200, 80)
    if 'galerie-2-69' in src or 'sentier-montana' in src or 'datcha' in src or 'desirade-restaurants' in src or 'recadrees' in src: save(f'{A}{k}.jpg', 1200, 80); save(f'{A}t/{k}.jpg', 240, 80)
    if os.path.exists(f'{A}h/{k}.jpg'): save(f'{A}h/{k}.jpg', 1800, 80)
    if cw > 1300: save(f'{A}x/{k}.jpg', 2400, 82)

def sizes():
    """{nom: [largeur t, moyenne, h, x]}, 0 quand la taille n'existe pas"""
    W = lambda p: Image.open(p).width if os.path.exists(p) else 0
    R = {}
    for f in sorted(glob.glob(A + '*.jpg')):
        k = os.path.basename(f)[:-4]
        w, h = Image.open(f).size
        if abs(w / h - 1.5) > .02: continue
        R[k] = [W(f'{A}t/{k}.jpg'), w, W(f'{A}h/{k}.jpg'), W(f'{A}x/{k}.jpg')]
    for f in sorted(glob.glob(A + 'm/*.webp')):
        k = os.path.basename(f)[:-5]
        R['m' + k] = [W(f'{A}m/t/{k}.webp'), Image.open(f).width, 0, W(f'{A}x/{k}.webp')]
    return R

if __name__ == '__main__':
    T = table()
    with ProcessPoolExecutor(4) as ex: list(ex.map(one, T.items()))
    R = sizes(); json.dump(R, open('src/photos_tailles.json', 'w'), separators=(',', ':'))
    print(len(T), 'originaux,', sum(1 for v in R.values() if v[3]), 'photos HD,', round(sum(os.path.getsize(f) for f in glob.glob(A + 'x/*')) / 1e6, 1), 'Mo')
