"""Sonido del corto (44.1 kHz): voces + musica + efectos sintetizados.  python audio.py voz_p.json CORTES SALIDA.wav"""
import sys, json, wave, numpy as np
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
sr = 44100; D = 86.4; N = int(D * sr); r = np.random.RandomState(4); m = np.zeros((N, 2), np.float32); mus = np.zeros((N, 2), np.float32); PI2 = 2 * np.pi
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
C = lambda n, k=0: P(n, k) - .06
def paso_s(t, g=.10): u = seg(.10); pon(fil(rui(u), [120, 900], 'band') * np.exp(-u * 45), t, g, r.uniform(-.6, .6))
def tropel(t, d, g=.06): [paso_s(t + r.uniform(0, d), g * r.uniform(.6, 1.2)) for _ in range(int(d * 26))]
# ---- sonidos propios de este corto
def murmullo(t, d, g=.06, a=.15, b=.25):   # mar de pensamientos: silabas sueltas y lejanas
    u = seg(d); e = np.minimum(u / a, 1) * np.minimum((d - u) / b, 1)
    for p in (-.6, 0, .6): z = sum(fil(rui(u), [f, f * 1.5], 'band') * np.maximum(0, np.sin(PI2 * r.uniform(2.5, 5) * u + r.uniform(0, 6))) ** 2 for f in (320, 640, 1150, 2100)); pon(z * e, t, g, p)
def plop(t, g=.12): burbuja(t, g); pop(t + .04, g * .8)
def flama(t, d, g=.06): u = seg(d); pon(fil(rui(u), [180, 1800], 'band') * (.7 + .3 * np.sin(u * 47) * np.sin(u * 13)) * np.minimum(u / .05, 1) * np.minimum((d - u) / .15, 1), t, g)
def silbido(t, g=.035): [pon((lambda u: np.sin(PI2 * np.cumsum(f + 9 * np.sin(u * 36)) / sr) * np.sin(np.pi * u / d) ** .5)(seg(d)), t + k, g, .3) for f, k, d in ((1318, 0, .22), (1568, .24, .18), (1318, .44, .30))]
def tuba(t, g=.09): [metal(n, t + k, d, g) for n, k, d in ((36, 0, .28), (31, .34, .28), (36, .68, .5))]
def interr(t, g=.4): clic(t, g); golpe(t, g * .8, 62, 9); u = seg(.5); pon(np.sin(PI2 * 120 * u) * np.exp(-u * 5) * .5, t, g * .12)
def teclas(t, d, g=.10): [clic(t + q + r.uniform(0, .02), g * r.uniform(.7, 1.1)) for q in np.arange(0, d, .085)]
def candado_s(t): clic(t, .5); golpe(t, .30, 90, 10); [pon(nota(f, .3, 14, (1, .6, .4)), t, .05) for f in (1240, 2210, 3170)]
def cajita(t, ns, p=.30, g=.055): [pon(nota(H(n), 1.3, 3.6, (1, .25, .3)), t + i * p, g, .5 * np.sin(i), mus) for i, n in enumerate(ns)]
# ---- musica
TD = P(1, 9); TT = P(14, 2)
tenso(0, P(1, 7) + .05, puls=.3, g=1.0); maravilla(TD + .02, 4.05, 0, 1.0); fiesta(4.1, 7.6, 126, MAY); travieso(7.7, 10.15, 112, MAY); travieso(P(4, 1) - .05, 12.2, 126, MAY, 3)
travieso(13.0, C(6, 5), 116); tictac(C(6, 5), 17.5, .25, .035); travieso(C(6, 5), 19.0, 104, MEN); fiesta(19.9, 21.25, 138, MAY, 2); travieso(21.35, C(9, 6), 100, MEN); fiesta(C(9, 6), 25.5, 132, MAY, 5)
ranchero(25.65, 27.6, 176); tenso(27.7, 30.85, puls=.28, g=1.0); tenso(30.9, 32.2, puls=.18, g=.9); travieso(32.3, 34.8, 96, MEN)
tenso(34.95, TT - .30, puls=.22, g=1.2); travieso(41.25, C(16, 6), 116, MAY); maravilla(C(16, 6), 45.85, 5, .9); travieso(45.95, C(17, 7), 104, MEN)
tierno(48.6, 53.3, 66, MEN, 0, .8); cajita(54.85, (76, 79, 84, 83, 79, 76, 77, 81, 84, 88), .28); tierno(P(21, 2), 58.8, 76, MAY, 0, 1.0, 1); fiesta(58.95, 63.85, 124, MAY)
tenso(64.0, 66.0, puls=.5, g=1.0); maravilla(66.05, 71.8, 3, 1.0); fiesta(71.9, 74.3, 156, MEN); travieso(74.45, 77.75, 112, MEN)
tenso(77.9, P(28, 7) - .35, puls=.2, g=1.1); tierno(P(28, 7) - .1, 83.35, 84, MAY, 0, 1.2, 1); fiesta(83.4, 86.3, 132, MAY)
# ---- efectos
soplo(.35, .7, (300, 2500), .12); sube(P(1, 6), 1.1, .04); soplo(C(1, 4), .16, (900, 5000), .06); latido(P(1, 7) - .08, .15)
golpe(TD - .05, .36, 40, 5); pum(TD - .05, .12); [plop(TD + .02 + r.uniform(0, .5), .035) for _ in range(22)]; murmullo(TD + .05, .8, .035)
soplo(4.06, .2); magia(4.1, .025, 10); soplo(C(2, 5), .18); desliza(C(2, 5), .4, 1300, 420, .04); golpe(C(2, 5) + .42, .24, 80, 8); ding(C(2, 5) + .43, (1568, 2093, 2637), .05); magia(P(2, 8) + .15, .02, 8)
soplo(7.62, .2); ding(P(3, 4) + .35, (1318.5, 1760), .05); soplo(C(3, 4), .15)
soplo(10.42, .5, (200, 1800), .09); desliza(10.15, .5, 260, 620, .018); plop(P(4, 1) - .04, .16); [paso_s(P(4, 1) + i * np.pi / 9, .16) for i in range(5)]
freno(12.20, .20); clic(12.22, .5); pop(P(5, 2) + .02, .08); desliza(P(5, 2) + .28, .3, 500, 190, .05)
soplo(13.72, .2); ding(13.8, (1046.5, 1318.5), .035); pop(P(6, 4) + .42, .08); soplo(C(6, 5), .18); [paso_s(C(6, 5) + .1 + i * .45, .08) for i in range(3)]; soplo(C(6, 9), .16); rechina(P(6, 9) + .1, .35, .015)
plop(17.53, .08); soplo(C(7, 9), .15); [pop(P(7, 9) + .02 + i * .085, .07) for i in range(9)]; [clic(P(7, 9) + .42 + i * .085, .10) for i in range(6)]
soplo(19.82, .10); papel(20.25, .03); fanfarria(P(8, 1) + .12, .035); magia(20.3, .02, 8)
soplo(21.28, .2); [clic(21.75 + i * .16, .16) for i in range(4)]; golpe(P(9, 3) + .30, .16, 90, 10); desliza(P(9, 5) + .3, .3, 420, 200, .04); soplo(C(9, 6), .18); cuenta(P(9, 9) + .05, 1.25, .025); [plop(C(9, 6) + .3 + i * .19, .04) for i in range(12)]; murmullo(P(9, 9), 1.5, .018); ding(P(9, 13) + .30, (1318.5, 1760), .04)
soplo(25.58, .2); motor(25.6, 2.0, .035, 58, 70); [ding(25.62 + i * .16, (784,), .035) for i in range(2)]; rechina(26.9, .3, .02)
soplo(27.62, .18); motor(27.7, 3.2, .05, 60, 76); murmullo(27.8, 3.0, .030, 1.6, .15); [plop(27.75 + r.uniform(0, 2.9), .03) for _ in range(26)]; cuenta(C(11, 5) + .1, .95, .025); golpe(P(11, 8), .20, 60, 7)
soplo(30.86, .16); plop(30.95, .10); flama(31.0, 1.2, .045); latido(31.2, .14)
soplo(32.24, .16); plop(32.3, .08); soplo(C(13, 5), .15); silbido(P(13, 5) + .15); pon((lambda u: np.tanh(3 * np.sin(PI2 * np.cumsum(92 - 24 * u / .35 + 9 * np.sin(u * 70)) / sr)) * np.sin(np.pi * u / .35) ** .5)(seg(.35)), P(13, 4) - .20, .05)
murmullo(34.9, TT - .25 - 34.9, .065, 2.2, .05); soplo(34.88, .18); soplo(C(14, 1), .18); [latido(t, .20) for t in (36.95, 37.35, 37.70)]; sube(P(14, 1) + 1.2, .85, .06)
golpe(TT - .05, .48, 38, 4.5); pum(TT - .05, .20); estruendo(TT + .05, 1.0, .06); [pop(TT + .06 + r.uniform(0, .28), .06) for _ in range(20)]; soplo(TT + .12, .5, (300, 4000), .16)
grillo(39.42, 1.5, .030); [pon(nota(392, .5, 6), 40.85, .03)]
soplo(41.2, .2); rechina(41.35, .25, .02); rechina(42.0, .25, .015); soplo(C(16, 6), .16); rechina(C(16, 6) + .02, .3, .03); magia(C(16, 6) + .15, .03, 12); [plop(C(16, 6) + k, .12) for k in (.24, .44)]; [desliza(C(16, 6) + .95 + k, .08, 700, 420, .06) for k in (0, .14)]
soplo(C(16, 10), .15); [plop(P(16, 10) + k, .10) for k in (.04, .24)]; [pon(nota(f, .5, 9, (1, .4)), P(16, 11) + .5 + i * .05, .03) for i, f in enumerate((2637, 3136, 3520, 2794))]
soplo(45.88, .18); rechina(46.3, .35, .018); soplo(C(17, 7) - .02, .14); tuba(C(17, 7) + .10, .04); golpe(P(17, 7) - .05, .26, 46, 5)
soplo(48.5, .3); viento(48.5, 5.0, .045); [latido(t, .13) for t in np.arange(48.75, 53.3, .78)]; soplo(C(18, 6), .15); golpe(P(18, 9) - .05, .16, 44, 6)
golpe(P(20, 0) - .05, .30, 44, 4); desliza(54.36, .32, 420, 150, .06); plop(54.80, .06); soplo(C(21, 2), .4, (200, 2200), .10); magia(P(21, 2), .018, 12)
soplo(57.42, .16); desliza(57.60, .35, 260, 980, .05); magia(57.95, .035, 14); ding(58.1, (1568, 2093), .05)
soplo(58.84, .2); desliza(58.9, .25, 300, 900, .05); pop(59.15, .10); soplo(C(23, 2), .18); [desliza(C(23, 2) + k, .55, 240, 480, .035) for k in (.4, .75)]; soplo(C(23, 6), .15); desliza(C(23, 6) + .32, .5, 420, 1200, .05); ding(C(23, 6) + .86, (1318.5, 1760, 2093), .05)
[interr(t, g) for t, g in ((P(24, 0) - .03, .16), (P(24, 2), .15), (P(24, 4) - .02, .15), (P(24, 6) - .04, .22))]; zumba(P(24, 6) + .3, .7, .010, 100)
soplo(66.0, .2); golpe(P(25, 2) - .05, .34, 48, 5); soplo(C(25, 5), .2); clic(C(25, 5) + .45, .4); golpe(C(25, 5) + .45, .20, 80, 9); chispazo(C(25, 5) + .5, .35, .05); soplo(C(25, 9), .16); [pon(nota(H(84 + (0, 7, 3, 10, 5)[i % 5]), .10, 30), C(25, 9) + .05 + i * .11, .025, .5 * np.sin(i)) for i in range(28)]; teclas(P(25, 13), 1.1, .16); ding(P(25, 13) + 1.2, (1318.5, 1760), .05)
soplo(71.84, .18); plato_r(l0T := L(26) + .47, .11); golpe(l0T, .26, 120, 10); soplo(C(26, 4), .16); [plato_r(P(26, 8) + .5, .03)]
soplo(74.38, .16); desliza(74.55, .33, 1100, 300, .05); golpe(74.9, .34, 60, 6); candado_s(75.05); soplo(C(27, 3), .16); [pop(P(27, 3) + .04 + i * .14, .09) for i in range(4)]; bocina(P(27, 5) + .02, .30, .020, (196, 233))
murmullo(77.8, P(28, 7) - .15 - 77.8, .060, .9, .4); soplo(77.86, .3); [plop(77.9 + r.uniform(0, 2.2), .03) for _ in range(18)]; soplo(C(28, 7), .3); magia(P(28, 7) + .1, .03, 16); [ding(P(28, 7) + .2 + i * .28, (1046.5 * 2 ** (q / 12),), .03) for i, q in enumerate((0, 4, 7, 12))]; soplo(C(28, 11) - .04, .10); [plop(C(28, 11) + r.uniform(.15, .8), .025) for _ in range(12)]
soplo(83.38, .2); plop(P(29, 5) - .24, .12); clic(P(29, 5) + .32, .4); ding(P(29, 5) + .36, (1568, 2093), .045); golpe(P(29, 6) - .06, .14, 80, 11); soplo(85.85, .55, (300, 3000), .14)
# ---- mezcla
v = np.zeros(N, np.float32); hab = np.zeros(N, np.float32)
for i, l in enumerate(V):
    w = wave.open(f'{sys.argv[2]}/{i + 1:02}.wav'); a = resample_poly(np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768, sr, w.getframerate()); a = a - a.mean(); act = a[np.abs(a) > .03]; a = a * min(.16 / np.sqrt(np.mean(act ** 2)), .95 / np.abs(a).max()); k = int(l['t'] * sr); a = a[:N - k]; j = 260
    a[:j] *= np.linspace(0, 1, j); a[-j:] *= np.linspace(1, 0, j); v[k:k + len(a)] += a * (1.2 if i == 0 else 1); hab[k:k + len(a)] = 1
eco = np.zeros((N, 2), np.float32)
for n in (4, 7, 12, 13, 21):   # voces pensadas
    a, b = int((L(n) - .03) * sr), min(N, int((F(n) + .06) * sr)); y = v[a:b].copy(); v[a:b] = fil(y, 170, 'high') * .97
    q = fil(y, [350, 4200], 'band')
    for k, (dt, g, p) in enumerate(((.085, .34, -.5), (.17, .26, .5), (.29, .17, -.4), (.42, .10, .4))): c = q * g; z = a + int(dt * sr); c = c[:max(0, N - z)]; eco[z:z + len(c), 0] += c * (1 - max(p, 0)); eco[z:z + len(c), 1] += c * (1 + min(p, 0))
suave = lambda x, s: np.interp(np.arange(N), np.arange(0, N, 441), np.convolve(np.pad(np.add.reduceat(x, np.arange(0, N, 441)) / 441, int(s * 50), mode='edge'), np.ones(int(s * 50) * 2 + 1) / (int(s * 50) * 2 + 1), 'valid')[:len(np.arange(0, N, 441))])
duck = suave(hab, .16); vb = np.sqrt(np.mean(v[hab > 0] ** 2))
ir = np.random.RandomState(1).randn(int(.9 * sr), 2) * np.exp(-seg(.9) * 6)[:, None]; ir = sosfilt(butter(1, [300, 5000], 'band', fs=sr, output='sos'), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0)); mus += .22 * np.stack([fftconvolve(mus[:, c], ir[:, c])[:N] for c in (0, 1)], 1).astype(np.float32)
niv = np.sqrt(suave((mus ** 2).mean(1), 2.0)) ; gm = vb * 10 ** (-21.5 / 20) / np.maximum(niv, np.percentile(niv, 25) * .35); gm = np.minimum(gm, 4 * np.median(gm)); musica = mus * (gm * (1.55 - .75 * duck))[:, None]
fx = m * (1 - .38 * duck)[:, None]
out = musica + fx * .74 + v[:, None] + eco; out[-int(.25 * sr):] *= np.linspace(1, 0, int(.25 * sr))[:, None]; pk = np.abs(out); out = np.where(pk > .8, np.sign(out) * (.8 + .2 * np.tanh((pk - .8) / .2)), out)
w = wave.open(sys.argv[3], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(out, -1, 1) * 32700).astype(np.int16).tobytes()); w.close()
db = lambda a: 20 * np.log10(np.sqrt(np.mean(a ** 2)) + 1e-9); q = hab > 0; print('voz', round(db(v[q]), 1), 'musica bajo voz', round(db(musica[q]) - db(v[q]), 1), 'musica sola', round(db(musica[~q]) - db(v[q]), 1), 'efectos', round(db(fx[q] * .74) - db(v[q]), 1))
for i, l in enumerate(V):
    a, b = int(l['t'] * sr), int(l['f'] * sr); x = db(v[a:b]) - db((musica[a:b] + fx[a:b] * .74).mean(1))
    if x < 11: print('fondo alto en', i + 1, round(x, 1), 'fx', round(db(v[a:b]) - db(fx[a:b] * .74), 1))
