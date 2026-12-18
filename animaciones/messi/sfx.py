# Música y efectos para «Messi» (29.4 s) con el kit de recursos/messi. Genera sfx.wav (48 kHz mono). Tiempos = voz real (tiempos.json).
import numpy as np, subprocess, wave, os, json
here = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(here, '../../recursos/messi'); B = json.load(open(os.path.join(here, 'tiempos.json')))['B']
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
put(0.0, m['misterio'][:int(6.6 * SR)], 0.4, fo=0.8)
put(B['burla'], m['burla'][:int(13.9 * SR)], 0.38, fi=0.5, fo=1.0)
put(B['anos'], m['triunfo'][:int(9.2 * SR)], 0.5, fi=0.4, fo=1.5)
s = {k: load(f'sfx-{k}.wav') for k in ['patada-balon', 'rebote-balon', 'gol-multitud', 'silbato', 'risas', 'pluma-firma', 'papel-arrugado', 'avion-despegue', 'restaurante-ambiente', 'barrio-ambiente', 'estadio-ambiente', 'pasos',
     'golpe-mesa', 'whoosh-1', 'whoosh-2', 'whoosh-3', 'impacto-cinematico', 'riser', 'ding', 'aplausos', 'multitud-asombro', 'latido', 'copa-brillo', 'telefono']}
put(0.0, s['barrio-ambiente'], 0.45, dur=B['burla'], fo=0.6); put(0.2, s['riser'], 0.4, dur=2.0, fo=0.1); put(B['q1'], s['impacto-cinematico'], 0.35, fi=0)
put(2.6, s['patada-balon'], 0.5, fi=0); put(3.2, s['rebote-balon'], 0.4); put(4.0, s['patada-balon'], 0.5, fi=0); put(B['mejor'], s['multitud-asombro'], 0.3)
put(B['peq'], s['golpe-mesa'], 0.35, fi=0); put(B['burla'], s['risas'], 0.55, dur=2.2, fo=0.3); put(7.7, s['risas'], 0.4, dur=1.0, fo=0.2)
put(B['trat'], s['ding'], 0.35); put(B['nadie'], s['golpe-mesa'], 0.4, fi=0); put(11.0, s['telefono'], 0.3)
put(B['viajo'], s['avion-despegue'], 0.55, dur=2.0, fo=0.3); put(B['viajo'], s['pasos'], 0.35, dur=2.0, fo=0.3)
put(B['dir'], s['silbato'], 0.45, fi=0); put(14.4, s['patada-balon'], 0.5, fi=0); put(15.2, s['multitud-asombro'], 0.35)
put(B['papel'], s['restaurante-ambiente'], 0.4, dur=4.0, fo=0.5); put(B['serv'], s['pluma-firma'], 0.6, fi=0); put(18.3, s['papel-arrugado'], 0.4); put(B['pago'], s['ding'], 0.45); put(B['pago'] + 0.1, s['aplausos'], 0.35, dur=1.2, fo=0.3)
put(B['anos'], s['estadio-ambiente'], 0.5, dur=9.2, fo=0.8); put(B['anos'], s['gol-multitud'], 0.55, fi=0.05); put(B['mundial'], s['copa-brillo'], 0.5, fi=0); put(B['mundial'], s['impacto-cinematico'], 0.4, fi=0); put(B['mundial'] + 0.5, s['aplausos'], 0.5, dur=2.4, fo=0.4)
put(B['q2'], s['latido'], 0.45, dur=1.2, fo=0.1); put(B['porque'], s['impacto-cinematico'], 0.4, fi=0); put(B['tam'], s['aplausos'], 0.5, dur=2.6, fo=0.6)
cuts = [B['q1'], B['mejor'], B['peq'], B['burla'], B['trat'], B['nadie'], B['viajo'], B['dir'], B['papel'], B['serv'], B['pago'], B['anos'], B['mundial'], B['q2'], B['porque'], B['tam']]
for i, c in enumerate(cuts): put(c - 0.18, s[['whoosh-1', 'whoosh-2', 'whoosh-3'][i % 3]], 0.22, fi=0, fo=0.1)
out = out / max(1.0, np.abs(out).max() / 0.9)
with wave.open(os.path.join(here, 'sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('sfx.wav listo')
