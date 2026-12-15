# Genera sfx.wav (efectos de sonido sintéticos, sin licencias) alineados al video.
# Uso: python3 sfx.py  -> sfx.wav (48 kHz mono, 29.5 s)
import numpy as np, wave

SR, DUR = 48000, 29.5
N = int(SR * DUR)
rng = np.random.default_rng(7)
out = np.zeros(N)


def band(x, lo, hi):
    f = np.fft.rfft(x)
    fr = np.fft.rfftfreq(len(x), 1 / SR)
    f[(fr < lo) | (fr > hi)] = 0
    return np.fft.irfft(f, len(x))


def env(n, a, r, shape=2.0):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / max(r, 1e-4) * shape)
    return e


def put(t0, x, g=1.0):
    i = int(t0 * SR)
    x = x[: max(0, N - i)]
    out[i:i + len(x)] += x * g


def norm(x):
    return x / (np.abs(x).max() + 1e-9)


def noise(d):
    return rng.standard_normal(int(d * SR))


def whoosh(d=0.45, lo=300, hi=3000):
    n = int(d * SR)
    x = band(noise(d), lo, hi)
    t = np.linspace(0, 1, n)
    return norm(x) * np.sin(np.pi * t) ** 2


def boom(d=1.6, f0=55):
    n = int(d * SR)
    t = np.arange(n) / SR
    sweep = np.sin(2 * np.pi * (f0 * 2.2 * t - f0 * 1.2 * t * t / d))
    body = sweep * np.exp(-t * 3.2)
    crack = band(noise(d), 80, 1500) * np.exp(-t * 6)
    return norm(body + 0.6 * crack)


def hit(d=0.9):
    n = int(d * SR)
    t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * 48 * t) * np.exp(-t * 5) + 0.4 * band(noise(d), 60, 600) * np.exp(-t * 14))


def crackle(d, dens=60, lo=1500, hi=9000):
    n = int(d * SR)
    x = np.zeros(n)
    for _ in range(int(dens * d)):
        i = rng.integers(0, n - 800)
        L = rng.integers(60, 600)
        x[i:i + L] += rng.standard_normal(L) * np.exp(-np.arange(L) / (L / 4)) * rng.uniform(0.3, 1)
    return norm(band(x, lo, hi))


def fire(d, lo=60, hi=900):
    n = int(d * SR)
    t = np.arange(n) / SR
    rumble = band(noise(d), lo, hi) * (0.75 + 0.25 * np.sin(2 * np.pi * 1.3 * t))
    return norm(norm(rumble) + 0.35 * crackle(d))


def fade(x, a=0.15, r=0.3):
    n = len(x)
    e = np.ones(n)
    ai, ri = int(a * SR), int(r * SR)
    e[:ai] = np.linspace(0, 1, ai)
    e[n - ri:] = np.linspace(1, 0, ri)
    return x * e


def tone(f, d, dec=4.0):
    t = np.arange(int(d * SR)) / SR
    return np.sin(2 * np.pi * f * t) * np.exp(-t * dec)


# 0–2.85 congelado: golpe + zumbido tenso
put(0.0, hit(1.2), 0.9)
t = np.arange(int(2.8 * SR)) / SR
put(0.0, fade(np.sin(2 * np.pi * 70 * t) * 0.5 + 0.5 * norm(band(noise(2.8), 2000, 6000)) * np.linspace(0, 0.4, len(t))), 0.25)
# 2.85–4.3 rebobinado: barrido de cinta hacia atrás
d = 1.4
t = np.arange(int(d * SR)) / SR
f = 900 - 600 * t / d
rew = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4 + 0.6 * norm(band(noise(d), 1500, 7000)) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t))
put(2.85, fade(norm(rew), 0.05, 0.2), 0.5)
# Fuego del sartén: desde que se prende hasta que muere bajo la tapa
put(4.45, fade(fire(4.4), 0.4, 0.2), 0.35)           # 4.45–8.85
put(8.9, fade(band(fire(3.5), 40, 400), 0.1, 0.3), 0.45)  # cámara lenta: grave
put(16.5, fade(fire(4.0) * np.linspace(1, 0.15, int(4.0 * SR)), 0.05, 0.6), 0.3)
# Agua al lanzarse (cámara lenta) + chisporroteo violento
put(10.3, fade(band(noise(1.6), 600, 5000) * 0.5, 0.3, 0.4), 0.3)
put(11.3, fade(crackle(1.1, 400, 2500, 12000), 0.05, 0.3), 0.45)
# Erupción: subida y explosión
d = 1.4
t = np.arange(int(d * SR)) / SR
put(10.9, norm(band(noise(d), 100, 2500)) * (t / d) ** 3, 0.5)
put(12.3, boom(2.0, 45), 1.0)
put(12.3, fade(fire(1.8, 80, 3000), 0.02, 1.0), 0.5)
# Bola de fuego (órbita)
put(14.1, fade(fire(2.4, 50, 2500), 0.05, 0.6), 0.55)
put(14.1, boom(1.4, 60), 0.45)
# Golpe en "GRAVE ERROR"
put(8.94, hit(0.8), 0.7)
# Lo correcto: campanita
put(16.68, tone(1318, 0.6, 5) + 0.6 * tone(1760, 0.6, 5), 0.25)
# Perilla: clic
put(17.85, norm(band(noise(0.03), 2000, 8000)) * env(int(0.03 * SR), 0.001, 0.01), 0.35)
put(17.92, norm(band(noise(0.025), 1500, 6000)) * env(int(0.025 * SR), 0.001, 0.008), 0.3)
# Tapa: clanc metálico
d = 1.2
clank = sum(tone(fq, d, dc) * a for fq, dc, a in [(523, 3, 1), (1271, 5, .6), (2190, 7, .4), (3480, 9, .25)])
put(20.2, norm(clank + 0.5 * band(noise(d), 1000, 6000) * np.exp(-np.arange(int(d * SR)) / SR * 30)), 0.35)
# Fuego apagándose: siseo
put(20.5, fade(band(noise(3.3), 3000, 10000) * np.linspace(0.7, 0, int(3.3 * SR)), 0.2, 0.5), 0.12)
# Reglas finales: golpes
put(25.1, hit(0.7), 0.6)
put(26.1, hit(0.7), 0.6)
# Cierre: pop alegre
put(27.2, tone(880, 0.35, 8) + tone(1320, 0.35, 8), 0.2)
# Whooshes en los cortes
for c in [4.3, 5.75, 14.1, 16.5, 18.4, 20.7, 21.95, 23.95, 27.1]:
    put(c - 0.22, whoosh(0.45), 0.22)

out = out / max(1.0, np.abs(out).max() / 0.9)
with wave.open("sfx.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes())
print("sfx.wav listo")
