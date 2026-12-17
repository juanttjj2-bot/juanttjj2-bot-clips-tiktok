# Música y efectos para «Elefantes contra abejas» (44.0 s) con el kit de recursos/elefantes. Genera sfx.wav (48 kHz mono). Tiempos = voz real.
import numpy as np, subprocess, wave, os
here = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(here, '../../recursos/elefantes')
SR, DUR = 48000, 44.0; N = int(SR * DUR); out = np.zeros(N)
def load(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(R, name), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
def put(t0, x, g=1.0, dur=None, fi=0.03, fo=0.25):
    if dur: x = np.tile(x, int(np.ceil(dur * SR / len(x))))[:int(dur * SR)]
    x = x.copy(); a, b = int(fi * SR), int(fo * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b and len(x) > b: x[-b:] *= np.linspace(1, 0, b)
    i = int(t0 * SR); x = x[:max(0, N - i)]; out[i:i + len(x)] += x * g
m = {k: load(f'musica-{k}.mp3') for k in ['misterio-noche', 'tension', 'revelacion']}
put(0.0, m['misterio-noche'][:int(18.2 * SR)], 0.4, fo=0.8)
put(17.6, m['tension'][:int(13.6 * SR)], 0.45, fi=0.4, fo=0.8)
put(30.82, m['revelacion'][:int(13.18 * SR)], 0.5, fi=0.3, fo=1.5)
s = {k: load(f'sfx-{k}.wav') for k in ['alambre-tenso', 'barrito-elefante', 'barrito-furioso', 'cajas-sacudiendose', 'campanita', 'enjambre-furioso', 'estampida', 'golpe-grave', 'grillos-sabana',
     'impacto-cinematico', 'latido', 'madera-crujido', 'maiz-quebrandose', 'martillo-clavo', 'pasos-elefante', 'risas-vecinos', 'riser', 'viento-noche', 'whoosh-1', 'whoosh-2', 'whoosh-3', 'zumbido-abejas']}
# gancho: noche, martillo, alambre, barrito lejano
put(0.0, s['grillos-sabana'], 0.3, dur=6.86, fo=0.5); put(0.0, s['viento-noche'], 0.25, dur=6.86, fo=0.5)
put(0.15, s['martillo-clavo'], 0.55, fo=0.3); put(1.6, s['alambre-tenso'], 0.4, fo=0.3)
put(3.44, s['barrito-elefante'], 0.55); put(3.6, s['pasos-elefante'], 0.35, dur=2.4, fo=0.4); put(6.08, s['golpe-grave'], 0.45, fi=0)
# el pueblo, el macho que come, los vecinos
put(10.3, s['maiz-quebrandose'], 0.4, dur=3.6, fo=0.4); put(10.3, s['grillos-sabana'], 0.2, dur=3.7, fo=0.4)
put(14.1, s['risas-vecinos'], 0.6, dur=3.7, fo=0.5)
# la manada llega y destroza
put(17.88, s['viento-noche'], 0.3, dur=13.0, fi=0.3, fo=0.6); put(17.88, s['pasos-elefante'], 0.6, dur=2.1, fo=0.3); put(18.4, s['barrito-elefante'], 0.45)
put(19.9, s['estampida'], 0.45, dur=1.75, fo=0.3); put(19.9, s['maiz-quebrandose'], 0.65, dur=1.75, fo=0.3)
put(21.62, s['pasos-elefante'], 0.55, dur=2.6, fo=0.2); put(22.4, s['latido'], 0.5, dur=1.8, fo=0.2)
put(24.22, s['alambre-tenso'], 0.7, fi=0); put(24.22, s['madera-crujido'], 0.55, fi=0); put(24.22, s['impacto-cinematico'], 0.35, fi=0)
put(25.32, s['cajas-sacudiendose'], 0.7, fo=0.3); put(25.5, s['zumbido-abejas'], 0.35, dur=1.2, fo=0.3)
put(26.7, s['barrito-furioso'], 0.8, fi=0); put(27.2, s['pasos-elefante'], 0.5, dur=1.7, fo=0.3)
put(28.94, s['estampida'], 0.65, dur=1.9, fo=0.5); put(29.5, s['barrito-elefante'], 0.35)
# la respuesta: colmenas
put(30.0, s['riser'], 0.45, dur=1.5, fo=0.1); put(30.82, s['golpe-grave'], 0.55, fi=0)
put(31.52, s['zumbido-abejas'], 0.55, dur=2.0, fo=0.3); put(31.52, s['impacto-cinematico'], 0.6, fi=0)
put(33.48, s['enjambre-furioso'], 0.6, dur=2.8, fo=0.4); put(33.6, s['barrito-furioso'], 0.55, fi=0)
put(36.24, s['zumbido-abejas'], 0.5, dur=2.5, fo=0.4); put(37.4, s['latido'], 0.5, dur=1.4, fo=0.2); put(37.4, s['golpe-grave'], 0.4, fi=0)
# amanecer y miel
put(38.8, s['grillos-sabana'], 0.15, dur=5.2, fi=0.5, fo=1.0); put(38.8, s['zumbido-abejas'], 0.18, dur=5.2, fi=0.5, fo=1.0)
put(41.62, s['campanita'], 0.55); put(43.2, s['campanita'], 0.3)
cuts = [3.44, 6.08, 6.86, 10.3, 14.0, 17.88, 19.9, 21.62, 24.22, 25.32, 26.7, 28.94, 30.82, 31.52, 33.48, 36.24, 38.8, 41.62]
for i, c in enumerate(cuts): put(c - 0.18, s[['whoosh-1', 'whoosh-2', 'whoosh-3'][i % 3]], 0.22, fi=0, fo=0.1)
out = out / max(1.0, np.abs(out).max() / 0.9)
with wave.open(os.path.join(here, 'sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('sfx.wav listo')
