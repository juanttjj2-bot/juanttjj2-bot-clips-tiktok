"""Audio de la prueba de la gravedad. python audio_prueba.py CARPETA_VOCES SALIDA.wav"""
import sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
sr = 24000; D = 15; N = D * sr; T = np.arange(N) / sr; r = np.random.RandomState(4); m = np.zeros((N, 2)); mus = np.zeros((N, 2)); T0 = 6.15
fil = lambda x, f, k: sosfilt(butter(2, f, k, fs=sr, output='sos'), x); seg = lambda d: np.arange(int(d * sr)) / sr
def pon(x, t, g=1, pan=0, a=m): i = int(t * sr); x = x[:max(0, N - i)] * g; a[i:i + len(x), 0] += x * (1 - max(pan, 0)); a[i:i + len(x), 1] += x * (1 + min(pan, 0))
def nota(f, d, dec=3, arm=(1, .4, .2)): t = seg(d); return sum(a * np.sin(2 * np.pi * f * (i + 1) * t) for i, a in enumerate(arm)) * np.exp(-t * dec) * np.minimum(t / .006, 1)
def col(t0, fin, ac, g=.026, at=.12):
    k = (T >= t0) & (T < fin); u = T[k] - t0; env = np.minimum(u / at, 1) * np.minimum((fin - t0 - u) / .1, 1)
    for f in ac:
        for q, ch in ((.997, 0), (1.003, 1)): mus[k, ch] += g * env * sum(np.sin(2 * np.pi * f * q * h * u + .3 * np.sin(u * 5)) / h ** 1.3 for h in (1, 2, 3))
# hasta el boton: ritmo travieso. despues: flota (sin bajo, acordes largos). final: tension
for i, ac in enumerate([(130.8, 196, 246.9), (110, 164.8, 220), (87.3, 130.8, 174.6)]): col(i * 2, min(i * 2 + 2, 5.85), ac)
for b in range(12):
    t = b * .5
    if t > 5.4: break
    u = seg(.22); pon(np.sin(2 * np.pi * (50 * u + 9 * (1 - np.exp(-u * 30)))) * np.exp(-u * 16), t, .34, 0, mus); pon(fil(r.randn(1200), 6000, 'high') * np.exp(-np.arange(1200) / 340), t + .25, .06, .3, mus)
    for j in (0, .25): pon(nota([523.3, 659.3, 784, 659.3, 440, 523.3, 659.3, 523.3, 349.2, 440, 523.3, 659.3][b] * (1 if j == 0 else .5), .22, 16), t + j, .05, -.25, mus)
for t0, fin, ac in ((6.55, 9.6, (174.6, 261.6, 329.6, 392)), (9.6, 12.3, (146.8, 220, 261.6, 349.2)), (12.3, 13.75, (138.6, 164.8, 207.7, 277.2))): col(t0, fin, ac, .03, .35)
for i in range(22): pon(nota([1046.5, 1318.5, 1568, 1975.5, 1568, 1318.5][i % 6] * (.8909 if i > 11 else 1), .7, 5, (1, .2)), 6.7 + i * .25, .032, .6 * np.sin(i), mus)
m += mus
u = seg(3); pon(fil(r.randn(len(u)), [180, 1300], 'band') * np.sin(np.pi * u / 3) ** 2, 0, .34)                                   # dron
for t in (3.0, 5.25): u = seg(.28); pon(fil(r.randn(len(u)), [700, 5000], 'band') * np.sin(np.pi * u / .28) ** 2, t - .05, .16)
pon(fil(r.randn(900), 1800, 'high') * np.exp(-np.arange(900) / 90), T0, .5); pon(nota(190, .12, 40), T0, .6)                    # clic
u = seg(.55); f = 620 * np.exp(-u * 3.4) + 40; pon(np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-u * 2), T0 + .06, .34)       # todo se apaga
u = seg(1.6); pon(np.sin(2 * np.pi * (36 * u + 14 * (1 - np.exp(-u * 9)))) * np.exp(-u * 2.4), T0 + .5, .7); pon(fil(r.randn(len(u)), [200, 2400], 'band') * np.exp(-u * 3.2) * np.minimum(u / .05, 1), T0 + .5, .34)
u = seg(2.2); pon(np.sin(2 * np.pi * np.cumsum(180 + 210 * (u / 2.2) ** 1.6 + 9 * np.sin(u * 38)) / sr) * np.sin(np.pi * u / 2.2) ** .7, 6.8, .10)     # sube
for i in range(9): u = seg(.09); pon(np.sin(2 * np.pi * np.cumsum(r.uniform(420, 800) + 5200 * u) / sr) * np.sin(np.pi * u / .09), 7.1 + i * .27 + r.uniform(0, .1), .06, r.uniform(-.6, .6))   # burbujas
u = seg(2.8); pon(fil(r.randn(len(u)), [250, 900], 'band') * np.sin(np.pi * np.minimum(u / 2.8, 1)) ** .6, 9.55, .24)           # viento
for t, g in ((9.95, .09), (10.05, .07), (11.6, .06)): u = seg(.32); pon((np.sign(np.sin(2 * np.pi * 415 * u)) + np.sign(np.sin(2 * np.pi * 523 * u))) * .3 * np.sin(np.pi * u / .32) ** .3, t, g, -.6)   # bocinas lejanas
for i in range(5): u = seg(.10); pon(fil(r.randn(len(u)), [900, 3500], 'band') * np.sin(np.pi * u / .1) ** 2, 12.45 + i * .255, .10, -.3)      # dedos en el aire
u = seg(1.25); pon(np.sin(2 * np.pi * (44 * u + 9 * (1 - np.exp(-u * 16)))) * np.exp(-u * 3), 13.75, .85); pon(sum(np.sin(2 * np.pi * f * u + 2 * np.sin(u * 30)) for f in (277, 293, 415, 587)) * np.exp(-u * 1.8) * .12, 13.75, .55)
v = np.zeros(N)
for n, t in (('n1', .3), ('b1', 3.2), ('b2', 8.05), ('b3', 10.6), ('n2', 12.75)): a, s = sf.read(f'{sys.argv[1]}/{n}.wav'); i = int(t * sr); a = a[:N - i]; v[i:i + len(a)] += a / np.abs(a).max() * .82
e = np.convolve(np.abs(v), np.ones(3600) / 3600, 'same'); m *= (1 - .5 * np.minimum(e / .08, 1))[:, None]; m += v[:, None]; m[-int(.25 * sr):] *= np.linspace(1, 0, int(.25 * sr))[:, None]; sf.write(sys.argv[2], np.tanh(m * 1.1) * .9, sr)
