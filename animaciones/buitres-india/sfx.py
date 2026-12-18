# Música y efectos para «Los buitres de India» (36.6 s) con el kit de recursos/buitres. Genera sfx.wav (48 kHz mono). Tiempos = voz real (tiempos.json).
import numpy as np, subprocess, wave, os
here = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(here, '../../recursos/buitres')
SR, DUR = 48000, 36.6; N = int(SR * DUR); out = np.zeros(N)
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
put(0.0, m['misterio'][:int(14.0 * SR)], 0.4, fo=0.8)
put(13.4, m['tension'][:int(14.0 * SR)], 0.45, fi=0.5, fo=0.8)
put(27.0, m['revelacion'][:int(9.6 * SR)], 0.5, fi=0.3, fo=1.5)
s = {k: load(f'sfx-{k}.wav') for k in ['agua-corriendo', 'aleteo-grande', 'buitres-graznidos', 'campanita', 'ciudad-india', 'golpe-grave', 'impacto-cinematico', 'latido', 'moscas-zumbido',
     'murmullo-gente', 'perros-gruindos', 'perros-ladrando', 'pitido-monitor', 'riser', 'vaca-mugido', 'viento-seco', 'whoosh-1', 'whoosh-2', 'whoosh-3']}
# gancho: la aldea, la clínica, los médicos sin respuesta
put(0.0, s['ciudad-india'], 0.35, dur=8.0, fo=0.6); put(0.0, s['murmullo-gente'], 0.3, dur=4.0, fo=0.4); put(3.96, s['pitido-monitor'], 0.35, dur=2.5, fo=0.2); put(6.42, s['impacto-cinematico'], 0.45, fi=0)
put(6.6, s['viento-seco'], 0.45, dur=1.6, fo=0.3)
# las vacas
put(8.14, s['vaca-mugido'], 0.5, fo=0.5); put(8.4, s['viento-seco'], 0.25, dur=3.3, fo=0.5); put(11.7, s['golpe-grave'], 0.45, fi=0); put(11.9, s['vaca-mugido'], 0.35, fo=0.6)
# los buitres comen y se envenenan
put(13.0, s['buitres-graznidos'], 0.55, dur=2.7, fo=0.3); put(13.0, s['aleteo-grande'], 0.4, dur=1.4, fo=0.3); put(14.44, s['latido'], 0.55, dur=1.2, fo=0.1); put(14.6, s['impacto-cinematico'], 0.4, fi=0)
put(15.62, s['aleteo-grande'], 0.5, dur=2.4, fo=0.4); put(15.62, s['viento-seco'], 0.4, dur=2.4, fo=0.4)
# carroña, moscas, perros
put(18.02, s['moscas-zumbido'], 0.55, dur=6.2, fi=0.4, fo=0.4); put(20.22, s['perros-ladrando'], 0.5, dur=1.4, fo=0.2); put(20.22, s['perros-gruindos'], 0.35, dur=1.4, fo=0.2)
put(21.62, s['perros-gruindos'], 0.55, dur=1.4, fo=0.2); put(21.8, s['perros-ladrando'], 0.5, dur=1.2, fo=0.2); put(21.62, s['riser'], 0.35, dur=1.4, fo=0.05)
# vacunas, río
put(23.0, s['pitido-monitor'], 0.35, dur=1.4, fo=0.2); put(23.0, s['murmullo-gente'], 0.35, dur=1.4, fo=0.2); put(24.4, s['agua-corriendo'], 0.5, dur=1.2, fo=0.2); put(24.4, s['golpe-grave'], 0.35, fi=0)
# ¿quién estaba detrás?
put(25.6, s['latido'], 0.55, dur=1.6, fo=0.1); put(26.5, s['riser'], 0.45, dur=0.7, fo=0.05)
# los buitres (revelación)
put(27.2, s['impacto-cinematico'], 0.5, fi=0); put(27.4, s['buitres-graznidos'], 0.4, dur=1.5, fo=0.3); put(28.14, s['aleteo-grande'], 0.35, dur=1.6, fo=0.3); put(28.14, s['campanita'], 0.35)
# el estudio y las muertes
put(29.72, s['viento-seco'], 0.3, dur=3.8, fi=0.4, fo=0.4); put(31.28, s['golpe-grave'], 0.5, fi=0); put(31.3, s['pitido-monitor'], 0.25, dur=2.4, fo=0.2)
put(33.8, s['campanita'], 0.45); put(33.9, s['buitres-graznidos'], 0.2, dur=2.5, fo=0.8); put(33.8, s['viento-seco'], 0.2, dur=2.8, fo=0.8)
cuts = [3.96, 6.42, 8.14, 9.76, 11.7, 13.0, 14.44, 15.62, 18.02, 20.22, 21.62, 23.0, 24.4, 25.6, 27.2, 28.14, 29.72, 31.28, 33.8]
for i, c in enumerate(cuts): put(c - 0.18, s[['whoosh-1', 'whoosh-2', 'whoosh-3'][i % 3]], 0.22, fi=0, fo=0.1)
out = out / max(1.0, np.abs(out).max() / 0.9)
with wave.open(os.path.join(here, 'sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('sfx.wav listo')
