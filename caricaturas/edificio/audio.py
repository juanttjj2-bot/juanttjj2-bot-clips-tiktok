"""Sonido del corto (44.1 kHz): voces + musica + efectos sintetizados.  python audio.py voz_e.json CORTES SALIDA.wav"""
import sys, json, wave, numpy as np
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
sr = 44100; D = 96.6; N = int(D * sr); r = np.random.RandomState(4); m = np.zeros((N, 2), np.float32); mus = np.zeros((N, 2), np.float32); PI2 = 2 * np.pi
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
def tecla(t, n, g=.06): pon(nota(H(n), 2.6, 1.3, (1, .5, .25, .12)), t, g)
maravilla(0, 2.12, 0, 1.0); fiesta(3.0, 6.0, 134); travieso(6.1, 7.6, 108); travieso(8.42, 11.55, 112, MAY); maravilla(11.75, 13.3, 2, 1.0); fiesta(13.38, 17.2, 128, MAY, 2, 0)
travieso(18.55, 21.6, 118, MAY); travieso(22.72, 23.8, 100); maravilla(24.0, 27.0, 5, .9); travieso(27.2, 27.85, 100); fiesta(27.9, 28.5, 150, MAY, 0, 1); tierno(30.05, 34.5, 84, MAY, 2, .8); tenso(34.65, 35.9, puls=.12)
maravilla(36.45, 39.3, 0, 1.0); travieso(39.45, 41.4, 96); maravilla(41.65, 42.7, 7, .9); tenso(42.7, 45.8, puls=.4); tenso(46.0, 48.45, puls=.62, g=.8); tenso(51.0, 51.8, puls=.12); tenso(51.9, 56.7, puls=.24)
tenso(56.9, 61.3, puls=.16, g=1.15); travieso(61.45, 63.5, 92)
[tecla(t, n) for t, n in ((64.3, 64), (65.4, 67), (66.6, 71), (67.9, 72), (69.0, 67), (70.05, 72), (70.6, 76), (71.2, 79), (71.95, 76), (72.5, 72))]
maravilla(74.85, 76.2, 0, 1.0); fiesta(76.35, 78.1, 126, MAY, 0, 0); tierno(78.3, 81.8, 80, MAY, 2, 1.0); maravilla(81.9, 84.0, 5, 1.2)
ranchero(84.2, 86.6, 186); tenso(86.72, 88.35, puls=0, g=.7); travieso(89.62, 91.1, 104); ranchero(91.75, 96.3, 186)
# ---- efectos
soplo(.05, .3); [soplo(.15 + i * .17, .22, (900, 5000), .035, r.uniform(-.6, .6)) for i in range(11)]; [golpe(.7 + i * .115, .07, 70, 9) for i in range(13)]; golpe(2.2, .36, 40, 4); ding(P(1, 9), (1046.5, 1568), .06)
soplo(2.98, .22); gentio(3.0, 3.1, .09); pop(3.03, .12); soplo(3.65, .2); cuenta(3.7, 1.5, .035); [golpe(3.8 + i * .24, .10, 80, 10) for i in range(9)]; pop(P(2, 4), .1)
soplo(6.08, .2); rechina(6.2, .8, .045); golpe(6.96, .34, 60, 6); rechina(P(3, 3), .3, .04); golpe(P(3, 3) + .32, .24, 70, 7); freno(P(3, 3), .12); gentio(7.4, .85, .08)
soplo(8.41, .2); magia(8.5, .035, 10); soplo(9.68, .2); pum(9.75, .28); pop(P(4, 5), .1); [clic(P(4, k), .3) for k in (7, 8, 9)]; [desliza(P(4, 7) + i * .4, .22, 500, 1100, .05) for i in range(3)]; soplo(11.72, .2); pop(11.85, .12); golpe(P(4, 13), .35, 46, 5)
soplo(13.34, .22); cuenta(13.4, 1.0, .04); [ding(13.45 + i * .16, (520 + i * 70,), .05) for i in range(6)]; gentio(13.4, 3.8, .06); soplo(14.76, .2); cuenta(P(5, 7), .55, .04); golpe(P(5, 7) + .55, .34, 48, 5)
soplo(17.38, .22); desliza(17.5, .35, 620, 380, .06); soplo(18.53, .2); fanfarria(18.6, .035); golpe(18.7, .22, 60, 7); soplo(20.09, .2); ding(P(7, 3), (1318.5, 1760), .07); soplo(21.75, .2); desliza(21.8, .5, 300, 900, .05); clic(22.0, .4); soplo(22.71, .25); golpe(P(8, 4), .26, 50, 6)
soplo(23.97, .25); pop(P(9, 2) - .05, .13); [golpe(P(9, 3) + i * (P(9, 8) - P(9, 3)) / 23 + .1, .055 + i * .002, 75, 10) for i in range(23)]; [pop(P(9, 3) + i * (P(9, 8) - P(9, 3)) / 23, .035) for i in range(23)]; golpe(P(9, 8), .24, 45, 5); ding(P(9, 8), (1046.5, 1568), .06)
soplo(27.2, .2); gentio(27.85, .7, .13); soplo(27.88, .15); [golpe(27.95 + i * .2, .3, 52, 9) for i in range(3)]; soplo(28.5, .2); golpe(28.55, .34, 46, 5)
soplo(30.01, .2); ding(30.1, (1318.5, 1046.5), .08, .22); motor(30.2, 4.3, .022, 70, 96); [clic(30.5 + i * .33, .07) for i in range(12)]; soplo(31.8, .2); pop(P(11, 7), .12); soplo(33.2, .2); [pon((lambda h: fil(rui(h), [250, 900], 'band') * np.sin(np.pi * h / .6) ** 2)(seg(.6)), t, .12) for t in (33.9, 34.25)]
soplo(34.61, .2); [rechina(34.75 + i * .37, .16, .03) for i in range(3)]; desliza(35.4, .4, 700, 1100, .04, 30)
soplo(36.01, .2); pop(36.1, .14); soplo(36.77, .3); splash(36.9, .16); agua_s(36.9, 2.4, .05); cuenta(P(13, 4) - .1, .55, .04); golpe(P(13, 5), .34, 48, 5); pop(P(13, 6), .1); soplo(39.42, .2); clic(39.55, .45); desliza(39.8, .2, 500, 300, .05, 10); pop(P(14, 2), .12); [burbuja(39.6 + i * .25, .05) for i in range(6)]
soplo(41.62, .4, (300, 1800), .12); viento(41.6, 4.5, .07); soplo(42.66, .2); desliza(P(15, 5), 1.0, 700, 240, .07); golpe(P(15, 7), .3, 46, 5); [pon((lambda h: fil(rui(h), [500, 2200], 'band') * np.sin(np.pi * h / .5) ** 2)(seg(.5)), t, .06) for t in (43.0, 43.8)]; soplo(44.72, .2); clic(P(15, 11), .3); desliza(P(15, 13), .5, 500, 120, .07); golpe(45.72, .4, 50, 6)
[(clic(46.0 + k, .35), zumba(46.0 + k, .22, .03, 60)) for k in (0, .10, .24, .42, .62, .86, 1.12, 1.40, 1.70)]; golpe(47.93, .22, 42, 5); [latido(48.0 + i * .52, .15) for i in range(3)]; soplo(49.80, .25); golpe(49.83, .22, 44, 5); tictac(49.9, 50.8, .4, .03)
soplo(50.89, .2); prende(51.0, .5, .05); golpe(P(18, 1), .32, 48, 5); soplo(51.85, .2); [latido(52.0 + i * .5, .15) for i in range(2)]; prende(P(18, 5) - .1, .7, .05); clic(P(18, 7), .4); soplo(53.9, .25); zumba(54.0, 2.8, .035, 60); [clic(54.1 + i * .075 + r.uniform(0, .03), .10) for i in range(26)]; cuenta(P(18, 13) - .1, .9, .035); golpe(P(18, 16), .36, 46, 5)
soplo(56.87, .2); viento(57.0, 1.9, .05); pop(P(19, 2), .1); soplo(58.79, .25); chispazo(58.85, .5, .05); golpe(P(19, 9), .5, 40, 4); gas_s(59.2, 1.0, .06); soplo(59.69, .2); [golpe(P(19, k), .16, 60, 7) for k in (10, 12, 13)]; gas_s(60.2, 1.1, .05)
soplo(61.39, .2); burbujas(61.4, 2.1, 26, .06); gas_s(61.6, 1.2, .05); pop(P(20, 4), .12)
viento(63.6, 5.2, .022); grillo(64.2, 4.4, .016); [desliza(t, .10, 2600, 3300, .012, 40) for t in (65.3, 65.45, 67.0, 67.12, 67.24)]
viento(69.9, 1.8, .02); [golpe(70.0 + i * .21, .05, 95, 14) for i in range(7)]; [desliza(t, .10, 2700, 3400, .012, 40) for t in (71.6, 72.7)]; pon((lambda u: np.sin(PI2 * np.cumsum(70 + 25 * np.sin(u * 17)) / sr) * (1 + .5 * np.sin(u * 60)) * np.sin(np.pi * u / .8) ** .6)(seg(.8)), 73.1, .20); pop(73.12, .08)
soplo(74.8, .2); golpe(P(24, 2), .26, 50, 6); soplo(76.33, .2); gentio(76.35, 1.8, .06); ding(P(24, 4), (1318.5, 1760), .08); ding(P(24, 5), (2093, 2637), .05); soplo(78.25, .2); papel(78.4, .05); pop(P(24, 9), .12); soplo(79.81, .2); pop(79.9, .12); soplo(80.51, .2); agua_s(80.55, 1.3, .035); pop(P(24, 12), .12); soplo(81.85, .3); magia(82.0, .04, 14); golpe(P(24, 17), .34, 46, 5)
soplo(84.18, .2); pop(84.26, .13); vidrio(P(25, 1), .10); golpe(P(25, 1), .2, 60, 7); soplo(85.41, .2); desliza(85.42, .36, 1100, 420, .06); golpe(85.80, .3, 70, 8)
soplo(86.67, .3); viento(86.7, 1.2, .06); desliza(86.8, 1.0, 900, 160, .05); pop(P(26, 3), .1); soplo(87.87, .2); golpe(P(26, 6) - .06, .32, 42, 6); freno(P(26, 6) - .04, .08)
soplo(89.58, .2); golpe(P(27, 1), .16, 60, 7); clic(P(27, 4), .4); rechina(P(27, 4), .25, .05); golpe(P(27, 4) + .2, .32, 55, 6); [rechina(P(27, 4) + .45 + i * .25, .16, .015) for i in range(2)]
soplo(91.71, .2); pop(91.85, .12); clic(93.12, .5); ding(93.16, (1568, 2093), .07); soplo(93.93, .2); [pon((lambda h: fil(rui(h), [600, 2600], 'band') * np.sin(np.pi * h / .4) ** 2)(seg(.4)), 94.0 + i * .52, .05) for i in range(3)]; ding(P(28, 7), (1318.5,), .06); soplo(95.56, .35); desliza(95.6, .5, 400, 1300, .05); golpe(96.0, .42, 44, 4); pop(95.75, .1)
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
