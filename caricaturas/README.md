# Caricaturas

Videos verticales 2D dibujados solo con código. Cada episodio es una carpeta con `guion.json` (líneas, duraciones y efectos) y `escena.js` (actuación y cámara).

    cd caricaturas/motor && npm install && cd ../..      # una vez; también hacen falta ffmpeg y numpy
    python caricaturas/motor/render.py caricaturas/cabeza-mentirosa salida/cabeza-mentirosa.mp4
    python caricaturas/motor/render.py caricaturas/cabeza-mentirosa salida/hoja.jpg --muestra 35

Voces: `motor/cortar_voces.py` (necesita `faster-whisper`) corta los audios por línea y comprueba el texto. Cada episodio las guarda en `voz/01.mp3`… con `voz/palabras.json`; los tiempos, subtítulos y bocas se ajustan solos.

Mundo: `motor/motor.js` tiene el elenco (`ELENCO`), `dePie` y `camina`; `motor/mundo.js`, los escenarios (aula, frente, pasillo, calle, patio, cuarto). La boca solo se abre con `boca`, en la línea propia de cada personaje. Las grabaciones de `recursos/sfx-*.mp3` y `recursos/musica-*.mp3` reemplazan solas a los sonidos sintéticos.

Video largo (`largo-detener-el-tiempo/`): cada `parte-N` se renderiza por separado, en 16:9 (`"formato"` en su guion.json). Estado: parte 1 animada; de la 2 a la 7 ya tienen las voces cortadas.

Video completo: `caricaturas/motor/unir.sh caricaturas/largo-detener-el-tiempo salida/video-completo.mp4` dibuja las 7 partes y las une; con números al final solo redibuja esas partes. `comun.js` tiene lo que comparten las partes 2 a 7 y `motor/mundo2.js` la cafetería, el salón de música, la biblioteca y el viaje.
