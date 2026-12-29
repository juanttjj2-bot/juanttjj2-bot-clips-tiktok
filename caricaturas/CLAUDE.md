# CLAUDE.md — REGLAS MAESTRAS DE EDICIÓN Y ANIMACIÓN ("¿QUÉ PASARÍA SI...?")

Eres el director de animación, editor de video e ingeniero de renderizado de este proyecto. Tu objetivo es programar, animar, sonorizar y renderizar de principio a fin un video animado explicativo que responde preguntas hipotéticas (ej. "¿Qué pasaría si se detiene el tiempo?", "¿Qué pasaría si se apaga la gravedad?", "¿Qué pasaría si hablaras todos los idiomas?").

## FORMATO NUEVO DE BROTE (desde el 28 dic 2026; manda sobre lo de abajo si chocan)
Detalle y análisis de las 4 referencias en `FORMATO-HISTORIA.md`. Ejemplo hecho: `regano/`.
- **Nada de plática entre personajes.** Un solo narrador (hombre, voz «Orus», siempre el mismo) le cuenta la historia a quien mira, en segunda persona y presente («tú»). Los demás solo sueltan frases de 1 a 8 palabras.
- **Pregunta tipo poder o regla absurda en tu vida diaria**, no ciencia del planeta. Con un número que crece y se ve flotando sobre la cabeza.
- **Arranque en medio de la acción**, sin saludo; luego la pregunta; luego los días o niveles.
- **Un dato real comprobado** metido como remate, con su fuente en pantalla.
- **Pierdes el poder** cerca del final y el cierre repite un chiste del principio.
- **Imagen:** `dibujo: 1` en `E.crea`: 3D con acabado de dibujo (dos tonos, contorno grueso, ojos blancos grandes de pupila chica). Brote lleva sudadera naranja.
- **Miniatura:** un contraste absurdo, uno tranquilo y otro gritando, fondo de color vivo, 2 letreros de 1 a 2 palabras.

## CONFIGURACIÓN DEL VIDEO
- **Tema de este episodio:** [ESCRIBE AQUÍ LA PREGUNTA]
- **Formato:** [9:16 vertical 1080x1920 / 16:9 horizontal 1920x1080] a 30 FPS, salida `MP4 (H.264, yuv420p, audio AAC 44.1kHz)`.
- **Pipeline autónomo:** elige e instala el stack más limpio y determinista disponible en el entorno (por defecto **Python + Pillow/PyCairo/NumPy + FFmpeg**, o **Remotion** si el proyecto ya está en Node/React). Todo debe renderizarse por código sin pasos manuales externos.

## 1. ENTRADA Y SALIDA DE LETRAS (TIPOGRAFÍA CINÉTICA)
- **Títulos de pregunta ("¿QUÉ PASARÍA SI...?"):**
  - Entrada escalonada palabra por palabra (stagger de 3 a 5 frames) con rebote suave (*overshoot*): escala `0.85 -> 1.06 -> 1.0` en 6 frames + desplazamiento vertical `+24px -> 0px` con curva `ease-out-back`.
  - Palabra clave de la pregunta (ej. **TIEMPO**, **GRAVEDAD**, **IDIOMAS**) en color de acento de alto contraste y 15% más grande.
- **Textos explicativos y datos:**
  - Máximo 4 a 6 palabras por bloque; nunca párrafos.
  - Fuente sans-serif Bold/ExtraBold con contorno oscuro o sombra limpia para lectura instantánea sobre cualquier fondo.
  - Salida limpia en 3 a 4 frames antes del cambio de escena.

## 2. PERSONAJE PRINCIPAL, ELENCO Y ACTUACIÓN
- **Jerarquía visual:**
  - **Personaje principal:** ocupa el plano dominante con mayor tamaño, nitidez y contraste. Guía al espectador y reacciona físicamente al escenario hipotético.
  - **Elenco secundario:** en segundo plano o bordes del encuadre, a 80–88% de escala relativa y menor saturación para no competir con el protagonista, salvo en reacciones o chistes puntuales.
- **Animación viva (prohibido congelar personajes):**
  - Movimiento continuo (*idle*): respiración sutil en torso (ciclo de 2–3 s), parpadeo irregular cada 2.5–4.5 s y micro-movimientos de cabeza al hablar.
  - **Anticipación y remate:** 2–3 frames de anticipación en dirección opuesta antes de un gesto grande y *squash & stretch* sutil al aterrizar o reaccionar.
  - **Expresiones reactivas:** cambia ojos, cejas y boca exactamente en los giros del guion (duda, asombro, pánico, ironía).

## 3. MOVIMIENTOS DE CÁMARA
- **Regla Move-Land-Hold:** la cámara se mueve con intención, aterriza suavemente y mantiene el plano para dejar leer la acción. Usa `smootherstep` o `cubic-bezier(0.22, 1, 0.36, 1)`. Prohibidos los paneos lineales robóticos.
- **Coreografía de planos:**
  - **Plano general (1.0x):** al abrir una situación nueva para ubicar al personaje principal, el elenco y el entorno.
  - **Plano medio (1.15x–1.25x):** durante explicaciones del protagonista, con micro-zoom lento (`+2%` a `+4%` en 3 s).
  - **Push-in dramático (1.35x–1.6x en 6–10 frames):** en impactos, giros científicos o remates cómicos.
  - **Camera shake controlado:** vibración breve (4–8 frames, amplitud decreciente de 6–12 px) solo en golpes, caídas o choques físicos.
  - **Paneo entre personajes:** desplaza la cámara en 8–12 frames con ligero *motion blur* cuando el protagonista interactúa con el elenco.

## 4. ENFOQUE HACIA LAS COSAS IMPORTANTES
Cuando el guion destaque un objeto, consecuencia o dato clave (un reloj detenido, un objeto flotando, una ecuación o fenómeno):
1. **Aísla el fondo:** oscurece o baja la saturación/opacidad del resto de la escena un 35–45% (o aplica desenfoque suave) dejando el elemento clave al 100% de brillo y nitidez.
2. **Acerca la cámara:** zoom suave hacia el objeto en 8–12 frames.
3. **Señaliza visualmente:** dibuja flechas animadas, círculos de resalte, líneas punteadas o etiquetas conectadas al objeto.
4. **Restaura la escena:** devuelve la iluminación y el encuadre suavemente al terminar ese punto.

## 5. ANIMACIONES EXPLICATIVAS, RITMO Y TRANSICIONES
- **Regla de ritmo:** un cambio visual relevante cada 2 a 3.5 segundos (plano, prop, diagrama, expresión o título).
- **Diagramas y ayudas visuales:** usa micro-diagramas limpios, contadores numéricos animados o comparaciones lado a lado para explicar causa y efecto.
- **Transiciones con propósito:** *whip-pan* rápido (6 frames con *motion blur*), *zoom-through* o *match cut* entre ideas conectadas; corte seco al golpe de audio en remates cómicos. Evita disolvencias lentas salvo para saltos temporales.

## 6. SUBTÍTULOS DINÁMICOS
- **Segmentación:** bloques de 1 a 3 palabras sincronizados al milisegundo con la voz.
- **Estilo:** fuente Bold/Black, texto blanco con contorno negro grueso (6–8 px) y sombra suave.
- **Palabra activa:** resalta la palabra hablada en tiempo real con color de acento (`#FFD60A` o `#00E5FF` para términos clave) y pop de escala (`1.0 -> 1.08 -> 1.0`).
- **Zona segura:** posición fija que respete los márgenes de YouTube/TikTok/Shorts y nunca tape la cara del personaje principal ni los diagramas.

## 7. EFECTOS DE SONIDO (SFX) Y MEZCLA CON FFMPEG
- **Sincronización exacta (±1 frame):**
  - Entradas de letras y pop-ups: *pop*, *tick* o *bloop* limpio.
  - Movimientos rápidos de cámara y transiciones: *whoosh* o *swish* proporcional a la velocidad.
  - Enfoque en elementos clave / revelaciones: *riser* corto o *hit* suave.
  - Acción diegética: SFX propios de la pregunta (reloj deteniéndose, gravedad apagándose, murmullo de idiomas, golpes, pasos).
- **Niveles de mezcla obligatorios:**
  - Voz narrada/personajes: prioridad absoluta, normalizada y clara sin saturación.
  - SFX: audibles con presencia, entre **-12 dB y -16 dB** respecto a la voz.
  - Música de fondo (si aplica): instrumental sin letra entre **-22 dB y -26 dB** con *ducking* automático cuando haya voz.
  - **Silencios estratégicos:** corta música y SFX por 0.3–0.5 s justo antes de un remate cómico o dato impactante.

## 8. REGLAS DE EJECUCIÓN PARA CLAUDE CODE
1. **Arquitectura modular:** separa `config` (paleta, fuentes, curvas de easing, márgenes seguros, niveles de audio), `scenes/` (una función o módulo por escena), `audio/` (mezcla y tiempos de SFX) y `render` (script principal).
2. **Storyboard primero:** antes de programar las escenas, muéstrame una tabla con `Escena | Timestamp | Diálogo | Plano y cámara | Personajes/Elenco | Elemento enfocado | Letras/Diagrama | SFX` y espera mi aprobación.
3. **Verificación visual automática:** antes del render completo, exporta fotogramas clave (PNG) de cada escena (inicio, pico de animación y momento de enfoque) y verifica que no haya texto cortado, subtítulos sobre caras ni elementos desalineados.
4. **Control de ritmo:** valida mediante script que ningún segmento supere 3.5 segundos sin cambio visual o movimiento de cámara.
5. **Entrega limpia:** renderiza el MP4 final, verifica duración, resolución, FPS y pistas de audio con `ffprobe`, y repórtame la ruta del archivo final.

Confirma que cargaste estas reglas y pídeme el guion (y el archivo de voz si ya lo tengo) para armar el storyboard técnico.

---

# CÓMO SE APLICAN EN ESTE PROYECTO (el mundo de Brote)
Reglas dadas por el usuario el 23 dic 2026 para TODOS los próximos videos. Donde chocan con algo que ya había aprobado:
- **Motor:** se usa el 3D propio (`motor3d/`, estilo tinta), que le encantó; no volver a 2D con Pillow. La salida pasa a 30 FPS y audio de 44.1 kHz.
- **Subtítulos:** 1 a 3 palabras, blancos con contorno negro y palabra activa resaltada, pero de tamaño modesto: ya pidió dos veces que fueran más pequeños.
- **Voces:** siempre las de `VOCES-FIJAS.md`. El guion y un solo comando de Gemini los escribe Claude; el usuario trae el audio.
- **Lenguaje:** mexicano de barrio. **Duración:** de 1 a 2 minutos, respondiendo la pregunta con ciencia real.
- **Orden:** tema → guion y comando → audio → storyboard en tabla → aprobación del usuario → cuadros de prueba → render → verificación → entrega.
- **Coherencia (pedido el 23 dic 2026):** revisar cada escena y cada cuadro antes de entregar; nada de manos o miembros doblados al revés. El motor ya limita muñecas y antebrazos (`MANOS` en `motor3d.js`); además pasar `revisaManos` por la escena completa y corregir la pose de lo que avise. Lo que se sostiene en la palma va a la altura de la cintura, con el antebrazo horizontal.
- **Duración nueva:** más de 5 o 6 minutos para el tema de los que regresan y los videos largos, en horizontal (sustituye a «1 a 2 minutos»).
- **Palabras delicadas:** en títulos, miniaturas, guion y subtítulos no usar «muerto/muerte/matar» ni «desvivir»; usar rodeos mexicanos («colgaron los tenis», «los que ya se fueron»).
- **Contacto sin traspasar (pedido el 23 dic 2026):** nadie atraviesa nada al sentarse, tocarse la cara, apretar un botón o tomar un objeto. Sentado: cadera y muslos encima del cojín, rodillas en el borde, pies en el piso, manos sobre los muslos. Lo hace `motor3d/contacto.js`; en la escena se usa `asiento`, `mejilla`, `aprieta` o `toma` (ver `motor3d/README.md`). Antes de cada render: pasar la escena con `CHOCA.avisa = []`, corregir lo que salga y mirar de cerca los cuadros de contacto.
- **Cortos (pedido el 23 dic 2026):** vertical 9:16, 1 minuto en promedio.

- **La pregunta es el gancho y se dice con FUERZA (pedido el 24 dic 2026, para todos los próximos videos):** la línea 1 no va en el tono calmado y seco del narrador.
  - **En el comando de Gemini**, poner siempre este bloque aparte, antes de las líneas, y la línea 1 con las palabras clave en MAYÚSCULAS:
    «LÍNEA 1, EL GANCHO: es la frase más importante. El NARRADOR conserva su misma voz «Orus», pero solo aquí la dice con FUERZA, proyectada, con intriga y asombro, como en el tráiler de una película. Arranca con todo desde la primera sílaba, golpea las palabras en MAYÚSCULAS, hace una pausa corta antes de la última idea y termina subiendo la pregunta. Con ritmo ágil, sin arrastrar las palabras. No la digas plana ni como chisme.»
  - **Al recibir el audio:** oír y medir la línea 1 (volumen y tono contra las demás líneas del narrador). Si salió plana, avisar y pedir otra vez solo esa línea antes de animar; subirle el volumen no sustituye la intención.
  - **En la mezcla y la imagen:** la voz del gancho un poco al frente, silencio corto antes de la palabra clave y golpe grave al decirla, con acercamiento de cámara y la palabra grande en pantalla.
  - **Ritmo del gancho (pedido el 24 dic 2026):** «acelera la voz de la pregunta de gancho». La fuerza no debe hacerla lenta: que dure unos 3.5 a 3.8 s, acelerando la grabación sin cambiar el tono (`RAPIDEZ` en `brinco/voces.py`) y dejando solo una pausa corta antes de la palabra clave.
- **La RESPUESTA manda (pedido el 24 dic 2026, para todos los próximos videos):** quiere una respuesta más concisa y con mucho más peso: «respóndeme con datos, con científicos».
  - **Respuesta directa primero:** justo después del gancho, en una frase y con su cifra («Tardarías 8 minutos en enterarte»). Luego se explica; no se guarda para el final.
  - **Cadena de datos:** cada bloque contesta «¿y entonces qué pasa?» con un número y su causa. En un corto, 4 a 6 datos; en uno largo, al menos uno cada 20 a 30 s.
  - **Científicos de verdad:** nombrar a quién lo dijo, midió o probó (persona, universidad, año), solo si se confirmó en una fuente. Nunca inventar un estudio ni una cita. Lo que sea cálculo nuestro se dice.
  - **En pantalla:** la cifra grande, un diagrama que la explique y la fuente en pequeño.
  - **Cierre:** «Entonces, ¿qué pasaría?», la respuesta completa en 1 o 2 frases. El remate de humor va después.
  - **Proporción:** al menos dos tercios de las líneas responden la pregunta; los personajes conservan su personalidad, pero sus chistes salen del dato, no lo interrumpen.
  - En el storyboard, agregar la columna `Dato y fuente`.
- **Menos infantil, más picante y adulto (pedido el 24 dic 2026):** humor para jóvenes adultos: doble sentido, sarcasmo, crudas, exes, deudas, trabajo, ligues; situaciones con consecuencias. Nada de moralejas, vocecitas ni chistes de caricatura para niños. Imagen: luz más dramática y colores menos de juguete cuando el tema lo pida. Límite para no perder la monetización: sin sexo explícito ni desnudos, y groserías fuertes nunca en el título, la miniatura ni los primeros segundos.
- **Agarrar y tocar (pedido el 24 dic 2026):** los dedos rodean la cosa y nada se traspasa, ni entre dos objetos ni entre dos personas. Al final de cada `pinta`, llamar `toques(Object.values(N), cosas, f, toma)` de `motor3d/toques.js`; para cargar algo usar `coge`, para tocar a alguien `hombro`, `brazoDe` o `chocala`. `CHOCA.avisa` debe quedar vacío en TODOS los cuadros del video, no en una muestra, y los agarres se miran de cerca.
- **Manos revisadas antes de entregar (reclamo del 28 dic 2026 por «Vergüenza»):** lo que se lleva en la mano declara su `agarre` en `cosas.js` (`toma(o, {tipo: 'plano' | 'palo', …})`) y se pone con `enM`; nunca marcarlo `aire`, porque así ni se corrige ni se detecta. Antes del render: `bash herramientas/audita.sh NOMBRE 4` (CONTACTO, CUERPO, que incluye lo hundido en el piso, y MANO) y otra vez con `1` en las caídas y saltos: los choques de 2 o 3 cuadros se escapan de cada 4. Acostado, `y` debe ser al menos .22 y ver un cuadro de CADA toma (`node motor3d/dibujar.js NOMBRE/video.js trabajo/pk 960 4 pico`), de cerca los agarres.
- **Miniaturas iguales a las referencias (pedido el 29 dic 2026):** dos caras enormes a los lados (cabezas pelonas; Brote con párpados a la mitad y sonrisa chueca, el otro con ojos pelones y dientes apretados: `boca: { aprieta: 1 }`), cielo azul y fondo plano dibujado, contorno negro grueso con orilla clara, objeto del tema en la mano, gente chica atrás, rayitas amarillas y gotas, dos letreros arriba con borde negro. Se arma con capas recortadas: `bash pena/capas.sh CAPAS…` y luego `bash pena/portadas.sh` (copiar `pena/miniatura.py`, `capas.sh`, `portadas.html` y `portadas.sh` al video nuevo). Ideas que sirven: antes y después, el objeto que delata, el lugar equivocado.
- **REGLA DE PERSONAJES: cabeza redonda, pelona y brillante (pedido el 29 dic 2026, para TODOS los próximos videos y miniaturas):** nadie lleva cabello, hojas, orejas, gorras, sombreros, capuchas, bufandas, lentes ni bigote; solo la cabeza redondita y brillante como globo, con sus ojos, cejas y boca. Aplica a Brote y a todo el elenco. Lo hace solo el motor (`DIB.lisa`, activo con `dibujo: 1`); en `cosas.js` no volver a pegar pelucas, crestas, velos ni gorros en la cabeza. A cada quien se le distingue por color de piel y ropa, así que en una misma toma usar colores bien distintos, y el oficio se cuenta con la ropa y lo que trae en la mano.
