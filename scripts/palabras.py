"""Marca de tiempo por palabra de una voz en off (para subtítulos karaoke).

Uso: python scripts/palabras.py VOZ.mp3 SALIDA.json [TEXTO_GUIA.txt]
"""
import json
import sys

from faster_whisper import WhisperModel

audio, salida = sys.argv[1], sys.argv[2]
guia = open(sys.argv[3], encoding="utf-8").read()[:800] if len(sys.argv) > 3 else None
m = WhisperModel("small", device="cpu", compute_type="int8")
segs, _ = m.transcribe(audio, language="es", word_timestamps=True, initial_prompt=guia, beam_size=5)
palabras = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for s in segs for w in s.words]
json.dump(palabras, open(salida, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(len(palabras), "palabras")
