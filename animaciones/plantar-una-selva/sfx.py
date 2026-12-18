# Música y efectos para «plantar una selva» (42.6 s) con el kit de recursos/selva. Genera sfx.wav (48 kHz mono).
import numpy as np, subprocess, wave, os
here = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(here, '../../recursos/selva')
SR, DUR = 48000, 42.6; N = int(SR * DUR); out = np.zeros(N)
def load(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(R, name), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
def put(t0, x, g=1.0, dur=None, fi=0.03, fo=0.25):
    if dur: x = np.tile(x, int(np.ceil(dur * SR / len(x))))[:int(dur * SR)]
    x = x.copy(); a, b = int(fi * SR), int(fo * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    i = int(t0 * SR); x = x[:max(0, N - i)]; out[i:i + len(x)] += x * g
m = {k: load(f'musica-{k}.mp3') for k in ['melancolia', 'esfuerzo', 'revelacion']}
put(0.0, m['melancolia'][:int(14.8 * SR)], 0.45, fo=0.9)
put(14.3, m['esfuerzo'][:int(14.5 * SR)], 0.5, fi=0.5, fo=0.8)
put(29.95, m['revelacion'][:int(12.65 * SR)], 0.55, fi=0.05, fo=2.0)
s = {k: load(f'sfx-{k}.wav') for k in ['rio', 'viento-arena', 'pasos-arena', 'latido', 'cavar', 'brote-crece', 'agua-verter', 'lluvia-trueno', 'inundacion', 'pajaros',
     'selva-ambiente', 'manada-pasos', 'elefante-barrito', 'tigre-grunido', 'impacto-grave', 'whoosh-1', 'whoosh-2', 'whoosh-3']}
put(0.0, s['impacto-grave'], 0.6); put(0.0, s['viento-arena'], 0.28, dur=14.5, fo=1.0); put(0.0, s['rio'], 0.16, dur=18.0, fo=0.6)
put(1.66, s['latido'], 0.32, dur=3.2); put(2.0, s['pasos-arena'], 0.25, dur=2.0)
put(10.9, s['cavar'], 0.55); put(12.65, s['brote-crece'], 0.5); put(14.45, s['impacto-grave'], 0.3)
for t in [15.55, 15.85, 16.15, 16.45, 16.75]: put(t, s['brote-crece'], 0.18, fo=0.5)
put(16.87, s['pasos-arena'], 0.35, dur=1.2); put(17.2, s['agua-verter'], 0.4, dur=0.9, fo=0.3)
put(18.0, s['lluvia-trueno'], 0.6, dur=2.3, fi=0.15, fo=0.3); put(18.0, s['inundacion'], 0.5, dur=2.3, fi=0.3, fo=0.3)
for t in [18.55, 19.35, 19.95]: put(t, s['impacto-grave'], 0.38)
put(20.3, s['pajaros'], 0.35, dur=1.4); put(20.35, s['cavar'], 0.5, dur=0.7); put(20.95, s['brote-crece'], 0.45)
for i in range(11): put(21.7 + i * 0.25, s['brote-crece'], 0.22, fo=0.6)
put(21.65, s['whoosh-3'], 0.5); put(22.0, s['selva-ambiente'], 0.3, dur=20.6, fi=1.0, fo=1.2); put(22.2, s['rio'], 0.12, dur=6.4)
put(24.4, s['manada-pasos'], 0.5, dur=2.3); put(24.9, s['elefante-barrito'], 0.55); put(26.7, s['impacto-grave'], 0.4)
put(28.6, s['latido'], 0.6, dur=1.4, fo=0.15); put(30.0, s['impacto-grave'], 0.7); put(30.0, s['whoosh-1'], 0.5)
put(33.95, s['tigre-grunido'], 0.6); put(34.0, s['pajaros'], 0.3, dur=3.6); put(36.3, s['manada-pasos'], 0.35, dur=1.3); put(36.5, s['elefante-barrito'], 0.45)
put(38.35, s['brote-crece'], 0.4); put(39.8, s['latido'], 0.2, dur=1.5); put(41.0, s['pajaros'], 0.25, dur=1.6)
cuts = [1.66, 4.82, 7.85, 10.5, 12.95, 14.45, 15.35, 16.87, 18.0, 20.3, 24.4, 26.64, 28.6, 32.42, 33.95, 35.1, 36.25, 37.62, 39.8, 41.3]
for i, c in enumerate(cuts): put(c - 0.18, s[['whoosh-1', 'whoosh-2', 'whoosh-3'][i % 3]], 0.26, fi=0, fo=0.1)
out = out / max(1.0, np.abs(out).max() / 0.9)
with wave.open(os.path.join(here, 'sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('sfx.wav listo')
