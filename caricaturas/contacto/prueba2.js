// Prueba de toques: agarrar una cubeta, una hielera y un vaso; mano en el hombro; choque de palmas; abrazo a un flotador.   cuadro = caso * 30
import { THREE, V, lim, paso, toon, borde, reloj, estudio, personaje } from '../motor3d/motor3d.js'
import { actor } from '../motor3d/reparto.js'
import { lugar } from '../motor3d/escenarios.js'
import { CHOCA } from '../motor3d/contacto.js'
import { toques } from '../motor3d/toques.js'
import * as D from '../motor3d/director.js'
const { coge, hombro, brazoDe, chocala } = D
const PI = Math.PI, PV = { cabeza: '#f3b48c', manoD: '#f3b48c', manoI: '#f3b48c', pelo: '#b5402c', sudadera: '#7d4fd6', puno: '#5a34a4', jean: '#2b3560', zapato: '#f4f1ec', suela: '#d9d4cf', ceja: '#6e2418', pest: 1 }
CHOCA.avisa = []; export const DUR = 6; const TODOS = ['brote', 'foco', 'tuna', 'vale']
let est, l, N = {}, M, X = {}
const pieza = (g, c, G, y = 0) => { const m = new THREE.Mesh(g, toon(c)); m.position.y = y; m.castShadow = m.receiveShadow = true; G.add(m); borde(m, .005); return m }
export async function prepara(W, H) {
  est = estudio(W, H); for (const n of TODOS.slice(0, 3)) N[n] = await actor(n); N.vale = await personaje('/vale.bin', PV); N.vale.nombre = 'vale'
  l = lugar('parque'); M = { N, habla: () => 0, capa: () => 'E', i: n => TODOS.indexOf(n), mete: P => l.E.add(P.G) }
  X.cub = new THREE.Group(); pieza(new THREE.CylinderGeometry(.17, .125, .26, 32), '#ff4f8b', X.cub, .13); X.hie = new THREE.Group(); pieza(new THREE.BoxGeometry(.48, .26, .28), '#e8413a', X.hie, .13); pieza(new THREE.BoxGeometry(.50, .06, .30), '#fff6e8', X.hie, .29)
}
export function pinta(f) {
  const t = f / 30, k = Math.floor(t), u = t - k; D.fijaT(t); reloj.uT.value = t; l.anima(t); for (const q in N) { N[q].G.removeFromParent(); N[q].G.visible = false } for (const q in X) X[q].removeFromParent(); const us = [], pon = (n, o) => D.pon(M, n, o), cosa = (o, x, y, z, g = 0) => { l.E.add(o); o.position.set(x, y, z); o.rotation.y = g; us.push(o) }, cam = (p, m, a = 34) => { const c = est.cam; c.position.set(...p); c.fov = a; c.lookAt(V(...m)); c.updateProjectionMatrix() }
  if (k === 0) { cosa(X.cub, .06 * Math.sin(u * 9), .60 + .05 * Math.sin(u * 7), .34); pon('brote', { D: coge(-1, X.cub), I: coge(1, X.cub), ex: 'feliz' }); cam([.7, 1.3, 2.0], [0, .85, .2]) }
  if (k === 1) { cosa(X.hie, 0, .58, .40); pon('tuna', { D: coge(-1, X.hie), I: coge(1, X.hie), ex: 'serio' }); cam([.7, 1.3, 2.1], [0, .85, .2]) }
  if (k === 2) { pon('vale', { x: .30, g: -.5, ex: 'feliz' }); pon('brote', { x: -.28, z: .12, g: 1.1, D: brazoDe(-1, N.vale, 'D', 1.1), ex: 'feliz' }); pon('tuna', { x: -.98, z: -.1, g: .2 }); pon('foco', { x: -1.56, z: -.05, g: .5, I: hombro(1, N.tuna, 'D'), ex: 'feliz' }); cam([-.5, 1.5, 2.9], [-.5, 1.0, 0]) }
  if (k === 3) { const w = V(0, 1.12, .12); pon('brote', { x: -.42, g: 1.35, I: chocala(1, w, V(-1, 0, 0)), ex: 'gozo' }); pon('foco', { x: .42, g: -1.35, D: chocala(-1, w, V(1, 0, 0)), ex: 'gozo' }); cam([.1, 1.35, 2.3], [0, 1.0, 0]) }
  if (k === 4) { cosa(X.cub, 0, .60, .38, .5); pon('foco', { D: coge(-1, X.cub), I: coge(1, X.cub), ex: 'feliz' }); cam([-.8, 1.3, 1.9], [0, .85, .2]) }
  if (k === 5) { cosa(X.hie, 0, .62, .42); pon('vale', { x: 0, D: coge(-1, X.hie), I: coge(1, X.hie), ex: 'feliz' }); cam([-.7, 1.45, 2.2], [0, .95, .2]) }
  toques(Object.values(N), us, f, k); est.dibuja(l.E, null, { foco: 2.4, ap: 0, n: f }); for (const a of CHOCA.avisa.splice(0)) console.warn('CONTACTO', f, a)
}
window.escena = { DUR, FPS: 30, prepara, pinta }
