"""Version publique : copie de build/pwa vers public/, le prénom de l'auteur du tableau remplacé par « l'auteur »."""
import os, re, shutil, hashlib
SRC = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(SRC)
B, D = ROOT + '/build/pwa', ROOT + '/public'
shutil.rmtree(D, ignore_errors=True); shutil.copytree(B, D)
for f in ('index.html', 'LISEZ-MOI.md'):
    p = D + '/' + f; s = open(p).read()
    s = s.replace('ncontournables de Marc', 'ncontournables du carnet').replace("'Note Marc'", "'Note de l’auteur'").replace("'Marc, dans son carnet'", "'L’auteur du carnet'")
    s = re.sub(r'\bde Marc\b', 'de l’auteur', s); s = re.sub(r'\bpar Marc\b', 'par l’auteur', s); s = re.sub(r'\bMarc\b', 'l’auteur', s)
    if f == 'index.html':
        U = 'https://kazaneg-creator.github.io/application-voyage-guadeloupe/'
        og = ('<meta property="og:type" content="website">\n<meta property="og:title" content="Le carnet · Gwada, carnet de route">\n'
              '<meta property="og:description" content="Programme jour par jour, carte, fiches de lieux et horaires pour un voyage en Guadeloupe. Fonctionne hors connexion.">\n'
              '<meta property="og:url" content="' + U + '">\n<meta property="og:image" content="' + U + 'icons/og-1024.jpg">\n'
              '<meta property="og:image:width" content="1024">\n<meta property="og:image:height" content="1024">\n<meta property="og:image:alt" content="Le carnet : palmier, soleil et plage">\n'
              '<meta name="twitter:card" content="summary_large_image">\n')
        assert s.count('<link rel="manifest"') == 1
        s = s.replace('<link rel="manifest"', og + '<link rel="manifest"', 1)
    open(p, 'w').write(s)
h = hashlib.sha1(open(D + '/index.html', 'rb').read()).hexdigest()[:8]
p = D + '/sw.js'; s = open(p).read(); s = re.sub(r"const VERSION = 'gwada-[0-9a-f]+'", "const VERSION = 'gwada-p%s'" % h, s); open(p, 'w').write(s)
open(D + '/.nojekyll', 'w').close()
print('public ok', h)
