#!/bin/bash
# correr.sh fotos LISTA|todas [fraccion]  -> 4 procesos en paralelo
set -e; cd "$(dirname "$0")"; export MODS=${MODS:?} BUNDLE=${TMP3:?}/b.js
NODE_PATH=$MODS $MODS/.bin/esbuild ${EP:-tortuga}/pagina.js --bundle --minify --log-level=warning --outfile=$BUNDLE
mkdir -p $TMP3/fotos; rm -f $TMP3/fotos/f*.jpg
for k in 0 1 2 3; do PARTE=$k/4 timeout 115 node render.cjs ${EP:-tortuga} $TMP3/fotos fotos "$1" "$2" & done; wait
