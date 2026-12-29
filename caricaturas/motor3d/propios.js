// PERSONAJES PROPIOS (colores, cara y accesorios). La forma va en propios.py con el mismo nombre.
// alto: estatura (Brote = 1).  tono(color, {...}): paleta.  hojas y extra: color de los adornos esculpidos.  iris: [claro, medio, oscuro] (iris2: el otro ojo distinto)
// ojos: [derecho, izquierdo] tamano de cada ojo (1 normal, hasta 1.25).  lustre: brillo de 0 a 1.  cara: parpados y cejas en reposo.  extra(N): accesorios con pon(N, hueso, geometria, material, [x, y, z])
// OJO: en propios.js el eje cambia: x igual, y = alto, z = frente (+).
// Ejemplo:
//   orejon: { alto: 1, p: tono('#ff7a3c', { extra: '#ffd23c', zapato: '#3c5cff', una: '#ffe0c8', ceja: '#6a2408', iris: ['#c8f8ff', '#2aa0d8', '#0c3a6a'], rubor: 'rgba(255,80,120,.5)' }), cara: { lid: [.2, .1], ceja: [[0, -.1], [.8, .1]] } },
// animo: que un adorno cambie de color con la emocion de la pose:  extra: N => animo(N, 'hojas', { susto: '#7fe9ff', enojo: '#ff3b30' }, '#d8ff3e')
import { C, DIB } from './motor3d.js'
export const animo = (N, malla, colores, base) => { const m = N.mallas[malla].material, z = N.pose; m.emissive = C(base); m.emissiveIntensity = .5; N.pose = P => { z(P); m.color.set(colores[P.ex] || base); m.emissive.copy(m.color) } }
// ---- ropa pintada en el sombreador (estilo de dibujo): h = alto, x = lado, z = frente, todo en la pose de reposo;  u = distancia a lo largo del brazo
const TI = 'vec3(.0085,.0040,.0194)', rgb = c => { const k = C(c); return `vec3(${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)})` }
const BASE = g => `float h = vR.y, x = abs(vR.x), z = vR.z, hx = ${(.042 * g).toFixed(4)}; vec2 qa = vec2(x - hx, h - .985); float u = dot(qa, vec2(.70, -.714)), per = dot(qa, vec2(.714, .70)); bool arm = u > .13 && per > -.075;
  #define RAYA(d, g) c = mix(c, ${TI}, 1. - smoothstep(g, g + .0022, abs(d)))
`
export const zonaSudadera = (col, pant, piel, g) => `{ ${BASE(g)} vec3 c = diffuseColor.rgb; vec3 S = ${rgb(col)}, O = S * vec3(.72,.66,.70);
  if (arm) { c = u > .425 ? O : S; RAYA(u - .425, .0022); }
  else if (h > .640) { c = h < .682 ? O : S; RAYA(h - .682, .0022);
    if (z > 0.) { float b = abs(x - mix(.052, .080, smoothstep(.80, .715, h))); if (h > .705 && h < .800) RAYA(b, .0020); if (x < .054) RAYA(h - .800, .0020); if (x < .082) RAYA(h - .705, .0014);
      float co = abs(x - .030 - .010 * sin(h * 40.)); if (h > .885 && h < 1.01 && co < .0085) { c = co < .0052 ? vec3(.92) : ${TI}; } if (h > .870 && h <= .892 && abs(x - .032) < .010) c = ${TI}; }
    if (h > .985 && h < .994) c = ${TI}; if (h > 1.045 && length(vec2(vR.x, z)) < .074) c = O * .5; }
  else { c = ${rgb(pant)}; RAYA(h - .640, .003); if (h < .165) c = ${rgb(pant)} * 1.7; RAYA(h - .165, .002); }
  diffuseColor.rgb = c; }`
// traje de pollo sin capucha: plumas en escamas, panza clara y patas rayadas
export const zonaPollo = (col, pant, piel, g) => `{ ${BASE(g)} vec3 c = diffuseColor.rgb; vec3 S = ${rgb(col)}, O = S * vec3(1.,.72,.55);
  if (arm) { float e = .425 + .020 * abs(sin(vR.z * 60. + per * 60.)); c = S; float p = fract(u * 9.); if (u < .40 && u > .16) RAYA((p - .5 + .25 * abs(sin(per * 45.))) * .11, .0008); if (u > e) c = ${rgb(piel)}; RAYA(u - e, .0024); }
  else if (h > .640) { c = S; vec2 q = vec2(vR.x * 11., h * 11.); q.x += floor(q.y) * .5; vec2 f = fract(q) - vec2(.5, 1.); float r = length(f * vec2(1., .9)); bool panza = z > 0. && length(vec2(x / .098, (h - .815) / .150)) < 1.; if (panza) c = vec3(1.,.93,.74); else { c = mix(S, O, smoothstep(.36, .50, r) * .22); RAYA((r - .52) * .09, .0006); }
    if (z > 0.) RAYA((length(vec2(x / .098, (h - .815) / .150)) - 1.) * .10, .0024); if (h > 1.045 && length(vec2(vR.x, z)) < .074) c = O * .5; }
  else { c = ${rgb(pant)}; if (h < .50 && fract(h * 16.) < .16) c = c * .62; RAYA(h - .640, .003); }
  diffuseColor.rgb = c; }`
export const zonaDelantal = (ves, del, piel, g, pant) => `{ ${BASE(g)} vec3 c = diffuseColor.rgb; vec3 S = ${rgb(ves)}, O = S * .66, W = ${rgb(del)};
  if (arm) { if (u < .235) { c = u > .212 ? O : S; } RAYA(u - .235, .0024); }
  else if (h > .528 && h < 1.03) { c = h < .565 ? O : S; RAYA(h - .565, .002);
    vec2 pt = fract(vec2(vR.x * 15. + floor(h * 15.) * .5, h * 15.)) - .5; if (length(pt) < .15 && h > .57) c = vec3(1.,.86,.90);
    if (z > .0) { float an = h > .79 ? .058 : mix(.080, .118, smoothstep(.79, .60, h)); if (x < an && h > .585 && h < .935) { c = W; if (h > .64 && h < .725 && x < .058) { c = W * vec3(1.,.86,.80); RAYA(x - .058, .002); RAYA(h - .64, .002); RAYA(h - .725, .002); } } if (h > .583 && h < .935) RAYA(x - an, .0022); if (x < an) { RAYA(h - .585, .0022); RAYA(h - .935, .0022); } if (h > .935 && abs(x - .048) < .010) c = W; }
    if (h > .775 && h < .803 && (x > .055 || z < 0.)) { c = W; } if (x > .055 || z < 0.) { RAYA(h - .775, .002); RAYA(h - .803, .002); } }
  else if (h <= .528) { ${pant ? `c = ${rgb(pant)};` : ''} RAYA(h - .526, .003); }
  diffuseColor.rgb = c; }`
// playera o camisa: { corta, largo: sin short (h de la orilla del pantalon), raya, cor: corbata, bot: botones, num, puno, bata }
export const zonaCamisa = (col, pant, piel, g, o = {}) => `{ ${BASE(g)} vec3 c = diffuseColor.rgb; vec3 S = ${rgb(col)}, O = S * vec3(.70,.66,.72);
  if (arm) { ${o.larga ? 'c = u > .405 ? O : S; RAYA(u - .405, .002);' : 'if (u < .245) c = u > .222 ? O : S; RAYA(u - .245, .0024);'} ${o.franja ? `if (abs(u - .19) < .012) c = ${rgb(o.franja)};` : ''} }
  else if (h > ${o.bata ? '.50' : '.640'}) { c = S; ${o.raya ? `if (fract(h * 11.) < .42) c = ${rgb(o.raya)};` : ''} ${o.banda ? `if (abs(h - .86) < .035) c = ${rgb(o.banda)}; RAYA(h - .825, .0014); RAYA(h - .895, .0014);` : ''}
    if (z > 0.) { ${o.cor ? `float t = h > .955 ? .017 : mix(.026, .012, smoothstep(.72, .95, h)); if (x < t && h > .70 && h < .992) c = ${rgb(o.cor)}; if (h > .70 && h < .992) RAYA(x - t, .0016);` : ''} ${o.bot ? 'if (x < .0055 && h > .66) c = O; if (abs(fract(h * 13.) - .5) < .11 && x < .011) c = vec3(.95);' : ''} ${o.bata ? `if (x < .030 + .05 * smoothstep(.80, .99, h)) { c = ${rgb(o.bata)}; } RAYA(x - .030 - .05 * smoothstep(.80, .99, h), .002);` : ''} ${o.placa ? 'if (length(vec2(vR.x - .062, (h - .90) * .85)) < .020) c = vec3(1.,.72,.10);' : ''} }
    if (h > .990) c = O; RAYA(h - .990, .0022); if (h > 1.03) c = ${rgb(piel)}; RAYA(h - 1.03, .002); ${o.bata ? 'RAYA(h - .50, .003);' : ''} }
  else { c = ${rgb(pant)}; ${o.cinto ? `if (h > .615) c = ${rgb(o.cinto)}; RAYA(h - .615, .002); if (z > 0. && x < .020 && h > .617) c = vec3(1.,.72,.10);` : ''} RAYA(h - .640, .003); ${o.short ? `if (h < .40) c = ${rgb(piel)}; RAYA(h - .40, .003); if (h < .23) c = ${rgb(o.short)}; RAYA(h - .23, .002);` : ''} }
  diffuseColor.rgb = c; }`
// en calzones (bata: ademas la bata de hospital, abierta por atras).  La falda de la bata va en extra
export const zonaCalzon = (piel, bata) => `{ float h = vR.y, x = abs(vR.x), z = vR.z; vec3 c = diffuseColor.rgb; bool brazo = x > .16 && h > .70; float lb = length(vec2(x - .10, h - .985));
  if (!brazo && h < .665 && h > .455) { c = vec3(1.,.97,.94); vec2 q = vec2(vR.x * 16. + (z > 0. ? 0. : .5), h * 16.); vec2 f = fract(q + vec2(floor(q.y) * .5, 0.)) - .5; f.y -= .06; float a = abs(f.x); if (f.y < .20 - a * .1 && f.y > a * 1.15 - .24 && length(vec2(a - .11, f.y - .06)) < .20) c = vec3(.95,.12,.22); if (h > .640) c = vec3(.95,.12,.22); RAYA(h - .640, .002); }
  RAYA(h - .665, .0025); if (!brazo) RAYA(h - .455, .0025);
  ${bata ? `vec3 S = vec3(.42,.78,.92); vec2 pt = fract(vec2(vR.x * 15. + floor(h * 15.) * .5, h * 15.)) - .5; bool atras = z < 0. && x < .062; if (!atras && h < 1.02 && ((h > .60 && lb < .20) || (!brazo && h > .60))) { c = length(pt) < .16 ? vec3(1.) : S; } if (z < 0. && h > .60 && h < 1.02) RAYA(x - .062, .003); if (lb < .21) RAYA(lb - .20, .003); if (!atras) RAYA(h - 1.02, .003);` : ''}
  diffuseColor.rgb = c; }`.replace('{ float h', `{ \n  #ifndef RAYA\n  #define RAYA(d, g) c = mix(c, ${TI}, 1. - smoothstep(g, g + .0022, abs(d)))\n  #endif\n  float h`)
export const NARANJA = '#ff7a1a'
export const propios = ({ THREE, V, C, toon, borde, tono, pon, lentes, bufanda, mono }) => ({
  brote2: { dibujo: 1, molde: 'brote2', alto: 1, p: tono('#3fd957', { hojas: '#a6ee35', zapato: '#ffffff', suela: '#ff7a1a', musculo: 1, ceja: '#0f4a24', cejaBaja: .010, linea: .0050, zona: { cuerpo: zonaSudadera(NARANJA, '#2c2f52', '#3fd957', 1.42) } }), cara: { lid: [.30, .30], ceja: [[.1, 0], [.1, 0]] } },
  pollo: { dibujo: 1, molde: 'brote2', alto: 1, p: tono('#3fd957', { hojas: '#a6ee35', zapato: '#ff8a1a', suela: '#c85a10', ceja: '#0f4a24', cejaBaja: .010, linea: .0050, zona: { cuerpo: DIB.lisa ? zonaPollo('#ffd92e', '#ff9a1a', '#3fd957', 1.42) : zonaSudadera('#ffd42a', '#ffb81a', '#3fd957', 1.42) } }), cara: { lid: [.25, .25], ceja: [[.1, 0], [.1, 0]] }, extra: N => {   // Brote en botarga de pollo
    if (DIB.lisa) { N.cola = new THREE.Group(); [['#ff3b4a', -.34, .20], ['#ff8a1a', 0, .25], ['#ffd42a', .34, .20]].forEach(([c, a, l]) => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), toon(c)); o.scale.set(.050, l * .62, .030); o.position.set(Math.sin(a) * l * .55, Math.cos(a) * l * .55, 0); o.rotation.z = -a; o.castShadow = true; borde(o, .10); N.cola.add(o) }); N.pega(N.cola, 'cadera', V(0, .665, -.115)); N.cola.rotation.x = -.75; return }
    const y = toon('#ffd42a', { side: 2 }), r = toon('#ff3b4a', { lustre: .5 }), o = toon('#ff8a1a', { lustre: .5 }), G = new THREE.SphereGeometry(.335, 44, 30, 0, 6.2832, 0, 2.35), P = G.attributes.position, I = G.index.array, s = []; for (let i = 0; i < I.length; i += 3) { const z = (P.getZ(I[i]) + P.getZ(I[i + 1]) + P.getZ(I[i + 2])) / 3, v = (P.getY(I[i]) + P.getY(I[i + 1]) + P.getY(I[i + 2])) / 3; if (!(z > .06 && v < .205)) s.push(I[i], I[i + 1], I[i + 2]) } G.setIndex(s); pon(N, 'cabeza', G, y, [0, 1.325, -.012], .006)
    for (const [z, k] of [[.13, .055], [.03, .075], [-.08, .06]]) pon(N, 'cabeza', new THREE.SphereGeometry(k, 20, 14), r, [0, 1.655 + k * .4 - Math.abs(z) * .25, z], .005).scale.x = .55
    const b = pon(N, 'cabeza', new THREE.ConeGeometry(.062, .15, 20), o, [0, 1.565, .335], .005); b.rotation.x = 1.75; for (const q of [-1, 1]) { pon(N, 'cabeza', new THREE.SphereGeometry(.040, 18, 14), toon('#ffffff'), [q * .095, 1.600, .255], .004); pon(N, 'cabeza', new THREE.SphereGeometry(.018, 12, 10), toon('#170d26'), [q * .098, 1.606, .290], 0) } } },
  calzon: { dibujo: 1, molde: 'brote', alto: 1, p: tono('#3fd957', { hojas: '#a6ee35', zapato: '#ffffff', suela: '#ff7a1a', ceja: '#0f4a24', cejaBaja: .010, linea: .0050, zona: { cuerpo: zonaCalzon('#3fd957') } }), cara: { lid: [.30, .30], ceja: [[.1, 0], [.1, 0]] } },
  bata: { dibujo: 1, molde: 'brote', alto: 1, p: tono('#3fd957', { hojas: '#a6ee35', zapato: '#ffffff', suela: '#5ac8c0', ceja: '#0f4a24', cejaBaja: .010, linea: .0050, zona: { cuerpo: zonaCalzon('#3fd957', 1) } }), cara: { lid: [.30, .30], ceja: [[.1, 0], [.1, 0]] }, extra: N => { const a = 1.15, m = pon(N, 'cadera', new THREE.CylinderGeometry(.125, .215, .34, 36, 1, true, Math.PI + a / 2, 2 * Math.PI - a), toon('#6bc7eb', { side: 2 }), [0, .50, 0], .005); m.scale.z = .92 } },
  mama: { dibujo: 1, alto: 1.12, p: tono('#7fdc6a', { hojas: '#6b3a24', zapato: '#ff5fa8', suela: '#c83a80', una: '#ff4d6d', ceja: '#4a2414', cejaBaja: .010, linea: .0050, pest: 1, rubor: 'rgba(255,110,120,.50)', zona: { cuerpo: zonaDelantal('#8a3fd0', '#fff2dc', '#7fdc6a', 1.35) } }), cara: { lid: [.22, .22], ceja: [[.2, -.05], [.2, -.05]] }, extra: N => { const m = toon('#ff4d8d'), y = toon('#ffd42a'); for (let i = 0; i < 5; i++) { const a = i * 1.2566; pon(N, 'cabeza', new THREE.SphereGeometry(.034, 18, 12), m, [.200 + .036 * Math.cos(a), 1.560 + .036 * Math.sin(a), .165], .0035).scale.z = .5 } pon(N, 'cabeza', new THREE.SphereGeometry(.024, 16, 12), y, [.200, 1.560, .180], .003) } },
  // ---- gente de la vida diaria (molde: nino, nina, senora, senor)
  ...GENTE(tono, { THREE, V, toon, pon, lentes }),
})
const CAFE = ['#d9a060', '#8a4a1e', '#3a1a0c'], AZUL = ['#a8e4ff', '#2f8ad8', '#12386e'], VERDE = ['#b8f0a0', '#3a9a4a', '#0c4a20']
function GENTE(tono, { THREE, V, toon, pon, lentes }) {
  const h = (molde, piel, pelo, zona, o = {}) => ({ dibujo: 1, molde, alto: o.alto || 1, p: tono(piel, { hojas: pelo, una: '#ffe9d8', ceja: o.ceja || pelo, cejaBaja: .010, linea: .0050, iris: o.iris || CAFE, rubor: 'rgba(255,110,90,.42)', zapato: o.zap || '#ffffff', suela: o.suela || '#3a3358', pest: o.pest, lustre: { hojas: .55, cabeza: .30, zapato: .4 }, zona: { cuerpo: zona(piel) } }), cara: { lid: o.lid || [.28, .28], ceja: [[.1, 0], [.1, 0]] }, extra: o.extra })
  const cam = (c, p, o, g = 1.42) => piel => zonaCamisa(c, p, piel, g, o), K = V(0, 1.31, 0)
  const bigote = c => N => { for (const q of [-1, 1]) { const o = pon(N, 'cabeza', new THREE.CapsuleGeometry(.021, .075, 6, 14), toon(c), [q * .047, 1.222, .262], .004); o.rotation.z = Math.PI / 2 - q * .38; o.scale.z = .6 } }
  const gorra = (c, v) => N => { const m = toon(c, { side: 2 }), g = pon(N, 'cabeza', new THREE.SphereGeometry(.306, 36, 16, 0, 6.3, 0, 1.12), m, [0, 1.352, -.01], .006); g.rotation.x = -.10; const w = pon(N, 'cabeza', new THREE.CylinderGeometry(.21, .21, .020, 32, 1, false, -1.35, 2.7), toon(v), [0, 1.492, .165], .005); w.rotation.x = .16; pon(N, 'cabeza', new THREE.SphereGeometry(.036, 18, 12), toon('#ffcf2e', { lustre: .8 }), [0, 1.555, .235], .004).scale.z = .4 }
  return {
    lalo: h('nino', '#e8a874', '#2a1a1e', cam('#ffd42a', '#3a5ad0', { banda: '#ff4d4d' }), { alto: .98 }),
    ana: h('nina', '#f6c49c', '#8a3f22', cam('#ff6fae', '#4a3a9a', { raya: '#ffd0e4' }), { alto: .96, pest: 1, iris: VERDE, zap: '#ffd42a' }),
    memo: h('nino', '#a8683e', '#1a1218', cam('#38b6ff', '#2f3252', { raya: '#ffffff' }), { alto: .90, zap: '#ff4d4d' }),
    sofi: h('nina', '#c98250', '#1f1520', cam('#46d07a', '#2f3252', {}), { alto: 1.0, pest: 1, zap: '#a05cff', extra: N => lentes(N, '#ff4d6d') }),
    fut: h('nino', '#d6905c', '#5a3018', cam('#ffffff', '#e8263a', { banda: '#e8263a', short: '#ffffff' }), { alto: 1.04, zap: '#2a2540' }),
    profe: h('senor', '#eebb94', '#8a8fa8', cam('#7fc4b8', '#5a4634', { larga: 1, cor: '#c8283a', cinto: '#3a2418' }, 1.40), { alto: 1.14, zap: '#4a2c1c', extra: N => { lentes(N, '#2a2140') } }),
    poli: h('senor', '#c98a58', '#2a1a18', cam('#3a6ae0', '#24305e', { larga: 1, bot: 1, placa: 1, cinto: '#1c1830' }, 1.40), { alto: 1.16, zap: '#1f1a30', extra: N => { bigote('#2a1a18')(N); gorra('#24305e', '#15182e')(N) } }),
    chuy: h('senor', '#dba070', '#3a2418', piel => zonaDelantal('#ff9a3a', '#ffffff', piel, 1.40, '#3a5a9a'), { alto: 1.10, zap: '#4a2c1c', extra: bigote('#3a2418') }),
    doc: h('mama', '#f2c4a0', '#3a2a4a', cam('#ffffff', '#5ac8c0', { larga: 1, bata: '#5ac8c0' }, 1.35), { alto: 1.12, pest: 1, zap: '#ffffff', iris: AZUL }),
    vecina: h('mama', '#d8965e', '#b84a24', piel => zonaDelantal('#ff5f7a', '#ffe28a', piel, 1.35), { alto: 1.08, pest: 1, zap: '#38b6ff' }),
  }
}
