# Motor 3D (Blender desde código)
Preparar (Python 3.13): `python3 -m venv b && b/bin/pip install bpy scikit-image` y `apt-get install libegl1 libgl1 libgl1-mesa-dri`.

    b/bin/python nico.py SALIDA.png medio|cuerpo|manos ANCHO MUESTRAS [tinta]

Sin `tinta`: acabado de película (Cycles). Con `tinta`: dibujo entintado con volumen (EEVEE).
`CACHE3D` = carpeta donde se guardan las mallas; `HILOS` = núcleos por render. `formas.py` esculpe cuerpos y manos con dedos.
