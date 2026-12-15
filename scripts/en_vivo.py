"""Graba el audio de un en vivo de YouTube por tramos y transcribe cada tramo mientras sigue la transmisión.

Cada tramo terminado se agrega a transcripciones/<id>_envivo.txt con tiempos contados desde el
inicio del en vivo (los mismos que usa hacer_clips.py) y se sube al repositorio.

Uso: python scripts/en_vivo.py URL [minutos_por_tramo] [modelo] [idioma]
"""
import glob
import os
import subprocess
import sys
import time

from faster_whisper import WhisperModel


def hms(segundos: float) -> str:
    s = int(max(0, segundos))
    return f"{s // 3600:02d}:{s % 3600 // 60:02d}:{s % 60:02d}"


def ytdlp(*args: str) -> str:
    cmd = ["yt-dlp"]
    if os.path.exists("cookies.txt"):
        cmd += ["--cookies", "cookies.txt"]
    cmd += list(args)
    return subprocess.run(cmd, check=True, capture_output=True, text=True).stdout.strip()


def git_subir(ruta: str, mensaje: str) -> None:
    subprocess.run(["git", "add", ruta], check=True)
    if subprocess.run(["git", "diff", "--cached", "--quiet"]).returncode == 0:
        return
    subprocess.run(["git", "commit", "-q", "-m", mensaje], check=True)
    for _ in range(4):
        if subprocess.run(["git", "pull", "--rebase", "-q"]).returncode == 0 and \
                subprocess.run(["git", "push", "-q"]).returncode == 0:
            return
        time.sleep(5)
    print("No se pudo subir la transcripción", flush=True)


def main() -> None:
    url = sys.argv[1]
    minutos = int(sys.argv[2]) if len(sys.argv) > 2 else 20
    modelo = sys.argv[3] if len(sys.argv) > 3 else "small"
    idioma = sys.argv[4] if len(sys.argv) > 4 else "es"
    largo = minutos * 60

    datos = ytdlp("--print", "%(id)s\n%(release_timestamp)s\n%(is_live)s\n%(title)s", "--skip-download", url).split("\n")
    vid, inicio_vivo, en_vivo, titulo = datos[0], datos[1], datos[2], datos[3]
    if en_vivo != "True":
        print("El video no está en vivo ahora; usa el flujo 1 - Transcribir en vivo.", flush=True)
        sys.exit(1)
    hls = ytdlp("-f", "worst", "-g", url).split("\n")[0]

    os.makedirs("tramos", exist_ok=True)
    os.makedirs("transcripciones", exist_ok=True)
    salida = f"transcripciones/{vid}_envivo.txt"
    if not os.path.exists(salida):
        with open(salida, "w", encoding="utf-8") as f:
            f.write(f"# Título: {titulo}\n# URL: {url}\n# Tiempos contados desde el inicio del en vivo\n")

    inicio_grabacion = time.time()
    desfase = inicio_grabacion - float(inicio_vivo) if inicio_vivo not in ("", "NA", "None") else 0.0
    print(f"Grabando desde el minuto {hms(desfase)} del en vivo, tramos de {minutos} min", flush=True)

    grabador = subprocess.Popen([
        "ffmpeg", "-loglevel", "error", "-i", hls, "-vn", "-ac", "1", "-ar", "16000",
        "-f", "segment", "-segment_time", str(largo), "-reset_timestamps", "1", "tramos/t%03d.wav",
    ])
    whisper = WhisperModel(modelo, device="cpu", compute_type="int8")

    while True:
        archivos = sorted(glob.glob("tramos/t*.wav"))
        terminado = grabador.poll() is not None
        listos = archivos if terminado else archivos[:-1]
        for archivo in listos:
            n = int(os.path.basename(archivo)[1:4])
            base = desfase + n * largo
            segmentos, _ = whisper.transcribe(archivo, language=idioma, vad_filter=True, beam_size=1)
            lineas = [f"\n## Tramo {n + 1} (desde {hms(base)})\n"]
            for seg in segmentos:
                lineas.append(f"[{hms(base + seg.start)}-{hms(base + seg.end)}] {seg.text.strip()}\n")
            with open(salida, "a", encoding="utf-8") as f:
                f.writelines(lineas)
            print("".join(lineas), flush=True)
            git_subir(salida, f"Tramo {n + 1} del en vivo {vid}")
            os.remove(archivo)
        if terminado and not glob.glob("tramos/t*.wav"):
            print("El en vivo terminó o se cortó la grabación.", flush=True)
            break
        time.sleep(30)


if __name__ == "__main__":
    main()
