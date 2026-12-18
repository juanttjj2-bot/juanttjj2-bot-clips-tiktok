# Música y efectos para «Lamborghini» (41.3 s) con el kit de recursos/lamborghini. Genera sfx.wav (48 kHz mono). Tiempos = voz real (tiempos.json).
import numpy as np, subprocess, wave, os, json
here = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(here, '../../recursos/lamborghini'); B = json.load(open(os.path.join(here, 'tiempos.json')))['B']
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
put(0.0, m['misterio'][:int(8.2 * SR)], 0.4, fo=0.8)
put(7.56, m['burla'][:int(22.2 * SR)], 0.38, fi=0.5, fo=1.0)
put(29.62, m['triunfo'][:int(11.7 * SR)], 0.5, fi=0.4, fo=1.5)
s = {k: load(f'sfx-{k}.wav') for k in ['motor-v12', 'motor-falla', 'tractor-diesel', 'risas', 'martillo', 'llave-inglesa', 'golpe-mesa', 'whoosh-1', 'whoosh-2', 'whoosh-3', 'impacto-cinematico', 'riser', 'ding',
     'aplausos', 'toro-bufido', 'ciudad-italia', 'taller-ambiente', 'latido', 'neumaticos-chirrido', 'multitud-asombro']}
put(0.0, s['ciudad-italia'], 0.4, dur=17.7, fo=0.6); put(0.2, s['riser'], 0.4, dur=2.2, fo=0.1); put(2.4, s['impacto-cinematico'], 0.35, fi=0); put(3.0, s['tractor-diesel'], 0.25, dur=2.4, fo=0.4)
put(2.9, s['risas'], 0.4, dur=2.5, fo=0.3)
put(5.72, s['motor-falla'], 0.6, fi=0); put(6.6, s['golpe-mesa'], 0.35, fi=0)
put(B['rio'], s['risas'], 0.55, dur=4.2, fo=0.4); put(B['pueblo'], s['risas'], 0.5, dur=1.4, fo=0.2)
put(B['calla'], s['latido'], 0.4, dur=1.2, fo=0.1)
put(B['taller'], s['taller-ambiente'], 0.4, dur=12.0, fo=0.6); put(18.9, s['llave-inglesa'], 0.5); put(19.32, s['ding'], 0.5); put(19.4, s['impacto-cinematico'], 0.35, fi=0)
put(B['reian'], s['multitud-asombro'], 0.35, fi=0.05)
put(25.4, s['martillo'], 0.5); put(26.4, s['martillo'], 0.5); put(B['loco'], s['risas'], 0.45, dur=2.2, fo=0.3); put(28.2, s['martillo'], 0.45)
put(B['auto'] - 0.3, s['riser'], 0.4, dur=0.6, fo=0.1); put(B['auto'], s['motor-v12'], 0.6, fi=0); put(31.0, s['neumaticos-chirrido'], 0.45)
put(B['ignoro'], s['golpe-mesa'], 0.4, fi=0); put(B['miura'], s['toro-bufido'], 0.5, fi=0); put(33.2, s['aplausos'], 0.6, dur=2.6, fo=0.4); put(33.6, s['multitud-asombro'], 0.35)
put(B['q2'] - 0.5, s['riser'], 0.35, dur=0.9, fo=0.05); put(B['q2'], s['latido'], 0.45, dur=1.2, fo=0.1)
put(B['porque'], s['impacto-cinematico'], 0.45, fi=0); put(37.56, s['impacto-cinematico'], 0.3, fi=0); put(B['lesson'], s['aplausos'], 0.45, dur=2.0, fo=0.5)
cuts = [B['q1'], 5.5, B['enzo'], B['cita'], B['pueblo'], B['calla'], B['taller'], B['desc'], B['reian'], B['decidio'], B['auto'], B['ignoro'], B['miura'], B['q2'], B['porque'], B['lesson']]
for i, c in enumerate(cuts): put(c - 0.18, s[['whoosh-1', 'whoosh-2', 'whoosh-3'][i % 3]], 0.22, fi=0, fo=0.1)
out = out / max(1.0, np.abs(out).max() / 0.9)
with wave.open(os.path.join(here, 'sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('sfx.wav listo')
