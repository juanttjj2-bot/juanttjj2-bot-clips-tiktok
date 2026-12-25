"""Escultor: formas suaves con campos de distancia -> mallas (marching cubes)."""
import numpy as np
from skimage.measure import marching_cubes
V = lambda *a: np.array(a, np.float32)
uni = lambda v: np.asarray(v, np.float32) / np.linalg.norm(v)

def elip(P, c, r):
    q = P - V(*c); r = V(*r); a = np.linalg.norm(q / r, axis=-1); b = np.linalg.norm(q / (r * r), axis=-1)
    return a * (a - 1) / np.maximum(b, 1e-6)
def cono(P, a, b, ra, rb):
    a, b = V(*a), V(*b); ab = b - a; h = np.clip(((P - a) @ ab) / max(ab @ ab, 1e-9), 0, 1)
    return np.linalg.norm(P - a - h[..., None] * ab, axis=-1) - (ra + (rb - ra) * h)
def une(a, b, k=.01):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def quita(a, b, k=.01): return -une(-a, b, k)
def cadena(P, pts, rad, k=.006):
    d = None
    for i in range(len(pts) - 1):
        e = cono(P, pts[i], pts[i + 1], rad[i], rad[i + 1]); d = e if d is None else une(d, e, k)
    return d
def curva(P, pts, rad, k=.012, n=6):   # tubo suave que pasa por los puntos (Catmull-Rom)
    p = np.array([[*q, r] for q, r in zip(pts, rad)]); p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); o = []
    for i in range(1, len(p) - 2):
        a, b, c, d = p[i - 1:i + 3]
        for t in np.arange(n) / n: o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    o = np.array([*o, p[-2]]); return cadena(P, o[:, :3].tolist(), np.maximum(o[:, 3], .003).tolist(), k)
def malla(f, lo, hi, paso):
    ej = [np.arange(l, h, paso, np.float32) for l, h in zip(lo, hi)]
    P = np.stack(np.meshgrid(*ej, indexing='ij'), -1); d = f(P)
    v, c, n, _ = marching_cubes(d, 0, spacing=(paso,) * 3); return v + V(*lo), c

def mano(muneca, d, s, lado, curva, pulgar, e=1.2, abre=.12, codo=None):
    """lado=1 izquierda, -1 derecha. curva: 4 listas de 3 angulos. Devuelve (campo, uñas, caja)."""
    d = uni(d); s = uni(np.asarray(s) - np.dot(s, d) * d); n = lado * np.cross(d, s); m = V(*muneca)
    pt = lambda a, b, c: m + e * (a * d + b * s + c * n)
    largos = [(.043, .026, .021), (.048, .030, .022), (.044, .028, .021), (.034, .021, .019)]; base = [(.088, .030), (.092, .010), (.088, -.010), (.080, -.028)]
    dedos, unas = [], []
    for i in range(4):
        x, y = base[i]; p = pt(x, y, 0); g = abre * (1.5 - i) ; dd = uni(np.cos(g) * d + np.sin(g) * s); pts = [p]; t = 0
        for L, a in zip(largos[i], curva[i]):
            t += a; w = np.cos(t) * dd + np.sin(t) * n; p = p + e * L * w; pts.append(p)
        r = e * (.0098 if i < 3 else .0085); dedos.append((pts, [r * 1.06, r, r * .93, r * .8])); w = uni(pts[3] - pts[2]); dorso = uni(np.sin(t) * dd - np.cos(t) * n)
        unas.append((pts[3] - w * r * .15 + dorso * r * .62, w, dorso, r))
    q = [pt(.018, .026, .006)] + [pt(*v) for v in pulgar]; rp = e * .0115; dedos.append((q, [e * .0165, rp * 1.12, rp, rp * .82]))
    w = uni(q[3] - q[2]); dorso = uni(-n * .6 + s * .8); dorso = uni(dorso - (dorso @ w) * w); unas.append((q[3] - w * rp * .15 + dorso * rp * .62, w, dorso, rp))
    def f(P):
        k = cono(P, m + .045 * e * (uni(np.asarray(codo) - m) if codo is not None else -d), pt(.012, 0, 0), e * .0215, e * .0205)
        for (x, y), r in zip(base, (.0135, .014, .0135, .0125)): k = une(k, cono(P, pt(.012, y * .55, 0), pt(x, y, 0), e * .0165, e * r), .014 * e)
        k = une(k, elip(P, pt(.035, .026, .010), (e * .017,) * 3), .02 * e); k = une(k, elip(P, pt(.035, -.022, .008), (e * .015,) * 3), .02 * e)
        h = None
        for pts, rad in dedos[:4]: c = cadena(P, pts, rad, .003); h = c if h is None else np.minimum(h, c)
        for i, (pts, rad) in enumerate(dedos[:4]): h = une(h, elip(P, pts[1], (rad[1] * 1.09,) * 3), .004)
        k = une(k, h, .009 * e); return une(k, cadena(P, *dedos[4], .006), .014 * e)
    T = np.concatenate([np.array(p) for p, _ in dedos] + [np.array([pt(-.06, 0, 0), m + .05 * e * (uni(np.asarray(codo) - m) if codo is not None else -d)])]); return f, unas, (T.min(0) - .035, T.max(0) + .035), dedos
