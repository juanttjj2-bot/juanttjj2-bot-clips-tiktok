"""Corta los clips de un video de YouTube, los pone en vertical y les quema subtítulos.

Uso: python scripts/hacer_clips.py clips/ARCHIVO.json carpeta_salida

El JSON tiene esta forma:
{
  "url": "https://www.youtube.com/watch?v=...",
  "formato": "fondo_borroso",          # o "recorte_centro"
  "clips": [
    {"inicio": "00:12:30", "fin": "00:13:20",
     "gancho": "NO VAS A CREER LO QUE DIJO", "nombre": "clip1"}
  ]
}
"""
import json
import os
import re
import subprocess
import sys

ANCHO, ALTO = 1080, 1920
PALABRAS_POR_GRUPO = 3
FUENTE = os.environ.get("FUENTE_SUBTITULOS", "Montserrat ExtraBold")


def segundos(t: str) -> float:
    partes = [float(p) for p in t.split(":")]
    total = 0.0
    for p in partes:
        total = total * 60 + p
    return total


def ass_tiempo(s: float) -> str:
    s = max(0.0, s)
    cs = int(round(s * 100))
    return f"{cs // 360000}:{cs % 360000 // 6000:02d}:{cs % 6000 // 100:02d}.{cs % 100:02d}"


def limpiar(texto: str) -> str:
    # La fuente no tiene emojis (saldrían como cuadros), así que se quitan.
    texto = "".join(c for c in texto if ord(c) < 0x2600 and not 0xFE00 <= ord(c) <= 0xFE0F)
    return texto.replace("{", "").replace("}", "").replace("\\", "").strip()


def construir_ass(palabras: list[dict], gancho: str, duracion: float) -> str:
    """palabras: [{"inicio": s, "fin": s, "texto": str}] relativas al inicio del clip."""
    cabecera = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {ANCHO}
PlayResY: {ALTO}
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,{FUENTE},86,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,7,3,2,60,60,560,1
Style: Gancho,{FUENTE},74,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,3,18,0,8,70,70,260,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    eventos = []
    if gancho:
        fin_gancho = min(3.5, duracion)
        texto = limpiar(gancho).upper()
        eventos.append(
            f"Dialogue: 1,{ass_tiempo(0)},{ass_tiempo(fin_gancho)},Gancho,,0,0,0,,"
            f"{{\\fad(150,250)\\3c&H0000D7FF&\\c&H00000000&}}{texto}"
        )

    palabras = [p for p in palabras if limpiar(p["texto"])]
    grupos = [palabras[i:i + PALABRAS_POR_GRUPO] for i in range(0, len(palabras), PALABRAS_POR_GRUPO)]
    for g, grupo in enumerate(grupos):
        fin_grupo = grupos[g + 1][0]["inicio"] if g + 1 < len(grupos) else grupo[-1]["fin"] + 0.3
        fin_grupo = min(fin_grupo, grupo[-1]["fin"] + 0.6)
        for i, palabra in enumerate(grupo):
            inicio = palabra["inicio"]
            fin = grupo[i + 1]["inicio"] if i + 1 < len(grupo) else fin_grupo
            if fin <= inicio:
                continue
            piezas = []
            for j, otra in enumerate(grupo):
                t = limpiar(otra["texto"]).upper()
                if j == i:
                    piezas.append(f"{{\\c&H0000E5FF&\\fscx112\\fscy112}}{t}{{\\c&H00FFFFFF&\\fscx100\\fscy100}}")
                else:
                    piezas.append(t)
            eventos.append(
                f"Dialogue: 0,{ass_tiempo(inicio)},{ass_tiempo(fin)},Sub,,0,0,0,,{' '.join(piezas)}"
            )
    return cabecera + "\n".join(eventos) + "\n"


def correr(cmd: list[str]) -> None:
    print("+", " ".join(cmd), flush=True)
    subprocess.run(cmd, check=True)


def descargar_tramo(url: str, inicio: str, fin: str, destino: str) -> None:
    cmd = [
        "yt-dlp", "-f", "bv*[height<=1080]+ba/b[height<=1080]/b",
        "--download-sections", f"*{segundos(inicio):.0f}-{segundos(fin):.0f}",
        "--force-keyframes-at-cuts", "--live-from-start",
        "--merge-output-format", "mp4", "-o", destino, url,
    ]
    if os.path.exists("cookies.txt"):
        cmd[1:1] = ["--cookies", "cookies.txt"]
    correr(cmd)


def transcribir_palabras(video: str) -> list[dict]:
    from faster_whisper import WhisperModel

    modelo = os.environ.get("MODELO_WHISPER", "small")
    idioma = os.environ.get("IDIOMA", "es")
    whisper = WhisperModel(modelo, device="cpu", compute_type="int8")
    segmentos, _ = whisper.transcribe(video, language=idioma, word_timestamps=True, beam_size=5)
    palabras = []
    for seg in segmentos:
        for w in seg.words or []:
            palabras.append({"inicio": w.start, "fin": w.end, "texto": w.word})
    return palabras


def duracion_video(video: str) -> float:
    salida = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video],
        check=True, capture_output=True, text=True,
    ).stdout
    return float(salida.strip())


def renderizar(video: str, ass: str, formato: str, destino: str) -> None:
    if formato == "recorte_centro":
        filtro = f"[0:v]scale={ANCHO}:{ALTO}:force_original_aspect_ratio=increase,crop={ANCHO}:{ALTO},setsar=1[v0]"
    else:
        filtro = (
            f"[0:v]split[a][b];"
            f"[a]scale={ANCHO}:{ALTO}:force_original_aspect_ratio=increase,crop={ANCHO}:{ALTO},boxblur=25:4,eq=brightness=-0.08[fondo];"
            f"[b]scale={ANCHO}:-2[frente];"
            f"[fondo][frente]overlay=(W-w)/2:(H-h)/2-120,setsar=1[v0]"
        )
    filtro += f";[v0]ass={ass}:fontsdir=fuentes[v]"
    correr([
        "ffmpeg", "-y", "-i", video, "-filter_complex", filtro,
        "-map", "[v]", "-map", "0:a?", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
        "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "aac", "-b:a", "160k", "-ar", "48000",
        "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-movflags", "+faststart", destino,
    ])


def nombre_seguro(texto: str) -> str:
    return re.sub(r"[^A-Za-z0-9_-]+", "_", texto).strip("_") or "clip"


def main() -> None:
    config_path, salida = sys.argv[1], sys.argv[2]
    with open(config_path, encoding="utf-8") as f:
        config = json.load(f)
    os.makedirs(salida, exist_ok=True)
    os.makedirs("trabajo", exist_ok=True)
    formato = config.get("formato", "fondo_borroso")

    for n, clip in enumerate(config["clips"], start=1):
        nombre = nombre_seguro(clip.get("nombre", f"clip{n}"))
        crudo = f"trabajo/{nombre}_crudo.mp4"
        descargar_tramo(config["url"], clip["inicio"], clip["fin"], crudo)
        palabras = transcribir_palabras(crudo)
        ass_path = f"trabajo/{nombre}.ass"
        with open(ass_path, "w", encoding="utf-8") as f:
            f.write(construir_ass(palabras, clip.get("gancho", ""), duracion_video(crudo)))
        renderizar(crudo, ass_path, formato, f"{salida}/{n:02d}_{nombre}.mp4")
        with open(f"{salida}/{n:02d}_{nombre}.txt", "w", encoding="utf-8") as f:
            f.write(" ".join(p["texto"].strip() for p in palabras) + "\n")


if __name__ == "__main__":
    main()
