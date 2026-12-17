# Música y efectos para «Dos perros y una isla de pingüinos» (40.2 s) con el kit de recursos/pinguinos. Genera sfx.wav (48 kHz mono). Tiempos = voz real (tiempos.json).
import numpy as np, subprocess, wave, os
here = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(here, '../../recursos/pinguinos')
SR, DUR = 48000, 40.2; N = int(SR * DUR); out = np.zeros(N)
def load(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(R, name), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
def put(t0, x, g=1.0, dur=None, fi=0.03, fo=0.25):
    if dur: x = np.tile(x, int(np.ceil(dur * SR / len(x))))[:int(dur * SR)]
    x = x.copy(); a, b = int(fi * SR), int(fo * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b and len(x) > b: x[-b:] *= np.linspace(1, 0, b)
    i = int(t0 * SR); x = x[:max(0, N - i)]; out[i:i + len(x)] += x * g
m = {k: load(f'musica-{k}.mp3') for k in ['misterio-costa', 'tension', 'revelacion']}
put(0.0, m['misterio-costa'][:int(12.6 * SR)], 0.4, fo=0.8)
put(11.6, m['tension'][:int(16.3 * SR)], 0.45, fi=0.4, fo=0.7)
put(27.9, m['revelacion'][:int(12.3 * SR)], 0.5, fi=0.3, fo=1.6)
s = {k: load(f'sfx-{k}.wav') for k in ['campanita', 'gallinas-cacareo', 'gaviotas', 'golpe-grave', 'grillos-noche', 'impacto-cinematico', 'latido', 'marea-bajando', 'murmullo-pueblo', 'olas', 'pasos-arena',
     'perro-gruñido', 'perro-ladrido-fuerte', 'perro-ladrido', 'pinguino-pasitos', 'pinguinos-graznido', 'riser', 'viento-mar', 'whoosh-1', 'whoosh-2', 'whoosh-3', 'zorro-chillido', 'zorro-gruñido']}
# gancho: olas, viento, la camioneta se va; ¿para qué?
put(0.0, s['olas'], 0.4, dur=7.2, fo=0.5); put(0.0, s['viento-mar'], 0.3, dur=4.0, fo=0.5); put(0.2, s['gaviotas'], 0.3, fo=0.5); put(2.3, s['latido'], 0.45, dur=1.6, fo=0.2); put(3.92, s['golpe-grave'], 0.45, fi=0)
# la isla llena de pingüinos
put(4.96, s['pinguinos-graznido'], 0.45, dur=2.3, fo=0.4); put(4.96, s['gaviotas'], 0.3, fo=0.5); put(5.6, s['pinguino-pasitos'], 0.3, dur=1.6, fo=0.3)
# baja la marea, cruzan los zorros
put(7.2, s['marea-bajando'], 0.6, dur=2.7, fo=0.4); put(9.88, s['grillos-noche'], 0.3, dur=4.0, fo=0.4); put(9.9, s['pasos-arena'], 0.35, dur=1.7, fo=0.3); put(11.1, s['zorro-gruñido'], 0.5, fo=0.3)
# la matanza: graznidos, chillidos
put(11.58, s['pinguinos-graznido'], 0.6, dur=2.3, fo=0.3); put(11.9, s['zorro-chillido'], 0.5); put(12.8, s['zorro-chillido'], 0.4); put(11.6, s['riser'], 0.4, dur=1.0, fo=0.05)
put(13.9, s['impacto-cinematico'], 0.55, fi=0); put(14.1, s['latido'], 0.5, dur=1.3, fo=0.2); put(14.0, s['viento-mar'], 0.25, dur=1.4, fo=0.3)
# probaron de todo
put(15.36, s['murmullo-pueblo'], 0.45, dur=1.8, fo=0.3); put(16.2, s['zorro-gruñido'], 0.35, fo=0.3); put(15.9, s['pasos-arena'], 0.25, dur=0.8, fo=0.2)
# el granjero de gallinas
put(17.2, s['gallinas-cacareo'], 0.5, dur=2.3, fo=0.3); put(17.4, s['gaviotas'], 0.2, fo=0.4); put(19.48, s['golpe-grave'], 0.5, fi=0); put(19.5, s['impacto-cinematico'], 0.3, fi=0)
# muchos temían
put(20.58, s['murmullo-pueblo'], 0.4, dur=2.0, fo=0.3); put(21.6, s['perro-ladrido'], 0.3); put(21.2, s['pinguino-pasitos'], 0.25, dur=1.0, fo=0.2)
# esa noche, el zorro
put(22.62, s['grillos-noche'], 0.35, dur=5.0, fo=0.5); put(22.62, s['olas'], 0.25, dur=5.0, fo=0.5); put(22.7, s['pasos-arena'], 0.35, dur=2.1, fo=0.3); put(23.4, s['latido'], 0.4, dur=3.0, fo=0.2)
put(25.2, s['riser'], 0.45, dur=1.0, fo=0.05)
put(26.2, s['perro-ladrido-fuerte'], 0.7, fi=0); put(26.3, s['perro-gruñido'], 0.5, fi=0); put(26.7, s['zorro-chillido'], 0.5); put(26.5, s['impacto-cinematico'], 0.35, fi=0)
put(27.4, s['golpe-grave'], 0.45, fi=0)
# los pastores
put(28.16, s['gallinas-cacareo'], 0.35, dur=3.9, fi=0.3, fo=0.4); put(28.16, s['gaviotas'], 0.25, fo=0.5); put(30.1, s['perro-ladrido'], 0.2)
put(32.04, s['pinguino-pasitos'], 0.3, dur=2.0, fo=0.3); put(32.04, s['pinguinos-graznido'], 0.25, dur=2.0, fo=0.4); put(32.2, s['campanita'], 0.5); put(33.3, s['campanita'], 0.3)
# olor y ladridos
put(34.12, s['perro-ladrido'], 0.5); put(34.7, s['perro-ladrido-fuerte'], 0.6); put(35.3, s['perro-ladrido-fuerte'], 0.55); put(35.5, s['zorro-chillido'], 0.45); put(36.1, s['zorro-chillido'], 0.4)
# hoy, la colonia crece
put(37.02, s['olas'], 0.35, dur=3.2, fo=1.0); put(37.02, s['gaviotas'], 0.35, fo=0.6); put(37.2, s['pinguinos-graznido'], 0.5, dur=2.0, fo=0.4); put(38.94, s['campanita'], 0.55); put(39.6, s['campanita'], 0.3)
cuts = [3.92, 4.96, 7.2, 9.88, 11.58, 13.9, 15.36, 17.2, 19.48, 20.58, 22.62, 24.84, 26.2, 27.4, 28.16, 29.98, 32.04, 34.12, 37.02, 38.94]
for i, c in enumerate(cuts): put(c - 0.18, s[['whoosh-1', 'whoosh-2', 'whoosh-3'][i % 3]], 0.2, fi=0, fo=0.1)
out = out / max(1.0, np.abs(out).max() / 0.9)
with wave.open(os.path.join(here, 'sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('sfx.wav listo')
