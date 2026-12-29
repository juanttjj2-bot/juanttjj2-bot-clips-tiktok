// Agarre: una cosa en la mano.  La cosa dice como se toma (o.userData.agarre) y de ahi sale la postura de la mano; la cosa queda pegada a la palma y toques.js cierra dedos y pulgar.
//   plano   {tipo: 'plano', w, h, g}    celular, libreta, tarjeta, billete: la palma detras, el pulgar por delante.  Si la cara (+z) mira a quien la tiene, se toma de lado; si mira a la camara, de abajo
//   palo    {tipo: 'palo', r, y}        microfono, cuchara, papa: puño alrededor del eje y, a la altura y;  el pulgar hacia +y
//   sujeta(o, N, l, centro, giro: Quaternion, escala)    centro: donde se quiere el centro de la cosa, en el mundo
import * as THREE from 'three'
import { medidas, dCabeza, dTorso } from './contacto.js'
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), g4 = (a, b, c) => Array.from({ length: 4 }, () => [a, b, c]), Q = () => new THREE.Quaternion()
export function marco(N, l) {   // la mano en el mundo: d (dedos), s (pulgar), n (hacia donde mira la palma), c (centro de la palma, en la piel)
  const la = l === 'D' ? -1 : 1, A = V(la * .7, -.714, 0).normalize(), M = N.H['mano' + l].matrixWorld, d = A.clone().transformDirection(M), s = V(0, 0, 1).transformDirection(M), n = d.clone().cross(s).multiplyScalar(la), e = N.G.getWorldScale(V()).x, w = k => N.H[k].getWorldPosition(V()), b = V(); for (let k = 0; k < 4; k++) b.add(w(`d${l}${k}0`)); return { d, s, n, e, c: w('mano' + l).lerp(b.divideScalar(4), .8).addScaledVector(n, medidas(N).palma[l] * e * .95) }
}
const rot = (d, s) => { const x = d.clone().normalize(), y = s.clone().addScaledVector(x, -x.dot(s)).normalize(); return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y))) }
const caja = o => { if (o.userData.cajaL) return o.userData.cajaL; const inv = (o.updateMatrixWorld(true), o.matrixWorld.clone().invert()), b = new THREE.Box3(); o.traverse(m => { if (!m.isMesh || m.userData.linea || m.material?.side === THREE.BackSide) return; m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld))) }); return o.userData.cajaL = b }
// lugar de la cosa segun la mano que la lleva
export function pega(N, l) { for (const k of N.carga?.[l] || []) { if (k.fija) continue; const f = marco(N, l), q = rot(f.d, f.s); k.o.quaternion.copy(q).multiply(k.rel); k.o.position.copy(f.c).addScaledVector(f.n, .0015).sub(k.p.clone().multiplyScalar(k.e).applyQuaternion(k.o.quaternion)); k.o.updateMatrixWorld(true) } }
export function sujeta(o, N, l, centro, giro, e = 1) {
  const la = l === 'D' ? -1 : 1, t = N.toca[l], R = t.R0, a = o.userData.agarre, f0 = marco(N, l), inv = N.G.getWorldQuaternion(Q()).invert(), lista = (N.carga ||= {})[l] ||= [], listo = () => N.G.updateMatrixWorld(true); if (!a) throw new Error('sin agarre')
  let p, d, n   // en el espacio de la cosa: punto de contacto, direccion de los dedos y hacia donde mira la palma
  if (a.tipo === 'plano') {
    const alla = V(0, 0, 1).applyQuaternion(giro).dot(V(0, 0, 1).applyQuaternion(N.G.getWorldQuaternion(Q()))) > 0; n = V(0, 0, 1)
    if (alla) { p = V(0, -a.h / 2 + (a.mete ?? .035), -a.g / 2); d = V(-la * .22, 1, 0) } else { p = V(-la * (a.w / 2 - (a.mete ?? .035)), a.y ?? -a.h * .16, -a.g / 2); d = V(la * .86, .5, 0) }
  } else { const u = V(0, 1, 0).applyQuaternion(giro), dm = f0.d.clone().addScaledVector(u, -u.dot(f0.d)); if (dm.length() < .3) dm.copy(V(-la * .4, 0, 1).applyQuaternion(N.G.getWorldQuaternion(Q()))).addScaledVector(u, -u.dot(dm)); d = dm.normalize().applyQuaternion(giro.clone().invert()); n = d.clone().cross(V(0, 1, 0)).multiplyScalar(la); p = V(0, a.y || 0, 0).addScaledVector(n, -a.r) }
  const s = n.clone().cross(d).multiplyScalar(la).normalize(); d.normalize()
  const rel = rot(d, s).invert(), k = { o, p, rel, e }; o.scale.setScalar(e)
  if (!lista.length) {
    R.d = d.clone().applyQuaternion(giro).applyQuaternion(inv); R.s = s.clone().applyQuaternion(giro).applyQuaternion(inv); lista.push(k)
    const ded = a.dedos || (a.tipo === 'plano' ? g4(.12, .16, .12) : g4(.7, .8, .5)); ded.forEach((x, i) => x.forEach((v, j) => { t.ang[i][j] = v; t.dobla(i, j, v) }))
    const en = (t.en || t.R.en0).clone(), mueve = v => { en.addScaledVector(v.applyQuaternion(inv), 1 / f0.e); t.brazo(en); listo(); pega(N, l) }; t.en = en; t.brazo(en); listo(); pega(N, l)
    for (let i = 0; i < 6; i++) { const f = centro.clone().sub(o.position); if (f.length() < .002) break; mueve(f) }
    // la cosa tampoco se mete en la cara ni en el cuerpo de quien la lleva
    const b = caja(o), pts = []; for (const x of [0, .5, 1]) for (const y of [0, .25, .5, .75, 1]) for (const z of [0, 1]) pts.push(V(b.min.x + (b.max.x - b.min.x) * x, b.min.y + (b.max.y - b.min.y) * y, b.min.z + (b.max.z - b.min.z) * z))
    for (let i = 0; i < 8; i++) { let peor = null; for (const q of pts) { const w = o.localToWorld(q.clone()); for (const x of [a.boca ? null : dCabeza(N, w, f0.e), dTorso(N, w, f0.e)]) if (x && (!peor || x[0] < peor[0])) peor = x } if (!peor || peor[0] > .004) break; mueve(peor[1].clone().multiplyScalar(.006 - peor[0])) }
  } else { const m = lista[0]; k.rel = m.rel.clone().multiply(abanico(m.o.userData.giroP, giro)); k.p = m.p.clone().add(V(0, 0, -.007 * lista.length)); lista.push(k); pega(N, l) }
  if (a.fija) { o.position.copy(centro); o.quaternion.copy(giro); o.updateMatrixWorld(true); lista[0].fija = 1 }   // clavada en el lugar (tubo): solo se acomoda la mano
  o.userData.giroP = giro.clone(); return o
}
// las que siguen en la misma mano (abanico de billetes): giradas sobre la primera
const abanico = (g0, g) => { const q = g0.clone().invert().multiply(g); return Q().setFromAxisAngle(V(0, 0, 1), 2 * Math.atan2(q.z, q.w)) }

// la otra mano tambien la toma (hoja, charola): la cosa no se mueve;  se usa despues de sujeta/enMano
export function acompana(o, N, l) {
  const la = l === 'D' ? -1 : 1, t = N.toca[l], R = t.R0, a = o.userData.agarre, e = o.scale.x, f0 = marco(N, l), inv = N.G.getWorldQuaternion(Q()).invert(), giro = o.quaternion, listo = () => N.G.updateMatrixWorld(true), n = V(0, 0, 1), d = V(la * .86, .5, 0).normalize(), s = n.clone().cross(d).multiplyScalar(la).normalize(), p = V(-la * (a.w / 2 - (a.mete ?? .035)), a.y ?? -a.h * .16, -a.g / 2)
  R.d = d.applyQuaternion(giro).applyQuaternion(inv); R.s = s.applyQuaternion(giro).applyQuaternion(inv); g4(.12, .16, .12).forEach((x, i) => x.forEach((v, j) => { t.ang[i][j] = v; t.dobla(i, j, v) })); const en = (t.en || t.R.en0).clone(), meta = o.localToWorld(p.clone()); t.en = en; t.brazo(en); listo()
  for (let i = 0; i < 8; i++) { const f = meta.clone().sub(marco(N, l).c).addScaledVector(marco(N, l).n, -.012); if (f.length() < .001) break; en.addScaledVector(f.applyQuaternion(inv), 1 / f0.e); t.brazo(en); listo() }
  N.carga[l] = [{ o, fija: 1, e }]; return o
}
