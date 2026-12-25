// Muestra de lugares: cuadro = i * 100 + n  (i = lugar)
import { V, reloj, estudio } from '../motor3d/motor3d.js'
import { actor } from '../motor3d/reparto.js'
import { posa, ORDEN, saluda, arriba, cintura, dedo, abajo } from '../motor3d/poses.js'
import { NOMBRES, lugar } from '../motor3d/escenarios.js'
export const DUR = NOMBRES.length * 100 / 24
const QUIEN = { sala: ['brote', 'chispa', 'nube'], cuarto: ['brote', 'gota'], cocina: ['brote', 'roca'], salon: ['foco', 'champi', 'brote', 'chispa', 'gota', 'nube', 'brasa'], pasillo: ['brote', 'brasa', 'champi', 'chispa'], fiesta: ['brote', 'chispa', 'roca', 'gota', 'tuna'], futbol: ['brote', 'brasa', 'chispa', 'roca'], parque: ['brote', 'gota', 'tuna'], playa: ['brote', 'chispa'], laboratorio: ['brote', 'foco'], azotea: ['brote', 'nube'] }
let est, L = {}, N = {}
export async function prepara(W, H) { est = estudio(W, H); for (const n of ORDEN) N[n] = await actor(n) }
export function pinta(f) {
  const n = NOMBRES[f / 100 | 0], t = (f % 100) / 24, l = L[n] ||= lugar(n), c = l.cam, cam = est.cam; reloj.uT.value = t; l.anima(t); for (const q of ORDEN) N[q].G.removeFromParent()
  QUIEN[n].forEach((q, i) => { const [x, z, g, o] = l.sitios[i]; l.E.add(N[q].G); posa(N[q], t, x, z, g, o) }); const u = t / 4.17; cam.position.set(c.pos[0] + .5 * (u - .5), c.pos[1], c.pos[2] - .3 * u); cam.fov = c.fov; cam.lookAt(V(...c.mira)); cam.updateProjectionMatrix(); est.dibuja(l.E, null, { foco: 4, ap: 0, n: f })
}
window.escena = { DUR, prepara, pinta }
