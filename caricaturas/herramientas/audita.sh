#!/bin/bash
# Revisa SIN dibujar que nada se traspase: manos, cosas cargadas, muebles y cuerpos.   bash herramientas/audita.sh EPISODIO [cada=6] [desde-hasta en cuadros]   -> trabajo/audita-EPISODIO.txt
. ./entorno.sh; E=$1; K=${2:-6}; for p in 0 1 2 3; do AUDITA=$p/4 CADA=$K TRAMO=$3 node motor3d/audita.js $E/video.js > trabajo/_au$p.txt 2>&1 & done; wait
cat trabajo/_au?.txt | sort -k2 -n > trabajo/audita-$E.txt; rm trabajo/_au?.txt; grep -c "CONTACTO\|MANO\|CUERPO" trabajo/audita-$E.txt
