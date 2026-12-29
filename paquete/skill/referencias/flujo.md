# De la pregunta al video

## 1. Tema
Buscar preguntas **desafiantes**: que obliguen a pensar, con consecuencias en cadena y una respuesta que sorprenda. Ciencia dura (física, cuerpo, espacio, mar), sociedad y dinero, mente y memoria, tecnología, tiempo, dilemas. Una buena pregunta cumple tres cosas: se entiende en 3 segundos, la respuesta contradice lo que uno cree y hay datos reales para contestarla. Si la persona pide temas, dar de 5 a 8 con la respuesta sorprendente en una línea y marcar el recomendado; si se puede, revisar qué ha funcionado en YouTube y TikTok.

## 2. Datos antes del guion
Llenar `EPISODIO/DATOS.md`: cada dato con institución o persona, año y enlace **abierto y leído**. Preferir estudios, universidades, NASA, NOAA, OMS, INEGI. Si dos fuentes no coinciden, usar el rango o decirlo. Los cálculos propios se marcan y se hacen dos veces. Sin fuente, no entra.

## 3. Guion y comando de Gemini
- Estructura: gancho (la pregunta) → **respuesta directa con cifra** → cadena de «¿y entonces qué pasa?» con un dato por bloque → giro → «Entonces, ¿qué pasaría?» en una o dos frases → remate de humor.
- Corto: vertical, 60 a 90 s, 16 a 24 renglones, 4 a 6 datos, 3 a 5 personajes. Largo: horizontal, 5 a 10 min, un dato cada 20 a 30 s, y una pregunta abierta al final de cada capítulo.
- Dos tercios de los renglones responden la pregunta. Los chistes salen del dato.
- Números escritos con letra. Renglones de menos de 20 palabras.
- Escribir `EPISODIO/COMANDO-VOCES.txt` a partir del de la plantilla: **un solo comando**, con las voces fijas copiadas tal cual y el bloque del gancho. Mandarlo completo en un bloque para copiar. Si el largo pasa de unos 5 minutos de voz, Gemini puede cortarlo: decir que se genere en dos partes con el mismo comando y desde qué renglón seguir.
- Un renglón que se piensa y no se dice: `(pensamiento, …)`; sale como nube y con eco.

## 4. Al recibir el audio
`bash herramientas/voz.sh EPISODIO audio.wav`. Imprime cada palabra con su índice y su tiempo: esos índices son los que usan `pal(n, k)` en la imagen y `P(n, k)` en el sonido.
- `FALTA` o `AVISO`: comprobar contra el guion. Si falta o cambió algo importante, pedir solo esos renglones.
- Tono por personaje: si uno brinca mucho respecto a su mediana o a su muestra en `voces/`, avisar.
- El gancho debe durar de 3.5 a 3.8 s y sonar más fuerte y más alto que el resto de la narradora. Si salió plano, pedir ese renglón otra vez antes de animar.
- Ajustes en `EPISODIO/voz.json`: `velocidad` general, `rapidez` por renglón, `silencios` antes de un renglón, `lentas` (respeta las pausas).
- Guardar en `voces/` un corte de 5 a 10 s de la primera grabación aprobada de cada personaje.

## 5. Storyboard y aprobación
Tabla `# | Segundo | Diálogo | Plano y cámara | Personajes | Elemento enfocado | Letras o diagrama | Dato y fuente | Sonido`. Ninguna toma pasa de 3.5 s; un corto lleva de 25 a 35 tomas y de 6 a 10 lugares. **Esperar el sí.**

## 6. Escenas
`nuevo.sh` copia la plantilla. En `video.js`, una línea `S(inicio, lugar, acción, letras)` por toma, con los cortes amarrados a palabras. Los objetos nuevos van en `cosas.js`. Ver `motor.md` y los ejemplos.
1. `cuadros.sh EPISODIO pico` y mirar cada hoja. Corregir. Repetir.
2. `revisa.sh EPISODIO`: pasa todos los cuadros en chico y avisa de ritmo, manos que traspasan o brincan, cabezas encimadas, congelados y negros. Tarda de 1 a 6 minutos por minuto de video; en los largos, por partes (`0-1800`, `1800-3600`) y de fondo. **No se renderiza con avisos pendientes.**
3. Mirar de cerca (celda de 700) los cuadros donde alguien agarra, toca o se sienta.

## 7. Sonido
`EPISODIO/audio.py`: música por tramos y efectos amarrados a palabras; `mezcla()` al final. La lista de sonidos está en `motor.md`. Si dice `fondo alto en N`, bajar lo que suena en ese renglón.

## 8. Render y entrega
`sonido.sh`, luego `rinde.sh` de fondo (un corto a 1080p tarda de 20 a 60 minutos; imprime el avance y se reanuda) y `final.sh`. Comprobar: 1080×1920 o 1920×1080, 30 cuadros por segundo, H.264 yuv420p, AAC 44.1 kHz, cerca de -14 LUFS, sin negros ni congelados. Mirar una hoja `cada45` del MP4 final y **decir la verdad** si algo quedó pendiente.
Entregar el MP4 con `PUBLICAR.md`: 3 títulos, descripción con la respuesta en las dos primeras líneas y las fuentes con enlace, hashtags, comentario para fijar y miniatura (un cuadro del motor a 1920 con una cifra o de 2 a 4 palabras; ver `ejemplos/oceanos/miniaturas.js`). Si pregunta por monetizar, recordar que al subirlo puede tener que marcar contenido alterado o sintético solo cuando parezca real, y revisar la política vigente en vez de contestar de memoria.
