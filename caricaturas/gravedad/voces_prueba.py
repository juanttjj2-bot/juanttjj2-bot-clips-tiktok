"""Voces provisionales (Kokoro). python voces_prueba.py CARPETA_MODELO SALIDA -> wav + voz_g.json (volumen por cuadro para mover la boca)"""
import sys, json, numpy as np, soundfile as sf; from kokoro_onnx import Kokoro
k = Kokoro(sys.argv[1] + '/m.onnx', sys.argv[1] + '/v.bin')
L = {'n1': ('ef_dora', 1.08, 1, '¿Qué pasaría si pudieras apagar la gravedad?'), 'b1': ('em_alex', 1.0, 1.14, 'Solo un segundito. ¿Qué puede salir mal?'), 'b2': ('em_alex', .95, 1.16, '¡Estoy volando!'), 'b3': ('em_alex', .95, 1.14, 'Espera. ¿Y cómo se baja?'), 'n2': ('ef_dora', 1.08, 1, 'Ese es el problema. No se baja.')}
R = {}
for n, (v, s, tono, t) in L.items():
    a, sr = k.create(t, voice=v, speed=s, lang='es'); a = np.interp(np.arange(0, len(a) - 1, tono), np.arange(len(a)), a)
    q = np.where(np.abs(a) > .02 * np.abs(a).max())[0]; a = a[max(0, q[0] - 200):q[-1] + 1200]; sf.write(f'{sys.argv[2]}/{n}.wav', a, sr); h = sr // 24
    e = np.array([np.sqrt(np.mean(a[i:i + h] ** 2)) for i in range(0, len(a), h)]); R[n] = [round(float(x), 2) for x in np.clip(e / np.percentile(e, 92), 0, 1)]; print(n, round(len(a) / sr, 2), ''.join('_' if x < .12 else '#' for x in R[n]))
json.dump(R, open(sys.argv[2] + '/voz_g.json', 'w'))
