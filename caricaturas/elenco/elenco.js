// Presentacion del elenco: cuadros 0-239 = grupo en la azotea; 1000 + i = ficha de cada uno.
import { THREE, V, C, lim, mez, paso, toon, borde, reloj, estudio } from '../motor3d/motor3d.js'
import { ciudad, luzEn } from '../motor3d/ciudad.js'
import { REPARTO, actor } from '../motor3d/reparto.js'
export const DUR = 10
const Q = ['brote', 'chispa', 'nube', 'roca', 'tuna', 'gota', 'foco', 'champi', 'brasa']
const LUGAR = { brote: [0, .72, 0], chispa: [-.92, .55, .15], brasa: [.92, .55, -.15], gota: [-1.70, .72, .28], champi: [1.72, .62, -.28], roca: [-.46, -.45, .08, .42], foco: [.48, -.45, -.05, .46], tuna: [-1.40, -.45, .2, .46], nube: [1.46, -.45, -.2, .46] }
const FONDO = { brote: '#ff7a59', chispa: '#6a3df0', nube: '#ff8fb8', roca: '#ffb347', tuna: '#ffcf5a', gota: '#ff9d6b', foco: '#4a56d8', champi: '#48b8a0', brasa: '#3a2a78' }
let est, M, F, N = {}, lm, lf, fondo
export async function prepara(W, H) {
  est = estudio(W, H); M = ciudad('¡OH NO!'); lm = luzEn(M.E); F = new THREE.Scene(); lf = luzEn(F); for (const L of [lm, lf]) { Object.assign(L.d.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2 }); L.d.shadow.camera.updateProjectionMatrix(); L.d.shadow.mapSize.set(2048, 2048) }
  fondo = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial()); fondo.position.z = -6; F.add(fondo); const suelo = new THREE.Mesh(new THREE.CircleGeometry(.62, 48), new THREE.MeshBasicMaterial({ color: '#170d26', transparent: true, opacity: .30 })); suelo.rotation.x = -Math.PI / 2; suelo.scale.y = .55; suelo.position.y = .002; F.add(suelo)
  for (const [i, x] of [-1.4, -.46, .48, 1.4].entries()) for (const [h, w, c] of [[.24, .92, ['#b0683e', '#8a4f8f', '#b0683e', '#8a4f8f'][i]], [.18, .74, ['#c98a4a', '#5a5fb8', '#c98a4a', '#5a5fb8'][i]]]) { const y0 = w > .8 ? 0 : .24, o = new THREE.Mesh(new THREE.BoxGeometry(w, h, .62), toon(c)); o.position.set(x, y0 + h / 2, -1.97); o.castShadow = o.receiveShadow = true; M.E.add(o); borde(o, .006) }
  for (const [n, a] of await Promise.all(Q.map(async n => [n, await actor(n)]))) N[n] = a
}
const S = (t, w, f = 0) => Math.sin(t * w + f), puno = [1.45, 1.6, 1.1], flojo = [.35, .5, .3], recto = [.05, .08, .05]
const abajo = (q, t) => ({ en: V(q * .20, .62 + .008 * S(t, 2, q), .05), d: V(q * .12, -1, .12), s: V(-q * .15, .1, 1), codo: V(q * .5, -.2, -1), abre: .05, dedos: Array(4).fill(flojo), pulgar: [.1, 0, .2, .25] })
const saluda = (q, t, w = 9) => ({ en: V(q * (.40 + .03 * S(t, w)), 1.12, .10), d: V(q * (.25 + .35 * S(t, w)), 1, .1), s: V(-q, .2, .15), codo: V(q, -.7, -.2), abre: .16, dedos: Array(4).fill(recto), pulgar: [0, .25, 0, 0] })
const cintura = q => ({ en: V(q * .125, .70, .06), d: V(-q * .55, -.55, .45), s: V(q * .3, .1, .9), codo: V(q, .1, -.55), dedos: Array(4).fill([.5, .7, .4]), pulgar: [.1, .1, .1, .1] })
const arriba = (q, t) => ({ en: V(q * .32, 1.34 + .03 * S(t, 7, q), .02), d: V(q * .2, 1, .1), s: V(-q, .1, .2), codo: V(q, -.3, -.2), dedos: Array(4).fill(puno), pulgar: [.9, -.1, .7, .8] })
const dedo = (q, t) => ({ en: V(q * .27, 1.04 + .012 * S(t, 4), .22), d: V(q * .08, 1, .1), s: V(-q * .9, 0, .4), codo: V(q * .7, -1, -.2), dedos: [recto, puno, puno, puno], pulgar: [.9, -.1, .7, .8] })
const pecho = (q, t) => ({ en: V(q * .055, .885 + .006 * S(t, 2), .135), d: V(-q * .55, .75, .2), s: V(q * .5, .5, .6), codo: V(q * .9, -.8, -.1), dedos: Array(4).fill([.5, .8, .5]), pulgar: [.3, .1, .3, .3] })
const POSE = {
  brote: t => ({ D: saluda(-1, t), I: cintura(1), boca: { abre: .42, risa: 1, ancho: 1 } }), chispa: t => ({ D: arriba(-1, t), I: arriba(1, t), salta: 1, boca: { abre: .65, risa: 1.1 } }), nube: t => ({ D: abajo(-1, t), I: saluda(1, t, 2.4), boca: { abre: 0, risa: .5, ancho: .7 }, lento: 1 }),
  roca: t => ({ D: saluda(-1, t, 4), I: abajo(1, t), boca: { abre: .22, risa: .9 } }), tuna: t => ({ D: cintura(-1), I: dedo(1, t), boca: { abre: 0, risa: -.55, ancho: .8 } }), gota: t => ({ D: arriba(-1, t), I: saluda(1, t, 11), salta: .7, boca: { abre: .55, risa: 1.1 } }),
  foco: t => ({ D: dedo(-1, t), I: cintura(1), boca: { abre: .28, risa: .8, ancho: .9 } }), champi: t => ({ D: pecho(-1, t), I: pecho(1, t), boca: { abre: 0, risa: .35, ancho: .55 } }), brasa: t => ({ D: cintura(-1), I: cintura(1), boca: { abre: 0, risa: .9, lado: .9 } }) }
function posa(n, t, x = 0, z = 0, giro = 0, y = 0) {
  const i = Q.indexOf(n), a = REPARTO[n], p = POSE[n](t + i * .7), v = p.lento ? .5 : 1, brinca = (p.salta || 0) * .07 * Math.max(0, S(t, 7, i)), pes = ((t + i * .73) % 3.1) < .11, w = REPARTO[n].p === undefined ? 1 : n === 'roca' ? 1.5 : 1
  N[n].pose({ pos: V(x, y + brinca * a.alto, z), giro, cadera: [0, 0, .035 * S(t, 2.2 * v, i)], pecho: [.02 * S(t, 2 * v, i), 0, -.03 * S(t, 2.2 * v, i)], cuello: [0, 0, 0], cabeza: [.02 * S(t, 1.7, i), .08 * S(t, 1.1 * v, i), .07 * S(t, 2.2 * v, i + .6)], D: p.D, I: p.I, pies: { D: { en: V(-.125 * w, .09, .01), giro: [0, -.2, 0] }, I: { en: V(.125 * w, .09, .01), giro: [0, .2, 0] } }, cara: { ...a.cara, lid: pes ? [.9, .9] : a.cara.lid, mira: [0, 0], boca: { ancho: 1, lado: .2, ...p.boca } } })
}
export function pinta(f) {
  const t = f / 24, cam = est.cam; reloj.uT.value = t; let mira
  if (f >= 1000) { const n = Q[f - 1000], a = REPARTO[n].alto; for (const m of Q) if (N[m].G.parent) N[m].G.removeFromParent(); F.add(N[n].G); fondo.material.color.set(FONDO[n]); posa(n, .35, 0, 0, n === 'brasa' ? -.2 : .12); cam.fov = 30; cam.aspect = est.W / est.H; const k = 1.92 * Math.max(a, .86) / 2; mira = V(0, k - .06, 0); cam.position.set(0, k + .12, 4.35 * Math.max(a, .86)); cam.lookAt(mira); cam.updateProjectionMatrix(); return est.dibuja(F, null, { foco: 4, ap: 0, n: f }) }
  for (const n of Q) { const [x, z, g, y = 0] = LUGAR[n]; M.E.add(N[n].G); posa(n, t, x, z - 1.5, g, y) } for (const o of M.sueltos) o.visible = false
  M.anima(t); const u = paso(0, 1, f / 240); cam.position.set(mez(-.85, .22, u), mez(1.70, 1.50, u), mez(3.3, 3.2, u)); mira = V(0, 1.0, -1.5); cam.fov = 38; cam.lookAt(mira); cam.updateProjectionMatrix(); lm.sigue(V(0, 0, -1.5)); est.dibuja(M.E, null, { foco: 4, ap: 0, n: f })
}
window.escena = { DUR, prepara, pinta }
