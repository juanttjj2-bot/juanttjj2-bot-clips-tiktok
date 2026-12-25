"""Corta la grabacion por lineas, quita silencios internos y da tiempos por palabra.  python voces.py AUDIO_24k.wav SALIDA_DIR MODELO_WHISPER"""
import sys, os, json, wave, subprocess, numpy as np
from faster_whisper import WhisperModel
SR = 24000; src, d, mod = sys.argv[1:4]; os.makedirs(d, exist_ok=True); w = wave.open(src); a = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
Q = "n f b b n b n b n b n b b b n b n b b b b r v b v b f b f b f b n n v n".split()
L = [(0, 1.92), (2.95, 6.01), (7.05, 8.38), (9.42, 10.96), (11.99, 19.09), (20.1, 23.19), (24.29, 30.65), (31.7, 34.3), (35.35, 39.57), (40.61, 44.57), (45.59, 47.9), (48.93, 52.27), (53.37, 57.24), (58.33, 61.59), (62.6, 67.07), (68.11, 68.68), (69.7, 74.73), (75.77, 79.81), (80.83, 83.58), (84.61, 91.61), (92.64, 95.11),
     (96.55, 98.28), (101.22, 103.3), (104.35, 107.92), (108.99, 111.32), (112.36, 114.04), (115.08, 121.37), (122.4, 124.08), (125.11, 132.53), (133.56, 137.53), (138.56, 143.72), (144.81, 147.96), (148.99, 157.4), (158.43, 161.17), (162.22, 164.81), (165.84, 167.66)]
PAUSA = {11: .24, 19: .30, 24: .26, 34: .30, 13: .22}; VEL = 1.06   # pausa maxima dentro de la linea; velocidad
m = WhisperModel(mod, compute_type='int8', cpu_threads=4); R = []
for k, (x, y) in enumerate(L):
    s = a[max(0, int((x - .05) * SR)):int((y + .10) * SR)].copy(); h = 240; e = np.array([np.sqrt(np.mean(s[i:i + h] ** 2)) for i in range(0, len(s) - h, h)]); mudo = e < .009; tope = int(PAUSA.get(k, .15) * 100); out = []; i = 0
    while i < len(e):
        j = i
        while j < len(e) and mudo[j] == mudo[i]: j += 1
        n = j - i
        if mudo[i] and n > tope and i > 0 and j < len(e): out += [s[i * h:(i + tope // 2) * h], s[(j - (tope - tope // 2)) * h:j * h]]
        else: out.append(s[i * h:j * h])
        i = j
    # uniones con fundido de 3 ms
    f = 72; z = out[0]
    for q in out[1:]:
        if len(q) > f and len(z) > f: r = np.linspace(0, 1, f); z = np.r_[z[:-f], z[-f:] * (1 - r) + q[:f] * r, q[f:]]
        else: z = np.r_[z, q]
    p = f'{d}/{k + 1:02}.wav'; t = d + '/t.wav'; o = wave.open(t, 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((z * 32767).astype(np.int16).tobytes()); o.close()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', t, '-af', f'atempo={VEL}', '-ar', str(SR), '-c:a', 'pcm_s16le', p], check=True); o = wave.open(p); z = np.frombuffer(o.readframes(o.getnframes()), np.int16) / 32768
    v = np.interp(np.arange(0, len(z), 1.5), np.arange(len(z)), z).astype('float32'); g, _ = m.transcribe(np.pad(v, (3200, 8000)), language='es', word_timestamps=True, beam_size=5); W = [(c.word.strip(), round(c.start - .2, 2), round(c.end - .2, 2)) for b in g for c in b.words]
    R.append({'n': k + 1, 'q': Q[k], 'd': round(len(z) / SR, 2), 'w': W}); print(k + 1, Q[k], R[-1]['d'], ' '.join(f'{c[0]}@{c[1]}' for c in W))
json.dump(R, open(d + '/pal.json', 'w'), ensure_ascii=False); print('total', sum(r['d'] for r in R))
