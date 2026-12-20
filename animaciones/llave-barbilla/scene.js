// «La llave bajo la barbilla» · 9:16. Voz: voz.wav (narración + burlas del cuñado, el hijo y un señor del estacionamiento, y Ramiro al final, en sus huecos) · música y efectos: sfx.wav (sfx.py) · tiempos: tiempos.json.
// Ramiro no encuentra su carro entre cientos. Se pone la llave bajo la barbilla, abre la boca y aprieta; todos se burlan. A lo lejos suena un pitido y las luces de su carro se encienden: su cabeza hizo de antena.
// Planos cinematográficos: primerísimos planos de cara cuando alguien habla (la boca se mueve con su voz), planos de mano con la llave, contraplano por encima del hombro y plano a ras del suelo junto al carro.
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#f0c8a0', fog: '#f0c098', fogDensity: 0.006, exposure: 1.15, focus: 6, blur: 5, bloom: [0.8, 0.55, 0.75], seed: 7373});
const {THREE, scene, camera, rnd, tex, add, INK, at, mix, smooth} = L;
camera.position.set(0, 8, 20);
const J = await (await fetch('/scene/tiempos.json')).json(), B = J.B;
const C = c => new THREE.Color(c), V = (x, y, z) => new THREE.Vector3(x, y, z);
const c01 = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k;
const loader = new THREE.TextureLoader();
const img = (f, rep) => new Promise(ok => loader.load('/scene/img/' + f, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } ok(t); }));

const ONE = ['llave-control','ondas-senal','luces-carro','bolsas-compras','farola-estacionamiento','cono-trafico','letrero-estacionamiento','planta-maceta'];
const T = Object.fromEntries(await Promise.all(ONE.map(async n => [n, await img(n + '.png')])));
const MV = ['centro-comercial','carro-ramiro','carro-azul','carro-blanco','carro-gris','carrito-compras','poste-luz'];
const VIEWS = Object.fromEntries(await Promise.all(MV.map(async n => [n, await Promise.all(['000', '045', '090', '135', '180'].map(a => img(`${n}-${a}.png`)))])));
const TX = Object.fromEntries(await Promise.all(['suelo-cesped','suelo-acera','suelo-asfalto','suelo-estacionamiento'].map(async n => [n, await img(n + '.jpg', [1, 1])])));
const PANC = {}; const PAN = Object.fromEntries(await Promise.all(['cielo-dia', 'cielo-amanecer', 'cielo-atardecer', 'cielo-nublado', 'cielo-noche'].map(async n => [n, await img(n + '.jpg')])));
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
function veh(key, x, z, h, yaw, opts = {}) { const s = spr('planta-maceta', x, z, h, opts); setMap(s, VIEWS[key][0]); s.userData.key = key; s.userData.yaw = yaw; MVS.push(s); return s; }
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



// ---------- el mundo: el estacionamiento del centro comercial ----------
const sky = add(new THREE.CylinderGeometry(80, 80, 140, 96, 1, true), new THREE.MeshBasicMaterial({map: PAN['cielo-atardecer'], side: THREE.BackSide, fog: false}), [0, 62, 0], [0, 0, 0], false);
const rep = (t, a, b) => { t = t.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(a, b); t.needsUpdate = true; return t; };
const plane = (tx, x0, x1, z0, z1, y, ra = 3, rot = 0) => { const m = add(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshLambertMaterial({map: rep(TX[tx], (x1 - x0) / ra, (z1 - z0) / ra)}), [(x0 + x1) / 2, y, (z0 + z1) / 2], [-Math.PI / 2, 0, rot], true); m.receiveShadow = true; return m; };
const SAL = [0.0, 0.0];
plane('suelo-cesped', -120, 120, -120, 120, 0, 6); { const im = TX['suelo-asfalto'].image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d');
  g.filter = 'brightness(1.75) saturate(0.35)'; g.drawImage(im, 0, 0); g.filter = 'none'; g.globalCompositeOperation = 'multiply'; g.fillStyle = '#c4d0ea'; g.fillRect(0, 0, c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; TX['suelo-asfalto'] = t; }
plane('suelo-asfalto', -30, 30, -4, 52, 0.01, 5); plane('suelo-acera', -30, 30, -11, -4, 0.012, 2.4);
// cientos de carros en columnas a los lados del pasillo; el rojo de Ramiro al fondo del pasillo, mirando hacia la familia
const RC = [0.45, 34.5];
const RCAR = veh('carro-ramiro', RC[0], RC[1], 1.4, Math.PI);
const COLS = [[-3.2, 1], [-7.1, -1], [-14.5, 1], [-18.4, -1], [4.2, -1], [8.1, 1], [13.9, -1], [17.8, 1]], KEYS = ['carro-azul', 'carro-blanco', 'carro-gris'];
for (const [x, s] of COLS) for (let z = 6.2; z < 46; z += 2.3) { if (rnd() < 0.1) continue; veh(KEYS[(rnd() * 3) | 0], x + (rnd() - 0.5) * 0.3, z + (rnd() - 0.5) * 0.3, 1.3 + rnd() * 0.12, s * Math.PI / 2 + (rnd() - 0.5) * 0.12); }
for (let z = 9; z < 46; z += 9) { if (z > 22) continue; spr('farola-estacionamiento', -1.55, z, 4.6); spr('farola-estacionamiento', 2.55, z + 4.5, 4.6, {flip: true}); }
spr('letrero-estacionamiento', -3.6, 2.6, 2.3); spr('cono-trafico', 2.4, 3.2, 0.5); spr('cono-trafico', -1.6, 4.4, 0.5); spr('cono-trafico', 2.2, 20.5, 0.5);
veh('centro-comercial', 0, -15.5, 11, 0); spr('planta-maceta', -5.5, -9.6, 1.4); spr('planta-maceta', 5.6, -9.6, 1.4, {flip: true});
veh('poste-luz', -9, -5, 5.4, 0); veh('poste-luz', 9, -5, 5.4, 0);
const CART = veh('carrito-compras', 0, 0, 1.05, -Math.PI / 2);
// objetos de la historia
const glowMat = s => { const m = s.material; m.transparent = true; m.alphaTest = 0.02; m.depthWrite = false; m.toneMapped = false; return s; };
const KEY = spr('llave-control', 0, 0, 0.2, {mid: true});
const BAGS = spr('bolsas-compras', 0, 0, 0.55);
const WAVE = [0, 1, 2].map(() => { const s = glowMat(spr('ondas-senal', 0, 0, 0.3, {glow: true})); s.center.set(0.0, 0.5); return s; });
const LUZ = glowMat(spr('luces-carro', RC[0], RC[1] - 1.1, 1.7, {glow: true, mid: true, y: 0.55}));
LUZ.material.blending = THREE.AdditiveBlending;
const MOTES = (() => { const g = new THREE.BufferGeometry(), n = 200, p = new Float32Array(n * 3), seed = Array.from({length: n}, () => [rnd(), rnd(), rnd()]); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({color: '#fff6c8', size: 0.05, transparent: true, opacity: 0.85, depthWrite: false, map: puffT, toneMapped: false, blending: THREE.AdditiveBlending})); pts.layers.set(L.AIR); pts.frustumCulled = false; scene.add(pts);
  return {pts, upd(c, t) { for (let i = 0; i < n; i++) { const [a, b, cc] = seed[i], u = ((cc * 8 + t * 0.3) % 8 + 8) % 8; p[i * 3] = c.x + (a - 0.5) * 12 + Math.sin(t * 0.7 + i) * 0.3; p[i * 3 + 2] = c.z + (b - 0.5) * 12; p[i * 3 + 1] = c.y - 2 + u; } g.attributes.position.needsUpdate = true; }}; })();
const SPARK = drift(60, '#fff2b0', 0.05, true), CONF = drift(120, '#ffd24a', 0.09, true);
// ---------- luz ----------
const hemi = new THREE.HemisphereLight('#fff6e6', '#6a7a44', 1.05); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d0', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 160; scene.add(sun, sun.target);
const ENV = {
  amanecer: {pan: 'cielo-amanecer', sun: '#ffc890', si: 3.0, dir: [-0.8, 0.45, 0.4], sky: '#ffe2c0', gnd: '#7a8a44', hi: 1.2, fog: '#f4d8b8', fd: 0.007, tint: '#fff0e0'},
  dia: {pan: 'cielo-dia', sun: '#fff0d0', si: 2.1, dir: [0.5, 0.8, 0.4], sky: '#eef4ff', gnd: '#6a8a4a', hi: 0.95, fog: '#d8e4ee', fd: 0.006, tint: '#f6f2ea'},
  nublado: {pan: 'cielo-nublado', sun: '#e8e4d8', si: 1.9, dir: [0.3, 0.6, -0.5], sky: '#d8dcdc', gnd: '#5a6a44', hi: 1.1, fog: '#c4c8c0', fd: 0.01, tint: '#f0eee8'},
  atardecer: {pan: 'cielo-atardecer', sun: '#ffb070', si: 2.8, dir: [-0.8, 0.35, 0.3], sky: '#ffd8b0', gnd: '#7a6a30', hi: 1.1, fog: '#f0c098', fd: 0.007, tint: '#fff0dd'},
  noche: {pan: 'cielo-noche', sun: '#9ab0e8', si: 1.3, dir: [0.4, 0.7, 0.5], sky: '#8ea0d0', gnd: '#2a3050', hi: 0.75, fog: '#3a4670', fd: 0.012, tint: '#9aa8d8'},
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
  ram: {...mk({seed: 91, hair: '#2a1a10', top: '#3a7ac0', topShade: '#2a5a90', face: 'smirk'}, 1.72), hairB: '#2a1a10'},
  es: {...mk({seed: 44, hair: '#5a2a16', top: '#e86a8a', topShade: '#b84a6a', face: 'happy'}, 1.62), wrap: '#f0c040'},
  cu: {...mk({seed: 73, hair: '#141414', top: '#e0a020', topShade: '#b07810', face: 'happy'}, 1.82), hairB: '#141414'},
  hi: mk({seed: 52, hair: '#3a2416', top: '#4ab06a', topShade: '#308a4e', face: 'happy'}, 1.34),
  se: mk({seed: 28, hair: '#cfcfcf', top: '#8a5a3a', topShade: '#6a4026', face: 'smirk'}, 1.74),
};
const PP = Object.values(P); for (const k in P) P[k].key = k;
// Ramiro con la boca abierta (llave bajo la barbilla): la boca se queda abierta, temblando un poco
var OPEN = (k, t) => (k === 'ram' && (t < B.q1 || (t >= B.abrio + 0.25 && t < B.luces))) ? 0.62 + 0.06 * Math.sin(t * 7) : -1;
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

// ---------- bocas que hablan: la boca se abre con la energía de su propia voz (tiempos.json → talk) ----------
const TALK = J.talk || [];
function ampOf(k, t) { const o0 = OPEN(k, t); if (o0 >= 0) return o0; for (const q of TALK) { if (q.who !== k) continue; const i = Math.floor((t - q.t0) * 30); if (i >= 0 && i < q.env.length) { const a = q.env[i], b = q.env[Math.min(q.env.length - 1, i + 1)], f = (t - q.t0) * 30 - i; return a + (b - a) * f; } } return -1; }
function mouth(p, amp, set) {
  const g = p.m.userData.canvas.getContext('2d'); g.save();
  g.translate(0, set.bob || 0); g.translate(500, 945); g.rotate((set.tilt || 0) * Math.PI / 180); g.translate(-500, -945);
  g.save(); g.beginPath(); g.ellipse(500, 880, 96, 58, 0, 0, 7); g.clip();
  g.fillStyle = '#f4f3f4'; g.fillRect(380, 800, 240, 160);
  const sh = g.createRadialGradient(500 - 70, 760 - 78, 62, 500, 760, 262); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.62, 'rgba(206,198,222,0.18)'); sh.addColorStop(1, 'rgba(160,150,186,0.75)');
  g.fillStyle = sh; g.fillRect(380, 800, 240, 160); g.restore();
  const a = Math.max(0, Math.min(1, amp)), w = 64 - 12 * a, h = 8 + 66 * a, y = 862;
  g.lineWidth = 9; g.strokeStyle = INK; g.lineJoin = 'round';
  if (a < 0.1) { g.beginPath(); g.moveTo(500 - 44, y + 4); g.quadraticCurveTo(500, y + 26, 500 + 44, y + 4); g.stroke(); g.restore(); p.m.userData.tex.needsUpdate = true; return; }
  g.beginPath(); g.moveTo(500 - w, y); g.bezierCurveTo(500 - w, y + h * 1.1, 500 + w, y + h * 1.1, 500 + w, y); g.bezierCurveTo(500 + w * 0.6, y - 6, 500 - w * 0.6, y - 6, 500 - w, y); g.closePath();
  g.fillStyle = '#4a1a1e'; g.fill(); g.save(); g.clip();
  g.fillStyle = '#ffffff'; g.fillRect(500 - w, y - 8, 2 * w, 8 + 10 * a);
  g.fillStyle = '#e8737e'; g.beginPath(); g.ellipse(500, y + h * 0.95, w * 0.62, h * 0.38, 0, 0, 7); g.fill(); g.restore();
  g.stroke(); g.restore(); p.m.userData.tex.needsUpdate = true;
}
function pose(p, set, kinds = []) { L.face(p.m); L.act(p.m, set); kinds.forEach(k => overlay(p, k)); const a = ampOf(p.key, NOW); if (a >= 0) mouth(p, a, set); }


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
const OFS = {ram: [0, 0], es: [-1.05, 0.35], hi: [-1.95, 0.75], cu: [1.15, 0.45], se: [3.3, 2.5]};
const anch = t => (t < B.sale || t >= B.noenc) ? [0, 0] : [0, -4.2 * (1 - smooth(c01((t - B.sale) / 1.45)))];   // salen caminando del centro comercial
const HM = [0.4, 1.0, 0.42], CH = [0.03, 0.86, 0.16];              // la mano de Ramiro con la llave · la llave bajo la barbilla
let BACK = null;
const BK = t => ((t >= B.noenc && t < B.cientos) || (t >= B.nada && t < B.entonces) || (t >= B.gC2 && t < B.pero) || (t >= B.luces + 1.0 && t < B.antena)) ? 'ram' : null;
const HY = k => FIG(P[k].h) * 0.59;
const chinOn = t => t < B.q1 || (t >= B.barbilla + 0.35 && t < B.gR);
function waves(t, p, t0, t1, big, dir = 1) {
  WAVE.forEach((s, i) => { const u = ((t - t0) * 0.9 + i / 3) % 1; s.visible = t >= t0 && t < t1 && t - t0 > i * 0.33 * 0 - 0.01;
    if (!s.visible) return; s.position.set(p[0] + 0.04 * dir, p[1], p[2] + 0.02); setH(s, (big ? 0.2 + 0.75 * u : 0.08 + 0.32 * u)); s.scale.x = Math.abs(s.scale.x) * dir; s.material.opacity = Math.min(1, (1 - u) * 1.6) * (big ? 1 : c01((t1 - t) * 2)); }); }
function story(t) {
  light();
  const A = anch(t), fAt = A[0], fz = A[1];
  const w = (k, o) => [fAt + OFS[k][0] + o[0], o[1], fz + OFS[k][1] + o[2]];
  const walk = t >= B.sale - 0.3 && t < B.noenc + 0.2, step = k => walk ? 0.03 * Math.abs(Math.sin(t * 8 + k)) : 0;
  // llave: en la mano, bajo la barbilla, en la mano otra vez
  const kp = chinOn(t) ? w('ram', CH) : w('ram', HM);  KEY.position.set(...kp); KEY.material.rotation = chinOn(t) ? 0.2 : -0.35 + 0.05 * Math.sin(t * 2);
  if (t >= B.gR) { KEY.position.set(...w('ram', [0.42, 1.38, 0.3])); KEY.material.rotation = -0.2 + 0.15 * Math.sin(t * 5); }
  // ondas: primer intento (cortas, se apagan) · con la cabeza de antena (grandes)
  WAVE.forEach(s => { s.visible = false; });
  if (t >= B.apreto + 0.35 && t < B.nada + 0.2) waves(t, w('ram', HM), B.apreto + 0.35, B.nada + 0.2, false);
  else if (t < B.q1) waves(t, w('ram', [0.2, 1.02, 0.12]), -1, B.q1, true);
  else if (t >= B.apreta + 0.4 && t < B.gC1 + 0.4) waves(t, w('ram', [0.2, 1.02, 0.12]), B.apreta + 0.4, B.gC1 + 0.4, true);
  else if (t >= B.pero - 0.4 && t < B.nadie) waves(t, w('ram', [0.2, 1.02, 0.12]), B.pero - 0.4, B.nadie, true);
  // luces del carro de Ramiro: un destello con el pitido, luego parpadean
  LUZ.visible = (t >= B.pitido && t < B.pitido + 0.35) || (t >= B.luces && Math.sin((t - B.luces) * 7) > -0.6 && t < B.gR);
  LUZ.material.opacity = BK(t) ? 0.95 : 0.6; setH(LUZ, (BK(t) ? 5 : 0.8) + 0.15 * Math.sin(t * 20));
  // carrito y bolsas
  CART.position.set(...w('cu', [0.85, 0, 0.12])); CART.userData.yaw = walk ? Math.PI : -Math.PI / 2;
  BAGS.position.set(...w('es', [0.4, 0, 0.25])); BAGS.visible = true;
  MOTES.pts.visible = true; { const cf = camera.position.clone().add(camera.getWorldDirection(V(0, 0, 0)).multiplyScalar(5)); MOTES.upd(cf, t); }
  SPARK.pts.visible = t >= B.luces && t < B.nadie; if (SPARK.pts.visible) SPARK.upd(V(RC[0], 1.6, RC[1] - 1.2), t, 0.9, 2.5);
  CONF.pts.visible = t >= B.gR; if (CONF.pts.visible) CONF.upd(V(fAt, 1.0, fz + 0.5), t, -1.1, 7);
  // ---- personas ----
  PP.forEach(hide);
  BACK = BK(t);
  KEY.visible = BACK !== 'ram'; if (BACK === 'ram') WAVE.forEach(s => { s.visible = false; });
  const __ = ((t >= B.noenc && t < B.cientos) || (t >= B.nada && t < B.entonces) || (t >= B.gC2 && t < B.pero) || (t >= B.luces + 1.0 && t < B.antena)) ? 'ram' : null;
  const win = t >= B.luces, bob = (ph = 0, a = 12) => a * Math.abs(Math.sin(t * 9 + ph));
  const mockOn = t >= B.gC1 && t < B.pitido;
  const rf = t < B.q1 ? 'smirk' : t < B.sale ? 'smirk' : t < B.noenc ? 'happy' : t < B.apreto ? 'tired' : t < B.nada ? 'smirk' : t < B.barbilla ? 'tired' : t < B.pitido ? 'smirk' : t < B.luces ? 'shock' : 'happy';
  const rReach = chinOn(t) ? w('ram', [CH[0] + 0.06, CH[1] - 0.04, CH[2]]) : t >= B.gR ? w('ram', [0.42, 1.34, 0.3]) : (t >= B.q1 && t < B.sale) || (t >= B.apreto - 0.3 && t < B.barbilla + 0.35) ? w('ram', HM) : undefined;
  put(P.ram, ...w('ram', [0, 0, 0]).filter((_, i) => i !== 1)); P.ram.m.position.y += step(0);
  pose(P.ram, {face: rf, tilt: chinOn(t) ? 6 : (t >= B.noenc && t < B.apreto ? -8 : -3), bob: t >= B.gR ? 4 * Math.abs(Math.sin(t * 5)) : 0, blink: Math.sin(t * 2.3) > 0.97, reach: rReach}, BACK === 'ram' ? ['espalda'] : []);
  for (const [k, ph] of [['es', 0.3], ['hi', 1.1], ['cu', 2.0], ['se', 2.7]]) {
    if (k === 'se' && t < B.risa) continue;
    const p = P[k], o = OFS[k]; put(p, fAt + o[0], fz + o[1]); p.m.position.y += step(ph);
    const talking = ampOf(k, t) >= 0, laugh = mockOn;
    let f = laugh || talking ? 'happy' : 'smirk', reach, bb = 0, tl = 0;
    if (t >= B.noenc && t < B.apreto) { f = 'tired'; tl = -8; if (k === 'hi') reach = w('hi', [0.3, 1.5, 0.3]); }
    else if (t >= B.nada && t < B.barbilla) f = 'tired';
    else if (t >= B.barbilla && t < B.gC1) f = 'shock';
    else if (t >= B.pitido && t < B.luces) f = 'shock';
    else if (win) { f = t >= B.nadie ? (k === 'cu' ? 'down' : k === 'se' ? 'shock' : 'happy') : 'shock'; if (t >= B.gR && (k === 'es' || k === 'hi')) { reach = w(k, [0, 2.2, 0]); bb = bob(ph, 8); } }
    if (laugh) { bb = talking ? bob(ph, 5) : bob(ph); tl = o[0] < 0 ? 7 : -7; reach = talking ? undefined : w('ram', [0, 1.0, 0]); }
    if (k === 'cu' && !laugh && !win && t < B.barbilla) reach = w('cu', [0.7, 0.95, 0.12]);   // empuja el carrito
    if (k === 'es' && !laugh && !(t >= B.gR)) reach = w('es', [0.4, 0.55, 0.25]);              // las bolsas
    pose(p, {face: f, bob: bb, tilt: tl, reach, blink: Math.sin(t * 2.1 + ph) > 0.97}, k === 'es' ? ['panuelo'] : k === 'se' ? ['sombrero'] : []);
  }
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


// burlas que no están en la narración (huecos de la voz)
const TK = (k, i) => TALK.filter(q => q.who === k)[i].t0;
const say = (t0, parts) => parts.forEach(([a, b, s]) => CAPS.push([t0 + a, t0 + b, s]));
say(TK('cu', 0), [[0, 0.95, '¡Jajaja!'], [0.95, 1.9, '¿Le vas a hablar'], [1.9, 2.8, 'a la llave?']]);
say(TK('hi', 0), [[0, 0.9, '¡Papá, todos'], [0.9, 1.6, 'nos están'], [1.6, 2.4, 'mirando!'], [2.4, 3.4, '¡Jajaja!']]);
say(TK('se', 0), [[0, 1.0, '¡Jajaja!'], [1.0, 2.0, '¡Miren a ese loco'], [2.0, 2.7, 'con la llave'], [2.7, 3.4, 'en la boca!']]);
say(TK('cu', 1), [[0, 1.0, '¡Jajaja!'], [1.0, 1.7, '¡Ahora sí'], [1.7, 2.6, 'te va a escuchar'], [2.6, 3.4, 'el carro!']]);
say(TK('ram', 0), [[0, 1.05, '¿Y ahora'], [1.05, 2.4, 'quién se ríe?']]);
CAPS.sort((a, b) => a[0] - b[0]);
for (let i = 0; i < CAPS.length - 1; i++) CAPS[i][1] = Math.min(CAPS[i][1], CAPS[i + 1][0]);

// ---------- planos cinematográficos ----------
const PW = (k, o = [0, 0, 0]) => [SAL[0] + OFS[k][0] + o[0], o[1], SAL[1] + OFS[k][1] + o[2]];
const FACE = (a, b, env, k, {d = 1.5, dx = 0.22, dy = 0.04, push = 0.28, slide = -0.12, punch, ly = -0.12} = {}) => shot(a, b, env, (kk) => { const [x, , z] = PW(k), hy = HY(k);
    camera.position.set(x + dx + slide * smooth(kk), hy + dy, z + d - push * smooth(kk)); camera.lookAt(x + 0.02, hy + ly, z); },
  () => { const [x, , z] = PW(k); return [x, HY(k), z]; }, {start: 1.0, creep: 0.05, punches: punch ? [punch] : []}, 5);
const HAND = (a, b, env, pt, {d = 1.05, dx = 0.32, dy = 0.14, push = 0.3} = {}) => shot(a, b, env, (kk) => { const p = pt(); camera.position.set(p[0] + dx - 0.1 * smooth(kk), p[1] + dy, p[2] + d - push * smooth(kk)); camera.lookAt(p[0] - 0.08, p[1] - 0.02, p[2]); },
  () => pt(), {start: 1.0, creep: 0.06}, 5);
const OTS = (a, b, env, back, front) => shot(a, b, env, (kk) => { const [bx, , bz] = PW(back), [fx, , fz] = PW(front), dl = Math.hypot(fx - bx, fz - bz), ux = (fx - bx) / dl, uz = (fz - bz) / dl;
    camera.position.set(bx - ux * 0.85 + 0.05 * smooth(kk), HY(back) + 0.1, bz - uz * 0.85 + 0.55 - 0.1 * smooth(kk)); camera.lookAt(fx, HY(front) - 0.08, fz); },
  () => { const [fx, , fz] = PW(front); return [fx, HY(front), fz]; }, {start: 1.0, creep: 0.06}, 6);
// por detrás de Ramiro, mirando el mar de carros (y el suyo, al fondo del pasillo)
const BEHIND = (a, b, env, {y = 1.62, d = 1.5, push = 0.25, tgt = [RC[0], 0.7, RC[1]]} = {}) => shot(a, b, env, (kk) => { const e = smooth(kk);
    camera.position.set(SAL[0] - 0.42, y, SAL[1] - d + push * e); camera.lookAt(tgt[0], tgt[1], tgt[2]); }, () => tgt, {start: 1.0, creep: 0.04}, 40);
const wide = (a, b, env, dx = 0, d = 6.2) => shot(a, b, env, (k) => { camera.position.set(SAL[0] + dx + 0.6 - 0.3 * smooth(k), 1.5, SAL[1] + d - 0.6 * smooth(k)); camera.lookAt(SAL[0] + 0.5, 1.0, SAL[1] + 0.6); },
  () => [SAL[0] + 0.5, 1.0, SAL[1] + 0.6], {start: 0.98, creep: 0.05}, 14);
const CH0 = () => PW('ram', CH);
const DRONE = k => { const e = smooth(Math.min(1, k * 1.15)), ee = Math.pow(e, 0.8); camera.position.set(lerp(9, 0.3, e), lerp(16, 1.12, ee), lerp(44, 1.25, e));
  camera.lookAt(lerp(1, 0.02, e), lerp(0, 1.0, e), lerp(18, 0, e)); };

L.play({
  seconds: B.end, fade: 0, captions: CAPS,
  shots: [
    shot(0, B.q1, 'atardecer', DRONE, () => [0, 1, 0], {start: 0.97, creep: 0.03}, 40),
    FACE(B.q1, B.sale, 'atardecer', 'ram', {d: 1.6}),
    shot(B.sale, B.noenc, 'atardecer', look([SAL[0] + 1.9, 1.35, SAL[1] + 5.6], [SAL[0] + 1.4, 1.3, SAL[1] + 4.6], [SAL[0] + 0.2, 1.05, SAL[1] - 4.2], [SAL[0] + 0.1, 1.05, SAL[1] - 0.6]), () => [SAL[0], 1, SAL[1] - 2], {start: 1.0, creep: 0.04}, 16),
    BEHIND(B.noenc, B.cientos, 'atardecer', {y: 2.05, d: 2.6, tgt: [2, 0.4, 22]}),
    shot(B.cientos, B.apreto, 'atardecer', look([SAL[0] - 1.5, 2.4, SAL[1] - 3], [SAL[0] - 0.5, 9, SAL[1] - 1], [SAL[0] + 0.5, 0.4, SAL[1] + 14], [SAL[0] + 0.5, 0, SAL[1] + 26]), () => [0.5, 0, 24], {start: 1.0, creep: 0.04}, 40),
    HAND(B.apreto, B.nada, 'atardecer', () => PW('ram', HM), {d: 0.95, dx: 0.28}),
    BEHIND(B.nada, B.entonces, 'atardecer', {y: 1.95, d: 2.2}),
    FACE(B.entonces, B.abrio, 'atardecer', 'ram', {d: 1.35, dx: -0.18, slide: 0.12, ly: -0.2}),
    HAND(B.abrio, B.gC1, 'atardecer', () => PW('ram', [0.03, 0.95, 0.16]), {d: 0.95, dx: 0.22, dy: 0.06, push: 0.2}),
    FACE(B.gC1, B.risa, 'atardecer', 'cu', {d: 1.55, dx: -0.22, slide: 0.12}),
    wide(B.risa, B.gH, 'atardecer', -0.6, 7.2),
    FACE(B.gH, B.gS, 'atardecer', 'hi', {d: 1.3, dx: 0.18}),
    FACE(B.gS, B.gC2, 'atardecer', 'se', {d: 1.6, dx: -0.25, slide: 0.15}),
    OTS(B.gC2, B.pero, 'atardecer', 'ram', 'cu'),
    FACE(B.pero, B.pitido, 'atardecer', 'ram', {d: 1.5, push: 0.15, punch: [B.pero + 0.6, 0.14, 0.18]}),
    shot(B.pitido, B.luces + 1.0, 'atardecer', look([RC[0] - 2.4, 0.95, RC[1] - 4.8], [RC[0] - 1.8, 0.85, RC[1] - 4.0], [RC[0] + 0.1, 0.45, RC[1]]), () => [RC[0], 0.6, RC[1]], {start: 1.0, creep: 0.06}, 8),
    BEHIND(B.luces + 1.0, B.antena, 'atardecer', {y: 1.95, d: 2.3, push: 0.4}),
    FACE(B.antena, B.agua, 'atardecer', 'ram', {d: 1.75, dx: 0.3, slide: -0.2}),
    HAND(B.agua, B.nadie, 'atardecer', CH0, {d: 1.15, dx: -0.3, dy: 0.12, push: 0.25}),
    FACE(B.nadie, B.gR, 'atardecer', 'cu', {d: 1.5, dx: 0.2}),
    FACE(B.gR, B.lesson, 'atardecer', 'ram', {d: 1.45, dx: -0.15, slide: 0.1}),
    shot(B.lesson, B.end, 'atardecer', look([SAL[0] + 0.4, 1.5, SAL[1] + 6.0], [SAL[0] + 6, 12, SAL[1] + 14], [SAL[0] + 0.4, 1.0, SAL[1]], [SAL[0] + 0.6, 0.6, SAL[1] + 1]), () => [SAL[0], 0.8, SAL[1]], {start: 0.95, creep: 0.04}, 40),
  ],
  world(t) {},
});
