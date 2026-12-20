// «La media en la aspiradora» · 9:16. Voz: voz.wav (narración + burlas de la vecina, el hijo y el cuñado en sus huecos) · música y efectos: sfx.wav (sfx.py) · tiempos: tiempos.json.
// Se pierde el arete de diamante de la abuela en la alfombra. Ramiro pone una media en el tubo de la aspiradora; todos se burlan. Se oye un clic… y el arete aparece pegado en la media.
// Planos cinematográficos: primerísimos planos de cara cuando alguien habla (la boca se mueve con su voz), planos de mano con los objetos, contraplano por encima del hombro y suelo a ras de alfombra.
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#a8c8ec', fog: '#eadcc8', fogDensity: 0.006, exposure: 1.18, focus: 6, blur: 5, bloom: [0.75, 0.55, 0.75], seed: 9292});
const {THREE, scene, camera, rnd, tex, add, INK, at, mix, smooth} = L;
camera.position.set(0, 8, 20);
const J = await (await fetch('/scene/tiempos.json')).json(), B = J.B;
const C = c => new THREE.Color(c), V = (x, y, z) => new THREE.Vector3(x, y, z);
const c01 = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k;
const loader = new THREE.TextureLoader();
const img = (f, rep) => new Promise(ok => loader.load('/scene/img/' + f, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } ok(t); }));

const ONE = ['arete-diamante','bolsa-polvo','caja-joyas','celular','cojin','lampara-pie','liga','linterna','lupa','media-con-arete','media-rayas','mesa-centro','planta-maceta','retrato-abuela','tubo-con-media'];
const T = Object.fromEntries(await Promise.all(ONE.map(async n => [n, await img(n + '.png')])));
const MV = ['aspiradora','casa-familia','casa-vecina','estante','poste-luz','sofa','televisor-mueble'];
const VIEWS = Object.fromEntries(await Promise.all(MV.map(async n => [n, await Promise.all(['000', '045', '090', '135', '180'].map(a => img(`${n}-${a}.png`)))])));
const TX = Object.fromEntries(await Promise.all(['suelo-cesped','suelo-calle','suelo-acera','suelo-madera','suelo-alfombra'].map(async n => [n, await img(n + '.jpg', [1, 1])])));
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



// ---------- el mundo: la sala de Ramiro frente a su casa, en el barrio ----------
const sky = add(new THREE.CylinderGeometry(70, 70, 140, 96, 1, true), new THREE.MeshBasicMaterial({map: PAN['cielo-dia'], side: THREE.BackSide, fog: false}), [0, 62, 0], [0, 0, 0], false);
const rep = (t, a, b) => { t = t.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(a, b); t.needsUpdate = true; return t; };
const plane = (tx, x0, x1, z0, z1, y, ra = 3) => { const m = add(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshLambertMaterial({map: rep(TX[tx], (x1 - x0) / ra, (z1 - z0) / ra)}), [(x0 + x1) / 2, y, (z0 + z1) / 2], [-Math.PI / 2, 0, 0], true); m.receiveShadow = true; return m; };
const SAL = [0.0, 0.0];
plane('suelo-cesped', -110, 110, -110, 110, 0, 5); plane('suelo-madera', -6.2, 6.2, -5.2, 3.4, 0.01, 2.2); plane('suelo-alfombra', -2.6, 2.6, -1.5, 2.2, 0.02, 1.4);
plane('suelo-acera', -40, 40, 6.5, 9.0, 0.011, 2.4); plane('suelo-calle', -40, 40, 9.0, 15.0, 0.012, 6);
veh('casa-familia', 0, -9.6, 6.0, 0.0); veh('casa-vecina', 10.5, -8.4, 5.6, -0.25); veh('casa-familia', -10.5, -8.2, 5.2, 0.3);
const SOFA = veh('sofa', SAL[0] + 0.2, SAL[1] - 3.3, 1.15, 0.0), EST = veh('estante', SAL[0] - 3.7, SAL[1] - 3.6, 2.4, 0.15), TV = veh('televisor-mueble', SAL[0] + 3.6, SAL[1] - 3.3, 1.7, -0.2);
spr('lampara-pie', SAL[0] - 2.2, SAL[1] - 3.7, 2.0); spr('mesa-centro', SAL[0] - 3.4, SAL[1] - 1.2, 0.55); spr('planta-maceta', SAL[0] + 5.0, SAL[1] - 3.6, 1.6); spr('planta-maceta', SAL[0] - 5.2, SAL[1] - 2.4, 1.3, {flip: true});
spr('cojin', SAL[0] - 0.5, SAL[1] - 2.9, 0.45); spr('retrato-abuela', SAL[0] - 3.7, SAL[1] - 3.3, 0.55, {y: 2.45});
const ASP = veh('aspiradora', SAL[0] + 4.4, SAL[1] - 1.2, 0.95, -0.6);
veh('poste-luz', -7.5, 6.9, 5.2, 0.0); veh('poste-luz', 8.0, 6.9, 5.2, 0.0);
for (let i = 0; i < 14; i++) veh(i % 2 ? 'casa-vecina' : 'casa-familia', -34 + i * 6.2 + rnd() * 1.5, -19 - rnd() * 5, 4.6 + rnd() * 1.4, (rnd() - 0.5) * 0.8);
for (let i = 0; i < 7; i++) veh(i % 2 ? 'casa-familia' : 'casa-vecina', -30 + i * 9, 19 + rnd() * 4, 4.8, Math.PI + (rnd() - 0.5) * 0.6);
// el arete perdido en la alfombra (brilla)
const ARETE = spr('arete-diamante', SAL[0] + 0.55, SAL[1] + 1.15, 0.12, {glow: true});
const FL = {arete: spr('arete-diamante', 0, 0, 0.32, {mid: true, glow: true}), retrato: spr('retrato-abuela', 0, 0, 0.55, {mid: true}),
  lupa: spr('lupa', 0, 0, 0.32, {mid: true}), linterna: spr('linterna', 0, 0, 0.3, {mid: true}), media: spr('media-rayas', 0, 0, 0.42, {mid: true}),
  tubo: spr('tubo-con-media', 0, 0, 0.5, {mid: true}), liga: spr('liga', 0, 0, 0.18, {mid: true}), bolsa: spr('bolsa-polvo', 0, 0, 0.55, {mid: true}),
  ganador: spr('media-con-arete', 0, 0, 0.5, {mid: true, glow: true}), caja: spr('caja-joyas', 0, 0, 0.36, {mid: true})};
Object.values(FL).forEach(s => { s.visible = false; });
const MOTES = (() => { const g = new THREE.BufferGeometry(), n = 200, p = new Float32Array(n * 3), seed = Array.from({length: n}, () => [rnd(), rnd(), rnd()]); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({color: '#fff6c8', size: 0.05, transparent: true, opacity: 0.85, depthWrite: false, map: puffT, toneMapped: false, blending: THREE.AdditiveBlending})); pts.layers.set(L.AIR); pts.frustumCulled = false; scene.add(pts);
  return {pts, upd(c, t) { for (let i = 0; i < n; i++) { const [a, b, cc] = seed[i], u = ((cc * 8 + t * 0.3) % 8 + 8) % 8; p[i * 3] = c.x + (a - 0.5) * 12 + Math.sin(t * 0.7 + i) * 0.3; p[i * 3 + 2] = c.z + (b - 0.5) * 12; p[i * 3 + 1] = c.y - 2 + u; } g.attributes.position.needsUpdate = true; }}; })();
const DUST = drift(90, '#9a8f86', 0.035, false), SPARK = drift(60, '#fff2b0', 0.05, true), CONF = drift(120, '#ffd24a', 0.09, true);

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
  ve: {...mk({seed: 63, hair: '#9a9a9a', top: '#8a5ac0', topShade: '#6a3a9a', face: 'smirk'}, 1.6), wrap: '#3a9a6a'},
};
const PP = Object.values(P); for (const k in P) P[k].key = k;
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
function ampOf(k, t) { for (const q of TALK) { if (q.who !== k) continue; const i = Math.floor((t - q.t0) * 30); if (i >= 0 && i < q.env.length) { const a = q.env[i], b = q.env[Math.min(q.env.length - 1, i + 1)], f = (t - q.t0) * 30 - i; return a + (b - a) * f; } } return -1; }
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
const anch = t => SAL;
const OFS = {ram: [0, 0], es: [-1.05, 0.35], hi: [-1.95, 0.75], cu: [1.95, 0.4], ve: [2.95, -0.15]};
const HM = [0.42, 1.02, 0.85], FLOOR = [0.62, 0.2, 1.05];          // la mano de Ramiro y la punta del tubo en la alfombra
let BACK = null;                                                   // quién sale de espaldas en el contraplano
const HY = k => FIG(P[k].h) * 0.59;                                // altura de la cara
function story(t) {
  light();
  const A = anch(t), fAt = A[0], fz = A[1];
  const w = (k, o) => [fAt + OFS[k][0] + o[0], o[1], fz + OFS[k][1] + o[2]];
  // la aspiradora: a un lado, luego junto a Ramiro
  if (t >= B.tubo) { ASP.position.set(fAt + 0.95, 0, fz - 0.3); ASP.userData.yaw = 0.5; } else { ASP.position.set(SAL[0] + 4.4, 0, SAL[1] - 1.2); ASP.userData.yaw = -0.6; }
  ASP.position.y = (t >= B.encend && t < B.apago + 0.2) ? 0.006 * Math.sin(t * 60) : 0;
  ARETE.visible = t < B.clic + 0.5; ARETE.material.rotation = 0.3 * Math.sin(t * 4);
  // objetos flotantes
  const fl = (s, a, b, p, h, rot = 0.15) => { s.visible = t >= a && t < b; if (s.visible) { s.position.set(p[0], p[1] + 0.025 * Math.sin(t * 3), p[2]); s.material.rotation = rot * Math.sin(t * 2); if (h) setH(s, h); } return s.visible; };
  fl(FL.retrato, B.esposa + 0.2, B.busc - 1.0, w('es', [0.3, 1.3, 0.55]), 0.36);
  fl(FL.arete, B.esposa + 0.7, B.busc - 1.0, w('es', [-0.28, 1.24, 0.55]), 0.2);
  fl(FL.lupa, B.busc, B.media, w('es', [0.42, 0.55, 0.55])); fl(FL.linterna, B.busc, B.media, w('cu', [-0.42, 0.6, 0.55]));
  fl(FL.media, B.media + 0.35, B.tubo, w('ram', HM), 0.42);
  const tuboOn = (t >= B.tubo && t < B.encend) || (t >= B.apago && t < B.ahi);
  if (!fl(FL.tubo, tuboOn ? 0 : 99, 99, w('ram', HM), 0.5, 0.1)) { if (t >= B.encend && t < B.apago) { FL.tubo.visible = true; FL.tubo.position.set(...w('ram', FLOOR)); FL.tubo.position.x += 0.05 * Math.sin(t * 2.2); FL.tubo.material.rotation = -0.5 + 0.08 * Math.sin(t * 2.2); setH(FL.tubo, 0.5); } }
  if (fl(FL.liga, B.liga - 0.3, B.liga + 0.7, w('ram', HM), 0.18)) { const k = smooth(c01((t - B.liga + 0.3) / 0.6)); FL.liga.position.y += 0.25 * (1 - k); FL.liga.position.x -= 0.06 * k; }
  fl(FL.bolsa, B.grito + 0.3, B.apago, w('cu', [0.3, 1.18, 0.45]), 0.4);
  fl(FL.ganador, B.ahi, B.end, w('ram', t < B.nadie ? HM : [0.5, 1.28, 0.7]), t < B.nadie ? 0.5 : 0.42, 0.12);
  MOTES.pts.visible = true; { const cf = camera.position.clone().add(camera.getWorldDirection(V(0, 0, 0)).multiplyScalar(5)); MOTES.upd(cf, t); }
  DUST.pts.visible = t >= B.polvo - 0.3 && t < B.nadie; if (DUST.pts.visible) DUST.upd(V(...w('ram', [HM[0] - 0.1, HM[1] - 3.2, HM[2]])), t, 1.6, 0.5);
  SPARK.pts.visible = t >= B.ahi && t < B.nadie; if (SPARK.pts.visible) SPARK.upd(V(...w('ram', [HM[0], HM[1] + 2.4, HM[2]])), t, 0.9, 0.6);
  CONF.pts.visible = t >= B.nadie; if (CONF.pts.visible) CONF.upd(V(fAt, 1.0, fz + 0.5), t, -1.1, 7);
  // ---- personas ----
  PP.forEach(hide);
  BACK = (t >= B.gC && t < B.encend) ? 'ram' : null;
  const win = t >= B.ahi, bob = (ph = 0, a = 12) => a * Math.abs(Math.sin(t * 9 + ph));
  const mockOn = t >= B.liga && t < B.ahi && !(t >= B.clic - 0.1 && t < B.grito);          // se burlan desde que pone la media
  const rf = t < B.q1 ? 'smirk' : t < B.esposa ? 'happy' : t < B.busc ? 'shock' : t < B.media ? 'tired' : t < B.clic + 0.45 ? 'smirk' : t < B.apago ? 'shock' : t < B.ahi ? 'smirk' : 'happy';
  const rReach = (t >= B.busc && t < B.media) ? w('ram', [0.3, 0.1, 0.8]) : (t >= B.media + 0.35 && t < B.encend) || (t >= B.saco && t < B.nadie) ? w('ram', HM) : (t >= B.encend && t < B.apago) ? w('ram', [FLOOR[0] - 0.12, FLOOR[1] + 0.22, FLOOR[2]]) : undefined;
  put(P.ram, ...w('ram', [0, 0, 0]).filter((_, i) => i !== 1));
  pose(P.ram, {face: rf, tilt: win ? 4 : (t >= B.busc && t < B.media ? -9 : -3), bob: win && t >= B.nadie ? 4 * Math.abs(Math.sin(t * 5)) : 0, blink: Math.sin(t * 2.3) > 0.97, reach: rReach}, BACK === 'ram' ? ['espalda'] : []);
  for (const [k, ph] of [['es', 0.3], ['hi', 1.1], ['cu', 2.0], ['ve', 2.7]]) {
    if (k === 've' && t < B.gV) continue;
    const p = P[k], o = OFS[k]; put(p, fAt + o[0], fz + o[1]);
    const talking = ampOf(k, t) >= 0, laugh = mockOn && (k !== 'es' || (t >= B.burla && t < B.encend));
    let f = laugh || talking ? 'happy' : 'smirk', reach, bb = 0, tl = 0;
    if (t < B.busc && t >= B.esposa) f = k === 'es' ? 'tired' : 'shock';
    else if (t >= B.busc && t < B.media) { f = 'tired'; reach = k === 'es' ? w('es', [0.42, 0.5, 0.55]) : k === 'cu' ? w('cu', [-0.42, 0.55, 0.55]) : w(k, [0.3, 0.1, 0.7]); tl = -8; }
    else if (t >= B.clic - 0.1 && t < B.grito) f = 'shock';
    else if (win) { f = t >= B.nadie ? (k === 'cu' ? 'down' : k === 've' ? 'shock' : 'happy') : (k === 'es' || k === 'hi' ? 'happy' : 'shock'); if (t >= B.nadie && (k === 'es' || k === 'hi')) { reach = w(k, [0, 2.2, 0]); bb = bob(ph, 8); } }
    if (k === 'es' && t >= B.clic && t < B.ahi) f = 'tired';
    if (laugh && !win) { bb = talking ? bob(ph, 5) : bob(ph); tl = o[0] < 0 ? 7 : -7; reach = talking ? undefined : w('ram', [0, 1.0, 0]); }
    if (k === 'cu' && t >= B.grito + 0.3 && t < B.apago) reach = w('cu', [0.3, 1.05, 0.45]);
    pose(p, {face: f, bob: bb, tilt: tl, reach, blink: Math.sin(t * 2.1 + ph) > 0.97}, (k === 'es' || k === 've') ? ['panuelo'] : []);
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
CAPS.push([TK('ve', 0), TK('ve', 0) + 0.9, '¡Ay, Ramiro,'], [TK('ve', 0) + 0.9, TK('ve', 0) + 1.7, 'qué ridículo!'], [TK('ve', 0) + 1.7, TK('ve', 0) + 2.5, '¡Jijiji!'],
  [TK('hi', 0), TK('hi', 0) + 0.55, '¡Papá!'], [TK('hi', 0) + 0.55, TK('hi', 0) + 1.5, '¿Vas a aspirar'], [TK('hi', 0) + 1.5, TK('hi', 0) + 2.4, 'con calcetines?'], [TK('hi', 0) + 2.4, TK('hi', 0) + 3.2, '¡Jajaja!'],
  [TK('cu', 0), TK('cu', 0) + 0.8, '¡Jajaja!'], [TK('cu', 0) + 0.8, TK('cu', 0) + 1.7, '¿Una media?'], [TK('cu', 0) + 1.7, TK('cu', 0) + 3.2, '¡Se volvió loco!'],
  [TK('cu', 1), TK('cu', 1) + 0.9, '¡Jajaja!'], [TK('cu', 1) + 0.9, TK('cu', 1) + 1.9, '¡Se fue'], [TK('cu', 1) + 1.9, TK('cu', 1) + 2.6, 'a la bolsa,'], [TK('cu', 1) + 2.6, TK('cu', 1) + 3.35, 'genio!']);
CAPS.sort((a, b) => a[0] - b[0]);
for (let i = 0; i < CAPS.length - 1; i++) CAPS[i][1] = Math.min(CAPS[i][1], CAPS[i + 1][0]);

// ---------- planos cinematográficos ----------
const PW = (k, o = [0, 0, 0]) => [SAL[0] + OFS[k][0] + o[0], o[1], SAL[1] + OFS[k][1] + o[2]];
// primerísimo plano de la cara: cámara a la altura de los ojos, acercándose despacio con un leve travelling lateral
const FACE = (a, b, env, k, {d = 1.5, dx = 0.22, dy = 0.04, push = 0.28, slide = -0.12, punch} = {}) => {
  const s = shot(a, b, env, (kk) => { const [x, , z] = PW(k), hy = HY(k); camera.position.set(x + dx + slide * smooth(kk), hy + dy, z + d - push * smooth(kk)); camera.lookAt(x + 0.02, hy - 0.12, z); },
    () => { const [x, , z] = PW(k); return [x, HY(k), z]; }, {start: 1.0, creep: 0.05, punches: punch ? [punch] : []}, 5);
  return s; };
// plano de mano/objeto: muy cerca de lo que tiene en la mano
const HAND = (a, b, env, pt, {d = 1.05, dx = 0.32, dy = 0.14, push = 0.3} = {}) => shot(a, b, env, (kk) => { const p = pt(); camera.position.set(p[0] + dx - 0.1 * smooth(kk), p[1] + dy, p[2] + d - push * smooth(kk)); camera.lookAt(p[0] - 0.08, p[1] - 0.02, p[2]); },
  () => pt(), {start: 1.0, creep: 0.06}, 5);
// contraplano por encima del hombro: el de espaldas en primer plano (desenfocado), el que habla enfocado
const OTS = (a, b, env, back, front) => shot(a, b, env, (kk) => { const [bx, , bz] = PW(back), [fx, , fz] = PW(front), dl = Math.hypot(fx - bx, fz - bz), ux = (fx - bx) / dl, uz = (fz - bz) / dl;
    camera.position.set(bx - ux * 0.85 + 0.05 * smooth(kk), HY(back) + 0.1, bz - uz * 0.85 + 0.55 - 0.1 * smooth(kk)); camera.lookAt(fx, HY(front) - 0.08, fz); },
  () => { const [fx, , fz] = PW(front); return [fx, HY(front), fz]; }, {start: 1.0, creep: 0.06}, 6);
const wide = (a, b, env, dx = 0, d = 6.8) => shot(a, b, env, (k) => { camera.position.set(SAL[0] + dx + 0.3 - 0.3 * smooth(k), 1.45, SAL[1] + d - 0.6 * smooth(k)); camera.lookAt(SAL[0] + 0.2, 1.05, SAL[1]); },
  () => [SAL[0] + 0.2, 1.0, SAL[1]], {start: 0.98, creep: 0.05}, 12);
const DRONE = k => { const e = smooth(k), sw = 2.2 * Math.sin(Math.PI * k) * (1 - k); camera.position.set(lerp(-7, 0.35, e) + sw, lerp(12, 1.3, Math.pow(e, 1.05)), lerp(17, 3.4, e));
  camera.lookAt(lerp(-2, 0.05, e), lerp(0.5, 1.0, e), lerp(-4, 0, e)); };

L.play({
  seconds: 39.2, fade: 0, captions: CAPS,
  shots: [
    shot(0, B.q1, 'amanecer', DRONE, () => [0, 1, 0], {start: 0.97, creep: 0.03}, 30),
    FACE(B.q1, B.esposa, 'dia', 'ram', {d: 1.6}),
    FACE(B.esposa, 4.35, 'dia', 'es', {d: 1.85, dx: 0.0, slide: 0.12}),
    shot(4.35, B.busc, 'dia', look([SAL[0] + 1.15, 0.26, SAL[1] + 2.75], [SAL[0] + 0.85, 0.22, SAL[1] + 2.25], [SAL[0] + 0.55, 0.07, SAL[1] + 1.15]), () => [SAL[0] + 0.55, 0.05, SAL[1] + 1.15], {start: 1.0, creep: 0.08}, 6),
    shot(B.busc, B.media, 'dia', look([SAL[0] + 0.9, 0.55, SAL[1] + 4.3], [SAL[0] + 0.2, 0.6, SAL[1] + 4.0], [SAL[0] - 0.2, 0.8, SAL[1] + 0.3]), () => [SAL[0] - 0.3, 0.6, SAL[1] + 0.4], {start: 1.0, creep: 0.05}, 10),
    HAND(B.media, B.tubo, 'dia', () => PW('ram', HM)),
    HAND(B.tubo, B.gV, 'dia', () => PW('ram', HM), {d: 0.95, dx: -0.28}),
    FACE(B.gV, B.burla, 'dia', 've', {d: 1.45, dx: -0.2, slide: 0.15}),
    wide(B.burla, B.gH, 'dia', 0.4),
    FACE(B.gH, B.gC, 'dia', 'hi', {d: 1.3, dx: 0.18}),
    OTS(B.gC, B.encend, 'dia', 'ram', 'cu'),
    shot(B.encend, B.clic, 'dia', look([SAL[0] + 2.6, 0.75, SAL[1] + 2.6], [SAL[0] + 1.6, 0.7, SAL[1] + 2.9], [SAL[0] + 0.7, 0.5, SAL[1] + 0.2]), () => [SAL[0] + 0.75, 0.4, SAL[1] + 0.3], {start: 1.0, creep: 0.05}, 8),
    FACE(B.clic, B.grito, 'nublado', 'ram', {d: 1.55, push: 0.15, punch: [B.clic + 0.48, 0.14, 0.18]}),
    FACE(B.grito, 27.2, 'nublado', 'cu', {d: 1.6, dx: -0.25, slide: 0.12}),
    FACE(27.2, B.apago, 'nublado', 'es', {d: 1.5}),
    FACE(B.apago, B.saco, 'nublado', 'ram', {d: 1.35, dx: -0.15, slide: 0.1}),
    HAND(B.saco, B.ahi, 'nublado', () => PW('ram', HM), {d: 1.15, push: 0.45}),
    HAND(B.ahi, 31.9, 'atardecer', () => PW('ram', HM), {d: 0.9, dx: 0.25, push: 0.15}),
    FACE(31.9, B.polvo, 'atardecer', 'es', {d: 1.5, dx: 0.1}),
    HAND(B.polvo, B.nadie, 'atardecer', () => PW('ram', HM), {d: 0.85, dx: -0.2, push: 0.2}),
    wide(B.nadie, B.lesson, 'atardecer', -0.3),
    shot(B.lesson, B.end, 'atardecer', look([SAL[0] - 0.2, 1.4, SAL[1] + 6.4], [SAL[0] + 5, 11, SAL[1] + 16], [SAL[0] + 0.1, 1.05, SAL[1]], [SAL[0] + 4, 0.5, SAL[1] - 6]), () => [SAL[0], 0.8, SAL[1]], {start: 0.95, creep: 0.04}, 30),
  ],
  world(t) {},
});
