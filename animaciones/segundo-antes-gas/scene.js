// «El segundo antes» · Fuga de gas. 30 s, 9:16. La voz (voz.wav) y los efectos (sfx.wav) se mezclan al juntar en Actions.
// Toma MAL: huele a gas, prende la luz, la chispa del interruptor y la casa explota.
// Toma BIEN: no toca nada, abre la ventana, cierra la llave del gas, sale y llama desde afuera.
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#1e2235', fog: '#2c3044', fogDensity: 0.02, exposure: 1.0, focus: 1.8, blur: 6.5,
                    bloom: [0.4, 0.55, 0.85], seed: 61});
const {THREE, scene, camera, rnd, tex, line, brush, shade, paint, add, box, at, mix, smooth, ease} = L;
camera.position.set(0, 1.5, 2.5);
const lerp3 = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
const FONT = '"Arial Rounded MT Bold", "Nunito", "Arial Black", "Segoe UI Black", "DejaVu Sans", sans-serif';

// ---------- texturas ----------
const tiles = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#7f8a8c'; g.fillRect(0, 0, w, h);
  const rows = 16, bh = h / rows, bw = w / 6;
  for (let r = 0; r < rows; r++) for (let k = -1; k < 7; k++) { const x = k * bw + (r % 2) * bw / 2; g.fillStyle = shade('#e9efe9', (rnd() - 0.5) * 0.05); g.fillRect(x + 4, r * bh + 4, bw - 8, bh - 8); }
  for (let r = 0; r <= rows; r++) line(g, 0, r * bh, w, r * bh, 3, '#8a7f78');
}, [4, 2]);
const floorTex = tex(1024, 1024, (g, w, h) => {
  const n = 8, t = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = shade((i + j) % 2 ? '#e7dcc6' : '#5a7fa8', (rnd() - 0.5) * 0.05); g.fillRect(i * t, j * t, t, t); }
  for (let i = 0; i <= n; i++) { line(g, i * t, 0, i * t, h, 4); line(g, 0, i * t, w, i * t, 4); }
}, [4, 4]);
const wallTex = tex(512, 512, (g, w, h) => { g.fillStyle = '#e8c98a'; g.fillRect(0, 0, w, h); brush(g, w, h, '#f0d6a0', 80, 50, 0.3); }, [3, 2]);
const doorsTex = tex(512, 512, (g, w, h) => {
  g.fillStyle = '#b4573e'; g.fillRect(0, 0, w, h);
  for (const x of [0, w / 2]) { g.fillStyle = '#c4654a'; g.fillRect(x + 30, 30, w / 2 - 60, h - 60); line(g, x + 30, 30, x + w / 2 - 30, 30, 5); line(g, x + w / 2 - 30, 30, x + w / 2 - 30, h - 30, 6); line(g, x + w / 2 - 30, h - 30, x + 30, h - 30, 6); line(g, x + 30, h - 30, x + 30, 30, 5);
    g.fillStyle = '#e9e1cf'; g.fillRect(x + (x ? 50 : w / 2 - 70), h / 2 - 40, 16, 80); }
}, [3, 1]);
const doorTex = tex(512, 1024, (g, w, h) => {
  g.fillStyle = '#7a4a2c'; g.fillRect(0, 0, w, h); brush(g, w, h, '#8a5634', 40, 120, 0.35);
  for (const [y0, y1] of [[60, 470], [560, 960]]) { line(g, 60, y0, w - 60, y0, 6); line(g, w - 60, y0, w - 60, y1, 7); line(g, w - 60, y1, 60, y1, 7); line(g, 60, y1, 60, y0, 6); }
});
const sky = tex(512, 512, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#1d2350'); grd.addColorStop(0.65, '#7a5a9a'); grd.addColorStop(1, '#f0a070'); g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1a1830'; g.beginPath(); g.moveTo(0, h * 0.8); for (const [x, y] of [[90, 0.7], [180, 0.76], [280, 0.64], [380, 0.72], [512, 0.68]]) g.lineTo(x, h * y); g.lineTo(w, h); g.lineTo(0, h); g.fill();
});
const signTex = tex(1024, 700, (g, w, h) => {
  g.fillStyle = '#fff6dc'; g.fillRect(0, 0, w, h); brush(g, w, h, '#f3e6c0', 30, 60, 0.3);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#2b2d33'; g.font = `900 110px ${FONT}`; g.fillText('HUELE A GAS:', w / 2, h * 0.22);
  g.fillStyle = '#c0392b'; g.font = `900 130px ${FONT}`; g.fillText('NO TOQUES', w / 2, h * 0.5);
  g.fillStyle = '#2f7a4f'; g.font = `900 130px ${FONT}`; g.fillText('ABRE Y SAL', w / 2, h * 0.78);
  line(g, 10, 10, w - 10, 10, 12); line(g, w - 10, 10, w - 10, h - 10, 14); line(g, w - 10, h - 10, 10, h - 10, 14); line(g, 10, h - 10, 10, 10, 11);
});

// ---------- materiales ----------
const M = {
  floor: paint({map: floorTex}), wall: paint({map: wallTex}), tiles: paint({map: tiles}), ceil: paint({color: '#e9dcc2'}),
  cab: paint({map: doorsTex}), top: paint({color: '#d8d2c4', roughness: 0.5}), steel: paint({color: '#b9bec4', metalness: 0.45, roughness: 0.35}),
  black: paint({color: '#2b2d33', roughness: 0.4}), handle: paint({color: '#1f1b1a'}), fridge: paint({color: '#f1efe8', roughness: 0.4}),
  sky: new THREE.MeshBasicMaterial({map: sky}), sign: paint({map: signTex}), knob: paint({color: '#e9e1cf'}), door: paint({map: doorTex}),
  plate: paint({color: '#f6f3ea'}), yellow: paint({color: '#f2b632'}), porch: paint({color: '#6b6a72'}), grass: paint({color: '#3f6b3a'}),
  bush: paint({color: '#4c8a48'}), pane: new THREE.MeshStandardMaterial({color: '#bfe0ff', transparent: true, opacity: 0.3, roughness: 0.05}),
  lamp: new THREE.MeshBasicMaterial({color: '#fff1d0', toneMapped: false}),
  gas: new THREE.MeshBasicMaterial({color: '#a6e07a', transparent: true, opacity: 0.075, depthWrite: false}),
  spark: new THREE.MeshBasicMaterial({color: '#fffbd0', toneMapped: false}),
};
M.spark.color.multiplyScalar(1.4);
const BFIRE = ['#ffd23a', '#ffab2e', '#ff7a1f', '#f0501c', '#ffe066'].map(c => new THREE.MeshBasicMaterial({color: c}));
const FIRE = ['#fff3a8', '#ffd84a', '#ffab2e', '#ff7a1f', '#e8471c'].map(c => { const m = new THREE.MeshBasicMaterial({color: c, toneMapped: false}); m.color.multiplyScalar(1.6); return m; });

// ---------- la casa: cocina con isla; puerta de entrada e interruptor en la pared izquierda ----------
add(new THREE.PlaneGeometry(8, 8), M.floor, [0, 0, 0], [-Math.PI / 2, 0, 0], false);
add(new THREE.PlaneGeometry(8, 8), M.ceil, [0, 2.7, 0], [Math.PI / 2, 0, 0], false);
box(7, 2.7, 0.2, M.wall, [0, 1.35, -2.7], 0.005); box(0.2, 2.7, 7, M.wall, [3.1, 1.35, 0], 0.005); box(7, 2.7, 0.2, M.wall, [0, 1.35, 3.4], 0.005);
// pared izquierda con el hueco de la puerta (z 0.8 a 1.7)
box(0.2, 2.7, 4.3, M.wall, [-3.1, 1.35, -1.35], 0.005); box(0.2, 2.7, 1.8, M.wall, [-3.1, 1.35, 2.6], 0.005); box(0.2, 0.6, 0.9, M.wall, [-3.1, 2.4, 1.25], 0.005);
const door = new THREE.Group(); door.position.set(-3.1, 0, 0.8); scene.add(door);
const doorLeaf = box(0.06, 2.08, 0.88, M.door, [0, 0, 0], 0.01); door.add(doorLeaf); doorLeaf.position.set(0, 1.04, 0.45);
const doorKnob = add(new THREE.SphereGeometry(0.035, 12, 8), M.yellow, [0, 0, 0]); door.add(doorKnob); doorKnob.position.set(0.06, 1.0, 0.78);
// el interruptor junto a la puerta
const SW = [-2.985, 1.2, 0.5];
box(0.02, 0.13, 0.085, M.plate, SW, 0.004);
const toggle = box(0.03, 0.035, 0.022, M.knob, [SW[0] + 0.015, SW[1], SW[2]], 0.004);
// el cartel de la regla en la pared
const sign = add(new THREE.PlaneGeometry(0.62, 0.42), M.sign, [-2.99, 1.55, -0.45], [0, Math.PI / 2, 0], false);
// fondo: azulejo, muebles, ventana que se abre, nevera
add(new THREE.PlaneGeometry(4.6, 0.7), M.tiles, [-0.4, 1.27, -2.59], [0, 0, 0], false);
box(4.6, 0.88, 0.62, M.cab, [-0.4, 0.44, -2.28], 0.01); box(4.66, 0.05, 0.66, M.top, [-0.4, 0.905, -2.27], 0.01);
box(4.6, 0.7, 0.35, M.cab, [-0.4, 2.0, -2.43], 0.01);
add(new THREE.PlaneGeometry(1.1, 0.75), M.sky, [-1.3, 1.3, -2.58], [0, 0, 0], false);
for (const [w, hh, x, y] of [[1.2, 0.06, -1.3, 1.69], [1.2, 0.06, -1.3, 0.92], [0.06, 0.8, -1.88, 1.3], [0.06, 0.8, -0.72, 1.3]]) box(w, hh, 0.06, M.knob, [x, y, -2.56], 0.01);
const sash = new THREE.Group(); scene.add(sash);
const paneMesh = add(new THREE.PlaneGeometry(1.06, 0.36), M.pane, [0, 0, 0], [0, 0, 0], false); sash.add(paneMesh);
const sashBar = box(1.1, 0.04, 0.04, M.knob, [0, 0, 0], 0.005); sash.add(sashBar); sashBar.position.set(0, 0.18, 0);
const SASH = [-1.3, 1.12, -2.52];
box(0.8, 1.9, 0.7, M.fridge, [2.45, 0.95, -2.2], 0.04);
for (let i = 0; i < 5; i++) add(new THREE.CylinderGeometry(0.04, 0.035, 0.14, 14), paint({color: ['#c0392b', '#f2b632', '#3b8fd9', '#4cab6a', '#e85d9a'][i]}), [-2.3 + i * 0.16, 1.0, -2.3]);
// isla con estufa; una perilla quedó abierta
box(1.7, 0.88, 0.9, M.cab, [0, 0.44, 0], 0.01); box(1.76, 0.05, 0.96, M.top, [0, 0.905, 0], 0.01);
box(0.62, 0.02, 0.55, M.black, [0.2, 0.94, -0.05], 0.01);
for (const [dx, dz] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.12], [0.14, 0.12]]) add(new THREE.TorusGeometry(0.07, 0.008, 8, 24), M.steel, [0.2 + dx, 0.952, -0.05 + dz], [Math.PI / 2, 0, 0], false);
const knobs = [0, 1, 2, 3].map(i => add(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 16), M.knob, [0.05 + i * 0.1, 0.78, 0.465], [Math.PI / 2, 0, 0]));
knobs.forEach(k => { const mark = add(new THREE.BoxGeometry(0.006, 0.03, 0.006), M.handle, [0, 0, 0]); k.add(mark); mark.position.set(0, -0.016, 0.018); });
knobs[0].rotation.y = -1.3;
const BURNER = [0.06, 0.96, 0.07];
// la llave del gas: tubo junto a la isla, palanca amarilla
add(new THREE.CylinderGeometry(0.018, 0.018, 0.8, 12), M.steel, [-0.9, 0.4, 0.25]);
box(0.06, 0.06, 0.06, M.steel, [-0.9, 0.65, 0.25], 0.01);
const lever = new THREE.Group(); lever.position.set(-0.9, 0.65, 0.29); scene.add(lever);
const leverMesh = box(0.035, 0.22, 0.035, M.yellow, [0, 0, 0], 0.006); lever.add(leverMesh); leverMesh.position.set(0, 0.1, 0);
const VALVE = [-0.9, 0.72, 0.3];
// afuera: porche, pasto, arbustos, cielo
add(new THREE.PlaneGeometry(2.0, 6), M.porch, [-4.2, 0.01, 0.5], [-Math.PI / 2, 0, 0], false);
add(new THREE.PlaneGeometry(10, 12), M.grass, [-10, 0.005, 0.5], [-Math.PI / 2, 0, 0], false);
add(new THREE.PlaneGeometry(14, 7), M.sky, [-11, 2.5, 0.5], [0, Math.PI / 2, 0], false);
for (const [z, r] of [[-0.6, 0.45], [2.6, 0.5], [3.3, 0.35]]) add(new THREE.SphereGeometry(r, 16, 12), M.bush, [-3.6, r * 0.7, z]);

// ---------- gas, chispas, explosión ----------
const GAS = Array.from({length: 46}, () => { const m = add(new THREE.SphereGeometry(1, 12, 10), M.gas, [0, -5, 0], [0, 0, 0], false); m.castShadow = false;
  return {m, p: [-2.9 + rnd() * 3.6, 0.3 + rnd() * 1.9, -1.9 + rnd() * 3.8], r: 0.09 + rnd() * 0.13, ph: rnd() * 6}; });
const PUFF = Array.from({length: 8}, (_, i) => { const m = add(new THREE.SphereGeometry(1, 12, 10), M.gas, [0, -5, 0], [0, 0, 0], false); m.castShadow = false; return {m, at: i / 8, dx: (rnd() - 0.5) * 0.15}; });
const SPARKS = Array.from({length: 14}, () => { const m = add(new THREE.SphereGeometry(0.006 + rnd() * 0.006, 6, 5), M.spark, [0, -5, 0], [0, 0, 0], false); m.castShadow = false;
  return {m, v: [0.2 + rnd() * 0.5, (rnd() - 0.3) * 0.6, (rnd() - 0.5) * 0.7]}; });
const BLAST = Array.from({length: 90}, (_, i) => { const m = add(new THREE.SphereGeometry(1, 14, 10), BFIRE[i % 5], [0, -5, 0], [0, 0, 0], false); m.castShadow = false;
  const p = [SW[0] + 0.1 + rnd() * 3.9, 0.15 + rnd() * 2.4, SW[2] - 2.4 + rnd() * 4.6];
  return {m, p, d: Math.hypot(p[0] - SW[0], p[1] - SW[1], p[2] - SW[2]), size: 0.08 + rnd() * 0.14}; });
[...GAS, ...PUFF, ...SPARKS, ...BLAST].forEach(p => p.m.layers.set(L.AIR));

// ---------- luz: atardecer, cocina a oscuras ----------
scene.add(new THREE.HemisphereLight('#cdd6ff', '#40384a', 0.95));
const lamp = new THREE.PointLight('#fff1d6', 0, 8, 1.4); lamp.position.set(-1.2, 2.5, 0.6); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.radius = 6; scene.add(lamp);
const lampMesh = add(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 24), M.lamp, [-1.2, 2.68, 0.6], [0, 0, 0], false);
const sun = new THREE.DirectionalLight('#ffb27a', 0.9); sun.position.set(-1.5, 2.5, -4); sun.target.position.set(0, 0.5, 0); scene.add(sun, sun.target);
const porchLight = new THREE.PointLight('#ffd9a0', 2.2, 5, 1.5); porchLight.position.set(-3.5, 2.3, 1.25); scene.add(porchLight);
add(new THREE.SphereGeometry(0.07, 12, 8), M.lamp, [-3.26, 2.25, 0.62], [0, 0, 0], false);
const boomLight = new THREE.PointLight('#ff9a3a', 0, 9, 1.3); scene.add(boomLight);
const sparkLight = new THREE.PointLight('#fff2b0', 0, 1.5, 2); sparkLight.position.set(SW[0] + 0.3, SW[1], SW[2]); scene.add(sparkLight);

// ---------- Luis ----------
const FIG = h => h * 2100 / 2000;
const luis = L.person({seed: 14, hat: false, hair: '#3b2a1e', top: '#3b6fd0', topShade: '#2a52a3',
                       apron: false, flour: false, buttons: true, zip: false, face: 'happy', holding: 'none'}, [-3.7, 0, 1.25], 1.74, 0.34);
const luisShadow = scene.children[scene.children.length - 1];
const place = (x, z) => { luis.position.set(x, FIG(1.74) / 2, z); luisShadow.position.set(x, 0.005, z + 0.02); };
// recorrido por puntos: posición y fase de los pasos
function path(pts, k) {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = seg.reduce((a, b) => a + b, 0);
  let d = k * tot, i = 0; while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
  const u = seg[i] ? d / seg[i] : 0; return {p: [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u], phase: k * tot * 7};
}
const SPOT = [-2.55, 1.0];                                           // donde se para junto al interruptor

// ---------- las dos tomas en función de s ----------
const CLICK = 2.95, IGN = 3.0;
function gasAt(level, s, drift) {
  GAS.forEach(g => { g.m.visible = level > 0.02;
    const q = lerp3(g.p, [-1.3, 1.3, -2.7], drift); g.m.position.set(q[0] + 0.08 * Math.sin(s * 0.9 + g.ph), q[1] + 0.05 * Math.sin(s * 0.7 + g.ph * 2), q[2] + 0.08 * Math.cos(s * 0.8 + g.ph));
    g.m.scale.setScalar(g.r * Math.max(0.05, level)); });
}
function puffs(on, s) {
  PUFF.forEach(p => { const e = ((s * 0.6 + p.at) % 1); p.m.visible = on;
    p.m.position.set(BURNER[0] + p.dx * e, BURNER[1] + 0.05 + 0.5 * e, BURNER[2] + 0.05 * e); p.m.scale.setScalar(0.03 + 0.1 * e); });
}
function entry(s) {                                                  // entrar y oler (igual en las dos tomas)
  const open = smooth(at(s, 0.0, 0.45)) * (1 - smooth(at(s, 1.25, 1.6)));
  door.rotation.y = 1.35 * open;
  const w = path([[-3.75, 1.25], [-2.9, 1.2], SPOT], smooth(at(s, 0.15, 1.35)));
  return w;
}
function wrong(s) {
  const w = entry(s);
  let x = w.p[0], z = w.p[1];
  const blown = smooth(at(s, IGN + 0.05, IGN + 0.45)); x += 0.6 * blown; z += 0.1 * blown;
  place(x, z);
  gasAt(s < IGN ? 1 : 1 - smooth(at(s, IGN, IGN + 0.3)), s, 0); puffs(s < IGN, s);
  toggle.rotation.z = s < CLICK ? 0.45 : -0.45;
  lamp.intensity = s < CLICK ? 0 : 2.2; M.lamp.color.set(s < CLICK ? '#8a8578' : '#fff1d0');
  const sp = (s - CLICK) / 0.12;
  SPARKS.forEach(p => { p.m.visible = sp > 0 && sp < 1.4; if (p.m.visible) p.m.position.set(SW[0] + 0.03 + p.v[0] * 0.25 * sp, SW[1] + p.v[1] * 0.25 * sp - 0.1 * sp * sp, SW[2] + p.v[2] * 0.25 * sp); });
  sparkLight.intensity = sp > 0 && sp < 1.4 ? 0.12 : 0;
  const R = s < IGN ? -1 : 5.5 * (s - IGN) / 0.7;
  BLAST.forEach(b => { const e = (R - b.d) / 0.7; b.m.visible = e > 0;
    if (b.m.visible) { const g = Math.min(1, e); b.m.position.set(b.p[0], b.p[1] + 0.15 * g, b.p[2]); b.m.scale.setScalar(b.size * (0.3 + 1.7 * g) * (1 + 0.08 * Math.sin(s * 30 + b.d * 9))); } });
  boomLight.position.set(SW[0] + 0.3 + Math.min(R, 2.5) * 0.6, 1.3, SW[2]); boomLight.intensity = R > 0 ? 1.4 * Math.min(1, R / 1.5) : 0;
  const reach = s > 2.2 && s < IGN + 0.08 ? lerp3([x + 0.05, 1.05, z], [SW[0] + 0.03, SW[1], SW[2]], smooth(at(s, 2.2, 2.93))) : undefined;
  L.act(luis, {face: s < 1.5 ? 'happy' : s < IGN ? 'tired' : 'shock', walk: s > 0.15 && s < 1.35 ? w.phase : undefined,
    tilt: s > 1.5 && s < 2.2 ? 6 * Math.sin(s * 7) : 0, lean: s > IGN ? -22 * blown : 0, bob: s > IGN ? -12 * blown : 0,
    reach, armL: s > IGN ? -80 : 0, blink: s > 1.8 && s < 1.86});
}
function right(s) {
  const w = entry(s);
  let p = w.p, walk;
  if (s > 3.4) { const a = path([SPOT, [-2.2, -0.6], [-1.3, -1.72]], smooth(at(s, 3.4, 4.8))); p = a.p; walk = s < 4.8 ? a.phase : undefined; }
  if (s > 5.4) { const a = path([[-1.3, -1.72], [-1.45, -0.6], [-1.3, 0.42]], smooth(at(s, 5.4, 6.2))); p = a.p; walk = s < 6.2 ? a.phase : undefined; }
  if (s > 6.9) { const a = path([[-1.3, 0.42], [-2.6, 1.2], [-3.85, 1.3]], smooth(at(s, 6.9, 8.4))); p = a.p; walk = s < 8.4 ? a.phase : undefined; }
  if (s > 0.15 && s < 1.35) walk = w.phase;
  place(p[0], p[1]);
  if (s > 6.9) door.rotation.y = 1.35 * smooth(at(s, 6.9, 7.4));
  const winOpen = smooth(at(s, 4.8, 5.3)); sash.position.set(SASH[0], SASH[1] + 0.36 * winOpen, SASH[2]);
  const shut = smooth(at(s, 6.45, 6.8)); lever.rotation.x = 1.57 * shut;
  const clear = smooth(at(s, 5.3, 9.0));
  gasAt(1 - clear, s, clear * 0.6); puffs(shut < 1, s);
  toggle.rotation.z = 0.45; lamp.intensity = 0; M.lamp.color.set('#8a8578');
  SPARKS.forEach(q => { q.m.visible = false; }); BLAST.forEach(b => { b.m.visible = false; }); boomLight.intensity = 0; sparkLight.intensity = 0;
  let reach;
  if (s > 2.2 && s < 3.2) { const near = [SW[0] + 0.2, SW[1] - 0.02, SW[2] + 0.04];
    reach = lerp3(lerp3([p[0] + 0.05, 1.05, p[1]], near, smooth(at(s, 2.2, 2.7))), [p[0] + 0.1, 1.0, p[1]], smooth(at(s, 2.95, 3.2))); }
  if (s > 4.75 && s < 5.35) reach = [SASH[0] + 0.1, SASH[1] + 0.2 + 0.36 * winOpen, SASH[2] + 0.04];
  if (s > 6.2 && s < 6.85) reach = [VALVE[0], VALVE[1] - 0.06 * shut, VALVE[2] + 0.04 * shut];
  const outside = s > 8.4;
  L.act(luis, {face: s < 1.5 ? 'happy' : s < 2.7 ? 'tired' : s < 3.1 ? 'shock' : outside && s < 11.2 ? 'down' : outside ? 'happy' : 'smirk',
    walk, reach, tilt: s > 1.5 && s < 2.2 ? 6 * Math.sin(s * 7) : s > 3.1 && s < 3.45 ? 9 * Math.sin(NOW * 13) : 0,
    holding: outside && s < 11.2 ? 'phone' : 'none', screen: '#7dff9a',
    wave: outside && s > 11.4 ? 30 + 12 * Math.sin(s * 9) : undefined, blink: s > 9.4 && s < 9.46});
}

// ---------- cámara ----------
const arc = (c, r, th, y) => { camera.position.set(c[0] + r * Math.sin(th), y, c[2] + r * Math.cos(th)); camera.lookAt(...c); };
const luisFace = () => [luis.position.x, 1.22, luis.position.z];
const S_FREEZE = 3.1, FC = [-2.75, 1.2, 0.65];
const shot = (from, to, take, s0, s1, cam, focus, zoom = {start: 0.9, creep: 0.1}, sk = x => x) =>
  ({from, to, zoom, focusOn: () => focus(), camera(t, k) { const s = mix([s0], [s1], sk(k))[0]; cam(k, s); L.face(luis); take(s); }});
const look = (a, b, la, lb) => (k) => { camera.position.set(...mix(a, b, smooth(k))); camera.lookAt(...mix(la, lb || la, smooth(k))); };
const shake = (amp) => { camera.position.x += amp * Math.sin(NOW * 53); camera.position.y += amp * Math.sin(NOW * 71); };

L.play({
  seconds: 30, fade: 0,
  captions: [[0.05, 0.8, 'Este error'], [0.8, 1.6, 'convierte tu casa'], [1.6, 2.5, 'en una bomba'], [2.73, 3.95, '◀◀ 3 segundos'],
             [4.19, 4.9, 'Llegas a casa'], [4.9, 5.6, 'y huele a gas'], [5.8, 7.26, 'Y lo primero…'], [7.83, 9.2, '¡prendes la luz!'],
             [9.42, 10.5, 'GRAVE ERROR'], [10.69, 11.75, 'El interruptor'], [11.75, 12.85, 'suelta una chispa'],
             [13.09, 14.4, 'con gas acumulado'], [14.4, 16.0, 'todo explota'], [16.09, 16.85, '✔ Lo correcto:'], [17.2, 18.5, 'no toques nada'],
             [18.63, 19.3, 'Ni luces,'], [19.3, 19.95, 'ni timbre,'], [19.95, 20.7, 'ni el celular'],
             [21.22, 22.0, 'Abre puertas'], [22.0, 22.6, 'y ventanas'], [22.6, 23.6, 'cierra el gas'], [23.6, 24.4, 'y sal de casa'],
             [24.6, 25.2, 'Ya afuera,'], [25.2, 26.0, 'llama emergencias'], [26.24, 26.85, 'Huele a gas:'], [27.09, 27.75, 'NO toques'],
             [27.75, 28.6, 'abre y sal'], [28.82, 29.4, 'Mándaselo'], [29.4, 30, 'a tu familia']],
  shots: [
    // MAL · congelado: la mano en el interruptor, la chispa y el fuego naciendo; arco de 120° frente a la pared
    shot(0, 2.73, wrong, S_FREEZE, S_FREEZE + 0.003, (k) => arc(FC, 1.55, 0.55 + 1.9 * (0.8 * k + 0.2 * smooth(k)), 1.5), () => SW, {start: 0.82, creep: 0.06}),
    // rebobinar
    shot(2.73, 4.19, wrong, S_FREEZE, 0.0, (k) => arc(FC, 1.55, 2.45 - 1.6 * smooth(k), 1.5 + 0.1 * k), () => SW, {start: 0.82, creep: 0}, smooth),
    // llega a casa: la puerta se abre, la cocina a oscuras
    shot(4.19, 5.8, wrong, 0.0, 1.4, look([-0.8, 1.65, 2.7], [-1.05, 1.58, 2.4], [-3.0, 1.05, 1.15]), () => luisFace(), {start: 0.9, creep: 0.1}),
    // la perilla abierta, el gas saliendo de la estufa
    shot(5.8, 6.6, wrong, 1.4, 1.75, look([0.2, 1.18, 1.15], [0.18, 1.15, 1.05], [0.12, 0.98, 0.2]), () => [knobs[0].position.x, 0.86, 0.47], {start: 0.95, creep: 0.1}),
    // Luis huele: algo anda mal
    shot(6.6, 7.5, wrong, 1.75, 2.2, look([-1.85, 1.32, 1.95], [-1.95, 1.3, 1.8], [-2.55, 1.2, 1.0]), () => luisFace(), {start: 0.95, creep: 0.12}),
    // la mano va al interruptor; el foco pasa de su cara al interruptor
    shot(7.5, 9.42, wrong, 2.2, 2.93, look([-2.6, 1.32, -0.75], [-2.62, 1.3, -0.62], [-2.8, 1.17, 0.75]),
         () => lerp3(luisFace(), SW, smooth(at(kOf(7.5, 9.42), 0.2, 0.6))), {start: 0.88, creep: 0.12}),
    // GRAVE ERROR: el clic, casi congelado
    shot(9.42, 10.69, wrong, 2.93, 2.952, look([-2.72, 1.26, 0.05], [-2.74, 1.25, 0.1], SW), () => SW, {start: 1.0, creep: 0.1, punches: [[9.45, 0.12, 0.2]]}),
    // macro: la chispa diminuta dentro del interruptor, súper lento
    shot(10.69, 13.09, wrong, 2.952, 3.02, look([-2.79, 1.24, 0.27], [-2.81, 1.22, 0.31], SW), () => SW, {start: 1.0, creep: 0.15}),
    // el gas acumulado explota: arco lento por la cocina
    shot(13.09, 16.09, wrong, 3.02, 3.75, (k) => { arc([-1.9, 1.25, 0.55], 2.3, 1.2 + 0.85 * smooth(k), 1.5); shake(0.012 * smooth(at(k, 0.05, 0.3))); },
         () => lerp3(SW, [-1.6, 1.2, 0.5], smooth(k8())), {start: 0.82, creep: 0.06}),
    // BIEN · la mano se detiene antes del interruptor
    shot(16.09, 18.6, right, 2.2, 3.15, look([-2.6, 1.32, -0.75], [-2.62, 1.3, -0.62], [-2.8, 1.17, 0.75]),
         () => lerp3(SW, luisFace(), smooth(at(kOf(16.09, 18.6), 0.55, 0.85))), {start: 0.88, creep: 0.1}),
    // nada eléctrico: Luis niega con la cabeza
    shot(18.6, 21.22, right, 3.15, 3.4, look([-1.9, 1.3, 1.6], [-2.02, 1.28, 1.42], [-2.55, 1.18, 1.0]), () => luisFace(), {start: 0.95, creep: 0.14}),
    // abre la ventana: el gas se va
    shot(21.22, 22.6, right, 3.6, 5.4, look([-0.75, 1.55, -0.15], [-0.85, 1.5, -0.3], [-1.35, 1.2, -2.3]), () => luisFace(), {start: 0.85, creep: 0.08}),
    // cierra la llave del gas
    shot(22.6, 23.6, right, 5.95, 6.9, look([-0.42, 0.95, 1.12], [-0.45, 0.92, 1.0], [-0.95, 0.52, 0.25]), () => VALVE, {start: 0.9, creep: 0.1}),
    // sale de la casa
    shot(23.6, 24.6, right, 6.9, 8.4, look([-1.0, 1.45, 2.75], [-1.15, 1.42, 2.55], [-3.1, 1.05, 1.2]), () => luisFace(), {start: 0.88, creep: 0.08}),
    // afuera, llama
    shot(24.6, 26.24, right, 8.6, 10.3, look([-5.05, 1.35, 2.0], [-4.9, 1.32, 1.85], [-3.9, 1.2, 1.3]), () => luisFace(), {start: 0.9, creep: 0.12}),
    // la regla: el cartel en la pared, la cocina ya sin gas
    shot(26.24, 28.82, right, 10.3, 11.1, look([-1.6, 1.5, -1.05], [-2.25, 1.5, -0.7], [-2.99, 1.55, -0.45]), () => sign.position.toArray(), {start: 0.85, creep: 0.1}),
    // remate: Luis a salvo, saluda
    shot(28.82, 30, right, 11.2, 12.4, look([-4.95, 1.3, 1.75], [-4.8, 1.28, 1.6], [-3.9, 1.2, 1.3]), () => luisFace(), {start: 0.95, creep: 0.12}),
  ],
  world(t) { NOW = t; },
});
var NOW = 0;
function kOf(a, b) { return at(NOW, a, b); }
function k8() { return at(NOW, 13.09, 16.09); }
