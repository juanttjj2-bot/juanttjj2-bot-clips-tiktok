// «El muchacho que plantó una selva» (serie «Lo hizo solo») · 42.6 s, 9:16. Voz: voz.wav · música y efectos: sfx.wav (sfx.py).
// Historia real de Jadav Payeng (Assam, India): desde 1979 plantó solo una selva sobre una isla de arena del río Brahmaputra.
// Recortes, texturas y fondos generados por el usuario con Gemini (carpeta img/).
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#9cc8ee', fog: '#f2e2c0', fogDensity: 0.006, exposure: 1.1, focus: 4, blur: 5, bloom: [0.6, 0.5, 0.8], seed: 1979});
const {THREE, scene, camera, rnd, tex, add, INK, at, mix, smooth} = L;
camera.position.set(0, 3, 12);
const cl = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, k)));
const c01 = x => Math.max(0, Math.min(1, x));
const back = x => { x = c01(x); const c1 = 1.3, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
const loader = new THREE.TextureLoader();
const img = (f, rep) => new Promise(ok => loader.load('/scene/img/' + f, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } ok(t); }));
const NAMES = ['arbol-joven', 'arbol-plantula', 'arbol-selva-1', 'arbol-selva-2', 'arbol-selva-3', 'arbusto-selva', 'balancin-agua', 'bambu-brote', 'bambu-grande',
  'bambu-joven', 'bote-madera', 'cantaro-barro', 'choza-bambu', 'ciervo', 'elefante-adulto', 'elefante-cria', 'garza', 'helecho', 'mariposa', 'rinoceronte',
  'serpiente-seca-1', 'serpiente-seca-2', 'tigre'];
const T = Object.fromEntries(await Promise.all(NAMES.map(async n => [n, await img(n + '.png')])));
const [arenaT, aguaT, aguaT2, barroT, pastoT] = await Promise.all([img('arena-rio.jpg', [36, 36]), img('agua-rio.jpg', [30, 30]), img('agua-rio.jpg', [9, 9]),
  img('barro-humedo.jpg'), img('pasto-verde.jpg', [16, 16])]);
const PAN = Object.fromEntries(await Promise.all(['rio-isla-arena-dia', 'rio-amanecer', 'rio-tormenta-inundacion', 'cielo-atardecer-dorado'].map(async n => [n, await img(n + '.jpg')])));
for (const k in PAN) { const im = PAN[k].image, W = 1024, Hh = 512, c = document.createElement('canvas'); c.width = W; c.height = Hh * 2; const g = c.getContext('2d');
  g.drawImage(im, 0, Hh, W, Hh); const d = g.getImageData(0, Hh, W, 12).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
  const n = d.length / 4, top = `rgb(${r / n | 0},${gg / n | 0},${b / n | 0})`, deep = `rgb(${r / n * 0.8 | 0},${gg / n * 0.88 | 0},${Math.min(255, b / n * 1.05) | 0})`;
  const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, deep); gr.addColorStop(1, top); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
  const fade = g.createLinearGradient(0, Hh, 0, Hh + 110); fade.addColorStop(0, top); fade.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = fade; g.fillRect(0, Hh, W, 110);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(4, 120 / 44); PAN[k] = t; }

// ---------- la isla: relieve real, arena mojada en la orilla, río alrededor ----------
const A = 10, B = 6.5;
const H = (x, z) => { const r = Math.hypot(x / A, z / B);
  return 0.85 * (1 - smooth(c01((r - 0.35) / 0.75))) - 0.55 * smooth(c01((r - 0.9) / 0.4)) + 0.05 * Math.sin(x * 0.9 + 1.3) * Math.sin(z * 1.1 + 0.4) + 0.025 * Math.sin(x * 2.3 + z * 1.7); };
const geo = new THREE.PlaneGeometry(64, 64, 220, 220); geo.rotateX(-Math.PI / 2);
{ const p = geo.attributes.position, col = []; const dry = new THREE.Color('#ffffff'), wet = new THREE.Color('#b89a72'), deep = new THREE.Color('#6f8a7a');
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = H(x, z); p.setY(i, y);
    const c = dry.clone().lerp(wet, 1 - smooth(c01(y / 0.22))).lerp(deep, smooth(c01(-y / 0.4))); col.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); }
const ground = add(geo, new THREE.MeshLambertMaterial({map: arenaT, vertexColors: true}), [0, 0, 0], [0, 0, 0], false);
// la selva cubre la arena: una capa de pasto que se abre en círculo desde donde plantó
const coverU = {uR: {value: 0}, uP: {value: new THREE.Vector2()}};
const coverM = new THREE.MeshLambertMaterial({map: pastoT, transparent: true, depthWrite: false});
coverM.onBeforeCompile = sh => { Object.assign(sh.uniforms, coverU);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform float uR; uniform vec2 uP;')
    .replace('#include <dithering_fragment>', '#include <dithering_fragment>\nfloat dd = length(vW.xz - uP) + 0.6 * sin(vW.x * 1.7) * sin(vW.z * 2.3) + 0.3 * sin(vW.x * 5.1 + vW.z * 3.7);\ngl_FragColor.a *= smoothstep(uR, uR - 1.4, dd) * smoothstep(0.03, 0.16, vW.y);'); };
const cover = add(geo, coverM, [0, 0.012, 0], [0, 0, 0], false); cover.layers.set(L.AIR);
// río: agua con reflejos y una segunda capa de destellos
const waterM = new THREE.MeshStandardMaterial({map: aguaT, color: '#d6f2f6', roughness: 0.5, metalness: 0.0});
const water = add(new THREE.PlaneGeometry(100, 100), waterM, [0, 0, 0], [-Math.PI / 2, 0, 0], false);
const glintM = new THREE.MeshBasicMaterial({map: aguaT2, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false});
const glint = add(new THREE.PlaneGeometry(100, 100), glintM, [0, 0.01, 0], [-Math.PI / 2, 0, 0], false); glint.layers.set(L.AIR);
// el horizonte: panorama pintado alrededor (alto, para que su borde nunca salga en cuadro)
const sky = add(new THREE.CylinderGeometry(45, 45, 120, 96, 1, true), new THREE.MeshBasicMaterial({map: PAN['rio-isla-arena-dia'], side: THREE.BackSide, fog: false}), [0, 54, 0], [0, 0, 0], false);
// sol: disco con resplandor
const sunT = tex(256, 256, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,245,1)'); r.addColorStop(0.12, 'rgba(255,245,200,1)');
  r.addColorStop(0.3, 'rgba(255,210,120,0.45)'); r.addColorStop(1, 'rgba(255,180,90,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const sunS = new THREE.Sprite(new THREE.SpriteMaterial({map: sunT, transparent: true, depthWrite: false, fog: false, toneMapped: false})); sunS.scale.set(9, 9, 1); sunS.layers.set(L.AIR); scene.add(sunS);

// ---------- recortes (siempre de frente, asentados en el suelo, con sombra de contacto) ----------
const BLOB = new THREE.MeshBasicMaterial({transparent: true, depthWrite: false, opacity: 0.5, fog: false, color: '#2e2410',
  alphaMap: tex(128, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, '#fff'); r.addColorStop(0.55, '#888'); r.addColorStop(1, '#000');
    g.fillStyle = r; g.fillRect(0, 0, w, h); })});
BLOB.alphaMap.wrapS = BLOB.alphaMap.wrapT = THREE.ClampToEdgeWrapping; BLOB.alphaMap.colorSpace = THREE.NoColorSpace;
const SPR = [];
function spr(key, x, z, h, opts = {}) {
  const t = T[key], m = new THREE.SpriteMaterial({map: t, alphaTest: 0.5});
  const s = new THREE.Sprite(m); s.center.set(0.5, opts.mid ? 0.5 : 0); s.userData.ar = t.image.width / t.image.height; s.userData.h = h;
  s.scale.set(h * s.userData.ar * (opts.flip ? -1 : 1), h, 1); s.position.set(x, opts.y ?? H(x, z) - 0.02 * h, z); s.layers.set(L.AIR); scene.add(s);
  m.userData.base = new THREE.Color(opts.tint || '#ffffff'); SPR.push(m);
  if (opts.shadow) { const w = h * s.userData.ar * opts.shadow; const b = add(new THREE.PlaneGeometry(w, w * 0.5), BLOB, [x + 0.06 * w, H(x, z) + 0.02, z + 0.08 * w], [-Math.PI / 2, 0, 0], false);
    b.layers.set(L.AIR); s.userData.blob = b; b.userData.w = w; }
  return s;
}
function grow(s, g) { const h = s.userData.h * g + 1e-4; s.scale.set(h * s.userData.ar * Math.sign(s.scale.x || 1), h, 1);
  if (s.userData.blob) { s.userData.blob.scale.setScalar(g + 1e-4); s.userData.blob.visible = g > 0.01; } s.visible = g > 0.01; }

const P0 = {x: 4.5, z: 1.5}; const HP = H(P0.x, P0.z);
const OLD1 = {x: P0.x - 0.7, z: P0.z - 0.5}, OLD2 = {x: P0.x + 0.5, z: P0.z + 0.7}, SNAKE = {x: P0.x + 1.55, z: P0.z + 1.75};
const TIG = {x: P0.x - 3.6, z: P0.z - 1.2}, RHI = {x: P0.x - 6.2, z: P0.z + 1.6}, ELE = {x: P0.x - 2.6, z: P0.z + 3.2}, HUT = {x: -7.6, z: 0.8};
const clear = [[P0.x, P0.z, 3.9], [TIG.x, TIG.z, 2.8], [RHI.x, RHI.z, 3.0], [ELE.x, ELE.z, 2.0], [ELE.x + 0.3, ELE.z + 3.6, 1.4], [HUT.x, HUT.z, 2.2], [7.0, 3.2, 1.3], [8.0, 2.6, 1.0], [6.0, 2.1, 1.0]];
const free = (x, z, small) => clear.every(([a, b, r], i) => Math.hypot(x - a, z - b) > (small && i === 0 ? 3.0 : small ? r * 0.6 : r));
const hutS = spr('choza-bambu', HUT.x, HUT.z, 2.6, {shadow: 0.9});
const cantaro = spr('cantaro-barro', P0.x - 0.9, P0.z + 0.2, 0.42, {shadow: 0.8});

// ---------- la selva (posiciones fijas; cada planta crece cuando la alcanza la ola verde) ----------
const FOREST = [];
const KINDS = [['arbol-selva-1', 60, 4.2, 6.4, 0.5], ['arbol-selva-2', 0, 4.0, 5.6, 0.55], ['arbol-selva-3', 0, 4.2, 6.0, 0.55], ['bambu-grande', 30, 3.0, 4.2, 0.6],
  ['bambu-joven', 12, 2.2, 3.0, 0.6], ['arbol-joven', 15, 2.0, 2.8, 0.6], ['helecho', 45, 0.6, 1.0, 0.8], ['arbusto-selva', 32, 0.7, 1.2, 0.8]];
for (const [key, n0, h0, h1, sh] of KINDS) {
  const n = key.startsWith('arbol-selva') ? 22 : n0;
  for (let i = 0, tries = 0; i < n && tries < 4000; tries++) {
    let x, z;
    if (key.startsWith('bambu')) { const a = rnd() * 6.283, r = 4.0 + rnd() * 3.0; x = P0.x + r * Math.cos(a); z = P0.z + r * Math.sin(a) * 0.8; }
    else { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 0.86; x = A * r * Math.cos(a); z = B * r * Math.sin(a); }
    if (Math.hypot(x / A, z / B) > 0.86 || !free(x, z, h1 < 1.5)) continue;
    const h = h0 + rnd() * (h1 - h0), d = Math.hypot(x - P0.x, z - P0.z);
    FOREST.push({s: spr(key, x, z, h, {shadow: sh, flip: rnd() < 0.5}), tg: 21.75 + 2.6 * c01(d / 13) + rnd() * 0.35, dur: key.startsWith('arbol-selva') ? 1.3 : 0.8}); i++;
  }
}
// el árbol que da sombra a la serpiente al final
FOREST.push({s: spr('arbol-selva-3', SNAKE.x - 0.4, SNAKE.z - 0.7, 5.6, {shadow: 0.75}), tg: 24.3, dur: 1.3});
FOREST.forEach(f => grow(f.s, 0));

// ---------- las primeras cañas: las planta, la inundación se las lleva, vuelve a plantar ----------
const G0 = {x: P0.x + 0.35, z: P0.z + 0.45};
const SHOOTS = [[G0.x, G0.z, 12.7], [P0.x - 0.4, P0.z + 0.9, 15.55], [P0.x + 0.9, P0.z - 0.2, 15.85], [P0.x - 0.9, P0.z - 0.4, 16.15], [P0.x + 0.2, P0.z - 0.9, 16.45],
  [P0.x + 1.1, P0.z + 0.8, 16.75]].map(([x, z, t0], i) => ({s: spr('bambu-brote', x, z, 0.32, {shadow: 0.9}), x, z, t0, gone: 18.7 + i * 0.22}));
const replant = spr('bambu-brote', G0.x, G0.z, 0.34, {shadow: 0.9});
const inHand = spr('bambu-brote', 0, 0, 0.19, {mid: true, y: 0});
const sapling = spr('arbol-plantula', OLD2.x + 0.45, OLD2.z + 0.3, 0.55, {shadow: 0.9});
const yoke = spr('balancin-agua', 0, 0, 0.78, {mid: true, y: 0});
const mudT = tex(512, 512, (g, w, h) => { g.drawImage(barroT.image, 0, 0, w, h); g.globalCompositeOperation = 'destination-in';
  const r = g.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w / 2); r.addColorStop(0, '#000'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const mud = add(new THREE.PlaneGeometry(5, 4), new THREE.MeshLambertMaterial({map: mudT, transparent: true, depthWrite: false}), [P0.x, HP + 0.02, P0.z], [-Math.PI / 2, 0, 0], false); mud.layers.set(L.AIR);

// ---------- serpientes muertas por el calor (inicio) y la que descansa en la sombra (final) ----------
const DEAD = [[P0.x + 0.9, P0.z + 2.2, 2], [P0.x + 0.35, P0.z + 1.4, 1], [P0.x + 1.5, P0.z + 1.5, 2], [P0.x - 0.5, P0.z + 1.0, 2], [P0.x + 1.25, P0.z + 2.75, 1], [P0.x - 0.9, P0.z + 2.1, 2], [P0.x + 2.2, P0.z + 2.1, 2], [P0.x + 0.6, P0.z + 3.1, 2]]
  .map(([x, z, k], i) => spr('serpiente-seca-' + k, x, z, k === 1 ? 0.3 : 0.16, {tint: '#bfae94', flip: i % 2 === 1}));
const snake = spr('serpiente-seca-1', SNAKE.x, SNAKE.z, 0.24, {shadow: 1.0, y: H(SNAKE.x, SNAKE.z) + 0.015});

// ---------- animales ----------
const HERD = Array.from({length: 9}, (_, i) => { const calf = i >= 7, h = calf ? 1.15 + rnd() * 0.15 : 2.1 + rnd() * 0.5;
  return {s: spr(calf ? 'elefante-cria' : 'elefante-adulto', 0, 0, h, {flip: true, shadow: 0.7}), x0: 13.5 + (i % 4) * 1.5 + rnd() * 0.8, z: 0.1 + (i * 0.47) % 2.2, ph: rnd() * 6, h}; });
const tiger = spr('tigre', TIG.x, TIG.z, 1.05, {shadow: 0.8});
const rhino = spr('rinoceronte', RHI.x, RHI.z, 1.45, {shadow: 0.75, flip: true});
const eleA = spr('elefante-adulto', ELE.x, ELE.z, 2.4, {shadow: 0.7, flip: true}), eleC = spr('elefante-cria', ELE.x + 1.3, ELE.z + 0.5, 1.2, {shadow: 0.7, flip: true});
const deer = spr('ciervo', P0.x - 1.8, P0.z + 2.7, 1.25, {shadow: 0.7}), heron = spr('garza', 9.2, -1.6, 0.9, {shadow: 0.7});
const FLIES = Array.from({length: 10}, () => ({s: spr('mariposa', 0, 0, 0.16, {mid: true, y: 0}), x: P0.x - 2 + rnd() * 4.5, z: P0.z - 1 + rnd() * 3.5, y: 0.6 + rnd() * 1.4, ph: rnd() * 6}));
const boat = spr('bote-madera', 11.4, 3.8, 1.25, {y: -0.12});

// ---------- partículas: destellos de crecimiento, luciérnagas, polvo en el sol, lluvia, rayos de luz ----------
const starT = tex(64, 64, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, '#fff'); r.addColorStop(0.25, 'rgba(255,240,170,0.9)'); r.addColorStop(1, 'rgba(255,220,120,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,230,0.9)'; g.fillRect(w / 2 - 1, 4, 2, h - 8); g.fillRect(4, h / 2 - 1, w - 8, 2); });
const SPARK = Array.from({length: 70}, (_, i) => { const m = new THREE.SpriteMaterial({map: starT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false});
  m.color.setRGB(1.3, 1.2, 0.85); const s = new THREE.Sprite(m); s.layers.set(L.AIR); scene.add(s); s.visible = false; return {s, i}; });
const FIRE = Array.from({length: 45}, () => { const m = new THREE.SpriteMaterial({map: starT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false});
  m.color.setRGB(1.6, 2.2, 0.9); const s = new THREE.Sprite(m); s.layers.set(L.AIR); scene.add(s); s.visible = false;
  return {s, x: P0.x - 3 + rnd() * 7, z: P0.z - 2 + rnd() * 5.5, y: 0.3 + rnd() * 2.2, ph: rnd() * 6}; });
const motes = L.dust(220, [P0.x - 5, 0.3, P0.z - 4], [P0.x + 5, 3.2, P0.z + 5], '#fff4cc', 0.035, 0.6);
const rain = L.rain({count: 1500, from: [P0.x - 6, -0.5, P0.z - 6], to: [P0.x + 10, 8, P0.z + 8], length: 0.45, speed: 15, opacity: 0.5}); rain.visible = false;
const rayT = tex(64, 256, (g, w, h) => { const gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(255,255,255,0)'); gx.addColorStop(0.5, 'rgba(255,255,255,1)'); gx.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gx; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; const gy = g.createLinearGradient(0, 0, 0, h); gy.addColorStop(0, 'rgba(0,0,0,0)'); gy.addColorStop(0.35, '#000'); gy.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gy; g.fillRect(0, 0, w, h); });
const RAYS = Array.from({length: 9}, (_, i) => { const m = add(new THREE.PlaneGeometry(1.1, 10), new THREE.MeshBasicMaterial({map: rayT, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, color: '#ffd9a0', side: THREE.DoubleSide}), [0, -30, 0], [0, 0, 0], false);
  m.layers.set(L.AIR); const a = i * 0.7 + rnd(), r = 1.0 + rnd() * 4.5; return {m, x: P0.x + r * Math.cos(a) - 1, z: P0.z + r * Math.sin(a) * 0.8}; });

// ---------- luz ----------
const hemi = new THREE.HemisphereLight('#fff6e6', '#c9a070', 1.15); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d0', 2.8); scene.add(sun, sun.target);
const ENV = {
  dia: {pan: 'rio-isla-arena-dia', sun: '#fff1d6', si: 2.3, dir: [0.62, 0.62, 0.45], sky: '#fff6e6', gnd: '#c9a070', hi: 1.05, fog: '#f6e6c6', fd: 0.006, tint: '#ffffff', water: '#d6f2f6'},
  amanecer: {pan: 'rio-amanecer', sun: '#ffb27a', si: 2.6, dir: [-0.75, 0.3, 0.2], sky: '#ffd9b8', gnd: '#a07050', hi: 0.95, fog: '#f5c9a0', fd: 0.007, tint: '#ffe0c4', water: '#f0d6d0'},
  tormenta: {pan: 'rio-tormenta-inundacion', sun: '#8fa3c0', si: 0.5, dir: [-0.3, 0.8, -0.5], sky: '#8592a8', gnd: '#3a3a30', hi: 0.75, fog: '#5d6672', fd: 0.022, tint: '#8a93a6', water: '#8a7d62'},
  ocaso: {pan: 'cielo-atardecer-dorado', sun: '#ffc27a', si: 2.9, dir: [-0.7, 0.32, 0.35], sky: '#ffe2c0', gnd: '#7a6a40', hi: 1.05, fog: '#f7c89a', fd: 0.007, tint: '#ffe2c2', water: '#ffd8b0'},
  selva: {pan: 'rio-isla-arena-dia', sun: '#fff1d6', si: 2.3, dir: [0.62, 0.62, 0.45], sky: '#f2ffe6', gnd: '#5a7040', hi: 0.8, fog: '#d8e8c0', fd: 0.02, tint: '#d4dcc0', water: '#d6f2f6'}};
const tmpC = new THREE.Color(), tintC = new THREE.Color();
function light(t) {
  const e = t < 15.35 ? ENV.dia : t < 18.0 ? ENV.amanecer : t < 20.3 ? ENV.tormenta : t < 21.65 ? ENV.amanecer : t < 28.6 ? ENV.dia : t < 30.0 ? ENV.selva : ENV.ocaso;
  sky.material.map = PAN[e.pan];
  let si = e.si, hi = e.hi, sunCol = new THREE.Color(e.sun), dir = new THREE.Vector3(...e.dir); tintC.set(e.tint);
  const cycle = (a, b, n) => { if (t < a || t > b) return; const u = (t - a) / (b - a) * n, f = u % 1, el = Math.sin(Math.PI * f);        // días que pasan
    si *= 0.25 + 0.85 * el; hi *= 0.55 + 0.5 * el; sunCol.lerp(new THREE.Color('#ff9a5a'), 1 - el); tintC.lerp(new THREE.Color('#9aa8d0'), 0.6 * (1 - el));
    dir.set(-Math.cos(Math.PI * f) * 0.8, 0.15 + 0.7 * el, -0.6).normalize(); };
  cycle(15.35, 16.87, 3); cycle(21.75, 24.3, 4);
  if (t > 18 && t < 20.3) for (const f of [18.55, 19.35, 19.95]) { const k = Math.max(0, 1 - Math.abs(t - f) / 0.09); hi += 3.2 * k; tintC.lerp(new THREE.Color('#ffffff'), k); }
  dir.normalize(); sun.color.copy(sunCol); sun.intensity = si; sun.position.set(P0.x + dir.x * 30, dir.y * 30, P0.z + dir.z * 30); sun.target.position.set(P0.x, 0, P0.z);
  hemi.color.set(e.sky); hemi.groundColor.set(e.gnd); hemi.intensity = hi;
  scene.fog.color.set(e.fog); scene.fog.density = e.fd; waterM.color.set(e.water);
  sunS.position.set(P0.x + dir.x * 40, Math.max(2, dir.y * 40), P0.z + dir.z * 40); sunS.visible = e !== ENV.tormenta && dir.y > 0.05; sunS.material.color.copy(sunCol).multiplyScalar(0.85);
  SPR.forEach(m => { m.color.copy(m.userData.base).multiply(tintC); });
}

// ---------- personas ----------
const FIG = h => h * 2100 / 2000;
const mk = (looks, h) => { const m = L.person({seed: looks.seed, hat: false, apron: false, flour: false, zip: false, holding: 'none', buttons: false, tie: null, ...looks}, [0, 0, 0], h, 0.12);
  return {m, sh: scene.children[scene.children.length - 1], h}; };
const boy = mk({seed: 19, hair: '#1e1612', top: '#f3eee2', topShade: '#d6cdb8', face: 'tired'}, 1.58);
const old = mk({seed: 19, hair: '#d9d6d0', top: '#f3eee2', topShade: '#d6cdb8', face: 'happy'}, 1.6);
const vil = [mk({seed: 5, hair: '#2a1a10', top: '#3b7dc4', topShade: '#2d5f98', face: 'smirk'}, 1.66), mk({seed: 8, hair: '#24160e', top: '#e2a13a', topShade: '#b87e24', face: 'smirk'}, 1.56)];
const rng = [mk({seed: 41, hair: '#2a1a10', top: '#a99a62', topShade: '#857848', face: 'smirk'}, 1.72), mk({seed: 44, hair: '#1f140c', top: '#a99a62', topShade: '#857848', face: 'smirk'}, 1.66)];
const ALLP = [boy, old, ...vil, ...rng];
function put(p, x, z, y) { const g = y ?? H(x, z); p.m.position.set(x, g + FIG(p.h) / 2, z); p.sh.position.set(x, g + 0.012, z + 0.02); p.on = true; }
function hide(p) { p.m.position.set(0, -40, 0); p.sh.position.set(0, -40, 0); p.on = false; }
const ON = {};
function overlay(p, kind) {
  const g = p.m.userData.canvas.getContext('2d'); g.save(); g.lineWidth = 11; g.strokeStyle = INK; g.lineJoin = 'round';
  if (kind === 'gamosa') {                                        // pañuelo blanco con franjas rojas (gamosa de Assam)
    g.beginPath(); g.moveTo(330, 950); g.bezierCurveTo(400, 1010, 600, 1010, 670, 950); g.lineTo(675, 1000); g.bezierCurveTo(600, 1065, 400, 1065, 325, 1000); g.closePath(); g.fillStyle = '#fbf8f0'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(590, 1030); g.lineTo(650, 1300); g.lineTo(720, 1285); g.lineTo(650, 1015); g.closePath(); g.fillStyle = '#fbf8f0'; g.fill(); g.stroke();
    g.lineWidth = 16; g.strokeStyle = '#c8262c'; g.beginPath(); g.moveTo(340, 990); g.bezierCurveTo(400, 1045, 600, 1045, 662, 990); g.stroke();
    g.beginPath(); g.moveTo(642, 1255); g.lineTo(713, 1240); g.stroke(); g.beginPath(); g.moveTo(634, 1220); g.lineTo(705, 1205); g.stroke();
  } else if (kind === 'mustache') {
    g.fillStyle = '#ecebe6'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(500 + s * 38, 812, 40, 14, s * 0.3, 0, 7); g.fill(); g.stroke(); }
  } else if (kind === 'cap') {
    g.beginPath(); g.ellipse(640, 600, 175, 42, -0.08, 0, 7); g.fillStyle = '#3c5228'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(255, 610); g.bezierCurveTo(250, 380, 750, 380, 745, 610); g.closePath(); g.fillStyle = '#566e36'; g.fill(); g.stroke();
  } else if (kind === 'turban') {
    g.beginPath(); g.moveTo(262, 640); g.bezierCurveTo(240, 420, 760, 420, 738, 640); g.bezierCurveTo(600, 600, 400, 600, 262, 640); g.closePath(); g.fillStyle = '#e8e2d2'; g.fill(); g.stroke();
  }
  g.restore(); p.m.userData.tex.needsUpdate = true;
}
function pose(p, set, kinds) { L.face(p.m); L.act(p.m, set); kinds.forEach(k => overlay(p, k)); }

// ---------- el desenfoque y el trazo también ven los recortes ----------
{ const Rr = L.renderer, orig = Rr.render.bind(Rr); let edgeRT = null, wrote = false;
  Rr.render = (s, c) => {
    if (s === scene && scene.overrideMaterial) { edgeRT = Rr.getRenderTarget(); wrote = false; }
    const u = s.material && s.material.uniforms;
    if (u && u.ink && u.width) u.width.value = 0;                     // los recortes ya traen su contorno pintado: sin trazo automático
    if (edgeRT && u && u.ink && u.width && !wrote) { wrote = true;
      const prev = Rr.getRenderTarget(), ac = Rr.autoClear, bg = scene.background, fog = scene.fog, mask = camera.layers.mask, sw = [];
      scene.traverse(o => { if (o.isSprite && o.visible && o.material.alphaTest > 0.1) { sw.push([o, o.material]);
        o.material = o.userData.nm || (o.userData.nm = new THREE.ShaderMaterial({uniforms: {map: {value: o.material.map}, ctr: {value: o.center}},
          vertexShader: 'uniform vec2 ctr; varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);' +
            ' vec2 sc = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)); mv.xy += (position.xy - (ctr - vec2(0.5))) * sc; gl_Position = projectionMatrix * mv; }',
          fragmentShader: 'uniform sampler2D map; varying vec2 vUv; void main(){ if (texture2D(map, vUv).a < 0.5) discard; gl_FragColor = vec4(0.5, 0.5, 1.0, 1.0); }', polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4})); }
        else if (o.isSprite) { sw.push([o, null, o.visible]); o.visible = false; } });
      Rr.setRenderTarget(edgeRT); Rr.autoClear = false; scene.background = null; scene.fog = null; camera.layers.set(L.AIR);
      orig(scene, camera);
      sw.forEach(([o, m, v]) => { if (m) o.material = m; else o.visible = v; });
      camera.layers.mask = mask; scene.background = bg; scene.fog = fog; Rr.autoClear = ac; Rr.setRenderTarget(prev);
    }
    return orig(s, c);
  }; }

// ---------- la historia ----------
var NOW = 0;
const waterY = t => t > 18.0 && t < 20.3 ? 0.98 * smooth(at(t, 18.1, 19.7)) + 0.04 * Math.sin(t * 3.1) : 0.015 * Math.sin(t * 1.3);
const BOY = {x: P0.x - 0.25, z: P0.z - 0.2};
function story(t) {
  light(t);
  const storm = t > 18 && t < 20.3;
  aguaT.offset.set(t * (storm ? 0.06 : 0.012), t * (storm ? 0.035 : 0.007)); aguaT2.offset.set(-t * 0.02, t * 0.013);
  water.position.y = waterY(t); glint.position.y = water.position.y + 0.01; glintM.opacity = storm ? 0.05 : 0.16;
  rain.visible = storm; mud.visible = t > 20.3 && t < 22.6; mud.material.opacity = 1 - smooth(at(t, 21.8, 22.6));
  // la selva crece desde donde plantó
  coverU.uP.value.set(P0.x, P0.z); coverU.uR.value = t < 21.7 ? 0 : 17 * smooth(at(t, 21.75, 24.6));
  FOREST.forEach(f => grow(f.s, back((t - f.tg) / f.dur)));
  // las primeras cañas
  SHOOTS.forEach((s, i) => { const on = t >= s.t0 && t < s.gone; s.s.visible = on; if (s.s.userData.blob) s.s.userData.blob.visible = on && t < 18.3;
    if (!on) return; const k = i === 0 ? 1 : back((t - s.t0) / 0.35); const sink = smooth(at(t, 18.3, s.gone)); grow(s.s, k * (1 + 0.6 * smooth(at(t, 16.9, 18)))); s.s.visible = true;
    s.s.material.rotation = sink * (i % 2 ? 1.3 : -1.1); s.s.position.y = H(s.x, s.z) - 0.4 * sink; });
  grow(replant, t >= 20.95 && t < 23.2 ? back((t - 20.95) / 0.3) * (1 + 1.5 * smooth(at(t, 21.8, 23.0))) : 0);
  inHand.visible = (t > 10.5 && t < 12.7) || (t > 20.3 && t < 20.95);
  yoke.visible = t > 16.87 && t < 18.0; cantaro.visible = t > 15.3 && t < 18.0;
  grow(sapling, t > 38.4 ? back((t - 38.4) / 0.6) : 0);
  DEAD.forEach(d => { d.visible = t < 8.0; });
  grow(snake, t > 30 ? 1 : 0); snake.scale.x = snake.userData.h * snake.userData.ar * (1 + 0.025 * Math.sin(t * 2.2));      // respira
  boat.visible = t > 7.0 && t < 11.0; boat.position.y = water.position.y - 0.12 + 0.03 * Math.sin(t * 2.4);
  hutS.visible = true;
  // elefantes entrando a la isla
  HERD.forEach((e, i) => { const on = t > 24.2 && t < 28.6; e.s.visible = on; e.s.userData.blob.visible = on; if (!on) return;
    const x = e.x0 - 1.45 * (t - 24.2), z = e.z, y = H(x, z); e.s.position.set(x, y - 0.03 * e.h + 0.04 * Math.abs(Math.sin(t * 3.6 + e.ph)), z);
    e.s.userData.blob.position.set(x, Math.max(y, water.position.y) + 0.02, z + 0.1); });
  const forestAge = t > 29;
  [tiger, rhino, deer, heron, eleA, eleC].forEach(a => { a.visible = forestAge; if (a.userData.blob) a.userData.blob.visible = forestAge; });
  eleA.position.x = ELE.x - 0.35 * Math.max(0, t - 36); eleC.position.x = ELE.x + 1.3 - 0.35 * Math.max(0, t - 36);
  eleA.position.y = H(eleA.position.x, ELE.z) - 0.05 + 0.03 * Math.abs(Math.sin(t * 3)); eleC.position.y = H(eleC.position.x, ELE.z + 0.5) - 0.03 + 0.03 * Math.abs(Math.sin(t * 3 + 1));
  tiger.scale.y = tiger.userData.h * (1 + 0.015 * Math.sin(t * 2.6));
  FLIES.forEach(f => { f.s.visible = forestAge; if (!forestAge) return; const a = t * 0.6 + f.ph;
    f.s.position.set(f.x + 0.6 * Math.sin(a), H(f.x, f.z) + f.y + 0.25 * Math.sin(a * 2.3), f.z + 0.5 * Math.cos(a * 0.8));
    f.s.scale.set(0.16 * f.s.userData.ar * (0.25 + 0.75 * Math.abs(Math.sin(t * 14 + f.ph))), 0.16, 1); });
  // destellos: al plantar, y en el frente verde que avanza
  SPARK.forEach(({s, i}) => { s.visible = false;
    const burst = (t0, x, y, z) => { const u = (t - t0) / 1.1; if (u < 0 || u > 1) return false; const a = i * 2.4, r = 0.15 + 0.5 * u * (0.5 + (i % 7) / 7);
      s.position.set(x + r * Math.cos(a), y + 0.1 + 0.6 * u * ((i % 5) / 5 + 0.3), z + r * Math.sin(a)); s.scale.setScalar(0.06 * (1 - u)); s.visible = true; return true; };
    if (burst(12.7, G0.x, H(G0.x, G0.z), G0.z) || burst(20.95, G0.x, H(G0.x, G0.z), G0.z) || burst(23.0, BOY.x, HP + 0.6, BOY.z) || burst(38.4, sapling.position.x, sapling.position.y, sapling.position.z)) return;
    if (t > 21.75 && t < 24.8) { const ph = t * 1.7 + i / 70, id = Math.floor(ph), u = ph % 1, a = (Math.sin(id * 91.7 + i * 13.3) * 43758.5) % 6.283;
      const R = 17 * smooth(at(id / 1.7 - i / 119, 21.75, 24.6)), x = P0.x + R * Math.cos(a), z = P0.z + R * Math.sin(a) * 0.75;
      if (Math.hypot(x / A, z / B) < 0.95) { s.position.set(x, H(x, z) + 0.3 + 1.6 * u, z); s.scale.setScalar(0.22 * Math.sin(Math.PI * u)); s.visible = true; } } });
  FIRE.forEach(f => { f.s.visible = t > 39.6; if (!f.s.visible) return; const a = t * 0.5 + f.ph;
    f.s.position.set(f.x + 0.4 * Math.sin(a), H(f.x, f.z) + f.y + 0.2 * Math.sin(a * 1.7), f.z + 0.4 * Math.cos(a * 1.3)); f.s.scale.setScalar(0.1 * (0.4 + 0.6 * Math.abs(Math.sin(t * 3 + f.ph * 3)))); });
  motes.visible = !storm;
  RAYS.forEach(r => { const on = t > 28.6; r.m.visible = on; if (!on) return; const d = new THREE.Vector3().copy(sun.position).sub(sun.target.position).normalize();
    const p = new THREE.Vector3(r.x, H(r.x, r.z), r.z).addScaledVector(d, 5); r.m.position.copy(p);
    const toC = new THREE.Vector3().copy(camera.position).sub(p).normalize(), right = new THREE.Vector3().crossVectors(d, toC).normalize(), nrm = new THREE.Vector3().crossVectors(right, d);
    r.m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, d, nrm)); r.m.material.opacity = (t < 30 ? 0.3 : 0.18) * (0.8 + 0.2 * Math.sin(t * 1.3 + r.x)); });

  // ---- personas ----
  ALLP.forEach(hide);
  // el muchacho
  if (t < 10.5) { put(boy, BOY.x, BOY.z); pose(boy, {face: t < 7.85 ? 'down' : 'tired', lean: t < 4.82 ? 10 : 0, tilt: t > 7.85 ? -5 : 0, blink: t > 6.1 && t < 6.2}, ['gamosa']); }
  else if (t < 14.45) { put(boy, BOY.x, BOY.z); const k = smooth(at(t, 10.6, 12.7)), hand = [G0.x, H(G0.x, G0.z) + 0.55 - 0.42 * k, G0.z];
    if (t < 12.7) inHand.position.set(hand[0], hand[1] + 0.08, hand[2]);
    pose(boy, {face: 'smirk', lean: 8 + 14 * k, reach: hand, blink: t > 13.5 && t < 13.6}, ['gamosa']); }
  else if (t < 15.35) { put(boy, BOY.x, BOY.z); pose(boy, {face: 'tired'}, ['gamosa']); }
  else if (t < 16.87) { const j = Math.min(4, Math.floor((t - 15.35) / 0.3)), s = SHOOTS[j + 1]; put(boy, s.x - 0.35, s.z - 0.25);
    pose(boy, {face: 'tired', lean: 18, reach: [s.x, H(s.x, s.z) + 0.12, s.z]}, ['gamosa']); }
  else if (t < 18.0) { const k = at(t, 16.87, 18.0), x = 9.0 - 3.6 * k, z = 2.4 - 0.7 * k; put(boy, x, z);
    yoke.position.set(x, H(x, z) + FIG(boy.h) * 0.49 - 0.5, z + 0.06); pose(boy, {face: 'tired', walk: t * 9, bob: 10 * Math.abs(Math.sin(t * 9))}, ['gamosa']); }
  else if (t >= 20.3 && t < 23.0) { put(boy, BOY.x, BOY.z); const k = smooth(at(t, 20.35, 20.95)), hand = [G0.x, H(G0.x, G0.z) + 0.5 - 0.38 * k, G0.z];
    if (t < 20.95) inHand.position.set(hand[0], hand[1] + 0.08, hand[2]);
    pose(boy, t < 21.65 ? {face: 'angry', lean: 10 + 12 * k, reach: hand} : {face: 'happy', blink: t > 22.4 && t < 22.5}, ['gamosa']); }
  // el mismo hombre, treinta años después
  if (t >= 23.0 && t < 24.4) { put(old, BOY.x, BOY.z); pose(old, {face: 'happy'}, ['gamosa', 'mustache']); }
  else if (t >= 30.0 && t < 33.95) { put(old, OLD1.x, OLD1.z); pose(old, {face: t < 32.4 ? 'happy' : 'smirk', tilt: t > 32.4 ? 4 : 0, blink: t > 33.0 && t < 33.1}, ['gamosa', 'mustache']); }
  else if (t >= 37.6) { put(old, OLD2.x, OLD2.z); const k = smooth(at(t, 37.7, 38.4));
    pose(old, t < 39.8 ? {face: 'happy', lean: 6 + 16 * k, reach: [sapling.position.x, sapling.position.y + 0.3, sapling.position.z]} : {face: 'happy', wave: t > 41.2 ? 30 + 10 * Math.sin(t * 8) : undefined}, ['gamosa', 'mustache']); }
  // los del pueblo, en su bote: «aquí nunca va a crecer nada»
  if (t > 7.0 && t < 11.0) vil.forEach((p, i) => { p.m.position.set([11.49, 11.77][i], water.position.y + 0.32 + FIG(p.h) / 2 + 0.03 * Math.sin(t * 2.4), [4.22, 3.58][i]);
    p.sh.position.set(0, -40, 0); p.on = true; pose(p, {face: 'smirk', tilt: 9 * Math.sin(t * 7 + i * 1.7), lean: 3 * Math.sin(t * 5 + i)}, [i ? 'turban' : 'cap']); });
  // los guardabosques
  if (t > 24.2 && t < 28.6) rng.forEach((p, i) => { const k = smooth(at(t, 24.2, 26.6)), x = 12.6 - 3.6 * k + 0.6 * i, z = 4.3 + 0.55 * i; put(p, x, z, Math.max(H(x, z), water.position.y - 0.25));
    pose(p, t < 26.64 ? {face: 'smirk', walk: k < 1 ? t * 8 + i : undefined} : {face: 'shock', lean: -5, tilt: 4 * (i ? 1 : -1)}, ['cap']); });
}

// ---------- cámara ----------
const arc = (c, r, th, y) => { camera.position.set(c[0] + r * Math.sin(th), y, c[2] + r * Math.cos(th)); camera.lookAt(...c); };
const look = (a, b, la, lb) => k => { camera.position.set(...mix(a, b, smooth(k))); camera.lookAt(...mix(la, lb || la, smooth(k))); };
const shot = (from, to, cam, focus, zoom = {start: 0.9, creep: 0.1}, extra = {}) => ({from, to, zoom, focusOn: () => focus(), ...extra,
  camera(t, k) { NOW = t; cam(k, t); story(t); }});
const shake = a => { camera.position.x += a * Math.sin(NOW * 47); camera.position.y += a * Math.sin(NOW * 61); };
const px = P0.x, pz = P0.z, hp = HP;
const face = p => [p.m.position.x, p.m.position.y + FIG(p.h) * 0.16, p.m.position.z];

const FR = [[0.0, 1.41, 'En 1979,'], [1.66, 4.82, 'un muchacho encontró cientos de serpientes muertas sobre una isla de arena.'], [5.49, 7.64, 'No había un solo árbol que les diera sombra.'],
  [8.06, 10.19, 'Todos pensaron que en esa arena nunca crecería nada.'], [10.84, 12.75, 'Pero él tomó unas cuantas cañas de bambú…'], [13.17, 13.81, 'y empezó a plantar.'],
  [14.49, 14.84, 'Solo.'], [15.59, 16.41, 'Todos los días.'], [16.87, 17.74, 'Cargando agua del río.'], [18.21, 21.13, 'Las inundaciones se llevaban lo que plantaba, y él volvía a empezar.'],
  [21.75, 26.15, 'Treinta años después, unos guardabosques siguieron a más de cien elefantes salvajes hasta esa isla…'], [26.64, 28.2, 'y no podían creer lo que vieron.'],
  [28.93, 29.45, '¿Qué encontraron?'], [30.1, 31.98, 'Una selva más grande que Central Park,'], [32.42, 33.62, 'plantada por un solo hombre.'],
  [34.22, 37.24, 'Hoy ahí viven tigres, rinocerontes y elefantes.'], [38.01, 39.33, 'Todo porque un muchacho'], [39.8, 41.66, 'no quiso que nadie más muriera sin sombra.']];
const CAPS = [];
for (const [a, b, text] of FR) { const chunks = []; let cur = '';
  for (const w of text.split(' ')) { if (cur && (cur + ' ' + w).length > 16) { chunks.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; } chunks.push(cur);
  const tot = chunks.reduce((s, c) => s + c.length, 0); let t0 = a;
  chunks.forEach(c => { const t1 = t0 + (b - a) * c.length / tot; CAPS.push([t0, Math.min(t1 + 0.12, 42.6), c]); t0 = t1; }); }

const snakeAt = () => [snake.position.x, snake.position.y + 0.08, snake.position.z];
L.play({
  seconds: 42.6, fade: 0, captions: CAPS,
  shots: [
    // 1979: el río y la isla desierta desde el aire
    shot(0, 1.66, look([px + 17, 12, pz + 19], [px + 11, 7.5, pz + 13], [px - 2, 0, pz - 1], [px, 0.6, pz]), () => [px, hp, pz], {start: 0.9, creep: 0.06}),
    // a ras de arena, entre las serpientes; el foco pasa de ellas al muchacho
    shot(1.66, 4.82, look([px + 1.7, hp + 0.3, pz + 3.7], [px + 1.1, hp + 0.34, pz + 3.0], [px + 0.4, hp + 0.25, pz + 1.0], [px - 0.2, hp + 0.75, pz - 0.2]),
         () => NOW < 3.3 ? [px + 0.9, hp + 0.1, pz + 2.2] : face(boy), {start: 0.95, creep: 0.1}),
    // la grúa sube en arco: ni un árbol en toda la isla
    shot(4.82, 7.85, k => arc([px, hp + 0.7, pz], 2.6 + 4.5 * smooth(k), 0.5 + 1.6 * smooth(k), hp + 0.9 + 5 * smooth(k)), () => face(boy), {start: 0.92, creep: 0.04}),
    // por encima de su hombro: el bote de los del pueblo
    shot(7.85, 10.5, look([px - 2.2, hp + 1.45, pz - 1.6], [px - 1.9, hp + 1.4, pz - 1.4], [11.4, 0.9, 3.8]), () => [11.4, 0.9, 3.8], {start: 1.0, creep: 0.15}),
    // planta la primera caña (cerca, lento)
    shot(10.5, 12.95, look([px + 1.35, hp + 0.62, pz + 1.75], [px + 1.0, hp + 0.5, pz + 1.35], [G0.x - 0.15, hp + 0.55, G0.z - 0.2], [G0.x, hp + 0.15, G0.z]),
         () => [G0.x, hp + 0.2, G0.z], {start: 0.95, creep: 0.12}),
    // macro: la caña en la arena, destellos
    shot(12.95, 14.45, k => arc([G0.x, hp + 0.14, G0.z], 0.75 - 0.15 * k, 0.9 + 0.9 * smooth(k), hp + 0.28), () => [G0.x, hp + 0.16, G0.z], {start: 1.0, creep: 0.1}),
    // «Solo.»: cenital, el muchacho diminuto en la isla
    shot(14.45, 15.35, look([px + 2.5, 7.5, pz + 5.5], [px + 3.2, 10, pz + 7.0], [px, hp, pz]), () => [px, hp, pz], {start: 1.0, creep: 0.02}),
    // «Todos los días.»: días que pasan, más cañas
    shot(15.35, 16.87, look([px + 3.6, hp + 2.3, pz + 5.0], [px + 3.3, hp + 2.2, pz + 4.6], [px, hp + 0.3, pz]), () => [px, hp + 0.3, pz], {start: 0.95, creep: 0.06}),
    // carga agua del río
    shot(16.87, 18.0, k => { const x = 9.0 - 3.6 * k, z = 2.4 - 0.7 * k; camera.position.set(x + 0.9, H(x, z) + 1.0, z + 3.0); camera.lookAt(x - 0.2, H(x, z) + 0.85, z); },
         () => face(boy), {start: 0.95, creep: 0.05}),
    // la inundación
    shot(18.0, 20.3, k => { camera.position.set(...mix([px + 2.8, 1.5, pz + 4.4], [px + 2.2, 1.7, pz + 3.6], smooth(k))); camera.lookAt(px + 0.3, hp + 0.15, pz + 0.3); shake(0.02); },
         () => [px + 0.3, hp + 0.1, pz + 0.3], {start: 0.92, creep: 0.08}),
    // amanecer: vuelve a plantar
    shot(20.3, 21.65, look([px + 0.9, hp + 0.7, pz + 2.2], [px + 0.7, hp + 0.62, pz + 1.8], [BOY.x + 0.15, hp + 0.6, BOY.z]), () => face(boy), {start: 0.95, creep: 0.14}),
    // 30 años en una vuelta de 360°: la selva brota a su alrededor
    shot(21.65, 24.4, k => arc([px, hp + 0.95, pz], 3.0 + 0.3 * k, 2.2 + 5.6 * smooth(k), hp + 1.7 + 1.1 * smooth(k)), () => [px, hp + 1, pz], {start: 0.9, creep: 0.08}),
    // los elefantes cruzan el río; detrás, los guardabosques
    shot(24.4, 26.64, look([px + 9.6, 0.65, pz + 6.2], [px + 8.6, 0.75, pz + 5.5], [px + 6.5, 1.2, pz + 1.9], [px + 4.5, 1.4, pz + 1.4]), () => [px + 7.5, 1.2, pz + 2.6], {start: 0.9, creep: 0.06}),
    // sus caras: no lo pueden creer
    shot(26.64, 28.6, look([7.0, 1.5, 3.0], [7.3, 1.48, 3.25], [9.3, 1.35, 4.6]), () => face(rng[0]), {start: 1.0, creep: 0.12, punches: [[26.75, 0.12, 0.25]]}),
    // «¿Qué encontraron?»: adentro de la selva, rayos de luz
    shot(28.6, 30.0, look([8.4, 1.4, 2.8], [6.6, 1.35, 2.1], [3.0, 1.6, 0.8]), () => [4.5, 1.4, 1.2], {start: 0.95, creep: 0.05}),
    // la grúa sale de entre los árboles: la selva entera al atardecer
    shot(30.0, 32.42, k => { const c = smooth(k); camera.position.set(...mix([px + 1.2, hp + 1.3, pz + 2.2], [px + 15, 14, pz + 18], c)); camera.lookAt(...mix([px - 0.5, hp + 2.5, pz - 0.5], [px - 3, 0, pz - 1], c)); },
         () => [px - 2, 1, pz - 1], {start: 0.9, creep: 0.04}),
    // el hombre, de abajo hacia arriba
    shot(32.42, 33.95, look([OLD1.x + 0.75, hp + 0.32, OLD1.z + 1.7], [OLD1.x + 0.5, hp + 0.38, OLD1.z + 1.4], [OLD1.x, hp + 1.25, OLD1.z]), () => face(old), {start: 0.95, creep: 0.1}),
    shot(33.95, 35.1, look([TIG.x + 0.5, H(TIG.x, TIG.z) + 0.6, TIG.z + 2.4], [TIG.x + 0.25, H(TIG.x, TIG.z) + 0.55, TIG.z + 1.7], [TIG.x, H(TIG.x, TIG.z) + 0.55, TIG.z]),
         () => [TIG.x, H(TIG.x, TIG.z) + 0.6, TIG.z], {start: 0.95, creep: 0.1}),
    shot(35.1, 36.25, k => arc([RHI.x, H(RHI.x, RHI.z) + 0.6, RHI.z], 2.6, 0.6 - 0.9 * smooth(k), H(RHI.x, RHI.z) + 0.75), () => [RHI.x, H(RHI.x, RHI.z) + 0.6, RHI.z], {start: 0.95, creep: 0.06}),
    shot(36.25, 37.62, k => { const x = ELE.x + 0.5 - 0.35 * (NOW - 36); camera.position.set(x + 0.6, H(x, ELE.z) + 1.0, ELE.z + 4.2); camera.lookAt(x, H(x, ELE.z) + 1.0, ELE.z); },
         () => [eleC.position.x, eleC.position.y + 0.6, ELE.z + 0.5], {start: 0.95, creep: 0.06}),
    // planta otro árbol
    shot(37.62, 39.8, look([OLD2.x - 1.3, hp + 1.15, OLD2.z + 1.8], [OLD2.x - 1.05, hp + 1.0, OLD2.z + 1.5], [OLD2.x + 0.25, hp + 0.7, OLD2.z + 0.1]), () => [OLD2.x + 0.3, hp + 0.6, OLD2.z + 0.2], {start: 0.95, creep: 0.08}),
    // la serpiente descansa en la sombra
    shot(39.8, 41.3, look([SNAKE.x + 0.7, hp + 0.25, SNAKE.z + 1.2], [SNAKE.x + 0.45, hp + 0.22, SNAKE.z + 0.85], [SNAKE.x, hp + 0.1, SNAKE.z]), snakeAt, {start: 1.0, creep: 0.1}),
    // final: sube al cielo dorado, luciérnagas
    shot(41.3, 42.6, k => { const c = smooth(k); camera.position.set(...mix([px + 2.6, hp + 2.2, pz + 4.6], [px + 8, 8, pz + 11], c)); camera.lookAt(...mix([px + 0.5, hp + 0.8, pz + 0.8], [px - 1, 0.5, pz - 1], c)); },
         () => [px, hp + 1, pz], {start: 0.92, creep: 0.04}),
  ],
  world(t) { NOW = t; },
});
