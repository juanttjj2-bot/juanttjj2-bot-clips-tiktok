// «Dos perros y una isla de pingüinos» · 9:16. Voz: voz.wav · música y efectos: sfx.wav (sfx.py) · tiempos: tiempos.json.
// Historia real: en la isla Middle Island (Australia) los zorros cruzaban a pie con la marea baja; dos perros pastores maremma protegieron la colonia de pingüinos.
// Método: gancho con una acción rara, un giro cada pocos segundos, la respuesta al final.
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#9fc4e8', fog: '#eadcc8', fogDensity: 0.006, exposure: 1.12, focus: 6, blur: 5, bloom: [0.7, 0.55, 0.75], seed: 3030});
const {THREE, scene, camera, rnd, tex, add, INK, at, mix, smooth} = L;
camera.position.set(0, 8, 20);
const J = await (await fetch('/scene/tiempos.json')).json(), B = J.B;
const C = c => new THREE.Color(c), V = (x, y, z) => new THREE.Vector3(x, y, z);
const c01 = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k;
const loader = new THREE.TextureLoader();
const img = (f, rep) => new Promise(ok => loader.load('/scene/img/' + f, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } ok(t); }));
const ONE = ['alga', 'arbusto-duna', 'cerca-madera', 'concha', 'faro', 'gallina', 'linterna', 'madriguera', 'nido-huevos', 'pasto-duna', 'roca-grande', 'roca-pequena'];
const T = Object.fromEntries(await Promise.all(ONE.map(async n => [n, await img(n + '.png')])));
const MV = ['pinguino', 'pinguino-caminando', 'pinguino-cria', 'perro', 'perro-ladrando', 'perro-echado', 'zorro', 'zorro-acechando', 'zorro-corriendo', 'gallinero', 'casa-granja', 'camioneta'];
const VIEWS = Object.fromEntries(await Promise.all(MV.map(async n => [n, await Promise.all(['000', '045', '090', '135', '180'].map(a => img(`${n}-${a}.png`)))])));
const TX = Object.fromEntries(await Promise.all(['tex-arena', 'tex-arena-mojada', 'tex-pasto-duna', 'tex-agua-mar'].map(async n => [n, await img(n + '.jpg', [1, 1])])));
const PANC = {}; const PAN = Object.fromEntries(await Promise.all(['cielo-noche-luna', 'cielo-dia', 'cielo-atardecer', 'cielo-amanecer'].map(async n => [n, await img(n + '.jpg')])));
for (const k in PAN) { const im = PAN[k].image, W = 1024, Hh = 512, c = document.createElement('canvas'); c.width = W; c.height = Hh * 2; const g = c.getContext('2d');
  g.drawImage(im, 0, Hh, W, Hh); const d = g.getImageData(0, Hh, W, 12).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
  const n = d.length / 4, top = `rgb(${r / n | 0},${gg / n | 0},${b / n | 0})`, deep = `rgb(${Math.min(255, r / n * 1.05 + 12) | 0},${Math.min(255, gg / n * 1.05 + 12) | 0},${Math.min(255, b / n * 1.1 + 16) | 0})`;
  const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, deep); gr.addColorStop(1, top); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
  const fade = g.createLinearGradient(0, Hh, 0, Hh + 110); fade.addColorStop(0, top); fade.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = fade; g.fillRect(0, Hh, W, 110);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(6, 140 / 64); PAN[k] = t; PANC[k] = new THREE.Color(deep); }

// ---------- el mundo: la isla, la barra de arena que sale con la marea baja, el mar y la costa con la granja ----------
// isla: elipse en el origen · barra de arena: x ∈ [-2.2, 2.2], de z = 7 a z = 44 · costa: z > 41
const GU = {tS: {value: TX['tex-arena']}, tW: {value: TX['tex-arena-mojada']}, tG: {value: TX['tex-pasto-duna']}, tM: {value: TX['tex-agua-mar']}, uTide: {value: 0.1}, uT: {value: 0}};
const groundM = new THREE.MeshLambertMaterial({color: '#ffffff'});
groundM.onBeforeCompile = sh => { Object.assign(sh.uniforms, GU);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tS, tW, tG, tM; uniform float uTide, uT; varying vec3 vWp;')
    .replace('#include <map_fragment>', `
      float x = vWp.x, z = vWp.z; vec2 uv = vWp.xz * 0.16;
      float nz = sin(x * 0.9 + 1.3) * sin(z * 0.7 + 0.4) * 0.5 + sin(x * 0.23 + z * 0.17) * 0.5;
      float sdI = (length(vec2(x / 15.0, z / 10.5)) - 1.0) * 10.5 + uTide * 0.9;
      float sdB = max(abs(x) - 2.2, max(7.0 - z, z - 44.0)) + uTide * 2.6;
      float sdM = 41.0 - z;
      float sd = min(min(sdI, sdB), sdM) + nz * 0.35;
      vec3 sand = texture2D(tS, uv).rgb * 1.05, wet = texture2D(tW, uv * 1.1).rgb;
      float wetK = smoothstep(-1.7, -0.1, sd);
      vec3 land = mix(sand, wet, wetK);
      float gI = 1.0 - smoothstep(-4.6, -2.6, sdI + nz * 0.7), gM = 1.0 - smoothstep(-5.5, -3.5, sdM + nz * 0.7);
      land = mix(land, texture2D(tG, uv * 0.9).rgb * 1.05, max(gI, gM));
      vec3 sea = texture2D(tM, uv * 0.6 + vec2(uT * 0.02, uT * 0.013)).rgb * vec3(0.95, 1.12, 1.18);
      sea += vec3(0.03, 0.06, 0.09) * (0.5 + 0.5 * sin(x * 2.4 + uT * 1.6) * sin(z * 1.9 - uT * 1.2));
      sea = mix(sea, sea * vec3(0.4, 0.62, 0.8), smoothstep(0.6, 9.0, sd));
      vec3 shallow = mix(wet * vec3(0.95, 1.05, 1.05), sea, smoothstep(0.0, 1.5, sd));
      float foam = (1.0 - smoothstep(0.02, 0.55, sd)) * step(0.0, sd) * (0.5 + 0.5 * sin(sd * 16.0 - uT * 2.2 + nz * 3.0));
      vec3 c = mix(land, shallow, smoothstep(-0.04, 0.06, sd));
      c = mix(c, vec3(1.0), foam * 0.7);
      diffuseColor.rgb *= c;`); };
const ground = add(new THREE.PlaneGeometry(220, 220, 1, 1), groundM, [0, 0, 0], [-Math.PI / 2, 0, 0], true); ground.receiveShadow = true;
const sky = add(new THREE.CylinderGeometry(70, 70, 140, 96, 1, true), new THREE.MeshBasicMaterial({map: PAN['cielo-dia'], side: THREE.BackSide, fog: false}), [0, 62, 0], [0, 0, 0], false);
// la marea: alta al principio del «¿Para qué?», baja cuando los zorros cruzan, y alta otra vez al final
const tide = t => t < 3.9 ? 0.1 : t < 5.0 ? lerp(0.1, 0.95, smooth(at(t, 3.9, 5.0))) : t < 7.2 ? 0.95 : t < 9.6 ? lerp(0.95, 0, smooth(at(t, 7.2, 9.6))) : t < 36 ? 0 : lerp(0, 0.9, smooth(at(t, 36, 37)));

// ---------- recortes ----------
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
function veh(key, x, z, h, yaw, opts = {}) { const s = spr('roca-pequena', x, z, h, opts); setMap(s, VIEWS[key][0]); s.userData.key = key; s.userData.yaw = yaw; MVS.push(s); return s; }
const vR = new THREE.Vector3();
function views() { camera.updateMatrixWorld(); vR.setFromMatrixColumn(camera.matrixWorld, 0); vR.y = 0; vR.normalize();
  for (const s of MVS) { if (!s.visible) continue; const fx = Math.sin(s.userData.yaw), fz = Math.cos(s.userData.yaw), cx = camera.position.x - s.position.x, cz = camera.position.z - s.position.z, cl = Math.hypot(cx, cz) || 1;
    const a = Math.atan2(fx * vR.x + fz * vR.z, (fx * cx + fz * cz) / cl), k = Math.min(4, Math.round(Math.abs(a) / (Math.PI / 4))), t = VIEWS[s.userData.key][k];
    s.material.map = t; s.userData.ar = t.image.width / t.image.height; s.userData.flip = a < 0 ? -1 : 1; setH(s, s.userData.h); } }
const SZ = {'pinguino': 0.62, 'pinguino-caminando': 0.62, 'pinguino-cria': 0.46, 'perro': 1.15, 'perro-ladrando': 1.2, 'perro-echado': 0.8, 'zorro': 0.62, 'zorro-acechando': 0.5, 'zorro-corriendo': 0.55};
function actor(s, key, x, y, z, yaw, k = 1) { if (key.startsWith('zorro')) k *= 1.3; s.visible = true; s.userData.key = key; s.userData.yaw = yaw; s.position.set(x, y, z); s.userData.h = SZ[key] * k; }

// ---------- la isla ----------
const inIsland = (x, z, m = 1) => (x / (15 * m)) ** 2 + (z / (10.5 * m)) ** 2 < 1;
const LANE = (x, z) => Math.abs(x) < 4.4 && z > 1.8;            // el camino de la barra hasta la colonia
const CLEAR = (x, z) => (Math.abs(x) < 4.4 && z > -1.6) || Math.hypot(x - 3, z - 3.4) < 2.4 || Math.hypot(x - 5.5, z - 6.5) < 2.6;   // por donde pasa la cámara
for (let i = 0; i < 44; i++) { let x, z, n = 0; do { x = (rnd() - 0.5) * 29; z = (rnd() - 0.5) * 20; n++; } while ((!inIsland(x, z, 0.86) || CLEAR(x, z)) && n < 40); if (n < 40) spr('arbusto-duna', x, z, 0.55 + rnd() * 0.45, {flip: rnd() < 0.5}); }
for (let i = 0; i < 90; i++) { let x, z, n = 0; do { x = (rnd() - 0.5) * 29; z = (rnd() - 0.5) * 20; n++; } while ((!inIsland(x, z, 0.9) || CLEAR(x, z)) && n < 40); if (n < 40) spr('pasto-duna', x, z, 0.35 + rnd() * 0.4, {flip: rnd() < 0.5}); }
for (let i = 0; i < 18; i++) { let x, z, n = 0; do { x = (rnd() - 0.5) * 26; z = (rnd() - 0.5) * 18; n++; } while ((!inIsland(x, z, 0.8) || CLEAR(x, z)) && n < 40); if (n < 40) spr('madriguera', x, z, 0.4, {flip: rnd() < 0.5}); }
for (let i = 0; i < 16; i++) { const a = rnd() * 6.283, r = 0.9 + rnd() * 0.06; const x = 15 * r * Math.cos(a) * 0.93, z = 10.5 * r * Math.sin(a) * 0.93; if (!LANE(x, z)) spr(i % 3 ? 'roca-pequena' : 'roca-grande', x, z, i % 3 ? 0.5 : 0.85, {flip: rnd() < 0.5}); }
for (let i = 0; i < 12; i++) { const a = rnd() * 6.283, x = 15.4 * Math.cos(a), z = 10.9 * Math.sin(a); if (!LANE(x, z)) spr(i % 2 ? 'concha' : 'alga', x, z, i % 2 ? 0.22 : 0.4, {flip: rnd() < 0.5}); }
// la colonia: 140 pingüinos; los 8 primeros son los que sobreviven
const NP = 140, PEN = [], HUD0 = [-4.6, -1.6];
for (let i = 0; i < NP; i++) { let x, z;
  if (i < 8) { const a = i / 8 * 6.283 + 0.4, r = 0.35 + 0.45 * ((i * 37) % 5) / 5; x = r * Math.cos(a); z = r * Math.sin(a) * 0.8; }
  else { let n = 0; do { x = (rnd() - 0.5) * 26; z = -9 + rnd() * 15.5; n++; } while (((x / 13.2) ** 2 + (z / 8.8) ** 2 > 1 || LANE(x, z) || Math.hypot(x - HUD0[0], z - HUD0[1]) < 1.8) && n < 60); }
  PEN.push({s: veh('pinguino', x, z, 0.62, rnd() * 6.28), x, z, ph: rnd() * 6.28, g: (i - 8) / 132, tv: 11.7 + (i - 8) / 132 * 2.1}); }
const CRIA = [[-0.1, 5.6], [-0.2, 2.1], [0.5, 1.9], [-1.5, 2.3], [1.6, 2.2]].map(([x, z]) => ({s: veh('pinguino-cria', x, z, 0.46, Math.PI), x, z}));
const DOGS = [veh('perro', 0, -60, 1.15, 0, {tint: '#dcd8d0'}), veh('perro', 0, -60, 1.15, 0, {tint: '#dcd8d0'})];
const FOX = [0, 1, 2].map(() => veh('zorro', 0, -60, 0.62, 0));
// la costa: la granja
const FARM = {x: 0, z: 46};
const HOUSE = veh('casa-granja', -7.5, 51.5, 4.4, Math.PI), COOP = veh('gallinero', 4.2, 49.4, 2.2, Math.PI), TRUCK = veh('camioneta', 8.5, 45.5, 1.4, Math.PI * 0.9), TRUCK2 = veh('camioneta', 0, 14, 1.4, 0);
spr('faro', -16, 50, 8, {}); spr('linterna', 2.6, 46.0, 0.4, {});
for (let x = -14; x <= 14; x += 2.0) if (Math.abs(x) > 3.2) spr('cerca-madera', x, 44.6, 0.8);
const HENS = Array.from({length: 7}, (_, i) => ({s: spr('gallina', lerp(-3, 3, i / 6) + (rnd() - 0.5), 47 + rnd() * 3, 0.55, {flip: rnd() < 0.5}), ph: rnd() * 6, x: lerp(-3, 3, i / 6)}));
spr('nido-huevos', 2.3, 47.6, 0.25);
// la cerca del pueblo en el camino de la isla (solo aparece cuando «probaron de todo»)
const FENCE = [-3.4, -1.7, 0, 1.7, 3.4].map(x => spr('cerca-madera', x, 6.9, 0.85)); FENCE.forEach(s => { s.visible = false; });

// ---------- brillos, polvo ----------
const puffT = tex(128, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(0.5, 'rgba(255,255,255,0.4)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h); });
const drift = (n, col, size) => { const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), seed = Array.from({length: n}, () => [rnd(), rnd(), rnd()]); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.PointsMaterial({color: col, size, transparent: true, opacity: 0.8, depthWrite: false, map: puffT}); const pts = new THREE.Points(g, m); pts.layers.set(L.AIR); pts.frustumCulled = false; scene.add(pts);
  return {pts, upd(c, t, speed, span = 12) { for (let i = 0; i < n; i++) { const [a, b, cc] = seed[i]; p[i * 3] = c.x + (a - 0.5) * span + Math.sin(t * 0.7 + i) * 0.3; p[i * 3 + 2] = c.z + (b - 0.5) * span;
    p[i * 3 + 1] = c.y + 4 - ((cc * 8 + t * speed) % 8); } g.attributes.position.needsUpdate = true; }}; };
const MOTES = drift(240, '#fff0c8', 0.05), FIREF = drift(120, '#d8ffb0', 0.07);

// ---------- luz ----------
const hemi = new THREE.HemisphereLight('#fff6e6', '#6a5a44', 1.05); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d0', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 160; scene.add(sun, sun.target);
const ENV = {
  dia: {pan: 'cielo-dia', sun: '#fff2d8', si: 2.8, dir: [0.5, 0.8, 0.4], sky: '#eef4ff', gnd: '#8a7a5a', hi: 1.15, fog: '#dce8f0', fd: 0.005, tint: '#ffffff', night: 0},
  atardecer: {pan: 'cielo-atardecer', sun: '#ffb070', si: 2.8, dir: [-0.8, 0.35, 0.3], sky: '#ffd8b0', gnd: '#7a5a40', hi: 1.05, fog: '#f0c098', fd: 0.007, tint: '#ffeedd', night: 0},
  noche: {pan: 'cielo-noche-luna', sun: '#9fb4f0', si: 1.5, dir: [-0.5, 0.75, -0.45], sky: '#7a88c8', gnd: '#3a3a50', hi: 1.1, fog: '#20304e', fd: 0.011, tint: '#b8c4ec', night: 1},
  amanecer: {pan: 'cielo-amanecer', sun: '#ffcf98', si: 2.7, dir: [0.8, 0.32, -0.3], sky: '#ffe6d4', gnd: '#7a5a40', hi: 1.1, fog: '#f4d4b8', fd: 0.006, tint: '#fff2e6', night: 0},
};
const CUR = {env: 'dia', sb: 20, fc: [0, 0, 0]}; var NOW = 0;
const tintC = new THREE.Color();
function light() {
  const e = ENV[CUR.env]; const dir = V(...e.dir).normalize(), fc = V(...CUR.fc); tintC.set(e.tint);
  sky.material.map = PAN[e.pan]; scene.background.copy(PANC[e.pan]); sky.position.set(camera.position.x, 62, camera.position.z);
  sun.color.set(e.sun); sun.intensity = e.si; sun.target.position.copy(fc); sun.position.copy(fc).addScaledVector(dir, 70);
  const sc = sun.shadow.camera; if (sc.right !== CUR.sb) { sc.left = sc.bottom = -CUR.sb; sc.right = sc.top = CUR.sb; sc.updateProjectionMatrix(); }
  hemi.color.set(e.sky); hemi.groundColor.set(e.gnd); hemi.intensity = e.hi; scene.fog.color.set(e.fog); scene.fog.density = e.fd;
  SPR.forEach(m => { m.color.copy(m.userData.base); if (!m.userData.glow) m.color.multiply(tintC); });
}

// ---------- personas (2D, stickman: de frente) ----------
const FIG = h => h * 2100 / 2000;
const mk = (looks, h) => { const m = L.person({hat: false, apron: false, flour: false, zip: false, holding: 'none', buttons: false, tie: null, ...looks}, [0, 0, 0], h, 0.14);
  return {m, sh: scene.children[scene.children.length - 1], h}; };
const P = {
  gran: mk({seed: 11, hair: '#3a2416', top: '#3a8a4a', topShade: '#2a6a38', face: 'smirk'}, 1.76),
  v1: mk({seed: 41, hair: '#1a120c', top: '#c8402e', topShade: '#9a2e20', face: 'happy'}, 1.7),
  v2: {...mk({seed: 43, hair: '#5a3a20', top: '#e2b23a', topShade: '#b88a20', face: 'happy'}, 1.64), wrap: '#3a9a6a'},
};
const PP = Object.values(P);
function put(p, x, z) { p.m.position.set(x, FIG(p.h) / 2, z); p.sh.position.set(x, 0.012, z + 0.02); p.on = true; }
function hide(p) { p.m.position.set(0, -60, 0); p.sh.position.set(0, -60, 0); p.on = false; }
function overlay(p, kind) {
  const g = p.m.userData.canvas.getContext('2d'); g.save(); g.lineWidth = 11; g.strokeStyle = INK; g.lineJoin = 'round';
  if (kind === 'sombrero') { g.beginPath(); g.ellipse(500, 610, 340, 52, 0, 0, 7); g.fillStyle = '#c89a58'; g.fill(); g.stroke();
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
const FXB = [-0.9, 0.7, -0.1];
function foxPos(i, t) {   // los zorros cruzan la barra y entran a la colonia (9.6 a 13.9)
  const z0 = 27 + 1.8 * i, e = at(t, 9.6, 12.2), ex = FXB[i], ez = 9.5 + 1.2 * i;
  const pa = (tt) => { const u = tt - 12.2; return [4.5 * Math.sin(1.1 * u + i * 2.1), 2.0 + 3.2 * Math.cos(1.3 * u + i * 1.7)]; };
  if (t < 12.2) return [ex, lerp(z0, ez, e), Math.PI, 'zorro'];
  const w = smooth(at(t, 12.0, 12.8)), p0 = pa(t), p1 = pa(t + 0.05), dx = p1[0] - p0[0], dz = p1[1] - p0[1];
  return [lerp(ex, p0[0], w), lerp(ez, p0[1], w), Math.atan2(dx, dz), t > 12.7 ? 'zorro-corriendo' : 'zorro'];
}
function story(t) {
  const env = ENV[CUR.env], night = env.night > 0.5; light();
  GU.uTide.value = tide(t); GU.uT.value = t;
  const cp = camera.position;
  // pingüinos de la colonia
  PEN.forEach((p, i) => { const s = p.s; s.visible = false; s.material.rotation = 0; let x = p.x, z = p.z, key = 'pinguino', yaw = p.s.userData.yaw, k = 1, y = 0;
    if (i < 8) { const c = t < 30 ? HUD0 : [0.15, 2.7]; x = c[0] + p.x; z = c[1] + p.z; yaw = Math.atan2(cp.x - x, cp.z - z); s.visible = true; }
    else if (t < 11.6) s.visible = true;
    else if (t < 13.95) { if (t < p.tv) { s.visible = true; const d = Math.hypot(p.x, p.z - 5) || 1, u = t - 11.6; x = p.x + (p.x / d) * 2.6 * u; z = p.z + ((p.z - 5) / d) * 2.6 * u; key = 'pinguino-caminando'; y = 0.05 * Math.abs(Math.sin(t * 14 + p.ph)); yaw = Math.atan2(p.x, p.z - 5); } }
    else if (t >= 37.0) { const g = smooth(at(t, 37.0 + p.g * 1.8, 37.3 + p.g * 1.8)); if (g > 0.02) { s.visible = true; k = g; } }
    if (s.visible) { actor(s, key, x, y, z, yaw, k); if (key === 'pinguino') { s.material.rotation = 0.04 * Math.sin(t * 2 + p.ph); y = 0; } } });
  CRIA.forEach((c, i) => { const s = c.s; s.visible = false; if (i === 0 && t >= B.temian && t < B.esa) { actor(s, 'pinguino-cria', c.x, 0, c.z, Math.PI); s.material.rotation = 0.05 * Math.sin(t * 3); }
    if (i > 0 && t >= B.adoptaron) { actor(s, 'pinguino-cria', c.x, 0, c.z, Math.PI); s.material.rotation = 0.05 * Math.sin(t * 2.4 + i); } });
  // los perros
  DOGS.forEach(d => { d.visible = false; });
  const D1 = DOGS[0], D2 = DOGS[1];
  if (t < B.isla) { actor(D1, 'perro-echado', -0.8, 0, 7.4, Math.PI); actor(D2, 'perro-echado', 0.9, 0, 7.6, Math.PI); }
  else if (t >= B.temian && t < B.esa) { actor(D1, 'perro', -0.5, 0, 7.0, Math.PI); actor(D2, 'perro', -1.4, 0, 7.3, Math.PI); }
  else if (t >= B.esa && t < B.vuelta) { actor(D1, 'perro-echado', -0.6, 0, 7.2, 0); actor(D2, 'perro-echado', 0.6, 0, 7.5, 0); }
  else if (t >= B.vuelta && t < B.pastores) { const b = t >= 26.3 ? 0.03 * Math.abs(Math.sin(t * 12)) : 0; actor(D1, 'perro-ladrando', -0.6, b, 7.2, 0); actor(D2, 'perro-ladrando', 0.6, b, 7.5, 0); }
  else if (t >= B.pastores && t < B.adoptaron) { actor(D2, 'perro', 1.0, 0, 45.9, Math.PI);
    if (t < B.proteger) actor(D1, 'perro', -1.2, 0, 45.4, Math.PI); else { const x = lerp(-2.4, 2.0, smooth(at(t, B.proteger, B.adoptaron))); actor(D1, 'perro', x, 0.03 * Math.abs(Math.sin(t * 9)), 45.2, Math.PI / 2); } }
  else if (t >= B.adoptaron && t < B.olor) { actor(D1, 'perro-echado', -1.1, 0, 3.6, Math.PI); actor(D2, 'perro-echado', 1.0, 0, 3.8, Math.PI); }
  else if (t >= B.olor && t < B.hoy) { const b = 0.03 * Math.abs(Math.sin(t * 12)); actor(D1, 'perro-ladrando', -0.7, b, 7.3, 0); actor(D2, 'perro-ladrando', 0.75, b * 0.8, 7.5, 0); }
  else if (t >= B.hoy) { actor(D1, 'perro-echado', -1.1, 0, 3.6, Math.PI); actor(D2, 'perro-echado', 1.0, 0, 3.8, Math.PI); }
  // los zorros
  FOX.forEach(f => { f.visible = false; });
  if (t >= 9.6 && t < 13.95) FOX.forEach((f, i) => { const [x, z, yaw, key] = foxPos(i, t); actor(f, key, x, 0.03 * Math.abs(Math.sin(t * 9 + i)), z, yaw); });
  if (t >= B.probaron && t < B.granjero) { const u = at(t, B.probaron + 0.2, B.granjero - 0.1); actor(FOX[0], 'zorro-corriendo', lerp(6, -6, u), 0.03 * Math.abs(Math.sin(t * 11)), 4.3, -Math.PI / 2); }
  if (t >= B.esa && t < B.porque) { const f = FOX[0];
    if (t < B.acerco) actor(f, 'zorro', 0.1, 0.02 * Math.abs(Math.sin(t * 8)), lerp(40, 12.2, smooth(at(t, B.esa, B.acerco))), Math.PI);
    else if (t < B.vuelta) actor(f, 'zorro-acechando', 0.1, 0, lerp(12.2, 11.0, at(t, B.acerco, B.vuelta)), Math.PI);
    else if (t < 26.6) actor(f, 'zorro-acechando', 0.1, 0, 11.0, Math.PI * (1 - smooth(at(t, B.vuelta, 26.6))));
    else actor(f, 'zorro-corriendo', 0.1, 0.03 * Math.abs(Math.sin(t * 11)), lerp(11.0, 34, smooth(at(t, 26.6, 28.2))), 0); }
  if (t >= B.olor && t < B.hoy) FOX.forEach((f, i) => { const t0 = 35.0 + 0.25 * i;
    if (t < t0) actor(f, 'zorro', FXB[i] * 0.9 + 0.2, 0.02 * Math.abs(Math.sin(t * 8 + i)), lerp(24 + 2 * i, 12.5 + 1.2 * i, smooth(at(t, B.olor, t0))), Math.PI);
    else if (t < t0 + 0.35) actor(f, 'zorro-acechando', FXB[i] * 0.9 + 0.2, 0, 12.5 + 1.2 * i, Math.PI * (1 - smooth(at(t, t0, t0 + 0.35))));
    else actor(f, 'zorro-corriendo', FXB[i] * 0.9 + 0.2, 0.03 * Math.abs(Math.sin(t * 11 + i)), lerp(12.5 + 1.2 * i, 40, smooth(at(t, t0 + 0.35, t0 + 2.2))), 0); });
  // la camioneta del pueblo se va por la barra (el gancho)
  TRUCK2.visible = t < B.para; if (TRUCK2.visible) { const z = lerp(14, 40, at(t, 0.1, B.para)); TRUCK2.position.set(0.2, 0.02 * Math.abs(Math.sin(t * 14)), z); TRUCK2.userData.yaw = 0; TRUCK2.userData.h = 1.4; }
  // la cerca del pueblo
  FENCE.forEach(s => { s.visible = t >= B.probaron - 0.1 && t < B.granjero; });
  // gallinas
  HENS.forEach((h, i) => { h.s.position.x = h.x + 0.35 * Math.sin(t * 0.5 + h.ph); h.s.material.rotation = 0.12 * Math.max(0, Math.sin(t * 5 + h.ph * 3)); });
  const cf = camera.position.clone().add(camera.getWorldDirection(V(0, 0, 0)).multiplyScalar(4));
  MOTES.pts.visible = !night; FIREF.pts.visible = night; MOTES.upd(cf, t, 0.3); FIREF.upd(cf, t, 0.2);

  // ---- personas ----
  PP.forEach(hide);
  if (t >= B.probaron && t < B.granjero) { put(P.v1, -0.55, 6.0); pose(P.v1, {face: 'tired', tilt: -4, bob: 2 * Math.sin(t * 2)}); put(P.v2, 0.55, 6.3); pose(P.v2, {face: 'down', tilt: 5}, ['panuelo']); }
  if (t >= B.granjero && t < B.temian) { put(P.gran, 2.0, 44.0); pose(P.gran, {face: t < B.pongales ? 'smirk' : 'happy', bob: 5 * Math.abs(Math.sin(t * 6)), reach: t > 18.4 && t < B.pongales ? [2.35, 1.95, 44.0] : undefined}, ['sombrero']); }
  if (t >= B.temian && t < B.esa) { put(P.v1, 1.3, 6.9); pose(P.v1, {face: 'shock', tilt: -4, blink: t > 21.6 && t < 21.72}); put(P.v2, 0.45, 7.3); pose(P.v2, {face: 'shock', tilt: 4}, ['panuelo']); }
  views();
}

// ---------- cámara ----------
const arc = (c, r, th, y) => { camera.position.set(c[0] + r * Math.sin(th), y, c[2] + r * Math.cos(th)); camera.lookAt(...c); };
const look = (a, b, la, lb) => k => { camera.position.set(...mix(a, b, smooth(k))); camera.lookAt(...mix(la, lb || la, smooth(k))); };
const shot = (from, to, env, cam, focus, zoom = {start: 0.92, creep: 0.08}, sb = 20) => ({from, to, zoom, focusOn: () => focus(),
  camera(t, k) { NOW = t; CUR.env = env; CUR.sb = sb; const f = focus(); CUR.fc = [f[0], 0, f[2]]; cam(k, t); story(t); }});
const shake = a => { camera.position.x += a * Math.sin(NOW * 47); camera.position.y += a * Math.sin(NOW * 61); };
const faceOf = p => [p.m.position.x, FIG(p.h) * 0.47, p.m.position.z];
const at3 = (x, y, z) => () => [x, y, z];

// subtítulos desde tiempos.json
const WORDS = J.words;
const CAPS = []; { let cur = [], end = B.end;
  const flush = (nextT) => { if (!cur.length) return; CAPS.push([cur[0][1], Math.min(nextT, cur[cur.length - 1][1] + 1.1), cur.map(w => w[0]).join(' ')]); cur = []; };
  WORDS.forEach(([w, a], i) => { const txt = cur.map(c => c[0]).concat(w).join(' '); if (cur.length && txt.length > 16) flush(a); cur.push([w, a]); if (/[.?…»:,!]$/.test(w) && txt.length > 9) flush(WORDS[i + 1] ? WORDS[i + 1][1] : end); });
  flush(end); }

L.play({
  seconds: 40.2, fade: 0, captions: CAPS,
  shots: [
    // un pueblo deja a dos perros solos… (la camioneta se va por la barra de arena)
    shot(0, B.para, 'atardecer', look([0.0, 0.5, 4.4], [0.35, 1.0, 3.3], [0.0, 0.55, 9.0], [0.1, 0.9, 16]), at3(-0.8, 0.5, 7.4), {start: 0.95, creep: 0.1}, 12),
    // ¿para qué? (primer plano del perro)
    shot(B.para, B.isla, 'atardecer', look([-0.45, 0.55, 5.9], [-0.55, 0.55, 6.3], [-0.8, 0.5, 7.4]), at3(-0.8, 0.5, 7.4), {start: 1.0, creep: 0.12}, 10),
    // en esa isla vivían cientos de pingüinos (vuelta alrededor de la isla)
    shot(B.isla, B.marea, 'dia', k => arc([0, 0, 0], 13, 0.1 + 1.5 * smooth(k), 7.5 - 1.5 * k), at3(0, 0, 0), {start: 0.92, creep: 0.04}, 30),
    // cuando baja la marea se puede cruzar caminando (la barra de arena aparece)
    shot(B.marea, B.zorros, 'atardecer', look([-2.5, 2.4, 3.2], [-1.2, 2.0, 5.0], [0, 0, 22]), at3(0, 0, 18), {start: 0.95, creep: 0.05}, 30),
    // y por ahí cruzaban los zorros
    shot(B.zorros, B.noche, 'noche', look([1.0, 0.7, 9.8], [0.7, 0.65, 9.2], [0, 0.5, 22], [0, 0.45, 17]), at3(0, 0.4, 18), {start: 0.95, creep: 0.06, punches: [[11.0, 0.05, 0.3]]}, 16),
    // en una sola noche mataban decenas
    shot(B.noche, B.quedaron, 'noche', look([5.5, 0.8, 6.5], [5.0, 0.8, 6.0], [-0.5, 0.5, 1.0], [-1.5, 0.5, 0.0]), at3(0, 0.4, 2), {start: 0.92, creep: 0.06}, 14),
    // quedaron menos de diez
    shot(B.quedaron, B.probaron, 'noche', look([-2.2, 0.55, -0.1], [-2.9, 0.6, -0.4], [-4.6, 0.35, -1.5]), at3(-4.6, 0.3, -1.5), {start: 1.0, creep: 0.1}, 10),
    // probaron de todo y nada funcionó
    shot(B.probaron, B.granjero, 'noche', look([0.0, 1.3, 10.8], [0.2, 1.3, 10.4], [0, 1.0, 5.5]), () => faceOf(P.v1), {start: 0.95, creep: 0.08}, 12),
    // entonces un granjero de gallinas dijo algo absurdo
    shot(B.granjero, B.pongales, 'dia', look([1.7, 1.45, 41.0], [1.9, 1.5, 41.6], [2.0, 1.3, 44.0]), () => faceOf(P.gran), {start: 0.95, creep: 0.08}, 12),
    // «póngales perros»
    shot(B.pongales, B.temian, 'dia', look([1.9, 1.55, 42.7], [1.98, 1.55, 43.1], [2.0, 1.5, 44.0]), () => faceOf(P.gran), {start: 1.0, creep: 0.12, punches: [[B.pongales + 0.05, 0.08, 0.3]]}, 10),
    // muchos temían que los perros se los comieran
    shot(B.temian, B.esa, 'dia', look([-0.2, 1.0, 0.2], [0.1, 0.95, 0.6], [-0.1, 0.9, 7.0]), at3(0, 0.7, 7), {start: 0.95, creep: 0.06}, 12),
    // esa noche un zorro cruzó la arena (los perros duermen de espaldas)
    shot(B.esa, B.acerco, 'noche', look([0.1, 0.6, 3.9], [0.1, 0.58, 4.1], [0, 0.55, 14], [0.1, 0.5, 18]), at3(0, 0.5, 14), {start: 0.95, creep: 0.06}, 14),
    // se acercó a la colonia
    shot(B.acerco, B.vuelta, 'noche', look([0.1, 0.55, 3.9], [0.1, 0.5, 4.4], [0.1, 0.6, 11.0]), at3(0.1, 0.5, 11.5), {start: 0.95, creep: 0.1}, 12),
    // y se dio media vuelta
    shot(B.vuelta, B.porque, 'noche', look([-2.4, 0.75, 5.0], [-2.0, 0.7, 5.5], [0.2, 0.6, 10.5], [0.2, 0.6, 13]), at3(0.1, 0.5, 9.5), {start: 0.95, creep: 0.06, punches: [[26.4, 0.08, 0.3]]}, 14),
    // ¿por qué? (los perros, de frente)
    shot(B.porque, B.pastores, 'noche', look([0.0, 0.8, 11.6], [0.0, 0.8, 10.9], [0.0, 0.7, 7.4]), at3(0, 0.7, 7.4), {start: 1.0, creep: 0.12}, 10),
    // porque eran perros pastores (la granja, vuelta alrededor)
    shot(B.pastores, B.proteger, 'dia', k => arc([0, 0, 47], 10, 0.5 + 0.9 * smooth(k), 5.0 - 1.4 * k), at3(0, 0.6, 46), {start: 0.92, creep: 0.04}, 26),
    // para proteger rebaños, no para cazar (el perro camina entre las gallinas)
    shot(B.proteger, B.adoptaron, 'dia', k => { const x = lerp(-2.4, 2.0, smooth(k)); camera.position.set(x - 1.6, 0.8, 42.6); camera.lookAt(x + 0.6, 0.6, 45.2); }, () => [lerp(-2.4, 2.0, smooth(at(NOW, B.proteger, B.adoptaron))), 0.6, 45.2], {start: 0.95, creep: 0.04}, 12),
    // adoptaron a los pingüinos como su familia
    shot(B.adoptaron, B.olor, 'atardecer', look([0.1, 0.45, -0.5], [0.1, 0.5, 0.4], [0.05, 0.55, 3.2]), at3(0.05, 0.4, 3.0), {start: 0.95, creep: 0.1}, 10),
    // y su olor y sus ladridos espantan a los zorros
    shot(B.olor, B.hoy, 'amanecer', look([0.1, 1.1, 1.4], [0.1, 1.0, 1.8], [0, 0.7, 11], [0, 0.6, 16]), at3(0, 0.6, 9.5), {start: 0.95, creep: 0.05, punches: [[35.1, 0.07, 0.3]]}, 18),
    // hoy esa colonia volvió a crecer (grúa sobre la isla)
    shot(B.hoy, B.gracias, 'amanecer', k => arc([0, 0, 0], 14, 2.5 + 1.2 * smooth(k), 10 - 4 * k), at3(0, 0, 0), {start: 0.92, creep: 0.04}, 30),
    // gracias a dos perros
    shot(B.gracias, B.end, 'amanecer', look([0.0, 0.5, -0.6], [0.1, 0.55, 0.9], [0.05, 0.6, 3.2]), at3(0.05, 0.45, 3.0), {start: 0.95, creep: 0.1}, 10),
  ],
  world(t) {},
});
