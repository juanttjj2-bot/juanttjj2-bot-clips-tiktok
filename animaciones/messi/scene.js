// «Lionel Messi» · 9:16. Voz: voz.wav · música y efectos: sfx.wav (sfx.py) · tiempos: tiempos.json.
// Mundo 3D real (geometría + texturas pintadas en el código); solo los personajes son stickman 2D (también de espaldas).
// Gancho: dron de ~2.3 s que baja hasta Lionel. Siempre hay alguien burlándose de él hasta el triunfo.
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#a8c8ec', fog: '#eadcc8', fogDensity: 0.006, exposure: 1.15, focus: 6, blur: 5, bloom: [0.7, 0.55, 0.75], seed: 8080});
const {THREE, scene, camera, rnd, tex, add, INK, at, mix, smooth} = L;
camera.position.set(0, 8, 20);
const J = await (await fetch('/scene/tiempos.json')).json(), B = J.B;
const C = c => new THREE.Color(c), V = (x, y, z) => new THREE.Vector3(x, y, z);
const c01 = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k;
const loader = new THREE.TextureLoader();
const img = (f, rep) => new Promise(ok => loader.load('/scene/img/' + f, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } ok(t); }));

const ONE = ['arbol-barrio','jacaranda','palmera','banca','cerca-madera','cartel-madera','conos','farol-calle','banderas-guirnalda','regla-altura','frasco-medicina','maleta','servilleta','pluma','copa-mundo','medalla-oro','silla','mesa-restaurante','bolsa-deporte','pizarra-tactica','telefono-antiguo','reloj-pared','botines','contrato','balon'];
const T = Object.fromEntries(await Promise.all(ONE.map(async n => [n, await img(n + '.png')])));
const MV = ['avion','autobus'];
const VIEWS = Object.fromEntries(await Promise.all(MV.map(async n => [n, await Promise.all(['000', '045', '090', '135', '180'].map(a => img(`${n}-${a}.png`)))])));
const TX = Object.fromEntries(await Promise.all(['suelo-tierra','suelo-calle','suelo-pasto','suelo-baldosa','suelo-estadio'].map(async n => [n, await img(n + '.jpg', [1, 1])])));
const PANC = {}; const PAN = Object.fromEntries(await Promise.all(['cielo-dia', 'cielo-amanecer', 'cielo-atardecer', 'cielo-nublado'].map(async n => [n, await img(n + '.jpg')])));
for (const k in PAN) { const im = PAN[k].image, W = 1024, Hh = 512, c = document.createElement('canvas'); c.width = W; c.height = Hh * 2; const g = c.getContext('2d');
  g.drawImage(im, 0, Hh, W, Hh); const d = g.getImageData(0, Hh, W, 12).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
  const n = d.length / 4, top = `rgb(${r / n | 0},${gg / n | 0},${b / n | 0})`, deep = `rgb(${Math.min(255, r / n * 1.05 + 12) | 0},${Math.min(255, gg / n * 1.05 + 12) | 0},${Math.min(255, b / n * 1.1 + 16) | 0})`;
  const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, deep); gr.addColorStop(1, top); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
  const fade = g.createLinearGradient(0, Hh, 0, Hh + 110); fade.addColorStop(0, top); fade.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = fade; g.fillRect(0, Hh, W, 110);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(6, 140 / 64); PAN[k] = t; PANC[k] = new THREE.Color(deep); }
const SPR = [];
function spr(key, x, z, h, opts = {}) {
  const t = T[key], m = new THREE.SpriteMaterial({map: t, alphaTest: opts.at ?? 0.5, fog: opts.fog ?? true});
  const s = new THREE.Sprite(m); s.center.set(0.5, opts.mid ? 0.5 : 0); s.userData.ar = t.image.width / t.image.height; s.userData.h = h; s.userData.flip = opts.flip ? -1 : 1;
  s.scale.set(h * s.userData.ar * s.userData.flip, h, 1); s.position.set(x, opts.y ?? 0, z); s.layers.set(L.AIR); scene.add(s);
  m.userData.base = C(opts.tint || '#ffffff'); m.userData.glow = !!opts.glow; SPR.push(m); return s;
}
function setH(s, h) { s.userData.h = h; s.scale.set(h * s.userData.ar * s.userData.flip, h, 1); }
function setMap(s, t) { s.material.map = t; s.userData.ar = t.image.width / t.image.height; setH(s, s.userData.h); }
const MVS = [];
function veh(key, x, z, h, yaw, opts = {}) { const s = spr('jacaranda', x, z, h, opts); setMap(s, VIEWS[key][0]); s.userData.key = key; s.userData.yaw = yaw; MVS.push(s); return s; }
const vR = new THREE.Vector3();
function camRight() { camera.updateMatrixWorld(); vR.setFromMatrixColumn(camera.matrixWorld, 0); vR.y = 0; vR.normalize(); }
function views() { camRight();
  for (const s of MVS) { if (!s.visible || s.userData.pose) continue; const fx = Math.sin(s.userData.yaw), fz = Math.cos(s.userData.yaw), cx = camera.position.x - s.position.x, cz2 = camera.position.z - s.position.z, cl = Math.hypot(cx, cz2) || 1;
    const a = Math.atan2(fx * vR.x + fz * vR.z, (fx * cx + fz * cz2) / cl), k = Math.min(4, Math.round(Math.abs(a) / (Math.PI / 4))), t = VIEWS[s.userData.key][k];
    s.material.map = t; s.userData.ar = t.image.width / t.image.height; s.userData.flip = a < 0 ? -1 : 1; setH(s, s.userData.h); } }
// una pose de perfil (dibujada mirando a la izquierda) que avanza hacia (dx, dz)
function poseTo(s, tx, h, dx, dz) { camRight(); s.userData.pose = true; s.material.map = tx; s.userData.ar = tx.image.width / tx.image.height; s.userData.flip = (dx * vR.x + dz * vR.z) > 0 ? -1 : 1; setH(s, h); }
const puffT = tex(128, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(0.5, 'rgba(255,255,255,0.4)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h); });
const drift = (n, col, size, up) => { const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), seed = Array.from({length: n}, () => [rnd(), rnd(), rnd()]); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.PointsMaterial({color: col, size, transparent: true, opacity: 0.85, depthWrite: false, map: puffT, toneMapped: !up, blending: up ? THREE.AdditiveBlending : THREE.NormalBlending});
  const pts = new THREE.Points(g, m); pts.layers.set(L.AIR); pts.frustumCulled = false; scene.add(pts);
  return {pts, upd(c, t, speed, span = 12) { for (let i = 0; i < n; i++) { const [a, b, cc] = seed[i]; const u = ((cc * 8 + t * speed) % 8 + 8) % 8;
    p[i * 3] = c.x + (a - 0.5) * span + Math.sin(t * 0.7 + i) * 0.3; p[i * 3 + 2] = c.z + (b - 0.5) * span; p[i * 3 + 1] = up ? c.y - 3 + u : c.y + 4 - u; } g.attributes.position.needsUpdate = true; }}; };

// ---------- el mundo 3D: potrero, club, aeropuerto, restaurante y estadio (geometría + texturas pintadas) ----------
const {paint, box, brush, line, shade} = L;
const sky = add(new THREE.CylinderGeometry(70, 70, 140, 96, 1, true), new THREE.MeshBasicMaterial({map: PAN['cielo-dia'], side: THREE.BackSide, fog: false}), [0, 62, 0], [0, 0, 0], false);
const rep = (t, a, b) => { t = t.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(a, b); t.needsUpdate = true; return t; };
const plane = (tx, x0, x1, z0, z1, y, ra = 3) => { const m = add(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshLambertMaterial({map: rep(TX[tx], (x1 - x0) / ra, (z1 - z0) / ra)}), [(x0 + x1) / 2, y, (z0 + z1) / 2], [-Math.PI / 2, 0, 0], true); m.receiveShadow = true; return m; };
const ZN = {P: [0, 3.5], C: [40, 3.0], A: [-40, 3.0], R: [80, 3.0], S: [120, 3.0]};
// texturas pintadas
const wallT = c => tex(256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); brush(g, w, h, shade(c, 0.06), 60, 40, 0.35); brush(g, w, h, shade(c, -0.07), 40, 30, 0.25); }, [2, 1.5]);
const brickT = tex(256, 256, (g, w, h) => { g.fillStyle = '#b8583f'; g.fillRect(0, 0, w, h); for (let r = 0; r < 12; r++) for (let k = -1; k < 6; k++) { g.fillStyle = shade('#c46a4a', (rnd() - 0.5) * 0.08); g.fillRect(k * 44 + (r % 2) * 22 + 2, r * 21 + 2, 40, 17); } }, [2, 1.5]);
const roofT = c => tex(256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); for (let r = 0; r < 10; r++) line(g, 0, r * 26, w, r * 26, 3, shade('#5a2a1a', -0.1)); brush(g, w, h, shade(c, 0.08), 40, 30, 0.3); }, [2, 1]);
const glassT = tex(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#9ed4f4'); gr.addColorStop(1, '#4a86c0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let k = 0; k <= 4; k++) { line(g, k * 64, 0, k * 64, h, 6, '#e8eef2'); } line(g, 0, h / 2, w, h / 2, 6, '#e8eef2'); }, [3, 1]);
const crowdT = tex(512, 256, (g, w, h) => { g.fillStyle = '#4a3a5a'; g.fillRect(0, 0, w, h); const cs = ['#e8c24a', '#d8483a', '#5aa0e0', '#f0f0f0', '#5ac07a', '#e07ab8']; for (let i = 0; i < 1400; i++) { g.fillStyle = cs[i % 6]; g.beginPath(); g.arc(rnd() * w, rnd() * h, 3 + rnd() * 3, 0, 7); g.fill(); } }, [10, 1]);
const netT = tex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16, h); g.moveTo(0, i * 16); g.lineTo(w, i * 16); g.stroke(); } }, [4, 2]);
const ballT = tex(128, 128, (g, w, h) => { g.fillStyle = '#fafafa'; g.fillRect(0, 0, w, h); g.fillStyle = '#222'; for (const [x, y] of [[20, 30], [64, 64], [108, 30], [40, 100], [90, 104]]) { g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; g.lineTo(x + 16 * Math.cos(a), y + 16 * Math.sin(a)); } g.closePath(); g.fill(); } });
const M = {
  wall: c => paint({map: wallT(c)}), roof: c => paint({map: roofT(c)}), brick: paint({map: brickT}), glass: paint({map: glassT, roughness: 0.2, metalness: 0.1, emissive: '#3a6a9a', emissiveIntensity: 0.25}),
  wood: paint({color: '#b07a48'}), woodD: paint({color: '#6a4a30'}), metal: paint({color: '#c8cdd2', metalness: 0.4, roughness: 0.4}), white: paint({color: '#f4f2ea'}), dark: paint({color: '#33353c'}),
  net: new THREE.MeshBasicMaterial({map: netT, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: true}), crowd: paint({map: crowdT, side: THREE.DoubleSide, roughness: 1}),
  light: new THREE.MeshBasicMaterial({color: '#fff4d0', toneMapped: false}), flag: new THREE.MeshBasicMaterial({color: '#e8483a', side: THREE.DoubleSide}), win: paint({color: '#bfe4ff', emissive: '#7ab4e0', emissiveIntensity: 0.5}),
  awn: paint({color: '#d8483a'}), grass: paint({color: '#4ea04a'}), ball: paint({map: ballT, roughness: 0.6}), stripe: paint({color: '#f4f4f4'}), steel: paint({color: '#9aa2ac', metalness: 0.5, roughness: 0.35}),
};
const house = (x, z, w, d, h, wc, rc, yaw = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; scene.add(g);
  const part = (m) => { g.add(m); scene.remove(m); m.position.sub(g.position); return m; };
  const wallM = box(w, h, d, M.wall(wc), [x, h / 2, z], 0.03); scene.remove(wallM); g.add(wallM); wallM.position.set(0, h / 2, 0);
  const roof = add(new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.55, 4), M.roof(rc), [x, h + h * 0.27, z], [0, Math.PI / 4, 0]); roof.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); scene.remove(roof); g.add(roof); roof.position.set(0, h + h * 0.27, 0);
  for (const sx of [-1, 1]) { const wn = box(w * 0.2, h * 0.28, 0.06, M.win, [0, 0, 0], 0.01); scene.remove(wn); g.add(wn); wn.position.set(sx * w * 0.28, h * 0.58, d / 2 + 0.02);
    const fr = box(w * 0.24, h * 0.32, 0.04, M.white, [0, 0, 0], 0.01); scene.remove(fr); g.add(fr); fr.position.set(sx * w * 0.28, h * 0.58, d / 2 + 0.005); }
  const door = box(w * 0.16, h * 0.55, 0.06, M.woodD, [0, 0, 0], 0.01); scene.remove(door); g.add(door); door.position.set(0, h * 0.275, d / 2 + 0.02);
  return g; };
const goal = (x, z, yaw = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; scene.add(g);
  const put = (m, p) => { scene.remove(m); g.add(m); m.position.set(...p); return m; };
  for (const sx of [-1.6, 1.6]) put(add(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 10), M.stripe, [0, 0, 0]), [sx, 1.1, 0]);
  put(add(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 10), M.stripe, [0, 0, 0], [0, 0, Math.PI / 2]), [0, 2.2, 0]);
  put(add(new THREE.PlaneGeometry(3.2, 2.2), M.net, [0, 0, 0], [0, 0, 0], false), [0, 1.1, -1.0]);
  for (const sx of [-1.6, 1.6]) put(add(new THREE.PlaneGeometry(1.0, 2.2), M.net, [0, 0, 0], [0, Math.PI / 2, 0], false), [sx, 1.1, -0.5]);
  return g; };
// ===== Zona P: el potrero de barrio (Rosario) =====
plane('suelo-tierra', -60, 60, -60, 40, 0, 5); plane('suelo-tierra', -14, 14, -9, 9, 0.01, 3);
goal(0, -8.2); goal(-12, 2, Math.PI / 2); goal(12, 2, -Math.PI / 2);
house(-14, -10, 6, 4.5, 3.6, '#f2d27a', '#b84a32'); house(-6, -13, 5, 4, 3.2, '#9ad0e8', '#a8442e', 0.1); house(8, -12, 6, 4.5, 3.8, '#e89a9a', '#8a3a2a', -0.1); house(16, -8, 5, 4, 3.4, '#f0e6c8', '#b05a3a', 0.4);
house(-20, -2, 5, 4, 3.4, '#c8e0a0', '#a8442e', 0.9); house(20, 4, 5, 4.4, 3.5, '#f0c890', '#8a3a2a', -0.8);
[[-9, 6], [9, 6.5], [-17, 8], [19, 9], [-24, -8], [25, -4]].forEach(([x, z]) => spr(['jacaranda', 'arbol-barrio', 'palmera'][Math.abs(x) % 3 | 0], x, z, 4.2 + rnd() * 1.4));
for (let x = -14; x <= 14; x += 1.8) spr('cerca-madera', x, 9.2, 0.8);
spr('banca', -10.5, 7.6, 0.85); spr('conos', -2.2, 6.0, 0.4); spr('conos', 2.4, 6.2, 0.4); spr('cartel-madera', 6.5, 7.2, 1.2); spr('farol-calle', 11, 8, 3.0, {glow: true}); spr('farol-calle', -11, 8.4, 3.0, {glow: true}); spr('banderas-guirnalda', 0, 10.4, 2.4);
// ===== Zona C: oficinas del club =====
plane('suelo-calle', 22, 58, -4, 12, 0.01, 4); plane('suelo-pasto', 22, 58, -30, -4, 0.01, 5);
const CL = ZN.C; box(16, 7, 7, M.glass, [CL[0], 3.5, -8], 0.05); box(16.6, 0.5, 7.6, M.white, [CL[0], 7.2, -8], 0.03); box(16, 0.4, 3, M.white, [CL[0], 0.2, -3.2], 0.02); box(14, 0.4, 2, M.white, [CL[0], 0.5, -2.6], 0.02);
for (const sx of [-6, -2, 2, 6]) add(new THREE.CylinderGeometry(0.35, 0.4, 6, 16), M.white, [CL[0] + sx, 3.0, -4.4]);
box(5, 2.8, 0.2, M.woodD, [CL[0], 1.6, -4.6], 0.02);
box(10, 8, 6, M.brick, [CL[0] - 15, 4, -12], 0.04); box(8, 6, 6, M.wall('#e8dcc0'), [CL[0] + 15, 3, -14], 0.04);
for (const sx of [-5, 5]) { add(new THREE.CylinderGeometry(0.05, 0.05, 6, 8), M.steel, [CL[0] + sx, 3, 2.4]); const fl = add(new THREE.PlaneGeometry(1.6, 1.0), M.flag, [CL[0] + sx + 0.85, 5.3, 2.4], [0, 0, 0], false); }
[[CL[0] - 10, 5], [CL[0] + 10, 6], [CL[0] - 20, 0], [CL[0] + 20, 1]].forEach(([x, z]) => spr('palmera', x, z, 5 + rnd()));
spr('banca', CL[0] - 6, 6.2, 0.85); spr('farol-calle', CL[0] + 8, 7, 3.0, {glow: true}); spr('farol-calle', CL[0] - 8, 7, 3.0, {glow: true});
// ===== Zona A: aeropuerto =====
plane('suelo-calle', -70, -10, -14, 12, 0.01, 5); plane('suelo-pasto', -70, -10, -40, -14, 0.01, 5);
const AP = ZN.A; box(18, 5, 6, M.glass, [AP[0] - 2, 2.5, -12.5], 0.05); box(19, 0.5, 8, M.white, [AP[0] - 2, 5.2, -12.5], 0.03); box(6, 3, 5, M.wall('#e8e4d8'), [AP[0] + 15, 1.5, -12], 0.04);
for (let x = -16; x <= 16; x += 4) box(1.6, 0.04, 0.2, M.stripe, [AP[0] + x, 0.03, 0.2], 0.01);
const AVION = veh('avion', AP[0] + 3.5, -3.6, 4.2, -1.1), BUS = veh('autobus', AP[0] - 11, -3, 2.6, 0.8);
spr('farol-calle', AP[0] + 12, 6, 3.0, {glow: true}); spr('farol-calle', AP[0] - 12, 6, 3.0, {glow: true}); spr('conos', AP[0] - 4, 0.8, 0.4); spr('conos', AP[0] + 8, 0.6, 0.4);
// ===== Zona R: el restaurante (terraza) =====
plane('suelo-pasto', 55, 105, -30, 14, 0.01, 5); plane('suelo-baldosa', 70, 90, -6, 8, 0.012, 2.2); plane('suelo-calle', 55, 105, 8, 14, 0.011, 4);
const RS = ZN.R; box(14, 4.4, 6, M.wall('#f2dcb0'), [RS[0], 2.2, -9.5], 0.04); box(14.4, 0.4, 6.4, M.roof('#a8442e'), [RS[0], 4.5, -9.5], 0.03);
box(14, 0.15, 3.2, M.awn, [RS[0], 3.4, -5.0], 0.02, [0.18, 0, 0]); for (const sx of [-6.5, 6.5]) add(new THREE.CylinderGeometry(0.07, 0.07, 3.3, 8), M.steel, [RS[0] + sx, 1.65, -3.5]);
for (const sx of [-4, 4]) box(1.6, 1.8, 0.08, M.win, [RS[0] + sx, 2.0, -6.5], 0.01); box(1.4, 2.4, 0.1, M.woodD, [RS[0], 1.2, -6.52], 0.01);
const TBL = []; for (const [tx, tz] of [[RS[0] + 0.4, 1.6], [RS[0] - 4.5, -2.4], [RS[0] + 5.2, -2.2]]) { add(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 24), M.white, [tx, 0.76, tz]); add(new THREE.CylinderGeometry(0.06, 0.1, 0.74, 10), M.steel, [tx, 0.37, tz]); add(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 16), M.steel, [tx, 0.015, tz]); TBL.push([tx, tz]);
  for (const a of [0.6, 2.4, 4.2]) { const cx = tx + 1.05 * Math.sin(a), cz = tz + 1.05 * Math.cos(a); box(0.42, 0.06, 0.42, M.woodD, [cx, 0.46, cz], 0.01, [0, a, 0]); box(0.42, 0.5, 0.05, M.woodD, [cx + 0.2 * Math.sin(a), 0.72, cz + 0.2 * Math.cos(a)], 0.01, [0, a, 0]); for (const [ox, oz] of [[-0.17, -0.17], [0.17, 0.17], [-0.17, 0.17], [0.17, -0.17]]) add(new THREE.CylinderGeometry(0.025, 0.025, 0.46, 6), M.steel, [cx + ox, 0.23, cz + oz]); } }
[[RS[0] - 10, 4], [RS[0] + 11, 5], [RS[0] - 12, -6]].forEach(([x, z]) => spr('palmera', x, z, 5 + rnd())); spr('jacaranda', RS[0] + 10, -8, 5.5); spr('farol-calle', RS[0] - 8, 7, 3.0, {glow: true}); spr('farol-calle', RS[0] + 8, 7, 3.0, {glow: true}); spr('banderas-guirnalda', RS[0], -4.6, 2.2);
// ===== Zona S: el estadio =====
plane('suelo-pasto', 90, 150, -50, 30, 0.01, 6); const ST = ZN.S;
const bowl = new THREE.LatheGeometry([[13, 0], [13.6, 0.9], [17, 5], [17.4, 9], [18.2, 9.2], [18.2, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 72); const BOWL = add(bowl, M.crowd, [ST[0], 0, -4], [0, 0, 0]); BOWL.scale.set(1.15, 1, 1);
const pitch = add(new THREE.CircleGeometry(13, 64), new THREE.MeshLambertMaterial({map: rep(TX['suelo-estadio'], 7, 7)}), [ST[0], 0.02, -4], [-Math.PI / 2, 0, 0]); pitch.scale.set(1.15, 1, 1); pitch.receiveShadow = true;
for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + 0.3, tx = ST[0] + 20.5 * Math.sin(a), tz = -4 + 19.5 * Math.cos(a); add(new THREE.CylinderGeometry(0.2, 0.3, 14, 8), M.steel, [tx, 7, tz]); add(new THREE.BoxGeometry(3.2, 1.6, 0.3), M.light, [tx, 14.4, tz], [0, a, 0], false); }
goal(ST[0], -15.5);
const CONF = [drift(60, '#ffd84a', 0.14, false), drift(60, '#e8483a', 0.14, false), drift(60, '#5ab0f0', 0.14, false), drift(60, '#ffffff', 0.12, false)]; CONF.forEach(c => { c.pts.visible = false; });
const BALL3 = add(new THREE.SphereGeometry(0.11, 18, 14), M.ball, [0, 0.11, 0]);
const FL = {reg: spr('regla-altura', 0, 0, 1.3, {mid: true}), med: spr('frasco-medicina', 0, 0, 0.5, {mid: true}), mal: spr('maleta', 0, 0, 0.6, {mid: true}), serv: spr('servilleta', 0, 0, 0.5, {mid: true}), plu: spr('pluma', 0, 0, 0.35, {mid: true}), copa: spr('copa-mundo', 0, 0, 0.8, {mid: true}), mdl: spr('medalla-oro', 0, 0, 0.3, {mid: true})};
Object.values(FL).forEach(s => { s.visible = false; });
const MOTES = (() => { const g = new THREE.BufferGeometry(), n = 200, p = new Float32Array(n * 3), seed = Array.from({length: n}, () => [rnd(), rnd(), rnd()]); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({color: '#fff6c8', size: 0.05, transparent: true, opacity: 0.85, depthWrite: false, map: puffT, toneMapped: false, blending: THREE.AdditiveBlending})); pts.layers.set(L.AIR); pts.frustumCulled = false; scene.add(pts);
  return {pts, upd(c, t) { for (let i = 0; i < n; i++) { const [a, b, cc] = seed[i], u = ((cc * 8 + t * 0.3) % 8 + 8) % 8; p[i * 3] = c.x + (a - 0.5) * 12 + Math.sin(t * 0.7 + i) * 0.3; p[i * 3 + 2] = c.z + (b - 0.5) * 12; p[i * 3 + 1] = c.y - 2 + u; } g.attributes.position.needsUpdate = true; }}; })();

// ---------- luz ----------
const hemi = new THREE.HemisphereLight('#fff6e6', '#6a7a44', 1.05); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d0', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 160; scene.add(sun, sun.target);
const ENV = {
  amanecer: {pan: 'cielo-amanecer', sun: '#ffc890', si: 3.0, dir: [-0.8, 0.45, 0.4], sky: '#ffe2c0', gnd: '#7a8a44', hi: 1.2, fog: '#f4d8b8', fd: 0.007, tint: '#fff0e0'},
  dia: {pan: 'cielo-dia', sun: '#fff2d8', si: 2.9, dir: [0.5, 0.8, 0.4], sky: '#f0f6ff', gnd: '#6a8a4a', hi: 1.15, fog: '#dce8f0', fd: 0.006, tint: '#ffffff'},
  nublado: {pan: 'cielo-nublado', sun: '#e8e4d8', si: 1.9, dir: [0.3, 0.6, -0.5], sky: '#d8dcdc', gnd: '#5a6a44', hi: 1.1, fog: '#c4c8c0', fd: 0.01, tint: '#f0eee8'},
  atardecer: {pan: 'cielo-atardecer', sun: '#ffb070', si: 2.8, dir: [-0.8, 0.35, 0.3], sky: '#ffd8b0', gnd: '#7a6a30', hi: 1.1, fog: '#f0c098', fd: 0.007, tint: '#fff0dd'},
};
const CUR = {env: 'amanecer', sb: 20, fc: [0, 0, 0]}; var NOW = 0;
const tintC = new THREE.Color();
function light() {
  const e = ENV[CUR.env]; const dir = V(...e.dir).normalize(), fc = V(...CUR.fc); tintC.set(e.tint).multiplyScalar(0.8);
  sky.material.map = PAN[e.pan]; scene.background.copy(PANC[e.pan]); sky.position.set(camera.position.x, 62, camera.position.z);
  sun.color.set(e.sun); sun.intensity = e.si; sun.target.position.copy(fc); sun.position.copy(fc).addScaledVector(dir, 70);
  const sc = sun.shadow.camera; if (sc.right !== CUR.sb) { sc.left = sc.bottom = -CUR.sb; sc.right = sc.top = CUR.sb; sc.updateProjectionMatrix(); }
  hemi.color.set(e.sky); hemi.groundColor.set(e.gnd); hemi.intensity = e.hi; scene.fog.color.set(e.fog); scene.fog.density = e.fd;
  SPR.forEach(m => { m.color.copy(m.userData.base); if (!m.userData.glow) m.color.multiply(tintC); });
}

// ---------- personas (2D) ----------
const FIG = h => h * 2100 / 2000;
const mk = (looks, h) => { const m = L.person({hat: false, apron: false, flour: false, zip: false, holding: 'none', buttons: false, tie: null, ...looks}, [0, 0, 0], h, 0.14);
  return {m, sh: scene.children[scene.children.length - 1], h}; };
const P = {
  lio: {...mk({seed: 101, hair: '#5a3a22', top: '#6ab4ea', topShade: '#4a90c8', face: 'happy'}, 1.2), hairB: '#5a3a22'},
  adu: {...mk({seed: 101, hair: '#5a3a22', top: '#6ab4ea', topShade: '#4a90c8', face: 'happy'}, 1.74), hairB: '#5a3a22'},
  dir: mk({seed: 77, hair: '#b0b0b0', top: '#2a2a3a', topShade: '#1a1a28', face: 'smirk'}, 1.8),
  m1: {...mk({seed: 61, hair: '#3a2416', top: '#c8402e', topShade: '#9a2e20', face: 'happy'}, 1.74), wrap: '#e8a030', hairB: '#3a2416'},
  m2: {...mk({seed: 63, hair: '#1a1a1a', top: '#8a5ac0', topShade: '#6a3a9a', face: 'happy'}, 1.68), wrap: '#3a9a6a', hairB: '#1a1a1a'},
  pa: {...mk({seed: 83, hair: '#2a1a10', top: '#3a8a5a', topShade: '#286a40', face: 'smirk'}, 1.76), hairB: '#2a1a10'},
};
const PP = Object.values(P);
function put(p, x, z) { p.m.position.set(x, FIG(p.h) / 2, z); p.sh.position.set(x, 0.012, z + 0.02); p.on = true; }
function hide(p) { p.m.position.set(0, -60, 0); p.sh.position.set(0, -60, 0); p.on = false; }
function overlay(p, kind) {
  const g = p.m.userData.canvas.getContext('2d'); g.save(); g.lineWidth = 11; g.strokeStyle = INK; g.lineJoin = 'round';
  if (kind === 'espalda') { g.beginPath(); g.ellipse(500, 760, 262, 234, 0, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.ellipse(500, 760, 246, 218, 0, 0, 7); g.save(); g.clip();
    g.fillStyle = '#efe0d2'; g.fillRect(200, 520, 600, 500); const sh2 = g.createRadialGradient(430, 640, 60, 500, 760, 300); sh2.addColorStop(0, 'rgba(255,255,255,0)'); sh2.addColorStop(1, 'rgba(150,120,110,0.5)'); g.fillStyle = sh2; g.fillRect(200, 520, 600, 500);
    g.fillStyle = p.hairB || '#3a2416'; g.beginPath(); g.moveTo(246, 800); g.bezierCurveTo(262, 470, 738, 470, 754, 800); g.bezierCurveTo(650, 840, 350, 840, 246, 800); g.fill();
    g.strokeStyle = 'rgba(255,232,205,0.2)'; g.lineWidth = 14; for (const dx of [-90, 0, 90]) { g.beginPath(); g.moveTo(500 + dx, 560); g.quadraticCurveTo(500 + dx * 1.3, 700, 500 + dx * 1.1, 840); g.stroke(); }
    g.restore(); }
  else if (kind === 'sombrero') { g.beginPath(); g.ellipse(500, 610, 340, 52, 0, 0, 7); g.fillStyle = '#c89a58'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(330, 610); g.bezierCurveTo(330, 390, 670, 390, 670, 610); g.closePath(); g.fillStyle = '#d8ae68'; g.fill(); g.stroke();
    g.beginPath(); g.rect(332, 556, 336, 34); g.fillStyle = '#6a3a22'; g.fill(); }
  else if (kind === 'panuelo') { g.beginPath(); g.moveTo(240, 700); g.bezierCurveTo(240, 420, 760, 420, 760, 700); g.lineTo(700, 640); g.bezierCurveTo(640, 540, 360, 540, 300, 640); g.closePath(); g.fillStyle = p.wrap; g.fill(); g.stroke();
    g.beginPath(); g.ellipse(500, 455, 90, 50, 0, 0, 7); g.fill(); g.stroke(); }
  g.restore(); p.m.userData.tex.needsUpdate = true;
}
function pose(p, set, kinds = []) { L.face(p.m); L.act(p.m, set); kinds.forEach(k => overlay(p, k)); }

// ---------- el desenfoque y el trazo también ven los recortes ----------
{ const Rr = L.renderer, orig = Rr.render.bind(Rr); let edgeRT = null, wrote = false;
  Rr.render = (s, c) => {
    if (s === scene && scene.overrideMaterial) { edgeRT = Rr.getRenderTarget(); wrote = false; }
    const u = s.material && s.material.uniforms;
    if (u && u.ink && u.width) u.width.value = 0;
    if (edgeRT && u && u.ink && u.width && !wrote) { wrote = true;
      const prev = Rr.getRenderTarget(), ac = Rr.autoClear, bg = scene.background, fog = scene.fog, mask = camera.layers.mask, sw = [];
      scene.traverse(o => { if (o.isSprite && o.visible && o.material.alphaTest > 0.1) { sw.push([o, o.material]);
        o.material = o.userData.nm || (o.userData.nm = new THREE.ShaderMaterial({uniforms: {map: {value: o.material.map}, ctr: {value: o.center}, rot: {value: 0}, fl: {value: 1}},
          vertexShader: 'uniform vec2 ctr; uniform float rot, fl; varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);' +
            ' vec2 sc = vec2(length(modelMatrix[0].xyz) * fl, length(modelMatrix[1].xyz)); vec2 a = (position.xy - (ctr - vec2(0.5))) * sc; mv.xy += vec2(cos(rot) * a.x - sin(rot) * a.y, sin(rot) * a.x + cos(rot) * a.y); gl_Position = projectionMatrix * mv; }',
          fragmentShader: 'uniform sampler2D map; varying vec2 vUv; void main(){ if (texture2D(map, vUv).a < 0.5) discard; gl_FragColor = vec4(0.5, 0.5, 1.0, 1.0); }', polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4}));
        const src = sw[sw.length - 1][1], un = o.userData.nm.uniforms; un.rot.value = src.rotation; un.map.value = src.map; un.fl.value = Math.sign(o.scale.x) || 1; }
        else if (o.isSprite) { sw.push([o, null, o.visible]); o.visible = false; } });
      Rr.setRenderTarget(edgeRT); Rr.autoClear = false; scene.background = null; scene.fog = null; camera.layers.set(L.AIR);
      orig(scene, camera);
      sw.forEach(([o, m, v]) => { if (m) o.material = m; else o.visible = v; });
      camera.layers.mask = mask; scene.background = bg; scene.fog = fog; Rr.autoClear = ac; Rr.setRenderTarget(prev);
    }
    return orig(s, c);
  }; }

// ---------- la historia ----------
const zone = t => t < B.burla ? 'P' : t < B.viajo ? 'C' : t < B.dir ? 'A' : t < B.papel ? 'P' : t < B.anos ? 'R' : 'S';
const anch = t => ZN[zone(t)];
function story(t) {
  light();
  const Z = zone(t), A = ZN[Z], fAt = A[0], fz = A[1];
  AVION.visible = BUS.visible = true;
  const bob = (ph = 0, a = 12) => a * Math.abs(Math.sin(t * 9 + ph));
  // balón 3D: rebota con Lionel en el potrero
  BALL3.visible = (Z === 'P') || Z === 'S'; if (BALL3.visible) { const ph = (t * 2.2) % 1; BALL3.position.set(fAt + 0.55 + 0.25 * Math.sin(t * 3), 0.11 + 0.45 * Math.abs(Math.sin(ph * Math.PI)), fz + 0.6); BALL3.rotation.x = t * 6; }
  // objetos flotantes (planos cercanos)
  const fl = (s, a, b, ox = 0.6, oy = 1.0, oz = 1.1) => { s.visible = t >= a && t < b; if (s.visible) { s.position.set(fAt + ox, oy + 0.04 * Math.sin(t * 3), fz + oz); s.material.rotation = 0.2 * Math.sin(t * 2); } };
  fl(FL.reg, B.peq, B.burla, 1.0, 0.65, 0.2); fl(FL.med, B.trat, B.viajo, 0.6, 0.95); fl(FL.mal, B.viajo, B.dir, 0.9, 0.5, 0.6);
  fl(FL.serv, B.papel, B.pago, 0.9, 1.05, 1.0); fl(FL.plu, B.serv - 0.4, B.pago, 1.4, 1.1, 1.0);
  fl(FL.copa, B.mundial, B.end, 1.1, 1.15, 0.9); fl(FL.mdl, B.anos, B.mundial, 0.7, 1.0, 0.9);
  CONF.forEach(c => { c.pts.visible = t >= B.anos; if (c.pts.visible) c.upd(new THREE.Vector3(ST[0], 6, ST[1]), t, 1.0 + 0.3 * Math.random(), 18); });
  MOTES.pts.visible = CUR.env !== 'nublado'; { const cf = camera.position.clone().add(camera.getWorldDirection(V(0, 0, 0)).multiplyScalar(5)); MOTES.upd(cf, t); }
  // ---- personas ----
  PP.forEach(hide);
  const win = t >= B.anos, back = Z === 'A';
  const lau = !win && t >= B.peq && !(t >= B.pago);
  const grown = win || t >= B.anos;
  const hero = grown ? P.adu : P.lio;
  const lf = t < B.q1 ? 'happy' : t < B.peq ? 'happy' : t < B.burla ? 'down' : t < B.trat ? 'down' : t < B.nadie ? 'angry' : t < B.viajo ? 'down' : t < B.dir ? 'smirk' : t < B.papel ? 'happy' : t < B.pago ? 'smirk' : 'happy';
  put(hero, fAt, fz);
  pose(hero, {face: win ? 'happy' : lf, tilt: win ? 3 : -4, bob: win ? 5 * Math.abs(Math.sin(t * 5)) : (t >= B.q1 && t < B.peq) ? 4 * Math.abs(Math.sin(t * 7)) : 0, blink: Math.sin(t * 2.3) > 0.97,
    reach: (win && t >= B.mundial && t < B.q2) ? [fAt + 1.1, 1.3, fz + 0.9] : undefined}, back ? ['espalda'] : []);
  const mk1 = lau ? 'happy' : 'shock', mv = lau || win;
  const role = {
    P: ['m1', 'm2'], C: ['m2', 'dir'], A: ['pa', 'm1'], R: ['dir', 'm1'], S: ['m1', 'm2', 'dir']}[Z];
  role.forEach((k, i) => { const ox = [-1.25, 1.2, 2.5][i], oz = [0.55, 0.5, 0.3][i];
    const happy = win || (Z === 'R' && t >= B.pago) || (Z === 'P' && t >= B.dir) ;
    const face = k === 'dir' && Z === 'P' ? 'shock' : k === 'pa' ? 'smirk' : win ? 'happy' : (k === 'dir' && Z === 'R') ? (t < B.serv ? 'smirk' : 'happy') : (lau ? 'happy' : 'shock');
    const laugh = lau && !(k === 'dir' && (Z === 'P' || (Z === 'R' && t >= B.serv))) && k !== 'pa' && !(win);
    put(P[k], fAt + ox, fz + oz);
    pose(P[k], {face, bob: (laugh || win) ? bob(i * 1.1) : 0, tilt: laugh ? (i ? -7 : 7) : 0, reach: laugh ? [fAt, 1.0, fz] : undefined}, back ? ['espalda'] : (k === 'm1' || k === 'm2' ? ['panuelo'] : [])); });
  views();
}


// subtítulos desde tiempos.json
const WORDS = J.words;
const CAPS = []; { let cur = [], end = B.end;
  const flush = (nextT) => { if (!cur.length) return; CAPS.push([cur[0][1], Math.min(nextT, cur[cur.length - 1][1] + 1.1), cur.map(w => w[0]).join(' ')]); cur = []; };
  WORDS.forEach(([w, a], i) => { const txt = cur.map(c => c[0]).concat(w).join(' '); if (cur.length && txt.length > 16) flush(a); cur.push([w, a]); if (/[.?…»:,!]$/.test(w) && txt.length > 9) flush(WORDS[i + 1] ? WORDS[i + 1][1] : end); });
  flush(end); }

// ---------- cámara ----------
const arc = (c, r, th, y) => { camera.position.set(c[0] + r * Math.sin(th), y, c[2] + r * Math.cos(th)); camera.lookAt(c[0], c[3] ?? 0.4, c[2]); };
const look = (a, b, la, lb) => k => { camera.position.set(...mix(a, b, smooth(k))); camera.lookAt(...mix(la, lb || la, smooth(k))); };
const shot = (from, to, env, cam, focus, zoom = {start: 0.92, creep: 0.08}, sb = 20) => ({from, to, zoom, focusOn: () => focus(),
  camera(t, k) { NOW = t; CUR.env = env; CUR.sb = sb; const f = focus(); CUR.fc = [f[0], 0, f[2]]; cam(k, t); story(t); }});
const faceOf = p => [p.m.position.x, FIG(p.h) * 0.47, p.m.position.z];

const OFS = [[0, 0], [-1.25, 0.55], [1.2, 0.5], [2.5, 0.3]];
const DRONE = k => { const e = smooth(k), sw = 4 * Math.sin(Math.PI * k) * (1 - k); camera.position.set(lerp(9, ZN.P[0] - 0.2, e) + sw, lerp(14, 1.3, Math.pow(e, 1.1)), lerp(20, ZN.P[1] + 6.4, e)); const l = smooth(k);
  camera.lookAt(lerp(0, ZN.P[0] + 0.3, l), lerp(1.0, 1.0, l), lerp(-2, ZN.P[1], l)); };
const droneFocus = () => { const l = smooth(at(NOW, 0, B.q1)); return [lerp(0, ZN.P[0], l), 0, lerp(-2, ZN.P[1], l)]; };
const wide = (a, b, env, dx = 0, d = 6.8, h = 1.3) => shot(a, b, env, (k, t) => { const A = anch(t); camera.position.set(A[0] + dx + 0.3 - 0.25 * smooth(k), h - 0.03 * smooth(k), A[1] + d - 0.8 * smooth(k)); camera.lookAt(A[0] + 0.4, 1.0, A[1]); },
  () => { const A = anch(NOW); return [A[0] + 0.4, 0.9, A[1]]; }, {start: 0.98, creep: 0.06}, 16);
const closeH = (a, b, env, idx = 0, dx = 0, d = 4.6) => shot(a, b, env, (k, t) => { const A = anch(t), o = OFS[idx], hh = idx === 0 ? (t >= B.anos ? 1.5 : 0.95) : 1.5; camera.position.set(A[0] + o[0] + dx, hh, A[1] + o[1] + d - 0.6 * smooth(k)); camera.lookAt(A[0] + o[0], hh - 0.05, A[1] + o[1]); },
  () => { const A = anch(NOW), o = OFS[idx]; return [A[0] + o[0], 0.9, A[1] + o[1]]; }, {start: 1.0, creep: 0.12}, 10);
const macro = (a, b, env, tx = 0.6, ty = 1.0, tz = 1.1) => shot(a, b, env, (k, t) => { const A = anch(t); camera.position.set(A[0] + tx + 0.5 - 0.2 * smooth(k), ty + 0.08, A[1] + tz + 3.2 - 0.9 * smooth(k)); camera.lookAt(A[0] + tx, ty, A[1] + tz); },
  () => { const A = anch(NOW); return [A[0] + tx, ty, A[1] + tz]; }, {start: 0.97, creep: 0.1}, 8);

L.play({
  seconds: 29.4, fade: 0, captions: CAPS,
  shots: [
    shot(0, B.q1, 'amanecer', DRONE, droneFocus, {start: 0.97, creep: 0.03}, 40),
    wide(B.q1, B.mejor, 'amanecer'),
    closeH(B.mejor, B.peq, 'dia', 0),
    wide(B.peq, B.burla, 'dia', 0.5, 5.8, 0.55),
    shot(B.burla, B.trat, 'dia', k => arc([ZN.C[0], 0, -8, 3.0], 17, -0.45 + 0.6 * smooth(k), 2.4), () => [ZN.C[0], 0.8, ZN.C[1]], {start: 0.95, creep: 0.05}, 26),
    macro(B.trat, B.nadie, 'dia', 0.6, 0.95, 1.1),
    closeH(B.nadie, B.viajo, 'nublado', 2, -0.2, 4.4),
    shot(B.viajo, B.dir, 'atardecer', k => { camera.position.set(ZN.A[0] - 0.4, 1.35, ZN.A[1] + 4.6 - 0.9 * smooth(k)); camera.lookAt(ZN.A[0] + 2.2, 1.7, -1.5); }, () => [ZN.A[0] + 1.0, 0.9, 0.5], {start: 0.97, creep: 0.08}, 20),
    wide(B.dir, B.papel, 'dia', -0.4),
    macro(B.papel, B.serv, 'dia', 0.8, 0.95, 0.9),
    closeH(B.serv, B.pago, 'dia', 1, -0.4, 4.2),
    shot(B.pago, B.anos, 'dia', k => arc([ZN.R[0] + 0.6, 0, 0.8, 0.9], 5.2, -0.9 + 1.4 * smooth(k), 1.6), () => [ZN.R[0] + 0.6, 0.9, 0.8], {start: 0.93, creep: 0.06}, 14),
    shot(B.anos, B.mundial, 'atardecer', k => { camera.position.set(ZN.S[0] - 1.0 + 1.0 * smooth(k), lerp(9, 1.5, Math.pow(smooth(k), 0.8)), ZN.S[1] + lerp(12, 6.2, smooth(k))); camera.lookAt(ZN.S[0] + 0.2, lerp(0.5, 1.2, smooth(k)), ZN.S[1]); }, () => [ZN.S[0] + 0.2, 0.9, ZN.S[1]], {start: 0.95, creep: 0.05}, 30),
    macro(B.mundial, B.q2, 'atardecer', 1.1, 1.15, 0.9),
    closeH(B.q2, B.porque, 'atardecer', 0, 0.2),
    shot(B.porque, B.tam, 'atardecer', look([ZN.S[0] - 4.2, 1.5, ZN.S[1] + 6.0], [ZN.S[0] + 4.2, 1.7, ZN.S[1] + 5.4], [ZN.S[0] - 1.0, 1.15, ZN.S[1]], [ZN.S[0] + 1.0, 1.15, ZN.S[1]]), () => [ZN.S[0], 0.9, ZN.S[1]], {start: 0.97, creep: 0.04}, 30),
    shot(B.tam, B.end, 'atardecer', look([ZN.S[0] - 0.5, 1.45, ZN.S[1] + 6.4], [ZN.S[0] + 3, 7.5, ZN.S[1] + 8.2], [ZN.S[0] + 0.5, 1.1, ZN.S[1]], [ZN.S[0] + 0.3, 0.3, ZN.S[1] - 1.5]), () => [ZN.S[0], 0.9, ZN.S[1]], {start: 0.95, creep: 0.04}, 40),
  ],
  world(t) {},
});
