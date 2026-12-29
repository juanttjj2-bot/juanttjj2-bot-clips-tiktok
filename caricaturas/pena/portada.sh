#!/bin/bash
# Portada completa:  bash pena/portada.sh [capas]  ->  salida/pena-miniatura.jpg     (con "nada" basta una vez)
. ./entorno.sh; O=trabajo/mt; mkdir -p $O
for c in ${@:-nada brote ana ninos}; do for f in a b; do ( $PY pena/miniatura.py $c $f; mkdir -p $O/$c-$f; node motor3d/dibujar.js pena/_mini-$c-$f.js $O/$c-$f 1920 1 30030 2>&1 | grep -i "rror\|CONTACTO" | cut -c1-300; rm pena/_mini-$c-$f.js ) & done; wait; done
$PY - <<'P'
import numpy as np, os
from PIL import Image
O = 'trabajo/mt/'; L = lambda n: np.asarray(Image.open(O + n + '/f30030.jpg').convert('RGB')).astype(np.float32)
A0, B0 = L('nada-a'), L('nada-b'); d = A0 - B0; dd = (d * d).sum(-1)
for c in ('brote', 'ana', 'ninos'):
    if not os.path.exists(O + c + '-a/f30030.jpg'): continue
    A, B = L(c + '-a'), L(c + '-b'); t = np.clip(((A - B) * d).sum(-1) / dd, 0, 1); a = np.clip((1 - t - .22) / .70, 0, 1)[..., None]
    C = np.where(a > .02, (A - (1 - a) * A0 + B - (1 - a) * B0) / 2 / np.maximum(a, .02), 0)
    Image.fromarray(np.concatenate([np.clip(C, 0, 255), a * 255], -1).astype(np.uint8)).save(O + c + '.png')
P
sed "s#LETRA#$LETRA#" pena/portada.html > pena/_portada.html; node -e "
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']}),p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:2});await p.goto('file://$PWD/pena/_portada.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);await p.screenshot({path:'$O/portada.png'});await b.close()})()"
rm pena/_portada.html
$PY -c "
from PIL import Image
i=Image.open('$O/portada.png').convert('RGB').resize((1920,1080),Image.LANCZOS); i.save('salida/pena-miniatura.jpg',quality=92)"
