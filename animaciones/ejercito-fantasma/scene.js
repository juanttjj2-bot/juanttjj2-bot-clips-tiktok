// «El Ejército Fantasma» · 49.6 s, 9:16. Voz: voz.wav · música y efectos: sfx.wav (sfx.py).
// Historia real: la 23.ª Tropa Especial de EE. UU. (1944-45), artistas que engañaron al enemigo con tanques inflables, sonido y radio falsos.
// Recortes, texturas y fondos generados por el usuario con Gemini (carpeta img/).
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#9cc8ee', fog: '#f2e2c0', fogDensity: 0.006, exposure: 1.12, focus: 4, blur: 5, bloom: [0.6, 0.5, 0.8], seed: 1944});
const {THREE, scene, camera, rnd, tex, add, INK, at, mix, smooth} = L;
camera.position.set(0, 3, 20);
const C = c => new THREE.Color(c), V = (x, y, z) => new THREE.Vector3(x, y, z);
const c01 = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k;
const back = x => { x = c01(x); const c1 = 1.3, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
const loader = new THREE.TextureLoader();
const img = (f, rep) => new Promise(ok => loader.load('/scene/img/' + f, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } ok(t); }));
const NAMES = ['alambre-puas', 'altavoz-grande', 'arbol-roble', 'avion-espia', 'bicicleta-antigua', 'bomba-inflar', 'bote-asalto', 'caja-madera', 'camion-altavoces', 'camion-militar',
  'canon-artilleria', 'canon-inflable', 'fogonazo-canon', 'jeep-militar', 'pinceles-pintura', 'radio-campana', 'sacos-arena', 'seto-arbustos', 'tanque-desinflado', 'tanque-inflable',
  'tanque-medio-inflado', 'tanque-real', 'tienda-campana'];
const T = Object.fromEntries(await Promise.all(NAMES.map(async n => [n, await img(n + '.png')])));
const [pastoT, barroT, caminoT, aguaT, aguaT2] = await Promise.all([img('pasto-verde.jpg', [1, 1]), img('barro-campo.jpg', [1, 1]), img('camino-tierra.jpg', [1, 1]), img('agua-rio.jpg', [24, 24]), img('agua-rio.jpg', [7, 7])]);
const PAN = Object.fromEntries(await Promise.all(['campo-francia-dia', 'campo-noche-luna', 'rio-rin-amanecer', 'cielo-guerra-atardecer', 'pueblo-frances-ruinas'].map(async n => [n, await img(n + '.jpg')])));
for (const k in PAN) { const im = PAN[k].image, W = 1024, Hh = 512, c = document.createElement('canvas'); c.width = W; c.height = Hh * 2; const g = c.getContext('2d');
  g.drawImage(im, 0, Hh, W, Hh); const d = g.getImageData(0, Hh, W, 12).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
  const n = d.length / 4, top = `rgb(${r / n | 0},${gg / n | 0},${b / n | 0})`, deep = `rgb(${r / n * 0.8 | 0},${gg / n * 0.88 | 0},${Math.min(255, b / n * 1.05) | 0})`;
  const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, deep); gr.addColorStop(1, top); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
  const fade = g.createLinearGradient(0, Hh, 0, Hh + 110); fade.addColorStop(0, top); fade.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = fade; g.fillRect(0, Hh, W, 110);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(4, 120 / 44); PAN[k] = t; }
// la caja con el sello «SECRETO»
T.sello = tex(512, 256, (g, w, h) => { g.translate(w / 2, h / 2); g.rotate(-0.12); g.strokeStyle = '#c8141e'; g.lineWidth = 16; g.beginPath(); g.roundRect(-220, -80, 440, 160, 18); g.stroke();
  g.font = '900 104px Arial Black, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#c8141e'; g.fillText('SECRETO', 0, 6); });
T.pincel = tex(64, 512, (g, w, h) => { g.fillStyle = '#7a4a24'; g.fillRect(24, 140, 16, 372); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(24, 140, 16, 372);
  g.fillStyle = '#b8b8b8'; g.fillRect(18, 100, 28, 44); g.strokeRect(18, 100, 28, 44); g.fillStyle = '#56602e'; g.beginPath(); g.moveTo(16, 104); g.lineTo(32, 6); g.lineTo(48, 104); g.closePath(); g.fill(); g.stroke(); });

// ---------- el terreno: campiña con setos al sur, el río Rin al norte ----------
const hsh = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x, z) => { const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  return lerp(lerp(hsh(i, j), hsh(i + 1, j), ux), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), ux), uz) * 2 - 1; };
const fbm = (x, z) => vn(x, z) * 0.5 + vn(x * 2.03 + 5.2, z * 2.03 + 1.3) * 0.25 + vn(x * 4.1 + 9.1, z * 4.1 + 3.7) * 0.125;
const ZR = x => -12 + 1.2 * Math.sin(x * 0.08), ROAD = x => 11 + 1.5 * Math.sin(x * 0.1);
const RIVER = (x, z) => { const d = Math.abs(z - ZR(x)); return -1.25 * (1 - smooth(c01((d - 3.6) / 3))); };
const Hs = (x, z) => { const flat = 0.35 + 0.65 * c01(Math.hypot(x - 2, z - 4) / 22), north = smooth(c01((-z - 19) / 8));
  return (0.9 * fbm(x * 0.05, z * 0.05) + 0.25 * fbm(x * 0.17 + 3, z * 0.17)) * flat + RIVER(x, z) + 2.2 * north * (0.6 + 0.4 * fbm(x * 0.1, z * 0.1)) + 0.02 * fbm(x * 0.9, z * 0.9); };
const WY = -0.32;
const geo = new THREE.PlaneGeometry(80, 80, 260, 260); geo.rotateX(-Math.PI / 2);
{ const P = geo.attributes.position, w = [];
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), y = Hs(x, z); P.setY(i, y);
    const road = Math.abs(z - ROAD(x)) < 1.05 + 0.2 * fbm(x * 2, z * 2) ? 1 : 0, mud = Math.max(smooth(c01((0.25 - y) / 0.5)), c01(1 - Math.hypot((x + 2) / 15, (z + 1) / 5)) * 0.7);
    w.push(Math.max(0, 1 - road - mud), road ? 0 : mud, road); }
  geo.setAttribute('wts', new THREE.Float32BufferAttribute(w, 3)); geo.computeVertexNormals(); }
const TU = {tG: {value: pastoT}, tM: {value: barroT}, tP: {value: caminoT}};
const terrM = new THREE.MeshLambertMaterial({color: '#ffffff'});
terrM.onBeforeCompile = sh => { Object.assign(sh.uniforms, TU);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 wts; varying vec3 vWt; varying vec3 vWp;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWt = wts; vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tG, tM, tP; varying vec3 vWt; varying vec3 vWp;')
    .replace('#include <map_fragment>', `
      vec2 vU = vWp.xz * 0.22;
      vec3 tc = texture2D(tG, vU).rgb * vWt.x + texture2D(tM, vU * 0.8).rgb * vWt.y + texture2D(tP, vU * 1.2).rgb * vWt.z;
      tc /= max(0.001, vWt.x + vWt.y + vWt.z); diffuseColor.rgb *= tc;`); };
add(geo, terrM, [0, 0, 0], [0, 0, 0], true);
const waterM = new THREE.MeshStandardMaterial({map: aguaT, color: '#cfe6e8', roughness: 0.45, metalness: 0.0});
const water = add(new THREE.PlaneGeometry(90, 26), waterM, [0, WY, -12], [-Math.PI / 2, 0, 0], false);
const glintM = new THREE.MeshBasicMaterial({map: aguaT2, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false});
const glint = add(new THREE.PlaneGeometry(90, 26), glintM, [0, WY + 0.01, -12], [-Math.PI / 2, 0, 0], false); glint.layers.set(L.AIR);
const sky = add(new THREE.CylinderGeometry(40, 40, 120, 96, 1, true), new THREE.MeshBasicMaterial({map: PAN['campo-francia-dia'], side: THREE.BackSide, fog: false}), [0, 54, 0], [0, 0, 0], false);
const glowT = tex(256, 256, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,245,1)'); r.addColorStop(0.12, 'rgba(255,245,200,1)');
  r.addColorStop(0.3, 'rgba(255,210,120,0.45)'); r.addColorStop(1, 'rgba(255,180,90,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const glowS = (s, col = '#ffffff') => { const m = new THREE.Sprite(new THREE.SpriteMaterial({map: glowT, transparent: true, depthWrite: false, fog: false, toneMapped: false, color: col, blending: THREE.AdditiveBlending}));
  m.scale.set(s, s, 1); m.layers.set(L.AIR); scene.add(m); return m; };
const sunS = glowS(9); sunS.material.blending = THREE.NormalBlending;

// ---------- recortes ----------
const BLOB = new THREE.MeshBasicMaterial({transparent: true, depthWrite: false, opacity: 0.5, fog: false, color: '#232410',
  alphaMap: tex(128, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, '#fff'); r.addColorStop(0.55, '#888'); r.addColorStop(1, '#000');
    g.fillStyle = r; g.fillRect(0, 0, w, h); })});
BLOB.alphaMap.wrapS = BLOB.alphaMap.wrapT = THREE.ClampToEdgeWrapping; BLOB.alphaMap.colorSpace = THREE.NoColorSpace;
const SPR = [];
function spr(key, x, z, h, opts = {}) {
  const t = T[key], m = new THREE.SpriteMaterial({map: t, alphaTest: 0.5});
  const s = new THREE.Sprite(m); s.center.set(0.5, opts.mid ? 0.5 : 0); s.userData.ar = t.image.width / t.image.height; s.userData.h = h; s.userData.flip = opts.flip ? -1 : 1;
  s.scale.set(h * s.userData.ar * s.userData.flip, h, 1); s.position.set(x, opts.y ?? Hs(x, z) - 0.02 * h, z); s.layers.set(L.AIR); scene.add(s);
  m.userData.base = C(opts.tint || '#ffffff'); SPR.push(m);
  if (opts.shadow) { const w = h * s.userData.ar * opts.shadow; const b = add(new THREE.PlaneGeometry(w, w * 0.45), BLOB, [x, Hs(x, z) + 0.03, z + 0.05], [-Math.PI / 2, 0, 0], false);
    b.layers.set(L.AIR); s.userData.blob = b; s.userData.bw = w; }
  return s;
}
function show(s, on) { s.visible = on; if (s.userData.blob) s.userData.blob.visible = on; }
function moveTo(s, x, z, y) { const g = Hs(x, z); s.position.set(x, y ?? g - 0.02 * s.userData.h, z); if (s.userData.blob) s.userData.blob.position.set(x, Math.max(g, WY) + 0.03, z + 0.05); }
function setH(s, h, sx = 1) { s.userData.h = h; s.scale.set(h * s.userData.ar * s.userData.flip * sx, h, 1); }
// tanque inflable: desinflado → a medias → inflado, con rebote de goma
const TK = {f: ['tanque-desinflado', 1.45], m: ['tanque-medio-inflado', 1.8], i: ['tanque-inflable', 2.0]};
function tankState(s, p, wob = 0) {               // p: 0 = en el suelo, 1 = inflado
  const k = p < 0.34 ? 'f' : p < 0.68 ? 'm' : 'i', [key, h] = TK[k];
  if (s.material.map !== T[key]) { s.material.map = T[key]; s.userData.ar = T[key].image.width / T[key].image.height; }
  const sub = k === 'f' ? 0.55 + 0.45 * p / 0.34 : k === 'm' ? 0.85 + 0.15 * (p - 0.34) / 0.34 : 1 + 0.12 * Math.sin(Math.min(1, (p - 0.68) / 0.32) * Math.PI);
  setH(s, h * sub * (1 + wob), 1 / sub * (1 - wob * 0.6) * (k === 'f' ? sub : 1)); }

// ---------- el mundo ----------
const clear = [];
const free = (x, z, r) => clear.every(([a, b, rr]) => Math.hypot(x - a, z - b) > rr + r) && Math.abs(z - ROAD(x)) > 2.4 && Math.abs(z - ZR(x)) > 7;
const keep = (x, z, r) => clear.push([x, z, r]);
// zonas sin vegetación: cada escena
[[2, 7, 4.5], [-5.8, 6.4, 6], [10.5, 6.5, 4.5], [4, 13, 4.5], [-3, -1, 13], [28, -3, 7], [16, -6, 6], [-3, 15, 5], [0, 18.5, 4], [-6, 14, 4]].forEach(([x, z, r]) => keep(x, z, r));
for (let i = 0, tries = 0; i < 34 && tries < 3000; tries++) { const x = (rnd() * 2 - 1) * 34, z = -6 + rnd() * 30; if (!free(x, z, 2) || Math.hypot(x, z) > 36) continue;
  spr('arbol-roble', x, z, 4.2 + rnd() * 2, {shadow: 0.55, flip: rnd() < 0.5}); keep(x, z, 2.2); i++; }
for (let x = -34; x < 34; x += 2.3) for (const zz of [ROAD(x) - 2.4, ROAD(x) + 2.4]) if (Math.abs(x - 5) > 10 && free(x, zz + (zz > ROAD(x) ? 0.1 : -0.1), 0.2) === false ? false : Math.abs(x - 5) > 10)
  spr('seto-arbustos', x + rnd() * 0.5, zz, 1.0 + rnd() * 0.3, {shadow: 0.5, flip: rnd() < 0.5});
for (let z = 15; z < 26; z += 2.3) for (const x of [-15, 19]) spr('seto-arbustos', x, z, 1.1, {shadow: 0.5, flip: rnd() < 0.5});
for (let i = 0; i < 40; i++) { const x = (rnd() * 2 - 1) * 36, z = -20 - rnd() * 10; spr('arbol-roble', x, z, 4.5 + rnd() * 2.5, {flip: rnd() < 0.5, tint: '#d8dccc'}); }   // la otra orilla

// 1944 — Normandía
const PT = {x: 2, z: 6.5}, paintTank = spr('tanque-inflable', PT.x, PT.z, 2.0, {shadow: 0.75}), cans = spr('pinceles-pintura', PT.x - 1.5, PT.z + 1.5, 0.45, {shadow: 0.8});
const brush = spr('pincel', 0, 0, 0.32, {mid: true, y: 0});
const INF = [[-9, 6.2], [-5.8, 6.6], [-2.6, 6.2]].map(([x, z], i) => ({x, z, s: spr('tanque-desinflado', x, z, 1.45, {shadow: 0.75}), pump: spr('bomba-inflar', x + 1.9, z + 1.15, 0.72, {shadow: 0.9}), t0: 11.3 + i * 0.45}));
const SPK = {x: 9, z: 7.4}, spkTruck = spr('camion-altavoces', SPK.x, SPK.z, 2.9, {shadow: 0.7}), horn = spr('altavoz-grande', SPK.x + 2.2, SPK.z + 0.6, 1.5, {shadow: 0.6});
const RAD = {x: 13, z: 4.6}, tent = spr('tienda-campana', RAD.x, RAD.z, 1.9, {shadow: 0.7}), crate = spr('caja-madera', RAD.x - 0.4, RAD.z + 1.2, 0.5, {shadow: 0.8}), radio = spr('radio-campana', RAD.x - 0.4, RAD.z + 1.2, 0.5, {y: 0});
const LT = {x: 3.2, z: 14.0}, liftTank = spr('tanque-inflable', LT.x, LT.z, 2.0, {shadow: 0.75});
const CONVOY = [0, 1, 2, 3, 4].map(i => spr(i === 2 ? 'jeep-militar' : 'camion-militar', 0, 0, i === 2 ? 1.4 : 2.3, {shadow: 0.7, flip: true}));
const bikes = [spr('bicicleta-antigua', 0, 0, 0.95, {shadow: 0.8, flip: true}), spr('bicicleta-antigua', 0, 0, 0.95, {shadow: 0.8, flip: true})];
// 1945 — el Rin: el ejército falso
const CAMP = [];
for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { const x = -14 + i * 3.5 + r * 1.7, z = -4.2 + r * 3.3; CAMP.push({x, z, s: spr('tanque-inflable', x, z, 2.0, {shadow: 0.75, flip: (i + r) % 2 === 1}), d0: 35.9 + 0.11 * (i + r * 7)}); }
const FAKEGUN = [-11, -6, -1, 4].map((x, i) => spr('canon-inflable', x, 2.6, 1.5, {shadow: 0.7, flip: i % 2 === 0}));
const CAMPX = [spr('camion-militar', 7.5, 3.6, 2.3, {shadow: 0.7}), spr('camion-militar', -15, 3.2, 2.3, {shadow: 0.7, flip: true}), spr('tienda-campana', -8.5, 5.3, 1.8, {shadow: 0.7}),
  spr('tienda-campana', 1.5, 5.6, 1.8, {shadow: 0.7, flip: true}), spr('sacos-arena', -3, -6.3, 0.7, {shadow: 0.6}), spr('alambre-puas', 5, -6.6, 0.55), spr('alambre-puas', -10, -6.5, 0.55)];
const HIT = CAMP[9];
// el cruce real, lejos de ahí
const REALT = [[24, -2], [27.5, -0.5], [31, -2.5], [34, 0]].map(([x, z], i) => ({x, z, s: spr('tanque-real', x, z, 2.1, {shadow: 0.75, flip: i % 2 === 1})}));
const BOATS = [[23.5, 0.0], [27, 0.6], [30.5, 0.2], [33.5, 0.9]].map(([x, d]) => ({x, d, s: spr('bote-asalto', x, 0, 0.95, {y: WY - 0.1})}));
// el final: la caja del secreto
const BOX = {x: -2.2, z: -0.7}, box = spr('caja-madera', BOX.x, BOX.z, 0.75, {shadow: 0.8}), boxTank = spr('tanque-desinflado', BOX.x - 1.3, BOX.z + 0.25, 1.0, {shadow: 0.7});
const stamp = new THREE.Sprite(new THREE.SpriteMaterial({map: T.sello, transparent: true, depthTest: false, fog: false, toneMapped: false})); stamp.layers.set(L.AIR); stamp.renderOrder = 40; scene.add(stamp);
const plane = spr('avion-espia', 0, 0, 2.2, {mid: true, y: 0});
const guns = Array.from({length: 5}, (_, i) => ({x: -12 + i * 5.5, z: -23 - (i % 2) * 2}));

// ---------- partículas ----------
const starT = tex(64, 64, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, '#fff'); r.addColorStop(0.25, 'rgba(255,220,150,0.95)'); r.addColorStop(1, 'rgba(255,160,60,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h); });
const puffT = tex(128, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(0.5, 'rgba(255,255,255,0.4)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h); });
const ringT = tex(256, 256, (g, w, h) => { g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 10; g.shadowColor = '#fff'; g.shadowBlur = 14; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 20, 0, 7); g.stroke(); });
const pebT = tex(64, 64, (g, w, h) => { g.beginPath(); [[10, 30], [24, 8], [50, 14], [56, 38], [34, 56], [12, 50]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath();
  g.fillStyle = '#6a5a40'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); });
const mkS = (map, additive, col) => { const m = new THREE.SpriteMaterial({map, transparent: true, depthWrite: false, fog: false, toneMapped: !additive, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending});
  if (col) m.color.copy(col); const s = new THREE.Sprite(m); s.layers.set(L.AIR); scene.add(s); s.visible = false; return s; };
const RINGS = Array.from({length: 10}, () => mkS(ringT, true, new THREE.Color(0.7, 1.3, 1.6)));
const BOOM = [{t: 32.35, x: -9.5, z: -2.0}, {t: 32.75, x: -1.5, z: -6.0}, {t: 33.05, x: HIT.x + 0.4, z: HIT.z + 0.6}, {t: 33.3, x: 6.0, z: -1.5}];
const FLASH = [31.85, 32.2, 32.55, 32.85, 33.15];
const boomFx = BOOM.map(() => ({fire: spr('fogonazo-canon', 0, 0, 1, {mid: true, y: -50}), smoke: Array.from({length: 6}, () => mkS(puffT, false)), dirt: Array.from({length: 10}, () => mkS(pebT, false)), v: Array.from({length: 10}, () => V(rnd() * 2 - 1, 1 + rnd(), rnd() * 2 - 1))}));
boomFx.forEach(b => { b.fire.material.alphaTest = 0.05; b.fire.material.transparent = true; b.fire.material.depthWrite = false; b.fire.material.toneMapped = false; b.fire.material.blending = THREE.AdditiveBlending;
  b.dirt.forEach(d => { d.material.alphaTest = 0.5; d.material.transparent = false; }); });
const flashS = FLASH.map(() => glowS(3, '#ffb060'));
const boomL = new THREE.PointLight('#ffa050', 0, 18, 1.3); scene.add(boomL);
const MIST = Array.from({length: 22}, (_, i) => ({s: mkS(puffT, false), x: -16 + rnd() * 26, z: -6 + rnd() * 9, y: 0.2 + rnd() * 0.6, sz: 2.5 + rnd() * 3, ph: rnd() * 6}));
const motes = L.dust(260, [-14, 0.2, -6], [16, 4, 16], '#fff2cc', 0.03, 0.55);
const radioLamp = new THREE.PointLight('#ffb060', 0, 6, 1.5); scene.add(radioLamp); const bulb = glowS(0.4, '#ffc070');

// ---------- luz ----------
const hemi = new THREE.HemisphereLight('#fff6e6', '#6a7a44', 1.05); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d0', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 110; scene.add(sun, sun.target);
const ENV = {
  hook: {pan: 'campo-francia-dia', sun: '#ffd2a0', si: 2.6, dir: [0.7, 0.35, 0.6], sky: '#ffe6c8', gnd: '#5a6a3a', hi: 1.0, fog: '#f2dcc0', fd: 0.014, tint: '#fff0dc'},
  dia: {pan: 'campo-francia-dia', sun: '#fff1d6', si: 2.5, dir: [0.5, 0.75, 0.45], sky: '#f4f8ff', gnd: '#6a7a44', hi: 1.05, fog: '#e8ecef', fd: 0.006, tint: '#ffffff'},
  pueblo: {pan: 'pueblo-frances-ruinas', sun: '#ffe2b8', si: 2.5, dir: [0.6, 0.6, 0.5], sky: '#fff0dc', gnd: '#6a6a44', hi: 1.05, fog: '#f0e0c8', fd: 0.007, tint: '#fff6ea'},
  noche: {pan: 'campo-noche-luna', sun: '#9fb4ff', si: 0.85, dir: [-0.4, 0.7, -0.5], sky: '#5060a0', gnd: '#1c2028', hi: 0.75, fog: '#2a3450', fd: 0.016, tint: '#8e9acc'},
  rio: {pan: 'rio-rin-amanecer', sun: '#ffc890', si: 2.7, dir: [0.3, 0.32, -0.9], sky: '#ffe0c0', gnd: '#6a5a40', hi: 1.0, fog: '#f6d6b0', fd: 0.01, tint: '#ffe8d0'},
  guerra: {pan: 'cielo-guerra-atardecer', sun: '#ff9a50', si: 2.2, dir: [-0.6, 0.25, -0.75], sky: '#ffb890', gnd: '#4a3a30', hi: 0.85, fog: '#c88a68', fd: 0.014, tint: '#f0c0a0'},
  fantasma: {pan: 'campo-noche-luna', sun: '#a8baff', si: 0.8, dir: [-0.3, 0.7, -0.6], sky: '#5a6aa8', gnd: '#1c2030', hi: 0.8, fog: '#3a4868', fd: 0.028, tint: '#9aa8d8'},
};
const CUR = {env: 'dia', sb: 12, fc: [0, 0, 0]}; var NOW = 0;
const tintC = new THREE.Color();
function light(t) {
  const e = ENV[CUR.env]; let si = e.si, hi = e.hi; const sunCol = C(e.sun), dir = V(...e.dir).normalize(), sk = C(e.sky); tintC.set(e.tint);
  for (const f of [...FLASH, ...BOOM.map(b => b.t)]) { const k = Math.max(0, 1 - Math.abs(t - f) / 0.12); if (k > 0 && CUR.env === 'guerra') { hi += 1.4 * k; tintC.lerp(C('#ffe0c0'), 0.5 * k); } }
  sky.material.map = PAN[e.pan]; const fc = V(...CUR.fc); sun.color.copy(sunCol); sun.intensity = si; sun.target.position.copy(fc); sun.position.copy(fc).addScaledVector(dir, 50);
  const sc = sun.shadow.camera; if (sc.right !== CUR.sb) { sc.left = sc.bottom = -CUR.sb; sc.right = sc.top = CUR.sb; sc.updateProjectionMatrix(); }
  hemi.color.copy(sk); hemi.groundColor.set(e.gnd); hemi.intensity = hi; scene.fog.color.set(e.fog); scene.fog.density = e.fd; waterM.color.copy(C('#cfe6e8').multiply(tintC));
  sunS.visible = !['noche', 'fantasma'].includes(CUR.env) && dir.y > 0.08; sunS.position.copy(camera.position).addScaledVector(dir, 36); sunS.material.color.copy(sunCol).multiplyScalar(0.9);
  SPR.forEach(m => { m.color.copy(m.userData.base).multiply(tintC); });
}

// ---------- personas ----------
const FIG = h => h * 2100 / 2000;
const mk = (looks, h) => { const m = L.person({hat: false, apron: false, flour: false, zip: false, holding: 'none', buttons: false, tie: null, ...looks}, [0, 0, 0], h, 0.14);
  return {m, sh: scene.children[scene.children.length - 1], h}; };
const OL = {top: '#6f7a44', topShade: '#525a32'};
const painter = mk({seed: 3, hair: '#3a2414', ...OL, face: 'smirk'}, 1.6), art2 = mk({seed: 9, hair: '#1a120c', ...OL, face: 'happy'}, 1.62), art3 = mk({seed: 14, hair: '#5a3820', ...OL, face: 'smirk'}, 1.58);
const SOL = [21, 25, 29, 33].map((sd, i) => mk({seed: sd, hair: ['#2a1a10', '#1a120c', '#6a4424', '#24160e'][i], ...OL, face: 'happy'}, 1.6 + 0.04 * (i % 2)));
const cyc = [mk({seed: 41, hair: '#2a1a10', top: '#3a6aa8', topShade: '#2c5084', face: 'smirk'}, 1.6), mk({seed: 44, hair: '#3a2a1a', top: '#b0703a', topShade: '#8a5428', face: 'smirk'}, 1.55)];
const ALLP = [painter, art2, art3, ...SOL, ...cyc];
function put(p, x, z, y) { const g = y ?? Hs(x, z); p.m.position.set(x, g + FIG(p.h) / 2, z); p.sh.position.set(x, Math.max(Hs(x, z), WY) + 0.012, z + 0.02); p.on = true; p.g = g; }
function hide(p) { p.m.position.set(0, -40, 0); p.sh.position.set(0, -40, 0); p.on = false; }
function overlay(p, kind) {
  const g = p.m.userData.canvas.getContext('2d'); g.save(); g.lineWidth = 11; g.strokeStyle = INK; g.lineJoin = 'round';
  if (kind === 'casco') { g.beginPath(); g.moveTo(226, 650); g.bezierCurveTo(226, 380, 774, 380, 774, 650); g.closePath(); g.fillStyle = '#5d6636'; g.fill(); g.stroke();
    g.beginPath(); g.ellipse(500, 652, 300, 34, 0, 0, 7); g.fillStyle = '#4d5530'; g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.ellipse(400, 500, 60, 26, -0.5, 0, 7); g.fill(); }
  else if (kind === 'boina') { g.beginPath(); g.ellipse(475, 560, 250, 70, -0.14, 0, 7); g.fillStyle = '#8a1f2a'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(470, 492); g.lineTo(478, 455); g.stroke(); }
  else if (kind === 'boinaN') { g.beginPath(); g.ellipse(475, 560, 250, 70, -0.14, 0, 7); g.fillStyle = '#20222a'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(470, 492); g.lineTo(478, 455); g.stroke(); }
  else if (kind === 'gorra') { g.beginPath(); g.moveTo(270, 620); g.bezierCurveTo(270, 450, 730, 450, 730, 620); g.closePath(); g.fillStyle = '#6a5036'; g.fill(); g.stroke();
    g.beginPath(); g.ellipse(560, 628, 230, 30, -0.05, 0, 7); g.fillStyle = '#54402a'; g.fill(); g.stroke(); }
  g.restore(); p.m.userData.tex.needsUpdate = true;
}
function pose(p, set, kinds) { L.face(p.m); L.act(p.m, set); kinds.forEach(k => overlay(p, k)); }

// ---------- el desenfoque y el trazo también ven los recortes ----------
{ const Rr = L.renderer, orig = Rr.render.bind(Rr); let edgeRT = null, wrote = false;
  Rr.render = (s, c) => {
    if (s === scene && scene.overrideMaterial) { edgeRT = Rr.getRenderTarget(); wrote = false; }
    const u = s.material && s.material.uniforms;
    if (u && u.ink && u.width) u.width.value = 0;
    if (edgeRT && u && u.ink && u.width && !wrote) { wrote = true;
      const prev = Rr.getRenderTarget(), ac = Rr.autoClear, bg = scene.background, fog = scene.fog, mask = camera.layers.mask, sw = [];
      scene.traverse(o => { if (o.isSprite && o.visible && o.material.alphaTest > 0.1) { sw.push([o, o.material]);
        o.material = o.userData.nm || (o.userData.nm = new THREE.ShaderMaterial({uniforms: {map: {value: o.material.map}, ctr: {value: o.center}, rot: {value: 0}},
          vertexShader: 'uniform vec2 ctr; uniform float rot; varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);' +
            ' vec2 sc = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)); vec2 a = (position.xy - (ctr - vec2(0.5))) * sc; mv.xy += vec2(cos(rot) * a.x - sin(rot) * a.y, sin(rot) * a.x + cos(rot) * a.y); gl_Position = projectionMatrix * mv; }',
          fragmentShader: 'uniform sampler2D map; varying vec2 vUv; void main(){ if (texture2D(map, vUv).a < 0.5) discard; gl_FragColor = vec4(0.5, 0.5, 1.0, 1.0); }', polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4}));
        const src = sw[sw.length - 1][1]; o.userData.nm.uniforms.rot.value = src.rotation; o.userData.nm.uniforms.map.value = src.map; }
        else if (o.isSprite) { sw.push([o, null, o.visible]); o.visible = false; } });
      Rr.setRenderTarget(edgeRT); Rr.autoClear = false; scene.background = null; scene.fog = null; camera.layers.set(L.AIR);
      orig(scene, camera);
      sw.forEach(([o, m, v]) => { if (m) o.material = m; else o.visible = v; });
      camera.layers.mask = mask; scene.background = bg; scene.fog = fog; Rr.autoClear = ac; Rr.setRenderTarget(prev);
    }
    return orig(s, c);
  }; }
const vs = new THREE.Vector3(), ve = new THREE.Vector3();
function aim(s, from, to) { camera.updateMatrixWorld(); vs.copy(from).applyMatrix4(camera.matrixWorldInverse); ve.copy(to).applyMatrix4(camera.matrixWorldInverse);
  s.material.rotation = Math.atan2(ve.y - vs.y, ve.x - vs.x) - Math.PI / 2; }
function ring(i, from, u, size) { const r = RINGS[i]; r.visible = u >= 0 && u < 1; if (!r.visible) return; r.position.copy(from); r.scale.setScalar(0.2 + size * u); r.material.opacity = 0.45 * (1 - u); }

// ---------- la historia ----------
function story(t) {
  light(t); const env = CUR.env, y45 = t >= 25.3;
  aguaT.offset.set(t * 0.012, t * 0.007); aguaT2.offset.set(-t * 0.02, t * 0.013);
  motes.visible = ['hook', 'dia', 'rio', 'pueblo'].includes(env);
  // 1944
  [paintTank, cans, liftTank, spkTruck, horn, tent, crate, radio, ...INF.map(f => f.s), ...INF.map(f => f.pump)].forEach(s => show(s, !y45));
  [...CAMP.map(c => c.s), ...FAKEGUN, ...CAMPX, ...REALT.map(r => r.s)].forEach(s => show(s, y45));
  show(brush, false); show(plane, false); show(box, t > 45); show(boxTank, false); stamp.visible = false; RINGS.forEach(r => { r.visible = false; });
  BOATS.forEach(b => show(b.s, y45)); bikes.forEach(b => show(b, false)); CONVOY.forEach(c => show(c, false));
  radioLamp.intensity = 0; bulb.visible = false; boomL.intensity = 0;
  // el tanque que tocan: rebota como goma
  const poke = t - 6.62; tankState(paintTank, 1, poke > 0 && poke < 1.6 ? 0.09 * Math.sin(poke * 18) * Math.exp(-poke * 2.6) : 0);
  INF.forEach(f => { const p = t < 11.3 ? 0 : c01((t - f.t0) / 2.2); tankState(f.s, p, p >= 1 ? 0.05 * Math.sin((t - f.t0 - 2.2) * 16) * Math.exp(-(t - f.t0 - 2.2) * 3) : 0); moveTo(f.s, f.x, f.z); });
  // el convoy llega por el camino
  if (t >= 7.8 && t < 11.4) CONVOY.forEach((c, i) => { show(c, true); const x = -17 + 5.0 * (t - 7.8) - i * 5.2; moveTo(c, x, ROAD(x) - 0.3); c.position.y += 0.02 * Math.abs(Math.sin(t * 9 + i)); });
  // los altavoces y la radio
  if (t >= 14.5 && t < 16.98) for (let i = 0; i < 5; i++) ring(i, V(SPK.x + 0.3, Hs(SPK.x, SPK.z) + 2.6, SPK.z + 0.3), ((t - 14.5) * 1.2 + i / 5) % 1, 2.0);
  if (t >= 16.98 && t < 19.44) { for (let i = 0; i < 5; i++) ring(i + 5, V(RAD.x - 0.25, Hs(RAD.x, RAD.z + 1.2) + 1.35, RAD.z + 1.2), ((t - 16.9) * 1.5 + i / 5) % 1, 0.8);
    radioLamp.position.set(RAD.x - 0.9, Hs(RAD.x, RAD.z) + 1.3, RAD.z + 1.6); radioLamp.intensity = 1.6 * (0.9 + 0.1 * Math.sin(t * 19)); bulb.visible = true; bulb.position.copy(radioLamp.position); }
  moveTo(radio, RAD.x - 0.4, RAD.z + 1.2, Hs(RAD.x - 0.4, RAD.z + 1.2) + 0.46);
  // los cuatro levantan el tanque
  const lift = smooth(at(t, 21.7, 22.6)); moveTo(liftTank, LT.x, LT.z, Hs(LT.x, LT.z) - 0.04 + 1.05 * lift); if (liftTank.userData.blob) liftTank.userData.blob.scale.setScalar(1 - 0.4 * lift);
  tankState(liftTank, 1, lift > 0 && lift < 1 ? 0.04 * Math.sin(t * 20) : 0.02 * Math.sin(t * 5) * lift);
  // el avión espía
  if (t >= 30.4 && t < 31.85) { show(plane, true); const u = (t - 30.4) / 1.45; plane.position.set(-26 + 52 * u, 6 + 0.8 * Math.sin(u * 3), -5); plane.material.rotation = 0.05 * Math.sin(t * 3); }
  // el bombardeo
  flashS.forEach((f, i) => { const k = 1 - Math.abs(t - FLASH[i]) / 0.18; f.visible = env === 'guerra' && k > 0; if (f.visible) { const g = guns[i % guns.length]; f.position.set(g.x, Hs(g.x, g.z) + 2.2, g.z); f.scale.setScalar(5 * k); } });
  BOOM.forEach((b, i) => { const fx = boomFx[i], u = (t - b.t) / 1.6, on = env === 'guerra' && u >= 0 && u < 1, gy = Hs(b.x, b.z);
    show(fx.fire, on && u < 0.25); if (fx.fire.visible) { fx.fire.position.set(b.x, gy + 0.9, b.z); fx.fire.material.rotation = 1.57; setH(fx.fire, 0.6 + 6 * (u / 0.25)); fx.fire.material.opacity = 1 - u / 0.25; }
    fx.smoke.forEach((s, j) => { s.visible = on; if (!on) return; s.position.set(b.x + (j - 2.5) * 0.35 * u * 3, gy + 0.5 + 2.6 * u * (0.6 + j / 10), b.z + 0.2 * j); s.scale.setScalar(1 + 3.2 * u);
      s.material.opacity = 0.75 * (1 - u); s.material.color.set(j % 2 ? '#3a3430' : '#6a5a50'); });
    fx.dirt.forEach((d, j) => { d.visible = on && u < 0.6; if (!d.visible) return; const v = fx.v[j], uu = u * 1.6; d.position.set(b.x + v.x * 2.2 * uu, gy + 0.2 + v.y * 4 * uu - 7 * uu * uu, b.z + v.z * 2 * uu); d.scale.setScalar(0.18); });
    if (on && u < 0.3) { boomL.position.set(b.x, gy + 1.5, b.z); boomL.intensity = 30 * (1 - u / 0.3); } });
  // el tanque alcanzado se desinfla; luego todos (no existían)
  CAMP.forEach(c => { let p = 1; if (c === HIT && t > 33.1) p = 1 - c01((t - 33.1) / 0.6); if (t > c.d0 && t < 45) p = Math.min(p, 1 - c01((t - c.d0) / 0.45));
    tankState(c.s, p, p < 1 && p > 0 ? 0.06 * Math.sin(t * 30) : 0); moveTo(c.s, c.x, c.z);
    // el final: tanques fantasma
    const ghost = t >= 45; c.s.material.transparent = ghost; c.s.material.opacity = ghost ? 0.38 + 0.12 * Math.sin(t * 2 + c.x) : 1; c.s.material.alphaTest = ghost ? 0.02 : 0.5;
    if (ghost) { tankState(c.s, 1); c.s.material.color.set('#b8d0ff'); } });
  FAKEGUN.forEach((g, i) => { g.material.transparent = t >= 45; g.material.opacity = t >= 45 ? 0.4 : 1; g.material.alphaTest = t >= 45 ? 0.02 : 0.5; if (t > 35.9 && t < 45) setH(g, 1.5 * (1 - 0.6 * c01((t - 36.5 - i * 0.15) / 0.4))); else setH(g, 1.5); });
  MIST.forEach(m => { m.s.visible = env === 'fantasma'; if (!m.s.visible) return; m.s.position.set(m.x + 0.5 * Math.sin(t * 0.3 + m.ph), Hs(m.x, m.z) + m.y, m.z); m.s.scale.setScalar(m.sz);
    m.s.material.opacity = 0.32; m.s.material.color.set('#a8b8e0'); });
  // el cruce real
  BOATS.forEach((b, i) => { const u = smooth(at(t, 40.3 + 0.2 * i, 43.6)), z = lerp(-7.4, -16.2, u) + b.d * 0; b.s.position.set(b.x + 0.4 * Math.sin(i), WY - 0.08 + 0.03 * Math.sin(t * 3 + i), lerp(-7.2 + b.d, -16.0 + b.d, u)); });
  REALT.forEach((r, i) => { const u = c01((t - 39.9 - i * 0.3) / 4); moveTo(r.s, r.x, r.z - 2.4 * u); r.s.position.y += 0.015 * Math.sin(t * 14 + i); });
  // la caja del secreto
  if (t >= 47.0) { const k = smooth(at(t, 47.0, 47.55)); show(boxTank, k < 1); moveTo(boxTank, lerp(BOX.x - 1.3, BOX.x, k), BOX.z + 0.25 * (1 - k), Hs(BOX.x, BOX.z) + 0.55 * Math.sin(Math.PI * k));
    setH(boxTank, 1.0 * (1 - 0.8 * k)); }
  if (t >= 47.58) { stamp.visible = true; const k = back((t - 47.58) / 0.25); stamp.position.set(BOX.x, Hs(BOX.x, BOX.z) + 0.42, BOX.z + 0.45); stamp.scale.set(0.95 * (2.2 - 1.2 * k), 0.475 * (2.2 - 1.2 * k), 1);
    stamp.material.opacity = c01((t - 47.58) / 0.08); }

  // ---- personas ----
  ALLP.forEach(hide);
  const helm = ['casco'];
  if (t < 7.86) { // los artistas
    const pz = PT.z + 1.15; put(painter, PT.x - 0.85, pz); const hand = V(PT.x - 0.55 + 0.12 * Math.sin(t * 5), Hs(PT.x, PT.z) + 0.9 + 0.1 * Math.sin(t * 3.3), PT.z + 0.3);
    show(brush, true); brush.position.copy(hand).add(V(0, 0.12, 0.05)); aim(brush, hand.clone().add(V(0.1, -0.3, 0.1)), hand);
    pose(painter, {face: 'smirk', reach: hand.toArray(), lean: 6}, ['boina']);
    put(art2, PT.x + 1.2, PT.z + 1.35); const pk = t > 6.0 && t < 7.0; pose(art2, {face: pk ? 'smirk' : 'happy', reach: pk ? [PT.x + 0.6, Hs(PT.x, PT.z) + 1.0, PT.z + 0.4] : undefined, blink: t > 4.0 && t < 4.1}, helm);
    put(art3, PT.x + 0.2, PT.z + 2.1); pose(art3, {face: t > 6.7 ? 'shock' : 'happy', tilt: 5 * Math.sin(t * 2)}, ['gorra']); }
  if (t >= 7.86 && t < 11.36) CONVOY.forEach(() => {});
  if (t >= 11.36 && t < 14.56) INF.forEach((f, i) => { const p = SOL[i]; put(p, f.x + 2.5, f.z + 1.0); const pump = Math.abs(Math.sin((t - f.t0) * 9)), hy = Hs(f.x, f.z) + 0.6 + 0.22 * pump;
    pose(p, {face: 'tired', reach: [f.x + 1.95, hy, f.z + 1.05], reachL: [f.x + 1.85, hy, f.z + 1.05], bob: 30 * pump}, helm); });
  if (t >= 14.56 && t < 16.98) { put(SOL[0], SPK.x + 1.0, SPK.z + 1.6); pose(SOL[0], {face: 'smirk', tilt: 6}, helm); }
  if (t >= 16.98 && t < 19.44) { put(SOL[1], RAD.x + 0.35, RAD.z + 1.55); pose(SOL[1], {face: 'smirk', reach: [RAD.x - 0.3, Hs(RAD.x, RAD.z) + 0.75, RAD.z + 1.25], tilt: -4}, helm); }
  if (t >= 19.44 && t < 25.3) {
    // los ciclistas
    cyc.forEach((p, i) => { const x = lerp(16 + i * 1.2, 7.6 + i * 1.0, smooth(at(t, 19.44, 21.2))), z = ROAD(x) - 0.25 + 0.5 * i, moving = t < 21.2;
      show(bikes[i], true); moveTo(bikes[i], x, z); put(p, x, z - 0.08, Hs(x, z) + 0.42);
      pose(p, {face: t > 22.0 ? 'shock' : 'smirk', walk: moving ? t * 10 + i : undefined, lean: moving ? -6 : -3, tilt: t > 22.0 ? 6 * (i ? 1 : -1) : 0}, [i ? 'gorra' : 'boinaN']); });
    // los cuatro soldados
    const ty = Hs(LT.x, LT.z) + 1.05 * lift + 0.15;
    SOL.forEach((p, i) => { const x = LT.x - 1.05 + i * 0.7, z = LT.z + 0.55; put(p, x, z);
      pose(p, {face: t > 23.94 ? 'happy' : lift > 0 ? 'smirk' : 'happy', reach: lift > 0.05 ? [x + 0.08, ty + 0.05, LT.z] : undefined, reachL: lift > 0.05 ? [x - 0.12, ty + 0.05, LT.z] : undefined,
        blink: i === 1 && t > 24.4 && t < 24.6, tilt: t > 23.94 ? 4 * Math.sin(t * 6 + i) : 0}, helm); }); }
  if (t >= 33.6 && t < 38.48) { put(art2, -3.6, 1.4); pose(art2, {face: t < 34.9 ? 'smirk' : 'happy', tilt: t < 34.9 ? 5 : 0, blink: t > 37.3 && t < 37.42}, helm); }
  if (t >= 40.3 && t < 43.18) BOATS.forEach((b, i) => { const p = SOL[i]; const dx = b.s.position.x - camera.position.x, dz = b.s.position.z - camera.position.z, dl = Math.hypot(dx, dz); put(p, b.s.position.x + dx / dl * 0.12, b.s.position.z + dz / dl * 0.12, b.s.position.y - 0.02); pose(p, {face: 'smirk', lean: -4}, helm); });
  if (t >= 43.18 && t < 45.0) [...SOL, art3].forEach((p, i) => { const x = 25.5 + i * 0.95, z = 2.0 + (i % 2) * 0.5; put(p, x, z);
    pose(p, {face: 'happy', wave: 30 + 14 * Math.sin(t * 9 + i), bob: 12 * Math.abs(Math.sin(t * 8 + i))}, i === 4 ? ['gorra'] : helm); });
  if (t >= 45.0) { put(SOL[0], BOX.x + 0.85, BOX.z + 0.35); pose(SOL[0], {face: t > 47.6 ? 'smirk' : 'happy', reach: t < 47.55 ? [BOX.x + 0.2, Hs(BOX.x, BOX.z) + 0.6, BOX.z] : undefined, blink: t > 48.3 && t < 48.42}, helm); }
}

// ---------- cámara ----------
const arc = (c, r, th, y) => { camera.position.set(c[0] + r * Math.sin(th), y, c[2] + r * Math.cos(th)); camera.lookAt(...c); };
const look = (a, b, la, lb) => k => { camera.position.set(...mix(a, b, smooth(k))); camera.lookAt(...mix(la, lb || la, smooth(k))); };
const shot = (from, to, env, cam, focus, zoom = {start: 0.92, creep: 0.08}, sb = 12) => ({from, to, zoom, focusOn: () => focus(),
  camera(t, k) { NOW = t; CUR.env = env; CUR.sb = sb; const f = focus(); CUR.fc = [f[0], 0, f[2]]; cam(k, t); story(t); }});
const shake = a => { camera.position.x += a * Math.sin(NOW * 47); camera.position.y += a * Math.sin(NOW * 61); };
const faceOf = p => [p.m.position.x, p.g + FIG(p.h) * 0.47, p.m.position.z];
const G = (x, z, dy = 0) => [x, Hs(x, z) + dy, z];

// subtítulos con los tiempos reales de cada palabra (transcripción)
const WORDS = `¿Por|0 qué,|0.1 en|0.32 plena|0.64 guerra,|0.96 Estados|1.68 Unidos|2.04 mandó|2.4 al|2.66 frente|2.78 a|3.04 pintores,|3.32 diseñadores|4.16 y|4.56 actores…|4.8 armados|5.22 con|5.86 tanques|6.14 de|6.6 goma?|6.78
En|7.86 1944,|7.98 mil|9.22 cien|9.5 artistas|9.7 llegaron|10.24 a|10.54 Europa.|10.62 Inflaban|11.36 tanques|11.92 de|12.26 cuarenta|12.4 toneladas|12.72 en|13.36 minutos.|13.62 Ponían|14.56 altavoces|14.88 con|15.44
ruido|15.64 de|15.88 motores.|16.02 Inventaban|16.98 mensajes|17.5 de|17.92 radio|18.1 falsos.|18.36 Un|19.44 día,|19.66 dos|20.1 ciclistas|20.22 franceses|20.58 vieron|21.02 a|21.22 cuatro|21.36 soldados|21.66 levantar|22.1 un|22.54
tanque|22.64 con|22.94 las|23.08 manos.|23.22 Los|23.94 soldados|24.12 solo|24.46 sonrieron.|24.72 En|25.26 marzo|25.96 de|26.26 1945,|26.36 junto|27.62 al|27.76 río|27.94 Rin,|28.08 armaron|28.62 su|28.88 obra|29.08 más|29.34 grande.|29.66
Los|30.58 alemanes|30.7 apuntaron|31.16 allí|31.56 todos|31.78 sus|32.16 cañones.|32.44 ¿Por|33.6 qué|33.88 lo|34.02 hicieron?|34.14 Porque|34.9 ese|35.16 ejército|35.46 no|35.86 existía.|36.06 Era|37.18 un|37.36 señuelo.|37.46
Mientras|38.48 el|38.7 enemigo|38.86 vigilaba|39.14 los|39.58 globos,|39.74 el|40.44 ejército|40.5 real|40.88 cruzó|41.16 el|41.56 río|41.66 lejos|41.88 de|42.3 ahí.|42.44 Salvaron|43.18 miles|43.56 de|43.94 vidas.|44.14 Los|45.04
llamaban|45.14 el|45.54 Ejército|45.8 Fantasma…|46.3 y|46.82 fue|47.46 secreto|47.58 durante|48.04 cincuenta|48.26 años.|48.74`.split(/\s+/).map(s => { const [w, a] = s.split('|'); return [w, +a]; });
const CAPS = []; { let cur = [], end = 49.3;
  const flush = (nextT) => { if (!cur.length) return; CAPS.push([cur[0][1], Math.min(nextT, cur[cur.length - 1][1] + 1.1), cur.map(w => w[0]).join(' ')]); cur = []; };
  WORDS.forEach(([w, a], i) => { const txt = cur.map(c => c[0]).concat(w).join(' '); if (cur.length && txt.length > 16) flush(a); cur.push([w, a]); if (/[.?…]$/.test(w)) flush(WORDS[i + 1] ? WORDS[i + 1][1] : end); });
  flush(end); }

L.play({
  seconds: 49.6, fade: 0, captions: CAPS,
  shots: [
    // gancho: un pintor retoca un tanque en la niebla del amanecer
    shot(0, 3.2, 'hook', look(G(PT.x - 1.5, PT.z + 3.6, 1.0), G(PT.x - 1.15, PT.z + 2.7, 0.95), G(PT.x - 0.75, PT.z + 0.9, 0.95)), () => faceOf(painter), {start: 0.95, creep: 0.12}),
    // diseñadores y actores: vuelta alrededor del grupo
    shot(3.2, 5.2, 'hook', look(G(PT.x - 0.2, PT.z + 4.6, 1.05), G(PT.x + 0.6, PT.z + 4.3, 1.0), G(PT.x + 0.2, PT.z + 1.5, 0.95), G(PT.x + 0.6, PT.z + 1.5, 0.95)), () => NOW < 4.2 ? faceOf(art3) : faceOf(art2), {start: 0.95, creep: 0.08}),
    // «armados con tanques de goma»: un dedo y el tanque rebota
    shot(5.2, 7.86, 'hook', look(G(PT.x + 3.4, PT.z + 3.2, 0.7), G(PT.x + 3.0, PT.z + 2.8, 0.75), G(PT.x + 0.4, PT.z + 0.4, 0.95)), () => [PT.x + 0.6, 1, PT.z + 0.4], {start: 0.92, creep: 0.08, punches: [[6.7, 0.1, 0.25]]}),
    // 1944: el convoy llega a Europa (desde el aire)
    shot(7.86, 11.36, 'dia', look([3, 7.5, 21], [0, 5.5, 18.5], [-9, 0.6, 11.5], [-3, 0.6, 11.5]), () => [-6, 0, 11.5], {start: 0.92, creep: 0.04}, 24),
    // inflan los tanques: vuelta de 360°
    shot(11.36, 14.56, 'dia', look(G(-3.9, 11.0, 0.85), G(-5.6, 16.5, 5.5), G(-4.2, 7.0, 0.75), G(-5.8, 6.4, 0.5)), () => [-5.8, 1, 6.6], {start: 0.92, creep: 0.05}, 14),
    // de noche: altavoces con ruido de motores
    shot(14.56, 16.98, 'noche', look(G(SPK.x + 3.6, SPK.z + 4.5, 0.6), G(SPK.x + 2.8, SPK.z + 3.6, 0.9), G(SPK.x + 0.2, SPK.z, 1.9)), () => [SPK.x, 1.5, SPK.z], {start: 0.95, creep: 0.08}),
    // la radio falsa
    shot(16.98, 19.44, 'noche', look(G(RAD.x + 0.9, RAD.z + 3.6, 0.9), G(RAD.x + 0.5, RAD.z + 3.0, 0.85), G(RAD.x - 0.1, RAD.z + 1.3, 0.9)), () => [RAD.x - 0.3, 1, RAD.z + 1.25], {start: 0.95, creep: 0.1}),
    // los ciclistas franceses
    shot(19.44, 21.6, 'pueblo', k => { const x = lerp(16, 7.6, smooth(at(NOW, 19.44, 21.2))); camera.position.set(x + 1.8, Hs(x, ROAD(x)) + 0.95, ROAD(x) - 3.6); camera.lookAt(x - 0.6, Hs(x, ROAD(x)) + 0.75, ROAD(x)); },
         () => faceOf(cyc[0]), {start: 0.95, creep: 0.05}),
    // ven a cuatro soldados levantar un tanque
    shot(21.6, 23.94, 'pueblo', look(G(9.0, ROAD(9) - 1.6, 1.1), G(8.4, ROAD(8.4) - 1.2, 1.15), G(LT.x, LT.z, 1.2)), () => [LT.x, 1, LT.z], {start: 0.92, creep: 0.08, punches: [[22.1, 0.08, 0.3]]}),
    // los soldados solo sonrieron
    shot(23.94, 25.3, 'pueblo', look(G(LT.x + 0.4, LT.z + 2.9, 1.15), G(LT.x + 0.2, LT.z + 2.5, 1.1), G(LT.x - 0.2, LT.z + 0.5, 1.15)), () => faceOf(SOL[1]), {start: 1.0, creep: 0.1}),
    // 1945: el Rin al amanecer, a ras del agua
    shot(25.3, 27.62, 'rio', look([-30, 1.3, -10.5], [-19, 1.6, -10], [-8, 0.8, -4.5], [-2, 1.0, -3]), () => [-8, 1, -4], {start: 0.92, creep: 0.05}, 18),
    // la grúa sube: su obra más grande
    shot(27.62, 30.58, 'rio', look([-4, 1.1, 8.0], [-2, 13, 17], [-4, 1.4, -1], [-3, 0, -2]), () => [-3, 0, -1], {start: 0.92, creep: 0.04}, 22),
    // el avión espía los descubre
    shot(30.58, 31.85, 'rio', look([3.5, 1.2, 1.0], [3.2, 1.3, 0.6], [-2, 4.6, -5], [3, 5.2, -5]), () => [0, 6, -5], {start: 0.95, creep: 0.05}),
    // los cañones apuntan allí
    shot(31.85, 33.6, 'guerra', k => { camera.position.set(...mix([9, 3.2, 9], [7.5, 3.6, 7.5], k)); camera.lookAt(-3, 0.6, -6); shake(NOW > 32.3 ? 0.025 : 0); }, () => [HIT.x, 1, HIT.z], {start: 0.92, creep: 0.06, punches: [[33.05, 0.1, 0.3]]}, 18),
    // ¿por qué lo hicieron?
    shot(33.6, 34.9, 'guerra', look(G(-3.0, 3.0, 1.1), G(-3.15, 2.75, 1.1), G(-3.6, 1.4, 1.0)), () => faceOf(art2), {start: 1.0, creep: 0.1}),
    // porque no existía: la grúa se aleja y todo se desinfla
    shot(34.9, 38.48, 'guerra', look(G(-3.2, 2.7, 1.15), [-1.5, 6, 13], G(-3.6, 1.4, 1.0), [-3, 0, -2]), () => NOW < 35.8 ? faceOf(art2) : [-3, 0, -2], {start: 0.95, creep: 0.04, punches: [[37.46, 0.08, 0.3]]}, 20),
    // mientras vigilaban los globos…
    shot(38.48, 40.44, 'rio', look([2, 1.5, -10.5], [14, 1.7, -10], [12, 1.0, -6], [26, 1.0, -6]), () => [20, 1, -6], {start: 0.92, creep: 0.05}, 20),
    // …el ejército real cruzó el río lejos de ahí
    shot(40.44, 43.18, 'rio', look([36.2, 1.8, -11.8], [35.2, 1.5, -10.4], [29, 0.3, -8.6], [27.5, 0.3, -12.5]), () => [28.5, 0, -10], {start: 0.92, creep: 0.06}, 18),
    // salvaron miles de vidas
    shot(43.18, 45.04, 'rio', look(G(27.6, 8.8, 1.4), G(27.5, 7.0, 1.2), G(27.4, 2.2, 0.95)), () => faceOf(SOL[1]), {start: 0.95, creep: 0.06}),
    // el Ejército Fantasma
    shot(45.04, 47.0, 'fantasma', look([-12, 2.8, 7.5], [-6, 2.6, 6.5], [-4, 1.0, -4], [-2, 1.0, -3]), () => [-5, 1, -3], {start: 0.92, creep: 0.05}, 16),
    // y fue secreto durante cincuenta años
    shot(47.0, 49.6, 'fantasma', k => { const c = smooth(at(NOW, 48.1, 49.6)); camera.position.set(...mix(G(BOX.x + 0.3, BOX.z + 2.6, 0.9), [BOX.x + 4, 14, BOX.z + 14], c));
         camera.lookAt(...mix(G(BOX.x + 0.1, BOX.z, 0.45), [BOX.x - 2, 1, BOX.z - 6], c)); }, () => [BOX.x, 0.5, BOX.z], {start: 0.95, creep: 0.06, punches: [[47.58, 0.08, 0.25]]}, 16),
  ],
  world(t) {},
});
