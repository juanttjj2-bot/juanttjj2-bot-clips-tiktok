# Música, efectos y voces burlonas para «La moneda sobre el hielo» (38.2 s), con el kit de recursos/moneda-hielo. Genera sfx.wav (48 kHz mono).
# Las burlas del hijo y del cuñado van mezcladas dentro de voz.wav, en los huecos B.g1 y B.g2 de la narración.
import numpy as np, subprocess, wave, os, json
here = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(here, '../../recursos/moneda-hielo'); B = json.load(open(os.path.join(here, 'tiempos.json')))['B']
SR, DUR = 48000, 38.4; N = int(SR * DUR); out = np.zeros(N)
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
put(0.0, m['misterio'][:int(7.4 * SR)], 0.38, fo=0.8)
put(B['g1'] - 0.2, m['burla'][:int((B['apagon'] - B['g1'] + 0.4) * SR)], 0.3, fi=0.4, fo=0.8)
put(B['apagon'], m['misterio'][int(8 * SR):int(8 * SR + (B['salvo'] - B['apagon']) * SR)], 0.34, fi=0.3, fo=0.8)
put(B['salvo'] - 0.2, m['triunfo'][:int((B['end'] - B['salvo'] + 0.4) * SR)], 0.45, fi=0.3, fo=1.4)
s = {k: load(f'sfx-{k}.wav') for k in ['apagon', 'aplausos', 'auto-arranque', 'ciudad-barrio', 'ding', 'hielo', 'impacto-cinematico', 'latido', 'maleta', 'moneda-cae',
     'multitud-asombro', 'nevera-zumbido', 'puerta-nevera', 'risas', 'riser']}
v = {k: load(f'{k}.wav') for k in ['voz-burla-hijo-1', 'voz-burla-cunado-1', 'voz-burla-cunado-2', 'voz-burla-vecina-1', 'voz-burla-vecina-2', 'risas-burla-1', 'risas-burla-2', 'risas-burla-3']}
# gancho
put(0.0, s['ciudad-barrio'], 0.35, dur=B['congelo'], fo=0.6); put(0.1, s['riser'], 0.35, dur=2.7, fo=0.1); put(B['q1'], s['impacto-cinematico'], 0.35, fi=0)
put(B['congelo'], s['nevera-zumbido'], 0.25, dur=B['g1'] - B['congelo'], fo=0.3); put(B['congelo'] + 0.3, s['hielo'], 0.4)
put(B['encima'] + 0.05, s['moneda-cae'], 0.6, fi=0); put(6.6, s['puerta-nevera'], 0.45)
# burlas (huecos de la narración)
# la voz del hijo va dentro de voz.wav (hueco g1)
put(B['g1'] + 0.9, v['risas-burla-1'], 0.3, dur=1.9, fo=0.4)
put(B['burla'], s['risas'], 0.3, dur=1.5, fo=0.3)
# la voz del cuñado va dentro de voz.wav (hueco g2)
put(B['g2'] + 1.6, v['risas-burla-2'], 0.28, dur=2.4, fo=0.5)
# viaje y apagón
put(B['viaje'], s['maleta'], 0.5, fi=0); put(B['viaje'] + 0.4, s['auto-arranque'], 0.5)
put(B['apagon'], s['apagon'], 0.75, fi=0); put(B['apagon'] + 0.1, s['impacto-cinematico'], 0.3, fi=0)
put(B['apagon'] + 0.6, v['voz-burla-vecina-2'][:int(1.9 * SR)], 0.22, fo=0.4)
# regreso: el cuñado ya quiere cocinar y se burla otra vez (bajito, bajo la narración)
put(B['volver'], s['auto-arranque'], 0.35); put(B['carne'] + 0.2, v['risas-burla-3'], 0.22, dur=1.4, fo=0.4)
put(B['abrio'], s['puerta-nevera'], 0.6, fi=0); put(B['abrio'] + 0.5, s['riser'], 0.4, dur=1.7, fo=0.05); put(B['abrio'] + 0.6, s['latido'], 0.5, dur=1.6, fo=0.2)
# la revelación
put(B['fondo'], s['impacto-cinematico'], 0.55, fi=0); put(B['fondo'] + 0.3, s['moneda-cae'], 0.45, fi=0)
put(B['signif'], s['hielo'], 0.35); put(B['danada'], s['multitud-asombro'], 0.45); put(B['danada'] + 0.1, s['latido'], 0.4, dur=1.3, fo=0.2)
put(B['salvo'], s['ding'], 0.5); put(B['nadie'], s['aplausos'], 0.55, dur=2.6, fo=0.5); put(B['lesson'], s['impacto-cinematico'], 0.3, fi=0)
out = out / max(1.0, np.abs(out).max() / 0.9)
with wave.open(os.path.join(here, 'sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('sfx.wav listo')
