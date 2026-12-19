"""Version publique : copie de build/pwa vers public/, le prénom de l'auteur du tableau remplacé par « l'auteur »."""
import os, re, shutil, hashlib
SRC = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(SRC)
B, D = ROOT + '/build/pwa', ROOT + '/public'
shutil.rmtree(D, ignore_errors=True); shutil.copytree(B, D)
for f in ('index.html', 'LISEZ-MOI.md'):
    p = D + '/' + f; s = open(p).read()
    s = s.replace('ncontournables de Marc', 'ncontournables du carnet').replace("'Note Marc'", "'Note de l’auteur'").replace("'Marc, dans son carnet'", "'L’auteur du carnet'")
    s = re.sub(r'\bde Marc\b', 'de l’auteur', s); s = re.sub(r'\bpar Marc\b', 'par l’auteur', s); s = re.sub(r'\bMarc\b', 'l’auteur', s)
    open(p, 'w').write(s)
h = hashlib.sha1(open(D + '/index.html', 'rb').read()).hexdigest()[:8]
p = D + '/sw.js'; s = open(p).read(); s = re.sub(r"const VERSION = 'gwada-[0-9a-f]+'", "const VERSION = 'gwada-p%s'" % h, s); open(p, 'w').write(s)
open(D + '/.nojekyll', 'w').close()
print('public ok', h)
