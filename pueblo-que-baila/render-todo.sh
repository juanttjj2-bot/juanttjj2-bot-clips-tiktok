#!/bin/bash
# Render completo en 12 tramos, 4 a la vez. MODS=node_modules BUNDLE=final.js TMP3=carpeta
cd "$(dirname "$0")"; N=$(python3 -c "import json;print(round(json.load(open('${EP:-tortuga}/tiempos.json'))['dur']*30))")
for i in $(seq 0 11); do echo "$(printf %02d $i) $((N*i/12)) $((N*(i+1)/12))"; done | xargs -P4 -L1 bash -c 'node render.cjs ${EP:-tortuga} $TMP3/seg/$0.mp4 video $1 $2 ${W:-810} ${H:-1440} > $TMP3/seg/$0.log 2>&1 && echo listo $0'
