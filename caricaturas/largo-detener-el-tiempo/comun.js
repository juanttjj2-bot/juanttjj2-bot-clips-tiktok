// Ayudas que comparten las partes 2 a 7: cámara, mundo detenido, salón con alumnos e insertos
const K = require('../motor/motor.js'), E = require('../motor/mundo2.js'), O = require('./objetos.js')
const { W, H, TINTA, PI, M, lim, suave, sube, rebote, mezcla, ovalo, caja, poli, trazo, en, alfa, degradado, texto, chispas, personaje, dePie, camina, bocaDe, cuando, pegatina } = K
const { sin, cos, abs, min, max } = Math, FRIO = 3.3
const hacia = (x, y, a, b) => [lim((a - x) / 320, -1, 1), lim((b - y) / 260, -1, 1)]
const LAPIZ = [1, () => O.lapiz(4, 14, .42, .5)], RELOJ = [1, () => O.reloj(8, -20, .34, { brillo: .7 })]
const CUCHARA = { cara: 'normal', mira: [.2, .4], brazos: [[-70, 116], [128, 20]], enMano: [1, O.cuchara] }
const examen = (r = 0, y = -58) => en(0, y, 1, r, () => { poli([[-46, -70], [46, -70], [46, 50], [-46, 50]], '#fff', 7); texto('EXAMEN', 0, -42, 20, '#e8433f'); for (let i = 0; i < 4; i++) trazo([[-32, -24 + i * 18], [32 - (i % 2) * 12, -24 + i * 18]], '#9aa7c4', 4) })
function vida(i, t) {
  const k = i % 5, f = i * 1.9
  if (k === 0) return { brazos: [[-70, 132], [84 + 10 * sin(t * 6 + f), 124]], mira: [.2, .9], enMano: LAPIZ }
  if (k === 1) return { inclina: .07 * sin(t * 2 + f), mira: [.9, .1], gira: .4 }
  if (k === 2) return { brazos: [[-52, 40], [84, 134]], inclina: -.1, mira: [-.2, -.5] }
  if (k === 3) return { mira: [-.9, .1], gira: -.4, cara: 'feliz' }
  return { inclina: .05 * sin(t * 3 + f), mira: [.1 * sin(t), -.3] }
}
const HELADOS = { tomas: { cara: 'feliz', brazos: [[-160, -60], [80, 134]], gira: -.6 }, beto: { cara: 'susto', brazos: [[-70, 132], [150, 40]], mira: [.9, .6] }, hugo: { cara: 'feliz', brazos: [[-140, -90], [140, -90]] }, sofi: { cara: 'sospecha', brazos: [[-30, 20], [80, 134]], mira: [.9, 0] }, dani: { cara: 'mareo', inclina: .3 } }

function escritorioProfe(caja_ = 1) {
  const x = 1330, y = 1010
  ovalo(x, y + 330, 270, 22, '#2b1a3d55'); caja(x - 220, y + 24, 440, 300, 10, '#8a4a2f', 9); caja(x - 118, y + 60, 236, 264, 4, '#3a1f2c', 6)
  for (const d of [-1, 1]) for (const [a, h] of [[64, 104], [184, 116]]) { caja(x + d * 168 - 40, y + a, 80, h, 6, '#a35a34', 6); ovalo(x + d * 168, y + a + 54, 9, 9, '#ffc531', 5) }
  if (caja_) O.cajaProhibida(x, y + 312, .82)
  caja(x - 250, y, 500, 40, 10, '#c9773f', 9); caja(x - 200, y - 26, 130, 26, 5, '#36b5a6', 6); caja(x - 186, y - 50, 112, 24, 5, '#e8433f', 6)
  E.globo(x + 190, y, .85); ovalo(x + 90, y - 30, 29, 29, '#e8433f', 7); trazo([[x + 90, y - 56], [x + 96, y - 74]], TINTA, 7)
  caja(x - 40, y - 54, 44, 54, 8, '#fff', 7); trazo([[x + 4, y - 44], [x + 26, y - 30, x + 4, y - 14]], TINTA, 8); texto('#1', x - 18, y - 16, 26, '#e8433f')
}
// tiempo detenido: f = cuánto se enfría el color (1 = gris). r = radio de la onda; dentro = la onda enfría o calienta
function enfria(f, r = 0, x = 0, y = 0, calienta) {
  const g = M.g; g.save(); if (r) { g.beginPath(); if (calienta) g.rect(0, 0, W, H); g.arc(x, y, r, 0, 2 * PI, !!calienta); g.clip('evenodd') }
  g.globalAlpha = f; g.globalCompositeOperation = 'color'; g.fillStyle = '#7f92bd'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#1d2a5522'; g.fillRect(0, 0, W, H); g.restore()
  if (r && r < W * 1.3) { g.beginPath(); g.arc(x, y, r, 0, 2 * PI); g.strokeStyle = '#fff7c9'; g.lineWidth = 22; g.stroke() }
}
function burbuja(x, piso, k = 1, q = 1) { alfa((.26 + .05 * sin(M.t * 5)) * q, () => ovalo(x, piso - 270 * k, 230 * k, 330 * k, '#fff0a0')); alfa(q, () => { M.g.beginPath(); M.g.ellipse(x, piso - 270 * k, 230 * k, 330 * k, 0, 0, 2 * PI); M.g.strokeStyle = '#fff7c988'; M.g.lineWidth = 7; M.g.stroke() }) }
function pelota3(x, y, r, c, f) { ovalo(x, y, r, r, c, 9); f && f() }
// ---- insertos a pantalla completa
function insertoReloj(t0, o = {}) { // t0: instante del clic (o varios)
  O.rayos(o.c1 || '#6a3fb5', o.c2 || '#7d52cc'); const cl = [].concat(t0), t = M.t, n = cl.filter(c => t > c).length, u = n ? t - cl[n - 1] : 9, prox = cl.find(c => c >= t) || cl[cl.length - 1]
  const aprieta = u < .16 ? 1 : 0, tiembla = o.falla && u < .3 ? 16 * sin(t * 90) * (1 - u / .3) : 0
  O.reloj(W / 2 + tiembla, H / 2 + 90, 2.7, { brillo: o.falla && n ? .15 : 1, hora: o.hora || 8, pulsa: aprieta, giro: .05 * sin(t * 3), roto: o.roto && t > o.roto })
  const k = aprieta ? 1 : t < prox ? suave(1 - (prox - t) / .4) : max(0, 1 - u / .3)
  for (const [c, a] of [[TINTA, 150], [o.piel || '#f7d3b4', 122]]) trazo([[W / 2 + 560, -240], [W / 2 + 330, -100, W / 2 + 40, mezcla(-190, 118, k)]], c, a)
  ovalo(W / 2 + 22, mezcla(-180, 128, k), 34, 24, '#ffe9d6', 6); if (n && !o.falla) chispas(W / 2, 240, cl[n - 1], 16, 520)
}
function tapa(t0, frase, o = {}) { // tapa dorada con la frase grabada
  const g = M.g; g.fillStyle = '#3b2a5c'; g.fillRect(0, 0, W, H); O.rayos('#3b2a5c', '#46326b'); const z = 1 + .12 * suave((M.t - t0) / 6)
  en(W / 2, H / 2 - 30, z * (o.vuelta === undefined ? 1 : 1), 0, () => { g.scale(o.vuelta === undefined ? 1 : max(.03, abs(cos(o.vuelta * PI))), 1)
    trazo([[0, -430], [90, -560, 260, -520], [420, -480, 480, -620]], TINTA, 34); trazo([[0, -430], [90, -560, 260, -520], [420, -480, 480, -620]], '#e8a823', 17); caja(-46, -470, 92, 80, 20, '#ff5a4d', 11)
    ovalo(0, 0, 400, 400, degradado(-400, 400, '#ffe48a', '#ffc531', '#d98f1a'), 15); ovalo(0, 0, 350, 350, '#ffd355', 8); for (let i = 0; i < 40; i++) en(0, 0, 1, i * PI / 20, () => ovalo(0, -374, 7, 7, '#c98518')); ovalo(-110, -140, 190, 150, '#ffffff22')
    const k = o.tam || 62; frase.forEach((s, i) => { const y = (i - (frase.length - 1) / 2) * k * 1.35 + k * .35; texto(s, 3, y + 4, k, '#fff0b0'); texto(s, 0, y, k, '#8a4f10') }) })
}
const contador = (s, x, y, px = 120, c = '#ffd60a') => texto(s, x, y, px, c, px * .24)
function pizarra(titulo, dibuja) { // la «versión aburrida»
  const g = M.g; g.fillStyle = '#a35a34'; g.fillRect(0, 0, W, H); caja(46, 40, W - 92, H - 80, 16, degradado(40, 1040, '#1f6b56', '#174f44'), 12); alfa(.12, () => { for (let i = 0; i < 6; i++) trazo([[100 + i * 340, 940], [240 + i * 340, 760, 380 + i * 340, 900]], '#fff', 60) })
  texto(titulo, W / 2, 150, 62, '#ffffffdd'); trazo([[W / 2 - 330, 176], [W / 2, 188, W / 2 + 330, 172]], '#ffffff99', 7); dibuja(); caja(700, H - 52, 520, 24, 6, '#8a4a2f', 7); caja(860, H - 72, 90, 22, 6, '#fff', 5)
}
const tz = (p, w = 8, c = '#fff') => trazo(p, c, w)
const nube = (x, y, a, b) => { for (const [dx, dy, r] of [[-a * .6, 10, b * .62], [-a * .2, -b * .3, b * .8], [a * .25, -b * .25, b * .85], [a * .62, 8, b * .6], [0, b * .3, b * .7]]) ovalo(x + dx, y + dy, r * 1.25, r, '#fff', 16); for (const [dx, dy, r] of [[-a * .6, 10, b * .62], [-a * .2, -b * .3, b * .8], [a * .25, -b * .25, b * .85], [a * .62, 8, b * .6], [0, b * .3, b * .7]]) ovalo(x + dx, y + dy, r * 1.25, r, '#fff') }
function nico(q, x, piso, s, o = {}) { return dePie(q, x, piso, s, o) }

function crea(T) {
  const t = M.t, g = M.g, L = {}; for (const l of T.lineas) L[l.id] = l
  const X = { t, g, L, cam: { x: 0, y: 0, z: 1 }, s: i => L[i].s, e: i => L[i].e, w: (i, p, n) => cuando(L[i], p, n) }
  X.habla = q => bocaDe(T.lineas.find(l => l.quien === q && t >= l.s && t <= l.e), T.env)
  X.abre = () => { g.save(); g.translate(W / 2, H / 2); g.scale(X.cam.z, X.cam.z); g.translate(-X.cam.x, -X.cam.y) }
  // o: {h: frío 0–1, tm: instante detenido, encima: a color, onda: [t0, x, y, calienta]}
  X.mundo = (pinta, o = {}) => {
    M.t = o.h ? (o.tm === undefined ? FRIO : o.tm) : t; g.fillStyle = '#cfe6ff'; g.fillRect(0, 0, W, H); X.abre(); pinta(); g.restore(); M.t = t
    if (o.h) { const v = o.onda; if (v) { if (t >= v[0] || v[3]) enfria(o.h, 30 + 3200 * suave((t - v[0]) / 1), (v[1] - X.cam.x) * X.cam.z + W / 2, (v[2] - X.cam.y) * X.cam.z + H / 2, v[3]) } else enfria(o.h) }
    if (o.encima) { X.abre(); o.encima(); g.restore() } }
  // salón visto de frente. de: {quién: opciones|null}; mira: punto que miran todos
  X.aula = (o = {}) => () => { E.aula(X.cam.z > 1.42 || o.blur); const f = (q, i, x, y) => { const d = o.de && o.de[q]; if (d === null) return null; const b = { ...vida(i, M.t), ...(o.helados && HELADOS[q]) }
      if (o.mira && !d) { b.mira = hacia(x, y, ...o.mira); b.gira = b.mira[0] * .5; if (o.cara) b.cara = o.cara(i, q) } return { ...b, ...(o.todos && !d ? o.todos(i, q) : {}), ...d } }
    f.vacio = o.vacio; E.clase(f, o.fila); o.tras && o.tras() }
  X.frente = (o = {}) => () => { E.frente(X.cam.z > 1.42 || o.blur); o.fondo && o.fondo(); escritorioProfe(o.caja === undefined ? 1 : o.caja)
    if (o.profe !== null) dePie(o.quien || 'profe', o.x || 600, 1240, .86, { boca: X.habla('PROFE'), ...o.profe }); o.mas && o.mas(); if (o.atras !== null) E.espaldas(q => o.atras && o.atras[q] !== undefined ? o.atras[q] : { inclina: .02 * sin(M.t * 2 + q.length) }) }
  X.fin = (planos, o = {}) => {
    X.cam = O.camara(planos, T.total); X.cam.q[7](X.cam.t); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; if (!X.cam.q[8]) K.vineta()
    if (X.cam.i && X.cam.t < .07) alfa(.4 * (1 - X.cam.t / .07), () => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H) }); g.lineJoin = g.lineCap = 'round' }
  X.flash = (t0, c = '#fff', d = .2) => { const u = (t - t0) / d; if (u > 0 && u < 1) alfa(1 - u, () => { g.fillStyle = c; g.fillRect(0, 0, W, H) }) }
  X.negro = a => alfa(a, () => { g.fillStyle = '#120a1c'; g.fillRect(0, 0, W, H) })
  g.lineJoin = g.lineCap = 'round'; return X
}
module.exports = { ...K, E, O, sin, cos, abs, min, max, crea, hacia, LAPIZ, RELOJ, CUCHARA, HELADOS, examen, vida, escritorioProfe, enfria, burbuja, insertoReloj, tapa, contador, pizarra, tz, nube, nico }
