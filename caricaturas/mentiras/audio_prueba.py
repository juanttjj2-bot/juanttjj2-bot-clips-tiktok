"""Audio de la prueba: voces provisionales + efectos y musica sintetizados. python audio_prueba.py CARPETA_VOCES SALIDA.wav"""
import sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
sr = 24000; N = int(13 * sr); T = np.arange(N) / sr; m = np.zeros((N, 2)); r = np.random.RandomState(3)
fil = lambda x, f, k: sosfilt(butter(2, f, k, fs=sr, output='sos'), x)
def pon(x, t, g=1, pan=0): i = int(t * sr); x = x[:N - i] * g; m[i:i + len(x), 0] += x * (1 - max(pan, 0)); m[i:i + len(x), 1] += x * (1 + min(pan, 0))
def nota(f, d, dec=3, arm=(1, .4, .2)): t = np.arange(int(d * sr)) / sr; return sum(a * np.sin(2 * np.pi * f * (i + 1) * t) for i, a in enumerate(arm)) * np.exp(-t * dec) * np.minimum(t / .006, 1)
mus = np.zeros((N, 2))
for c, (t0, ac) in enumerate([(0, (110, 164.8, 220, 261.6)), (3.4, (87.3, 130.8, 220, 261.6)), (6.4, (98, 146.8, 196, 246.9)), (9, (82.4, 123.5, 164.8, 207.7)), (11.2, (110, 164.8, 220, 261.6))]):
    fin = [3.4, 6.4, 9, 10.2, 13][c]; k = (T >= t0) & (T < fin); u = T[k] - t0; env = np.minimum(u / .15, 1) * np.minimum((fin - t0 - u) / .1, 1)
    for i, f in enumerate(ac):
        for q, ch in ((.997, 0), (1.003, 1)): mus[k, ch] += .028 * env * sum(np.sin(2 * np.pi * f * q * h * u) / h for h in (1, 2, 3))
for b in range(26):
    t = b * .5
    if 9.9 < t < 11.4: continue
    u = np.arange(int(.22 * sr)) / sr; pon(np.sin(2 * np.pi * (48 * u + 9 * (1 - np.exp(-u * 30)))) * np.exp(-u * 16), t, .30)
    pon(fil(r.randn(int(.05 * sr)), 6000, 'high') * np.exp(-np.arange(int(.05 * sr)) / sr * 70), t + .25, .07, .3)
    if t > .4: pon(nota([440, 523.3, 659.3, 523.3][b % 4], .4, 9), t, .035, -.3)
m += mus; u = np.arange(int(3.2 * sr)) / sr; pon(fil(r.randn(len(u)), [200, 1400], 'band') * np.sin(np.pi * np.minimum(u / 3.2, 1)) ** 2, 0, .32)
for t in (3.3, 6.32, 8.95, 11.12): u = np.arange(int(.28 * sr)) / sr; pon(fil(r.randn(len(u)), [700, 5000], 'band') * np.sin(np.pi * u / .28) ** 2, t - .05, .20)
pon(nota(1318, .5, 9), 3.75, .16); pon(nota(1760, .6, 8), 3.86, .16)
for t in (3.45, 3.62): pon(fil(r.randn(700), 2500, 'high') * np.exp(-np.arange(700) / 110), t, .10)
u = np.arange(int(.95 * sr)) / sr; pon((np.sin(2 * np.pi * (60 * u + 130 * u ** 3)) * .5 + fil(r.randn(len(u)), 1500, 'high') * .12) * (u / .95) ** 2, 9.25, .5)
for i in range(16): pon(fil(r.randn(900), [1500 + 250 * i, 9000], 'band') * np.exp(-np.arange(900) / (60 + 12 * i)), 9.75 + .47 * (i / 16) ** .7, .28, r.uniform(-.4, .4))
u = np.arange(int(1.1 * sr)) / sr; pon(np.sin(2 * np.pi * (42 * u + 6 * (1 - np.exp(-u * 18)))) * np.exp(-u * 4.5), 10.2, .75); pon(fil(r.randn(len(u)), 1800, 'high') * np.exp(-u * 13), 10.2, .55)
for i in range(22): pon(nota(r.uniform(2600, 6500), .22, 26), 10.24 + r.exponential(.22), .05, r.uniform(-.7, .7))
v = np.zeros(N)
for n, t in (('n1', .55), ('c1', 6.6), ('c2', 11.45)): a, s = sf.read(f'{sys.argv[1]}/{n}.wav'); i = int(t * sr); v[i:i + len(a)] += a / np.abs(a).max() * .80
e = np.convolve(np.abs(v), np.ones(3600) / 3600, 'same'); m *= (1 - .5 * np.minimum(e / .08, 1))[:, None]; m += v[:, None]; m[-int(.5 * sr):] *= np.linspace(1, 0, int(.5 * sr))[:, None]; sf.write(sys.argv[2], np.tanh(m * 1.15) * .9, sr)
