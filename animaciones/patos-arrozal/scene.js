// «Patos en el arrozal» · 9:16. Voz: voz.wav · música y efectos: sfx.wav (sfx.py) · tiempos: tiempos.json.
// Historia real: el método arroz-pato de Takao Furuno (Japón): los patos comen insectos y maleza y remueven el agua, sin veneno.
// Método: gancho con una acción rara, un giro cada pocos segundos, la respuesta al final.
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#9fc4e8', fog: '#eadcc8', fogDensity: 0.006, exposure: 1.15, focus: 6, blur: 5, bloom: [0.75, 0.55, 0.75], seed: 3030});
const {THREE, scene, camera, rnd, tex, add, INK, at, mix, smooth} = L;
camera.position.set(0, 8, 20);
const J = await (await fetch('/scene/tiempos.json')).json(), B = J.B;
const C = c => new THREE.Color(c), V = (x, y, z) => new THREE.Vector3(x, y, z);
const c01 = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k;
const loader = new THREE.TextureLoader();
const img = (f, rep) => new Promise(ok => loader.load('/scene/img/' + f, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } ok(t); }));

const ONE = ['arroz-planta', 'arroz-espigas', 'arroz-seco', 'maleza', 'chinche', 'langosta', 'nube-insectos', 'bambu', 'cerezo', 'pino-japones', 'espantapajaros', 'cerca-bambu',
  'bol-arroz', 'cesta', 'saco-arroz', 'canal-compuerta', 'linterna-papel', 'caracol', 'tractor-viejo'];
const T = Object.fromEntries(await Promise.all(ONE.map(async n => [n, await img(n + '.png')])));
const MV = ['pato', 'pato-nadando', 'pato-comiendo', 'patito', 'carreta', 'casa-japonesa', 'granero', 'casa-vecino', 'camioneta'];
const VIEWS = Object.fromEntries(await Promise.all(MV.map(async n => [n, await Promise.all(['000', '045', '090', '135', '180'].map(a => img(`${n}-${a}.png`)))])));
const TX = Object.fromEntries(await Promise.all(['tex-pasto-verde', 'tex-barro', 'tex-camino-tierra', 'tex-campo-seco-agrietado', 'tex-agua-arrozal'].map(async n => [n, await img(n + '.jpg', [1, 1])])));
const PANC = {}; const PAN = Object.fromEntries(await Promise.all(['cielo-dia', 'cielo-amanecer', 'cielo-atardecer', 'cielo-nublado-plaga'].map(async n => [n, await img(n + '.jpg')])));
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
function veh(key, x, z, h, yaw, opts = {}) { const s = spr('cerezo', x, z, h, opts); setMap(s, VIEWS[key][0]); s.userData.key = key; s.userData.yaw = yaw; MVS.push(s); return s; }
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

// ---------- el valle: arrozales con calles de agua entre las filas ----------
const sky = add(new THREE.CylinderGeometry(70, 70, 140, 96, 1, true), new THREE.MeshBasicMaterial({map: PAN['cielo-dia'], side: THREE.BackSide, fog: false}), [0, 62, 0], [0, 0, 0], false);
const rep = (t, a, b) => { t = t.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(a, b); t.needsUpdate = true; return t; };
const ground = add(new THREE.PlaneGeometry(220, 220, 1, 1), new THREE.MeshLambertMaterial({map: rep(TX['tex-pasto-verde'], 34, 34)}), [0, 0, 0], [-Math.PI / 2, 0, 0], true); ground.receiveShadow = true;
const road = (x0, x1, z0, z1) => { const m = add(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshLambertMaterial({map: rep(TX['tex-camino-tierra'], (x1 - x0) / 3, (z1 - z0) / 3)}), [(x0 + x1) / 2, 0.012, (z0 + z1) / 2], [-Math.PI / 2, 0, 0], true); m.receiveShadow = true; return m; };
road(-40, 40, 3.4, 6.6); road(-9.1, -6.9, -8, 3.4); road(6.9, 9.1, -8, 3.4); road(-40, 40, -8.3, -5.9);
const PAD = [];
function paddy(name, x0, x1, z0, z1, ducks, gap, hero) {
  const w = x1 - x0, d = z1 - z0, mat = new THREE.MeshLambertMaterial({map: rep(TX['tex-barro'], w / 3, d / 3), color: '#ffffff'});
  const wmat = new THREE.MeshLambertMaterial({map: rep(TX['tex-agua-arrozal'], w / 4, d / 4), color: '#8fd0f0', emissive: '#16384c', transparent: true, opacity: 0.72}), wm = add(new THREE.PlaneGeometry(w, d), wmat, [(x0 + x1) / 2, 0.075, (z0 + z1) / 2], [-Math.PI / 2, 0, 0], false);
  const m = add(new THREE.PlaneGeometry(w, d), mat, [(x0 + x1) / 2, 0.05, (z0 + z1) / 2], [-Math.PI / 2, 0, 0], true); m.receiveShadow = true;
  const bm = new THREE.MeshLambertMaterial({map: rep(TX['tex-barro'], 6, 1)});
  [[(x0 + x1) / 2, z0, w + 0.3, 0.3], [(x0 + x1) / 2, z1, w + 0.3, 0.3], [x0, (z0 + z1) / 2, 0.3, d], [x1, (z0 + z1) / 2, 0.3, d]].forEach(([x, z, a, b]) => { const e = add(new THREE.BoxGeometry(a, 0.22, b), bm, [x, 0.08, z], [0, 0, 0], true); e.castShadow = true; });
  const p = {wm: wmat.map, wmesh: wm, mud: mat.map, dm: rep(TX['tex-campo-seco-agrietado'], w / 4, d / 4), name, x0, x1, z0, z1, mat, rice: [], weeds: [], bugs: [], lanes: [], dry: Infinity, hero: !!hero, ducks: []};
  const rows = Math.floor(d / gap), sp = hero ? 0.55 : 0.8;
  for (let j = 0; j < rows; j++) { const z = z0 + 0.5 + j * gap; p.lanes.push(z + gap / 2);
    for (let x = x0 + 0.5; x < x1 - 0.4; x += sp) { const s = spr('arroz-planta', x + (rnd() - 0.5) * 0.12, z, 0.72 + rnd() * 0.12, {flip: rnd() < 0.5, y: 0.05, tint: '#a6ae96'}); s.userData.h0 = s.userData.h; p.rice.push(s); } }
  for (let i = 0; i < (hero ? 22 : 26); i++) { const l = p.lanes[i % p.lanes.length] + (rnd() - 0.5) * 0.3, s = spr('maleza', lerp(x0 + 0.6, x1 - 0.6, rnd()), l, 0.34 + rnd() * 0.18, {flip: rnd() < 0.5, y: 0.05, tint: '#b0b8a0'}); p.weeds.push(s); }
  for (let i = 0; i < 18; i++) { const l = p.lanes[i % p.lanes.length], k = i % 2 ? 'chinche' : 'langosta', s = spr(k, lerp(x0 + 0.6, x1 - 0.6, rnd()), l, 0.16, {y: 0.4, at: 0.3}); p.bugs.push({s, x: s.position.x, z: l, ph: rnd() * 9, y0: 0.35 + rnd() * 0.3}); }
  ducks.forEach(([nper, lanesOf]) => lanesOf.forEach(li => { for (let q = 0; q < nper; q++) { const v = veh('pato', 0, 0, 0.48, 0); v.userData.lane = p.lanes[li]; v.userData.q = q; v.userData.n = nper; v.userData.pad = p; v.userData.ph = rnd() * 6.28; v.userData.sp = 0.5 + rnd() * 0.3; v.userData.rel = rnd() * 2.2; p.ducks.push(v); } }));
  PAD.push(p); return p;
}
const HP = paddy('hero', -7, 7, -6, 3, [[8, [0, 1, 2, 3, 4, 5, 6, 7, 8]]], 1.0, true);
const N1 = paddy('n1', -23, -9.4, -6, 3, [[3, [1, 3, 5, 7]]], 1.0);
const N2 = paddy('n2', 9.4, 23, -6, 3, [[3, [0, 2, 4, 6, 8]]], 1.0);
const P3 = paddy('p3', -23, -1.4, -19, -8.6, [[3, [0, 2, 4, 6, 8]]], 1.0);
const P4 = paddy('p4', 1.4, 23, -19, -8.6, [[3, [1, 3, 5, 7, 9]]], 1.0);
// casas, árboles y objetos del valle
veh('casa-japonesa', -11, 10.5, 3.4, 0); veh('granero', 12, 11, 3.6, 0); veh('casa-vecino', -24, 9, 3.2, 0.2); veh('casa-vecino', 25, 9, 3.2, -0.2);
const TRUCK = veh('camioneta', 3.5, 8.6, 1.3, Math.PI / 2), CART = veh('carreta', -6.2, 4.7, 1.5, Math.PI / 2);
spr('espantapajaros', 11.5, -2, 1.9); spr('espantapajaros', -15.5, -3, 1.9); spr('canal-compuerta', 0, -7.3, 1.2); spr('tractor-viejo', 14, 5.5, 1.6, {flip: true});
spr('saco-arroz', -2.6, 5.0, 0.6); spr('saco-arroz', -3.2, 5.3, 0.55, {flip: true}); spr('cesta', -5.2, 5.2, 0.55);
for (let x = -30; x <= 30; x += 3.4) { if (Math.abs(x) > 26) { spr('cerca-bambu', x, 3.6, 0.85, {flip: rnd() < 0.5}); } }
for (let i = 0; i < 16; i++) { const x = -34 + i * 4.6 + rnd() * 2; spr(i % 3 === 0 ? 'cerezo' : 'pino-japones', x, -23 - rnd() * 6, 4.4 + rnd() * 2.2, {flip: rnd() < 0.5}); }
for (let i = 0; i < 9; i++) { spr('bambu', -29 + rnd() * 3, -14 + i * 3.2, 3.6 + rnd() * 1.6); spr('bambu', 29 - rnd() * 3, -14 + i * 3.2, 3.6 + rnd() * 1.6); }
[[-16, 6.0], [-8.6, 6.0], [7.6, 6.2], [17, 6.2]].forEach(([x, z]) => spr('linterna-papel', x, z, 1.1, {glow: true}));
[[-12.6, 5.3], [8.4, -7.6]].forEach(([x, z]) => spr('cerezo', x, z, 3.2));
// patito y patos extra (cría junto al granjero)
const KIDS = [0, 1, 2, 3].map(i => veh('patito', 0, 0, 0.26, 0));
// la cuadrilla de insectos que llega con la plaga
const SWARM = Array.from({length: 70}, (_, i) => { const s = spr(i % 2 ? 'chinche' : 'langosta', 0, 0, 0.2, {y: 1, at: 0.3}); return {s, a: rnd() * 6.28, r: 2 + rnd() * 14, ph: rnd() * 9}; });
const CLOUDS = Array.from({length: 8}, (_, i) => { const s = spr('nube-insectos', 0, 0, 5, {mid: true, at: 0.05}); s.material.transparent = true; s.material.depthWrite = false; return {s, ph: i / 8, z: -20 + rnd() * 10}; });
// el pato protagonista (cuando la cámara se acerca) y las ondas del agua
const BOL = spr('bol-arroz', 0, 0, 0.4, {mid: true}); BOL.visible = false;
const STAR = veh('pato-comiendo', 2.2, -1.0, 0.6, Math.PI / 2), STAR2 = veh('pato-nadando', 2.2, -1.0, 0.45, Math.PI / 2);
const ringT = tex(128, 128, (g, w, h) => { g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 5; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 8, 0, 7); g.stroke(); });
const RINGS = Array.from({length: 14}, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({map: ringT, transparent: true, depthWrite: false, opacity: 0, fog: false})); m.rotation.x = -Math.PI / 2; scene.add(m); return m; });
const MOTES = (() => { const g = new THREE.BufferGeometry(), n = 220, p = new Float32Array(n * 3), seed = Array.from({length: n}, () => [rnd(), rnd(), rnd()]); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({color: '#fff6c8', size: 0.05, transparent: true, opacity: 0.85, depthWrite: false, map: puffT, toneMapped: false, blending: THREE.AdditiveBlending})); pts.layers.set(L.AIR); pts.frustumCulled = false; scene.add(pts);
  return {pts, upd(c, t) { for (let i = 0; i < n; i++) { const [a, b, cc] = seed[i], u = ((cc * 8 + t * 0.3) % 8 + 8) % 8; p[i * 3] = c.x + (a - 0.5) * 12 + Math.sin(t * 0.7 + i) * 0.3; p[i * 3 + 2] = c.z + (b - 0.5) * 12; p[i * 3 + 1] = c.y - 2 + u; } g.attributes.position.needsUpdate = true; }}; })();
// niebla de veneno (fumigan los vecinos)
const MIST = (() => { const g = new THREE.BufferGeometry(), n = 160, p = new Float32Array(n * 3), seed = Array.from({length: n}, () => [rnd(), rnd(), rnd()]); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({color: '#d4e86a', size: 0.55, transparent: true, opacity: 0.5, depthWrite: false, map: puffT})); pts.layers.set(L.AIR); pts.frustumCulled = false; scene.add(pts);
  return {pts, upd(o, t) { for (let i = 0; i < n; i++) { const [a, b, cc] = seed[i], u = ((cc + t * 0.35) % 1 + 1) % 1; p[i * 3] = o[0] - u * 4.5 + (a - 0.5) * 1.2; p[i * 3 + 2] = o[2] + 0.9 + u * 0.8 + (b - 0.5) * 3 * u; p[i * 3 + 1] = o[1] + 0.2 - u * 0.5 + (a - 0.5) * u; } g.attributes.position.needsUpdate = true; }}; })();

// ---------- luz ----------
const hemi = new THREE.HemisphereLight('#fff6e6', '#6a5a44', 1.05); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d0', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 160; scene.add(sun, sun.target);
const ENV = {
  amanecer: {pan: 'cielo-amanecer', sun: '#ffc890', si: 2.8, dir: [-0.8, 0.45, 0.3], sky: '#ffe2c0', gnd: '#7a6a40', hi: 1.15, fog: '#f4d4b4', fd: 0.006, tint: '#fff0e0'},
  dia: {pan: 'cielo-dia', sun: '#fff2d8', si: 2.9, dir: [0.5, 0.8, 0.4], sky: '#eef4ff', gnd: '#6a7a4a', hi: 1.15, fog: '#dce8f0', fd: 0.006, tint: '#ffffff'},
  plaga: {pan: 'cielo-nublado-plaga', sun: '#ffd890', si: 1.9, dir: [0.4, 0.5, -0.6], sky: '#d8d0a8', gnd: '#6a5a30', hi: 1.1, fog: '#b8a878', fd: 0.012, tint: '#f2e4c0'},
  atardecer: {pan: 'cielo-atardecer', sun: '#ffb070', si: 2.8, dir: [-0.8, 0.35, 0.3], sky: '#ffd8b0', gnd: '#7a5a30', hi: 1.1, fog: '#f0c098', fd: 0.007, tint: '#fff0dd'},
};
const CUR = {env: 'amanecer', sb: 20, fc: [0, 0, 0]}; var NOW = 0;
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
  gran: {...mk({seed: 11, hair: '#3a2416', top: '#3a7ac0', topShade: '#2a5a90', face: 'smirk'}, 1.76), hairB: '#3a2416'},
  v1: mk({seed: 41, hair: '#1a120c', top: '#c8402e', topShade: '#9a2e20', face: 'happy'}, 1.7),
  v3: {...mk({seed: 47, hair: '#6a4020', top: '#6a8a4a', topShade: '#4a6a30', face: 'tired'}, 1.7), hairB: '#6a4020'},
  v2: {...mk({seed: 43, hair: '#5a3a20', top: '#e2b23a', topShade: '#b88a20', face: 'happy'}, 1.64), wrap: '#3a9a6a'},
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

// ---------- lugares fijos ----------
const F = [-4.2, 4.3];            // el granjero, en el camino junto a su arrozal
const NB1 = [8.1, 2.4], NB2 = [7.5, 3.3];
const SPR1 = [-12.4, 3.5];        // el vecino que fumiga
const DRYT = {n1: B.secan, p3: B.secan + 0.75, p4: B.secan + 1.5, n2: B.secan + 2.2};
PAD.forEach(p => { p.dry = DRYT[p.name] ?? Infinity; });
const dryK = (p, t) => c01((t - p.dry) / 1.4);

// ---------- la historia ----------
function story(t) {
  light();
  const plague = t >= B.verano && t < B.hoy;
  // arrozales: verdes, secos o (al final) con espigas
  PAD.forEach(p => { const d = dryK(p, t), back = p.dry < Infinity && t >= B.hoy, ripe = t >= B.hoy;
    const dry = d > 0.5 && !back; p.mat.map = dry ? p.dm : p.mud; p.wmesh.visible = !dry; p.wm.offset.set(t * 0.012, t * 0.007);
    const grow = p.hero ? 1 + 0.4 * smooth(at(t, B.nadar, B.sinveneno)) : 1, want = dry ? T['arroz-seco'] : (ripe || (p.hero && t >= B.sinveneno)) ? T['arroz-espigas'] : T['arroz-planta'];
    const tn = dry ? '#e6bc66' : '#a6ae96'; p.rice.forEach((s, i) => { if (s.material.map !== want) setMap(s, want); if (s.material.userData.tn !== tn) { s.material.userData.tn = tn; s.material.userData.base.set(tn); } setH(s, s.userData.h0 * grow * (dry ? 0.8 : 1)); s.material.rotation = (p.hero && t > B.nadar && t < B.sinveneno ? 0.09 : 0.03) * Math.sin(t * 2.1 + i * 0.7 + p.x0); });
    p.weeds.forEach((s, i) => { const gone = p.hero ? c01(1.1 - at(t, 4, 21.5 + (i % 5) * 0.2) * 1.1) : (t >= B.hoy ? 0 : 1); s.visible = gone > 0.02 && !(dry && i % 2); setH(s, 0.4 * gone + 0.05); });
    p.bugs.forEach((b, i) => { const vis = (p.hero ? (t < B.comen + 1.5 - i * 0.12 && t > B.valle - 0.5 && i < 14) : (t >= B.valle && t < B.hoy && !dry)) || (plague && !p.hero && !dry && i < 8); b.s.visible = vis; if (!vis) return;
      b.s.position.set(b.x + 0.25 * Math.sin(t * 1.7 + b.ph), b.y0 + 0.08 * Math.sin(t * 6 + b.ph), b.z + 0.1 * Math.cos(t * 1.3 + b.ph)); b.s.material.rotation = 0.5 * Math.sin(t * 9 + b.ph); }); });
  // patos
  PAD.forEach(p => p.ducks.forEach((v, i) => { const u = v.userData, hero = p.hero, on = hero ? t < B.hoy + 0.01 || true : t >= B.hoy + (i % 7) * 0.1; v.visible = on && (!hero || t >= 0.1 + u.rel * 0.5);
    if (!v.visible) return; const sp = u.sp, ph = u.ph, span = (p.x1 - p.x0 - 1.6) / u.n, cx = p.x0 + 0.8 + span * (u.q + 0.5);
    const wx = cx + 0.8 * Math.sin(t * sp + ph), vx = 0.8 * sp * Math.cos(t * sp + ph);
    let x = wx, z = u.lane, y = 0.05 + 0.012 * Math.abs(Math.sin(t * 4 + ph));
    if (hero && t < 4) { const k = smooth(at(t, 0.15 + u.rel * 0.35, 2.4 + u.rel * 0.5)); x = lerp(CART.position.x + 0.4, wx, k); z = lerp(CART.position.z - 0.3, u.lane, k); y = 0.05 + (1 - k) * 0.5 * Math.abs(Math.sin(t * 9 + ph)) * (k < 0.98 ? 1 : 0); }
    v.position.set(x, y, z); v.userData.yaw = Math.atan2(vx, 0.001 + (hero && t < 4 ? -0.3 : 0)); }));
  KIDS.forEach((v, i) => { v.visible = t >= B.sinveneno - 0.1 && (t < B.hoy || t >= B.venden - 0.1); v.position.set(F[0] + 0.9 + i * 0.35, 0.02, F[1] - 0.9 - (i % 2) * 0.25); v.userData.yaw = Math.PI * 0.9 + 0.2 * i; });
  // el pato protagonista
  STAR.visible = t >= B.comen - 0.2 && t < B.nadar; STAR2.visible = t >= B.nadar - 0.2 && t < B.sinveneno;
  if (STAR.visible) { STAR.position.set(2.2, 0.05 + 0.02 * Math.abs(Math.sin(t * 7)), -1.0); STAR.userData.yaw = Math.PI / 2 + 0.5 * Math.sin(t * 1.2); setH(STAR, 0.62 + 0.04 * Math.sin(t * 7)); }
  if (STAR2.visible) { const x = 0.2 + 0.7 * (t - B.nadar); STAR2.position.set(x, 0.06, -1.0); STAR2.userData.yaw = Math.PI / 2; setH(STAR2, 0.5); }
  // ondas
  RINGS.forEach((r, i) => { const on = t >= B.nadar - 0.2 && t < B.sinveneno; r.visible = on; if (!on) return; const u = ((t * 0.6 + i / RINGS.length) % 1), c = i % 2 ? STAR2.position : { x: 0.2 + 0.7 * (t - B.nadar) - 1.3 * (i % 5 - 2) * 0.35, z: -1.0 };
    const px = i % 2 ? STAR2.position.x - 0.15 * (i % 5) : c.x, pz = i % 2 ? STAR2.position.z + 0.15 * (i % 3 - 1) : c.z; r.position.set(px, 0.075, pz); r.scale.setScalar(0.15 + u * 1.3); r.material.opacity = 0.7 * (1 - u); });
  // insectos de la plaga y nubes
  SWARM.forEach((m, i) => { const on = t >= B.verano && t < B.secan + 3.2; m.s.visible = on; if (!on) return; const u = at(t, B.verano, B.secan) * 14 - 7, a = m.a + t * 0.5 * (i % 2 ? 1 : -1);
    m.s.position.set(Math.sin(a) * m.r + u * 0.4, 1.2 + 4 * ((m.ph + t * 0.4) % 1) * (i % 3) / 2 + 0.6 * Math.sin(t * 5 + m.ph), -6 + Math.cos(a) * m.r * 0.7 - 6); m.s.material.rotation = 0.6 * Math.sin(t * 11 + m.ph); setH(m.s, 0.2 + 0.1 * (i % 3)); });
  CLOUDS.forEach((m, i) => { const on = t >= B.verano - 0.5 && t < B.secan + 3.5; m.s.visible = on; if (!on) return; const u = ((t - B.verano) * 0.12 + m.ph) % 1; m.s.position.set(lerp(-34, 34, u), 5 + 2.5 * Math.sin(i), m.z); setH(m.s, 5 + (i % 3)); m.s.material.opacity = Math.sin(Math.PI * c01(u)) * 0.85; });
  // fumigación
  const spray = t >= B.veneno - 0.4 && t < B.vecinos; MIST.pts.visible = spray; if (spray) MIST.upd([SPR1[0], 1.2, SPR1[1]], t);
  MOTES.pts.visible = CUR.env === 'dia' || CUR.env === 'amanecer' || CUR.env === 'atardecer'; { const cf = camera.position.clone().add(camera.getWorldDirection(V(0, 0, 0)).multiplyScalar(5)); MOTES.upd(cf, t); }
  // ---- personas ----
  PP.forEach(hide);
  const late = t >= B.sinveneno;
  if (t < B.valle || (t >= B.porque2 && t < B.comen) || late) { put(P.gran, F[0], F[1]); pose(P.gran, {face: late ? 'happy' : t < B.valle && t < B.porque1 ? 'smirk' : 'smirk', tilt: t >= B.porque2 && t < B.comen ? 7 : 3, bob: late ? 6 * Math.abs(Math.sin(t * 5)) : 2 * Math.abs(Math.sin(t * 3)), blink: (t > 1.6 && t < 1.72) || (t > B.porque2 + 0.3 && t < B.porque2 + 0.42)}, ['sombrero']); }
  if ((t >= B.laugh && t < B.porque1) || (t >= B.vecinos && t < B.verano)) { put(P.v1, NB1[0], NB1[1]); pose(P.v1, {face: t < B.porque1 ? 'happy' : 'angry', bob: t < B.porque1 ? 12 * Math.abs(Math.sin(t * 9)) : 3 * Math.abs(Math.sin(t * 5)), tilt: 6, reach: t > B.vecinos + 1.0 && t < B.cosecha ? [4, 0.4, 0.5] : undefined});
    put(P.v2, NB2[0], NB2[1]); pose(P.v2, {face: t < B.porque1 ? 'happy' : 'shock', bob: 10 * Math.abs(Math.sin(t * 9 + 1)), tilt: -5}, ['panuelo']); }
  if (t >= B.valle && t < B.vecinos) { put(P.v3, SPR1[0], SPR1[1]); pose(P.v3, {face: 'tired', reach: t >= B.veneno - 0.4 ? [SPR1[0] - 3, 0.9, SPR1[1] - 0.4] : undefined, bob: 2 * Math.abs(Math.sin(t * 4))}, ['espalda', 'sombrero']); }
  const cl = s => Math.hypot(s.position.x - camera.position.x, s.position.z - camera.position.z) < 0.95 && camera.position.y < 2.2;
  PAD.forEach(p => { p.rice.forEach(s => { s.visible = !cl(s); }); [...p.weeds, ...p.ducks, ...p.bugs.map(b => b.s)].forEach(s => { if (cl(s)) s.visible = false; }); });
  BOL.visible = t >= B.sinveneno && t < B.hoy; BOL.position.set(F[0] + 0.55, 0.5, F[1] - 0.3);
  views();
}

// ---------- cámara ----------
const arc = (c, r, th, y) => { camera.position.set(c[0] + r * Math.sin(th), y, c[2] + r * Math.cos(th)); camera.lookAt(c[0], c[3] ?? 0.4, c[2]); };
const look = (a, b, la, lb) => k => { camera.position.set(...mix(a, b, smooth(k))); camera.lookAt(...mix(la, lb || la, smooth(k))); };
const shot = (from, to, env, cam, focus, zoom = {start: 0.92, creep: 0.08}, sb = 20) => ({from, to, zoom, focusOn: () => focus(),
  camera(t, k) { NOW = t; CUR.env = env; CUR.sb = sb; const f = focus(); CUR.fc = [f[0], 0, f[2]]; cam(k, t); story(t); }});
const faceOf = p => [p.m.position.x, FIG(p.h) * 0.47, p.m.position.z];

// subtítulos desde tiempos.json
const WORDS = J.words;
const CAPS = []; { let cur = [], end = B.end;
  const flush = (nextT) => { if (!cur.length) return; CAPS.push([cur[0][1], Math.min(nextT, cur[cur.length - 1][1] + 1.1), cur.map(w => w[0]).join(' ')]); cur = []; };
  WORDS.forEach(([w, a], i) => { const txt = cur.map(c => c[0]).concat(w).join(' '); if (cur.length && txt.length > 16) flush(a); cur.push([w, a]); if (/[.?…»:,!]$/.test(w) && txt.length > 9) flush(WORDS[i + 1] ? WORDS[i + 1][1] : end); });
  flush(end); }

const S2x = () => 0.2 + 0.7 * (NOW - B.nadar);
const H0 = [F[0], FIG(1.76) * 0.47, F[1]];
L.play({
  seconds: 33.9, fade: 0, captions: CAPS,
  shots: [
    // un granjero suelta cientos de patos en su arrozal (salen de la carreta, nadan entre las filas)
    shot(0, B.laugh, 'amanecer', look([1.0, 1.0, 5.4], [-1.2, 1.2, 4.9], [-5.2, 0.5, 2.6], [-4.6, 0.7, 3.4]), () => faceOf(P.gran), {start: 0.95, creep: 0.1}, 14),
    // y todo el pueblo se ríe
    shot(B.laugh, B.porque1, 'amanecer', look([4.8, 1.5, 0.2], [5.0, 1.5, 0.8], [8.0, 1.3, 2.8]), () => faceOf(P.v1), {start: 1.0, creep: 0.12}, 10),
    // ¿para qué?
    shot(B.porque1, B.valle, 'amanecer', look([-3.7, 1.38, 2.5], [-3.75, 1.38, 2.8], [F[0], 1.32, F[1]]), () => faceOf(P.gran), {start: 1.0, creep: 0.12}, 10),
    // la maleza y los insectos se comían el arroz
    shot(B.valle, B.veneno, 'dia', look([-9.2, 0.75, 4.6], [-11.0, 0.8, 3.6], [-14, 0.45, 0], [-15, 0.45, -1.5]), () => [-14, 0.3, 0], {start: 0.95, creep: 0.06}, 14),
    // y todos lo fumigaban con veneno
    shot(B.veneno, B.vecinos, 'dia', look([-9.0, 1.7, 5.2], [-10.2, 1.9, 5.0], [-13.5, 1.0, 2], [-14.5, 1.0, 1.5]), () => [-13, 0.9, 2.5], {start: 0.95, creep: 0.06}, 16),
    // los vecinos le dicen que los patos se van a comer su cosecha
    shot(B.vecinos, B.cosecha, 'dia', look([5.4, 1.5, 0.5], [5.8, 1.5, 1.0], [8.0, 1.3, 2.8]), () => faceOf(P.v1), {start: 1.0, creep: 0.1}, 10),
    shot(B.cosecha, B.verano, 'dia', look([8.7, 1.2, 3.6], [6.4, 0.9, 2.2], [3, 0.4, -1], [2, 0.4, -1.5]), () => [3, 0.4, -1], {start: 0.95, creep: 0.06}, 14),
    // pero ese verano llega una plaga (grúa sube sobre el valle)
    shot(B.verano, B.secan, 'plaga', look([-3, 1.6, 6.5], [-2, 10, 14], [0, 2.5, -8], [0, 3, -9]), () => [0, 0, -6], {start: 0.92, creep: 0.04}, 30),
    // los arrozales del valle se secan, uno tras otro (vuelta alrededor del mundo)
    shot(B.secan, B.suyo, 'plaga', k => arc([0, 0, -5], 26, -0.9 + 1.8 * smooth(k), 10 - 2 * k), () => [0, 0, -5], {start: 0.92, creep: 0.04}, 34),
    // menos el suyo
    shot(B.suyo, B.verdes, 'plaga', look([0, 3, 9], [0, 5.5, 12.5], [0, 0.3, -3], [0, 0.3, -4]), () => [0, 0, -3], {start: 0.92, creep: 0.05}, 24),
    // sus plantas siguen verdes y fuertes
    shot(B.verdes, B.porque2, 'plaga', look([-7.5, 0.55, -2.0], [-7.4, 0.65, -1.4], [3, 0.45, -2.5]), () => [0, 0.4, -2], {start: 0.95, creep: 0.06}, 16),
    // ¿por qué?
    shot(B.porque2, B.comen, 'dia', look([-5.9, 1.38, 2.8], [-5.85, 1.38, 3.1], [F[0], 1.32, F[1]]), () => faceOf(P.gran), {start: 1.0, creep: 0.12}, 10),
    // porque los patos se comen los insectos y la maleza
    shot(B.comen, B.nadar, 'dia', k => arc([2.2, 0, -1.0, 0.35], 1.6, -0.6 + 1.3 * smooth(k), 0.45), () => [2.2, 0.3, -1.0], {start: 0.95, creep: 0.06}, 10),
    // y al nadar entre las plantas
    shot(B.nadar, B.crecer, 'dia', k => { const x = S2x(); camera.position.set(x - 1.5, 0.5, -0.1); camera.lookAt(x, 0.25, -1.0); }, () => [S2x(), 0.25, -1.0], {start: 0.95, creep: 0.06}, 10),
    // remueven el agua y las hacen crecer más fuertes
    shot(B.crecer, B.sinveneno, 'dia', look([4.5, 0.4, -3.1], [4.2, 0.55, -3.0], [1.5, 0.5, -3.5]), () => [2, 0.4, -3.4], {start: 0.95, creep: 0.06}, 12),
    // así se cultiva arroz sin veneno
    shot(B.sinveneno, B.hoy, 'atardecer', look([-3.55, 1.2, 2.5], [-3.6, 1.25, 2.8], [F[0] + 0.1, 1.15, F[1]]), () => faceOf(P.gran), {start: 1.0, creep: 0.1}, 10),
    // hoy, miles de granjas en Japón y Asia lo hacen (todos los arrozales verdes, con patos)
    shot(B.hoy, B.venden, 'dia', k => arc([0, 0, -6, 0.5], 27, -0.7 + 1.3 * smooth(k), 15 - 3 * k), () => [0, 0, -6], {start: 0.92, creep: 0.04}, 36),
    // y además venden los patos
    shot(B.venden, B.end, 'atardecer', look([-3.3, 1.15, 2.3], [-3.4, 1.2, 2.6], [F[0], 1.1, F[1]]), () => faceOf(P.gran), {start: 1.0, creep: 0.1}, 10),
  ],
  world(t) {},
});
