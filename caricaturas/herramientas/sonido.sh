#!/bin/bash
# Mezcla del episodio.   bash herramientas/sonido.sh EPISODIO   -> datos/mezcla_EPISODIO.wav
. ./entorno.sh; $PY $1/audio.py
