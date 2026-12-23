# Motor 3D con acabado de tinta
- `esculpir.py SALIDA.bin [largo]`: esculpe el personaje (manos con 15 articulaciones cada una) con esqueleto y pesos. `largo` = pelo largo (Vale).
- `motor3d.js`: three.js con linea de tinta, sombra de comic, cara dibujada, brazos por destino, desenfoque de lente y brillo.
- `ciudad.js`: ciudad al anochecer, azoteas, fiesta, luces.
- `dibujar.js ESCENA.js SALIDA.mp4|carpeta ANCHO [procesos] [cuadros]`: dibuja con Chromium, sin tarjeta grafica (1080p: unos 1,6 cuadros por segundo con 4 procesos).
- `voz_prueba.py`: voces provisionales (Kokoro).

Preparar: `pip install numpy scikit-image` ; `npm i three@0.170 esbuild` ; variables `TRES` (node_modules), `DATOS` (carpeta con nico.bin, vale.bin, voz.json) y `LETRA` (Montserrat-Black.otf).
Prueba: `../mentiras/prueba.js` y `../mentiras/audio_prueba.py`.
