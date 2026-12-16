# Música y efectos para «el hombre que golpeó una montaña» (42 s) con el kit de recursos/montana. Genera sfx.wav (48 kHz mono).
import numpy as np, subprocess, wave, os
here = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(here, '../../recursos/montana')
SR, DUR = 48000, 42.0; N = int(SR * DUR); out = np.zeros(N)
def load(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(R, name), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
def put(t0, x, g=1.0, dur=None, fi=0.03, fo=0.25):
    if dur: x = np.tile(x, int(np.ceil(dur * SR / len(x))))[:int(dur * SR)]
    x = x.copy(); a, b = int(fi * SR), int(fo * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b and len(x) > b: x[-b:] *= np.linspace(1, 0, b)
    i = int(t0 * SR); x = x[:max(0, N - i)]; out[i:i + len(x)] += x * g
# los tiempos de abajo están en «tiempo de escena» (como scene.js); se pasan al tiempo real de la voz
RT = [0, 4.26, 9.34, 11.34, 12.42, 16.48, 17.66, 18.96, 19.94, 20.78, 21.74, 23.34, 24.66, 26.14, 27.02, 27.72, 29.8, 31.02, 31.78, 33.9, 34.16, 35.48, 36.4, 38.44, 40.28, 41.34, 42.0]
SC = [0, 4.15, 9.6, 11.4, 12.4, 17.5, 19.0, 19.9, 20.6, 21.6, 22.3, 23.8, 25.1, 26.0, 27.3, 28.1, 29.75, 30.75, 31.8, 34.85, 35.25, 36.3, 37.55, 38.87, 40.25, 41.3, 42.0]
_put = put
def put(t0, *a, **k): _put(max(0.0, float(np.interp(t0, SC, RT))), *a, **k)
m = {k: load(f'musica-{k}.mp3') for k in ['misterio', 'esfuerzo-tabla', 'emotiva-final']}
put(0.0, m['misterio'][:int(12.9 * SR)], 0.42, fo=0.8)
put(12.3, m['esfuerzo-tabla'][:int(13.9 * SR)], 0.48, fi=0.4, fo=0.6)
put(27.2, m['emotiva-final'][:int(14.8 * SR)], 0.55, fi=0.3, fo=1.8)
s = {k: load(f'sfx-{k}.wav') for k in ['martillo-roca-1', 'martillo-roca-2', 'martillo-roca-3', 'roca-cae', 'roca-rompe-grande', 'risas-pueblo', 'murmullo-pueblo', 'viento-cerro',
     'lluvia-monzon', 'trueno', 'grillos-noche', 'pajaros-india', 'pasos-tierra', 'latido', 'campana-templo', 'riser', 'viento-abre', 'impacto-grave', 'whoosh-1', 'whoosh-2', 'whoosh-3']}
# golpes: los mismos tiempos que scene.js (WIN)
WIN = [[1.35, 4.15, 0.62], [9.75, 11.4, 0.62], [11.4, 12.4, 0.62], [12.4, 17.5, 0.72], [17.5, 19.0, 0.75], [19.0, 19.9, 0.3], [19.9, 22.25, 0.52], [22.25, 23.1, 0.34], [23.1, 25.1, 0.6]]
HITS = [0.8]
for a, b, p in WIN:
    n = 0
    while a + p * (n + 0.8) < b: HITS.append(a + p * (n + 0.8)); n += 1
far = lambda t: (11.4 <= t < 17.5) or (23.1 <= t < 25.1)
for i, t in enumerate(HITS): put(t - 0.01, s[f'martillo-roca-{i % 3 + 1}'], 0.9 if t < 1 else 0.22 if far(t) else 0.5, fi=0, fo=0.08)
put(0.8, s['impacto-grave'], 0.55); put(0.0, s['viento-cerro'], 0.3, dur=12.4, fo=1.0); put(0.0, s['latido'], 0.3, dur=1.4)
put(4.15, s['pajaros-india'], 0.35, dur=5.4, fi=0.3, fo=0.6); put(4.4, s['campana-templo'], 0.35); put(6.7, s['pasos-tierra'], 0.35, dur=0.9)
put(12.4, s['murmullo-pueblo'], 0.3, dur=5.1, fi=0.2, fo=0.4); put(12.5, s['risas-pueblo'], 0.55, dur=4.9, fi=0.05, fo=0.5)
put(19.9, s['viento-cerro'], 0.35, dur=0.7); put(20.6, s['lluvia-monzon'], 0.6, dur=1.0, fi=0.08, fo=0.15); put(20.75, s['trueno'], 0.6, fo=0.4)
put(21.6, s['grillos-noche'], 0.45, dur=0.75, fi=0.05, fo=0.15); put(22.3, s['viento-cerro'], 0.3, dur=1.5)
put(23.8, s['riser'], 0.5, dur=2.2, fi=0.3, fo=0.05); put(24.3, s['latido'], 0.45, dur=1.7, fo=0.1)
put(26.0, s['roca-rompe-grande'], 0.9, fi=0, fo=0.6); put(26.0, s['impacto-grave'], 0.8, fi=0); put(26.15, s['viento-abre'], 0.6, fo=0.8); put(26.5, s['roca-cae'], 0.4)
put(28.1, s['whoosh-2'], 0.4); put(28.1, s['viento-cerro'], 0.2, dur=2.6, fo=0.5); put(29.4, s['latido'], 0.5, dur=1.3, fo=0.1); put(29.85, s['roca-cae'], 0.55)
put(30.75, s['whoosh-1'], 0.45); put(31.8, s['impacto-grave'], 0.35); put(35.25, s['latido'], 0.3, dur=1.0, fo=0.3); put(35.3, s['grillos-noche'], 0.25, dur=2.2, fo=0.5)
put(36.6, s['impacto-grave'], 0.35); put(37.55, s['pasos-tierra'], 0.4, dur=1.3); put(37.55, s['pajaros-india'], 0.3, dur=4.4, fi=0.3, fo=1.0)
put(38.9, s['campana-templo'], 0.5); put(41.3, s['impacto-grave'], 0.35)
cuts = [1.35, 4.15, 6.7, 9.6, 11.4, 12.4, 14.7, 17.5, 19.0, 19.9, 20.6, 21.6, 22.3, 23.1, 23.8, 25.1, 27.3, 35.25, 36.3, 37.55, 38.87, 40.25]
for i, c in enumerate(cuts): put(c - 0.18, s[['whoosh-1', 'whoosh-2', 'whoosh-3'][i % 3]], 0.24, fi=0, fo=0.1)
out = out / max(1.0, np.abs(out).max() / 0.9)
with wave.open(os.path.join(here, 'sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('sfx.wav listo', len(HITS), 'golpes')
