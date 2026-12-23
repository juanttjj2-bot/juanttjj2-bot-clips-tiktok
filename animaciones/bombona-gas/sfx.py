# Música y efectos para «El agua caliente en la bombona» (49.6 s), con el kit de recursos/bombona-gas. Genera sfx.wav (48 kHz mono).
# Las burlas (cuñado x2, hijo, esposa) y la frase final de Ramiro van mezcladas dentro de voz.wav, en sus huecos de la narración (tiempos.json → talk).
import numpy as np, subprocess, wave, os, json
here = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(here, '../../recursos/bombona-gas'); B = json.load(open(os.path.join(here, 'tiempos.json')))['B']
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
put(0.0, seg(m['misterio'], 0, B['echo'] + 0.3), 0.34, fo=0.8)
put(B['echo'], seg(m['burla'], 0, B['mano'] - B['echo'] + 0.2), 0.26, fi=0.4, fo=0.5)
put(B['mano'], seg(m['misterio'], 12, B['justo'] - B['mano'] + 0.3), 0.3, fi=0.2, fo=0.3)
put(B['justo'] - 0.05, seg(m['triunfo'], 0, B['end'] - B['justo'] + 0.3), 0.4, fi=0.2, fo=1.4)
s = {k: load(f'sfx-{k}.wav') for k in ['agua-verter', 'aplausos', 'bombona-arrastrar', 'brillo', 'camion-bocina', 'cocina-ambiente', 'estufa-encender', 'impacto-cinematico',
     'latido', 'llama-apagandose', 'multitud-asombro', 'olla-hervir', 'pasos', 'risas', 'riser', 'toc-bombona']}
r = {k: load(f'{k}.wav') for k in ['risas-burla-1', 'risas-burla-2']}
put(0.0, s['cocina-ambiente'], 0.3, dur=B['compr'], fo=0.6); put(B['era'], s['olla-hervir'], 0.22, dur=B['compr'] - B['era'], fo=0.6)
put(0.2, s['agua-verter'], 0.5); put(0.1, s['riser'], 0.3, dur=2.4, fo=0.1); put(B['q1'], s['impacto-cinematico'], 0.3, fi=0)
put(B['nadie'] + 0.5, s['toc-bombona'], 0.7, fi=0); put(B['nadie'] + 1.1, s['toc-bombona'], 0.6, fi=0)
put(B['sacud'], s['bombona-arrastrar'], 0.5, fo=0.3); put(B['levant'] + 0.2, s['toc-bombona'], 0.5, fi=0)
put(B['echo'], s['agua-verter'], 0.75, fi=0); put(B['echo'] + 1.6, s['agua-verter'], 0.4)
put(B['risa'], s['risas'], 0.3, dur=1.8, fo=0.4); put(B['gH'] + 2.5, r['risas-burla-1'], 0.2, dur=1.2, fo=0.4); put(B['gE'] + 2.3, r['risas-burla-2'], 0.18, dur=1.4, fo=0.5)
put(B['mano'] + 0.3, s['latido'], 0.4, dur=1.6, fo=0.2); put(B['abajo'] + 0.3, s['latido'], 0.4, dur=1.6, fo=0.2)
put(B['justo'], s['impacto-cinematico'], 0.45, fi=0); put(B['justo'] + 0.05, s['brillo'], 0.55, fi=0); put(B['poco'] + 0.2, s['multitud-asombro'], 0.4)
put(B['liquido'] + 0.4, s['llama-apagandose'], 0.35)
put(B['compr'], s['camion-bocina'], 0.6, fi=0); put(B['compr'] + 0.3, s['pasos'], 0.35)
put(B['salvo'], s['aplausos'], 0.5, dur=3.0, fo=0.6); put(B['salvo'] + 0.1, s['estufa-encender'], 0.35); put(B['gR'] + 1.0, s['brillo'], 0.35); put(B['lesson'], s['impacto-cinematico'], 0.25, fi=0)
out = out / max(1.0, np.abs(out).max() / 0.9)
with wave.open(os.path.join(here, 'sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('sfx.wav listo')
