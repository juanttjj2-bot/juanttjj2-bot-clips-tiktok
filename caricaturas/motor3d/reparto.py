"""Cabezas y adornos del elenco de Brote.  Todos comparten esqueleto, manos y cara: solo cambia la silueta."""
import numpy as np; from formas import *
def giro(P, c, a):   # plano XZ girado alrededor de c
    x, z = P[..., 0] - c[0], P[..., 2] - c[1]; k, s = np.cos(a), np.sin(a); return np.stack([k * x + s * z, P[..., 1], -s * x + k * z], -1)
def moldes(t, base, hojas):
    from propios import MOLDES
    if t in MOLDES: return MOLDES[t](base, hojas)
    if t == 'brote': return base, {'hojas': (hojas, (-.19, -.09, 1.50), (.24, .09, 1.78), .0029)}
    if t == 'chispa':   # dos rayos como antenas
        def rayo(P):
            k = None
            for q in (-1, 1):
                L = [(q * .10, 0, 1.52), (q * .185, 0, 1.635), (q * .125, 0, 1.655), (q * .235, 0, 1.80)]; w = cadena(P * np.array([1, .8, 1]), L, [.030, .027, .024, .003], .004); k = w if k is None else np.minimum(k, w)
            return k
        return base, {'hojas': (rayo, (-.30, -.07, 1.46), (.30, .07, 1.84), .0032)}
    if t == 'nube':
        B = [(-.24, .03, 1.30, .115), (.24, .03, 1.30, .115), (-.19, .04, 1.46, .125), (.19, .04, 1.47, .12), (-.04, .04, 1.56, .135), (.10, .05, 1.55, .11), (0, .20, 1.36, .15), (-.15, .16, 1.24, .12), (.15, .16, 1.24, .12)]
        def f(P):
            k = base(P)
            for x, y, z, r in B: k = une(k, elip(P, (x, y, z), (r, r, r)), .022)
            return k
        return f, {}
    if t == 'roca':
        def f(P):
            q = np.abs(P - np.array([0, 0, 1.315])) - np.array([.295, .235, .245]) + .085; k = np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - .085
            for n, d in (((.62, -.25, .74), .345), ((-.75, -.1, .65), .372), ((.8, .1, -.6), .368), ((-.66, .3, -.7), .36)): n = np.array(n) / np.linalg.norm(n); k = quita(k, d - (P - np.array([0, 0, 1.315])) @ n, .016)
            return k
        def cris(P):
            k = None
            for x, z, l, a, r in ((-.10, 1.52, .15, -.30, .036), (-.01, 1.53, .21, .05, .046), (.09, 1.52, .13, .42, .034)):
                Q = giro(P, (x, z), a); d = np.max(np.stack([np.abs(Q[..., 0] * np.cos(b) + Q[..., 1] * np.sin(b)) for b in (0, np.pi / 3, 2 * np.pi / 3)]), 0); w = np.maximum(d - r, (d * .75 + Q[..., 2] * .62 - l * .62)); w = np.maximum(w, -Q[..., 2] - .05); k = w if k is None else np.minimum(k, w)
            return k
        return f, {'hojas': (cris, (-.24, -.08, 1.45), (.26, .08, 1.80), .0032)}
    if t == 'tuna':
        def f(P):
            k = une(elip(P, (0, 0, 1.37), (.245, .235, .325)), elip(P, (0, -.01, 1.22), (.235, .22, .18)), .07); a = np.arctan2(P[..., 1], P[..., 0]); fr = np.clip((P[..., 1] + .12) / .10, 0, 1); al = np.clip((P[..., 2] - 1.53) / .06, 0, 1)
            k = k + .010 * np.cos(a * 11) * np.maximum(fr, al)
            for q, h in ((-1, 1.37), (1, 1.45)): k = une(k, cadena(P, [(q * .20, .03, h), (q * .32, .03, h + .01), (q * .335, .03, h + .12)], [.045, .043, .040], .02), .02)
            return k
        def flor(P):
            k = elip(P, (.03, -.01, 1.715), (.034, .034, .024))
            for i in range(6): b = i * np.pi / 3; k = une(k, elip(P, (.03 + .058 * np.cos(b), -.01 + .058 * np.sin(b), 1.735), (.040, .040, .020)), .006)
            return k
        return f, {'hojas': (flor, (-.09, -.13, 1.66), (.15, .11, 1.78), .0028)}
    if t == 'gota':
        def f(P): return une(base(P), cadena(P, [(0, .02, 1.45), (.01, .03, 1.60), (.045, .04, 1.70), (.10, .04, 1.755)], [.165, .080, .036, .008], .05), .06)
        return f, {}
    if t == 'foco':
        def f(P): return une(elip(P, (0, 0, 1.30), (.285, .268, .265)), cono(P, (0, .01, 1.48), (0, .01, 1.60), .15, .098), .07)
        def rosca(P):
            z = P[..., 2]; r = np.hypot(P[..., 0], P[..., 1] - .01); k = np.maximum(r - .108 - .010 * np.cos((z - 1.59) * 2 * np.pi / .037), np.abs(z - 1.645) - .060); k = une(k, cono(P, (0, .01, 1.70), (0, .01, 1.735), .075, .035), .008); return k * .8
        def mota(P):
            k = None
            for q in (-1, 1):
                for y, z, a, b in ((.03, 1.42, .11, .075), (.07, 1.35, .13, .02), (.03, 1.29, .10, -.045)): w = cadena(P, [(q * .255, y, z), (q * (.255 + a * .55), y, z + b * .5), (q * (.255 + a), y, z + b * 1.3)], [.044, .034, .004], .008); k = w if k is None else une(k, w, .010)
            return k
        return f, {'hojas': (rosca, (-.13, -.13, 1.56), (.13, .15, 1.79), .0030), 'extra': (mota, (-.42, -.05, 1.18), (.42, .14, 1.56), .0036)}
    if t == 'champi':
        def gorro(P):
            Q = P - np.array([0, .01, 1.445]); k = elip(Q, (0, 0, 0), (.405, .365, .285)); a = np.maximum(-Q[..., 2] - .015, 0); k = np.maximum(k, -Q[..., 2] - .028 - .04 * (Q[..., 0] ** 2 + Q[..., 1] ** 2) * 0); return quita(k, elip(Q, (0, -.005, -.06), (.345, .31, .10)), .02)
        def f(P): return elip(P, (0, 0, 1.275), (.262, .245, .235))
        return f, {'hojas': (gorro, (-.43, -.39, 1.38), (.43, .40, 1.77), .0046)}
    if t == 'brasa':
        def llama(P):
            k = elip(P, (0, .055, 1.40), (.268, .232, .215)); k = quita(k, elip(P, (0, -.25, 1.33), (.262, .24, .235)), .012); k = np.maximum(k, 1.30 - .5 * P[..., 1] - P[..., 2])
            for x, y, z, a, l, r in ((-.20, .02, 1.46, -.09, .15, .062), (-.11, .0, 1.53, -.05, .23, .075), (.01, .0, 1.56, .05, .30, .085), (.12, .01, 1.52, .05, .19, .072), (.20, .03, 1.45, .10, .13, .058), (-.06, .15, 1.48, -.03, .20, .08), (.09, .16, 1.46, .06, .18, .075)):
                k = une(k, cadena(P, [(x, y, z), (x + a * .2 - .025, y, z + l * .45), (x + a, y, z + l)], [r, r * .66, .004], .02), .022)
            return k
        return base, {'hojas': (llama, (-.34, -.20, 1.20), (.36, .32, 1.90), .0046)}
