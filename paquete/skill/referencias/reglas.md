# Reglas de estilo (obligatorias en todos los videos)
La segunda parte ajusta a la primera: donde choquen, manda «Cómo se aplican». Y sobre las dos manda `gustos.md`.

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

# Cómo se aplican
- **Motor:** el 3D propio con línea de tinta (`motor3d/`). Nada de 2D plano ni clips de internet. 30 cuadros por segundo, audio a 44.1 kHz.
- **Subtítulos:** de 1 a 3 palabras, blancos con contorno, palabra activa resaltada y de tamaño modesto. Ya lo hace `episodio.js`; no agrandarlos.
- **Voces:** siempre las de `voces.md`. Cuando habla la narradora nadie mueve la boca.
- **Lenguaje:** mexicano de barrio, peculiar y chistoso.
- **Duración:** cortos verticales de 1 a 1.5 minutos; largos horizontales de 5 a 10 minutos.
- **Dinámico:** muchas escenas y lugares distintos; personajes que hacen algo, no que solo hablan de frente.
- **Llamado a la acción:** uno, corto y dentro del chiste.
- **Coherencia:** revisar cada escena y cada cuadro antes de entregar; nada de manos o miembros doblados al revés. El motor ya limita muñecas y antebrazos; `revisa.sh` avisa lo que quede. Lo que se sostiene en la palma va a la altura de la cintura, con el antebrazo horizontal.
- **Palabras delicadas:** en títulos, miniaturas, guion y subtítulos no usar «muerto/muerte/matar» ni «desvivir»; usar rodeos mexicanos («colgaron los tenis», «los que ya se fueron»).
- **Contacto sin traspasar:** nadie atraviesa nada al sentarse, tocarse la cara, apretar un botón o tomar un objeto. Sentado: cadera y muslos encima del cojín, rodillas en el borde, pies en el piso, manos sobre los muslos. Lo hace `motor3d/contacto.js`; en la escena se usa `asiento`, `mejilla`, `aprieta` o `toma` (ver `motor.md`). Antes de cada render: `revisa.sh`, corregir lo que salga y mirar de cerca los cuadros de contacto.
- **La pregunta es el gancho y se dice con FUERZA:** la línea 1 no va en el tono calmado y seco de la narradora.
  - **En el comando de Gemini**, poner siempre este bloque aparte, antes de las líneas, y la línea 1 con las palabras clave en MAYÚSCULAS. El texto exacto del bloque está en `plantilla/COMANDO-VOCES.txt`; copiarlo tal cual.
  - **Al recibir el audio:** oír y medir la línea 1 (volumen y tono contra las demás líneas de la narradora). Si salió plana, avisar y pedir otra vez solo esa línea antes de animar; subirle el volumen no sustituye la intención.
  - **En la mezcla y la imagen:** la voz del gancho un poco al frente, silencio corto antes de la palabra clave y golpe grave al decirla, con acercamiento de cámara y la palabra grande en pantalla.
  - **Ritmo del gancho:** La fuerza no debe hacerla lenta: que dure unos 3.5 a 3.8 s, acelerando la grabación sin cambiar el tono (lo hace `voz.sh`) y dejando solo una pausa corta antes de la palabra clave.
- **La RESPUESTA manda:** la respuesta va concisa y con mucho más peso.
  - **Respuesta directa primero:** justo después del gancho, en una frase y con su cifra («Tardarías 8 minutos en enterarte»). Luego se explica; no se guarda para el final.
  - **Cadena de datos:** cada bloque contesta «¿y entonces qué pasa?» con un número y su causa. En un corto, 4 a 6 datos; en uno largo, al menos uno cada 20 a 30 s.
  - **Científicos de verdad:** nombrar a quién lo dijo, midió o probó (persona, universidad, año), solo si se confirmó en una fuente. Nunca inventar un estudio ni una cita. Lo que sea cálculo nuestro se dice.
  - **En pantalla:** la cifra grande, un diagrama que la explique y la fuente en pequeño.
  - **Cierre:** «Entonces, ¿qué pasaría?», la respuesta completa en 1 o 2 frases. El remate de humor va después.
  - **Proporción:** al menos dos tercios de las líneas responden la pregunta; los personajes conservan su personalidad, pero sus chistes salen del dato, no lo interrumpen.
  - En el storyboard va la columna `Dato y fuente`.
- **Menos infantil, más picante y adulto:** humor para jóvenes adultos: doble sentido, sarcasmo, crudas, exes, deudas, trabajo, ligues; situaciones con consecuencias. Nada de moralejas, vocecitas ni chistes de caricatura para niños. Imagen: luz más dramática y colores menos de juguete cuando el tema lo pida. Límite para no perder la monetización: sin sexo explícito ni desnudos, y groserías fuertes nunca en el título, la miniatura ni los primeros segundos.
- **Agarrar y tocar:** los dedos rodean la cosa y nada se traspasa, ni entre dos objetos ni entre dos personas. `episodio.js` ya revisa los toques en cada cuadro; para cargar algo usar `coge`, para tocar a alguien `hombro`, `brazoDe` o `chocala`. `CHOCA.avisa` debe quedar vacío en TODOS los cuadros del video, no en una muestra, y los agarres se miran de cerca.
