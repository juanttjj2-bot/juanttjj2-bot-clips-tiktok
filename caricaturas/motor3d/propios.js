// PERSONAJES PROPIOS (colores, cara y accesorios). La forma va en propios.py con el mismo nombre.
// alto: estatura (Brote = 1).  tono(color, {...}): paleta.  hojas y extra: color de los adornos esculpidos.  iris: [claro, medio, oscuro] (iris2: el otro ojo distinto)
// ojos: [derecho, izquierdo] tamano de cada ojo (1 normal, hasta 1.25).  lustre: brillo de 0 a 1.  cara: parpados y cejas en reposo.  extra(N): accesorios con pon(N, hueso, geometria, material, [x, y, z])
// OJO: en propios.js el eje cambia: x igual, y = alto, z = frente (+).
// Ejemplo:
//   orejon: { alto: 1, p: tono('#ff7a3c', { extra: '#ffd23c', zapato: '#3c5cff', una: '#ffe0c8', ceja: '#6a2408', iris: ['#c8f8ff', '#2aa0d8', '#0c3a6a'], rubor: 'rgba(255,80,120,.5)' }), cara: { lid: [.2, .1], ceja: [[0, -.1], [.8, .1]] } },
// animo: que un adorno cambie de color con la emocion de la pose:  extra: N => animo(N, 'hojas', { susto: '#7fe9ff', enojo: '#ff3b30' }, '#d8ff3e')
import { C } from './motor3d.js'
export const animo = (N, malla, colores, base) => { const m = N.mallas[malla].material, z = N.pose; m.emissive = C(base); m.emissiveIntensity = .5; N.pose = P => { z(P); m.color.set(colores[P.ex] || base); m.emissive.copy(m.color) } }
export const propios = ({ THREE, V, C, toon, borde, tono, pon, lentes, bufanda, mono }) => ({
})
