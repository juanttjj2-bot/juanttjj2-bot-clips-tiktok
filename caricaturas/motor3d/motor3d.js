// Dibujante de tinta en 3D (three.js): personaje con esqueleto, linea, sombra de comic, enfoque y brillo.
import * as THREE from 'three'
import { resuelve } from './contacto.js'
export { THREE }
export const V = (x, y, z) => new THREE.Vector3(x, y, z), C = c => new THREE.Color(c)
export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mez = (a, b, t) => a + (b - a) * t
export const paso = (a, b, t) => { t = lim((t - a) / (b - a)); return t * t * (3 - 2 * t) }
export const lienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h })
export const textura = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t }
const TIN = '#170d26'
const rampa = (() => { const n = 128, d = new Uint8Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; d[i] = 255 * (.80 * paso(.02, .07, x) + .20 * paso(.70, .74, x)) } const t = new THREE.DataTexture(d, n, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t })()
// ---------- ACABADO DE DIBUJO 2D (los mismos personajes en 3D, vistos como caricatura plana): dos tonos, linea gruesa, sin brillos, ojos blancos con pupila chica.  Se pide con E.crea({ dibujo: 1, ... })
export const DIB = { si: 0, linea: 1.55, lisa: 1 }   // lisa: 1 = REGLA del usuario: todos con la cabeza redonda, pelona y brillante (sin pelo, hojas, gorras, bufandas ni lentes).  lisa: 0 = como antes
export const dibujo = () => { if (DIB.si) return; DIB.si = 1; const d = rampa.image.data, n = d.length; for (let i = 0; i < n; i++) { const q = i / (n - 1) * 2 - 1; d[i] = 255 * (.80 * paso(.0, .045, q) + .20 * paso(.66, .72, q)) }; rampa.needsUpdate = true }
// musculos: abulta brazos, hombros y pecho de quien tenga  musculo: 1  en su paleta.  reloj.uMus.value = 0 a 1
const MUS = `{ float ax = abs(position.x), mu = dot(vec2(ax - .060, position.y - .985), vec2(.70, -.714)), mp = dot(vec2(ax - .060, position.y - .985), vec2(.714, .70)); float br = step(-.075, mp) * step(.02, mu), bi = exp(-pow((mu - .125) / .055, 2.)) * .048 + exp(-pow((mu - .315) / .055, 2.)) * .026 + exp(-pow((mu - .02) / .05, 2.)) * .034;
  float pe = exp(-pow((position.y - .915) / .060, 2.)) * smoothstep(-.02, .05, position.z) * .036 + exp(-pow((position.y - .93) / .09, 2.)) * smoothstep(.02, .07, ax) * .034; transformed += normal * uMus * mix(pe * step(.70, position.y), max(bi, pe * .6), br); }`
export const reloj = { uMus: { value: 0 }, uT: { value: 0 }, uPoder: { value: 0 } }
export function toon(color, o = {}) {
  const { venas, contra: ct = 1, lustre: lu0 = 0, zona = '', musculo, ...r } = o, contra = DIB.si ? ct * .55 : ct, lustre = DIB.si ? lu0 * .9 : lu0, m = new THREE.MeshToonMaterial({ color, gradientMap: rampa, ...r })
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, reloj)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR; uniform float uMus;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = position;' + (musculo ? MUS : ''))
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vR; uniform float uT, uPoder;
      float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7)))*43758.5453); }
      float n3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${zona}`)
      .replace('#include <opaque_fragment>', `{ vec3 nn = normalize(normal), vv = normalize(vViewPosition); float fr = 1. - abs(dot(nn, vv));
        outgoingLight = mix(outgoingLight, vec3(1.25,.62,.32) * (diffuseColor.rgb * .5 + .5), ${contra.toFixed(2)} * smoothstep(.60,.66,fr) * smoothstep(.15,.45,nn.x + nn.y * .35));
        ${DIB.si ? 'outgoingLight *= mix(vec3(1.), vec3(.70,.74,.98), .42 * smoothstep(.25, -.75, nn.y));' : ''}
        ${lustre ? `float lu = dot(nn, normalize(vec3(-.42,.62,.66))); outgoingLight += vec3(1.,.98,.86) * ${lustre.toFixed(2)} * smoothstep(.955,.965,lu); outgoingLight += diffuseColor.rgb * .16 * smoothstep(.70,.78,lu); outgoingLight = mix(outgoingLight, outgoingLight * vec3(.55,.95,1.25), .55 * smoothstep(.1,.9,-nn.y));` : ''}
        ${DIB.si && DIB.lisa && lu0 >= 1 ? `float l1 = dot(nn, normalize(vec3(-.46,.66,.60))), l2 = dot(nn, normalize(vec3(-.70,.36,.62))); outgoingLight = mix(outgoingLight, vec3(1.02), .82 * smoothstep(.962,.972,l1) + .60 * smoothstep(.9945,.9965,l2)); outgoingLight += (diffuseColor.rgb * .55 + .12) * smoothstep(.66,.74,fr) * smoothstep(.10,.45,nn.x - nn.y * .55);` : ''}   // cabeza pelona: dos brillos de globo y orilla iluminada
        ${venas ? `float a = abs(n3(vR*48.+3.)-.5); float ve = 1. - smoothstep(.012,.05,a); outgoingLight += uPoder * (ve * vec3(.25,1.9,2.4) * (.75+.25*sin(uT*30.+vR.x*200.)) + vec3(.0,.16,.22)); ` : ''} }
        #include <opaque_fragment>`)
  }
  m.customProgramCacheKey = () => 't' + contra + !!venas + lustre + zona + !!musculo; return m
}
const linea = (g, piel, musculo) => { if (DIB.si) g *= DIB.linea; const m = new THREE.MeshBasicMaterial({ color: TIN, side: THREE.BackSide }); m.onBeforeCompile = s => { Object.assign(s.uniforms, { uMus: reloj.uMus }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uMus;\n#ifndef USE_ENVMAP\n#endif').replace('#include <begin_vertex>', `vec3 transformed = position; { vec4 pq = vec4(position,1.);
#ifdef USE_INSTANCING
pq = instanceMatrix * pq;
#endif
float dd = length((modelViewMatrix * pq).xyz); transformed += normal * ${g.toFixed(5)} * clamp(dd * .55, .35, 3.2); }${musculo ? MUS : ''}`) }; m.customProgramCacheKey = () => 'l' + g + !!musculo; return m }
export function borde(o, g = .0034, musculo) { const b = o.isInstancedMesh ? Object.assign(new THREE.InstancedMesh(o.geometry, linea(g), o.count), { instanceMatrix: o.instanceMatrix }) : o.isSkinnedMesh ? new THREE.SkinnedMesh(o.geometry, linea(g, 0, musculo)) : new THREE.Mesh(o.geometry, linea(g)); if (o.isSkinnedMesh) b.bind(o.skeleton, o.bindMatrix); b.frustumCulled = false; o.add(b); if (o.isSkinnedMesh) { o.remove(b); o.parent.add(b) } return o }

export const PIEL = '#f3b48c', PALETA = { cabeza: PIEL, manoD: PIEL, manoI: PIEL, pelo: '#5a3320', sudadera: '#cf2f3a', puno: '#9c1d2b', jean: '#2f4a86', zapato: '#f4f1ec', suela: '#d9d4cf' }
export const BROTE = { cabeza: '#35d64f', cuerpo: '#35d64f', manoD: '#35d64f', manoI: '#35d64f', hojas: '#b9f23f', zapato: '#ff7a1f', suela: '#fff6e8', una: '#a9f7a0', ceja: '#0f5a2c', iris: ['#ffcf5a', '#e07a18', '#7a3108'], rubor: 'rgba(215,255,80,.55)', linea: .0052, cejaBaja: .017, bocaAlta: .009, contra: .55, sinPecas: 1, lineaOjo: 1, lustre: { cabeza: .75, cuerpo: .35, manoD: .3, manoI: .3, zapato: .6, hojas: .4 } }
export const MANOS = { limita: true, mide: null, dobla: 1.25, desvio: .55, giro: 1.75 }
// Envuelve una escena y avisa por consola de cada mano que pida mas de lo que permite un cuerpo humano (usar a 160 px, 1 de cada 12 cuadros)
export const revisaManos = e => { const p = e.pinta; e.encima = null; e.pinta = f => { MANOS.mide = []; p(f); const m = {}; for (const x of MANOS.mide) m[x[0]] = x; for (const [q, a, b, c] of Object.values(m)) if (a > 72 || Math.abs(b) > 40 || Math.abs(c) > 100) console.warn(`MANO ${f} ${q} dobla ${a} lado ${b} giro ${c}`) } }
const ARCH = {}, GEOM = {}   // los personajes hechos del mismo molde comparten archivo y mallas
export async function personaje(url, paleta = PALETA) {
  const B = await (ARCH[url] ||= fetch(url).then(r => r.arrayBuffer())), L = new Uint32Array(B, 0, 1)[0], J = JSON.parse(new TextDecoder().decode(new Uint8Array(B, 4, L))), O = 4 + L
  const cv = a => { const r = new Float32Array(a.length); for (let i = 0; i < a.length; i += 3) { r[i] = a[i]; r[i + 1] = a[i + 2]; r[i + 2] = -a[i + 1] } return r }, f32 = ([i, n]) => new Float32Array(B, O + i, n), P = p => V(p[0], p[2], -p[1])
  const lisa = DIB.si && DIB.lisa && !url.includes('vale'); let bola   // cabeza redonda para todos: la de Brote (sin orejas, picos ni copete)
  if (lisa) { const b = await (ARCH['/brote.bin'] ||= fetch('/brote.bin').then(r => r.arrayBuffer())), l = new Uint32Array(b, 0, 1)[0], j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, l))); bola = { B: b, O: 4 + l, m: j.mallas.cabeza }; J.cara = j.cara }
  const G = new THREE.Group(), H = {}, ini = {}, fin = {}, orden = []
  for (const [n, padre, a, b] of J.huesos) { const h = new THREE.Bone(); h.name = n; ini[n] = P(a); fin[n] = P(b); h.position.copy(ini[n]); if (padre) { h.position.sub(ini[padre]); H[padre].add(h) } else G.add(h); H[n] = h; orden.push(h) }
  G.updateMatrixWorld(true); const esq = new THREE.Skeleton(orden), mallas = {}
  for (const [n, m0] of Object.entries(J.mallas)) {
    const red = lisa && n === 'cabeza', { B: BB, O: OO, m } = red ? bola : { B, O, m: m0 }, f32 = ([i, n]) => new Float32Array(BB, OO + i, n), cl = url + n + (red ? 'lisa' : ''), ya = GEOM[cl], g = GEOM[cl] ||= new THREE.BufferGeometry(); if (!ya) { g.setAttribute('position', new THREE.BufferAttribute(cv(f32(m.v)), 3)); g.setAttribute('normal', new THREE.BufferAttribute(cv(f32(m.n)), 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(BB, OO + m.c[0], m.c[1]), 1))
    g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(new Uint8Array(BB, OO + m.o[0], m.o[1]), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(f32(m.w), 4)) }
    const o = new THREE.SkinnedMesh(g, toon(paleta[n], { venas: n.startsWith('mano'), contra: paleta.contra ?? 1, lustre: (paleta.lustre || {})[n] || 0, zona: (paleta.zona || {})[n], musculo: paleta.musculo && n === 'cuerpo' })); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; G.add(o); o.bind(esq, new THREE.Matrix4()); mallas[n] = o; borde(o, paleta.linea ? (n.startsWith('mano') ? .0036 : paleta.linea) : n.startsWith('mano') ? .0022 : .0032, paleta.musculo && n === 'cuerpo'); if (lisa && /^(hojas|extra)$/.test(n)) o.visible = G.children[G.children.length - 1].visible = false
  }
  const pega = (o, h, p) => { o.position.copy(p).sub(ini[h]); H[h].add(o); return o }
  // cara dibujada sobre la piel
  const { nx, nz } = J.cara, gc = new THREE.BufferGeometry(), v = cv(bola ? new Float32Array(bola.B, bola.O + J.cara.v[0], J.cara.v[1]) : f32(J.cara.v)), uv = [], id = []; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { uv.push(i / (nx - 1), j / (nz - 1)); v[(i * nz + j) * 3 + 2] += .0012; if (i < nx - 1 && j < nz - 1) { const a = i * nz + j, b = a + nz, k = J.cara.ok; if (k[a] && k[b] && k[a + 1] && k[b + 1]) id.push(a, b, b + 1, a, b + 1, a + 1) } }
  gc.setAttribute('position', new THREE.BufferAttribute(v, 3)); gc.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gc.setIndex(id); gc.computeVertexNormals()
  const cc = lienzo(1024, 1180), cx = cc.getContext('2d'), tc = textura(cc), cara = new THREE.Mesh(gc, toon('#fff', { map: tc, transparent: true, contra: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })); cara.receiveShadow = true; pega(cara, 'cabeza', V(0, 0, 0)); cara.renderOrder = 2
  const ojos = [-1, 1].map(q => { const c = lienzo(512, 512), g = new THREE.SphereGeometry(1, 40, 28), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 2 + .5, p.getY(i) / 2 + .5); const t = textura(c), o = new THREE.Mesh(g, toon('#fff', { map: t, contra: 0 })); const e = J.cara.e; { const g = paleta.ojos?.[q > 0 ? 1 : 0] || 1; if (DIB.si) o.scale.set(.0745 * e * g, .087 * e * g, .052 * e); else o.scale.set(.068 * e * g, .078 * e * g, .046 * e) } o.receiveShadow = true; pega(o, 'cabeza', V(q * (DIB.si ? .0735 : .078) * e, J.cara.zc + (DIB.si ? .026 : 0), -(J.cara.ojoY + .022 * e))); if (paleta.lineaOjo) borde(o, .0042); return { q, x: c.getContext('2d'), t } })
  for (const l of 'DI') for (const [k, u] of J.unas[l].entries()) { const [c, w, d, r] = u, z = P(d), y = P(w), x = y.clone().cross(z), o = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), toon(paleta.una || '#ffd9c4', { contra: 0 })); o.scale.set(r * .66, r * .85, r * .42); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); pega(o, `d${l}${k}2`, P(c)) }
  if (paleta.sudadera) for (const q of [-1, 1]) { const cu = new THREE.CatmullRomCurve3([[q * .048, 1.318, .098], [q * .055, 1.24, .137], [q * .05, 1.13, .139]].map(p => V(...p))), o = new THREE.Mesh(new THREE.TubeGeometry(cu, 20, .0046, 8), toon('#f7f3ee')); pega(o, 'pecho', V(0, 0, 0)); borde(o, .002); const n = new THREE.Mesh(new THREE.CapsuleGeometry(.0065, .014, 4, 10), toon('#f7f3ee')); pega(n, 'pecho', V(q * .05, 1.124, .139)); borde(n, .002) }

  const N = { G, H, ini, fin, mallas, pega, estado: null, ojoZ: -J.cara.ojoY }
  const Qm = {}; const mundo = (n, q) => { Qm[n] = q; const p = H[n].parent.name; H[n].quaternion.copy((Qm[p] || new THREE.Quaternion()).clone().invert().multiply(q)) }
  const base = (a, b) => { const x = a.clone().normalize(), z = x.clone().cross(b).normalize(), y = z.clone().cross(x); return new THREE.Matrix4().makeBasis(x, y, z) }
  const lleva = (a0, b0, a1, b1) => new THREE.Quaternion().setFromRotationMatrix(base(a1, b1).multiply(base(a0, b0).transpose()))
  const eul = (x = 0, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'))
  // Limites de una mano humana: doblez de muneca, desvio lateral y giro del antebrazo. MANOS.mide guarda lo pedido; MANOS.limita lo corrige.
  const natural = (a1, a2, d0, s0, lado, quien) => {
    const d = d0.clone().normalize(), s = s0.clone().addScaledVector(d, -s0.dot(d)).normalize(), neutro = a1.clone().multiplyScalar(-1).addScaledVector(a2, a1.dot(a2)); if (neutro.lengthSq() < .02) return { d, s }; neutro.normalize()
    const dobla = Math.acos(lim(d.dot(a2), -1, 1)), q = new THREE.Quaternion().setFromUnitVectors(d, a2), sa = s.clone().applyQuaternion(q), lat = a2.clone().cross(neutro), giro = Math.atan2(sa.dot(lat), sa.dot(neutro)), palma = d.clone().cross(s), inv = q.clone().invert(), desvio = Math.asin(lim(a2.dot(s), -1, 1))
    MANOS.mide?.push([quien, Math.round(dobla * 57.3), Math.round(desvio * 57.3), Math.round(giro * 57.3)]); if (!MANOS.limita) return { d, s }
    const g2 = lim(giro, -MANOS.giro, MANOS.giro), s2 = neutro.clone().multiplyScalar(Math.cos(g2)).addScaledVector(lat, Math.sin(g2)), n2 = a2.clone().cross(s2), v = d.clone().addScaledVector(a2, -d.dot(a2)); if (v.lengthSq() < 1e-6) return { d: a2.clone(), s: s2 }; v.normalize()
    let x = v.dot(s2) * dobla, y = v.dot(n2) * dobla; x = lim(x, -MANOS.desvio, MANOS.desvio); y = lim(y, -MANOS.dobla, MANOS.dobla); const k = Math.hypot(x, y), w = s2.clone().multiplyScalar(x).addScaledVector(n2, y); if (k < 1e-5) return { d: a2.clone(), s: s2 }
    const d2 = a2.clone().multiplyScalar(Math.cos(k)).addScaledVector(w.normalize(), Math.sin(k)); return { d: d2, s: s2.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(a2, d2)) }
  }
  // P: {pos, giro, cadera:[x,y,z], pecho, cuello, cabeza, D:{en:V, d:V, s:V, codo:V, dedos:[[3]x4], pulgar:[op,ab,c1,c2]}, I, cara:{}}   (todo relativo al cuerpo)
  N.pose = P => {
    G.position.copy(P.pos || V(0, 0, 0)); G.rotation.set(P.voltea?.[0] || 0, P.giro || 0, P.voltea?.[1] || 0, 'YXZ'); H.cadera.position.copy(ini.cadera).add(P.sube || V(0, 0, 0))
    let q = eul(...(P.cadera || [])); mundo('cadera', q.clone()); q.multiply(eul(...(P.pecho || []))); mundo('pecho', q.clone()); const qp = q.clone(); q.multiply(eul(...(P.cuello || []))); mundo('cuello', q.clone()); q.multiply(eul(...(P.cabeza || []))); mundo('cabeza', q.clone())
    G.updateMatrixWorld(true); const loc = n => G.worldToLocal(H[n].getWorldPosition(V(0, 0, 0)))
    if (P.pies) for (const l of 'DI') {   // piernas por destino: {en, giro, codo}
      const R = P.pies[l], h = loc('muslo' + l), r1 = ini['pierna' + l].clone().sub(ini['muslo' + l]), r2 = ini['pie' + l].clone().sub(ini['pierna' + l]), L1 = r1.length(), L2 = r2.length(), to = R.en.clone().sub(h), D = lim(to.length(), .08, L1 + L2 - .001), u = to.normalize(), pole = (R.codo || V(0, 0, 1)).clone(); pole.addScaledVector(u, -pole.dot(u)).normalize()
      const ca = lim((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1), a1 = u.clone().multiplyScalar(ca).addScaledVector(pole, Math.sqrt(1 - ca * ca)), a2 = h.clone().addScaledVector(u, D).sub(h.clone().addScaledVector(a1, L1)).normalize(), F = V(0, 0, 1); mundo('muslo' + l, lleva(r1, F, a1, pole)); mundo('pierna' + l, lleva(r2, F, a2, pole)); mundo('pie' + l, eul(...(R.giro || [0, 0, 0])))
    }
    if (P.pies) G.updateMatrixWorld(true)
    for (const l of 'DI') {
      const lado = l === 'D' ? -1 : 1, A = V(lado * .7, -.714, 0).normalize(), R = P[l], en0 = P.sigue ? R.en.clone().add(P.sube) : R.en.clone()
      const s0 = V(0, 0, 1), n0 = A.clone().cross(s0).multiplyScalar(lado)
      const brazo = en => { const h = loc('brazo' + l), L1 = ini['ante' + l].distanceTo(ini['brazo' + l]), L2 = ini['mano' + l].distanceTo(ini['ante' + l]), to = en.clone().sub(h), D = lim(to.length(), .06, L1 + L2 - .002), u = to.normalize(), pole = (R.codo || V(lado * .5, -1, -.5)).clone(); pole.addScaledVector(u, -pole.dot(u)).normalize()
      const ca = (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), a1 = u.clone().multiplyScalar(ca).addScaledVector(pole, Math.sqrt(1 - ca * ca)), cod = h.clone().addScaledVector(a1, L1), a2 = h.clone().addScaledVector(u, D).sub(cod).normalize(), atras = V(0, 0, -1)
      const pv = pole.clone().addScaledVector(a1, -pole.dot(a1)); mundo('brazo' + l, lleva(A, atras, a1, pv.lengthSq() > 1e-4 ? pv : atras)); const p2 = a1.clone().addScaledVector(a2, -a1.dot(a2)); mundo('ante' + l, lleva(A, atras, a2, p2.lengthSq() > 1e-3 ? p2 : pv))
      const m = natural(a1, a2, R.d, R.s, lado, N.nombre + ' ' + l); mundo('mano' + l, lleva(A, s0, m.d, m.s)) }
      const eje = A.clone().cross(n0).normalize(), td = ini[`d${l}41`].clone().sub(ini[`d${l}40`]).normalize(), te = td.clone().cross(n0.clone().multiplyScalar(.7).addScaledVector(s0, -.7)).normalize()
      const dobla = (i, j, a) => {
        if (i === 4) { const [op, ab, c1, c2] = a; H[`d${l}40`].quaternion.setFromAxisAngle(A, lado * op).multiply(new THREE.Quaternion().setFromAxisAngle(n0, lado * ab)); H[`d${l}41`].quaternion.setFromAxisAngle(te, c1); H[`d${l}42`].quaternion.setFromAxisAngle(te, c2); return }
        const b = H[`d${l}${i}${j}`]; b.quaternion.setFromAxisAngle(eje, a - .10); if (!j && R.abre) b.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(n0, lado * R.abre * (1.5 - i)))
      }
      brazo(en0); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) dobla(i, j, R.dedos[i][j]); dobla(4, 0, R.pulgar || [0, 0, 0, 0])
      const ang = R.dedos.map(d => [...d]), guarda = (i, j, x) => { if (i < 4) ang[i][j] = x; dobla(i, j, x) }, fin = { R: { ...R, en0 }, R0: R, brazo, dobla, ang, en: null }; (N.toca ||= {})[l] = fin; if (N.carga) N.carga[l] = null; G.updateMatrixWorld(true); resuelve(N, l, P, { ...R, en0, fin }, brazo, guarda)
    }
    dibujaCara(P.cara || {}); G.updateMatrixWorld(true)
  }
  const X = x => (x + .165) / .33 * 1024, Y = z => (1.80 - z) / .38 * 1180, K = 3103
  function dibujaCara({ mira = [0, 0], lid = [.18, .18], ceja = [[0, 0], [0, 0]], boca = {}, sudor = 0, pupila = 1 }) {
    cx.clearRect(0, 0, 1024, 1180); cx.lineCap = cx.lineJoin = 'round'
    for (const q of [-1, 1]) { const g = cx.createRadialGradient(X(q * .10), Y(1.515), 0, X(q * .10), Y(1.515), 150); g.addColorStop(0, paleta.rubor || 'rgba(240,90,70,.30)'); g.addColorStop(1, (paleta.rubor || 'rgba(240,90,70,.3)').replace(/[\d.]+\)$/, '0)')); cx.fillStyle = g; cx.fillRect(0, 0, 1024, 1180); cx.fillStyle = '#b9683f'; if (!paleta.sinPecas) for (const [a, b] of [[.060, 1.526], [.078, 1.517], [.097, 1.527]]) { cx.beginPath(); cx.ellipse(X(q * a), Y(b), 13, 11, 0, 0, 7); cx.fill() } }
    ceja.forEach(([al, an], i) => { const q = i ? 1 : -1; cx.save(); cx.translate(X(q * .086), Y(1.728 - (paleta.cejaBaja || 0) + al * (paleta.cejaBaja ? .013 : .03))); cx.scale(q * (paleta.cejaBaja ? .84 : 1), paleta.cejaBaja ? .9 : 1); cx.rotate(an); cx.beginPath(); cx.moveTo(-165, 22); cx.quadraticCurveTo(-60, -44, 80, -34); cx.quadraticCurveTo(140, -24, 172, 22); cx.quadraticCurveTo(110, 4, 60, 8); cx.quadraticCurveTo(-60, 14, -150, 58); cx.closePath(); cx.fillStyle = paleta.ceja || '#3f2214'; cx.fill(); cx.lineWidth = 9; cx.strokeStyle = TIN; cx.stroke(); cx.restore() })
    const { abre = 0, ancho = 1, risa = .5, lado = .4 } = boca, bx = X(.006), by = Y(1.480 + (paleta.bocaAlta || 0) + (paleta.bocaAlta ? .085 : 0) * Math.max(0, abre - .4)), w = 150 * ancho, c = risa * 46; cx.lineWidth = 13; cx.strokeStyle = TIN
    const yi = by - c * (1 - lado) , yd = by - c * (1 + lado)
    if (abre < .06) { cx.beginPath(); cx.moveTo(bx - w, yi); cx.quadraticCurveTo(bx, by + c * .9, bx + w, yd); cx.stroke(); cx.lineWidth = 9; cx.beginPath(); cx.moveTo(bx + w - 10, yd - 22); cx.quadraticCurveTo(bx + w + 20, yd - 2, bx + w + 8, yd + 22); cx.stroke() }
    else if (boca.aprieta) { const h = 34 + 95 * abre, d = 26; const f = () => { cx.beginPath(); cx.moveTo(bx - w * .86, by - h * .35); cx.quadraticCurveTo(bx, by - h * .75 - d, bx + w * .86, by - h * .35); cx.bezierCurveTo(bx + w * 1.18, by + h * .2, bx + w * 1.12, by + h + d, bx + w * .84, by + h * .95); cx.quadraticCurveTo(bx, by + h * .55 - d * .4, bx - w * .84, by + h * .95); cx.bezierCurveTo(bx - w * 1.12, by + h + d, bx - w * 1.18, by + h * .2, bx - w * .86, by - h * .35); cx.closePath() }; f(); cx.lineWidth = 30; cx.stroke(); cx.fillStyle = '#fffdf6'; cx.fill(); cx.save(); f(); cx.clip(); cx.lineWidth = 9; cx.beginPath(); cx.moveTo(bx - w * 1.3, by + h * .42); cx.quadraticCurveTo(bx, by - h * .12, bx + w * 1.3, by + h * .42); for (let k = -3; k <= 3; k++) { cx.moveTo(bx + k * w * .27, by - h * 1.3); cx.lineTo(bx + k * w * .30, by + h * 1.4) } cx.stroke(); cx.restore() }   // dientes apretados: boca: { aprieta: 1, abre, ancho }
    else { const h = 30 + 150 * abre * (paleta.bocaAlta && abre > .4 ? 1 + (abre - .4) : 1); cx.beginPath(); cx.moveTo(bx - w, yi); cx.quadraticCurveTo(bx, by + c * .5 - 24 * abre, bx + w, yd); cx.bezierCurveTo(bx + w * .95, by + h * .95, bx - w * .95, by + h * .95, bx - w, yi); cx.closePath(); cx.fillStyle = '#5c0f22'; cx.fill(); cx.lineWidth = 24; cx.stroke(); cx.lineWidth = 13; cx.save(); cx.clip(); cx.fillStyle = '#fffaf2'; cx.beginPath(); cx.rect(bx - w * .8, by - c * 1.4 - 60, w * 1.6, 62 + c * .75 + 20 * abre); cx.fill(); cx.fillStyle = '#ff6f7d'; cx.beginPath(); cx.ellipse(bx + 8, by + h * .82, w * .62, h * .34, 0, 0, 7); cx.fill(); cx.restore() }
    cx.lineWidth = 7; cx.beginPath(); cx.moveTo(bx - 40, by + 64 + 122 * abre); cx.quadraticCurveTo(bx + 4, by + 74 + 122 * abre, bx + 46, by + 62 + 122 * abre); cx.globalAlpha = .6; cx.stroke(); cx.globalAlpha = 1
    if (sudor) { cx.globalAlpha = sudor; cx.fillStyle = '#9fe3ff'; cx.lineWidth = 7; const sx = X(-.135), sy = Y(1.70) + 40 * sudor; cx.beginPath(); cx.moveTo(sx, sy - 50); cx.quadraticCurveTo(sx + 38, sy + 10, sx, sy + 26); cx.quadraticCurveTo(sx - 38, sy + 10, sx, sy - 50); cx.fill(); cx.stroke(); cx.globalAlpha = 1 }
    tc.needsUpdate = true
    ojos.forEach(({ q, x, t }, i) => {
      x.fillStyle = '#fbfaff'; x.fillRect(0, 0, 512, 512); x.lineCap = 'round'; const ix = 256 + mira[0] * 82 - q * 14, iy = 262 - mira[1] * 82, s = x.createLinearGradient(0, 0, 0, 250); s.addColorStop(0, 'rgba(110,90,170,.65)'); s.addColorStop(1, 'rgba(110,90,170,0)'); x.fillStyle = s; x.fillRect(0, 0, 512, 512)
      if (DIB.si) { const px = 256 + mira[0] * 118 - q * 34, py = 268 - mira[1] * 118; x.fillStyle = '#ffffff'; x.fillRect(0, 0, 512, 512); x.fillStyle = s; x.fillRect(0, 0, 512, 512); const ir = (i && paleta.iris2) || paleta.iris || ['#d9893c', '#8a4a1e', '#4a220f'], R = 84 * (.45 + .55 * pupila), g = x.createLinearGradient(0, py - R, 0, py + R); g.addColorStop(0, ir[2]); g.addColorStop(.55, ir[1]); g.addColorStop(1, ir[0]); x.fillStyle = g; x.beginPath(); x.ellipse(px, py, R, R * 1.1, 0, 0, 7); x.fill(); x.lineWidth = 12; x.strokeStyle = TIN; x.stroke(); x.fillStyle = '#0d0716'; x.beginPath(); x.ellipse(px, py, 50 * pupila, 57 * pupila, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(px - R * .34, py - R * .42, R * .32, R * .36, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(px + R * .40, py + R * .44, R * .14, R * .16, 0, 0, 7); x.fill() } else {
      let g = x.createRadialGradient(ix, iy + 34, 10, ix, iy, 122); const ir = (i && paleta.iris2) || paleta.iris || ['#d9893c', '#8a4a1e', '#4a220f']; g.addColorStop(0, ir[0]); g.addColorStop(.6, ir[1]); g.addColorStop(1, ir[2]); x.fillStyle = g; x.beginPath(); x.ellipse(ix, iy, 112, 122, 0, 0, 7); x.fill(); x.lineWidth = 11; x.strokeStyle = TIN; x.stroke(); x.fillStyle = '#120816'; x.beginPath(); x.ellipse(ix, iy, 60 * pupila, 68 * pupila, 0, 0, 7); x.fill()
      x.fillStyle = '#fff'; x.beginPath(); x.ellipse(ix - 40, iy - 48, 34, 38, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(ix + 42, iy + 52, 15, 17, 0, 0, 7); x.fill() }
      if (lid[i] > .85) { x.fillStyle = paleta.cabeza; x.fillRect(0, 0, 512, 512); x.lineWidth = 24; x.beginPath(); x.moveTo(60, 300); x.quadraticCurveTo(256, 300 + (paleta.feliz ? -90 : 90), 452, 300); x.stroke(); t.needsUpdate = true; return }
      const l = lid[i], yl = 20 + l * 470, a = q * 26 * (1 - l); x.fillStyle = paleta.cabeza; x.beginPath(); x.moveTo(-9, -9); x.lineTo(521, -9); x.lineTo(521, yl + a + 60 * (1 - l)); x.quadraticCurveTo(256, yl - 46 * (1 - 2 * l), -9, yl - a + 60 * (1 - l)); x.closePath(); x.fill(); x.lineWidth = 26; x.beginPath(); x.moveTo(-9, yl - a + 60 * (1 - l)); x.quadraticCurveTo(256, yl - 46 * (1 - 2 * l), 521, yl + a + 60 * (1 - l)); x.stroke()
      if (paleta.pest) { x.lineWidth = 20; const e = q > 0 ? 1 : -1; for (const k of [0, 1, 2]) { x.beginPath(); x.moveTo(256 + e * (130 + k * 40), yl - 10 + k * 26); x.lineTo(256 + e * (168 + k * 46), yl - 62 + k * 34); x.stroke() } }
      x.fillStyle = paleta.cabeza; x.beginPath(); x.moveTo(-9, 521); x.lineTo(-9, 462); x.quadraticCurveTo(256, 512 - 40 * l, 521, 462); x.lineTo(521, 521); x.fill(); x.lineWidth = 9; x.beginPath(); x.moveTo(20, 455); x.quadraticCurveTo(256, 508 - 40 * l, 492, 455); x.stroke(); t.needsUpdate = true
    })
  }
  return N
}

export function estudio(W, H, muestras = 4) {
  const r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, alpha: false }); r.setSize(W, H); r.setPixelRatio(1); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.autoClear = false; document.body.style.margin = 0; document.body.append(r.domElement)
  const rt = (w, h, s, d) => { const t = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: s, depthBuffer: !!d }); if (d) t.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); return t }
  const w2 = W >> 1, h2 = H >> 1, R = { fA: rt(W, H, muestras, 1), fB: rt(w2, h2, muestras, 1), pj: rt(W, H, muestras, 1), bf: rt(w2, h2, 0), bp: rt(W, H, 0), b1: rt(W >> 2, H >> 2, 0), b2: rt(W >> 2, H >> 2, 0) }
  const vacio = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, W / H, .05, 400), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), eq = new THREE.Scene(), co = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); q.frustumCulled = false; eq.add(q)
  const fs = (u, f) => new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 u;\n' + f }), pinta = (m, d) => { q.material = m; r.setRenderTarget(d); r.render(eq, co) }
  const des = fs({ t: { value: null }, d: { value: null }, foco: { value: 3 }, ap: { value: 0 }, px: { value: null }, mx: { value: 20 }, n: { value: 40 } }, `uniform sampler2D t, d; uniform float foco, ap, mx, n; uniform vec2 px;
    float coc(vec2 p){ float z = texture2D(d, p).r; z = .05 * 400. / (400. - z * (400. - .05)); return min(mx, abs(1. / foco - 1. / z) * ap); }
    void main(){ float c0 = coc(u); vec4 s = texture2D(t, u); float w = 1.; float an = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453) * .6; for (float i = 1.; i < n; i++) { float rr = sqrt(i / n) * mx, th = i * 2.39996 + an; vec2 p = u + vec2(cos(th), sin(th)) * rr * px; float c = coc(p); vec4 x = texture2D(t, p); float k = smoothstep(rr - 1., rr + 1., max(c, min(c0, c + 2.))) / (1. + c * c * .02); k *= 1. + 1.6 * smoothstep(.9, 2.2, max(x.r, max(x.g, x.b))); s += x * k; w += k; } gl_FragColor = s / w; }`)
  const bri = fs({ f: { value: null }, p: { value: null } }, `uniform sampler2D f, p; void main(){ vec4 a = texture2D(p, u); vec3 c = texture2D(f, u).rgb * (1. - a.a) + a.rgb; gl_FragColor = vec4(max(c - .82, 0.) * 1.3 + c * .06, 1.); }`), dif = fs({ t: { value: null }, d: { value: null } }, `uniform sampler2D t; uniform vec2 d; void main(){ vec3 s = vec3(0.); float w = 0.; for (float i = -9.; i <= 9.; i++) { float k = exp(-i * i / 34.); s += texture2D(t, u + d * i).rgb * k; w += k; } gl_FragColor = vec4(s / w, 1.); }`)
  const fin = fs({ f: { value: null }, p: { value: null }, b: { value: null }, uN: { value: 0 }, fl: { value: 0 }, gr: { value: 0 }, os: { value: 0 }, uA: { value: W / H } }, `uniform sampler2D f, p, b; uniform float uN, fl, uA, gr, os; vec3 sr(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c)); }
    void main(){ vec4 a = texture2D(p, u); vec3 c = texture2D(f, u).rgb; c = mix(c, dot(min(c, vec3(1.3)), vec3(.3,.6,.1)) * vec3(.62,.86,1.22) * .92, gr); c *= 1. - os; c = c * (1. - a.a) + a.rgb; vec3 bl = texture2D(b, u).rgb; c += ${DIB.si ? '.85' : '1.'} * mix(bl * 1.05, dot(bl, vec3(.3,.6,.1)) * vec3(.8,.9,1.1) * .42, gr); c = c / (1. + max(max(c.r, max(c.g, c.b)) - .8, 0.) * .75); float l = dot(c, vec3(.3,.6,.1)); c = mix(vec3(l), c, ${DIB.si ? '1.12' : '1.02'}); c += (1. - smoothstep(0., .35, l)) * vec3(.012, .002, .030);
      vec2 v = (u - .5) * vec2(uA / 1.78, 1.); c *= 1. - ${DIB.si ? '.55' : '.85'} * smoothstep(.12, .62, dot(v, v)); c = sr(c); c += (fract(sin(dot(gl_FragCoord.xy + uN, vec2(12.9898,78.233))) * 43758.5453) - .5) * ${DIB.si ? '.003' : '.016'}; gl_FragColor = vec4(mix(c, vec3(.85,1.,1.), fl), 1.); }`)
  return {
    r, cam, W, H,
    dibuja(mundo, actores, { foco = 3, ap = 0, flash = 0, n = 0, gris = 0, osc = 0, sombras = [] }) {   // ap: fuerza del desenfoque en px a 1080
      const k = Math.min(W, H) / 1080, borroso = ap * k * Math.abs(1 / foco - 1 / 14) > 3.2, F = borroso ? R.fB : R.fA; cam.updateMatrixWorld()
      r.setRenderTarget(F); r.setClearColor('#2a1440', 1); r.clear()
      // sombras: grupos de "actores" que tambien dan sombra en el mundo, sin pintarse en el
      const ms = new Map(), pon = v => ms.forEach((o, m) => { m.colorWrite = v && o[0]; m.depthWrite = v && o[1] }); if (actores) for (const g of sombras) { g.traverse(o => o.material && ms.set(o.material, [o.material.colorWrite, o.material.depthWrite])); mundo.add(g) } pon(false)
      r.render(mundo, cam); pon(true); if (actores) for (const g of sombras) actores.add(g); let f = F.texture
      const D = (T, S, esc, mx, nn) => { const x = des.uniforms; x.t.value = T.texture; x.d.value = T.depthTexture; x.foco.value = foco; x.ap.value = ap * k * esc; x.px.value = new THREE.Vector2(1 / T.width, 1 / T.height); x.mx.value = mx; x.n.value = nn; pinta(des, S); return S.texture }
      if (borroso) f = D(F, R.bf, .5, Math.min(20 * k, ap * k * .5 * Math.max(1 / foco, .02) + 1), 56); else if (ap > 0) f = D(F, R.bf, .5, 4, 20)
      r.setRenderTarget(R.pj); r.setClearColor(0, 0); r.clear(); let p = R.pj.texture; r.render(actores || vacio, cam); if (actores) { if (ap > 40) p = D(R.pj, R.bp, 1, Math.min(26 * k, ap * k * .28), 34) }
      bri.uniforms.f.value = f; bri.uniforms.p.value = p; pinta(bri, R.b1); for (const e of [1, 2.2]) { dif.uniforms.t.value = R.b1.texture; dif.uniforms.d.value = new THREE.Vector2(e * 4 / W, 0); pinta(dif, R.b2); dif.uniforms.t.value = R.b2.texture; dif.uniforms.d.value = new THREE.Vector2(0, e * 4 / H); pinta(dif, R.b1) }
      Object.assign(fin.uniforms.f, { value: f }); fin.uniforms.p.value = p; fin.uniforms.b.value = R.b1.texture; fin.uniforms.uN.value = n % 97; fin.uniforms.fl.value = flash; fin.uniforms.gr.value = gris; fin.uniforms.os.value = osc; pinta(fin, null)
    }
  }
}
