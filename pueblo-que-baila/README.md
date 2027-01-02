# El pueblo que baila

Videos verticales en 3D hechos con código (Three.js en Chromium sin tarjeta gráfica). Muñecos de bloques con ropa tejida, pueblo de colores y un coro bailado.

- `base.js`: texturas, materiales, efectos y la onda que hace brincar el piso.
- `gente.js`: muñecos, caras, poses y bailes. El reparto fijo está en `REPARTO`.
- `mundo.js`: plaza, alberca, cuarto, sótano, la tortuga Tomasa, río, frontera, mar y Japón.
- `tortuga/`: episodio 1. `linea.py` (voz y tiempos), `escenas.js` (tomas), `pagina.js` (subtítulos y color), `sonido.py` (efectos y mezcla).

- `bloque.js`: muñecos clásicos de bloques (cara plana, ropa impresa, pelo en 3D), torres de ladrillos en la cabeza y rótulos.
- `ladrillo/`: episodio 2, «En este pueblo cada mentira te pone un ladrillo en la cabeza». `lugares.js` (avenida, casa de ladrillos y cuartos), más los mismos archivos que el episodio 1.
- `globo/`: episodio 3, «En este pueblo el que se enoja se infla y sale volando». Usa los lugares de `ladrillo/` y agrega la casa sin techo, el salón y la nube del abuelo.
- `prueba.js`: imágenes de prueba del estilo de bloques.

## Uso

Los guiones `correr.sh`, `previo.sh` y `render-todo.sh` usan el episodio de la variable `EP` (`tortuga` si no se indica; `EP=ladrillo` para el segundo, `EP=globo` para el tercero).

Dependencias: `npm i three esbuild @fontsource/open-sans`, Playwright con Chromium, ffmpeg y numpy.

```bash
export MODS=/ruta/node_modules TMP3=/ruta/temporal
python3 tortuga/linea.py CARPETA_VOCES tortuga     # n.wav, ab.wav, pa.wav, sa.wav
./correr.sh 1.0,4.5,12.5                           # cuadros sueltos
./previo.sh                                        # todo el video en chico, 5 cuadros por segundo
BUNDLE=$TMP3/b.js ./render-todo.sh                 # tramos finales
python3 tortuga/sonido.py tortuga CANCION.wav FONDO.wav $TMP3
```

La canción, las voces y el video terminado no se guardan aquí.
