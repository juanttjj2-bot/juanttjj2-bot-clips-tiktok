// «¿Por qué enterró ollas de barro?» · 65.5 s, 9:16. Voz: voz.wav · efectos y música: sfx.wav (se mezclan en Actions).
// Don Mateo entierra ollas junto a sus tomates; los vecinos se ríen; llega la sequía y solo su huerta sigue verde.
// Al final, un corte de la tierra muestra cómo el agua pasa por el barro hasta las raíces.
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#9ccbf0', fog: '#cfe0ea', fogDensity: 0.012, exposure: 1.0, focus: 2.5, blur: 6,
                    bloom: [0.35, 0.5, 0.88], seed: 83});
const {THREE, scene, camera, rnd, tex, line, brush, shade, paint, add, box, INK, at, mix, smooth, ease} = L;
camera.position.set(0, 1.6, 4);
const lerp3 = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
const loader = new THREE.TextureLoader();
const img = (f, rep = [1, 1]) => new Promise(ok => loader.load('/scene/img/' + f, t => {
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; ok(t); }));
const [tierraT, tierraT2, pastoT, maderaT, campoT, casaT] = await Promise.all([img('tierra.jpg', [4, 3]), img('tierra.jpg', [4, 3]), img('pasto.jpg', [14, 14]),
  img('madera.jpg', [1, 1]), img('campo-lejos.jpg', [4, 1]), img('fachada-casa-adobe.png')]);
campoT.wrapS = THREE.MirroredRepeatWrapping; casaT.wrapS = casaT.wrapT = THREE.ClampToEdgeWrapping; casaT.repeat.set(1, 1);

// ---------- materiales ----------
const M = {
  pasto: paint({map: pastoT}), mine: paint({map: tierraT, color: '#8f6a52'}), theirs: paint({map: tierraT2, color: '#b8957a'}),
  wood: paint({map: maderaT}), clay: paint({color: '#c4683a', roughness: 0.8}), lid: paint({color: '#9a4f2c'}),
  moist: new THREE.MeshLambertMaterial({color: '#4a3326', transparent: true, opacity: 0.55, depthWrite: false}),
  hole: paint({color: '#2e2018'}), dirt: paint({color: '#6b4a34'}), stem: paint({color: '#4f7f35'}), stake: paint({color: '#a77c4f'}),
  steel: paint({color: '#9aa3ad', metalness: 0.4, roughness: 0.4}), bucket: paint({color: '#6f8fa8', metalness: 0.3, roughness: 0.5}),
  water: new THREE.MeshBasicMaterial({color: '#6cc0ff', toneMapped: false}), sun: new THREE.MeshBasicMaterial({color: '#fff2b0', toneMapped: false}),
};
M.sun.color.multiplyScalar(2.2);
const LEAF = '#5f9e3c', DRY = '#8a6a3a', GREENT = '#7bb34f', RED = '#e2382a';

// ---------- el mundo: horizonte pintado, pasto, la huerta de Mateo, el campo del vecino, la cerca ----------
const sky = add(new THREE.CylinderGeometry(20, 20, 8, 64, 1, true), new THREE.MeshBasicMaterial({map: campoT, side: THREE.BackSide, fog: false}), [0, 3.5, 0], [0, 0, 0], false);
const domeT = tex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5f97d6'); gr.addColorStop(0.5, '#9ebbd3'); gr.addColorStop(1, '#9ebbd3'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const dome = add(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({map: domeT, side: THREE.BackSide, fog: false}), [0, 0, 0], [0, 0, 0], false);
const ground = add(new THREE.PlaneGeometry(44, 44), M.pasto, [0, 0, 0], [-Math.PI / 2, 0, 0], false);
add(new THREE.PlaneGeometry(4.3, 3.0), M.mine, [0.05, 0.004, -0.3], [-Math.PI / 2, 0, 0], false);
add(new THREE.PlaneGeometry(4.4, 3.4), M.theirs, [4.85, 0.004, -0.15], [-Math.PI / 2, 0, 0], false);
for (let z = -1.8; z <= 1.65; z += 0.46) box(0.07, 1.05, 0.07, M.wood, [2.45, 0.525, z], 0.01);
for (const y of [0.45, 0.88]) box(0.04, 0.09, 3.6, M.wood, [2.45, y, -0.08], 0.01);
const casa = (x, z, ry, s) => add(new THREE.PlaneGeometry(3.2 * s, 3.2 * s), new THREE.MeshLambertMaterial({map: casaT, alphaTest: 0.5, side: THREE.DoubleSide}), [x, 1.6 * s - 0.35 * s, z], [0, ry, 0], false);
casa(-3.4, -3.6, 0.45, 1.2).layers.set(L.AIR); casa(7.6, -4.2, -0.5, 1.1).layers.set(L.AIR); casa(-7.5, -6, 0.6, 1.0).layers.set(L.AIR);

// ---------- matas de tomate ----------
function plant(x, z, s, y0 = 0) {
  const g = new THREE.Group(); g.position.set(x, y0, z); scene.add(g);
  const leafM = paint({color: LEAF}), tomM = paint({color: GREENT, emissive: '#000000'});
  const stem = add(new THREE.CylinderGeometry(0.012, 0.018, 0.5, 8), M.stem, [0, 0.25, 0]); g.add(stem);
  const st = add(new THREE.CylinderGeometry(0.008, 0.008, 0.62, 6), M.stake, [0.05, 0.31, -0.03]); g.add(st);
  for (let i = 0; i < 8; i++) { const a = i * 2.4, h = 0.12 + i * 0.05;
    const l = add(new THREE.SphereGeometry(0.075, 10, 8), leafM, [Math.cos(a) * 0.08, h, Math.sin(a) * 0.08]); l.scale.set(1.2, 0.55, 0.9); l.rotation.y = a; g.add(l); }
  const toms = [];
  for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.4, h = 0.16 + (i % 3) * 0.1;
    const t = add(new THREE.SphereGeometry(0.032, 12, 10), tomM, [Math.cos(a) * 0.1, h, Math.sin(a) * 0.1]); g.add(t); toms.push(t); }
  g.scale.setScalar(s);
  return {g, leafM, tomM, toms, s};
}
const ROWS = [0.4, -0.4, -1.2], PX = [-1.25, -0.55, 0.15, 0.85, 1.55];
const mine = []; for (const z of ROWS) for (const x of [-1.6, -0.9, -0.2, 0.5, 1.2, 1.9]) mine.push(plant(x, z, 0.8));
const theirs = []; for (const z of [0.6, -0.15, -0.9, -1.6]) for (const x of [3.2, 4.0, 4.8, 5.6, 6.4]) theirs.push(plant(x + (rnd() - 0.5) * 0.1, z, 0.85));

// ---------- las ollas ----------
const potGeo = new THREE.LatheGeometry([[0.0, -0.62], [0.17, -0.6], [0.25, -0.48], [0.27, -0.33], [0.23, -0.16], [0.13, -0.07], [0.085, -0.03], [0.095, 0.03], [0.0, 0.03]].map(([r, y]) => new THREE.Vector2(r * 0.55, y * 0.55)), 28);
const spots = [[-0.55, 0.4], [0.15, 0.4]]; for (const z of ROWS) for (const x of PX) if (!spots.some(s => s[0] === x && s[1] === z)) spots.push([x, z]);
const POTS = spots.map(([x, z]) => {
  const pot = add(potGeo, M.clay, [x, 0, z]); const lid = add(new THREE.CylinderGeometry(0.062, 0.062, 0.014, 20), M.lid, [x, 0.024, z]);
  const wet = add(new THREE.CircleGeometry(0.2, 24), M.moist, [x, 0.008, z], [-Math.PI / 2, 0, 0], false);
  const fill = add(new THREE.CylinderGeometry(0.045, 0.045, 0.005, 16), M.water, [x, -0.2, z], [0, 0, 0], false);
  return {x, z, pot, lid, wet, fill};
});
const [P1, P2] = POTS; const P3 = POTS.find(p => p.x === 0.85 && p.z === 0.4);
const hole = add(new THREE.CircleGeometry(0.17, 20), M.hole, [P1.x, 0.009, P1.z], [-Math.PI / 2, 0, 0], false);
const mound = add(new THREE.SphereGeometry(0.2, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.dirt, [P1.x - 0.32, 0, P1.z - 0.1]);
// herramientas
const handle = add(new THREE.CylinderGeometry(0.014, 0.014, 1, 8), M.stake, [0, -5, 0]);
const blade = box(0.15, 0.19, 0.02, M.steel, [0, -5, 0], 0.01);
const bucket = add(new THREE.CylinderGeometry(0.1, 0.08, 0.17, 18, 1, true), M.bucket, [0, -5, 0]);
const stream = add(new THREE.CylinderGeometry(0.012, 0.016, 1, 8), M.water, [0, -5, 0], [0, 0, 0], false);
const handTom = add(new THREE.SphereGeometry(0.045, 14, 12), paint({color: RED, emissive: '#ff3010', emissiveIntensity: 0.25}), [0, -5, 0]);
const UP = new THREE.Vector3(0, 1, 0);
function stick(m, a, b) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  m.position.copy(A).add(B).multiplyScalar(0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(UP, d.normalize()); }

// ---------- el corte de la tierra (explicación) ----------
const DX = 12, DZ = 10;
const dia = new THREE.Group(); scene.add(dia);
const prof = [[0, 92], [60, 88], [95, 130], [165, 228], [330, 272], [480, 248], [590, 180], [625, 120]];
const rAt = py => { for (let i = 1; i < prof.length; i++) if (py <= prof[i][0]) { const [y0, r0] = prof[i - 1], [y1, r1] = prof[i]; return r0 + (r1 - r0) * (py - y0) / (y1 - y0); } return 120; };
const TIPS = [[1092, 230, 1255, 180, 1250, 40], [1058, 360, 1248, 330, 1250, 40], [1070, 480, 1240, 470, 1250, 40],
              [508, 240, 345, 190, 350, 40], [542, 370, 350, 330, 350, 40], [530, 490, 360, 470, 350, 40]];
const cut = tex(1600, 1000, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8a5a3a'); gr.addColorStop(1, '#4f3222'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  brush(g, w, h, '#7a4e32', 120, 40, 0.35);
  for (let i = 0; i < 140; i++) { const x = rnd() * w, y = 60 + rnd() * (h - 60), r = 6 + rnd() * 16; g.beginPath(); g.ellipse(x, y, r, r * 0.7, rnd() * 3, 0, 7);
    g.fillStyle = rnd() < 0.5 ? '#a07050' : '#6b4630'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#3b2418'; g.stroke(); }
  g.fillStyle = '#b48a62'; g.fillRect(0, 0, w, 42); for (let x = 30; x < w; x += 90 + rnd() * 60) line(g, x, 0, x + 20 - rnd() * 40, 40, 4);
  line(g, 0, 42, w, 42, 6);
  // raíces
  const root = (pts, wd) => { for (const [col, ww] of [['#3b2418', wd + 7], ['#f1dfb8', wd]]) { g.strokeStyle = col; g.lineWidth = ww; g.lineCap = 'round'; g.beginPath(); g.moveTo(...pts[0]);
    for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); g.lineTo(...pts[pts.length - 1]); g.stroke(); } };
  root([[1250, 40], [1262, 260], [1228, 520], [1262, 720]], 12); root([[350, 40], [338, 270], [372, 560]], 12);
  for (const [tx, ty, bx, by] of TIPS) root([[bx, by], [(bx + tx) / 2, (by + ty) / 2 + 20], [tx, ty]], 7);
  for (const [x, y, dx, dy] of [[1262, 600, 90, 60], [1240, 400, 110, 30], [338, 420, -100, 40], [372, 520, -80, 90]]) root([[x, y], [x + dx / 2, y + dy / 3], [x + dx, y + dy]], 5);
  // la olla cortada por la mitad
  const outline = (shrink, bottom) => { g.beginPath(); g.moveTo(800 + rAt(0) - shrink, 0);
    for (let py = 0; py <= bottom; py += 10) g.lineTo(800 + rAt(py) - shrink, py);
    for (let py = bottom; py >= 0; py -= 10) g.lineTo(800 - rAt(py) + shrink, py); g.closePath(); };
  outline(0, 625); g.fillStyle = '#c4683a'; g.fill();
  g.save(); g.clip(); for (let i = 0; i < 900; i++) { g.beginPath(); g.arc(500 + rnd() * 600, rnd() * 640, 2 + rnd() * 3.5, 0, 7); g.fillStyle = '#8a4428'; g.fill(); } g.restore();
  g.lineWidth = 9; g.strokeStyle = '#3b2418'; outline(0, 625); g.stroke();
  outline(30, 595); g.fillStyle = '#efe2c8'; g.fill();
  g.save(); outline(30, 595); g.clip(); g.fillStyle = '#4fa8ff'; g.fillRect(0, 175, w, h); g.fillStyle = '#8fd0ff'; g.fillRect(0, 175, w, 14);
  for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(640 + rnd() * 320, 250 + rnd() * 320, 6 + rnd() * 8, 0, 7); g.strokeStyle = '#bfe6ff'; g.lineWidth = 3; g.stroke(); } g.restore();
  g.lineWidth = 6; g.strokeStyle = '#3b2418'; outline(30, 595); g.stroke();
});
const soilSide = paint({color: '#6b4630'}), soilTop = paint({map: tierraT, color: '#c9a47e'});
const block = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 0.8), [soilSide, soilSide, soilTop, soilSide, paint({map: cut}), soilSide]);
block.position.set(DX, 0.5, DZ - 0.4); block.castShadow = block.receiveShadow = true; dia.add(block);
const neck = add(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 20, 1, false, Math.PI / 2, Math.PI), M.clay, [DX, 1.025, DZ]); dia.add(neck); neck.visible = false;
const dlid = add(new THREE.CylinderGeometry(0.062, 0.062, 0.014, 20, 1, false, Math.PI / 2, Math.PI), M.lid, [DX, 1.055, DZ]); dia.add(dlid); dlid.visible = false;
const dplants = [plant(DX + 0.45, DZ - 0.12, 1.15, 1.0), plant(DX - 0.45, DZ - 0.12, 1.0, 1.0)];
dplants.forEach(p => { dia.add(p.g); p.tomM.color.set(RED); });
const dsun = add(new THREE.SphereGeometry(0.22, 24, 16), M.sun, [DX + 0.7, 2.5, DZ - 1.6], [0, 0, 0], false); dia.add(dsun);
const toW = (px, py) => [DX - 0.8 + px / 1000, 1.0 - py / 1000, DZ + 0.014];
const DROPS = Array.from({length: 18}, (_, i) => {
  const [tx, ty, bx, by, ox, oy] = TIPS[i % 6], wx = tx > 800 ? 800 + rAt(ty) - 12 : 800 - rAt(ty) + 12;
  const pts = [[wx, ty], [tx, ty], [(bx + tx) / 2, (by + ty) / 2 + 20], [bx, by], [ox, oy + 30]].map(p => toW(...p));
  const m = add(new THREE.SphereGeometry(0.013, 10, 8), M.water, [0, -5, 0], [0, 0, 0], false); dia.add(m);
  return {m, pts, ph: (i * 0.37) % 1};
});
function along(pts, f) { const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = seg.reduce((a, b) => a + b, 0);
  let d = f * tot, i = 0; while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; } return lerp3(pts[i], pts[i + 1], seg[i] ? d / seg[i] : 0); }

// ---------- luz ----------
const hemi = new THREE.HemisphereLight('#eef6ff', '#8a7050', 0.85); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d0', 2.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 40}); sun.shadow.radius = 4; sun.shadow.bias = -0.0004;
scene.add(sun, sun.target);
const bigSun = add(new THREE.SphereGeometry(0.9, 24, 16), M.sun, [-2, 9, -16], [0, 0, 0], false);
const dlight = new THREE.PointLight('#fff2d8', 1.2, 6, 1.5); dlight.position.set(DX, 2.2, DZ + 1.6); scene.add(dlight);
[bigSun, dsun, ...DROPS.map(d => d.m)].forEach(m => m.layers.set(L.AIR));

// ---------- personas ----------
const FIG = h => h * 2100 / 2000;
const mk = (looks, h) => { const m = L.person({seed: looks.seed, hat: false, apron: false, flour: false, zip: false, holding: 'none', ...looks}, [0, 0, 0], h, 0.32);
  return {m, sh: scene.children[scene.children.length - 1], h}; };
const mateo = mk({seed: 21, hair: '#2a1d14', top: '#f3efe2', topShade: '#d6cdb8', buttons: true, face: 'smirk'}, 1.7);
const nbs = [mk({seed: 5, hair: '#3a2418', top: '#d9534f', topShade: '#b03a36', buttons: false, face: 'happy'}, 1.72),
             mk({seed: 9, hair: '#8d8d8d', top: '#5b8fd9', topShade: '#3f6fb5', buttons: true, face: 'smirk'}, 1.78),
             mk({seed: 13, hair: '#4a2a18', top: '#e0a030', topShade: '#b88020', buttons: false, face: 'happy'}, 1.6)];
function put(p, x, z, dy = 0) { p.m.position.set(x, FIG(p.h) / 2 + dy, z); p.sh.position.set(x, 0.005, z + 0.02); p.sh.visible = dy > -0.3; }
function hide(p) { p.m.position.set(0, -20, 0); p.sh.position.set(0, -20, 0); }
// sombreros dibujados encima del dibujo (el lienzo queda en coordenadas de la figura)
function overlay(p, kind) {
  const g = p.m.userData.canvas.getContext('2d'); g.save(); g.lineWidth = 11; g.strokeStyle = INK; g.lineJoin = 'round';
  if (kind === 'straw') {
    g.beginPath(); g.ellipse(500, 585, 345, 62, 0, 0, 7); g.fillStyle = '#e7c46a'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(335, 585); g.bezierCurveTo(330, 400, 670, 400, 665, 585); g.closePath(); g.fillStyle = '#f0d27e'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(338, 548); g.bezierCurveTo(420, 565, 580, 565, 662, 548); g.lineTo(664, 585); g.bezierCurveTo(580, 600, 420, 600, 336, 585); g.closePath(); g.fillStyle = '#c0392b'; g.fill(); g.stroke();
    for (let x = 380; x < 640; x += 45) { g.lineWidth = 3; g.beginPath(); g.moveTo(x, 470); g.lineTo(x + 8, 540); g.stroke(); }
  } else if (kind === 'cap') {
    g.beginPath(); g.ellipse(640, 600, 175, 42, -0.08, 0, 7); g.fillStyle = '#244a8a'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(255, 610); g.bezierCurveTo(250, 380, 750, 380, 745, 610); g.closePath(); g.fillStyle = '#2f62b8'; g.fill(); g.stroke();
    g.beginPath(); g.arc(500, 420, 16, 0, 7); g.fillStyle = '#244a8a'; g.fill(); g.stroke();
  } else if (kind === 'bun') {
    g.beginPath(); g.arc(500, 500, 85, 0, 7); g.fillStyle = '#4a2a18'; g.fill(); g.stroke();
  }
  g.restore(); p.m.userData.tex.needsUpdate = true;
}
const KIND = ['cap', null, 'bun'];

// ---------- la historia en función del tiempo ----------
var NOW = 0;
const DROUGHT = () => smooth(at(NOW, 30.5, 37.5));
const DOT = (c, k) => new THREE.Color(c);
const cl = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k);
function story(t) {
  const hook = t < 2.95, T = hook ? 27.3 : t;
  const dr = smooth(at(T, 30.5, 37.5)), grow = smooth(at(T, 25, 46)), ripe = smooth(at(T, 30, 44));
  // cielo, sol y suelo
  sun.position.set(...(T > 25.7 && T < 29.9 ? [6 * Math.cos((T - 25.7) * 3), 7, 6 * Math.sin((T - 25.7) * 3)] : [4, 8, 5]));
  sun.intensity = 2.0 + 1.0 * dr; sun.color.copy(cl('#fff0d0', '#ffc070', dr)); hemi.intensity = 0.85 + 0.1 * dr;
  sky.material.color.copy(cl('#ffffff', '#ffd59a', dr)); dome.material.color.copy(sky.material.color); M.pasto.color.copy(cl('#ffffff', '#d9b878', dr)); M.theirs.color.copy(cl('#b8957a', '#e9d2b0', dr));
  scene.fog.color.copy(cl('#cfe0ea', '#f0d6a8', dr)); bigSun.scale.setScalar(1 + 0.6 * dr);
  // matas
  mine.forEach((p, i) => { p.g.scale.setScalar(0.8 + 0.45 * grow); p.toms.forEach((m, j) => { m.visible = j < 2 + Math.round(3 * grow); });
    p.tomM.color.copy(cl(GREENT, RED, ripe)); p.tomM.emissive.copy(cl('#000000', '#ff2a10', ripe)); p.tomM.emissiveIntensity = 0.18 * ripe; });
  theirs.forEach((p, i) => { const w = smooth(at(T, 31 + (i % 5) * 0.6, 37 + (i % 4) * 0.5));
    p.leafM.color.copy(cl(LEAF, DRY, w)); p.g.scale.set(0.85, 0.85 * (1 - 0.5 * w), 0.85); p.g.rotation.z = 0.35 * w * (i % 2 ? 1 : -1);
    p.toms.forEach(m => { m.visible = w < 0.6; }); p.tomM.color.copy(cl(GREENT, '#c46a2a', Math.min(1, w * 1.5))); });
  // ollas: P1 se entierra, P2 después, las demás en el resumen rápido
  POTS.forEach((p, i) => { let on, y = 0;
    if (i === 0) { on = T > 7.3; y = 0.42 * (1 - smooth(at(T, 7.3, 9.6))); }
    else if (i === 1) on = T > 23.3;
    else on = T > 25.7 + (i - 2) * ((29.1 - 25.7) / (POTS.length - 2));
    p.pot.visible = p.lid.visible = p.wet.visible = on; p.pot.position.y = y; p.fill.visible = false;
    p.lid.position.set(p.x, 0.024 + y, p.z); p.lid.rotation.set(0, 0, 0);
    p.wet.scale.setScalar(i === 0 ? smooth(at(T, 11, 14)) : 1); });
  P1.lid.visible = T > 12.6; if (T < 13.6 && T > 12.6) { const k = smooth(at(T, 12.6, 13.6)); P1.lid.position.set(P1.x + 0.15 * (1 - k), 0.024 + 0.35 * (1 - k), P1.z + 0.12 * (1 - k)); }
  P1.fill.visible = T > 10.6 && T < 13.0; P1.fill.position.y = -0.12 + 0.13 * smooth(at(T, 10.6, 11.9));
  if (T > 48.8 && T < 53.3) { const k = smooth(at(T, 49.2, 50.2)); P3.lid.position.set(P3.x - 0.12 * k, 0.024 + 0.22 * k, P3.z + 0.1 * k); P3.lid.rotation.x = -1.1 * k; P3.fill.visible = true; P3.fill.position.y = 0.0; }
  hole.visible = T > 3 && T < 9.6; hole.scale.setScalar(0.3 + 0.7 * smooth(at(T, 3, 6.9)));
  mound.visible = T > 3 && T < 16; mound.scale.set(1, 0.2 + 0.8 * smooth(at(T, 3, 6.9)), 1);
  [handle, blade, bucket, stream, handTom].forEach(m => { m.position.y = -5; m.visible = true; }); stream.visible = false;
  // Mateo
  let x = -0.95, z = 0.85, face = 'smirk', reach, reachL, lean = 0, walk, blink = false, tilt = 0;
  const dig = (spot, k) => { const yb = 0.02 + 0.18 * Math.abs(Math.sin(k)); const b = [spot.x - 0.08, yb, spot.z + 0.12], hd = [spot.x - 0.3, yb + 0.72, spot.z + 0.3];
    stick(handle, b, hd); blade.position.set(...b); blade.quaternion.copy(handle.quaternion); reach = hd; reachL = lerp3(b, hd, 0.55); lean = 8; };
  if (hook) { x = 0.45; z = 0.85; lean = 10; reach = [0.62, 0.3, 0.55]; face = 'smirk'; }
  else if (T < 7.3) { dig(P1, (T - 3) * 4.2); face = T < 5 ? 'happy' : 'smirk'; }
  else if (T < 10.3) { const py = P1.pot.position.y; reach = [P1.x + 0.08, 0.06 + py, P1.z + 0.04]; reachL = [P1.x - 0.08, 0.06 + py, P1.z + 0.04]; lean = 14; }
  else if (T < 12.6) { const tip = smooth(at(T, 10.3, 10.8)) * (1 - smooth(at(T, 12.0, 12.5)));
    const bp = [P1.x + 0.16, 0.34, P1.z + 0.06]; bucket.position.set(...bp); bucket.rotation.set(0, 0, 1.25 * tip); reach = [bp[0] + 0.07, bp[1] + 0.06, bp[2]];
    if (T > 10.6 && T < 11.95) { stream.visible = true; stick(stream, [bp[0] - 0.09, bp[1] + 0.02, bp[2]], [P1.x, 0.02, P1.z]); } }
  else if (T < 13.6) { reach = [P1.lid.position.x, P1.lid.position.y + 0.02, P1.lid.position.z]; lean = 10; }
  else if (T < 16.5) { const k = smooth(at(T, 13.6, 16.3)); x = -0.95 + 0.7 * k; walk = k > 0 && k < 1 ? k * 14 : undefined; }
  else if (T < 23.4) { x = -0.25; dig(P2, (T - 16.5) * 4.2); }
  else if (T < 25.7) { x = -0.25; face = 'smirk'; blink = T > 24.6 && T < 24.68; tilt = 4; }
  else if (T < 29.9) { const i = Math.min(POTS.length - 1, 2 + Math.floor((T - 25.7) / ((29.1 - 25.7) / (POTS.length - 2)))); x = POTS[i].x - 0.38; z = POTS[i].z + 0.42; lean = 12; reach = [POTS[i].x, 0.05, POTS[i].z]; }
  else if (T < 39.4) { const p = POTS[POTS.length - 1]; x = p.x - 0.4; z = p.z + 0.45; const bp = [p.x + 0.12, 0.34, p.z + 0.06];
    const tip = 0.5 + 0.5 * Math.sin(T * 1.3); bucket.position.set(...bp); bucket.rotation.set(0, 0, 1.0 * tip); reach = [bp[0] + 0.07, bp[1] + 0.06, bp[2]];
    if (tip > 0.55) { stream.visible = true; stick(stream, [bp[0] - 0.09, bp[1] + 0.02, bp[2]], [p.x, 0.02, p.z]); } }
  else if (T < 48.2 || T > 63.6) { x = 0.5; z = 0.92; face = T > 43.5 ? 'happy' : 'smirk';
    if (T > 43.5) { const tp = [0.72, 1.12, 1.0]; handTom.position.set(...tp); reach = [tp[0] + 0.03, tp[1] - 0.02, tp[2]]; }
    blink = T > 64.7 && T < 64.95; tilt = T > 63.6 ? 5 : 0; }
  else { x = 0.45; z = 0.85; face = 'smirk'; reach = [P3.lid.position.x, P3.lid.position.y + 0.02, P3.lid.position.z]; lean = 10; }
  put(mateo, x, z); L.face(mateo.m);
  L.act(mateo.m, {face, reach, reachL, lean, walk, blink, tilt}); overlay(mateo, 'straw');
  // vecinos
  const atFence = hook || (T > 14.6 && T < 23.35) || (T > 43.5 && T < 53.3), inField = T > 39.4 && T < 43.5;
  nbs.forEach((p, i) => {
    if (!atFence && !inField) { hide(p); return; }
    const FZ = [-0.55, 0.05, 0.65][i];
    if (atFence) { const peek = hook || T > 43.5 ? 1 : smooth(at(T, 14.6 + i * 0.25, 15.3 + i * 0.25)); put(p, 2.85 + (i === 1 ? 0.1 : 0), FZ, -0.55 * (1 - peek)); }
    else put(p, [4.3, 4.85, 4.2][i], [-0.7, 0.05, 0.75][i]);
    L.face(p.m);
    const laugh = atFence && T < 43;
    const pose = laugh ? {face: i === 1 ? 'smirk' : 'happy', tilt: 7 * Math.sin(NOW * 13 + i), lean: 4 * Math.sin(NOW * 9 + i)}
      : inField ? {face: 'tired', tilt: -6, lean: -3} : {face: 'shock', tilt: 0, lean: 6};
    if (laugh && i === 0) pose.reach = [2.25, 1.2, FZ + 0.1];
    if (laugh && i === 1 && T > 17.5 && T < 20.5) pose.reach = [2.9 + 0.05 * Math.cos(NOW * 12), 1.66 + 0.05 * Math.sin(NOW * 12), FZ + 0.18];
    if (laugh && i === 2) pose.wave = 25 + 15 * Math.sin(NOW * 10);
    pose.blink = Math.sin(NOW * 2.1 + i * 2) > 0.985;
    L.act(p.m, pose); if (KIND[i]) overlay(p, KIND[i]);
  });
  // el corte
  dia.visible = t > 53.0 && t < 63.7;
  DROPS.forEach(d => { const f = ((NOW * 0.33 + d.ph) % 1); d.m.position.set(...along(d.pts, f)); d.m.scale.setScalar(f > 0.9 ? (1 - f) * 10 : 1); });
}

// ---------- cámara ----------
const arc = (c, r, th, y) => { camera.position.set(c[0] + r * Math.sin(th), y, c[2] + r * Math.cos(th)); camera.lookAt(...c); };
const look = (a, b, la, lb) => k => { camera.position.set(...mix(a, b, smooth(k))); camera.lookAt(...mix(la, lb || la, smooth(k))); };
const face = p => [p.m.position.x, p.m.position.y + FIG(p.h) * 0.16, p.m.position.z];
const shot = (from, to, cam, focus, zoom = {start: 0.9, creep: 0.1}) => ({from, to, zoom, focusOn: () => focus(), camera(t, k) { cam(k, t); story(t); }});

// subtítulos: cada frase en trozos cortos, con el tiempo repartido por letras
const FR = [[0.0, 2.5, '¿Por qué enterró ollas de barro en su huerta?'], [3.01, 6.88, 'Cada mañana, Don Mateo cavaba un hoyo junto a sus tomates'],
  [7.3, 9.99, 'y hundía una vasija de arcilla hasta el cuello.'], [10.66, 11.8, 'Luego la llenaba de agua,'], [12.13, 14.27, 'la tapaba y seguía con la siguiente.'],
  [14.61, 17.6, 'Sus vecinos se asomaban por la cerca y se reían.'], [17.6, 19.2, 'Le decían que estaba loco,'], [19.2, 21.4, 'que el agua se iba a perder bajo la tierra'],
  [21.4, 23.29, 'y que estaba desperdiciando su tiempo.'], [24.01, 25.23, 'Mateo no respondía.'], [25.7, 29.12, 'Solo sonreía y seguía enterrando ollas entre sus cultivos.'],
  [29.93, 31.2, 'Pasaron las semanas'], [31.2, 33.2, 'y llegó una sequía terrible.'], [33.2, 35.5, 'El sol quemó los campos del pueblo.'], [35.5, 36.9, 'Las hojas se secaron'],
  [36.9, 38.9, 'y la tierra se partió como cristal.'], [39.5, 41.37, 'Todos perdieron sus cosechas.'], [41.8, 43.27, 'Todos, menos Mateo.'], [43.62, 44.78, 'Su huerta seguía verde,'],
  [45.07, 47.58, 'fresca y llena de frutos brillantes.'], [48.19, 48.68, '¿El secreto?'], [49.33, 49.88, 'No era magia,'], [50.21, 52.89, 'sino una técnica agrícola real y milenaria.'],
  [53.21, 55.14, 'El barro sin esmaltar es poroso.'], [55.7, 57.4, 'Cuando las raíces tienen sed,'], [57.4, 58.5, 'absorben el agua'], [58.5, 59.9, 'que se filtra gota a gota'],
  [59.9, 61.24, 'a través de las paredes de la olla,'], [61.61, 62.41, 'sin evaporarse'], [62.69, 64.58, 'ni desperdiciar una sola gota.']];
const CAPS = [];
for (const [a, b, text] of FR) { const chunks = []; let cur = '';
  for (const w of text.split(' ')) { if (cur && (cur + ' ' + w).length > 16) { chunks.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; } chunks.push(cur);
  const tot = chunks.reduce((s, c) => s + c.length, 0); let t0 = a;
  chunks.forEach(c => { const t1 = t0 + (b - a) * c.length / tot; CAPS.push([t0, Math.min(t1 + 0.12, 65.5), c]); t0 = t1; }); }

const G = [0.05, 0.8, -0.2];
L.play({
  seconds: 65.5, fade: 0, captions: CAPS,
  shots: [
    shot(0, 2.95, k => arc([0.2, 0.7, 0.1], 3.4, 0.25 + 1.0 * smooth(k), 2.3 - 0.4 * k), () => face(mateo), {start: 0.85, creep: 0.08}),
    shot(2.95, 7.3, look([-0.05, 1.3, 2.15], [-0.25, 1.22, 1.85], [-0.75, 0.7, 0.55]), () => [P1.x, 0.2, P1.z], {start: 0.9, creep: 0.1}),
    shot(7.3, 10.3, look([-0.12, 0.6, 1.3], [-0.2, 0.52, 1.12], [-0.55, 0.18, 0.4]), () => [P1.x, 0.12, P1.z], {start: 0.95, creep: 0.12}),
    shot(10.3, 12.1, look([-0.38, 0.78, 0.78], [-0.4, 0.72, 0.72], [-0.55, 0.0, 0.4]), () => [P1.x, 0.03, P1.z], {start: 1.0, creep: 0.12}),
    shot(12.1, 14.6, look([-0.3, 0.72, 0.95], [1.0, 1.6, 2.7], [-0.55, 0.05, 0.4], [0.3, 0.3, -0.2]), () => [P1.x, 0.05, P1.z], {start: 0.95, creep: 0}),
    shot(14.6, 17.6, look([-1.65, 1.42, 1.45], [-1.45, 1.38, 1.25], [2.9, 1.25, 0.0]), () => lerp3(face(mateo), face(nbs[1]), smooth(at(NOW, 15.0, 15.8))), {start: 0.9, creep: 0.1}),
    shot(17.6, 20.4, look([1.75, 1.5, 0.95], [1.9, 1.46, 0.75], [2.9, 1.4, 0.0]), () => face(nbs[1]), {start: 0.9, creep: 0.12}),
    shot(20.4, 23.3, k => arc([-0.05, 0.85, 0.55], 1.7, 0.1 + 1.2 * smooth(k), 1.35), () => face(mateo), {start: 0.88, creep: 0.06}),
    shot(23.3, 25.7, look([0.75, 1.42, 2.15], [0.6, 1.4, 1.95], [-0.25, 1.3, 0.85]), () => face(mateo), {start: 0.95, creep: 0.14}),
    shot(25.7, 29.9, look([3.6, 4.2, 4.6], [3.0, 3.7, 4.1], G), () => G, {start: 0.8, creep: 0.08}),
    shot(29.9, 33.2, look([0.2, 0.9, 3.2], [0.3, 1.1, 3.4], [-1.6, 7.5, -14], [0.6, 0.6, -0.8]), () => [0, 0.6, -0.8], {start: 0.85, creep: 0.06}),
    shot(33.2, 35.5, look([5.4, 1.7, 3.1], [5.0, 1.6, 2.7], [4.6, 0.35, -0.6]), () => [4.8, 0.4, -0.2], {start: 0.85, creep: 0.08}),
    shot(35.5, 38.9, look([4.25, 0.42, 1.25], [4.2, 0.36, 1.05], [4.05, 0.2, 0.55]), () => [4.0, 0.25, 0.6], {start: 0.95, creep: 0.12}),
    shot(38.9, 43.5, k => { const c = smooth(at(k, 0.45, 1)); camera.position.set(...mix([5.9, 1.45, 2.2], [3.7, 2.7, 1.8], c)); camera.lookAt(...mix([4.5, 1.15, 0.0], [0.2, 0.4, -0.2], c)); },
         () => lerp3(face(nbs[1]), [0.4, 0.5, 0.2], smooth(at(NOW, 41.3, 42.6))), {start: 0.85, creep: 0.05}),
    shot(43.5, 48.2, k => arc([0.5, 1.0, 0.75], 1.75, -0.9 + 1.9 * smooth(k), 1.25), () => face(mateo), {start: 0.85, creep: 0.06}),
    shot(48.2, 53.0, look([1.7, 1.35, 1.95], [1.08, 0.56, 0.78], [0.95, 0.7, 0.35], [0.85, 0.08, 0.4]), () => lerp3(face(nbs[1]), [P3.x, 0.1, P3.z], smooth(at(NOW, 49.0, 50.4))), {start: 0.88, creep: 0.06}),
    shot(53.0, 55.7, look([DX + 0.05, 0.72, DZ + 2.6], [DX + 0.27, 0.68, DZ + 0.62], [DX, 0.6, DZ], [DX + 0.27, 0.67, DZ]), () => [DX + 0.27, 0.67, DZ], {start: 0.85, creep: 0.05}),
    shot(55.7, 61.6, look([DX + 0.8, 0.85, DZ + 1.35], [DX - 0.15, 0.72, DZ + 1.05], [DX + 0.35, 0.62, DZ], [DX + 0.05, 0.6, DZ]), () => [DX + 0.3, 0.65, DZ], {start: 0.88, creep: 0.06}),
    shot(61.6, 63.65, look([DX + 0.1, 0.55, DZ + 1.7], [DX + 0.05, 0.6, DZ + 1.5], [DX + 0.25, 1.35, DZ - 0.6]), () => [DX + 0.3, 0.9, DZ], {start: 0.82, creep: 0.06}),
    shot(63.65, 65.5, look([1.2, 1.4, 2.25], [1.05, 1.38, 2.05], [0.5, 1.3, 0.92]), () => face(mateo), {start: 0.95, creep: 0.12}),
  ],
  world(t) { NOW = t; },
});
