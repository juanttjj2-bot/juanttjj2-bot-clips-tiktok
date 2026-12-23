# Música y efectos para «La media en la aspiradora» (39.2 s), con el kit de recursos/media-aspiradora. Genera sfx.wav (48 kHz mono).
# Las burlas (vecina, hijo, cuñado x2) van mezcladas dentro de voz.wav, en sus huecos de la narración (tiempos.json → talk).
import numpy as np, subprocess, wave, os, json
here = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(here, '../../recursos/media-aspiradora'); B = json.load(open(os.path.join(here, 'tiempos.json')))['B']
SR, DUR = 48000, 39.4; N = int(SR * DUR); out = np.zeros(N)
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
put(0.0, m['misterio'][:int((B['media'] + 0.3) * SR)], 0.36, fo=0.8)
put(B['media'], m['burla'][:int((B['encend'] - B['media'] + 0.3) * SR)], 0.28, fi=0.4, fo=0.8)
put(B['encend'], m['misterio'][int(10 * SR):int(10 * SR + (B['ahi'] - B['encend']) * SR)], 0.32, fi=0.3, fo=0.5)
put(B['ahi'] - 0.1, m['triunfo'][:int((B['end'] - B['ahi'] + 0.4) * SR)], 0.45, fi=0.2, fo=1.4)
s = {k: load(f'sfx-{k}.wav') for k in ['aplausos', 'aspiradora-apagar', 'aspiradora-encender', 'aspiradora-loop', 'brillo', 'buscar-alfombra', 'clic-metal', 'impacto-cinematico',
     'latido', 'liga', 'multitud-asombro', 'risas', 'riser', 'sala-ambiente']}
r = {k: load(f'{k}.wav') for k in ['risas-burla-1', 'risas-burla-2']}
put(0.0, s['sala-ambiente'], 0.3, dur=B['busc'], fo=0.6); put(0.1, s['riser'], 0.35, dur=1.9, fo=0.1); put(B['q1'], s['impacto-cinematico'], 0.3, fi=0)
put(B['esposa'] + 0.9, s['brillo'], 0.45); put(B['busc'], s['buscar-alfombra'], 0.45, dur=2.4, fo=0.3)
put(B['media'] + 0.9, s['brillo'], 0.25); put(B['liga'] + 0.4, s['liga'], 0.6, fi=0)
put(B['burla'], s['risas'], 0.3, dur=1.0, fo=0.3); put(B['gH'] + 2.4, r['risas-burla-1'], 0.22, dur=1.2, fo=0.4); put(B['gC'] + 1.0, r['risas-burla-2'], 0.2, dur=2.0, fo=0.5)
put(B['encend'], s['aspiradora-encender'], 0.55, fi=0); put(B['encend'] + 1.6, s['aspiradora-loop'], 0.42, dur=B['apago'] - B['encend'] - 1.4, fo=0.2)
put(B['clic'] + 0.48, s['clic-metal'], 0.9, fi=0); put(B['clic'] + 0.55, s['latido'], 0.45, dur=1.0, fo=0.2)
put(B['gC2'] + 0.8, r['risas-burla-1'], 0.18, dur=2.0, fo=0.5)
put(B['apago'] + 0.2, s['aspiradora-apagar'], 0.55, fi=0); put(B['saco'], s['riser'], 0.4, dur=0.95, fo=0.05)
put(B['ahi'], s['impacto-cinematico'], 0.5, fi=0); put(B['ahi'] + 0.05, s['brillo'], 0.6, fi=0); put(B['ahi'] + 0.3, s['multitud-asombro'], 0.4)
put(B['polvo'], s['aspiradora-loop'], 0.12, dur=1.4, fo=0.4); put(B['nadie'], s['aplausos'], 0.55, dur=2.8, fo=0.5); put(B['lesson'], s['impacto-cinematico'], 0.25, fi=0)
out = out / max(1.0, np.abs(out).max() / 0.9)
with wave.open(os.path.join(here, 'sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('sfx.wav listo')
