#!/bin/bash
# Prepara la carpeta de trabajo.   bash instalar.sh CARPETA      (tarda unos minutos; se puede repetir: sigue donde se quedo)
set -e; ORI=$(cd "$(dirname "$0")/.." && pwd); W=${1:-$PWD/videos}; mkdir -p "$W"; W=$(cd "$W" && pwd)
[ "$ORI" = "$W" ] || cp -r --update=none "$ORI/." "$W/"; cd "$W"; mkdir -p datos/cortes trabajo salida
falta() { command -v $1 >/dev/null || { echo "FALTA $1: instalarlo (apt-get install -y $2) y repetir"; exit 1; }; }; falta node nodejs; falta npm npm; falta ffmpeg ffmpeg; falta python3 python3
echo '1/5 Python'; [ -x .py/bin/python ] || python3 -m venv .py; .py/bin/python -c 'import numpy, scipy, skimage, PIL, faster_whisper' 2>/dev/null || .py/bin/pip install -q numpy scipy scikit-image pillow faster-whisper
echo '2/5 Motor 3D'; mkdir -p nodo; [ -d nodo/node_modules/three-mesh-bvh ] || (cd nodo && npm init -y >/dev/null && npm i --silent three@0.170 esbuild three-mesh-bvh@0.10)
echo '3/5 Navegador'; NAV=
if ! node -e "require('playwright').chromium.launch().then(b=>b.close())" 2>/dev/null; then
  [ -d nodo/node_modules/playwright ] || (cd nodo && npm i --silent playwright); for c in "" /opt/pw-browsers/chromium $(command -v chromium google-chrome chromium-browser || true); do if CHROMIUM=$c NODE_PATH=$W/nodo/node_modules node -e "require('playwright').chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']}).then(b=>b.close())" 2>/dev/null; then NAV=${c:-propio}; break; fi; done
  [ -n "$NAV" ] || { (cd nodo && npx playwright install --with-deps chromium) && NAV=propio; }; [ "$NAV" = propio ] && NAV=; fi
echo '4/5 Oido (whisper small, 480 MB)'; mkdir -p modelo; for f in config.json tokenizer.json vocabulary.txt model.bin; do [ -f modelo/$f ] || (curl -fsSL -C - --retry 3 -o modelo/$f.t https://huggingface.co/Systran/faster-whisper-small/resolve/main/$f && mv modelo/$f.t modelo/$f) & done; wait
[ -f modelo/model.bin ] || echo 'AVISO: no se pudo bajar el modelo. Permitir huggingface.co y *.hf.co en la red del entorno y repetir; hace falta solo al recibir las voces.'
cat > entorno.sh <<E
export TRES=$W/nodo/node_modules NODE_PATH=\$(npm root -g):$W/nodo/node_modules DATOS=$W/datos MODELO=$W/modelo LETRA=$W/fuentes/Montserrat-Black.otf PY=$W/.py/bin/python PYTHONPATH=$W/herramientas PYTHONDONTWRITEBYTECODE=1 CHROMIUM=$NAV
cd $W
E
. ./entorno.sh; echo '5/5 Personajes'; PROPIOS=$($PY -c "import sys; sys.path.insert(0, 'motor3d'); from propios import MOLDES; print(*MOLDES)")
escul() { [ -f datos/$1.bin ] || { $PY motor3d/esculpir.py datos/$1.t $([ $1 = vale ] && echo largo || echo palo $1) | tail -1 && mv datos/$1.t datos/$1.bin; }; }; export -f escul
echo brote foco tuna vale brasa chispa nube roca gota champi $PROPIOS | xargs -n1 -P2 bash -c 'escul $0'
echo "LISTO en $W"
