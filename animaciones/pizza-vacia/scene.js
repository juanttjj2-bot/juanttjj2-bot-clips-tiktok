// "La caja de pizza vacía": noche de lluvia, dos puertas vecinas. 10 s, 9:16, sin sonido.
// Hacerlo:  python3 <skill>/run.py cartoon animaciones/pizza-vacia/scene.js --stills 0.9,2.8,4.2,5.9,7.5,9.2
//           python3 <skill>/run.py cartoon animaciones/pizza-vacia/scene.js --video
// Color: noche azul con lluvia; acentos cálidos en las puertas, las lámparas y la caja de pizza.
import {makeLook} from '/cartoon/look.js';
import {drawPerson} from '/cartoon/person.js';

const L = makeLook({bg: '#121a35', fog: '#1b2546', fogDensity: 0.045, exposure: 0.95, focus: 2.0, blur: 6.5,
                    bloom: [0.35, 0.5, 0.9], seed: 31});
const {THREE, scene, camera, rnd, tex, line, brush, shade, paint, add, box, INK, at, mix, smooth} = L;
camera.position.set(0.3, 1.0, 1.9);

const FONT = '"Arial Rounded MT Bold", "Nunito", "Arial Black", "Segoe UI Black", "DejaVu Sans", sans-serif';
const frame = (g, w, h, a = 10, b = 13) => { line(g, a, a, w - a, a, a); line(g, w - a, a, w - a, h - a, b); line(g, w - a, h - a, a, h - a, b); line(g, a, h - a, a, a, a); };

// ---------- texturas pintadas ----------
const bricks = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#5a3a3a'; g.fillRect(0, 0, w, h);
  const rows = 14, bh = h / rows, bw = w / 5;
  for (let r = 0; r < rows; r++) for (let k = -1; k < 6; k++) {
    const x = k * bw + (r % 2) * bw / 2, y = r * bh;
    g.fillStyle = shade('#9a4d3c', (rnd() - 0.5) * 0.09); g.fillRect(x + 5, y + 5, bw - 10, bh - 10);
    g.fillStyle = 'rgba(255,230,210,0.10)'; g.fillRect(x + 8, y + 7, bw - 18, 6);
  }
  for (let r = 0; r <= rows; r++) line(g, 0, r * bh, w, r * bh, 5);
  for (let r = 0; r < rows; r++) for (let k = -1; k < 6; k++) { const x = k * bw + (r % 2) * bw / 2; line(g, x, r * bh, x, (r + 1) * bh, 4.5); }
}, [3, 2]);
const pavement = tex(1024, 1024, (g, w, h) => {
  const n = 5, t = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = shade('#56607a', (rnd() - 0.5) * 0.08); g.fillRect(i * t, j * t, t, t); }
  brush(g, w, h, '#6a7592', 60, 50, 0.18);
  for (let i = 0; i <= n; i++) { line(g, i * t, 0, i * t, h, 6); line(g, 0, i * t, w, i * t, 6); }
}, [6, 6]);
const doorTex = (base) => tex(512, 1024, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); brush(g, w, h, shade(base, 0.06), 30, 40, 0.3);
  for (const [y, hh] of [[90, 380], [560, 380]]) {                      // dos paneles
    g.fillStyle = shade(base, -0.06); g.fillRect(70, y, w - 140, hh);
    line(g, 70, y, w - 70, y, 6); line(g, w - 70, y, w - 70, y + hh, 8); line(g, w - 70, y + hh, 70, y + hh, 8); line(g, 70, y + hh, 70, y, 6);
  }
  frame(g, w, h, 8, 11);
});
const insideTex = (glow) => tex(512, 1024, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, glow); grd.addColorStop(1, shade(glow, -0.18));
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(120,70,40,0.35)'; g.fillRect(0, h * 0.78, w, h * 0.22);                // un pasillo: suelo de madera
  line(g, 0, h * 0.78, w, h * 0.78, 6);
  g.fillStyle = 'rgba(90,60,40,0.4)'; g.fillRect(w * 0.6, h * 0.25, w * 0.25, h * 0.2);       // un cuadro colgado
  line(g, w * 0.6, h * 0.25, w * 0.85, h * 0.25, 5); line(g, w * 0.85, h * 0.25, w * 0.85, h * 0.45, 5); line(g, w * 0.85, h * 0.45, w * 0.6, h * 0.45, 5); line(g, w * 0.6, h * 0.45, w * 0.6, h * 0.25, 5);
});
const mat = tex(512, 256, (g, w, h) => {
  g.fillStyle = '#8a5a34'; g.fillRect(0, 0, w, h); brush(g, w, h, '#a06c40', 40, 30, 0.4);
  g.fillStyle = '#f3dcae'; g.font = `900 70px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BIENVENIDO', w / 2, h / 2 + 4);
  frame(g, w, h, 8, 10);
});
const plate = (txt) => tex(256, 128, (g, w, h) => {
  g.fillStyle = '#e9d9b0'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#3a2a20'; g.font = `900 84px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4);
  frame(g, w, h, 6, 8);
});
// la caja de pizza: la tapa con su logo, y el fondo por dentro (vacío, solo grasa y migas)
const lidTex = tex(512, 512, (g, w, h) => {
  g.fillStyle = '#e8c48c'; g.fillRect(0, 0, w, h); brush(g, w, h, '#d9b277', 50, 40, 0.35);
  g.fillStyle = '#d23b2e'; g.beginPath(); g.arc(w / 2, h / 2 - 10, 150, 0, 7); g.fill();
  g.fillStyle = '#fff3d6'; g.font = `900 92px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PIZZA', w / 2, h / 2 - 22);
  g.font = `900 40px ${FONT}`; g.fillText('¡CALIENTE!', w / 2, h / 2 + 52);
  line(g, w / 2 - 150, h / 2 - 160, w / 2 + 150, h / 2 - 160, 0.01);
  frame(g, w, h, 8, 12);
});
const emptyTex = tex(512, 512, (g, w, h) => {
  g.fillStyle = '#d9b47c'; g.fillRect(0, 0, w, h); brush(g, w, h, '#caa36a', 40, 40, 0.3);
  for (const [x, y, r] of [[200, 210, 120], [330, 300, 70], [170, 340, 50]]) {          // manchas de grasa
    g.fillStyle = 'rgba(150,95,40,0.45)'; g.beginPath(); g.ellipse(x, y, r, r * 0.85, rnd(), 0, 7); g.fill();
    g.strokeStyle = 'rgba(110,60,25,0.55)'; g.lineWidth = 6; g.stroke();
  }
  g.fillStyle = '#b86a2c';                                                                 // migas
  for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(80 + rnd() * 350, 80 + rnd() * 350, 6 + rnd() * 8, 4 + rnd() * 5, rnd() * 3, 0, 7); g.fill(); }
  frame(g, w, h, 8, 12);
});

// ---------- materiales ----------
const M = {
  wall: paint({map: bricks}), ground: paint({map: pavement, roughness: 0.4}),
  trim: paint({color: '#e9e1cf'}), doorA: paint({map: doorTex('#2f6b8f')}), doorB: paint({map: doorTex('#9b3b3b')}),
  inA: new THREE.MeshBasicMaterial({map: insideTex('#ffcf8a'), toneMapped: false}),
  inB: new THREE.MeshBasicMaterial({map: insideTex('#f2b46a'), toneMapped: false}),
  mat: paint({map: mat}), awning: paint({color: '#2f4a3a'}), brass: paint({color: '#d9a441', metalness: 0.4, roughness: 0.4}),
  bulb: new THREE.MeshBasicMaterial({color: '#ffe2a8', toneMapped: false}), dark: paint({color: '#24150f'}),
  card: paint({color: '#d9b47c'}), lid: paint({map: lidTex}), empty: paint({map: emptyTex}),
  pot: paint({color: '#c7553e'}), leaf: paint({color: '#4e7d3f'}), plateA: paint({map: plate('3A')}), plateB: paint({map: plate('3B')}),
};
M.inA.color.setScalar(0.8); M.inB.color.setScalar(0.7); M.bulb.color.multiplyScalar(1.25);

// ---------- la calle y la fachada (la cara de la pared está en z = -1.2; dos huecos de puerta) ----------
const ground = add(new THREE.PlaneGeometry(14, 10), M.ground, [1, 0, 1], [-Math.PI / 2, 0, 0], false);
L.wet(M.ground, 0, {puddles: 0.55, size: 0.8, shine: 1.1, ripple: 1});
const WZ = -1.3, DOORS = [0, 1.6], DW = 0.95, DH = 2.1;
for (const [x0, x1] of [[-3, -0.475], [0.475, 1.125], [2.075, 5]]) box(x1 - x0, DH, 0.2, M.wall, [(x0 + x1) / 2, DH / 2, WZ], 0.005);
box(8, 2.0, 0.2, M.wall, [1, DH + 1.0, WZ], 0.005);
box(8, 0.12, 0.3, M.trim, [1, 0.06, WZ + 0.05], 0.01);                                    // zócalo
for (const [i, dx] of DOORS.entries()) {
  // el marco, el interior iluminado, el escalón y la marquesina de cada puerta
  box(0.08, DH + 0.08, 0.26, M.trim, [dx - DW / 2 - 0.02, DH / 2, WZ + 0.02], 0.01);
  box(0.08, DH + 0.08, 0.26, M.trim, [dx + DW / 2 + 0.02, DH / 2, WZ + 0.02], 0.01);
  box(DW + 0.12, 0.08, 0.26, M.trim, [dx, DH + 0.02, WZ + 0.02], 0.01);
  add(new THREE.PlaneGeometry(DW, DH), i ? M.inB : M.inA, [dx, DH / 2, WZ - 0.9], [0, 0, 0], false);
  box(0.05, DH, 0.9, M.trim, [dx - DW / 2 - 0.03, DH / 2, WZ - 0.5], 0.005); box(0.05, DH, 0.9, M.trim, [dx + DW / 2 + 0.03, DH / 2, WZ - 0.5], 0.005);
  box(DW + 0.4, 0.1, 0.5, M.trim, [dx, 0.05, WZ + 0.3], 0.02);
  box(DW + 0.5, 0.06, 0.75, M.awning, [dx, DH + 0.3, WZ + 0.38], 0.02, [-0.22, 0, 0]);
  box(0.24, 0.12, 0.02, i ? M.plateB : M.plateA, [dx + DW / 2 + 0.25, 1.75, WZ + 0.11], 0.01);
  // una lámpara de pared al lado
  const lx = dx - DW / 2 - 0.28;
  box(0.12, 0.2, 0.1, M.dark, [lx, 1.85, WZ + 0.14], 0.02);
  add(new THREE.SphereGeometry(0.06, 14, 10), M.bulb, [lx, 1.8, WZ + 0.22], [0, 0, 0], false);
  const lamp = new THREE.PointLight('#ffc477', 1.8, 4.5, 1.8); lamp.position.set(lx, 1.8, WZ + 0.45); scene.add(lamp);
  const spill = new THREE.PointLight('#ffb35c', i ? 1.0 : 1.6, 3.5, 1.6); spill.position.set(dx, 1.4, WZ - 0.3);   // desde dentro: sin mancha en la puerta cerrada scene.add(spill);
}
add(new THREE.PlaneGeometry(0.75, 0.42), M.mat, [0, 0.006, WZ + 0.75], [-Math.PI / 2, 0, 0], false);   // el felpudo

// las puertas: la de Mateo ya abierta hacia dentro; la del vecino se abre en el plano 4 (bisagra a la izquierda)
const hinge = (dx, m) => { const p = new THREE.Group(); p.position.set(dx - DW / 2, DH / 2, WZ - 0.06); scene.add(p);
  const d = box(DW - 0.04, DH - 0.04, 0.05, m, [0, 0, 0], 0.01); p.add(d); d.position.set(DW / 2, 0, 0);
  const knob = add(new THREE.SphereGeometry(0.035, 12, 10), M.brass, [0, 0, 0]); p.add(knob); knob.position.set(DW - 0.12, -0.05, 0.05);
  return p; };
const doorA = hinge(0, M.doorA), doorB = hinge(1.6, M.doorB);
doorA.rotation.y = 1.35;

// una maceta junto a la puerta del vecino, un buzón junto a la de Mateo
add(new THREE.CylinderGeometry(0.16, 0.12, 0.3, 18), M.pot, [2.4, 0.15, WZ + 0.35]);
add(new THREE.SphereGeometry(0.22, 14, 12).scale(1, 1.3, 1), M.leaf, [2.4, 0.5, WZ + 0.35]);
box(0.28, 0.36, 0.14, paint({color: '#3a4f7a'}), [-0.95, 1.1, WZ + 0.18], 0.03);

// la caja de pizza en el felpudo: el fondo abierto (vacío) y la tapa en una bisagra del lado de la calle
const BX = 0, BZ = WZ + 0.78, BS = 0.42;
box(BS, 0.05, BS, M.card, [BX, 0.035, BZ], 0.004);
add(new THREE.PlaneGeometry(BS - 0.03, BS - 0.03), M.empty, [BX, 0.062, BZ], [-Math.PI / 2, 0, 0], false);
const lidPivot = new THREE.Group(); lidPivot.position.set(BX, 0.065, BZ + BS / 2); scene.add(lidPivot);
const lid = box(BS, 0.012, BS, M.card, [0, 0, 0], 0.003); lidPivot.add(lid); lid.position.set(0, 0.006, -BS / 2);
const lidTop = add(new THREE.PlaneGeometry(BS - 0.02, BS - 0.02), M.lid, [0, 0, 0], [-Math.PI / 2, 0, Math.PI], false); lidPivot.add(lidTop); lidTop.position.set(0, 0.0125, -BS / 2);
const lidEdge = (a, side) => new THREE.Vector3(side * 0.14, 0.006 + BS * Math.sin(a), -BS * Math.cos(a)).add(lidPivot.position).toArray();

// ---------- luz: noche azul, acentos cálidos ----------
scene.add(new THREE.HemisphereLight('#5d74c2', '#2a1b2e', 1.35));
const moon = new THREE.DirectionalLight('#9bb2ff', 1.3); moon.position.set(-3, 5, 4); moon.target.position.set(1, 0, -1);
moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); moon.shadow.camera.left = -5; moon.shadow.camera.right = 5;
moon.shadow.camera.top = 5; moon.shadow.camera.bottom = -5; moon.shadow.bias = -0.0015; moon.shadow.radius = 5; scene.add(moon, moon.target);
const street = new THREE.PointLight('#a8c4ff', 1.2, 8, 1.5); street.position.set(1, 2.6, 2.5); scene.add(street);

// la lluvia, delante de la fachada (las marquesinas tapan los portales)
// (la lluvia de look.js vuelve puntos todo lo que cae más cerca que el foco: aquí casi toda; ésta son rayas siempre)
const RAIN_N = 1300, RAIN_FROM = [-1.6, 0, WZ + 0.8], RAIN_TO = [3.4, 3.4, 1.4], RAIN_LEN = 0.16, RAIN_SPEED = 7.5;
const rainBase = Array.from({length: RAIN_N}, () => [0, 1, 2].map(k => RAIN_FROM[k] + rnd() * (RAIN_TO[k] - RAIN_FROM[k])));
const rainPos = new Float32Array(RAIN_N * 6), rainGeo = new THREE.BufferGeometry();
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rainLines = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({color: '#d6e4ff', transparent: true, opacity: 0.55, depthWrite: false}));
rainLines.layers.set(L.AIR); rainLines.frustumCulled = false; scene.add(rainLines);
const rainAt = t => { const span = RAIN_TO[1] - RAIN_FROM[1];
  rainBase.forEach(([x, y, z], i) => { const yy = RAIN_FROM[1] + (((y - RAIN_FROM[1] - t * RAIN_SPEED) % span) + span) % span;
    rainPos.set([x, yy, z, x - 0.012, yy + RAIN_LEN, z], i * 6); });
  rainGeo.attributes.position.needsUpdate = true; };

// ---------- la gente ----------
const mateo = L.person({seed: 4, hat: false, hair: '#2b211c', top: '#ec7a2e', topShade: '#c55a1c', apron: null, buttons: false,
                        zip: true, face: 'happy', holding: 'none'}, [0, 0.1, WZ + 0.45], 1.74, 0.4);
const mateoShadow = scene.children[scene.children.length - 1];
const vecinoLooks = {seed: 8, hat: false, hair: '#7a4a24', top: '#5aa36a', topShade: '#3f7d4e', apron: null, buttons: true,
                     zip: false, collar: '#f2ead6', face: 'smirk', holding: 'none'};
const vecino = L.person(vecinoLooks, [1.6, 0.1, WZ + 0.38], 1.72, 0.4);
const vecinoShadow = scene.children[scene.children.length - 1];          // su sombra de contacto (se ve sólo cuando él está)

// el vecino, dibujado a mano encima de su pose: salsa en la boca y, si toca, la porción en la mano levantada
const SLICE = (g, x, y) => {
  g.save(); g.translate(x, y); g.rotate(-0.35);
  const tri = [[0, 40], [-95, -230], [95, -230]];
  g.beginPath(); g.moveTo(...tri[0]); g.lineTo(...tri[1]); g.lineTo(...tri[2]); g.closePath(); g.fillStyle = '#f2c14e'; g.fill();
  g.fillStyle = '#d9822b'; g.beginPath(); g.roundRect(-110, -270, 220, 60, 28); g.fill();                     // la corteza
  g.fillStyle = '#c0392b'; for (const [px, py] of [[-30, -170], [35, -150], [0, -90]]) { g.beginPath(); g.arc(px, py, 24, 0, 7); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 12; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(...tri[0]); g.lineTo(...tri[1]); g.lineTo(...tri[2]); g.closePath(); g.stroke();
  g.beginPath(); g.roundRect(-110, -270, 220, 60, 28); g.stroke();
  g.restore();
};
function poseVecino(pose, slice) {
  L.redraw(vecino, c => {
    const tilt = (pose.tilt || 0) * Math.PI / 180;
    drawPerson({...vecinoLooks, ...pose, into: c});
    const g = c.getContext('2d');                         // drawPerson deja el lienzo movido (200, 100) e inclinado con lean
    g.save(); g.translate(0, pose.bob || 0); g.translate(500, 945); g.rotate(tilt); g.translate(-500, -945);
    g.fillStyle = 'rgba(200,45,30,0.85)';                                                // salsa en la comisura y la mejilla
    g.beginPath(); g.ellipse(575, 878, 38, 16, -0.4, 0, 7); g.fill();
    g.beginPath(); g.ellipse(612, 850, 14, 10, 0.3, 0, 7); g.fill();
    g.beginPath(); g.ellipse(430, 885, 12, 8, 0, 0, 7); g.fill();
    g.restore();
    if (slice) {                                                                         // en la mano levantada (wave)
      const a = pose.wave * Math.PI / 180, hx = 766 + Math.sin(a) * 250, hy = 1130 - Math.cos(a) * 250;
      g.save(); g.translate(0, pose.bob || 0);
      SLICE(g, hx, hy - 10);
      g.fillStyle = INK; g.beginPath(); g.arc(hx, hy, 30, 0, 7); g.fill();                // la mano, por delante
      g.restore();
    }
  });
}
const place = (m, x, gy, z) => m.position.set(x, 1.74 * 2100 / 2000 / 2 + gy, z);
const show = (on, m = true) => { vecino.visible = on; vecinoShadow.visible = on; mateo.visible = m; mateoShadow.visible = m; };
const me = L.hands();
const air = L.dust(30, [-1, 0.4, WZ + 0.2], [3, 2.2, WZ + 0.9], '#ffd9a0', 0.02, 0.45);

// ---------- el Short: seis planos de 1.6 a 1.8 s ----------
const LID_OPEN = 1.95;
L.play({
  seconds: 10, fade: 0,                                                    // cortes secos: sin dobles fantasma
  captions: [[0.1, 0.9, '¡Llegó'], [0.9, 1.75, 'mi pizza!'], [2.35, 3.35, '¿VACÍA?'], [3.5, 4.9, '¿Quién fue?'],
             [5.2, 6.6, 'Oye, vecino…'], [6.9, 8.3, 'Yo no fui.'], [8.6, 10, 'Estaba buenísima.']],
  shots: [
    {from: 0, to: 1.8, zoom: {punches: [[0, 0.12], [0.85, 0.12]]}, focusOn: () => mateo.position.toArray(),     // 1: Mateo abre y ve la caja
     camera(t, k) {
       show(false); doorB.rotation.y = 0; lidPivot.rotation.x = 0; place(mateo, 0, 0.1, WZ + 0.45);
       camera.position.set(...mix([0.3, 0.85, 1.7], [0.25, 0.88, 1.45], smooth(k))); camera.lookAt(0, 0.78, WZ + 0.55);
       L.face(mateo);
       L.act(mateo, {face: 'happy', lean: -3 + 5 * smooth(k), tilt: 6 * smooth(k), wave: t > 0.7 ? 20 + 14 * Math.sin(t * 15) : undefined,
                     blink: t > 0.5 && t < 0.57});
     }},
    {from: 1.8, to: 3.4, fade: 0, zoom: {start: 1.05, punches: [[2.3, 0.2, 0.25]]}, focusOn: () => [BX, 0.06, BZ],   // 2: POV, la tapa se abre: vacía
     camera(t, k) {
       show(false, false);
       camera.position.set(0.02, 0.85, BZ - 0.55); camera.lookAt(BX, 0.03, BZ + 0.05);
       const a = LID_OPEN * smooth(at(t, 1.85, 2.35)); lidPivot.rotation.x = a;
       me.hold(lidEdge(a, -1), lidEdge(a, 1));
     }},
    {from: 3.4, to: 5.0, fade: 0, zoom: {start: 1.1, punches: [[3.4, 0.35, 0.18], [4.2, 0.1]]}, focusOn: () => mateo.position.toArray(),   // 3: cara de shock
     camera(t, k) {
       show(false); lidPivot.rotation.x = LID_OPEN; place(mateo, 0, 0.1, WZ + 0.45);
       camera.position.set(...mix([0.08, 1.08, WZ + 1.75], [0.06, 1.08, WZ + 1.6], smooth(k))); camera.lookAt(0, 1.05, WZ + 0.45);
       L.face(mateo);
       L.act(mateo, {face: 'shock', lean: -4 * smooth(at(t, 3.4, 3.7)), bob: -18 * smooth(at(t, 3.4, 3.6)), tilt: -4, armL: -60,
                     blink: t > 4.45 && t < 4.52});
     }},
    {from: 5.0, to: 6.8, zoom: {start: 0.8, creep: 0.12, punches: [[5.7, 0.14, 0.5]]}, focusOn: () => [1.6, 1.0, WZ + 0.3],     // 4: se gira; la puerta del vecino se abre
     camera(t, k) {
       lidPivot.rotation.x = LID_OPEN;
       const open = smooth(at(t, 5.4, 6.2)); doorB.rotation.y = 1.3 * open; show(open > 0.55);
       place(mateo, 0.55, 0, WZ + 0.75);
       camera.position.set(...mix([0.7, 1.15, 1.7], [0.75, 1.15, 1.55], smooth(k))); camera.lookAt(1.0, 1.0, WZ + 0.5);
       L.face(mateo); L.face(vecino);
       L.act(mateo, {face: 'angry', lean: 6 * smooth(k), tilt: 8});
       poseVecino({face: 'smirk', lean: -8 * open, tilt: -6}, false);
     }},
    {from: 6.8, to: 8.4, zoom: {start: 1.1, punches: [[6.8, 0.25], [7.6, 0.12]]}, focusOn: () => vecino.position.toArray(),   // 5: "yo no fui"
     camera(t, k) {
       show(true); doorB.rotation.y = 1.3;
       camera.position.set(...mix([1.45, 1.08, WZ + 1.75], [1.48, 1.08, WZ + 1.6], smooth(k))); camera.lookAt(1.6, 1.04, WZ + 0.38);
       L.face(vecino);
       poseVecino({face: 'smirk', tilt: -8 + 14 * smooth(at(t, 7.0, 7.6)), lean: -3, blink: t > 7.75 && t < 7.82}, false);
     }},
    {from: 8.4, to: 10, zoom: {start: 0.9, creep: 0.1, punches: [[8.5, 0.08], [9.2, 0.14, 0.4]]}, focusOn: () => vecino.position.toArray(),   // 6: la porción
     camera(t, k) {
       show(true); doorB.rotation.y = 1.3; lidPivot.rotation.x = LID_OPEN;
       place(mateo, 0.55, 0, WZ + 0.75);
       camera.position.set(...mix([1.74, 1.0, 0.95], [1.76, 1.02, 0.8], smooth(k))); camera.lookAt(1.76, 1.05, WZ + 0.38);
       L.face(mateo); L.face(vecino);
       L.act(mateo, {face: 'angry', lean: 5, tilt: 10, blink: t > 9.3 && t < 9.37});
       const up = smooth(at(t, 8.6, 9.0));
       poseVecino({face: 'happy', wave: 120 - 85 * up, tilt: 6, lean: 3}, up > 0.15);
     }},
  ],
  world(t) { rainAt(t); air.position.y = t * 0.03; air.rotation.y = t * 0.02; },
});
