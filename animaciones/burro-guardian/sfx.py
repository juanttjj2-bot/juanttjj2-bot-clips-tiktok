# Música y efectos para «El burro guardián» (34 s) con el kit de recursos/burro. Genera sfx.wav (48 kHz mono). Tiempos = voz real.
import numpy as np, subprocess, wave, os
here = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(here, '../../recursos/burro')
SR, DUR = 48000, 34.0; N = int(SR * DUR); out = np.zeros(N)
def load(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(R, name), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
def put(t0, x, g=1.0, dur=None, fi=0.03, fo=0.25):
    if dur: x = np.tile(x, int(np.ceil(dur * SR / len(x))))[:int(dur * SR)]
    x = x.copy(); a, b = int(fi * SR), int(fo * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b and len(x) > b: x[-b:] *= np.linspace(1, 0, b)
    i = int(t0 * SR); x = x[:max(0, N - i)]; out[i:i + len(x)] += x * g
s = {k: load(k + '.mp3') for k in ['musica', 'rebuzno-1', 'rebuzno-2', 'aullido-coyote', 'grunido-coyote', 'coyote-chillido-huida', 'balido-ovejas', 'balido-asustado', 'patada-golpe',
     'galope-burro', 'risas-pueblo', 'grillos-noche', 'viento-noche', 'whoosh-1', 'whoosh-2', 'impacto-grave', 'cencerro']}
put(0.0, s['musica'][:int(DUR * SR)], 0.4, fo=1.5)
# día: el corral, las risas, ni lana ni leche
put(0.1, s['cencerro'], 0.5); put(0.9, s['balido-ovejas'], 0.45); put(1.2, s['rebuzno-2'], 0.35)
put(2.42, s['risas-pueblo'], 0.55, dur=1.8, fo=0.4); put(5.04, s['impacto-grave'], 0.3, fi=0); put(5.74, s['impacto-grave'], 0.3, fi=0)
put(6.4, s['balido-ovejas'], 0.35); put(8.9, s['whoosh-2'], 0.3, fi=0)
# noche: grillos, viento, aullido y gruñidos
put(10.3, s['grillos-noche'], 0.4, dur=18.6, fi=0.4, fo=0.8); put(10.3, s['viento-noche'], 0.35, dur=18.6, fi=0.4, fo=0.8); put(10.5, s['aullido-coyote'], 0.7)
put(13.02, s['grunido-coyote'], 0.8, fi=0); put(13.6, s['balido-asustado'], 0.6); put(14.7, s['balido-asustado'], 0.5); put(15.2, s['balido-ovejas'], 0.45)
put(17.3, s['grunido-coyote'], 0.55); put(18.68, s['impacto-grave'], 0.55, fi=0); put(19.3, s['coyote-chillido-huida'], 0.5)
put(20.62, s['whoosh-1'], 0.35, fi=0); put(21.34, s['impacto-grave'], 0.45, fi=0)
# el burro: rebuzna, persigue y patea
put(24.3, s['rebuzno-1'], 1.0, fi=0); put(25.14, s['galope-burro'], 0.7, dur=1.2, fo=0.2); put(26.24, s['patada-golpe'], 1.0, fi=0); put(26.3, s['impacto-grave'], 0.6, fi=0)
put(26.45, s['coyote-chillido-huida'], 0.8, fi=0); put(27.3, s['balido-asustado'], 0.4)
# amanece
put(28.84, s['cencerro'], 0.5); put(29.3, s['balido-ovejas'], 0.4); put(31.0, s['rebuzno-2'], 0.4)
cuts = [2.42, 4.24, 6.28, 8.32, 10.36, 13.02, 14.64, 16.32, 18.68, 20.62, 21.34, 23.58, 25.14, 25.88, 27.06, 28.84]
for i, c in enumerate(cuts): put(c - 0.18, s[['whoosh-1', 'whoosh-2'][i % 2]], 0.22, fi=0, fo=0.1)
out = out / max(1.0, np.abs(out).max() / 0.9)
with wave.open(os.path.join(here, 'sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('sfx.wav listo')
