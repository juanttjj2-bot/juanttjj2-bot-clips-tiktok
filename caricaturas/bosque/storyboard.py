"""Arma STORYBOARD.md con los tiempos reales de la voz.   python bosque/storyboard.py"""
import json, os, re
V = json.load(open(os.environ['DATOS'] + '/voz_bosque.json')); T = [re.match(r'\d+\. ([^:(]+?)(?: \((.*?)\))?: (.*)', l).groups() for l in open('bosque/COMANDO-VOCES.txt') if re.match(r'\d+\. [^:(]+(\(.*?\))?: ', l)]
B = """
# EL GANCHO
1|Vuelo rasante de noche entre pinos con niebla. En «CRIARAS» se prenden seis pares de ojos amarillos; la cámara cae hasta un par más, abajito: es Brote en cuatro patas, con la cobija roja al cuello|¿QUÉ PASARÍA si te CRIARAS… con ANIMALES?||viento, silencio y golpe grave
2|Tres huellas de garra se marcan en la corteza, una por cobro: pie, globo de diálogo, silla vacía con signo de interrogación|TU CUERPO · TUS PALABRAS · ¿?||tres rasguños
3-4|Silueta de un hombre en una loma, de espaldas a la ciudad y mirando a los lobos. Corte a Brote en el laboratorio, incrédulo|12 AÑOS ENTRE LOBOS|Marcos Rodríguez Pantoja (The Guardian, 2018)|aullido lejano
5-8|El Profe destapa el simulador: sillón, cables y casco con antena. Vale come papitas junto a la pantalla. Botón de INICIAR|19 AÑOS EN 10 MINUTOS||destape, máquina que enciende
# DÍA UNO
9-12|Destello y estamos dentro: picnic en la Sierra Madre. Brote de ocho meses en su carriola con cobija roja. Doña Tuna, celular en la oreja, voltea|DÍA 1||pájaros, risita de chisme
13-16|La carriola baja la loma sola: cámara a ras del suelo, árboles que pasan volando, cara de bebé con pánico de adulto|SIN FRENOS · AGÚ||ruedas, frenazo de tambora
17-20|El bosque se oscurece y queda enorme alrededor de la carriola. Junto a él, la barra de vida: leche, calor y tiempo, bajando|MUY POCOS DÍAS|Los niños pierden calor más rápido (Mayo Clinic)|latido, viento
21-23|Pantalla de videojuego: FIN DEL JUEGO sobre el bosque congelado. Brote reclama a la cámara|FIN DEL JUEGO · 2 NOCHES||jingle que se desinfla
24-25|Rueda de casting: oso, búho, jabalí y víbora pasan frente a la carriola y ninguno se queda|¿QUIÉN TE ADOPTA?||pasarela
26-28|Lámina viva en la pantalla del laboratorio: una leona echada con una cría de antílope entre las patas. Vale deja de comer|KENIA, 2002|La leona Kamunyak (African Wildlife Foundation)|tambor suave
29-30|Diagrama: una flecha con corazón sale de mamá y le pega al blanco equivocado|OXITOCINA|Hipótesis, no hecho probado|flecha, clavada
# LA MAMÁ LOBA
31-35|Noche azul. Hocico enorme en primer plano, vapor, colmillos… y lengüetazo. La loba queda acurrucada alrededor de la carriola|SEGUNDO INTENTO||tensión, corte a silencio, lengüetazo
36-37|Mapa de la Sierra Madre: siete siluetas de lobo se encienden y de ahí salen las demás|VIENEN DE 7|Mongabay y Expansión, 2026|siete notas
38-41|La loba echada con sus lobitos; Brote en la fila con un biberón. Barras que crecen: leche humana y leche de perra|2× GRASA · 7× PROTEÍNA|Leche de perra, medida en beagles|dings, tripa que truena
42-47|La cueva: los lobitos comen y Brote se va de lado al sentarse. La loba deja la cena en un plato de hoja, fuera de foco. Brote pide al gerente|7 A 8 SEMANAS|National Geographic; Frontiers|plop, campanita de restaurante
48-52|Comparación lado a lado: el lobito crece de golpe, Brote da un paso y se cae. Línea de vida hasta los veinte años|9 MESES CONTRA 20 AÑOS|Mech, 1999; Kaplan y otros, 2000|estirón, tropezón
53-54|Atardecer dorado: toda la manada sobre la roca, Brote en medio, sacando pecho|UNA FAMILIA||cuerdas cálidas
55-59|Pizarra del Profe: la pirámide del «macho alfa» se derrumba y queda un retrato familiar de lobos. Corte a un gimnasio con luz triste|NO HAY ALFA: HAY PAPÁ|L. David Mech|derrumbe, grillo
60-63|Noche. A lo lejos, una lucecita en el valle. Las orejas de todos se levantan; la cobija roja ondea|AÑO 3 · ¿QUÉ ANIMAL ES ESE?||grito con eco, nota misteriosa
# PRIMER COBRO: TU CUERPO
64-65|La primera garra se marca en la pantalla. La planta del pie de Brote en primer plano, con dibujo de llanta|1 · TU CUERPO||rasguño, golpe
66-68|Corte del pie con el grosor del callo. Brote patea una piedra como balón y se queda saltando en un pie|+30 % DE CALLO|Holowka y otros, Nature, 2019|gol, crujido
69-72|Se ve el olor: listones de color por el bosque. En Berkeley, voluntarios a gatas sobre el pasto siguen una cuerda café|2 DE CADA 3|Porter y Sobel, Nature Neuroscience, 2007|olfateo rítmico
73-74|Brote rastrea en zigzag, toma cenital; el último listón, verde, sale de él mismo|FUISTE TÚ||trompeta tímida
75-79|Cacería al amanecer, en silueta: la manada corre y Brote se queda atrás. Cien cuadritos: se prenden dos|2 DE CADA 100|Yellowstone Science|galope, tambores
80-81|Primer plano de Brote con un trozo que se mueve solo; se muestra solo el gesto|CRUDA||squish
82-85|Báscula que baja, luces del cuerpo que se apagan para ahorrar. Una chispa prende la fogata y se ilumina un cerebro|−10 KILOS · 3 DE CADA 10|Koebnick y otros, 1999; Wrangham, hipótesis|interruptores, fogata
86-88|Primera nevada. Brote tirita solo; uno por uno, los lobos se le echan encima hasta que solo se ve su nariz|SEIS COBIJAS||ventisca que se apaga
89-93|Calle nevada de Rusia, en siluetas: un niño dormido en medio de sus perros; luces de patrulla a lo lejos y los perros de pie. Vuelta a Brote y Vale|2 AÑOS · −30 °C|Iván Mishukov, 1998|nieve, ladridos lejanos
94|Doña Tuna parte la pantalla y habla a la cámara, celular en alto buscando señal|SUSCRÍBETE||campana
# SEGUNDO COBRO: TUS PALABRAS
95-98|Segunda garra. Las letras de «mamá, tengo hambre» salen de su boca y se deshacen en un aullido|2 · TUS PALABRAS||rasguño, aullido
99-104|Película casera en blanco y negro: un bebé y una chimpancé en sillitas iguales. El bebé suelta el gruñido y el papá cierra la libreta|1931 · 9 MESES|Winthrop Kellogg (Smithsonian; NPR)|proyector, corte seco
105-106|Reloj de arena gigante; Brote adentro, arriba de la arena|¿CUÁNDO LLEGASTE?||arena
107-108|Francia, 1800, como teatro de sombras: Víctor cubierto por la maleza; saca una papa de la olla; corre feliz por la nieve|1800|Víctor de Aveyron|clavecín, viento
109-113|Un cuarto con vela: Itard y Víctor frente a tarjetas con palabras. El calendario pasa cinco años y quedan dos palabras encendidas|«LECHE» · «DIOS MÍO»|Jean Itard|hojas que pasan, vela
114-116|Patio con perros en Ucrania, visto desde lejos: Oxana se levanta despacio. Una puerta de luz empieza a cerrarse|DE LOS 3 A LOS 8|Oxana Malaya, prensa|ladrido, voz, bisagra
117-121|Fila de cunas; la mitad se va prendiendo con una familia. Dos curvas: una sube y la otra se queda. Dos manos que se tocan y se contestan|ANTES DE LOS 2 AÑOS|136 niños. Nelson, Fox y Zeanah|caja de música, silencio
122-127|El Profe arranca la foto de las «niñas lobo» y muestra la fecha. Sello de FALSO. Queda una sola carpeta en la mesa|FALSO|Serge Aroles, 2007|sello, papel roto
# LO QUE NO SALE EN LAS PELÍCULAS
128-132|Brote de diez años, seguro, en la cima. La loba, con el hocico blanco, sube despacio. Dos velas: la de ella casi termina y la de él apenas empieza|LA MITAD NO PASA DE 5|Yellowstone (Stahler y otros, 2016)|viento, piano
133-136|Amanecer frío. Brote le pone la cobija a la loba dormida; plano lejano, uno solo en la loma. En el laboratorio, Vale se quita los lentes del visor|||aullido solo, silencio de medio segundo
137-139|La lucecita del valle otra vez, más débil. Brote inclina la cabeza, sin entender|||grito con eco, más cansado
140-142|Brote de diecinueve, con barba de musgo y cobijas de hojas. Tres policías a caballo, red, polvareda; Brote arriba del pino|AÑO 19||caballos, revoltura
# TERCER COBRO: TU LUGAR
143-147|Tercera garra. Álbum de Marcos en acuarela: las cabras, la sierra y la grabadora del antropólogo. Dos sellos: LO CONTÓ ÉL y LO INVESTIGARON|3 · ¿?|Gabriel Janer Manila, 1978|rasguño, cinta de grabadora
148-151|La peluquería: el espejo le devuelve a un desconocido. Luego el radio con voces, el golpe y Marcos buscando gente entre las piezas|1965|The Guardian, 2018|tijeras, radio, madera
152-155|Restaurante: la cuenta cae como piedra. Billete contra monedas; manos que le quitan. Mesa llena de gente, su plato vacío|«HAMBRE PASÉ AQUÍ»|Ara, 2024|caja registradora, bolero apagado
156-161|El monte de noche. Marcos aúlla; responden diez voces y se ven los ojos entre los pinos. Nadie sale|LE CONTESTARON… NO SE ACERCARON|El País, 2018|aullidos; silencio
162|Una línea en el suelo: de un lado, la ciudad; del otro, el bosque. Marcos parado justo encima|TU LUGAR||nota sostenida
163-165|Juego de pelota donde a Brote dejan de pasársela; se prende la misma zona del cerebro que con un golpe. Un teléfono descolgado|DUELE DE VERDAD|Eisenberger, Science, 2003|pelota, latido
166-167|Brote corre al monte y aúlla con todo. La cámara se aleja: nadie, en kilómetros||| aullido y su eco
168-173|La lucecita del valle. La cámara vuela del pino a la ladera: Doña Tuna, canosa, con el plato servido y el lugar puesto. Pasan diecinueve inviernos por ella; no se mueve|YA ESTÁ LA COMIDA||grito sin eco, tema completo
# LA RESPUESTA
174-175|Las tres garras vuelven y se responden una por una, con Brote bebé y Brote grande|¿QUÉ PASARÍA? · DE BEBÉ: NO · MÁS GRANDE: SÍ, PERO…||tres acordes
176-178|Manos que se contestan: loba y bebé, Itard y Víctor, Tuna y Brote. Marcos, ya viejo, en su pueblo, con un vecino que lo saluda|«ES EL CARIÑO LO QUE NECESITAMOS»|Marcos, en Ara (2024)|piano
179-183|Brote se quita el casco y abraza a Doña Tuna con cuidado de la olla; ella le da palmaditas y mira a otro lado|||casco, olla
184-186|Mesa puesta. Brote huele la silla y luego se sienta. Alguien llama desde la cocina y todos contestan|CONTÉSTALE||cubiertos
187-189|El Profe asoma con un casco de ocho tentáculos. Brote le muerde el casco. Negro|CRIADO POR PULPOS||gruñido, tambora
"""
m = lambda s: f'{int(s) // 60}:{int(s) % 60:02}'; R = ['# Storyboard: ¿Qué pasaría si te CRIARAS con los ANIMALES del BOSQUE?', f"Horizontal 1920×1080, 30 fps, {m(V[-1]['f'] + 1)}. Cada escena se divide en varias tomas: ninguna pasa de 3.5 s.", '', '**Hilo visual:** la cobija roja (de la carriola al cuello, y de ahí a la loba) y la lucecita del valle, que siempre es Doña Tuna.', '', '**Edades de Brote:** 8 meses, 3, 7, 10 y 19 años; cambia de tamaño, de pelo de hojas y de forma de moverse.', '', '**Tono:** luz de película, bosque oscuro y humor adulto. Niños reales solo en siluetas o teatro de sombras, vestidos o cubiertos. Sin sangre ni animales sufriendo.', '']
C = {'NARRADORA': 'Narradora', 'BROTE': 'Brote', 'VALE': 'Vale', 'PROFE FOCO': 'Profe', 'DOÑA TUNA': 'Doña Tuna'}; sig = 1; n = 0
for l in B.strip().split('\n'):
    if l[0] == '#': R += ['', '#' + l, '', '| Tiempo | Líneas | Diálogo | Imagen y cámara | Letras | Dato y fuente | Sonido |', '|---|---|---|---|---|---|---|']; continue
    c = [x.strip() or '—' for x in l.split('|')]; assert len(c) == 5, c; a, *b = map(int, c[0].split('-')); b = b[0] if b else a; assert a == sig, (a, sig); sig = b + 1; n += 1
    R.append(f"| {m(V[a - 1]['t'])}–{m(V[b - 1]['f'])} | {c[0].replace('-', '–')} | " + ' / '.join(f'**{C[q]}:** {x}' for q, _, x in T[a - 1:b]) + f' | {c[1]} | {c[2]} | {c[3]} | {c[4]} |')
assert sig == len(T) + 1; open('bosque/STORYBOARD.md', 'w').write('\n'.join(R) + '\n'); print(n, 'escenas', m(V[-1]['f'] + 1))
