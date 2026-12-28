// EPISODIO: todo lo que comparten los videos.  Cada video solo define su utileria y sus tomas:
//   import * as E from '../motor3d/episodio.js'
//   E.crea({ voz: 'nombre', elenco: ['brote', 'foco', 'vale'], async prepara(X) { X.cosa = ... }, lugares: { mio: () => ({ E, anima, d }) }, tomas(S) { S(t0, 'parque', (u, un, c) => {...}, (u, un) => {...letras...}, { ap, osc, luzSigue }) } })
//   u: segundos dentro de la toma;  un: 0 a 1;  c: camara { pos, mira, fov, giro, foco, tiembla, flash, gris }.  T, W, H, M y x cambian solos en cada cuadro.
import { dibujo, THREE, V, C, lim, mez, paso, toon, borde, reloj, estudio, personaje, lienzo, textura , MANOS } from './motor3d.js'
import { azar } from './ciudad.js'
import { lugar } from './escenarios.js'
import { actor, REPARTO } from './reparto.js'
import { CHOCA } from './contacto.js'
import { toques, fijas } from './toques.js'
import { sujeta, acompana } from './agarre.js'
import { espacio } from './utileria.js'
import * as D from './director.js'
import { nuevo, gente, NUEVOS } from '../regreso/elenco2.js'
import { sitio, SITIOS } from '../regreso/lugares2.js'
import ELENCO from '../elenco.json'
const { Sn, mundoDe, texto, caja, sobre, TIN, br, g4 } = D
CHOCA.avisa = []
export const FPS = 30, PROTA = ELENCO.protagonista
export const VALE = { cabeza: '#f3b48c', manoD: '#f3b48c', manoI: '#f3b48c', pelo: '#b5402c', sudadera: '#7d4fd6', puno: '#5a34a4', jean: '#2b3560', zapato: '#f4f1ec', suela: '#d9d4cf', ceja: '#6e2418', pest: 1 }
export let est, voz, N = {}, L = {}, A, X = {}, TOMAS, T = 0, DUR = 0, act, enc, CFG
export let x, W, H, M
let actA = [], masas = {}; const VOZ = Object.fromEntries(Object.entries(ELENCO.voces).filter(([, v]) => v.actor).map(([, v]) => [v.actor, v.letra]))
const piensa = i => !!voz[i].pensado   // renglon que se piensa: boca cerrada y sin subtitulo (se pinta como nube o globo)
export const M3 = { get N() { return N }, habla: n => VOZ[n] ? habla(VOZ[n], T) : 0, i: n => Object.keys(N).indexOf(n) + .2, capa: () => act.ap || act.osc ? 'A' : 'E', mete: (P, c) => { (c === 'A' ? A : act.E).add(P.G); if (c === 'A') actA.push(P.G) } }
export const nivel = (e, i) => { if (i < 0 || i >= e.length) return 0; const a = Math.floor(i); return mez(e[a], e[a + 1] || 0, i - a) }
export const habla = (q, t) => { let m = 0; for (const [i, l] of voz.entries()) if (l.q === q && !piensa(i) && t > l.t - .1 && t < l.f + .1) m = Math.max(m, nivel(l.e, (t - l.t) * 30)); return m }
// tiempos de la voz: l0(n) y l1(n) = inicio y fin del renglon n (desde 1);  pal(n, k) = cuando suena su palabra k (desde 0)
export const l0 = n => voz[n - 1].t, l1 = n => voz[n - 1].f, pal = (n, k) => { const p = voz[n - 1].p; if (p[k] == null) console.warn('PALABRA', n, k, 'solo hay', p.length); return p[k] ?? voz[n - 1].f }
export const pon = (n, o) => D.pon(M3, n, o), usados = new Set()
export const cosa = (o, x = 0, y = 0, z = 0, ry = 0, s = 1, capa) => { const c = capa || M3.capa(); (c === 'A' ? A : act.E).add(o); if (c === 'A') actA.push(o); o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(s); usados.add(o); return o }
export const cab = n => mundoDe(N[n], 'cabeza', V(0, n === 'vale' ? .17 : .27, 0)), mano = (n, l, v) => mundoDe(N[n], 'mano' + l, v)
export const enMano = (o, n, l, d, rot = [0, 0, 0], s = 1) => { const m = mano(n, l), g = N[n].G.rotation.y, q = d.clone().applyAxisAngle(V(0, 1, 0), g); cosa(o, m.x + q.x, m.y + q.y, m.z + q.z, 0, s).rotation.set(rot[0], rot[1] + g, rot[2], 'YXZ'); if (o.userData.agarre) sujeta(o, N[n], l, o.position.clone(), o.quaternion.clone(), s) }
export const conDos = (o, n, l) => acompana(o, N[n], l)   // la otra mano toma lo mismo
export const masa = (k, n, fn, o) => { const m = masas[k] ||= gente(n, fn, o); m.userData.aire = 1; return m }   // multitud: cosa(masa('fila', 200, (i, r) => ({ x, z, g })))
export const sube = (u, d, w = .35) => { const k = lim((u - d) / w); return k <= 0 ? .0001 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2 }   // aparece con rebote
export const li = (a, b, t) => V(...a).lerp(V(...b), t), aterriza = u => paso(0, 1, lim(u)) 
export const cam = (c, p0, p1, m0, m1, f0, f1, u, d = 1.1) => { const k = mez(aterriza(u / d), 1, 0), s = .03 * lim((u - d) / 3); c.pos = li(p0, p1 || p0, k); c.mira = li(m0, m1 || m0, k); c.pos.lerp(c.mira, s); c.fov = mez(f0, f1 ?? f0, k) }
export const med = (c, u, x, z, { d = 2.15, y = 1.15, my = 1.02, lat = .25, fov = 40, push = .28, dur = 1.0, dx = 0 } = {}) => cam(c, [x + lat * 1.5, y + .05, z + d + push], [x + lat, y, z + d], [x + dx, my, z], [x + dx, my + .02, z], fov, fov, u, dur)
export const cara = (c, u, x, z, o = {}) => med(c, u, x, z, { d: 1.45, y: 1.22, my: 1.20, fov: 36, lat: .16, push: .35, ...o })

export function crea(cfg) {
  CFG = cfg; if (cfg.dibujo) dibujo(); window.escena = { FPS, mudo() { est.dibuja = () => {}; CHOCA.cuerpo = 1; const o = pinta; window.escena.pinta = f => { MANOS.mide = []; o(f); const m = {}; for (const x of MANOS.mide) m[x[0]] = x; for (const [q, a, b, c] of Object.values(m)) if (N[q.split(' ')[0]].G.visible && (a > 100 || Math.abs(b) > 60 || Math.abs(c) > 125)) console.warn(`MANO ${f} ${q} dobla ${a} lado ${b} giro ${c}`) } }, get DUR() { return DUR }, prepara, pinta, encima, lista }; return window.escena
}
async function prepara(W, H) {
  est = estudio(W, H); voz = await (await fetch(`/voz_${CFG.voz}.json`)).json(); DUR = Math.round((CFG.dur || voz.at(-1).f + (CFG.cola ?? .9)) * 30) / 30
  A = new THREE.Scene(); A.userData.h = new THREE.HemisphereLight('#fff', '#888', 1.6); const d = new THREE.DirectionalLight('#fff', 2.2); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); d.shadow.bias = -.0012; d.shadow.normalBias = .016; A.userData.d = d; A.add(A.userData.h, d, d.target)
  for (const n of CFG.elenco) { N[n] = n === 'vale' ? await personaje('/vale.bin', VALE) : NUEVOS.includes(n) ? await nuevo(n) : await actor(n); N[n].nombre = n }
  await CFG.prepara?.(X, N); TOMAS = []; CFG.tomas((t0, l, haz, enc, o = {}) => TOMAS.push({ t0, l, haz, enc, ...o })); TOMAS.sort((a, b) => a.t0 - b.t0)
  TOMAS.forEach((s, i) => { const d = (TOMAS[i + 1]?.t0 ?? DUR) - s.t0; if (d > 3.5 || d < .5) console.warn('RITMO toma', i, s.l, 'en', s.t0.toFixed(2), 'dura', d.toFixed(2)) })
}
// cuadros para revisar: 'tomas' = inicio, pico y final de cada una;  'pico' = uno por toma;  'cada6' o 'cada6:0/2' = todo el video de 6 en 6 (parte 0 de 2)
function lista(c) {
  if (c.includes('@')) { const [q, r] = c.split('@'), [a, b] = r.split('-').map(Number); return lista(q).filter(f => f >= a * 30 && f < b * 30) }   // 'pico@0-60': solo ese tramo, en segundos
  const F = TOMAS.map((s, i) => [s.t0, TOMAS[i + 1]?.t0 ?? DUR]); if (c === 'pico') return F.map(([a, b]) => Math.floor((a + (b - a) * .72) * 30)); if (c === 'tomas') return [...new Set(F.flatMap(([a, b]) => [.12, .5, .92].map(k => Math.floor((a + (b - a) * k) * 30))))]
  const [, n, p = 0, q = 1] = c.match(/cada(\d+)(?::(\d+)\/(\d+))?/); const R = []; for (let f = 0, i = 0; f < DUR * 30 - .5; f += +n, i++) if (i % q == p) R.push(f); return R
}
const sitioL = n => { if (L[n]) return L[n]; const l = L[n] = CFG.lugares?.[n] ? CFG.lugares[n]() : n === 'espacio' ? espacio() : SITIOS.includes(n) ? sitio(n) : lugar(n); l.fijas = fijas(l.E); return l }
function luces(l, s, c) { let h, d; l.E.traverse(o => { if (o.isHemisphereLight) h ||= o; if (o.isDirectionalLight) d ||= o }); if (d && s.l !== 'espacio' && l.d !== 0) { const p = c.mira; if (!d.userData.p) { d.userData.p = d.position.clone(); d.userData.m = d.target.position.clone() } d.position.copy(d.userData.p); d.target.position.copy(d.userData.m); if (s.luzSigue) { d.position.add(V(p.x, 0, p.z)); d.target.position.add(V(p.x, 0, p.z)) } d.target.updateMatrixWorld() } const { h: a, d: b } = A.userData; if (h) { a.color.copy(h.color); a.groundColor.copy(h.groundColor); a.intensity = h.intensity } if (!d) return; b.color.copy(d.color); b.intensity = d.intensity; b.position.copy(d.position); b.target.position.copy(d.target.position); const q = d.shadow.camera; Object.assign(b.shadow.camera, { left: q.left, right: q.right, top: q.top, bottom: q.bottom, near: q.near, far: q.far }); b.shadow.camera.updateProjectionMatrix(); b.target.updateMatrixWorld() }
function pinta(f) {
  T = f / FPS; D.fijaT(T); let k = 0; while (k < TOMAS.length - 1 && T >= TOMAS[k + 1].t0 - 1e-6) k++; const s = TOMAS[k], fin = TOMAS[k + 1]?.t0 ?? DUR, u = T - s.t0, un = lim(u / (fin - s.t0)), l = sitioL(s.l), ca = est.cam; act = { E: l.E, ap: s.ap || 0, osc: s.osc || 0 }; CFG.toma = { s, u, un, k, fin }; enc = s.enc
  for (const n in N) { N[n].G.removeFromParent(); N[n].G.visible = false; N[n].toca = null } for (const o of usados) o.removeFromParent(); usados.clear(); actA = []
  if (l.puesto) { l.puesto.visible = !!s.puesto; l.arbusto.visible = false } if (l.gente) l.gente.visible = s.gente !== 0; if (l.balon) l.balon.visible = false
  CFG.limpia?.(X); l.estela?.(0, 0); l.anima(s.quieto ? 3 : T); reloj.uT.value = T; const c = { pos: V(0, 1.3, 3), mira: V(0, 1, 0), fov: 42, giro: 0, foco: 0, flash: 0, gris: s.gris || 0, ap: act.ap, osc: act.osc * paso(0, .3, u) }; s.haz(u, un, c, l); toques(Object.values(N).filter(n => n.G.visible), [...usados], f, s.t0, l.fijas)
  if (c.tiembla) { c.pos.x += c.tiembla * Sn(83); c.pos.y += c.tiembla * Sn(97, 1); c.mira.y += c.tiembla * .5 * Sn(71, 2) }
  if (c.lejos !== ca.far) { ca.far = c.lejos || 400 }
  ca.position.copy(c.pos); ca.fov = c.fov; ca.up.set(Math.sin(c.giro), Math.cos(c.giro), 0); ca.lookAt(c.mira); { const k = 1000 * (est.W / est.H || 9 / 16), b = s.baja ?? (est.H > est.W ? .07 : 0); ca.setViewOffset(k, 1000, 0, -1000 * b, k, 1000) } ca.updateProjectionMatrix(); ca.updateMatrixWorld()
  luces(l, s, c)
  for (const a of CHOCA.avisa ? CHOCA.avisa.splice(0) : []) console.warn('CONTACTO', f, a)
  const ac = [...new Set(actA)]; est.dibuja(l.E, ac.length ? A : null, { foco: c.foco || ca.position.distanceTo(c.mira), ap: c.ap * 1.3, flash: c.flash, gris: c.gris, osc: c.osc, n: f, sombras: ac })
}
// ---------- letras y diagramas encima ----------
export const AM = '#ffd60a', CI = '#00e5ff', RO = '#ff3d4a'
export const tx = (s, a, b, tam, col = '#fff', o) => texto(x, s, a * W, b * H, tam * M, col, o)
export const pan = v => { const p = v.clone().project(est.cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H] }
// titulo palabra por palabra: [[palabra, momento, clave?]]
export function titulo(P, X0, Y0, tam, t = T) { x.font = `900 ${tam * M}px Mont`; { const w = P.reduce((s, p) => s + x.measureText(p[0]).width * (p[2] ? 1.15 : 1), 0) + tam * M * .38 * (P.length - 1); if (w > W * .88) { tam *= W * .88 / w; x.font = `900 ${tam * M}px Mont` } } const es = tam * M * .38, an = P.map(p => x.measureText(p[0]).width * (p[2] ? 1.15 : 1)); let a = X0 * W - (an.reduce((s, v) => s + v, 0) + es * (P.length - 1)) / 2; P.forEach((p, i) => { const k = (t - p[1]) / .24; if (k > 0) texto(x, p[0], a + an[i] / 2, Y0 * H + Math.sin(T * 2 + i) * 2 * M, tam * M * (p[2] ? 1.15 : 1), p[2] === 1 ? AM : p[2] || '#fff', { e: sobre(k) }); a += an[i] + es }) }
export function placa(s, a, b, tam, fondo, col, u, o = {}) { if (u <= 0) return; const e = sobre(u / .22) * (o.sale ? 1 - paso(o.sale - .15, o.sale, u) : 1); if (e <= .01) return; x.save(); x.translate(a * W, b * H); x.rotate(o.rot || 0); x.scale(e, e); x.font = `900 ${tam * M}px Mont`; let w = x.measureText(s).width + tam * .9 * M; { const f = Math.min(1, W * .90 / w); x.scale(f, f) } caja(x, -w / 2, -tam * .80 * M, w, tam * 1.6 * M, tam * .32 * M, fondo, 10 * M); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = col; x.fillText(s, 0, tam * .05 * M); x.restore() }
export function circulo(p, r, u, col = AM, o = {}) { const k = paso(0, .35, u); if (k <= 0) return; x.save(); x.translate(...p); x.rotate(o.g ?? -.25); x.lineCap = 'round'; for (const [w, c] of [[20, TIN], [11, col]]) { x.lineWidth = w * M; x.strokeStyle = c; x.beginPath(); x.ellipse(0, 0, r * M * (1 + .02 * Sn(6)), r * M * (o.a || .92), 0, -.6, -.6 + 6.5 * k); x.stroke() } x.restore() }
export function flecha(a, b, u, col = AM, cu = .22) { const k = paso(0, .28, u); if (k <= 0) return; const dx = b[0] - a[0], dy = b[1] - a[1], m = [(a[0] + b[0]) / 2 - dy * cu, (a[1] + b[1]) / 2 + dx * cu], P = q => [(1 - q) ** 2 * a[0] + 2 * q * (1 - q) * m[0] + q * q * b[0], (1 - q) ** 2 * a[1] + 2 * q * (1 - q) * m[1] + q * q * b[1]], e = P(k), f = P(k - .06), an = Math.atan2(e[1] - f[1], e[0] - f[0]), g = 34 * M; x.save(); x.lineCap = x.lineJoin = 'round'; for (const [w, c] of [[30, TIN], [16, col]]) { x.strokeStyle = c; x.fillStyle = c; x.lineWidth = w * M; x.beginPath(); for (let i = 0; i <= 20; i++) x[i ? 'lineTo' : 'moveTo'](...P(k * i / 20)); x.stroke(); x.beginPath(); x.moveTo(e[0] + Math.cos(an) * g * .7, e[1] + Math.sin(an) * g * .7); for (const q of [2.35, -2.35]) x.lineTo(e[0] + Math.cos(an + q) * g, e[1] + Math.sin(an + q) * g); x.closePath(); x.fill(); x.lineWidth = (w - 14) * M; if (w > 16) x.stroke() } x.restore() }
export const miles = n => Math.round(n).toLocaleString('en-US')
function encima(cx, f, w, h) {
  x = cx; W = w; H = h; M = Math.min(W, H) / 1080; const { u, un } = CFG.toma, vert = H > W; x.save(); enc && enc(u, un)
  for (const t of TOMAS) if (t.tr) { const d = T - t.t0; if (Math.abs(d) < .24) { const co = t.tr === 1 ? ['#ff3d8a', '#ffd42a', '#38b6ff'] : t.tr; co.forEach((c, i) => { const q = (d + .24) / .48, a = mez(-1.75, 1.45, lim(q * 1.12 - i * .06)) * W; x.fillStyle = c; x.beginPath(); const g = W * (1.30 - i * .02); x.moveTo(a, 0); x.lineTo(a + g, 0); x.lineTo(a + g - W * .18, H); x.lineTo(a - W * .18, H); x.fill() }) } }
  // subtitulos: 1 a 3 palabras, chicos, abajo; la que suena va en amarillo
  for (const [i, l] of voz.entries()) if (!piensa(i) && T > l.t - .1 && T < l.f + .1) for (const [a, b, t0, t1] of l.g) if (T >= t0 - .02 && T < t1 - .02) { const P = l.w.slice(a, b + 1).map(p => p.toUpperCase()), tam = (vert ? 60 : 54) * M; x.font = `900 ${tam}px Mont`; const es = tam * .54, an = P.map(p => x.measureText(p).width); let X0 = W / 2 - (an.reduce((s, v) => s + v, 0) + es * (P.length - 1)) / 2; const e = 1 + .06 * (1 - paso(0, .12, T - t0)); P.forEach((p, i) => { const j = a + i, on = T >= l.p[j] - .02 && (j === b || T < l.p[j + 1] - .02); texto(x, p, X0 + an[i] / 2, H * (vert ? .735 : .925), tam, on ? AM : '#fff', { e: on ? e * 1.05 : e, g: .26 }); X0 += an[i] + es }) }
  x.restore()
}
export const sost = (q = 1, y = .84, z = .34) => br(V(q * .15, y - .02, z), V(-q * .22, .95, .10), V(-q, 0, .1), V(q * .8, -1, -.2), { dedos: g4(.12, .2, .15), pulgar: [0, .3, .1, .1] })
export const anda = (n, x, z, g, o = {}) => pon(n, { x, z, g, pies: camina(T * 9 + M3.i(n)), D: corre(-1, T * 9 + M3.i(n)), I: corre(1, T * 9 + M3.i(n)), ...o })
export const enfoca = (c, p) => c.foco = c.pos.distanceTo(p)
export const flechas = (P, u) => P.forEach(([a, b, t]) => flecha([a[0] * W, a[1] * H], [b[0] * W, b[1] * H], u - (t || 0)))
export function palomita(X0, Y0, ok, u) { const k = paso(0, .22, u); if (k <= 0) return; x.save(); x.translate(X0, Y0); x.scale(M, M); x.lineCap = x.lineJoin = 'round'; const e = sobre(u / .2); x.scale(e, e); for (const [w, c] of [[34, TIN], [18, ok ? '#46e07a' : RO]]) { x.lineWidth = w; x.strokeStyle = c; x.beginPath(); if (ok) { x.moveTo(-34, 2); x.lineTo(-8, 28); x.lineTo(38, -30) } else { x.moveTo(-28, -28); x.lineTo(28, 28); x.moveTo(28, -28); x.lineTo(-28, 28) } x.stroke() } x.restore() }
export function boton(u) { if (u <= 0) return; const e = sobre(u / .3), pr = Math.max(0, 1 - Math.abs(u - 1.35) / .14), s = e * (1 - .10 * pr), hecho = u > 1.4, w = 660, h = 150; x.save(); x.translate(W * .5, H * .22); x.scale(s * M, s * M); caja(x, -w / 2, -h / 2 + 10, w, h, 44, '#5a0a16'); caja(x, -w / 2, -h / 2, w, h, 44, hecho ? '#5a5a72' : '#ff1f3a', 12); x.font = '900 82px Mont'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(hecho ? 'SUSCRITO ✓'.replace(' ✓', '') : 'SUSCRÍBETE', hecho ? -30 : 0, 5); if (hecho) { x.lineWidth = 16; x.strokeStyle = '#46ff9a'; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(235, 4); x.lineTo(258, 28); x.lineTo(298, -26); x.stroke() } x.restore() }
export const vuela = (o, u, p0, v, giro) => { cosa(o, p0[0] + v[0] * u, p0[1] + v[1] * u - 2.4 * u * u, p0[2] + v[2] * u); o.rotation.set(giro[0] * u, giro[1] * u, giro[2] * u) }
export const choq = (...o) => { const b = []; for (const q of o) { q.updateMatrixWorld(true); b.push(...cajas(q)) } return b }
export const puno = (q, en, d = V(-q * .15, .35, .92), s = V(-q, .1, .05)) => br(en, d, s, V(q * .8, -1, -.3), { abre: .02, dedos: g4(1.15, 1.35, .9), pulgar: [.75, 0, .6, .6] })   // puno que sujeta un mango
export const mango = (o, n, l, dir, off = V(0, 0, 0)) => { const m = mano(n, l, V(0, 0, 0)).add(off); cosa(o, m.x, m.y, m.z); o.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()); return o }
export const brinca = (w = 7) => .16 * Math.abs(Sn(w))
export const lee = (n, k) => lim((T - pal(n, k)) / .25)
export const azG = azar(77), TROZOS = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283, b = (i + 1) / 14 * 6.283; return { a, b, v: 380 + azG() * 420, r: (azG() - .5) * 9 } })
export function cajaG(s, tam, fondo, col, cola) { const Ls = s.split('\n'); x.font = `900 ${tam}px Mont`; const w = Math.max(...Ls.map(l => x.measureText(l).width)) + tam * 1.1, h = tam * (1.12 * Ls.length + .72); if (cola) { x.beginPath(); x.moveTo(cola[0] * w * .22 - 26, h * .38 * cola[1]); x.lineTo(cola[0] * w * .5, cola[1] * (h * .5 + 62)); x.lineTo(cola[0] * w * .22 + 34, h * .38 * cola[1]); x.closePath(); x.lineJoin = 'round'; x.lineWidth = 20; x.strokeStyle = TIN; x.stroke(); x.fillStyle = fondo; x.fill() } caja(x, -w / 2, -h / 2, w, h, tam * .55, fondo, 10); if (cola) { x.beginPath(); x.moveTo(cola[0] * w * .22 - 20, h * .34 * cola[1]); x.lineTo(cola[0] * w * .22 + 28, h * .34 * cola[1]); x.lineTo(cola[0] * w * .30 + 6, h * .54 * cola[1]); x.closePath(); x.fillStyle = fondo; x.fill() } x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; Ls.forEach((l, i) => x.fillText(l, 0, (i - (Ls.length - 1) / 2) * tam * 1.12 + tam * .05)); return [w, h] }
export function globo(s, X0, Y0, tam, u, o = {}) {
  const { rompe = 1e9, v, fondo = '#ffffff', col = '#d43c8c', cola = [-1, 1], rot = 0 } = o; if (u <= 0) return; x.save(); x.translate(X0 * W, Y0 * H + Math.sin(T * 2.4 + X0 * 9) * 5 * M); x.rotate(rot); x.scale(M, M)
  if (u < rompe) { const k = sobre(u / .24), z = rompe - u < .10 ? 7 * Sn(90) : 0; x.translate(z, 0); x.scale(k, k); cajaG(s, tam, fondo, col, cola) }
  else { const q = u - rompe; if (q < .6) { x.font = `900 ${tam}px Mont`; for (const t of TROZOS) { const m = (t.a + t.b) / 2, R = 900; x.save(); x.globalAlpha = lim(1.5 - q * 2.6); x.translate(Math.cos(m) * t.v * q, Math.sin(m) * t.v * q * .7 + 1500 * q * q); x.rotate(t.r * q); x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(t.a) * R, Math.sin(t.a) * R); x.lineTo(Math.cos(t.b) * R, Math.sin(t.b) * R); x.closePath(); x.clip(); cajaG(s, tam, fondo, col, cola); x.restore() } if (q < .14) { x.globalAlpha = 1 - q / .14; x.lineWidth = 14; x.strokeStyle = '#fff'; for (let i = 0; i < 12; i++) { const a = i * .5236, r0 = 120 + q * 1500; x.beginPath(); x.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 * .6); x.lineTo(Math.cos(a) * (r0 + 90), Math.sin(a) * (r0 + 90) * .6); x.stroke() } x.globalAlpha = 1 } } if (v) { const k = sobre(q / .22); x.scale(k, k); cajaG(v, o.tv || tam * 1.08, o.fv || '#ff2f45', '#ffffff', cola) } }
  x.restore()
}
export const chip = (s, u, y = .145, tam = 92, f = AM, c = TIN, r = -.02) => placa(s, .5, y, tam, f, c, u, { rot: r })
export function regla3(a, b, s, u, col = AM, lado = [0, -1]) { const k = paso(0, .30, u); if (k <= 0) return; const A0 = pan(a), B0 = pan(a.clone().lerp(b, k)), dx = B0[0] - A0[0], dy = B0[1] - A0[1], l = Math.hypot(dx, dy) || 1, n = [-dy / l * 22 * M, dx / l * 22 * M]; for (const [w, c] of [[24, TIN], [12, col]]) { x.lineWidth = w * M; x.lineCap = 'round'; x.strokeStyle = c; x.beginPath(); x.moveTo(...A0); x.lineTo(...B0); for (const p of [A0, B0]) { x.moveTo(p[0] - n[0], p[1] - n[1]); x.lineTo(p[0] + n[0], p[1] + n[1]) } x.stroke() } const e = sobre((u - .18) / .22); if (u > .18) texto(x, s, (A0[0] + B0[0]) / 2 + lado[0] * 95 * M, (A0[1] + B0[1]) / 2 + lado[1] * 70 * M, 76 * M, col, { e }) }
export const nota = (p, s, tam, f, c, u, o = {}) => placa(s, lim2(p[0] / W + (o.dx || 0), .22, .78), p[1] / H + (o.dy || 0), tam, f, c, u, o), lim2 = (a, b, c) => Math.max(b, Math.min(c, a))
export const hojaM = q => br(V(q * .235, .50, .40), V(-q * .30, .25, .90), V(-q * .9, .1, .2), V(q * .9, -.7, -.5), { abre: .05, dedos: g4(.25, .35, .2), pulgar: [.1, .3, .1, .1] })
export const nubeF = (B, col) => { for (const [k, c] of [[12 * M, TIN], [0, col]]) { x.fillStyle = c; for (const [a, b, r] of B) { x.beginPath(); x.arc(a, b, Math.max(0, r + k), 0, 7); x.fill() } } }
export function nubeD(R, X0, Y0, tam, u, p, o = {}) {
  if (u <= 0) return; const e = sobre(u / .28) * (o.sale ? 1 - paso(o.sale - .12, o.sale, u) : 1); if (e < .01) return; x.save(); x.font = `italic 900 ${tam}px Mont`; const w = Math.max(...R.map(r => r.map(q => x.measureText(q[0]).width).reduce((a, b) => a + b + tam * .30, -tam * .3))), al = tam * 1.12, h = al * R.length + (o.alto || 0), cx = X0 * W, cy = Y0 * H + 5 * M * Sn(2.2), a = w / 2 + tam * .5, b = h / 2 + tam * .42, B = [], n = Math.max(5, Math.round(a / (tam * .62)))
  for (let i = 0; i < n; i++) { const k = -1 + 2 * (i + .5) / n, r = tam * (.86 + .16 * Math.sin(i * 2.3 + T * 2)); B.push([k * a * .92, -b + tam * .30 + tam * .42 * k * k, r], [k * a * .92, b - tam * .30 - tam * .42 * k * k, r]) } for (const q of [-1, 1]) { const m = Math.max(1, Math.round((2 * b - tam * 1.6) / tam)); for (let i = 0; i < m; i++) B.push([q * a * .98, m > 1 ? mez(-1, 1, i / (m - 1)) * (b - tam * .95) : 0, tam * .95]) }
  if (p) { const dx = p[0] - cx, dy = p[1] - cy, l = Math.hypot(dx, dy), s0 = Math.min(b * 1.25 / Math.max(.2, Math.abs(dy / l)), a * 1.3 / Math.max(.05, Math.abs(dx / l))); for (let i = 0; i < 3; i++) { const k = (s0 + (l - s0) * (.18 + i * .34)) / l; nubeF([[cx + dx * k, cy + dy * k, (30 - i * 8) * M * sobre((u - .12 + i * .04) / .2)]], '#ffffff') } }
  x.translate(cx, cy); x.scale(e * M, e * M); x.scale(1 / M, 1 / M); nubeF(B, '#ffffff'); x.fillStyle = '#ffffff'; x.fillRect(-a * .92, -b + tam * .42, 1.84 * a, 2 * b - tam * .84)
  o.dib?.(h); x.font = `italic 900 ${tam}px Mont`; x.textBaseline = 'middle'; x.textAlign = 'left'; R.forEach((r, i) => { let X = -(r.map(q => x.measureText(q[0]).width).reduce((s, v) => s + v + tam * .30, -tam * .3)) / 2; const Y = -h / 2 + (o.abajo ? o.alto || 0 : 0) + al * (i + .54); for (const [s, t] of r) { const l = x.measureText(s).width, k = (T - t + .03) / .16; if (k > 0) { x.save(); x.translate(X + l / 2, Y); x.scale(sobre(k), sobre(k)); x.fillStyle = o.col || '#4a2ab0'; x.fillText(s, -l / 2, 0); x.restore() } X += l + tam * .30 } }); x.restore()
}
// numero grande que cuenta:  cifra(500, 'SEGUNDOS', u, { y: .16, de: 0, dur: .7, pre: '', dec: 0 })
export function cifra(v, unidad, u, { x0 = .5, y = .16, de = 0, dur = .7, pre = '', suf = '', dec = 0, tam = 190, col = AM } = {}) { if (u <= 0) return; const k = 1 - (1 - lim(u / dur)) ** 3, n = mez(de, v, k), e = sobre(u / .22) * (1 + .05 * Math.max(0, 1 - Math.abs(u - dur) / .1)), s = pre + n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf; x.font = `900 ${tam * M}px Mont`; const w = Math.min(1, W * .9 / x.measureText(s).width); tx(s, x0, y, tam * w, col, { e }); if (unidad) placa(unidad, x0, y + tam * .82 * M / H, tam * .36, '#fff', TIN, u - .12) }
// fuente del dato, chica y discreta:  fuente('NASA, 2019', u)
export function fuente(s, u, { x0 = .5, y = H > W ? .285 : .955 } = {}) { const k = paso(.25, .5, u); if (k <= 0) return; x.save(); x.globalAlpha = .92 * k; x.font = `900 ${30 * M}px Mont`; const t = 'FUENTE: ' + s.toUpperCase(), w = Math.min(x.measureText(t).width + 40 * M, W * .92); caja(x, x0 * W - w / 2, y * H - 25 * M, w, 50 * M, 14 * M, 'rgba(23,13,38,.78)'); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, x0 * W, y * H + 2 * M, W * .88); x.restore() }
export { reloj, THREE, V, C, lim, mez, paso, toon, borde, lienzo, textura, azar, Sn, REPARTO, D }
