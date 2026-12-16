// «El hombre que golpeó una montaña» · 42 s, 9:16. Voz: voz.wav · música y efectos: sfx.wav (sfx.py).
// Historia real de Dashrath Manjhi (Gehlaur, Bihar, India): de 1960 a 1982 abrió solo, con martillo y cincel, un paso de 110 m en el cerro.
// Recortes, texturas y fondos generados por el usuario con Gemini (carpeta img/).
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#9cc8ee', fog: '#f2e2c0', fogDensity: 0.006, exposure: 1.12, focus: 4, blur: 5, bloom: [0.6, 0.5, 0.8], seed: 1960});
const {THREE, scene, camera, rnd, tex, add, INK, at, mix, smooth} = L;
camera.position.set(0, 3, 14);
const C = c => new THREE.Color(c), V = (x, y, z) => new THREE.Vector3(x, y, z);
const c01 = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k;
const back = x => { x = c01(x); const c1 = 1.3, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
const loader = new THREE.TextureLoader();
const img = (f, rep) => new Promise(ok => loader.load('/scene/img/' + f, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } ok(t); }));
const NAMES = ['arbol-neem', 'arbusto-seco', 'buey', 'cabra', 'cantaro-agua', 'carreta-bueyes', 'casa-adobe-1', 'casa-adobe-2', 'cesta-piedras', 'choza-paja', 'cincel',
  'flores-amarillas', 'gallina', 'lampara-aceite', 'letrero-camino', 'martillo', 'palmera', 'piedras-sueltas', 'roca-grande-1', 'roca-grande-2', 'roca-mediana', 'templo-pequeno'];
const T = Object.fromEntries(await Promise.all(NAMES.map(async n => [n, await img(n + '.png')])));
const [granT, tierraT, pastoT, caminoT, cortT] = await Promise.all(['roca-granito', 'tierra-seca', 'pasto-seco', 'camino-tierra', 'roca-cortada'].map(n => img(n + '.jpg', [1, 1])));
const PAN = Object.fromEntries(await Promise.all(['cerro-roca-dia', 'pueblo-india-dia', 'cerro-atardecer', 'noche-luna-estrellas', 'monzon-lluvia'].map(async n => [n, await img(n + '.jpg')])));
for (const k in PAN) { const im = PAN[k].image, W = 1024, Hh = 512, c = document.createElement('canvas'); c.width = W; c.height = Hh * 2; const g = c.getContext('2d');
  g.drawImage(im, 0, Hh, W, Hh); const d = g.getImageData(0, Hh, W, 12).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
  const n = d.length / 4, top = `rgb(${r / n | 0},${gg / n | 0},${b / n | 0})`, deep = `rgb(${r / n * 0.8 | 0},${gg / n * 0.88 | 0},${Math.min(255, b / n * 1.05) | 0})`;
  const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, deep); gr.addColorStop(1, top); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
  const fade = g.createLinearGradient(0, Hh, 0, Hh + 110); fade.addColorStop(0, top); fade.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = fade; g.fillRect(0, Hh, W, 110);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(4, 120 / 44); PAN[k] = t; }
// el letrero con su nombre, pintado sobre la piedra
{ const im = T['letrero-camino'].image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e07a1c'; g.fillRect(c.width * 0.2, c.height * 0.27, c.width * 0.6, 12);
  [['DASHRATH', 0.37], ['MANJHI', 0.47], ['PATH', 0.57]].forEach(([s, y]) => { g.font = `900 ${s === 'PATH' ? 92 : 84}px Arial Black, Arial, sans-serif`;
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillText(s, c.width / 2 + 3, c.height * y + 3); g.fillStyle = '#4a2a16'; g.fillText(s, c.width / 2, c.height * y); });
  g.fillStyle = '#e07a1c'; g.fillRect(c.width * 0.2, c.height * 0.645, c.width * 0.6, 12);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; T['letrero-camino'] = t; }
T.cruz = tex(256, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 34); g.fill(); g.stroke();
  g.fillStyle = '#d8232a'; g.fillRect(w / 2 - 28, 46, 56, h - 92); g.fillRect(46, h / 2 - 28, w - 92, 56); });

// ---------- el terreno: llanura, pueblo al sur y el cerro de roca que lo separa de todo ----------
const hsh = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x, z) => { const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  return lerp(lerp(hsh(i, j), hsh(i + 1, j), ux), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), ux), uz) * 2 - 1; };
const fbm = (x, z) => vn(x, z) * 0.5 + vn(x * 2.03 + 5.2, z * 2.03 + 1.3) * 0.25 + vn(x * 4.1 + 9.1, z * 4.1 + 3.7) * 0.125 + vn(x * 8.3 + 2.2, z * 8.3 + 7.7) * 0.0625;
const RIDGE = (x, z) => { const E = 1 - smooth(c01((Math.abs(x) - 12) / 8)); if (E <= 0) return 0;
  const pk = 1 + 0.2 * Math.sin(x * 0.31 + 0.7) + 0.12 * Math.sin(x * 0.83 + 2.1), zc = 0.8 * Math.sin(x * 0.12);
  const d = (z - zc) / (4.4 * (0.75 + 0.25 * E)), q = 1 - d * d; if (q <= 0) return 0;
  const prof = q ** 0.7, n = fbm(x * 0.45, z * 0.45), n2 = fbm(x * 1.3 + 3, z * 1.3 + 8), bl = Math.max(0, vn(x * 0.9 + 4, z * 0.9 - 2));
  return E * prof * (6.2 * pk * (1 + 0.16 * n) + 0.7 * n2 + 0.9 * bl * bl); };
const BASE = (x, z) => 0.03 * fbm(x * 0.5, z * 0.5) + 0.25 * fbm(x * 0.08 + 1, z * 0.08) * c01((Math.hypot(x, z - 10) - 8) / 10)
  + 1.6 * smooth(c01((Math.hypot(x, z) - 26) / 12)) * (0.6 + 0.4 * fbm(x * 0.1, z * 0.1));
let ZF = 4.7;                                                       // hasta dónde llegó el corte (avanza de sur a norte)
const cutMask = (x, z) => (1 - smooth(c01((Math.abs(x) - 1.15) / 0.3))) * smooth(c01((z - ZF + 0.12) / 0.24));
const FLOOR = (x, z) => BASE(x, z) + 0.03;
const Hs = (x, z) => { const b = BASE(x, z), s = b + RIDGE(x, z), m = cutMask(x, z); return s + (Math.min(s, b + 0.03) - s) * m; };
const pathOff = z => 0.35 * Math.sin(z * 0.4) * c01((Math.abs(z) - 5) / 3);
const NX = 320, NZ = 400;
const geo = new THREE.PlaneGeometry(2, 80, NX, NZ); geo.rotateX(-Math.PI / 2);
const PA = geo.attributes.position, NV = PA.count, X = new Float32Array(NV), Z = new Float32Array(NV), S0 = new Float32Array(NV), B0 = new Float32Array(NV), W0 = new Float32Array(NV * 4), CUTV = [];
for (let i = 0; i < NV; i++) { const u = PA.getX(i), x = 40 * (0.4 * u + 0.6 * u * u * u), z = PA.getZ(i), b = BASE(x, z), r = RIDGE(x, z);
  X[i] = x; Z[i] = z; B0[i] = b; S0[i] = b + r; PA.setXYZ(i, x, b + r, z);
  const rock = smooth(c01((r - 0.12) / 0.5)), pth = (Math.abs(z) > 4 && Math.abs(z) < 20 ? 1 - smooth(c01((Math.abs(x - pathOff(z)) - 0.8 - 0.25 * fbm(x * 2, z * 2)) / 0.25)) : 0) * (1 - rock);
  W0.set([rock, Math.max(0, 1 - rock - pth), pth, 0], i * 4); if (Math.abs(x) < 1.6 && r > 0.001) CUTV.push(i); }
const WA = new THREE.BufferAttribute(W0.slice(), 4); geo.setAttribute('wts', WA);
const TU = {tR: {value: granT}, tD: {value: tierraT}, tG: {value: pastoT}, tP: {value: caminoT}, tC: {value: cortT}, uWet: {value: 0}};
const terrM = new THREE.MeshLambertMaterial({color: '#ffffff'});
terrM.onBeforeCompile = sh => { Object.assign(sh.uniforms, TU);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 wts; varying vec4 vWt; varying vec3 vWp;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWt = wts; vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tR, tD, tG, tP, tC; uniform float uWet; varying vec4 vWt; varying vec3 vWp;')
    .replace('#include <map_fragment>', `
      vec2 vU = vec2(vWp.x + 0.6 * vWp.y, vWp.z - 0.6 * vWp.y) * 0.25;
      float gN = smoothstep(-0.2, 0.4, sin(vWp.x * 0.21 + 1.3) * sin(vWp.z * 0.17 + 0.4) + 0.4 * sin(vWp.x * 0.05 - vWp.z * 0.07));
      vec3 dirt = mix(texture2D(tD, vU * 0.8).rgb, texture2D(tG, vU * 1.1).rgb, gN);
      vec3 tc = texture2D(tR, vU * 0.6).rgb * vWt.x + dirt * vWt.y + texture2D(tP, vU).rgb * vWt.z + texture2D(tC, vU * 0.8).rgb * 1.12 * vWt.w;
      tc /= max(0.001, vWt.x + vWt.y + vWt.z + vWt.w);
      diffuseColor.rgb *= tc * (1.0 - 0.4 * uWet);`); };
const ground = add(geo, terrM, [0, 0, 0], [0, 0, 0], true);
let lastZF = null;
function setZF(z) { z = Math.round(z * 100) / 100; if (z === lastZF) return; lastZF = ZF = z;
  for (const i of CUTV) { const x = X[i], zz = Z[i], s = S0[i], b = B0[i], m = cutMask(x, zz), y = s + (Math.min(s, b + 0.03) - s) * m; PA.setY(i, y);
    if (m > 0.03) WA.setXYZW(i, 0, 0, y - b > 0.1 ? 0 : 1, y - b > 0.1 ? 1 : 0); else WA.setXYZW(i, W0[i * 4], W0[i * 4 + 1], W0[i * 4 + 2], 0); }
  PA.needsUpdate = true; WA.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); }
setZF(4.7);
const sky = add(new THREE.CylinderGeometry(40, 40, 120, 96, 1, true), new THREE.MeshBasicMaterial({map: PAN['cerro-roca-dia'], side: THREE.BackSide, fog: false}), [0, 54, 0], [0, 0, 0], false);
const glowT = tex(256, 256, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,245,1)'); r.addColorStop(0.12, 'rgba(255,245,200,1)');
  r.addColorStop(0.3, 'rgba(255,210,120,0.45)'); r.addColorStop(1, 'rgba(255,180,90,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const glowS = (s, col = '#ffffff') => { const m = new THREE.Sprite(new THREE.SpriteMaterial({map: glowT, transparent: true, depthWrite: false, fog: false, toneMapped: false, color: col, blending: THREE.AdditiveBlending}));
  m.scale.set(s, s, 1); m.layers.set(L.AIR); scene.add(m); return m; };
const sunS = glowS(9); sunS.material.blending = THREE.NormalBlending;

// ---------- recortes (siempre de frente, asentados en el suelo, con sombra de contacto) ----------
const BLOB = new THREE.MeshBasicMaterial({transparent: true, depthWrite: false, opacity: 0.5, fog: false, color: '#2e2410',
  alphaMap: tex(128, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, '#fff'); r.addColorStop(0.55, '#888'); r.addColorStop(1, '#000');
    g.fillStyle = r; g.fillRect(0, 0, w, h); })});
BLOB.alphaMap.wrapS = BLOB.alphaMap.wrapT = THREE.ClampToEdgeWrapping; BLOB.alphaMap.colorSpace = THREE.NoColorSpace;
const SPR = [];
function spr(key, x, z, h, opts = {}) {
  const t = T[key], m = new THREE.SpriteMaterial({map: t, alphaTest: 0.5});
  const s = new THREE.Sprite(m); s.center.set(0.5, opts.mid ? 0.5 : 0); s.userData.ar = t.image.width / t.image.height; s.userData.h = h; s.userData.flip = opts.flip ? -1 : 1;
  s.scale.set(h * s.userData.ar * s.userData.flip, h, 1); s.position.set(x, opts.y ?? Hs(x, z) - 0.02 * h, z); s.layers.set(L.AIR); scene.add(s);
  m.userData.base = C(opts.tint || '#ffffff'); SPR.push(m);
  if (opts.shadow) { const w = h * s.userData.ar * opts.shadow; const b = add(new THREE.PlaneGeometry(w, w * 0.5), BLOB, [x + 0.06 * w, Hs(x, z) + 0.02, z + 0.08 * w], [-Math.PI / 2, 0, 0], false);
    b.layers.set(L.AIR); s.userData.blob = b; }
  return s;
}
function grow(s, g) { const h = s.userData.h * g + 1e-4; s.scale.set(h * s.userData.ar * s.userData.flip, h, 1);
  if (s.userData.blob) { s.userData.blob.scale.setScalar(g + 1e-4); s.userData.blob.visible = g > 0.01; } s.visible = g > 0.01; }
function moveTo(s, x, z, y) { const g = Hs(x, z); s.position.set(x, y ?? g - 0.02 * s.userData.h, z); if (s.userData.blob) s.userData.blob.position.set(x, g + 0.02, z + 0.05); }
function show(s, on) { s.visible = on; if (s.userData.blob) s.userData.blob.visible = on; }

// el pueblo (sur)
const HUT = {x: -3.6, z: 7.0}, TOOL = {x: -2.25, z: 8.35}, SIGN = {x: 2.15, z: 5.45}, OLDP = {x: 1.05, z: 6.05};
const clear = [[0, 0, 0]];
const free = (x, z, r = 1.2) => Math.abs(x - pathOff(z)) > 1.7 + r * 0.3 && !(Math.abs(x) < 2.7 && Math.abs(z) < 7.5) && clear.every(([a, b, rr]) => Math.hypot(x - a, z - b) > rr + r);
const place = (key, x, z, h, o = {}) => { clear.push([x, z, h * 0.35]); return spr(key, x, z, h, {shadow: 0.8, ...o}); };
const hut = place('choza-paja', HUT.x, HUT.z, 2.3);
place('casa-adobe-1', -6.6, 10.6, 2.8); place('casa-adobe-2', 6.9, 9.6, 2.4); place('casa-adobe-1', 8.6, 13.2, 2.6, {flip: true}); place('choza-paja', -9.2, 8.3, 2.2, {flip: true});
place('choza-paja', 7.4, 7.1, 2.0); place('casa-adobe-2', -3.4, 14.6, 2.4, {flip: true}); place('templo-pequeno', 2.6, 16.6, 3.6);
for (const [x, z, h] of [[-5.1, 12.9, 5.2], [-1.4, 17.4, 5.8], [5.7, 14.6, 5.5], [10.6, 9.6, 5.0], [-10.6, 12.1, 5.4], [12.2, 15.2, 5.8], [-7.9, 16.6, 6.0], [2.4, 12.4, 4.6], [-12.5, 6.5, 5.6], [13.5, 6.0, 5.2]])
  place('palmera', x, z, h, {shadow: 0.5, flip: rnd() < 0.5});
for (const [x, z, h] of [[-7.5, 6.3, 4.2], [9.9, 5.9, 4.0], [4.2, 19.5, 4.6], [-12, 17, 4.4], [15.5, 11, 4.4]]) place('arbol-neem', x, z, h, {shadow: 0.6, flip: rnd() < 0.5});
const ox = place('buey', 6.4, 10.9, 1.35), cart = place('carreta-bueyes', 7.9, 11.4, 1.45, {flip: true});
const goats = [place('cabra', -5.2, 9.0, 0.75), place('cabra', -5.9, 9.6, 0.62, {flip: true})], hens = [place('gallina', 1.7, 7.9, 0.42), place('gallina', 2.1, 8.4, 0.36, {flip: true})];
place('cantaro-agua', -2.6, 7.2, 0.45); place('flores-amarillas', 2.0, 16.0, 0.5); place('flores-amarillas', 3.3, 16.1, 0.45, {flip: true});
const toolRock = spr('roca-mediana', TOOL.x, TOOL.z, 0.48, {shadow: 0.9});
// el otro lado (norte): el pueblo con el médico
place('casa-adobe-2', -3.2, -15, 2.4); place('casa-adobe-1', 2.6, -16.6, 2.6); const clinic = place('casa-adobe-2', 5.6, -14, 2.6, {flip: true}); place('templo-pequeno', -6.6, -17.2, 3.2);
place('palmera', -1.2, -19, 5.5); place('palmera', 8.2, -17.4, 5.0); place('arbol-neem', -9, -13.5, 4.2);
const cross = spr('cruz', 5.6, -14, 1.3, {y: Hs(5.6, -14) + 2.9});
// vegetación y rocas: llanura, faldas y laderas del cerro
for (let i = 0, tries = 0; i < 70 && tries < 3000; tries++) { const x = (rnd() * 2 - 1) * 30, z = (rnd() * 2 - 1) * 26; if (RIDGE(x, z) > 0.3 || !free(x, z, 0.6) || Math.hypot(x, z) > 32) continue;
  const k = rnd(); if (k < 0.55) spr('arbusto-seco', x, z, 0.7 + rnd() * 0.7, {shadow: 0.7, flip: rnd() < 0.5}); else if (k < 0.75) place('palmera', x, z, 4.5 + rnd() * 1.5, {shadow: 0.5, flip: rnd() < 0.5});
  else if (k < 0.85) place('arbol-neem', x, z, 3.6 + rnd(), {shadow: 0.6}); else spr(rnd() < 0.5 ? 'roca-grande-2' : 'roca-mediana', x, z, 0.5 + rnd() * 0.6, {shadow: 0.8}); i++; }
for (let i = 0, tries = 0; i < 46 && tries < 4000; tries++) { const x = (rnd() * 2 - 1) * 19, z = (rnd() * 2 - 1) * 5.5, r = RIDGE(x, z); if (r < 0.15 || Math.abs(x) < 2.6) continue;
  const k = rnd(); spr(k < 0.35 ? 'roca-grande-1' : k < 0.6 ? 'roca-grande-2' : k < 0.8 ? 'roca-mediana' : 'arbusto-seco', x, z, (k < 0.8 ? 0.8 + rnd() * 1.6 : 0.6 + rnd() * 0.5) * (r > 3 ? 1.3 : 1), {shadow: 0.6, flip: rnd() < 0.5}); i++; }
for (const [x, z, h, k] of [[-2.2, 4.9, 1.5, 'roca-grande-1'], [2.5, 4.7, 1.3, 'roca-grande-2'], [-3.1, 5.6, 0.9, 'roca-mediana'], [3.4, 5.4, 0.8, 'roca-mediana'], [-2.0, -4.9, 1.4, 'roca-grande-2'], [2.3, -4.8, 1.6, 'roca-grande-1']])
  spr(k, x, z, h, {shadow: 0.7, flip: x > 0});
const pile = spr('piedras-sueltas', 1.95, 5.05, 0.5, {shadow: 0.9}), basket = spr('cesta-piedras', 0, 0, 0.42, {shadow: 0.9});
const sign = spr('letrero-camino', SIGN.x, SIGN.z, 1.2, {shadow: 0.8}), flowers = [spr('flores-amarillas', SIGN.x + 0.35, SIGN.z + 0.25, 0.42), spr('flores-amarillas', SIGN.x - 0.4, SIGN.z + 0.3, 0.36, {flip: true})];
const lampS = spr('lampara-aceite', 0, 0, 0.26, {shadow: 0.9}), flame = glowS(0.5, '#ffb050');
// herramientas
const hammer = spr('martillo', 0, 0, 0.42, {mid: true, y: 0}), chisel = spr('cincel', 0, 0, 0.26, {mid: true, y: 0});
const potHead = spr('cantaro-agua', 0, 0, 0.36, {y: 0}), potFall = spr('cantaro-agua', 0, 0, 0.36, {mid: true, y: 0}), brokenPot = spr('cantaro-agua', 0, 0, 0.36, {shadow: 0.8});
// los de hoy pasan por el camino
const ox2 = spr('buey', 0, 0, 1.3, {shadow: 0.7}), cart2 = spr('carreta-bueyes', 0, 0, 1.4, {shadow: 0.7}), goat2 = spr('cabra', 0, 0, 0.62, {shadow: 0.8}), pot2 = spr('cantaro-agua', 0, 0, 0.32, {y: 0});

// ---------- rótulos en el mapa y rutas ----------
function label(text, col, w) { const t = tex(1024, 256, (g, W, Hh) => { g.font = '900 150px Arial Black, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 30; g.strokeStyle = '#2a1608'; g.lineJoin = 'round'; g.strokeText(text, W / 2, Hh / 2); g.fillStyle = col; g.fillText(text, W / 2, Hh / 2); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: t, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false})); s.userData.w = w;
  s.scale.set(w, w / 4, 1); s.renderOrder = 50; s.layers.set(L.AIR); scene.add(s); s.visible = false; return s; }
const lab55 = label('55 km', '#ffb347', 9), lab15 = label('15 km', '#8dff7a', 8);
const S = (x, z) => BASE(x, z) + RIDGE(x, z);
const route = (pts, col, y, r) => { const cv = new THREE.CatmullRomCurve3(pts.map(([x, z]) => V(x, y(x, z), z))), g = new THREE.TubeGeometry(cv, 500, r, 8);
  const m = add(g, new THREE.MeshBasicMaterial({color: col, toneMapped: false, fog: false}), [0, 0, 0], [0, 0, 0], false); m.visible = false; return {cv, g, m, head: glowS(2.4, '#fff0c0'), n: g.index.count}; };
const R55 = route([[0, 9.5], [5, 9.2], [11, 8.0], [17, 6.6], [21.5, 3.6], [23, 0], [21.5, -3.8], [16, -7.6], [9, -10.6], [3, -13], [0.5, -14.2]], C('#ff8a2a').multiplyScalar(1.6), (x, z) => S(x, z) + 0.3, 0.3);
const R15 = route([[0, 9.5], [0, 5], [0, 0], [0, -5], [0, -10], [0.5, -14.2]], C('#62ff4a').multiplyScalar(1.05), (x, z) => FLOOR(x, z) + 0.25, 0.2);
function reveal(r, k) { r.m.visible = k > 0; r.head.visible = k > 0 && k < 1; r.g.setDrawRange(0, Math.floor(r.n * c01(k) / 48) * 48); if (k > 0) r.head.position.copy(r.cv.getPointAt(c01(k))); }

// ---------- partículas: chispas, astillas, polvo, lluvia, rayos de luz ----------
const starT = tex(64, 64, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, '#fff'); r.addColorStop(0.25, 'rgba(255,220,150,0.95)'); r.addColorStop(1, 'rgba(255,160,60,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h); });
const puffT = tex(128, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,245,225,0.85)'); r.addColorStop(0.5, 'rgba(240,220,190,0.4)'); r.addColorStop(1, 'rgba(230,210,180,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h); });
const pebT = tex(64, 64, (g, w, h) => { g.beginPath(); [[10, 30], [24, 8], [50, 14], [56, 38], [34, 56], [12, 50]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath();
  g.fillStyle = '#b8a48a'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#8a7560'; g.fillRect(30, 30, 18, 14); });
const mkS = (map, add2, col) => { const m = new THREE.SpriteMaterial({map, transparent: true, depthWrite: false, fog: false, toneMapped: !add2, blending: add2 ? THREE.AdditiveBlending : THREE.NormalBlending});
  if (col) m.color.copy(col); const s = new THREE.Sprite(m); s.layers.set(L.AIR); scene.add(s); s.visible = false; return s; };
const SPARK = Array.from({length: 46}, () => ({s: mkS(starT, true, new THREE.Color(1.8, 1.2, 0.55)), v: V(rnd() * 2 - 1, rnd() * 1.4 + 0.2, rnd() * 0.8 + 0.4).normalize(), sp: 0.5 + rnd()}));
const CHIP = Array.from({length: 14}, () => ({s: mkS(pebT, false), v: V(rnd() * 2 - 1, rnd() + 0.3, rnd() * 0.8 + 0.3).normalize(), sp: 0.4 + rnd() * 0.6, sz: 0.025 + rnd() * 0.03}));
CHIP.forEach(c => { c.s.material.alphaTest = 0.5; c.s.material.transparent = false; });
const PUFF = Array.from({length: 7}, (_, i) => ({s: mkS(puffT, false), v: V(Math.cos(i * 0.9) * 0.6, 0.5 + 0.1 * i, 0.6 + Math.sin(i * 1.3) * 0.3)}));
const FRAG = Array.from({length: 54}, (_, i) => { const big = i < 22, s = big ? spr('roca-mediana', 0, 0, 0.12 + rnd() * 0.32, {mid: true, y: -50}) : mkS(pebT, false);
  if (!big) { s.material.alphaTest = 0.5; s.material.transparent = false; s.userData.h = 0.06 + rnd() * 0.08; s.userData.ar = 1; s.userData.flip = 1; }
  return {s, p: V((rnd() * 2 - 1) * 1.05, 0.2 + rnd() * 3.2, -3.6 - rnd() * 0.8), v: V((rnd() * 2 - 1) * 1.6, rnd() * 2.2, i % 4 ? -(1.5 + rnd() * 3) : 1.2 + rnd() * 1.5), rot: (rnd() * 2 - 1) * 4}; });
const CLOUD = Array.from({length: 16}, (_, i) => ({s: mkS(puffT, false), p: V((rnd() * 2 - 1) * 1.0, 0.4 + rnd() * 2.6, -3.8 - rnd() * 0.6), v: V((rnd() * 2 - 1) * 0.6, 0.15 + rnd() * 0.4, (rnd() < 0.6 ? 1 : -1) * (0.4 + rnd() * 0.8))}));
const motes = L.dust(240, [-2.5, 0.2, -6], [2.5, 4.5, 7], '#fff2cc', 0.03, 0.6);
const rain = L.rain({count: 1700, from: [-6, -0.5, -2], to: [7, 9, 12], length: 0.5, speed: 16, opacity: 0.5}); rain.visible = false;
const rayT = tex(64, 256, (g, w, h) => { const gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(255,255,255,0)'); gx.addColorStop(0.5, 'rgba(255,255,255,1)'); gx.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gx; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; const gy = g.createLinearGradient(0, 0, 0, h); gy.addColorStop(0, 'rgba(0,0,0,0)'); gy.addColorStop(0.3, '#000'); gy.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gy; g.fillRect(0, 0, w, h); });
const RAYS = Array.from({length: 8}, (_, i) => { const m = add(new THREE.PlaneGeometry(0.55 + rnd() * 0.5, 12), new THREE.MeshBasicMaterial({map: rayT, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, color: '#ffcf90', side: THREE.DoubleSide}), [0, -40, 0], [0, 0, 0], false);
  m.layers.set(L.AIR); return {m, x: (i / 7 - 0.5) * 1.8, y: 0.8 + rnd() * 3.2}; });
const burstS = glowS(1, '#ffd7a0'), burst = new THREE.PointLight('#ffcf90', 0, 16, 1.2); burst.position.set(0, 2, -5); scene.add(burst);
// viñeta del recuerdo
const vigT = tex(256, 512, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, h * 0.18, w / 2, h / 2, h * 0.56); r.addColorStop(0, 'rgba(90,50,20,0)'); r.addColorStop(1, 'rgba(70,38,14,0.85)');
  g.fillStyle = r; g.fillRect(0, 0, w, h); });
const vig = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.74), new THREE.MeshBasicMaterial({map: vigT, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false}));
vig.renderOrder = 60; vig.layers.set(L.AIR); scene.add(vig);

// ---------- luz ----------
const hemi = new THREE.HemisphereLight('#fff6e6', '#b08a60', 1.05); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d0', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 110; scene.add(sun, sun.target);
const lamp = new THREE.PointLight('#ffa040', 0, 7, 1.5); scene.add(lamp);
const ENV = {
  hook: {pan: 'cerro-atardecer', sun: '#ffc890', si: 2.7, dir: [0.8, 0.36, 0.5], sky: '#ffe0c0', gnd: '#8a6040', hi: 0.95, fog: '#f6c89a', fd: 0.008, tint: '#ffe6cc'},
  dia: {pan: 'cerro-roca-dia', sun: '#fff1d6', si: 2.5, dir: [0.55, 0.7, 0.45], sky: '#fff6e6', gnd: '#b08a60', hi: 1.05, fog: '#f3e2c0', fd: 0.006, tint: '#ffffff'},
  pueblo: {pan: 'pueblo-india-dia', sun: '#fff1d6', si: 2.5, dir: [0.55, 0.7, 0.45], sky: '#fff6e6', gnd: '#b08a60', hi: 1.05, fog: '#f3e2c0', fd: 0.006, tint: '#ffffff'},
  sol: {pan: 'cerro-roca-dia', sun: '#fff4dc', si: 3.4, dir: [0.25, 0.95, 0.3], sky: '#fffaf0', gnd: '#c09a6a', hi: 1.15, fog: '#fff0d2', fd: 0.01, tint: '#fff6e8'},
  lluvia: {pan: 'monzon-lluvia', sun: '#a9b8cc', si: 0.9, dir: [-0.3, 0.8, -0.5], sky: '#9aa8bd', gnd: '#4a4a40', hi: 1.15, fog: '#748090', fd: 0.026, tint: '#a6b0c2', wet: 1},
  noche: {pan: 'noche-luna-estrellas', sun: '#8fa8ff', si: 0.75, dir: [-0.5, 0.6, -0.3], sky: '#4a5a90', gnd: '#1c1c2a', hi: 0.6, fog: '#26304e', fd: 0.02, tint: '#7f8cc0'},
  ocaso: {pan: 'cerro-atardecer', sun: '#ffb070', si: 2.8, dir: [-0.25, 0.32, -0.9], sky: '#ffd6b0', gnd: '#6a4a38', hi: 0.95, fog: '#f4b890', fd: 0.009, tint: '#ffd8b8'},
  recuerdo: {pan: 'cerro-roca-dia', sun: '#ffe0b0', si: 2.3, dir: [0.6, 0.6, 0.5], sky: '#ffe9c8', gnd: '#a08060', hi: 1.1, fog: '#f0d8b0', fd: 0.016, tint: '#f7dcb4'},
  mapa: {pan: 'cerro-roca-dia', sun: '#fff1d6', si: 2.5, dir: [0.5, 0.75, 0.4], sky: '#fff6e6', gnd: '#b08a60', hi: 1.05, fog: '#f3e2c0', fd: 0.008, tint: '#ffffff'},
  anochecer: {pan: 'cerro-atardecer', sun: '#ff9060', si: 1.9, dir: [-0.5, 0.2, -0.85], sky: '#d8a0a8', gnd: '#4a3a40', hi: 1.0, fog: '#b07a80', fd: 0.014, tint: '#cfa4aa'},
};
ENV.lapso = ENV.dia;
const CUR = {env: 'dia', sb: 10, fc: [0, 0, 4]}; var NOW = 0;
const tintC = new THREE.Color();
function light(t) {
  const e = ENV[CUR.env]; let pan = e.pan, si = e.si, hi = e.hi, fd = e.fd; const sunCol = C(e.sun), dir = V(...e.dir), sk = C(e.sky), fog = C(e.fog); tintC.set(e.tint);
  if (CUR.env === 'lapso') { const f = ((t - 22.25) / 1.55 * 5) % 1, el = Math.sin(Math.PI * f), n = ENV.noche;     // días y noches que pasan
    si *= 0.2 + 0.9 * el; hi *= 0.5 + 0.55 * el; sunCol.lerp(C('#ff9a5a'), 1 - el); tintC.lerp(C(n.tint), 1 - el); sk.lerp(C(n.sky), 1 - el); fog.lerp(C(n.fog), 1 - el);
    dir.set(-Math.cos(Math.PI * f) * 0.8, 0.15 + 0.7 * el, 0.3).normalize(); pan = el > 0.35 ? 'cerro-roca-dia' : 'noche-luna-estrellas'; }
  if (CUR.env === 'lluvia') for (const f of [20.78, 21.22]) { const k = Math.max(0, 1 - Math.abs(t - f) / 0.08); hi += 3.0 * k; tintC.lerp(C('#ffffff'), k); }
  dir.normalize(); sky.material.map = PAN[pan];
  const fc = V(...CUR.fc); sun.color.copy(sunCol); sun.intensity = si; sun.target.position.copy(fc); sun.position.copy(fc).addScaledVector(dir, 50);
  const sc = sun.shadow.camera; if (sc.right !== CUR.sb) { sc.left = sc.bottom = -CUR.sb; sc.right = sc.top = CUR.sb; sc.updateProjectionMatrix(); }
  hemi.color.copy(sk); hemi.groundColor.set(e.gnd); hemi.intensity = hi; scene.fog.color.copy(fog); scene.fog.density = fd; TU.uWet.value = e.wet || 0;
  sunS.visible = !['lluvia', 'noche', 'anochecer'].includes(CUR.env) && dir.y > 0.08; sunS.position.copy(camera.position).addScaledVector(dir, 36); sunS.material.color.copy(sunCol).multiplyScalar(0.9);
  SPR.forEach(m => { m.color.copy(m.userData.base).multiply(tintC); });
}

// ---------- personas ----------
const FIG = h => h * 2100 / 2000;
const mk = (looks, h) => { const m = L.person({hat: false, apron: false, flour: false, zip: false, holding: 'none', buttons: false, tie: null, ...looks}, [0, 0, 0], h, 0.14);
  return {m, sh: scene.children[scene.children.length - 1], h}; };
const dash = mk({seed: 60, hair: '#15100c', top: '#efe7d6', topShade: '#cbbfa6', face: 'tired'}, 1.62);
const wife = mk({seed: 72, hair: '#120c08', top: '#e0405a', topShade: '#b02c44', face: 'happy'}, 1.5);
const vil = [mk({seed: 5, hair: '#2a1a10', top: '#3b7dc4', topShade: '#2d5f98', face: 'happy'}, 1.62), mk({seed: 8, hair: '#24160e', top: '#e2a13a', topShade: '#b87e24', face: 'happy'}, 1.55),
  mk({seed: 12, hair: '#1e140c', top: '#7a9a4a', topShade: '#5a7a34', face: 'happy'}, 1.6)];
const woman2 = mk({seed: 33, hair: '#140c08', top: '#f2c230', topShade: '#c89a1a', face: 'happy'}, 1.48), man2 = mk({seed: 36, hair: '#20160e', top: '#f6f2ea', topShade: '#d0c8b8', face: 'happy'}, 1.6);
const ALLP = [dash, wife, ...vil, woman2, man2];
function put(p, x, z, y) { const g = y ?? Hs(x, z); p.m.position.set(x, g + FIG(p.h) / 2, z); p.sh.position.set(x, g + 0.012, z + 0.02); p.on = true; p.g = g; }
function hide(p) { p.m.position.set(0, -40, 0); p.sh.position.set(0, -40, 0); p.on = false; }
function overlay(p, kind, col) {
  const g = p.m.userData.canvas.getContext('2d'); g.save(); g.lineWidth = 11; g.strokeStyle = INK; g.lineJoin = 'round';
  if (kind === 'must') { g.lineWidth = 8; g.fillStyle = col; g.beginPath(); g.moveTo(500, 850); g.bezierCurveTo(478, 840, 452, 842, 442, 860); g.bezierCurveTo(436, 872, 446, 878, 454, 870);
    g.bezierCurveTo(468, 862, 486, 866, 500, 870); g.bezierCurveTo(514, 866, 532, 862, 546, 870); g.bezierCurveTo(554, 878, 564, 872, 558, 860); g.bezierCurveTo(548, 842, 522, 840, 500, 850); g.closePath(); g.fill(); g.stroke(); }
  else if (kind === 'beard') { g.beginPath(); g.moveTo(420, 900); g.bezierCurveTo(430, 990, 570, 990, 580, 900); g.bezierCurveTo(550, 925, 450, 925, 420, 900); g.closePath(); g.fillStyle = col; g.fill(); g.stroke(); }
  else if (kind === 'gamcha') { g.beginPath(); g.moveTo(600, 945); g.lineTo(700, 960); g.lineTo(640, 1290); g.lineTo(560, 1270); g.closePath(); g.fillStyle = '#c8302c'; g.fill(); g.stroke();
    g.lineWidth = 9; g.strokeStyle = '#f4efe4'; for (let y = 1000; y < 1260; y += 52) { g.beginPath(); g.moveTo(600 - (y - 1000) * 0.15, y); g.lineTo(690 - (y - 1000) * 0.2, y + 14); g.stroke(); } }
  else if (kind === 'turban') { g.beginPath(); g.moveTo(262, 640); g.bezierCurveTo(240, 420, 760, 420, 738, 640); g.bezierCurveTo(600, 600, 400, 600, 262, 640); g.closePath(); g.fillStyle = col; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(300, 590); g.bezierCurveTo(420, 520, 600, 520, 700, 600); g.stroke(); }
  else if (kind === 'topi') { g.beginPath(); g.moveTo(330, 590); g.lineTo(350, 470); g.bezierCurveTo(450, 440, 560, 440, 650, 470); g.lineTo(670, 590); g.bezierCurveTo(560, 570, 440, 570, 330, 590); g.closePath(); g.fillStyle = col; g.fill(); g.stroke(); }
  else if (kind === 'veil') { g.beginPath(); g.moveTo(228, 1000); g.bezierCurveTo(200, 700, 250, 470, 500, 455); g.bezierCurveTo(750, 470, 800, 700, 772, 1000); g.lineTo(712, 990);
    g.bezierCurveTo(745, 800, 720, 610, 500, 590); g.bezierCurveTo(280, 610, 255, 800, 288, 990); g.closePath(); g.fillStyle = col; g.fill(); g.stroke();
    g.lineWidth = 14; g.strokeStyle = '#f2c230'; g.beginPath(); g.moveTo(296, 975); g.bezierCurveTo(265, 800, 290, 615, 500, 602); g.bezierCurveTo(710, 615, 735, 800, 704, 975); g.stroke(); }
  else if (kind === 'bindi') { g.fillStyle = '#d0102a'; g.beginPath(); g.arc(500, 668, 13, 0, 7); g.fill(); }
  g.restore(); p.m.userData.tex.needsUpdate = true;
}
function pose(p, set, kinds) { L.face(p.m); L.act(p.m, set); kinds.forEach(k => k && overlay(p, ...k)); }
const HAIR = t => t < 22.3 || (t >= 28.1 && t < 37.55) ? 0 : t < 23.7 ? smooth(at(t, 22.3, 23.7)) : 1;
const hairCol = a => '#' + C('#15100c').lerp(C('#7c7670'), c01(a * 2)).lerp(C('#ecebe6'), c01(a * 2 - 1)).getHexString();
const dashLook = t => { const a = HAIR(t), hc = hairCol(a); const fc = '#' + C(hc).multiplyScalar(0.84).getHexString(); return {hair: hc, kinds: [['gamcha'], ['must', fc]]}; };

// ---------- el desenfoque y el trazo también ven los recortes ----------
{ const Rr = L.renderer, orig = Rr.render.bind(Rr); let edgeRT = null, wrote = false;
  Rr.render = (s, c) => {
    if (s === scene && scene.overrideMaterial) { edgeRT = Rr.getRenderTarget(); wrote = false; }
    const u = s.material && s.material.uniforms;
    if (u && u.ink && u.width) u.width.value = 0;                     // los recortes ya traen su contorno pintado: sin trazo automático
    if (edgeRT && u && u.ink && u.width && !wrote) { wrote = true;
      const prev = Rr.getRenderTarget(), ac = Rr.autoClear, bg = scene.background, fog = scene.fog, mask = camera.layers.mask, sw = [];
      scene.traverse(o => { if (o.isSprite && o.visible && o.material.alphaTest > 0.1) { sw.push([o, o.material]);
        o.material = o.userData.nm || (o.userData.nm = new THREE.ShaderMaterial({uniforms: {map: {value: o.material.map}, ctr: {value: o.center}, rot: {value: 0}},
          vertexShader: 'uniform vec2 ctr; uniform float rot; varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);' +
            ' vec2 sc = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)); vec2 a = (position.xy - (ctr - vec2(0.5))) * sc; mv.xy += vec2(cos(rot) * a.x - sin(rot) * a.y, sin(rot) * a.x + cos(rot) * a.y); gl_Position = projectionMatrix * mv; }',
          fragmentShader: 'uniform sampler2D map; varying vec2 vUv; void main(){ if (texture2D(map, vUv).a < 0.5) discard; gl_FragColor = vec4(0.5, 0.5, 1.0, 1.0); }', polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4}));
        o.userData.nm.uniforms.rot.value = sw[sw.length - 1][1].rotation; }
        else if (o.isSprite) { sw.push([o, null, o.visible]); o.visible = false; } });
      const hid = [vig, ...RAYS.map(r => r.m), R55.m, R15.m].map(o => [o, o.visible]); hid.forEach(([o]) => { o.visible = false; });
      Rr.setRenderTarget(edgeRT); Rr.autoClear = false; scene.background = null; scene.fog = null; camera.layers.set(L.AIR);
      orig(scene, camera);
      sw.forEach(([o, m, v]) => { if (m) o.material = m; else o.visible = v; }); hid.forEach(([o, v]) => { o.visible = v; });
      camera.layers.mask = mask; scene.background = bg; scene.fog = fog; Rr.autoClear = ac; Rr.setRenderTarget(prev);
    }
    return orig(s, c);
  }; }

// ---------- martillo y cincel: cada golpe ----------
const BREAK = 26.0;
const WIN = [[1.35, 4.15, 0.62], [9.75, 11.4, 0.62], [11.4, 12.4, 0.62], [12.4, 17.5, 0.72], [17.5, 19.0, 0.75], [19.0, 19.9, 0.3], [19.9, 22.25, 0.52], [22.25, 23.1, 0.34], [23.1, 25.1, 0.6]];
const HITS = [0.8]; for (const [a, b, p] of WIN) for (let n = 0; a + p * (n + 0.8) < b; n++) HITS.push(a + p * (n + 0.8));
function swing(t) {                                                // 0 = el martillo en el cincel, 1 = arriba
  if (t < 1.35) return t < 0.5 ? 0.3 + 0.7 * smooth(t / 0.5) : t < 0.8 ? 1 - ((t - 0.5) / 0.3) ** 2 : 0.06 * Math.sin(Math.min(1, (t - 0.8) / 0.5) * Math.PI);
  if (t >= 25.1 && t < 28) return t < 25.7 ? smooth((t - 25.1) / 0.6) : t < BREAK ? 1 - ((t - 25.7) / 0.3) ** 2 : 0;
  for (const [a, b, p] of WIN) if (t >= a && t < b) { const s = ((t - a) / p) % 1; return s < 0.6 ? smooth(s / 0.6) : s < 0.68 ? 1 : s < 0.8 ? 1 - ((s - 0.68) / 0.12) ** 2 : 0.08 * Math.sin((s - 0.8) / 0.2 * Math.PI); }
  return 0;
}
const lastHit = t => { let h = -9; for (const x of HITS) if (x <= t) h = x; return h; };
const vs = new THREE.Vector3(), ve = new THREE.Vector3();
function aim(s, from, to) { camera.updateMatrixWorld(); vs.copy(from).applyMatrix4(camera.matrixWorldInverse); ve.copy(to).applyMatrix4(camera.matrixWorldInverse);
  s.material.rotation = Math.atan2(ve.y - vs.y, ve.x - vs.x) - Math.PI / 2; }
const work = () => { const ZF0 = ZF; { const ZF = ZF0 < -5 ? -3.55 : ZF0; const fy = FLOOR(0.5, ZF + 0.78), P = V(0.5, fy, ZF + 0.78), Cc = V(0.06, fy + 0.74, ZF + 0.3), a = V(0.35, 0.2, 1).normalize();
  return {P, C: Cc, a, E: Cc.clone().addScaledVector(a, 0.24), fy}; } };
function tools(t, w) {             // pone martillo y cincel en las manos; devuelve las manos
  const sw = swing(t), hdC = V(-0.7, 0.15, -0.7).normalize(), hdR = V(0.15, 0.45, 0.9).normalize(), hd = hdC.clone().lerp(hdR, sw).normalize();
  const hC = w.E.clone().addScaledVector(hdC, -0.28), hR = V(w.P.x + 0.12, w.fy + 1.32, w.P.z + 0.12);
  const hand = hC.clone().lerp(hR, sw).add(V(0, 0.12, 0.1).multiplyScalar(Math.sin(Math.PI * sw)));
  show(hammer, true); hammer.position.copy(hand).addScaledVector(hd, 0.12); aim(hammer, hand, hand.clone().add(hd));
  show(chisel, true); chisel.position.copy(w.C).addScaledVector(w.a, 0.13); aim(chisel, w.C, w.E);
  return {reach: [hand.x, hand.y, hand.z], reachL: w.C.clone().addScaledVector(w.a, 0.16).toArray()};
}
function restTools(p, t) {         // el martillo colgando de la mano
  camera.updateMatrixWorld(); const cr = V(1, 0, 0).applyQuaternion(camera.quaternion); cr.y = 0; cr.normalize();
  const hand = V(p.m.position.x, p.g + 0.5, p.m.position.z).addScaledVector(cr, 0.3); show(hammer, true); const hd = V(0.12, -1, 0).normalize();
  hammer.position.copy(hand).addScaledVector(hd, 0.12); aim(hammer, hand, hand.clone().add(hd)); return [hand.x, hand.y, hand.z];
}
function effects(t, w) {
  const h = lastHit(t), slow = h === 0.8, dur = slow ? 1.4 : 0.45, u = (t - h) / dur, on = u >= 0 && u < 1 && t < 25.1;
  SPARK.forEach((p, i) => { p.s.visible = on && (slow || i < 30); if (!p.s.visible) return; const r = u * p.sp * (slow ? 0.55 : 0.8);
    p.s.position.copy(w.E).addScaledVector(p.v, r).add(V(0, -0.9 * u * u * p.sp * 0.5, 0)); p.s.scale.setScalar((slow ? 0.05 : 0.035) * (1 - u) * (0.6 + 0.4 * Math.sin(i))); });
  CHIP.forEach(p => { p.s.visible = on; if (!on) return; const r = u * p.sp * 0.6; p.s.position.copy(w.C).addScaledVector(p.v, r).add(V(0, -1.4 * u * u, 0)); p.s.scale.setScalar(p.sz); p.s.material.rotation = u * 9 * p.sp; });
  PUFF.forEach((p, i) => { const uu = (t - h) / (slow ? 2.2 : 1.1); p.s.visible = uu >= 0 && uu < 1 && t < 25.1; if (!p.s.visible) return;
    p.s.position.copy(w.C).addScaledVector(p.v, 0.35 * uu); p.s.scale.setScalar(0.25 + 0.7 * uu); p.s.material.opacity = 0.3 * (1 - uu) * Math.min(1, uu * 8); p.s.material.color.copy(tintC); });
}

// ---------- la historia ----------
function zfAt(t) { if (t < 4.15) return 3.75; if (t < 9.6) return 4.7; if (t < 22.25) return 4.25 - 0.85 * at(t, 9.6, 22.25);
  if (t < 23.8) return 3.4 - 5.4 * smooth(at(t, 22.25, 23.8)); if (t < 25.1) return -2.0 - 1.55 * smooth(at(t, 23.8, 25.1)); if (t < BREAK) return -3.55; if (t < 28.1) return -9; if (t < 37.55) return 4.7; return -9; }
function story(t) {
  setZF(zfAt(t)); light(t);
  const env = CUR.env, past = t >= 28.1 && t < 37.55, present = t >= 37.55;
  rain.visible = env === 'lluvia'; motes.visible = ['hook', 'sol', 'ocaso', 'dia'].includes(env);
  [hammer, chisel, potHead, potFall, brokenPot, ox2, cart2, goat2, pot2, lampS, basket].forEach(s => show(s, false)); flame.visible = false; lamp.intensity = 0;
  SPARK.forEach(p => { p.s.visible = false; }); CHIP.forEach(p => { p.s.visible = false; }); PUFF.forEach(p => { p.s.visible = false; });
  // el montón de piedras que sacó crece con los años
  const prog = c01((4.25 - ZF) / 7.8); show(pile, t > 9.6 && !past && ZF < 4.6); grow(pile, pile.visible ? 1 : 0); if (pile.visible) grow(pile, 0.8 + 1.4 * prog);
  show(sign, present && t > 38.6); flowers.forEach(f => show(f, present && t > 38.6)); show(toolRock, t < 9.6 || past);
  // el corte se abre: piedras que salen volando, polvo y la luz del otro lado
  const ub = (t - BREAK) * 0.42, brk = t >= BREAK && t < 28.1;
  FRAG.forEach(f => { f.s.visible = brk && ub < 1.2 && t < 27.3; if (!f.s.visible) return; f.s.position.copy(f.p).addScaledVector(f.v, ub).add(V(0, -3.5 * ub * ub, 0));
    if (f.s.position.y < 0.05) f.s.position.y = 0.05; f.s.material.rotation = f.rot * ub; const hh = f.s.userData.h; f.s.scale.set(hh * f.s.userData.ar, hh, 1); });
  CLOUD.forEach(c => { c.s.visible = brk; if (!brk) return; const uu = (t - BREAK) * 0.5; c.s.position.copy(c.p).addScaledVector(c.v, uu * 2); c.s.scale.setScalar(0.6 + 2.6 * uu);
    c.s.material.opacity = 0.4 * Math.max(0, 1 - uu * 0.8); c.s.material.color.set('#ffe2b8'); });
  const lb = t >= BREAK && t < 28.1 ? smooth(c01((t - BREAK) / 0.5)) : present ? 0.6 : 0; burstS.visible = lb > 0; burstS.position.set(0, 2.2, -8); burstS.scale.setScalar(2 + 6 * lb); burstS.material.color.set('#c89a60');
  burst.intensity = 2.5 * lb * (t < 28.1 ? 1 : 0.4);
  RAYS.forEach(r => { const on = lb > 0; r.m.visible = on; if (!on) return; const d = V(0, -0.18, 1).normalize(), p = V(r.x, r.y, -4.5).addScaledVector(d, 6); r.m.position.copy(p);
    const toC = V().copy(camera.position).sub(p).normalize(), right = V().crossVectors(d, toC).normalize(), nrm = V().crossVectors(right, d);
    r.m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, d, nrm)); r.m.material.opacity = 0.16 * lb * (0.75 + 0.25 * Math.sin(t * 1.7 + r.x * 3)); });
  // la ruta en el mapa
  reveal(R55, env === 'mapa' ? smooth(at(t, 30.95, 34.85)) : 0); lab55.visible = env === 'mapa' && t > 31.8; if (lab55.visible) { lab55.position.set(16.5, 5, 3.5); const k = back((t - 31.8) / 0.4); lab55.scale.set(15 * k, 3.75 * k, 1); }
  reveal(R15, t > 40.3 ? smooth(at(t, 40.4, 41.5)) : 0); lab15.visible = t > 41.3; if (lab15.visible) { lab15.position.set(4.5, 6, -2); const k = back((t - 41.3) / 0.4); lab15.scale.set(12 * k, 3 * k, 1); }
  cross.visible = true;
  // viñeta del recuerdo
  vig.visible = env === 'recuerdo'; if (vig.visible) { camera.updateMatrixWorld(); vig.position.copy(camera.position).add(V(0, 0, -0.5).applyQuaternion(camera.quaternion)); vig.quaternion.copy(camera.quaternion); }
  // animales del pueblo
  goats.forEach((g, i) => { g.scale.y = g.userData.h * (1 + 0.02 * Math.sin(t * 3 + i)); }); hens.forEach((g, i) => { g.scale.y = g.userData.h * (1 - 0.12 * Math.max(0, Math.sin(t * 5 + i * 2))); });
  show(ox, !present); show(cart, !present);

  // ---- personas ----
  ALLP.forEach(hide);
  const w = work(), dl = dashLook(t);
  const working = (t < 4.15) || (t >= 9.6 && t < 28.1 && env !== 'mapa');
  if (working) {
    put(dash, w.P.x, w.P.z, w.fy);
    if (t < BREAK + 0.05 || t < 25.1) { const hands = tools(t, w); effects(t, w);
      pose(dash, {hair: dl.hair, face: t > 17.5 && t < 19 ? 'angry' : t > 23 ? 'tired' : 'angry', ...hands, blink: (t * 0.7) % 1 < 0.04}, dl.kinds); }
    else { const r = restTools(dash, t); pose(dash, {hair: dl.hair, face: t < 27.3 ? 'shock' : 'down', reach: r, tilt: t > 27.3 ? -4 : 0}, dl.kinds); }
    show(basket, t > 9.6 && t < 25.1); moveTo(basket, w.P.x + 0.62, w.P.z + 0.45, w.fy - 0.01);
    if (env === 'noche') { show(lampS, true); moveTo(lampS, w.P.x - 0.75, w.P.z + 0.3, w.fy); flame.visible = true; const fl = 0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 7.3);
      flame.position.set(w.P.x - 0.75, w.fy + 0.3, w.P.z + 0.3); flame.scale.setScalar(0.45 * fl); lamp.position.copy(flame.position); lamp.intensity = 1.6 * fl; }
  }
  if (t >= 4.15 && t < 9.6) {                    // en su casa: toma el martillo y el cincel
    const k = at(t, 6.7, 7.5), x = lerp(HUT.x + 0.55, TOOL.x - 0.5, smooth(k)), z = lerp(HUT.z + 0.85, TOOL.z - 0.35, smooth(k)); put(dash, x, z);
    if (t < 8.1) { show(hammer, true); hammer.position.set(TOOL.x + 0.16, FLOOR(TOOL.x, TOOL.z) + 0.2, TOOL.z + 0.2); hammer.material.rotation = -0.5;
      show(chisel, true); chisel.position.set(TOOL.x - 0.14, FLOOR(TOOL.x, TOOL.z) + 0.14, TOOL.z + 0.22); chisel.material.rotation = 0.45;
      const rk = smooth(at(t, 7.5, 8.1)); pose(dash, {hair: dl.hair, face: 'tired', walk: k > 0 && k < 1 ? t * 8 : undefined, lean: 18 * rk, reach: rk > 0 ? [TOOL.x + 0.1, FLOOR(TOOL.x, TOOL.z) + 0.25 + 0.6 * (1 - rk), TOOL.z + 0.2] : undefined}, dl.kinds); }
    else { const r = restTools(dash, t); camera.updateMatrixWorld(); const cr = V(1, 0, 0).applyQuaternion(camera.quaternion);
      const lh = V(dash.m.position.x, dash.g + 0.55, dash.m.position.z).addScaledVector(cr, -0.3); show(chisel, true); chisel.position.copy(lh); chisel.material.rotation = 0.2;
      pose(dash, {hair: dl.hair, face: 'angry', reach: r, reachL: lh.toArray(), tilt: -3}, dl.kinds); }
  }
  // los vecinos se ríen
  if (t >= 12.4 && t < 17.5) vil.forEach((p, i) => { const [x, z] = [[1.7, 8.7], [2.75, 9.05], [3.55, 8.4]][i]; put(p, x, z);
    pose(p, {face: i === 1 && t > 15.6 ? 'smirk' : 'happy', tilt: 10 * Math.sin(t * 9 + i * 1.7), bob: 14 * Math.abs(Math.sin(t * 10 + i)), lean: 4 * Math.sin(t * 6 + i),
      reach: i === 0 && t > 13.0 ? [w.P.x, w.fy + 1.0, w.P.z] : undefined}, [[['turban', '#f4f0e6'], ['topi', '#f8f8f2'], ['turban', '#e8862a']][i]]); });
  // el recuerdo: ella cruza el cerro con el cántaro y resbala
  if (env === 'recuerdo') { const k = at(t, 28.1, 29.75), x = lerp(-6.4, -5.0, k), z = 3.35, g = Hs(x, z), fall = smooth(at(t, 29.75, 30.25));
    put(wife, x, z, g - 0.35 * fall); pose(wife, {face: fall > 0 ? 'shock' : 'happy', walk: fall > 0 ? undefined : t * 7, lean: -68 * fall, tilt: 6 * fall}, [['veil', '#f08a24'], ['bindi']]);
    const head = V(x, g + FIG(wife.h) * 0.66 - 0.35 * fall, z);
    if (t < 29.8) { show(potHead, true); potHead.position.copy(head); potHead.material.rotation = 0; }
    else { const u = (t - 29.8) * 0.75; show(potFall, true); potFall.position.set(x + 0.9 * u, head.y + 0.6 * u - 4.5 * u * u, z + 1.6 * u); if (potFall.position.y < Hs(potFall.position.x, potFall.position.z) + 0.2) potFall.position.y = Hs(potFall.position.x, potFall.position.z) + 0.2;
      potFall.material.rotation = -u * 7; } }
  // no llegó a tiempo: él solo, frente al cerro
  if (env === 'anochecer') { put(dash, -0.4, 6.1); const up = smooth(at(t, 36.5, 37.1)); const r = restTools(dash, t);
    pose(dash, {hair: dl.hair, face: up > 0.5 ? 'angry' : 'down', tilt: -8 * (1 - up), lean: -4 * up, reach: r}, dl.kinds);
    show(brokenPot, true); moveTo(brokenPot, 0.3, 6.5); brokenPot.material.rotation = 1.4; }
  // hoy: la gente pasa por el camino abierto
  if (present && t < 38.87) { const u = t - 37.55; put(woman2, -0.45, -1.4 + 0.95 * u); put(man2, 0.5, -1.9 + 0.95 * u);
    pose(woman2, {face: 'happy', walk: t * 8}, [['veil', '#2f9a5a'], ['bindi']]); pose(man2, {face: 'happy', walk: t * 8 + 1, tilt: 3}, [['turban', '#f4f0e6']]);
    show(pot2, true); pot2.position.set(-0.45, woman2.g + FIG(woman2.h) * 0.66, -1.4 + 0.95 * u);
    show(ox2, true); moveTo(ox2, 0.1, -3.6 + 0.9 * u); ox2.position.y += 0.03 * Math.abs(Math.sin(t * 5)); show(cart2, true); moveTo(cart2, 0.1, -5.0 + 0.9 * u);
    show(goat2, true); moveTo(goat2, -0.7, -2.6 + 1.0 * u); goat2.position.y += 0.03 * Math.abs(Math.sin(t * 7)); }
  // hoy: el camino lleva su nombre
  if (t >= 38.87) { put(dash, OLDP.x, OLDP.z); pose(dash, {hair: dl.hair, face: 'happy', blink: t > 39.6 && t < 39.7, tilt: 4, wave: t > 39.4 && t < 40.3 ? 25 + 10 * Math.sin(t * 8) : undefined}, dl.kinds); }
}

// ---------- cámara ----------
const arc = (c, r, th, y) => { camera.position.set(c[0] + r * Math.sin(th), y, c[2] + r * Math.cos(th)); camera.lookAt(...c); };
const look = (a, b, la, lb) => k => { camera.position.set(...mix(a, b, smooth(k))); camera.lookAt(...mix(la, lb || la, smooth(k))); };
const shot = (from, to, env, cam, focus, zoom = {start: 0.92, creep: 0.08}, sb = 9) => ({from, to, zoom, focusOn: () => focus(),
  camera(t, k) { NOW = t; setZF(zfAt(t)); CUR.env = env; CUR.sb = sb; const f = focus(); CUR.fc = [f[0], 0, f[2]]; cam(k, t); story(t); }});
const shake = a => { camera.position.x += a * Math.sin(NOW * 47); camera.position.y += a * Math.sin(NOW * 61); };
const W = () => work();
const faceOf = p => [p.m.position.x, p.g + FIG(p.h) * 0.47, p.m.position.z];
const near = (w, dx, dy, dz) => [w.P.x + dx, w.fy + dy, w.P.z + dz];

// tiempos reales de la voz (transcripción palabra por palabra)
const FR = [[0.0, 2.32, '¿Por qué un hombre golpeó una montaña con un martillo…'], [2.32, 3.68, 'durante veintidós años?'], [4.26, 9.3, 'En 1960, en un pueblo pobre de la India, Dashrath tomó un martillo y un cincel,'],
  [9.34, 10.86, 'y empezó a picar la roca.'], [11.34, 11.72, 'Solo.'], [12.42, 13.52, 'Los vecinos se reían:'], [13.76, 15.94, '«Está loco. Nadie puede romper una montaña».'], [16.48, 17.14, 'Él no contestaba.'],
  [17.66, 18.56, 'Golpe tras golpe.'], [18.96, 19.5, 'Con sol,'], [19.94, 20.38, 'con lluvia,'], [20.78, 21.12, 'de noche.'], [21.74, 22.9, 'Su cabello se volvió blanco.'], [23.34, 24.54, 'Y en 1982,'],
  [24.66, 26.42, 'la roca por fin se abrió.'], [27.02, 27.66, '¿Por qué lo hizo?'], [27.72, 30.72, 'Porque años antes, su esposa se cayó en esa montaña'], [31.02, 33.0, 'y el médico quedaba a cincuenta y cinco kilómetros,'],
  [33.08, 33.68, 'rodeándola.'], [34.16, 34.76, 'No llegó a tiempo.'], [35.48, 37.72, 'Él abrió el camino para que nadie más la perdiera así.'], [38.44, 39.86, 'Hoy ese camino lleva su nombre,'], [40.28, 41.62, 'y el médico queda a solo quince.']];
// la historia está escrita en «tiempo de escena»; RT/SC la alinean con la voz real (cada momento clave cae en su palabra)
const RT = [0, 4.26, 9.34, 11.34, 12.42, 16.48, 17.66, 18.96, 19.94, 20.78, 21.74, 23.34, 24.66, 26.14, 27.02, 27.72, 29.8, 31.02, 31.78, 33.9, 34.16, 35.48, 36.4, 38.44, 40.28, 41.34, 42.0];
const SC = [0, 4.15, 9.6, 11.4, 12.4, 17.5, 19.0, 19.9, 20.6, 21.6, 22.3, 23.8, 25.1, 26.0, 27.3, 28.1, 29.75, 30.75, 31.8, 34.85, 35.25, 36.3, 37.55, 38.87, 40.25, 41.3, 42.0];
const pw = (xs, ys) => t => { if (t <= xs[0]) return ys[0]; for (let i = 1; i < xs.length; i++) if (t <= xs[i]) return ys[i - 1] + (ys[i] - ys[i - 1]) * (t - xs[i - 1]) / (xs[i] - xs[i - 1]); return ys[ys.length - 1]; };
const toScene = pw(RT, SC), toReal = pw(SC, RT);
function PLAY(o) { o.shots = o.shots.map(sh => { const f = sh.from, e = sh.to, z = {...sh.zoom}; if (z.punches) z.punches = z.punches.map(([t, a, d]) => [toReal(t), a, d]);
  return {...sh, from: toReal(f), to: toReal(e), zoom: z, camera(t, k) { const s = toScene(t); sh.camera(s, (s - f) / (e - f)); }}; }); L.play(o); }
const CAPS = [];
for (const [a, b, text] of FR) { const chunks = []; let cur = '';
  for (const wd of text.split(' ')) { if (cur && (cur + ' ' + wd).length > 16) { chunks.push(cur); cur = wd; } else cur = cur ? cur + ' ' + wd : wd; } chunks.push(cur);
  const tot = chunks.reduce((s, c) => s + c.length, 0); let t0 = a;
  chunks.forEach(c => { const t1 = t0 + (b - a) * c.length / tot; CAPS.push([t0, Math.min(t1 + 0.12, 42.0), c]); t0 = t1; }); }
const hitPunches = (a, b, amt) => HITS.filter(h => h >= a && h < b).map(h => [h, amt, 0.12]);

PLAY({
  seconds: 42.0, fade: 0, captions: CAPS,
  shots: [
    // gancho: el cincel en la roca, un golpe en cámara lenta
    shot(0, 1.35, 'hook', k => { const w = W(); arc(w.E.toArray(), 0.8 - 0.1 * k, -0.95 + 0.35 * smooth(k), w.E.y + 0.14); }, () => W().E.toArray(), {start: 1.0, creep: 0.1, punches: [[0.8, 0.1, 0.2]]}),
    // la grúa sube y se aleja: un hombre diminuto contra el cerro
    shot(1.35, 4.15, 'hook', k => { const w = W(), c = smooth(k); camera.position.set(...mix(near(w, 1.4, 0.9, 1.6), [7.5, 9.5, 17], c)); camera.lookAt(...mix(near(w, -0.2, 0.9, -0.3), [0, 3.2, 0], c)); },
         () => k2(W()), {start: 0.95, creep: 0.04}, 14),
    // 1960: el pueblo desde el aire, y el cerro que lo encierra
    shot(4.15, 6.7, 'dia', look([6, 12, 23], [2.5, 6.0, 13.5], [-0.5, 0, 11], [0, 3.2, 0]), () => [0, 1, 6], {start: 0.92, creep: 0.05}, 16),
    // en su choza: toma el martillo y el cincel (el foco pasa de las herramientas a su cara)
    shot(6.7, 9.6, 'pueblo', look([-0.9, 0.5, 10.2], [-1.1, 0.75, 10.0], [-2.5, 0.45, 8.1], [-2.7, 0.85, 7.9]), () => NOW < 8.1 ? [TOOL.x, 0.3, TOOL.z + 0.2] : faceOf(dash), {start: 0.95, creep: 0.12}),
    // el primer golpe, desde abajo
    shot(9.6, 11.4, 'dia', k => { const w = W(); camera.position.set(...near(w, 1.55, 0.32 + 0.1 * k, 1.35 - 0.2 * k)); camera.lookAt(...near(w, -0.35, 0.95, -0.25)); },
         () => W().C.toArray(), {start: 0.95, creep: 0.1, punches: hitPunches(9.6, 11.4, 0.05)}),
    // «Solo.»: cenital, el hombre y la montaña
    shot(11.4, 12.4, 'dia', look([5, 21, 17], [5.5, 23, 18.5], [0.4, 0, 4.2]), () => [0.4, 0, 4.2], {start: 1.0, creep: 0.02}, 16),
    // por detrás de los vecinos que se ríen; el foco salta a él
    shot(12.4, 14.7, 'dia', look([4.8, 1.7, 12.6], [4.5, 1.6, 12.1], [1.2, 1.1, 5.4]), () => NOW < 13.7 ? faceOf(vil[1]) : [W().P.x, W().fy + 1, W().P.z], {start: 0.95, creep: 0.08}, 10),
    // las caras: vuelta de 160° alrededor de las risas
    shot(14.7, 17.5, 'pueblo', k => arc([2.65, 1.0, 8.75], 3.3, -1.6 + 2.5 * smooth(k), 1.15), () => faceOf(vil[1]), {start: 0.95, creep: 0.06}),
    // él no contesta: su cara, de cerca
    shot(17.5, 19.0, 'dia', k => { const w = W(); camera.position.set(...near(w, 0.95 - 0.15 * k, 1.0, 1.15 - 0.2 * k)); camera.lookAt(...near(w, -0.05, 0.98, 0)); }, () => faceOf(dash), {start: 1.0, creep: 0.12}),
    // golpe tras golpe (macro)
    shot(19.0, 19.9, 'dia', k => { const w = W(); arc(w.E.toArray(), 0.85, -1.05 + 0.6 * k, w.E.y + 0.16); }, () => W().E.toArray(), {start: 1.0, creep: 0.05, punches: hitPunches(19.0, 19.9, 0.06)}),
    // con sol
    shot(19.9, 20.6, 'sol', look([-2.2, 0.65, 10.8], [-1.9, 0.75, 10.2], [0.3, 1.9, 4.2]), () => [W().P.x, W().fy + 1, W().P.z], {start: 0.95, creep: 0.05}, 12),
    // con lluvia
    shot(20.6, 21.6, 'lluvia', k => { const w = W(); camera.position.set(...near(w, 2.3 - 0.2 * k, 1.1, 2.8)); camera.lookAt(...near(w, -0.1, 0.85, -0.2)); shake(0.008); }, () => faceOf(dash), {start: 0.95, creep: 0.06}),
    // de noche, a la luz de la lámpara
    shot(21.6, 22.3, 'noche', k => { const w = W(); camera.position.set(...near(w, -1.0, 0.75, 1.9 - 0.15 * k)); camera.lookAt(...near(w, 0.05, 0.85, -0.2)); }, () => faceOf(dash), {start: 0.95, creep: 0.1}),
    // los años pasan en su cara: el pelo se vuelve blanco
    shot(22.3, 23.1, 'lapso', k => { const w = W(); camera.position.set(...near(w, -0.75 + 1.4 * smooth(k), 1.02, 1.3)); camera.lookAt(...near(w, 0, 0.98, 0)); }, () => faceOf(dash), {start: 1.0, creep: 0.04}),
    // y el corte avanza: vuelta desde arriba
    shot(23.1, 23.8, 'lapso', k => arc([0, 1.5, 0.5], 7.5, 0.5 - 1.1 * smooth(k), 9.5), () => [0, 1.5, 0.5], {start: 0.95, creep: 0.04}, 12),
    // 1982: casi del otro lado
    shot(23.8, 25.1, 'ocaso', look([2.6, 9.5, 11.5], [1.6, 7.8, 9.4], [0, 1.0, -1.5]), () => [W().P.x, W().fy + 1, W().P.z], {start: 0.95, creep: 0.05}, 12),
    // el último golpe en cámara lenta: la roca se abre y entra la luz
    shot(25.1, 27.3, 'ocaso', k => { const w = W(), c = smooth(at(NOW, 26.3, 27.3)); camera.position.set(...mix(near(w, 0.75, 1.05, 1.9), near(w, 0.55, 1.2, 0.9), c)); camera.lookAt(...near(w, -0.35, 1.05, -2.5));
         if (NOW > BREAK && NOW < BREAK + 0.6) shake(0.03 * (1 - (NOW - BREAK) / 0.6)); }, () => NOW < BREAK ? W().C.toArray() : faceOf(dash), {start: 0.95, creep: 0.1, punches: [[BREAK, 0.1, 0.3]]}, 10),
    // ¿por qué lo hizo?
    shot(27.3, 28.1, 'ocaso', k => { const w = W(); camera.position.set(...near(w, -0.35, 1.0, -1.25 - 0.1 * k)); camera.lookAt(...near(w, 0, 0.98, 0)); }, () => faceOf(dash), {start: 1.0, creep: 0.12}),
    // el recuerdo: ella resbala en el cerro
    shot(28.1, 30.75, 'recuerdo', k => { const x = lerp(-6.4, -5.0, at(NOW, 28.1, 29.75)), g = Hs(x, 3.35); camera.position.set(x + 1.6, g + 0.55, 3.35 + 2.7); camera.lookAt(x + 0.1, g + 0.55, 3.35); },
         () => faceOf(wife), {start: 0.95, creep: 0.08, punches: [[29.8, 0.08, 0.3]]}),
    // el médico, a 55 km rodeando el cerro
    shot(30.75, 35.25, 'mapa', look([9, 33, 25], [12.5, 36, 22.5], [10, 0, -2.5], [11.5, 0, -3]), () => [11, 0, -1], {start: 0.92, creep: 0.04}, 30),
    // no llegó a tiempo
    shot(35.25, 36.3, 'anochecer', look([0.1, 0.95, 7.6], [0.0, 0.95, 7.35], [-0.4, 0.95, 6.1]), () => faceOf(dash), {start: 1.0, creep: 0.1}),
    // él mira el cerro
    shot(36.3, 37.55, 'anochecer', look([-0.1, 0.8, 7.4], [1.6, 3.2, 11.8], [-0.4, 1.0, 6.0], [-0.2, 3.0, 0]), () => faceOf(dash), {start: 0.95, creep: 0.04}, 12),
    // hoy: la gente pasa por el camino que él abrió
    shot(37.55, 38.87, 'ocaso', k => { const c = smooth(k); camera.position.set(0.55 - 0.9 * c, 1.15, 6.8 - 3.4 * c); camera.lookAt(0.1 - 0.3 * c, 1.0, -2); }, () => [-0.45, 0.9, -1.4 + 0.95 * (NOW - 37.55)], {start: 0.95, creep: 0.06}, 10),
    // el letrero con su nombre
    shot(38.87, 40.25, 'ocaso', look([0.05, 0.95, 8.6], [0.3, 0.95, 8.2], [1.6, 0.85, 5.7]), () => NOW < 39.4 ? [SIGN.x, 0.8, SIGN.z] : faceOf(dash), {start: 0.95, creep: 0.1}),
    // final: sube al cielo; hoy el médico queda a 15 km
    shot(40.25, 42.0, 'ocaso', k => { const c = smooth(k); camera.position.set(...mix([0.6, 1.4, 9.2], [8, 27, 22], c)); camera.lookAt(...mix([1.4, 0.9, 5.6], [0.5, 0, -4], c)); }, () => [0, 0, 0], {start: 0.92, creep: 0.03}, 24),
  ],
  world(t) {},
});
function k2(w) { return [w.P.x, w.fy + 1, w.P.z]; }
