"""Corta un audio con varias líneas en un WAV por línea y comprueba el texto.

python cortar_voces.py AUDIO COMANDO.txt CARPETA_SALIDA
COMANDO.txt es el comando de audio; se usa la sección «ARCHIVO: <nombre del audio>».
Guarda 01.wav, 02.wav… y lineas.json (quién, texto, duración y tiempos por palabra dentro de la línea).
"""
import difflib, json, os, re, subprocess, sys, unicodedata, wave
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel

SR = 44100
audio, comando, out = map(Path, sys.argv[1:4])
norm = lambda s: re.sub(r"[^a-z0-9]", "", "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn"))
sec = re.split(r"^--- ARCHIVO: (.+?) ---\n", comando.read_text(encoding="utf-8"), flags=re.M)
sec = {Path(sec[i]).stem: sec[i + 1] for i in range(1, len(sec), 2)}[audio.stem]
lineas = [dict(zip(("quien", "tono", "texto"), re.match(r"([A-ZÑ ]+?)(?: \((.*?)\))?: (.*)", l).groups())) for l in sec.splitlines() if l.strip()]
leer = lambda sr: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(audio), "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
x = leer(SR)
m = WhisperModel(os.environ.get("MODELO_WHISPER", "small"), device="cpu", compute_type="int8", cpu_threads=1)
segs, _ = m.transcribe(leer(16000), language="es", word_timestamps=True, beam_size=2, condition_on_previous_text=False)
oidas = [(norm(w.word), w.start, w.end, w.word.strip()) for s in segs for w in s.words if norm(w.word)]
guion = [(norm(w), i, w) for i, l in enumerate(lineas) for w in l["texto"].split() if norm(w)]
sm = difflib.SequenceMatcher(None, [g[0] for g in guion], [o[0] for o in oidas], autojunk=False)
par = {}
for tag, a0, a1, b0, b1 in sm.get_opcodes():
    if tag == "equal" or (tag == "replace" and a1 - a0 == b1 - b0):
        for k in range(a1 - a0): par[a0 + k] = b0 + k
    if tag != "equal":
        print(f"  {audio.stem} L{guion[min(a0, len(guion) - 1)][1] + 1:02d} {tag}: guion «{' '.join(g[2] for g in guion[a0:a1])}» / oído «{' '.join(o[3] for o in oidas[b0:b1])}»")
# silencios reales: tramos de más de 0,45 s; se elige el más cercano a cada cambio de línea
h = SR // 100; rms = np.array([np.sqrt(np.mean(x[i:i + h] ** 2)) for i in range(0, len(x) - h, h)]); mudo = rms < .006
sil, a = [], None
for i, q in enumerate(np.append(mudo, False)):
    if q and a is None: a = i
    if not q and a is not None:
        if i - a > 45: sil.append((a / 100, i / 100))
        a = None
def borde(i, fin):
    ks = [k for k, g in enumerate(guion) if g[1] == i and k in par]
    return None if not ks else (oidas[par[ks[-1]]][2] if fin else oidas[par[ks[0]]][1])
cortes = [0.0]
for i in range(len(lineas) - 1):
    a, b = borde(i, True), borde(i + 1, False)
    ref = (a + b) / 2 if a is not None and b is not None else (a if a is not None else b)
    c = min((s for s in sil if (s[0] + s[1]) / 2 > cortes[-1] + .2), key=lambda s: abs((s[0] + s[1]) / 2 - ref) - min(s[1] - s[0], 1.2) * .4)
    cortes.append((c[0] + c[1]) / 2)
cortes.append(len(x) / SR)
out.mkdir(parents=True, exist_ok=True)
for i, l in enumerate(lineas):
    a, b = cortes[i], cortes[i + 1]; v = np.flatnonzero(~mudo[int(a * 100):int(b * 100)])
    a, b = max(a, a + v[0] / 100 - .04), min(b, a + v[-1] / 100 + .12)
    y = x[int(a * SR):int(b * SR)]; l["dur"] = round(len(y) / SR, 3)
    ks = [k for k, g in enumerate(guion) if g[1] == i]; ts = [(j, oidas[par[k]][1] - a) for j, k in enumerate(ks) if k in par and -.3 < oidas[par[k]][1] - a < l["dur"]]
    ini = np.maximum.accumulate(np.clip(np.interp(range(len(ks)), [t[0] for t in ts] + [len(ks)], [t[1] for t in ts] + [l["dur"]]), 0, None)) if ts else np.linspace(0, l["dur"], len(ks), False)
    l["palabras"] = [[guion[k][2], round(float(t), 3)] for k, t in zip(ks, ini)]
    with wave.open(str(out / f"{i + 1:02d}.wav"), "wb") as f:
        f.setparams((1, 2, SR, 0, "NONE", "")); f.writeframes((np.clip(y, -1, 1) * 32767).astype("<i2").tobytes())
(out / "lineas.json").write_text(json.dumps(lineas, ensure_ascii=False, indent=0), encoding="utf-8")
print(audio.stem, len(lineas), "líneas", round(sum(l["dur"] for l in lineas), 1), "s; coincidencia", round(sm.ratio(), 3), "| s/palabra raras:", [(i + 1, round(l["dur"] / len(l["texto"].split()), 2)) for i, l in enumerate(lineas) if not .17 < l["dur"] / len(l["texto"].split()) < .75])
