// «Los castores y el incendio» · 9:16. Voz: voz.wav · música y efectos: sfx.wav (sfx.py) · tiempos: tiempos.json.
// Historia real: las presas de castores empapan la tierra; en los incendios del oeste de EE. UU. esas franjas quedan verdes («refugios esmeralda»).
// Método: gancho con una acción rara, un giro cada pocos segundos, la respuesta al final.
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#9fc4e8', fog: '#eadcc8', fogDensity: 0.006, exposure: 1.12, focus: 6, blur: 5, bloom: [0.7, 0.55, 0.75], seed: 2020});
const {THREE, scene, camera, rnd, tex, add, INK, at, mix, smooth} = L;
camera.position.set(0, 8, 20);
const J = await (await fetch('/scene/tiempos.json')).json(), B = J.B;
const C = c => new THREE.Color(c), V = (x, y, z) => new THREE.Vector3(x, y, z);
const c01 = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k;
const loader = new THREE.TextureLoader();
const img = (f, rep) => new Promise(ok => loader.load('/scene/img/' + f, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } ok(t); }));
const ONE = ['pino', 'pino-quemado', 'alamo', 'alamo-roido', 'tocon-roido', 'arbusto-verde', 'arbusto-quemado', 'juncos', 'palos-presa', 'roca', 'cerca-rancho', 'cerca-quemada',
  'llama-1', 'llama-2', 'llama-3', 'humo', 'brasa', 'heno', 'castor-cargando-palo', 'castor-royendo', 'castor-nadando', 'castor-golpe-cola'];
const T = Object.fromEntries(await Promise.all(ONE.map(async n => [n, await img(n + '.png')])));
const MV = ['castor', 'casa-rancho', 'granero', 'casa-vecino', 'camioneta', 'helicoptero-bombero', 'vaca'];
const VIEWS = Object.fromEntries(await Promise.all(MV.map(async n => [n, await Promise.all(['000', '045', '090', '135', '180'].map(a => img(`${n}-${a}.png`)))])));
const TX = Object.fromEntries(await Promise.all(['tex-pasto-verde', 'tex-pasto-seco', 'tex-ceniza-quemado', 'tex-lodo-orilla', 'tex-agua-estanque', 'tex-camino-tierra'].map(async n => [n, await img(n + '.jpg', [1, 1])])));
const PANC = {}; const PAN = Object.fromEntries(await Promise.all(['cielo-dia', 'cielo-atardecer', 'cielo-humo-incendio', 'cielo-despues-humo'].map(async n => [n, await img(n + '.jpg')])));
for (const k in PAN) { const im = PAN[k].image, W = 1024, Hh = 512, c = document.createElement('canvas'); c.width = W; c.height = Hh * 2; const g = c.getContext('2d');
  g.drawImage(im, 0, Hh, W, Hh); const d = g.getImageData(0, Hh, W, 12).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
  const n = d.length / 4, top = `rgb(${r / n | 0},${gg / n | 0},${b / n | 0})`, deep = `rgb(${Math.min(255, r / n * 1.05 + 12) | 0},${Math.min(255, gg / n * 1.05 + 12) | 0},${Math.min(255, b / n * 1.1 + 16) | 0})`;
  const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, deep); gr.addColorStop(1, top); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
  const fade = g.createLinearGradient(0, Hh, 0, Hh + 110); fade.addColorStop(0, top); fade.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = fade; g.fillRect(0, Hh, W, 110);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(6, 140 / 64); PAN[k] = t; PANC[k] = new THREE.Color(deep); }

// ---------- el valle: el arroyo de los castores, la franja húmeda y lo que se quema ----------
// el arroyo corre a lo largo de x; z relativo al arroyo = z - cz(x)
const cz = x => 0.8 * Math.sin(0.12 * x);
const GMAX = 8.5, Wf = fl => 0.45 + 1.15 * fl, Gf = fl => lerp(2.2, GMAX, fl);
const wAt = (x, fl) => Wf(fl) * (0.8 + 0.9 * Math.exp(-Math.pow((x + 9) / 4.5, 2)) + 0.9 * Math.exp(-Math.pow((x - 3) / 4.5, 2)));
// inundación según la historia (el gancho ya está inundado; luego volvemos al principio)
function flood(t) { if (t < B.cortan) return 0.8; if (t < B.tapan) return 0.1; if (t < B.pasto) return lerp(0.1, 0.4, at(t, B.tapan, B.pasto)); if (t < B.vecinos) return lerp(0.4, 1, smooth(at(t, B.pasto, B.vecinos))); return 1; }
// frente del fuego (z relativo, viene del norte) y la orilla donde muere
const EDGE = -GMAX - 0.4;
const front = t => t < B.quema - 1 ? -60 : lerp(-44, EDGE, 1 - Math.pow(1 - at(t, B.quema - 1, B.detiene), 2));
const igniteAt = (x, z) => { const rz = z - cz(x); if (rz > GMAX + 0.3) return B.humo - 0.01; if (rz > EDGE) return Infinity;
  for (let t = B.quema - 1; t <= B.detiene + 0.01; t += 0.02) if (front(t) >= rz) return t; return Infinity; };
const GU = {tV: {value: TX['tex-pasto-verde']}, tS: {value: TX['tex-pasto-seco']}, tA: {value: TX['tex-ceniza-quemado']}, tL: {value: TX['tex-lodo-orilla']}, tW: {value: TX['tex-agua-estanque']},
  uW: {value: 1}, uG: {value: 3}, uF: {value: -60}, uS: {value: 0}, uD: {value: 0}, uT: {value: 0}, uE: {value: 0}};
const groundM = new THREE.MeshLambertMaterial({color: '#ffffff'});
groundM.onBeforeCompile = sh => { Object.assign(sh.uniforms, GU);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tV, tS, tA, tL, tW; uniform float uW, uG, uF, uS, uD, uT, uE; varying vec3 vWp;')
    .replace('#include <map_fragment>', `
      vec2 uv = vWp.xz * 0.18; float x = vWp.x; float rz = vWp.z - 0.8 * sin(0.12 * x); float d = abs(rz);
      float nz = sin(x * 0.9 + 1.3) * sin(vWp.z * 0.7 + 0.4) * 0.5 + sin(x * 0.23) * sin(vWp.z * 0.31) * 0.5;
      float w = uW * (0.8 + 0.9 * exp(-pow((x + 9.0) / 4.5, 2.0)) + 0.9 * exp(-pow((x - 3.0) / 4.5, 2.0)));
      vec3 green = texture2D(tV, uv).rgb * 1.05, dry = mix(texture2D(tV, uv * 0.9).rgb, texture2D(tS, uv * 0.9).rgb, 0.35 + 0.6 * uD);
      float wet = 1.0 - smoothstep(uG - 1.2, uG + 0.4, d + nz * 0.5);
      vec3 c = mix(dry, green, wet);
      float mud = smoothstep(w - 0.5, w - 0.05, d) * (1.0 - smoothstep(w + 0.25, w + 0.9, d + nz * 0.2)); c = mix(c, texture2D(tL, uv * 1.6).rgb, mud * 0.8);
      float water = 1.0 - smoothstep(w - 0.12, w + 0.04, d + nz * 0.08);
      vec3 wc = texture2D(tW, uv * 0.7 + vec2(uT * 0.02, uT * 0.013)).rgb * 1.15 + vec3(0.04, 0.07, 0.1) * (0.5 + 0.5 * sin(x * 3.0 + uT * 2.0) * sin(vWp.z * 2.3 - uT * 1.4));
      c = mix(c, wc, water);
      float outside = smoothstep(GMAXV - 0.2, GMAXV + 0.9, d + nz * 0.7);
      float burnN = (1.0 - step(0.0, rz)) * smoothstep(rz - 0.8, rz + 0.8, uF), burnS = step(0.0, rz) * uS;
      float burn = outside * max(burnN, burnS);
      c = mix(c, texture2D(tA, uv * 1.1).rgb * 0.85, burn);
      float emb = (1.0 - step(0.0, rz)) * outside * exp(-pow((rz - uF) / 1.1, 2.0)) * uE * (0.6 + 0.4 * sin(x * 4.0 + uT * 9.0));
      diffuseColor.rgb *= c;`.replace(/GMAXV/g, GMAX.toFixed(2)))
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.38, 0.06) * emb * 1.6;'); };
const ground = add(new THREE.PlaneGeometry(220, 220, 1, 1), groundM, [0, 0, 0], [-Math.PI / 2, 0, 0], true); ground.receiveShadow = true;
const sky = add(new THREE.CylinderGeometry(70, 70, 140, 96, 1, true), new THREE.MeshBasicMaterial({map: PAN['cielo-dia'], side: THREE.BackSide, fog: false}), [0, 62, 0], [0, 0, 0], false);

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
function veh(key, x, z, h, yaw, opts = {}) { const s = spr('roca', x, z, h, opts); setMap(s, VIEWS[key][0]); s.userData.key = key; s.userData.yaw = yaw; MVS.push(s); return s; }
const vR = new THREE.Vector3();
function camRight() { camera.updateMatrixWorld(); vR.setFromMatrixColumn(camera.matrixWorld, 0); vR.y = 0; vR.normalize(); }
function views() { camRight();
  for (const s of MVS) { if (!s.visible || s.userData.pose) continue; const fx = Math.sin(s.userData.yaw), fz = Math.cos(s.userData.yaw), cx = camera.position.x - s.position.x, cz2 = camera.position.z - s.position.z, cl = Math.hypot(cx, cz2) || 1;
    const a = Math.atan2(fx * vR.x + fz * vR.z, (fx * cx + fz * cz2) / cl), k = Math.min(4, Math.round(Math.abs(a) / (Math.PI / 4))), t = VIEWS[s.userData.key][k];
    s.material.map = t; s.userData.ar = t.image.width / t.image.height; s.userData.flip = a < 0 ? -1 : 1; setH(s, s.userData.h); } }
// una pose de perfil (dibujada mirando a la izquierda) que avanza hacia (dx, dz)
function poseTo(s, tx, h, dx, dz) { camRight(); s.userData.pose = true; s.material.map = tx; s.userData.ar = tx.image.width / tx.image.height; s.userData.flip = (dx * vR.x + dz * vR.z) > 0 ? -1 : 1; setH(s, h); }

// el rancho (dentro de la franja húmeda) y los vecinos (fuera)
const HOUSE = veh('casa-rancho', -3.5, 6.4, 3.2, Math.PI), BARN = veh('granero', 3.8, 7.2, 3.6, Math.PI), TRUCK = veh('camioneta', -7.0, 5.2, 1.25, Math.PI / 2);
const COWS = [[0.6, 4.6, 1.2], [2.2, 5.5, -2.1], [-1.3, 5.1, 0.4]].map(([x, z, y]) => veh('vaca', x, z, 1.15, y));
const NEIGH = [veh('casa-vecino', -13, -15, 3.0, 0), veh('casa-vecino', 11, -17.5, 3.0, 0.3), veh('casa-vecino', 15, 15.5, 3.0, Math.PI)];
NEIGH.forEach(s => { s.userData.ti = igniteAt(s.position.x, s.position.z); });
const HELI = veh('helicoptero-bombero', 0, 0, 2.4, Math.PI / 2, {y: 8});
// lo que puede quemarse: árboles, arbustos, cercas, heno
const BURN = [];
const burnable = (k, kb, x, z, h, opts) => { const s = spr(k, x, z, h, opts); BURN.push({s, k, kb, h, x, z, ti: igniteAt(x, z)}); return s; };
const far = (x, z) => NEIGH.every(n => Math.hypot(n.position.x - x, n.position.z - z) > 4.5);
for (let i = 0; i < 120; i++) { const x = (rnd() - 0.5) * 84, south = i % 3 === 0, rz = south ? lerp(11, 40, rnd()) : -lerp(11, 42, rnd()), z = rz + cz(x); if (!far(x, z)) continue;
  burnable('pino', 'pino-quemado', x, z, 4.6 + rnd() * 2.6, {flip: rnd() < 0.5}); }
for (let i = 0; i < 40; i++) { const x = (rnd() - 0.5) * 70, rz = (rnd() < 0.5 ? -1 : 1) * lerp(9.6, 22, rnd()), z = rz + cz(x); if (far(x, z)) burnable('arbusto-verde', 'arbusto-quemado', x, z, 1.0 + rnd() * 0.6); }
for (let x = -9; x <= 9; x += 2.25) { burnable('cerca-rancho', 'cerca-quemada', x, -6.7, 0.85); burnable('cerca-rancho', 'cerca-quemada', x, 8.3, 0.85); }
[[-13.5, -10.8], [10, -12.6], [14, 11]].forEach(([x, z]) => burnable('heno', 'heno', x, z, 0.9));
// álamos y arbustos verdes a lo largo del arroyo (no se queman)
const ALAMOS = [];
for (let x = -40; x <= 40; x += 3.1) for (const side of [-1, 1]) { const xx = x + (rnd() - 0.5) * 1.4, rz = side * lerp(3.4, 7.0, rnd()), z = cz(xx) + rz;
  if (Math.hypot(xx + 3.5, z - 6.4) < 4 || Math.hypot(xx - 3.8, z - 7.2) < 3.5 || Math.hypot(xx + 7, z - 5.2) < 2 || (xx > -11 && xx < 2 && side > 0 && rz < 5)) continue;
  if ((xx > -14.5 && xx < 2 && side > 0 && rz < 7.2) || (xx > -7 && xx < 9 && side < 0)) continue;
  ALAMOS.push(spr('alamo', xx, z, 4.0 + rnd() * 1.8, {flip: rnd() < 0.5})); }
for (let i = 0; i < 30; i++) { const x = (rnd() - 0.5) * 60, rz = (rnd() < 0.5 ? -1 : 1) * lerp(3, 7.5, rnd()); if (x > -14.5 && x < 2 && rz > 0) continue; spr('arbusto-verde', x, cz(x) + rz, 0.8 + rnd() * 0.5); }
[[-6, -4], [6.5, 3.2], [-16, 4.5]].forEach(([x, z]) => spr('roca', x, z, 0.6));
// el álamo que roe el castor, su tocón y las presas
const T0 = [-12, cz(-12) + 1.35], TREE0 = spr('alamo', T0[0], T0[1], 4.2), STUMP = spr('tocon-roido', T0[0], T0[1], 0.55);
const DAMX = [-5.6, 6.4], DAMS = DAMX.map(x => spr('palos-presa', x, cz(x), 0.4));
const REEDS = Array.from({length: 34}, (_, i) => { const x = lerp(-15, 10, rnd()), side = rnd() < 0.5 ? -1 : 1; return {s: spr('juncos', x, 0, 0.9, {flip: rnd() < 0.5}), x, side, h: 0.7 + rnd() * 0.5}; });

// ---------- castores ----------
const BEAV = veh('castor', 0, -60, 0.42, 0), BEAV2 = veh('castor', 0, -60, 0.4, 0);
const BP = {palo: T['castor-cargando-palo'], roe: T['castor-royendo'], nada: T['castor-nadando'], cola: T['castor-golpe-cola']};

// ---------- fuego, humo, brasas, brillos ----------
const glowT = tex(256, 256, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,240,1)'); r.addColorStop(0.18, 'rgba(255,220,140,0.95)');
  r.addColorStop(0.45, 'rgba(255,170,70,0.35)'); r.addColorStop(1, 'rgba(255,140,50,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const glowS = (s, col = '#ffffff') => { const m = new THREE.Sprite(new THREE.SpriteMaterial({map: glowT, transparent: true, depthWrite: false, fog: false, toneMapped: false, color: col, blending: THREE.AdditiveBlending}));
  m.scale.set(s, s, 1); m.layers.set(L.AIR); scene.add(m); m.visible = false; return m; };
const FLAMES = [];
const addFlame = (x, z, h, y = 0) => { const ti = igniteAt(x, z); if (!isFinite(ti) || ti > B.humo - 0.1) return;
  const rz = z - cz(x), edge = rz > -12.5, end = edge ? B.detiene + 0.2 + rnd() * 1.3 : ti + 3.2 + rnd() * 3.5;
  const s = spr('llama-1', x, z, h, {glow: true, at: 0.3, y, flip: rnd() < 0.5}); s.visible = false; FLAMES.push({s, x, z, h, y, ti, end, ph: rnd() * 9, g: FLAMES.length % 5 === 0 ? glowS(h * 2.6, '#ff9a40') : null}); };
for (let i = 0; i < 280; i++) { const x = (rnd() - 0.5) * (i < 160 ? 30 : 70), rz = -lerp(9.2, 40, Math.pow(rnd(), 1.4)); addFlame(x, rz + cz(x), 1.8 + rnd() * 2.6); }
for (let x = -14; x <= 14; x += 0.75) addFlame(x + (rnd() - 0.5) * 0.5, cz(x) + EDGE - 0.35 - rnd() * 0.9, 1.0 + rnd() * 1.2);
BURN.filter(b => b.k === 'pino').forEach(b => addFlame(b.x, b.z + 0.05, b.h * 0.55, b.h * 0.25));
NEIGH.slice(0, 2).forEach(n => { for (let k = 0; k < 4; k++) addFlame(n.position.x - 1.2 + k * 0.8, n.position.z + 0.2, 1.8 + rnd(), 0.6 + rnd()); });
const FIRE_L = [0, 1, 2].map(() => { const l = new THREE.PointLight('#ff7a30', 0, 24, 1.4); scene.add(l); return l; });
const SMOKE = Array.from({length: 30}, (_, i) => { const x = (rnd() - 0.5) * 60, rz = -lerp(12, 38, rnd()), z = rz + cz(x); const s = spr('humo', x, z, 4, {mid: true, at: 0.02});
  s.material.transparent = true; s.material.depthWrite = false; return {s, x, z, ti: i < 4 ? B.verano : igniteAt(x, z), ph: rnd(), col: i < 4}; });
SMOKE.slice(0, 4).forEach((m, i) => { m.x = -4 + i * 0.6; m.z = -34 + i * 0.4; });
const STEAM = Array.from({length: 12}, (_, i) => { const x = -6 + i * 1.1, s = spr('humo', x, cz(x) + EDGE + 0.2, 1.5, {mid: true, at: 0.02, tint: '#ffffff'}); s.material.transparent = true; s.material.depthWrite = false; s.material.userData.glow = true; return {s, x, ph: rnd()}; });
const puffT = tex(128, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(0.5, 'rgba(255,255,255,0.4)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h); });
const drift = (n, col, size, up) => { const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), seed = Array.from({length: n}, () => [rnd(), rnd(), rnd()]); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.PointsMaterial({color: col, size, transparent: true, opacity: 0.85, depthWrite: false, map: puffT, toneMapped: !up, blending: up ? THREE.AdditiveBlending : THREE.NormalBlending});
  const pts = new THREE.Points(g, m); pts.layers.set(L.AIR); pts.frustumCulled = false; scene.add(pts);
  return {pts, upd(c, t, speed, span = 12) { for (let i = 0; i < n; i++) { const [a, b, cc] = seed[i]; const u = ((cc * 8 + t * speed) % 8 + 8) % 8;
    p[i * 3] = c.x + (a - 0.5) * span + Math.sin(t * 0.7 + i) * 0.3; p[i * 3 + 2] = c.z + (b - 0.5) * span; p[i * 3 + 1] = up ? c.y - 3 + u : c.y + 4 - u; } g.attributes.position.needsUpdate = true; }}; };
const MOTES = drift(240, '#fff4d0', 0.05, false), EMBERS = drift(220, '#ffa040', 0.09, true), ASH = drift(200, '#d8d0c8', 0.06, false);
const SPLASH = glowS(1.2, '#e8f6ff');

// ---------- luz ----------
const hemi = new THREE.HemisphereLight('#fff6e6', '#6a5a44', 1.05); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d0', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 160; scene.add(sun, sun.target);
const ENV = {
  dia: {pan: 'cielo-dia', sun: '#fff2d8', si: 2.8, dir: [0.5, 0.8, 0.4], sky: '#eef4ff', gnd: '#6a7a4a', hi: 1.15, fog: '#dce8f0', fd: 0.006, tint: '#ffffff', fire: 0},
  verano: {pan: 'cielo-atardecer', sun: '#ffb070', si: 2.8, dir: [-0.8, 0.35, 0.3], sky: '#ffd8b0', gnd: '#7a5a30', hi: 1.05, fog: '#f0c098', fd: 0.008, tint: '#fff0dd', fire: 0},
  fuego: {pan: 'cielo-humo-incendio', sun: '#ff9a50', si: 1.9, dir: [0.15, 0.45, -0.85], sky: '#ffb078', gnd: '#5a3020', hi: 1.0, fog: '#c87040', fd: 0.017, tint: '#ffd4b4', fire: 1},
  despues: {pan: 'cielo-despues-humo', sun: '#f4ece0', si: 2.2, dir: [0.4, 0.7, 0.5], sky: '#e6e2de', gnd: '#5a5850', hi: 1.12, fog: '#c4beb6', fd: 0.011, tint: '#f2eeea', fire: 0},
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

// ---------- personas (2D: de frente, o de espaldas con su nuca) ----------
const FIG = h => h * 2100 / 2000;
const mk = (looks, h) => { const m = L.person({hat: false, apron: false, flour: false, zip: false, holding: 'none', buttons: false, tie: null, ...looks}, [0, 0, 0], h, 0.14);
  return {m, sh: scene.children[scene.children.length - 1], h}; };
const P = {
  gran: {...mk({seed: 11, hair: '#3a2416', top: '#3a7ac0', topShade: '#2a5a90', face: 'smirk'}, 1.76), hairB: '#3a2416'},
  v1: mk({seed: 41, hair: '#1a120c', top: '#c8402e', topShade: '#9a2e20', face: 'happy'}, 1.7),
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
const edgeZ = (x, fl) => cz(x) + wAt(x, fl);              // orilla sur del agua
const HOOK = [-9, 0]; HOOK[1] = edgeZ(-9, 0.8) - 0.12;    // el ranchero, con el agua en las botas
const TF = lerp(B.cortan, B.tapan, 0.55);                 // el álamo cae
const tapP = t => { const x = lerp(-9.4, -6.2, at(t, B.tapan, B.pasto)); return [x, edgeZ(x, flood(t)) + 0.3]; };

// ---------- la historia ----------
function story(t) {
  const env = ENV[CUR.env], fire = env.fire > 0.5; light();
  const fl = flood(t); GU.uW.value = Wf(fl); GU.uG.value = Gf(fl); GU.uF.value = front(t); GU.uS.value = t >= B.humo ? 1 : 0; GU.uD.value = t >= B.verano ? 1 : 0; GU.uT.value = t; GU.uE.value = t >= B.quema - 1 && t < B.detiene + 1.5 ? (t > B.detiene ? 1 - at(t, B.detiene, B.detiene + 1.5) : 1) : 0;
  // árboles, cercas y casas que se queman
  BURN.forEach(b => { const burnt = t >= b.ti + 0.8; const want = T[burnt ? b.kb : b.k]; if (b.s.material.map !== want) setMap(b.s, want);
    b.s.material.userData.base.set(burnt ? (b.k === 'heno' ? '#3a3430' : '#d8d0c8') : '#ffffff'); b.s.material.rotation = burnt ? 0 : 0.02 * Math.sin(t * 1.3 + b.x); });
  NEIGH.forEach(s => s.material.userData.base.set(t >= s.userData.ti + 1.5 ? '#5a504a' : t >= s.userData.ti ? '#c8a088' : '#ffffff'));
  light();
  ALAMOS.forEach((s, i) => { s.material.rotation = 0.025 * Math.sin(t * 1.4 + i); });
  // el álamo roído cae hacia el agua
  TREE0.visible = true; STUMP.visible = t >= TF + 0.8 && t < B.pasto; TREE0.material.rotation = 0;
  if (t >= B.cortan && t < B.pasto) { setMap(TREE0, T['alamo-roido']); const u = smooth(at(t, TF, TF + 0.75)); TREE0.material.rotation = u * Math.PI / 2 * 0.96; TREE0.visible = t < TF + 0.8; }
  else setMap(TREE0, T['alamo']);
  if (t >= B.pasto) TREE0.visible = false;
  // presas y juncos
  DAMS.forEach((s, i) => { const x = DAMX[i]; setH(s, (0.16 + 0.42 * fl) * (t < B.cortan ? 1 : 1)); s.userData.ar = T['palos-presa'].image.width / T['palos-presa'].image.height; s.position.set(x, -0.04, cz(x)); });
  REEDS.forEach(r => { const z = cz(r.x) + r.side * (wAt(r.x, fl) + 0.15); r.s.position.set(r.x, 0, z); setH(r.s, r.h * (0.3 + 0.7 * fl)); r.s.material.rotation = 0.05 * Math.sin(t * 2 + r.x); });
  // vacas y camioneta
  COWS.forEach((s, i) => { s.visible = t < B.verano || t >= B.humo; s.position.x = [0.6, 2.2, -1.3][i] + 0.15 * Math.sin(t * 0.4 + i); });
  // helicóptero
  HELI.visible = t >= B.quema && t < B.avanza; if (HELI.visible) { const u = at(t, B.quema, B.avanza); HELI.position.set(lerp(-16, 16, u), 7.5 + 0.2 * Math.sin(t * 2), -15); HELI.material.rotation = 0.04 * Math.sin(t * 3); }
  // castores
  [BEAV, BEAV2].forEach(s => { s.visible = false; s.userData.pose = null; s.material.rotation = 0; s.position.y = 0; });
  SPLASH.visible = false;
  if (t < B.cortan) { const x = lerp(-10.6, -7.6, at(t, 0, B.cortan)); BEAV.visible = true; BEAV.position.set(x, 0.0, HOOK[1] - 1.0); poseTo(BEAV, BP.nada, 0.22, 1, 0); }
  if (t >= B.cortan && t < B.tapan) { BEAV.visible = true;
    if (t < TF + 0.1) { BEAV.position.set(T0[0] - 0.33, 0, T0[1] + 0.04); poseTo(BEAV, BP.roe, 0.78, -1, 0); BEAV.userData.flip = 1; setH(BEAV, 0.78); BEAV.position.y = 0.005 * Math.sin(t * 40); }
    else { BEAV.position.set(lerp(T0[0] - 0.4, T0[0] + 0.6, at(t, TF, B.tapan)), 0, T0[1] + 0.3); BEAV.userData.yaw = Math.PI / 2; setH(BEAV, 0.42); BEAV.position.y = 0.02 * Math.abs(Math.sin(t * 10)); } }
  if (t >= B.tapan && t < B.pasto) { const [x, z] = tapP(t); BEAV.visible = true; BEAV.position.set(x, 0.02 * Math.abs(Math.sin(t * 10)), z); poseTo(BEAV, BP.palo, 0.36, 1, 0); }
  if (t >= B.pasto && t < B.vecinos) { const x = lerp(-10.5, -6.8, at(t, B.pasto, B.vecinos)); BEAV.visible = true; BEAV.position.set(x, 0, cz(x) + 0.3); poseTo(BEAV, BP.nada, 0.2, 1, 0);
    BEAV2.visible = true; BEAV2.position.set(DAMX[0], 0.25, cz(DAMX[0]) + 0.2 * Math.sin(t)); BEAV2.userData.yaw = 0; }
  if (t >= B.presas && t < B.humedal) { BEAV.visible = true; const u = at(t, B.presas, B.humedal); BEAV.position.set(DAMX[0] + 0.05, 0.3, cz(DAMX[0]) + lerp(-0.9, 0.7, u)); BEAV.userData.yaw = 0; setH(BEAV, 0.5); BEAV.position.y += 0.015 * Math.abs(Math.sin(t * 10));
    BEAV2.visible = true; const x2 = lerp(-8.4, -6.8, u); BEAV2.position.set(x2, 0, cz(x2) - 0.4); poseTo(BEAV2, BP.nada, 0.2, 1, 0); }
  if (t >= B.gratis) { BEAV.visible = true; BEAV.position.set(HOOK[0] + 0.4, 0.025 * Math.abs(Math.sin(t * 6)), HOOK[1] - 0.25); BEAV.userData.yaw = Math.PI * 0.95;
    if (t > B.end - 1.6) { poseTo(BEAV, BP.cola, 0.55, 1, 0); BEAV.userData.flip = 1; setH(BEAV, 0.55); BEAV.position.set(HOOK[0] + 0.4, 0, HOOK[1] - 0.6); SPLASH.visible = true; SPLASH.position.set(HOOK[0] + 0.4, 0.12, HOOK[1] - 0.65); SPLASH.scale.setScalar(0.4 + 0.3 * Math.abs(Math.sin(t * 8))); } }
  // fuego
  let nLit = 0;
  FLAMES.forEach((f, i) => { const on = t >= f.ti && t < f.end; f.s.visible = on; if (f.g) f.g.visible = false; if (!on) return; nLit++;
    const grow = smooth(at(t, f.ti, f.ti + 0.6)) * (1 - smooth(at(t, f.end - 0.7, f.end))), fl2 = 0.85 + 0.15 * Math.sin(t * 13 + f.ph) + 0.08 * Math.sin(t * 29 + f.ph * 2);
    const k = (Math.floor(t * 11 + f.ph * 3)) % 3; f.s.material.map = T['llama-' + (k + 1)]; f.s.userData.ar = f.s.material.map.image.width / f.s.material.map.image.height;
    setH(f.s, Math.max(0.01, f.h * grow * fl2)); f.s.position.y = f.y; f.s.material.rotation = 0.06 * Math.sin(t * 7 + f.ph);
    if (f.g) { f.g.visible = grow > 0.05; f.g.position.set(f.x, f.y + f.h * 0.35 * grow, f.z); f.g.scale.setScalar(f.h * 2.6 * grow * fl2); } });
  const fz = front(t);
  FIRE_L.forEach((l, i) => { const x = camera.position.x + (i - 1) * 7; l.position.set(x, 3.2, cz(x) + Math.max(fz, -40) - 1.5); l.intensity = (t >= B.quema - 1 && t < B.detiene + 1.5) ? 9 * (0.85 + 0.15 * Math.sin(t * 17 + i)) * (t > B.detiene ? 1 - at(t, B.detiene, B.detiene + 1.5) : 1) : 0; });
  SMOKE.forEach((m, i) => { const on = t >= m.ti && (t < B.humo + 6); m.s.visible = on && (m.col || t >= B.quema - 1); if (!m.s.visible) return; const u = ((t * 0.09 + m.ph) % 1);
    const dark = t < B.humo; m.s.position.set(m.x + u * 3, (m.col ? 2 : 1) + u * (m.col ? 22 : 12), m.z); setH(m.s, (m.col ? 3 : 4) + u * (m.col ? 12 : 9));
    m.s.material.opacity = Math.sin(Math.PI * u) * (dark ? 0.75 : 0.3); m.s.material.userData.base.set(dark ? (t < B.quema ? '#8a7a70' : '#4a3c36') : '#d8d4d0'); m.s.material.color.copy(m.s.material.userData.base).multiply(tintC); });
  STEAM.forEach((m, i) => { const on = t >= B.detiene && t < B.humo; m.s.visible = on; if (!on) return; const u = ((t - B.detiene) * 0.45 + m.ph) % 1;
    m.s.position.set(m.x, 0.4 + u * 3.5, cz(m.x) + EDGE + 0.4); setH(m.s, 1 + u * 2.5); m.s.material.opacity = Math.sin(Math.PI * u) * 0.55 * (1 - at(t, B.humo - 1, B.humo)); });
  const cf = camera.position.clone().add(camera.getWorldDirection(V(0, 0, 0)).multiplyScalar(5));
  MOTES.pts.visible = !fire && t < B.humo && CUR.env !== 'verano'; EMBERS.pts.visible = fire; ASH.pts.visible = t >= B.humo && t < B.presas;
  MOTES.upd(cf, t, 0.25); EMBERS.upd(cf, t, 1.4, 14); ASH.upd(cf, t, 0.35);

  // ---- personas ----
  PP.forEach(hide);
  if (t < B.cortan) { put(P.gran, HOOK[0], HOOK[1]); pose(P.gran, {face: 'smirk', tilt: t > B.porque1 ? 7 : 2, bob: 3 * Math.abs(Math.sin(t * 3)), blink: t > 1.6 && t < 1.72}, ['sombrero']); }
  if (t >= B.vecinos && t < B.verano) { put(P.v1, 0.35, -7.15); pose(P.v1, {face: 'happy', bob: 12 * Math.abs(Math.sin(t * 9)), tilt: 6, reach: t > B.vecinos + 1.4 ? [0.9, 1.25, -5.4] : undefined});
    put(P.v2, 1.35, -7.55); pose(P.v2, {face: 'happy', bob: 10 * Math.abs(Math.sin(t * 9 + 1)), tilt: -5}, ['panuelo']); }
  if (t >= B.avanza && t < B.detiene) { put(P.gran, 0.6, -4.6); pose(P.gran, {face: 'tired'}, ['espalda', 'sombrero']); }
  if (t >= B.porque2 && t < B.presas) { put(P.gran, -2.0, 3.4); pose(P.gran, {face: 'smirk', tilt: 7, blink: t > B.porque2 + 0.3 && t < B.porque2 + 0.42}, ['sombrero']); }
  if (t >= B.gratis) { put(P.gran, HOOK[0], HOOK[1] + 0.1); pose(P.gran, {face: 'happy', bob: 8 * Math.abs(Math.sin(t * 6)), tilt: 4}, ['sombrero']); }
  views();
}

// ---------- cámara ----------
const arc = (c, r, th, y) => { camera.position.set(c[0] + r * Math.sin(th), y, c[2] + r * Math.cos(th)); camera.lookAt(...c); };
const look = (a, b, la, lb) => k => { camera.position.set(...mix(a, b, smooth(k))); camera.lookAt(...mix(la, lb || la, smooth(k))); };
const shot = (from, to, env, cam, focus, zoom = {start: 0.92, creep: 0.08}, sb = 20) => ({from, to, zoom, focusOn: () => focus(),
  camera(t, k) { NOW = t; CUR.env = env; CUR.sb = sb; const f = focus(); CUR.fc = [f[0], 0, f[2]]; cam(k, t); story(t); }});
const shake = a => { camera.position.x += a * Math.sin(NOW * 47); camera.position.y += a * Math.sin(NOW * 61); };
const faceOf = p => [p.m.position.x, FIG(p.h) * 0.47, p.m.position.z];
const H = HOOK, D0 = [DAMX[0], 0.3, cz(DAMX[0])];

// subtítulos desde tiempos.json
const WORDS = J.words;
const CAPS = []; { let cur = [], end = B.end;
  const flush = (nextT) => { if (!cur.length) return; CAPS.push([cur[0][1], Math.min(nextT, cur[cur.length - 1][1] + 1.1), cur.map(w => w[0]).join(' ')]); cur = []; };
  WORDS.forEach(([w, a], i) => { const txt = cur.map(c => c[0]).concat(w).join(' '); if (cur.length && txt.length > 16) flush(a); cur.push([w, a]); if (/[.?…»:,!]$/.test(w) && txt.length > 9) flush(WORDS[i + 1] ? WORDS[i + 1][1] : end); });
  flush(end); }

L.play({
  seconds: 39.8, fade: 0, captions: CAPS,
  shots: [
    // un ranchero deja que unos castores le inunden el rancho (el agua en las botas, un castor nada delante)
    shot(0, B.porque1, 'dia', look([H[0] - 0.6, 0.6, H[1] - 3.0], [H[0] - 0.45, 0.62, H[1] - 2.5], [H[0] - 0.1, 0.7, H[1]]), () => faceOf(P.gran), {start: 0.95, creep: 0.1}, 12),
    // ¿por qué?
    shot(B.porque1, B.cortan, 'dia', look([H[0] - 0.1, 1.38, H[1] - 1.9], [H[0] - 0.05, 1.38, H[1] - 1.6], [H[0], 1.32, H[1]]), () => faceOf(P.gran), {start: 1.0, creep: 0.12}, 10),
    // los castores le cortan los árboles (roe, y el álamo cae)
    shot(B.cortan, B.tapan, 'dia', k => { const u = smooth(at(NOW, TF - 0.35, TF + 0.25)); camera.position.set(T0[0] - 0.25 - 0.6 * u, lerp(0.45, 2.0, u), T0[1] + lerp(1.7, 6.6, u));
      camera.lookAt(T0[0] - 0.25 - 1.2 * u, lerp(0.4, 1.7, u), T0[1]); }, () => [T0[0], 0.4, T0[1]], {start: 0.95, creep: 0.06}, 10),
    // tapan el arroyo con palos y lodo (lo seguimos de lado hasta la presa)
    shot(B.tapan, B.pasto, 'dia', (k, t) => { const [x, z] = tapP(t); camera.position.set(x - 0.15, 0.55, z + 1.9); camera.lookAt(x + 0.15, 0.25, z - 0.3); }, () => { const [x, z] = tapP(NOW); return [x, 0.3, z]; }, {start: 0.95, creep: 0.06}, 10),
    // y su pasto queda bajo el agua (la grúa sube sobre el rancho)
    shot(B.pasto, B.vecinos, 'dia', look([-6, 1.6, 9.5], [1, 12, 16.5], [-5, 0.5, 0.5], [-2, 0, -1]), () => [-3, 0, 1], {start: 0.92, creep: 0.04}, 26),
    // los vecinos le dicen que está loco
    shot(B.vecinos, B.verano, 'dia', look([0.9, 1.5, -3.7], [0.85, 1.5, -4.3], [0.85, 1.25, -7.2]), () => faceOf(P.v1), {start: 0.95, creep: 0.08, punches: [[B.vecinos + 1.8, 0.06, 0.3]]}, 14),
    // pero un verano sin lluvia llega un incendio forestal (vuelta al valle: humo en el bosque)
    shot(B.verano, B.quema, 'verano', k => arc([0, 0, -6], 25, -0.45 + 0.75 * smooth(k), 9.5 - 1.5 * k), () => [0, 0, -8], {start: 0.92, creep: 0.04}, 30),
    // el fuego quema todo el valle
    shot(B.quema, B.avanza, 'fuego', look([-5, 3.4, -7.9], [3, 3.8, -8.4], [-12, 2.2, -17], [5, 2.4, -24]), () => [0, 0, -16], {start: 0.92, creep: 0.05}, 26),
    // y avanza directo hacia el suyo (el ranchero de espaldas)
    shot(B.avanza, B.detiene, 'fuego', look([0.75, 1.6, -2.0], [0.7, 1.55, -2.5], [0.55, 1.3, -12]), () => faceOf(P.gran), {start: 0.95, creep: 0.08}, 16),
    // y de pronto se detiene (las llamas mueren en la orilla húmeda)
    shot(B.detiene, B.humo, 'fuego', look([-1.0, 0.55, -6.2], [-1.1, 0.6, -6.6], [-1.2, 0.9, cz(-1) + EDGE - 0.4]), () => [-1, 0.6, cz(-1) + EDGE], {start: 0.95, creep: 0.08, punches: [[B.detiene + 0.5, 0.08, 0.3]]}, 12),
    // cuando el humo se va, desde el cielo: una franja verde en medio de la ceniza
    shot(B.humo, B.porque2, 'despues', look([0, 3, 7], [0, 36, 17], [0, 1, -2], [0, 0, -3]), () => [0, 0, -2], {start: 0.92, creep: 0.03}, 40),
    // ¿por qué?
    shot(B.porque2, B.presas, 'despues', look([-2.1, 1.38, 1.5], [-2.05, 1.38, 1.8], [-2.0, 1.32, 3.4]), () => faceOf(P.gran), {start: 1.0, creep: 0.12}, 10),
    // porque las presas de los castores empapan la tierra (vuelta alrededor de la presa)
    shot(B.presas, B.humedal, 'dia', k => { const th = -0.9 + 1.4 * smooth(k); camera.position.set(D0[0] + 2.8 * Math.sin(th), 1.1, D0[2] + 2.8 * Math.cos(th)); camera.lookAt(D0[0], 0.25, D0[2]); }, () => D0, {start: 0.95, creep: 0.05}, 10),
    // y el fuego no puede cruzar un humedal (la orilla: verde de un lado, ceniza del otro)
    shot(B.humedal, B.cientificos, 'dia', look([5.5, 2.7, cz(5.5) - 2.8], [4.2, 2.5, cz(4.2) - 2.9], [-3, 0.2, cz(-3) + EDGE - 1.5]), () => [0, 0.5, cz(0) + EDGE], {start: 0.95, creep: 0.05}, 16),
    // los científicos los llaman refugios esmeralda (vuelta alta)
    shot(B.cientificos, B.gratis, 'dia', k => arc([0, 0, -1], 24, -0.5 + 0.8 * smooth(k), 17), () => [0, 0, -1], {start: 0.92, creep: 0.04}, 34),
    // y los construyen gratis unos castores
    shot(B.gratis, B.end, 'dia', look([H[0] + 0.15, 1.1, H[1] - 2.8], [H[0] + 0.15, 1.05, H[1] - 2.4], [H[0] + 0.22, 0.8, H[1]]), () => faceOf(P.gran), {start: 0.95, creep: 0.08}, 12),
  ],
  world(t) {},
});
