// Toques: segunda pasada, al final de cada cuadro, cuando ya estan puestos TODOS los personajes y las cosas.
// Cada mano se compara con la malla real de lo que hay cerca (objetos) y con el cuerpo de los demas; sale de lo que atraviesa y los dedos se cierran hasta tocar.
//   R.meta = () => [punto, normal]: ahi se posa la palma (lo ponen coge, hombro y chocala de director.js)
//   toques(actores, cosas)   ->  avisa en CHOCA.avisa lo que no se pudo resolver.   En una pose: suelta: 1 no cierra los dedos;  o.userData.aire = 1: la cosa no es solida (agua, humo)
import * as THREE from 'three'
import { MeshBVH } from 'three-mesh-bvh'
import { pega } from './agarre.js'
import { CHOCA, medidas, resuelve, dCabeza, dTorso, dCapsula, puntosMano } from './contacto.js'
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lim = (x, a, b) => Math.min(b, Math.max(a, x)), RAYOS = [V(.31, .86, .40).normalize(), V(-.62, .33, .71).normalize(), V(.55, -.41, -.73).normalize()]
const arbol = m => { const g = m.geometry; if (g.userData.arbol) return g.userData.arbol; const q = new THREE.BufferGeometry(); q.setAttribute('position', g.attributes.position.clone()); if (g.index) q.setIndex(g.index.clone()); return g.userData.arbol = new MeshBVH(q) }
const aire = o => { for (let q = o; q; q = q.parent) if (q.userData.aire || !q.visible) return true; return false }
// mallas solidas de una cosa, ya en el mundo
function solido(o, suya) {
  o.updateMatrixWorld(true); const s = []
  o.traverse(m => { if (!m.isMesh || m.isSkinnedMesh || m.isInstancedMesh || m.isSprite || m.userData.linea || m.material?.side === THREE.BackSide || m.material?.transparent || (!suya && aire(m)) || m.geometry.type === 'PlaneGeometry' || m.geometry.type === 'ShapeGeometry' || !m.geometry.attributes.position) return
    m.geometry.boundingSphere || m.geometry.computeBoundingSphere(); const b = m.geometry.boundingSphere.clone().applyMatrix4(m.matrixWorld); if (b.radius > 6 || !(b.radius > .004)) return
    s.push({ b, bvh: arbol(m), mat: m.matrixWorld.clone(), inv: m.matrixWorld.clone().invert(), nombre: o.name || m.name || m.geometry.type }) })
  return s
}
const ray = new THREE.Ray(), hit = {}
function dMalla(k, p, max) {   // distancia con signo a una malla, en el mundo
  if (p.distanceTo(k.b.center) > k.b.radius + max) return null
  const q = p.clone().applyMatrix4(k.inv); if (!k.bvh.closestPointToPoint(q, hit)) return null
  const c = hit.point.clone().applyMatrix4(k.mat), n = p.clone().sub(c), d = n.length(); let den = 0
  for (const r of RAYOS) { ray.origin.copy(q); ray.direction.copy(r); if (k.bvh.raycast(ray, THREE.DoubleSide).length % 2) den++ }
  if (d < 1e-6) return null; return [den > 1 ? -d : d, n.multiplyScalar((den > 1 ? -1 : 1) / d)]
}
const pos = (N, h) => N.H[h].getWorldPosition(V())
function otraMano(N, l) {   // la otra mano y el otro antebrazo de la misma persona
  const k = l === 'D' ? 'I' : 'D', e = N.G.getWorldScale(V()).x, c = medidas(N), m = pos(N, 'mano' + k), s = [], cap = (a, b, r, nombre) => s.push({ nombre, d: p => dCapsula(a, b, r, p) }); if (m.distanceTo(pos(N, 'mano' + l)) > .45 * e) return s
  for (let i = 0; i < 4; i++) { const b = pos(N, `d${k}${i}0`), z = N.H[`d${k}${i}2`].localToWorld(N.fin[`d${k}${i}2`].clone().sub(N.ini[`d${k}${i}2`])), x = pos(N, `d${k}${i}1`), y = pos(N, `d${k}${i}2`); cap(m.clone().lerp(b, .25), b, c.palma[k] * e * .9, 'su otra mano'); for (const [a, w] of [[b, x], [x, y], [y, z]]) cap(a, w, c.dedo[`d${k}${i}1`] * e, 'su otra mano') }
  cap(pos(N, 'ante' + k), m, c.ante * e, 'su otro brazo'); return s
}
function cuerpos(N, todos) {   // los demas, como superficies
  const s = []; for (const M of todos) { if (M === N) continue; const e = M.G.getWorldScale(V()).x, c = medidas(M), ce = pos(M, 'pecho'); if (ce.distanceTo(pos(N, 'pecho')) > 1.6) continue
    s.push({ nombre: M.nombre + ' cara', d: p => dCabeza(M, p, e) }, { nombre: M.nombre + ' torso', d: p => dTorso(M, p, e) })
    for (const l of 'DI') { const b = pos(M, 'brazo' + l), a = pos(M, 'ante' + l), m = pos(M, 'mano' + l), r = c.ante * e; const nud = pos(M, `d${l}10`); s.push({ nombre: M.nombre + ' mano', d: p => dCapsula(m, nud, c.palma[l] * e, p) }, { nombre: M.nombre + ' brazo', d: p => dCapsula(b, a, r, p) }, { nombre: M.nombre + ' antebrazo', d: p => dCapsula(a, m, r, p) }) } }
  return s
}
// punto del costado de una cosa: se entra por fuera, hacia su centro.   dir: hacia afuera (mundo);  alto: 0 abajo ... 1 arriba
export function costado(o, dir, alto = .5) {
  const S = solido(o), b = new THREE.Box3(), d = dir.clone().normalize(); for (const k of S) b.union(new THREE.Box3().setFromPoints(puntosCaja(k))); const c = b.getCenter(V()); c.y = b.min.y + (b.max.y - b.min.y) * alto
  let mejor = null; const o0 = c.clone().addScaledVector(d, 3); for (const k of S) { const r = new THREE.Ray(o0.clone(), d.clone().negate()).applyMatrix4(k.inv); for (const h of k.bvh.raycast(r, THREE.DoubleSide)) { const w = h.point.clone().applyMatrix4(k.mat), t = w.distanceTo(o0); if (!mejor || t < mejor.t) mejor = { t, w } } }
  return [mejor ? mejor.w : c, d]
}
const puntosCaja = k => { const b = k.caja ||= new THREE.Box3().setFromBufferAttribute(k.bvh.geometry.attributes.position), s = []; for (let i = 0; i < 8; i++) s.push(V(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(k.mat)); return s }
export function toques(actores, cosas, f = null, toma = 0, fijos = []) {   // f y toma: cuadro y plano; con ellos avisa si una mano brinca y los dedos no tiemblan
  const S = [], llevadas = new Set(actores.flatMap(N => [...(N.carga?.D || []), ...(N.carga?.I || [])].map(k => k.o))); for (const o of cosas) if (o.visible && !llevadas.has(o)) S.push(...solido(o)); S.push(...fijos); const G = actores.filter(N => N.G.visible && N.toca)
  for (const N of G) N.G.updateMatrixWorld(true)
  for (const N of G) {
    const e = N.G.getWorldScale(V()).x, otros = cuerpos(N, G)
    for (const l of 'DI') { const t = N.toca[l]; if (!t || t.R.libre || t.R.vaso || t.R.punta) continue
      const m = pos(N, 'mano' + l), carga = N.carga?.[l]?.length ? N.carga[l] : null, mias = t.R.juntas || N.toca[l === 'D' ? 'I' : 'D']?.R.juntas ? [] : otraMano(N, l), cerca = S.filter(k => m.distanceTo(k.b.center) < k.b.radius + .32 * e); if (!cerca.length && !otros.length && !mias.length && !t.R.meta && !carga) continue
      const mundo = [...otros, ...mias, ...cerca.map(k => ({ nombre: k.nombre, d: p => dMalla(k, p, .05) }))]
      const suyas = () => carga ? carga.flatMap(k => solido(k.o, 1)).map(k => ({ nombre: 'lo que lleva', d: p => dMalla(k, p, .08) })) : []; let propias = suyas()
      const mide = (mio, solo) => { let peor = null; for (const [p, r, q] of puntosMano(N, l, e)) { if (mio && !mio(q)) continue; for (const k of solo ? propias : carga && mio !== TODO ? [...mundo, ...propias] : mundo) { const x = k.d(p); if (!x) continue; const d = x[0] - r; if (d < -.20 * e) continue; if (!peor || d < peor.d) peor = { d, n: x[1], q, con: k.nombre } } } return peor }
      const inv = N.G.getWorldQuaternion(new THREE.Quaternion()).invert(), en = (t.en || t.R.en0).clone(), en1 = en.clone(), mem = (N.mem ||= {})[l], sigue = f !== null && mem && mem.toma === toma && mem.f === f - 1, listo = () => N.G.updateMatrixWorld(true), ang = t.ang, TODO = carga ? () => true : undefined
      if (!CHOCA.mide) {
        // 1) la palma sale de lo que atraviesa;  2) cada dedo se abre hasta librar;  3) si algo sigue dentro, sale la mano entera
        const saca = mio => { for (let i = 0; i < 8; i++) { const p = mide(carga ? TODO : mio); if (!p || p.d > -.0008) return; en.addScaledVector(p.n.clone().applyQuaternion(inv), -p.d / e); t.brazo(en); listo(); if (carga) { pega(N, l); propias = suyas() } } }
        const pone = (i, j, a) => { ang[i][j] = a; t.dobla(i, j, a); listo() }, toco = i => { const p = mide(q => q.startsWith(`d${l}${i}`)); return p ? p.d : 1 }
        const c = medidas(N), centro = () => { const b = V(); for (let k = 0; k < 4; k++) b.add(pos(N, `d${l}${k}0`)); return pos(N, 'mano' + l).lerp(b.divideScalar(4), .8) }
        if (t.R.meta) { const de = en.clone(); const [w, n] = t.R.meta(); for (let i = 0; i < 10; i++) { const f = w.clone().addScaledVector(n, c.palma[l] * e * .9).sub(centro()); if (f.length() < .0008) break; en.addScaledVector(f.applyQuaternion(inv), 1 / e); t.brazo(en); listo() } if ((t.R.km ?? 1) < 1) { en.lerpVectors(de, en, t.R.km); t.brazo(en); listo() } }
        saca(q => q === 'palma')
        for (let i = 0; i < 4; i++) { if (toco(i) > -.0008) continue; const a0 = [...ang[i]], abre = k => { for (let j = 0; j < 3; j++) { ang[i][j] = a0[j] * (1 - k) - .12 * k; t.dobla(i, j, ang[i][j]) } listo() }; abre(1); if (toco(i) < -.0008) { abre(0); continue } let a = 0, b = 1; for (let k = 0; k < 6; k++) { const c = (a + b) / 2; abre(c); toco(i) < -.0008 ? a = c : b = c } abre(b) }
        const pu0 = t.R.pulgar || [0, 0, 0, 0]; if (carga) { let m = [1e9, pu0]; for (const op of [0, .3, .6, .9, 1.2]) for (const ab of [-.3, 0, .3, .6]) for (const cu of [0, .25, .5, .8]) { const a = [op, ab, cu, cu]; t.dobla(4, 0, a); listo(); const d = toco(4), y = mide(q => q === `d${l}42`, 1)?.d ?? .1, v = (d < -.0008 ? 1 - d * 40 : 0) + Math.abs(y) * 6 + (op < .5 ? .05 : 0) + cu * .02; if (v < m[0]) m = [v, a] } t.dobla(4, 0, m[1]); listo() }
        else if (toco(4) < -.0008 || t.R.meta) { let m = [1e9, pu0]; for (const op of [pu0[0], 0, .4, .8, 1.2]) for (const ab of [pu0[1], -.2, .15, .45]) for (const cu of [.05, .3]) { const a = [op, ab, cu, cu]; t.dobla(4, 0, a); listo(); const d = toco(4), v = (d < -.0008 ? 1 - d * 40 : Math.min(d, .05) * (t.R.meta ? 6 : 1)) + (Math.abs(op - pu0[0]) + Math.abs(ab - pu0[1])) * .05; if (v < m[0]) m = [v, a] } t.dobla(4, 0, m[1]); listo() }
        saca()
        const p = mide(q => q === 'palma'); if ((carga || !t.R.suelta) && p && p.d < .022 * e) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const mio = q => q.startsWith(`d${l}${i}`) && +q[3] >= j, ok = () => { const x = mide(mio); return !x || x.d > 0 }, a0 = ang[i][j], tope = Math.min(1.35, a0 + (t.R.meta || carga ? 1.2 : .8)); if (!ok()) continue; let a = a0, llega = false; while (a < tope) { pone(i, j, a + .16); if (!ok()) { llega = true; break } a += .16 } if (!llega) { pone(i, j, a0); continue } let b = a + .16; for (let k = 0; k < 4; k++) { const c = (a + b) / 2; pone(i, j, c); ok() ? a = c : b = c } pone(i, j, a) }
      }
      if (!CHOCA.mide && f !== null) { const va = en.clone().sub(en1); if (sigue) { for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const a = lim(ang[i][j], mem.ang[i][j] - .16, mem.ang[i][j] + .16); if (a !== ang[i][j]) { ang[i][j] = a; t.dobla(i, j, a) } } listo(); const v = va.clone().sub(mem.va), s = mem.v ? v.distanceTo(mem.v) : 0; mem.v1 = v; if (CHOCA.avisa && s > .015) CHOCA.avisa.push(`${N.nombre} ${l} brinca ${(s * 100).toFixed(1)} cm`) } N.mem[l] = { f, toma, va, v: sigue ? mem.v1 : null, ang: ang.map(d => [...d]) } }
      if (CHOCA.avisa) { const p = mide(); if (p && p.d < -.006) CHOCA.avisa.push(`${N.nombre} ${l} ${p.q} traspasa ${p.con} ${(-p.d * 100).toFixed(1)} cm`) }
    }
    // brazos, cabeza, torso y piernas contra muebles y cosas (solo avisa)
    if (CHOCA.cuerpo) { const c = medidas(N), m = c.centro, pts = []; for (const l of 'DI') { for (const t of [.35, .7]) pts.push([pos(N, 'ante' + l).lerp(pos(N, 'mano' + l), t), c.ante * e, 'antebrazo ' + l], [pos(N, 'brazo' + l).lerp(pos(N, 'ante' + l), t), c.ante * e, 'brazo ' + l], [pos(N, 'pierna' + l).lerp(pos(N, 'pie' + l), t), c.pierna * e, 'pierna ' + l]) } pts.push([N.H.cabeza.localToWorld(m.clone()), .15 * e, 'cabeza'], [pos(N, 'pecho'), .07 * e, 'torso'])
      const suyo = [...(N.carga?.D || []), ...(N.carga?.I || [])].flatMap(k => solido(k.o, 1)), peor = {}; for (const k of [...S, ...suyo]) for (const [p, r, q] of pts) { const x = dMalla(k, p, .3); if (!x) continue; const d = x[0] - r; if (d < -.025 && !(peor[q]?.[0] < d)) peor[q] = [d, k.nombre, k.b.center] } for (const q in peor) console.warn('CUERPO', f, N.nombre, q, 'dentro de', peor[q][1], (-peor[q][0] * 100).toFixed(1), 'cm', peor[q][2].toArray().map(v => v.toFixed(2)).join(' ')) }
    // el piso (y = 0): nada del cuerpo puede quedar hundido (solo avisa)
    if (CHOCA.cuerpo) { const c = medidas(N), h = {}, ba = (q, y) => { if (y < -.02 && !(h[q] < y)) h[q] = y }, bajo = p => V(p.x, 0, p.z), ca = N.H.cabeza.localToWorld(c.centro.clone()), pe = pos(N, 'pecho'), x = dCabeza(N, bajo(ca), e), y = dTorso(N, bajo(pe), e); if (x) ba('cabeza', x[0]); if (y) ba('torso', y[0])
      for (const l of 'DI') { for (const [q, a, b, r] of [['brazo', 'brazo', 'ante', c.ante], ['antebrazo', 'ante', 'mano', c.ante], ['pierna', 'pierna', 'pie', c.pierna]]) for (const t of [.2, .6, 1]) ba(q + ' ' + l, pos(N, a + l).lerp(pos(N, b + l), t).y - r * e); if (N.toca?.[l]) for (const [p, r] of puntosMano(N, l, e)) ba('mano ' + l, p.y - r) }
      for (const q in h) console.warn('CUERPO', f, N.nombre, q, 'hundido en el piso', (-h[q] * 100).toFixed(1), 'cm') }
    // cabeza y torso contra los demas (dos personas que se enciman)
    if (CHOCA.avisa) for (const M of G) if (M !== N && G.indexOf(M) > G.indexOf(N)) { const f = M.G.getWorldScale(V()).x; { const ca = N.H.cabeza.localToWorld(medidas(N).centro.clone()), cb = M.H.cabeza.localToWorld(medidas(M).centro.clone()), L = ca.distanceTo(cb); if (L < .9) { const u = cb.clone().sub(ca).divideScalar(L), g = (Q, c, d, z) => { const q = c.clone().addScaledVector(d, .30), x = dCabeza(Q, q, z); return x ? Math.min(.34, .30 - x[0]) : 0 }, m = g(N, ca, u, e) + g(M, cb, u.negate(), f) - L; if (m > .006) CHOCA.avisa.push(`${N.nombre} y ${M.nombre} cabezas encimadas ${(m * 100).toFixed(1)} cm`) } }
      const a = pos(N, 'pecho'), b = pos(M, 'pecho'); if (a.distanceTo(b) > .9) continue; const x = dTorso(N, V(b.x, a.y, b.z), e), y = dTorso(M, V(a.x, b.y, a.z), f); const h = Math.hypot(a.x - b.x, a.z - b.z); if (x && y && x[0] + y[0] < h) CHOCA.avisa.push(`${N.nombre} y ${M.nombre} se enciman ${((h - x[0] - y[0]) * 100).toFixed(1)} cm`) }
  }
}

// muebles y paredes de un lugar: se miden una vez
export const fijas = E => { if (E.userData.fijas) return E.userData.fijas; return E.userData.fijas = solido(E) }
