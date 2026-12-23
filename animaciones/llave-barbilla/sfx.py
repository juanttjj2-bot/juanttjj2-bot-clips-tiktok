# Música y efectos para «La llave bajo la barbilla» (46.1 s), con el kit de recursos/llave-barbilla. Genera sfx.wav (48 kHz mono).
# Las burlas (cuñado x2, hijo, señor) y la frase final de Ramiro van mezcladas dentro de voz.wav, en sus huecos de la narración (tiempos.json → talk).
import numpy as np, subprocess, wave, os, json
here = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(here, '../../recursos/llave-barbilla'); B = json.load(open(os.path.join(here, 'tiempos.json')))['B']
SR, DUR = 48000, B['end'] + 0.2; N = int(SR * DUR); out = np.zeros(N)
def load(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(R, name), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
def put(t0, x, g=1.0, dur=None, fi=0.03, fo=0.25):
    if dur: x = np.tile(x, int(np.ceil(dur * SR / len(x))))[:int(dur * SR)]
    x = x.copy(); a, b = int(fi * SR), int(fo * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b and len(x) > b: x[-b:] *= np.linspace(1, 0, b)
    i = int(t0 * SR); x = x[:max(0, N - i)]; out[i:i + len(x)] += x * g
def seg(x, a, d): x = np.tile(x, int(np.ceil((a + d) * SR / len(x))) + 1); return x[int(a * SR):int((a + d) * SR)]
m = {k: load(f'musica-{k}.mp3') for k in ['misterio', 'burla', 'triunfo']}
put(0.0, seg(m['misterio'], 0, B['barbilla'] + 0.3), 0.34, fo=0.8)
put(B['barbilla'], seg(m['burla'], 0, B['pitido'] - B['barbilla'] + 0.2), 0.26, fi=0.4, fo=0.5)
put(B['pitido'], seg(m['misterio'], 12, B['luces'] - B['pitido'] + 0.3), 0.3, fi=0.1, fo=0.3)
put(B['luces'] - 0.05, seg(m['triunfo'], 0, B['end'] - B['luces'] + 0.3), 0.42, fi=0.2, fo=1.4)
s = {k: load(f'sfx-{k}.wav') for k in ['aplausos', 'brillo', 'carrito-ruedas', 'control-click', 'estacionamiento-ambiente', 'impacto-cinematico', 'latido', 'multitud-asombro',
     'pasos', 'pitido-carro', 'pitido-cerca', 'risas', 'riser', 'senal']}
r = {k: load(f'{k}.wav') for k in ['risas-burla-1', 'risas-burla-2']}
put(0.0, s['estacionamiento-ambiente'], 0.28, dur=B['end'], fo=1.0); put(0.1, s['senal'], 0.3, dur=2.3, fo=0.4); put(0.1, s['riser'], 0.3, dur=2.3, fo=0.1); put(B['q1'], s['impacto-cinematico'], 0.3, fi=0)
put(B['sale'], s['pasos'], 0.4, dur=1.6, fo=0.3); put(B['sale'] + 0.1, s['carrito-ruedas'], 0.35, dur=1.5, fo=0.4)
put(B['apreto'] + 0.35, s['control-click'], 0.9, fi=0); put(B['apreto'] + 0.4, s['senal'], 0.25, dur=1.0, fo=0.6)
put(B['apreta'] + 0.35, s['control-click'], 0.9, fi=0); put(B['apreta'] + 0.45, s['senal'], 0.35, dur=1.2, fo=0.5)
put(B['risa'], s['risas'], 0.3, dur=2.0, fo=0.4); put(B['gH'] + 2.4, r['risas-burla-1'], 0.2, dur=1.2, fo=0.4); put(B['gS'] - 0.2, r['risas-burla-2'], 0.16, dur=1.4, fo=0.5)
put(B['gC2'] + 0.9, r['risas-burla-1'], 0.16, dur=2.2, fo=0.5)
put(B['pero'] + 0.3, s['latido'], 0.4, dur=1.2, fo=0.2); put(B['pitido'] + 0.25, s['pitido-carro'], 0.75, fi=0)
put(B['luces'], s['pitido-cerca'], 0.6, fi=0); put(B['luces'], s['impacto-cinematico'], 0.45, fi=0); put(B['luces'] + 0.05, s['brillo'], 0.55, fi=0); put(B['luces'] + 0.5, s['multitud-asombro'], 0.4)
put(B['antena'], s['senal'], 0.3, dur=1.5, fo=0.6)
put(B['nadie'] + 0.4, s['aplausos'], 0.5, dur=3.0, fo=0.6); put(B['gR'] + 2.4, s['brillo'], 0.35); put(B['lesson'], s['impacto-cinematico'], 0.25, fi=0)
out = out / max(1.0, np.abs(out).max() / 0.9)
with wave.open(os.path.join(here, 'sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('sfx.wav listo')
