#!/usr/bin/env bash
# Dibuja las partes de un video largo y las une.  unir.sh CARPETA SALIDA.mp4 [partes a redibujar…]
set -euo pipefail
C=$1; O=$2; shift 2; AQUI=$(dirname "$(realpath "$0")"); T=$(dirname "$O")/partes; mkdir -p "$T"
if [ $# = 0 ]; then set -- $(ls -d "$C"/parte-* | sed 's/.*parte-//' | sort -n); fi
for p in "$@"; do "${PYTHON:-python3}" "$AQUI/render.py" "$C/parte-$p" "$T/$p.mp4"; done
ls "$T"/*.mp4 | sort -V | sed "s|.*/|file '|; s|$|'|" > "$T/lista.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$T/lista.txt" -c copy -movflags +faststart "$O"
