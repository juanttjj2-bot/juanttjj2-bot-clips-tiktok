"""Arma STORYBOARD.md con los tiempos reales de la voz.  python oceanos/storyboard.py voz_o.json"""
import json, sys
V = json.load(open(sys.argv[1])); Q = dict(n='Narradora', b='Brote', v='Vale', f='Profe', t='Doña Tuna')
# (titulo del acto) o (primera linea, ultima linea, imagen y camara, letras, sonido)
A = [
'EL GANCHO Y LA CADENITA (Acapulco, de día)',
(1, 1, 'Dron rápido sobre un mar enorme y brillante; en «SECARAN» el agua desaparece de golpe y la cámara cae por un cañón de 5 km hasta un pececito en un charco', 'palabra por palabra; 24 HORAS gigante', 'olas, grave que sube, silencio, golpe'),
(2, 2, 'Corte seco: Brote, chiquito, solo en medio del desierto marino; todos los peces voltean a verlo', '¿POR TU CULPA?', 'grillo'),
(3, 4, 'La bahía: palmeras, sombrillas, gente. La cámara baja del cielo y aterriza en Brote, acostado con flotador de patito. Flecha: TÚ', 'TÚ', 'gaviotas, cumbia de playa'),
(5, 6, 'Acercamiento a la arena: una cadenita con bolita brilla. Los dedos de Brote se acercan', 'círculo', 'brillo'),
(7, 8, 'Dedos jalan la cadenita. Plano general: nada. Al fondo, el mar igual… y una ola que no regresa', 'CLIC', 'clic, silencio total'),
(9, 10, 'Doña Tuna aparece bajo su sombrilla con ventilador de cadenita (pista) y hielera; Brote esconde la mano', '—', 'chancla'),
(11, 11, 'Zoom a su cara de «yo no fui»; por detrás, el agua se aleja despacito', 'ACABAS DE VACIAR EL PLANETA', 'grave'),
'HORA 1 · −160 m',
(12, 13, 'Tarjeta de reloj y medidor de profundidad (queda fijo en la esquina todo el video). Brote corre en cámara lenta, clavado perfecto… en arena seca', 'HORA 1', 'tictac, cuerda heroica, ¡plaf!'),
(14, 15, 'Vale, de brazos cruzados junto a él. Giro de cámara: no hay mar hasta el horizonte', '—', 'viento'),
(16, 16, 'Corte del planeta: el nivel baja junto a un edificio de 50 pisos', '160 METROS', 'conteo'),
(17, 19, 'El Profe llega corriendo con catalejo y dibuja en la arena 70 millones de ríos; los hilos de agua se multiplican hasta tapar la pantalla', '70 MILLONES DE AMAZONAS', 'cascada que crece'),
(20, 21, 'Duelo de miradas: Vale se acerca, Brote suda a chorros', '—', 'violín tenso'),
(22, 23, 'Mapa del mundo desde el espacio: las costas crecen. Un señor con maleta camina de Alaska a Rusia', 'ALASKA → RUSIA A PIE', 'pasitos'),
(24, 26, 'Inglaterra se pega a Europa. Barcos de carga recostados en el lodo; una caja se abre: la funda de Brote', 'AHÍ VIENE TU PEDIDO', 'bocina triste'),
'EL PLAN',
(27, 28, 'El Profe despliega un mapa: línea punteada de Acapulco a la fosa, 5 km abajo. Saca un tapón', 'LA FOSA · 5 KM', 'marcha'),
(29, 31, 'Se abre la palmera como telón: la combi. Se le cae la defensa', '—', 'fanfarria que se desinfla'),
(32, 34, 'Doña Tuna le avienta la hielera; Brote la cacha y se va para atrás', '—', 'golpe, hielos'),
(35, 37, 'Vale mira el flotador; Brote, con toda dignidad, no se lo quita', '—', 'patito'),
(38, 38, 'Tres viñetas que se iluminan: flotador, hielo, cadenita. La combi arranca hacia el abismo', 'ACUÉRDATE', 'tres dings, motor'),
'HORA 3 · −500 m',
(39, 41, 'Dron persiguiendo la combi entre cañones y montañas submarinas; volcanes humeando. Los tres pegados a la ventana', 'HORA 3', 'guitarra de carretera'),
(42, 47, 'Charquito: Paco brinca. Brote le hace ojitos a Vale; Vale niega; corte: Paco en su cubeta con cinturón', 'PACO', 'plop, caja de música'),
(48, 49, 'Un puerto: redes vacías, lanchas en seco, una mesa con platos vacíos que se alarga al infinito', '3,000 MILLONES DE PERSONAS', 'cuerda suave'),
(50, 51, 'Dentro de la combi: Vale por el retrovisor; Brote se echa agua de Paco', '—', 'gota'),
'HORA 6 · −1,000 m',
(52, 54, 'Se apagan los colores; un rayo de sol entra por primera vez y descubre criaturas: pez linterna, medusa de cristal, pulpo de orejas', 'HORA 6 · NUNCA HABÍA LLEGADO EL SOL', 'coro, burbujas'),
(55, 57, 'La pez linterna parpadea; el foco del Profe se prende solo y se sonroja', '—', 'bolero de dos segundos'),
(58, 60, 'La combi salta; debajo, un cable que saca chispas', '—', 'brinco, chispazo'),
(61, 61, 'El globo con las líneas de cables que lo rodean; una se apaga', 'EL INTERNET VA POR ABAJO', 'zumbido'),
(62, 64, 'Vale mira su celular sin señal y luego a Brote. El fondo se oscurece', 'SIN SEÑAL', 'trueno'),
(65, 65, 'Doña Tuna rompe la pantalla y le habla a la cámara; botón de suscribirse sobre la hielera', 'SUSCRÍBETE', 'campana'),
'HORA 12 · −2,100 m: EL AIRE SE CAE',
(66, 69, 'La combi en una planicie gris. Pizarrón: un hoyo vacío; Brote propone; el Profe lo regaña y mete flechas de aire', 'HORA 12 · ¿QUÉ LLENÓ EL HOYO?', 'pizz, silencio antes del chiste'),
(70, 70, 'Corte del planeta: el aire azul se escurre hacia las cuencas y las ciudades quedan descubiertas', 'EL AIRE SE CAE', 'viento'),
(71, 71, 'Doña Tuna en su azotea, sentada en el segundo escalón, con abanico', '—', 'jadeo'),
(72, 74, 'Regla de altura: la playa sube a 3,000 m; la Ciudad de México, a 5,000, junto al Everest', 'PLAYA 3,000 m · CDMX 5,000 m', 'conteo'),
(75, 77, 'Iztapalapa con banderitas de campamento y el tío con piolet. El mundo se voltea de cabeza', '—', 'campana de montaña'),
(78, 78, 'Brote clava un letrero de SE VENDE en el lodo', 'TERRENO GRATIS', 'martillo'),
(79, 83, 'Termómetro junto a la combi: +10 por cada kilómetro, hasta 80. Brote imaginado dentro de una vaporera', '30 + 50 = 80 °C', 'tictac, vapor'),
(84, 84, 'Vale abre la hielera: luz dorada y vapor frío', '—', 'coro angelical'),
'HORA 15 · −2,700 m: SIN LLUVIA',
(85, 87, 'Brote con hielo en la cabeza (y sentado en otra bolsa). La dorsal sale del suelo y rodea el planeta; el Profe llora aceite', 'HORA 15 · 65,000 KM', 'orquesta'),
(88, 91, 'Arriba: el cielo pierde sus nubes. Diez gotas: nueve salen del mar. Cae la última gota en cámara lenta', '9 DE CADA 10 · 10 DÍAS', 'gota, eco'),
(92, 92, 'Río que se adelgaza, campo que se agrieta, bosque naranja', '—', 'viento seco'),
(93, 97, 'Pulmón como tanque de reserva: dura miles de años. El Profe sonríe con la mala noticia', 'OXÍGENO: MILES DE AÑOS', 'alivio, trompeta triste'),
(98, 101, 'Página de libro 3D: el Mediterráneo se seca y queda blanco; capas de sal contra un rascacielos', 'YA PASÓ · 6 MILLONES DE AÑOS', 'hoja, sal'),
(102, 105, 'La pared de Gibraltar se rompe: cascada colosal. Vale se queda pensando', 'SÍ SE PUEDE LLENAR', 'estruendo'),
'HORA 20 · −3,800 m',
(106, 107, 'El Titanic saliendo a la luz; la cámara sube y hay barcos de todas las épocas hasta el horizonte', 'HORA 20 · 3 MILLONES DE BARCOS', 'casco que cruje'),
(108, 110, 'Brote con signos de pesos; Vale lo detiene; asiento vacío girando', '—', 'monedas'),
(111, 114, 'Brote abre el cofre con luz dorada: tópers. Los tres se quitan el sombrero', 'TÓPERS', 'magia que se corta'),
'HORA 23 · −4,900 m: EL FONDO',
(115, 118, 'Aire rojo que tiembla. Se asoman: una laguna azul y, adentro, ballenas, delfines y pulpos apretados. Dron alto y lento', 'HORA 23 · LO QUE QUEDA', 'latido, canto de ballena'),
(119, 120, 'Brote enseña la laguna a Paco; Paco casi no se mueve', '—', 'piano solo'),
(121, 125, 'Vale le da el último hielo; Brote lo mira, suda… y lo echa a la cubeta. Tres segundos. La cola se mueve', '1 · 2 · 3', 'silencio, gota, piano'),
(126, 128, 'El hoyo: tres estadios de ancho, remolino. El Profe, al lado, con su tapón de lavabo', '—', 'tuba'),
(129, 131, 'Letrero oxidado; la cámara lee renglón por renglón', 'JÁLELA OTRA VEZ', 'metal'),
(132, 134, 'Vale voltea despacísimo hacia Brote. Plano cada vez más cerrado', 'DOS OPCIONES', 'silencio'),
(135, 137, 'Brote baja la hojita y confiesa; recuerdo rápido de la cadenita. El Profe se funde del coraje', 'FUI YO', 'piano, foco que truena'),
'LOS ÚLTIMOS 10 MINUTOS',
(138, 142, 'Cámara que sube los 5 km de un jalón hasta la playa. Reloj 23:50. El celular con una rayita', '10 MINUTOS', 'tictac rápido'),
(143, 145, 'Pantalla partida: Doña Tuna en su silla, digna; Brote gritándole al teléfono', '—', 'cumbia lejana'),
(146, 149, 'Pantalla partida que se queda quieta: ella lo sabía. Brote, sin palabras', '—', 'piano cálido'),
(150, 153, 'Cuenta atrás sobre la mano de Tuna. Jala. CLIC. Plano general del abismo: nada', '5 4 3 2 · CLIC', 'tictac, clic, silencio'),
(154, 156, 'Tiembla la cubeta de Paco. Una línea blanca en el horizonte: una pared de agua de 5 km', '—', 'temblor, rugido'),
(157, 160, 'La combi se hunde; el flotador de patito sale disparado con los tres encima, surfeando hacia la luz', 'EL PATITO SÍ', 'rock, grito'),
(161, 163, 'Bajo el agua, luz dorada: Paco da dos vueltas y se va con el cardumen; las ballenas pasan. Vale se limpia un ojo', '—', 'orquesta tierna'),
'CIERRE',
(164, 166, 'Atardecer en la playa llena otra vez. Ríos llenando el mar con contador de años; luego lluvia, bosque y una ciudad lejos de la costa', '30,000 AÑOS · LLUVIA · OXÍGENO · CLIMA', 'olas, guitarra'),
(167, 171, 'Brote dentro del agua; todos se salen corriendo. Doña Tuna le apunta con el dedo al mar', '—', 'freno, chapuzón'),
(172, 172, 'Brote ofrece a la cámara la cadenita', 'SUSCRÍBETE', 'campana'),
(173, 176, 'Mañana siguiente: el Profe se recarga en la palmera (sin traspasarla). Otra cadenita. Brote se avienta en cámara lenta. CLIC: negro, solo brillan dos ojos', 'CLIC', 'clic, silencio'),
]
f = lambda s: f'{int(s // 60)}:{int(s % 60):02}'; esp = 0; O = []
for x in A:
    if isinstance(x, str): O += ['', f'## {x}', '', '| Tiempo | Líneas | Diálogo | Imagen y cámara | Letras | Sonido |', '|---|---|---|---|---|---|']; continue
    a, b, im, le, so = x; assert a == esp + 1, (a, esp); esp = b; dia = ' / '.join(f"**{Q[V[k]['q']]}:** {' '.join(V[k]['w'])}" for k in range(a - 1, b)); O.append(f"| {f(V[a - 1]['t'])}–{f(V[b - 1]['f'])} | {a}–{b} | {dia} | {im} | {le} | {so} |")
assert esp == len(V) == 176
n = sum(isinstance(x, tuple) for x in A); D = V[-1]['f'] + 1.6
open('oceanos/STORYBOARD.md', 'w').write(f'''# Storyboard: ¿Qué pasaría si los OCÉANOS se SECARAN en 24 HORAS?
Horizontal 1920×1080, 30 fps, {f(D)}. {n} escenas; cada una se parte en varias tomas, de modo que ninguna pase de 3.5 s (unas {round(D / 2.5 / 10) * 10} tomas en total).

**Siempre en pantalla desde la Hora 1:** reloj con la hora y medidor de profundidad que baja con la combi. Subtítulos modestos de 1 a 3 palabras. Quien habla mueve la boca; con la narradora, nadie.

**Cuidados:** manos y codos naturales, nadie atraviesa asientos, volante, cubeta, hielera ni palmera; sin sufrimiento de animales en pantalla.
''' + '\n'.join(O) + '\n'); print(n, 'escenas', f(D))
