# Cómo se anima
Un episodio es una carpeta con `video.js` (tomas), `cosas.js` (objetos), `audio.py`, `COMANDO-VOCES.txt`, `voz.json`, `DATOS.md`, `STORYBOARD.md` y `PUBLICAR.md`. Lo común está en `motor3d/episodio.js`. El mejor manual son la plantilla y los ejemplos. **Ojo:** los ejemplos son anteriores a `episodio.js` y traen su propia copia de esa parte (`prepara`, `pinta`, `encima`); de ellos se copian las tomas, los objetos y los sonidos, no la estructura.

## Una toma
`S(inicio, 'lugar', (u, un, c, l) => { mundo }, (u, un) => { letras }, { osc: .4, ap: 1 })`
- `u` segundos dentro de la toma, `un` de 0 a 1, `l` el lugar, `c` la cámara: `pos, mira, fov, giro, foco, tiembla, flash, gris`. `osc` oscurece el fondo; `ap` lo desenfoca.
- Tiempos de la voz: `l0(n)`, `l1(n)`, `pal(n, k)` (renglón desde 1, palabra desde 0). Los cortes van un pelo antes de la palabra: `pal(4, 8) - .05`.
- Cámara: `med(c, u, x, z, { d, my, push, dur, lat })` plano medio; `cara(...)` acercamiento; `cam(c, p0, p1, m0, m1, fov0, fov1, u, dur)` movimiento que aterriza.
- Ejes: x a la derecha de la imagen, y arriba, z hacia la cámara. Un personaje mide cerca de 1.6 (cabeza en y = 1.3). `g` es su giro.

## Personajes: `pon(nombre, { x, z, g, D, I, ex, cab, cara, sentado, asiento })`
- `D` e `I` son mano derecha (`-1`) e izquierda (`1`). Poses de `E.D` (director.js): `alza`, `ala`, `encoge`, `extiende`, `palma`, `enCara`, `rezo`, `poquito`, `dedoAbajo`, `noDedo`, `senala`, `agarra`, `lapiz`, `corre`, `pies`, `camina`, `sienta`, `mejilla`, `regazo`, `aprieta`, `toma`, `coge`, `hombro`, `brazoDe`, `chocala`, `abraza`, `caricia`, `tomados`. De `poses.js`: `abajo(q, T)`, `saluda(q, T)`, `cintura(q)`, `arriba`, `dedo`, `pecho`.
- `ex`: la expresión. La lista completa está en `EX` de `director.js`; las de siempre son `feliz`, `gozo`, `picaro`, `duda`, `susto`, `enojo`, `triste`.
- La boca se mueve sola con la voz de su personaje, según `voces` de `elenco.json`.
- El elenco se carga en `crea({ elenco: [...] })`. Además del principal hay extras y multitudes en `regreso/elenco2.js` (`masa('fila', 200, (i, r) => ({ x, z, g }))`).

## Lugares
`sala cuarto cocina salon pasillo fiesta futbol parque playa laboratorio azotea espacio barrio metro mapa arena giza linea vacio juzgado trono micro nieve hielo hospital cerebro atomos bano prado`. Uno propio: `lugares: { mio: () => ({ E: escena, anima(t) {}, d: 1 }) }` en `crea`; hay muchos hechos dentro de los `cosas.js` de los ejemplos. Variar: de 6 a 10 por corto.

## Contacto (nada se traspasa)
- Cargar algo: `cosa(X.caja, x, y, z)` y luego `D: coge(-1, X.caja), I: coge(1, X.caja)`. Vaso: `toma(1, centro, radio, alto)`. Botón: `aprieta(1, punto)`. Cara: `mejilla(1)`. Sentarse: `asiento: { frente, g, k }`.
- Tocar a otro: primero poner al otro, luego `hombro(q, N.foco, lado)`, `brazoDe(...)` o `chocala(q, punto, normal)`.
- `objeto.userData.aire = 1` si no es sólido (luz, humo, agua, adornos planos).
- `revisa.sh` avisa: `traspasa`, `se enciman`, `cabezas encimadas`, `brinca`. Se arregla moviendo el objeto, la mano o la distancia entre personajes; nunca apagando el aviso.

## Letras y diagramas (en la segunda función de la toma)
`titulo([['NO', t0], ['TE', t1], ['ENTERAS', t2, 1]], x, y, tamaño)` (1 = palabra clave, o un color), `cifra(150, 'MILLONES DE KM', u, { y })`, `fuente('NOAA, 2023', u)`, `placa`, `chip`, `circulo`, `flecha`, `regla3` (medida entre dos puntos), `nota`, `globo`, `nubeD`, `palomita`. `pan(punto3D)` da su lugar en la pantalla. Posiciones de 0 a 1.
- **Vertical:** letras entre y .10 y .27; personaje centrado; subtítulos en .735. La cabeza no debe pasar de .28 cuando hay letras.
- **Horizontal:** letras a un lado (x .25 o .75, y .20 a .50) y el personaje al otro, con `lat` y `dx` de `med`; subtítulos en .925. La plantilla está compuesta en vertical: si el episodio es horizontal, recolocar las letras de cada toma.

## Sonido (`from sonido import *`)
`L(n)`, `F(n)` inicio y fin del renglón; `P(n, k)` palabra; `C(n, k)` un pelo antes.
- Música (inicio, fin, tempo): `fiesta travieso tierno tenso marcha ranchero maravilla`; `cajita`, `fanfarria`, `tuba`.
- Efectos (segundo, …): `soplo golpe clic desliza burbuja pop ding freno gentio muerde zumba magia papel pum tictac cuenta latido grillo viento cartel estornudo caja_r moneda plato_r llanto bocina chispazo apaga prende rechina gas_s destapa burbujas splash agua_s lluvia eructo traga vidrio cierra gallo sirena estruendo sube vuela paso_s tropel murmullo plop flama silbido interr teclas candado_s`. Sus parámetros se ven en `herramientas/sonido.py`.
- Callar la música de .2 a .4 s antes de cada golpe fuerte.

## Objetos
En `cosas.js`, un `THREE.Group` con la base en y = 0. `mete(grupo, geometría, material, x, y, z, { b: grosor de línea })` agrega la pieza con su contorno; `toon(color)` es el material; `lienzo` y `textura` sirven para letreros. Geometrías en `motor3d/utileria.js`. Antes de hacer uno nuevo, buscarlo: `grep -n "export function" ejemplos/*/cosas.js motor3d/utileria.js`.

## Si algo falla
- `escena is not defined`: leer la primera línea `ERROR`; es un error de `video.js` o `propios.js`.
- `PALABRA n k`: ese renglón no tiene tantas palabras; ver la salida de `voz.sh`.
- Un cuadro suelto en grande: `ANCHO=1080 bash herramientas/cuadros.sh EPISODIO 120,121 2 900`.
