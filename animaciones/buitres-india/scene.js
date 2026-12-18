// «Los buitres de India» · 9:16. Voz: voz.wav · música y efectos: sfx.wav (sfx.py) · tiempos: tiempos.json.
// Historia real (Frank y Sudarshan, 2024): el colapso de los buitres por el diclofenaco en India se asoció con ~100 000 muertes humanas extra al año (cifra estimada).
// Método: gancho con una pregunta rara, un giro cada pocos segundos, la respuesta al final.
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#9fc4e8', fog: '#eadcc8', fogDensity: 0.006, exposure: 1.15, focus: 6, blur: 5, bloom: [0.7, 0.55, 0.75], seed: 4040});
const {THREE, scene, camera, rnd, tex, add, INK, at, mix, smooth} = L;
camera.position.set(0, 8, 20);
const J = await (await fetch('/scene/tiempos.json')).json(), B = J.B;
const C = c => new THREE.Color(c), V = (x, y, z) => new THREE.Vector3(x, y, z);
const c01 = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k;
const loader = new THREE.TextureLoader();
const img = (f, rep) => new Promise(ok => loader.load('/scene/img/' + f, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } ok(t); }));

const ONE = ['acacia-seca', 'arbol-baniano', 'arbusto-seco', 'bolsa-basura', 'cadaver-vaca', 'caja-vacunas', 'cartel-peligro', 'cerca-piedra', 'charco-sucio', 'cubeta', 'frasco-pastillas', 'huesos',
  'jeringa-vacuna', 'mapa-india', 'moscas', 'nube-polvo', 'palmera', 'pastillas', 'pozo-agua', 'vasija-barro'];
const T = Object.fromEntries(await Promise.all(ONE.map(async n => [n, await img(n + '.png')])));
const MV = ['buitre', 'buitre-comiendo', 'buitre-volando', 'carreta-bueyes', 'casa-rural-india', 'clinica', 'perro-callejero', 'perro-ladrando', 'tuktuk', 'vaca', 'vaca-caida'];
const VIEWS = Object.fromEntries(await Promise.all(MV.map(async n => [n, await Promise.all(['000', '045', '090', '135', '180'].map(a => img(`${n}-${a}.png`)))])));
const TX = Object.fromEntries(await Promise.all(['tex-agua-limpia', 'tex-agua-sucia', 'tex-camino-polvo', 'tex-pasto-dorado', 'tex-piedra', 'tex-tierra-seca'].map(async n => [n, await img(n + '.jpg', [1, 1])])));
const PANC = {}; const PAN = Object.fromEntries(await Promise.all(['cielo-dia-calido', 'cielo-amanecer-polvo', 'cielo-atardecer-naranja', 'cielo-tormenta'].map(async n => [n, await img(n + '.jpg')])));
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
function veh(key, x, z, h, yaw, opts = {}) { const s = spr('palmera', x, z, h, opts); setMap(s, VIEWS[key][0]); s.userData.key = key; s.userData.yaw = yaw; MVS.push(s); return s; }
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

// ---------- el mundo: aldea, pastizal y río ----------
const sky = add(new THREE.CylinderGeometry(70, 70, 140, 96, 1, true), new THREE.MeshBasicMaterial({map: PAN['cielo-dia-calido'], side: THREE.BackSide, fog: false}), [0, 62, 0], [0, 0, 0], false);
const rep = (t, a, b) => { t = t.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(a, b); t.needsUpdate = true; return t; };
const plane = (tx, x0, x1, z0, z1, y, ra = 3, extra = {}) => { const m = add(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshLambertMaterial({map: rep(TX[tx], (x1 - x0) / ra, (z1 - z0) / ra), ...extra}), [(x0 + x1) / 2, y, (z0 + z1) / 2], [-Math.PI / 2, 0, 0], true); m.receiveShadow = true; return m; };
plane('tex-pasto-dorado', -110, 110, -110, 110, 0, 6.5); plane('tex-tierra-seca', -19, 6.5, -8.5, 3.6, 0.01, 3); plane('tex-camino-polvo', -45, 45, 3.6, 7.4, 0.012, 3);
const WCL = plane('tex-agua-limpia', -45, 45, 10.5, 17, 0.03, 4, {color: '#a8e0ff', emissive: '#10303a'});
const WDI = plane('tex-agua-sucia', -45, 45, 10.5, 17, 0.045, 4, {transparent: true, opacity: 0, color: '#b89a68'});
const bank = plane('tex-tierra-seca', -45, 45, 7.4, 10.5, 0.011, 3);
// aldea
const CLIN = veh('clinica', 0, -2.5, 3.6, 0), HOUSES = [[-5, -3.2, 0.1], [-9.5, -1.6, -0.2], [-13, -4, 0.3], [-16, -0.5, 0]].map(([x, z, y]) => veh('casa-rural-india', x, z, 3.0, y));
const TUK = veh('tuktuk', -12.5, 4.8, 1.7, Math.PI / 2), CART = veh('carreta-bueyes', -7, 1.6, 1.8, Math.PI / 2);
spr('pozo-agua', 3.6, 0.9, 1.2); spr('vasija-barro', 2.2, 1.4, 0.45); spr('cubeta', 4.2, 1.5, 0.35); spr('mapa-india', -3.3, 1.9, 1.7, {y: 0.0});
for (let x = -16; x <= -1; x += 2.3) spr('cerca-piedra', x, -6.6, 0.75, {flip: rnd() < 0.5});
[[-17.5, 2.2], [-18.5, -5.5], [4.8, -5.6], [-20, -2]].forEach(([x, z]) => spr('palmera', x, z, 5 + rnd()));
spr('arbol-baniano', 7.6, -4.8, 6.2); [[11, -8], [19, 3.2], [23, -6], [27, 1], [-24, -8]].forEach(([x, z]) => spr('acacia-seca', x, z, 3.4 + rnd()));
for (let i = 0; i < 46; i++) { const x = 6 + rnd() * 24, z = -9 + rnd() * 12; if (x < 10.8 && z > -1.8 && z < 4.8) continue; spr('arbusto-seco', x, z, 0.6 + rnd() * 0.5, {flip: rnd() < 0.5}); }
for (let i = 0; i < 16; i++) { const x = -45 + rnd() * 90, z = 8 + rnd() * 2; spr('arbusto-seco', x, 8 + rnd() * 0.4 - 0.2 + 0 * z, 0.7); }
// vacas, carroña, buitres, perros, moscas
const COWS = [[9.5, 0.5, 0.8], [11.5, -1.6, 2.2], [13.5, 1.2, 1.5], [8.0, -2.0, 1.7]].map(([x, z, y]) => veh('vaca', x, z, 1.45, y));
const C0 = [13.5, 1.2], CAR0 = spr('cadaver-vaca', C0[0], C0[1], 0.85); CAR0.visible = false;
const EAT = Array.from({length: 6}, (_, i) => { const a = i * 1.05; return veh('buitre-comiendo', C0[0] + 1.05 * Math.cos(a), C0[1] + 0.9 * Math.sin(a), 0.95, Math.atan2(-Math.cos(a), -Math.sin(a))); });
const FLOCK = Array.from({length: 12}, (_, i) => ({s: veh('buitre-volando', 0, 4, 1.1, 0, {y: 4}), ph: rnd() * 6.28, r: 3 + (i % 4), y: 4.2 + (i % 5) * 0.6, sp: 0.5 + rnd() * 0.15}));
const FLOCK2 = Array.from({length: 8}, (_, i) => ({s: veh('buitre-volando', 0, 4, 1.1, 0, {y: 4}), ph: rnd() * 6.28, r: 4 + (i % 3) * 1.2, y: 4.5 + (i % 4) * 0.6, sp: 0.45 + rnd() * 0.1}));
const GOLD = veh('buitre', 7.0, 0.3, 1.1, 0), PERCH = [[6.4, -3.4], [7.8, -3.1], [8.8, -3.7]].map(([x, z], i) => veh('buitre', x, z, 1.0, 2.6 + i * 0.3));
const CARCS = [[10.5, -5], [16, -3.5], [18.5, 0.5], [12, 3.8], [15.5, 4.0], [21, -1], [9, 5.2], [19.5, -5.5]].map(([x, z]) => spr('cadaver-vaca', x, z, 0.8, {flip: rnd() < 0.5})); CARCS.forEach(s => { s.visible = false; });
const BONES = [[11.3, -4.2], [17, -3], [20, 1.6], [13.4, 4.4], [8.2, 4.6]].map(([x, z]) => spr('huesos', x, z, 0.3)); BONES.forEach(s => { s.visible = false; });
const CLEAN = spr('cadaver-vaca', 14.5, -2.6, 0.85), CLEANB = spr('huesos', 14.5, -2.6, 0.3); CLEAN.visible = CLEANB.visible = false;
const FLY = [C0, ...CARCS.map(s => [s.position.x, s.position.z])].map(([x, z]) => { const s = spr('moscas', x, z, 0.9, {y: 0.7, at: 0.1}); s.visible = false; return {s, x, z, ph: rnd() * 9}; });
const DOGS = Array.from({length: 24}, (_, i) => { const hs = [[6, 3.3], ...CARCS.map(s => [s.position.x, s.position.z]), [C0[0], C0[1]]], h = hs[i % hs.length], s = veh('perro-callejero', 0, 0, 0.58, 0); return {s, hx: h[0] + (rnd() - 0.5) * 1.2, hz: h[1] + (rnd() - 0.5) * 1.2, r: 0.7 + rnd() * 1.3, w: 0.5 + rnd() * 0.5, ph: rnd() * 6.28}; });
DOGS[0].hx = 6.0; DOGS[0].hz = 3.0; DOGS[0].r = 0.25; DOGS[0].w = 0.4;
// río sucio, vacunas
const TRASH = Array.from({length: 14}, (_, i) => { const s = i % 4 === 3 ? spr('charco-sucio', 0, 0, 0.45) : spr('bolsa-basura', 0, 0, 0.32, {flip: rnd() < 0.5}); s.position.set(-9 + i * 1.35 + rnd() * 0.5, 0, 10.6 + rnd() * 1.4); s.visible = false; return s; });
const BOXES = Array.from({length: 7}, (_, i) => { const s = spr('caja-vacunas', 2.3 + (i % 4) * 0.55, 0.9 - Math.floor(i / 4) * 0.35, 0.45, {y: Math.floor(i / 4) * 0.4}); s.visible = false; return s; });
const JER = [[-0.4, 0.9], [-1.6, 1.1], [-2.6, 1.4]].map(([x, z]) => { const s = spr('jeringa-vacuna', x, z, 0.35, {y: 0.6}); s.visible = false; return s; });
const FRASCO = spr('frasco-pastillas', 0, 0, 0.5, {mid: true}); FRASCO.visible = false; const CARTEL = spr('cartel-peligro', 6.5, 0.9, 1.5); CARTEL.visible = false;
const FRASCO2 = spr('frasco-pastillas', 5.95, 1.9, 0.5, {mid: true, y: 0.5}); FRASCO2.visible = false;
const PILLS = Array.from({length: 5}, () => { const s = spr('pastillas', 0, 0, 0.18, {mid: true}); s.visible = false; return s; });
const DUST = Array.from({length: 6}, (_, i) => { const s = spr('nube-polvo', 0, 0, 1.6, {mid: true, at: 0.05}); s.material.transparent = true; s.material.depthWrite = false; s.visible = false; return {s, ph: i / 6}; });

// ---------- luz ----------
const hemi = new THREE.HemisphereLight('#fff6e6', '#6a5a44', 1.05); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d0', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 160; scene.add(sun, sun.target);
const ENV = {
  dia: {pan: 'cielo-dia-calido', sun: '#fff2d8', si: 2.9, dir: [0.5, 0.8, 0.4], sky: '#f4f4ff', gnd: '#7a6a3a', hi: 1.15, fog: '#ecdcc0', fd: 0.006, tint: '#ffffff'},
  amanecer: {pan: 'cielo-amanecer-polvo', sun: '#ffc890', si: 2.8, dir: [-0.8, 0.45, 0.3], sky: '#ffe2c0', gnd: '#7a6a40', hi: 1.15, fog: '#f4d4b4', fd: 0.006, tint: '#fff0e0'},
  atardecer: {pan: 'cielo-atardecer-naranja', sun: '#ffb070', si: 2.7, dir: [-0.8, 0.35, 0.3], sky: '#ffd8b0', gnd: '#7a5a30', hi: 1.08, fog: '#f0c098', fd: 0.007, tint: '#fff0dd'},
  tormenta: {pan: 'cielo-tormenta', sun: '#ffd8a0', si: 2.0, dir: [0.4, 0.5, -0.6], sky: '#d8d0b8', gnd: '#6a5a30', hi: 1.1, fog: '#b8aa88', fd: 0.011, tint: '#f0e4cc'},
};
const CUR = {env: 'dia', sb: 20, fc: [0, 0, 0]}; var NOW = 0;
const tintC = new THREE.Color();
function light() {
  const e = ENV[CUR.env]; const dir = V(...e.dir).normalize(), fc = V(...CUR.fc); tintC.set(e.tint).multiplyScalar(0.74);
  sky.material.map = PAN[e.pan]; scene.background.copy(PANC[e.pan]); sky.position.set(camera.position.x, 62, camera.position.z);
  sun.color.set(e.sun); sun.intensity = e.si; sun.target.position.copy(fc); sun.position.copy(fc).addScaledVector(dir, 70);
  const sc = sun.shadow.camera; if (sc.right !== CUR.sb) { sc.left = sc.bottom = -CUR.sb; sc.right = sc.top = CUR.sb; sc.updateProjectionMatrix(); }
  hemi.color.set(e.sky); hemi.groundColor.set(e.gnd); hemi.intensity = e.hi; scene.fog.color.set(e.fog); scene.fog.density = e.fd;
  SPR.forEach(m => { m.color.copy(m.userData.base); if (!m.userData.glow) m.color.multiply(tintC); });
}

// ---------- personas (2D: de frente, o de espaldas con su nuca) ----------
const FIG = h => h * 2100 / 2000;
const mk = (looks, h) => { const m = L.person({hat: false, apron: false, flour: false, zip: false, holding: 'none', buttons: false, tie: null, ...looks}, [0, 0, 0], h, 0.14);
  return {m, sh: scene.children[scene.children.length - 1], h}; };
const P = {
  gran: {...mk({seed: 11, hair: '#3a2416', top: '#3a7ac0', topShade: '#2a5a90', face: 'smirk'}, 1.76), hairB: '#3a2416', wrap: '#e8a030'},
  v1: mk({seed: 41, hair: '#1a120c', top: '#f4f4f4', topShade: '#c8d0d8', face: 'tired'}, 1.7),
  v4: {...mk({seed: 49, hair: '#2a1a10', top: '#8a5ac0', topShade: '#6a3a9a', face: 'down'}, 1.6), wrap: '#c8402e'},
  v5: mk({seed: 51, hair: '#1a1a1a', top: '#3aa08a', topShade: '#2a7a6a', face: 'tired'}, 1.66),
  v2: {...mk({seed: 43, hair: '#5a3a20', top: '#e2b23a', topShade: '#b88a20', face: 'tired'}, 1.64), wrap: '#3a9a6a'},
  v3: {...mk({seed: 47, hair: '#4a2a14', top: '#c8402e', topShade: '#9a2e20', face: 'tired'}, 1.66), hairB: '#4a2a14'},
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
const PERS = {doc: [1.4, -0.2], p1: [-0.9, 0.7], p2: [-1.9, 1.0], p3: [-2.9, 1.2], p4: [-3.9, 1.5], gran: [7.6, 0.2]};
const lerp3 = (a, b, k) => a + (b - a) * k;
function story(t) {
  light();
  const fly = (o, t) => { const a = o.ph + t * o.sp; return [13.5 + Math.cos(a) * o.r, o.y + 0.3 * Math.sin(t * 2 + o.ph), 1.2 + Math.sin(a) * o.r, Math.atan2(-Math.sin(a) * o.sp, Math.cos(a) * o.sp)]; };
  // vacas
  COWS.forEach((s, i) => { s.visible = !(i === 2 && t >= B.buitres); if (i === 2) { s.userData.key = t >= B.moria ? 'vaca-caida' : 'vaca'; s.userData.h = t >= B.moria ? 0.95 : 1.45; setH(s, s.userData.h); }
    else { s.position.x = [9.5, 11.5, 0, 8.0][i] + 0.08 * Math.sin(t * 0.5 + i); } });
  CAR0.visible = t >= B.buitres; setH(CAR0, 0.85);
  // buitres comiendo (y envenenándose)
  EAT.forEach((s, i) => { const on = t >= B.buitres && t < B.desaparecen; s.visible = on; if (!on) return; const k = smooth(at(t, B.veneno + 0.1 + i * 0.07, B.veneno + 1.0 + i * 0.05));
    s.material.rotation = k * (i % 2 ? 1.45 : -1.45); s.position.y = -0.1 * k; s.userData.pose = null; s.position.x = C0[0] + 1.05 * Math.cos(i * 1.05) + 0.03 * Math.sin(t * 8 + i); });
  // bandada que espera y luego se va
  FLOCK.forEach((o, i) => { const on = t >= B.moria + 0.4 && t < B.desaparecen + 2.2; o.s.visible = on; if (!on) return; const [x, y, z, yaw] = fly(o, t), k = smooth(at(t, B.desaparecen, B.desaparecen + 2.0));
    o.s.position.set(x + k * 58, y + k * 8, z - k * 10); o.s.userData.yaw = yaw; });
  FLOCK2.forEach((o, i) => { const on = t >= B.limpian - 0.3 && t < B.estudio + 0.3; o.s.visible = on; if (!on) return; const [x, y, z, yaw] = fly(o, t); o.s.position.set(x + 1, y, z - 4); o.s.userData.yaw = yaw; });
  // carroña, moscas, huesos
  CARCS.forEach((s, i) => { s.visible = t >= B.cadaveres + i * 0.25; });
  BONES.forEach((s, i) => { s.visible = t >= B.cadaveres + 0.5 + i * 0.35; });
  FLY.forEach((m, i) => { const on = t >= (i ? B.cadaveres + (i - 1) * 0.25 + 0.2 : B.desaparecen); m.s.visible = on; if (!on) return; m.s.position.set(m.x + 0.12 * Math.sin(t * 3 + m.ph), 0.75 + 0.1 * Math.sin(t * 5 + m.ph), m.z + 0.1 * Math.cos(t * 2.4 + m.ph)); setH(m.s, 0.8 + 0.1 * Math.sin(t * 9 + m.ph)); });
  // limpieza (retrospectiva): los buitres dejan solo huesos
  const cl = at(t, B.limpian + 0.2, B.estudio - 0.1); CLEAN.visible = t >= B.limpian - 0.1 && t < B.estudio + 0.3 && cl < 0.98; setH(CLEAN, 0.85 * (1 - cl) + 0.02); CLEANB.visible = t >= B.limpian + 0.9 && t < B.estudio + 0.3; setH(CLEANB, 0.3 * smooth(cl));
  // los buitres posados (final y vuelta atrás)
  GOLD.visible = t >= B.buitres2 && t < B.limpian; PERCH.forEach(s => { s.visible = t >= B.hoy; });
  // perros
  const nd = t < B.perros ? 0 : Math.min(DOGS.length, 1 + Math.floor(lerp3(0, DOGS.length - 1, at(t, B.perros, B.rios + 0.5))));
  DOGS.forEach((o, i) => { o.s.visible = (i < nd && t < B.buitres2 + 0.01 || (i < nd && t >= B.estudio)) && !(i === 0 && t >= B.hoy); if (!o.s.visible) return; const a = o.ph + t * o.w, x = o.hx + o.r * Math.cos(a), z = o.hz + o.r * Math.sin(a), vx = -o.r * o.w * Math.sin(a), vz = o.r * o.w * Math.cos(a);
    o.s.position.set(x, 0.01 + 0.015 * Math.abs(Math.sin(t * 9 + i)), z); o.s.userData.yaw = Math.atan2(vx, vz); o.s.userData.key = (t >= B.rabia && t < B.vacunas ? true : (Math.floor(t * 1.5 + i) % 3 === 0)) ? 'perro-ladrando' : 'perro-callejero'; });
  // río y basura, vacunas
  const dirty = smooth(at(t, B.rios, B.rios + 0.7)); WDI.material.opacity = dirty; WCL.material.map.offset.set(t * 0.01, 0); WDI.material.map.offset.set(t * 0.01, 0);
  TRASH.forEach((s, i) => { s.visible = t >= B.rios + 0.1 * i; setH(s, (i % 4 === 3 ? 0.45 : 0.32) * smooth(at(t, B.rios + 0.1 * i, B.rios + 0.1 * i + 0.4))); });
  BOXES.forEach((s, i) => { s.visible = t >= B.vacunas + i * 0.2; }); JER.forEach((s, i) => { s.visible = t >= B.vacunas + 0.3 + i * 0.3; s.material.rotation = 0.3; });
  DUST.forEach((m, i) => { const on = t >= B.perros && t < B.rabia; m.s.visible = on; if (!on) return; const u = ((t - B.perros) * 0.5 + m.ph) % 1; m.s.position.set(6 + i * 2.3 - u * 3, 0.5 + u * 0.8, 4.5); setH(m.s, 1 + u); m.s.material.opacity = Math.sin(Math.PI * u) * 0.5; });
  // el medicamento
  const gran = t >= B.granjeros && t < B.moria; FRASCO.visible = gran; FRASCO.position.set(PERS.gran[0] + 0.45, 0.95, PERS.gran[1] + 1.1); FRASCO.material.rotation = 0.25 * Math.sin(t * 4);
  PILLS.forEach((s, i) => { s.visible = gran; const u = ((t - B.granjeros) * 0.7 + i / 5) % 1; s.position.set(PERS.gran[0] + 0.45 + (i - 2) * 0.12, 0.85 - u * 0.8, PERS.gran[1] + 1.1); });
  const fin = t >= B.hoy; FRASCO2.visible = fin; CARTEL.visible = fin; if (fin) { FRASCO2.material.rotation = 0.1 * Math.sin(t * 3); }
  // ---- personas ----
  PP.forEach(hide);
  const sick = (t >= B.vacunas && t < B.q2) || (t >= B.estudio && t < B.hoy);
  if (t < B.vacas || (t >= B.vacunas && t < B.buitres2) || (t >= B.estudio && t < B.hoy)) { put(P.v1, PERS.doc[0], PERS.doc[1]); pose(P.v1, {face: t < B.q1 ? 'shock' : t >= B.q2 ? 'shock' : 'tired', tilt: 4, bob: 3 * Math.abs(Math.sin(t * 3)), blink: t > 4.6 && t < 4.72}, []); }
  if (t < B.vacas || (t >= B.vacunas && t < B.q2) || (t >= B.estudio && t < B.hoy)) { put(P.v2, PERS.p1[0], PERS.p1[1]); pose(P.v2, {face: 'tired', tilt: -6, bob: 2 * Math.abs(Math.sin(t * 2))}, ['panuelo']);
    put(P.v3, PERS.p2[0], PERS.p2[1]); pose(P.v3, {face: t < B.vacas ? 'tired' : 'down', tilt: 6}, ['espalda']); }
  if ((t >= B.vacunas && t < B.q2) || (t >= B.estudio && t < B.hoy)) { put(P.v4, PERS.p3[0], PERS.p3[1]); pose(P.v4, {face: 'down', tilt: -4}, ['panuelo']); put(P.v5, PERS.p4[0], PERS.p4[1]); pose(P.v5, {face: 'tired', tilt: 5}, []); }
  if ((t >= B.vacas && t < B.buitres) || t >= B.hoy) { put(P.gran, PERS.gran[0], PERS.gran[1]); pose(P.gran, {face: t >= B.hoy ? 'smirk' : 'smirk', tilt: 3, bob: 3 * Math.abs(Math.sin(t * 3)), blink: t > 10.5 && t < 10.62}, ['panuelo']); }
  views();
}


// ---------- cámara ----------
const arc = (c, r, th, y) => { camera.position.set(c[0] + r * Math.sin(th), y, c[2] + r * Math.cos(th)); camera.lookAt(c[0], c[3] ?? 0.4, c[2]); };
const look = (a, b, la, lb) => k => { camera.position.set(...mix(a, b, smooth(k))); camera.lookAt(...mix(la, lb || la, smooth(k))); };
const shot = (from, to, env, cam, focus, zoom = {start: 0.92, creep: 0.08}, sb = 20) => ({from, to, zoom, focusOn: () => focus(),
  camera(t, k) { NOW = t; CUR.env = env; CUR.sb = sb; const f = focus(); CUR.fc = [f[0], 0, f[2]]; cam(k, t); story(t); }});
const faceOf = p => [p.m.position.x, FIG(p.h) * 0.47, p.m.position.z];
const fc = (x, z, y = 1.32) => [x, y, z];


// subtítulos desde tiempos.json
const WORDS = J.words;
const CAPS = []; { let cur = [], end = B.end;
  const flush = (nextT) => { if (!cur.length) return; CAPS.push([cur[0][1], Math.min(nextT, cur[cur.length - 1][1] + 1.1), cur.map(w => w[0]).join(' ')]); cur = []; };
  WORDS.forEach(([w, a], i) => { const txt = cur.map(c => c[0]).concat(w).join(' '); if (cur.length && txt.length > 16) flush(a); cur.push([w, a]); if (/[.?…»:,!]$/.test(w) && txt.length > 9) flush(WORDS[i + 1] ? WORDS[i + 1][1] : end); });
  flush(end); }

L.play({
  seconds: 36.6, fade: 0, captions: CAPS,
  shots: [
    // en India murieron medio millón de personas de más
    shot(0, B.med, 'dia', look([-1.2, 1.3, 6.8], [0.4, 1.5, 4.2], [0.3, 1.4, -1.0]), () => [0, 0.5, 0], {start: 0.95, creep: 0.08}, 14),
    // y los médicos no encontraban ninguna epidemia
    shot(B.med, B.q1, 'dia', look([1.4, 1.38, 1.9], [1.45, 1.38, 1.5], fc(PERS.doc[0], PERS.doc[1])), () => faceOf(P.v1), {start: 1.0, creep: 0.12}, 10),
    // ¿qué estaba matando a la gente? (grúa)
    shot(B.q1, B.vacas, 'tormenta', look([-3, 1.8, 6.5], [-1, 11, 14], [0, 1, -2], [0, 0.5, -3]), () => [0, 0, -2], {start: 0.92, creep: 0.04}, 30),
    // todo empezó con las vacas (vuelta alrededor)
    shot(B.vacas, B.granjeros, 'dia', k => arc([10, 0, -0.3, 0.8], 6.5, -0.7 + 1.3 * smooth(k), 1.9), () => [10, 0, -0.3], {start: 0.92, creep: 0.05}, 16),
    // los granjeros les daban un analgésico barato
    shot(B.granjeros, B.moria, 'dia', look([PERS.gran[0], 1.38, PERS.gran[1] + 2.4], [PERS.gran[0], 1.38, PERS.gran[1] + 2.05], fc(PERS.gran[0], PERS.gran[1])), () => faceOf(P.gran), {start: 1.0, creep: 0.1}, 10),
    // cuando una vaca moría…
    shot(B.moria, B.buitres, 'dia', look([11.0, 0.5, 3.7], [11.7, 0.55, 3.3], [13.5, 0.5, 1.2]), () => [13.5, 0.3, 1.2], {start: 0.95, creep: 0.06}, 10),
    // …los buitres se comían su cuerpo (vuelta alrededor de la carroña)
    shot(B.buitres, B.veneno, 'dia', k => arc([13.5, 0, 1.2, 0.5], 3.6, -0.5 + 1.3 * smooth(k), 1.3), () => [13.5, 0.3, 1.2], {start: 0.95, creep: 0.05}, 12),
    // …y se envenenaban
    shot(B.veneno, B.desaparecen, 'dia', look([12.4, 0.8, 3.2], [12.9, 0.7, 2.8], [13.4, 0.6, 1.3]), () => [13.4, 0.4, 1.3], {start: 0.95, creep: 0.08}, 10),
    // en pocos años casi todos desaparecieron (grúa, el cielo se vacía)
    shot(B.desaparecen, B.cadaveres, 'atardecer', look([10, 1.6, 7], [16, 12, 12], [13, 2, -2], [13, 3, -4]), () => [13, 0, -2], {start: 0.92, creep: 0.04}, 28),
    // los cadáveres se quedaron pudriéndose
    shot(B.cadaveres, B.perros, 'atardecer', look([9.5, 0.6, 7.2], [13.5, 0.65, 6.6], [14, 0.6, -2]), () => [14, 0.3, 0], {start: 0.95, creep: 0.05}, 18),
    // los perros callejeros se multiplicaron
    shot(B.perros, B.rabia, 'atardecer', look([5.5, 0.8, 6.0], [11, 0.8, 5.6], [12, 0.5, 0.5], [14, 0.5, 0.2]), () => [12, 0.3, 1], {start: 0.95, creep: 0.05}, 16),
    // y con ellos la rabia (vuelta cerrada al perro)
    shot(B.rabia, B.vacunas, 'tormenta', k => arc([6, 0, 3.0, 0.35], 1.7, 0.45 - 0.9 * smooth(k), 0.55), () => [6, 0.3, 3], {start: 0.95, creep: 0.06}, 10),
    // las ventas de vacunas se dispararon
    shot(B.vacunas, B.rios, 'dia', look([-3.5, 1.5, 5.2], [-0.5, 1.4, 3.8], [0, 0.9, 0.2]), () => [0, 0.5, 0.4], {start: 0.95, creep: 0.05}, 14),
    // los ríos se contaminaron
    shot(B.rios, B.q2, 'tormenta', look([-4, 1.0, 8.4], [0, 1.1, 8.1], [2, 0.3, 13.5]), () => [0, 0.3, 13], {start: 0.95, creep: 0.05}, 20),
    // ¿y quién estaba detrás de todo?
    shot(B.q2, B.buitres2, 'tormenta', look([1.4, 1.38, 1.9], [1.45, 1.38, 1.5], fc(PERS.doc[0], PERS.doc[1])), () => faceOf(P.v1), {start: 1.0, creep: 0.12}, 10),
    // los buitres (vuelta dorada alrededor de uno)
    shot(B.buitres2, B.limpian, 'atardecer', k => arc([7.0, 0, 0.3, 0.55], 1.8, -0.2 + 0.9 * smooth(k), 0.75), () => [7, 0.5, 0.3], {start: 0.95, creep: 0.05}, 10),
    // eran los limpiadores del país
    shot(B.limpian, B.estudio, 'atardecer', look([8, 2.0, 6.5], [16, 3.2, 5.5], [14, 1.5, -3], [14, 2.5, -3.5]), () => [14, 0.5, -2.5], {start: 0.92, creep: 0.05}, 22),
    // su ausencia, según un estudio (vuelta alta a la aldea)
    shot(B.estudio, B.muertes, 'dia', k => arc([6, 0, 0, 0.4], 24, -0.6 + 1.2 * smooth(k), 12), () => [6, 0, 0], {start: 0.92, creep: 0.04}, 34),
    // causó unas cien mil muertes extra al año
    shot(B.muertes, B.hoy, 'tormenta', look([-1.3, 1.4, 3.3], [-1.35, 1.4, 2.85], fc(PERS.p1[0], PERS.p1[1], 1.2)), () => faceOf(P.v2), {start: 1.0, creep: 0.1}, 10),
    // hoy ese medicamento está prohibido para el ganado
    shot(B.hoy, B.end, 'amanecer', look([5.6, 1.0, 3.7], [5.85, 1.05, 3.3], [6.8, 1.0, 0.5]), () => [6.5, 0.5, 1.2], {start: 0.95, creep: 0.06}, 12),
  ],
  world(t) {},
});
// render 2
