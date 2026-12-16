// «El burro guardián» · 34 s, 9:16. Voz: voz.wav · música y efectos: sfx.wav (sfx.py).
// Dato real: los burros protegen rebaños de ovejas y cabras contra coyotes y perros; rebuznan, persiguen y patean.
// Mundo 3D (rancho, corrales con cerca de madera, cerros, árboles, pasto) para mover la cámara; personas stickman 2D;
// animales recortados (Gemini) siempre de frente a la cámara; casa, granero, molino y camioneta con 5 vistas.
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#cfe4f4', fog: '#dfeaf2', fogDensity: 0.006, exposure: 1.14, focus: 5, blur: 5, bloom: [0.7, 0.55, 0.75], seed: 2026});
const {THREE, scene, camera, rnd, tex, add, INK, at, mix, smooth} = L;
camera.position.set(0, 10, 20);
const C = c => new THREE.Color(c), V = (x, y, z) => new THREE.Vector3(x, y, z);
const c01 = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k;
const loader = new THREE.TextureLoader();
const img = (f, rep) => new Promise(ok => loader.load('/scene/img/' + f, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } ok(t); }));
const ONE = ['burro-frente', 'burro-espalda', 'burro-lado', 'burro-corriendo', 'burro-pateando', 'burro-rebuznando', 'oveja-1-frente', 'oveja-1-espalda', 'oveja-2-lado', 'oveja-3-lado',
  'oveja-asustada', 'cordero-frente', 'coyote-acechando', 'coyote-corriendo', 'coyote-huyendo', 'coyote-aullando', 'coyote-frente-grunendo', 'arbusto', 'nopal', 'roca', 'paca-heno',
  'bebedero', 'farol-rancho', 'ojos-brillantes', 'nube-polvo', 'mechon-lana'];
const T = Object.fromEntries(await Promise.all(ONE.map(async n => [n, await img(n + '.png')])));
const MV = ['casa-rancho', 'granero', 'molino-agua', 'camioneta-rancho'];
const VIEWS = Object.fromEntries(await Promise.all(MV.map(async n => [n, await Promise.all(['000', '045', '090', '135', '180'].map(a => img(`${n}-${a}.png`)))])));
const TX = Object.fromEntries(await Promise.all(['tex-pasto-verde', 'tex-pasto-seco', 'tex-tierra-corral', 'tex-camino-tierra', 'tex-madera-tablas', 'tex-paja'].map(async n => [n, await img(n + '.jpg', [1, 1])])));
const PANC = {}; const PAN = Object.fromEntries(await Promise.all(['cielo-amanecer', 'cielo-dia', 'cielo-atardecer', 'cielo-noche-luna'].map(async n => [n, await img(n + '.jpg')])));
for (const k in PAN) { const im = PAN[k].image, W = 1024, Hh = 512, c = document.createElement('canvas'); c.width = W; c.height = Hh * 2; const g = c.getContext('2d');
  g.drawImage(im, 0, Hh, W, Hh); const d = g.getImageData(0, Hh, W, 12).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
  const n = d.length / 4, top = `rgb(${r / n | 0},${gg / n | 0},${b / n | 0})`, deep = `rgb(${Math.min(255, r / n * 1.05 + 12) | 0},${Math.min(255, gg / n * 1.05 + 12) | 0},${Math.min(255, b / n * 1.1 + 16) | 0})`;
  const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, deep); gr.addColorStop(1, top); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
  const fade = g.createLinearGradient(0, Hh, 0, Hh + 110); fade.addColorStop(0, top); fade.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = fade; g.fillRect(0, Hh, W, 110);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(6, 140 / 64); PAN[k] = t; PANC[k] = new THREE.Color(deep); }

// ---------- el suelo: pasto verde y seco, la tierra de los corrales, el camino ----------
const OUR = {x0: -5, x1: 5, z0: -4, z1: 4}, NB = {x0: -32, x1: -22, z0: -8, z1: 0};
const EXTRA = [{x0: 20, x1: 27, z0: -24, z1: -18}, {x0: -22, x1: -15, z0: 14, z1: 20}];
const ROADZ = 9.5;
const MASK = tex(1024, 1024, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.filter = 'blur(6px)';
  const P = (x, z) => [(x + 100) / 200 * w, (z + 100) / 200 * h], S = m => m / 200 * w;
  g.fillStyle = '#ff0000'; [OUR, NB, ...EXTRA].forEach(c => { const [a, b] = P(c.x0 + 0.4, c.z0 + 0.4); g.fillRect(a, b, S(c.x1 - c.x0 - 0.8), S(c.z1 - c.z0 - 0.8)); });
  g.fillStyle = '#0000ff'; { const [a, b] = P(-100, ROADZ - 1); g.fillRect(a, b, w, S(2)); } { const [a, b] = P(-0.9, OUR.z1); g.fillRect(a, b, S(1.8), S(ROADZ - OUR.z1)); }
  { const [a, b] = P(-27.9, NB.z1); g.fillRect(a, b, S(1.8), S(ROADZ - NB.z1)); } });
MASK.colorSpace = THREE.NoColorSpace; MASK.flipY = false; MASK.wrapS = MASK.wrapT = THREE.ClampToEdgeWrapping; MASK.needsUpdate = true;
const GU = {tP: {value: TX['tex-pasto-verde']}, tS: {value: TX['tex-pasto-seco']}, tT: {value: TX['tex-tierra-corral']}, tC: {value: TX['tex-camino-tierra']}, tM: {value: MASK}};
const groundM = new THREE.MeshLambertMaterial({color: '#ffffff'});
groundM.onBeforeCompile = sh => { Object.assign(sh.uniforms, GU);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tP, tS, tT, tC, tM; varying vec3 vWp;')
    .replace('#include <map_fragment>', `
      vec3 mk = texture2D(tM, (vWp.xz + 100.0) / 200.0).rgb; vec2 uv = vWp.xz * 0.22;
      float n = sin(vWp.x * 0.11 + 0.4) * sin(vWp.z * 0.13 + 1.3) * 0.5 + 0.5;
      vec3 c = mix(texture2D(tP, uv).rgb, texture2D(tS, uv * 0.9).rgb, smoothstep(0.6, 0.95, n) * 0.6);
      c = mix(c, texture2D(tT, uv * 1.3).rgb, mk.r); c = mix(c, texture2D(tC, uv * 1.4).rgb, mk.b);
      diffuseColor.rgb *= c;`); };
const ground = add(new THREE.PlaneGeometry(240, 240), groundM, [0, 0, 0], [-Math.PI / 2, 0, 0], true); ground.receiveShadow = true;
const sky = add(new THREE.CylinderGeometry(70, 70, 140, 96, 1, true), new THREE.MeshBasicMaterial({map: PAN['cielo-dia'], side: THREE.BackSide, fog: false}), [0, 62, 0], [0, 0, 0], false);

// ---------- los cerros (de ahí bajan los coyotes) ----------
const hillT = TX['tex-pasto-seco'].clone(); hillT.needsUpdate = true; hillT.repeat.set(5, 3);
const hillM = new THREE.MeshLambertMaterial({map: hillT, flatShading: true});
const HILLS = [[-18, -46, 20, 9, 12], [6, -52, 26, 11, 14], [30, -46, 18, 7, 11], [-42, -40, 16, 6, 10], [44, -34, 14, 5, 9]];
HILLS.forEach(([x, z, sx, sy, sz]) => { const g = new THREE.SphereGeometry(1, 40, 20); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), n = 1 + 0.06 * Math.sin(a * 7 + c * 5) * Math.sin(b * 6); p.setXYZ(i, a * n, b, c * n); } g.computeVertexNormals();
  const m = add(g, hillM, [x, -0.25 * sy, z], [0, 0, 0], true); m.scale.set(sx, sy, sz); m.castShadow = m.receiveShadow = true; });
const HILLTOP = V(-18, 9 * 0.75 - 0.05, -46);

// ---------- árboles 3D y matas de pasto ----------
const wob = (geo, a) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + a * (Math.sin(x * 9.1 + y * 5.3) * Math.sin(z * 7.7 + y * 3.1) + 0.5 * Math.sin(y * 17 + x * 3));
  p.setXYZ(i, x * n, y, z * n); } geo.computeVertexNormals(); return geo; };
const crownGeo = (() => { const parts = [[0, 0, 0, 1], [0.55, -0.15, 0.2, 0.7], [-0.5, -0.1, -0.25, 0.72], [0.1, 0.35, -0.45, 0.66], [-0.15, -0.2, 0.55, 0.62]].map(([x, y, z, r]) => { const g = new THREE.IcosahedronGeometry(r, 1).toNonIndexed(); g.translate(x, y, z); return g; });
  const n = parts.reduce((a, g) => a + g.attributes.position.count, 0), arr = new Float32Array(n * 3); let o = 0; parts.forEach(g => { arr.set(g.attributes.position.array, o); o += g.attributes.position.array.length; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(arr, 3)); return wob(g, 0.1); })();
const trunkGeo = new THREE.CylinderGeometry(0.6, 1, 1, 6); trunkGeo.translate(0, 0.5, 0);
const segD = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - u * dx, z - az - u * dz); };
const busy = (x, z, m = 0) => [OUR, NB, ...EXTRA].some(c => x > c.x0 - 2 - m && x < c.x1 + 2 + m && z > c.z0 - 2 - m && z < c.z1 + 2 + m) || Math.abs(z - ROADZ) < 2.2 ||
  Math.hypot(x - 11, z + 7) < 6 || Math.hypot(x + 9, z + 9) < 5.5 || Math.hypot(x - 8, z + 13) < 3 || Math.hypot(x - 13, z - 4) < 3 || Math.hypot(x + 36, z + 13) < 5 ||
  (x > -27 && x < -3 && z > -42 && z < -2) || (x > -40 && x < -3 && z > -6 && z < 6) || segD(x, z, 0, 5, 11, 33) < 4;
const TREES = []; for (let i = 0, tries = 0; i < 70 && tries < 5000; tries++) { const x = -60 + rnd() * 110, z = -36 + rnd() * 62; if (busy(x, z, 1) || Math.hypot(x, z) < 9) continue;
  if (TREES.some(t => Math.hypot(t.x - x, t.z - z) < 2.6)) continue; TREES.push({x, z, s: 0.8 + rnd() * 0.7, yaw: rnd() * 6.28}); i++; }
const crI = new THREE.InstancedMesh(crownGeo, new THREE.MeshLambertMaterial({color: '#ffffff', flatShading: true}), TREES.length);
const trI = new THREE.InstancedMesh(trunkGeo, new THREE.MeshLambertMaterial({color: '#8a6040'}), TREES.length);
{ const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = V(0, 1, 0);
  TREES.forEach((t, i) => { Q.setFromAxisAngle(Y, t.yaw); const th = 1.6 * t.s, cr = 1.25 * t.s;
    trI.setMatrixAt(i, M4.compose(V(t.x, 0, t.z), Q, V(0.14 * t.s, th + cr * 0.4, 0.14 * t.s))); crI.setMatrixAt(i, M4.compose(V(t.x, th + cr * 0.8, t.z), Q, V(cr, cr * 1.1, cr)));
    crI.setColorAt(i, C(['#4f9a3e', '#62a845', '#3f8a3a', '#78b04a'][i % 4]).offsetHSL((rnd() - 0.5) * 0.03, 0, (rnd() - 0.5) * 0.06)); }); }
[crI, trI].forEach(m => { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); });
// matas de pasto (conos finos) cerca de donde mira la cámara
const BLADES = []; for (let i = 0; i < 5200; i++) { const x = -40 + rnd() * 62, z = -16 + rnd() * 34; const inC = [OUR, NB, ...EXTRA].some(c => x > c.x0 + 0.3 && x < c.x1 - 0.3 && z > c.z0 + 0.3 && z < c.z1 - 0.3);
  if (inC && rnd() < 0.85) continue; if (Math.abs(z - ROADZ) < 1.1) continue; BLADES.push([x, z]); }
const bladeGeo = new THREE.ConeGeometry(0.035, 1, 4); bladeGeo.translate(0, 0.5, 0);
const blI = new THREE.InstancedMesh(bladeGeo, new THREE.MeshLambertMaterial({color: '#ffffff'}), BLADES.length * 3);
{ const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(); let k = 0;
  BLADES.forEach(([x, z]) => { for (let j = 0; j < 3; j++) { E.set((rnd() - 0.5) * 0.5, rnd() * 6.28, (rnd() - 0.5) * 0.5); Q.setFromEuler(E); const h = 0.14 + rnd() * 0.2;
    blI.setMatrixAt(k, M4.compose(V(x + (rnd() - 0.5) * 0.12, 0, z + (rnd() - 0.5) * 0.12), Q, V(1, h, 1))); blI.setColorAt(k++, C(rnd() < 0.75 ? '#5aa238' : '#b8a050').offsetHSL(0, 0, (rnd() - 0.5) * 0.08)); } }); }
blI.receiveShadow = true; blI.frustumCulled = false; scene.add(blI);

// ---------- cercas de madera 3D ----------
const woodT = TX['tex-madera-tablas'].clone(); woodT.needsUpdate = true; woodT.repeat.set(1, 0.25);
const woodM = new THREE.MeshLambertMaterial({map: woodT, color: '#e8d8c4'});
const postGeo = new THREE.CylinderGeometry(0.075, 0.09, 1.25, 7); postGeo.translate(0, 0.62, 0);
function fence(c, gap = null) {   // gap: [z0, z1] sin tablas ni postes en el lado oeste (cerca rota)
  const side = (ax, az, bx, bz) => { const len = Math.hypot(bx - ax, bz - az), n = Math.ceil(len / 1.8), yaw = Math.atan2(bz - az, bx - ax);
    const inGap = (x, z) => gap && Math.abs(x - c.x0) < 0.01 && Math.abs(ax - bx) < 0.01 && z > gap[0] && z < gap[1];
    for (let i = 0; i <= n; i++) { const x = lerp(ax, bx, i / n), z = lerp(az, bz, i / n); if (inGap(x, z)) continue; const p = add(postGeo, woodM, [x, 0, z], [0, rnd() * 3, 0], true); p.castShadow = true; }
    for (let i = 0; i < n; i++) { const x0 = lerp(ax, bx, i / n), z0 = lerp(az, bz, i / n), x1 = lerp(ax, bx, (i + 1) / n), z1 = lerp(az, bz, (i + 1) / n);
      if (inGap((x0 + x1) / 2, (z0 + z1) / 2)) continue;
      for (const y of [0.48, 0.95]) { const r = add(new THREE.BoxGeometry(Math.hypot(x1 - x0, z1 - z0) + 0.1, 0.1, 0.06), woodM, [(x0 + x1) / 2, y + (rnd() - 0.5) * 0.04, (z0 + z1) / 2], [0, -yaw, (rnd() - 0.5) * 0.03], true); r.castShadow = true; } } };
  side(c.x0, c.z0, c.x1, c.z0); side(c.x1, c.z0, c.x1, c.z1); side(c.x1, c.z1, c.x0, c.z1); side(c.x0, c.z1, c.x0, c.z0);
}
fence(OUR); fence(NB, [-5.2, -0.5]); EXTRA.forEach(c => fence(c));

// ---------- recortes ----------
const SPR = [];
const BLOB = new THREE.MeshBasicMaterial({transparent: true, depthWrite: false, opacity: 0.5, fog: false, color: '#2a2010',
  alphaMap: tex(128, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, '#fff'); r.addColorStop(0.55, '#888'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, w, h); })});
function spr(key, x, z, h, opts = {}) {
  const t = T[key], m = new THREE.SpriteMaterial({map: t, alphaTest: 0.5, fog: opts.fog ?? true});
  const s = new THREE.Sprite(m); s.center.set(0.5, opts.mid ? 0.5 : 0); s.userData.ar = t.image.width / t.image.height; s.userData.h = h; s.userData.flip = opts.flip ? -1 : 1;
  s.scale.set(h * s.userData.ar * s.userData.flip, h, 1); s.position.set(x, opts.y ?? 0, z); s.layers.set(L.AIR); scene.add(s);
  m.userData.base = C(opts.tint || '#ffffff'); m.userData.glow = !!opts.glow; SPR.push(m);
  if (opts.blob) { const b = add(new THREE.PlaneGeometry(1, 0.45), BLOB, [x, 0.012, z + 0.05], [-Math.PI / 2, 0, 0], false); b.layers.set(L.AIR); s.userData.blob = b; s.userData.bw = opts.blob; }
  return s;
}
function setH(s, h) { s.userData.h = h; s.scale.set(h * s.userData.ar * s.userData.flip, h, 1); }
const MVS = [];
function veh(key, x, z, h, yaw) { const s = spr('roca', x, z, h, {blob: 0.85}); s.material.map = VIEWS[key][0]; s.userData.key = key; s.userData.yaw = yaw; MVS.push(s); return s; }
const vR = new THREE.Vector3();
function views() { camera.updateMatrixWorld(); vR.setFromMatrixColumn(camera.matrixWorld, 0); vR.y = 0; vR.normalize();
  for (const s of MVS) { const fx = Math.sin(s.userData.yaw), fz = Math.cos(s.userData.yaw), cx = camera.position.x - s.position.x, cz = camera.position.z - s.position.z, cl = Math.hypot(cx, cz) || 1;
    const a = Math.atan2(fx * vR.x + fz * vR.z, (fx * cx + fz * cz) / cl), k = Math.min(4, Math.round(Math.abs(a) / (Math.PI / 4))), t = VIEWS[s.userData.key][k];
    s.material.map = t; s.userData.ar = t.image.width / t.image.height; s.userData.flip = a < 0 ? -1 : 1; setH(s, s.userData.h); blobFit(s); } }
function blobFit(s) { const b = s.userData.blob; if (!b) return; const w = Math.abs(s.scale.x) * s.userData.bw; b.scale.set(w, w, 1); b.position.set(s.position.x, 0.012, s.position.z + 0.05); b.visible = s.visible && s.position.y > -1; }
const HOUSE = veh('casa-rancho', 11, -7, 4.2, 0.15), BARN = veh('granero', -9, -9.5, 5.4, 0.35), MILL = veh('molino-agua', 8, -13, 7.5, 0), TRUCK = veh('camioneta-rancho', 13.2, 4, 1.75, -0.9);
const NHOUSE = veh('casa-rancho', -36, -13, 4.0, 0.45);
const DECO = [spr('paca-heno', 6.6, -2.2, 0.8, {blob: 0.8}), spr('paca-heno', 7.5, -1.6, 0.8, {blob: 0.8}), spr('bebedero', 2.8, -3.1, 0.55, {blob: 0.8}), spr('bebedero', -24.5, -7, 0.55, {blob: 0.8}),
  spr('paca-heno', -20.5, -6.5, 0.8, {blob: 0.8}), spr('nopal', -12, -31, 1.5, {blob: 0.6}), spr('nopal', 17, -8, 1.4, {blob: 0.6}), spr('nopal', -7.5, 6.5, 1.2, {blob: 0.6}),
  spr('roca', -14, -29, 0.8, {blob: 0.8}), spr('roca', 15, 1, 0.6, {blob: 0.8}), spr('roca', -10.5, -3, 0.5, {blob: 0.8}), spr('arbusto', -11, -30.5, 1.1, {blob: 0.7}),
  spr('arbusto', -6.8, -6.2, 0.9, {blob: 0.7}), spr('arbusto', 16, -3, 1.0, {blob: 0.7}), spr('arbusto', -18, 5.5, 0.9, {blob: 0.7}), spr('arbusto', 3.5, 6.8, 0.8, {blob: 0.7})];
DECO.forEach(blobFit);

// ---------- animales: un recorte que cambia de dibujo y mira hacia donde camina ----------
// FACE: hacia dónde mira cada dibujo (1 = derecha, -1 = izquierda); H: altura en metros
const FACE = {'burro-lado': 1, 'burro-corriendo': 1, 'burro-pateando': -1, 'burro-rebuznando': -1, 'oveja-2-lado': 1, 'oveja-3-lado': -1, 'coyote-acechando': 1, 'coyote-corriendo': 1, 'coyote-huyendo': 1};
const H = {'burro-frente': 1.55, 'burro-espalda': 1.5, 'burro-lado': 1.45, 'burro-corriendo': 1.3, 'burro-pateando': 1.35, 'burro-rebuznando': 1.5, 'oveja-1-frente': 0.85, 'oveja-1-espalda': 0.85,
  'oveja-2-lado': 0.8, 'oveja-3-lado': 0.72, 'oveja-asustada': 0.85, 'cordero-frente': 0.62, 'coyote-acechando': 0.6, 'coyote-corriendo': 0.62, 'coyote-huyendo': 0.66, 'coyote-aullando': 0.95, 'coyote-frente-grunendo': 0.85};
const ANIM = [];
function animal(k = 1, tint = '#eeeeee') { const s = spr('burro-frente', 0, 0, 1, {blob: 0.75, tint}); const a = {s, k}; ANIM.push(a); return a; }
const camR = new THREE.Vector3();
// dir: hacia dónde va en el mundo (vector x,z) o en pantalla (+1 / -1); y: salto
function place(a, key, x, z, dir = 1, y = 0, rot = 0) {
  const t = T[key], s = a.s; s.material.map = t; s.material.rotation = rot; s.userData.ar = t.image.width / t.image.height;
  let d = dir; if (Array.isArray(dir)) { camR.setFromMatrixColumn(camera.matrixWorld, 0); d = Math.sign(dir[0] * camR.x + dir[1] * camR.z) || 1; }
  s.userData.flip = (FACE[key] ? d * FACE[key] : 1); s.position.set(x, y, z); setH(s, H[key] * a.k); s.visible = true; blobFit(s); if (s.userData.blob) s.userData.blob.material.opacity = 0.5;
}
function off(a) { a.s.position.set(0, -60, 0); a.s.visible = false; blobFit(a.s); }
const DONK = animal(1), DONK2 = animal(0.95), DONK3 = animal(0.95);
const WOOL = '#cfcac2';
const OURS = Array.from({length: 11}, (_, i) => animal(0.88 + rnd() * 0.24, WOOL));
const NBS = Array.from({length: 9}, () => animal(0.88 + rnd() * 0.22, WOOL));
const EXS = Array.from({length: 8}, () => animal(0.9 + rnd() * 0.2, WOOL));
const KOY = Array.from({length: 3}, (_, i) => animal([1.05, 0.95, 0.9][i]));
const SHEEP_KEYS = ['oveja-2-lado', 'oveja-3-lado', 'oveja-1-frente', 'oveja-2-lado', 'cordero-frente', 'oveja-3-lado', 'oveja-1-frente', 'oveja-2-lado', 'oveja-3-lado', 'oveja-1-espalda', 'oveja-2-lado'];
const OUR_POS = [[-3.4, -2.6], [-1.6, -3.0], [2.4, -2.4], [3.6, -0.8], [-3.0, 1.8], [4.1, 1.4], [-2.2, 2.4], [3.8, 2.9], [-0.8, -1.8], [1.4, -0.4], [-4.0, -1.0]].map(([x, z]) => [x, z, rnd() * 6]);
const NB_POS = [[-30, -6.5], [-28, -5.2], [-26, -6.8], [-24, -5.5], [-30.5, -3], [-27.5, -2.2], [-25, -2.8], [-23, -1.5], [-29, -1.0]];
const EX_POS = [[21.5, -22.5], [23.5, -20], [25.5, -22], [24.5, -19], [-20.5, 15.5], [-18.5, 17.5], [-16.5, 16], [-19.5, 18.5]];
const FARMER2 = [[23.5, -21.2], [-18, 16.6]];

// ---------- brillos, polvo, letreros ----------
const glowT = tex(256, 256, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,240,1)'); r.addColorStop(0.18, 'rgba(255,230,150,0.95)');
  r.addColorStop(0.45, 'rgba(255,190,90,0.35)'); r.addColorStop(1, 'rgba(255,160,60,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const glowS = (s, col = '#ffffff') => { const m = new THREE.Sprite(new THREE.SpriteMaterial({map: glowT, transparent: true, depthWrite: false, fog: false, toneMapped: false, color: col, blending: THREE.AdditiveBlending}));
  m.scale.set(s, s, 1); m.layers.set(L.AIR); scene.add(m); m.visible = false; return m; };
const lampG = glowS(2.4, '#ffc46a'), winG = [glowS(1.2, '#ffc46a'), glowS(1.2, '#ffc46a')], hit = glowS(2.2, '#fff4c8'), eyeG = [glowS(0.5, '#ffe060'), glowS(0.5, '#ffe060')];
const EYES = spr('ojos-brillantes', -12, -30, 0.32, {y: 0.45, fog: false, glow: true, tint: '#ffffff'}); EYES.material.toneMapped = false;
const DUST = Array.from({length: 4}, () => { const s = spr('nube-polvo', 0, 0, 0.8, {mid: true}); s.material.transparent = true; s.material.alphaTest = 0.05; s.material.depthWrite = false; return s; });
const label = (txt, col) => { const t = tex(1024, 320, (g, w, h) => { g.font = '900 170px Arial Black, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 26; g.strokeStyle = INK;
  g.strokeText(txt, w / 2, h / 2); g.fillStyle = col; g.fillText(txt, w / 2, h / 2);
  g.lineCap = 'round'; for (const [lw, c] of [[54, INK], [34, '#ff3b30']]) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); g.moveTo(w * 0.2, h * 0.12); g.lineTo(w * 0.8, h * 0.88); g.moveTo(w * 0.8, h * 0.12); g.lineTo(w * 0.2, h * 0.88); g.stroke(); } });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: t, transparent: true, depthTest: false, fog: false, toneMapped: false})); s.layers.set(L.AIR); s.renderOrder = 50; s.center.set(0.5, 0.5); scene.add(s); s.visible = false; return s; };
const NOLANA = label('LANA', '#ffffff'), NOLECHE = label('LECHE', '#ffffff');
const LANA = spr('mechon-lana', 0, 0, 0.5, {mid: true, fog: false});
const puffT = tex(128, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(0.5, 'rgba(255,255,255,0.4)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h); });
const fall = (n, col, size) => { const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), seed = Array.from({length: n}, () => [rnd(), rnd(), rnd()]); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.PointsMaterial({color: col, size, transparent: true, opacity: 0.8, depthWrite: false, map: puffT}); const pts = new THREE.Points(g, m); pts.layers.set(L.AIR); pts.frustumCulled = false; scene.add(pts);
  return {pts, upd(c, t, speed, span = 12) { for (let i = 0; i < n; i++) { const [a, b, cc] = seed[i]; p[i * 3] = c.x + (a - 0.5) * span + Math.sin(t * 0.7 + i) * 0.2; p[i * 3 + 2] = c.z + (b - 0.5) * span;
    p[i * 3 + 1] = c.y - 3 + ((cc * 7 + t * speed) % 7); } g.attributes.position.needsUpdate = true; }}; };
const POLLEN = fall(240, '#fff0b8', 0.06), FIREFLY = fall(120, '#d8ff8a', 0.08);

// ---------- luz ----------
const hemi = new THREE.HemisphereLight('#fff6e6', '#6a7a44', 1.1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d0', 2.6); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 160; scene.add(sun, sun.target);
const ENV = {
  dia: {pan: 'cielo-dia', sun: '#fff4e0', si: 2.8, dir: [0.55, 0.8, 0.5], sky: '#eef6ff', gnd: '#7a8a50', hi: 1.2, fog: '#e4ecf2', fd: 0.005, tint: '#ffffff', night: 0},
  noche: {pan: 'cielo-noche-luna', sun: '#a6b6ff', si: 1.35, dir: [-0.35, 0.75, -0.5], sky: '#7c88d0', gnd: '#3a4038', hi: 1.15, fog: '#2a3456', fd: 0.012, tint: '#aab4e6', night: 1},
  amanecer: {pan: 'cielo-amanecer', sun: '#ffd2a0', si: 2.7, dir: [0.7, 0.4, -0.5], sky: '#ffe8d6', gnd: '#6a6a48', hi: 1.15, fog: '#f4dcc8', fd: 0.005, tint: '#fff4ea', night: 0},
};
const CUR = {env: 'dia', sb: 30, fc: [0, 0, 0]}; var NOW = 0;
const tintC = new THREE.Color();
function light(bolt = 0) {
  const e = ENV[CUR.env]; const dir = V(...e.dir).normalize(), fc = V(...CUR.fc); tintC.set(e.tint);
  sky.material.map = PAN[e.pan]; scene.background.copy(PANC[e.pan]); sky.position.set(camera.position.x, 62, camera.position.z); sun.color.set(e.sun); sun.intensity = e.si; sun.target.position.copy(fc); sun.position.copy(fc).addScaledVector(dir, 70);
  const sc = sun.shadow.camera; if (sc.right !== CUR.sb) { sc.left = sc.bottom = -CUR.sb; sc.right = sc.top = CUR.sb; sc.updateProjectionMatrix(); }
  hemi.color.set(e.sky); hemi.groundColor.set(e.gnd); hemi.intensity = e.hi; scene.fog.color.set(e.fog); scene.fog.density = e.fd;
  SPR.forEach(m => { m.color.copy(m.userData.base); if (!m.userData.glow) m.color.multiply(tintC); if (bolt) m.color.multiplyScalar(1 + bolt); });
  const nt = e.night > 0.5; lampG.visible = false; lampG.position.set(9.4, 1.95, -4.0); lampG.scale.setScalar(2.4 * (0.94 + 0.06 * Math.sin(NOW * 9)));
  winG.forEach((g, i) => { g.visible = nt; g.position.set(11 + (i ? 1.15 : -1.15), 1.5, -6.8); g.scale.setScalar(1.3 * (0.92 + 0.08 * Math.sin(NOW * 7 + i))); });
}

// ---------- personas stickman (como siempre) ----------
const FIG = h => h * 2100 / 2000;
const mk = (looks, h) => { const m = L.person({hat: false, apron: false, flour: false, zip: false, holding: 'none', buttons: true, tie: null, ...looks}, [0, 0, 0], h, 0.12);
  return {m, sh: scene.children[scene.children.length - 1], h}; };
const P = {
  pastor: mk({seed: 31, hair: '#3a2a1e', top: '#e9e2c8', topShade: '#cfc4a2', face: 'smirk'}, 1.74),
  v1: mk({seed: 5, hair: '#3a2418', top: '#d9534f', topShade: '#b03a36', buttons: false, face: 'happy'}, 1.7),
  v2: mk({seed: 13, hair: '#4a2a18', top: '#5bb0a0', topShade: '#3f8f80', buttons: false, face: 'happy'}, 1.6),
  g1: mk({seed: 41, hair: '#2a1a10', top: '#e2b23a', topShade: '#b88a20', face: 'happy'}, 1.7),
  g2: mk({seed: 43, hair: '#5a4030', top: '#8a6ab8', topShade: '#6a4e94', buttons: false, face: 'happy'}, 1.66),
};
const PP = Object.values(P);
function put(p, x, z) { p.m.position.set(x, FIG(p.h) / 2, z); p.sh.position.set(x, 0.012, z + 0.02); }
function hide(p) { p.m.position.set(0, -60, 0); p.sh.position.set(0, -60, 0); }
function overlay(p, kind) {
  const g = p.m.userData.canvas.getContext('2d'); g.save(); g.lineWidth = 11; g.strokeStyle = INK; g.lineJoin = 'round';
  if (kind === 'straw') {
    g.beginPath(); g.ellipse(500, 585, 345, 62, 0, 0, 7); g.fillStyle = '#e7c46a'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(335, 585); g.bezierCurveTo(330, 400, 670, 400, 665, 585); g.closePath(); g.fillStyle = '#f0d27e'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(338, 548); g.bezierCurveTo(420, 565, 580, 565, 662, 548); g.lineTo(664, 585); g.bezierCurveTo(580, 600, 420, 600, 336, 585); g.closePath(); g.fillStyle = '#2f7a4f'; g.fill(); g.stroke();
  } else if (kind === 'cap') {
    g.beginPath(); g.ellipse(640, 600, 175, 42, -0.08, 0, 7); g.fillStyle = '#244a8a'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(255, 610); g.bezierCurveTo(250, 380, 750, 380, 745, 610); g.closePath(); g.fillStyle = '#2f62b8'; g.fill(); g.stroke();
  } else if (kind === 'redcap') {
    g.beginPath(); g.ellipse(640, 600, 175, 42, -0.08, 0, 7); g.fillStyle = '#a82a22'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(255, 610); g.bezierCurveTo(250, 380, 750, 380, 745, 610); g.closePath(); g.fillStyle = '#d23a2e'; g.fill(); g.stroke();
  } else if (kind === 'bun') { g.beginPath(); g.arc(500, 500, 85, 0, 7); g.fillStyle = '#4a2a18'; g.fill(); g.stroke(); }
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
const B = {burlo: 2.42, lana: 4.24, leche: 5.62, come: 6.28, hombros: 8.32, noche: 10.36, bajaron: 11.1, entraron: 13.02, llevaron: 14.64, hasta: 16.32, ahi: 18.68, porque: 20.62,
  odia: 21.34, rebuzna: 23.58, persigue: 25.14, patadas: 25.88, ovejas: 27.06, hoy: 28.84, end: 34.0};
const hop = (t, f, a, ph = 0) => a * Math.abs(Math.sin(t * f + ph));

// ---------- la historia ----------
function story(t) {
  light(t >= B.patadas + 0.38 && t < B.patadas + 0.5 ? 0.5 : 0);
  ANIM.forEach(off); PP.forEach(hide); DUST.forEach(d => { d.visible = false; });
  EYES.visible = false; eyeG.forEach(g => { g.visible = false; }); hit.visible = false; NOLANA.visible = NOLECHE.visible = LANA.visible = false;
  const night = CUR.env === 'noche';
  // el rebaño del pastor (y el burro) en su corral
  const huddle = t >= B.ovejas && t < B.hoy;
  OURS.forEach((a, i) => { const [x, z, ph] = OUR_POS[i]; let key = SHEEP_KEYS[i];
    if (night && t >= B.hasta && t < B.ovejas && i < 6) key = 'oveja-asustada';
    if (huddle) { if (i >= 6) return off(a); const HP = [[-2.35, -0.35], [-2.1, 0.85], [-2.15, -0.75], [-1.6, 0.35], [-1.5, -1.0], [-1.3, 1.2]][i];
      return place(a, i === 4 ? 'cordero-frente' : i % 2 ? 'oveja-asustada' : 'oveja-1-frente', HP[0], HP[1], 1, hop(t, 9, 0.02, i)); }
    place(a, key, x + 0.25 * Math.sin(t * 0.4 + ph), z + 0.15 * Math.cos(t * 0.33 + ph), [Math.cos(t * 0.4 + ph), 0], hop(t, 2.5, 0.015, ph)); });
  // el corral del vecino: ovejas tranquilas, luego asustadas y huyendo
  NBS.forEach((a, i) => { const [x, z] = NB_POS[i];
    if (t < B.entraron) return place(a, SHEEP_KEYS[i], x, z, [1, 0], 0);
    if (t < B.llevaron) return place(a, 'oveja-asustada', x + 0.15 * Math.sin(t * 20 + i), z, 1, hop(t, 12, 0.08, i));
    if (t < B.hasta) { const u = at(t, B.llevaron + i * 0.06, B.hasta + 0.4); if (u >= 1) return off(a); return place(a, 'oveja-2-lado', x - 1 - 22 * u * (0.8 + 0.04 * i), -4.2 + (i % 3) * 1.4 + 0.5 * z * 0.05, [-1, 0], hop(t, 13, 0.2, i)); }
    off(a); });
  // otros ranchos con burro (para el final)
  if (t >= B.hoy) { EXS.forEach((a, i) => place(a, SHEEP_KEYS[i], EX_POS[i][0], EX_POS[i][1], [1, 0], 0)); place(DONK2, 'burro-lado', 22.4, -21.4, [1, 0]); place(DONK3, 'burro-frente', -19.2, 17.2, 1);
    put(P.g1, ...FARMER2[0]); pose(P.g1, {face: 'happy', wave: 20 * Math.sin(t * 5)}, ['redcap']); put(P.g2, ...FARMER2[1]); pose(P.g2, {face: 'happy'}, ['bun']); }

  // ---- el burro ----
  if (t < B.lana) place(DONK, 'burro-frente', 0.4, 0.6, 1);
  else if (t < B.hombros) place(DONK, 'burro-lado', 0.4, 0.6, 1, 0, t >= B.come ? -0.03 * (1 + Math.sin(t * 9)) : 0);
  else if (t < B.noche) place(DONK, 'burro-frente', 0.6, -0.4, 1);
  else if (t < B.hasta) place(DONK, 'burro-espalda', 1.0, -1.4, 1);
  else if (t < B.porque) off(DONK);
  else if (t < B.rebuzna) place(DONK, 'burro-frente', -3.9, 0.0, 1);
  else if (t < B.persigue) place(DONK, 'burro-rebuznando', -3.9, 0.0, -1, hop(t, 4, 0.03));
  else if (t < B.patadas) { const u = at(t, B.persigue, B.patadas); place(DONK, 'burro-corriendo', lerp(-6.2, -10.0, u), 0.6, -1, hop(t, 16, 0.18)); }
  else if (t < B.ovejas) place(DONK, 'burro-pateando', -10.6, 0.6, 1, t > B.patadas + 0.3 && t < B.patadas + 0.7 ? 0.06 : 0);
  else if (t < B.hoy) place(DONK, 'burro-frente', -3.0, 0.0, 1);
  else place(DONK, 'burro-frente', 0.3, 0.2, 1);

  // ---- los coyotes ----
  if (t >= B.noche && t < B.bajaron + 0.4) { const k = smooth(at(t, B.noche, B.noche + 0.4)); EYES.visible = true; EYES.position.set(-11.6, 0.42, -29.5); setH(EYES, 0.34 * (t % 1.3 < 0.08 ? 0.15 : 1)); EYES.material.color.setScalar(1.4 * k); }
  if (t >= B.noche && t < B.bajaron + 0.6) { place(KOY[0], 'coyote-aullando', HILLTOP.x, HILLTOP.z, 1, HILLTOP.y); setH(KOY[0].s, 2.2); blobFit(KOY[0].s); }
  if (t >= B.bajaron && t < B.entraron) KOY.forEach((a, i) => { const u = at(t, B.bajaron + i * 0.25, B.entraron + 0.5); const A = [[-12, -33], [-15, -35], [-9.5, -36]][i];
    if (i === 0 && t < B.bajaron + 0.6) return; place(a, 'coyote-corriendo', lerp(A[0], -21 - i, u), lerp(A[1], -11 + i, u), [-0.5, 1], hop(t, 15, 0.12, i)); });
  if (t >= B.entraron && t < B.llevaron) { place(KOY[0], 'coyote-frente-grunendo', -26.5, -3.6, 1); place(KOY[1], 'coyote-acechando', -29.2, -4.6, 1); }
  if (t >= B.llevaron && t < B.hasta) KOY.forEach((a, i) => { const u = at(t, B.llevaron + 0.3 + i * 0.15, B.hasta + 0.6); if (u >= 1) return; place(a, 'coyote-corriendo', -23 - 23 * u - i * 1.2, -3.5 + i * 1.3, [-1, 0], hop(t, 15, 0.12, i)); });
  if (t >= B.hasta && t < B.ahi) { const A = [[-12.5, 3.6, -7.0, 0.9], [-13.5, -1.8, -7.6, 1.9]];
    A.forEach(([x0, z0, x1, z1], i) => { const u = smooth(at(t, B.hasta + i * 0.3, B.ahi - 0.3)); place(KOY[i], 'coyote-acechando', lerp(x0, x1, u), lerp(z0, z1, u), [x1 - x0, z1 - z0], 0); });
    if (t > 17.3) { const k = smooth(at(t, 17.3, 17.6)); eyeG.forEach((g, i) => { const s = KOY[i].s; g.visible = true; g.position.set(s.position.x + 0.05, 0.42, s.position.z + 0.1); g.scale.setScalar(0.35 * k); }); } }
  if (t >= B.ahi && t < B.porque) [[-7.0, 0.9], [-7.6, 1.9]].forEach(([x, z], i) => { const u = at(t, B.ahi + 0.25 + i * 0.2, B.porque + 0.2), e = u * u;
    if (u <= 0) return place(KOY[i], 'coyote-acechando', x, z, [1, 0], 0); place(KOY[i], 'coyote-huyendo', x - 9 * e, z - 2.5 * e, [-1, -0.3], hop(t, 12, 0.1, i)); });
  if (t >= B.odia && t < B.rebuzna) place(KOY[0], 'coyote-acechando', -11, 0.3, [1, 0], 0);
  if (t >= B.rebuzna && t < B.patadas) { const u = at(t, B.rebuzna + 0.6, B.patadas); place(KOY[0], u > 0 ? 'coyote-huyendo' : 'coyote-acechando', lerp(-8.4, -12.0, u), 0.7, u > 0 ? -1 : 1, u > 0 ? hop(t, 15, 0.1) : 0); }
  if (t >= B.patadas && t < B.ovejas) { const k = at(t, B.patadas + 0.38, B.ovejas);
    if (k <= 0) place(KOY[0], 'coyote-huyendo', -11.9, 0.7, -1, 0); else place(KOY[0], 'coyote-huyendo', -11.9 - 9 * k, 0.7 - 0.6 * k, -1, 2.6 * Math.sin(Math.PI * Math.min(1, k * 1.2)), 2.5 * k * 6); }
  if (t >= B.patadas + 0.38 && t < B.patadas + 0.62) { hit.visible = true; hit.position.set(-11.75, 0.75, 0.75); hit.scale.setScalar(3.4 * (1 - at(t, B.patadas + 0.38, B.patadas + 0.62))); }
  if (t >= B.patadas + 0.38 && t < B.ovejas) { const u = at(t, B.patadas + 0.38, B.ovejas); DUST.forEach((d, i) => { d.visible = true; d.position.set(-11.6 - 0.35 * i - u * 0.5 * i, 0.2 + 0.1 * i + u * 0.2, 0.55 - 0.05 * i); setH(d, 0.3 + 0.5 * u); d.material.opacity = 0.9 * (1 - u); }); }
  if (t >= B.persigue && t < B.patadas) { const u = at(t, B.persigue, B.patadas); DUST.slice(0, 2).forEach((d, i) => { d.visible = true; d.position.set(lerp(-5.4, -9.2, u) + 0.6 * i, 0.15, 0.45); setH(d, 0.35 + 0.1 * i); d.material.opacity = 0.7; }); }

  // ---- letreros: ni lana ni leche ----
  if (t >= 5.04 && t < B.come) { const k = smooth(at(t, 5.04, 5.24)); NOLANA.visible = true; NOLANA.position.set(-0.55, 1.95, 1.1); NOLANA.scale.set(1.15 * k, 0.36 * k, 1);
    LANA.visible = true; LANA.position.set(-0.55, 1.95, 1.05); setH(LANA, 0.42 * k); }
  if (t >= 5.74 && t < B.come) { const k = smooth(at(t, 5.74, 5.94)); NOLECHE.visible = true; NOLECHE.position.set(1.35, 1.6, 1.1); NOLECHE.scale.set(1.15 * k, 0.36 * k, 1); }

  // ---- personas ----
  if (t < B.burlo) { put(P.pastor, 2.2, 2.6); pose(P.pastor, {face: 'happy', reach: [1.2, 1.2, 1.4], blink: t > 1.6 && t < 1.72}, ['straw']); }
  if (t >= B.burlo && t < B.lana) { put(P.v1, -1.25, 6.4); pose(P.v1, {face: 'happy', bob: 14 * Math.abs(Math.sin(t * 10)), tilt: 6 * Math.sin(t * 9), reach: [-0.8, 1.1, 4.2]}, ['cap']);
    put(P.v2, 0.0, 6.6); pose(P.v2, {face: t < 2.9 ? 'shock' : 'happy', bob: t < 2.9 ? 0 : 12 * Math.abs(Math.sin(t * 10 + 1)), tilt: -5}, ['bun']); }
  if (t >= B.hombros && t < B.noche) { put(P.pastor, 6.4, 1.0); const k = smooth(at(t, 8.9, 9.3)) * (1 - smooth(at(t, 9.9, 10.3)));
    pose(P.pastor, {face: 'smirk', tilt: 7 * k + 2 * Math.sin(t * 3), bob: -18 * k, reach: [6.4 + 0.42, 1.05 + 0.12 * k, 1.1], reachL: [6.4 - 0.42, 1.05 + 0.12 * k, 1.1], blink: t > 8.5 && t < 8.62}, ['straw']); }
  if (t >= B.hoy) { put(P.pastor, 1.6, 1.6); pose(P.pastor, {face: 'happy', reach: [0.9, 1.15, 0.9], blink: t > 30.2 && t < 30.32}, ['straw']); }

  POLLEN.pts.visible = !night; FIREFLY.pts.visible = night;
  const cf = camera.position.clone().add(camera.getWorldDirection(V(0, 0, 0)).multiplyScalar(4)); POLLEN.upd(cf, t, 0.4, 9); FIREFLY.upd(cf, t, 0.2, 9);
  views();
}

// ---------- cámara (sin rodear a los personajes: acercamientos, travellings, grúas y cambios de foco) ----------
const look = (a, b, la, lb) => k => { camera.position.set(...mix(a, b, smooth(k))); camera.lookAt(...mix(la, lb || la, smooth(k))); };
const shot = (from, to, env, cam, focus, zoom = {start: 0.92, creep: 0.08}, sb = 26) => ({from, to, zoom, focusOn: () => focus(),
  camera(t, k) { NOW = t; CUR.env = env; CUR.sb = sb; const f = focus(); CUR.fc = [f[0], 0, f[2]]; camera.updateMatrixWorld(); cam(k, t); camera.updateMatrixWorld(); story(t); }});
const shake = a => { camera.position.x += a * Math.sin(NOW * 47); camera.position.y += a * Math.sin(NOW * 61); };
const headOf = p => [p.m.position.x, FIG(p.h) * 0.59, p.m.position.z];
const at3 = a => [a.s.position.x, a.s.position.y + a.s.scale.y * 0.6, a.s.position.z];

const WORDS = `¿Por|0.0 qué|0.16 un|0.32 pastor|0.48 metió|0.72 un|1.06 burro|1.18 entre|1.36 sus|1.52 ovejas?|1.74 Todo|2.42 el|2.72 pueblo|2.92 se|3.16 burló|3.4 de|3.68 él.|3.82
Porque|4.24 un|4.48 burro|4.6 no|4.78 da|4.94 lana,|5.04 no|5.62 da|5.66 leche,|5.74 y|6.28 encima|6.38 se|6.78 come|6.96 el|7.14 pasto|7.28 del|7.56 rebaño.|7.68 Pero|8.32 él|8.5 solo|8.64 se|8.88 encogía|9.04 de|9.34 hombros.|9.46
Una|10.36 noche,|10.54 bajaron|11.1 los|11.5 coyotes|11.64 del|12.02 cerro.|12.24 Entraron|13.02 a|13.46 los|13.54 corrales|13.64 de|14.08 los|14.16 vecinos|14.28 y|14.64 se|14.88 llevaron|14.98 decenas|15.26 de|15.78 ovejas…|15.98
hasta|16.32 que|17.08 llegaron|17.3 a|17.72 su|17.84 cerca.|17.96 Y|18.68 ahí,|18.82 se|19.26 dieron|19.54 la|19.74 vuelta.|19.9 ¿Por|20.62 qué?|20.78 Porque|21.34 el|21.64 burro|21.78 odia|22.06 a|22.56 los|22.64 coyotes.|22.76
En|23.58 cuanto|23.8 los|23.96 ve,|24.22 rebuzna,|24.34 los|25.14 persigue|25.24 y|25.72 les|25.88 tira|26.06 patadas.|26.28 Y|27.06 las|27.26 ovejas|27.36 se|27.66 esconden|27.8 detrás|28.14 de|28.56 él.|28.66
Hoy,|28.84 miles|29.62 de|29.92 ganaderos|30.1 usan|30.54 burros|30.84 como|31.1 guardianes|31.28 de|31.9 sus|32.0 rebaños.|32.1`
  .split(/\s+/).map(s => { const [w, a] = s.split('|'); return [w, +a]; });
const CAPS = []; { let cur = [], end = 33.4;
  const flush = (nextT) => { if (!cur.length) return; CAPS.push([cur[0][1], Math.min(nextT, cur[cur.length - 1][1] + 1.1), cur.map(w => w[0]).join(' ')]); cur = []; };
  WORDS.forEach(([w, a], i) => { const txt = cur.map(c => c[0]).concat(w).join(' '); if (cur.length && txt.length > 16) flush(a); cur.push([w, a]); if (/[.?…»:,]$/.test(w) && txt.length > 9) flush(WORDS[i + 1] ? WORDS[i + 1][1] : end); });
  flush(end); }

L.play({
  seconds: 34.0, fade: 0, captions: CAPS,
  shots: [
    // gancho: grúa que baja desde el cielo al corral y descubre al burro entre las ovejas
    shot(0, B.burlo, 'dia', k => { const u = smooth(at(NOW, 0, B.burlo)); camera.position.set(lerp(9, 1.6, u), lerp(15, 1.35, Math.pow(u, 0.8)), lerp(24, 7.2, u)); camera.lookAt(...mix([0, 0, -2], [0.5, 0.9, 0.6], u)); },
         () => at3(DONK), {start: 0.95, creep: 0.05}, 26),
    // todo el pueblo se burló de él: los vecinos desde el otro lado de la cerca
    shot(B.burlo, B.lana, 'dia', look([-0.7, 1.2, 2.2], [-0.65, 1.22, 3.0], [-0.6, 1.2, 6.5]), () => headOf(P.v1), {start: 0.95, creep: 0.08, punches: [[3.4, 0.05, 0.25]]}, 14),
    // un burro no da lana, no da leche: travelling lateral junto al burro
    shot(B.lana, B.come, 'dia', look([-0.9, 1.05, 3.2], [1.5, 1.05, 3.0], [0.1, 1.15, 0.6], [0.8, 1.1, 0.6]), () => at3(DONK), {start: 0.95, creep: 0.05, punches: [[5.04, 0.04, 0.2], [5.74, 0.04, 0.2]]}, 14),
    // y encima se come el pasto: a ras del suelo, entre el pasto
    shot(B.come, B.hombros, 'dia', look([2.9, 0.28, 3.2], [2.3, 0.33, 2.5], [0.9, 0.55, 0.6]), () => [1.0, 0.6, 0.6], {start: 0.95, creep: 0.1}, 12),
    // pero él solo se encogía de hombros
    shot(B.hombros, B.noche, 'dia', look([6.2, 1.25, 4.6], [6.35, 1.22, 3.5], [6.4, 1.12, 1.0]), () => headOf(P.pastor), {start: 0.95, creep: 0.1}, 14),
    // una noche bajaron los coyotes del cerro
    shot(B.noche, B.entraron, 'noche', k => { const u = smooth(at(NOW, B.noche, B.entraron)); camera.position.set(lerp(-19.5, -18.5, u), lerp(2.0, 1.2, u), lerp(-3.5, -6.5, u)); camera.lookAt(...mix([-17.5, 5.0, -44], [-17, 0.7, -22], u)); },
         () => (NOW < B.bajaron + 0.4 ? [-11.6, 0.4, -29.5] : at3(KOY[1])), {start: 0.94, creep: 0.06}, 34),
    // entraron a los corrales de los vecinos: el gruñido de cerca
    shot(B.entraron, B.llevaron, 'noche', look([-26.3, 0.75, 1.9], [-26.4, 0.72, 0.6], [-26.5, 0.62, -3.6]), () => at3(KOY[0]), {start: 0.95, creep: 0.1, punches: [[13.1, 0.06, 0.3]]}, 14),
    // y se llevaron decenas de ovejas: travelling con la estampida
    shot(B.llevaron, B.hasta, 'noche', k => { const u = at(NOW, B.llevaron, B.hasta); camera.position.set(lerp(-24, -36, u), 1.1, 6.2); camera.lookAt(lerp(-25, -38, u), 0.6, -3); }, () => at3(KOY[0]), {start: 0.94, creep: 0.04}, 20),
    // hasta que llegaron a su cerca: desde adentro del corral, la cerca en primer plano
    shot(B.hasta, B.ahi, 'noche', look([-3.4, 1.25, 1.9], [-4.0, 1.18, 1.5], [-8.6, 0.35, 1.2]), () => at3(KOY[0]), {start: 0.95, creep: 0.1}, 16),
    // y ahí, se dieron la vuelta (cámara lenta)
    shot(B.ahi, B.porque, 'noche', look([-4.2, 1.25, 3.4], [-4.3, 1.2, 2.6], [-8.5, 0.4, 0.8], [-12, 0.4, 0]), () => at3(KOY[0]), {start: 0.96, creep: 0.05}, 18),
    // ¿por qué?: el burro aparece en la cerca
    shot(B.porque, B.odia, 'noche', look([-7.6, 1.0, 0.0], [-6.8, 1.05, 0.0], [-3.9, 1.15, 0.0]), () => at3(DONK), {start: 0.95, creep: 0.12}, 14),
    // porque el burro odia a los coyotes: contrapicado heroico
    shot(B.odia, B.rebuzna, 'noche', look([-6.4, 0.3, 0.9], [-5.9, 0.4, 0.5], [-3.9, 1.25, 0.0], [-3.9, 1.3, 0.0]), () => at3(DONK), {start: 0.95, creep: 0.08}, 14),
    // en cuanto los ve, rebuzna
    shot(B.rebuzna, B.persigue, 'noche', k => { look([-4.6, 1.1, 5.0], [-4.4, 1.12, 4.3], [-4.6, 0.95, 0.0])(k); if (NOW > 24.34 && NOW < 25.0) shake(0.02 * (1 - at(NOW, 24.34, 25.0))); },
         () => at3(DONK), {start: 0.95, creep: 0.08, punches: [[24.34, 0.1, 0.35]]}, 14),
    // los persigue: travelling a su lado
    shot(B.persigue, B.patadas, 'noche', k => { const u = at(NOW, B.persigue, B.patadas); camera.position.set(lerp(-7.6, -10.6, u), 0.9, 7.6); camera.lookAt(lerp(-7.8, -10.9, u), 0.7, 0.6); }, () => at3(DONK), {start: 0.95, creep: 0.03}, 14),
    // y les tira patadas
    shot(B.patadas, B.ovejas, 'noche', k => { look([-11.0, 0.95, 6.4], [-11.6, 1.05, 6.9], [-11.3, 0.8, 0.6], [-12.3, 1.2, 0.6])(k); if (NOW > 26.26 && NOW < 26.8) shake(0.035 * (1 - at(NOW, 26.26, 26.8))); },
         () => [-11.2, 0.8, 0.6], {start: 0.95, creep: 0.05, punches: [[26.28, 0.1, 0.3]]}, 14),
    // y las ovejas se esconden detrás de él: desde donde estaba el coyote
    shot(B.ovejas, B.hoy, 'noche', look([-7.4, 0.75, 0.0], [-6.3, 0.8, 0.0], [-2.8, 0.85, 0.0]), () => at3(DONK), {start: 0.95, creep: 0.1}, 14),
    // hoy, miles de ganaderos usan burros como guardianes: amanece y la grúa sube sobre los ranchos
    shot(B.hoy, B.end, 'amanecer', k => { const u = smooth(at(NOW, B.hoy, B.end)), w = Math.pow(u, 1.3); camera.position.set(lerp(0.6, 9, w), lerp(1.2, 22, w), lerp(5.6, 30, w)); camera.lookAt(...mix([0.5, 1.0, 0.6], [0, 0, -6], smooth(c01(u * 1.3)))); },
         () => at3(DONK), {start: 0.95, creep: 0.03}, 40),
  ],
  world(t) {},
});
