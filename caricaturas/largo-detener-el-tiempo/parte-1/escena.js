// Parte 1: el gancho, la mañana de Nico, el examen sorpresa y el reloj
const K = require('../../motor/motor.js'), E = require('../../motor/mundo.js'), O = require('../objetos.js')
const { W, H, TINTA, PI, M, lim, suave, sube, rebote, mezcla, ovalo, caja, poli, trazo, en, alfa, degradado, texto, chispas, personaje, dePie, camina, subtitulos, bocaDe, cuando, vineta, pegatina } = K
const { sin, cos, abs, min, max } = Math
const hacia = (x, y, a, b) => [lim((a - x) / 320, -1, 1), lim((b - y) / 260, -1, 1)] // mirada de (x,y) hacia (a,b)

function escritorioProfe() { // el hueco del centro esconde la caja
  const x = 1330, y = 1010
  ovalo(x, y + 330, 270, 22, '#2b1a3d55')
  caja(x - 220, y + 24, 440, 300, 10, '#8a4a2f', 9); caja(x - 118, y + 60, 236, 264, 4, '#3a1f2c', 6)
  for (const d of [-1, 1]) for (const [a, h] of [[64, 104], [184, 116]]) { caja(x + d * 168 - 40, y + a, 80, h, 6, '#a35a34', 6); ovalo(x + d * 168, y + a + 54, 9, 9, '#ffc531', 5) }
  O.cajaProhibida(x, y + 312, .82)
  caja(x - 250, y, 500, 40, 10, '#c9773f', 9); caja(x - 200, y - 26, 130, 26, 5, '#36b5a6', 6); caja(x - 186, y - 50, 112, 24, 5, '#e8433f', 6)
  E.globo(x + 190, y, .85); ovalo(x + 90, y - 30, 29, 29, '#e8433f', 7); trazo([[x + 90, y - 56], [x + 96, y - 74]], TINTA, 7)
  caja(x - 40, y - 54, 44, 54, 8, '#fff', 7); trazo([[x + 4, y - 44], [x + 26, y - 30, x + 4, y - 14]], TINTA, 8); texto('#1', x - 18, y - 16, 26, '#e8433f')
}
const examen = (r = 0) => en(0, -58, 1, r, () => { poli([[-46, -70], [46, -70], [46, 50], [-46, 50]], '#fff', 7); texto('EXAMEN', 0, -42, 20, '#e8433f'); for (let i = 0; i < 4; i++) trazo([[-32, -24 + i * 18], [32 - (i % 2) * 12, -24 + i * 18]], '#9aa7c4', 4) })
// pequeñas acciones para que cada alumno haga algo distinto
function vida(i, t) {
  const k = i % 5, f = i * 1.9
  if (k === 0) return { brazos: [[-70, 132], [84 + 10 * sin(t * 6 + f), 124]], mira: [.2, .9], enMano: [1, () => O.lapiz(4, 14, .42, .5)] }
  if (k === 1) return { inclina: .07 * sin(t * 2 + f), mira: [.9, .1], gira: .4 }
  if (k === 2) return { brazos: [[-52, 40], [84, 134]], inclina: -.1, mira: [-.2, -.5] }
  if (k === 3) return { mira: [-.9, .1], gira: -.4, cara: 'feliz' }
  return { inclina: .05 * sin(t * 3 + f), mira: [.1 * sin(t), -.3] }
}

module.exports = function cuadro(T) {
  const L = {}; for (const l of T.lineas) L[l.id] = l
  const t = M.t, g = M.g, s = i => L[i].s, e = i => L[i].e, w = (i, p, n) => cuando(L[i], p, n)
  const habla = q => bocaDe(T.lineas.find(l => l.quien === q && t >= l.s && t <= l.e), T.env) // boca abierta SOLO en su propia línea
  const BOTON = w('03', 'botón') - .55, REW = e('04') - .1, M1 = REW + 1.15, M2 = M1 + 2.75, M3 = M2 + 2.75, P5 = s('05') - .15, EX = w('05', 'examen') - .35
  const CAE = w('08', 'cae'), RUEDA = w('08', 'rueda'), AHI = w('08', 'ahí'), APR = w('10', 'aprietas'), CLIC = w('11', 'clic'), LOLA = w('11', 'lola') - .12, PROFE = w('11', 'profe') - .15, FIN = e('12') + .3
  const helado = t > CLIC, tm = helado ? CLIC : t
  let cam
  const aire = (n, x0, y0, an, al) => { for (let k = 0; k < n; k++) ovalo(x0 + (k * 263) % an + 24 * sin(M.t * .7 + k), y0 + (k * 417) % al + 20 * cos(M.t * .6 + k * 2), 4, 4, '#fff6c4aa') }
  const abre = () => { g.save(); g.translate(W / 2, H / 2); g.scale(cam.z, cam.z); g.translate(-cam.x, -cam.y) }
  // dibuja el mundo; si el tiempo está detenido queda gris y encima, a color, solo lo que hay en la burbuja de Nico
  const mundo = (pinta, encima, onda) => {
    M.t = tm; g.fillStyle = '#fff1d6'; g.fillRect(0, 0, W, H); abre(); pinta(); g.restore(); M.t = t
    if (helado) O.gris(onda ? onda[0] : 9999, ...(onda ? [(onda[1] - cam.x) * cam.z + W / 2, (onda[2] - cam.y) * cam.z + H / 2] : []))
    if (encima) { abre(); encima(); g.restore() } }
  const burbuja = (x, piso, k = 1) => { alfa(.26 + .05 * sin(t * 5), () => ovalo(x, piso - 270 * k, 230 * k, 330 * k, '#fff0a0')); g.beginPath(); g.ellipse(x, piso - 270 * k, 230 * k, 330 * k, 0, 0, 2 * PI); g.strokeStyle = '#fff7c988'; g.lineWidth = 7; g.stroke() }
  const relojMano = [1, () => O.reloj(8, -20, .34, { brillo: .7 })]

  // ---------------- alumnos vistos de frente
  const alumnos = (modo, blanco) => (q, i, x, y) => {
    const o = { ...vida(i, M.t) }
    if (blanco) { o.mira = hacia(x, y, ...blanco); o.gira = o.mira[0] * .5; o.cara = i % 3 ? 'susto' : 'sospecha' }
    if (modo === 'futuro') {
      if (q === 'nico') return blanco ? null : { quien: 'anciano', cara: 'susto', mira: [t < w('01', 'todavía') ? .7 * sin(t * 1.6) : .4 * sin(t * 2), 0], boca: habla('NICO ANCIANO'), brazos: [[-78, 128], [84, 130]] }
      if (!blanco) { o.mira = hacia(x, y, 270, 1180); o.gira = o.mira[0] * .5; o.cara = i % 3 ? 'susto' : 'sospecha' }
      if (q === 'lola') return { ...o, cara: 'sospecha', gira: blanco ? o.gira : -.5, boca: habla('LOLA'), brazos: [[-70, 116], [128, 20]], enMano: [1, O.cuchara] }
    }
    if (modo === 'drama') { o.cara = i % 4 === 2 ? 'llanto' : 'susto'; o.brazos = i % 2 ? [[-108, -40], [108, -40]] : [[-70, 132], [80, 134]]; o.mira = [0, -.6]; o.inclina = .04 * sin(M.t * 14 + i) }
    if (modo === 'nico') { if (q === 'nico') return { cara: 'susto', mira: t > CAE - .1 ? [.5, 1] : [.9, .1], gira: t > CAE - .1 ? .1 : .3, boca: habla('NICO'), brazos: t > CAE - .1 ? [[-70, 132], [150, 60]] : [[-60, 60], [80, 134]] }; if (q === 'lola') return { mira: [.1, .9], brazos: [[-70, 120], [84 + 10 * sin(M.t * 7), 122]], enMano: [1, () => O.lapiz(4, 14, .42, .5)] } }
    if (modo === 'helado') {
      if (q === 'nico') return null
      if (q === 'lola') return { cara: 'estornudo', inclina: -.12, brazos: [[-60, 60], [70, 116]] }
      if (q === 'tomas') return { cara: 'feliz', brazos: [[-160, -60], [80, 134]], gira: -.6 }
      if (q === 'beto') return { cara: 'susto', brazos: [[-70, 132], [150, 40]], mira: [.9, .6] }
      if (q === 'hugo') return { cara: 'feliz', brazos: [[-140, -90], [140, -90]] }
      if (q === 'sofi') return { cara: 'sospecha', brazos: [[-30, 20], [80, 134]], mira: [.9, 0] }
      if (q === 'dani') return { cara: 'mareo', inclina: .3 }
    }
    return o
  }
  const cosasEnElAire = () => { E.avion(980, 760, 1.1, -.2); trazo([[1210, 850], [1120, 800, 1050, 772]], '#ffffff66', 6); en(250, 1000, .8, .9, () => { caja(-24, -50, 48, 84, 10, '#4a8dff', 7); caja(-15, -70, 30, 22, 5, '#fff', 6) }); for (const [x, y, r] of [[300, 1030, 15], [334, 1010, 11], [352, 1052, 17], [386, 1030, 9], [372, 1086, 12]]) ovalo(x, y, r, r * 1.2, '#7fd0ff', 5); for (let i = 0; i < 9; i++) en(1330 + (i % 5) * 46, 900 + 50 * sin(i * 4), 1, i, () => caja(-13, -9, 26, 18, 3, E.C[i % 8], 4)); en(610, 880, .55, .5, () => { caja(-34, -22, 68, 44, 8, '#ff8fb0', 7) }) }
  const patioVivo = () => {
    E.patio(false)
    const a = .55 * sin(t * 2.6); E.columpio(280, a, () => personaje('ana', 0, 196, .72, { piernas: 'cuelga', cara: 'feliz', brazos: [[-56, -20], [56, -20]] })); E.columpio(480, -a, () => {})
    const y = abs(sin(t * 5)); E.balon(3060, 1400 - 190 * y, 36, t * 5); dePie('beto', 2960, 1440, .8, { cara: 'feliz', gira: .6, brazos: [[-118, 150], [140, 70 + 50 * (1 - y)]] }); dePie('dani', 3320, 1420, .8, { brazos: [[-150, -10], [150, -10]], gira: -.6 })
    const j = abs(sin(t * 6)); trazo([[2140, 1330], [2290, 1330 + 180 * cos(t * 12), 2440, 1330]], TINTA, 9); dePie('mia', 2090, 1450, .72, { gira: .5 }); dePie('gabi', 2490, 1450, .72, { gira: -.5 }); dePie('sofi', 2290, 1450 - 70 * j, .72, { cara: 'feliz', piernas: 'cuelga' })
    camina('tomas', 500, 1150, M3 - .5, M3 + 3, 1520, .85, { piernas: 'corre', cara: 'feliz' }); camina('hugo', 330, 960, M3 - .5, M3 + 3, 1540, .85, { piernas: 'corre', cara: 'feliz', brazos: [[-60, 40], [170, 20]] })
  }

  g.save(); g.lineJoin = g.lineCap = 'round'
  const enAula = (modo, blanco, antes) => () => { E.aula(cam.z > 1.42); aire(40, -600, 300, 2400, 1300); E.clase(alumnos(modo, blanco)); if (modo === 'futuro') O.pastel(950, 1478, .9); antes && antes() }
  const profeEn = (o, x = 600) => dePie('profe', x, 1240, .86, { boca: habla('PROFE'), ...o })
  const enFrente = (profe, atras, mas) => () => { E.frente(cam.z > 1.42); escritorioProfe(); profe(); mas && mas(); if (atras) E.espaldas(atras) }

  // ---------------- lista de planos: [inicio, x,y,zoom → x,y,zoom, dibujo]
  const planos = [
    [0, 285, 1165, 1.62, 290, 1165, 1.46, () => mundo(enAula('futuro'))],
    [w('01', 'todavía') - .1, 420, 1090, 1.2, 560, 1010, .82, () => mundo(enAula('futuro'))],
    [s('02') - .12, 800, 1200, 1.55, 830, 1205, 1.72, () => mundo(enAula('futuro'))],
    [s('03') - .12, 330, 1190, .98, 620, 1190, 1.06, () => mundo(() => { const x = mezcla(180, 640, lim((t - s('03')) / (w('03', 'lo') - s('03'))))
      enAula('futuro', [x, 1000])(); const quieto = t > w('03', 'lo') - .05
      quieto ? dePie('anciano', x, 1690, 1.18, { cara: 'susto', mira: [0, 0], brazos: [[-160, 60], [160, 60]] }) : camina('anciano', 180, 640, s('03'), w('03', 'lo'), 1690, 1.18, { cara: 'susto', inclina: .08, gira: .6 }) })],
    [BOTON, 0, 0, 1, 0, 0, 1, () => { O.rayos('#6a3fb5', '#7d52cc'); const p = t - BOTON, k = p > .5 ? 1 : suave(p / .5)
      O.reloj(W / 2, H / 2 + 90, 2.6 + p * .12, { brillo: 1, hora: 8 + p, pulsa: p > .5 ? 1 : 0, giro: .05 * sin(p * 3) })
      for (const [c, a] of [[TINTA, 150], ['#f7d3b4', 122]]) trazo([[W / 2 + 560, -200], [W / 2 + 330, -60, W / 2 + 40, mezcla(-160, 128, k)]], c, a)
      ovalo(W / 2 + 22, mezcla(-150, 138, k), 34, 24, '#ffe9d6', 6); chispas(W / 2, 220, BOTON + .5, 16, 520) }],
    [s('04') - .12, 560, 960, .86, 610, 840, 1.5, () => mundo(enFrente(() => { const v = t > w('04', 'preguntarías') + .15; profeEn(v ? { cara: 'susto', gira: .5, mira: [.9, .6], brazos: [[-100, 150], [130, 60]], enMano: [1, O.tiza] } : { espalda: true, brazos: [[-100, 150], [150, -70 + 16 * sin(t * 13)]], enMano: [1, O.tiza] }) },
      q => ({ quien: q === 'nico' ? 'anciano' : q, inclina: .02 * sin(t * 2 + q.length) })))],
    // la mañana de Nico
    [M1, 560, 930, 1.05, 1500, 900, .86, () => mundo(() => { const sal = M1 + 1.05; E.cuarto(false)
      caja(790, 940, 130, 150, 8, '#a35a34', 8); ovalo(855, 1010, 9, 9, '#ffc531', 5); E.despertador(855, 938, 1, t < M1 + 1.35)
      if (t < sal) { personaje('nico', 250, 838 - 6 * rebote(M1 + .55, .3), .78, { giro: -PI / 2 + .1, cara: t < M1 + .5 ? 'feliz' : 'susto', brazos: [[-80, 120], [80, 120]] }); M.g.beginPath(); M.g.moveTo(290, 790); M.g.quadraticCurveTo(440, 730, 760, 800); M.g.lineTo(764, 960); M.g.lineTo(280, 960); M.g.closePath(); K.pinta('#e8433f', 9); for (let i = 0; i < 4; i++) trazo([[360 + i * 100, 778], [354 + i * 100, 950]], '#ffffff66', 9) }
      else { poli([[300, 850], [470, 810], [620, 880], [760, 840], [764, 960], [280, 960]], '#e8433f', 9); camina('nico', 860, 2230, sal, M2 + .1, 1290, .98, { piernas: 'corre', cara: 'susto', mochila: '#4a8dff', brazos: t < sal + .5 ? [[-150, -30], [150, -50]] : undefined }) }
      dePie('mama', 2200, 1150, .92, { cara: 'sospecha', gira: -.6, mira: [-.8, .3], brazos: [[-120, 30 + 14 * sin(t * 12)], [96, 130]] }) })],
    [M2, 900, 940, .8, 1900, 940, .8, () => mundo(() => { E.calle(false); const a = M2 - .3, b = M3 + .3
      dePie('vecina', 1990, 1150, .74, { cara: 'feliz', gira: -.5, brazos: [[-140, -30 + 30 * sin(t * 12)], [110, 150]] }); camina('sara', 2900, 2350, a, b, 1150, .68, { mochila: '#5cc46a' })
      E.auto(mezcla(2900, 700, (t - a) / (b - a)), 1420, .95, '#36b5a6', -1)
      const x = camina('lola', 660, 1810, a, b, 1215, .84, { piernas: 'corre', cara: 'feliz', mochila: '#ff8fb0' }); camina('nico', 1010, 2210, a, b, 1225, .84, { piernas: 'corre', cara: 'susto', mochila: '#4a8dff', fase: 1 }); E.perro(x - 230, 1225, .85, 1, t * 16)
      E.auto(mezcla(200, 3300, (t - a) / (b - a)), 1640, 1.15, '#ffc531', 1) })],
    [M3, 1650, 700, .52, 1650, 900, .74, () => mundo(() => { patioVivo(); const u = lim((t - M3 + .2) / (P5 - M3 + .4))
      for (const [q, dx, m] of [['lola', -130, '#ff8fb0'], ['nico', 130, '#4a8dff']]) { const k = mezcla(1.05, .5, u); dePie(q, 1650 + dx * k, mezcla(1640, 1140, u), k, { espalda: true, mochila: m, paso: t * 13 + dx, piernas: 'corre' }) } })],
    [P5, 1150, 950, .82, 2230, 950, .9, () => mundo(() => { E.pasillo(false); const a = P5 - .2, b = EX + .3
      dePie('conserje', 1540, 1150, .78, { gira: .4, cara: 'sospecha', mira: [.8, .2], brazos: [[-60, 90], [90 + 40 * sin(t * 4), 60]], enMano: [1, () => { trazo([[0, -150], [20, 250]], TINTA, 19); trazo([[0, -150], [20, 250]], '#c9773f', 8); for (let i = -2; i < 3; i++) trazo([[20, 240], [20 + i * 22, 310]], '#fff', 13) }] })
      caja(1690, 1090, 92, 90, 10, '#ffc531', 8); trazo([[1690, 1092], [1736, 1030, 1782, 1092]], TINTA, 7)
      dePie('leo', 2010, 1150, .74, { gira: .6, cara: 'feliz', mochila: '#e8433f' }); dePie('gabi', 2170, 1150, .74, { gira: -.6, cara: 'feliz', brazos: [[-130, 60 + 10 * sin(t * 8)], [100, 150]] }); dePie('dani', 2900, 1140, .74, { espalda: true, mochila: '#ffc531', brazos: [[-80, 20], [100, 150]] })
      camina('sofi', 2900, 1500, a, b + .6, 1240, .8, { mochila: '#7d5be0' }); camina('tomas', 1300, 2160, a, b + .8, 1250, .82, { mochila: '#ffc531' })
      camina('lola', 700, 2130, a, b, 1370, .98, { piernas: 'corre', cara: 'feliz', mochila: '#ff8fb0' }); camina('nico', 1080, 2560, a, b, 1450, 1.02, { piernas: 'corre', cara: 'susto', mochila: '#4a8dff', fase: 1 }) })],
    [EX, 560, 930, .86, 590, 890, 1.0, () => mundo(enFrente(() => profeEn({ cara: 'orgullo', brazos: [[-140, 10], [140, 10]], enMano: [1, () => examen(.1)] }), q => ({ inclina: .03 * sin(t * 9 + q.length * 2), brazos: q === 'lola' ? [[-110, -30], [110, -30]] : undefined })))],
    [s('06') - .12, 610, 800, 1.6, 610, 795, 1.8, () => mundo(enFrente(() => profeEn({ cara: 'sospecha', mira: [-.2, .2], brazos: [[-96, 130], [150, -20 + 10 * sin(t * 8)]], enMano: [0, () => examen(-.1)] })))],
    [e('06') + .05, 560, 1040, .86, 560, 1030, .92, () => mundo(enAula('drama'))],
    [s('07') - .12, 290, 1175, 1.5, 285, 1180, 1.68, () => mundo(enAula('nico'))],
    [s('08') - .1, 330, 1240, 1.15, 380, 1330, 1.25, () => mundo(enAula('nico', null, () => { const u = lim((t - CAE - .1) / .55), b = abs(sin(lim((t - CAE - .65) / .5) * PI)) * 50; O.lapiz(mezcla(400, 600, u), mezcla(1420, 1720, u * u) - b, .8, mezcla(1.3, 5.2, u) + b * .01) }))],
    [RUEDA - .1, 860, 1240, 1.2, 1230, 1190, 1.45, () => mundo(() => { E.frente(false); escritorioProfe(); camina('profe', 420, 900, RUEDA - .4, AHI + .6, 1240, .86, { cara: 'normal', brazos: [[-96, 130], [110, 120]], enMano: [0, () => examen(-.1)] })
      const u = suave((t - RUEDA) / max(.8, AHI - RUEDA - .1)), x = mezcla(760, 1320, u), y = mezcla(1430, 1334, suave((u - .5) / .5)), k = mezcla(.7, .42, u); ovalo(x - 30, y + 8, 90 * k, 9, '#2b1a3d44'); O.lapiz(x, y, k, 1.57 + .16 * sin(u * 40)); for (let i = 1; i < 4; i++) alfa(.5 - i * .12, () => trazo([[x - 190 * k - i * 34, y - 14], [x - 190 * k - i * 34 - 24, y - 14]], '#fff', 7)) })],
    [AHI - .1, 1290, 1200, 1.6, 1330, 1235, 2.7, () => mundo(() => { E.frente(false); escritorioProfe(); O.lapiz(1320, 1334, .42, 1.57) })],
    [s('09') - .1, 1130, 1150, 1.5, 1160, 1155, 1.66, () => mundo(() => { E.frente(true); escritorioProfe(); const m = t < w('09', 'para') - .1; dePie('nico', 1075, 1400, .95, { agachado: 1, cara: 'sospecha', gira: m ? .5 : 0, mira: m ? [.95, .4] : [0, 0], boca: habla('NICO'), brazos: m ? [[-88, 150], [150, 100 + 8 * sin(t * 6)]] : [[-140, 60], [140, 60]] }) })],
    [s('10') - .1, 0, 0, 1, 0, 0, 1, () => { const a = s('10'), z = 1 + .05 * suave((t - a) / 8), foco = sube(w('10', 'reloj'), .5)
      en(W / 2, H / 2, z, 0, () => en(-W / 2, -H / 2, 1, 0, () => {
        caja(-60, -60, W + 120, H + 120, 0, '#b57a45', 0); caja(90, 60, W - 180, H - 120, 30, '#6b3f2a', 16); caja(130, 100, W - 260, H - 200, 20, degradado(100, 980, '#8a5636', '#5d3525'), 8)
        for (let i = 0; i < 9; i++) trazo([[150, 180 + i * 90], [W - 150, 176 + i * 90]], '#00000018', 5)
        // cachivaches confiscados de relleno
        en(760, 250, 1, -.3, () => { caja(-90, -40, 180, 80, 14, '#4b4560', 8); caja(-34, -28, 68, 56, 5, '#a8dc84', 5); for (const d of [-1, 1]) ovalo(d * 62, 0, 12, 12, '#e8433f', 5) }); en(1500, 800, 1, .4, () => { trazo([[-70, 60], [0, 0]], TINTA, 34); trazo([[-70, 60], [0, 0]], '#c98f55', 18); trazo([[0, 0], [0, -70]], TINTA, 28); trazo([[0, 0], [70, 0]], TINTA, 28); trazo([[0, 0], [0, -70]], '#c98f55', 13); trazo([[0, 0], [70, 0]], '#c98f55', 13); trazo([[0, -66], [70, -66, 66, 0]], '#e8433f', 7) }); E.avion(1180, 850, 1.1, -.5); E.balon(690, 850, 46); for (let i = 0; i < 5; i++) en(1250 + i * 40, 230 + 22 * sin(i * 3), 1, i, () => caja(-22, -14, 44, 28, 4, E.C[i], 6))
        const sale = (p, f) => { const r = rebote(w('10', p), .4); if (r > 0) f(r) }
        sale('canicas', r => { O.canica(400, 330, 66 * r, '#4a8dff'); O.canica(540, 270, 52 * r, '#36b5a6'); O.canica(500, 420, 58 * r, '#ff7a59') })
        sale('trompo', r => O.trompo(430, 720, 1.35 * r, .2 + .15 * sin(t * 6))); sale('foto', r => O.fotoClase(1450, 420, 1.12 * r, .1))
        if (foco) alfa(foco * .5, () => caja(-60, -60, W + 120, H + 120, 0, '#1b0f2a'))
        sale('reloj', r => O.reloj(930, 590, 1.75 * r + .25 * foco, { brillo: foco, hora: 8, pulsa: t > APR + .15 ? 1 : 0, giro: .06 * sin(t * 2) })) }))
      if (t > APR - .35) { const k = sube(APR - .35, .45); for (const [c, a] of [[TINTA, 120], ['#ffd8b5', 96]]) trazo([[W, -160], [1300, 0, mezcla(1250, 965, k), mezcla(-120, 268, k)]], c, a) } }],
    [APR + .7, 690, 950, .86, 720, 950, .9, () => mundo(enFrente(() => profeEn({ boca: helado ? .85 : 0, gira: -.2, brazos: [[-96, 140], [150, -30]] }), q => q === 'nico' ? null : { inclina: .03 * sin(tm * 5 + q.length * 2), brazos: q === 'hugo' ? [[-96, 110], [140, -60]] : undefined }, () => { E.avion(mezcla(-100, 420, lim((tm - APR) / 1.8)), 560 + 50 * sin(tm * 3), 1, .1); O.mosca(960 + (helado ? 0 : 60 * sin(tm * 2.1)), 700, .5, !helado) }),
      () => { if (helado) burbuja(1010, 1380, .95); dePie('nico', 1010, 1380, .95, { cara: helado ? 'susto' : 'feliz', mira: [helado ? sin(t * 5) : .3, -.1], brazos: [[-110, 160], [84, 60]], enMano: relojMano }) }, [40 + 2700 * suave((t - CLIC) / .9), 1060, 1130])],
    [w('11', 'mosca') - .25, 960, 700, 2.0, 960, 700, 2.4, () => mundo(() => { E.frente(true); profeEn({ boca: .85, gira: -.2, brazos: [[-96, 140], [150, -30]] }); O.mosca(960, 700, .9, false); for (let i = 0; i < 3; i++) trazo([[1066 + i * 46, 670], [1066 + i * 46, 730]], '#ffffff66', 6) })],
    [LOLA, 640, 1060, .98, 830, 1195, 1.6, () => mundo(() => { E.aula(false); E.clase(alumnos('helado')); cosasEnElAire(); for (const [x, y, r] of [[770, 1300, 8], [738, 1318, 6], [800, 1326, 7]]) ovalo(x, y, r, r, '#dff3ff', 4) })],
    [PROFE, 610, 800, 1.7, 610, 790, 1.95, () => mundo(enFrente(() => profeEn({ boca: .85, gira: -.2, brazos: [[-96, 140], [150, -30]] })))],
    [s('12') - .15, 800, 930, 1.12, 760, 880, 1.36, () => mundo(enFrente(() => profeEn({ boca: .85, gira: .1, mira: [.2, 0], brazos: [[-96, 140], [150, -30]] })), () => { const x = 890; burbuja(x, 1310, .92); dePie('nico', x, 1310, .92, { cara: 'susto', gira: -.5, mira: [-.95, -.4], boca: habla('NICO'), brazos: [[-172, -20 + 40 * sin(t * 11)], [96, 120]], enMano: relojMano }) })],
    [FIN, 330, 1130, .9, 860, 1110, .9, () => mundo(() => { E.aula(false); E.clase(alumnos('helado')); cosasEnElAire() }, () => { const a = FIN - .2, b = T.total - .9, x = lim((t - a) / (b - a)) * 900 + 60; burbuja(x, 1700, 1.12); camina('nico', 60, 960, a, b, 1700, 1.12, { cara: t < b ? 'susto' : 'orgullo', mira: [.4 * sin(t * 2.2), -.5], gira: t < b ? .5 * sin(t * 1.5) : 0, brazos: t < b ? undefined : [[-120, 150], [84, 40]], enMano: relojMano }) })]
  ]
  cam = O.camara(planos, T.total); cam.q[7]()
  if (cam.q[3] !== 1) vineta()
  if (cam.i && cam.t < .07) alfa(.45 * (1 - cam.t / .07), () => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H) })

  // ---------------- rótulos
  g.lineJoin = 'round'
  pegatina('10 AÑOS', w('01', 'diez') - .05, 1530, 250, 1.35, '#2f8f6b'); pegatina('80 AÑOS', w('01', 'ochenta') - .05, 1530, 250, 1.3)
  pegatina('EXAMEN SORPRESA', EX + .35, W / 2, 200, 1.6)
  if (t > M1 && t < M2) pegatina('7:45', M1 + .15, 1560, 200, 1.6, '#4a8dff'); if (t > M2 && t < M3) pegatina('¡TARDE!', M2 + .5, W / 2, 190, 1.5)
  O.rebobina(REW, M1 - REW, 'ESE MISMO DÍA', 'POR LA MAÑANA')
  const f = t - CLIC; if (f > 0 && f < .18) alfa(1 - f / .18, () => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H) })
  subtitulos(T.lineas); g.restore()
}
