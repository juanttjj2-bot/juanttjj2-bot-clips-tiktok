# Música y efectos para «Vacas pintadas de cebra» (36.9 s) con el kit de recursos/vacas-cebra. Genera sfx.wav (48 kHz mono). Tiempos = voz real (tiempos.json).
import numpy as np, subprocess, wave, os
here = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(here, '../../recursos/vacas-cebra')
SR, DUR = 48000, 36.9; N = int(SR * DUR); out = np.zeros(N)
def load(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(R, name), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
def put(t0, x, g=1.0, dur=None, fi=0.03, fo=0.25):
    if dur: x = np.tile(x, int(np.ceil(dur * SR / len(x))))[:int(dur * SR)]
    x = x.copy(); a, b = int(fi * SR), int(fo * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b and len(x) > b: x[-b:] *= np.linspace(1, 0, b)
    i = int(t0 * SR); x = x[:max(0, N - i)]; out[i:i + len(x)] += x * g
m = {k: load(f'musica-{k}.mp3') for k in ['misterio', 'tension', 'revelacion']}
put(0.0, m['misterio'][:int(13.0 * SR)], 0.4, fo=0.8)
put(12.36, m['tension'][:int(15.5 * SR)], 0.42, fi=0.4, fo=0.8)
put(30.28, m['revelacion'][:int(6.62 * SR)], 0.5, fi=0.3, fo=1.5)
s = {k: load(f'sfx-{k}.wav') for k in ['moscas-zumbido', 'cola-latigazo', 'vaca-mugido', 'sacudida-cabeza', 'brocha-pintura', 'pulverizador', 'campo-japon', 'risas-granjeros', 'pasos-paja',
     'campanita', 'latido', 'riser', 'impacto-cinematico', 'golpe-grave', 'whoosh-1', 'whoosh-2', 'whoosh-3']}
# gancho de dron: campo japonés, pinceladas
put(0.0, s['campo-japon'], 0.4, dur=13.0, fo=0.6); put(0.2, s['riser'], 0.4, dur=2.4, fo=0.1); put(2.6, s['impacto-cinematico'], 0.35, fi=0); put(3.4, s['brocha-pintura'], 0.5, dur=2.0, fo=0.2)
put(5.42, s['golpe-grave'], 0.45, fi=0)
# valen dinero, moscas estresan
put(6.3, s['vaca-mugido'], 0.45, fo=0.5); put(8.16, s['moscas-zumbido'], 0.55, dur=4.2, fi=0.3, fo=0.3); put(8.6, s['sacudida-cabeza'], 0.5); put(9.4, s['cola-latigazo'], 0.5)
# pesticidas y vuelta de las moscas
put(10.5, s['pulverizador'], 0.65, dur=1.9, fo=0.2); put(12.36, s['moscas-zumbido'], 0.6, dur=1.5, fi=0.2, fo=0.2); put(12.4, s['impacto-cinematico'], 0.4, fi=0)
# el experimento
put(13.8, s['riser'], 0.4, dur=2.5, fo=0.1); put(13.8, s['pasos-paja'], 0.4, dur=2.6, fo=0.3); put(16.72, s['brocha-pintura'], 0.55, dur=1.8, fo=0.2); put(16.72, s['campanita'], 0.35)
put(18.58, s['brocha-pintura'], 0.5, dur=1.4, fo=0.2); put(20.06, s['golpe-grave'], 0.4, fi=0); put(20.2, s['vaca-mugido'], 0.35, fo=0.6)
# resultados
put(21.72, s['moscas-zumbido'], 0.6, dur=4.0, fi=0.3, fo=0.4); put(22.1, s['sacudida-cabeza'], 0.5); put(23.0, s['cola-latigazo'], 0.5)
put(23.82, s['moscas-zumbido'], 0.5, dur=1.4, fo=0.2); put(25.2, s['campanita'], 0.45); put(25.2, s['moscas-zumbido'], 0.2, dur=2.4, fo=0.6)
put(27.82, s['sacudida-cabeza'], 0.55); put(28.4, s['cola-latigazo'], 0.5); put(29.2, s['sacudida-cabeza'], 0.35)
# por qué funcionó
put(30.28, s['latido'], 0.5, dur=1.8, fo=0.1); put(31.16, s['moscas-zumbido'], 0.3, dur=2.8, fo=0.4); put(34.04, s['campanita'], 0.45); put(34.1, s['campo-japon'], 0.35, dur=2.8, fo=0.8)
cuts = [5.42, 6.30, 8.16, 10.50, 12.36, 13.80, 16.72, 18.58, 20.06, 21.72, 23.82, 25.20, 27.82, 30.28, 31.16, 34.04]
for i, c in enumerate(cuts): put(c - 0.18, s[['whoosh-1', 'whoosh-2', 'whoosh-3'][i % 3]], 0.22, fi=0, fo=0.1)
out = out / max(1.0, np.abs(out).max() / 0.9)
with wave.open(os.path.join(here, 'sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('sfx.wav listo')
