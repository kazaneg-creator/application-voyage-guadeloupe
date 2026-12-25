"""Recadre le phare du Sentier Montana (25/12/2026, accord de l'utilisateur) : le sujet descend de 150 px pour que son sommet rouge
ne soit plus caché par la barre « 92 / 116 » des fiches sur téléphone. Le ciel uni du haut (60 premières lignes) est étiré, le bas de l'herbe est coupé.
L'original n'est pas modifié. Ensuite : python3 src/photos.py && ./build.sh"""
import os
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
D = 'photos/originales/sentier-montana-2026-12-25/'; N, C = 150, 60
im = Image.open(D + '129_phare-pointe-double.jpg').convert('RGB'); w, h = im.size
o = Image.new('RGB', (w, h)); o.paste(im.crop((0, C, w, h - N)), (0, C + N))
o.paste(im.crop((0, 0, w, C)).resize((w, C + N), Image.BICUBIC), (0, 0))
os.makedirs('photos/recadrees', exist_ok=True); o.save('photos/recadrees/129_phare-pointe-double.jpg', quality=95)
