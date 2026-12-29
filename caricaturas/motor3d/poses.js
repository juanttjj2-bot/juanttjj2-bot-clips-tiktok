// Poses y gestos del elenco: posa(N, t, x, z, giro, {sentado, pose, boca, mira})
import { V } from './motor3d.js'
import { REPARTO } from './reparto.js'
import { sientalo, asiento } from './contacto.js'
import { baja, regazo } from './director.js'
export const ORDEN = ['brote', 'chispa', 'nube', 'roca', 'tuna', 'gota', 'foco', 'champi', 'brasa']
const S = (t, w, f = 0) => Math.sin(t * w + f), puno = [1.45, 1.6, 1.1], flojo = [.35, .5, .3], recto = [.05, .08, .05]
export const abajo = (q, t) => ({ cae: 1, en: V(q * .20, .62 + .008 * S(t, 2, q), .05), d: V(q * .12, -1, .12), s: V(-q * .15, .1, 1), codo: V(q * .5, -.2, -1), abre: .05, dedos: Array(4).fill(flojo), pulgar: [.1, 0, .2, .25] })
export const saluda = (q, t, w = 9) => ({ en: V(q * (.40 + .03 * S(t, w)), 1.12, .10), d: V(q * (.25 + .35 * S(t, w)), 1, .1), s: V(-q, .2, .15), codo: V(q, -.7, -.2), abre: .16, dedos: Array(4).fill(recto), pulgar: [0, .25, 0, 0] })
export const cintura = q => ({ en: V(q * .19, .83, -.01), d: V(-q * .74, -.66, .10), s: V(-q * .08, .06, -1), codo: V(q, .18, -.35), abre: .02, dedos: [[1.35, 1.5, .9], [1.35, 1.5, .9], [1.35, 1.5, .9], [1.35, 1.5, .9]], pulgar: [.5, 0, .4, .5] })   // puño en la cadera
export const arriba = (q, t) => ({ en: V(q * .32, 1.34 + .03 * S(t, 7, q), .02), d: V(q * .2, 1, .1), s: V(-q, .1, .2), codo: V(q, -.3, -.2), dedos: Array(4).fill(puno), pulgar: [.9, -.1, .7, .8] })
export const dedo = (q, t) => ({ en: V(q * .27, 1.04 + .012 * S(t, 4), .22), d: V(q * .08, 1, .1), s: V(-q * .9, 0, .4), codo: V(q * .7, -1, -.2), dedos: [recto, puno, puno, puno], pulgar: [.9, -.1, .7, .8] })
export const pecho = (q, t) => ({ en: V(q * .13, .80 + .004 * S(t, 2), .17), d: V(-q * .86, .50, .06), s: V(q * .50, .86, .05), codo: V(q * .9, -.8, -.1), apoya: 1, cierra: 3, sinCara: 1, dedos: Array(4).fill([.10, .12, .08]), pulgar: [0, .30, .1, .1] })   // la palma plana en el pecho
const POSE = {
  brote: t => ({ D: saluda(-1, t), I: cintura(1), boca: { abre: .42, risa: 1, ancho: 1 } }), chispa: t => ({ D: arriba(-1, t), I: arriba(1, t), salta: 1, boca: { abre: .65, risa: 1.1 } }), nube: t => ({ D: abajo(-1, t), I: saluda(1, t, 2.4), boca: { abre: 0, risa: .5, ancho: .7 }, lento: 1 }),
  roca: t => ({ D: saluda(-1, t, 4), I: abajo(1, t), boca: { abre: .22, risa: .9 } }), tuna: t => ({ D: cintura(-1), I: dedo(1, t), boca: { abre: 0, risa: -.55, ancho: .8 } }), gota: t => ({ D: arriba(-1, t), I: saluda(1, t, 11), salta: .7, boca: { abre: .55, risa: 1.1 } }),
  foco: t => ({ D: dedo(-1, t), I: cintura(1), boca: { abre: .28, risa: .8, ancho: .9 } }), champi: t => ({ D: pecho(-1, t), I: pecho(1, t), boca: { abre: 0, risa: .35, ancho: .55 } }), brasa: t => ({ D: cintura(-1), I: cintura(1), boca: { abre: 0, risa: .9, lado: .9 } }) }
// o: {y, sentado: altura del asiento, pose, boca, mira, cara}
export function posa(N, t, x = 0, z = 0, giro = 0, o = {}) {
  const n = N.nombre, y = o.y || 0, se = o.sentado;
  const i = ORDEN.indexOf(n), a = REPARTO[n], p = { ...POSE[n](t + i * .7), ...(o.pose || {}) }, v = p.lento ? .5 : 1, brinca = se ? 0 : (p.salta || 0) * .07 * Math.max(0, S(t, 7, i)), pes = ((t + i * .73) % 3.1) < .11, w = n === 'roca' ? 1.5 : 1, A = se && sientalo(N, asiento(x, z, giro, y + se, y), a.alto), br = (b, q) => !A ? b : b.cae ? regazo(q, A) : baja(A, b)
  N.pose({ sentado: !!A, sube: A ? A.sube : undefined, pos: A ? A.pos : V(x, y + (se ? 0 : brinca * a.alto), z), giro, cadera: [0, 0, .035 * S(t, 2.2 * v, i)], pecho: [.02 * S(t, 2 * v, i), 0, -.03 * S(t, 2.2 * v, i)], cuello: [0, 0, 0], cabeza: [.02 * S(t, 1.7, i), .08 * S(t, 1.1 * v, i), .07 * S(t, 2.2 * v, i + .6)], D: br(p.D, -1), I: br(p.I, 1), pies: A ? A.pies : { D: { en: V(-.125 * w, .09, .01), giro: [0, -.2, 0] }, I: { en: V(.125 * w, .09, .01), giro: [0, .2, 0] } }, cara: { ...a.cara, ...o.cara, lid: pes ? [.9, .9] : a.cara.lid, mira: o.mira || [0, 0], boca: { ancho: 1, lado: .2, ...p.boca, ...o.boca } } })
}
