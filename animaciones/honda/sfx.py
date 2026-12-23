# Música y efectos para «Honda» (33.8 s) con el kit de recursos/honda. Genera sfx.wav (48 kHz mono). Tiempos = voz real (tiempos.json).
import numpy as np, subprocess, wave, os, json
here = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(here, '../../recursos/honda'); B = json.load(open(os.path.join(here, 'tiempos.json')))['B']
SR, DUR = 48000, 41.3; N = int(SR * DUR); out = np.zeros(N)
def load(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(R, name), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
def put(t0, x, g=1.0, dur=None, fi=0.03, fo=0.25):
    if dur: x = np.tile(x, int(np.ceil(dur * SR / len(x))))[:int(dur * SR)]
    x = x.copy(); a, b = int(fi * SR), int(fo * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b and len(x) > b: x[-b:] *= np.linspace(1, 0, b)
    i = int(t0 * SR); x = x[:max(0, N - i)]; out[i:i + len(x)] += x * g
m = {k: load(f'musica-{k}.mp3') for k in ['misterio', 'burla', 'triunfo']}
put(0.0, m['misterio'][:int(8.9 * SR)], 0.4, fo=0.8)
put(B['rech'], m['burla'][:int(17.7 * SR)], 0.38, fi=0.5, fo=1.0)
put(B['calle'], m['triunfo'][:int(10.5 * SR)], 0.5, fi=0.4, fo=1.5)
s = {k: load(f'sfx-{k}.wav') for k in ['motor-pequeno', 'motor-falla', 'bicicleta-campanilla', 'risas', 'sello-rechazo', 'papel-arrugado', 'martillo', 'llave-inglesa', 'golpe-mesa', 'explosion-lejana', 'fabrica-ambiente', 'taller-ambiente',
     'ciudad-japon', 'whoosh-1', 'whoosh-2', 'whoosh-3', 'impacto-cinematico', 'riser', 'ding', 'aplausos', 'multitud-asombro', 'latido', 'fila-gente']}
put(0.0, s['ciudad-japon'], 0.4, dur=B['taller'], fo=0.6); put(0.2, s['riser'], 0.4, dur=2.2, fo=0.1); put(B['q1'], s['impacto-cinematico'], 0.35, fi=0)
put(B['rech'], s['sello-rechazo'], 0.6, fi=0); put(B['rech'] + 0.2, s['risas'], 0.5, dur=2.0, fo=0.3)
put(B['joyas'], s['ding'], 0.45); put(B['taller'], s['taller-ambiente'], 0.4, dur=9.4, fo=0.6); put(10.3, s['martillo'], 0.5); put(10.9, s['llave-inglesa'], 0.45)
put(B['compro'], s['papel-arrugado'], 0.4); put(B['carta'], s['sello-rechazo'], 0.6, fi=0); put(B['rieron'], s['risas'], 0.55, dur=1.5, fo=0.2)
put(B['estudia'], s['golpe-mesa'], 0.35, fi=0); put(17.5, s['ding'], 0.4); put(B['guerra'], s['explosion-lejana'], 0.7, fi=0); put(B['guerra'] + 0.3, s['impacto-cinematico'], 0.4, fi=0)
put(B['motores'], s['llave-inglesa'], 0.5); put(21.6, s['motor-falla'], 0.45); put(22.4, s['bicicleta-campanilla'], 0.5)
put(B['calle'], s['fila-gente'], 0.45, dur=1.8, fo=0.3); put(B['moto'] - 0.3, s['riser'], 0.4, dur=0.6, fo=0.1); put(B['moto'], s['motor-pequeno'], 0.6, fi=0); put(26.0, s['multitud-asombro'], 0.35); put(26.6, s['aplausos'], 0.6, dur=2.6, fo=0.4)
put(B['q2'], s['latido'], 0.45, dur=1.0, fo=0.1); put(B['rindio'], s['impacto-cinematico'], 0.4, fi=0); put(B['lesson'], s['aplausos'], 0.45, dur=2.0, fo=0.5)
cuts = [B['q1'], B['pidio'], B['rech'], B['joyas'], B['taller'], B['compro'], B['carta'], B['rieron'], B['estudia'], B['guerra'], B['motores'], B['calle'], B['moto'], B['q2'], B['rindio'], B['lesson']]
for i, c in enumerate(cuts): put(c - 0.18, s[['whoosh-1', 'whoosh-2', 'whoosh-3'][i % 3]], 0.22, fi=0, fo=0.1)
out = out / max(1.0, np.abs(out).max() / 0.9)
with wave.open(os.path.join(here, 'sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('sfx.wav listo')
