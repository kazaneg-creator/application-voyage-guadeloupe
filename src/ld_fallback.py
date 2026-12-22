"""Couleurs de secours pour light-dark() (22/12/2026).
Les navigateurs d'avant 2024 (Safari < 17.5, Chrome < 123, fréquents sur tablette) ignorent light-dark() :
les fonds devenaient transparents. Pour chaque « prop:light-dark(A,B) » :
- propriété normale : « prop:A » est ajouté avant (mode clair) ; la valeur B est redonnée en mode sombre, seulement
  pour les navigateurs sans light-dark() (@supports not) ;
- variable (--x) : une variable accepte toute valeur, un ancien navigateur y garderait light-dark() ; on y met donc A,
  et B en mode sombre pour tous les navigateurs.
Le bloc sombre suit immédiatement la règle d'origine, avec :where() : même priorité et même ordre qu'avant."""
import re, sys
F = sys.argv[1] if len(sys.argv) > 1 else 'app/index.html'
S = open(F).read()
if '/*ld*/' in S: sys.exit()

def args(s, i):
    d, k, parts = 0, i, []
    while True:
        c = s[k]
        if c == '(': d += 1
        elif c == ')':
            if d == 0: parts.append(s[i:k]); return parts[0].strip(), parts[1].strip(), k + 1
            d -= 1
        elif c == ',' and d == 0: parts.append(s[i:k]); i = k + 1
        k += 1

DECL = re.compile(r'(--[\w-]+|[a-z-]+)\s*:\s*light-dark\(')
def fix_decls(body):
    out, dark, modern, pos = [], [], [], 0
    for m in DECL.finditer(body):
        if m.start() < pos: continue
        a, b, e = args(body, m.end())
        r = re.match(r'\s*!important', body[e:]); imp = '!important' if r else ''
        if r: e += r.end()
        p = m.group(1)
        # avec var(), un ancien navigateur accepte la déclaration puis l'abandonne : la version light-dark() part dans un @supports
        vv = 'var(' in a or 'var(' in b
        out.append(body[pos:m.start()] + (f'{p}:{a}{imp}' if p.startswith('--') or vv else f'{p}:{a}{imp};{p}:light-dark({a},{b}){imp}'))
        if vv and not p.startswith('--'): modern.append(f'{p}:light-dark({a},{b}){imp}')
        dark.append((p, b, imp)); pos = e
    out.append(body[pos:]); return ''.join(out), dark, modern

def dsel(sel, cond):
    r = []
    for x in sel.split(','):
        x = x.strip()
        if not x or 'data-theme=light' in x: continue
        if 'data-theme=dark' in x: r.append(x); continue
        r.append(':root:where(' + cond + ')' + x[5:] if x.startswith(':root') else f':where(:root{cond}) {x}')
    return ','.join(r)

def dark_block(h, decls):
    out = ''
    for grp, sup in ((('--',), False), ((), True)):
        dl = [x for x in decls if x[0].startswith('--') != sup]
        if not dl: continue
        body = ';'.join(f'{p}:{v}{im}' for p, v, im in dl)
        s1, s2 = dsel(h, '[data-theme=dark]'), dsel(h, ':not([data-theme=light])')
        blk = (f'{s1}{{{body}}}' if s1 else '') + (f'@media (prefers-color-scheme:dark){{{s2}{{{body}}}}}' if s2 else '')
        if blk: out += ('@supports not (color:light-dark(#000,#fff)){' + blk + '}') if sup else blk
    return out

def walk(css, inlight=False):
    out, i = [], 0
    while i < len(css):
        j = css.find('{', i)
        if j < 0: out.append(css[i:]); break
        head = css[i:j]; d, k = 1, j + 1
        while d:
            if css[k] == '{': d += 1
            elif css[k] == '}': d -= 1
            k += 1
        body = css[j + 1:k - 1]; h = head.strip()
        if h.startswith('@media') or h.startswith('@supports'):
            out.append(f'{head}{{{walk(body, inlight or "prefers-color-scheme:light" in h.replace(" ", ""))}}}')
        elif h.startswith('@'):
            out.append(css[i:k])
        else:
            b2, dl, md = fix_decls(body); out.append(f'{head}{{{b2}}}')
            if md: out.append('@supports (color:light-dark(#000,#fff)){' + h + '{' + ';'.join(md) + '}}')
            if dl and not inlight: out.append(dark_block(h, dl))
        i = k
    return ''.join(out)

a = S.index('<style'); a = S.index('>', a) + 1; b = S.index('</style>', a)
css = walk(S[a:b])
rest = re.sub(r'background:light-dark\(([^,()]+),([^()]+)\)', r'background:\1;background:light-dark(\1,\2)', S[b:])
S = S[:a] + '/*ld*/' + css + S[b:b] + rest
open(F, 'w').write(S); print('ld ok', css.count('light-dark('), 'déclarations')
