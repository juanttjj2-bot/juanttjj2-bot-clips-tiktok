"""Sonido del video (44.1 kHz): voces + musica + efectos sintetizados.  python audio.py voz_r.json CORTES tomas.json SALIDA.wav"""
import sys, json, wave, numpy as np
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
sr = 44100; D = 397.1; N = int(D * sr); r = np.random.RandomState(4); m = np.zeros((N, 2), np.float32); mus = np.zeros((N, 2), np.float32); PI2 = 2 * np.pi
V = json.load(open(sys.argv[1])); TOMAS = [t for t, _ in json.load(open(sys.argv[3]))]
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
# ---- musica por tramos
fiesta(0, L(3) - .35, 124); travieso(L(3) - .3, L(7) - .1, 108); tenso(L(7) - .1, F(7) - .02, puls=.25); tenso(L(8) + .05, F(8) + .3, puls=.3)
fiesta(L(9) - .22, F(10) + .05, 116, tr=2); travieso(L(11) - .05, F(15) + .1, 112, tr=2); fiesta(L(16) - .2, F(19), 126, tr=5); tenso(L(20) - .3, F(20), puls=0, g=.6)
maravilla(L(21) - .1, L(22) - .05); fiesta(L(22) - .05, F(23) + .15, 128, mel=1); travieso(L(24) - .2, F(28), 100, tr=3); maravilla(L(29) - .16, F(30), -2); travieso(L(31) - .16, L(33) - .3, 108, tr=-2); travieso(L(34) - .05, F(35) + .3, 104, tr=-2)
tierno(L(36) - .2, F(37) + .05, 66, MEN); tierno(L(38), F(39) + .2, 84, MAY, 2); maravilla(L(40) - .3, L(41) - .25, 0, .7); fiesta(L(43) - .05, L(44) - .05, 132, MEN); travieso(L(44), F(44) + .3, 110)
ranchero(L(45) - .2, F(48) + .1, 190); travieso(L(49) - .08, F(50) + .05, 106, MAY); fiesta(L(52) - .05, F(53) + .05, 120, MEN, mel=0)
ranchero(L(54) - .16, F(55), 132); tenso(F(55), F(57) - .8, puls=.5, g=.8); ranchero(L(58) - .1, F(59) + .05, 176); travieso(L(60) - .06, F(62) + .2, 104, MAY, -3)
marcha(L(63) - .2, F(63) + .02); ranchero(L(64) - .1, F(64) + .02, 210); travieso(L(66), F(67) + .1, 96); fiesta(L(68) - .16, L(70) - .3, 118, tr=-3); travieso(L(70) - .1, F(71) + .15, 116, tr=2)
travieso(L(72) - .16, F(74) + .1, 92, tr=-4); fiesta(L(75) - .1, F(75) + .05, 112, tr=1); travieso(L(76) - .05, F(76) + .1, 100, tr=1); marcha(L(77) - .05, F(78) + .3, 120)
tenso(L(79) - .14, F(83) + .1, puls=.4); travieso(L(85) - .1, F(87) + .2, 98, tr=1); tierno(L(88), F(89) + .1, 80, MEN); tierno(L(90) - .1, L(91) - .1, 60, MEN, g=.8)
tierno(L(92) + .9, L(95) - .05, 62, MAY, 0, 1.1); travieso(L(96) - .05, F(97) + .25, 100, MAY); tierno(L(98) - .1, P(99, 5) - .1, 60, MEN); tenso(P(99, 5) - .1, F(99) + .2, puls=0, g=.8)
maravilla(L(100), P(101, 9) - .1, 2); tenso(P(101, 9), F(102), puls=0); tierno(L(103), L(104) + 1.6, 84, MAY, 5); maravilla(L(104) + 1.6, F(105) + .1, 5); tierno(L(106) - .1, F(107) + .2, 60, MEN, g=.9)
maravilla(L(108) - .1, F(109) + .2, 0, 1.15); tierno(L(110) - .05, L(114) - .2, 62, MAY, 2, 1, 1); tierno(F(114) + .1, L(115) - .3, 56, MAY, 2, .8)
fiesta(L(115) - .16, F(115) + .05, 112); maravilla(L(116) - .05, F(116) + .3, 0, 1.2); travieso(L(117) - .1, F(120) + .1, 112, tr=2); fiesta(L(121) - .15, D - .35, 124); [piano(n, D - .35, .11) for n in (48, 60, 64, 67, 72)]
# ---- cortes: soplido suave que alterna de lado (los grandes van abajo)
for i, t in enumerate(TOMAS[1:]): soplo(t, .20, (900, 5200) if i % 2 else (600, 3600), .050, .5 if i % 2 else -.5)
for n, a in ((3, .3), (9, .22), (16, .2), (21, .1), (24, .2), (29, .16), (31, .16), (36, .2), (40, .3), (45, .2), (54, .16), (63, .2), (68, .16), (72, .16), (75, .1), (79, .14), (85, .14), (101, .06), (115, .16)): soplo(L(n) - a, .5, (500, 5000), .17)
soplo(P(99, 5) - .1, .5, (400, 3000), .15)
# ---- 1 gancho
golpe(.02, .5); magia(1.3, .04, 10); golpe(P(1, 5) + .02, .45, 45, 4); gentio(2.2, 2.0, .07); [zumba(t, .5, .05, 160) for t in (4.25, 5.6)]; [ding(t + .15, (784, 1175), .08) for t in (P(2, 1), P(2, 3))]
for k in range(6): h = seg(.12); pon(fil(rui(h), [1200, 4200], 'band') * np.sin(np.pi * h / .12), 6.8 + k * .21, .05, .3)
zumba(L(3) - .3, 4.2, .018, 90); ding(P(4, 1), (880,), .08); desliza(P(5, 5), .5, 500, 380, .05); papel(14.95, .06); clic(P(6, 4) + .05, .5); desliza(P(6, 4) + .1, .25, 300, 200, .08); [ding(18.45 + i * .16, (1318.5,), .06) for i in range(4)]; golpe(P(7, 5), .45, 60, 6); zumba(P(7, 5), 1.0, .05, 220)
zumba(F(7) + .1, .9, .09, 70); pum(F(7) + .40, .42); magia(L(8) + .3, .03, 14); gentio(L(8) + .6, 1.9, .035)
# ---- 2 cuentas
cuenta(P(9, 6), F(9) - P(9, 6) - .15); ding(F(9) - .12, (1046.5, 1318.5, 1568), .10, .05); [golpe(30.1 + i * .16, .20, 90, 12) for i in range(12)]; desliza(P(10, 3), .8, 300, 900, .05); ding(P(10, 6), (1046.5, 1568), .09); desliza(P(10, 10), .45, 900, 500, .06, 8)
pop(P(11, 2)); [pop(P(12, 1) + i * .09, .09) for i in range(13)]; golpe(L(13), .45, 70, 7); gentio(L(13), 2.6, .06); clic(L(14) + .6, .3); pon(nota(1200, .3, 14), P(14, 5), .06); u = seg(1.4); pon(fil(rui(u), [200, 1400], 'band') * np.sin(np.pi * u / 1.4) * (1 + .5 * np.sin(u * 40)), F(15) - .55, .10)
# ---- 3 broncas
for n in (16, 24, 45, 72, 79): cartel(n, L(n) + .05)
gentio(L(16), 2.8, .07); [golpe(L(17) + .25 * i, .16, 75, 14) for i in range(8)]; ding(P(17, 11) + .1, (784, 1046.5, 1318.5), .10); zumba(L(19), 2.6, .012, 120); [pop(L(20) + .1 + i * .1, .04) for i in range(5)]
magia(L(21), .035, 16); [ding(P(22, k), (f,), .09) for k, f in ((1, 784), (3, 988), (7, 1318))]; gentio(L(22), 4.4, .06); desliza(L(23) - .28, .22, 420, 300, .07, 30); golpe(P(23, 5), .4, 50, 5); gentio(L(24), 2.4, .08)
[burbuja(t, .08) for t in (70.0, 70.4, 70.8, 71.2, L(26) + .1, 89.3, 90.1, 90.6)]; papel(L(25) + 1.0, .05); golpe(L(26), .25, 80, 9); [pop(P(28, k) - .03) for k in (3, 4, 5)]; ding(P(28, 5) + .2, (523, 659, 784), .07)
magia(L(29), .03, 14); [soplo(t, .4, (300, 2200), .06) for t in (84.4, 86.0, 87.8)]; ding(P(29, 2), (988, 1318), .08); gentio(P(30, 4), 3.2, .05); desliza(P(31, 3), .3, 500, 900, .06)
[clic(t, .16) for t in (94.9, 95.3, 95.7, 96.0)]; ding(P(31, 6), (1175,), .07); [pon((lambda h: fil(rui(h), [2500, 6500], 'band') * np.sin(np.pi * h / .09))(seg(.09)), L(33) + .1 + k * .12, .06) for k in range(9)]; freno(L(33) - .28, .12); papel(P(33, 2) - .3); grillo(P(33, 2) - .1, .5, .02); pop(L(35), .10)
viento(L(36), 7.6, .035); gentio(L(37), 3.3, .04, (900, 3800)); ding(P(38, 1), (784, 1046), .06); clic(L(39) + .1, .2)
viento(L(40) - .2, 2, .03); soplo(L(41), .5, (300, 1800), .14); gentio(L(41) + .1, 2.3, .09, (700, 3200)); freno(L(42) - .35, .15); grillo(L(42) - .2, 1.5, .022)
tictac(L(43), F(43), .5, .07); cuenta(P(43, 14), 2.0, .035); ding(P(43, 17), (1046.5, 1318.5, 1568), .10); [pop(t, .06) for t in (P(43, 6), P(43, 10))]
u = seg(13); pon(fil(rui(u), [3000, 9000], 'band') * (.6 + .4 * r.rand(len(u))), L(45), .012); [clic(P(46, k), .22) for k in (2, 3)]; ding(P(46, 4), (1175,), .07); [muerde(t, .14) for t in (147.1, 147.5, 147.9, 148.3)]; cuenta(147.05, 1.4, .04); desliza(P(48, 6), .35, 700, 350, .07); ding(P(48, 6), (330, 262), .09, .14)
[golpe(P(49, 11) + i * .2, .22, 95, 13) for i in range(3)]; ding(P(49, 10), (784, 988, 1175), .08); golpe(L(51) + .05, .35, 60, 6); grillo(F(50) + .05, .6, .02); soplo(P(52, 1), .3); desliza(L(53), 2.8, 900, 180, .035); pum(P(53, 9), .3)
[ding(t, (659, 784, 988), .06, .1) for t in (L(54), P(54, 4))]; golpe(L(55), .4, 80, 7); desliza(P(56, 2), .4, 400, 260, .07); [pop(t, .12) for t in (P(57, 1), P(57, 8))]; muerde(L(58) + .5, .10); papel(P(59, 5), .12); clic(P(60, 1), .3); papel(L(60) - .05)
ding(P(60, 3), (880, 1175), .07); magia(P(60, 13), .035, 8); gentio(P(61, 3), 3.6, .06); magia(P(61, 5), .02, 10); [pon(nota(220, .22, 4, (1, .8, .6, .4)), P(62, 2) + k, .10) for k in (0, .28)]
fanfarria(P(63, 3)); [golpe(P(63, k), .22, 70, 9) for k in (7, 9, 12)]; [golpe(L(64) + .18 * i, .2, 95, 16) for i in range(12)]; pum(P(64, 4), .22); freno(L(65) - .05, .15); desliza(L(66), .4, 500, 250, .06); grillo(F(66) + .1, .5, .02)
[pop(L(68) + .3 + i * .06, .045) for i in range(24)]; ding(P(68, 11), (784, 1046.5, 1318.5), .09); clic(P(69, 1), .2); ding(P(69, 11), (1568, 2093), .07); golpe(L(70) + .02, .25, 85, 9); u = seg(.35); pon(fil(rui(u), [2500, 8000], 'band') * np.exp(-u * 9), L(71), .12)
[pon((lambda h: fil(rui(h), [1500, 6000], 'band') * np.exp(-h * 30))(seg(.12)), L(72) + 1.4 + .16 * i, .07) for i in range(5)]; desliza(L(73) + .3, 1.2, 180, 90, .10, 14); soplo(L(74) + .4, .2, g=.18); golpe(P(74, 3), .3, 90, 10); [zumba(L(75) + k, .8, .015, 230) for k in (0, 1.1, 2.2)]; cuenta(P(75, 6), 2.2); golpe(P(75, 11), .3, 60, 6); burbuja(P(75, 11) + .1, .10)
[(golpe(t, .35, 48, 6), burbuja(t + .06, .10)) for t in (234.2, 234.6)]; pum(P(77, 6), .3); fanfarria(L(78) + 1.0, .035)
latido(L(79) + .9, .25); [latido(L(80) + i * .8, .22) for i in range(12)]; [burbuja(244.7 + i * .5, .05) for i in range(14)]; golpe(P(80, 7), .5, 38, 3); ding(P(80, 14), (1046.5, 1318.5), .08); cuenta(P(81, 6), 1.5, .03); pum(P(81, 8), .3); ding(L(82) + .1, (1318.5, 1568), .07); desliza(P(83, 7), .5, 500, 220, .06); freno(F(83) + .05, .16); golpe(L(84), .35, 45, 4)
estornudo(L(85) + 1.2); [burbuja(261.4 + i * .12, .05) for i in range(9)]; estornudo(L(86) + .22); golpe(L(86) + .25, .2, 90, 12); clic(P(88, 3), .2); golpe(L(89), .25, 60, 6); soplo(L(90) - .1, .8, (250, 1400), .10); gentio(L(90), 5.6, .045)
# ---- 4 la abuela
magia(L(91) - .55, .05, 18); zumba(L(91) - .5, 1.6, .02, 330); latido(L(92) - .3, .3); latido(L(92) + .5, .3); soplo(P(94, 1), .35, (300, 1800), .06); clic(L(95), .22); [pop(P(96, k), .11) for k in (5, 8, 10)]; ding(P(96, 10) + .2, (392, 311), .07, .12)
freno(L(99) - .05, .10); [pon(nota(H(76 + k % 5), .5, 8, (1, .2)), P(99, 5) + k * .16, .03, .6 * np.sin(k)) for k in range(18)]; desliza(P(99, 13), 1.6, 500, 110, .05); golpe(P(99, 16), .3, 40, 3)
viento(L(101), 3.6, .07); [soplo(L(101) + .3 + i * .55, .5, (1500, 6000), .05, .4 * (-1) ** i) for i in range(5)]; u = seg(.4); pon(fil(rui(u), [2200, 8000], 'band') * np.exp(-u * 14), P(101, 9), .28); golpe(P(101, 9) + .1, .4, 45, 4); u = seg(7); pon(fil(rui(u), 420, 'low') * np.minimum(u / .3, 1) * np.minimum((7 - u) / .3, 1), P(101, 9) + .4, .11); [burbuja(315.6 + i * .28, .05) for i in range(22)]
[latido(317.6 + t, .28) for t in (0, .9, 1.95, 3.2)]; desliza(L(102), 2.6, 600, 200, .03); [pon(nota(988, .12, 6), 323.6 + k, .05) for k in (0,)]; [latido(324.4 + .7 * i, .22) for i in range(5)]; [pon(nota(988, .10, 8), 325.2 + .7 * i, .06) for i in range(5)]; ding(P(104, 6), (784, 988, 1175, 1568), .09, .06); magia(P(104, 6) + .2, .035, 12); ding(P(105, 4), (880,), .05)
magia(L(107) + .1, .025, 12); golpe(L(108), .25, 45, 3); magia(L(108) + 2.2, .04, 16); [ding(P(108, k), (f, f * 1.5), .08) for k, f in ((12, 784), (13, 659), (14, 523))]; pum(P(108, 14) + .2, .15); [magia(t, .025, 12) for t in (347.6, 349.6, 352.0, 355.0, 356.9)]; magia(P(111, 8), .045, 16)
latido(P(113, 1) + .1, .15); clic(367.95, .6); golpe(367.97, .3, 60, 6); magia(L(114) - .1, .05, 24); soplo(L(114) + .4, 1.4, (1500, 7000), .07); viento(F(114), 2.2, .04)
# ---- 5 cierre
ding(P(115, 3), (1046.5, 1318.5), .08); [desliza(P(115, k), .25, 380, 240, .07) for k in (8, 10, 14)]; magia(L(116) + .2, .03, 14); magia(P(116, 11), .05, 18); golpe(P(116, 11), .3, 45, 3); pop(L(117)); desliza(L(118), .35, 700, 500, .05, 10); clic(L(119), .2); golpe(L(120), .3, 80, 8); pop(P(121, 0), .14); clic(P(121, 0) + .45, .4); ding(P(121, 0) + .5, (1318.5, 1760), .10); ding(P(121, 13), (784, 1046.5, 1318.5), .07)
# ---- mezcla
v = np.zeros(N, np.float32); hab = np.zeros(N, np.float32)
for i, l in enumerate(V):
    w = wave.open(f'{sys.argv[2]}/{i + 1:03}.wav'); a = resample_poly(np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768, sr, w.getframerate()); a = a - a.mean(); act = a[np.abs(a) > .03]; a = a * min(.16 / np.sqrt(np.mean(act ** 2)), .95 / np.abs(a).max()); k = int(l['t'] * sr); a = a[:N - k]; j = 260
    a[:j] *= np.linspace(0, 1, j); a[-j:] *= np.linspace(1, 0, j); v[k:k + len(a)] += a; hab[k:k + len(a)] = 1
suave = lambda x, s: np.interp(np.arange(N), np.arange(0, N, 441), np.convolve(np.pad(np.add.reduceat(x, np.arange(0, N, 441)) / 441, int(s * 50), mode='edge'), np.ones(int(s * 50) * 2 + 1) / (int(s * 50) * 2 + 1), 'valid')[:len(np.arange(0, N, 441))])
duck = suave(hab, .16); vb = np.sqrt(np.mean(v[hab > 0] ** 2))
ir = np.random.RandomState(1).randn(int(.9 * sr), 2) * np.exp(-seg(.9) * 6)[:, None]; ir = sosfilt(butter(1, [300, 5000], 'band', fs=sr, output='sos'), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0)); mus += .22 * np.stack([fftconvolve(mus[:, c], ir[:, c])[:N] for c in (0, 1)], 1).astype(np.float32)
niv = np.sqrt(suave((mus ** 2).mean(1), 2.0)) ; gm = vb * 10 ** (-21.5 / 20) / np.maximum(niv, np.percentile(niv, 25) * .35); gm = np.minimum(gm, 4 * np.median(gm)); musica = mus * (gm * (1.55 - .75 * duck))[:, None]
fx = m * (1 - .38 * duck)[:, None]
out = musica + fx * .85 + v[:, None]; out[-int(.25 * sr):] *= np.linspace(1, 0, int(.25 * sr))[:, None]; pk = np.abs(out); out = np.where(pk > .8, np.sign(out) * (.8 + .2 * np.tanh((pk - .8) / .2)), out)
w = wave.open(sys.argv[4], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(out, -1, 1) * 32700).astype(np.int16).tobytes()); w.close()
db = lambda a: 20 * np.log10(np.sqrt(np.mean(a ** 2)) + 1e-9); q = hab > 0; print('voz', round(db(v[q]), 1), 'musica bajo voz', round(db(musica[q]) - db(v[q]), 1), 'musica sola', round(db(musica[~q]) - db(v[q]), 1), 'efectos', round(db(fx[q] * .85) - db(v[q]), 1))
for i, l in enumerate(V):
    a, b = int(l['t'] * sr), int(l['f'] * sr); x = db(v[a:b]) - db((musica[a:b] + fx[a:b] * .85).mean(1))
    if x < 11: print('fondo alto en', i + 1, round(x, 1), 'fx', round(db(v[a:b]) - db(fx[a:b] * .85), 1))
