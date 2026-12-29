"""Sonido del corto (44.1 kHz): voces + musica + efectos sintetizados.  python audio.py voz_k.json CORTES SALIDA.wav"""
import sys, json, wave, numpy as np
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
sr = 44100; D = 77.5; N = int(D * sr); r = np.random.RandomState(4); m = np.zeros((N, 2), np.float32); mus = np.zeros((N, 2), np.float32); PI2 = 2 * np.pi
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
# ---- musica por tramos (la musica calla justo antes de los remates)
maravilla(0, 1.8, 0, 1.1); tenso(1.89, 3.1, puls=.16); fiesta(3.25, 5.45, 140, tr=2); travieso(5.97, 8.75, 104); fiesta(8.85, 11.85, 126); tenso(11.95, 13.5, puls=.15)
travieso(14.17, 17.4, 108, tr=2); tenso(17.56, 19.3, puls=.5); travieso(19.45, 21.9, 112); tenso(22.06, 26.4, ((33, 45, 48, 52), (29, 41, 45, 48)), .5); tierno(26.56, 28.4, 70, MEN); travieso(28.55, 32.6, 100)
tenso(32.82, 35.9, puls=.33); tierno(36.18, 37.7, 66, MEN); tenso(37.88, 42.3, puls=.2); travieso(42.7, 44.5, 90); tenso(44.88, 45.8, puls=0, g=.8)
travieso(47.99, 49.4, 112); tenso(49.64, 51.0, puls=.14); maravilla(51.46, 56.4, 2, 1.1); maravilla(56.5, 57.5, 5, 1.2); travieso(57.59, 59.5, 90); tierno(59.72, 60.9, 80, MAY, 2); fiesta(60.96, 62.3, 132, tr=2)
travieso(62.42, 64.1, 100); fiesta(64.18, 65.0, 130); tierno(65.1, 66.6, 62, MEN); maravilla(66.66, 71.1, 2, 1.2); tierno(71.16, 72.5, 76, MAY, 2, 1.2, 1); travieso(72.67, 75.1, 112); fiesta(75.36, 77.0, 160, MEN)
# ---- efectos
soplo(.1, .3); agua_s(0, 1.9, .05); [pop(P(1, k), .05) for k in (0, 1, 2, 5)]; destapa(.10, .28); agua_s(.8, 1.1, .08, (250, 2500)); burbujas(.9, 1, 10); soplo(1.89, .25); agua_s(1.89, 1.35, .09, (200, 3500)); golpe(P(1, 9), .45, 42, 4); gas_s(P(1, 9), 1.0, .08)
soplo(3.25, .22); [clic(3.3 + i * .22, .12) for i in range(5)]; soplo(P(2, 2), .3); desliza(P(2, 2), .9, 380, 900, .05); splash(P(2, 8) + .10, .40); gas_s(P(2, 8) + .2, .5, .06)
soplo(5.97, .2); ding(6.0, (392, 311), .05, .14); soplo(7.35, .22); [pop(7.5 + i * .33, .07) for i in range(3)]; golpe(7.92, .28, 50, 6)
soplo(8.85, .25); gentio(8.8, 1.9, .06); fanfarria(P(4, 0), .035); golpe(P(4, 0), .32, 48, 5); agua_s(8.9, 1.7, .035); soplo(10.63, .2); traga(10.72, 3); golpe(P(4, 6), .28, 52, 6); soplo(11.91, .2); cuenta(11.95, 1.5, .035); pum(13.48, .25); ding(13.5, (1046.5, 1568), .06)
soplo(14.17, .22); agua_s(14.2, 1.35, .05); soplo(15.62, .3); [clic(15.7 + i * .06, .06) for i in range(30)]; golpe(P(5, 8), .3, 50, 6); [desliza(17.0 + i * .13, .1, 1800, 2300, .015) for i in range(3)]
soplo(17.56, .2); ding(P(6, 2) + .05, (784, 1175), .05); burbujas(P(6, 2), .9, 8); soplo(19.45, .2); cuenta(19.6, .7, .03); golpe(P(7, 2), .28, 50, 6); pum(P(7, 4), .34); clic(P(7, 4), .3)
soplo(22.06, .3, (300, 2500)); burbujas(22.1, 1.8, 20, .035); golpe(P(8, 0), .3, 46, 5); [pon(nota(740, .12, 12), P(8, 5) + i * .28, .035) for i in range(4)]; soplo(24.8, .2); gas_s(24.9, 1.8, .07); burbujas(24.6, 1.7, 20, .035); golpe(P(8, 9), .28, 46, 5)
soplo(26.56, .2); [desliza(P(9, k), .7, 760, 380, .035, 5) for k in (2, 7)]; soplo(28.55, .2); agua_s(28.7, 1.4, .035); soplo(30.23, .25); [pop(30.5 + i * .17, .035) for i in range(9)]; ding(P(10, 6), (1318.5,), .04); u = seg(.8); pon(fil(rui(u), [500, 2600], 'band') * (1 + .9 * np.sin(u * 120)) * np.sin(np.pi * u / .8), P(10, 11) + .05, .11)
soplo(32.82, .2); [rechina(P(11, 1) + .1 + i * .2, .3, .022) for i in range(4)]; golpe(P(11, 3), .32, 45, 5); soplo(34.41, .2); viento(34.5, 1.6, .05); golpe(P(11, 11), .36, 45, 5); soplo(36.18, .2); pop(36.5, .09)
soplo(37.88, .25); agua_s(37.9, 1.9, .07, (200, 1600)); burbujas(37.9, 1.8, 26, .04); golpe(P(13, 5), .34, 45, 5); gas_s(P(13, 5), 1.1, .06); soplo(39.82, .2); rechina(P(13, 9), .6, .03); pum(P(13, 9) + .35, .3); pop(P(13, 12), .08); ding(P(13, 14), (1046.5, 1568), .06)
soplo(42.66, .2); [desliza(43.2 + i * .5, .25, 140, 210, .07) for i in range(2)]; desliza(44.3, .5, 180, 520, .07)
soplo(44.88, .2); desliza(44.95, .55, 90, 260, .05); eructo(P(15, 3) - .05, 1.9, .085); golpe(P(15, 3), .24, 36, 3); viento(45.9, 1.9, .04); golpe(P(15, 6), .3, 42, 5)
soplo(47.99, .2); ding(48.2, (1568, 2093, 2637), .06); soplo(49.64, .3); desliza(49.7, 1.2, 300, 900, .04); golpe(P(17, 1), .4, 45, 5); soplo(50.5, .8, (200, 1500), .10)
soplo(51.46, .25); magia(P(18, 2), .035, 14); soplo(53.54, .2); burbujas(53.6, 2.5, 14, .03); [pop(P(18, k), .07) for k in (9, 10)]; golpe(P(18, 10), .25, 50, 6); soplo(56.5, .3); [pon(nota(H(72 + k), .7, 6, (1, .2)), 56.55 + i * .11, .05, .5 * np.sin(i)) for i, k in enumerate((0, 4, 7, 12, 16, 19, 24))]
soplo(57.59, .2); viento(57.6, 2.0, .035); soplo(59.72, .2); desliza(59.8, .55, 1500, 700, .03); pop(P(20, 2), .16); burbuja(P(20, 2) + .03, .12); lluvia(60.3, 2.2, .05); soplo(60.96, .25); golpe(P(20, 3), .32, 48, 5); magia(61.0, .035, 14); gentio(61.0, 1.3, .035)
soplo(62.42, .2); [pop(P(21, k), .06) for k in (1, 2)]; soplo(64.18, .2); gentio(64.18, .95, .06); fanfarria(64.22, .03); apaga(65.06, 1.3, .09); viento(65.1, 1.5, .05); soplo(66.66, .3); lluvia(66.66, 3.6, .045); [pop(67.6 + i * .08, .05) for i in range(12)]; golpe(P(21, 15), .22, 50, 6)
soplo(68.48, .22); magia(68.6, .025, 18); [desliza(69.2 + i * .5, .1, 2300, 2900, .015) for i in range(4)]; soplo(71.16, .22); ding(P(21, 26), (1318.5, 1760, 2637), .06); magia(P(21, 29), .04, 12); golpe(P(21, 29), .32, 48, 5); burbujas(P(21, 26), .3, 3, .06)
soplo(72.67, .2); agua_s(72.67, .75, .05); [rechina(P(22, 1) + .12 + i * .18, .15, .03) for i in range(3)]; golpe(P(22, 1), .3, 50, 6); clic(P(22, 4) + .3, .35); pop(P(22, 4) + .6, .06)
soplo(75.36, .2); [clic(75.4 + i * .21, .12) for i in range(8)]; pop(75.42, .10); clic(76.4, .3); ding(76.42, (1318.5, 1760), .07); [pum(77.0 + i * .16, .2) for i in range(3)]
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
