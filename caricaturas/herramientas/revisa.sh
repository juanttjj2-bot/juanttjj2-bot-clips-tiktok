#!/bin/bash
# Revision de TODO el video en chico: ritmo, manos que traspasan o brincan, cabezas encimadas, errores y congelados.   bash herramientas/revisa.sh EPISODIO [desde-hasta en cuadros]
. ./entorno.sh; E=$1; V=; [ "$(cat $E/formato)" = vertical ] && V=1; [ -n "$2" ] && export RANGO=$2; O=trabajo/$E-revisa${2:+-$2}
VERTICAL=$V node motor3d/dibujar.js $E/video.js $O.mp4 $([ -n "$V" ] && echo 160 || echo 288) 4 > $O.log 2>&1
echo "== avisos (nada debajo = limpio)"; grep -vE '^total' $O.log | sort -u | sed -E 's/^(CONTACTO) ([0-9]+) (.*) [0-9.]+ cm/\1 \3 | \2/' | awk -F'|' '{ if (NF > 1) { n[$1]++; if (!($1 in a)) a[$1] = $2; z[$1] = $2 } else print } END { for (k in n) print k, n[k], "cuadros, de", a[k], "a", z[k] }' | cut -c1-300
ffmpeg -hide_banner -i $O.mp4 -vf blackdetect=d=0.1,freezedetect=n=0.0005:d=0.6 -an -f null - 2>&1 | grep -oE 'rror.*|black_start.*|freeze_start.*'; echo "== $O.mp4"
