#!/bin/bash
# Recorta personajes con transparencia:  bash pena/capas.sh capa1 capa2 ...  ->  trabajo/mt/CAPA.png   (dos fondos distintos y se despeja la transparencia)
. ./entorno.sh; O=trabajo/mt; export O; mkdir -p $O
uno() { c=$1 f=$2; $PY pena/miniatura.py $c $f; mkdir -p $O/$c-$f; node motor3d/dibujar.js pena/_mini-$c-$f.js $O/$c-$f 1920 1 30030 2>&1 | grep -i "rror\|CONTACTO" | cut -c1-300; rm pena/_mini-$c-$f.js; }; export -f uno
for c in nada "$@"; do [ $c = nada ] && [ -f $O/nada-b/f30030.jpg ] || echo "$c a
$c b"; done | xargs -P 4 -L 1 bash -c 'uno $0 $1'
$PY - "$@" <<'P'
import numpy as np, sys
from PIL import Image
O = 'trabajo/mt/'; L = lambda n: np.asarray(Image.open(O + n + '/f30030.jpg').convert('RGB')).astype(np.float32)
A0, B0 = L('nada-a'), L('nada-b'); d = A0 - B0; dd = (d * d).sum(-1)
for c in sys.argv[1:]:
    A, B = L(c + '-a'), L(c + '-b'); t = np.clip(((A - B) * d).sum(-1) / dd, 0, 1); a = np.clip((1 - t - .22) / .70, 0, 1)[..., None]
    C = np.where(a > .02, (A - (1 - a) * A0 + B - (1 - a) * B0) / 2 / np.maximum(a, .02), 0)
    Image.fromarray(np.concatenate([np.clip(C, 0, 255), a * 255], -1).astype(np.uint8)).save(O + c + '.png')
P
