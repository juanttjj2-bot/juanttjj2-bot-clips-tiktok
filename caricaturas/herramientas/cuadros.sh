#!/bin/bash
# Hojas de cuadros para mirar.   bash herramientas/cuadros.sh EPISODIO [pico|tomas|cada15|12,40,88] [columnas=6] [ancho de celda=320]   -> trabajo/EPISODIO-hoja-N.jpg
. ./entorno.sh; E=$1; D=trabajo/$E-cuadros; rm -rf $D trabajo/$E-hoja-*.jpg; mkdir -p $D; V=; [ "$(cat $E/formato)" = vertical ] && V=1
VERTICAL=$V node motor3d/dibujar.js $E/video.js $D ${ANCHO:-$([ -n "$V" ] && echo 540 || echo 960)} 4 ${2:-pico} | grep -vE '^[0-9]+ [0-9]+ ms' | sort -u | cut -c1-400
$PY herramientas/hoja.py $D trabajo/$E-hoja-%d.jpg ${3:-6} ${4:-320} 24
