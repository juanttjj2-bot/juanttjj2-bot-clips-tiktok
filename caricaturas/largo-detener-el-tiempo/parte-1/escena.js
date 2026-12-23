// Parte 1: el gancho, el examen sorpresa y el reloj
const K = require('../../motor/motor.js'), S = require('../../motor/salon.js'), O = require('../objetos.js')
const { W, H, TINTA, PI, M, lim, suave, sube, rebote, mezcla, ovalo, caja, poli, trazo, en, alfa, degradado, texto, chispas, personaje, subtitulos, bocaDe, cuando, vineta, pegatina } = K
const { sin, cos, abs, min, max } = Math

function escritorioProfe() { // el hueco del centro esconde la caja
  const x = 1330, y = 1010
  caja(x - 220, y + 24, 440, 300, 10, '#8a4a2f', 9); caja(x - 118, y + 60, 236, 264, 4, '#3a1f2c', 6)
  for (const d of [-1, 1]) { caja(x + d * 168 - 40, y + 64, 80, 104, 6, '#a35a34', 6); caja(x + d * 168 - 40, y + 184, 80, 116, 6, '#a35a34', 6); ovalo(x + d * 168, y + 116, 9, 9, '#ffc531', 5); ovalo(x + d * 168, y + 240, 9, 9, '#ffc531', 5) }
  O.cajaProhibida(x, y + 312, .82)
  caja(x - 250, y, 500, 40, 10, '#c9773f', 9); caja(x - 190, y - 26, 130, 26, 5, '#36b5a6', 6); caja(x - 176, y - 50, 112, 24, 5, '#e8433f', 6)
  ovalo(x + 150, y - 34, 32, 32, '#e8433f', 7); trazo([[x + 150, y - 64], [x + 156, y - 82]], TINTA, 7)
}

module.exports = function cuadro(T) {
  const L = {}; for (const l of T.lineas) L[l.id] = l
  const t = M.t, g = M.g, s = i => L[i].s, e = i => L[i].e, w = (i, p, n) => cuando(L[i], p, n)
  const habla = q => bocaDe(T.lineas.find(l => l.quien === q && t >= l.s && t <= l.e), T.env)
  const BOTON = w('03', 'botón') - .55, REW = e('04') - .75, CAE = w('08', 'cae'), RUEDA = w('08', 'rueda'), AHI = w('08', 'ahí'), CLIC = w('11', 'clic'), MOSCA = w('11', 'mosca'), LOLA = w('11', 'lola'), PROFE = w('11', 'profe') - .15
  const futuro = t < s('05') - .1

  // ---------------- insertos a pantalla completa
  g.save(); g.lineJoin = g.lineCap = 'round'
  if (t > BOTON && t < s('04') - .1) { // el botón
    O.rayos('#6a3fb5', '#7d52cc'); const p = t - BOTON, k = p > .5 ? 1 : suave(p / .5)
    O.reloj(W / 2, H / 2 + 90, 2.6 + p * .12, { brillo: 1, hora: 8 + p, pulsa: p > .5 ? 1 : 0, giro: .05 * sin(p * 3) })
    trazo([[W / 2 + 560, -200], [W / 2 + 330, -60, W / 2 + 40, mezcla(-160, 128, k)]], TINTA, 150); trazo([[W / 2 + 560, -200], [W / 2 + 330, -60, W / 2 + 40, mezcla(-160, 128, k)]], '#ffd8b5', 122)
    ovalo(W / 2 + 22, mezcla(-150, 138, k), 34, 24, '#ffe9d6', 6); chispas(W / 2, 220, BOTON + .5, 16, 520)
  } else if (t > s('10') - .1 && t < w('10', 'aprietas') + .75) { // la caja por dentro
    const a = s('10'), z = 1 + .05 * suave((t - a) / 8), foco = sube(w('10', 'reloj'), .5)
    en(W / 2, H / 2, z, 0, () => en(-W / 2, -H / 2, 1, 0, () => {
      caja(-60, -60, W + 120, H + 120, 0, '#b57a45', 0); caja(90, 60, W - 180, H - 120, 30, '#6b3f2a', 16); caja(130, 100, W - 260, H - 200, 20, degradado(100, 980, '#8a5636', '#5d3525'), 8)
      for (let i = 0; i < 9; i++) trazo([[150, 180 + i * 90], [W - 150, 176 + i * 90]], '#00000018', 5)
      const sale = (p, f) => { const r = rebote(w('10', p), .4); if (r > 0) f(r) }
      sale('canicas', r => { O.canica(400, 330, 66 * r, '#4a8dff'); O.canica(540, 270, 52 * r, '#36b5a6'); O.canica(500, 420, 58 * r, '#ff7a59') })
      sale('trompo', r => O.trompo(430, 720, 1.35 * r, .2 + .15 * sin(t * 6)))
      sale('foto', r => O.fotoClase(1450, 420, 1.12 * r, .1))
      if (foco) alfa(foco * .45, () => caja(-60, -60, W + 120, H + 120, 0, '#1b0f2a'))
      sale('reloj', r => { const p = t > w('10', 'aprietas') + .15 ? 1 : 0; O.reloj(930, 590, 1.75 * r + .25 * foco, { brillo: foco, hora: 8, pulsa: p, giro: .06 * sin(t * 2) }) })
    }))
    if (t > w('10', 'aprietas') - .35) { const k = sube(w('10', 'aprietas') - .35, .45); trazo([[W, -160], [1300, 0, mezcla(1250, 965, k), mezcla(-120, 268, k)]], TINTA, 120); trazo([[W, -160], [1300, 0, mezcla(1250, 965, k), mezcla(-120, 268, k)]], '#ffd8b5', 96) }
  } else {
    // ---------------- estado de los personajes
    const q = [
      [0, 285, 1120, 1.75, 290, 1120, 1.5],
      [w('01', 'todavía') - .1, 430, 1120, 1.15, 540, 1080, .98],
      [s('02') - .12, 830, 1230, 1.7, 830, 1235, 1.85],
      [s('03') - .12, 300, 1120, 1.45, 300, 1110, 1.65],
      [s('04') - .12, 640, 820, 1.3, 620, 790, 1.75],
      [s('05') - .1, 590, 900, .82, 620, 1010, .92],
      [s('06') - .12, 600, 800, 1.75, 600, 795, 1.95],
      [s('07') - .12, 275, 1190, 1.7, 275, 1190, 1.85],
      [s('08') - .1, 290, 1260, 1.45, 300, 1330, 1.5],
      [RUEDA - .1, 420, 1420, 1.25, 1180, 1260, 1.35],
      [AHI - .1, 1280, 1220, 1.5, 1330, 1235, 2.7],
      [s('09') - .1, 1130, 1130, 1.7, 1150, 1135, 1.85],
      [w('10', 'aprietas') + .7, 640, 1050, 1.0, 640, 1040, 1.04],
      [MOSCA - .25, 960, 780, 2.1, 960, 780, 2.5],
      [LOLA - .12, 830, 1230, 1.75, 830, 1235, 1.95],
      [PROFE, 600, 800, 1.8, 600, 795, 2.0],
      [s('12') - .15, 690, 880, 1.5, 700, 860, 1.7]
    ]
    const c = O.camara(q, T.total), helado = t > CLIC, tm = helado ? CLIC : t
    const buscando = t > AHI // Nico está junto al escritorio
    const plano = c.i
    let cx = c.x, cy = c.y
    // ---- mundo (si el tiempo está detenido, se dibuja siempre el mismo instante)
    M.t = tm
    g.fillStyle = '#fff1d6'; g.fillRect(0, 0, W, H)
    g.save(); g.translate(W / 2, H / 2); g.scale(c.z, c.z); g.translate(-cx, -cy)
    g.save(); g.translate((cx - 540) * .06, 0); g.drawImage(c.z > 1.42 && ![9, 10].includes(plano) ? S.borroso : S.nitido, S.X0, S.Y0, S.AN, S.AL); g.restore()
    S.ventilador()
    escritorioProfe()
    // Profe
    const pi = { cabeza: 1, piernas: 'firme', cara: 'sospecha', mira: [-.5, .5], brazos: [[-88, 150], [88, 150]], boca: habla('PROFE'), fase: 1 }
    if (futuro) { pi.espalda = t < REW - .7; pi.brazos = t < w('04', 'preguntarías') ? [[-100, 150], [150, -70 + 16 * sin(t * 13)]] : [[-100, 150], [130, 40]]; pi.enMano = [1, O.tiza]; pi.cara = 'susto'; pi.mira = [-.8, .4] }
    if (t > s('05') && t < s('06') - .1) { pi.cara = 'orgullo'; pi.mira = [0, .3]; pi.brazos = [[-150, 20], [150, 20]] }
    if (t > s('06') - .1 && t < s('07') - .1) { pi.cara = 'sospecha'; pi.mira = [-.2, .2]; pi.brazos = [[-88, 150], [150, -20 + 10 * sin(t * 8)]] }
    if (helado) { pi.cara = 'normal'; pi.boca = .85; pi.mira = [.2, 0]; pi.brazos = [[-88, 150], [150, -30]] }
    ovalo(600, 1236, 130, 22, '#2b1a3d55'); personaje('profe', 600, 860, .86, pi)
    // Lola
    const li = { cara: 'normal', mira: [-.6, -.3], brazos: [[-70, 116], [70, 116]], boca: habla('LOLA'), fase: 2 }
    if (futuro) { li.cara = t > s('02') - .1 && t < s('03') ? 'sospecha' : 'susto'; li.mira = [-.95, -.1]; li.brazos = [[-70, 116], [128, 20]]; li.enMano = [1, O.cuchara] }
    if (t > s('05') && t < s('08')) { li.cara = 'susto'; li.mira = [-.3, -.7] }
    if (t > CLIC - 1.1) { li.cara = 'estornudo'; li.inclina = -.12; li.brazos = [[-60, 60], [70, 116]] }
    const solo = [4, 6, 15].includes(plano)
    if (!solo) { personaje('lola', 830, 1385, 1, li); S.pupitre(830, 1500, false); if (futuro) O.pastel(950, 1478, .9); else { poli([[740, 1476], [858, 1476], [872, 1522], [724, 1522]], '#fff', 5); texto('EXAMEN', 798, 1500, 22, '#e8433f') } }
    // pupitre vacío de la primera fila (pista del final) y el de Nico
    if (!solo) { S.pupitre(-300, 1470, false) }
    if (futuro) {
      const enc = t > s('03') && t < BOTON
      const ai = { cara: t < s('02') ? 'susto' : t > w('03', 'solito') - .2 ? 'llanto' : 'susto', mira: t < s('02') ? [sin(t * 1.4) * .5, 0] : [.5, .1], brazos: enc ? [[-150, 40], [150, 40]] : [[-84, 128], [88, 130]], giro: .02 * sin(t * 2) }
      if (!solo) personaje('anciano', 270, 1300, 1.12, ai)
    } else if (!buscando && !solo) {
      const ni = { cara: 'normal', mira: [.4, -.5], brazos: [[-70, 132], [80, 134]], boca: habla('NICO') }
      if (t > s('05') + .8) { ni.cara = 'susto'; ni.mira = [.6, -.6] }
      if (t > s('07') - .12) { ni.cara = 'susto'; ni.mira = [.9, 0]; ni.brazos = [[-60, 60], [80, 134]] }
      if (t > CAE - .1) { ni.cara = 'susto'; ni.mira = [.5, 1]; ni.brazos = [[-70, 132], [150, 60]] }
      personaje('nico', 270, 1330, 1, ni)
    }
    if (!solo) S.pupitre(270, 1470, !futuro && t > s('05'))
    // el lápiz: cae del pupitre, rueda y se mete en el hueco del escritorio
    if (t > s('08') - .1 && t < s('09')) {
      if (t < RUEDA - .1) { const u = lim((t - CAE - .1) / .55), b = abs(sin(lim((t - CAE - .65) / .5) * PI)) * 50; O.lapiz(mezcla(395, 560, u), mezcla(1420, 1640, u * u) - b, .75, mezcla(1.3, 5.2, u) + b * .01) }
      else { const u = suave((t - RUEDA) / max(.8, AHI - RUEDA - .1)); ovalo(mezcla(560, 1320, u) - 40, mezcla(1690, 1336, suave((u - .55) / .45)) + 10, 80 * mezcla(1, .55, u), 10, '#2b1a3d44'); O.lapiz(mezcla(560, 1320, u), mezcla(1680, 1330, suave((u - .55) / .45)), mezcla(.75, .4, u), 1.57 + .16 * sin(u * 40)) }
    }
    const mx = 960 + (helado ? 0 : 60 * sin(t * 2.1)), my = 780 + (helado ? 0 : 40 * sin(t * 3.7))
    if (t > w('10', 'aprietas')) O.mosca(mx, my, plano === 13 ? .9 : .5, !helado)
    for (let k = 0; k < 40; k++) ovalo(-500 + (k * 263) % 2300 + 24 * sin(tm * .7 + k), 100 + (k * 417) % 1500 + 20 * cos(tm * .6 + k * 2), 4, 4, '#fff6c4aa')
    M.t = t
    const nx = plano >= 16 ? 860 : 1080, ny = plano >= 16 ? 985 : 1010
    if (helado) { g.restore(); const p = [(nx - cx) * c.z + W / 2, (ny + 60 - cy) * c.z + H / 2]; O.gris(plano === 12 ? 60 + 2600 * suave((t - CLIC) / .9) : 9999, ...p); g.save(); g.translate(W / 2, H / 2); g.scale(c.z, c.z); g.translate(-cx, -cy) }
    if (plano === 13) { alfa(.8, () => { for (let i = 0; i < 3; i++) trazo([[960 + i * 46 + 60, 740], [960 + i * 46 + 60, 800]], '#ffffff66', 6) }) }
    // Nico a todo color dentro de su burbuja
    if (plano === 11) personaje('nico', 1090, 1150, .84, { cara: 'sospecha', mira: [.95, .8], boca: habla('NICO'), brazos: [[-88, 130], [110, 90 + 8 * sin(t * 5)]], giro: .05 })
    if (plano === 12 || plano >= 16) {
      const saluda = plano >= 16, y = ny + 4 * sin(t * 3)
      if (helado) { alfa(.28 + .06 * sin(t * 5), () => ovalo(nx, ny + 50, 230, 320, '#fff0a0')); g.beginPath(); g.ellipse(nx, ny + 50, 230, 320, 0, 0, 2 * PI); g.strokeStyle = '#fff7c988'; g.lineWidth = 7; g.stroke() }
      personaje('nico', nx, y, .84, { piernas: 'firme', cara: helado ? 'susto' : 'feliz', mira: saluda ? [-.95, -.2] : [sin(t * 4), -.2], boca: habla('NICO'), inclina: saluda ? -.08 : 0, brazos: saluda ? [[-160, 10 + 34 * sin(t * 11)], [96, 120]] : [[-96, 150], [70, 70]], enMano: [1, () => O.reloj(8, -20, .34, { brillo: .7 })] })
    }
    g.restore()
    vineta()
    if (c.i && c.t < .07) alfa(.45 * (1 - c.t / .07), () => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H) })
  }
  // ---------------- rótulos
  g.lineJoin = 'round'
  pegatina('10 AÑOS', w('01', 'diez') - .05, 1500, 330, 1.35, '#2f8f6b'); pegatina('80 AÑOS', w('01', 'ochenta') - .05, 1500, 330, 1.3)
  pegatina('EXAMEN SORPRESA', w('05', 'examen') - .05, W / 2, 250, 1.6)
  if (t > w('09', 'para') - .1) pegatina('?', w('09', 'para') - .1, 520, 330, 1.7, '#7d5be0')
  O.rebobina(REW, s('05') - .1 - REW, 'ESE MISMO DÍA', '8:00 DE LA MAÑANA')
  const f = t - CLIC; if (f > 0 && f < .18) alfa(1 - f / .18, () => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H) })
  subtitulos(T.lineas); g.restore()
}
