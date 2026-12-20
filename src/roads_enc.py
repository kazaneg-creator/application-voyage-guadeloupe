# Encode le réseau routier (src/roads.json) en chaîne compacte : entiers zigzag, base 64, 5 bits par caractère + bit de suite.
import json
A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
def enc(vals):
    out = []
    for v in vals:
        z = v * 2 if v >= 0 else -v * 2 - 1
        while z >= 32:
            out.append(A[(z & 31) | 32]); z >>= 5
        out.append(A[z])
    return ''.join(out)
def encode(path):
    d = json.load(open(path)); n = d['n']; E = d['e']; v = [len(n) // 2]; px = py = 0
    for i in range(0, len(n), 2):
        v += [n[i] - px, n[i + 1] - py]; px, py = n[i], n[i + 1]
    v.append(len(E)); pa = 0
    for e in E:
        pts = e[3:]; v += [e[0] - pa, e[1] - e[0], round(e[2] * 10), len(pts) // 2] + pts; pa = e[0]
    return json.dumps({'o': d['o'], 's': enc(v), 'src': d.get('src', '')}, separators=(',', ':'))
