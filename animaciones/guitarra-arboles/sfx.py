# Música y efectos para «La guitarra de árboles» (61.4 s) con el kit de recursos/guitarra. Genera sfx.wav (48 kHz mono). Tiempos = voz real.
import numpy as np, subprocess, wave, os
here = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(here, '../../recursos/guitarra')
SR, DUR = 48000, 61.4; N = int(SR * DUR); out = np.zeros(N)
def load(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(R, name), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
def put(t0, x, g=1.0, dur=None, fi=0.03, fo=0.25):
    if dur: x = np.tile(x, int(np.ceil(dur * SR / len(x))))[:int(dur * SR)]
    x = x.copy(); a, b = int(fi * SR), int(fo * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b and len(x) > b: x[-b:] *= np.linspace(1, 0, b)
    i = int(t0 * SR); x = x[:max(0, N - i)]; out[i:i + len(x)] += x * g
m = {k: load(f'musica-{k}.mp3') for k in ['tierna', 'triste', 'esperanza']}
put(0.0, m['tierna'][:int(21.6 * SR)], 0.42, fo=1.0)
put(21.0, m['triste'][:int(9.6 * SR)], 0.48, fi=0.6, fo=0.8)
put(30.0, m['esperanza'][:int(31.4 * SR)], 0.5, fi=0.4, fo=2.0)
s = {k: load(f'sfx-{k}.wav') for k in ['viento-campo', 'pajaros-pampa', 'grillos-noche', 'pala-cavando', 'plantar-tierra', 'avioneta-pasa', 'avion-cabina', 'tractor', 'camioneta-antigua',
     'lluvia', 'trueno-lejano', 'latido', 'campanita-magica', 'whoosh-1', 'whoosh-2', 'whoosh-3', 'impacto-cinematico', 'arbol-crece', 'hojas-viento', 'puerta-madera', 'rasgueo-guitarra', 'golpe-grave', 'brillo-magico']}
# gancho: viento en los árboles, rasgueo de guitarra
put(0.0, s['viento-campo'], 0.35, dur=7.9, fo=0.6); put(0.0, s['hojas-viento'], 0.3, dur=7.9, fo=0.6); put(0.05, s['rasgueo-guitarra'], 0.55, fo=0.6); put(4.94, s['latido'], 0.45, dur=1.6, fo=0.2)
put(6.7, s['golpe-grave'], 0.5, fi=0)
# la pampa, la familia, el avión
put(7.92, s['pajaros-pampa'], 0.4, dur=4.9, fi=0.3, fo=0.5); put(9.6, s['puerta-madera'], 0.35); put(12.9, s['avion-cabina'], 0.45, dur=2.9, fi=0.2, fo=0.4)
put(16.82, s['brillo-magico'], 0.45); put(18.6, s['rasgueo-guitarra'], 0.4, fo=0.5); put(19.64, s['pajaros-pampa'], 0.25, dur=1.6)
# la muerte: tormenta
put(21.2, s['lluvia'], 0.55, dur=5.8, fi=0.4, fo=0.8); put(21.9, s['trueno-lejano'], 0.75, fi=0); put(23.4, s['trueno-lejano'], 0.55, fi=0); put(26.3, s['trueno-lejano'], 0.4, fi=0)
put(24.2, s['latido'], 0.4, dur=1.8, fo=0.3); put(27.02, s['viento-campo'], 0.3, dur=3.2, fi=0.4, fo=0.4); put(27.1, s['pajaros-pampa'], 0.3, dur=3.1, fi=0.6, fo=0.4)
put(28.76, s['golpe-grave'], 0.45, fi=0)
# a plantar
put(30.22, s['pala-cavando'], 0.6, dur=1.4, fo=0.2); put(30.9, s['plantar-tierra'], 0.5)
for i in range(7): put(31.62 + i * 0.5, s['plantar-tierra'], 0.25, fi=0, fo=0.1)
put(31.62, s['brillo-magico'], 0.35); put(33.1, s['brillo-magico'], 0.35); put(34.32, s['campanita-magica'], 0.55)
put(35.84, s['arbol-crece'], 0.6, dur=2.5, fo=0.3); put(35.84, s['grillos-noche'], 0.2, dur=2.5, fo=0.3)
put(38.34, s['camioneta-antigua'], 0.45, dur=2.0, fo=0.4); put(40.38, s['arbol-crece'], 0.6, dur=1.6, fo=0.3); put(40.38, s['hojas-viento'], 0.35, dur=1.6)
# los pilotos y la guitarra gigante
put(42.02, s['avioneta-pasa'], 0.6, dur=3.9, fi=0.3, fo=0.6); put(45.96, s['impacto-cinematico'], 0.6, fi=0); put(47.0, s['brillo-magico'], 0.4)
put(49.28, s['whoosh-2'], 0.35, fi=0); put(51.42, s['latido'], 0.45, dur=2.4, fo=0.3); put(53.82, s['golpe-grave'], 0.5, fi=0)
put(54.84, s['avioneta-pasa'], 0.7, dur=2.4, fi=0.2, fo=0.5); put(55.66, s['latido'], 0.5, dur=1.4, fo=0.2)
put(57.24, s['viento-campo'], 0.3, dur=4.1, fi=0.5, fo=1.2); put(57.3, s['rasgueo-guitarra'], 0.45, fo=0.8); put(60.66, s['campanita-magica'], 0.35)
cuts = [4.94, 7.92, 9.72, 12.9, 15.78, 19.64, 21.22, 24.2, 25.94, 27.02, 28.76, 30.22, 31.62, 34.32, 35.84, 38.34, 40.38, 42.02, 45.96, 51.42, 53.82, 54.84, 57.24]
for i, c in enumerate(cuts): put(c - 0.18, s[['whoosh-1', 'whoosh-2', 'whoosh-3'][i % 3]], 0.22, fi=0, fo=0.1)
out = out / max(1.0, np.abs(out).max() / 0.9)
with wave.open(os.path.join(here, 'sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('sfx.wav listo')
