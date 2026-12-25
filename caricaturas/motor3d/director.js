// Direccion de escena comun a los videos de Brote: brazos, pasos, caras y como poner a un actor.  El tiempo T lo fija cada video con fijaT().
import { THREE, V, C, lim, mez, paso } from './motor3d.js'
import { REPARTO } from './reparto.js'
import { abajo } from './poses.js'
import { costado } from './toques.js'
import { sientalo, asiento, enPiel, yema, cajas, medidas } from './contacto.js'
export { enPiel, yema, cajas, medidas }
export let T = 0; export const fijaT = t => T = t
export const Sn = (w, k = 0) => Math.sin(T * w + k), g4 = (a, b = a, c = a) => Array(4).fill([a, b, c]), pu = [1.45, 1.6, 1.1]
// ---- brazos
export const br = (en, d, s, codo, o = {}) => ({ en, d, s, codo, abre: .05, dedos: g4(.35, .5, .3), pulgar: [.1, 0, .2, .25], ...o })
export const conControl = (en = V(-.12, .87, .25)) => br(en, V(.9, -.10, .40), V(-.40, -.26, .87), V(-.8, -1, -.35), { abre: .06, dedos: [0, 1, 2, 3].map(i => [.40 + .03 * i, .62, .46]), pulgar: [.10, .18, .34, .30] })
export const dedoAbajo = en => br(en, V(-.50, -.80, .02), V(-.1, .08, -1), V(1, -.1, -.35), { abre: .02, dedos: [[.10, .22, .16], [1.25, 1.5, 1.0], [1.35, 1.5, 1.0], [1.4, 1.5, 1.0]], pulgar: [.35, -.05, .55, .6] })
export const alza = (q, w = 9, h = 1.30) => br(V(q * (.34 + .03 * Sn(w, q)), h + .04 * Sn(w * 1.1, q * 2), .10), V(q * .35, 1, .15), V(-q, .3, .2), V(q, -.4, -.3), { abre: .18, dedos: g4(.08, .12, .08), pulgar: [0, .42, .05, .05] })
export const ala = (q, w = 4, h = .92, z = .10) => br(V(q * .39, h + .07 * Sn(w, q), z + .05 * Sn(w * .8, q)), V(q * .85, .2 + .5 * Sn(w, q - .5), .3), V(-q * .1, .75, -.4), V(q * .5, -.6, -1), { abre: .17, dedos: g4(.14, .2, .15), pulgar: [0, .42, .05, .05] })
export const encoge = q => br(V(q * .30, .92, .22), V(q * .9, .22, .38), V(q * .25, .1, -.95), V(q * .5, -1, -.4), { abre: .12, dedos: g4(.12, .2, .15), pulgar: [0, .35, .1, .1] })
export const extiende = (q, k = 1, y = .98) => br(V(q * mez(.2, .10, k), mez(.7, y, k), mez(.1, .46, k)), V(0, .12, 1), V(-q, .15, 0), V(q * .7, -1, -.2), { abre: .12, dedos: g4(.10, .16, .1), pulgar: [0, .4, .05, .05] })
export const palma = (q, k = 1) => ({ ...extiende(q, k, .92), s: V(-q * .35, 0, .3), d: V(0, .05, 1) })
export const enCara = q => br(V(q * .17, 1.12 + .006 * Sn(17), .24), V(-q * .3, .9, -.2), V(-q * .4, .1, -.9), V(q, -.7, -.1), { abre: .08, dedos: g4(.35, .45, .3), pulgar: [0, .3, .2, .2] })
export const rezo = (q, b = 0) => br(V(q * .028, .76 - b + .02 * Sn(9), .26), V(-q * .06, .96, .25), V(-q, 0, .1), V(q * .9, -1, -.2), { abre: .02, dedos: g4(.04, .06, .04), pulgar: [0, .1, .05, .05] })
export const poquito = q => br(V(q * .37, 1.10, .24), V(-q * .25, .92, .18), V(-q * .7, .1, .7), V(q * .8, -1, -.2), { abre: .02, dedos: [[.62, .72, .42], pu, pu, pu], pulgar: [.35, .10, .10, .12] })
export const noDedo = (q, w = 9) => { const s = Sn(w) * .28; return br(V(q * .36 + s * .08, 1.04, .20), V(s, 1, .15), V(-q * .3, .1, .95), V(q * .8, -1, -.2), { abre: .02, dedos: [[.05, .08, .05], pu, pu, pu], pulgar: [.9, -.1, .7, .8] }) }
export const agarra = (en, q) => br(en, V(-q * .35, .55, .75), V(-q * .7, .1, .4), V(q * .8, -1, -.3), { abre: .03, dedos: g4(.55, .75, .4), pulgar: [.2, .05, .4, .4] })
export const lapiz = (en, q) => br(en, V(-q * .35, -.55, .75), V(-q * .8, -.2, -.3), V(q, -.5, -.3), { dedos: g4(.75, .8, .4), pulgar: [.4, .1, .4, .4] })
export const corre = (q, f) => br(V(q * .24, .86 + .10 * Math.sin(f) * q, .14 + .20 * Math.sin(f) * -q), V(-q * .1, .55, .8), V(-q, 0, .2), V(q * .4, -.5, -1), { dedos: g4(...pu), pulgar: [.9, -.1, .7, .8] })
export const pies = (dx = 0, dz = 0) => ({ D: { en: V(-.125 + dx, .09, dz), giro: [0, -.2, 0] }, I: { en: V(.125 + dx, .09, dz), giro: [0, .2, 0] } })
export const camina = (f, a = .2, h = .10) => ({ D: { en: V(-.09, .09 + h * Math.max(0, Math.cos(f)), a * Math.sin(f)), giro: [-.3 * Math.cos(f), -.05, 0] }, I: { en: V(.09, .09 + h * Math.max(0, -Math.cos(f)), -a * Math.sin(f)), giro: [.3 * Math.cos(f), .05, 0] } })
export const sienta = { D: { en: V(-.13, .09, .32), giro: [0, -.2, 0] }, I: { en: V(.13, .09, .32), giro: [0, .2, 0] } }, hinca = { D: { en: V(-.13, .10, -.34), giro: [1.3, 0, 0] }, I: { en: V(.13, .10, -.34), giro: [1.3, 0, 0] } }
// ---- contacto (ver contacto.js): manos que tocan sin traspasar.  L(P, v): punto del mundo -> espacio del cuerpo
export const mejilla = q => ({ ...enCara(q), en: V(q * .20, 1.04, .22), d: V(-q * .12, .95, -.12), dedos: g4(.12, .15, .1), apoya: 1 })                                    // mano abierta sobre la mejilla
export const regazo = (q, a) => br(V(q * .15, a.yc + a.rm + .035, a.L1 * .42), V(-q * .22, -.12, 1), V(-q, .05, 0), V(q * .9, -.3, -.9), { abre: .04, dedos: g4(.1, .15, .1), pulgar: [0, .25, .1, .1], apoya: 1, sinTorso: 1 })   // manos sobre los muslos
export const baja = (A, b) => ({ ...b, en: b.en.clone().add(A.sube) })   // un gesto de pie, llevado al cuerpo sentado (pon lo hace solo si se le da el gesto directo)
export const mezclaB = (a, b, k) => { if (k >= 1) return b; if (k <= 0) return a; const v = n => (a[n] || b[n]).clone().lerp(b[n], k), l = (x, y) => x.map((c, i) => Array.isArray(c) ? l(c, y[i]) : mez(c, y[i], k)); return { en: v('en'), d: v('d'), s: v('s'), codo: v('codo'), abre: mez(a.abre || 0, b.abre || 0, k), dedos: l(a.dedos, b.dedos), pulgar: l(a.pulgar, b.pulgar), sinTorso: b.sinTorso, meta: b.meta || a.meta, km: b.meta ? k * (b.km ?? 1) : a.meta ? (1 - k) * (a.km ?? 1) : undefined } }   // pasa de un gesto a otro
export const aprieta = (q, punta, d = V(-q * .10, -.62, .78)) => br(V(q * .12, .95, .36), d, V(-q * .9, .2, .3), V(q, -.7, -.2), { abre: .02, dedos: [[.10, .14, .10], pu, pu, pu], pulgar: [.9, -.1, .7, .8], punta })   // el indice en un boton: punta en el mundo
export const toma = (q, c, r, h = .12) => br(V(q * .22, .9, .3), V(-q * .25, .12, .95), V(-q * .05, 1, 0), V(q * .35, -1, -.7), { abre: .02, dedos: g4(.2), pulgar: [.3, .1, .2, .2], vaso: { c, r, h } })   // rodea un vaso de centro c (mundo)
// agarrar, y tocar a otro (los resuelve toques.js al final del cuadro).  P: el personaje que agarra;  gQ: su giro
const lado = (g, x, z) => V(x, 0, z).applyAxisAngle(V(0, 1, 0), g)
export const coge = (q, o, g = 0, { alto = .4, en = V(q * .22, .72, .36) } = {}) => br(en, V(-q * .12, -.12, 1), V(0, 1, .12), V(q * .9, -.8, -.6), { abre: .07, dedos: g4(.10, .15, .10), pulgar: [0, .30, .05, .05], sinTorso: 1, meta: () => costado(o, lado(g, q, .05), alto) })   // las dos manos a los lados de una cosa: D: coge(-1, X.cub, g), I: coge(1, X.cub, g)
export const hombro = (q, M, l) => br(V(q * .30, 1.05, .30), V(q, -.10, -.15), V(0, .1, 1), V(q * .6, -1, -.4), { abre: .05, dedos: g4(.12, .18, .12), pulgar: [0, .3, .1, .1], meta: () => { const b = M.H['brazo' + l].getWorldPosition(V(0, 0, 0)), a = M.H['ante' + l].getWorldPosition(V(0, 0, 0)), e = M.G.getWorldScale(V(0, 0, 0)).x; return [b.lerp(a, .12).add(V(0, medidas(M).ante * e * 1.25, 0)), V(0, 1, 0)] } })   // la palma en el hombro del otro
export const brazoDe = (q, M, l, g = 0) => br(V(q * .16, .95, .40), V(-q * .10, .25, 1), V(0, 1, -.2), V(q * .8, -1, -.3), { abre: .05, dedos: g4(.12, .18, .12), pulgar: [0, .3, .1, .1], sinTorso: 1, meta: () => { const b = M.H['brazo' + l].getWorldPosition(V(0, 0, 0)), a = M.H['ante' + l].getWorldPosition(V(0, 0, 0)), n = lado(g, q, -.35).normalize(); return [b.lerp(a, .55).addScaledVector(n, medidas(M).ante * M.G.getWorldScale(V(0, 0, 0)).x * 1.15), n] } })   // la mano en el brazo del otro (para quien es mas alto, en vez de hombro)
export const chocala = (q, w, n) => br(V(q * .12, 1.15, .40), V(0, 1, .15), V(-q, 0, 0), V(q * .6, -1, -.3), { abre: .10, dedos: g4(.04, .06, .04), pulgar: [0, .35, .05, .05], suelta: 1, meta: () => [w, n] })   // choque de palmas: mismo punto w, normales opuestas
// ---- caras
export const K2 = (a, b) => [[a, b], [a, b]]
export const EX = { feliz: { lid: [.12, .12], ceja: K2(.6, .05), boca: { abre: 0, risa: 1, lado: .1 } }, gozo: { lid: [.05, .05], pupila: 1.12, ceja: K2(1.1, .05), boca: { abre: .5, risa: 1.05, ancho: 1.05, lado: 0 } }, picaro: { lid: [.34, .14], ceja: [[-.25, -.14], [1.1, 0]], boca: { abre: 0, risa: .9, lado: .4 } }, susto: { lid: [0, 0], pupila: .58, ceja: K2(1.25, .16), sudor: 1, boca: { abre: .28, ancho: .7, risa: -.6, lado: 0 } },
  triste: { lid: [.30, .30], ceja: K2(.6, .32), boca: { abre: 0, ancho: .8, risa: -.8, lado: 0 } }, enojo: { lid: [.26, .26], ceja: K2(-.5, -.28), boca: { abre: 0, ancho: .85, risa: -.7, lado: 0 } }, serio: { lid: [.42, .42], ceja: K2(-.1, 0), boca: { abre: 0, ancho: .8, risa: .05, lado: .1 } }, cansado: { lid: [.55, .55], ceja: K2(.2, .22), boca: { abre: 0, ancho: .8, risa: -.35, lado: 0 } }, duda: { lid: [.12, .20], ceja: [[-.1, -.1], [1.2, .05]], boca: { abre: 0, ancho: .75, risa: -.25, lado: .4 } }, dormido: { lid: [1, 1], ceja: K2(.4, .1), boca: { abre: .16, ancho: .5, risa: .1, lado: 0 } }, ido: { lid: [.62, .5], pupila: .7, ceja: K2(.8, .3), boca: { abre: .22, ancho: .6, risa: -.5, lado: 0 } } }
// abrazo, caricia, tomar de las manos, recargarse, cruzar brazos
export const abraza = (q, z = .40, y = .86) => br(V(q * .13, y, z), V(-q * .62, .05, .78), V(0, 1, .1), V(q, -.5, -.1), { dedos: g4(.35, .45, .3), pulgar: [.1, .2, .2, .2] })
export const caricia = (q, z = .42, y = 1.10) => br(V(q * .10, y, z), V(-q * .15, .92, .35), V(-q, 0, .1), V(q * .8, -1, -.1), { dedos: g4(.18, .25, .2), pulgar: [0, .3, .1, .1] })
export const tomados = (q, z = .36, y = .74) => br(V(q * .09, y, z), V(-q * .15, .1, 1), V(q * .1, 1, 0), V(q * .8, -1, -.3), { dedos: g4(.7, .8, .5), pulgar: [.2, .1, .4, .4] })
export const senala = (q, en = V(q * .24, .98, .40), d = V(q * .25, .08, 1)) => br(en, d, V(0, 1, 0), V(q * .8, -1, -.3), { abre: .02, dedos: [[.04, .06, .04], pu, pu, pu], pulgar: [.5, 0, .6, .7] })
export const alto = (a, y) => ({ ...a, en: a.en.clone().add(V(0, y, 0)) }), va = a => alto(a, .27)   // las poses de Brote en el cuerpo de Vale, que es mas alta
export function pon(M, n, o = {}) {   // M: {N, habla(n), capa(n), mete(P, capa), i}
  const P = M.N[n], al = P.alto || REPARTO[n]?.alto || 1, h = o.mudo ? 0 : M.habla(n), i = M.i(n) * .7, e = EX[o.ex || 'feliz'], c = { mira: [0, 0], ...(P.cara0 || (n === 'vale' ? {} : REPARTO[n]?.cara)), ...e, ...(o.cara || {}) }, b = { ...e.boca, ...(o.cara?.boca || {}) }
  c.boca = { ancho: 1, risa: .5, lado: .2, ...b, abre: h > .1 ? Math.max((b.abre || 0) * .4, .10) + h * .58 : b.abre || 0 }; if (h > .1 && b.risa < 0) c.boca.risa = b.risa * .7
  if (c.lid[0] < .85 && ((T + i * 1.7) % (2.6 + (i % 1) * .9)) < .13) c.lid = [1, 1]
  const cab = o.cab || [0, 0, 0], as = o.asiento || (o.sentado ? asiento(o.x || 0, o.z || 0, o.g || 0, (o.y || 0) + o.sentado, o.y || 0) : null), A = as && sientalo(P, as, al), man = (q, l) => { const f = o[l]; return typeof f === 'function' ? f(A) : f && !(A && f.cae) ? (A ? baja(A, f) : f) : (A ? mezclaB({ ...abajo(q, T + i), en: abajo(q, T + i).en.clone().add(A.sube) }, regazo(q, A), paso(.5, .97, as.k ?? 1)) : abajo(q, T + i)) }; P.pose({ ex: o.ex || 'feliz', choques: o.choques || M.choques, sentado: !!A, pos: A ? A.pos : V(o.x || 0, o.y || 0, o.z || 0), giro: A ? as.g || 0 : o.g || 0, voltea: o.volt, sube: A ? A.sube : o.sube, cadera: o.cad || [0, 0, .02 * Sn(2, i)], pecho: o.pec || [(A ? A.inclina : 0) + .02 * Sn(2.1, i), 0, -.02 * Sn(2, i)], cuello: o.cue || [0, 0, 0], cabeza: [cab[0] + h * -.045, cab[1] + .03 * Sn(1.1, i), cab[2] + .035 * Sn(2.3, i)], D: man(-1, 'D'), I: man(1, 'I'), pies: o.pies || (A ? A.pies : pies()), cara: c })
  M.mete(P, o.capa || M.capa(n)); P.G.visible = true; P.G.updateMatrixWorld(true); return P
}
export const mundoDe = (P, h, v = V(0, 0, 0)) => { P.G.updateMatrixWorld(true); return P.H[h].localToWorld(v.clone()) }
// ---- letras y graficos encima (canvas 2D)
export const TIN = '#170d26'
export const sobre = u => { const k = lim(u); return 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2 }
export function texto(x, s, X0, Y0, tam, col, o = {}) { x.save(); x.translate(X0, Y0); x.rotate(o.rot || 0); x.scale(o.e ?? 1, o.e ?? 1); x.font = `900 ${tam}px Mont`; x.textAlign = o.al || 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = tam * (o.g ?? .24); x.strokeStyle = o.bor || TIN; x.strokeText(s, 0, tam * .05); x.fillStyle = col; x.fillText(s, 0, 0); x.restore() }
export const caja = (x, a, b, w, h, r, c, br) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.fillStyle = c; x.fill(); if (br) { x.lineWidth = br; x.strokeStyle = TIN; x.stroke() } }
