#!/bin/bash
# Esculpe un personaje de motor3d/propios.py + propios.js y saca su ficha de 8 cuadros.   bash herramientas/personaje.sh NOMBRE   -> trabajo/ficha-NOMBRE.jpg
. ./entorno.sh; $PY motor3d/esculpir.py datos/$1.bin palo $1 | tail -1; D=trabajo/ficha-$1; rm -rf $D; mkdir -p $D
PROTA=$1 VERTICAL=1 node motor3d/dibujar.js motor3d/ficha.js $D 540 3 0,1,2,3,4,5,6,7 | grep -v ' ms'; $PY herramientas/hoja.py $D trabajo/ficha-$1.jpg 4 480
