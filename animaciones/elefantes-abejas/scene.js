// «La cerca de abejas» · 44 s, 9:16. Voz: voz.wav · música y efectos: sfx.wav (sfx.py).
// Historia real: en Kenia y otros países, granjeros cuelgan colmenas en sus cercas; los elefantes temen a las abejas y no entran.
// Método: gancho con una acción rara, un giro cada pocos segundos, la respuesta al final.
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#1a2238', fog: '#1a2238', fogDensity: 0.01, exposure: 1.14, focus: 6, blur: 5, bloom: [0.7, 0.55, 0.75], seed: 2008});
const {THREE, scene, camera, rnd, tex, add, INK, at, mix, smooth} = L;
camera.position.set(0, 8, 20);
const C = c => new THREE.Color(c), V = (x, y, z) => new THREE.Vector3(x, y, z);
const c01 = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k;
const loader = new THREE.TextureLoader();
const img = (f, rep) => new Promise(ok => loader.load('/scene/img/' + f, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } ok(t); }));
const ONE = ['maiz-planta', 'maiz-destrozado', 'acacia', 'baobab', 'arbusto-sabana', 'poste-cerca', 'linterna-keroseno', 'frasco-miel', 'panal', 'abeja', 'enjambre', 'roca',
  'elefante-macho-barritando', 'elefante-macho-empujando', 'elefante-macho-huyendo'];
const T = Object.fromEntries(await Promise.all(ONE.map(async n => [n, await img(n + '.png')])));
const MV = ['elefante-macho', 'elefante-hembra', 'elefante-cria', 'colmena', 'choza', 'granero', 'carreta'];
const VIEWS = Object.fromEntries(await Promise.all(MV.map(async n => [n, await Promise.all(['000', '045', '090', '135', '180'].map(a => img(`${n}-${a}.png`)))])));
const TX = Object.fromEntries(await Promise.all(['tex-tierra-roja', 'tex-pasto-seco-sabana', 'tex-suelo-maizal', 'tex-camino-tierra'].map(async n => [n, await img(n + '.jpg', [1, 1])])));
const PANC = {}; const PAN = Object.fromEntries(await Promise.all(['cielo-noche-luna', 'cielo-amanecer', 'cielo-dia', 'cielo-atardecer'].map(async n => [n, await img(n + '.jpg')])));
for (const k in PAN) { const im = PAN[k].image, W = 1024, Hh = 512, c = document.createElement('canvas'); c.width = W; c.height = Hh * 2; const g = c.getContext('2d');
  g.drawImage(im, 0, Hh, W, Hh); const d = g.getImageData(0, Hh, W, 12).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
  const n = d.length / 4, top = `rgb(${r / n | 0},${gg / n | 0},${b / n | 0})`, deep = `rgb(${Math.min(255, r / n * 1.05 + 12) | 0},${Math.min(255, gg / n * 1.05 + 12) | 0},${Math.min(255, b / n * 1.1 + 16) | 0})`;
  const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, deep); gr.addColorStop(1, top); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
  const fade = g.createLinearGradient(0, Hh, 0, Hh + 110); fade.addColorStop(0, top); fade.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = fade; g.fillRect(0, Hh, W, 110);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(6, 140 / 64); PAN[k] = t; PANC[k] = new THREE.Color(deep); }

// ---------- la sabana: tierra roja, pasto seco, los maizales y el camino ----------
const FIELDS = {mio: [-3, -5, 7, 3], vec: [-15, -5, -5.2, 3], viejo: [-16, -18, -6, -10]};
const MASK = tex(1024, 1024, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  const P = (x, z) => [(x + 50) / 100 * w, (z + 50) / 100 * h], S = m => m / 100 * w;
  g.fillStyle = '#ff0000'; Object.values(FIELDS).forEach(([x0, z0, x1, z1]) => { const [a, b] = P(x0 - 0.3, z0 - 0.3); g.fillRect(a, b, S(x1 - x0 + 0.6), S(z1 - z0 + 0.6)); });
  g.strokeStyle = '#00ff00'; g.lineWidth = S(1.6); g.beginPath(); g.moveTo(...P(-50, 5)); g.bezierCurveTo(...P(-20, 4.6), ...P(-4, 5.4), ...P(1.5, 5.2)); g.lineTo(...P(50, 6)); g.stroke(); });
MASK.colorSpace = THREE.NoColorSpace; MASK.flipY = false; MASK.wrapS = MASK.wrapT = THREE.ClampToEdgeWrapping; MASK.needsUpdate = true;
const GU = {tR: {value: TX['tex-tierra-roja']}, tP: {value: TX['tex-pasto-seco-sabana']}, tM: {value: TX['tex-suelo-maizal']}, tC: {value: TX['tex-camino-tierra']}, tK: {value: MASK}};
const groundM = new THREE.MeshLambertMaterial({color: '#ffffff'});
groundM.onBeforeCompile = sh => { Object.assign(sh.uniforms, GU);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tR, tP, tM, tC, tK; varying vec3 vWp;')
    .replace('#include <map_fragment>', `
      vec3 mk = texture2D(tK, (vWp.xz + 50.0) / 100.0).rgb; vec2 uv = vWp.xz * 0.18;
      float n = sin(vWp.x * 0.11 + 0.7) * sin(vWp.z * 0.13 + 1.9) * 0.5 + 0.5;
      vec3 c = mix(texture2D(tR, uv).rgb, texture2D(tP, uv * 0.9).rgb, smoothstep(0.3, 0.75, n) * 0.85);
      c = mix(c, texture2D(tM, uv * 1.3).rgb, mk.r); c = mix(c, texture2D(tC, uv * 1.4).rgb, mk.g * 0.9);
      diffuseColor.rgb *= c;`); };
const ground = add(new THREE.PlaneGeometry(220, 220), groundM, [0, 0, 0], [-Math.PI / 2, 0, 0], true); ground.receiveShadow = true;
const sky = add(new THREE.CylinderGeometry(70, 70, 140, 96, 1, true), new THREE.MeshBasicMaterial({map: PAN['cielo-dia'], side: THREE.BackSide, fog: false}), [0, 62, 0], [0, 0, 0], false);

// ---------- recortes ----------
const SPR = [];
function spr(key, x, z, h, opts = {}) {
  const t = T[key], m = new THREE.SpriteMaterial({map: t, alphaTest: 0.5, fog: opts.fog ?? true});
  const s = new THREE.Sprite(m); s.center.set(0.5, opts.mid ? 0.5 : 0); s.userData.ar = t.image.width / t.image.height; s.userData.h = h; s.userData.flip = opts.flip ? -1 : 1;
  s.scale.set(h * s.userData.ar * s.userData.flip, h, 1); s.position.set(x, opts.y ?? 0, z); s.layers.set(L.AIR); scene.add(s);
  m.userData.base = C(opts.tint || '#ffffff'); m.userData.glow = !!opts.glow; SPR.push(m); return s;
}
function setH(s, h) { s.userData.h = h; s.scale.set(h * s.userData.ar * s.userData.flip, h, 1); }
function setMap(s, t) { s.material.map = t; s.userData.ar = t.image.width / t.image.height; setH(s, s.userData.h); }
const MVS = [];
function veh(key, x, z, h, yaw, opts = {}) { const s = spr('roca', x, z, h, opts); setMap(s, VIEWS[key][0]); s.userData.key = key; s.userData.yaw = yaw; MVS.push(s); return s; }
const vR = new THREE.Vector3();
function views() { camera.updateMatrixWorld(); vR.setFromMatrixColumn(camera.matrixWorld, 0); vR.y = 0; vR.normalize();
  for (const s of MVS) { if (!s.visible || s.userData.pose) continue; const fx = Math.sin(s.userData.yaw), fz = Math.cos(s.userData.yaw), cx = camera.position.x - s.position.x, cz = camera.position.z - s.position.z, cl = Math.hypot(cx, cz) || 1;
    const a = Math.atan2(fx * vR.x + fz * vR.z, (fx * cx + fz * cz) / cl), k = Math.min(4, Math.round(Math.abs(a) / (Math.PI / 4))), t = VIEWS[s.userData.key][k];
    s.material.map = t; s.userData.ar = t.image.width / t.image.height; s.userData.flip = a < 0 ? -1 : 1; setH(s, s.userData.h); } }
// casas, granero, carreta, árboles
veh('choza', 3, 7.2, 3.0, Math.PI); veh('granero', 6.4, 7.6, 2.6, Math.PI); veh('choza', -10, 7.4, 2.8, Math.PI); veh('carreta', -1.4, 6.4, 1.1, Math.PI / 2);
[[12, -6, 'baobab', 7], [-24, -6, 'baobab', 6.5], [9, 12, 'acacia', 5], [-18, 12, 'acacia', 4.6], [14, 4, 'acacia', 4.2], [-4, -24, 'acacia', 5], [-26, -20, 'acacia', 4.4], [18, -16, 'acacia', 5.2],
 [-30, 4, 'acacia', 4.8], [6, -14, 'arbusto-sabana', 1.4], [-20, 0, 'arbusto-sabana', 1.3], [10, 2, 'arbusto-sabana', 1.2], [-2, 11, 'arbusto-sabana', 1.3], [-17.5, -8, 'arbusto-sabana', 1.4],
 [8.5, -3, 'roca', 0.7], [-19, 3, 'roca', 0.6], [-6.5, 9.5, 'roca', 0.5]].forEach(([x, z, k, h]) => spr(k, x, z, h));
// los maizales
const PLANTS = [];
const field = (name, sx, sz, ruin) => { const [x0, z0, x1, z1] = FIELDS[name]; for (let x = x0 + 0.45; x <= x1 - 0.3; x += sx) for (let z = z0 + 0.45; z <= z1 - 0.3; z += sz) {
  const px = x + (rnd() - 0.5) * 0.25, pz = z + (rnd() - 0.5) * 0.25, h = 1.7 + rnd() * 0.45; if (name === 'mio' && (px < 1.3 || (px < 2.6 && pz > 0))) continue; const s = spr(ruin ? 'maiz-destrozado' : 'maiz-planta', px, pz, ruin ? h * 0.5 : h, {flip: rnd() < 0.5});
  PLANTS.push({s, x: px, z: pz, h, name, dT: ruin ? -1 : 1e9}); } };
field('mio', 0.95, 0.95); field('vec', 0.95, 0.95); field('viejo', 1.1, 1.1, true);
// la cerca: postes, alambre y colmenas (al oeste del maizal, x = -3.4, y al norte, z = -5.8)
const FX = -3.4, POSTZ = [-5.8, -2.9, 0, 2.9], HIVEZ = [-4.35, -1.45, 1.45], WIREY = 1.38;
POSTZ.forEach(z => spr('poste-cerca', FX, z, 1.6)); [-0.7, 2.0, 4.7, 7.4].forEach(x => spr('poste-cerca', x, -5.8, 1.6));
const HIVES = HIVEZ.map(z => ({s: veh('colmena', FX, z, 0.78, Math.PI / 2, {y: WIREY - 0.78}), x: FX, z, y: WIREY - 0.78, base: Math.PI / 2}))
  .concat([-2.05, 0.65, 3.35, 6.05].map(x => ({s: veh('colmena', x, -5.8, 0.78, 0, {y: WIREY - 0.78}), x, z: -5.8, y: WIREY - 0.78, base: 0})));
const wireM = new THREE.LineBasicMaterial({color: '#4a3e34'});
const WN = 40, wireG = new THREE.BufferGeometry(), wireP = new Float32Array(WN * 3); wireG.setAttribute('position', new THREE.BufferAttribute(wireP, 3)); scene.add(new THREE.Line(wireG, wireM));
function wire(push) { for (let i = 0; i < WN; i++) { const z = lerp(-5.8, 2.9, i / (WN - 1)), b = push * Math.exp(-Math.pow((z + 1.45) / 1.2, 2)); wireP[i * 3] = FX + b; wireP[i * 3 + 1] = WIREY - 0.05 * b; wireP[i * 3 + 2] = z; }
  wireG.attributes.position.needsUpdate = true; }
{ const g = new THREE.BufferGeometry().setFromPoints([V(-3.4, WIREY, -5.8), V(7.4, WIREY, -5.8)]); scene.add(new THREE.Line(g, wireM)); }
const lamp = spr('linterna-keroseno', -2.7, 0.6, 0.42), honey = spr('frasco-miel', 0, 0, 0.3), comb = spr('panal', 0, 0, 0.32);

// ---------- los elefantes ----------
const HERD = [['elefante-macho', 3.4, 0, 0], ['elefante-hembra', 2.8, -2.8, -1.4], ['elefante-hembra', 2.7, 2.6, -2.2], ['elefante-cria', 1.45, -1.0, -3.2], ['elefante-hembra', 2.75, 1.0, -4.6]]
  .map(([k, h, ox, oz], i) => ({s: veh(k, 0, -60, h, 0), h, ox, oz, i, ph: rnd() * 6}));
const MACHO = HERD[0].s, POSE = {barr: T['elefante-macho-barritando'], emp: T['elefante-macho-empujando'], huy: T['elefante-macho-huyendo']};
// el centro de la manada en cada momento (historia en tiempo real)
function herdC(t) {
  if (t < 3.44) return null;
  if (t < 6.86) return {p: V(...mix([-22, 0, -14], [-18.5, 0, -10.5], at(t, 3.44, 6.86))), yaw: Math.PI / 4, walk: true};
  if (t < 14.0) return {p: V(-11, 0, -14), yaw: Math.PI / 2, walk: false};
  if (t < 17.88) return null;
  if (t < 19.9) return {p: V(...mix([-22, 0, -15], [-14, 0, -7], at(t, 17.88, 19.9))), yaw: Math.PI / 4, walk: true};
  if (t < 21.62) return {p: V(...mix([-14, 0, -7], [-10.5, 0, -0.6], at(t, 19.9, 21.62))), yaw: 0.5, walk: true};
  if (t < 28.94) return {p: V(-10.8, 0, -0.4), yaw: 0.4, walk: false};
  if (t < 38.8) return {p: V(...mix([-10.8, 0, -0.4], [-26, 0, -16], smooth(at(t, 28.94, 33.5)))), yaw: -2.4, walk: true, run: true};
  return null; }
function machoP(t) {
  if (t >= 21.62 && t < 24.22) { const u = smooth(at(t, 21.62, 24.0)); return {p: V(lerp(-9.6, -5.15, u), 0, lerp(-1.1, -1.45, u)), yaw: Math.PI / 2, walk: u < 1}; }
  if (t >= 24.22 && t < 26.7) return {p: V(-5.0 + 0.12 * Math.max(0, Math.sin((t - 24.22) * 5)), 0, -1.45), yaw: Math.PI / 2, pose: 'emp'};
  if (t >= 26.7 && t < 30.82) { const u = smooth(at(t, 26.9, 30.6)); return {p: V(lerp(-5.2, -15, u), 0, lerp(-1.45, -6.5, u)), yaw: -Math.PI / 2, pose: 'huy', walk: true}; }
  if (t >= 33.48 && t < 38.8) return {p: V(-12, 0, -5), yaw: Math.PI / 2, pose: 'barr'};
  return null; }
// pisotones: cada mata del vecino se rompe la primera vez que pasa un elefante
{ for (let t = 19.9; t < 21.62; t += 0.04) { const c = herdC(t); HERD.forEach(e => { const x = c.p.x + e.ox, z = c.p.z + e.oz; PLANTS.forEach(p => { if (p.name === 'vec' && p.dT > t && Math.hypot(p.x - x, p.z - z) < 1.5 * e.h / 2.8) p.dT = t; }); }); }
  PLANTS.forEach(p => { if (p.name === 'vec' && p.dT > 1e8 && Math.hypot(p.x + 10.8, p.z + 0.4) < 4.2) p.dT = 21.62 + rnd() * 6; }); }

// ---------- abejas, brillos, polvo ----------
const glowT = tex(256, 256, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,240,1)'); r.addColorStop(0.18, 'rgba(255,220,140,0.95)');
  r.addColorStop(0.45, 'rgba(255,180,80,0.35)'); r.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const glowS = (s, col = '#ffffff') => { const m = new THREE.Sprite(new THREE.SpriteMaterial({map: glowT, transparent: true, depthWrite: false, fog: false, toneMapped: false, color: col, blending: THREE.AdditiveBlending}));
  m.scale.set(s, s, 1); m.layers.set(L.AIR); scene.add(m); m.visible = false; return m; };
const lampG = glowS(1.4, '#ffb860'), lampL = new THREE.PointLight('#ffb060', 0, 9, 1.6); scene.add(lampL);
const moonG = glowS(9, '#dfe8ff'), hiveG = glowS(2.5, '#ffd870');
const NB = 160, beeG = new THREE.BufferGeometry(), beeP = new Float32Array(NB * 3), beeS = Array.from({length: NB}, () => [rnd(), rnd(), rnd(), rnd()]); beeG.setAttribute('position', new THREE.BufferAttribute(beeP, 3));
const bees = new THREE.Points(beeG, new THREE.PointsMaterial({map: T['abeja'], size: 0.16, alphaTest: 0.35, transparent: true, depthWrite: false})); bees.layers.set(L.AIR); bees.frustumCulled = false; scene.add(bees);
function swarm(c, n, rad, t, sp = 1) { bees.visible = n > 0; for (let i = 0; i < NB; i++) { const [a, b, cc, d] = beeS[i]; if (i >= n) { beeP[i * 3 + 1] = -60; continue; }
  const th = t * (2 + 3 * a) * sp + i, r = rad * (0.35 + 0.65 * b); beeP[i * 3] = c.x + r * Math.cos(th) + 0.1 * Math.sin(t * 17 + i); beeP[i * 3 + 1] = c.y + (cc - 0.5) * rad * 1.2 + 0.15 * Math.sin(t * 9 + i * 2); beeP[i * 3 + 2] = c.z + r * Math.sin(th * 1.3 + d); }
  beeG.attributes.position.needsUpdate = true; }
const cloud = spr('enjambre', 0, 0, 1, {mid: true}); cloud.material.alphaTest = 0.05; cloud.material.transparent = true; cloud.material.depthWrite = false; cloud.material.userData.glow = true;
const bigBee = spr('abeja', 0, 0, 0.5, {mid: true}); bigBee.material.userData.glow = true;
const puffT = tex(128, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(0.5, 'rgba(255,255,255,0.4)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h); });
const DUST = Array.from({length: 30}, () => { const m = new THREE.SpriteMaterial({map: puffT, transparent: true, depthWrite: false, color: '#c89a70'}); const s = new THREE.Sprite(m); s.layers.set(L.AIR); scene.add(s); s.visible = false; return s; });
const fall = (n, col, size) => { const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), seed = Array.from({length: n}, () => [rnd(), rnd(), rnd()]); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.PointsMaterial({color: col, size, transparent: true, opacity: 0.8, depthWrite: false, map: puffT}); const pts = new THREE.Points(g, m); pts.layers.set(L.AIR); pts.frustumCulled = false; scene.add(pts);
  return {pts, upd(c, t, speed, span = 12) { for (let i = 0; i < n; i++) { const [a, b, cc] = seed[i]; p[i * 3] = c.x + (a - 0.5) * span + Math.sin(t * 0.7 + i) * 0.3; p[i * 3 + 2] = c.z + (b - 0.5) * span;
    p[i * 3 + 1] = c.y + 4 - ((cc * 8 + t * speed) % 8); } g.attributes.position.needsUpdate = true; }}; };
const MOTES = fall(260, '#fff0c8', 0.05), FIREF = fall(120, '#d8ffb0', 0.07);

// ---------- luz ----------
const hemi = new THREE.HemisphereLight('#fff6e6', '#6a5a44', 1.05); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d0', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 160; scene.add(sun, sun.target);
const ENV = {
  noche: {pan: 'cielo-noche-luna', sun: '#9fb4f0', si: 1.25, dir: [-0.5, 0.75, -0.45], sky: '#7a88c8', gnd: '#4a3a34', hi: 1.05, fog: '#26304a', fd: 0.012, tint: '#b4bce0', night: 1},
  dia: {pan: 'cielo-dia', sun: '#fff2d8', si: 2.8, dir: [0.5, 0.8, 0.4], sky: '#eef4ff', gnd: '#8a6a4a', hi: 1.15, fog: '#eadcc8', fd: 0.006, tint: '#ffffff', night: 0},
  atardecer: {pan: 'cielo-atardecer', sun: '#ffb070', si: 2.8, dir: [-0.8, 0.35, 0.3], sky: '#ffd8b0', gnd: '#7a4a30', hi: 1.05, fog: '#f0b890', fd: 0.007, tint: '#ffeedd', night: 0},
  amanecer: {pan: 'cielo-amanecer', sun: '#ffcf98', si: 2.7, dir: [0.8, 0.32, -0.3], sky: '#ffe6d4', gnd: '#7a5a40', hi: 1.1, fog: '#f4d4b8', fd: 0.006, tint: '#fff2e6', night: 0},
};
const CUR = {env: 'noche', sb: 20, fc: [0, 0, 0]}; var NOW = 0;
const tintC = new THREE.Color();
function light() {
  const e = ENV[CUR.env]; const dir = V(...e.dir).normalize(), fc = V(...CUR.fc); tintC.set(e.tint);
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
  gran: {...mk({seed: 7, hair: '#140e0a', top: '#c8402e', topShade: '#9a2e20', face: 'smirk'}, 1.72), hairB: '#1e140e'},
  v1: mk({seed: 41, hair: '#1a120c', top: '#2a6aa8', topShade: '#1e5080', face: 'happy'}, 1.7),
  v2: {...mk({seed: 43, hair: '#24160e', top: '#e2b23a', topShade: '#b88a20', face: 'happy'}, 1.62), wrap: '#3a9a6a'},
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
  else if (kind === 'gorro') { g.beginPath(); g.moveTo(262, 640); g.bezierCurveTo(262, 430, 738, 430, 738, 640); g.closePath(); g.fillStyle = '#e8d8a0'; g.fill(); g.stroke();
    g.beginPath(); g.ellipse(500, 640, 300, 36, 0, 0, 7); g.fillStyle = '#d8c080'; g.fill(); g.stroke(); g.beginPath(); g.rect(262, 590, 476, 34); g.fillStyle = '#7a3a2a'; g.fill(); }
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

// ---------- tiempos de la voz ----------
const B = {camino: 3.44, para: 6.08, pueblo: 6.86, solo: 10.3, vecinos: 14.0, esa: 17.88, destroza: 19.9, grande: 21.62, empuja: 24.22, cajas: 25.32, gigante: 26.7, toda: 28.94,
  porque: 30.82, colmenas: 31.52, terror: 33.48, picadura: 36.24, hoy: 38.8, miel: 41.62, end: 44.0};

// ---------- la historia ----------
function story(t) {
  const env = ENV[CUR.env], night = env.night > 0.5; light();
  // maíz: el viejo campo arrasado, el del vecino se rompe al paso de la manada
  PLANTS.forEach(p => { const broken = p.name === 'viejo' || (p.name === 'vec' && t >= p.dT && t < 1e8 && t >= B.destroza);
    const want = broken ? T['maiz-destrozado'] : T['maiz-planta']; if (p.s.material.map !== want) { p.s.userData.h = broken ? p.h * 0.5 : p.h; setMap(p.s, want); }
    p.s.material.rotation = broken ? 0 : 0.03 * Math.sin(t * 1.7 + p.x * 0.7 + p.z); });
  // la manada
  const c = herdC(t);
  HERD.forEach((e, i) => { const s = e.s; s.visible = false; s.userData.pose = null; s.material.rotation = 0;
    if (i === 0) { const m = machoP(t); if (m) { s.visible = true; s.position.copy(m.p); s.userData.yaw = m.yaw;
        if (m.pose) { s.userData.pose = m.pose; s.userData.flip = 1; setMap(s, POSE[m.pose]); setH(s, m.pose === 'emp' ? 3.3 : 3.5); } else setH(s, e.h);
        if (m.walk) { s.position.y = 0.05 * Math.abs(Math.sin(t * (m.pose === 'huy' ? 9 : 5))); s.material.rotation = 0.018 * Math.sin(t * (m.pose === 'huy' ? 9 : 5)); }
        if (m.pose === 'barr') s.material.rotation = 0.03 * Math.sin(t * 7); return; } }
    if (!c) return; s.visible = true; const sp = c.run ? 1.6 : 1; s.position.set(c.p.x + e.ox * sp, 0, c.p.z + e.oz * sp); s.userData.yaw = c.yaw + (c.walk ? 0 : 0.4 * Math.sin(e.ph));
    setH(s, e.h); const f = c.run ? 9 : 5; if (c.walk) { s.position.y = 0.04 * Math.abs(Math.sin(t * f + e.ph)); s.material.rotation = 0.015 * Math.sin(t * f + e.ph); } });
  if (t >= 21.62 && t < 30.82 && c) HERD[0].s.visible = !!machoP(t);
  // polvo bajo las patas
  DUST.forEach(d => { d.visible = false; });
  const walkers = HERD.filter(e => e.s.visible && (c?.walk || e.s.userData.pose === 'huy' || e.s.userData.pose === 'emp'));
  walkers.forEach((e, j) => { for (let k = 0; k < 5; k++) { const d = DUST[j * 5 + k]; if (!d) return; const u = ((t * 0.9 + k / 5 + j * 0.13) % 1); d.visible = true;
    d.position.set(e.s.position.x + Math.sin(k * 2.1 + j) * 0.9, 0.2 + u * 0.9, e.s.position.z + Math.cos(k * 1.7) * 0.6); d.scale.setScalar(0.8 + 1.6 * u); d.material.opacity = 0.45 * Math.sin(Math.PI * u);
    d.material.color.set(night ? '#7a6a70' : '#c89a70'); } });
  // la cerca, las colmenas y el alambre
  const push = t >= B.empuja && t < B.gigante ? 0.45 * (0.6 + 0.4 * Math.sin((t - B.empuja) * 5)) * smooth(at(t, B.empuja, B.empuja + 0.3)) : 0; wire(push);
  HIVES.forEach((h, i) => { let y = h.y, rot = 0, x = h.x; if (i === 2 && t < 2.6) { y = lerp(0.35, h.y, smooth(at(t, 0.4, 2.6))); }
    const shakeK = t >= B.empuja && t < B.porque ? (i === 1 ? 1 : i < 3 ? 0.4 : 0) * (t < B.gigante ? 1 : Math.max(0, 1 - (t - B.gigante) / 2)) : 0;
    if (i === 1) x = FX + push * 0.8; rot = shakeK * 0.12 * Math.sin(t * 31 + i); h.s.position.set(x, y + shakeK * 0.03 * Math.sin(t * 43), h.z); h.s.material.rotation = rot; h.s.visible = true; });
  // linterna, luna, miel
  lamp.visible = night; lampG.visible = night && lamp.visible; lampG.position.set(lamp.position.x, 0.3, lamp.position.z); lampG.scale.setScalar(1.4 * (0.92 + 0.08 * Math.sin(t * 9)));
  lampL.position.set(lamp.position.x, 0.6, lamp.position.z); lampL.intensity = night ? 4 : 0;
  moonG.visible = night; if (night) moonG.position.copy(camera.position).add(V(-0.5, 0.75, -0.45).normalize().multiplyScalar(-1).multiply(V(1, -1, 1)).multiplyScalar(60));
  moonG.visible = false;
  honey.visible = comb.visible = t >= B.miel;
  // abejas
  bees.visible = false; cloud.visible = false; bigBee.visible = false; hiveG.visible = false;
  const hv = V(FX + 0.15, WIREY - 0.4, -1.45);
  if (t >= B.cajas && t < B.porque) swarm(hv, 8, 0.4, t);
  if (t >= B.colmenas && t < B.terror) { const k = smooth(at(t, B.colmenas, B.colmenas + 1.2)); swarm(hv.clone().add(V(0, 0.2, 0)), Math.floor(30 + 130 * k), 0.5 + 1.1 * k, t, 1.4);
    cloud.visible = true; cloud.position.copy(hv).add(V(0.1, 0.45 * k, 0)); setH(cloud, 0.5 + 1.1 * k); cloud.material.opacity = 0.75 * k; hiveG.visible = true; hiveG.position.copy(hv); hiveG.scale.setScalar(2.4 * (0.9 + 0.1 * Math.sin(t * 13))); }
  if (t >= B.terror && t < B.hoy) { swarm(V(-11.6, 2.4, -5), t < B.picadura ? 140 : 70, t < B.picadura ? 1.5 : 0.9, t, 1.6); }
  if (t >= B.picadura && t < B.hoy) { bigBee.visible = true; const u = at(t, B.picadura, 37.4); bigBee.position.set(lerp(-10.2, -11.35, smooth(u)) + 0.05 * Math.sin(t * 30), lerp(2.2, 1.3, smooth(u)) + 0.04 * Math.sin(t * 41), -4.85); setH(bigBee, 0.42); }
  if (t >= B.miel) swarm(V(1.3, 1.6, 4.0), 18, 0.6, t, 0.8);
  MOTES.pts.visible = !night; FIREF.pts.visible = night; const cf = camera.position.clone().add(camera.getWorldDirection(V(0, 0, 0)).multiplyScalar(4)); MOTES.upd(cf, t, 0.3); FIREF.upd(cf, t, 0.2);

  // ---- personas ----
  PP.forEach(hide);
  if (t < B.para) { put(P.gran, -2.55, 1.5); pose(P.gran, {face: 'smirk', reach: t < 2.6 ? [-3.35, lerp(0.75, 1.05, at(t, 0.4, 2.6)), 1.45] : [-3.35, 1.25, 1.5], lean: -3}); }
  if (t >= B.vecinos && t < B.esa) { put(P.v1, -4.75, -4.3); pose(P.v1, {face: 'happy', bob: 12 * Math.abs(Math.sin(t * 9)), tilt: 6, reach: t > 15.1 && t < 16.4 ? [-3.45, 1.1, -4.4] : undefined});
    put(P.v2, -3.95, -3.5); pose(P.v2, {face: t < 15.0 ? 'smirk' : 'happy', bob: 10 * Math.abs(Math.sin(t * 9 + 1)), tilt: -5}, ['panuelo']); }
  if (t >= B.grande && t < B.empuja) { put(P.gran, -2.25, -0.75); pose(P.gran, {face: t < 22.7 ? 'tired' : 'shock', blink: t > 22.1 && t < 22.22}); }
  if (t >= B.empuja && t < B.gigante) { put(P.gran, -1.9, 0.45); pose(P.gran, {face: 'shock', lean: 2 * Math.sin(t * 30)}); }
  if (t >= B.gigante && t < B.porque) { put(P.gran, -2.35, -0.85); pose(P.gran, {face: 'tired'}, ['espalda']); }
  if (t >= B.porque && t < B.colmenas) { put(P.gran, -2.35, -0.85); pose(P.gran, {face: 'smirk', tilt: 6}); }
  if (t >= B.miel) { put(P.gran, 0.45, 4.1); pose(P.gran, {face: 'happy', reach: [0.95, 1.05, 4.0], bob: 8 * Math.abs(Math.sin(t * 6))});
    honey.position.set(0.98, 0.92, 3.95); comb.position.set(1.8, 0.0, 4.2); put(P.v1, 2.4, 5.4); pose(P.v1, {face: 'shock', tilt: 5}); }
  views();
}

// ---------- cámara ----------
const arc = (c, r, th, y) => { camera.position.set(c[0] + r * Math.sin(th), y, c[2] + r * Math.cos(th)); camera.lookAt(...c); };
const look = (a, b, la, lb) => k => { camera.position.set(...mix(a, b, smooth(k))); camera.lookAt(...mix(la, lb || la, smooth(k))); };
const shot = (from, to, env, cam, focus, zoom = {start: 0.92, creep: 0.08}, sb = 20) => ({from, to, zoom, focusOn: () => focus(),
  camera(t, k) { NOW = t; CUR.env = env; CUR.sb = sb; const f = focus(); CUR.fc = [f[0], 0, f[2]]; cam(k, t); story(t); }});
const shake = a => { camera.position.x += a * Math.sin(NOW * 47); camera.position.y += a * Math.sin(NOW * 61); };
const faceOf = p => [p.m.position.x, FIG(p.h) * 0.47, p.m.position.z];
const mid = s => [s.position.x, s.userData.h * 0.55, s.position.z];
const herdMid = () => { const c = herdC(NOW); return c ? [c.p.x, 1.4, c.p.z] : [-12, 1.4, -6]; };

const WORDS = `De|0 noche,|0.18 un|0.74 granjero|0.86 cuelga|1.22 cajas|1.54 de|1.96 madera|2.12 en|2.44 un|2.58 alambre…|2.72 justo|3.44 en|3.74 el|3.98 camino|4.06 de|4.32 una|4.52 manada|4.68 de|5.04 elefantes.|5.16 ¿Para|6.08 qué?|6.26
En|6.86 su|7.06 pueblo,|7.18 los|7.4 elefantes|7.72 arrasan|8.1 las|8.64 cosechas|8.74 cada|9.04 temporada.|9.36 Un|10.3 solo|10.46 elefante|10.62 se|10.96 come|11.12 en|11.34 una|11.48 noche|11.64 lo|11.86 que|12.0 una|12.12 familia|12.32 siembra|12.7 en|13.1 meses.|13.2
Los|14.0 vecinos|14.12 se|14.36 burlan:|14.52 «¿Unas|15.1 cajitas|15.34 contra|15.78 animales|16.04 de|16.3 seis|16.56 toneladas?».|16.8 Esa|17.88 noche|18.14 llega|18.32 la|18.88 manada.|19.08 Destroza|19.9 el|20.32 maizal|20.42 de|20.74 al|20.84 lado…|20.9
y|21.1 el|21.62 más|21.74 grande|21.92 camina|22.24 directo|22.7 hacia|23.24 su|23.38 cerca.|23.56 Empuja|24.22 el|24.58 alambre.|24.68 Las|25.32 cajas|25.46 se|25.68 sacuden…|25.8 y|26.08 el|26.7 gigante|26.8 se|27.26 da|27.5 media|27.64 vuelta|28.04 y|28.38 huye.|28.7
Toda|28.94 la|29.64 manada|29.7 lo|29.92 sigue.|30.02 ¿Por|30.82 qué?|31.02 Porque|31.52 esas|31.78 cajas|32.02 son|32.46 colmenas.|32.84 Y|33.48 los|33.9 elefantes|34.0 le|34.34 tienen|34.52 terror|34.7 a|35.16 las|35.36 abejas:|35.5
una|36.24 picadura|36.36 dentro|36.72 de|36.9 la|37.06 trompa|37.14 duele|37.4 muchísimo.|37.68 Hoy,|38.8 muchas|38.94 granjas|39.26 en|39.58 África|39.72 y|40.0 Asia|40.12 se|40.26 protegen|40.42 con|40.76 cercas|40.92 de|41.24 abejas…|41.32 y|41.62 encima,|42.04 cosechan|42.36 miel.|43.22`
  .split(/\s+/).map(s => { const [w, a] = s.split('|'); return [w, +a]; });
const CAPS = []; { let cur = [], end = B.end;
  const flush = (nextT) => { if (!cur.length) return; CAPS.push([cur[0][1], Math.min(nextT, cur[cur.length - 1][1] + 1.1), cur.map(w => w[0]).join(' ')]); cur = []; };
  WORDS.forEach(([w, a], i) => { const txt = cur.map(c => c[0]).concat(w).join(' '); if (cur.length && txt.length > 16) flush(a); cur.push([w, a]); if (/[.?…»:,]$/.test(w) && txt.length > 9) flush(WORDS[i + 1] ? WORDS[i + 1][1] : end); });
  flush(end); }

L.play({
  seconds: 44.0, fade: 0, captions: CAPS,
  shots: [
    // de noche, un granjero cuelga cajas de madera en un alambre
    shot(0, B.camino, 'noche', look([-4.95, 1.42, 2.35], [-4.75, 1.4, 2.05], [-2.9, 1.25, 1.45]), () => faceOf(P.gran), {start: 0.95, creep: 0.1}, 12),
    // …justo en el camino de una manada de elefantes (la grúa sube y aparece la manada)
    shot(B.camino, B.para, 'noche', k => { camera.position.set(...mix([-4.75, 1.45, 2.05], [0.5, 9.5, 8.5], smooth(k))); camera.lookAt(...mix([-3, 1.2, 1.4], herdMid(), smooth(c01(k * 1.3)))); }, herdMid, {start: 0.92, creep: 0.05}, 26),
    // ¿para qué?
    shot(B.para, B.pueblo, 'noche', look([-4.9, 1.0, 1.75], [-4.6, 0.98, 1.62], [-3.4, 0.95, 1.45]), () => [-3.4, 1.0, 1.45], {start: 1.0, creep: 0.12}, 10),
    // en su pueblo los elefantes arrasan las cosechas cada temporada (vuelta al pueblo, de día)
    shot(B.pueblo, B.solo, 'dia', k => arc([-6, 0, -5], 24, 3.75 - 0.6 * smooth(k), 13 - 2 * k), () => [-8, 0, -8], {start: 0.92, creep: 0.04}, 30),
    // un solo elefante se come en una noche lo que una familia siembra en meses
    shot(B.solo, B.vecinos, 'atardecer', look([-13.6, 1.6, -9.0], [-9.8, 1.7, -9.2], [-11.2, 1.7, -14], [-10.6, 1.7, -14]), () => mid(HERD[0].s), {start: 0.95, creep: 0.05}, 16),
    // los vecinos se burlan
    shot(B.vecinos, B.esa, 'dia', look([-4.3, 1.5, -10.2], [-4.4, 1.45, -9.4], [-4.4, 1.2, -3.6]), () => faceOf(P.v1), {start: 0.95, creep: 0.08, punches: [[15.34, 0.06, 0.3]]}, 14),
    // esa noche llega la manada
    shot(B.esa, B.destroza, 'noche', k => { camera.position.set(-11.4, 0.6, -6.4); camera.lookAt(...herdMid()); shake(0.01); }, herdMid, {start: 0.92, creep: 0.08}, 20),
    // destroza el maizal de al lado
    shot(B.destroza, B.grande, 'noche', look([-3.8, 2.4, -9.6], [-4.4, 2.2, -8.2], [-11, 1.0, -3], [-10.5, 1.0, -0.8]), herdMid, {start: 0.92, creep: 0.06}, 20),
    // y el más grande camina directo hacia su cerca (por detrás del elefante)
    shot(B.grande, B.empuja, 'noche', k => { const m = HERD[0].s.position; camera.position.set(m.x - 4.2, 2.9, m.z - 0.4); camera.lookAt(-2.4, 1.3, -1.2); }, () => faceOf(P.gran), {start: 0.92, creep: 0.06}, 14),
    // empuja el alambre (de frente, desde el maizal)
    shot(B.empuja, B.cajas, 'noche', k => { camera.position.set(...mix([-0.2, 1.45, -1.9], [-0.5, 1.5, -1.8], smooth(k))); camera.lookAt(-5.0, 1.9, -1.2); shake(0.03); }, () => [-5, 1.6, -1.45], {start: 0.92, creep: 0.08, punches: [[24.22, 0.08, 0.3]]}, 14),
    // las cajas se sacuden
    shot(B.cajas, B.gigante, 'noche', look([-2.15, 1.0, -0.85], [-2.3, 0.98, -1.0], [-3.4, 0.95, -1.45]), () => [-3.4, 0.95, -1.45], {start: 1.0, creep: 0.12}, 10),
    // el gigante se da media vuelta y huye (el granjero de espaldas)
    shot(B.gigante, B.toda, 'noche', look([-0.4, 1.5, -0.4], [-0.6, 1.55, -0.5], [-8, 1.4, -3]), () => mid(HERD[0].s), {start: 0.92, creep: 0.06}, 18),
    // toda la manada lo sigue (la grúa sube)
    shot(B.toda, B.porque, 'noche', k => { camera.position.set(...mix([-0.8, 2, -0.2], [2.5, 11, 6.5], smooth(k))); camera.lookAt(...herdMid()); }, herdMid, {start: 0.92, creep: 0.04}, 28),
    // ¿por qué?
    shot(B.porque, B.colmenas, 'noche', look([-0.5, 1.5, -0.7], [-0.7, 1.5, -0.75], [-2.35, 1.5, -0.85]), () => faceOf(P.gran), {start: 1.0, creep: 0.12}, 10),
    // porque esas cajas son colmenas (vuelta alrededor de la colmena)
    shot(B.colmenas, B.terror, 'noche', k => { const th = 1.1 + 1.0 * smooth(k); camera.position.set(-3.4 + 1.9 * Math.sin(th), 1.25, -1.45 + 1.9 * Math.cos(th)); camera.lookAt(-3.35, 1.05, -1.45); }, () => [-3.4, 1.0, -1.45], {start: 0.95, creep: 0.05}, 10),
    // y los elefantes le tienen terror a las abejas
    shot(B.terror, B.picadura, 'noche', look([-5.6, 2.0, -4.6], [-6.4, 2.1, -4.7], [-12, 2.2, -5]), () => [-12, 2, -5], {start: 0.95, creep: 0.06, punches: [[34.7, 0.08, 0.3]]}, 14),
    // una picadura dentro de la trompa duele muchísimo
    shot(B.picadura, B.hoy, 'noche', look([-8.9, 1.55, -4.85], [-9.2, 1.5, -4.85], [-11.4, 1.5, -4.9]), () => [-11.3, 1.4, -4.9], {start: 1.0, creep: 0.1, punches: [[37.4, 0.1, 0.3]]}, 10),
    // hoy muchas granjas se protegen con cercas de abejas (vuelta al amanecer)
    shot(B.hoy, B.miel, 'amanecer', k => arc([-3, 0, -1], 19, 0.9 + 0.8 * smooth(k), 12), () => [-3, 0, -1], {start: 0.92, creep: 0.04}, 26),
    // …y encima, cosechan miel
    shot(B.miel, B.end, 'amanecer', look([0.6, 1.45, 1.3], [0.7, 1.45, 1.8], [0.9, 1.3, 4.6]), () => faceOf(P.gran), {start: 0.95, creep: 0.08}, 12),
  ],
  world(t) {},
});
