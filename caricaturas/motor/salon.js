// Salón de clases: mundo x -700..1900, techo en y=-420, suelo desde y=1180
const K = require('./motor.js')
const { TINTA, PI, M, ovalo, caja, poli, trazo, alfa, degradado, texto } = K
const { sin, cos, abs } = Math
const TECHO = -420, VEN = { x: 1010, y: -250 }
// ------------------------------------------------ salón (se dibuja una vez, nítido y desenfocado)
const X0 = -700, Y0 = -1000, AN = 2600, AL = 3400
function salon() {
  caja(X0, Y0, AN, AL, 0, degradado(TECHO, 1180, '#7d6bd6', '#ff9e7a', '#ffc98a'))
  for (let x = -600; x < 1900; x += 130) caja(x, TECHO, 5, 1600, 0, '#ffffff14')
  // techo en perspectiva
  poli([[X0, Y0], [1900, Y0], [1900, TECHO], [X0, TECHO]], degradado(Y0, TECHO, '#fff1d6', '#d9b7c9'))
  for (let i = -8; i < 20; i++) trazo([[560 + (i - 5) * 170, TECHO], [560 + (i - 5) * 420, Y0]], '#a987a855', 5)
  for (const y of [-520, -680, -900]) trazo([[X0, y], [1900, y]], '#a987a855', 5)
  caja(X0, TECHO - 14, AN, 40, 0, '#8c4f6e', 6)
  // zócalo y suelo
  caja(X0, 960, AN, 220, 0, '#8a4b78'); for (let x = -680; x < 1900; x += 110) caja(x, 984, 84, 172, 8, '#a05f8a')
  caja(X0, 948, AN, 22, 0, '#ffd9a0', 5)
  caja(X0, 1180, AN, 1300, 0, degradado(1180, 2100, '#c56b3f', '#7c3a35'))
  for (let i = -14; i < 26; i++) trazo([[560 + (i - 5) * 105, 1180], [560 + (i - 5) * 340, 2400]], '#5d2a2e66', 5)
  for (const y of [1250, 1350, 1490, 1690, 1950]) trazo([[X0, y], [1900, y]], '#5d2a2e44', 5)
  caja(X0, 1160, AN, 26, 0, '#5b2c50', 5)
  // ventana con atardecer
  caja(-330, 120, 440, 700, 20, '#fff3dc', 9)
  M.g.save(); M.g.beginPath(); M.g.rect(-302, 148, 384, 644); M.g.clip()
  caja(-302, 148, 384, 644, 0, degradado(148, 792, '#4a8dff', '#ffb36b', '#ffe08a')); ovalo(-60, 610, 90, 90, '#fff4b8'); ovalo(-60, 610, 140, 140, '#fff4b844')
  for (const [x, y, r] of [[-230, 300, 46], [-180, 280, 62], [-120, 304, 44]]) ovalo(x, y, r, r * .7, '#ffffffdd')
  for (let i = 0; i < 6; i++) ovalo(-300 + i * 84, 800, 70, 90 + 24 * sin(i * 4), i % 2 ? '#2f8f6b' : '#3fae7c'); M.g.restore()
  caja(-118, 140, 16, 660, 0, '#fff3dc', 5); caja(-310, 450, 400, 16, 0, '#fff3dc', 5); caja(-360, 806, 500, 34, 8, '#ffd9a0', 7)
  // pizarra
  caja(200, 250, 720, 520, 18, '#a35a34', 9); caja(228, 278, 664, 464, 8, degradado(278, 742, '#1f6b5e', '#174d4b'), 5)
  texto('TAREA DE HOY', 560, 370, 54, '#fff6cf'); trazo([[330, 396], [560, 408, 790, 394]], '#fff6cf', 6)
  texto('7 × 8 = 56', 440, 500, 40, '#ffffffb0'); texto('9 × 6 = ¿?', 440, 580, 40, '#ffffffb0')
  poli([[690, 640], [840, 640], [840, 480]], null, 0); trazo([[690, 640], [840, 640], [840, 480], [690, 640]], '#ffffffb0', 6)
  caja(250, 764, 620, 24, 6, '#c9773f', 6); caja(600, 750, 60, 16, 5, '#fff', 4); caja(690, 750, 44, 16, 5, '#ffd43b', 4)
  // cartel, reloj y estante
  caja(300, -170, 300, 330, 10, '#ffe9b8', 8); texto('LA', 450, -90, 50, '#e8433f'); texto('VERDAD', 450, -30, 56, '#e8433f'); texto('NO PESA', 450, 34, 50, '#2f8f6b'); ovalo(450, 95, 34, 34, '#ffc531', 6); trazo([[434, 98], [450, 116, 468, 98]], TINTA, 5); ovalo(440, 86, 4, 5, TINTA); ovalo(460, 86, 4, 5, TINTA)
  ovalo(760, 60, 92, 92, '#e8433f', 8); ovalo(760, 60, 72, 72, '#fff', 6); trazo([[760, 60], [760, 12]], TINTA, 8); trazo([[760, 60], [798, 78]], TINTA, 8)
  caja(1040, 330, 460, 850, 14, '#8a4a2f', 9)
  for (let f = 0; f < 4; f++) { caja(1064, 356 + f * 204, 412, 180, 4, '#5a2c2a', 4); let x = 1074
    for (let i = 0; x < 1440; i++) { const a = 24 + 14 * abs(sin(i * 7 + f)), h = 104 + 50 * abs(sin(i * 3 + f * 2)); caja(x, 536 + f * 204 - h, a, h, 4, ['#e8433f', '#ffc531', '#36b5a6', '#7d5be0', '#4a8dff', '#ff8fb0'][(i + f) % 6], 5); x += a + 3 } }
  // haz de luz de la ventana
  poli([[-300, 200], [82, 160], [1150, 1700], [260, 1900]], '#fff0a82e'); poli([[-100, 170], [40, 160], [900, 1560], [600, 1640]], '#fff0a822')
}
const nitido = K.createCanvas(AN, AL), borroso = K.createCanvas(AN / 2, AL / 2)
{ const g0 = M.g; M.g = nitido.getContext('2d'); M.g.lineJoin = M.g.lineCap = 'round'; M.g.translate(-X0, -Y0); salon(); M.g = g0
  const b = borroso.getContext('2d'); b.filter = 'blur(7px)'; b.drawImage(nitido, 0, 0, AN / 2, AL / 2) }

function ventilador(borr) {
  const { x, y } = VEN, a = M.t * 13
  trazo([[x, TECHO], [x, y]], TINTA, 26); trazo([[x, TECHO], [x, y]], '#d9d5de', 12)
  alfa(.25, () => ovalo(x, y + 14, 250, 36, '#fff'))
  for (let i = 0; i < 4; i++) { const k = a + i * PI / 2, c = cos(k), s = sin(k); if (s > 0) continue; aspa(x, y, c, s) }
  ovalo(x, y + 6, 60, 40, '#ffc531', 8); ovalo(x - 18, y - 6, 14, 8, '#fff8')
  for (let i = 0; i < 4; i++) { const k = a + i * PI / 2, c = cos(k), s = sin(k); if (s <= 0) continue; aspa(x, y, c, s) }
}
function aspa(x, y, c, s) { const p = (r, w) => [x + c * r - s * w, y + 14 + (s * r + c * w) * .17]; poli([p(46, -16), p(240, -44), p(250, 0), p(240, 44), p(46, 16)], '#c9773f', 7) }
function pupitre(x, y, hoja, limpio) {
  for (const d of [-1, 1]) caja(x + d * 178 - 13, y + 60, 26, 330, 6, '#4b4560', 7)
  caja(x - 200, y + 34, 400, 120, 12, '#d9783f', 8); caja(x - 184, y + 60, 368, 22, 6, '#00000022')
  poli([[x - 190, y - 34], [x + 190, y - 34], [x + 232, y + 36], [x - 232, y + 36]], '#ffc27a', 8); caja(x - 232, y + 34, 464, 22, 6, '#e89a52', 7)
  if (limpio) return
  if (hoja) { poli([[x - 60, y - 24], [x + 58, y - 24], [x + 72, y + 22], [x - 76, y + 22]], '#fff', 5); texto('TAREA', x - 2, y - 4, 20, '#e8433f'); trazo([[x + 96, y + 16], [x + 150, y - 16]], TINTA, 17); trazo([[x + 96, y + 16], [x + 150, y - 16]], '#4a8dff', 8) }
  else { caja(x - 74, y - 26, 126, 26, 6, '#7d5be0', 6); caja(x - 62, y - 48, 110, 24, 6, '#36b5a6', 6) }
}
module.exports = { X0, Y0, AN, AL, TECHO, VEN, nitido, borroso, ventilador, pupitre }
