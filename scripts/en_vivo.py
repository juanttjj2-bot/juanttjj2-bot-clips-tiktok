"""Graba un en vivo de YouTube por tramos, transcribe cada tramo y corta clips de la grabación.

- Graba video (hasta 720p) en tramos y, al terminar cada uno, agrega su transcripción a
  transcripciones/<id>_envivo.txt con tiempos contados desde el inicio del en vivo, y la sube.
- Cada cierto tiempo baja el repositorio y busca archivos clips/<id>_*.json nuevos. Corta esos
  clips de la grabación (no de YouTube, que no deja bajar trozos de en vivos muy largos), los
  pone en vertical con subtítulos y los publica como release "clips-<nombre del json>".

Uso: python scripts/en_vivo.py URL [minutos_por_tramo] [modelo] [idioma]
"""
import glob
import json
import os
import subprocess
import sys
import time

from faster_whisper import WhisperModel

sys.path.insert(0, os.path.dirname(__file__))
import hacer_clips as hc  # noqa: E402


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
        subprocess.run(["git", "rebase", "--abort"], stderr=subprocess.DEVNULL)  # no quedar trabado en un conflicto
        time.sleep(5)
    print("No se pudo subir al repositorio", flush=True)


def duracion(archivo: str) -> float:
    return hc.duracion_video(archivo)


def release_existe(tag: str) -> bool:
    return subprocess.run(["gh", "release", "view", tag], capture_output=True).returncode == 0


class Grabacion:
    def __init__(self, desfase: float):
        self.desfase = desfase
        self.inicios: dict[int, float] = {}  # tramo -> segundo del en vivo en que empieza
        self.fines: dict[int, float] = {}

    def registrar(self, n: int, archivo: str) -> None:
        inicio = self.fines.get(n - 1, self.desfase + 0.0) if n > 0 else self.desfase
        self.inicios[n] = inicio
        self.fines[n] = inicio + duracion(archivo)

    def extraer(self, inicio: float, fin: float, destino: str) -> bool:
        tramos = [n for n in sorted(self.inicios) if self.fines[n] > inicio and self.inicios[n] < fin]
        if not tramos or self.inicios[tramos[0]] > inicio + 1 or self.fines[tramos[-1]] < fin - 1:
            return False
        lista = "trabajo/lista.txt"
        with open(lista, "w") as f:
            for n in tramos:
                f.write(f"file '../tramos/t{n:03d}.ts'\n")
        desde = inicio - self.inicios[tramos[0]]
        hc.correr([
            "ffmpeg", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", lista,
            "-ss", f"{desde:.2f}", "-t", f"{fin - inicio:.2f}",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-c:a", "aac", "-b:a", "160k", destino,
        ])
        return True


def hacer_lote(config_path: str, grabacion: Grabacion) -> bool:
    """Devuelve True si el lote quedó terminado (hecho o imposible), False si hay que esperar."""
    with open(config_path, encoding="utf-8") as f:
        config = json.load(f)
    nombre_lote = os.path.splitext(os.path.basename(config_path))[0]
    tag = f"clips-{nombre_lote}"
    if release_existe(tag):
        return True
    fin_grabado = max(grabacion.fines.values(), default=0)
    if any(hc.segundos(c["fin"]) > fin_grabado for c in config["clips"]):
        return False  # todavía no se grabó todo

    salida = f"salida/{nombre_lote}"
    os.makedirs(salida, exist_ok=True)
    formato = config.get("formato", "fondo_borroso")
    hechos, fallidos = [], []
    for n, clip in enumerate(config["clips"], start=1):
        nombre = hc.nombre_seguro(clip.get("nombre", f"clip{n}"))
        crudo = f"trabajo/{nombre}_crudo.mp4"
        if not grabacion.extraer(hc.segundos(clip["inicio"]), hc.segundos(clip["fin"]), crudo):
            fallidos.append(f"{nombre} ({clip['inicio']}-{clip['fin']}): fuera de lo grabado")
            continue
        palabras = hc.transcribir_palabras(crudo)
        ass_path = f"trabajo/{nombre}.ass"
        with open(ass_path, "w", encoding="utf-8") as f:
            f.write(hc.construir_ass(palabras, clip.get("gancho", ""), duracion(crudo)))
        final = f"{salida}/{n:02d}_{nombre}.mp4"
        hc.renderizar(crudo, ass_path, formato, final)
        hechos.append(final)
        os.remove(crudo)

    notas = f"Clips de {config_path}"
    if fallidos:
        notas += "\n\nNo se pudieron hacer:\n- " + "\n- ".join(fallidos)
    if hechos:
        subprocess.run(["gh", "release", "create", tag, *hechos, "--title", f"Clips {nombre_lote}",
                        "--notes", notas], check=True)
    print(notas, flush=True)
    return True


def main() -> None:
    url = sys.argv[1]
    minutos = int(sys.argv[2]) if len(sys.argv) > 2 else 15
    modelo = sys.argv[3] if len(sys.argv) > 3 else "small"
    idioma = sys.argv[4] if len(sys.argv) > 4 else "es"
    largo = minutos * 60

    datos = ytdlp("--print", "%(id)s\n%(release_timestamp)s\n%(is_live)s\n%(title)s", "--skip-download", url).split("\n")
    vid, inicio_vivo, en_vivo, titulo = datos[0], datos[1], datos[2], datos[3]
    if en_vivo != "True":
        print("El video no está en vivo ahora; usa el flujo 1 - Transcribir en vivo.", flush=True)
        sys.exit(1)
    hls = ytdlp("-f", "b[height<=720]/b", "-g", url).split("\n")[0]

    for carpeta in ("tramos", "transcripciones", "trabajo", "salida", "clips"):
        os.makedirs(carpeta, exist_ok=True)
    salida_txt = f"transcripciones/{vid}_envivo.txt"
    if not os.path.exists(salida_txt):
        with open(salida_txt, "w", encoding="utf-8") as f:
            f.write(f"# Título: {titulo}\n# URL: {url}\n# Tiempos contados desde el inicio del en vivo\n")

    inicio_grabacion = time.time()
    desfase = inicio_grabacion - float(inicio_vivo) if inicio_vivo not in ("", "NA", "None") else 0.0
    print(f"Grabando desde {hms(desfase)} del en vivo, tramos de {minutos} min", flush=True)
    with open(salida_txt, "a", encoding="utf-8") as f:
        f.write(f"\n# Nueva grabación con video desde {hms(desfase)}\n")

    grabador = subprocess.Popen([
        "ffmpeg", "-loglevel", "error", "-i", hls, "-map", "0:v:0", "-map", "0:a:0", "-c", "copy",
        "-f", "segment", "-segment_time", str(largo), "-reset_timestamps", "1", "tramos/t%03d.ts",
    ])
    whisper = WhisperModel(modelo, device="cpu", compute_type="int8")
    grabacion = Grabacion(desfase)
    transcritos: set[int] = set()
    lotes_terminados: set[str] = set()

    while True:
        archivos = sorted(glob.glob("tramos/t*.ts"))
        terminado = grabador.poll() is not None
        listos = archivos if terminado else archivos[:-1]
        for archivo in listos:
            n = int(os.path.basename(archivo)[1:4])
            if n in transcritos:
                continue
            grabacion.registrar(n, archivo)
            wav = f"trabajo/t{n:03d}.wav"
            hc.correr(["ffmpeg", "-loglevel", "error", "-y", "-i", archivo, "-vn", "-ac", "1", "-ar", "16000", wav])
            base = grabacion.inicios[n]
            segmentos, _ = whisper.transcribe(wav, language=idioma, vad_filter=True, beam_size=1)
            lineas = [f"\n## Tramo {n + 1} ({hms(base)} a {hms(grabacion.fines[n])})\n"]
            for seg in segmentos:
                lineas.append(f"[{hms(base + seg.start)}-{hms(base + seg.end)}] {seg.text.strip()}\n")
            with open(salida_txt, "a", encoding="utf-8") as f:
                f.writelines(lineas)
            print("".join(lineas), flush=True)
            os.remove(wav)
            transcritos.add(n)
            git_subir(salida_txt, f"Tramo {n + 1} del en vivo {vid}")

        if subprocess.run(["git", "pull", "--rebase", "-q"]).returncode != 0:
            subprocess.run(["git", "rebase", "--abort"], stderr=subprocess.DEVNULL)
        for config_path in sorted(glob.glob(f"clips/{vid}_*.json")):
            if config_path in lotes_terminados:
                continue
            try:
                if hacer_lote(config_path, grabacion):
                    lotes_terminados.add(config_path)
            except Exception as e:  # un lote con error no debe parar la grabación
                print(f"Error en {config_path}: {e}", flush=True)
                lotes_terminados.add(config_path)

        if terminado and all(int(os.path.basename(a)[1:4]) in transcritos for a in glob.glob("tramos/t*.ts")):
            print("El en vivo terminó o se cortó la grabación.", flush=True)
            break
        time.sleep(30)


if __name__ == "__main__":
    main()
