"""Corta la grabacion en 176 lineas, quita silencios internos y da tiempos por palabra.  python voces.py AUDIO_24k.wav seg.json SALIDA MODELO parte/partes"""
import sys, os, json, wave, subprocess, numpy as np
from faster_whisper import WhisperModel
SR = 24000; src, sg, d, mod, q = sys.argv[1:6]; k0, kn = map(int, q.split('/')); os.makedirs(d, exist_ok=True); w = wave.open(src); a = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
L = json.load(open(sg)); m = WhisperModel(mod, compute_type='int8', cpu_threads=1); R = []
LENTAS = {48, 92, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 131, 132, 133, 134, 135, 149, 153, 154, 161, 162, 164, 165, 166, 176}   # con aire
RAPIDEZ = {1: 1.16}   # el gancho va agil (regla del canal)
for k in range(k0, len(L), kn):
    n = k + 1; _, x, y, t = L[k]; s = a[max(0, int((x - .04) * SR)):int((y + .09) * SR)].copy(); h = 240; e = np.array([np.sqrt(np.mean(s[i:i + h] ** 2)) for i in range(0, len(s) - h, h)]); mudo = e < .009; tope = 22 if n == 1 else 34 if n in LENTAS else 17; out = []; i = 0
    while i < len(e):
        j = i
        while j < len(e) and mudo[j] == mudo[i]: j += 1
        if mudo[i] and j - i > tope and i > 0 and j < len(e): out += [s[i * h:(i + tope // 2) * h], s[(j - (tope - tope // 2)) * h:j * h]]
        else: out.append(s[i * h:j * h])
        i = j
    f = 72; z = out[0]
    for q in out[1:]:
        if len(q) > f and len(z) > f: r = np.linspace(0, 1, f); z = np.r_[z[:-f], z[-f:] * (1 - r) + q[:f] * r, q[f:]]
        else: z = np.r_[z, q]
    p = f'{d}/{n:03}.wav'; tt = f'{d}/t{k0}.wav'; o = wave.open(tt, 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((z * 32767).astype(np.int16).tobytes()); o.close()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tt, '-af', f'atempo={RAPIDEZ.get(n, 1.0 if n in LENTAS else 1.04)}', '-ar', str(SR), '-c:a', 'pcm_s16le', p], check=True); o = wave.open(p); z = np.frombuffer(o.readframes(o.getnframes()), np.int16) / 32768
    v = np.interp(np.arange(0, len(z), 1.5), np.arange(len(z)), z).astype('float32'); g, _ = m.transcribe(np.pad(v, (3200, 8000)), language='es', word_timestamps=True, beam_size=1, condition_on_previous_text=False)
    R.append({'n': n, 'd': len(z) / SR, 'w': [(c.word.strip(), round(c.start - .2, 2), round(c.end - .2, 2)) for b in g for c in b.words]})
json.dump(R, open(f'{d}/pal{k0}.json', 'w'), ensure_ascii=False); os.remove(f'{d}/t{k0}.wav')
