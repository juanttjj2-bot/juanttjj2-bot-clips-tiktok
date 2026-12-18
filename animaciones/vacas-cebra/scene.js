// «Vacas pintadas de cebra» · 9:16. Voz: voz.wav · música y efectos: sfx.wav (sfx.py) · tiempos: tiempos.json.
// Historia real (Kojima y col., PLOS ONE 2019, Aichi + Kyoto): seis vacas negras japonesas, rayas blancas y negras, solo negras o sin pintar; las rayas cebra recibieron menos moscas picadoras.
// Gancho: toma de dron que entra desde el aire y termina enfocando al científico.
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#9fc4e8', fog: '#eadcc8', fogDensity: 0.006, exposure: 1.15, focus: 6, blur: 5, bloom: [0.7, 0.55, 0.75], seed: 5050});
const {THREE, scene, camera, rnd, tex, add, INK, at, mix, smooth} = L;
camera.position.set(0, 8, 20);
const J = await (await fetch('/scene/tiempos.json')).json(), B = J.B;
const C = c => new THREE.Color(c), V = (x, y, z) => new THREE.Vector3(x, y, z);
const c01 = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k;
const loader = new THREE.TextureLoader();
const img = (f, rep) => new Promise(ok => loader.load('/scene/img/' + f, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } ok(t); }));

const ONE = ['mosca', 'mosca-posada', 'nube-moscas', 'brocha-pintura', 'rodillo-pintura', 'cubeta-pintura-blanca', 'cubeta-pintura-negra', 'pulverizador', 'cuaderno-notas', 'camara-tripode', 'cerca-madera', 'fardo-heno',
  'bebedero', 'cola-vaca', 'mapa-japon', 'arbol-cerezo', 'pino-japones', 'arbusto-verde', 'farol-papel', 'pila-heno'];
const T = Object.fromEntries(await Promise.all(ONE.map(async n => [n, await img(n + '.png')])));
const MV = ['vaca-negra', 'vaca-cebra', 'vaca-rayas-negras', 'vaca-molesta', 'cebra', 'establo', 'granero-japones', 'camioneta', 'tractor'];
const VIEWS = Object.fromEntries(await Promise.all(MV.map(async n => [n, await Promise.all(['000', '045', '090', '135', '180'].map(a => img(`${n}-${a}.png`)))])));
const TX = Object.fromEntries(await Promise.all(['tex-pasto-verde', 'tex-tierra', 'tex-paja', 'tex-madera', 'tex-concreto'].map(async n => [n, await img(n + '.jpg', [1, 1])])));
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
function veh(key, x, z, h, yaw, opts = {}) { const s = spr('arbol-cerezo', x, z, h, opts); setMap(s, VIEWS[key][0]); s.userData.key = key; s.userData.yaw = yaw; MVS.push(s); return s; }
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

// ---------- el mundo: la granja japonesa, tres corrales y el patio ----------
const sky = add(new THREE.CylinderGeometry(70, 70, 140, 96, 1, true), new THREE.MeshBasicMaterial({map: PAN['cielo-dia'], side: THREE.BackSide, fog: false}), [0, 62, 0], [0, 0, 0], false);
const rep = (t, a, b) => { t = t.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(a, b); t.needsUpdate = true; return t; };
const plane = (tx, x0, x1, z0, z1, y, ra = 3, extra = {}) => { const m = add(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshLambertMaterial({map: rep(TX[tx], (x1 - x0) / ra, (z1 - z0) / ra), ...extra}), [(x0 + x1) / 2, y, (z0 + z1) / 2], [-Math.PI / 2, 0, 0], true); m.receiveShadow = true; return m; };
plane('tex-pasto-verde', -110, 110, -110, 110, 0, 6); plane('tex-tierra', -15, 15, -1.2, 10, 0.01, 3);
const PENS = [{id: 'A', x0: -8.5, x1: -3.5}, {id: 'B', x0: -2.5, x1: 2.5}, {id: 'C', x0: 3.5, x1: 8.5}];
PENS.forEach(p => { p.cx = (p.x0 + p.x1) / 2; plane('tex-paja', p.x0, p.x1, -7, -2, 0.012, 2.5); });
PENS.forEach(p => { for (let x = p.x0; x <= p.x1 + 0.1; x += 1.7) { spr('cerca-madera', x, -2.0, 0.8); spr('cerca-madera', x, -7.2, 0.8); } for (let z = -7; z <= -2; z += 1.7) { spr('cerca-madera', p.x0, z, 0.8); spr('cerca-madera', p.x1, z, 0.8); } });
// edificios y objetos
veh('establo', 0, -12.5, 4.8, 0); veh('granero-japones', -15, -9, 4.6, 0.3); veh('camioneta', 11, 6.2, 1.5, -Math.PI / 2); veh('tractor', -11, 5, 1.9, Math.PI / 2 + 0.4);
spr('pila-heno', 14, -3.5, 2.1); spr('fardo-heno', 12.2, -1.0, 0.7); spr('fardo-heno', 13.2, 0.0, 0.7, {flip: true}); spr('bebedero', 0, -1.4, 0.55); spr('mapa-japon', -5.0, 8.6, 1.6);
[[-5, 1.5], [9.8, 1.8], [-12, 8.5], [12, 8.5]].forEach(([x, z]) => spr('farol-papel', x, z, 1.4, {glow: true}));
[[-18, 2], [17, -6], [-19, -12], [20, 3], [-9, -17], [9, -18]].forEach(([x, z]) => spr('arbol-cerezo', x, z, 4.6 + rnd()));
for (let i = 0; i < 18; i++) spr('pino-japones', -40 + i * 4.6 + rnd() * 2, -26 - rnd() * 6, 5 + rnd() * 2.4, {flip: rnd() < 0.5});
for (let i = 0; i < 60; i++) { const x = -26 + rnd() * 52, z = -22 + rnd() * 38; if (Math.abs(x) < 15.5 && z > -8 && z < 10.4) continue; spr('arbusto-verde', x, z, 0.6 + rnd() * 0.6, {flip: rnd() < 0.5}); }
// las seis vacas (2 por corral)
const COWS = []; PENS.forEach(p => [-1, 1].forEach((d, j) => { const s = veh('vaca-negra', p.cx + d * 1.15, -4.3 - j * 0.5 + (d > 0 ? 0.3 : 0), 1.5, d > 0 ? 2.2 : 0.6); s.userData.pen = p; s.userData.j = j + (d > 0 ? 2 : 0); COWS.push(s); }));
// escenario del gancho: vaca cebra y cebra de verdad
const HC = veh('vaca-cebra', -0.1, 2.5, 1.55, 0.5), ZEB = veh('cebra', -2.4, 2.9, 1.6, -0.6);
// moscas
const flyPool = (n) => Array.from({length: n}, () => { const s = spr('mosca', 0, 0, 0.14, {y: 1, at: 0.3}); s.visible = false; return {s, ph: rnd() * 9, r: 0.5 + rnd() * 1.1, w: 3 + rnd() * 2.5}; });
const FP = {A: flyPool(18), B: flyPool(18), C: flyPool(18), M: flyPool(12)};
const MACRO = Array.from({length: 4}, () => { const s = spr('mosca', 0, 0, 0.3, {mid: true, at: 0.3}); s.visible = false; return {s, ph: rnd() * 9}; });
// utilería
const BROCHA = spr('brocha-pintura', 0, 0, 0.55, {mid: true}), CUB1 = spr('cubeta-pintura-blanca', -1.9, 5.0, 0.4), CUB2 = spr('cubeta-pintura-negra', -2.5, 5.3, 0.4), CUAD = spr('cuaderno-notas', 0, 0, 0.4, {mid: true}), PULV = spr('pulverizador', 0, 0, 0.6, {mid: true}), CAMT = spr('camara-tripode', 3.0, 1.2, 1.5);
[BROCHA, CUB1, CUB2, CUAD, PULV].forEach(s => { s.visible = false; });
const MISTP = (() => { const g = new THREE.BufferGeometry(), n = 160, p = new Float32Array(n * 3), seed = Array.from({length: n}, () => [rnd(), rnd(), rnd()]); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({color: '#e8f0d0', size: 0.5, transparent: true, opacity: 0.45, depthWrite: false, map: puffT})); pts.layers.set(L.AIR); pts.frustumCulled = false; scene.add(pts);
  return {pts, upd(o, t) { for (let i = 0; i < n; i++) { const [a, b, cc] = seed[i], u = ((cc + t * 0.5) % 1 + 1) % 1; p[i * 3] = o[0] - u * 2.2 + (a - 0.5) * 1.6 * u; p[i * 3 + 2] = o[2] - u * 4 + (b - 0.5) * 1.6 * u; p[i * 3 + 1] = o[1] + 0.2 - u * 0.6; } g.attributes.position.needsUpdate = true; }}; })();
const MOTES = (() => { const g = new THREE.BufferGeometry(), n = 220, p = new Float32Array(n * 3), seed = Array.from({length: n}, () => [rnd(), rnd(), rnd()]); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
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
  gran: {...mk({seed: 11, hair: '#3a2416', top: '#3a7ac0', topShade: '#2a5a90', face: 'smirk'}, 1.76), hairB: '#3a2416'},
  v1: mk({seed: 41, hair: '#1a120c', top: '#f4f4f4', topShade: '#c8d0d8', face: 'smirk'}, 1.7),
  m1: {...mk({seed: 61, hair: '#3a2416', top: '#c8402e', topShade: '#9a2e20', face: 'happy'}, 1.74), wrap: '#e8a030'},
  m2: {...mk({seed: 63, hair: '#1a1a1a', top: '#8a5ac0', topShade: '#6a3a9a', face: 'happy'}, 1.66), wrap: '#3a9a6a'},
  v2: {...mk({seed: 43, hair: '#5a3a20', top: '#eef2f4', topShade: '#c0ccd4', face: 'smirk'}, 1.64), wrap: '#3a9a6a'},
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
const HS = {s1: [-1.0, 4.6], s2: [0.7, 3.1], farm: [4.3, 0.4]};
const penOf = id => PENS.find(p => p.id === id);
function story(t) {
  light();
  // estado de cada corral
  const keyA = t >= B.rayaA ? 'vaca-cebra' : 'vaca-negra', keyB = t >= B.rayaB ? 'vaca-rayas-negras' : 'vaca-negra';
  const flies = {A: t >= B.cebras ? 2 : 0, B: t >= B.negras ? 14 : 0, C: (t >= B.volvian && t < B.probaron) || t >= B.sinpintar ? 18 : 0, M: t >= B.moscas && t < B.pest + 0.5 ? 12 : 0};
  COWS.forEach((s, i) => { const p = s.userData.pen, j = s.userData.j; let key = p.id === 'A' ? keyA : p.id === 'B' ? keyB : 'vaca-negra';
    const shake = (p.id === 'C' && flies.C > 0 && Math.floor(t * 3 + j) % 3 === 0) || (p.id === 'B' && flies.B > 0 && Math.floor(t * 1.5 + j) % 4 === 0) || (p.id === 'C' && j === 0 && t >= B.moscas && t < B.pest);
    if (shake && key === 'vaca-negra') key = 'vaca-molesta'; if (shake && p.id === 'B') key = key === 'vaca-molesta' ? 'vaca-molesta' : 'vaca-molesta';
    s.userData.key = key; s.position.y = shake ? 0.015 * Math.sin(t * 40) : 0; });
  // moscas
  [['A', penOf('A')], ['B', penOf('B')], ['C', penOf('C')]].forEach(([id, p]) => FP[id].forEach((f, i) => { const on = i < flies[id]; f.s.visible = on; if (!on) return;
    const c = COWS.filter(c => c.userData.pen === p)[i % 2], a = t * f.w * 0.35 + f.ph, r = id === 'A' ? 1.0 + 0.9 * f.r : f.r;
    f.s.position.set(c.position.x + Math.cos(a) * r, 0.7 + 0.4 * Math.sin(t * 2.3 + f.ph) + (id === 'A' ? 0.5 : 0), c.position.z + Math.sin(a) * r); f.s.material.rotation = 0.5 * Math.sin(t * 20 + f.ph); }));
  FP.M.forEach((f, i) => { const on = i < flies.M; f.s.visible = on; if (!on) return; const c = COWS[4], a = t * f.w * 0.5 + f.ph, scatter = smooth(at(t, B.pest, B.pest + 0.8));
    f.s.position.set(c.position.x + Math.cos(a) * f.r * (1 + 3 * scatter), 0.9 + 0.4 * Math.sin(t * 3 + f.ph) + 2 * scatter, c.position.z + Math.sin(a) * f.r * (1 + 3 * scatter)); f.s.material.rotation = 0.5 * Math.sin(t * 20 + f.ph); });
  // mosca grande que da vueltas pero no aterriza (plano macro)
  const macro = t >= B.creen && t < B.asi; const cz0 = COWS[0];
  MACRO.forEach((m, i) => { m.s.visible = macro; if (!macro) return; const a = t * 2.2 + m.ph, near = (t - B.creen) % 1.6 < 0.9; m.s.position.set(cz0.position.x + 0.35 * Math.cos(a) * (near ? 1 : 3) + 0.15 * i, 1.0 + 0.2 * Math.sin(t * 5 + i) + 0.1 * i, cz0.position.z + 0.9 + 0.3 * Math.sin(a) * (near ? 1 : 3)); setH(m.s, 0.22); m.s.material.rotation = 0.4 * Math.sin(t * 14 + i); });
  // escenario del gancho
  const hook = t < B.valen; HC.visible = ZEB.visible = hook; if (hook) { HC.position.y = 0.01 * Math.sin(t * 3); ZEB.position.y = 0.01 * Math.sin(t * 3 + 1); }
  // utilería
  BROCHA.visible = hook; BROCHA.position.set(HS.s1[0] + 0.42, 0.85 + 0.12 * Math.sin(t * 4), HS.s1[1] - 0.2); BROCHA.material.rotation = 0.5 * Math.sin(t * 4);
  const prep = t >= B.probaron && t < B.rayaA; CUB1.visible = CUB2.visible = hook || prep || t < B.valen;
  CUAD.visible = prep || t >= B.asi; CUAD.position.set(HS.s2[0] - 0.4, 0.85, HS.s2[1] - 0.2);
  PULV.visible = t >= B.pest && t < B.volvian; PULV.position.set(HS.farm[0] - 0.45, 0.95, HS.farm[1] - 0.4); PULV.material.rotation = -0.6;
  MISTP.pts.visible = PULV.visible; if (PULV.visible) MISTP.upd([HS.farm[0] - 0.8, 0.95, HS.farm[1] - 0.6], t);
  MOTES.pts.visible = CUR.env !== 'nublado'; { const cf = camera.position.clone().add(camera.getWorldDirection(V(0, 0, 0)).multiplyScalar(5)); MOTES.upd(cf, t); }
  // ---- personas ----
  PP.forEach(hide);
  const CUTS = [[7.46, B.moscas], [16.06, B.rayaA], [21.14, B.sinpintar], [24.6, B.cebras], [29.64, B.q2]];
  const cut = CUTS.some(([a, b]) => t >= a && t < b), hookM = t >= 2.2 && t < B.q1, prepM = t >= B.probaron && t < B.rayaA, fin = t >= B.asi;
  const mock = hookM || cut || prepM, showS1 = t < B.valen || cut || (t >= B.q2 && t < B.creen) || fin || prepM;
  if (showS1) { put(P.v1, HS.s1[0], HS.s1[1]); pose(P.v1, {face: fin ? 'happy' : mock ? 'down' : t < 2.2 ? 'smirk' : 'shock', tilt: mock ? -6 : 4, bob: mock ? 0 : 3 * Math.abs(Math.sin(t * 3)), blink: t > 4.9 && t < 5.02, reach: t < B.q1 && t > 1 ? [0.9, 0.9, 3.4] : undefined}, []); }
  if (mock || fin) { const lau = !fin, b1 = lau ? 12 * Math.abs(Math.sin(t * 9)) : 0, b2 = lau ? 10 * Math.abs(Math.sin(t * 9 + 1.3)) : 0;
    put(P.m1, HS.s1[0] - 0.95, HS.s1[1] + 0.6); pose(P.m1, {face: lau ? 'happy' : 'shock', bob: b1, tilt: lau ? 7 : -3, reach: lau ? [HS.s1[0], 1.0, HS.s1[1]] : undefined}, ['panuelo']);
    put(P.m2, HS.s1[0] + 1.0, HS.s1[1] + 0.5); pose(P.m2, {face: lau ? 'happy' : 'shock', bob: b2, tilt: lau ? -7 : 3, reach: lau ? [HS.s1[0], 1.0, HS.s1[1]] : undefined}, ['panuelo']); }
  if (prepM || fin) { put(P.v2, HS.s2[0] + 0.5, HS.s2[1] - 0.6); pose(P.v2, {face: fin ? 'happy' : 'smirk', tilt: -5, bob: 2 * Math.abs(Math.sin(t * 2))}, []); }
  if ((t >= B.pest && t < B.volvian) || fin) { put(P.gran, HS.farm[0] + (fin ? -3.6 : 0), HS.farm[1] + (fin ? 4.2 : 0)); pose(P.gran, {face: fin ? 'happy' : 'tired', tilt: 3, bob: 3 * Math.abs(Math.sin(t * 3))}, ['sombrero']); }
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
const pc = id => penOf(id).cx;

// gancho tipo dron (corto): entra desde el aire y se abre en un plano de los tres personajes
const SC = [-0.9, 1.45, 11.2];
const droneCam = k => { const e = smooth(k), sw = 4 * Math.sin(Math.PI * k) * (1 - k); camera.position.set(lerp(8, SC[0], e) + sw, lerp(12, SC[1], Math.pow(e, 1.1)), lerp(16, SC[2], e)); const l = smooth(k);
  camera.lookAt(lerp(0, HS.s1[0], l), lerp(1.0, 1.15, l), lerp(-2, HS.s1[1], l)); };
const droneFocus = () => { const l = smooth(at(NOW, 0, 2.2)); return [lerp(0, HS.s1[0], l), 0, lerp(-2, HS.s1[1], l)]; };
const cutaway = (a, b) => shot(a, b, 'dia', look([-0.9, 1.45, 11.0], [-0.9, 1.42, 10.2], [HS.s1[0], 1.1, HS.s1[1]]), () => [HS.s1[0], 1.0, HS.s1[1]], {start: 0.98, creep: 0.06}, 12);

L.play({
  seconds: 36.9, fade: 0, captions: CAPS,
  shots: [
    // dron: entra desde el aire (2 s)
    shot(0, 2.2, 'amanecer', droneCam, droneFocus, {start: 0.97, creep: 0.03}, 40),
    // los científicos pintaron a sus vacas como cebras mientras los vecinos se burlan del científico
    shot(2.2, B.q1, 'amanecer', look(SC, [-0.9, 1.42, 9.9], [HS.s1[0], 1.1, HS.s1[1]]), () => [HS.s1[0], 1.0, HS.s1[1]], {start: 0.98, creep: 0.08}, 14),
    // ¿por qué lo hicieron?
    shot(B.q1, B.valen, 'amanecer', look([-1.0, 1.38, 6.5], [-1.0, 1.38, 6.1], [HS.s1[0], 1.32, HS.s1[1]]), () => faceOf(P.v1), {start: 1.0, creep: 0.12}, 10),
    // estas vacas valen muchísimo dinero
    shot(B.valen, 7.46, 'dia', k => arc([6, 0, -4.4, 0.8], 5.0, -0.7 + 1.0 * smooth(k), 1.5), () => [6, 0.5, -4.4], {start: 0.92, creep: 0.05}, 16),
    cutaway(7.46, B.moscas),
    // pero las moscas que pican las estresan todo el día
    shot(B.moscas, B.pest, 'dia', look([5.0, 0.95, -0.9], [5.5, 1.0, -1.3], [pc('C') - 1.15, 0.85, -4.0]), () => [pc('C') - 1.15, 0.6, -4.0], {start: 0.95, creep: 0.06}, 12),
    // los granjeros usaban pesticidas
    shot(B.pest, B.volvian, 'dia', look([7.2, 1.3, 2.9], [6.5, 1.35, 2.4], [4.0, 1.0, 0.3]), () => [HS.farm[0], 0.9, HS.farm[1]], {start: 0.95, creep: 0.06}, 14),
    // pero las moscas volvían
    shot(B.volvian, B.probaron, 'nublado', look([9.6, 1.0, -0.5], [7.4, 1.0, -1.7], [pc('C') + 0.2, 0.9, -4.2]), () => [pc('C'), 0.7, -4.3], {start: 0.95, creep: 0.06}, 14),
    // probaron algo raro con seis vacas (los vecinos se ríen, los científicos preparan la pintura)
    shot(B.probaron, 16.06, 'dia', look([-1.0, 1.5, 11.6], [-1.0, 1.9, 12.8], [-0.9, 1.0, 3.6]), () => [-0.5, 0.8, 4.0], {start: 0.95, creep: 0.04}, 22),
    cutaway(16.06, B.rayaA),
    // a unas, rayas blancas y negras
    shot(B.rayaA, B.rayaB, 'dia', k => arc([pc('A'), 0, -4.4, 0.8], 4.8, 0.7 - 1.3 * smooth(k), 1.3), () => [pc('A'), 0.6, -4.4], {start: 0.95, creep: 0.05}, 14),
    // a otras, solo rayas negras
    shot(B.rayaB, B.nada, 'dia', k => arc([pc('B'), 0, -4.4, 0.8], 4.8, -0.6 + 1.2 * smooth(k), 1.3), () => [pc('B'), 0.6, -4.4], {start: 0.95, creep: 0.05}, 14),
    // y a otras, no les pintaron nada
    shot(B.nada, 21.14, 'dia', look([pc('C') + 4.6, 1.0, 0.4], [pc('C') + 2.6, 0.95, -0.4], [pc('C'), 0.8, -4.3]), () => [pc('C'), 0.6, -4.3], {start: 0.95, creep: 0.05}, 14),
    cutaway(21.14, B.sinpintar),
    // las vacas sin pintar, llenas de moscas
    shot(B.sinpintar, B.negras, 'dia', k => arc([pc('C'), 0, -4.4, 0.8], 4.6, 0.8 - 1.2 * smooth(k), 1.2), () => [pc('C'), 0.6, -4.4], {start: 0.95, creep: 0.05}, 14),
    // las de rayas negras, también
    shot(B.negras, 24.6, 'dia', k => arc([pc('B'), 0, -4.4, 0.8], 4.4, 0.6 - 0.8 * smooth(k), 1.2), () => [pc('B'), 0.6, -4.4], {start: 0.95, creep: 0.05}, 14),
    cutaway(24.6, B.cebras),
    // las de rayas blancas y negras tenían muchas menos moscas
    shot(B.cebras, B.sacud, 'dia', k => arc([pc('A'), 0, -4.4, 0.8], 4.4, -0.6 + 1.0 * smooth(k), 1.2), () => [pc('A'), 0.6, -4.4], {start: 0.95, creep: 0.05}, 14),
    // y se sacudían mucho menos la cabeza y la cola (barrido de un corral al otro)
    shot(B.sacud, 29.64, 'dia', look([9.0, 1.0, -0.9], [-9.0, 1.0, -0.9], [6, 0.8, -4.2], [-6, 0.8, -4.2]), () => [0, 0.6, -4.3], {start: 0.95, creep: 0.04}, 24),
    cutaway(29.64, B.q2),
    // ¿por qué funcionó?
    shot(B.q2, B.creen, 'dia', look([-1.0, 1.38, 6.5], [-1.0, 1.38, 6.1], [HS.s1[0], 1.32, HS.s1[1]]), () => faceOf(P.v1), {start: 1.0, creep: 0.12}, 10),
    // los científicos creen que esas rayas confunden a las moscas (plano macro)
    shot(B.creen, B.asi, 'dia', look([pc('A') - 2.2, 0.95, -2.2], [pc('A') - 1.9, 0.95, -2.6], [COWS[0].position.x, 0.85, COWS[0].position.z]), () => [COWS[0].position.x, 0.8, COWS[0].position.z], {start: 0.95, creep: 0.06}, 10),
    // así podrían proteger al ganado sin pesticidas: ahora los vecinos se quedan boquiabiertos
    shot(B.asi, B.end, 'atardecer', look([-0.9, 1.45, 10.4], [4, 11, 19], [HS.s1[0], 1.1, HS.s1[1]], [0, 0.3, -3]), () => [HS.s1[0], 0.8, HS.s1[1]], {start: 0.95, creep: 0.04}, 34),
  ],
  world(t) {},
});
