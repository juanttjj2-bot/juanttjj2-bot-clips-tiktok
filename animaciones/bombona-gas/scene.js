// «El agua caliente en la bombona» · 9:16. Voz: voz.wav (narración + burlas del cuñado, el hijo y la esposa, y Ramiro al final, en sus huecos) · música y efectos: sfx.wav (sfx.py) · tiempos: tiempos.json.
// 24 de diciembre: nadie sabe si queda gas para las hallacas. Ramiro echa agua caliente por un costado de la bombona y pasa la mano: arriba caliente, abajo fría. Ahí está el nivel.
// Planos cinematográficos: primeros planos de quien habla (boca con su voz), mano sobre la bombona bajando hasta el nivel, contraplano por encima del hombro, dron de entrada a la cocina.
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#f0c8a0', fog: '#f0c098', fogDensity: 0.004, exposure: 1.15, focus: 6, blur: 5, bloom: [0.8, 0.55, 0.75], seed: 2424});
const {THREE, scene, camera, rnd, tex, add, INK, at, mix, smooth} = L;
camera.position.set(0, 8, 20);
const J = await (await fetch('/scene/tiempos.json')).json(), B = J.B;
const C = c => new THREE.Color(c), V = (x, y, z) => new THREE.Vector3(x, y, z);
const c01 = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k;
const loader = new THREE.TextureLoader();
const img = (f, rep) => new Promise(ok => loader.load('/scene/img/' + f, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } ok(t); }));


const ONE = ['jarra-agua-caliente','bombona-mojada','bombona-nivel','gotas-agua','hallacas','olla-hallacas','mesa-navidad','arbol-navidad','luces-navidad','vapor','llama-estufa','ventana-cocina','silla','planta-maceta'];
const T = Object.fromEntries(await Promise.all(ONE.map(async n => [n, await img(n + '.png')])));
const MV = ['bombona-gas','estufa-cocina','mueble-fregadero','camion-gas','casa-familia','casa-vecina','nevera-congelador','poste-luz'];
const VIEWS = Object.fromEntries(await Promise.all(MV.map(async n => [n, await Promise.all(['000', '045', '090', '135', '180'].map(a => img(`${n}-${a}.png`)))])));
const TX = Object.fromEntries(await Promise.all(['suelo-cesped','suelo-acera','suelo-calle','suelo-piso-cocina','pared-cocina','suelo-patio'].map(async n => [n, await img(n + '.jpg', [1, 1])])));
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



// ---------- el mundo: la cocina navideña de Ramiro (COC) y la calle frente a su casa (EXT) ----------
const sky = add(new THREE.CylinderGeometry(80, 80, 140, 96, 1, true), new THREE.MeshBasicMaterial({map: PAN['cielo-dia'], side: THREE.BackSide, fog: false}), [0, 62, 0], [0, 0, 0], false);
const rep = (t, a, b) => { t = t.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(a, b); t.needsUpdate = true; return t; };
const plane = (tx, x0, x1, z0, z1, y, ra = 3) => { const m = add(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshLambertMaterial({map: rep(TX[tx], (x1 - x0) / ra, (z1 - z0) / ra)}), [(x0 + x1) / 2, y, (z0 + z1) / 2], [-Math.PI / 2, 0, 0], true); m.receiveShadow = true; return m; };
const wall = (tx, w, h, at, ry, ra = 1.6) => add(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({map: rep(TX[tx], w / ra, h / ra), side: THREE.DoubleSide}), at, [0, ry, 0], false);
const COC = [0, 0], EXT = [40, 0];
plane('suelo-cesped', -120, 120, -120, 120, 0, 6);
// cocina: piso, tres paredes de azulejos y techo (sin sombras, para que la luz entre por el frente abierto)
plane('suelo-piso-cocina', -5, 5, -2.3, 5, 0.012, 1.6); wall('pared-cocina', 10, 1.7, [0, 0.85, -2.3], 0, 1.0); wall('pared-cocina', 7.3, 1.7, [-5, 0.85, 1.35], Math.PI / 2, 1.0); wall('pared-cocina', 7.3, 1.7, [5, 0.85, 1.35], -Math.PI / 2, 1.0);
{ const pm = new THREE.MeshLambertMaterial({color: '#e2c9a4', side: THREE.DoubleSide}); add(new THREE.PlaneGeometry(10, 2.3), pm, [0, 2.85, -2.31], [0, 0, 0], false); add(new THREE.PlaneGeometry(7.3, 2.3), pm, [-5.01, 2.85, 1.35], [0, Math.PI / 2, 0], false); add(new THREE.PlaneGeometry(7.3, 2.3), pm, [5.01, 2.85, 1.35], [0, -Math.PI / 2, 0], false); }
{ const c = add(new THREE.PlaneGeometry(10, 4.8), new THREE.MeshBasicMaterial({color: '#d9c4a2', side: THREE.DoubleSide}), [0, 4, 0.1], [Math.PI / 2, 0, 0], false); c.castShadow = false; }
const FREG = veh('mueble-fregadero', -2.3, -1.85, 1.35, 0), EST = veh('estufa-cocina', -0.75, -1.85, 1.15, 0), NEV = veh('nevera-congelador', 2.45, -1.9, 2.0, 0);
const BOMB = veh('bombona-gas', 0.35, -1.55, 0.82, 0);
spr('ventana-cocina', -2.3, -2.27, 1.35, {y: 1.5}); spr('arbol-navidad', 4.1, -1.2, 2.2); spr('planta-maceta', -4.3, -1.6, 1.1);
for (const x of [-3.4, -0.9, 1.6, 4.0]) spr('luces-navidad', x, -2.26, 0.7, {y: 3.05, glow: true});
const OLLA = spr('olla-hallacas', -0.75, -1.55, 0.55, {y: 0.86});
const MESA = spr('mesa-navidad', -0.55, 0.75, 1.05);
// calle
plane('suelo-acera', 25, 58, 1.5, 4.2, 0.012, 2.4); plane('suelo-calle', 25, 58, 4.2, 10.5, 0.014, 6);
veh('casa-familia', EXT[0], -4.2, 6.4, 0); veh('casa-vecina', EXT[0] + 9.5, -3.6, 5.8, -0.2); veh('casa-vecina', EXT[0] - 9.5, -3.8, 5.6, 0.25);
veh('poste-luz', EXT[0] - 4, 3.7, 5.2, 0); veh('poste-luz', EXT[0] + 5.5, 3.7, 5.2, 0);
for (let i = 0; i < 8; i++) veh(i % 2 ? 'casa-vecina' : 'casa-familia', 14 + i * 7.5, 18, 5, Math.PI + (rnd() - 0.5) * 0.4);
const CAMION = veh('camion-gas', EXT[0] + 2.6, 6.4, 2.5, -Math.PI / 2);
spr('planta-maceta', EXT[0] - 2.2, 1.0, 1.2); spr('planta-maceta', EXT[0] + 2.4, 1.0, 1.2, {flip: true});
// objetos de la historia
const glowMat = s => { const m = s.material; m.transparent = true; m.alphaTest = 0.02; m.depthWrite = false; return s; };
const JARRA = spr('jarra-agua-caliente', 0, 0, 0.32, {mid: true});
const GOTAS = glowMat(spr('gotas-agua', 0, 0, 0.45, {mid: true}));
const VAP = [0, 1, 2].map(() => glowMat(spr('vapor', 0, 0, 0.5, {mid: true})));
const NUEVA = spr('planta-maceta', 0, 0, 0.82); setMap(NUEVA, VIEWS['bombona-gas'][0]);
const HALL = spr('hallacas', 0, 0, 0.32, {mid: true});
const MOTES = (() => { const g = new THREE.BufferGeometry(), n = 200, p = new Float32Array(n * 3), seed = Array.from({length: n}, () => [rnd(), rnd(), rnd()]); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({color: '#fff6c8', size: 0.04, transparent: true, opacity: 0.8, depthWrite: false, map: puffT, toneMapped: false, blending: THREE.AdditiveBlending})); pts.layers.set(L.AIR); pts.frustumCulled = false; scene.add(pts);
  return {pts, upd(c, t) { for (let i = 0; i < n; i++) { const [a, b, cc] = seed[i], u = ((cc * 8 + t * 0.3) % 8 + 8) % 8; p[i * 3] = c.x + (a - 0.5) * 10 + Math.sin(t * 0.7 + i) * 0.3; p[i * 3 + 2] = c.z + (b - 0.5) * 10; p[i * 3 + 1] = c.y - 2 + u; } g.attributes.position.needsUpdate = true; }}; })();
const SPARK = drift(50, '#fff2b0', 0.04, true), CONF = drift(120, '#ffd24a', 0.08, true);
// ---------- luz ----------
const hemi = new THREE.HemisphereLight('#fff6e6', '#6a7a44', 1.05); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d0', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 160; scene.add(sun, sun.target);
const ENV = {
  amanecer: {pan: 'cielo-amanecer', sun: '#ffc890', si: 3.0, dir: [-0.8, 0.45, 0.4], sky: '#ffe2c0', gnd: '#7a8a44', hi: 1.2, fog: '#f4d8b8', fd: 0.007, tint: '#fff0e0'},
  casa: {pan: 'cielo-dia', sun: '#fff0d0', si: 1.6, dir: [0.3, 0.7, 1.0], sky: '#fff4e6', gnd: '#c8a070', hi: 1.55, fog: '#f0e4d4', fd: 0.004, tint: '#fbf3e8'},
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
};
const PP = Object.values(P); for (const k in P) P[k].key = k;
var OPEN = (k, t) => -1;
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
const OFS = {ram: [-0.05, -1.05], es: [-1.2, -0.35], hi: [-2.05, 0.15], cu: [1.3, -0.55]};
const OUT = t => t >= B.compr && t < B.salvo;                       // afuera, con el camión del gas
const anch = t => OUT(t) ? [EXT[0], 1.6] : [COC[0], COC[1]];
const HM = [0.38, 0.95, 0.3];                                      // la mano de Ramiro (jarra, hallacas)
const BP = [0.35, 0, -1.55];                                       // la bombona
const POUR = [BP[0] - 0.08, 0.98, BP[2] + 0.14];                   // donde cae el agua
const handY = t => t < B.mano ? 0.72 : lerp(0.72, 0.2, smooth(c01((t - B.mano - 0.4) / (B.justo - B.mano - 0.6))));
const TOUCH = t => [BP[0] - 0.04, handY(t), BP[2] + 0.26];          // la mano bajando por la bombona
let BACK = null;
const BK = t => (t >= B.gC2 && t < B.mano) ? 'ram' : null;
const HY = k => FIG(P[k].h) * 0.59;
const pourOn = t => t < B.q1 || (t >= B.echo && t < B.gC1 + 0.6);
function story(t) {
  light();
  const A = anch(t), fAt = A[0], fz = A[1], out = OUT(t);
  const w = (k, o) => [fAt + OFS[k][0] + o[0], o[1], fz + OFS[k][1] + o[2]];
  // la bombona: la sacuden y la levantan; luego mojada; luego se ve el nivel
  const shake = t >= B.sacud && t < B.adiv ? 0.14 * Math.sin(t * 22) : 0, lift = t >= B.levant && t < B.adiv ? 0.14 * Math.abs(Math.sin((t - B.levant) * 3.2)) : 0;
  BOMB.position.set(BP[0], lift, BP[2]); BOMB.material.rotation = shake;
  const wet = t < B.q1 || t >= B.echo + 0.4, lvl = t >= B.justo - 0.3;
  if (wet) { BOMB.userData.pose = true; setMap(BOMB, lvl ? T['bombona-nivel'] : T['bombona-mojada']); } else BOMB.userData.pose = false;
  BOMB.visible = !(t >= B.salvo);
  OLLA.visible = true; MESA.visible = t >= B.salvo;
  // jarra: en la mano, y luego vertiendo sobre la bombona
  JARRA.visible = !out && (t < B.q1 || (t >= B.llen && t < B.gC1 + 0.6));
  if (pourOn(t)) { JARRA.position.set(POUR[0] - 0.12, POUR[1] + 0.12, POUR[2] + 0.05); JARRA.material.rotation = -1.05 + 0.05 * Math.sin(t * 3); }
  else { JARRA.position.set(...w('ram', HM)); JARRA.material.rotation = 0.05 * Math.sin(t * 2); }
  GOTAS.visible = pourOn(t); if (GOTAS.visible) { GOTAS.position.set(BP[0] - 0.02, 0.62 + 0.04 * Math.sin(t * 13), BP[2] + 0.12); GOTAS.material.rotation = 0.2 * Math.sin(t * 9); setH(GOTAS, 0.5 + 0.06 * Math.sin(t * 17)); GOTAS.material.opacity = 0.9; }
  // vapor: de la olla siempre; de la bombona mientras le cae el agua
  VAP.forEach((s, i) => { const u = ((t * 0.35 + i / 3) % 1), onB = pourOn(t); s.visible = !out; const base = onB && i < 2 ? [BP[0], 0.9, BP[2] + 0.1] : [-0.75, 1.35, -1.5];
    s.position.set(base[0] + 0.1 * Math.sin(t + i * 2), base[1] + 0.6 * u, base[2]); setH(s, 0.35 + 0.4 * u); s.material.opacity = 0.75 * (1 - u); });
  // la bombona nueva (afuera) y las hallacas (al final)
  NUEVA.visible = out; if (out) { NUEVA.position.set(...w('ram', [0.55, 0, 0.25])); }
  HALL.visible = t >= B.gR; if (HALL.visible) { HALL.position.set(...w('ram', [0.42, 1.32, 0.3])); HALL.material.rotation = 0.1 * Math.sin(t * 4); }
  MOTES.pts.visible = true; { const cf = camera.position.clone().add(camera.getWorldDirection(V(0, 0, 0)).multiplyScalar(4)); MOTES.upd(cf, t); }
  SPARK.pts.visible = t >= B.justo - 0.2 && t < B.poco + 0.6; if (SPARK.pts.visible) SPARK.upd(V(BP[0], 0.4, BP[2] + 0.3), t, 0.6, 0.8);
  CONF.pts.visible = t >= B.salvo; if (CONF.pts.visible) CONF.upd(V(fAt, 1.0, fz + 0.5), t, -1.1, 6);
  // ---- personas ----
  PP.forEach(hide);
  BACK = BK(t);
  const win = t >= B.justo, bob = (ph = 0, a = 12) => a * Math.abs(Math.sin(t * 9 + ph));
  const mockOn = t >= B.gC1 && t < B.justo;
  const rf = t < B.q1 ? 'smirk' : t < B.nadie ? 'happy' : t < B.llen ? 'tired' : t < B.justo ? 'smirk' : t < B.liquido ? 'shock' : 'happy';
  const rReach = pourOn(t) ? [POUR[0] - 0.05, POUR[1] + 0.08, POUR[2]] : (t >= B.mano && t < B.liquido) ? TOUCH(t) : (t >= B.llen && t < B.echo) || t >= B.gR ? w('ram', [HM[0], t >= B.gR ? 1.3 : HM[1], HM[2]]) : out ? w('ram', [0.5, 0.82, 0.25]) : undefined;
  put(P.ram, ...w('ram', [0, 0, 0]).filter((_, i) => i !== 1));
  pose(P.ram, {face: rf, tilt: (t >= B.mano && t < B.justo) ? -8 : -3, bob: t >= B.gR ? 4 * Math.abs(Math.sin(t * 5)) : 0, blink: Math.sin(t * 2.3) > 0.97, reach: rReach}, BACK === 'ram' ? ['espalda'] : []);
  for (const [k, ph] of [['es', 0.3], ['hi', 1.1], ['cu', 2.0]]) {
    const p = P[k], o = OFS[k]; put(p, fAt + o[0], fz + o[1]);
    const talking = ampOf(k, t) >= 0, laugh = mockOn;
    let f = laugh || talking ? 'happy' : 'smirk', reach, bb = 0, tl = 0;
    if (t >= B.nadie && t < B.llen) { f = 'tired'; tl = -6; }
    if (k === 'es' && t >= B.era && t < B.nadie) { f = 'happy'; reach = [-0.75, 1.05, -1.45]; }                   // cocina las hallacas
    if (k === 'cu' && t >= B.sacud && t < B.adiv) reach = [BP[0] + 0.1, 0.8 + lift, BP[2] + 0.1];                 // sacude y levanta la bombona
    if (k === 'hi' && t >= B.adiv && t < B.llen) { tl = 10; reach = w('hi', [0.35, 1.45, 0.2]); }                  // adivina
    if (t >= B.llen && t < B.gC1) f = 'shock';
    if (win) { f = t >= B.poco && t < B.compr ? 'shock' : (k === 'cu' && t < B.salvo ? 'down' : 'happy'); if (t >= B.salvo && (k === 'es' || k === 'hi')) { reach = w(k, [0, 2.2, 0]); bb = bob(ph, 8); } }
    if (laugh) { bb = talking ? bob(ph, 5) : bob(ph); tl = o[0] < 0 ? 7 : -7; reach = talking ? undefined : w('ram', [0, 1.0, 0]); }
    pose(p, {face: f, bob: bb, tilt: tl, reach, blink: Math.sin(t * 2.1 + ph) > 0.97}, k === 'es' ? ['panuelo'] : []);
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
say(TK('cu', 0), [[0, 0.7, '¡Jajaja!'], [0.7, 1.6, '¿Le vas a dar'], [1.6, 2.4, 'un baño'], [2.4, 3.2, 'a la bombona?']]);
say(TK('hi', 0), [[0, 0.8, '¡Papá,'], [0.8, 1.7, 'la bombona'], [1.7, 2.5, 'no tiene frío!'], [2.5, 3.2, '¡Jajaja!']]);
say(TK('es', 0), [[0, 0.8, '¡Ay, Ramiro,'], [0.8, 1.6, 'me vas a mojar'], [1.6, 2.3, 'todo el patio!'], [2.3, 3.3, '¡Jajaja!']]);
say(TK('cu', 1), [[0, 0.8, '¡Jajaja!'], [0.8, 1.7, '¡Ahora la bombona'], [1.7, 2.3, 'va a cantar'], [2.3, 3.0, 'aguinaldos!']]);
say(TK('ram', 0), [[0, 1.0, '¿Quién quiere hallacas?']]);
CAPS.sort((a, b) => a[0] - b[0]);
for (let i = 0; i < CAPS.length - 1; i++) CAPS[i][1] = Math.min(CAPS[i][1], CAPS[i + 1][0]);
const SAL = COC;
// ---------- planos cinematográficos ----------
const PW = (k, o = [0, 0, 0]) => [SAL[0] + OFS[k][0] + o[0], o[1], SAL[1] + OFS[k][1] + o[2]];
const FACE = (a, b, env, k, {d = 1.5, dx = 0.22, dy = 0.04, push = 0.28, slide = -0.12, punch, ly = -0.12} = {}) => shot(a, b, env, (kk) => { const [x, , z] = PW(k), hy = HY(k);
    camera.position.set(x + dx + slide * smooth(kk), hy + dy, z + d - push * smooth(kk)); camera.lookAt(x + 0.02, hy + ly, z); },
  () => { const [x, , z] = PW(k); return [x, HY(k), z]; }, {start: 1.0, creep: 0.05, punches: punch ? [punch] : []}, 5);
const HAND = (a, b, env, pt, {d = 1.05, dx = 0.32, dy = 0.14, push = 0.3} = {}) => shot(a, b, env, (kk) => { const p = pt(); camera.position.set(p[0] + dx - 0.1 * smooth(kk), p[1] + dy, p[2] + d - push * smooth(kk)); camera.lookAt(p[0] - 0.08, p[1] - 0.02, p[2]); },
  () => pt(), {start: 1.0, creep: 0.06}, 5);
const OTS = (a, b, env, back, front) => shot(a, b, env, (kk) => { const [bx, , bz] = PW(back), [fx, , fz] = PW(front), dl = Math.hypot(fx - bx, fz - bz), ux = (fx - bx) / dl, uz = (fz - bz) / dl;
    camera.position.set(bx - ux * 1.35 + 0.05 * smooth(kk), HY(back) + 0.32, bz - uz * 1.35 + 0.75 - 0.1 * smooth(kk)); camera.lookAt(fx, HY(front) - 0.08, fz); },
  () => { const [fx, , fz] = PW(front); return [fx, HY(front), fz]; }, {start: 1.0, creep: 0.06}, 6);
// por detrás de Ramiro, mirando el mar de carros (y el suyo, al fondo del pasillo)
const wide = (a, b, env, dx = 0, d = 6.2) => shot(a, b, env, (k) => { camera.position.set(SAL[0] + dx + 0.6 - 0.3 * smooth(k), 1.5, SAL[1] + d - 0.6 * smooth(k)); camera.lookAt(SAL[0] + 0.5, 1.0, SAL[1] + 0.6); },
  () => [SAL[0] + 0.5, 1.0, SAL[1] + 0.6], {start: 0.98, creep: 0.05}, 14);
const WP = (o) => [COC[0] + o[0], o[1], COC[1] + o[2]];
// dron: entra por el frente abierto de la cocina y termina en Ramiro echando el agua
const DRONE = k => { const e = smooth(Math.min(1, k * 1.15)); camera.position.set(lerp(3.5, 0.75, e), lerp(3.3, 1.05, Math.pow(e, 0.8)), lerp(10, 0.55, e)); camera.lookAt(lerp(0, 0.1, e), lerp(1.4, 0.9, e), lerp(-1.5, -1.3, e)); };
// la mano baja por la bombona: la cámara la sigue
const SLIDE = (a, b) => shot(a, b, 'casa', (kk, t) => { const p = TOUCH(t); camera.position.set(p[0] + 0.5 - 0.1 * smooth(kk), p[1] + 0.12, p[2] + 1.05 - 0.2 * smooth(kk)); camera.lookAt(p[0] - 0.05, p[1] - 0.02, p[2] - 0.1); }, () => TOUCH(NOW), {start: 1.0, creep: 0.05}, 5);
const LOOKB = (a, b, o, d = 1.2, push = 0.35, punch) => shot(a, b, 'casa', (kk) => { camera.position.set(BP[0] + o[0], o[1], BP[2] + d - push * smooth(kk)); camera.lookAt(BP[0], o[2], BP[2]); }, () => [BP[0], o[2], BP[2]], {start: 1.0, creep: 0.05, punches: punch ? [punch] : []}, 5);
const ROOM = (a, b, dx = 0, d = 4.0) => shot(a, b, 'casa', (k) => { camera.position.set(COC[0] + dx + 0.4 - 0.3 * smooth(k), 1.3, COC[1] + d - 0.5 * smooth(k)); camera.lookAt(COC[0] - 0.4, 0.95, COC[1] - 0.8); }, () => [COC[0] - 0.3, 1.0, COC[1] - 0.6], {start: 0.98, creep: 0.05}, 12);

L.play({
  seconds: 49.6, fade: 0, captions: CAPS,
  shots: [
    shot(0, B.q1, 'casa', DRONE, () => [0.2, 0.9, -1.3], {start: 0.97, creep: 0.03}, 14),
    FACE(B.q1, B.era, 'casa', 'ram', {d: 1.6}),
    ROOM(B.era, B.hall, 0.3),
    HAND(B.hall, B.nadie, 'casa', () => [-0.75, 1.1, -1.5], {d: 1.0, dx: 0.25, dy: 0.2, push: 0.25}),
    shot(B.nadie, B.sacud, 'casa', look([BP[0] + 1.4, 0.32, BP[2] + 2.2], [BP[0] + 1.1, 0.28, BP[2] + 1.8], [BP[0], 0.45, BP[2]]), () => [BP[0], 0.4, BP[2]], {start: 1.0, creep: 0.06}, 6),
    shot(B.sacud, B.adiv, 'casa', look([BP[0] + 1.2, 1.15, BP[2] + 2.6], [BP[0] + 0.9, 1.1, BP[2] + 2.3], [BP[0] + 0.4, 0.75, BP[2]]), () => [BP[0] + 0.4, 0.7, BP[2]], {start: 1.0, creep: 0.05}, 8),
    FACE(B.adiv, B.llen, 'casa', 'hi', {d: 1.4, dx: 0.15}),
    HAND(B.llen, B.echo, 'casa', () => PW('ram', HM), {d: 1.0, dx: 0.3}),
    LOOKB(B.echo, B.gC1, [0.55, 1.05, 0.75], 1.25, 0.3),
    FACE(B.gC1, B.risa, 'casa', 'cu', {d: 1.55, dx: -0.22, slide: 0.12}),
    ROOM(B.risa, B.gH, -0.3, 5.6),
    FACE(B.gH, B.gE, 'casa', 'hi', {d: 1.3, dx: 0.18}),
    FACE(B.gE, B.gC2, 'casa', 'es', {d: 1.5, dx: -0.2, slide: 0.12}),
    OTS(B.gC2, B.mano, 'casa', 'ram', 'cu'),
    SLIDE(B.mano, B.justo),
    LOOKB(B.justo, B.poco, [0.15, 0.42, 0.32], 1.1, 0.3, [B.justo + 0.3, 0.12, 0.18]),
    FACE(B.poco, B.liquido, 'casa', 'ram', {d: 1.5, push: 0.15}),
    LOOKB(B.liquido, B.compr, [0.8, 0.5, 0.4], 1.35, 0.45),
    shot(B.compr, B.salvo, 'atardecer', look([EXT[0] - 3.2, 1.4, 6.8], [EXT[0] - 2.4, 1.35, 6.2], [EXT[0] + 0.6, 1.0, 1.4]), () => [EXT[0], 1, 1.4], {start: 1.0, creep: 0.05}, 20),
    shot(B.salvo, B.gR, 'casa', look([COC[0] - 0.3, 1.6, 4.6], [COC[0] - 0.4, 1.5, 4.0], [COC[0] - 0.5, 1.0, -0.2]), () => [COC[0] - 0.5, 1.0, 0], {start: 0.98, creep: 0.05}, 12),
    FACE(B.gR, B.lesson, 'casa', 'ram', {d: 1.45, dx: -0.15, slide: 0.1}),
    shot(B.lesson, B.end, 'casa', look([COC[0] + 0.3, 1.5, 2.6], [COC[0] + 1.4, 2.2, 4.8], [COC[0] - 0.3, 1.0, -0.4], [COC[0] - 0.4, 0.8, -0.6]), () => [COC[0], 1, 0], {start: 0.95, creep: 0.04}, 20),
  ],
  world(t) {},
});
