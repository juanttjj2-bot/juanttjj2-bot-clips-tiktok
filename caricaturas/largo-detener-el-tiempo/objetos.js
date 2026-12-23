// Objetos y ayudas compartidas por todas las partes del video
const K = require('../motor/motor.js')
const { W, H, TINTA, PI, M, lim, suave, sube, rebote, mezcla, ovalo, caja, poli, trazo, en, alfa, degradado, texto, personaje } = K
const { sin, cos, min, max, abs } = Math

function reloj(x, y, s, { giro = 0, hora = 8, brillo = 0, pulsa = 0, roto = 0, cadena = 1 } = {}) {
  if (brillo) for (let i = 0; i < 12; i++) en(x, y, s, M.t * .4 + i * PI / 6, () => alfa(.35 * brillo, () => poli([[0, 90], [34, 330], [-34, 330]], '#ffe27a')))
  en(x, y, s, giro, () => {
    if (cadena) { trazo([[0, -150], [60, -230, 150, -200], [230, -170, 260, -240]], TINTA, 20); trazo([[0, -150], [60, -230, 150, -200], [230, -170, 260, -240]], '#e8a823', 9) }
    caja(-24, -158 + pulsa * 16, 48, 50, 12, '#ff5a4d', 8); ovalo(0, 0, 124, 124, '#ffc531', 10)
    const g = M.g; ovalo(-24, -26, 88, 84, '#ffe48a55'); ovalo(0, 0, 96, 96, '#fffaf0', 7)
    for (let i = 0; i < 12; i++) en(0, 0, 1, i * PI / 6, () => trazo([[0, -82], [0, i % 3 ? -74 : -64]], TINTA, i % 3 ? 5 : 9))
    en(0, 0, 1, hora * PI / 6, () => trazo([[0, 0], [0, -44]], TINTA, 12)); en(0, 0, 1, hora * 2 * PI, () => trazo([[0, 0], [0, -66]], TINTA, 8)); ovalo(0, 0, 10, 10, '#ff5a4d', 5)
    trazo([[-70, -34], [-52, -66, -20, -78]], '#ffffff', 9)
    if (roto) trazo([[-60, -70], [-10, -20], [-30, 14], [40, 80]], TINTA, 6)
  })
}
function cajaProhibida(x, y, s) { en(x, y, s, 0, () => { caja(-120, -120, 240, 130, 8, '#c98f55', 9); caja(-134, -150, 268, 42, 8, '#dfa86a', 9); caja(-88, -92, 176, 72, 6, '#fff', 5); texto('NO', 0, -60, 34, '#e8433f'); texto('TOCAR', 0, -30, 34, '#e8433f') }) }
function canica(x, y, r, c) { ovalo(x, y, r, r, c, 7); trazo([[x - r * .5, y + r * .3], [x, y - r * .5, x + r * .5, y + r * .2]], '#ffffffaa', r * .22); ovalo(x - r * .35, y - r * .4, r * .18, r * .18, '#fff') }
function trompo(x, y, s, giro = 0) { en(x, y, s, giro, () => { poli([[-70, -40], [70, -40], [44, 30], [0, 84], [-44, 30]], '#e8433f', 9); caja(-74, -58, 148, 34, 14, '#36b5a6', 8); caja(-12, -92, 24, 38, 8, '#c98f55', 7); trazo([[0, 84], [0, 112]], TINTA, 10); trazo([[-54, 0], [0, 16, 54, 0]], '#ffd43b', 10) }) }
function fotoClase(x, y, s, giro = 0) { en(x, y, s, giro, () => {
  caja(-230, -170, 460, 340, 6, '#fff8e6', 8); const g = M.g; g.save(); g.beginPath(); g.rect(-206, -146, 412, 254); g.clip(); caja(-206, -146, 412, 254, 0, '#8fc7c0')
  personaje('nico', -130, 30, .42, { cara: 'feliz', brazos: [[-100, 170], [100, 170]] }); personaje('lola', 0, 30, .42, { cara: 'feliz' }); personaje('ninoprofe', 130, 30, .42, { cara: 'orgullo' }); g.restore()
  texto('MI SALÓN', 0, 150, 34, TINTA) }) }
function mosca(x, y, s, aletea = 1) { const a = aletea ? sin(M.t * 90) * .5 : .3; en(x, y, s, 0, () => { for (const d of [-1, 1]) en(d * 12, -14, 1, d * (.7 + a), () => ovalo(0, -40, 18, 44, '#dff3ffcc', 5)); ovalo(0, 0, 34, 27, '#4a3b63', 7); for (const d of [-1, 1]) { ovalo(d * 15, -10, 13, 15, '#fff', 5); ovalo(d * 13, -8, 5, 6, TINTA) } ; trazo([[-8, 12], [0, 18, 8, 12]], '#fff', 4) }) }
function lapiz(x, y, s, giro) { en(x, y, s, giro, () => { poli([[0, 0], [-17, -46], [17, -46]], '#ffd9a8', 6); poli([[0, 0], [-7, -18], [7, -18]], TINTA); caja(-18, -210, 36, 166, 3, '#ffc531', 7); caja(-18, -232, 36, 26, 3, '#bcd3dc', 6); caja(-18, -258, 36, 30, 9, '#ff7f95', 7) }) }
function pastel(x, y, s) { en(x, y, s, 0, () => { ovalo(0, 10, 92, 20, '#fff', 7); poli([[-62, -52], [62, -52], [62, 6], [-62, 6]], '#ffe3ae', 7); caja(-62, -32, 124, 14, 0, '#ff8fa3'); caja(-68, -72, 136, 30, 14, '#ff6b87', 7); ovalo(0, -86, 19, 18, '#e8433f', 6); trazo([[0, -102], [8, -116, 20, -114]], '#2f8f6b', 7) }) }
const cuchara = () => { trazo([[0, 20], [14, -78]], TINTA, 18); trazo([[0, 20], [14, -78]], '#dfe5ee', 8); ovalo(18, -98, 20, 27, '#dfe5ee', 7); ovalo(18, -112, 18, 14, '#ff8fa3', 5) }
const tiza = () => { trazo([[0, -12], [6, -52]], TINTA, 22); trazo([[0, -12], [6, -52]], '#fff', 12) }

// mundo detenido: todo lo ya dibujado se vuelve gris azulado dentro de un círculo de radio r (en pantalla)
function gris(r = 9999, x = W / 2, y = H / 2) {
  const g = M.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.arc(x, y, r, 0, 2 * PI); g.clip()
  g.globalCompositeOperation = 'color'; g.fillStyle = '#7f92bd'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#1d2a5522'; g.fillRect(0, 0, W, H); g.restore()
  if (r < W * 1.2) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.arc(x, y, r, 0, 2 * PI); g.strokeStyle = '#fff7c9'; g.lineWidth = 22; g.stroke(); g.restore() }
}
function rebobina(t0, dur, rotulo, abajo) {
  const a = M.t - t0; if (a < 0 || a > dur) return; const g = M.g
  alfa(.35, () => { g.fillStyle = '#4a8dff'; g.fillRect(0, 0, W, H) })
  for (let k = 0; k < 14; k++) alfa(.55, () => { g.fillStyle = '#fff'; g.fillRect(0, (k * 137 + a * 4200) % H, W, 5 + k % 4 * 5) })
  for (const d of [0, 1]) poli([[W / 2 + 80 - d * 150, H / 2 - 220], [W / 2 - 50 - d * 150, H / 2 - 120], [W / 2 + 80 - d * 150, H / 2 - 20]], '#fff', 12)
  texto(rotulo, W / 2, H / 2 + 120, 100, '#fff', 24); if (abajo) texto(abajo, W / 2, H / 2 + 220, 74, '#ffd60a', 20)
}
// fondo de rayos para insertos a pantalla completa
function rayos(c1, c2) { const g = M.g; g.fillStyle = c1; g.fillRect(0, 0, W, H); for (let i = 0; i < 18; i++) en(W / 2, H / 2, 1, M.t * .18 + i * PI / 9, () => poli([[0, 0], [130, 1500], [-130, 1500]], c2)) }
// cámara: elige el plano activo de [inicio, x,y,z, x2,y2,z2] y la interpola con suavidad
function camara(planos, total) { let i = planos.length - 1; while (i && M.t < planos[i][0]) i--; const q = planos[i], f = (planos[i + 1] || [total])[0], u = suave((M.t - q[0]) / (f - q[0])); return { i, q, u, x: mezcla(q[1], q[4], u), y: mezcla(q[2], q[5], u), z: mezcla(q[3], q[6], u), t: M.t - q[0] } }
module.exports = { reloj, cajaProhibida, canica, trompo, fotoClase, mosca, lapiz, pastel, cuchara, tiza, gris, rebobina, rayos, camara }
