// Lo que comparten las cuatro partes de «te pagan por pasar vergüenza»: poses, dinero en pantalla, letreros y utileria
import * as E from '../motor3d/episodio.js'
import * as L3 from '../motor3d/lugares3.js'
import * as Q from './cosas.js'
import { rayos } from '../regano/cosas.js'
import { gafas } from '../millonarios/cosas.js'
import { cobija } from '../frenon/cosas.js'
import { REPARTO } from '../motor3d/reparto.js'
import { lugar, mat } from '../motor3d/escenarios.js'
import { billete, cerebro } from '../bosque/cosas.js'
import { convertible, nochec } from '../ultimo/cosas.js'
import { casaV } from '../frenon/cosas.js'
import { tina } from '../millonarios/cosas.js'
import { patito } from '../oceanos/cosas.js'
import { urbe, humo, chancla } from '../sinhombres/cosas.js'
import { mesaC, banca } from '../sinmentir/cosas.js'
import { DIB, toon } from '../motor3d/motor3d.js'
import { zonaCamisa } from '../motor3d/propios.js'
import { cintura, abajo, arriba, dedo, pecho, saluda } from '../motor3d/poses.js'
export { E, Q, cintura, abajo, arriba, dedo, pecho, saluda }
export const { THREE, V, C, CI, RO, lim, mez, paso, li, cam, med, cara, pon, cosa, l0, l1, pal, titulo, placa, pan, Sn, N, X, mano, enMano } = E
export const D = E.D, { br, g4, alza, encoge, extiende, palma, camina, corre, noDedo, toma, mejilla, tapaBoca, empuja, coge, senala, enCara, rezo, agarra } = D, PI = Math.PI, TIN = D.TIN, T = () => E.T
export const sale = (k, p = 3) => 1 - (1 - lim(k)) ** p, golpe = (c, u, d, f = .05, k = 7) => { if (u > d) c.tiembla = f * Math.exp(-(u - d) * k) }
export const num = (t, u, o = {}) => { const { x, W, H, M } = E, p = o.p || pan(E.cab(o.de || 'brote').add(V(0, .50, 0))); if (u < 0) return; const k = u / .30, e = k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 2.1 * (k - 1) ** 2; let s = (o.t || 118) * M; x.save(); x.translate(lim(p[0], W * .14, W * .86), Math.max(p[1] + Math.sin(T() * 3) * 5 * M, s * .85)); x.scale(e, e); x.rotate(o.r ?? -.03); x.font = `900 ${s}px Mont`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = s * .30; x.strokeStyle = '#150a22'; x.strokeText(t, 0, s * .06); x.strokeText(t, 0, 0); const q = x.createLinearGradient(0, -s * .42, 0, s * .42), c = o.c || ['#fff48a', '#ffd21a', '#ff9412']; c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v)); x.fillStyle = q; x.fillText(t, 0, 0); x.restore() }
export const ROJO = ['#ff9a8a', '#ff3b4a', '#c8102c'], VE = ['#d8ffb0', '#5ce65a', '#1fa83a'], dia = (s, u) => placa(s, s.length > 9 ? .215 : .115, .105, 62, '#ffffff', TIN, u, { rot: -.04 })
export const pago = (n, k, t, o = {}) => num(t, T() - pal(n, k) + .02, { p: [E.W * .5, E.H * .16], t: 172, c: t === '$0' ? ROJO : VE, ...o })   // el deposito, arriba al centro
export const letr = (t, n, k, y = .13, s = 100, c) => titulo([[t, pal(n, k), c === undefined ? 1 : c]], .5, y, s)
export const GENTE = ['lalo', 'ana', 'memo', 'sofi', 'fut', 'profe', 'poli', 'chuy', 'doc', 'vecina']
export const P = (n, o = {}) => pon(n, { ex: 'serio', ...o }), B = (o = {}) => pon('brote', o), MA = (o = {}) => pon('mama', o)
export const nada = { ex: 'serio', cara: { lid: [.44, .44], mira: [0, 0], ceja: D.K2(0, 0), boca: { abre: 0, risa: 0, ancho: .8, lado: 0 } } }
export const susto = (o = {}) => ({ ex: 'susto', cara: { lid: [0, 0], pupila: .45, sudor: 1, ...(o.cara || {}) }, ...Object.fromEntries(Object.entries(o).filter(([k]) => k !== 'cara')) })
export const rie = (i = 0, o = {}) => ({ ex: 'gozo', cad: [.03, 0, .05 * Sn(9, i)], cab: [-.08 + .05 * Sn(14, i), 0, .06 * Sn(9, i)], cara: { lid: i % 2 ? [1, 1] : [.25, .25], boca: { abre: .62 + .20 * Sn(14, i), ancho: 1.1, risa: 1 } }, ...o })
// se pone colorado: k de 0 a 1.  Cualquiera: rojoDe('sofi', k)
const piel0 = {}; const pinta = (n, k) => { const m = N[n]?.mallas.cabeza.material; if (!m) return; piel0[n] ||= m.color.clone(); m.color.copy(piel0[n]).lerp(C('#ff5a4a'), k) }
export const rojoDe = (n, k) => pinta(n, k * .7)
const VERDE = '#3fd957'; export const rojo = k => { k = paso(.3, .7, k); const c = C(VERDE).lerp(C('#ff5a4a'), k); for (const [n, r] of [['brote', 'brote2'], ['bata', 'bata'], ['calzon', 'calzon'], ['pollo', 'pollo']]) { if (!N[n]) continue; N[n].mallas.cabeza.material.color.copy(c); REPARTO[r].p.cabeza = '#' + c.getHexString(); REPARTO[r].p.rubor = k > .5 ? 'rgba(190,20,40,.45)' : 'rgba(215,255,80,.55)' } }
export const lluvia = (u, x, z, o = {}) => X.bil.forEach((q, i) => { if (i >= (o.n || 26)) return; const v = .75 + (i % 5) * .13, t = u - (o.d ?? 0) - (i % 7) * .05; if (t < 0) return; const h = o.h || 3.4, y = o.ya ? h - ((t * v + i * .37) % h) : h - t * v * 1.5; if (y < .03) return; const R = (o.r || 1.5) * (.35 + (i % 4) * .22), dx = Math.sin(i * 2.4) * R, at = o.at || -1; let dz = Math.cos(i * 2.4) * R; if (Math.abs(dx) < .72 && dz * at < .45) dz = at * (.45 + Math.abs(dz) * .6); cosa(q, x + dx + .10 * Math.sin(t * 3 + i), y, z + dz, t * 2 + i, o.s || .75); q.rotation.set(.9 * Math.sin(t * 2.6 + i), t * 1.7 + i, .8 * Math.cos(t * 2.1 + i)) })
// ---- brazos
export const ala = (q, f = 0) => { const k = Sn(13, f); return br(V(q * .37, 1.0 + .13 * k, .06), V(q, .55 * k - .05, .10), V(0, .1, 1), V(q * .4, -.6 - .3 * k, -.6), { abre: .10, dedos: g4(.08, .12, .08), pulgar: [0, .3, .1, .1] }) }   // aletea: brazos a los lados, palmas hacia abajo
export const punoA = (q, y = .98) => br(V(q * .26, y, .20), V(-q * .1, 1, .1), V(-q * .9, 0, .4), V(q * .7, -1, -.2), { dedos: g4(1.45, 1.6, 1.1), pulgar: [.9, -.1, .7, .8] })
// sostiene algo al frente del pecho:  coge(q) + enM(objeto, quien, 'D')
export const tiene = (q, y = .98, z = .36, x = .15) => br(V(q * x, y, z), V(-q * .15, .75, .6), V(-q * .9, .15, .1), V(q * .8, -1, -.3), { abre: .03, dedos: g4(.62, .85, .5), pulgar: [.35, .05, .5, .5], suelta: 1 })
const P0 = V(0, 0, 0)
export const enM = (o, n, l, dx = 0, dy = 0, dz = 0, rot = [0, 0, 0], s = 1) => enMano(o, n, l, V(dx, dy, dz), rot, s)
// mira su celular (la mano D)
export const conTel = (n = 'brote', o = {}, s = 1) => { pon(n, { D: tiene(-1, 1.00, .37, .12), I: abajo(1, T()), cab: [.14, -.10, 0], cara: { mira: [-.1, -.45] }, ...o }); enM(X.tel, n, 'D', .03, .10, .035, [-.35, PI, 0], s) }
export const graba = (n, o = {}, i = 0) => { pon(n, { ex: 'gozo', D: tiene(-1, 1.10, .40, .16), I: abajo(1, T()), ...o }); const q = X.tels[i % X.tels.length]; enM(q, n, 'D', .03, .09, .02, [0, PI, 0]) }
// muchos por lista: [[quien, x, z, giro, {..}], ...]
export const G = (L, f = () => ({})) => L.forEach(([n, x, z, g = 0, o = {}], i) => P(n, { x, z, g, ...f(i, n), ...o }))
const Q4 = new THREE.Quaternion()
export const vuela = (x, y, z, inc, o = {}, n = 'brote', g = PI / 2 - .25) => { const q = pon(n, { x, y, z, g, ...o }); q.G.quaternion.multiply(Q4.setFromAxisAngle(V(1, 0, 0), inc)); q.G.updateMatrixWorld(true); return q }   // inc: PI/2 = boca abajo
export const brazosF = (y = 1.42) => ({ D: br(V(-.30, y, .04), V(-.2, 1, 0), V(-.1, -.2, 1), V(-1, .2, 0), { abre: .16, dedos: g4(.05, .08, .05), pulgar: [0, .4, 0, 0], suelta: 1 }), I: br(V(.30, y, .04), V(.2, 1, 0), V(.1, -.2, 1), V(1, .2, 0), { abre: .16, dedos: g4(.05, .08, .05), pulgar: [0, .4, 0, 0], suelta: 1 }) })
export const piesP = { D: { en: V(-.13, .16, -.10), giro: [.6, 0, 0] }, I: { en: V(.13, .16, -.12), giro: [.6, 0, 0] } }
export const piso = (o, x = -.75, z = -1.90, n = 'brote', g) => vuela(x, .22, z, PI / 2, { ...brazosF(1.20), pies: piesP, ...o }, n, g)
export const tiende = (x, y, z, g0 = 0, o = {}, n = 'brote') => { const q = pon(n, { D: abajo(-1, 0), I: abajo(1, 0), ...o }); q.G.quaternion.setFromEuler(new THREE.Euler(-PI / 2, 0, 0)).premultiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), g0)); q.G.position.set(x, y, z); q.G.updateMatrixWorld(true); return q }
export const enCama = (o = {}) => { tiende(-2.05, .72, -.92, 0, { cab: [.16, 0, 0], ...o }); cosa(X.cob, -2.05, .67, -1.05).scale.set(.97, .95, 1.10) }
export const SAL = [['ana', -2.25, -.95], ['memo', -.75, -.95], ['sofi', .75, -.95], ['lalo', 2.25, -.95], ['fut', -2.25, .50]]
export const clase = (f = () => ({}), sin = '') => SAL.forEach(([n, x, z], i) => { if (sin.includes(n)) return; P(n, { x, z: z + .58, g: PI, sentado: .42, ...f(i, n) }) })
export const bailaP = (o = {}) => { const w = T() * 13, k = Math.abs(Math.sin(w / 2)); pon('pollo', { x: .10 * Math.sin(w / 2), z: 0, y: .07 * k, ex: 'gozo', cad: [.06, .16 * Math.sin(w / 2), .10 * Math.sin(w / 2)], cab: [.12 * Math.sin(w), 0, -.08 * Math.sin(w / 2)], D: ala(-1), I: ala(1), cara: { lid: [.15, .15], boca: { abre: .45, ancho: 1.05, risa: 1 } }, ...o }) }
export const est = (K, haz) => { X.est = K; K.haz.visible = !!haz }
export const bocaP = (n, o = {}) => { const h = E.habla(E.voz[n - 1].q, T()); return { abre: h > .1 ? .08 + h * .55 : 0, ancho: .9, risa: 0, ...o } }   // el pollo habla con la voz de Brote
// corazones que suben junto a la cabeza de alguien
export const amor = (de, u, k = 5) => { const p = E.cab(de); for (let i = 0; i < k; i++) { const q = (u * .55 + i / k) % 1; const o = cosa(X.cor[i], p.x + (i % 2 ? 1 : -1) * (.36 + .10 * Math.sin(i * 3 + u * 2)), p.y - .05 + q * .75, p.z - .15, .5 * Math.sin(u * 2 + i), .20 * lim(q * 7) * (1 - lim((q - .8) / .2)) + .001); o.rotation.z = .25 * Math.sin(u * 3 + i) } }
export const manejo = (x, z, g = 0, o = {}, gv = 0) => { const q = cosa(X.auto, x, 0, z, g), a = v => v.applyAxisAngle(V(0, 1, 0), g).add(V(x, 0, z)); q.vol.rotation.z = gv; const en = (A, X0, y, z0) => a(V(X0, y, z0)).sub(A.pos).applyAxisAngle(V(0, 1, 0), -g); B({ asiento: { frente: a(V(.32, .50, -.02)), g, piso: .30 }, D: A => br(en(A, .155, .885, .355), V(.12, .35, .9), V(1, 0, .1), V(-.8, -1, -.3), { abre: .02, dedos: g4(.45, .55, .35), pulgar: [.2, .1, .2, .2] }), I: A => br(en(A, .485, .885, .355), V(-.12, .35, .9), V(-1, 0, .1), V(.8, -1, -.3), { abre: .02, dedos: g4(.45, .55, .35), pulgar: [.2, .1, .2, .2] }), ...o }); return q }
// ---- 2D
export const caja2 = (x, y, w, h, r, c, b = 8) => D.caja(E.x, x * E.W - w * E.M / 2, y * E.H - h * E.M / 2, w * E.M, h * E.M, r * E.M, c, b * E.M)
export const txt = (t, x, y, s, c = '#fff', o = {}) => D.texto(E.x, t, x * E.W, y * E.H, s * E.M, c, c === TIN ? { bor: 'rgba(0,0,0,0)', ...o } : o)
export const polaroid = (u, t) => { const { x, W, H, M } = E, w = W * .70, h = H * .80, a = (W - w) / 2, b = H * .045, s = 34 * M; x.save(); x.fillStyle = 'rgba(40,16,50,.60)'; x.beginPath(); x.rect(0, 0, W, H); x.rect(a, b, w, h); x.fill('evenodd'); x.fillStyle = '#fffaf0'; x.beginPath(); x.rect(a - s, b - s, w + 2 * s, h + 2 * s); x.rect(a, b, w, h); x.fill('evenodd'); x.lineWidth = 7 * M; x.strokeStyle = TIN; x.strokeRect(a - s, b - s, w + 2 * s, h + 2 * s); x.strokeRect(a, b, w, h); x.fillStyle = 'rgba(255,190,90,.13)'; x.fillRect(a, b, w, h); x.restore(); if (u < .10) { x.fillStyle = `rgba(255,255,255,${.9 * (1 - u / .10)})`; x.fillRect(0, 0, W, H) } if (t) placa(t, .24, .13, 58, '#ffd42a', TIN, u - .10, { rot: -.05 }) }
export const globo = (t, X0, Y0, s, u, lado = 1) => { if (u <= 0) return; const { x, W, H, M } = E, e = D.sobre(u / .22); x.save(); x.translate(X0 * W, Y0 * H); x.scale(e, e); x.font = `900 ${s * M}px Mont`; const w = x.measureText(t).width + s * 1.1 * M, h = s * 1.9 * M; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, h * .42); x.moveTo(lado * w * .16, h / 2 - 2); x.lineTo(lado * w * .30, h * .92); x.lineTo(lado * w * .34, h / 2 - 2); x.fillStyle = '#fff'; x.lineWidth = 9 * M; x.lineJoin = 'round'; x.strokeStyle = TIN; x.stroke(); x.fill(); x.fillStyle = TIN; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 0, s * .06 * M); x.restore() }
export const aviso = (k, sub, tot, o = {}) => X.tel.pinta(k + sub + tot, (x, w, h) => { const d = x.createLinearGradient(0, 0, 0, h); d.addColorStop(0, o.a || '#3a2f8a'); d.addColorStop(1, o.b || '#a04ad0'); x.fillStyle = d; x.fillRect(0, 0, w, h); const t = (s, X, Y, z, c, al = 'center') => { x.font = `900 ${z}px Mont`; x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = c; const m = x.measureText(s).width; x.save(); x.translate(X, Y); if (m > 440) x.scale(440 / m, 440 / m); x.fillText(s, 0, 0); x.restore() }; t(o.hora || '8:07', w / 2, 170, 150, '#fff'); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(26, 330, w - 52, 420, 44); x.fill(); x.lineWidth = 9; x.strokeStyle = TIN; x.stroke(); t(o.cab || 'DEPÓSITO RECIBIDO', w / 2, 400, 42, '#6a5a8a'); t(tot, w / 2, 510, o.tam || 118, o.c || '#1fa83a'); t(o.mot || 'MOTIVO:', w / 2, 610, 40, '#6a5a8a'); if (sub) t(sub, w / 2, 685, 78, '#ff2b5a') })
export const telGrande = (u, c, o = {}) => { const s = .012 * Math.exp(-u * 3) * Sn(70) + (o.vibra || 0) * Sn(60); cosa(X.tel, s, 1.25 + (1 - sale(u / .3)) * -.5, 0, .10 * Math.sin(T() * 1.5) + (o.g || 0), 3.4).rotation.z = -.05 + s * 2; cam(c, [0, 1.3, 2.9], [0, 1.27, o.d || 2.05], [0, 1.25, 0], null, 40, 40, u, .5) }
// fuente del dato en la esquina de abajo a la izquierda, para no encimarse con los subtitulos
export const fuente = (t, u) => { const { x, W, H, M } = E, k = paso(.25, .5, u); if (k <= 0) return; x.save(); x.globalAlpha = .92 * k; x.font = `900 ${23 * M}px Mont`; t = 'FUENTE: ' + t.toUpperCase(); const w = Math.min(x.measureText(t).width, W * .27), h = 44 * M, X0 = W * .015, Y0 = H * .945; x.fillStyle = 'rgba(23,13,38,.78)'; x.beginPath(); x.roundRect(X0, Y0, w + 28 * M, h, 12 * M); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(t, X0 + 14 * M, Y0 + h / 2 + 1 * M, W * .27); x.restore() }
export const Z0 = { X }
// luz de frente para que las caras no queden a contraluz
const alFrente = (K, k) => { K.E.traverse(o => { if (o.isDirectionalLight) { o.position.set(-2.5, 5.5, 6); o.intensity *= k } if (o.isHemisphereLight) o.intensity *= k }); return K }
// ropa de boda: viste('ana', 'memo') en la toma; limpia la quita
export const viste = (...q) => { for (const k in X.ropa) { const r = X.ropa[k]; r.m.material = q.includes(k) ? r.b : r.a } }
export const config = {
  dibujo: 1, voz: 'pena', elenco: ['brote', 'pollo', 'mama', 'bata', 'calzon', ...GENTE], cola: 1.45,
  lugares: {
    estadio: () => { const K = L3.estadio(); K.cama.visible = false; K.haz = K.E.children.find(o => o.geometry?.type === 'CylinderGeometry' && o.material.blending === THREE.AdditiveBlending); return K },
    salon: () => { const K = lugar('salon'); K.plano(8.4, 3.5, mat('#bfe8d8', { contra: 0 }), 0, 1.75, 2.62, { ry: PI }); K.caja(3.2, 1.3, .06, '#c98a4a', 0, 1.2, 2.56); K.caja(3.0, 1.1, .04, '#e8b878', 0, 1.3, 2.52, { b: 0 }); [['#ff6f61', -1.1, .1], ['#ffd42a', -.4, -.06], ['#38b6ff', .35, .05], ['#46d07a', 1.05, -.08]].forEach(([c, x, a]) => K.caja(.48, .62, .02, c, x, 1.5, 2.48, { rz: a, b: .005 })); K.caja(1.0, 2.2, .08, '#8a5236', -3.2, 0, 2.56); return K },
    cine: L3.cine, camion: L3.camion, hospital: () => L3.hospital(), tienda: () => L3.tienda(), patio: () => L3.patio(), boda: Q.boda, biblio: Q.biblioteca, fachada: Q.fachada, escuela: Q.escuela, cocina: Q.cocinaL, pasilloH: Q.pasilloH, calleN: () => alFrente(urbe(true), 1.5), nochec: () => alFrente(nochec(), 1.4), calle: () => alFrente(urbe(), 1.0),
    morado: () => rayos('#7a5cff', '#5232d8'), rayos: () => rayos('#ffc83a', '#ff9a1e'), rosa: () => rayos('#ff9ac8', '#ff6fa8'), azul: () => rayos('#5ad0ff', '#2a92ee'), rojoF: () => rayos('#ff6a5a', '#e02a44'), verde: () => rayos('#7ae08a', '#38b85a'), gris: () => rayos('#6a6484', '#4e4868') },
  async prepara(X) {
    X.bil = Array.from({ length: 40 }, () => { const b = billete(); b.userData.agarre = { tipo: 'plano', w: .44, h: .20, g: .008, mete: .05, y: 0 }; b.traverse(o => { o.userData.aire = 1; if (o.material?.emissive) { o.material.emissive = C('#4fae6a'); o.material.emissiveIntensity = .45 } }); return b })
    for (const k of ['tel', 'hoja', 'tele', 'micro', 'album', 'agenda', 'ramo', 'papas', 'papa1', 'sopa', 'vapor', 'cuchara', 'pinata', 'palo', 'terminal', 'tarjeta', 'osito', 'mostrador', 'nube3']) X[k] = Q[k]()
    X.tels = Array.from({ length: 6 }, () => Q.tel()); X.tels.forEach(q => q.pinta(1, (x, w, h) => { x.fillStyle = '#7ad0ff'; x.fillRect(0, 0, w, h) })); X.cor = Array.from({ length: 6 }, (_, i) => Q.corazon(i % 2 ? '#ff5f9a' : '#ff2b5a')); X.nubes = Array.from({ length: 5 }, Q.nube3)
    X.let = { oficina: Q.letra('OSOS S.A.', 1.5, .40, '#5232d8'), tuya: Q.letra('AHORA ES TUYA', 2.4, .46, '#1fa83a'), fia: Q.letra('HOY NO SE FÍA', 2.4, .46), lado: Q.letra('BODA DE TU PRIMO', 2.5, .42, '#ff5f8a'), vendida: Q.letra('EMBARGADA', 1.5, .40), meta: Q.letra('NO PASAR', 1.2, .36) }
    X.poste = Q.poste(); X.cob = Q.aire(cobija()); X.auto = convertible(); X.casa = casaV('#ffb0d0'); X.tina = tina(); X.pato = patito(.22, .085); X.cer = Q.aire(cerebro()); X.humo = Q.aire(humo()); X.chan = Q.aire(chancla()); X.mesa = Q.aire(mesaC('#8a5236', 1.7, .70, .60)); X.banca = Q.aire(banca(.46, .42)); X.banca2 = Q.aire(banca(.46, .42)); X.papasP = Q.aire(mesaC('#46c08a', 1.5, .42, .46))
    X.elo = Q.elote(N.brote); X.vel = Q.velo(N.ana); X.mon = Q.mono(N.memo); X.monL = Q.mono(N.lalo); X.cre = Q.cresta(N.memo); X.creA = Q.cresta(N.ana); X.bar = Q.barbaD(N.profe); X.gaf = gafas(N.mama); X.gafB = gafas(N.brote)
    X.oso = Q.estampa(N.lalo, (x, w, h) => { x.fillStyle = '#ff9ac8'; x.strokeStyle = TIN; x.lineWidth = 8; x.beginPath(); x.arc(128, 120, 92, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#ffe0a8'; x.beginPath(); x.arc(128, 126, 52, 0, 7); x.fill(); x.stroke(); for (const q of [-1, 1]) { x.beginPath(); x.moveTo(128 + q * 46, 96); x.lineTo(128 + q * 40, 48); x.lineTo(128 + q * 14, 78); x.fill(); x.stroke() } x.fillStyle = TIN; for (const q of [-1, 1]) { x.beginPath(); x.arc(128 + q * 19, 116, 8, 0, 7); x.fill() } x.beginPath(); x.arc(128, 136, 14, 0, PI); x.stroke(); x.font = '900 46px Mont'; x.textAlign = 'center'; x.lineWidth = 12; x.strokeStyle = '#fff'; x.strokeText('MIAU', 128, 236); x.fillStyle = '#ff2b5a'; x.fillText('MIAU', 128, 236) }, .19)
    X.fan = ['lalo', 'ana', 'memo', 'sofi'].map(n => Q.estampa(N[n], (x, w, h) => Q.caraB(x, w, h, { pollo: 1 }), .24)); for (const k of ['vel', 'cre', 'creA', 'bar', 'gafB']) if (DIB.lisa) { X[k].removeFromParent(); X[k] = new THREE.Group() }   // nada en la cabeza
    const vis = (n, z) => { const m = N[n].mallas.cuerpo; return { m, a: m.material, b: toon(REPARTO[n].p.cuerpo, { contra: .55, zona: z }) } }; X.ropa = { ana: vis('ana', zonaCamisa('#ffffff', '#ffffff', REPARTO.ana.p.cabeza, 1.42)), memo: vis('memo', zonaCamisa('#2b3a78', '#2b3a78', REPARTO.memo.p.cabeza, 1.42, { larga: 1 })), lalo: vis('lalo', zonaCamisa('#4a3a6a', '#4a3a6a', REPARTO.lalo.p.cabeza, 1.42, { larga: 1 })) }
    X.pegs = [X.elo, X.vel, X.mon, X.monL, X.cre, X.creA, X.bar, X.gaf, X.gafB, X.oso, ...X.fan]
    X.esc = Object.fromEntries(Object.entries(N).map(([k, v]) => [k, v.G.scale.x]))
  },
  limpia(X) { rojo(0); viste(); if (N.pollo?.cola) N.pollo.cola.visible = true; for (const n of ['sofi', 'mama', 'lalo', 'ana', 'memo']) pinta(n, 0); if (X.est) X.est.haz.visible = true; for (const o of X.pegs) o.visible = false; for (const n in N) N[n].G.scale.setScalar(X.esc[n]); X.cer.zo.visible = false }
}
