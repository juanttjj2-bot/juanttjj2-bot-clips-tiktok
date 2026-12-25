// «¿Y si cada mentira te inflara la cabeza?» — mundo: x -700..1900, techo en y=-420, suelo desde y=1180
const K = require('../motor/motor.js')
const { W, H, TINTA, PI, M, lim, suave, sube, rebote, mezcla, ovalo, caja, poli, trazo, en, alfa, degradado, texto, chispas, personaje, subtitulos, bocaDe } = K
const { sin, cos, abs, max, min } = Math

const { X0, Y0, AN, AL, nitido, borroso, ventilador, pupitre } = require('../motor/salon.js')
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
