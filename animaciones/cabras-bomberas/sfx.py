# Música y efectos para «cabras bomberas» (38.6 s) con el kit de recursos/. Genera sfx.wav (48 kHz mono).
import numpy as np, subprocess, wave, os
here = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(here, '../../recursos')
SR, DUR = 48000, 38.6; N = int(SR * DUR); out = np.zeros(N)
def load(rel):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(R, rel), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
def put(t0, x, g=1.0, dur=None, fi=0.03, fo=0.25):
    if dur: x = np.tile(x, int(np.ceil(dur * SR / len(x))))[:int(dur * SR)]
    x = x.copy(); a, b = int(fi * SR), int(fo * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    i = int(t0 * SR); x = x[:max(0, N - i)]; out[i:i + len(x)] += x * g
m = {k: load(f'musica/musica-{k}.mp3') for k in ['intriga', 'incendio', 'revelacion']}
put(0.0, m['intriga'][:int(13.4 * SR)], 0.42, fo=0.8)
put(13.2, m['incendio'][:int(11.4 * SR)], 0.5, fi=0.4, fo=0.6)
put(25.2, np.concatenate([m['revelacion'], m['revelacion']])[:int(13.4 * SR)], 0.48, fi=0.3, fo=1.8)
s = {k: load(f'sfx/sfx-{k}.wav') for k in ['balidos', 'cencerros', 'masticar', 'risas', 'murmullo', 'encendedor', 'fuego-chico', 'fuego-grande', 'viento-fuerte',
     'rama-cae', 'arbol-cae', 'sirena', 'campana-pueblo', 'brasas', 'pajaros', 'whoosh-1', 'whoosh-2', 'golpe', 'riser', 'ding', 'pasos-hojas']}
put(0.0, s['golpe'], 0.8); put(0.0, s['pajaros'], 0.22, dur=13.3, fo=1.0); put(0.0, s['cencerros'], 0.3, dur=12.5, fo=1.0)
put(0.4, s['balidos'], 0.45); put(3.0, s['murmullo'], 0.35); put(5.2, s['masticar'], 0.55); put(7.2, s['masticar'], 0.5); put(6.5, s['balidos'], 0.3)
put(9.1, s['risas'], 0.6); put(11.5, s['pasos-hojas'], 0.3)
put(14.4, s['encendedor'], 0.55); put(14.7, s['fuego-chico'], 0.45, dur=1.6, fo=0.3)
put(16.0, s['fuego-grande'], 0.55, dur=8.6, fi=0.4, fo=1.6); put(16.0, s['viento-fuerte'], 0.35, dur=6.5, fi=0.5, fo=1.2)
put(16.3, s['campana-pueblo'], 0.35); put(17.0, s['sirena'], 0.25); put(18.8, s['rama-cae'], 0.45); put(19.6, s['arbol-cae'], 0.5)
put(22.4, s['golpe'], 0.75); put(23.3, s['brasas'], 0.45); put(22.45, s['riser'], 0.4); put(24.45, s['golpe'], 0.6); put(25.26, s['ding'], 0.5)
put(25.4, s['masticar'], 0.5); put(26.0, s['balidos'], 0.35); put(25.3, s['cencerros'], 0.2, dur=8, fo=1.0); put(31.5, s['brasas'], 0.4)
put(34.2, s['balidos'], 0.4); put(35.5, s['pajaros'], 0.2, dur=3.1)
cuts = [2.95, 5.2, 7.2, 9.1, 11.45, 13.15, 14.45, 16.05, 18.3, 20.4, 22.35, 24.4, 25.25, 28.95, 31.5, 33.95]
for i, c in enumerate(cuts): put(c - 0.2, s['whoosh-1' if i % 2 else 'whoosh-2'], 0.3, fi=0, fo=0.1)
out = out / max(1.0, np.abs(out).max() / 0.9)
with wave.open(os.path.join(here, 'sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('sfx.wav listo')
