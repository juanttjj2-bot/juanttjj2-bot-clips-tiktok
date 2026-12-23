// Prueba de contacto: sentarse, tocarse la cara, apretar un boton y tomar una taza sin traspasar nada.
import { THREE, V, lim, mez, paso, toon, borde, reloj, estudio } from '../motor3d/motor3d.js'
import { actor } from '../motor3d/reparto.js'
import { lugar } from '../motor3d/escenarios.js'
import { cintura, abajo } from '../motor3d/poses.js'
import { CHOCA } from '../motor3d/contacto.js'
import * as D from '../motor3d/director.js'
const { Sn, br, g4, cajas, enPiel, mejilla, aprieta, toma, mezclaB, regazo } = D
CHOCA.avisa = []; CHOCA.mide = false
export const DUR = 16
let est, L = {}, N = {}, M, X = {}
const cil = (a, b, h, c, x, y, z, g, o = {}) => { const m = new THREE.Mesh(o.g || new THREE.CylinderGeometry(a, b, h, 32), toon(c, o)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); borde(m, .005); return m }
export async function prepara(W, H) {
  est = estudio(W, H); for (const n of ['brote', 'foco', 'tuna', 'gota']) N[n] = await actor(n)
  M = { N, habla: () => 0, capa: () => 'E', i: n => ['brote', 'foco', 'tuna', 'gota'].indexOf(n), mete: P => M.E.add(P.G) }
  X.mesa = new THREE.Group(); const bx = new THREE.Mesh(new THREE.BoxGeometry(1.1, .74, .5), toon('#8a96b8')); bx.position.set(0, .37, 0); bx.castShadow = bx.receiveShadow = true; X.mesa.add(bx); borde(bx, .008); const tp = new THREE.Mesh(new THREE.BoxGeometry(1.16, .05, .56), toon('#aab4d0')); tp.position.set(0, .765, 0); tp.receiveShadow = true; X.mesa.add(tp); borde(tp, .007); cil(.10, .11, .04, '#ffd42a', 0, .81, 0, X.mesa); X.base = X.mesa.children.at(-1); X.boton = cil(.07, .07, .06, '#ff2b3a', 0, .855, 0, X.mesa, { lustre: .8 })
  X.taza = new THREE.Group(); cil(.056, .046, .15, '#ff4d6d', 0, 0, 0, X.taza, { lustre: .5 }); const cafe = new THREE.Mesh(new THREE.CylinderGeometry(.049, .049, .004, 24), toon('#5a2f1a')); cafe.position.y = .0755; X.taza.add(cafe)
}
const pon = (n, o) => D.pon(M, n, o)
const cam = (p, m, f = 40) => { const c = est.cam; c.position.set(...p); c.fov = f; c.lookAt(V(...m)); c.updateProjectionMatrix() }
const SOFA = V(.35, .43, -1.525)
export function pinta(f) {
  const t = f / 30; D.fijaT(t); reloj.uT.value = t; const n = t < 8 ? 'sala' : t < 11.5 ? 'laboratorio' : 'cocina', l = L[n] ||= lugar(n); l.anima(t); M.E = l.E; M.choques = l.solidos ||= cajas(l.E); for (const q in N) N[q].G.removeFromParent(); X.mesa.removeFromParent(); X.taza.removeFromParent(); let foco = 3
  if (t < 4.6) { const k = lim((t - .7) / .9); pon('brote', { asiento: { frente: SOFA.clone().add(V(-.42, 0, 0)), k }, ex: t < 1.7 ? 'feliz' : 'gozo' }); pon('tuna', { asiento: { frente: SOFA.clone().add(V(.42, 0, 0)), k: lim((t - 1.3) / .9) }, ex: 'feliz' }); const u = paso(0, 4.6, t); cam([mez(2.0, -1.0, u), 1.25, mez(1.0, 1.15, u)], [.3, .75, -1.45], 42) }
  else if (t < 8) { const k = paso(5.0, 5.5, t); pon('brote', { asiento: { frente: SOFA.clone().add(V(-.42, 0, 0)) }, I: A => mezclaB(regazo(1, A), D.baja(A, mejilla(1)), k), ex: 'feliz', cab: [.04 * k, 0, .10 * k] }); pon('tuna', { asiento: { frente: SOFA.clone().add(V(.42, 0, 0)) }, D: A => mezclaB(regazo(-1, A), D.baja(A, mejilla(-1)), k), I: A => mezclaB(regazo(1, A), D.baja(A, mejilla(1)), k), ex: 'susto' }); cam([.35, 1.15, mez(.55, .25, paso(4.6, 8, t))], [.35, .98, -1.6], 40) }
  else if (t < 11.5) { l.E.add(X.mesa); X.mesa.position.set(.1, 0, .55); const u = t - 8, b = paso(.55, 1.0, u) - paso(1.6, 2.0, u), h = .02 * paso(.95, 1.05, u) * (1 - paso(1.55, 1.7, u)); X.boton.position.y = .855 - h; const pt = V(.1, .885 - h + .12 * (1 - paso(.55, 1.0, u)) + .09 * paso(1.6, 2.0, u), .55); pon('brote', { x: .02, z: -.02, g: .05, I: aprieta(1, pt), D: cintura(-1), choques: [...M.choques, ...cajas(X.mesa)], ex: u < 1 ? 'picaro' : 'gozo', cab: [.22, .1, 0], cara: { mira: [.1, -.6] } }); cam([mez(1.15, .8, paso(0, 3, u)), 1.35, mez(1.9, 1.5, paso(0, 3, u))], [.08, .92, .3], 38) }
  else { const u = t - 11.5, s = paso(1.0, 1.8, u) - paso(3.0, 3.7, u), ag = paso(.2, .9, u); l.E.add(X.mesa, X.taza); X.mesa.position.set(0, 0, .60); X.boton.visible = X.base.visible = false; const P0 = V(.16, .865, .44); const o = { x: 0, z: 0, choques: [...M.choques, ...cajas(X.mesa)], ex: s > .9 ? 'gozo' : 'feliz', cara: s > .9 ? { lid: [1, 1], boca: { abre: .1, risa: .4 } } : { mira: [.1, -.4 + .4 * s] } }
    pon('foco', o); const bo = enPiel(N.foco, .02, -.62), c = P0.clone().lerp(bo.clone().add(V(.01, -.062, .068)), s); X.taza.position.copy(c); X.taza.rotation.x = -.35 * s; X.taza.updateMatrixWorld(true); const T1 = toma(1, c.clone().add(V(0, -.018, 0)), .051, .13); T1.vaso.q = X.taza.quaternion; pon('foco', { ...o, I: ag < 1 ? mezclaB(abajo(1, t), { ...T1, vaso: undefined }, ag) : T1 }); cam([.75, 1.35, 1.75], [.05, 1.0, .2], 38) }
  est.dibuja(l.E, null, { foco, ap: 0, n: f }); X.boton.visible = X.base.visible = true; for (const a of CHOCA.avisa.splice(0)) console.warn('CONTACTO', f, a)
}
window.escena = { DUR, FPS: 30, prepara, pinta }
