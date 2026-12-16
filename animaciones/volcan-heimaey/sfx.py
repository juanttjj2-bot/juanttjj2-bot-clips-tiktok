# Música y efectos para «El pueblo que venció a un volcán» (54.9 s) con el kit de recursos/volcan. Genera sfx.wav (48 kHz mono). Tiempos = voz real.
import numpy as np, subprocess, wave, os
here = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(here, '../../recursos/volcan')
SR, DUR = 48000, 54.9; N = int(SR * DUR); out = np.zeros(N)
def load(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(R, name), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
def put(t0, x, g=1.0, dur=None, fi=0.03, fo=0.25):
    if dur: x = np.tile(x, int(np.ceil(dur * SR / len(x))))[:int(dur * SR)]
    x = x.copy(); a, b = int(fi * SR), int(fo * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b and len(x) > b: x[-b:] *= np.linspace(1, 0, b)
    i = int(t0 * SR); x = x[:max(0, N - i)]; out[i:i + len(x)] += x * g
m = {k: load(f'musica-{k}.mp3') for k in ['misterio-tension', 'lucha-accion', 'epica-final']}
put(0.0, m['misterio-tension'][:int(27.4 * SR)], 0.4, fo=0.8)
put(27.0, m['lucha-accion'][:int(16.0 * SR)], 0.45, fi=0.5, fo=0.8)
put(42.7, m['epica-final'][:int(12.2 * SR)], 0.55, fi=0.2, fo=1.6)
s = {k: load(f'sfx-{k}.wav') for k in ['erupcion-rugido', 'explosion-volcan', 'lava-burbujeo', 'lluvia-ceniza', 'vapor-silbido', 'chorro-agua', 'bomba-motor', 'sirena-alarma', 'multitud-evacuacion',
     'motor-barco', 'bocina-barco', 'gaviotas', 'olas-puerto', 'tormenta-viento', 'campana-iglesia', 'pasos-ceniza', 'roca-crujido', 'casa-derrumbe', 'aplausos-victoria', 'riser', 'latido', 'impacto-grave',
     'whoosh-1', 'whoosh-2', 'whoosh-3']}
put(0.0, s['lava-burbujeo'], 0.35, dur=5.3, fo=0.5); put(0.0, s['chorro-agua'], 0.5, dur=5.3, fo=0.4); put(0.2, s['vapor-silbido'], 0.4, dur=5.0, fo=0.5); put(2.8, s['erupcion-rugido'], 0.45, dur=2.6, fo=0.5)
put(5.38, s['gaviotas'], 0.35, dur=4.0, fi=0.3, fo=0.5); put(5.38, s['olas-puerto'], 0.3, dur=4.0, fi=0.3, fo=0.5); put(7.4, s['campana-iglesia'], 0.3)
put(9.48, s['latido'], 0.4, dur=1.4); put(10.94, s['explosion-volcan'], 0.8, fi=0); put(10.94, s['impacto-grave'], 0.6, fi=0); put(11.0, s['erupcion-rugido'], 0.5, dur=1.5, fo=0.3)
put(10.9, s['sirena-alarma'], 0.3, dur=5.7, fo=0.6); put(12.48, s['tormenta-viento'], 0.45, dur=4.2, fi=0.2, fo=0.4); put(13.4, s['olas-puerto'], 0.35, dur=3.3)
put(16.68, s['multitud-evacuacion'], 0.5, dur=2.8, fo=0.4); put(17.4, s['motor-barco'], 0.4, dur=2.1, fo=0.4); put(18.1, s['bocina-barco'], 0.5)
put(19.5, s['erupcion-rugido'], 0.7, dur=1.5, fo=0.3); put(20.2, s['explosion-volcan'], 0.6, fi=0); put(20.92, s['lluvia-ceniza'], 0.5, dur=4.3, fo=0.5); put(21.6, s['casa-derrumbe'], 0.5)
put(22.74, s['lava-burbujeo'], 0.6, dur=2.6, fo=0.3); put(23.0, s['roca-crujido'], 0.45); put(25.32, s['latido'], 0.45, dur=1.8, fo=0.2); put(25.32, s['olas-puerto'], 0.3, dur=1.8)
put(29.62, s['impacto-grave'], 0.5, fi=0); put(30.62, s['chorro-agua'], 0.6, dur=1.9, fo=0.3); put(31.84, s['vapor-silbido'], 0.6, dur=1.5, fo=0.3)
put(32.5, s['bomba-motor'], 0.5, dur=3.0, fo=0.3); put(33.5, s['roca-crujido'], 0.4); put(35.48, s['pasos-ceniza'], 0.5, dur=3.1, fo=0.3); put(35.5, s['vapor-silbido'], 0.35, dur=3.1); put(36.6, s['lava-burbujeo'], 0.3, dur=2.0)
for i in range(6): put(38.66 + i * 0.62, s['chorro-agua'], 0.35, dur=0.62, fi=0.02, fo=0.1)
put(39.94, s['impacto-grave'], 0.5, fi=0); put(40.0, s['vapor-silbido'], 0.4, dur=2.7, fo=0.4)
put(42.76, s['latido'], 0.5, dur=0.9, fo=0.1); put(43.66, s['riser'], 0.25, dur=2.6, fo=0.3); put(44.12, s['roca-crujido'], 0.5); put(46.34, s['olas-puerto'], 0.6, dur=3.0, fo=0.4)
put(47.6, s['impacto-grave'], 0.5, fi=0); put(49.3, s['aplausos-victoria'], 0.55, dur=2.4, fo=0.5); put(49.4, s['bocina-barco'], 0.45); put(51.6, s['gaviotas'], 0.4, dur=3.3, fo=1.0)
cuts = [2.8, 5.38, 9.48, 12.48, 16.68, 19.5, 20.92, 22.74, 25.32, 27.16, 30.62, 32.5, 35.48, 38.66, 42.76, 43.66, 46.34, 49.3, 51.6]
for i, c in enumerate(cuts): put(c - 0.18, s[['whoosh-1', 'whoosh-2', 'whoosh-3'][i % 3]], 0.24, fi=0, fo=0.1)
out = out / max(1.0, np.abs(out).max() / 0.9)
with wave.open(os.path.join(here, 'sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('sfx.wav listo')
