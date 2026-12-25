// Escenarios. Cada uno se pinta una sola vez (nítido y desenfocado) y luego se recorre con la cámara.
const K = require('./motor.js'), SAL = require('./salon.js')
const { TINTA, PI, M, lim, ovalo, caja, poli, trazo, en, alfa, degradado, texto, dePie } = K
const { sin, cos, abs, max, min } = Math
const C = ['#e8433f', '#ffc531', '#36b5a6', '#7d5be0', '#4a8dff', '#ff8fb0', '#5cc46a', '#ff8a3d']

function fondo(X0, Y0, AN, AL, pintar) {
  let n, b
  const listo = () => { if (n) return; n = K.createCanvas(AN, AL); const g0 = M.g, t0 = M.t; M.t = 0; M.g = n.getContext('2d'); M.g.lineJoin = M.g.lineCap = 'round'; M.g.translate(-X0, -Y0); pintar(); M.g = g0; M.t = t0
    b = K.createCanvas(AN / 2, AL / 2); const h = b.getContext('2d'); h.filter = 'blur(6px)'; h.drawImage(n, 0, 0, AN / 2, AL / 2) }
  return (borroso, dx = 0) => { listo(); M.g.drawImage(borroso ? b : n, X0 + dx, Y0, AN, AL) }
}
// ---------------------------------------------------------------- piezas
function libros(x, y, an, alto = 100, k = 0) { let a = x; for (let i = 0; a < x + an - 30; i++) { const w = 18 + 14 * abs(sin(i * 7 + k)), h = alto * (.62 + .36 * abs(sin(i * 3 + k * 2))); caja(a, y - h, w, h, 3, C[(i * 3 + k) % 8], 5); trazo([[a + 5, y - h * .7], [a + w - 5, y - h * .7]], '#ffffff88', 4); a += w + 2 } }
function mochila(x, y, c) { trazo([[x, y - 78], [x, y - 52]], TINTA, 9); caja(x - 44, y - 58, 88, 106, 30, c, 8); caja(x - 30, y - 6, 60, 42, 12, '#00000026', 5); trazo([[x - 28, y - 22], [x + 28, y - 22]], '#ffffff99', 5) }
function planta(x, y, s = 1) { en(x, y, s, 0, () => { for (let i = 0; i < 7; i++) { const a = -PI / 2 + (i - 3) * .38; en(0, -70, 1, a + PI / 2, () => { ovalo(0, -80, 24, 82, i % 2 ? '#3fae7c' : '#2f8f6b', 7); trazo([[0, -10], [0, -140]], '#1f6b5288', 4) }) } poli([[-54, -76], [54, -76], [40, 0], [-40, 0]], '#d9683f', 8); caja(-62, -92, 124, 28, 8, '#ef8456', 8) }) }
function globo(x, y, s) { en(x, y, s, 0, () => { caja(-44, -14, 88, 16, 8, '#8a4a2f', 6); trazo([[0, -14], [0, -34]], TINTA, 12); trazo([[-66, -50], [-70, -160, 40, -172]], TINTA, 9); ovalo(0, -98, 62, 62, '#4a8dff', 8); poli([[-40, -124], [-8, -140], [6, -110], [-20, -92], [-44, -98]], '#5cc46a', 4); poli([[10, -92], [44, -100], [36, -62], [14, -58]], '#5cc46a', 4) }) }
function nube(x, y, s) { en(x, y, s, 0, () => { for (const [a, b, r] of [[-80, 10, 54], [-26, -22, 72], [44, -8, 60], [96, 16, 42]]) ovalo(a, b, r, r * .8, '#ffffff'); caja(-120, 10, 250, 48, 24, '#ffffff'); alfa(.5, () => caja(-100, 40, 210, 18, 9, '#cfe4ff')) }) }
function arbol(x, y, s, k = 0) { en(x, y, s, 0, () => { poli([[-24, 0], [-16, -190], [16, -190], [26, 0]], '#8a4a2f', 9); trazo([[0, -120], [44, -170]], TINTA, 18); const v = ['#3fae7c', '#5cc46a', '#f0a33a'][k % 3], o = ['#2f8f6b', '#3c9a4b', '#d5802a'][k % 3]; for (const [a, b, r] of [[-86, -230, 86], [84, -236, 84], [0, -320, 104], [0, -220, 96]]) ovalo(a, b, r, r * .92, o, 9); for (const [a, b, r] of [[-80, -238, 72], [76, -246, 70], [-6, -332, 88], [0, -236, 84]]) ovalo(a, b, r, r * .9, v); for (let i = 0; i < 9; i++) trazo([[-90 + i * 23, -230 - 70 * abs(sin(i * 2))], [-80 + i * 23, -240 - 70 * abs(sin(i * 2)), -70 + i * 23, -228 - 70 * abs(sin(i * 2))]], '#ffffff66', 7) }) }
function arbusto(x, y, s) { en(x, y, s, 0, () => { for (const [a, r] of [[-70, 46], [0, 62], [66, 48]]) ovalo(a, -r * .6, r, r * .8, '#2f8f6b', 8); caja(-104, -34, 206, 34, 12, '#2f8f6b'); for (let i = 0; i < 5; i++) { ovalo(-72 + i * 36, -44 - 12 * (i % 2), 9, 9, i % 2 ? '#ff8fb0' : '#ffe27a', 4) } }) }
function farola(x, y, s = 1) { en(x, y, s, 0, () => { caja(-9, -430, 18, 430, 6, '#4b4560', 7); caja(-24, -26, 48, 26, 8, '#4b4560', 7); trazo([[0, -420], [0, -470, 60, -466]], TINTA, 20); trazo([[0, -420], [0, -470, 60, -466]], '#4b4560', 8); poli([[34, -470], [104, -470], [118, -430], [20, -430]], '#ffc531', 7) }) }
function casa(x, y, an, al, c, techo, k = 0) {
  caja(x, y - al, an, al, 4, c, 9); for (let i = 1; i < al / 46; i++) trazo([[x + 8, y - al + i * 46], [x + an - 8, y - al + i * 46]], '#00000012', 5)
  poli([[x - 44, y - al], [x + an / 2, y - al - 190], [x + an + 44, y - al]], techo, 10); for (let i = 0; i < 3; i++) trazo([[x + an * .5 - (i + 1) * an * .15, y - al - 140 + i * 48], [x + an * .5 + (i + 1) * an * .15, y - al - 140 + i * 48]], '#00000022', 6)
  caja(x + an * .7, y - al - 190, 50, 110, 4, '#a35a34', 8); ovalo(x + an / 2, y - al - 70, 34, 34, '#bfe6ff', 8); trazo([[x + an / 2, y - al - 104], [x + an / 2, y - al - 36]], TINTA, 6)
  const p = k % 2 ? x + an * .18 : x + an * .62; caja(p, y - 200, 108, 200, 10, C[k % 8], 9); caja(p + 20, y - 176, 68, 62, 6, '#bfe6ff', 6); ovalo(p + 88, y - 92, 8, 8, '#ffc531', 5); caja(p - 16, y - 14, 140, 20, 5, '#d9d5de', 7)
  const v = k % 2 ? x + an * .56 : x + an * .12; caja(v, y - 230, 130, 120, 8, '#fff', 8); caja(v + 13, y - 217, 104, 94, 4, '#9fd8ff', 5); poli([[v + 13, y - 217], [v + 52, y - 217], [v + 13, y - 150]], '#ff8fb0', 5); poli([[v + 117, y - 217], [v + 78, y - 217], [v + 117, y - 150]], '#ff8fb0', 5); caja(v - 8, y - 112, 146, 28, 6, '#a35a34', 7); for (let i = 0; i < 5; i++) ovalo(v + 12 + i * 27, y - 120, 13, 13, C[(i + k) % 8], 5)
}
function auto(x, y, s, c, dir = 1) { en(x, y, s, 0, () => { M.g.scale(dir, 1); M.g.beginPath(); M.g.moveTo(-210, -54); M.g.quadraticCurveTo(-206, -118, -130, -122); M.g.quadraticCurveTo(-90, -206, -20, -206); M.g.quadraticCurveTo(70, -206, 104, -122); M.g.quadraticCurveTo(206, -118, 210, -54); M.g.closePath(); K.pinta(c, 10)
  poli([[-104, -124], [-74, -182], [-20, -184], [-20, -124]], '#bfe6ff', 7); poli([[0, -124], [0, -184], [40, -178], [78, -124]], '#bfe6ff', 7); ovalo(190, -88, 14, 16, '#ffe27a', 6); caja(-206, -100, 20, 26, 6, '#e8433f', 5); caja(-214, -62, 428, 24, 10, '#4b4560', 7); trazo([[-8, -112], [-8, -66]], TINTA, 5); trazo([[14, -98], [40, -98]], TINTA, 7)
  for (const d of [-118, 118]) { ovalo(d, -36, 46, 46, '#2f2940', 9); ovalo(d, -36, 21, 21, '#d9d5de', 7); const a = M.t * 9; trazo([[d - cos(a) * 18, -36 - sin(a) * 18], [d + cos(a) * 18, -36 + sin(a) * 18]], TINTA, 5) } }) }
function perro(x, y, s, dir = 1, ph = M.t * 12) { en(x, y, s, 0, () => { M.g.scale(dir, 1); for (const [a, f] of [[-62, 0], [-40, PI], [44, PI], [66, 0]]) trazo([[a, -60], [a + sin(ph + f) * 24, -6]], TINTA, 24), trazo([[a, -60], [a + sin(ph + f) * 24, -6]], '#d99a5b', 11); trazo([[-88, -96], [-124, -120, -122 + sin(M.t * 22) * 16, -150]], TINTA, 22); trazo([[-88, -96], [-124, -120, -122 + sin(M.t * 22) * 16, -150]], '#d99a5b', 9); caja(-96, -118, 188, 78, 38, '#d99a5b', 9); ovalo(-20, -92, 34, 22, '#a86a35'); ovalo(108, -146, 54, 50, '#d99a5b', 9); ovalo(150, -130, 28, 21, '#ffe3c2', 7); ovalo(168, -140, 11, 9, TINTA); ovalo(112, -158, 8, 10, TINTA); en(74, -178, 1, .3, () => ovalo(0, 26, 18, 38, '#a86a35', 7)); trazo([[72, -100], [104, -92]], '#e8433f', 13); poli([[146, -114], [164, -114], [156, -88 + 4 * sin(M.t * 14)]], '#ff6b87', 5) }) }
function balon(x, y, r, a = 0) { en(x, y, 1, a, () => { ovalo(0, 0, r, r, '#ff8a3d', 7); trazo([[-r, 0], [r, 0]], TINTA, 5); trazo([[0, -r], [0, r]], TINTA, 5); trazo([[-r * .7, -r * .7], [-r * .1, 0, -r * .7, r * .7]], TINTA, 5); trazo([[r * .7, -r * .7], [r * .1, 0, r * .7, r * .7]], TINTA, 5) }) }
function avion(x, y, s, a = 0) { en(x, y, s, a, () => { poli([[80, 0], [-70, -44], [-44, 0]], '#ffffff', 6); poli([[80, 0], [-44, 0], [-62, 34]], '#dfe5f2', 6) }) }
function lampara(x, y) { trazo([[x, y - 160], [x, y - 40]], TINTA, 8); caja(x - 150, y - 42, 300, 34, 12, '#fff6cf', 7); alfa(.16, () => poli([[x - 150, y], [x + 150, y], [x + 330, y + 760], [x - 330, y + 760]], '#fff6b0')) }

// ---------------------------------------------------------------- pupitres del salón
function pupitre(x, y, s, cosas = 0) { en(x, y, s, 0, () => { SAL.pupitre(0, 0, false, true)
  const k = cosas % 6
  if (k === 0) { poli([[-60, -24], [58, -24], [72, 22], [-76, 22]], '#fff', 5); for (let i = 0; i < 3; i++) trazo([[-50, -12 + i * 11], [48, -12 + i * 11]], '#93b8e8', 3); en(120, 18, .5, 1.2, () => { caja(-14, -150, 28, 130, 4, '#ffc531', 8); poli([[-14, -20], [14, -20], [0, 14]], '#ffd9a8', 7) }) }
  if (k === 1) { caja(-90, -24, 126, 26, 6, '#7d5be0', 6); caja(-78, -48, 108, 26, 6, '#36b5a6', 6); caja(100, -58, 38, 60, 8, '#4a8dff', 6); caja(106, -76, 26, 20, 5, '#fff', 6) }
  if (k === 2) { caja(-110, -22, 110, 34, 14, '#ff8fb0', 6); trazo([[-96, -6], [-14, -6]], '#fff', 5); ovalo(94, -14, 28, 27, '#e8433f', 6); trazo([[94, -38], [102, -52]], TINTA, 6) }
  if (k === 3) { poli([[-90, -24], [10, -26], [16, 20], [-104, 22]], '#fff', 5); ovalo(-44, -2, 18, 13, '#ffc531', 4); trazo([[-80, 14], [-44, 4, -10, 14]], '#5cc46a', 5); for (let i = 0; i < 4; i++) trazo([[60 + i * 22, 14], [70 + i * 22, -26]], TINTA, 15), trazo([[60 + i * 22, 14], [70 + i * 22, -26]], C[i * 2 % 8], 7) }
  if (k === 4) { caja(-60, -40, 150, 40, 8, '#5cc46a', 6); caja(-48, -62, 124, 24, 8, '#ff8a3d', 6); globo(-130, 6, .42) }
  if (k === 5) { caja(-100, -56, 40, 58, 6, '#e8433f', 6); for (let i = 0; i < 3; i++) trazo([[-92 + i * 12, -56], [-96 + i * 14, -92]], C[i + 2], 9); poli([[-30, -20], [84, -20], [96, 18], [-40, 18]], '#ffe3ae', 5) }
}) }
function silla(x, y, s) { en(x, y, s, 0, () => { for (const d of [-1, 1]) { trazo([[d * 74, -120], [d * 84, 170]], TINTA, 24); trazo([[d * 74, -120], [d * 84, 170]], '#6c6584', 11) } caja(-100, -96, 200, 92, 22, '#e89a52', 9); caja(-82, -80, 164, 22, 10, '#ffffff33') }) }

// ---------------------------------------------------------------- SALÓN visto desde la pizarra: los alumnos miran a la cámara
const aula = fondo(-1100, -300, 3300, 2400, () => {
  caja(-1100, -300, 3300, 1330, 0, degradado(-300, 1000, '#7d6bd6', '#ff9e7a', '#ffc98a')); for (let x = -1080; x < 2200; x += 130) caja(x, -300, 5, 1200, 0, '#ffffff14')
  caja(-1100, 800, 3300, 210, 0, '#8a4b78'); for (let x = -1090; x < 2200; x += 110) caja(x, 824, 84, 166, 8, '#a05f8a'); caja(-1100, 788, 3300, 22, 0, '#ffd9a0', 5)
  caja(-1100, 1000, 3300, 1100, 0, degradado(1000, 1900, '#c56b3f', '#7c3a35')); for (let i = -16; i < 30; i++) trazo([[560 + (i - 6) * 105, 1000], [560 + (i - 6) * 380, 2100]], '#5d2a2e55', 5); for (const y of [1060, 1150, 1280, 1460, 1700, 2000]) trazo([[-1100, y], [2200, y]], '#5d2a2e3a', 5)
  caja(-1100, 984, 3300, 24, 0, '#5b2c50', 5)
  for (const x of [-960, -520]) { caja(x, 170, 380, 560, 16, '#fff3dc', 9); const g = M.g; g.save(); g.beginPath(); g.rect(x + 24, 194, 332, 512); g.clip(); caja(x + 24, 194, 332, 512, 0, degradado(194, 706, '#4a8dff', '#9fd8ff', '#ffe9b0')); nube(x + 170, 330, .8); for (let i = 0; i < 6; i++) ovalo(x + i * 74, 720, 66, 76 + 20 * sin(i * 4 + x), i % 2 ? '#2f8f6b' : '#5cc46a'); g.restore(); caja(x + 182, 186, 16, 530, 0, '#fff3dc', 5); caja(x + 16, 430, 350, 16, 0, '#fff3dc', 5); poli([[x - 30, 150], [x + 90, 150], [x + 20, 620], [x - 30, 660]], '#e8433f', 8); poli([[x + 410, 150], [x + 290, 150], [x + 360, 620], [x + 410, 660]], '#e8433f', 8); caja(x - 50, 132, 480, 28, 12, '#a35a34', 7); caja(x - 24, 716, 428, 32, 8, '#ffd9a0', 7) }
  planta(-90, 786, .8)
  // letras y banderines
  'ABCDEFGHIJKLMN'.split('').forEach((l, i) => { caja(-60 + i * 112, 40, 92, 92, 10, i % 2 ? '#fffaf0' : '#ffe9b8', 6); texto(l, -14 + i * 112, 110, 62, C[i % 8]) })
  // corcho con trabajos
  caja(20, 210, 700, 450, 14, '#a35a34', 9); caja(44, 234, 652, 402, 6, '#e0ac6c', 5); texto('NUESTROS DIBUJOS', 370, 292, 40, '#6b3f2a')
  for (let i = 0; i < 8; i++) en(130 + (i % 4) * 160, 385 + Math.floor(i / 4) * 160, 1, .1 * sin(i * 5), () => { caja(-62, -58, 124, 116, 4, '#fff', 6); const k = i % 4; if (!k) { ovalo(0, -8, 26, 26, '#ffc531', 5); trazo([[-44, 40], [0, 22, 44, 40]], '#5cc46a', 8) } if (k === 1) { poli([[-34, 0], [0, -34], [34, 0]], '#e8433f', 5); caja(-26, 0, 52, 40, 2, '#4a8dff', 5) } if (k === 2) { ovalo(0, 4, 32, 30, '#ff8fb0', 5); ovalo(-11, 0, 4, 5, TINTA); ovalo(11, 0, 4, 5, TINTA); trazo([[-12, 14], [0, 24, 12, 14]], TINTA, 5) } if (k === 3) { trazo([[-40, 30], [-20, -30], [0, 30], [20, -30], [40, 30]], '#7d5be0', 8) } ovalo(0, -52, 9, 9, '#e8433f', 4) })
  // mapa
  caja(770, 210, 420, 280, 8, '#bfe6ff', 9); for (const p of [[[800, 260], [880, 244], [910, 300], [860, 350], [820, 320]], [[860, 370], [900, 372], [890, 450], [866, 430]], [[960, 250], [1040, 240], [1050, 290], [980, 300]], [[970, 320], [1040, 312], [1040, 400], [1000, 430]], [[1060, 244], [1160, 250], [1150, 330], [1080, 330]], [[1110, 390], [1160, 392], [1150, 430], [1112, 426]]]) poli(p, '#5cc46a', 5); caja(750, 196, 460, 22, 10, '#a35a34', 6); caja(750, 484, 460, 22, 10, '#a35a34', 6)
  ovalo(1340, 330, 88, 88, '#e8433f', 9); ovalo(1340, 330, 68, 68, '#fff', 6); for (let i = 0; i < 12; i++) en(1340, 330, 1, i * PI / 6, () => trazo([[0, -58], [0, -50]], TINTA, 5)); trazo([[1340, 330], [1316, 356]], TINTA, 9); trazo([[1340, 330], [1340, 282]], TINTA, 7)
  // mueble con juegos
  caja(770, 560, 440, 430, 10, '#a35a34', 9); for (let i = 0; i < 6; i++) { const x = 788 + (i % 3) * 138, y = 578 + Math.floor(i / 3) * 204; caja(x, y, 128, 192, 5, '#5a2c2a', 5); if (i === 0) libros(x + 6, y + 190, 124, 130, 3); if (i === 1) { caja(x + 14, y + 90, 100, 100, 8, '#ffc531', 7); texto('ARTE', x + 64, y + 152, 32, TINTA) } if (i === 2) { balon(x + 64, y + 146, 44) } if (i === 3) { for (let k = 0; k < 6; k++) caja(x + 12 + (k % 3) * 36, y + 152 - Math.floor(k / 3) * 38, 34, 36, 4, C[k], 5) } if (i === 4) libros(x + 6, y + 190, 124, 110, 8); if (i === 5) { caja(x + 14, y + 80, 100, 110, 8, '#36b5a6', 7); texto('LEGO', x + 64, y + 146, 32, '#fff', 6) } }
  globo(870, 562, .9); planta(1130, 560, .6)
  // percheros con mochilas y puerta
  caja(1250, 520, 330, 34, 8, '#a35a34', 7); for (let i = 0; i < 3; i++) mochila(1310 + i * 106, 634, C[i * 2])
  caja(1650, 210, 370, 780, 10, '#6b3f2a', 9); caja(1676, 236, 318, 754, 6, '#d9783f', 8); caja(1716, 290, 238, 260, 8, '#bfe6ff', 8); caja(1716, 620, 238, 290, 8, '#c56b3f', 7); ovalo(1956, 640, 18, 18, '#ffc531', 7); caja(1730, 134, 210, 62, 10, '#36b5a6', 7); texto('SALA 5B', 1835, 180, 42, '#fff')
  ovalo(1580, 962, 0, 0); caja(1560, 860, 76, 130, 8, '#4b4560', 7)
  poli([[-920, 220], [-180, 200], [900, 1700], [-300, 1900]], '#fff0a824')
})
// posiciones de la clase: [quién, x, y del pupitre, escala, cosas]. El pupitre vacío es una pista del final.
const PUESTOS = [
  ['leo', -560, 1130, .62, 2], ['ana', -130, 1130, .62, 0], ['sofi', 330, 1130, .62, 3], ['dani', 790, 1130, .62, 4], ['tomas', 1240, 1130, .62, 1],
  ['mia', -350, 1275, .8, 5], ['beto', 35, 1275, .8, 0], ['sara', 555, 1275, .8, 1], ['gabi', 1110, 1275, .8, 3],
  ['nico', 270, 1470, 1, 0], ['lola', 830, 1470, 1, 1], [null, -290, 1470, 1, 6], ['hugo', 1400, 1470, 1, 2]]
/* f(quién, i) devuelve las opciones de cada alumno, o null para no dibujarlo. extra(fila) dibuja entre filas. */
function clase(f, extra = () => {}) {
  PUESTOS.forEach(([q, x, y, s, k], i) => {
    if (i === 5 || i === 9) extra(i === 5 ? 1 : 2)
    const o = q ? f(q, i, x, y - 290 * s) : f.vacio
    if (o) K.personaje(o.quien || q, x, y - 140 * s, s, { brazos: [[-70, 132], [80, 134]], fase: i * 1.7, ...o }); pupitre(x, y, s, k)
  }); extra(3)
}
// ---------------------------------------------------------------- SALÓN visto desde atrás: el profe y la pizarra
function frente(borroso, dx = 0) { M.g.save(); M.g.translate(dx, 0); M.g.drawImage(borroso ? SAL.borroso : SAL.nitido, SAL.X0, SAL.Y0, SAL.AN, SAL.AL); M.g.restore() }
function espaldas(f) { // primera fila vista por detrás (invertida respecto a clase())
  for (const [q, x, k] of [['hugo', -280, 2], ['lola', 290, 1], ['nico', 850, 0], [null, 1410, 1]]) { pupitre(x, 1440, .95, k); const o = q && f(q); if (o) K.personaje(o.quien || q, x, 1450, 1.02, { espalda: true, brazos: [[-96, 110], [96, 110]], ...o }); silla(x, 1640, 1.1) }
}
// ---------------------------------------------------------------- PASILLO  x 0..4200, suelo desde y=1080
const pasillo = fondo(-200, 0, 4600, 1900, () => {
  caja(-200, 0, 4600, 1090, 0, degradado(100, 1080, '#ffe9c4', '#ffd19a')); poli([[-200, 0], [4400, 0], [4400, 170], [-200, 170]], '#f2dcc6'); caja(-200, 160, 4600, 26, 0, '#c98f6a', 6); caja(-200, 960, 4600, 130, 0, '#36a08f'); caja(-200, 946, 4600, 18, 0, '#fff3dc', 5)
  caja(-200, 1080, 4600, 820, 0, degradado(1080, 1800, '#e9dccb', '#b9a08f')); for (let f = 0; f < 6; f++) for (let i = -2; i < 40; i++) if ((i + f) % 2) { const y0 = 1080 + [0, 60, 145, 265, 430, 640][f], y1 = 1080 + [60, 145, 265, 430, 640, 860][f], w = y => 125 * (1 + (y - 1080) / 900), x = y => 2100 + (i - 19) * w(y); poli([[x(y0), y0], [x(y0) + w(y0), y0], [x(y1) + w(y1), y1], [x(y1), y1]], '#8fc7c088') }
  caja(-200, 1070, 4600, 22, 0, '#1f6b5e', 6)
  const casilleros = (x, n) => { for (let i = 0; i < n; i++) { const a = x + i * 122, c = ['#4a8dff', '#ff8a3d', '#4a8dff', '#ffc531'][i % 4]; caja(a, 440, 118, 636, 6, c, 8); caja(a + 66, 448, 48, 620, 4, '#00000014'); for (let k = 0; k < 4; k++) trazo([[a + 30, 486 + k * 18], [a + 88, 486 + k * 18]], '#00000044', 6); caja(a + 88, 730, 14, 54, 5, '#fff', 5); texto(String(12 + i + x % 7), a + 58, 620, 28, '#ffffffcc'); if (i % 3 === 1) en(a + 50, 850, 1, .15, () => { caja(-28, -28, 56, 56, 4, C[(i + 3) % 8], 5); ovalo(0, 0, 12, 12, '#fff') }) } caja(x - 6, 424, n * 122 + 8, 22, 5, '#4b4560', 6) }
  const puerta = (x, r, c) => { caja(x, 330, 330, 750, 8, '#6b3f2a', 9); caja(x + 22, 352, 286, 728, 4, c, 8); caja(x + 60, 410, 210, 240, 8, '#bfe6ff', 7); poli([[x + 80, 640], [x + 180, 420], [x + 220, 420], [x + 120, 640]], '#ffffff77'); ovalo(x + 280, 740, 16, 16, '#ffc531', 7); caja(x + 45, 250, 240, 64, 10, '#7d5be0', 7); texto(r, x + 165, 298, 42, '#fff') }
  casilleros(-150, 5); puerta(520, 'SALA 4A', '#5cc46a'); casilleros(910, 6)
  caja(1700, 340, 520, 380, 12, '#a35a34', 9); caja(1722, 362, 476, 336, 4, '#e0ac6c', 5); texto('AVISOS', 1960, 420, 46, '#6b3f2a'); for (let i = 0; i < 6; i++) en(1800 + (i % 3) * 156, 500 + Math.floor(i / 3) * 120, 1, .08 * sin(i * 3), () => { caja(-58, -46, 116, 96, 3, ['#fff', '#ffe27a', '#bfe6ff'][i % 3], 5); for (let k = 0; k < 3; k++) trazo([[-40, -20 + k * 20], [36 - k * 14, -20 + k * 20]], '#00000055', 5); ovalo(0, -42, 8, 8, '#e8433f', 4) })
  caja(1770, 800, 380, 276, 10, '#8fa3b8', 9); caja(1760, 780, 400, 40, 14, '#dfe5ee', 8); trazo([[1860, 780], [1860, 740, 1896, 744]], TINTA, 16); trazo([[2050, 780], [2050, 740, 2086, 744]], TINTA, 16); texto('AGUA', 1960, 930, 50, '#fff', 8)
  puerta(2320, 'SALA 5B', '#d9783f'); casilleros(2710, 4)
  caja(3260, 360, 560, 720, 12, '#8a4a2f', 9); caja(3284, 384, 512, 610, 5, '#ffe9b8', 6); texto('CAMPEONES', 3540, 450, 52, '#8a4a2f'); for (let f = 0; f < 2; f++) { caja(3284, 680 + f * 210, 512, 18, 0, '#8a4a2f', 5); for (let i = 0; i < 3; i++) en(3380 + i * 160, 680 + f * 210, 1, 0, () => { caja(-36, -30, 72, 30, 5, '#4b4560', 6); caja(-8, -60, 16, 34, 0, '#ffc531', 6); for (const d of [-1, 1]) trazo([[d * 36, -128], [d * 70, -110, d * 26, -80]], '#ffc531', 11); poli([[-44, -142], [44, -142], [28, -70], [-28, -70]], f ? '#dfe5ee' : '#ffc531', 7) }) }
  puerta(3940, 'BAÑOS', '#4a8dff'); planta(1690, 1100, .9); planta(2250, 1100, .9); planta(3210, 1100, .9)
  for (let x = 200; x < 4300; x += 760) lampara(x, 230)
})
// ---------------------------------------------------------------- CALLE  x 0..4200, acera y=1080..1230, calzada hasta 1600
const cielo = (x0, an) => { caja(x0, -500, an, 1700, 0, degradado(-300, 1000, '#3f8cff', '#8fd0ff', '#ffeab8')); ovalo(x0 + 700, 40, 110, 110, '#fff4b8'); ovalo(x0 + 700, 40, 170, 170, '#fff4b855'); for (let i = 0; i * 620 < an; i++) nube(x0 + 260 + i * 620, 60 + 130 * abs(sin(i * 2)), 1 + .5 * abs(sin(i * 5))) }
const calle = fondo(-300, -500, 4800, 2400, () => {
  cielo(-300, 4800); for (let i = 0; i < 26; i++) caja(-300 + i * 190, 560 - 220 * abs(sin(i * 3)), 176, 800, 4, i % 2 ? '#a9bfe8' : '#b9cdf0'); for (let i = 0; i < 14; i++) ovalo(-200 + i * 370, 1010, 260, 190, i % 2 ? '#7fcf8a' : '#6abf7c')
  casa(-120, 1080, 520, 420, '#ffe3ae', '#e8433f', 2); casa(610, 1080, 460, 500, '#bfe6ff', '#7d5be0', 1)
  // tienda
  caja(1300, 520, 620, 560, 6, '#ffd2ab', 9); caja(1300, 520, 620, 110, 6, '#e8433f', 9); texto('PANADERÍA', 1610, 598, 68, '#fff'); for (let i = 0; i < 10; i++) poli([[1286 + i * 65, 640], [1351 + i * 65, 640], [1351 + i * 65, 716], [1318 + i * 65, 746], [1286 + i * 65, 716]], i % 2 ? '#fff' : '#ff8a3d', 6); caja(1336, 770, 330, 230, 8, '#9fd8ff', 9); for (let i = 0; i < 4; i++) { ovalo(1390 + i * 72, 968, 34, 22, '#d99a5b', 6); trazo([[1376 + i * 72, 960], [1390 + i * 72, 952]], '#a86a35', 5) } caja(1720, 770, 150, 310, 8, '#8a4a2f', 9); caja(1740, 794, 110, 150, 6, '#9fd8ff', 6)
  casa(2130, 1080, 500, 440, '#ffd0de', '#36a08f', 4); casa(2860, 1080, 540, 520, '#d9f0c4', '#d9683f', 3); casa(3640, 1080, 480, 430, '#ffe3ae', '#4a6fc4', 6)
  for (const x of [470, 1160, 2010, 2730, 3510, 4250]) arbol(x, 1086, 1, Math.round(x / 100))
  for (let x = -280; x < 4400; x += 52) if ((x < -130 || x > 400) && (x < 590 || x > 1080) && (x < 1280 || x > 1930) && (x < 2110 || x > 2640) && (x < 2840 || x > 3410) && (x < 3620 || x > 4130)) poli([[x, 1084], [x, 970], [x + 20, 946], [x + 40, 970], [x + 40, 1084]], '#fff', 6)
  for (const x of [100, 900, 2450, 3300, 3950]) arbusto(x, 1088, .8)
  caja(-300, 1080, 4800, 170, 0, '#e3d8d6'); for (let x = -300; x < 4500; x += 150) trazo([[x, 1084], [x - 50, 1246]], '#00000022', 5); caja(-300, 1240, 4800, 34, 0, '#b8adb5', 6)
  caja(-300, 1270, 4800, 640, 0, degradado(1270, 1800, '#6c6584', '#4b4560')); for (let x = -260; x < 4400; x += 260) poli([[x, 1420], [x + 150, 1420], [x + 140, 1446], [x - 14, 1446]], '#ffe27a')
  for (let i = 0; i < 6; i++) poli([[2600 + i * 78, 1284], [2646 + i * 78, 1284], [2620 + i * 84, 1640], [2560 + i * 84, 1640]], '#ffffffdd')
  for (const x of [560, 1240, 2070, 2790, 3560]) farola(x, 1120); caja(1100, 1010, 54, 100, 10, '#e8433f', 8); ovalo(1127, 1004, 27, 20, '#e8433f', 8)
})
// ---------------------------------------------------------------- PATIO  x 0..3600, suelo desde y=1040
const patio = fondo(-300, -600, 4200, 2700, () => {
  cielo(-300, 4200); for (let i = 0; i < 12; i++) ovalo(-200 + i * 370, 1000, 260, 210, i % 2 ? '#7fcf8a' : '#6abf7c')
  // escuela
  caja(700, 120, 1900, 930, 6, '#ffb98a', 10); for (let i = 1; i < 18; i++) trazo([[706, 120 + i * 52], [2594, 120 + i * 52]], '#00000010', 5); caja(660, 84, 1980, 56, 8, '#8a4b78', 9); caja(1330, -60, 640, 210, 10, '#8a4b78', 10); texto('ESCUELA', 1650, 62, 96, '#ffe27a'); poli([[1300, -56], [1650, -230], [2000, -56]], '#e8433f', 10); ovalo(1650, -116, 44, 44, '#fff', 8); trazo([[1650, -116], [1650, -144]], TINTA, 7); trazo([[1650, -116], [1632, -104]], TINTA, 7)
  trazo([[1650, -226], [1650, -400]], TINTA, 14); poli([[1656, -396], [1800, -372], [1656, -320]], '#36b5a6', 8)
  for (let f = 0; f < 2; f++) for (let i = 0; i < 8; i++) { if (f && (i === 3 || i === 4)) continue; const x = 770 + i * 226, y = 220 + f * 380; caja(x, y, 170, 230, 10, '#fff3dc', 8); caja(x + 16, y + 16, 138, 198, 4, '#8fd0ff', 6); poli([[x + 30, y + 200], [x + 100, y + 20], [x + 126, y + 20], [x + 56, y + 200]], '#ffffff66'); trazo([[x + 85, y + 16], [x + 85, y + 214]], '#fff3dc', 10); caja(x - 12, y + 228, 194, 24, 6, '#8a4b78', 7) }
  caja(1450, 580, 400, 470, 12, '#6b3f2a', 10); for (const d of [0, 1]) { caja(1472 + d * 182, 606, 174, 444, 6, '#36a08f', 8); caja(1496 + d * 182, 640, 126, 180, 6, '#bfe6ff', 7); ovalo(1626 + d * 48, 860, 11, 11, '#ffc531', 6) } for (let i = 0; i < 3; i++) caja(1410 - i * 34, 1040 + i * 26, 480 + i * 68, 28, 4, '#d9d5de', 7)
  for (let i = 0; i < 5; i++) { en(2120 + i * 90, 84, 1, 0, () => { poli([[-30, -46], [30, -46], [22, 0], [-22, 0]], '#d9683f', 7); ovalo(0, -66, 30, 26, '#3fae7c', 6); ovalo(-10, -78, 9, 9, '#ff8fb0', 4) }) }
  caja(-300, 1040, 4200, 1100, 0, degradado(1040, 1900, '#a8dc84', '#6fbf6a')); poli([[1330, 1118], [1970, 1118], [2500, 2100], [600, 2100]], '#efdcc0', 0); poli([[2700, 1130], [3900, 1130], [3900, 1620], [2560, 1620]], '#e89a6a', 8); trazo([[2760, 1370], [3900, 1370]], '#fff', 9)
  for (let i = 0; i < 60; i++) { const x = -260 + (i * 397) % 4100, y = 1090 + (i * 211) % 700; if (x > 900 && x < 2300 || x > 2560) continue; trazo([[x, y], [x + 8, y - 24]], '#4f9f55', 6); trazo([[x + 14, y], [x + 16, y - 20]], '#4f9f55', 6); if (i % 4 === 0) ovalo(x + 40, y - 10, 9, 9, C[i % 8], 4) }
  for (const [x, k] of [[-120, 0], [420, 1], [2750, 0], [3500, 1]]) arbol(x, 1090, 1.35, k)
  // aro de baloncesto, columpio, resbaladilla, banca
  caja(3130, 520, 28, 640, 6, '#4b4560', 8); caja(3010, 440, 270, 190, 10, '#fff', 9); caja(3096, 520, 100, 76, 3, null, 7); ovalo(3146, 640, 64, 16, null, 11); for (let i = 0; i < 5; i++) trazo([[3092 + i * 27, 648], [3110 + i * 18, 724]], '#fff', 6)
  for (const x of [120, 640]) { trazo([[x - 60, 1200], [x, 640], [x + 60, 1200]], TINTA, 30); trazo([[x - 60, 1200], [x, 640], [x + 60, 1200]], '#e8433f', 14) } trazo([[120, 646], [640, 646]], TINTA, 32); trazo([[120, 646], [640, 646]], '#e8433f', 16)
  caja(980, 1020, 300, 26, 8, '#c9773f', 8); caja(980, 950, 300, 40, 8, '#c9773f', 8); for (const x of [1006, 1236]) caja(x, 940, 18, 150, 4, '#4b4560', 7)
  for (const x of [820, 1330, 1990, 2500]) arbusto(x, 1066, .9)
})
function columpio(x, a, f) { en(x, 650, 1, a, () => { for (const d of [-40, 40]) trazo([[d, 0], [d, 380]], TINTA, 8); f && f(); caja(-62, 376, 124, 20, 6, '#ffc531', 7) }) }
// ---------------------------------------------------------------- CUARTO DE NICO  x 0..2200, suelo desde y=1080
const cuarto = fondo(-200, -200, 2700, 2100, () => {
  caja(-200, -200, 2700, 1290, 0, degradado(-100, 1080, '#4f7fd6', '#8fb8f0')); for (let i = 0; i < 26; i++) en(-140 + (i % 9) * 300 + (Math.floor(i / 9) % 2) * 150, 40 + Math.floor(i / 9) * 280, 1, .3 * i, () => { const p = []; for (let k = 0; k < 10; k++) { const r = k % 2 ? 9 : 22; p.push([sin(k * PI / 5) * r, -cos(k * PI / 5) * r]) } poli(p, '#ffffff33') })
  caja(-200, 1050, 2700, 40, 0, '#fff3dc', 7); caja(-200, 1086, 2700, 820, 0, degradado(1086, 1800, '#d99a5b', '#9a5a38')); for (const y of [1150, 1240, 1370, 1540, 1760]) trazo([[-200, y], [2500, y]], '#5d2a2e44', 6)
  ovalo(1150, 1440, 620, 130, '#e8433f', 9); ovalo(1150, 1440, 500, 96, '#ffc531', 7); ovalo(1150, 1440, 360, 62, '#36b5a6', 7)
  // ventana, escritorio, repisa
  caja(880, 190, 460, 480, 16, '#fff3dc', 9); caja(906, 216, 408, 428, 4, degradado(216, 644, '#5aa0ff', '#ffd9a0'), 6); ovalo(1180, 520, 60, 60, '#fff4b8'); nube(1030, 360, .7); for (let i = 0; i < 5; i++) poli([[906 + i * 90, 644], [950 + i * 90, 560], [996 + i * 90, 644]], '#c9604f', 5); caja(1102, 210, 16, 440, 0, '#fff3dc', 5); poli([[850, 170], [980, 170], [900, 700], [850, 720]], '#36b5a6', 8); poli([[1370, 170], [1240, 170], [1320, 700], [1370, 720]], '#36b5a6', 8)
  caja(1480, 330, 520, 26, 6, '#8a4a2f', 8); libros(1490, 330, 250, 110, 5); balon(1800, 286, 40); en(1920, 330, 1, 0, () => { poli([[-26, 0], [-26, -60], [0, -120], [26, -60], [26, 0]], '#fff', 7); ovalo(0, -66, 13, 13, '#4a8dff', 6); poli([[-26, -30], [-48, 0], [-26, 0]], '#e8433f', 6); poli([[26, -30], [48, 0], [26, 0]], '#e8433f', 6) })
  caja(1490, 420, 200, 270, 6, '#2f2940', 8); texto('ROCK', 1590, 490, 52, '#ffc531'); poli([[1590, 510], [1550, 590], [1584, 590], [1566, 660], [1630, 570], [1594, 570]], '#e8433f', 6); caja(1740, 430, 230, 200, 6, '#ffe9b8', 8); ovalo(1855, 520, 56, 46, '#5cc46a', 7); poli([[1810, 500], [1780, 470], [1830, 480]], '#5cc46a', 6); texto('DINO', 1855, 614, 34, TINTA)
  caja(1470, 780, 560, 36, 8, '#c9773f', 9); caja(1500, 812, 130, 270, 4, '#a35a34', 8); caja(1880, 812, 130, 270, 4, '#a35a34', 8); for (let k = 0; k < 3; k++) { ovalo(1945, 850 + k * 84, 9, 9, '#ffc531', 5); trazo([[1884, 892 + k * 84], [2006, 892 + k * 84]], TINTA, 5) } caja(1600, 600, 230, 160, 10, '#4b4560', 9); caja(1616, 616, 198, 128, 4, '#8fd0ff', 5); caja(1694, 758, 44, 24, 0, '#4b4560', 6); globo(1930, 782, .8); caja(1510, 726, 60, 56, 6, '#e8433f', 7)
  // puerta
  caja(2100, 270, 340, 810, 8, '#fff3dc', 9); caja(2126, 296, 288, 784, 4, '#7a4a35', 8)
  // cama
  caja(-60, 660, 60, 430, 14, '#8a4a2f', 9); caja(-20, 900, 780, 150, 20, '#a35a34', 9); caja(-10, 820, 770, 110, 30, '#fff', 9); caja(20, 760, 230, 100, 40, '#ffe9b8', 9); caja(740, 800, 46, 290, 12, '#8a4a2f', 9); caja(0, 1040, 30, 56, 4, '#6b3f2a', 8)
  caja(140, 350, 380, 230, 8, '#ffe3ae', 9); texto('MI', 330, 440, 66, '#e8433f'); texto('ESPACIO', 330, 520, 66, '#7d5be0')
  // desorden
  en(1380, 1230, 1, .2, () => { caja(-50, -34, 100, 40, 8, '#5cc46a', 7) }); for (let i = 0; i < 5; i++) caja(930 + i * 44, 1180 - (i % 2) * 34, 40, 38, 4, C[i], 6); balon(700, 1230, 44); trazo([[1620, 1210], [1660, 1180, 1720, 1214]], '#fff', 34); trazo([[1620, 1210], [1660, 1180, 1720, 1214]], '#e8433f', 10)
})
function despertador(x, y, s, suena) { en(x + (suena ? 6 * sin(M.t * 70) : 0), y, s, suena ? .12 * sin(M.t * 60) : 0, () => { for (const d of [-1, 1]) { ovalo(d * 44, -112, 34, 28, '#ffc531', 7); trazo([[d * 34, -10], [d * 48, 8]], TINTA, 14) } ovalo(0, -58, 66, 64, '#e8433f', 8); ovalo(0, -58, 48, 46, '#fff', 6); trazo([[0, -58], [-20, -40]], TINTA, 8); trazo([[0, -58], [26, -72]], TINTA, 6); if (suena) for (const d of [-1, 1]) for (let i = 0; i < 2; i++) trazo([[d * (96 + i * 26), -130], [d * (116 + i * 30), -90, d * (96 + i * 26), -50]], '#fff', 9) }) }
module.exports = { fondo, C, aula, clase, PUESTOS, frente, espaldas, pasillo, calle, patio, cuarto, columpio, despertador, auto, perro, balon, avion, pupitre, silla, nube, arbol, planta, mochila, libros, globo }
