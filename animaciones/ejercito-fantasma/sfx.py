# Música y efectos para «El Ejército Fantasma» (49.6 s) con el kit de recursos/fantasma. Genera sfx.wav (48 kHz mono). Tiempos = tiempos reales de la voz.
import numpy as np, subprocess, wave, os
here = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(here, '../../recursos/fantasma')
SR, DUR = 48000, 49.6; N = int(SR * DUR); out = np.zeros(N)
def load(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(R, name), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
def put(t0, x, g=1.0, dur=None, fi=0.03, fo=0.25):
    if dur: x = np.tile(x, int(np.ceil(dur * SR / len(x))))[:int(dur * SR)]
    x = x.copy(); a, b = int(fi * SR), int(fo * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b and len(x) > b: x[-b:] *= np.linspace(1, 0, b)
    i = int(t0 * SR); x = x[:max(0, N - i)]; out[i:i + len(x)] += x * g
m = {k: load(f'musica-{k}.mp3') for k in ['misterio-guerra', 'ingenio', 'epica-final']}
put(0.0, m['misterio-guerra'][:int(11.6 * SR)], 0.42, fo=0.8)
put(11.0, m['ingenio'][:int(14.6 * SR)], 0.45, fi=0.4, fo=0.8)
put(25.2, m['misterio-guerra'][int(12 * SR):int(20.6 * SR)], 0.4, fi=0.5, fo=0.6)
put(33.5, m['epica-final'][:int(16.1 * SR)], 0.55, fi=0.3, fo=1.6)
s = {k: load(f'sfx-{k}.wav') for k in ['inflar-1', 'inflar-2', 'motor-tanque', 'oruga-tanque', 'altavoz-motores', 'radio-estatica', 'codigo-morse', 'avion-pasa', 'canon-disparo',
     'explosion-lejana', 'bombardeo', 'pasos-barro', 'rio-agua', 'remos-bote', 'grillos-noche', 'viento-campo', 'bicicleta-timbre', 'risa-soldados', 'riser', 'latido', 'impacto-grave',
     'whoosh-1', 'whoosh-2', 'whoosh-3']}
put(0.0, s['viento-campo'], 0.3, dur=7.8, fo=0.8); put(0.0, s['latido'], 0.3, dur=1.4)
put(6.62, s['inflar-2'], 0.45, dur=0.6); put(6.7, s['impacto-grave'], 0.3)
put(7.86, s['motor-tanque'], 0.35, dur=3.5, fi=0.4, fo=0.6); put(7.86, s['oruga-tanque'], 0.2, dur=3.5, fi=0.4, fo=0.6)
for i in range(3): put(11.3 + i * 0.45, s[f'inflar-{i % 2 + 1}'], 0.5, dur=2.3, fo=0.3)
put(14.56, s['grillos-noche'], 0.35, dur=4.9, fi=0.2, fo=0.4); put(14.6, s['altavoz-motores'], 0.6, dur=2.4, fo=0.3)
put(16.98, s['radio-estatica'], 0.35, dur=2.4, fo=0.2); put(17.1, s['codigo-morse'], 0.5, dur=2.3, fo=0.2)
put(19.44, s['viento-campo'], 0.25, dur=5.8, fo=0.5); put(19.6, s['bicicleta-timbre'], 0.55); put(21.7, s['inflar-1'], 0.3, dur=0.9)
put(22.1, s['impacto-grave'], 0.3); put(23.94, s['risa-soldados'], 0.55, dur=1.4, fo=0.3)
put(25.26, s['rio-agua'], 0.4, dur=5.3, fi=0.3, fo=0.5); put(27.6, s['riser'], 0.3, dur=2.9, fi=0.4, fo=0.1)
put(30.3, s['avion-pasa'], 0.6, dur=1.8, fo=0.4)
for t in [31.85, 32.2, 32.55, 32.85, 33.15]: put(t, s['canon-disparo'], 0.5, fi=0, fo=0.3)
for t in [32.35, 32.75, 33.05, 33.3]: put(t, s['explosion-lejana'], 0.6, fi=0, fo=0.4)
put(31.85, s['bombardeo'], 0.35, dur=1.8, fo=0.4); put(33.1, s['inflar-2'], 0.4, dur=0.6)
put(33.6, s['latido'], 0.45, dur=1.3, fo=0.1); put(34.9, s['impacto-grave'], 0.6, fi=0)
put(35.9, s['inflar-1'], 0.45, dur=1.8, fo=0.5); put(37.46, s['impacto-grave'], 0.35)
put(38.48, s['rio-agua'], 0.4, dur=4.7, fi=0.3, fo=0.5); put(39.9, s['motor-tanque'], 0.4, dur=3.3, fi=0.3, fo=0.5); put(40.4, s['remos-bote'], 0.5, dur=2.8, fo=0.4)
put(43.18, s['risa-soldados'], 0.45, dur=1.8, fo=0.4)
put(45.04, s['grillos-noche'], 0.35, dur=4.5, fi=0.3, fo=1.0); put(45.04, s['viento-campo'], 0.3, dur=4.5, fo=1.0); put(47.0, s['pasos-barro'], 0.35, dur=0.5)
put(47.58, s['impacto-grave'], 0.7, fi=0); put(48.6, s['latido'], 0.35, dur=1.0)
cuts = [3.2, 5.2, 7.86, 11.36, 14.56, 16.98, 19.44, 21.6, 23.94, 25.3, 27.62, 30.58, 31.85, 33.6, 34.9, 38.48, 40.44, 43.18, 45.04, 47.0]
for i, c in enumerate(cuts): put(c - 0.18, s[['whoosh-1', 'whoosh-2', 'whoosh-3'][i % 3]], 0.24, fi=0, fo=0.1)
out = out / max(1.0, np.abs(out).max() / 0.9)
with wave.open(os.path.join(here, 'sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('sfx.wav listo')
