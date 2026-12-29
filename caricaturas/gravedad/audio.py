"""Sonido del video: voces finales + musica y efectos sintetizados. python audio.py voz_v.json CARPETA_CORTES SALIDA.wav"""
import sys, json, numpy as np, wave
from scipy.signal import butter, sosfilt
sr = 24000; D = 62.8; N = int(D * sr); T = np.arange(N) / sr; r = np.random.RandomState(4); m = np.zeros((N, 2)); mus = np.zeros((N, 2)); V = json.load(open(sys.argv[1])); PI2 = 2 * np.pi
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
# 1. ritmo travieso
for i, ac in enumerate([(130.8, 196, 246.9), (110, 164.8, 220), (87.3, 130.8, 174.6), (98, 146.8, 196)]): col(i * 2, min(i * 2 + 2, 6.9), ac)
ritmo(0, 6.4, A); soplo(0, 3, (180, 1300), .34)
B0 = 7.15   # boton rojo
clic(B0); u = seg(.55); pon(np.sin(PI2 * np.cumsum(620 * np.exp(-u * 3.4) + 40) / sr) * np.exp(-u * 2), B0 + .06, .34); golpe(B0 + .5, .7, 36, 2.4); soplo(B0 + .45, 1.4, (200, 2400), .3)
# 2. sin peso
for t0, fin, ac in ((7.6, 10.8, (174.6, 261.6, 329.6, 392)), (10.8, 13.6, (146.8, 220, 261.6, 349.2)), (13.6, 15.2, (138.6, 164.8, 207.7, 277.2)), (16.45, 20.5, (146.8, 220, 293.7, 349.2))): col(t0, fin, ac, .03, .35)
flota(7.7, 13.4, [1046.5, 1318.5, 1568, 1975.5, 1568, 1318.5]); flota(16.5, 20.4, [1174.7, 1396.9, 1760, 2349.3], .026); desliza(7.8, 2.2, 180, 390, .10, 9)
for i in range(9): burbuja(8.1 + i * .29)
u = seg(2.8); pon(fil(rui(u), [250, 900], 'band') * np.sin(np.pi * u / 2.8) ** .6, 10.7, .24)
for i in range(5): soplo(13.75 + i * .25, .10, (900, 3500), .10, -.3)
golpe(15.1, .38, 44, 4); u = seg(1.1); pon(sum(np.sin(PI2 * f * u + 2 * np.sin(u * 30)) for f in (277, 293, 415, 587)) * np.exp(-u * 2.2) * .12, 15.1, .16)
desliza(16.6, 3.4, 260, 1500, .055, 14); pon(nota(2637, .8, 6), 20.1, .10)                                    # puntito
# 3. la pizza
for i, ac in enumerate([(130.8, 164.8, 196), (110, 138.6, 164.8), (146.8, 174.6, 220), (98, 123.5, 146.8)]): col(20.55 + i * 1.74, 20.55 + (i + 1) * 1.74, ac, .022)
ritmo(20.55, 27.3, [784, 659.3, 523.3, 659.3, 880, 659.3, 554.4, 659.3, 698.5, 587.3, 440, 587.3], .8)
for i in range(5): soplo(21.2 + i * .6, .13, (900, 3500), .08, .3)
for t in (24.15, 25.35): soplo(t)
pon(nota(196, .5, 7), 27.35, .16); pon(nota(185, .7, 6), 27.52, .16)
# 4. el aire se va
for t0, fin, ac in ((27.5, 31.4, (73.4, 110, 146.8, 174.6)), (31.4, 33.75, (69.3, 103.8, 138.6, 164.8)), (33.75, 37.7, (65.4, 98, 130.8, 155.6))): col(t0, fin, ac, .034, .5)
flota(27.9, 37.4, [587.3, 698.5, 880, 698.5], .020, .5); golpe(27.5, .55, 38, 2); u = seg(3.2); pon(fil(rui(u), [600, 5200], 'band') * (u / 3.2) ** 1.2 * np.minimum((3.2 - u) / .4, 1), 30.7, .30); u = seg(2.4); pon(fil(rui(u), [1800, 6000], 'band') * np.sin(np.pi * u / 2.4), 34.6, .09, .3)
# 5. alcanzar el boton
for i, ac in enumerate([(110, 164.8, 220), (116.5, 174.6, 233.1), (123.5, 185, 246.9), (130.8, 196, 261.6)]): col(37.7 + i * 1.12, 37.7 + (i + 1) * 1.12, ac, .026)
i = 0; t = 37.7
while t < 42.0: u = seg(.12); pon(np.sin(PI2 * 65 * u) * np.exp(-u * 24), t, .30, 0, mus); pon(nota([440, 466.2, 493.9, 523.3][min(3, int((t - 37.7) / 1.12))], .12, 24), t, .05, -.2, mus); t += .25; i += 1
pon(nota(1400, .15, 30), 40.05, .16); desliza(40.08, .7, 900, 500, .07, 60); soplo(41.95, .2, (900, 4000), .16); pon(nota(1046.5, .6, 6), 42.3, .12); pon(nota(1568, .7, 6), 42.42, .12)
soplo(42.85); soplo(44.35); golpe(44.4, .6, 34, 1.8); col(42.9, 46.1, (103.8, 146.8, 207.7, 246.9), .026, .2)
clic(46.42); u = seg(.6); pon(np.sin(PI2 * np.cumsum(60 + 700 * (u / .6) ** 2) / sr) * np.sin(np.pi * u / .6) ** .5, 46.46, .20); golpe(46.95, .4, 48, 4)
for i, f in enumerate((523.3, 659.3, 784, 1046.5)): pon(nota(f, .5, 6), 46.95 + i * .10, .10)
# silencio incomodo + caida
pon(nota(110, .7, 5), 48.65, .20); pon(nota(98, 1.0, 4), 50.0, .14)
u = seg(2.75); pon(fil(rui(u), [300, 3200], 'band') * np.minimum(u / .3, 1) * (.5 + .5 * u / 2.75), 50.1, .42); desliza(50.2, 2.6, 1300, 190, .11, 10); col(50.25, 52.8, (103.8, 110, 155.6, 164.8), .022, .1)
golpe(52.85, 1.1, 34, 2.2); u = seg(1.2); pon(fil(rui(u), 2400, 'low') * np.exp(-u * 5), 52.85, .8)
for i in range(18): pon(fil(rui(seg(.05)), [900, 5000], 'band') * np.exp(-seg(.05) * 70), 52.95 + r.exponential(.4), .16, r.uniform(-.6, .6))
# 6. cierre
ritmo(54.0, 59.2, A, .85)
for i, ac in enumerate([(130.8, 196, 246.9), (110, 164.8, 220), (87.3, 130.8, 174.6)]): col(54 + i * 1.75, min(54 + (i + 1) * 1.75, 59.25), ac)
burbuja(54.0, .14); burbuja(54.12, .12); pon(nota(880, .2, 18), 54.28, .14); clic(55.12, .3); pon(nota(1318.5, .6, 7), 55.2, .16); pon(nota(1760, .7, 6), 55.3, .14)
soplo(56.35); pon(nota(987.8, .3, 12), 58.3, .08); soplo(59.3); burbuja(59.4, .14)
t = 59.4; k = .30
while t < 60.7: u = seg(.12); pon(np.sin(PI2 * 65 * u) * np.exp(-u * 24), t, .30); t += k; k *= .86
clic(60.75, .6); golpe(60.85, .9, 38, 2.2); desliza(60.95, 1.7, 900, 90, .16, 20); u = seg(1.8); pon(fil(rui(u), [250, 2600], 'band') * (u / 1.8) ** .7, 60.95, .36)
v = np.zeros(N)
for i, l in enumerate(V):
    w = wave.open(f'{sys.argv[2]}/{i + 1:02}.wav'); a = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; act = a[np.abs(a) > .03]; a = a * min(.115 / np.sqrt(np.mean(act ** 2)) if l['q'] != 'x' else 1, .92 / np.abs(a).max()); k = int(l['t'] * sr); a = a[:N - k]
    a[-240:] *= np.linspace(1, 0, 240); v[k:k + len(a)] += a
mus[int(48.55 * sr):int(50.0 * sr)] *= .3; m += mus; e = np.convolve(np.abs(v), np.ones(3600) / 3600, 'same'); m *= (1 - .55 * np.minimum(e / .06, 1))[:, None]; m *= .62; m += v[:, None] * 1.6; m[-int(.12 * sr):] *= np.linspace(1, 0, int(.12 * sr))[:, None]; m = np.tanh(m) * .93
w = wave.open(sys.argv[3], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((m * 32767).astype(np.int16).tobytes()); w.close()
f = lambda a: 20 * np.log10(np.sqrt(np.mean(a ** 2)) + 1e-9)
for i, l in enumerate(V): a, b = int(l['t'] * sr), int(l['f'] * sr); fo = m[a:b].mean(1) - np.tanh(v[a:b] * 1.6) * .93; print(i + 1, l['q'], 'voz', round(f(v[a:b] * 1.6), 1), 'dB; sobre el fondo', round(f(v[a:b] * 1.6) - f(fo), 1))
