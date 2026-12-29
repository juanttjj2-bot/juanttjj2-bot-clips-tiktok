#!/bin/bash
# Une tramos + mezcla, nivela a -14 LUFS y verifica.   bash herramientas/final.sh EPISODIO   -> salida/EPISODIO.mp4
. ./entorno.sh; E=$1; V=; [ "$(cat $E/formato)" = vertical ] && V=1; A=${ANCHO:-$([ -n "$V" ] && echo 1080 || echo 1920)}; D=trabajo/$E-tramos-$A; O=salida/$E.mp4; N=$(cat $D/total)
ls $PWD/$D/v*.mp4 | sed "s/.*/file '&'/" > $D/l.txt; mide() { ffmpeg -hide_banner -i $1 -af ebur128=peak=true -vn -f null - 2>&1 | tail -14 | awk '/I:/ { print $2 }'; }
G=0; for k in 1 2 3; do ffmpeg -v error -y -i datos/mezcla_$E.wav -af "aresample=176400,volume=${G}dB,alimiter=limit=0.70:attack=2:level=false,aresample=44100" -ar 44100 $D/m.wav; I=$(mide $D/m.wav); G=$(awk "BEGIN { print $G + (-14 - ($I)) }"); awk "BEGIN { exit !(($I) > -14.4 && ($I) < -13.6) }" && break; done
ffmpeg -v error -y -f concat -safe 0 -i $D/l.txt -i $D/m.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 44100 -movflags +faststart $O
ffprobe -v error -count_packets -show_entries stream=codec_name,pix_fmt,width,height,r_frame_rate,nb_read_packets,duration -of csv=p=0 $O; echo "cuadros esperados: $N"; ls -lh $O | awk '{ print $5, $9 }'
ffmpeg -hide_banner -i $O -af ebur128=peak=true -vf blackdetect=d=0.1,freezedetect=n=0.0005:d=0.6 -f null - 2>&1 | tr -s ' ' | awk '!v[$0]++' | grep -oE 'rror.*|black_start.*|freeze_start.*|^ *I: +-[0-9.]+ LUFS|Peak: +-?[0-9.]+ dBFS' | tail -8; grep -hE 'CONTACTO|rror|PALABRA' $D/log*.txt | sort -u | head
