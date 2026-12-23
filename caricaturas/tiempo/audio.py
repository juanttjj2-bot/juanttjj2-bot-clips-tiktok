"""Sonido del video: voces finales + musica y efectos sintetizados. python audio.py voz_t.json CARPETA_CORTES SALIDA.wav"""
import sys, json, numpy as np, wave
from scipy.signal import butter, sosfilt
sr = 24000; D = 124.4; N = int(D * sr); T = np.arange(N) / sr; r = np.random.RandomState(4); m = np.zeros((N, 2)); mus = np.zeros((N, 2)); V = json.load(open(sys.argv[1])); PI2 = 2 * np.pi
fil = lambda x, f, k: sosfilt(butter(2, f, k, fs=sr, output='sos'), x); seg = lambda d: np.arange(int(d * sr)) / sr; rui = lambda u: r.randn(len(u))
def pon(x, t, g=1, pan=0, a=m): i = int(t * sr); x = x[:max(0, N - i)] * g; a[i:i + len(x), 0] += x * (1 - max(pan, 0)); a[i:i + len(x), 1] += x * (1 + min(pan, 0))
def nota(f, d, dec=3, arm=(1, .4, .2)): t = seg(d); return sum(a * np.sin(PI2 * f * (i + 1) * t) for i, a in enumerate(arm)) * np.exp(-t * dec) * np.minimum(t / .006, 1)
def col(t0, fin, ac, g=.026, at=.12):
    k = (T >= t0) & (T < fin); u = T[k] - t0; env = np.minimum(u / at, 1) * np.minimum((fin - t0 - u) / .12, 1)
    for f in ac:
        for q, ch in ((.997, 0), (1.003, 1)): mus[k, ch] += g * env * sum(np.sin(PI2 * f * q * h * u + .3 * np.sin(u * 5)) / h ** 1.3 for h in (1, 2, 3))
def ritmo(t0, fin, notas, g=1):
    b = 0; t = t0
    while t < fin - .05:
        u = seg(.22); pon(np.sin(PI2 * (50 * u + 9 * (1 - np.exp(-u * 30)))) * np.exp(-u * 16), t, .34 * g, 0, mus); h = seg(.05); pon(fil(rui(h), 6000, 'high') * np.exp(-h * 70), t + .25, .06 * g, .3, mus)
        for j in (0, .25): pon(nota(notas[b % len(notas)] * (1 if j == 0 else .5), .22, 16), t + j, .05 * g, -.25, mus)
        b += 1; t += .5
def flota(t0, fin, notas, g=.032, paso=.25):
    i = 0; t = t0
    while t < fin: pon(nota(notas[i % len(notas)], .7, 5, (1, .2)), t, g, .6 * np.sin(i), mus); i += 1; t += paso
def soplo(t, d=.28, f=(700, 5000), g=.16, pan=0): u = seg(d); pon(fil(rui(u), f, 'band') * np.sin(np.pi * u / d) ** 2, t, g, pan)
def golpe(t, g=.8, f=40, dec=3): u = seg(1.4); pon(np.sin(PI2 * (f * u + 12 * (1 - np.exp(-u * 14)))) * np.exp(-u * dec), t, g)
def clic(t, g=.5): h = seg(.04); pon(fil(rui(h), 1800, 'high') * np.exp(-h * 260), t, g); pon(nota(190, .12, 40), t, g * 1.2)
def desliza(t, d, f0, f1, g=.1, vib=0): u = seg(d); pon(np.sin(PI2 * np.cumsum(f0 + (f1 - f0) * (u / d) ** 1.4 + vib * np.sin(u * 38)) / sr) * np.sin(np.pi * u / d) ** .6, t, g)
def burbuja(t, g=.06): u = seg(.09); pon(np.sin(PI2 * np.cumsum(r.uniform(420, 800) + 5200 * u) / sr) * np.sin(np.pi * u / .09), t, g, r.uniform(-.6, .6))
A = [523.3, 659.3, 784, 659.3, 440, 523.3, 659.3, 523.3, 349.2, 440, 523.3, 659.3]
L = lambda n: V[n - 1]['t']; F = lambda n: V[n - 1]['f']; P = lambda n, k: V[n - 1]['l'][k][1]
C1 = [(130.8, 196, 246.9), (110, 164.8, 220), (87.3, 130.8, 174.6), (98, 146.8, 196)]; FI = [1046.5, 1318.5, 1568, 1318.5]
def ding(t, fs=(1046.5, 1568), g=.12, k=.09):
    for i, f in enumerate(fs): pon(nota(f, .7, 6), t + i * k, g)
def pausa(t):  # el tiempo se detiene: cinta que frena + golpe
    u = seg(.45); pon(np.sin(PI2 * np.cumsum(700 * np.exp(-u * 5) + 40) / sr) * np.exp(-u * 3), t, .30); golpe(t + .05, .55, 38, 3)
def arranca(t): u = seg(.4); pon(np.sin(PI2 * np.cumsum(60 + 900 * (u / .4) ** 2) / sr) * np.sin(np.pi * u / .4) ** .5, t - .3, .2); golpe(t + .08, .5, 45, 4)
def tic(t0, fin, p=.5, g=.10):
    i = 0; t = t0
    while t < fin: h = seg(.03); pon(fil(rui(h), [2200 if i % 2 else 3000, 7000], 'band') * np.exp(-h * 190), t, g, .3 if i % 2 else -.3); t += p; i += 1
def quieto(t0, fin, ac=(146.8, 220, 261.6, 349.2), n=(1174.7, 1396.9, 1760, 1396.9)): col(t0, fin, ac, .024, .3); flota(t0 + .1, fin - .3, n, .018, .5)
def movido(t0, fin, notas=A, g=.75):
    ritmo(t0, fin, notas, g); t = t0; i = 0
    while t < fin - .05: col(t, min(t + 2, fin), C1[i % 4], .020); t += 2; i += 1
def gente(t, d, g=.10):  # publico
    u = seg(d); pon(fil(rui(u), [500, 2600], 'band') * np.sin(np.pi * u / d) ** .5 * (1 + .3 * np.sin(u * 23)), t, g)
def muerde(t):
    for k in (0, .13): h = seg(.06); pon(fil(rui(h), [700, 3800], 'band') * np.exp(-h * 60), t + k, .22)
# 1. gancho y laboratorio
ritmo(0, .6, A, 1.2); gente(0, .8, .08); pausa(.60); soplo(.98); quieto(.8, 2.0)
movido(L(2) - .1, F(3)); soplo(P(2, 2) - .1); soplo(L(3) - .1, .2)
clic(F(3) + .18, .7); pausa(F(3) + .22)
# 2. oscuridad y luz
col(F(3) + .5, P(5, 2) - .1, (69.3, 103.8, 138.6), .030, .4); burbuja(L(4) - .2, .12); burbuja(L(4) - .12, .10)
for t in (L(4) + .75, L(4) + 1.62): burbuja(t, .07)
movido(P(5, 2) - .06, P(5, 4) + .45, FI, .7)
for i in range(16): pon(nota(1568 + 220 * (i % 5), .25, 14, (1, .1)), P(5, 2) + i * .115, .035, .7 * np.sin(i))
pausa(P(5, 4) + .5); desliza(P(5, 4) + .6, .9, 700, 120, .10)
# 3. aire
quieto(L(6), P(6, 2) - .05, (69.3, 110, 146.8, 174.6))
for i in range(6): desliza(L(6) + .1 + i * .25, .16, 260 + 30 * (i % 2), 180, .08, 6)
pon(nota(110, .5, 6), P(6, 2) - .02, .22); golpe(P(6, 2), .4, 70, 6); movido(P(6, 2), F(6), A, .6)
movido(L(7) - .05, P(7, 4) - .05); [burbuja(L(7) + .15 * i, .035) for i in range(18)]
golpe(P(7, 4) + .17, .5, 55, 8); pon(nota(2100, .25, 18), P(7, 4) + .17, .08); golpe(P(7, 5) - .02, .6, 38, 6); u = seg(.3); pon(fil(rui(u), 900, 'low') * np.exp(-u * 12), P(7, 5) - .02, .7)
col(P(7, 4), F(9), (65.4, 98, 130.8, 155.6), .030, .3); t = L(8) - .1
while t < F(9) - .2: golpe(t, .30, 52, 9); golpe(t + .16, .20, 48, 9); t += .62
for i in range(4): soplo(L(9) + .05 + i * .45, .26, (900, 4200), .10)
desliza(P(9, 2) + .9, .7, 900, 160, .10, 8); golpe(P(9, 2) + 1.52, .9, 50, 5)
# 4. la trampa
col(L(10), F(10), (110, 146.8, 174.6), .026, .3); flota(L(10), F(10), [698.5, 587.3, 440], .026, .5); soplo(P(10, 2) - .1)
ding(L(11) - .02, (784, 1046.5, 1318.5, 1568), .10, .07); golpe(L(11) + .10, .6, 70, 8); movido(L(11), L(14) - .1, A, .85)
for k in (1, 2, 3): soplo(P(12, k) - .12, .16); ding(P(12, k) + .02, (1318.5, 1760), .10)
for k in range(9): h = seg(.05); pon(fil(rui(h), [2500, 7000], 'band') * np.exp(-h * 50), P(12, 1) + .1 + k * .13, .06)
for k, g in ((0, .10), (1, .13), (2, .20)): golpe(P(13, k) + .02, .5, 80, 10); gente(P(13, k) + .15, .8 + .5 * (k == 2), g); ding(P(13, k) + .3, (1046.5, 1318.5), .07)
for i in range(6): pon(nota(220 * 2 ** ([0, 3, 5, 6, 5, 3][i] / 12), .28, 12), L(14) - .05 + i * .22, .10, 0, mus)
col(L(14) - .1, F(14) + .1, (110, 130.8, 164.8), .020); desliza(P(14, 2) + .35, .4, 500, 1300, .09); muerde(F(14) + .02)
# 5. la bronca
golpe(L(15) - .05, .6, 34, 3); col(L(15) - .05, L(17), (69.3, 103.8, 138.6, 164.8), .028, .3); tic(L(15), F(15), .5, .12)
for i in range(6): pon(nota(659.3 - 30 * i, .12, 22), P(15, 2) + .05 + i * .07, .08)
ding(P(15, 4), (784, 1175), .10); movido(L(17), P(17, 4), [392, 466.2, 523.3, 466.2], .55)
for t in (.1, .45, .8): u = seg(.32); pon(fil(rui(u), [60, 260], 'band') * (1 + np.sin(u * 95)) * np.sin(np.pi * u / .32), L(17) + t, .45)
muerde(P(17, 2) + .05); muerde(P(17, 2) + .4); u = seg(.75); pon(fil(rui(u), [180, 900], 'band') * (1 + .9 * np.sin(u * 190)) * np.sin(np.pi * u / .75) ** 2, P(17, 3), .16)
tic(P(17, 4), F(17), .09, .12); desliza(P(17, 4), 1.4, 300, 1100, .07)
i = 0; t = L(18) - .05
while t < F(18): pon(nota([440, 466.2, 493.9, 523.3][i // 4 % 4], .12, 24), t, .055, -.2, mus); golpe(t, .22, 65, 24); t += .21; i += 1
for i in range(5): clic(P(18, 1) + i * .24, .25)
for i in range(3): golpe(P(18, 2) + .05 + i * .21, .5, 60, 9)
golpe(P(18, 3), .4, 34, 4)
# 6. pasan los dias
for t in (L(19) - .18, L(20) - .12): soplo(t - .1, .3); pon(nota(130.8, 1.2, 3), t + .05, .16); pon(nota(196, 1.2, 3), t + .05, .10)
u = seg(2.0); pon(fil(rui(u), [300, 900], 'band') * np.sin(np.pi * u / 2) ** .8, L(19), .14); quieto(L(20), P(20, 2) - .1, (73.4, 110, 146.8))
movido(P(20, 2) - .05, P(20, 4), [523.3, 554.4, 587.3, 622.3], 1.1)
for i in range(7): golpe(P(20, 2) + .1 + i * .28, .55, 75, 11); h = seg(.07); pon(fil(rui(h), [600, 3500], 'band') * np.exp(-h * 45), P(20, 2) + .1 + i * .28, .26, .4 * (-1) ** i)
for t in (P(20, 2) + 1.0, F(20) + .02): desliza(t, .28, 380, 330, .10, 14)
for i in range(4): pon(nota(1568 + 150 * (i % 2), .3, 10, (1,)), P(20, 4) + .1 + i * .2, .05)
tic(F(20) + .1, L(21), .11, .08); clic(L(21) - .02, .7); ding(L(21) + .06, (784, 1046.5, 1318.5), .12); movido(L(21) + .5, F(21) + .06, A, .9)
arranca(F(21) + .08); gente(F(21) + .1, 1.4, .10); movido(F(21) + .1, L(24) - .1); soplo(P(22, 1) + .22)
pon(nota(196, .4, 7), F(23) + .02, .10)
col(L(24) - .06, F(24), (110, 130.8, 164.8, 220), .026); flota(L(24), F(24), [880, 784, 659.3, 523.3], .035, .4)
pon(nota(110, .7, 5), F(25) + .06, .18); pon(nota(98, .8, 4), F(25) + .22, .14)
# 7. la respuesta
movido(L(26) - .3, P(27, 3) - .08, FI, .6); pon(nota(180, .35, 8), P(27, 0) + .1, .14); ding(P(27, 1), (1046.5, 1318.5, 1568), .10, .06); ding(P(27, 2) + .1, (1318.5, 1760, 2093), .08)
def cohete(t, d, g=.22): u = seg(d); pon(fil(rui(u), [70, 900], 'band') * np.minimum(u / .3, 1) * np.minimum((d - u) / .2, 1), t, g * 1.6); desliza(t, d, 130, 330, .06, 4)
cohete(P(27, 3) - .08, F(27) - P(27, 3) + .1); col(P(27, 3) - .1, F(27) + .05, (130.8, 196, 261.6, 329.6), .028); flota(P(27, 3), F(27), FI, .030, .25); tic(P(27, 3), F(27), .25, .06)
movido(L(28) - .05, P(29, 1) - .05, FI, .6); golpe(L(29) + .10, .5, 70, 8)
for t0, fin, ac in ((P(29, 1), P(29, 4), (87.3, 130.8, 174.6, 220, 329.6)), (P(29, 4), F(29) + .05, (98, 146.8, 196, 246.9, 293.7))): col(t0, fin, ac, .030, .4)
flota(P(29, 1), F(29), [1318.5, 1568, 1975.5, 2349.3], .026, .33)
for i in range(6): pon(nota(784 * 2 ** (i / 6), .2, 16), P(29, 1) + .97 + i * .2, .08)
ding(P(29, 5), (1568, 2093), .12)
movido(L(30) - .05, P(31, 1) - .05, FI, .6); pon(nota(150, .4, 7), P(30, 1) + .1, .12)
t1 = P(31, 1); cohete(t1 - .06, F(31) - 1.2 - t1, .30); col(t1 - .06, F(31), (110, 164.8, 220, 329.6), .034, .2); flota(t1, F(31), [880, 1318.5, 1760, 1318.5], .030, .125)
ding(P(31, 3) + .1, (1046.5, 1568), .12); [pon(nota(523.3 * 2 ** (i / 9), .18, 18), P(31, 4) + i * .085, .11) for i in range(10)]; golpe(P(31, 4) + .8, .5, 60, 6)
soplo(L(32) - .15, .4); col(L(32) - .05, F(32), (110, 130.8, 164.8), .022); flota(L(32), F(32), [659.3, 587.3, 523.3, 440], .030, .3); pon(nota(98, .8, 4), P(32, 1), .14)
# 8. resumen y cierre
movido(L(33) - .1, L(34) - .1, A, .8); pausa(P(33, 1) + .33); burbuja(P(33, 2), .12); golpe(P(33, 3), .6, 55, 6); soplo(P(33, 4) - .05, .25, (900, 4200), .16); muerde(P(33, 5) + .1); pon(nota(130.8, .8, 4), P(33, 6), .14)
movido(L(34) - .08, F(34), FI, .7); desliza(P(34, 1), .7, 160, 620, .15, 5); pon(nota(311, .4, 8), P(34, 1) + .62, .12)
movido(L(35) - .06, L(36) - .1, A, .7); soplo(P(35, 1) - .05, .2)
E = F(36) - .02; ritmo(L(36) - .1, E, A, .85); clic(L(36) + .78, .3); ding(L(36) + .84, (1318.5, 1760), .14)
clic(E, .8); pausa(E); burbuja(E + .30, .12); burbuja(E + .40, .10); burbuja(E + .72, .06)
mus[int((E + .02) * sr):] = 0
v = np.zeros(N)
for i, l in enumerate(V):
    w = wave.open(f'{sys.argv[2]}/{i + 1:02}.wav'); a = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; act = a[np.abs(a) > .03]; a = a * min(.115 / np.sqrt(np.mean(act ** 2)) if l['q'] != 'x' else 1, .92 / np.abs(a).max()); k = int(l['t'] * sr); a = a[:N - k]
    a[-240:] *= np.linspace(1, 0, 240); v[k:k + len(a)] += a
mus[int((P(25, 1)) * sr):int(F(25) * sr)] *= .2; m += mus; e = np.convolve(np.abs(v), np.ones(3600) / 3600, 'same'); m *= (1 - .55 * np.minimum(e / .06, 1))[:, None]; m *= .54; m += v[:, None] * 1.6; m[-int(.12 * sr):] *= np.linspace(1, 0, int(.12 * sr))[:, None]; m = np.tanh(m) * .93
w = wave.open(sys.argv[3], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((m * 32767).astype(np.int16).tobytes()); w.close()
f = lambda a: 20 * np.log10(np.sqrt(np.mean(a ** 2)) + 1e-9)
for i, l in enumerate(V): a, b = int(l['t'] * sr), int(l['f'] * sr); fo = m[a:b].mean(1) - np.tanh(v[a:b] * 1.6) * .93; print(i + 1, l['q'], 'voz', round(f(v[a:b] * 1.6), 1), 'dB; sobre el fondo', round(f(v[a:b] * 1.6) - f(fo), 1))
