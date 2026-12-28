// Contacto: que manos y cuerpo NO traspasen nada.  Lo usa motor3d.js en cada pose; las escenas solo dicen que se toca.
//  - la mano se detiene en la superficie de la cara, del torso, de los muslos y de las cajas de N.choques (cajas(E) las saca de un lugar)
//  - R.apoya: la mano descansa sobre la superficie;  R.punta: V, la yema del indice cae justo ahi (botones);  R.vaso: {c, r, h}, la mano rodea un vaso
import * as THREE from 'three'
const V = (x, y, z) => new THREE.Vector3(x, y, z), lim = (x, a, b) => Math.min(b, Math.max(a, x)), PI = Math.PI
export const CHOCA = { si: true, avisa: null, mide: false }   // avisa: lista donde se apuntan los contactos que no se pudieron resolver
// ---- superficies medidas sobre la propia malla: radio maximo en cada direccion
const NA = 48, NB = 24
function rellena(R, nb) { for (let v = 0; v < 6; v++) { const S = R.slice(); let falta = 0; for (let j = 0; j < nb; j++) for (let i = 0; i < NA; i++) if (!S[j * NA + i]) { let s = 0, n = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const J = j + b; if (J < 0 || J >= nb) continue; const r = S[J * NA + (i + a + NA) % NA]; if (r) s += r, n++ } if (n) R[j * NA + i] = s / n; else falta++ } if (!falta) break } return R }
const lee = (R, nb, a, b) => { a = ((a % NA) + NA) % NA; b = lim(b, 0, nb - 1); const i = Math.floor(a), j = Math.min(nb - 2, Math.floor(b)), u = a - i, v = b - j, g = (x, y) => R[y * NA + x % NA]; return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v }
function puntos(N, hueso, conPegados = true) {   // vertices del hueso, en su propio espacio
  const s = [], h = N.H[hueso], o = N.ini[hueso], k = Object.keys(N.H).indexOf(hueso), ids = Object.values(N.mallas)[0].skeleton.bones.indexOf(h)
  for (const [n, m] of Object.entries(N.mallas)) { if (n === 'hojas') continue; const p = m.geometry.attributes.position, a = m.geometry.attributes.skinIndex, w = m.geometry.attributes.skinWeight; for (let i = 0; i < p.count; i++) { let mj = 0; for (let j = 1; j < 4; j++) if (w.getComponent(i, j) > w.getComponent(i, mj)) mj = j; if (a.getComponent(i, mj) === ids) s.push(V(p.getX(i), p.getY(i), p.getZ(i)).sub(o)) } }
  if (conPegados) for (const c of h.children) if (!c.isBone) c.traverse(m => { if (!m.isMesh || m.isSkinnedMesh || m.userData.linea || m.material?.side === THREE.BackSide) return; const M = new THREE.Matrix4(); for (let q = m; q !== h; q = q.parent) { q.updateMatrix(); M.premultiply(q.matrix) } const p = m.geometry.attributes.position, paso = Math.max(1, Math.floor(p.count / 4000)); for (let i = 0; i < p.count; i += paso) s.push(V(p.getX(i), p.getY(i), p.getZ(i)).applyMatrix4(M)) })
  return s
}
function mide(N) {   // una vez por personaje
  const c = {}, cab = puntos(N, 'cabeza'), piel = puntos(N, 'cabeza', false), b = new THREE.Box3().setFromPoints(piel); c.centro = b.getCenter(V(0, 0, 0)); c.cab = new Float32Array(NA * NB)
  for (const p of cab) { const q = p.clone().sub(c.centro), r = q.length(); if (r < .01) continue; const i = Math.floor((Math.atan2(q.x, q.z) / (2 * PI) + 1) * NA) % NA, j = Math.min(NB - 1, Math.floor(Math.acos(lim(q.y / r, -1, 1)) / PI * NB)); c.cab[j * NA + i] = Math.max(c.cab[j * NA + i], r) } rellena(c.cab, NB)
  const tor = [...puntos(N, 'pecho'), ...puntos(N, 'cadera').map(p => p.add(N.ini.cadera).sub(N.ini.pecho))].filter(p => Math.hypot(p.x, p.z) < .22), y = tor.map(p => p.y); c.y0 = Math.min(...y); c.y1 = Math.max(...y); c.nt = 14; c.tor = new Float32Array(NA * c.nt)
  for (const p of tor) { const i = Math.floor((Math.atan2(p.x, p.z) / (2 * PI) + 1) * NA) % NA, j = Math.min(c.nt - 1, Math.floor((p.y - c.y0) / (c.y1 - c.y0) * c.nt)); c.tor[j * NA + i] = Math.max(c.tor[j * NA + i], Math.hypot(p.x, p.z)) } rellena(c.tor, c.nt)
  const radio = (n, hasta, q = .5) => { const d = hasta.clone().sub(N.ini[n]), L = d.length(); d.normalize(); const r = puntos(N, n, false).filter(p => { const t = p.dot(d); return t > L * .15 && t < L * .85 }).map(p => p.clone().addScaledVector(d, -p.dot(d)).length()).sort((a, b) => a - b); return r.length ? r[Math.floor(r.length * q)] : .015 }
  c.muslo = radio('musloD', N.ini.piernaD, .8); c.pierna = radio('piernaD', N.ini.pieD, .8); c.ante = radio('anteD', N.ini.manoD, .7); c.dedo = {}; for (const l of 'DI') for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const n = `d${l}${i}${j}`; c.dedo[n] = radio(n, N.fin[n], .6) }
  // grosor de la palma: distancia de la muneca a la piel, del lado de la palma
  c.palma = { D: .02, I: .02 }; for (const l of 'DI') { const la = l === 'D' ? -1 : 1, A = V(la * .7, -.714, 0).normalize(), n0 = A.clone().cross(V(0, 0, 1)).multiplyScalar(la), L = N.ini[`d${l}10`].distanceTo(N.ini['mano' + l]), r = puntos(N, 'mano' + l, false).filter(p => { const t = p.dot(A); return t > L * .3 && t < L * .9 }).map(p => p.dot(n0)).sort((a, b) => a - b); if (r.length) c.palma[l] = Math.max(.008, r[Math.floor(r.length * .9)]) }
  return c
}
export const medidas = N => N.medidas ||= mide(N)
// punto de la piel de la cara, en el mundo: giro (0 = al frente, + = su izquierda) y altura en radianes
export function enPiel(N, giro, alto, fuera = 0) { const c = medidas(N), d = V(Math.sin(giro) * Math.cos(alto), Math.sin(alto), Math.cos(giro) * Math.cos(alto)); N.G.updateMatrixWorld(true); return N.H.cabeza.localToWorld(c.centro.clone().addScaledVector(d, lee(c.cab, NB, ((giro / (2 * PI)) + 1) * NA - .5, (PI / 2 - alto) / PI * NB - .5) + fuera)) }
// ---- distancias con signo (en el mundo): [d, normal]
const loc = V(0, 0, 0), nor = V(0, 0, 0)
export function dCabeza(N, p, e) { const c = medidas(N), q = N.H.cabeza.worldToLocal(loc.copy(p)).sub(c.centro), r = q.length() || 1e-6; if (r > .5) return null; const R = lee(c.cab, NB, (Math.atan2(q.x, q.z) / (2 * PI) + 1) * NA - .5, Math.acos(lim(q.y / r, -1, 1)) / PI * NB - .5); return [(r - R) * e, q.clone().divideScalar(r).transformDirection(N.H.cabeza.matrixWorld)] }
export function dTorso(N, p, e) { const c = medidas(N), q = N.H.pecho.worldToLocal(loc.copy(p)); if (q.y < c.y0 || q.y > c.y1) return null; const r = Math.hypot(q.x, q.z) || 1e-6; if (r > .3) return null; const R = lee(c.tor, c.nt, (Math.atan2(q.x, q.z) / (2 * PI) + 1) * NA - .5, (q.y - c.y0) / (c.y1 - c.y0) * c.nt - .5); return [(r - R) * e, V(q.x / r, 0, q.z / r).transformDirection(N.H.pecho.matrixWorld)] }
export function dCapsula(a, b, r, p) { const ab = b.clone().sub(a), t = lim(p.clone().sub(a).dot(ab) / ab.lengthSq(), 0, 1), d = p.clone().sub(a.clone().addScaledVector(ab, t)), L = d.length() || 1e-6; return [L - r, d.divideScalar(L)] }
function dCaja(c, p) { const q = loc.copy(p).applyMatrix4(c.inv).sub(c.c), k = c.m, x = Math.abs(q.x) - k.x, y = Math.abs(q.y) - k.y, z = Math.abs(q.z) - k.z; if (x > .1 || y > .1 || z > .1) return null; const m = Math.max(x, y, z); if (m > 0) { const v = V(Math.max(x, 0) * Math.sign(q.x), Math.max(y, 0) * Math.sign(q.y), Math.max(z, 0) * Math.sign(q.z)), L = v.length(); return [L, v.divideScalar(L).transformDirection(c.mat)] } nor.set(0, 0, 0); if (m === y) nor.y = Math.sign(q.y); else if (m === z) nor.z = Math.sign(q.z); else nor.x = Math.sign(q.x); return [m, nor.clone().transformDirection(c.mat)] }
export const dVaso = (o, p) => { const e = V(0, 1, 0).applyQuaternion(o.q || new THREE.Quaternion()), v = p.clone().sub(o.c), y = v.dot(e), w = v.addScaledVector(e, -y), r = w.length() || 1e-6; return [Math.max(r - o.r, Math.abs(y) - o.h / 2), w.divideScalar(r)] }
// cajas solidas de un lugar o de una cosa (muebles hechos con cajas); se calculan una vez, u otra vez si la cosa se mueve
export function cajas(E, o = {}) { E.updateMatrixWorld(true); const s = []; E.traverse(m => { if (!m.isMesh || !(m.geometry instanceof THREE.BoxGeometry) || m.userData.linea || m.material?.side === THREE.BackSide) return; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, c = b.getCenter(V(0, 0, 0)), k = b.getSize(V(0, 0, 0)).multiplyScalar(.5); s.push({ c, m: k, mat: m.matrixWorld, inv: m.matrixWorld.clone().invert() }) }); return s }
// ---- puntos de la mano con su grosor
export function puntosMano(N, l, e) { const c = medidas(N), s = [], W = n => N.H[n].getWorldPosition(V(0, 0, 0)), m = W('mano' + l), g = c.palma[l] * .8
  for (let i = 0; i < 4; i++) { const b = W(`d${l}${i}0`); for (const t of [.45, .8]) s.push([m.clone().lerp(b, t), g * e, 'palma']) }
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const n = `d${l}${i}${j}`, r = c.dedo[n] * e, a = W(n), z = N.H[n].localToWorld(N.fin[n].clone().sub(N.ini[n])); if (j) s.push([a, r, n]); s.push([a.clone().lerp(z, .55), r, n]); if (j === 2) s.push([z.clone().lerp(a, .15), r * .85, n]) }
  return s
}
export const yema = (N, l, i = 0) => { const n = `d${l}${i}2`; return N.H[n].localToWorld(N.fin[n].clone().sub(N.ini[n])) }
// distancia mas corta de la mano a lo que hay cerca
function choque(N, l, P, R, e, filtra) {
  const c = medidas(N), W = n => N.H[n].getWorldPosition(V(0, 0, 0)), mus = [...'DI'].map(k => [W('muslo' + k), W('pierna' + k)]), pts = puntosMano(N, l, e); if (!filtra) { const a = W('ante' + l), m = W('mano' + l); for (const t of [.55, .85]) pts.push([a.clone().lerp(m, t), c.ante * e, 'ante']) }
  let peor = null; const mira = (x, r, q, n) => { if (!x) return; const d = x[0] - r; if (d < -.22 * e) return; if (!peor || d < peor.d) peor = { d, n: x[1], q, con: n } }
  for (const [p, r, q] of pts) { if (filtra && !filtra(q)) continue; if (!R.sinCara) mira(dCabeza(N, p, e), r, q, 'cara'); if (q === 'ante') continue; if (!R.sinTorso) mira(dTorso(N, p, e), r, q, 'torso'); if (P.sentado) for (const [a, b] of mus) mira(dCapsula(a, b, c.muslo * e, p), r, q, 'muslo'); for (const k of [...(P.choques || []), ...(R.choques || [])]) mira(dCaja(k, p), r, q, 'caja') }
  return peor
}
// Resuelve una mano.  brazo(en) recoloca el brazo; mete(i, j, angulo) dobla un dedo.  Todo se mueve en espacio del cuerpo.
export function resuelve(N, l, P, R, brazo, dobla) {
  if (!CHOCA.si || P.choca === false || R.libre) return
  const e = N.G.getWorldScale(V(0, 0, 0)).x, en = (R.en0 || R.en).clone(), inv = N.G.getWorldQuaternion(new THREE.Quaternion()).invert(), mueve = (v, k = 1) => { en.addScaledVector(v.clone().applyQuaternion(inv).divideScalar(e), k); if (R.fin) R.fin.en = en; brazo(en); N.G.updateMatrixWorld(true) }
  const revisa = () => { if (!CHOCA.avisa) return; N.G.updateMatrixWorld(true); const p = choque(N, l, P, R, e); if (p && p.d < -.006) CHOCA.avisa.push(`${N.nombre} ${l} ${p.q} traspasa ${p.con} ${(-p.d * 100).toFixed(1)} cm`) }
  if (CHOCA.mide) return revisa()   // solo medir, sin corregir (para probar el detector)
  if (R.vaso) return rodea(N, l, P, R, e, mueve, dobla), revisa()
  if (R.punta) { const c = medidas(N), r = c.dedo[`d${l}02`] * e * .8, n = (R.normal || V(0, 1, 0)).clone().normalize(), meta = R.punta.clone().addScaledVector(n, r * .6); for (let i = 0; i < 8; i++) { const f = meta.clone().sub(yema(N, l)); if (f.length() < .0008) break; mueve(f) } return revisa() }
  if (R.apoya) for (let i = 0; i < 7; i++) { const p = choque(N, l, P, R, e, q => q !== 'ante'); if (!p || p.d > .16 * e || Math.abs(p.d) < .001) break; mueve(p.n, -p.d) }
  else for (let i = 0; i < 7; i++) { const p = choque(N, l, P, R, e); if (!p || p.d > -.001) break; mueve(p.n, -p.d) }
  if (R.apoya) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const n = `d${l}${i}${j}`, mio = q => q.startsWith(`d${l}${i}`) && +q[3] >= j, a0 = R.dedos[i][j]; let a = a0; for (let k = 0; k < (R.cierra ?? 9); k++) { dobla(i, j, a + .07); N.G.updateMatrixWorld(true); const p = choque(N, l, P, R, e, mio); if (p && p.d < 0) break; a += .07 } dobla(i, j, a) }
  revisa()
}
function rodea(N, l, P, R, e, mueve, dobla) {
  const o = R.vaso, c = medidas(N), W = n => N.H[n].getWorldPosition(V(0, 0, 0)), la = l === 'D' ? -1 : 1, A = V(la * .7, -.714, 0).normalize(), n0 = A.clone().cross(V(0, 0, 1)).multiplyScalar(la)
  for (let i = 0; i < 8; i++) { const m = W('mano' + l), b = V(0, 0, 0); for (let k = 0; k < 4; k++) b.add(W(`d${l}${k}0`)); b.divideScalar(4); const n = n0.clone().transformDirection(N.H['mano' + l].matrixWorld), pal = m.lerp(b, .82), meta = o.c.clone().addScaledVector(n, -(o.r + c.palma[l] * e * .95)), f = meta.sub(pal); if (f.length() < .0008) break; mueve(f) }
  const libre = n => Math.min(...puntosMano(N, l, e).filter(x => x[2].startsWith(n)).map(([p, r]) => dVaso({ ...o, h: 9 }, p)[0] - r * .92))
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { let a = 0; for (let k = 0; k < 26; k++) { dobla(i, j, a + .06, true); N.G.updateMatrixWorld(true); if (libre(`d${l}${i}${j}`) < 0 || (j < 2 && libre(`d${l}${i}`) < -.004 * e)) break; a += .06 } dobla(i, j, a, true) }
  let mejor = [1e9]; for (const op of [0, .3, .6, .9, 1.2]) for (const ab of [-.3, 0, .3, .6]) for (const cu of [0, .2, .45, .7]) { dobla(4, 0, [op, ab, cu, cu]); N.G.updateMatrixWorld(true); const d = libre(`d${l}4`), y = dVaso({ ...o, h: 9 }, yema(N, l, 4))[0] - c.dedo[`d${l}42`] * e, cz = Math.min(0, ...puntosMano(N, l, e).filter(x => x[2].startsWith(`d${l}4`)).map(([p, r]) => (dCabeza(N, p, e)?.[0] ?? 1) - r)), s = (cz < -.002 ? 2 - cz * 40 : 0) + (d < -.002 ? 1 - d * 40 : 0) + Math.abs(y) * 6 + op * .01; if (s < mejor[0]) mejor = [s, [op, ab, cu, cu]] } dobla(4, 0, mejor[1])
}
// ---- asientos.  a: {frente: V (centro del borde de adelante, a la altura del asiento), g, k: 0 de pie ... 1 sentado}
export const asiento = (x, z, g, y, piso = 0) => ({ frente: V(x + Math.sin(g) * .20, y, z + Math.cos(g) * .20), g, piso })   // de {x, z, sentado} (centro del cojin) al borde de adelante
export function sientalo(N, a, al) {
  const c = medidas(N), I = N.ini, L1 = I.musloD.distanceTo(I.piernaD), L2 = I.piernaD.distanceTo(I.pieD), g = a.g || 0, k = a.k ?? 1, e = k * k * (3 - 2 * k), pie0 = I.pieD.y, hol = c.pierna + .018, blando = a.blando ?? .012
  const yc = a.frente.y / al + c.muslo - blando, baja = yc - I.musloD.y, lo = L1 - hol, pos = V(a.frente.x - Math.sin(g) * lo * al, a.piso || 0, a.frente.z - Math.cos(g) * lo * al), pz = L1 + .02, py = Math.max(pie0, yc - L2 + .004)
  const z = pz * (1 - Math.min(1, e * 1.08)), y = baja * e, ab = a.abre ?? .095, pie = q => ({ en: V(q * ab, pie0 + (py - pie0) * Math.max(0, (k - .8) / .2) + (a.mece ? .02 * Math.sin(a.mece + q) : 0), pz), giro: [0, q * .14, 0], codo: V(q * .10, 1, .55) })
  return { pos, sube: V(0, y, z), pies: { D: pie(-1), I: pie(1) }, inclina: .62 * Math.sin(PI * Math.min(1, k)) * (k < 1 ? 1 : 0) - .04 * e, yc, L1, rm: c.muslo }
}
