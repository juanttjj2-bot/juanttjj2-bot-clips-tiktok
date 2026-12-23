// «¿Y si cada mentira te inflara la cabeza?» — mundo: x -700..1900, techo en y=-420, suelo desde y=1180
const K = require('../motor/motor.js')
const { W, H, TINTA, PI, M, lim, suave, sube, rebote, mezcla, ovalo, caja, poli, trazo, en, alfa, degradado, texto, chispas, personaje, subtitulos, bocaDe } = K
const { sin, cos, abs, max, min } = Math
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
function pupitre(x, y, hoja) {
  for (const d of [-1, 1]) caja(x + d * 178 - 13, y + 60, 26, 330, 6, '#4b4560', 7)
  caja(x - 200, y + 34, 400, 120, 12, '#d9783f', 8); caja(x - 184, y + 60, 368, 22, 6, '#00000022')
  poli([[x - 190, y - 34], [x + 190, y - 34], [x + 232, y + 36], [x - 232, y + 36]], '#ffc27a', 8); caja(x - 232, y + 34, 464, 22, 6, '#e89a52', 7)
  if (hoja) { poli([[x - 60, y - 24], [x + 58, y - 24], [x + 72, y + 22], [x - 76, y + 22]], '#fff', 5); texto('TAREA', x - 2, y - 4, 20, '#e8433f'); trazo([[x + 96, y + 16], [x + 150, y - 16]], TINTA, 17); trazo([[x + 96, y + 16], [x + 150, y - 16]], '#4a8dff', 8) }
  else { caja(x - 74, y - 26, 126, 26, 6, '#7d5be0', 6); caja(x - 62, y - 48, 110, 24, 6, '#36b5a6', 6) }
}
function pegatina(s, t0, y = 400) { const u = M.t - t0; if (u < 0 || u > 1.5) return
  en(W / 2, y, rebote(t0, .3) * (1 - suave((u - 1.35) / .15)), -.06 + .02 * sin(u * 20) * Math.exp(-u * 3), () => { M.g.font = '92px Mont'; const a = M.g.measureText(s).width; caja(-a / 2 - 46, -86, a + 92, 146, 34, TINTA); caja(-a / 2 - 36, -76, a + 72, 126, 28, '#e8433f'); caja(-a / 2 - 36, -76, a + 72, 40, 20, '#ffffff22'); texto(s, 0, 20, 92, '#fff', 0) }) }

module.exports = function cuadro(T) {
  const { lineas, env, total } = T, L = {}; for (const l of lineas) L[l.id] = l
  const t = M.t, g = M.g, S = i => L[i].s, E = i => L[i].e
  const hab = (q) => bocaDe(lineas.find(l => l.quien === q && t >= l.s && t <= l.e), env)
  const TV = E('13') + .05, FV = 1.7                     // vuelo al desinflarse
  const atras = E('02') + .02, IP = E('14') + .15        // rebobinado; se infla el profe

  // ------------------------------ estado de Nico
  const silla = { x: 270, y: 1330 }
  let n = { x: silla.x, y: silla.y, hs: 1, giro: 0, cara: 'normal', mira: [.4, -.5], brazos: [[-70, 132], [80, 134]], pier: null }
  const inf = (a, de, h) => mezcla(de, h, rebote(a, .55)) + .05 * sin((t - a) * 26) * Math.exp(-max(0, t - a) * 5) * (t > a)
  const flota = () => ({ dx: 26 * sin(t * 1.7), dy: 16 * sin(t * 2.3), giro: .07 * sin(t * 1.9) })
  const alTecho = () => { const f = flota(); n.x = 330 + f.dx * 1.6; n.y = 262 + f.dy * .4; n.giro = f.giro; n.hs = 2.35; n.pier = 'cuelga'; n.brazos = [[-170, 60 + 26 * sin(t * 13)], [170, 60 - 26 * sin(t * 13)]] }
  if (t < S('03') - .1) { alTecho(); n.cara = 'susto'; n.mira = t < S('02') ? [.1, .2] : [.9, -.2] }
  else if (t < S('05')) { if (t > S('04') - .1) { n.cara = 'feliz'; n.mira = [.6, -.3]; n.brazos = [[-150, 20 + 10 * sin(t * 9)], [150, 20 - 10 * sin(t * 9)]] } }
  else if (t < S('08')) { n.hs = inf(S('05'), 1, 1.42); n.cara = t < S('07') - .1 ? 'susto' : 'orgullo'; n.mira = t < S('07') - .1 ? [0, -.9] : [.8, 0] }
  else if (t < S('11')) { n.hs = inf(S('08'), 1.42, 1.85); const u = sube(S('08') + .35, 1.5), f = flota(); n.x = silla.x + f.dx * u; n.y = mezcla(silla.y, 800, u) + f.dy * u; n.giro = f.giro * u; n.pier = 'cuelga'; n.cara = t < S('10') - .1 ? 'susto' : 'feliz'; n.mira = [.7, .8]; n.brazos = [[-165, 50 + 30 * u * sin(t * 12)], [165, 50 - 30 * u * sin(t * 12)]] }
  else if (t < TV) { const u = sube(S('11') + .2, 1.0), y0 = 800, x0 = n.x; alTecho(); n.hs = inf(S('11'), 1.85, 2.35); n.y = mezcla(y0, n.y, u); n.x = mezcla(silla.x, n.x, u)
    if (t > S('12') - .1) n.x += 60 * sube(S('12'), 1.6) + 6 * sin(t * 40); n.cara = t > S('13') - .1 ? 'llanto' : 'susto'; n.mira = t > S('13') - .1 ? [0, .3] : [.95, -.1] }
  else if (t < TV + FV) { const u = (t - TV) / FV, k = 1 - u; n.x = mezcla(390, silla.x, u) + 470 * sin(u * PI * 3) * k ** .6; n.y = mezcla(262, 1250, u) + 330 * sin(u * PI * 4) * k; n.hs = mezcla(2.35, .5, u ** .8) + .08 * sin(t * 70) * k; n.giro = u * PI * 6; n.cara = 'mareo'; n.pier = 'cuelga'; n.brazos = [[-190, -20], [190, -20]] }
  else { const a = TV + FV; n.hs = .5 + .5 * rebote(a + .35, .4); n.y = silla.y + 20 * sin((t - a) * 24) * Math.exp(-(t - a) * 6); n.cara = t < a + .8 ? 'mareo' : t < IP ? 'normal' : 'susto'; n.mira = t < IP + .5 ? [.5, -.7] : [.3, -1] }

  // ------------------------------ Profe y Lola
  let p = { x: 600, y: 860, hs: 1, giro: 0, cara: 'sospecha', mira: [-.6, .6], brazos: [[-88, 150], [88, 150]], pier: 'firme' }
  if (t > S('08') && t < TV) p = { ...p, cara: 'susto', mira: [-.5, t > S('11') ? -1 : -.3] }
  if (t > S('09') - .1 && t < S('10') - .1) p = { ...p, cara: 'sospecha', mira: [-.7, 0], brazos: [[-88, 150], [150, -10]] }
  if (t >= TV) p = { ...p, cara: t > S('14') - .15 ? 'orgullo' : 'susto', mira: t > S('14') - .15 ? [0, 0] : [sin(t * 9), -.4], brazos: t > S('14') - .15 ? [[-88, 150], [40, 84]] : p.brazos }
  if (t >= IP) { const u = sube(IP + .35, .95); p.hs = inf(IP, 1, 2.35); p.x = mezcla(600, 470, u) + 24 * sin(t * 1.7) * u; p.y = mezcla(860, 132, u) + 8 * sin(t * 2.3) * u; p.giro = .06 * sin(t * 1.9) * u; p.cara = 'susto'; p.mira = [t > S('15') ? .95 : 0, .1]; p.pier = 'cuelga'; p.brazos = [[-170, 60 + 26 * sin(t * 13)], [170, 60 - 26 * sin(t * 13)]] }
  let l = { cara: 'normal', mira: [-.6, -.3] }
  if (t > S('05')) l = { cara: 'susto', mira: [-.8, -.2] }
  if (t > S('06') - .1 && t < S('08')) l = { cara: 'sospecha', mira: [-.8, 0] }
  if (t > S('08') && t < TV) l = { cara: 'susto', mira: [-.7, -1] }
  if (t > TV + FV) l = t < IP ? { cara: 'feliz', mira: [-.7, 0] } : { cara: 'susto', mira: [-.4, -1] }

  // ------------------------------ planos de cámara: [inicio, x, y, zoom, x2, y2, zoom2, fondoBorroso]
  const cab = (x, y, s, hs) => [x, y - 150 * s * hs]
  const [nx, ny] = cab(n.x, n.y, 1, n.hs), [px, py] = cab(p.x, p.y, .86, p.hs)
  const cara = (x, y, z, dz = .1) => [x, y + 170 / z, z, x, y + 170 / z, z + dz, 1]
  const planos = [
    [0, 420, 700, .62, 430, 330, .92, 0],
    [S('02') - .05, 430, 330, .92, 470, 250, 1.02, 0],
    [S('03') - .15, ...cara(600, 735, 1.75)],
    [S('04') - .15, ...cara(290, 1180, 1.6)],
    [S('05') - .05, 420, 1130, 1.12, 400, 1090, 1.24, 0],
    [S('06') - .1, ...cara(830, 1225, 1.75)],
    [S('07') - .1, ...cara(290, 1120, 1.4)],
    [S('08') - .05, 460, 1120, .98, 460, 840, .98, 0],
    [S('09') - .1, ...cara(620, 735, 1.7)],
    [S('10') - .1, ...cara(nx * .5 + 135, ny, 1.2)],
    [S('11') - .05, 480, 760, .9, 560, 200, .92, 0],
    [S('12') - .1, 640, 120, 1.12, 700, 60, 1.3, 0],
    [S('13') - .1, ...cara(nx, ny, 1.05, .16)],
    [TV, 560, 640, .72, 540, 820, .76, 0],
    [TV + FV, 430, 1180, 1.25, 400, 1170, 1.36, 0],
    [S('14') - .12, ...cara(600, 735, 1.7, .16)],
    [IP + .3, 520, 700, .95, 520, 330, .84, 0],
    [S('15') - .05, 540, 330, .84, 560, 280, .95, 0]
  ]
  let i = planos.length - 1; while (i && t < planos[i][0]) i--
  const q = planos[i], fin = (planos[i + 1] || [total])[0], u = i === 0 ? suave((t - q[0]) / 1.5) : suave((t - q[0]) / (fin - q[0]))
  let cx = mezcla(q[1], q[4], u), cy = mezcla(q[2], q[5], u), z = mezcla(q[3], q[6], u)
  for (const [a, f] of [[S('05'), 14], [S('08'), 14], [S('11'), 18], [TV + FV, 34], [IP, 14], [IP + 1.1, 24]]) if (t > a && t < a + .5) { const k = f * Math.exp(-(t - a) * 9); cx += k * sin(t * 90); cy += k * cos(t * 77) }

  // ------------------------------ dibujo
  g.save(); g.lineJoin = g.lineCap = 'round'
  g.fillStyle = '#fff1d6'; g.fillRect(0, 0, W, H)
  g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-cx, -cy)
  g.save(); g.translate((cx - 540) * .06, 0); g.drawImage(q[7] ? borroso : nitido, X0, Y0, AN, AL); g.restore()
  if (p.pier === 'firme') ovalo(p.x, 1236, 130, 22, '#2b1a3d55')
  ventilador()
  const arriba = n.y < 1100
  const profe = () => personaje('profe', p.x, p.y, .86, { cabeza: p.hs, giro: p.giro, brazos: p.brazos, piernas: p.pier, cara: p.cara, mira: p.mira, boca: hab('profe'), fase: 1 })
  if (p.hs < 1.05) profe()
  const solo = [S('03') - .15, S('09') - .1, S('14') - .12].includes(q[0]) // primer plano del profe: sin niños cortados delante
  if (!solo) personaje('lola', 830, 1385, 1, { ...l, brazos: [[-70, 116], [70, 116]], boca: hab('lola'), fase: 2, inclina: t > S('06') - .1 && t < S('07') ? -.1 : 0 })
  if (!solo) pupitre(830, 1500, false)
  const nico = () => {
    if (t > TV && t < TV + FV) for (let k = 1; k < 9; k++) { const v = t - k * .045, w = lim((v - TV) / FV), h = 1 - w; if (v < TV) break
      alfa(.75 - k * .08, () => ovalo(mezcla(390, silla.x, w) + 470 * sin(w * PI * 3) * h ** .6, mezcla(262, 1250, w) + 330 * sin(w * PI * 4) * h, 20 + k * 8, 18 + k * 7, '#fff', 5)) }
    personaje('nico', n.x, n.y, 1, { cabeza: n.hs, giro: n.giro, brazos: n.brazos, piernas: n.pier, cara: n.cara, mira: n.mira, boca: hab('nico') })
  }
  if (!arriba && !solo) nico()
  if (!solo) pupitre(270, 1470, true)
  if (arriba && !solo) nico()
  if (p.hs >= 1.05) profe()
  chispas(nx, ny, S('05') + .05, 14, 330); chispas(nx, ny, S('08') + .05, 14, 400); chispas(nx, ny, S('11') + .05, 16, 480); chispas(silla.x, 1230, TV + FV, 16, 380); chispas(px, py, IP + .05, 16, 440)
  for (let k = 0; k < 34; k++) ovalo(-200 + (k * 263) % 1500 + 24 * sin(t * .7 + k), -300 + (k * 417) % 1900 + 20 * cos(t * .6 + k * 2), 4, 4, '#fff6c4aa')
  g.restore()

  // ------------------------------ capa de pantalla
  const v = g.createRadialGradient(W / 2, H * .45, 620, W / 2, H * .45, 1250); v.addColorStop(0, '#2b1a3d00'); v.addColorStop(1, '#2b1a3d80'); g.fillStyle = v; g.fillRect(0, 0, W, H)
  g.lineJoin = 'round'
  pegatina('MENTIRA 1', S('05') + .3); pegatina('MENTIRA 2', S('08') + .3); pegatina('MENTIRA 3', S('11') + .3); pegatina('¡FIUUUU!', TV + .15); pegatina('MENTIRA 4', IP + .3)
  if (t > atras && t < S('03') - .1) { const a = t - atras // rebobinado
    alfa(.35, () => { g.fillStyle = '#4a8dff'; g.fillRect(0, 0, W, H) })
    for (let k = 0; k < 16; k++) alfa(.6, () => { g.fillStyle = '#fff'; g.fillRect(0, (k * 137 + a * 5200) % H, W, 6 + k % 4 * 6) })
    for (const d of [0, 1]) poli([[500 - d * 150 + 70, 760], [500 - d * 150 - 60, 860], [500 - d * 150 + 70, 960]], '#fff', 12)
    texto('UN MINUTO ANTES', W / 2, 1110, 88, '#fff', 22) }
  const c = t - q[0]; if (i && c < .07) alfa(.5 * (1 - c / .07), () => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H) })
  subtitulos(lineas)
}
