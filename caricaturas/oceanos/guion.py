"""Cortes -> voz_o.json: inicio, volumen por cuadro (30 fps), inicio de cada palabra y grupos de subtitulo de 1 a 3 palabras.  python guion.py CORTES SALIDA.json"""
import sys, json, wave, re, unicodedata, difflib, glob, numpy as np
d = sys.argv[1]; pal = sorted(sum([json.load(open(f)) for f in glob.glob(d + '/pal*.json')], []), key=lambda r: r['n'])
T = [re.match(r'\d+\. ([^:(]+?)(?: \(.*?\))?: (.*)', l).groups() for l in open('oceanos/COMANDO-VOCES.txt') if re.match(r'\d+\. ', l)]
QUIEN = {'NARRADORA': 'n', 'BROTE': 'b', 'VALE': 'v', 'PROFE FOCO': 'f', 'DOÑA TUNA': 't', 'DON CHON': 'c', 'UGA': 'u', 'ABUELA': 'a'}
# silencio antes de la linea (lo demas .22): remates, tarjetas de hora y momentos con aire
G = {1: .12, 2: .45, 3: .45, 5: .40, 6: .30, 7: .35, 8: .75, 9: .55, 11: .40, 12: 1.05, 13: .35, 14: .45, 15: .40, 16: .35, 17: .45, 20: .45, 21: .18, 22: .40, 25: .30, 27: .45, 31: .35, 32: .45, 35: .40, 38: .45,
     39: 1.00, 42: .55, 44: .40, 46: .30, 48: .65, 49: .40, 50: .40, 51: .18, 52: 1.00, 54: .35, 58: .45, 59: .55, 62: .55, 64: .45, 65: .45, 66: 1.05, 68: .45, 71: .45, 75: .40, 77: .45, 79: .18, 81: .50, 82: .45, 84: .45,
     85: 1.00, 88: .45, 90: .30, 91: .40, 92: .40, 98: .65, 102: .40, 105: .40, 106: 1.00, 110: .35, 111: .45, 112: .60, 114: .40, 115: 1.05, 116: .45, 117: .55, 118: .35, 119: .50, 120: .50, 121: .35, 122: .35, 123: .40, 124: .40, 125: .90,
     126: .45, 128: .45, 129: .45, 130: .40, 131: .35, 132: .55, 133: .95, 134: .55, 135: .95, 136: .40, 137: .40, 139: .45, 140: .45, 141: .30, 142: .30, 143: .55, 145: .45, 147: .60, 148: .40, 149: .45, 150: .45, 151: .22, 152: .50, 153: 1.10, 154: .70, 155: .70, 156: .45,
     157: .30, 158: .35, 161: .55, 162: .45, 163: .45, 164: .90, 167: .55, 168: .30, 169: .45, 172: .55, 173: 1.00, 174: .50, 175: .12, 176: .55}
lim = lambda s: re.sub('[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()); R = []; t = 0
for P, (q, x) in zip(pal, T):
    n = P['n']; w = wave.open(f'{d}/{n:03}.wav'); a = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; h = w.getframerate() // 30; D = len(a) / w.getframerate(); t += G.get(n, .22)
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
