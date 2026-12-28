"""Esculpe a Nico (19) en pose de reposo con esqueleto y pesos.  python esculpir.py SALIDA.bin  (malla + huesos para motor3d.js)"""
import sys, os, json, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, multiprocessing as mp; from concurrent.futures import ProcessPoolExecutor; from formas import *
def ruido(P, f, a): return a * (np.sin(P[..., 0] * f + 2 * np.sin(P[..., 2] * f * .6)) * np.sin(P[..., 2] * f * 1.1 + P[..., 1] * f * .7))
def cabeza(P):
    k = elip(P, (0, .01, 1.645), (.192, .186, .19)); k = une(k, elip(P, (0, -.045, 1.505), (.132, .122, .112)), .09); k = une(k, elip(P, (0, -.105, 1.425), (.055, .045, .034)), .06)
    for x in (-1, 1):
        k = une(k, elip(P, (x * .085, -.105, 1.515), (.06, .05, .05)), .05)
        o = elip(P, (x * .198, .03, 1.575), (.022, .04, .056)); o = quita(o, elip(P, (x * .218, .012, 1.58), (.016, .025, .038)), .012); k = une(k, o, .014)
    k = une(k, elip(P, (0, -.178, 1.548), (.027, .034, .022)), .016)
    return une(k, cono(P, (0, .02, 1.45), (0, .02, 1.26), .06, .068), .03)
def pelo(P):
    k = elip(P, (0, .03, 1.68), (.209, .20, .185)); k = quita(k, elip(P, (0, -.225, 1.61), (.184, .20, .203)), .008); k = np.maximum(k, 1.605 - .6 * P[..., 1] - P[..., 2])
    L = [(-.15, -.10, 1.74, -.05, -.03, .06), (-.11, -.14, 1.78, -.02, -.07, .10), (-.05, -.16, 1.80, .05, -.09, .13), (.02, -.165, 1.80, .11, -.08, .14), (.09, -.145, 1.78, .13, -.05, .10), (.15, -.09, 1.74, .10, -.02, .06),
         (-.13, -.02, 1.80, -.07, -.01, .12), (-.06, -.05, 1.84, -.01, -.03, .16), (.02, -.05, 1.85, .07, -.02, .16), (.10, -.03, 1.82, .11, 0, .13), (-.1, .08, 1.81, -.05, .05, .12), (0, .08, 1.84, .04, .07, .14), (.1, .09, 1.80, .10, .06, .10),
         (-.17, .05, 1.70, -.07, .03, .05), (.17, .05, 1.70, .08, .03, .05), (-.1, .17, 1.68, -.05, .08, .0), (.02, .19, 1.70, .02, .09, .02), (.12, .17, 1.67, .06, .07, -.02)]
    for x, y, z, a, b, c in L:
        z += .05 * (y < -.08); k = une(k, cadena(P, [(x, y * .85, z - .03), (x + a * .5, y + b * .7, z + c * .38), (x + a * 1.35, y + b * .5, z + c * .62)], [.058, .041, .002], .012), .012)
    for x, l, a in ((-.03, .055, .03), (.05, .075, .045)): k = une(k, cadena(P, [(x, -.13, 1.86), (x + a * .6, -.172, 1.85), (x + a * 1.4, -.178, 1.85 - l * .8)], [.03, .021, .002], .01), .01)
    for q in (-1, 1): k = une(k, cadena(P, [(q * .192, -.03, 1.66), (q * .199, -.05, 1.6), (q * .186, -.06, 1.545)], [.02, .014, .002], .01), .01)
    return k
def cara(x, z, y=-.32):
    for _ in range(40): y += float(cabeza(V(x, y, z)[None])[0]) * .8
    return float(y)
A = {q: np.array([q * .70, 0, -.714]) for q in (-1, 1)}; HO = {q: np.array([q * .172, .01, 1.245]) for q in (-1, 1)}
BR = {q: [HO[q], HO[q] + .262 * A[q], HO[q] + .505 * A[q]] for q in (-1, 1)}
def sudadera(P):
    k = elip(P, (0, .01, 1.16), (.175, .118, .17)); k = une(k, elip(P, (0, .01, .98), (.165, .122, .16)), .08); k = une(k, cono(P, (-.14, .01, 1.26), (.14, .01, 1.26), .062, .062), .06)
    for s in (-1, 1):
        a, b, c = [np.array(q) for q in BR[s]]; m = c + (b - c) * .16
        w = une(cono(P, a, b, .069, .060), cono(P, b, m, .062, .047), .03); t = (P - b) @ uni(m - b); w = w + .0045 * np.sin(t * 95 + 2 * P[..., 2]) * np.exp(-(t / .11) ** 2) * 1.2
        k = une(k, w, .035)
    k = k + ruido(P, 21, .0045) + .004 * np.sin(P[..., 2] * 60 + 9 * np.abs(P[..., 0])) * np.exp(-((P[..., 2] - .9) / .06) ** 2)
    cap = elip(P, (0, .075, 1.335), (.15, .112, .085)); cap = np.maximum(cap, -elip(P, (0, .02, 1.385), (.108, .108, .1))); k = une(k, cap, .02)
    q = np.maximum(np.abs(P[..., 0]) - .105 + .35 * np.maximum(P[..., 2] - .945, 0), np.abs(P[..., 2] - .945) - .058); bol = np.maximum(k - .009, q); k = une(k, bol, .006)
    k = np.maximum(k, .845 - P[..., 2]); return quita(k, cono(P, (0, .012, 1.25), (0, .012, 1.5), .074, .092), .012)
def puno(P):
    k = np.maximum(elip(P, (0, .01, .95), (.166, .122, .28)), np.abs(P[..., 2] - .845) - .022) - .006 + .0018 * np.sin(np.arctan2(P[..., 1], P[..., 0]) * 90)
    for s in (-1, 1): a, b, c = [np.array(q) for q in BR[s]]; u = uni(b - c); k = np.minimum(k, cono(P, c + u * .008, c + u * .05, .036, .039) + .001 * np.sin((P - c) @ uni(np.cross(u, (0, 0, 1))) * 600))
    return k
def jean(P):
    k = elip(P, (0, .015, .84), (.15, .115, .1))
    for s in (-1, 1):
        w = une(cono(P, (s * .083, .015, .8), (s * .105, 0, .46), .085, .064), cono(P, (s * .105, 0, .46), (s * .115, .02, .11), .064, .056), .03)
        k = une(k, w + .005 * np.sin(P[..., 2] * 70 + s * P[..., 0] * 30) * (np.exp(-((P[..., 2] - .16) / .07) ** 2) + .6 * np.exp(-((P[..., 2] - .47) / .05) ** 2)), .02)
    return np.maximum(k, .085 - P[..., 2])
def zapato(P):
    k = None
    for s in (-1, 1): w = une(elip(P, (s * .12, -.075, .055), (.052, .095, .048)), elip(P, (s * .117, .025, .075), (.05, .065, .065)), .04); k = w if k is None else np.minimum(k, w)
    return np.maximum(k, .024 - P[..., 2])
def suela(P):
    k = None
    for s in (-1, 1): w = une(elip(P, (s * .12, -.08, .03), (.058, .106, .09)), elip(P, (s * .117, .03, .03), (.053, .072, .09)), .04); w = np.maximum(w, np.abs(P[..., 2] - .019) - .017) - .003; k = w if k is None else np.minimum(k, w)
    return k
def pelo_largo(P):
    k = elip(P, (0, .03, 1.675), (.212, .205, .19)); k = quita(k, elip(P, (-.02, -.235, 1.60), (.172, .20, .19)), .012); k = np.maximum(k, 1.56 - .3 * P[..., 1] - P[..., 2])
    for q in (-1, 1):
        for x, y, l, a in ((.175, -.06, 1.24, .03), (.20, .02, 1.20, .05), (.185, .10, 1.17, .05), (.12, .17, 1.13, .03), (.045, .20, 1.11, .0)): k = une(k, cadena(P, [(q * x, y, 1.70), (q * (x + .018), y * 1.12 + .01, 1.50), (q * (x + a * .4), y * 1.1 + .045, 1.36), (q * (x + a), y + .03, l)], [.045, .052, .044, .003], .015), .014)
    for x0, x1, z1 in ((-.05, -.15, 1.70), (-.02, -.185, 1.63), (-.03, .09, 1.735), (-.01, .165, 1.69), (.0, .192, 1.60)): k = une(k, cadena(P, [(x0, -.10, 1.835), ((x0 + x1) * .5, -.165, 1.80), (x1, -.165 + .5 * abs(x1) ** 1.5, z1)], [.042, .034, .004], .012), .010)
    return k
if len(sys.argv) > 2 and sys.argv[2] == 'largo': pelo = pelo_largo
PALO = len(sys.argv) > 2 and sys.argv[2] == 'palo'; TIPO = sys.argv[3] if len(sys.argv) > 3 else 'brote'; GR = {'roca': 1.75, 'tuna': 1.25, 'nube': 1.15, 'gota': .95}.get(TIPO, 1); ME = {'roca': 1.62, 'gota': 1.25}.get(TIPO, 1.32)
import propios; GR = propios.GROSOR.get(TIPO, GR); ME = propios.MANOS.get(TIPO, ME)
if PALO:   # Brote: palito verde, cabeza redonda, manos completas
    HO = {q: np.array([q * .042 * GR, 0, .985]) for q in (-1, 1)}; BR = {q: [HO[q], HO[q] + .235 * A[q], HO[q] + .455 * A[q]] for q in (-1, 1)}
    def cabeza(P): return une(elip(P, (0, 0, 1.31), (.278, .262, .258)), elip(P, (0, -.03, 1.215), (.236, .215, .165)), .07)
    def hojas(P):
        k = cadena(P, [(0, 0, 1.53), (.004, 0, 1.60), (.014, 0, 1.64)], [.018, .013, .011], .004)
        for q, g, l in ((-1, .62, .076), (1, .42, .098)):
            c, s = np.cos(g), np.sin(g); x = (P[..., 0] - .012) * q; z = P[..., 2] - 1.634; u = c * x + s * z - l * .92; w = -s * x + c * z + .55 * P[..., 1] + 1.8 * (u + l * .3) ** 2 - .012; Q = np.stack([u, P[..., 1], w], -1); h = elip(Q, (0, 0, 0), (l, l * .56, .011)); h = h + .0022 * np.exp(-(P[..., 1] / .004) ** 2); k = une(k, h, .008)
        return k
    def cuerpo(P):
        k = cadena(P, [(0, 0, .655), (0, 0, .82), (0, 0, .985), (0, 0, 1.12)], [.050 * GR, .050 * GR, .043 * GR, .036 * GR], .03)
        if TIPO in propios.CUERPO: k = propios.CUERPO[TIPO](k, P)
        for q in (-1, 1):
            k = une(k, cadena(P, [BR[q][0], BR[q][1], BR[q][2] - .02 * A[q]], [.036 * GR, .0315 * GR, .0285 * GR ** .8], .01), .03)
            k = une(k, cadena(P, [(q * .030, 0, .655), (q * .080, -.006, .37), (q * .117, .02, .10)], [.038 * GR, .034 * GR, .033 * GR ** .8], .01), .02)
        return k
    from reparto import moldes; cabeza, ADO = moldes(TIPO, cabeza, hojas)
CU = [[.10, .12, .08], [.10, .12, .08], [.10, .12, .08], [.10, .12, .08]]; PU = [(.044, .050, .010), (.068, .068, .014), (.089, .082, .016)]
H = {q: mano(BR[q][2], A[q], (0, -1, 0), q, CU, PU, abre=.10, e=ME if PALO else 1.2) for q in (-1, 1)}
MM = {'cabeza': (cabeza, (-.25, -.25, 1.24), (.25, .25, 1.87), .0045), 'pelo': (pelo, (-.29, -.29, 1.06), (.38, .30, 2.06), .0046), 'sudadera': (sudadera, (-.58, -.24, .80), (.58, .22, 1.44), .0056), 'puno': (puno, (-.58, -.17, .80), (.58, .17, .94), .0036),
      'jean': (jean, (-.21, -.14, .07), (.21, .16, .95), .0065), 'zapato': (zapato, (-.2, -.2, .0), (.2, .12, .16), .0045), 'suela': (suela, (-.2, -.2, -.01), (.2, .13, .05), .0036), 'manoD': (H[-1][0], *H[-1][2], .0021), 'manoI': (H[1][0], *H[1][2], .0021)}
if PALO: MM = {'cabeza': (cabeza, (-.42, -.40, .98), (.42, .40, 1.82), .0056), **ADO, 'cuerpo': (cuerpo, (-.50, -.17, .05), (.50, .19, 1.19), .0048) if TIPO in propios.CUERPO else (cuerpo, (-.46, -.12, .05), (.46, .12, 1.19), .0048), 'zapato': MM['zapato'], 'suela': MM['suela'], 'manoD': MM['manoD'], 'manoI': MM['manoI']}
# huesos: nombre -> (padre, inicio, fin)
HU = {'cadera': (None, (0, .01, .88), (0, .01, .98)), 'pecho': ('cadera', (0, .01, .98), (0, .01, 1.30)), 'cuello': ('pecho', (0, .02, 1.30), (0, .02, 1.42)), 'cabeza': ('cuello', (0, .02, 1.42), (0, .02, 1.8))}
if PALO: HU = {'cadera': (None, (0, 0, .655), (0, 0, .78)), 'pecho': ('cadera', (0, 0, .78), (0, 0, 1.00)), 'cuello': ('pecho', (0, 0, 1.00), (0, 0, 1.08)), 'cabeza': ('cuello', (0, 0, 1.08), (0, 0, 1.5))}
for q, l in ((-1, 'D'), (1, 'I')):
    HU['brazo' + l] = ('pecho', BR[q][0], BR[q][1]); HU['ante' + l] = ('brazo' + l, BR[q][1], BR[q][2]); HU['mano' + l] = ('ante' + l, BR[q][2], BR[q][2] + .11 * A[q])
    for i, (p, _) in enumerate(H[q][3]):
        k = 1 if i == 4 else 0
        for j in range(3): HU[f'd{l}{i}{j}'] = (f'd{l}{i}{j-1}' if j else 'mano' + l, p[j], p[j + 1])
    HU['muslo' + l] = ('cadera', (q * .083, .015, .82), (q * .105, 0, .46)); HU['pierna' + l] = ('muslo' + l, (q * .105, 0, .46), (q * .117, .02, .09)); HU['pie' + l] = ('pierna' + l, (q * .117, .02, .09), (q * .12, -.12, .04))
    if PALO: HU['muslo' + l] = ('cadera', (q * .030, 0, .655), (q * .080, -.006, .37)); HU['pierna' + l] = ('muslo' + l, (q * .080, -.006, .37), (q * .117, .02, .09))
NO = list(HU)
def dist(v, n): return cono(v, HU[n][1], HU[n][2], 0, 0)
def pesos(n, v):
    v = v.astype(np.float32); W = np.zeros((len(v), len(NO)), np.float32); I = NO.index
    def suave(ns, tau, sesgo=None):
        D = np.stack([dist(v, a) for a in ns], 1) + np.array(sesgo or [0] * len(ns), np.float32); E = np.exp(-(D - D.min(1, keepdims=True)) / tau); return E / E.sum(1, keepdims=True)
    if n in ('pelo', 'hojas', 'extra') or PALO and n == 'cabeza': W[:, I('cabeza')] = 1
    elif n == 'cuerpo':
        ns = ['cadera', 'pecho', 'cuello', 'brazoD', 'anteD', 'brazoI', 'anteI', 'musloD', 'piernaD', 'musloI', 'piernaI']; W[:, [I(a) for a in ns]] = suave(ns, .013)
    elif n in ('pelo',): W[:, I('cabeza')] = 1
    elif n == 'cabeza': t = np.clip((v[:, 2] - 1.34) / .09, 0, 1); t = t * t * (3 - 2 * t); W[:, I('cabeza')] = t; W[:, I('cuello')] = 1 - t
    elif n in ('sudadera', 'puno'):
        t = np.clip((v[:, 2] - .90) / .16, 0, 1); W[:, I('pecho')] = t; W[:, I('cadera')] = 1 - t
        for q, l in ((-1, 'D'), (1, 'I')):
            u = (v - HO[q].astype(np.float32)) @ A[q].astype(np.float32); per = np.linalg.norm(v - HO[q].astype(np.float32) - u[:, None] * A[q].astype(np.float32), axis=1); m = np.clip((u + .005) / .085, 0, 1) * np.clip((.108 + .12 * np.maximum(u - .1, 0) - per) / .03, 0, 1) * (v[:, 0] * q > .1); m = m * m * (3 - 2 * m)
            t = np.clip((u - .262 + .045) / .09, 0, 1); t = t * t * (3 - 2 * t); W *= (1 - m)[:, None]; W[:, I('brazo' + l)] += m * (1 - t); W[:, I('ante' + l)] += m * t
    elif n in ('jean', 'zapato', 'suela'):
        for q, l in ((-1, 'D'), (1, 'I')):
            m = (v[:, 0] * q > 0).astype(np.float32); c = np.clip((v[:, 2] - .76) / .1, 0, 1) if n == 'jean' else 0; t = np.clip((.50 - v[:, 2]) / .08, 0, 1); f = 1. if n != 'jean' else np.zeros(len(v))
            W[:, I('cadera')] += m * c; W[:, I('muslo' + l)] += m * (1 - c) * (1 - t); W[:, I('pierna' + l)] += m * (1 - c) * t * (1 - f); W[:, I('pie' + l)] += m * t * f
    else:
        l = n[-1]; ded = [[f'd{l}{i}{j}' for j in range(3)] for i in range(5)]; D = np.stack([np.min([dist(v, a) for a in d], 0) for d in ded], 1); cual = D.argmin(1); pal = np.minimum(dist(v, 'mano' + l) - .012, 9)
        q = -1 if l == 'D' else 1; u = (v - BR[q][2].astype(np.float32)) @ A[q].astype(np.float32)
        for i in range(5):
            m = cual == i; E = suave(ded[i], .0045); b = np.array(HU[ded[i][0]][1], np.float32); e = np.array(HU[ded[i][0]][2], np.float32); w = (v - b) @ ((e - b) / np.linalg.norm(e - b)); g = np.clip((w + (.006 if i < 4 else -.004)) / .02, 0, 1)
            g = g * g * (3 - 2 * g); 
            for j in range(3): W[m, I(ded[i][j])] = (E[:, j] * g)[m]
            W[m, I('mano' + l)] = (1 - g)[m]
        t = np.clip((u + .03) / .035, 0, 1); W *= t[:, None]; W[:, I('ante' + l)] += 1 - t
    o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1); return o.astype(np.uint8), (w / w.sum(1, keepdims=True)).astype(np.float32)
def haz(n):
    v, c = malla(*MM[n]); e = np.concatenate([c[:, [0, 1]], c[:, [1, 2]], c[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); g = np.bincount(e[:, 0], minlength=len(v))[:, None]
    for f in (.5, -.52, .5, -.52, .5, -.52): s = np.stack([np.bincount(e[:, 0], v[e[:, 1], k], len(v)) for k in range(3)], 1) / g; v = v + f * (s - v)
    v = v.astype(np.float32); f = MM[n][0]; h = .0012; N = np.stack([f(v + V(*(h * np.eye(3)[k]))) - f(v - V(*(h * np.eye(3)[k]))) for k in range(3)], 1); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); return n, v, c.astype(np.uint32), N.astype(np.float32), *pesos(n, v)
if __name__ == '__main__':
    t0 = time.time()
    with ProcessPoolExecutor(4, mp_context=mp.get_context('fork')) as ex: M = list(ex.map(haz, sorted(MM, key=lambda n: n not in ('sudadera', 'pelo', 'puno'))))
    b = bytearray(); J = {'mallas': {}, 'huesos': [[n, HU[n][0], *[[float(t) for t in p] for p in HU[n][1:]]] for n in NO]}
    def mete(a): i = len(b); b.extend(a.tobytes()); b.extend(b'\0' * (-len(b) % 4)); return [i, int(a.size)]
    for n, v, c, N, o, w in M: J['mallas'][n] = {'v': mete(v), 'n': mete(N), 'c': mete(c), 'o': mete(o), 'w': mete(w)}; print(n, len(v))
    # calcomania de la cara: rejilla pegada a la piel
    e, zc = (1.42, 1.335) if PALO else (1., 1.612); X = np.linspace(-.165, .165, 61) * e; Z = zc + (np.linspace(1.42, 1.80, 69) - 1.612) * e; g = np.stack(np.meshgrid(X, Z, indexing='ij'), -1).reshape(-1, 2); y = np.full(len(g), -.32, np.float32); at = lambda y: np.stack([g[:, 0], y, g[:, 1]], 1).astype(np.float32)
    for _ in range(200): y += np.minimum(cabeza(at(y)) * .8, .05)
    J['cara'] = {'nx': 61, 'nz': 69, 'v': mete(at(y)), 'ok': [int(t) for t in (np.abs(cabeza(at(y))) < .004) & (y < (-.004 if PALO else -.03))], 'e': e, 'zc': zc, 'ojoY': cara(.078 * e, zc)}
    J['unas'] = {l: [[[float(t) for t in x] if hasattr(x, '__len__') else float(x) for x in u] for u in H[q][1]] for q, l in ((-1, 'D'), (1, 'I'))}
    j = json.dumps(J).encode(); j += b' ' * (-len(j) % 4); open(sys.argv[1], 'wb').write(len(j).to_bytes(4, 'little') + j + bytes(b)); print('listo', round(time.time() - t0, 1), len(b) // 1024, 'KB')
