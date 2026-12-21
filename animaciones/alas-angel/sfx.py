# Mezcla música + efectos en sfx.wav (15 s, 44,1 kHz, estéreo) con los tiempos de tiempos.json. La voz la mezcla el render.
import json, wave, os
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); R = 44100
B = json.load(open(os.path.join(AQUI, 'tiempos.json')))['B']; N = int(B['end'] * R)
def leer(n):
    with wave.open(os.path.join(AQUI, 'sfx', n + '.wav')) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        return a.reshape(-1, w.getnchannels()).mean(axis=1) if w.getnchannels() > 1 else a
mix = np.zeros((N, 2), np.float32)
def poner(n, t, vol=1.0, pan=0.0):
    a = leer(n) * vol; i = int(t * R); a = a[:max(0, N - i)]
    mix[i:i + len(a), 0] += a * (1 - max(0, pan)); mix[i:i + len(a), 1] += a * (1 + min(0, pan))
# música: toda la pieza, baja, con salida suave
with wave.open(os.path.join(AQUI, 'sfx', 'musica-curiosidad.wav')) as w:
    m = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32).reshape(-1, w.getnchannels()) / 32768
m = m[:N] * 0.42; m[-int(0.8 * R):] *= np.linspace(1, 0, int(0.8 * R))[:, None]; mix[:len(m)] += m if m.shape[1] == 2 else np.repeat(m, 2, 1)
poner('sfx-whoosh-dron', 0.0, 0.8)
poner('sfx-alas-brotan', B['alas'] - 0.05, 0.9)
poner('sfx-ui-pop', B['kilos'], 0.6)
poner('sfx-aleteo-grande', B['alas2'] - 0.05, 1.0)
poner('sfx-ui-pop', B['metros'], 0.6)
poner('sfx-whoosh-dron', 5.12, 0.45)                      # corte al pecho
poner('sfx-rayosx', 5.4, 0.55)
poner('sfx-ui-pop', B['musculo'], 0.6)
poner('sfx-aleteo-grande', B['como'] - 0.1, 0.45, pan=-0.4)  # la paloma cruza
poner('sfx-ui-check', B['pajaro'] + 0.15, 0.7)
poner('sfx-rayosx', B['pero'] + 0.05, 0.5)
poner('sfx-ui-pop', B['pesan'] - 0.05, 0.6)
poner('sfx-hueso-crack', B['huecos'] - 0.2, 0.9)
poner('sfx-ui-check', B['huecos'] + 0.4, 0.6)
poner('sfx-aleteo-grande', B['y'] - 0.1, 0.9)
poner('sfx-viento-altura', B['y'], 0.55)
poner('sfx-aleteo-grande', B['un'] + 0.25, 0.6)
poner('sfx-brillo-final', B['angel'] - 0.05, 0.9)
pico = np.abs(mix).max(); mix *= min(1.0, 0.89 / pico)
with wave.open(os.path.join(AQUI, 'sfx.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('sfx.wav', N / R, 's, pico', round(float(pico), 2))
