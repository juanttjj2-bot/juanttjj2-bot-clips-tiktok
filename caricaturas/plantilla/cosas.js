// Utileria propia de este episodio.  Cada cosa es una funcion que devuelve un THREE.Group con su base en y = 0.
import { THREE, toon, borde, lienzo, textura } from '../motor3d/motor3d.js'
import { mete, esf } from '../motor3d/utileria.js'
export function sol() {   // sol.apaga(k): 0 prendido, 1 apagado
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: '#ffd23c' }), h = new THREE.MeshBasicMaterial({ color: '#ff9a1e', transparent: true, opacity: .35, depthWrite: false }), B = [new THREE.Color('#ffd23c'), new THREE.Color('#2a1c30')]
  mete(g, esf(1, 64, 40), m, 0, 0, 0, { b: .02 }); const halo = new THREE.Mesh(esf(1.22, 48, 32), h); g.add(halo); g.userData.aire = 1
  g.apaga = k => { m.color.copy(B[0]).lerp(B[1], k); h.opacity = .35 * (1 - k); halo.scale.setScalar(1 - .15 * k) }; return g
}
export function recibo() {   // recibo de luz tamano poster, mira a +z
  const c = lienzo(512, 700), x = c.getContext('2d'); x.fillStyle = '#fffaf0'; x.fillRect(0, 0, 512, 700); x.fillStyle = '#12b886'; x.fillRect(0, 0, 512, 130); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '900 62px Mont'; x.fillText('RECIBO', 256, 60); x.font = '900 40px Mont'; x.fillText('DE LA LUZ', 256, 108); x.fillStyle = '#170d26'; x.font = '900 40px Mont'; x.fillText('TOTAL A PAGAR', 256, 215); x.fillStyle = '#e8202f'; x.font = '900 118px Mont'; x.fillText('$4,870', 256, 330)
  x.fillStyle = '#c9c2d8'; for (let i = 0; i < 4; i++) x.fillRect(60, 400 + i * 26, 392 - i * 60, 12); for (let i = 0; i < 30; i++) { x.fillStyle = '#170d26'; x.fillRect(70 + i * 12.6, 560, 3 + (i * 7) % 7, 90) }
  const g = new THREE.Group(), caja = new THREE.Mesh(new THREE.BoxGeometry(.40, .52, .03), [0, 0, 0, 0, 1, 0].map(k => k ? toon('#fff', { map: textura(c), contra: 0 }) : toon('#e8e2d4'))); caja.position.y = .26; caja.castShadow = caja.receiveShadow = true; g.add(caja); borde(new THREE.Mesh(caja.geometry), .006); const b = new THREE.Mesh(caja.geometry.clone(), new THREE.MeshBasicMaterial({ color: '#170d26', side: THREE.BackSide })); b.scale.set(1.035, 1.028, 1.3); b.position.copy(caja.position); b.userData.aire = 1; g.add(b); return g
}
