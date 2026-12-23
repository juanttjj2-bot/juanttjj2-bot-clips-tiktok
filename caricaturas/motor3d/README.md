# Motor 3D con acabado de tinta
- `esculpir.py SALIDA.bin [largo]`: esculpe el personaje (manos con 15 articulaciones cada una) con esqueleto y pesos. `largo` = pelo largo (Vale), `palo` = Brote, el palito verde (paleta `BROTE`).
- `motor3d.js`: three.js con linea de tinta, sombra de comic, cara dibujada, brazos por destino, desenfoque de lente y brillo.
- `ciudad.js`: ciudad al anochecer, azoteas, fiesta, luces.
- `dibujar.js ESCENA.js SALIDA.mp4|carpeta ANCHO [procesos] [cuadros]`: dibuja con Chromium, sin tarjeta grafica (1080p: unos 1,6 cuadros por segundo con 4 procesos).
- `voz_prueba.py`: voces provisionales (Kokoro).

Preparar: `pip install numpy scikit-image` ; `npm i three@0.170 esbuild` ; variables `TRES` (node_modules), `DATOS` (carpeta con nico.bin, vale.bin, voz.json) y `LETRA` (Montserrat-Black.otf).
Prueba: `../mentiras/prueba.js` y `../mentiras/audio_prueba.py`.
Vertical 9:16: `VERTICAL=1` delante de `node dibujar.js` (el ancho es el lado corto). Si la escena define `encima(x, f, W, H)`, se pinta encima (letras).
`dibuja(..., { sombras: [grupo] })`: el personaje da sombra en el fondo aunque se dibuje en su propia capa nitida.
Prueba de Brote: `../gravedad/prueba.js`, `voces_prueba.py`, `audio_prueba.py`; voces finales del minuto completo: `../gravedad/COMANDO-VOCES.txt`.
Una sola toma: `RANGO=240-300` delante de `node dibujar.js` (cuadros, el final no se incluye). Video completo: `../gravedad/video.js` (voces cortadas con `cortar.py` y `guion.py`, sonido con `audio.py`).
