#!/bin/bash
# Render final por tramos; si se corta, repetir el comando: sigue donde iba. Correrlo en segundo plano.   bash herramientas/rinde.sh EPISODIO      (ANCHO=540 para una prueba rapida)
. ./entorno.sh; E=$1; V=; [ "$(cat $E/formato)" = vertical ] && V=1; A=${ANCHO:-$([ -n "$V" ] && echo 1080 || echo 1920)}; D=trabajo/$E-tramos-$A; mkdir -p $D; export VERTICAL=$V
N=$(node motor3d/dibujar.js $E/video.js x 160 1 dur | awk '/CUADROS/ { print $2 }'); [ -n "$N" ] || { echo ERROR; exit 1; }; SUMA=$(cat $E/*.js motor3d/*.js datos/voz_$E.json elenco.json | md5sum | cut -c1-12)
[ "$(cat $D/suma 2>/dev/null)" = $SUMA ] || { rm -f $D/*.mp4; echo $SUMA > $D/suma; }; echo $N > $D/total
for ((a = 0, i = 0; a < N; a += 300, i++)); do b=$((a + 300 < N ? a + 300 : N)); o=$D/v$(printf %03d $i).mp4; [ -f $o ] && continue; RANGO=$a-$b node motor3d/dibujar.js $E/video.js $D/_t.mp4 $A 4 > $D/log$i.txt 2>&1 && ffmpeg -v error -y -i $D/_t.mp4 -c:v libx264 -preset medium -crf 21.5 -pix_fmt yuv420p $o.t.mp4 && mv $o.t.mp4 $o || { echo "FALLO el tramo $i"; tail -3 $D/log$i.txt; exit 1; }; echo "$b de $N cuadros"; done; rm -f $D/_t.mp4; echo LISTO
