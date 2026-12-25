#!/bin/bash
# Guarda el paquete con el personaje, las voces y los episodios nuevos, para llevarlo a otra conversacion.   bash herramientas/empaca.sh   -> salida/videos-que-pasaria-si.zip
. ./entorno.sh; P=$PWD; T=$(mktemp -d); mkdir $T/videos-que-pasaria-si; tar -c --exclude=./.py --exclude=./nodo --exclude=./modelo --exclude=./trabajo --exclude=./salida --exclude=./entorno.sh --exclude='*.bin' --exclude=./datos/cortes --exclude='./datos/*.wav' --exclude='__pycache__' --exclude=./.git . | tar -x -C $T/videos-que-pasaria-si; $PY - $T $P/salida/videos-que-pasaria-si.zip <<'E'
import sys, shutil; shutil.make_archive(sys.argv[2][:-4], 'zip', sys.argv[1])
E
rm -r $T; ls -lh salida/videos-que-pasaria-si.zip | awk '{ print $5, $9 }'
