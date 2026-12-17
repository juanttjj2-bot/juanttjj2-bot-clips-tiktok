# Música y efectos para «Patos en el arrozal» (33.9 s) con el kit de recursos/patos. Genera sfx.wav (48 kHz mono). Tiempos = voz real (tiempos.json).
import numpy as np, subprocess, wave, os
here = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(here, '../../recursos/patos')
SR, DUR = 48000, 33.9; N = int(SR * DUR); out = np.zeros(N)
def load(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(R, name), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
def put(t0, x, g=1.0, dur=None, fi=0.03, fo=0.25):
    if dur: x = np.tile(x, int(np.ceil(dur * SR / len(x))))[:int(dur * SR)]
    x = x.copy(); a, b = int(fi * SR), int(fo * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b and len(x) > b: x[-b:] *= np.linspace(1, 0, b)
    i = int(t0 * SR); x = x[:max(0, N - i)]; out[i:i + len(x)] += x * g
m = {k: load(f'musica-{k}.mp3') for k in ['misterio-campo', 'tension', 'revelacion']}
put(0.0, m['misterio-campo'][:int(12.6 * SR)], 0.4, fo=0.8)
put(12.0, m['tension'][:int(15.4 * SR)], 0.45, fi=0.4, fo=0.8)
put(27.24, m['revelacion'][:int(6.66 * SR)], 0.5, fi=0.3, fo=1.5)
s = {k: load(f'sfx-{k}.wav') for k in ['agua-arrozal', 'campanita', 'chapoteo-botas', 'golpe-grave', 'hojas-secas', 'impacto-cinematico', 'latido', 'murmullo-pueblo', 'pajaros-campo', 'pato-chapoteo',
     'patos-graznidos', 'patos-nadando', 'plaga-langostas', 'pulverizador', 'ranas', 'risas-vecinos', 'riser', 'viento-arroz', 'zumbido-insectos', 'whoosh-1', 'whoosh-2', 'whoosh-3']}
# gancho: los patos salen y todos se ríen
put(0.0, s['pajaros-campo'], 0.3, dur=9.6, fo=0.6); put(0.0, s['agua-arrozal'], 0.4, dur=4.9, fo=0.4); put(0.2, s['patos-graznidos'], 0.6, dur=2.7, fo=0.3); put(0.4, s['pato-chapoteo'], 0.5); put(1.3, s['pato-chapoteo'], 0.4)
put(2.74, s['risas-vecinos'], 0.65, dur=1.3, fo=0.15); put(4.04, s['golpe-grave'], 0.45, fi=0)
# el valle: maleza e insectos, veneno
put(4.9, s['zumbido-insectos'], 0.5, dur=3.3, fi=0.3, fo=0.3); put(5.5, s['viento-arroz'], 0.3, dur=2.7, fo=0.3); put(8.2, s['pulverizador'], 0.65, dur=1.4, fo=0.2); put(8.4, s['hojas-secas'], 0.2, dur=1.0)
# los vecinos se oponen
put(9.56, s['murmullo-pueblo'], 0.5, dur=2.6, fo=0.4); put(10.3, s['patos-graznidos'], 0.25, dur=1.8, fo=0.3)
# llega la plaga
put(12.16, s['riser'], 0.45, dur=2.5, fo=0.05); put(12.2, s['plaga-langostas'], 0.55, dur=5.6, fi=0.6, fo=0.8); put(12.5, s['zumbido-insectos'], 0.4, dur=4.5, fo=0.6)
put(14.82, s['hojas-secas'], 0.5, dur=2.7, fo=0.3); put(14.82, s['impacto-cinematico'], 0.4, fi=0); put(15.6, s['golpe-grave'], 0.3, fi=0); put(16.4, s['golpe-grave'], 0.3, fi=0)
put(17.48, s['latido'], 0.5, dur=2.0, fo=0.1); put(18.62, s['campanita'], 0.5); put(18.62, s['pato-chapoteo'], 0.35)
put(18.6, s['agua-arrozal'], 0.3, dur=2.1, fo=0.3)
# la respuesta
put(20.7, s['golpe-grave'], 0.45, fi=0); put(21.32, s['patos-graznidos'], 0.4, dur=2.1, fo=0.2); put(21.5, s['zumbido-insectos'], 0.3, dur=1.6, fo=0.3)
put(23.46, s['patos-nadando'], 0.6, dur=3.8, fo=0.3); put(23.5, s['agua-arrozal'], 0.45, dur=3.8, fo=0.3); put(25.3, s['campanita'], 0.35); put(25.3, s['viento-arroz'], 0.35, dur=2.0, fo=0.3)
put(27.24, s['impacto-cinematico'], 0.4, fi=0); put(27.4, s['pajaros-campo'], 0.4, dur=5.5, fo=1.0); put(28.0, s['ranas'], 0.25, dur=4.0, fo=0.8); put(28.8, s['campanita'], 0.45)
put(29.2, s['patos-graznidos'], 0.3, dur=3.4, fo=0.6); put(29.2, s['viento-arroz'], 0.35, dur=3.4, fo=0.6); put(31.6, s['campanita'], 0.35)
put(32.58, s['pato-chapoteo'], 0.5); put(32.6, s['patos-graznidos'], 0.4, dur=1.3, fo=0.3)
cuts = [2.74, 4.04, 4.9, 8.2, 9.56, 11.0, 12.16, 14.82, 17.48, 18.62, 20.7, 21.32, 23.46, 25.3, 27.24, 29.2, 32.58]
for i, c in enumerate(cuts): put(c - 0.18, s[['whoosh-1', 'whoosh-2', 'whoosh-3'][i % 3]], 0.22, fi=0, fo=0.1)
out = out / max(1.0, np.abs(out).max() / 0.9)
with wave.open(os.path.join(here, 'sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('sfx.wav listo')
