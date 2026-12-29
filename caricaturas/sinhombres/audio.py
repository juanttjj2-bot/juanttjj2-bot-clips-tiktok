"""Sonido del corto (44.1 kHz): voces + musica + efectos sintetizados.  python audio.py voz_h.json CORTES SALIDA.wav"""
import sys, json, wave, numpy as np
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
sr = 44100; D = 77.4; N = int(D * sr); r = np.random.RandomState(4); m = np.zeros((N, 2), np.float32); mus = np.zeros((N, 2), np.float32); PI2 = 2 * np.pi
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
# ---- musica por tramos (la musica calla justo antes de los remates)
fiesta(0, 1.6, 122); tenso(2.65, 3.9, puls=.25); travieso(4.05, 5.45, 118); fiesta(5.52, 9.1, 140, MEN); tenso(9.17, 11.4, puls=.18)
tenso(12.8, 15.1, puls=.5); travieso(15.2, 19.7, 108, tr=2); tierno(20.06, 22.3, 66, MEN); travieso(22.4, 25.2, 104)
marcha(25.4, 29.7, 104); tenso(29.85, 33.2, puls=.25); fiesta(34.65, 38.7, 126, tr=2); fiesta(38.74, 40.4, 140, tr=5); travieso(40.95, 43.2, 100); tierno(43.3, 45.2, 60, MEN)
maravilla(47.75, 54.3, 0, 1.1); travieso(54.4, 57.2, 98); maravilla(57.3, 63.2, 2, 1.1); tenso(64.3, 65.3, puls=.16)
tierno(65.35, 67.2, 74, MAY, 2, 1.1); tenso(67.3, 68.1, puls=0); maravilla(69.0, 71.1, 2, 1.1); fiesta(71.0, 72.4, 126, tr=2); ranchero(72.45, 74.95, 180); fiesta(75.02, 76.9, 150, MEN)
# ---- efectos
soplo(.4, 1.1, (900, 5000), .12); gentio(0, 1.6, .07); [pop(P(1, k), .06) for k in (0, 1, 2, 3)]; soplo(1.36, .25); magia(P(1, 6), .05, 16); soplo(P(1, 6) + .25, .7, (2500, 9000), .13); golpe(P(1, 8), .4, 48, 5); [clic(t, .16) for t in (2.38, 2.45, 2.52)]
soplo(2.65, .2); golpe(2.72, .35, 60, 6); [latido(t, .22) for t in (2.95, 3.45)]; soplo(P(2, 5) - .06, .2); ding(P(2, 9), (1046.5, 1568), .09)
soplo(5.5, .25); motor(5.5, 2.1, .075, 48, 95); bocina(6.05, .30, .035); bocina(6.95, .55, .06, (233, 294)); golpe(P(3, 0), .35, 50, 5); soplo(P(3, 6) - .08, .25); u = seg(1.7); pon(fil(rui(u), [200, 1400], 'band') * np.minimum(u / .2, 1) * np.minimum((1.7 - u) / .2, 1), 7.55, .07); [pon(nota(880, .14, 12), 7.75 + i * .30, .04) for i in range(5)]; pop(P(3, 9), .1)
soplo(9.17, .2); motor(9.17, 2.3, .05, 90, 130); [rechina(t, .5, .035) for t in (9.4, 10.2, 10.85)]; bocina(10.7, .3, .035); golpe(P(4, 0), .35, 50, 5)
soplo(11.52, .3); golpe(P(5, 0), .35, 45, 5); zumba(11.6, 1.7, .025); apaga(P(5, 5) + .1, 1.4, .12); [clic(P(5, 5) + .15 + i * .16, .22) for i in range(8)]; grillo(14.6, 1.2, .025)
soplo(15.17, .22); clic(15.25, .3); ding(15.27, (1318.5, 1760), .05); soplo(P(6, 6) - .5, .25); cuenta(P(6, 6) - .45, .45, .035); [clic(P(6, 8) + .25 + i * .075, .10) for i in range(20)]; golpe(P(6, 8) + 1.75, .5, 45, 4); pop(P(6, 13), .1)
soplo(20.06, .2); [pon(nota(988, .12, 14), 20.3 + i * .5, .035) for i in range(3)]; llanto(21.75); soplo(22.38, .22); zumba(22.5, 2.6, .012); clic(P(8, 4), .2); soplo(P(8, 4) - .1, .2); ding(P(8, 6), (1568, 2093), .05)
soplo(25.36, .25); golpe(P(9, 0), .32, 42, 6); desliza(P(9, 5), .5, 420, 200, .05); [(soplo(P(9, k) - .07, .18), golpe(P(9, k), .26, 55, 8)) for k in (6, 8, 11)]; ding(P(9, 7), (392, 311), .06, .14); [pon(nota(220 + 30 * (i % 3), .16, 5, (1, .6, .5, .4)), 28.9 + i * .12, .015, .5) for i in range(7)]
soplo(29.83, .22); golpe(P(10, 3), .3, 60, 6); soplo(P(10, 4) - .05, .2); tictac(31.0, 32.1, .18, .07); soplo(32.14, .2); golpe(P(11, 0) + .05, .3, 60, 6); chispazo(P(11, 3), .9, .11); golpe(P(11, 3), .32, 48, 5)
soplo(33.98, .22); clic(34.62, .5); prende(34.62, .5, .05); soplo(P(12, 2) - .08, .25); golpe(P(12, 2), .35, 48, 5); prende(35.9, 1.0, .06); [clic(35.95 + i * .11, .14) for i in range(9)]; soplo(P(12, 8) - .10, .2); bocina(P(12, 8) + .06, .4, .05, (233, 294)); motor(37.15, .6, .04); soplo(P(12, 10) - .04, .2); ding(P(12, 12), (1046.5, 1318.5, 1568), .08)
soplo(38.74, .2); fanfarria(38.8, .045); gentio(38.8, 1.5, .05); soplo(40.27, .18); pum(P(14, 0) + .28, .38); pon((lambda h: fil(rui(h), 1500, 'high') * np.exp(-h * 45))(seg(.2)), P(14, 0) + .28, .45); desliza(P(14, 0) + .4, .55, 500, 170, .05)
soplo(P(14, 3) - .06, .25); golpe(P(14, 5), .28, 42, 6); [desliza(42.1 + i * .55, .4, 640, 560, .018, 4) for i in range(2)]; soplo(P(14, 8) - .08, .25); cuenta(P(14, 8), 1.7, .03); magia(43.6, .025, 20); golpe(45.05, .4, 40, 3)
viento(45.22, 2.5, .13); desliza(46.0, .5, 900, 820, .02); llanto(47.05); soplo(47.72, .22); ding(P(16, 0), (784, 1046.5, 1318.5), .08)
soplo(P(16, 1) - .06, .25); u = seg(1.6); pon(fil(rui(u), [2000, 9000], 'band') * np.minimum(u / .1, 1) * np.exp(-u * 1.6), 49.5, .13); desliza(49.2, .5, 300, 640, .05); clic(49.2, .35); pop(P(16, 2), .08); golpe(P(16, 8), .4, 48, 5); soplo(P(16, 9) - .08, .25); [pop(51.95 + i * .10, .10) for i in range(6)]; golpe(P(16, 17), .4, 48, 5); ding(P(16, 17), (1046.5, 1568), .08)
soplo(54.38, .22); fanfarria(P(17, 5), .035); soplo(P(17, 6) - .1, .2); ding(56.95, (392, 311), .05, .16)
soplo(57.26, .2); golpe(P(18, 0), .35, 55, 6); soplo(P(18, 3) - .06, .3); [pon(nota(H(n), .8, 5, (1, .3, .15)), P(18, 3) + i * .14, .06, .4) for i, n in enumerate((76, 81, 83, 86, 88))]; [pop(P(18, k), .09) for k in (4, 6, 10)]; magia(P(18, 8) + .1, .04, 14); [desliza(59.8 + i * .16, .10, 1900, 2500, .03) for i in range(2)]
soplo(P(18, 13) - .05, .22); pop(P(18, 16), .09); pop(P(18, 19), .09); clic(P(18, 17) + .10, .5); u = seg(.5); pon(np.sin(PI2 * np.cumsum(3000 + 4500 * u) / sr) * np.exp(-u * 6), P(18, 17) + .16, .025)
soplo(63.36, .2); golpe(P(19, 2), .36, 40, 5); [metal(n, P(19, 2), .9, .05) for n in (45, 48, 51)]; [pon((lambda h: fil(rui(h), [700, 4200], 'band') * np.exp(-h * 60))(seg(.09)), P(19, 3) + .45 + i * .17, .26) for i in range(2)]
soplo(65.32, .25); ding(P(20, 2), (784, 1175), .07); soplo(P(20, 3) - .08, .25); apaga(P(20, 6), .8, .10); [clic(P(20, 7) + i * .12, .2) for i in range(7)]; prende(P(20, 11), .55, .07); golpe(P(20, 11), .4, 48, 4)
soplo(P(20, 12) - .08, .22); u = seg(1.1); pon(fil(rui(u), [2500, 9000], 'band') * np.minimum(u / .05, 1) * np.exp(-u * 1.4), 69.55, .07); pop(P(20, 15), .09); soplo(P(20, 16) - .06, .25); gentio(70.7, 1.7, .05); magia(P(20, 19), .035, 12); golpe(P(20, 17), .35, 48, 5)
soplo(72.44, .22); golpe(P(21, 4), .45, 50, 5); clic(P(21, 4) + .22, .35); soplo(75.02, .2); [clic(75.05 + i * .21, .14) for i in range(9)]; pop(75.15, .12); clic(76.47, .4); ding(76.5, (1318.5, 1760), .08); desliza(76.35, .75, 420, 1300, .06); [soplo(t, .13, (900, 5000), .12) for t in (76.45, 76.62, 76.78, 76.92)]; golpe(77.08, .9, 55, 6); clic(77.08, .7)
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
