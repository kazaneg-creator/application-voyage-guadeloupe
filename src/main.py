"""Main qui montre la glisse (24/12/2026) : recadre, cale le bout de l'index au même endroit, efface le poignet en douceur."""
import os
import numpy as np
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
D = 'photos/originales/main-glisser-2026-12-24/'
W, H, TX, TY = 560, 900, 120, 14  # toile et position du bout de l'index
# la main 3D (main-3d.png, index en 346.6, 111, échelle 1) a été essayée ; l'utilisateur a choisi la photo
for f, out, (x, y), k in ((D + 'main-photo.webp', 'main-photo', (385.6, 136), .98),):
    a = np.asarray(Image.open(f).convert('RGBA')).astype(float)
    a[..., 3][a[..., 3] < 12] = 0
    a[..., :3] *= a[..., 3:] / 255  # couleurs prémultipliées : pas de liseré clair au redimensionnement
    im = [Image.fromarray(a[..., c].astype('float32')).transform((W, H), Image.AFFINE, (1 / k, 0, x - TX / k, 0, 1 / k, y - TY / k), Image.BICUBIC).resize((W // 2, H // 2), Image.LANCZOS) for c in range(4)]
    b = np.stack([np.asarray(c) for c in im], -1).clip(0, 255)
    al = b[..., 3:].copy(); rgb = np.where(al > 0, b[..., :3] * 255 / np.maximum(al, 1), 0)
    yy = np.arange(H // 2) / (H // 2); fade = np.clip((.93 - yy) / .23, 0, 1); fade = fade * fade * (3 - 2 * fade)
    al = al * fade[:, None, None]
    Image.fromarray(np.concatenate([rgb, al], -1).clip(0, 255).round().astype('uint8'), 'RGBA').save(f'app/img/{out}.webp', quality=88, method=6)
    print(out, os.path.getsize(f'app/img/{out}.webp'))
