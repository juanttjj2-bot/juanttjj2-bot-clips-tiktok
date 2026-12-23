"""Voces provisionales (Kokoro, sin conexion). python voz_prueba.py CARPETA_MODELO SALIDA"""
import sys, json, numpy as np, soundfile as sf; from kokoro_onnx import Kokoro
k = Kokoro(sys.argv[1] + '/m.onnx', sys.argv[1] + '/v.bin')
L = {'n1': ('ef_dora', 1.05, 'Cada mentira que te dicen, te hace más fuerte.'), 'c1': ('em_alex', 1.1, '¿En tu casa? Vale, te estoy viendo.'), 'c2': ('em_alex', 1.1, 'Ay, no. Otra vez no.')}
R = {}
for n, (v, s, t) in L.items():
    a, sr = k.create(t, voice=v, speed=s, lang='es'); sf.write(f'{sys.argv[2]}/{n}.wav', a, sr); h = sr // 24; e = np.array([np.sqrt(np.mean(a[i:i + h] ** 2)) for i in range(0, len(a), h)]); R[n] = [round(float(x), 2) for x in np.clip(e / np.percentile(e, 92), 0, 1)]; print(n, round(len(a) / sr, 2))
json.dump(R, open(sys.argv[2] + '/voz.json', 'w'))
