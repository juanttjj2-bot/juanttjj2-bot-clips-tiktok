#!/bin/bash
# Episodio nuevo desde la plantilla.   bash herramientas/nuevo.sh NOMBRE vertical|horizontal      (NOMBRE en minusculas, sin espacios ni acentos)
set -e; . ./entorno.sh; [ -e "$1" ] && { echo "ya existe $1"; exit 1; }; cp -r plantilla "$1"; echo "${2:-vertical}" > "$1/formato"; sed -i "s/voz: 'plantilla'/voz: '$1'/" "$1/video.js"; echo "listo: $1 (${2:-vertical})"
