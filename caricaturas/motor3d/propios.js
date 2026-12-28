// PERSONAJES PROPIOS (colores, cara y accesorios). La forma va en propios.py con el mismo nombre.
// alto: estatura (Brote = 1).  tono(color, {...}): paleta.  hojas y extra: color de los adornos esculpidos.  iris: [claro, medio, oscuro] (iris2: el otro ojo distinto)
// ojos: [derecho, izquierdo] tamano de cada ojo (1 normal, hasta 1.25).  lustre: brillo de 0 a 1.  cara: parpados y cejas en reposo.  extra(N): accesorios con pon(N, hueso, geometria, material, [x, y, z])
// OJO: en propios.js el eje cambia: x igual, y = alto, z = frente (+).
// Ejemplo:
//   orejon: { alto: 1, p: tono('#ff7a3c', { extra: '#ffd23c', zapato: '#3c5cff', una: '#ffe0c8', ceja: '#6a2408', iris: ['#c8f8ff', '#2aa0d8', '#0c3a6a'], rubor: 'rgba(255,80,120,.5)' }), cara: { lid: [.2, .1], ceja: [[0, -.1], [.8, .1]] } },
// animo: que un adorno cambie de color con la emocion de la pose:  extra: N => animo(N, 'hojas', { susto: '#7fe9ff', enojo: '#ff3b30' }, '#d8ff3e')
import { C } from './motor3d.js'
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
export const zonaDelantal = (ves, del, piel, g) => `{ ${BASE(g)} vec3 c = diffuseColor.rgb; vec3 S = ${rgb(ves)}, O = S * .66, W = ${rgb(del)};
  if (arm) { if (u < .235) { c = u > .212 ? O : S; } RAYA(u - .235, .0024); }
  else if (h > .528 && h < 1.03) { c = h < .565 ? O : S; RAYA(h - .565, .002);
    vec2 pt = fract(vec2(vR.x * 15. + floor(h * 15.) * .5, h * 15.)) - .5; if (length(pt) < .15 && h > .57) c = vec3(1.,.86,.90);
    if (z > .0) { float an = h > .79 ? .058 : mix(.080, .118, smoothstep(.79, .60, h)); if (x < an && h > .585 && h < .935) { c = W; if (h > .64 && h < .725 && x < .058) { c = W * vec3(1.,.86,.80); RAYA(x - .058, .002); RAYA(h - .64, .002); RAYA(h - .725, .002); } } if (h > .583 && h < .935) RAYA(x - an, .0022); if (x < an) { RAYA(h - .585, .0022); RAYA(h - .935, .0022); } if (h > .935 && abs(x - .048) < .010) c = W; }
    if (h > .775 && h < .803 && (x > .055 || z < 0.)) { c = W; } if (x > .055 || z < 0.) { RAYA(h - .775, .002); RAYA(h - .803, .002); } }
  else if (h <= .528) RAYA(h - .526, .003);
  diffuseColor.rgb = c; }`
export const NARANJA = '#ff7a1a'
export const propios = ({ THREE, V, C, toon, borde, tono, pon, lentes, bufanda, mono }) => ({
  brote2: { dibujo: 1, alto: 1, p: tono('#3fd957', { hojas: '#a6ee35', zapato: '#ffffff', suela: '#ff7a1a', musculo: 1, ceja: '#0f4a24', cejaBaja: .010, linea: .0050, zona: { cuerpo: zonaSudadera(NARANJA, '#2c2f52', '#3fd957', 1.42) } }), cara: { lid: [.30, .30], ceja: [[.1, 0], [.1, 0]] } },
  mama: { dibujo: 1, alto: 1.12, p: tono('#7fdc6a', { hojas: '#6b3a24', zapato: '#ff5fa8', suela: '#c83a80', una: '#ff4d6d', ceja: '#4a2414', cejaBaja: .010, linea: .0050, pest: 1, rubor: 'rgba(255,110,120,.50)', zona: { cuerpo: zonaDelantal('#8a3fd0', '#fff2dc', '#7fdc6a', 1.35) } }), cara: { lid: [.22, .22], ceja: [[.2, -.05], [.2, -.05]] }, extra: N => { const m = toon('#ff4d8d'), y = toon('#ffd42a'); for (let i = 0; i < 5; i++) { const a = i * 1.2566; pon(N, 'cabeza', new THREE.SphereGeometry(.034, 18, 12), m, [.200 + .036 * Math.cos(a), 1.560 + .036 * Math.sin(a), .165], .0035).scale.z = .5 } pon(N, 'cabeza', new THREE.SphereGeometry(.024, 16, 12), y, [.200, 1.560, .180], .003) } },
})
