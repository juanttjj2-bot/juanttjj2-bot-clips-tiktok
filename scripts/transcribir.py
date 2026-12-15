"""Transcribe un audio y guarda un texto con marcas de tiempo, para elegir los clips.

Uso: python scripts/transcribir.py AUDIO SALIDA.txt [modelo] [idioma]
"""
import sys

from faster_whisper import WhisperModel


def hms(segundos: float) -> str:
    s = int(segundos)
    return f"{s // 3600:02d}:{s % 3600 // 60:02d}:{s % 60:02d}"


def main() -> None:
    audio, salida = sys.argv[1], sys.argv[2]
    modelo = sys.argv[3] if len(sys.argv) > 3 else "small"
    idioma = sys.argv[4] if len(sys.argv) > 4 else "es"

    whisper = WhisperModel(modelo, device="cpu", compute_type="int8")
    segmentos, info = whisper.transcribe(audio, language=idioma, vad_filter=True, beam_size=1)

    with open(salida, "w", encoding="utf-8") as f:
        f.write(f"# Duración: {hms(info.duration)}\n")
        for seg in segmentos:
            linea = f"[{hms(seg.start)}-{hms(seg.end)}] {seg.text.strip()}\n"
            f.write(linea)
            f.flush()
            print(linea, end="")


if __name__ == "__main__":
    main()
