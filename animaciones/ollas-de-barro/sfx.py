# Música y efectos para «ollas de barro» (65.5 s) con el kit de recursos/. Genera sfx.wav (48 kHz mono).
import numpy as np, subprocess, wave, os
here = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(here, '../../recursos')
SR, DUR = 48000, 65.5; N = int(SR * DUR); out = np.zeros(N)
def load(rel):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(R, rel), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
def put(t0, x, g=1.0, dur=None, fi=0.05, fo=0.3):
    if dur: x = np.tile(x, int(np.ceil(dur * SR / len(x))))[:int(dur * SR)]
    x = x.copy(); a, b = int(fi * SR), int(fo * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    i = int(t0 * SR); x = x[:max(0, N - i)]; out[i:i + len(x)] += x * g
mis, ten, tri = load('musica/musica-misterio.mp3'), load('musica/musica-tension.mp3'), load('musica/musica-triunfo.mp3')
put(0.0, mis[:int(29.9 * SR)], 0.45, fo=1.2)
put(29.6, ten[:int(14.0 * SR)], 0.45, fi=0.8, fo=1.0)
put(43.4, np.concatenate([tri, tri])[:int(22.1 * SR)], 0.5, fi=0.3, fo=2.0)
s = {k: load(f'sfx/sfx-{k}.wav') for k in ['golpe', 'whoosh', 'campanita', 'viento', 'lluvia', 'pasos', 'agua-aceite']}
put(0.0, s['golpe'], 0.8)
put(10.6, s['lluvia'][:int(1.4 * SR)], 0.35, fi=0.1, fo=0.3)                 # chorro de agua en la olla
put(13.7, s['pasos'], 0.35, dur=2.5)
put(29.9, s['viento'], 0.25, dur=9.5, fi=1.0, fo=1.5)                         # viento seco de la sequía
put(41.8, s['golpe'], 0.7); put(48.2, s['campanita'], 0.5)
for t in np.arange(3.2, 7.2, 0.75): put(t, s['golpe'][:int(0.25 * SR)] * 0.6, 0.35, fi=0, fo=0.1)   # palazos
for t in np.arange(16.7, 23.3, 0.75): put(t, s['golpe'][:int(0.25 * SR)] * 0.6, 0.2, fi=0, fo=0.1)
for c in [2.95, 7.3, 10.3, 12.1, 14.6, 17.6, 20.4, 23.3, 25.7, 29.9, 33.2, 35.5, 38.9, 43.5, 48.2, 53.0, 55.7, 61.6, 63.65]:
    put(c - 0.22, s['whoosh'], 0.3, fi=0, fo=0.1)
out = out / max(1.0, np.abs(out).max() / 0.9)
with wave.open(os.path.join(here, 'sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('sfx.wav listo')
