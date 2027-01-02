#!/bin/bash
# previo.sh: 5 cuadros por segundo de todo el video, chiquito, para revisar movimiento
set -e; cd "$(dirname "$0")"; export MODS=${MODS:?} BUNDLE=${TMP3:?}/b.js; NODE_PATH=$MODS $MODS/.bin/esbuild ${EP:-tortuga}/pagina.js --bundle --minify --log-level=warning --outfile=$BUNDLE
L=$(python3 -c "print(','.join(f'{i/5+.03:.2f}' for i in range(int(${1:-0}*5),int(${2:-97.7}*5))))"); mkdir -p $TMP3/prev; rm -f $TMP3/prev/f*.jpg
for k in 0 1 2 3; do PARTE=$k/4 timeout 170 node render.cjs ${EP:-tortuga} $TMP3/prev fotos $L .6 360 640 >$TMP3/prev$k.log & done; wait
