"""Cortes -> voz_r.json: inicio, volumen por cuadro (30 fps), inicio de cada palabra y grupos de subtitulo de 1 a 3 palabras.  python guion.py CORTES SALIDA.json"""
import sys, json, wave, re, unicodedata, difflib, glob, numpy as np
d = sys.argv[1]; pal = sorted(sum([json.load(open(f)) for f in glob.glob(d + '/pal*.json')], []), key=lambda r: r['n'])
T = [re.match(r'\d+\. ([^:(]+?)(?: \(.*?\))?: (.*)', l).groups() for l in open('regreso/COMANDO-VOCES.txt') if re.match(r'\d+\. ', l)]
QUIEN = {'NARRADORA': 'n', 'BROTE': 'b', 'VALE': 'v', 'PROFE FOCO': 'f', 'DOÑA TUNA': 't', 'DON CHON': 'c', 'UGA': 'u', 'ABUELA': 'a'}
# silencio antes de la linea (lo demas .13): remates, cambios de tema y momentos con aire
G = {1: .25, 3: .30, 8: .55, 9: .45, 13: .25, 14: .25, 16: .35, 20: .45, 23: .3, 24: .3, 27: .35, 33: .45, 36: .55, 40: .5, 41: .35, 42: .4, 45: .4, 51: .35, 54: .45, 55: .3, 58: .3, 63: .35, 67: .45, 68: .35, 70: .3, 72: .4, 73: .25, 78: .4, 79: .5, 82: .3, 84: .45, 85: .4, 86: .45, 88: .4, 90: .4, 91: .7, 92: .55, 93: .5, 94: .5, 95: .35, 98: .5, 99: .4, 100: .5, 103: .3, 105: .35, 106: .5, 107: .6, 108: .5, 110: .45, 111: .35, 112: .5, 113: .4, 114: 1.5, 115: 2.4, 117: .8, 118: .5, 119: .45, 121: .45}
lim = lambda s: re.sub('[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()); R = []; t = 0
for P, (q, x) in zip(pal, T):
    n = P['n']; w = wave.open(f'{d}/{n:03}.wav'); a = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; h = w.getframerate() // 30; D = len(a) / w.getframerate(); t += G.get(n, .13)
    e = np.array([np.sqrt(np.mean(a[i:i + h] ** 2)) for i in range(0, len(a), h)]); e = np.clip(e / np.percentile(e, 92), 0, 1); ps = x.split(); act = np.where(e > .08)[0]; i0, i1 = act[0] / 30, min(D, act[-1] / 30 + .04)
    A = ''.join(map(lim, ps)); ia = np.cumsum([0] + [len(lim(y)) for y in ps]); B = ''.join(lim(y[0]) for y in P['w']); tb = []
    for y in P['w']:
        k = len(lim(y[0])); tb += list(np.linspace(max(0, y[1]), max(y[1] + .02, y[2]), k, endpoint=False)) if k else []
    px, py = [0], [i0]
    for m in difflib.SequenceMatcher(None, A, B, False).get_matching_blocks():
        if m.size >= 3: px += [m.a + k for k in range(m.size)]; py += [tb[m.b + k] for k in range(m.size)]
    o = np.argsort(px, kind='stable'); px = np.array(px)[o]; py = np.array(py)[o]; px = np.r_[px, len(A)]; py = np.r_[py, i1]; tp = np.clip(np.maximum.accumulate(np.interp(ia[:-1], px, py)), 0, max(0, i1 - .08)); tp[0] = min(tp[0], i0 + .03)
    g = []; c = []
    for k, y in enumerate(ps):   # grupos: corta en puntuacion, a las 3 palabras o si queda muy largo
        c.append(k); corto = len(c) == 1 and len(lim(y)) <= 3 and k + 1 < len(ps) and y[-1] not in '.!?'
        largo = sum(len(ps[j]) + 1 for j in c) + (len(ps[k + 1]) if k + 1 < len(ps) else 0) > 22
        if (y[-1] in '.,!?:' and not corto) or len(c) == 3 or largo: g.append(c); c = []
    if c: g.append(c)
    for i in range(len(g) - 1, 0, -1):   # ningun grupo de menos de .22 s: se une al anterior
        fin = tp[g[i + 1][0]] if i + 1 < len(g) else D
        if fin - tp[g[i][0]] < .22 and len(g[i - 1]) + len(g[i]) <= 4: g[i - 1] += g[i]; del g[i]
    F = [[c[0], c[-1], round(t + (tp[c[0]] if i else 0), 3), round(t + (tp[g[i + 1][0]] if i + 1 < len(g) else D), 3)] for i, c in enumerate(g)]
    R.append({'q': QUIEN[q], 't': round(t, 3), 'f': round(t + D, 3), 'e': [round(float(v), 2) for v in e], 'p': [round(t + float(v), 3) for v in tp], 'w': ps, 'g': F}); t += D
json.dump(R, open(sys.argv[2], 'w'), ensure_ascii=False); print('fin de la voz', round(t, 2))
for i, r in enumerate(R):
    c = [f for f in r['g'] if f[3] - f[2] < .16]
    if c: print(i + 1, 'cortitos', [(' '.join(r['w'][f[0]:f[1] + 1]), round(f[3] - f[2], 2)) for f in c])
if len(sys.argv) > 3:
    for i, r in enumerate(R): print(i + 1, r['q'], r['t'], r['f'], ' '.join(f'{w}@{p - r["t"]:.2f}' for w, p in zip(r['w'], r['p'])))
