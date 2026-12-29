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

## Elenco (`reparto.js`, `reparto.py`)
Brote, Chispa, Nube, Roca, Doña Tuna, Gota, Profe Foco, Champi y Brasa. Esculpir: `python esculpir.py chispa.bin palo chispa` (igual para `nube roca tuna gota foco champi brasa`). En una escena: `const N = await actor('chispa')`, y se posa como Brote. Muestra: `../elenco/elenco.js`.

## Lugares (`escenarios.js`) y poses (`poses.js`)
`lugar('sala' | 'cuarto' | 'cocina' | 'salon' | 'pasillo' | 'fiesta' | 'futbol' | 'parque' | 'playa' | 'laboratorio' | 'azotea')` devuelve `{ E, anima(t), cam, sitios }`. `posa(N, t, x, z, giro, { sentado, pose, boca, mira })` mueve a cualquiera del elenco. Muestra: `../elenco/lugares.js` (cuadro = lugar x 100 + n).

## Contacto (`contacto.js`)
Las manos se detienen solas en la cara, el torso y los muslos; también en los muebles hechos con cajas si se pasa `M.choques = cajas(E)`. Con `pon(M, n, {...})`:
- Sentarse: `sentado: altura` (en el centro del cojín) o `asiento: { frente: V(borde de adelante), g, k }`, con k de 0 (de pie) a 1 (sentado) para animarlo.
- Cara: `I: mejilla(1)`. Punto exacto de la piel: `enPiel(N, giro, alto)`.
- Botón: `I: aprieta(1, punto)`, el punto en el mundo; la yema cae ahí. Hundir el botón y el punto a la vez.
- Taza o vaso: `I: toma(1, centro, radio, alto)`; los dedos lo rodean.
- Detector: `CHOCA.avisa = []` junta lo que aún traspasa (`mide: true` mide sin corregir). Muestra: `../contacto/prueba.js`.

## Toques (`toques.js`)
Segunda pasada al final de cada cuadro: `toques(Object.values(N), cosas, f, toma)`, con todo ya en su lugar. Compara cada mano con la malla real de los objetos y con el cuerpo de los demás, la saca y cierra los dedos hasta tocar.
- Cargar algo con las dos manos: `D: coge(-1, cosa, g), I: coge(1, cosa, g)`; `g` es el giro del personaje.
- Tocar a otro: `hombro(q, M, l)`, `brazoDe(q, M, l, g)` si es más alto, `chocala(q, punto, normal)` para el choque de palmas.
- `cosa.userData.aire = 1` si no es sólida (agua, humo). `suelta: 1` en la pose para no cerrar los dedos.
- Avisos en `CHOCA.avisa`: `traspasa`, `se enciman`, `cabezas encimadas`, `brinca`. Muestra: `../contacto/prueba2.js`. Necesita `three-mesh-bvh` junto a `three`.

## Agarre (`agarre.js`) y auditoría (`audita.js`)
`sujeta` acomoda la mano según el `agarre` de la cosa y la deja pegada a la palma; `fija: 1` es para lo clavado en el lugar (tubo del camión). `escena.mudo()` corre un cuadro sin dibujar; `herramientas/audita.sh NOMBRE [cada] [desde-hasta]` recorre el video y deja en `trabajo/audita-NOMBRE.txt` lo que se traspasa: CONTACTO (manos), CUERPO (brazos, piernas, cabeza, torso) y MANO (ángulo que un humano no puede).
