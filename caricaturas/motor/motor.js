// Motor de caricaturas 2D verticales (1080x1920, 30 fps) dibujadas solo con código.
const path = require('path'), { createCanvas, GlobalFonts } = require('@napi-rs/canvas')
GlobalFonts.registerFromPath(path.join(__dirname, '../../recursos/fuentes/Montserrat-Black.otf'), 'Mont')
const W = 1080, H = 1920, FPS = 30, TINTA = '#2b1a3d', BLANCO = '#fffaf0', PI = Math.PI
const { sin, cos, abs, min, max } = Math
const lienzo = createCanvas(W, H)
const M = { g: lienzo.getContext('2d'), t: 0 }
const lim = (x, a = 0, b = 1) => max(a, min(b, x))
const suave = x => { x = lim(x); return x * x * (3 - 2 * x) }
const sube = (a, d = .4) => suave((M.t - a) / d)
const rebote = (a, d = .45) => { const x = lim((M.t - a) / d); return x <= 0 ? 0 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2 }
const mezcla = (a, b, u) => a + (b - a) * u

function pinta(c, w) { const g = M.g; if (c) { g.fillStyle = c; g.fill() } if (w) { g.lineWidth = w; g.strokeStyle = TINTA; g.stroke() } }
function ovalo(x, y, a, b, c, w = 0) { M.g.beginPath(); M.g.ellipse(x, y, a, b, 0, 0, 2 * PI); pinta(c, w) }
function caja(x, y, a, b, r, c, w = 0) { M.g.beginPath(); M.g.roundRect(x, y, a, b, r); pinta(c, w) }
function poli(p, c, w = 0) { M.g.beginPath(); p.forEach((q, i) => i ? M.g.lineTo(...q) : M.g.moveTo(...q)); M.g.closePath(); pinta(c, w) }
function trazo(p, c = TINTA, w = 6) { // puntos [x,y] o curvas [cx,cy,x,y]
  const g = M.g; g.beginPath(); g.moveTo(...p[0])
  for (const q of p.slice(1)) q.length === 2 ? g.lineTo(...q) : g.quadraticCurveTo(...q)
  g.strokeStyle = c; g.lineWidth = w; g.stroke()
}
function en(x, y, s, r, f) { const g = M.g; g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); f(); g.restore() }
function alfa(a, f) { const g = M.g; g.save(); g.globalAlpha *= lim(a); f(); g.restore() }
function degradado(y0, y1, ...c) { const d = M.g.createLinearGradient(0, y0, 0, y1); c.forEach((k, i) => d.addColorStop(i / (c.length - 1), k)); return d }
function texto(s, x, y, px, c, borde = 0) {
  const g = M.g; g.font = `${px}px Mont`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'
  if (borde) { g.lineWidth = borde; g.strokeStyle = TINTA; g.strokeText(s, x, y) }
  g.fillStyle = c; g.fillText(s, x, y)
}
function chispas(x, y, t0, n = 14, radio = 320, col = ['#ffd43b', '#ffffff', '#ff7a59']) {
  const u = (M.t - t0) / .7; if (u <= 0 || u >= 1) return
  for (let i = 0; i < n; i++) {
    const a = i * 2 * PI / n + .3 * sin(i * 9), d = radio * (1 - (1 - u) ** 3) * (.75 + .25 * sin(i * 5))
    en(x + cos(a) * d, y + sin(a) * d, 1 - u, u * 4 + i, () => { const p = []; for (let k = 0; k < 8; k++) { const r = k % 2 ? 9 : 28; p.push([cos(k * PI / 4) * r, sin(k * PI / 4) * r]) } poli(p, col[i % col.length], 4) })
  }
}

// ---------------------------------------------------------------- personajes
const ELENCO = {
  nico: { piel: '#ffd8b5', piel2: '#f3b48b', ropa: '#e8433f', ropa2: '#b92c38' },
  lola: { piel: '#c98d62', piel2: '#a56a45', ropa: '#ffc531', ropa2: '#e09a16' },
  profe: { piel: '#f6c9a4', piel2: '#dd9f78', ropa: '#2f8f6b', ropa2: '#1f6b52' }
}
const R = 150
function peloAtras(q) {
  if (q === 'lola') for (const d of [-1, 1]) { ovalo(d * 128, -118, 66, 62, '#5b2a86', 8); trazo([[d * 100, -140], [d * 130, -150, d * 150, -120]], '#8a4fc0', 7) }
}
function peloDelante(q) {
  if (q === 'nico') {
    poli([[-146, -38], [-168, -110], [-122, -104], [-128, -186], [-66, -146], [-34, -218], [10, -154], [72, -204], [82, -138], [146, -156], [128, -92], [160, -52], [138, -34], [96, -84], [48, -62], [6, -92], [-44, -58], [-92, -84]], '#6b3a1e', 9)
    trazo([[-80, -118], [-56, -140, -30, -134]], '#9a5a30', 8); trazo([[40, -128], [62, -146, 88, -134]], '#9a5a30', 8)
  } else if (q === 'lola') {
    M.g.beginPath(); M.g.moveTo(-149, -14); M.g.quadraticCurveTo(-150, -166, 0, -164); M.g.quadraticCurveTo(150, -166, 149, -14)
    M.g.quadraticCurveTo(112, -78, 30, -88); M.g.quadraticCurveTo(-70, -80, -149, -14); M.g.closePath(); pinta('#5b2a86', 9)
    trazo([[-90, -112], [-40, -140, 20, -134]], '#8a4fc0', 9)
  } else {
    for (const d of [-1, 1]) { ovalo(d * 143, -26, 28, 46, '#d9d5de', 8); ovalo(d * 134, -66, 22, 24, '#d9d5de', 7) }
    trazo([[-36, -142], [-8, -186, 28, -146]], '#d9d5de', 10); trazo([[0, -146], [30, -178, 50, -138]], '#d9d5de', 9)
  }
}
// cara: normal | feliz | susto | sospecha | orgullo | llanto | mareo ; boca: 0..1 apertura al hablar
function rostro(q, { cara = 'normal', boca = 0, mira = [0, 0], fase = 0 }) {
  const susto = cara === 'susto' || cara === 'llanto', t = M.t, dx = mira[0] * 16
  const parpadeo = !susto && ((t + fase) % 3.1) < .12
  for (const d of [-1, 1]) {
    const x = d * 52 + dx, a = susto ? 45 : 37, b = susto ? 52 : cara === 'sospecha' ? 24 : cara === 'orgullo' ? 20 : 43
    ovalo(d * 98 + dx * .6, 48, 25, 15, '#ff6f6155')
    if (cara === 'mareo') { M.g.beginPath(); for (let i = 0; i < 40; i++) { const r = i * .85, k = i * .42 + t * 9 * d; M.g.lineTo(x + cos(k) * r, r * sin(k)) } pinta(null, 7) }
    else if (parpadeo || cara === 'feliz') trazo([[x - 30, 4], [x, cara === 'feliz' ? -30 : 22, x + 30, 4]], TINTA, 9)
    else {
      M.g.save(); ovalo(x, 0, a, b, '#fff', 7); M.g.clip()
      ovalo(x + mira[0] * 15, mira[1] * 16, susto ? 13 : 20, susto ? 14 : 23, TINTA); ovalo(x + mira[0] * 15 + 6, mira[1] * 16 - 8, 6, 6, '#fff')
      M.g.restore()
    }
    const cy = -b - 20 - (susto ? 14 : 0), inc = { susto: -14, llanto: -20, sospecha: d * 14 + 8, orgullo: -8, normal: 0 }[cara] || 0
    if (cara !== 'mareo') trazo([[x - d * 34, cy + inc * -.2 + (susto ? -12 : 6)], [x, cy - 12, x + d * 32, cy + (susto ? 16 : 4) - (cara === 'sospecha' ? d * 16 : 0)]], q === 'profe' ? '#a8a2b3' : TINTA, q === 'profe' ? 14 : 10)
    if (q === 'profe') { caja(x - 48, -46, 96, 92, 24, '#bfe6ff33', 8); trazo([[d * 100 + dx, -8], [d * 142, -14]], TINTA, 8) }
    if (cara === 'llanto') for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1; ovalo(x + d * 26 + d * u * 40, 36 + u * 130, 10, 15, '#6fd0ff', 4) }
  }
  if (q === 'profe') trazo([[-6 + dx, -8], [6 + dx, -8]], TINTA, 8)
  if (q === 'nico') for (const [x, y] of [[-24, 34], [-8, 42], [24, 34], [8, 42]]) ovalo(x * 1.3 + dx, y - 2, 4, 4, '#d98a5a')
  if (q === 'profe') { ovalo(dx * 1.3, 34, 24, 20, '#eeb089', 6) }
  const x = dx * 1.1, y = 82
  if (boca > .06) { // boca que se abre con la voz
    const b = 9 + boca * (susto ? 42 : 34), a = 38 - boca * 6
    M.g.save(); ovalo(x, y + 4, a, b, '#5a1730', 7); M.g.clip(); caja(x - 30, y - b - 6, 60, 15, 4, '#fff'); ovalo(x, y + b + 4, 27, 17, '#ff6b7d'); M.g.restore()
    M.g.beginPath(); M.g.ellipse(x, y + 4, a, b, 0, 0, 2 * PI); pinta(null, 7)
  } else if (susto) { ovalo(x, y + 6, 24, 17 + 3 * sin(t * 30), '#5a1730', 7) }
  else if (cara === 'mareo') trazo([[x - 36, y], [x - 18, y - 18, x, y], [x + 18, y + 18, x + 36, y]], TINTA, 8)
  else if (cara === 'sospecha') trazo([[x - 28, y + 6], [x + 4, y - 6, x + 30, y + 2]], TINTA, 9)
  else if (cara === 'orgullo') trazo([[x - 38, y - 2], [x + 6, y + 26, x + 42, y - 14]], TINTA, 9)
  else trazo([[x - 34, y - 6], [x, y + (cara === 'feliz' ? 40 : 24), x + 34, y - 6]], TINTA, 9)
  if (q === 'profe') for (const d of [-1, 1]) { M.g.beginPath(); M.g.moveTo(dx, 52); M.g.quadraticCurveTo(d * 40 + dx, 38, d * 84 + dx, 72); M.g.quadraticCurveTo(d * 40 + dx, 84, dx, 66); M.g.closePath(); pinta('#d9d5de', 7) }
}
function mano(q, x, y) { ovalo(x, y, 27, 26, ELENCO[q].piel, 8) }
/* Origen: el cuello. o = {cabeza, giro, inclina, brazos:[[x,y],[x,y]], piernas, cara, boca, mira, anchoCuerpo} */
function personaje(q, x, y, s, o = {}) {
  const c = ELENCO[q], t = M.t, hs = o.cabeza || 1, tieso = max(0, hs - 1)
  const resp = sin(t * 3.4 + (o.fase || 0)) * 4, alto = q === 'profe' ? 250 : 185
  en(x, y, s, o.giro || 0, () => {
    if (o.piernas) for (const d of [-1, 1]) {
      const k = o.piernas === 'cuelga' ? sin(t * 7 + d) * 22 : 0, l = q === 'profe' ? 175 : 125
      trazo([[d * 38, alto - 20], [d * 44 + k * .4, alto + l * .6, d * 42 + k, alto + l]], TINTA, 50); trazo([[d * 38, alto - 20], [d * 44 + k * .4, alto + l * .6, d * 42 + k, alto + l]], '#3e5c9a', 34)
      caja(d * 42 + k - 34 + d * 10, alto + l - 8, 72, 40, 19, q === 'profe' ? '#4a2f27' : '#fff', 8)
    }
    // torso
    const torso = () => { M.g.beginPath(); M.g.moveTo(-58, 0); M.g.quadraticCurveTo(-92, 14, -96, alto); M.g.quadraticCurveTo(0, alto + 26, 96, alto); M.g.quadraticCurveTo(92, 14, 58, 0); M.g.closePath() }
    torso(); M.g.save(); pinta(c.ropa); M.g.clip(); caja(26, -10, 90, alto + 60, 0, c.ropa2 + '88'); M.g.restore(); torso(); pinta(null, 9)
    if (q === 'nico') { trazo([[-26, 14], [-28, 62]], '#fff', 7); trazo([[26, 14], [28, 62]], '#fff', 7); caja(-48, 112, 96, 52, 18, c.ropa2, 6) }
    if (q === 'lola') { for (const k of [62, 104, 146]) trazo([[-88, k], [0, k + 14, 88, k]], '#fff', 13) }
    if (q === 'profe') { poli([[-40, 0], [0, 78], [40, 0]], '#fff', 7); poli([[-13, 22], [13, 22], [21, 122], [0, 148], [-21, 122]], '#e8433f', 6) }
    ;[-1, 1].forEach((d, i) => {
      const m = (o.brazos && o.brazos[i]) || [d * 118, 172], cx = d * 128 + (m[0] - d * 118) * .35, cy = 60 + (m[1] - 40) * .35
      trazo([[d * 72, 42], [cx, cy, ...m]], TINTA, 50); trazo([[d * 72, 42], [cx, cy, ...m]], i ? c.ropa2 : c.ropa, 33); mano(q, ...m)
    })
    // cabeza-globo: el punto fijo es el cuello
    en(0, 14, hs, (o.inclina || 0), () => en(0, -R + resp * .5, 1, 0, () => {
      peloAtras(q)
      for (const d of [-1, 1]) if (q !== 'lola') ovalo(d * 146, 16, 27, 33, c.piel2, 8)
      const g = M.g; g.save(); ovalo(0, 0, 150, 144, c.piel); g.clip()
      ovalo(-26, -26, 164, 154, '#ffffff22'); g.beginPath(); g.ellipse(0, 0, 170, 170, 0, 0, 2 * PI); g.ellipse(-34, -30, 156, 152, 0, 0, 2 * PI, true); g.fillStyle = c.piel2 + '99'; g.fill('evenodd')
      if (tieso) { alfa(min(tieso * .8, .55), () => { ovalo(0, 60, 160, 90, '#ff5a4d66') }) }
      g.restore(); g.beginPath(); g.ellipse(0, 0, 150, 144, 0, 0, 2 * PI); pinta(null, 9)
      peloDelante(q); rostro(q, o)
      if (tieso > .1) alfa(min(1, tieso), () => { trazo([[-112, 64], [-132, 20, -122, -14]], '#ffffffcc', 11) })
    }))
  })
}

// ---------------------------------------------------------------- subtítulos
function subtitulos(lineas, y = 1400) {
  const t = M.t, g = M.g
  for (const l of lineas) {
    if (t < l.s || t > l.e + .12) continue
    const p = l.texto.split(' ').filter(w => /[\wáéíóúñ]/i.test(w)), tot = p.reduce((a, w) => a + w.length + 2, 0)
    let k = l.s; const w = p.map(x => { const o = { x, s: k }; k += (l.e - l.s) * (x.length + 2) / tot; return o })
    const gr = []; let a = []
    w.forEach(o => { a.push(o); if (a.length === 3 || /[.,?!…]$/.test(o.x)) { gr.push(a); a = [] } }); if (a.length) gr.push(a)
    const act = gr.filter(q => q[0].s <= t).pop() || gr[0]
    const limpio = act.map(o => o.x.replace(/[.,…]+$/, '').toUpperCase())
    g.font = '82px Mont'; const an = limpio.map(s => g.measureText(s).width), total = an.reduce((x, z) => x + z + 24, -24)
    const e = min(1, (W - 120) / total) * (.8 + .2 * rebote(act[0].s, .16)), ia = act.filter(o => o.s <= t).length - 1
    en(W / 2, y, e, 0, () => { let x = -total / 2; g.lineJoin = 'round'
      limpio.forEach((s, i) => { texto(s, x + an[i] / 2, 28, 82, i === max(ia, 0) ? '#ffd60a' : '#fff', 20); x += an[i] + 24 }) })
    return
  }
}
function bocaDe(l, env) { // apertura: envolvente real si hay audio; si no, sílabas simuladas
  const t = M.t; if (!l || t < l.s || t > l.e) return 0
  if (env && env[l.id]) return env[l.id][Math.floor((t - l.s) * FPS)] || 0
  return lim(.15 + .75 * abs(sin((t - l.s) * 14)) * (.7 + .3 * sin((t - l.s) * 5)))
}
module.exports = { W, H, FPS, TINTA, BLANCO, PI, M, R, lienzo, createCanvas, lim, suave, sube, rebote, mezcla, pinta, ovalo, caja, poli, trazo, en, alfa, degradado, texto, chispas, personaje, subtitulos, bocaDe }
