# Música y efectos para «Los castores y el incendio» (39.8 s) con el kit de recursos/castores. Genera sfx.wav (48 kHz mono). Tiempos = voz real (tiempos.json).
import numpy as np, subprocess, wave, os
here = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(here, '../../recursos/castores')
SR, DUR = 48000, 39.8; N = int(SR * DUR); out = np.zeros(N)
def load(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(R, name), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
def put(t0, x, g=1.0, dur=None, fi=0.03, fo=0.25):
    if dur: x = np.tile(x, int(np.ceil(dur * SR / len(x))))[:int(dur * SR)]
    x = x.copy(); a, b = int(fi * SR), int(fo * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b and len(x) > b: x[-b:] *= np.linspace(1, 0, b)
    i = int(t0 * SR); x = x[:max(0, N - i)]; out[i:i + len(x)] += x * g
m = {k: load(f'musica-{k}.mp3') for k in ['misterio-campo', 'tension-fuego', 'revelacion']}
put(0.0, m['misterio-campo'][:int(13.0 * SR)], 0.4, fo=0.8)
put(12.4, m['tension-fuego'][:int(15.8 * SR)], 0.45, fi=0.4, fo=0.8)
put(27.82, m['revelacion'][:int(11.98 * SR)], 0.5, fi=0.3, fo=1.5)
s = {k: load(f'sfx-{k}.wav') for k in ['arroyo', 'agua-subiendo', 'chapoteo', 'castor-royendo', 'arbol-cayendo', 'palos-madera', 'golpe-cola-agua', 'pajaros-bosque', 'viento-seco', 'risas-vecinos',
     'trueno-seco', 'fuego-crepitando', 'incendio-rugido', 'arbol-ardiendo-cae', 'brasas', 'sirena-lejana', 'helicoptero', 'vapor-siseo', 'latido', 'riser', 'impacto-cinematico', 'golpe-grave', 'campanita',
     'whoosh-1', 'whoosh-2', 'whoosh-3']}
# gancho: arroyo, agua que sube, castor que nada
put(0.0, s['arroyo'], 0.35, dur=4.4, fo=0.4); put(0.0, s['pajaros-bosque'], 0.3, dur=9.4, fo=0.6); put(0.2, s['agua-subiendo'], 0.45, dur=3.2, fo=0.5); put(0.8, s['chapoteo'], 0.4)
put(3.54, s['golpe-grave'], 0.45, fi=0)
# los castores trabajan
put(4.38, s['castor-royendo'], 0.6, dur=0.9, fo=0.15); put(5.23, s['arbol-cayendo'], 0.7, fi=0); put(5.92, s['palos-madera'], 0.55, dur=1.8, fo=0.3)
put(7.72, s['agua-subiendo'], 0.55, dur=1.6, fo=0.4); put(7.72, s['arroyo'], 0.3, dur=1.6, fo=0.4); put(8.6, s['golpe-cola-agua'], 0.5)
# los vecinos se burlan
put(9.5, s['risas-vecinos'], 0.6, dur=3.1, fo=0.5)
# verano seco e incendio
put(12.66, s['viento-seco'], 0.45, dur=3.3, fi=0.3, fo=0.3); put(13.3, s['trueno-seco'], 0.7, fi=0); put(14.36, s['sirena-lejana'], 0.3, dur=1.5, fo=0.4)
put(15.86, s['incendio-rugido'], 0.6, dur=6.6, fo=0.4); put(15.86, s['fuego-crepitando'], 0.5, dur=7.2, fo=0.5); put(16.2, s['helicoptero'], 0.45, dur=3.2, fi=0.4, fo=0.8)
put(17.3, s['arbol-ardiendo-cae'], 0.55, fi=0); put(19.4, s['latido'], 0.5, dur=2.9, fo=0.2); put(19.4, s['brasas'], 0.4, dur=2.9, fo=0.3)
# se detiene
put(21.4, s['riser'], 0.45, dur=0.9, fo=0.05); put(22.3, s['impacto-cinematico'], 0.55, fi=0); put(22.76, s['vapor-siseo'], 0.6, fo=0.6); put(22.8, s['brasas'], 0.25, dur=1.2, fo=0.6)
# la franja verde
put(24.02, s['viento-seco'], 0.2, dur=3.8, fi=0.5, fo=0.8); put(24.02, s['campanita'], 0.4); put(25.96, s['golpe-grave'], 0.4, fi=0)
# la respuesta
put(28.86, s['arroyo'], 0.35, dur=3.3, fi=0.3, fo=0.4); put(29.3, s['palos-madera'], 0.3, dur=1.0); put(30.0, s['golpe-cola-agua'], 0.45)
put(32.16, s['vapor-siseo'], 0.3); put(33.72, s['golpe-grave'], 0.45, fi=0)
put(34.66, s['pajaros-bosque'], 0.35, dur=5.1, fi=0.5, fo=1.0); put(35.68, s['campanita'], 0.5); put(37.3, s['arroyo'], 0.25, dur=2.5, fo=0.8)
put(38.2, s['golpe-cola-agua'], 0.6, fi=0); put(38.25, s['chapoteo'], 0.45)
cuts = [3.54, 4.38, 5.92, 7.72, 9.36, 12.66, 15.86, 19.4, 22.3, 24.02, 27.82, 28.86, 32.16, 34.66, 37.3]
for i, c in enumerate(cuts): put(c - 0.18, s[['whoosh-1', 'whoosh-2', 'whoosh-3'][i % 3]], 0.22, fi=0, fo=0.1)
out = out / max(1.0, np.abs(out).max() / 0.9)
with wave.open(os.path.join(here, 'sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('sfx.wav listo')
