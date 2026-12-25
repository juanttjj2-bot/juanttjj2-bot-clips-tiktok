#!/bin/bash
# Voces de Gemini -> tiempos.   bash herramientas/voz.sh EPISODIO audio1.wav [audio2.wav ...]
. ./entorno.sh; E=$1; shift; $PY herramientas/voz.py $E "$@"
