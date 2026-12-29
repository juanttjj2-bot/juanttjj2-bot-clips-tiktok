"""Sonido del corto (44.1 kHz): voces + musica + efectos sintetizados.  python audio.py voz_g.json CORTES SALIDA.wav"""
import sys, json, wave, numpy as np
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
sr = 44100; D = 92.6; N = int(D * sr); r = np.random.RandomState(4); m = np.zeros((N, 2), np.float32); mus = np.zeros((N, 2), np.float32); PI2 = 2 * np.pi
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
sirena = lambda t, d=1.2, g=.02: desliza(t, d, 500, 760, g, 60)
def estruendo(t, d, g=.10, f=(60, 420)): u = seg(d); pon(fil(rui(u), f, 'band') * np.minimum(u / (d * .7), 1) ** 1.5 * np.minimum((d - u) / .2, 1), t, g)
def sube(t0, d, g=.09): u = seg(d); pon((np.sin(PI2 * np.cumsum(70 * 2 ** (u / d * 2.4)) / sr) + .5 * fil(rui(u), [300, 3000], 'band')) * (u / d) ** 1.6 * np.minimum((d - u) / .02, 1), t0, g)
def vuela(t, d, g=.09): u = seg(d); pon(fil(rui(u), [350, 2600], 'band') * (.75 + .25 * np.sin(u * 9)) * np.minimum(u / .12, 1) * np.minimum((d - u) / .15, 1), t, g)
G0 = P(1, 9) + .02   # el instante en que la Tierra frena
tenso(0, 2.95, puls=.24, g=1.1); travieso(4.35, 5.4, 100); maravilla(5.55, 7.6, 5, 1.0); travieso(7.65, 9.75, 108, MAY); travieso(10.5, 11.7, 96)
maravilla(11.85, 14.1, 0, .9); travieso(14.15, 16.1, 112, MAY); ranchero(16.25, P(6, 9) - .35, 180); tenso(19.5, P(7, 5) - .3, puls=.3); fiesta(22.75, 25.9, 152, MEN, 0, 1)
fiesta(26.0, 28.0, 140, MEN); tenso(28.05, P(9, 9) - .2, puls=.12); fiesta(P(9, 9) + .1, 31.75, 144, MEN); fiesta(31.85, 34.4, 150, MAY, 2); tenso(34.5, 38.6, puls=.2, g=1.1); travieso(38.8, 39.75, 96)
tenso(40.35, 44.0, puls=.3, g=1.2); travieso(44.15, 45.4, 116); maravilla(45.55, 48.95, 7, 1.0); tierno(49.1, 50.6, 88, MAY, 5, .9)
tenso(51.6, P(17, 9) - .35, puls=.5, g=.7); maravilla(54.7, 59.8, 2, 1.1); travieso(59.95, 61.4, 84); ranchero(61.5, 63.0, 180); tenso(63.2, P(21, 5) - .1, puls=.2); maravilla(P(21, 5), 66.1, 9, .8)
tenso(66.2, 70.7, puls=.36, g=1.0); ranchero(70.85, 73.0, 170); maravilla(73.25, P(24, 5) - .42, 0, 1.0); travieso(P(24, 6), 78.4, 92, MAY); tierno(78.6, 80.4, 84, MAY, 2, 1.0); travieso(80.45, P(25, 13) - .3, 108, MAY); maravilla(P(25, 13), 83.9, 5, .9)
tierno(84.0, 86.0, 80, MAY, 0, .9); travieso(86.15, 86.9, 104); maravilla(87.1, 89.1, 7, 1.2); tierno(89.25, 91.75, 76, MAY, 0, .9); maravilla(91.8, 92.5, 0, 1.2)
# ---- efectos
vuela(0, 2.75, .045); sube(.3, P(1, 7) + .3 - .3, .06); [soplo(.12 + i * .16, .2, (900, 5000), .025, r.uniform(-.6, .6)) for i in range(15)]; rechina(P(1, 7) + .28, .34, .07); chispazo(P(1, 7) + .28, .3, .04)
golpe(G0, .62, 38, 2.6); golpe(G0, .28, 62, 5); pum(G0, .24); vidrio(G0 + .02, .05, 8); desliza(G0 + .08, .6, 500, 1700, .05)
golpe(4.06, .36, 60, 8); plato_r(4.11, .12); clic(4.10, .4); [rechina(4.25 + i * .22, .18, .03) for i in range(2)]; desliza(P(2, 2) - .05, .2, 900, 400, .05)
soplo(5.54, .25); pop(5.6, .10); clic(P(3, 4) - .05, .35); pop(P(3, 4), .12); soplo(P(3, 7) - .08, .25); vuela(P(3, 7) - .05, 2.1, .035); cuenta(P(3, 9) - .1, 1.0, .035); ding(P(3, 9) + .95, (1046.5, 1568), .05)
soplo(9.86, .2); pop(P(4, 1) - .05, .14); muerde(11.3, .08); soplo(11.81, .2); magia(11.9, .03, 10); [soplo(12.1 + i * .5, .3, (500, 2500), .03) for i in range(4)]; pop(P(5, 4), .1)
soplo(P(5, 7) - .06, .2); [(pop(P(5, k), .12), soplo(P(5, k) + .1, .2, pan=.4)) for k in (8, 10, 14)]
soplo(16.2, .2); motor(16.2, P(6, 9) - 16.2, .045, 58, 66); gentio(16.3, 2.4, .035); pop(P(6, 5), .1); rechina(P(6, 9) - .02, .5, .10); golpe(P(6, 9) + .16, .5, 52, 6); gentio(P(6, 9) + .05, .7, .10); bocina(P(6, 9) + .25, .3, .025)
soplo(19.45, .2); viento(19.5, 1.8, .05); [latido(20.0 + i * .5, .13) for i in range(3)]; golpe(P(7, 5), .24, 48, 5); golpe(P(7, 6), .40, 42, 4.5)
soplo(22.68, .4, (300, 3000), .25); pum(22.75, .28); vuela(22.7, 3.3, .11); desliza(22.8, .9, 300, 1300, .05); soplo(23.99, .3); [soplo(24.1 + i * .3, .26, (500, 3500), .06, (-1) ** i * .6) for i in range(6)]
vuela(26.0, 5.75, .07); bocina(26.3, .4, .02); bocina(27.1, .35, .016, (440, 554)); pop(P(9, 4), .1); soplo(P(9, 5) - .05, .2); cuenta(P(9, 5), .9, .035); sube(P(9, 5), P(9, 9) - P(9, 5) - .15, .06); pum(P(9, 9) + .02, .38); golpe(P(9, 9) + .02, .36, 40, 4); soplo(P(9, 10) - .06, .2)
pop(P(9, 10), .12); bocina(P(9, 12), .3, .022); pop(P(9, 12), .1); golpe(P(9, 15), .3, 50, 6); plato_r(P(9, 15) + .1, .05); soplo(31.82, .2); vuela(31.85, 2.6, .07); pop(31.9, .12); [pop(P(10, 2) + i * .16, .05) for i in range(6)]; plato_r(P(10, 4) - .02, .08); soplo(P(10, 2) - .06, .2)
soplo(34.49, .3); vuela(34.5, 4.1, .12); viento(34.5, 4.1, .08); [papel(34.8 + i * .55, .04) for i in range(6)]; pop(P(11, 3), .1); rechina(35.0, .8, .02); soplo(P(11, 5) - .08, .25); bocina(P(11, 5) + .5, .4, .02); golpe(P(11, 9) - .05, .42, 46, 4)
vuela(38.74, .95, .09); soplo(39.95 - .28, .2); desliza(F(12) - .16, .25, 700, 180, .10); pop(F(12) + .06, .15)
soplo(40.38, .3, (200, 1500), .15); estruendo(40.4, 1.6, .16); agua_s(40.4, 1.6, .05); pop(P(13, 3), .08); estruendo(P(13, 6) - .1, 1.2, .26); agua_s(P(13, 6) - .1, 1.2, .08); golpe(P(13, 6), .4, 42, 4); soplo(P(13, 9) - .06, .25); [soplo(P(13, 9) + i * .15, .25, (300, 2500), .08) for i in range(4)]; splash(P(13, 11), .16)
estruendo(44.1, 1.45, .20); agua_s(44.1, 1.4, .06); soplo(44.11, .2)
soplo(45.5, .25); golpe(P(15, 2) - .1, .24, 60, 6); ding(P(15, 2), (1318.5, 1760), .06); viento(45.5, 1.4, .03); soplo(P(15, 3) - .08, .25); [pop(P(15, 3) + i * .13, .08) for i in range(4)]; ding(P(15, 6), (1568, 2093), .05)
soplo(49.11, .2); [ding(49.2 + i * .16, (H(n),), .035) for i, n in enumerate((76, 76, 76, 0, 76, 76, 76)) if n]; soplo(P(16, 5) - .06, .2); traga(P(16, 5) + .2, 1)
soplo(51.43, .25); plato_r(51.75, .10); clic(51.8, .3); golpe(51.8, .2, 70, 8); sirena(52.0, 1.0, .010); pop(P(17, 3), .12); soplo(P(17, 5) - .08, .2); golpe(P(17, 9), .42, 44, 4)
soplo(54.68, .2); desliza(54.8, 1.1, 300, 700, .035); golpe(P(18, 5) - .02, .30, 90, 9); clic(P(18, 5), .5); rechina(P(18, 5), .2, .04); soplo(P(18, 9) - .06, .25); magia(P(18, 9), .03, 10); pop(P(18, 11), .08); soplo(P(18, 14) - .1, .5, (300, 3000), .10); golpe(P(18, 14), .26, 46, 5); grillo(P(18, 16) - .1, 1.0, .03)
soplo(59.94, .2); pop(60.05, .1); [desliza(60.3 + i * .45, .12, 2500, 3100, .012, 40) for i in range(3)]; soplo(61.51, .2); papel(61.6, .10); [clic(61.62 + i * .05, .10) for i in range(20)]; caja_r(P(20, 3), .07)
soplo(63.18, .2); gas_s(63.4, 1.4, .06); burbujas(64.0, 1.0, 10, .05); pop(P(21, 4), .1); soplo(P(21, 5) - .1, .35); viento(P(21, 5), 1.0, .06); [ding(P(21, 8) - .1 + i * .05, (2093 + i * 260,), .04) for i in range(6)]; clic(P(21, 8), .4)
soplo(66.23, .2); agua_s(66.6, 2.2, .07, (300, 2500)); estruendo(66.5, 1.8, .09); golpe(P(22, 7), .24, 50, 6); soplo(P(22, 8) - .08, .25); golpe(P(22, 8), .30, 46, 5); golpe(P(22, 10), .36, 42, 4)
soplo(70.84, .2); viento(70.9, 2.2, .04); [desliza(t, .16, 1500, 900, .025, 30) for t in (71.1, 71.35, 72.75)]; rechina(P(23, 2) - .05, .5, .02); soplo(P(23, 2) - .08, .2); desliza(P(23, 3) + .2, .5, 500, 180, .05)
soplo(73.21, .25); pop(P(24, 1), .1); pop(P(24, 2), .1); soplo(P(24, 3) - .08, .2); golpe(P(24, 5), .46, 40, 3.5); clic(P(24, 5), .4); soplo(P(24, 6) - .08, .2); [rechina(P(24, 6) + .15 + i * .45, .22, .045) for i in range(5)]; pop(P(24, 11), .1)
soplo(78.63, .2); magia(78.7, .03, 8); [rechina(79.0 + i * .5, .2, .015) for i in range(2)]; pop(P(25, 2), .1); soplo(P(25, 7) - .08, .2); tictac(P(25, 7), P(25, 13) - .3, .25, .05); pop(P(25, 7), .1); pop(P(25, 10), .1); soplo(P(25, 13) - .08, .2); clic(P(25, 15), .7); golpe(P(25, 15), .24, 60, 7); ding(P(25, 15) + .05, (2093,), .05)
soplo(84.03, .2); grillo(84.1, 1.8, .015); ding(84.3, (1046.5, 1318.5, 1568), .04, .09); pop(P(26, 8), .1); soplo(86.08, .2); pop(86.15, .1); soplo(P(27, 2) - .08, .2); [papel(P(27, 2) + i * .19, .045) for i in range(9)]; cuenta(P(27, 3), .95, .035); golpe(P(27, 8), .34, 46, 5); ding(P(27, 8), (1046.5, 1568), .06)
soplo(89.22, .2); clic(P(28, 1) + .1, .5); ding(P(28, 1) + .14, (1568, 2093), .07); soplo(P(28, 3) - .06, .2); [pon((lambda h: fil(rui(h), [300, 1100], 'band') * (1 + .6 * np.sin(h * 170)) * np.sin(np.pi * h / .5) ** 2)(seg(.5)), t, .09) for t in (P(28, 3) + .1, P(28, 3) + .95)]; soplo(91.8, .4); vuela(91.8, .75, .07)
# ---- mezcla
v = np.zeros(N, np.float32); hab = np.zeros(N, np.float32)
for i, l in enumerate(V):
    w = wave.open(f'{sys.argv[2]}/{i + 1:02}.wav'); a = resample_poly(np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768, sr, w.getframerate()); a = a - a.mean(); act = a[np.abs(a) > .03]; a = a * min(.16 / np.sqrt(np.mean(act ** 2)), .95 / np.abs(a).max()); k = int(l['t'] * sr); a = a[:N - k]; j = 260
    a[:j] *= np.linspace(0, 1, j); a[-j:] *= np.linspace(1, 0, j); v[k:k + len(a)] += a * (1.2 if i == 0 else 1); hab[k:k + len(a)] = 1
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
