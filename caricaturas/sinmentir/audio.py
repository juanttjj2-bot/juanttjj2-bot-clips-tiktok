"""Sonido del corto (44.1 kHz): voces + musica + efectos sintetizados.  python audio.py voz_m.json CORTES SALIDA.wav"""
import sys, json, wave, numpy as np
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
sr = 44100; D = 88.6; N = int(D * sr); r = np.random.RandomState(4); m = np.zeros((N, 2), np.float32); mus = np.zeros((N, 2), np.float32); PI2 = 2 * np.pi
V = json.load(open(sys.argv[1]))
L = lambda n: V[n - 1]['t']; F = lambda n: V[n - 1]['f']; P = lambda n, k: V[n - 1]['p'][k]
fil = lambda x, f, k: sosfilt(butter(2, f, k, fs=sr, output='sos'), x); seg = lambda d: np.arange(int(d * sr)) / sr; rui = lambda u: r.randn(len(u)); H = lambda n: 440 * 2 ** ((n - 69) / 12)
def pon(x, t, g=1, pan=0, a=m):
    i = max(0, int(t * sr)); x = x[:max(0, N - i)] * g; a[i:i + len(x), 0] += x * (1 - max(pan, 0)); a[i:i + len(x), 1] += x * (1 + min(pan, 0))
def nota(f, d, dec=3, arm=(1, .4, .2), at=.006): t = seg(d); return sum(a * np.sin(PI2 * f * (i + 1) * t) for i, a in enumerate(arm)) * np.exp(-t * dec) * np.minimum(t / at, 1) * np.minimum((d - t) / .02, 1)
# ---- musica
def colchon(t0, d, ns, g=.03, at=.25):
    u = seg(d); env = np.minimum(u / at, 1) * np.minimum((d - u) / .18, 1)
    for n in ns:
        for q, ch in ((.997, 0), (1.003, 1)): x = g * env * sum(np.sin(PI2 * H(n) * q * h * u + .3 * np.sin(u * 5)) / h ** 1.5 for h in (1, 2, 3)); i = int(t0 * sr); x = x[:max(0, N - i)]; mus[i:i + len(x), ch] += x
bombo = lambda t, g=.34: pon((lambda u: np.sin(PI2 * (50 * u + 9 * (1 - np.exp(-u * 30)))) * np.exp(-u * 16))(seg(.24)), t, g, 0, mus)
plato = lambda t, g=.06, dec=70: pon((lambda h: fil(rui(h), 6500, 'high') * np.exp(-h * dec))(seg(.07)), t, g, .3, mus)
tarola = lambda t, g=.12: pon((lambda h: fil(rui(h), [900, 7000], 'band') * np.exp(-h * 26) + .4 * np.sin(PI2 * 190 * h) * np.exp(-h * 30))(seg(.18)), t, g, -.1, mus)
pizz = lambda n, t, g=.10, pan=0: pon(nota(H(n), .34, 13, (1, .5, .25, .12)), t, g, pan, mus)
piano = lambda n, t, g=.10, pan=0, d=1.8: pon(nota(H(n), d, 2.3, (1, .5, .22, .12, .06)), t, g, pan, mus)
bajo = lambda n, t, d=.4, g=.17: pon(nota(H(n), d, 5, (1, .55, .3)), t, g, 0, mus)
def metal(n, t, d=.3, g=.05, pan=.2): u = seg(d); pon(sum(np.sin(PI2 * H(n) * h * u + .5 * np.sin(PI2 * 5.5 * u) * np.minimum(u / .2, 1)) / h ** .9 for h in range(1, 7)) * np.minimum(u / .03, 1) * np.minimum((d - u) / .05, 1), t, g, pan, mus)
MAY = [(48, (60, 64, 67)), (45, (60, 64, 69)), (41, (60, 65, 69)), (43, (59, 62, 67))]; MEN = [(45, (57, 60, 64)), (41, (57, 60, 65)), (38, (57, 62, 65)), (40, (56, 59, 64))]
def compases(t0, fin, bpm, n=4):   # (tiempo del compas, indice, duracion de un pulso) cuadrados con el tramo
    b = 60 / bpm; k = max(1, round((fin - t0) / (b * n))); b = (fin - t0) / (k * n); return [(t0 + i * b * n, i, b) for i in range(k)]
def fiesta(t0, fin, bpm=118, ac=MAY, tr=0, mel=1):   # alegre
    for t, i, b in compases(t0, fin, bpm):
        ba, tri = ac[i % 4]; colchon(t, b * 4, [q + tr for q in tri], .016, .05)
        for k in range(4): bombo(t + k * b, .30); plato(t + (k + .5) * b); bajo(ba + tr + (0, 0, 7, 0)[k], t + k * b + (.5 * b if k == 2 else 0))
        tarola(t + b); tarola(t + 3 * b)
        if mel:
            for k, q in enumerate(((0, 1, 2, 1, 0, 2, 1, 2), (2, 1, 0, 1, 2, 1, 2, 0))[i % 2]): pizz(tri[q] + 12 + tr, t + k * b / 2, .07, .5 * np.sin(k + i))
def travieso(t0, fin, bpm=104, ac=MEN, tr=0):   # comico, de puntitas
    for t, i, b in compases(t0, fin, bpm):
        ba, tri = ac[i % 4]
        for k in range(4): pizz(ba + tr + (0, 7, 0, 7)[k], t + k * b, .16, -.2); plato(t + (k + .5) * b, .035)
        for k, q in enumerate((None, 0, None, 1, 2, None, 1, None) if i % 2 else (None, 2, 1, None, 0, 1, None, 2)):
            if q is not None: pizz(tri[q] + 12 + tr, t + k * b / 2, .09, .4)
def tierno(t0, fin, bpm=72, ac=MAY, tr=0, g=1, arpa=0):   # piano
    for t, i, b in compases(t0, fin, bpm):
        ba, tri = ac[i % 4]; colchon(t, b * 4 + .15, [ba + 12 + tr, tri[1] + tr, tri[2] + tr], .013 * g, .5); piano(ba + tr, t, .13 * g, -.2, 2.6)
        for k in range(8): piano((tri * 3)[k % 3] + (12 if k > 3 else 0) + tr, t + k * b / 2, .055 * g, .3 * np.sin(k))
        for k, q in ((0, 2), (2, 1), (3, 2)) if i % 2 else ((0, 1), (1.5, 2), (3, 0)): piano(tri[q] + 12 + tr, t + k * b, .085 * g, .1, 2.2)
        if arpa: [pon(nota(H(tri[k % 3] + 24 + tr), .9, 5, (1, .2)), t + k * b / 4, .022, .7 * np.sin(k), mus) for k in range(16)]
def tenso(t0, fin, ac=((33, 45, 48, 51), (32, 44, 47, 50)), puls=.5, g=1):
    t = t0; i = 0
    while t < fin - .3: d = min(4, fin - t); colchon(t, d, ac[i % 2], .034 * g, .5); i += 1; t += d
    t = t0
    while t < fin - .1 and puls: bajo(33, t, .35, .14 * g); plato(t + puls / 2, .03); t += puls
def marcha(t0, fin, bpm=112):
    for t, i, b in compases(t0, fin, bpm):
        ba, tri = MAY[(0, 2, 3, 0)[i % 4]]
        for k in range(4): bombo(t + k * b, .24); bajo(ba + (0, 7)[k % 2], t + k * b, .3)
        for k in (1, 1.5, 1.75, 3, 3.5): tarola(t + k * b, .09)
        for k, q, d in ((0, 0, .9), (1, 1, .4), (1.5, 1, .4), (2, 2, 1.7)): metal(tri[q] + 12, t + k * b, d * b, .026)
def ranchero(t0, fin, bpm=170):   # vals norteno
    for t, i, b in compases(t0, fin, bpm, 3):
        ba, tri = [MAY[0], MAY[3], MAY[3], MAY[0], MAY[0], MAY[2], MAY[3], MAY[0]][i % 8]; bajo(ba - (0 if i % 2 else 0), t, .4, .2)
        for k in (1, 2): [pizz(q, t + k * b, .055, .3) for q in tri]
        q = tri[(2, 1, 0, 2)[i % 4]] + 12; metal(q, t, b * 1.8, .024, -.3); metal(q - 4 + (i % 2), t, b * 1.8, .016, .3); metal(tri[1] + 12, t + 2 * b, b * .8, .020, -.3)
def maravilla(t0, fin, tr=0, g=1):
    A = [(41, 57, 60, 64, 67), (43, 59, 62, 64, 69), (45, 60, 64, 67, 71), (40, 59, 62, 67, 71)]; t = t0; i = 0
    while t < fin - .2: d = min(3.2, fin - t); colchon(t, d + .1, [q + tr for q in A[i % 4]], .024 * g, .7); [pon(nota(H(A[i % 4][1 + k % 4] + 24 + tr), 1.0, 4, (1, .2)), t + k * .2, .035 * g, .7 * np.sin(k * 1.3), mus) for k in range(int(d / .2))]; t += d; i += 1
# ---- efectos
def soplo(t, d=.28, f=(700, 5000), g=.16, pan=0): u = seg(d); pon(fil(rui(u), f, 'band') * np.sin(np.pi * u / d) ** 2, t - d / 2, g, pan)
def golpe(t, g=.6, f=40, dec=3): u = seg(1.2); pon(np.sin(PI2 * (f * u + 12 * (1 - np.exp(-u * 14)))) * np.exp(-u * dec) * np.minimum((1.2 - u) / .1, 1), t, g)
def clic(t, g=.4): h = seg(.05); pon(fil(rui(h), 1800, 'high') * np.exp(-h * 240), t, g); pon(nota(190, .12, 40), t, g * 1.2)
def desliza(t, d, f0, f1, g=.09, vib=0): u = seg(d); pon(np.sin(PI2 * np.cumsum(f0 + (f1 - f0) * (u / d) ** 1.4 + vib * np.sin(u * 38)) / sr) * np.sin(np.pi * u / d) ** .6, t, g)
def burbuja(t, g=.06): u = seg(.09); pon(np.sin(PI2 * np.cumsum(r.uniform(420, 800) + 5200 * u) / sr) * np.sin(np.pi * u / .09), t, g, r.uniform(-.6, .6))
def pop(t, g=.12): u = seg(.10); pon(np.sin(PI2 * np.cumsum(420 + 900 * np.exp(-u * 60)) / sr) * np.exp(-u * 38), t, g)
def ding(t, fs=(1046.5, 1568), g=.09, k=.08): [pon(nota(f, .7, 6), t + i * k, g) for i, f in enumerate(fs)]
def freno(t, g=.22): u = seg(.45); pon(np.sin(PI2 * np.cumsum(700 * np.exp(-u * 5) + 40) / sr) * np.exp(-u * 3), t, g)
def gentio(t, d, g=.08, f=(400, 2400)): u = seg(d); pon(fil(rui(u), f, 'band') * np.minimum(u / .25, 1) * np.minimum((d - u) / .3, 1) * (1 + .35 * np.sin(u * 23) + .3 * np.sin(u * 37 + 1)), t, g)
def muerde(t, g=.18): [pon((lambda h: fil(rui(h), [700, 3800], 'band') * np.exp(-h * 60))(seg(.06)), t + k, g) for k in (0, .13)]
def zumba(t, d, g=.08, f=110): u = seg(d); pon((np.sin(PI2 * f * u) + .5 * np.sin(PI2 * f * 2.01 * u) + .3 * np.sin(PI2 * f * 3.02 * u)) * (1 + .4 * np.sin(u * 50)) * np.minimum(u / .1, 1) * np.minimum((d - u) / .15, 1), t, g)
def magia(t, g=.05, n=14, s=1): [pon(nota(H((72, 76, 79, 83, 84, 88)[i % 6] + (12 if i > 5 else 0) * s), .5, 7, (1, .2)), t + i * .055, g, .7 * np.sin(i * 1.7)) for i in range(n)]
def papel(t, g=.10): u = seg(.30); pon(fil(rui(u), [1800, 8000], 'band') * np.sin(np.pi * u / .3) * (1 + .8 * np.sin(u * 160)), t, g)
def pum(t, g=.35): golpe(t, g * 1.2, 55, 6); u = seg(.35); pon(fil(rui(u), 1200, 'low') * np.exp(-u * 12), t, g)
def tictac(t0, fin, p=.25, g=.06):
    for i in range(int((fin - t0) / p)): h = seg(.03); pon(fil(rui(h), [2200 if i % 2 else 3000, 7000], 'band') * np.exp(-h * 190), t0 + i * p, g, .3 if i % 2 else -.3)
def cuenta(t0, d, g=.05): [pon(nota(660 * 2 ** (i / 24), .06, 40), t0 + i * .055, g) for i in range(int(d / .055))]
def latido(t, g=.4): golpe(t, g, 52, 9); golpe(t + .18, g * .7, 48, 9)
def grillo(t0, d, g=.03): [pon(np.sin(PI2 * 4300 * seg(.05)) * np.sin(np.pi * seg(.05) / .05), t0 + i * .55 + k * .07, g, .5) for i in range(int(d / .55)) for k in range(3)]
def viento(t, d, g=.06): u = seg(d); pon(fil(rui(u), [250, 1100], 'band') * (.6 + .4 * np.sin(u * 2.3)) * np.sin(np.pi * u / d) ** .5, t, g)
def fanfarria(t, g=.05): [metal(n, t + k, d, g) for n, k, d in ((67, 0, .12), (67, .14, .12), (72, .28, .5), (64, .28, .5))]
def cartel(n, t): golpe(t, .45, 48, 5); [pon(nota(f, .5, 7), t + .02, .07) for f in (311, 392, 466)]; clic(t, .25)
def estornudo(t): u = seg(.30); pon(fil(rui(u), [900, 6000], 'band') * np.exp(-u * 10) * np.minimum(u / .01, 1), t, .22)
caja_r = lambda t, g=.09: [clic(t, g * 2), ding(t + .05, (2093, 2637), g, .06)]   # caja registradora
def moneda(t, n=6, g=.035): [pon(nota(r.uniform(2300, 3900), .22, 16, (1, .5, .3)), t + i * r.uniform(.04, .08), g, r.uniform(-.6, .6)) for i in range(n)]
def plato_r(t, g=.12): [pon(nota(f, .35, 14, (1, .6, .5)), t, g * k, r.uniform(-.5, .5)) for f, k in ((1850 * r.uniform(.9, 1.1), 1), (3170 * r.uniform(.9, 1.1), .6))]; h = seg(.10); pon(fil(rui(h), 3000, 'high') * np.exp(-h * 50), t, g)
def llanto(t): [desliza(t + i * .24, .18, 620 - i * 40, 470 - i * 40, .035, 6) for i in range(3)]
def bocina(t, d=.45, g=.05, f=(392, 494)): u = seg(d); pon(sum(np.sign(np.sin(PI2 * q * u)) * .5 + np.sin(PI2 * q * u) for q in f) * np.minimum(u / .02, 1) * np.minimum((d - u) / .05, 1), t, g)
def motor(t, d, g=.07, f0=62, f1=80): u = seg(d); pon(np.tanh(2 * np.sin(PI2 * np.cumsum(np.linspace(f0, f1, len(u))) / sr)) * (1 + .3 * np.sin(u * 60)) * np.minimum(u / .2, 1) * np.minimum((d - u) / .15, 1), t, g)
def chispazo(t, d=.9, g=.24): u = seg(d); q = r.rand(int(d * 90) + 2) > .45; pon(fil(rui(u), [1500, 9000], 'band') * q[(u * 90).astype(int)] * np.exp(-u * 3) + .4 * np.sign(np.sin(PI2 * 100 * u)) * np.exp(-u * 4), t, g)
def apaga(t, d=1.2, g=.10): u = seg(d); pon(np.sin(PI2 * np.cumsum(240 * np.exp(-u * 1.9) + 28) / sr) * np.minimum((d - u) / .2, 1), t, g)
def prende(t, d=1.0, g=.05): [pon(nota(H(60 + k), .5, 6, (1, .3)), t + i * d / 9, g, .6 * np.sin(i)) for i, k in enumerate((0, 4, 7, 12, 16, 19, 24, 28, 31))]
def rechina(t, d=.6, g=.05): u = seg(d); pon(np.sin(PI2 * np.cumsum(1500 + 260 * np.sin(u * 70) - 500 * u) / sr) * np.sin(np.pi * u / d) ** .5, t, g)
def gas_s(t, d=1.2, g=.10): u = seg(d); pon(fil(rui(u), 3500, 'high') * np.minimum(u / .03, 1) * np.exp(-u * 2.2 / d) * np.minimum((d - u) / .1, 1), t, g)   # siseo de refresco
def destapa(t, g=.3): clic(t, g); pon((lambda h: np.sin(PI2 * np.cumsum(900 * np.exp(-h * 40) + 260) / sr) * np.exp(-h * 30))(seg(.15)), t, g * .6); gas_s(t + .02, .9, g * .4)
def burbujas(t, d, n=14, g=.05): [burbuja(t + r.uniform(0, d), g) for _ in range(n)]
def splash(t, g=.35): u = seg(1.1); pon(fil(rui(u), [300, 5000], 'band') * np.minimum(u / .012, 1) * np.exp(-u * 4.5), t, g); golpe(t, g * .9, 50, 6); burbujas(t + .1, .8, 12, .06)
def agua_s(t, d, g=.07, f=(400, 4000)): u = seg(d); pon(fil(rui(u), f, 'band') * (1 + .3 * np.sin(u * 31)) * np.minimum(u / .15, 1) * np.minimum((d - u) / .15, 1), t, g)
def lluvia(t, d, g=.06):
    for p in (-.5, .5): u = seg(d); pon(fil(rui(u), [1200, 9000], 'band') * np.minimum(u / .3, 1) * np.minimum((d - u) / .4, 1), t, g, p)
def eructo(t, d=1.6, g=.30): u = seg(d); f = 62 + 16 * np.sin(u * 11) - 14 * u; x = np.tanh(3 * np.sin(PI2 * np.cumsum(f) / sr)) * (1 + .7 * np.sin(u * 95)) + .5 * fil(rui(u), [200, 1400], 'band') * (1 + np.sin(PI2 * np.cumsum(f) / sr)); pon(fil(x, 1500, 'low') * np.minimum(u / .08, 1) * np.minimum((d - u) / .3, 1), t, g)
def traga(t, n=3): [desliza(t + i * .30, .16, 260, 150, .10) for i in range(n)]
def vidrio(t, g=.20, n=16): h = seg(.12); pon(fil(rui(h), 3000, 'high') * np.exp(-h * 45), t, g); [pon(nota(r.uniform(2200, 6200), r.uniform(.10, .30), 18, (1, .5)), t + r.uniform(0, .32) ** 1.3, g * .20, r.uniform(-.7, .7)) for _ in range(n)]   # truena la mentira
def cierra(t, d=.6, g=.10): [pon((lambda h: fil(rui(h), [2000, 8000], 'band') * np.exp(-h * 160))(seg(.03)), t + i * d / 22, g * (1 + i / 30)) for i in range(22)]   # cierre
def gallo(t): [desliza(t + k, d, a, b, .05, 25) for k, d, a, b in ((0, .16, 520, 760), (.18, .14, 760, 800), (.34, .55, 980, 620))]
# ---- musica por tramos (la musica calla justo antes de los remates)
maravilla(0, 1.92, 0, 1.0); travieso(2.95, 4.5, 104); fiesta(5.95, 8.2, 132); tenso(8.26, 9.95, puls=.16); travieso(10.1, P(4, 6) - .08, 104, tr=2); travieso(12.8, 15.9, 112); ranchero(16.45, 17.4, 190)
fiesta(19.1, 23.8, 126); maravilla(23.95, 27.6, 2, 1.0); travieso(27.8, 30.35, 108); tenso(32.25, 34.4, puls=.33); travieso(34.62, 38.9, 104, MAY, 2); travieso(39.25, 41.0, 96); maravilla(41.2, 43.2, 5, 1.1)
tierno(43.3, 45.3, 68, MEN); tenso(45.45, 47.0, puls=.2); tenso(47.55, 50.4, puls=.5); tenso(50.7, 52.3, puls=.14); tenso(52.4, 54.5, puls=.11); maravilla(54.9, 57.6, 0, .9); travieso(57.85, 60.5, 96, MAY)
tierno(64.6, 70.6, 62, MAY, 2, 1.0, 1); maravilla(70.78, 72.15, 2, 1.0); fiesta(72.27, 73.7, 150, MEN); tenso(73.95, 75.4, puls=0, g=.6); tierno(75.72, 78.5, 66, MAY, 2, 1.2, 1)
fiesta(79.82, 82.3, 138); travieso(82.6, 84.75, 100); fiesta(84.98, 87.9, 140, MAY, 2)
# ---- efectos
soplo(.08, .3); [pop(t, .10) for t in (.12, .30, .48, .66, .84, 1.02, 1.18)]; golpe(P(1, 3), .28, 50, 6); [vidrio(2.0 + k, .20) for k in (0, .07, .15)]; golpe(2.02, .5, 42, 4)
soplo(2.85, .22); [pon(nota(440, .5, 1.5, (1, .3)), 2.9, .02)]; pop(P(2, 0), .12); vidrio(4.71); golpe(4.72, .34, 48, 5); pop(5.42, .08)
soplo(5.9, .3); gallo(5.95); cuenta(6.0, .6, .03); [vidrio(P(3, 6) + .62 + k, .13, 10) for k in (0, .15)]; gentio(8.26, 1.75, .10); soplo(8.26, .2); [pop(8.36 + k, .09) for k in (0, .35)]; pum(P(3, 9), .2)
soplo(10.06, .2); pop(10.2, .1); vidrio(P(4, 6) - .02); golpe(P(4, 6), .36, 45, 4); soplo(12.72, .2); freno(12.75, .14); pop(P(4, 10) + .4, .12); soplo(14.04, .22); [desliza(14.2 + i * .16, .12, 500, 340, .03) for i in range(4)]; cartel(3, P(5, 3))
soplo(16.37, .2); ding(16.5, (1568, 2093), .06); soplo(17.47, .2); desliza(P(6, 4) - .1, .28, 300, 900, .07); golpe(P(6, 4) + .18, .36, 60, 7); clic(P(6, 4) + .18, .4); [clic(18.35 + i * .13, .10) for i in range(5)]
soplo(19.06, .25); fanfarria(19.1, .035); gentio(19.1, 2.0, .06); cuenta(19.2, .55, .03); vidrio(P(7, 1) + .02, .17); soplo(21.11, .2); [plato_r(21.18 + k, .05) for k in (0, .2)]; vidrio(21.51, .17); soplo(22.25, .2); [pon(nota(2900, .35, 2, (1, .6)) * (1 + .6 * np.sin(seg(.35) * 220)), 22.3, .035)]; vidrio(P(7, 12), .18); gentio(P(7, 12), .8, .10)
soplo(23.89, .22); ding(23.95, (1046.5, 1568), .06); cartel(8, P(8, 3)); soplo(25.19, .2); [pop(P(8, k), .12) for k in (6, 7)]; golpe(P(8, 9), .26, 50, 6)
soplo(27.74, .2); [ding(P(9, 1) + (P(9, 7) - P(9, 1)) * k / 4, (700 + 160 * k,), .07) for k in range(5)]; golpe(P(9, 7), .3, 50, 6); soplo(30.49, .2); pum(30.55, .28); soplo(31.11, .2); [pop(31.2 + i * .035, .04) for i in range(19)]
soplo(32.21, .3); golpe(32.25, .42, 40, 4); rechina(32.4, .7, .03); rechina(33.4, .6, .025); golpe(P(10, 10), .24, 48, 6); clic(P(10, 10), .2)
soplo(34.54, .22); muerde(34.7, .14); golpe(P(11, 2), .26, 50, 6); soplo(35.8, .2); golpe(P(11, 7), .3, 50, 6); [pop(P(11, 9) + i * .045, .06) for i in range(10)]; [desliza(P(11, 9) - .15 + i * .21, .12, 420, 300, .022) for i in range(6)]
soplo(39.19, .2); desliza(39.3, .5, 200, 320, .03, 6); desliza(P(12, 8) + .12, .4, 900, 300, .06); pop(P(12, 8) + .5, .1); soplo(41.15, .25); prende(41.25, 1.1, .05); chispazo(41.25, .7, .07); magia(P(13, 2), .035, 12)
soplo(43.27, .22); cuenta(43.4, .55, .025); latido(43.9, .2); [clic(P(14, 6) + k, .35) for k in (0, .04)]; vidrio(P(14, 6) + .02, .10, 8); desliza(P(14, 6) + .1, .7, 600, 260, .05); soplo(45.41, .2); golpe(P(14, 8) + .1, .3, 52, 6); soplo(P(14, 8) + .22, .2); soplo(46.37, .2); clic(P(14, 11) + .1, .5); pum(P(14, 11) + .12, .34); rechina(P(14, 11) + .3, .35, .03)
soplo(47.44, .2); clic(47.5, .5); golpe(47.52, .4, 40, 4); zumba(47.5, 4.8, .012, 60); soplo(48.78, .2); golpe(48.85, .3, 46, 5); golpe(P(15, 6), .32, 42, 4); soplo(50.62, .2); [latido(50.7 + i * .42, .18) for i in range(4)]; [golpe(P(16, k), .11 + .04 * i, 52, 6) for i, k in enumerate((0, 3, 6))]
soplo(52.36, .2); desliza(52.45, 1.7, 220, 980, .06, 20); [soplo(52.5 + i * .24, .16, (500, 2500), .09) for i in range(8)]; freno(54.58, .26); golpe(54.58, .3, 40, 4); ding(P(18, 1), (1568, 2093), .05)
soplo(55.84, .2); cierra(P(18, 8), .6, .16); clic(P(18, 8) + .62, .4); [golpe(P(18, k), .2, 55, 7) for k in (4, 9)]; soplo(57.76, .2); ding(57.85, (1318.5, 1760), .06); soplo(P(19, 3), .2); ding(P(19, 6), (2093, 2637), .05)
soplo(60.76, .4, (300, 1800), .10); grillo(60.9, 3.3, .035); viento(60.8, 3.6, .022); cuenta(61.0, .5, .018); [pon((lambda h: fil(rui(h), [2500, 8000], 'band') * np.sin(np.pi * h / .7) ** 1.5)(seg(.7)), P(20, 12) + .25, .05)]
viento(64.5, 6.2, .02); grillo(64.7, 1.3, .012); magia(P(21, 4), .018, 8); [latido(67.9 + i * .62, .16) for i in range(2)]; magia(P(23, 3) + .1, .022, 10); pop(P(23, 3) + .25, .05)
soplo(70.72, .25); golpe(P(24, 2), .26, 50, 6); soplo(72.24, .2); gentio(72.24, 1.55, .09); golpe(P(24, 6), .34, 46, 5); soplo(73.84, .3, (300, 1800), .1); grillo(73.95, 1.6, .03); golpe(P(24, 11), .2, 46, 5); soplo(75.66, .25); cuenta(P(24, 19) - .25, .55, .02); [pon(nota(H(60), 1.8, 1.6, (1, .6, .4, .3)), P(24, 19) + k, .06) for k in (0,)]; soplo(77.12, .2); magia(P(24, 22), .035, 14)
soplo(78.74, .2); desliza(78.74, .3, 300, 1100, .07); golpe(78.8, .55, 42, 4); soplo(79.76, .2); vidrio(79.82, .12); pum(P(25, 4), .34); muerde(P(25, 8), .16); ding(P(25, 8), (1046.5, 1568), .05)
soplo(82.53, .2); tictac(82.55, 84.8, .25, .07); pon(nota(H(60), 1.6, 1.8, (1, .6, .4, .3)), 82.6, .07); soplo(83.57, .2); ding(P(26, 6), (1318.5, 1760), .06)
soplo(84.93, .2); golpe(84.98, .28, 50, 6); pop(P(27, 1), .13); soplo(86.01, .2); clic(86.4, .3); ding(86.42, (1318.5, 1760), .07); pop(P(27, 6), .12); [clic(86.1 + i * .22, .10) for i in range(11)]
# ---- mezcla
v = np.zeros(N, np.float32); hab = np.zeros(N, np.float32)
for i, l in enumerate(V):
    w = wave.open(f'{sys.argv[2]}/{i + 1:02}.wav'); a = resample_poly(np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768, sr, w.getframerate()); a = a - a.mean(); act = a[np.abs(a) > .03]; a = a * min(.16 / np.sqrt(np.mean(act ** 2)), .95 / np.abs(a).max()); k = int(l['t'] * sr); a = a[:N - k]; j = 260
    a[:j] *= np.linspace(0, 1, j); a[-j:] *= np.linspace(1, 0, j); v[k:k + len(a)] += a; hab[k:k + len(a)] = 1
suave = lambda x, s: np.interp(np.arange(N), np.arange(0, N, 441), np.convolve(np.pad(np.add.reduceat(x, np.arange(0, N, 441)) / 441, int(s * 50), mode='edge'), np.ones(int(s * 50) * 2 + 1) / (int(s * 50) * 2 + 1), 'valid')[:len(np.arange(0, N, 441))])
duck = suave(hab, .16); vb = np.sqrt(np.mean(v[hab > 0] ** 2))
ir = np.random.RandomState(1).randn(int(.9 * sr), 2) * np.exp(-seg(.9) * 6)[:, None]; ir = sosfilt(butter(1, [300, 5000], 'band', fs=sr, output='sos'), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0)); mus += .22 * np.stack([fftconvolve(mus[:, c], ir[:, c])[:N] for c in (0, 1)], 1).astype(np.float32)
niv = np.sqrt(suave((mus ** 2).mean(1), 2.0)) ; gm = vb * 10 ** (-21.5 / 20) / np.maximum(niv, np.percentile(niv, 25) * .35); gm = np.minimum(gm, 4 * np.median(gm)); musica = mus * (gm * (1.55 - .75 * duck))[:, None]
fx = m * (1 - .38 * duck)[:, None]
out = musica + fx * .74 + v[:, None]; out[-int(.25 * sr):] *= np.linspace(1, 0, int(.25 * sr))[:, None]; pk = np.abs(out); out = np.where(pk > .8, np.sign(out) * (.8 + .2 * np.tanh((pk - .8) / .2)), out)
w = wave.open(sys.argv[3], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(out, -1, 1) * 32700).astype(np.int16).tobytes()); w.close()
db = lambda a: 20 * np.log10(np.sqrt(np.mean(a ** 2)) + 1e-9); q = hab > 0; print('voz', round(db(v[q]), 1), 'musica bajo voz', round(db(musica[q]) - db(v[q]), 1), 'musica sola', round(db(musica[~q]) - db(v[q]), 1), 'efectos', round(db(fx[q] * .74) - db(v[q]), 1))
for i, l in enumerate(V):
    a, b = int(l['t'] * sr), int(l['f'] * sr); x = db(v[a:b]) - db((musica[a:b] + fx[a:b] * .74).mean(1))
    if x < 11: print('fondo alto en', i + 1, round(x, 1), 'fx', round(db(v[a:b]) - db(fx[a:b] * .74), 1))
