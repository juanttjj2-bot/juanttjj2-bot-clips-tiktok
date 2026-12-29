// Ficha de un personaje: 8 cuadros (emociones, giro de frente a espalda y manos). node dibujar.js motor3d/ficha.js CARPETA 540 3 0,1,2,3,4,5,6,7   con PROTA=nombre
import { dibujo, THREE, V, toon, reloj, estudio } from './motor3d.js'
import { actor, REPARTO } from './reparto.js'
import { CHOCA } from './contacto.js'
import { toques } from './toques.js'
import * as D from './director.js'
import * as P from './poses.js'
let est, E, N, M; CHOCA.avisa = []
const F = [['feliz', .15], ['duda', .1, () => ({ I: D.mejilla(1) })], ['susto', 0, () => ({ D: D.enCara(-1) })], ['picaro', -.35, () => ({ D: P.cintura(-1) })], ['enojo', .5], ['gozo', 0, t => ({ D: P.arriba(-1, t), I: P.arriba(1, t) })], ['serio', 1.45], ['feliz', 3.0]]
export async function prepara(W, H) {
  if (REPARTO[__PROTA__].dibujo) dibujo(); est = estudio(W, H); N = await actor(__PROTA__); E = new THREE.Scene(); E.background = new THREE.Color('#d9dde8'); const d = new THREE.DirectionalLight('#ffffff', 2.3); d.position.set(-1.8, 4, 3.6); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -2, right: 2, top: 2.4, bottom: -1 }); d.shadow.bias = -.0012; d.shadow.normalBias = .016; E.add(new THREE.HemisphereLight('#ffffff', '#9aa0b8', 1.55), d, d.target)
  const s = new THREE.Mesh(new THREE.CircleGeometry(30, 48), toon('#c3c9d8', { contra: 0 })); s.rotation.x = -Math.PI / 2; s.receiveShadow = true; E.add(s); M = { N: { [N.nombre]: N }, habla: () => 0, capa: () => 'E', i: () => 0, mete: p => E.add(p.G) }
}
export function pinta(f) { const [ex, g, h] = F[f % 8], t = 2 + f / 30; D.fijaT(t); reloj.uT.value = t; D.pon(M, N.nombre, { g, ex, cara: { lid: [.12, .06] }, ...(h ? h(t) : {}) }); toques([N], [], f, f); const c = est.cam; k = REPARTO[N.nombre].alto; c.position.set(.2, 1.2 * k, 4.0 * k); c.fov = 33; c.lookAt(V(0, 1.0 * k, 0)); c.updateProjectionMatrix(); est.dibuja(E, null, { foco: 3.9 * k, ap: 0, n: f }); for (const a of CHOCA.avisa.splice(0)) console.warn('CONTACTO', f, a) }
window.escena = { DUR: 1, FPS: 30, prepara, pinta }
