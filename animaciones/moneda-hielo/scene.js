// «La moneda sobre el hielo» · 9:16. Voz: voz.wav (con las burlas del hijo y del cuñado en sus huecos) · música y efectos: sfx.wav (sfx.py) · tiempos: tiempos.json.
// Ramiro congela un vaso de agua con una moneda encima. Su familia y la vecina se burlan. Hay un apagón mientras viajan; al volver, la moneda está en el fondo: la carne se descongeló.
// Gancho: dron corto que baja desde el barrio hasta Ramiro. Siempre hay alguien burlándose del protagonista hasta el final.
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#a8c8ec', fog: '#eadcc8', fogDensity: 0.006, exposure: 1.18, focus: 6, blur: 5, bloom: [0.75, 0.55, 0.75], seed: 8181});
const {THREE, scene, camera, rnd, tex, add, INK, at, mix, smooth} = L;
camera.position.set(0, 8, 20);
const J = await (await fetch('/scene/tiempos.json')).json(), B = J.B;
const C = c => new THREE.Color(c), V = (x, y, z) => new THREE.Vector3(x, y, z);
const c01 = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k;
const loader = new THREE.TextureLoader();
const img = (f, rep) => new Promise(ok => loader.load('/scene/img/' + f, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } ok(t); }));

const ONE = ['bombillo-apagado','carne-congelada','carne-descongelada-mala','cartel-apagon','celular','maleta','mesa-comedor','moneda','nevera-abierta','parrilla-carne','planta-maceta','silla','vaso-hielo-moneda-arriba','vaso-hielo-moneda-fondo'];
const T = Object.fromEntries(await Promise.all(ONE.map(async n => [n, await img(n + '.png')])));
const MV = ['auto-familiar','casa-familia','casa-vecina','nevera-congelador','poste-luz'];
const VIEWS = Object.fromEntries(await Promise.all(MV.map(async n => [n, await Promise.all(['000', '045', '090', '135', '180'].map(a => img(`${n}-${a}.png`)))])));
const TX = Object.fromEntries(await Promise.all(['suelo-cesped','suelo-calle','suelo-acera','suelo-piso-cocina'].map(async n => [n, await img(n + '.jpg', [1, 1])])));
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


// ---------- el mundo: un barrio latino ----------
const sky = add(new THREE.CylinderGeometry(70, 70, 140, 96, 1, true), new THREE.MeshBasicMaterial({map: PAN['cielo-dia'], side: THREE.BackSide, fog: false}), [0, 62, 0], [0, 0, 0], false);
const rep = (t, a, b) => { t = t.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(a, b); t.needsUpdate = true; return t; };
const plane = (tx, x0, x1, z0, z1, y, ra = 3) => { const m = add(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshLambertMaterial({map: rep(TX[tx], (x1 - x0) / ra, (z1 - z0) / ra)}), [(x0 + x1) / 2, y, (z0 + z1) / 2], [-Math.PI / 2, 0, 0], true); m.receiveShadow = true; return m; };
const COC = [0.0, -1.0], CAL = [16.0, 1.5];
plane('suelo-cesped', -110, 110, -110, 110, 0, 5); plane('suelo-piso-cocina', -4.6, 4.6, -4.4, 2.4, 0.01, 1.6);
plane('suelo-acera', 4, 40, -0.6, 3.2, 0.011, 2.4); plane('suelo-calle', 4, 40, 3.2, 9.2, 0.012, 6);
// la cocina (zona COC) delante de la casa de Ramiro
veh('casa-familia', COC[0], -8.6, 5.4, 0.0);
const NEV = veh('nevera-congelador', COC[0] + 1.95, COC[1] - 1.8, 2.05, 0.0);
spr('mesa-comedor', COC[0] - 2.5, COC[1] - 2.0, 1.0); spr('silla', COC[0] - 3.6, COC[1] - 1.8, 1.05); spr('silla', COC[0] - 2.5, COC[1] - 3.3, 1.05, {flip: true});
spr('planta-maceta', COC[0] - 4.1, COC[1] - 3.0, 1.6); spr('planta-maceta', COC[0] + 3.6, COC[1] - 2.8, 1.4, {flip: true});
const PARR = spr('parrilla-carne', COC[0] + 3.3, COC[1] - 0.6, 1.35);
// la calle (zona CAL): la casa vecina, postes y el auto familiar
veh('casa-familia', 12.0, -5.2, 5.0, 0.15); const VEC_B = veh('casa-vecina', 21.5, -5.6, 5.6, -0.2);
const POSTE = veh('poste-luz', 23.8, 1.2, 5.4, 0.0); veh('poste-luz', 8.2, 1.0, 5.2, 0.0);
const AUTO = veh('auto-familiar', CAL[0] + 4.6, CAL[1] - 1.9, 1.7, Math.PI / 2);
[[10.2, -0.3], [14.6, -0.4], [19.0, -0.5], [26.5, -0.2], [29.0, -0.4]].forEach(([x, z], i) => spr('planta-maceta', x, z, 1.2 + 0.3 * (i % 2), {flip: i % 2 === 1}));
// el resto del barrio al fondo
for (let i = 0; i < 14; i++) veh(i % 2 ? 'casa-vecina' : 'casa-familia', -34 + i * 6.2 + rnd() * 1.5, -17 - rnd() * 5, 4.6 + rnd() * 1.4, (rnd() - 0.5) * 0.8);
for (let i = 0; i < 6; i++) veh(i % 2 ? 'casa-familia' : 'casa-vecina', -30 + i * 9, 16 + rnd() * 4, 4.8, Math.PI + (rnd() - 0.5) * 0.6);
const FL = {mon: spr('moneda', 0, 0, 0.28, {mid: true}), vasoA: spr('vaso-hielo-moneda-arriba', 0, 0, 0.62, {mid: true}), vasoF: spr('vaso-hielo-moneda-fondo', 0, 0, 0.62, {mid: true}),
  carne: spr('carne-congelada', 0, 0, 0.5, {mid: true}), mala: spr('carne-descongelada-mala', 0, 0, 0.55, {mid: true}), cartel: spr('cartel-apagon', 0, 0, 0.9, {mid: true, glow: true}),
  bomb: spr('bombillo-apagado', 0, 0, 0.5, {mid: true}), cel: spr('celular', 0, 0, 0.32, {mid: true, glow: true}), mal1: spr('maleta', 0, 0, 0.55), mal2: spr('maleta', 0, 0, 0.45, {flip: true}),
  monG: spr('moneda', 0, 0, 0.42, {mid: true, glow: true})};
Object.values(FL).forEach(s => { s.visible = false; });
const MOTES = (() => { const g = new THREE.BufferGeometry(), n = 200, p = new Float32Array(n * 3), seed = Array.from({length: n}, () => [rnd(), rnd(), rnd()]); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({color: '#fff6c8', size: 0.05, transparent: true, opacity: 0.85, depthWrite: false, map: puffT, toneMapped: false, blending: THREE.AdditiveBlending})); pts.layers.set(L.AIR); pts.frustumCulled = false; scene.add(pts);
  return {pts, upd(c, t) { for (let i = 0; i < n; i++) { const [a, b, cc] = seed[i], u = ((cc * 8 + t * 0.3) % 8 + 8) % 8; p[i * 3] = c.x + (a - 0.5) * 12 + Math.sin(t * 0.7 + i) * 0.3; p[i * 3 + 2] = c.z + (b - 0.5) * 12; p[i * 3 + 1] = c.y - 2 + u; } g.attributes.position.needsUpdate = true; }}; })();
const FROST = drift(70, '#e8f6ff', 0.07, true), CONF = drift(120, '#ffd24a', 0.09, true);

// ---------- luz ----------
const hemi = new THREE.HemisphereLight('#fff6e6', '#6a7a44', 1.05); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d0', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 160; scene.add(sun, sun.target);
const ENV = {
  amanecer: {pan: 'cielo-amanecer', sun: '#ffc890', si: 3.0, dir: [-0.8, 0.45, 0.4], sky: '#ffe2c0', gnd: '#7a8a44', hi: 1.2, fog: '#f4d8b8', fd: 0.007, tint: '#fff0e0'},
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
  cu: mk({seed: 73, hair: '#141414', top: '#e0a020', topShade: '#b07810', face: 'happy'}, 1.82),
  hi: mk({seed: 52, hair: '#3a2416', top: '#4ab06a', topShade: '#308a4e', face: 'happy'}, 1.34),
  ve: {...mk({seed: 63, hair: '#9a9a9a', top: '#8a5ac0', topShade: '#6a3a9a', face: 'smirk'}, 1.6), wrap: '#3a9a6a'},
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
const anch = t => t < B.viaje ? COC : t < B.carne ? CAL : COC;
const OFS = {ram: [0, 0], es: [-1.0, 0.45], hi: [-1.9, 0.85], cu: [1.15, 0.5], ve: [3.0, -0.1]};
const AUTO_P = [CAL[0] + 4.6, CAL[1] - 1.9];
function story(t) {
  light();
  const A = anch(t), fAt = A[0], fz = A[1], night = t >= B.apagon && t < B.volver, street = t >= B.viaje && t < B.carne;
  // el congelador se abre cuando Ramiro lo abre
  const open = t >= B.abrio + 0.45 && t < B.nadie;
  if (open) { NEV.userData.pose = true; setMap(NEV, T['nevera-abierta']); NEV.userData.flip = 1; setH(NEV, 2.1); } else NEV.userData.pose = false;
  PARR.visible = t >= B.carne;
  // el auto: carga, se va, desaparece en el apagón, vuelve
  AUTO.visible = street && !night;
  if (AUTO.visible) { let x = AUTO_P[0];
    if (t < B.apagon) x += 9 * Math.pow(c01((t - (B.viaje + 0.55)) / 0.9), 2);
    else x += 10 * Math.pow(1 - c01((t - B.volver) / 1.2), 2);
    AUTO.position.set(x, 0.005 * Math.sin(t * 20), AUTO_P[1]); }
  // objetos flotantes
  const fl = (s, a, b, ox = 0.55, oy = 1.0, oz = 1.1) => { s.visible = t >= a && t < b; if (s.visible) { s.position.set(fAt + ox, oy + 0.04 * Math.sin(t * 3), fz + oz); s.material.rotation = 0.15 * Math.sin(t * 2); } return s.visible; };
  // la moneda en la mano, cae sobre el vaso y el vaso va al congelador
  if (fl(FL.mon, B.congelo, B.encima + 0.32, 0.55, 1.28)) { const k = c01((t - B.encima) / 0.32); FL.mon.position.y = lerp(1.32, 1.18, k * k); FL.mon.material.rotation = t * 5; FL.mon.scale.x = 0.28 * Math.cos(t * 7) * (FL.mon.userData.ar || 1); }
  if (fl(FL.vasoA, B.encima + 0.3, B.g1)) { const k = smooth(c01((t - 6.3) / 0.9)); FL.vasoA.position.x = lerp(fAt + 0.55, fAt + 1.85, k); FL.vasoA.position.z = lerp(fz + 1.1, fz - 1.4, k); FL.vasoA.position.y = lerp(1.0, 1.75, k); }
  fl(FL.vasoF, B.fondo, B.signif, 0.55, 1.02); if (FL.vasoF.visible) setH(FL.vasoF, 0.62 + 0.06 * smooth(c01((t - B.fondo) / 0.5)));
  fl(FL.carne, B.signif, 28.55, 0.55, 1.0); fl(FL.mala, 28.55, B.salvo, 0.55, 1.0);
  if (t >= B.carne && t < B.abrio) { FL.carne.visible = true; FL.carne.position.set(fAt + OFS.cu[0] - 0.5, 1.12 + 0.04 * Math.sin(t * 3), fz + OFS.cu[1] + 0.35); setH(FL.carne, 0.42); } else setH(FL.carne, 0.5);
  fl(FL.monG, B.salvo, B.end, 0.6, 1.25, 1.0); if (FL.monG.visible) FL.monG.material.rotation = 0.2 * Math.sin(t * 2.5);
  // apagón: el cartel y el bombillo flotan; la vecina se ríe con el celular
  fl(FL.cartel, B.apagon + 0.1, B.volver, -0.9, 1.35, 1.0); fl(FL.bomb, B.apagon + 0.6, B.volver, 0.9, 1.7, 0.6);
  FL.cel.visible = night; if (night) FL.cel.position.set(CAL[0] + 0.55 + 0.42, 1.05, CAL[1] + 0.55);
  FL.mal1.visible = FL.mal2.visible = t >= B.viaje && t < B.viaje + 0.6; if (FL.mal1.visible) { FL.mal1.position.set(CAL[0] - 0.5, 0, CAL[1] + 0.9); FL.mal2.position.set(CAL[0] + 0.6, 0, CAL[1] + 1.0); }
  MOTES.pts.visible = !night; { const cf = camera.position.clone().add(camera.getWorldDirection(V(0, 0, 0)).multiplyScalar(5)); MOTES.upd(cf, t); }
  FROST.pts.visible = (t >= B.congelo && t < B.g1) || (t >= B.abrio + 0.45 && t < B.signif); if (FROST.pts.visible) FROST.upd(V(fAt + 1.2, 1.2, fz + 0.4), t, 0.5, 3);
  CONF.pts.visible = t >= B.nadie; if (CONF.pts.visible) CONF.upd(V(fAt, 1.0, fz + 0.5), t, -1.1, 7);
  // ---- personas ----
  PP.forEach(hide);
  const win = t >= B.salvo, away = night || (t >= B.viaje + 0.55 && t < B.apagon) || (t >= B.volver && t < B.volver + 1.0), bob = (ph = 0) => 12 * Math.abs(Math.sin(t * 9 + ph));
  // ¿quién se burla ahora?
  const mock = !win && ((t >= B.q1 && t < B.apagon) || (t >= B.volver && t < B.fondo));
  const scared = t >= B.fondo && t < B.salvo;
  const rf = t < B.q1 ? 'smirk' : t < B.congelo ? 'happy' : t < B.g1 ? 'smirk' : t < B.viaje ? 'down' : t < B.volver ? 'smirk' : t < B.abrio ? 'tired' : t < B.salvo ? 'shock' : 'happy';
  if (!away) { put(P.ram, fAt, fz); pose(P.ram, {face: rf, tilt: win ? 3 : -4, bob: win ? 4 * Math.abs(Math.sin(t * 5)) : 0, blink: Math.sin(t * 2.3) > 0.97,
      reach: (t >= B.congelo && t < B.encima + 0.3) || (t >= B.fondo && t < B.salvo) ? [fAt + 0.55, 1.05, fz + 1.1] : (t >= B.abrio && t < B.abrio + 0.6) ? [fAt + 1.9, 1.5, fz - 1.8] : undefined}, []); }
  const fam = ['es', 'hi', 'cu'];
  if (t >= B.q1 && !away) fam.forEach((k, i) => { const p = P[k], o = OFS[k], ph = i * 1.3;
    put(p, fAt + o[0], fz + o[1]);
    const lau = mock && (k !== 'es' || t < B.viaje);
    const f = win ? (t >= B.nadie ? (k === 'cu' ? 'down' : 'happy') : 'shock') : scared ? 'shock' : lau ? 'happy' : 'smirk';
    pose(p, {face: f, bob: lau || t >= B.nadie ? bob(ph) : 0, tilt: lau ? (o[0] < 0 ? 7 : -7) : 0, reach: lau ? [fAt, 1.0, fz] : (t >= B.nadie ? [fAt + o[0], 2.2, fz + o[1]] : undefined), blink: Math.sin(t * 2.1 + ph) > 0.97}, k === 'es' ? ['panuelo'] : []); });
  // la vecina: en la calle, siempre burlándose
  if (street) { const o = night ? [0.55, 0.55] : OFS.ve; put(P.ve, CAL[0] + o[0], CAL[1] + o[1]); pose(P.ve, {face: 'happy', bob: bob(0.7), tilt: night ? 6 : -6, reach: night ? [CAL[0] + 0.97, 1.05, CAL[1] + 0.55] : [CAL[0], 1.0, CAL[1]]}, ['panuelo']); }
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
CAPS.push([B.g1 + 0.05, B.g1 + 0.8, '¡Papá,'], [B.g1 + 0.8, B.g1 + 1.8, 'qué vergüenza!'], [B.g1 + 1.8, B.g1 + 3.0, '¡Jajaja!'],
  [B.g2 + 0.05, B.g2 + 1.4, '¡Jajaja!'], [B.g2 + 1.4, B.g2 + 2.6, '¿Y eso para qué'], [B.g2 + 2.6, B.g2 + 4.1, 'sirve, genio?']);
CAPS.sort((a, b) => a[0] - b[0]);

const DRONE = k => { const e = smooth(k), sw = 3 * Math.sin(Math.PI * k) * (1 - k); camera.position.set(lerp(12, COC[0] - 0.2, e) + sw, lerp(13, 1.45, Math.pow(e, 1.1)), lerp(20, COC[1] + 6.6, e));
  camera.lookAt(lerp(6, COC[0] + 0.3, e), lerp(0.6, 1.15, e), lerp(-3, COC[1], e)); };
const droneFocus = () => { const l = smooth(at(NOW, 0, B.q1)); return [lerp(6, COC[0], l), 0, lerp(-3, COC[1], l)]; };
const wide = (a, b, env, dx = 0, d = 8.2) => shot(a, b, env, (k, t) => { const A = anch(t), z = A[1] + d - 0.8 * smooth(k); camera.position.set(A[0] + dx - 0.3 - 0.2 * smooth(k), 1.5 - 0.04 * smooth(k), z); camera.lookAt(A[0] - 0.3, 1.1, A[1]); },
  () => { const A = anch(NOW); return [A[0] - 0.3, 1.0, A[1]]; }, {start: 0.98, creep: 0.06}, 16);
const closeP = (a, b, env, p, dx = 0, d = 5.6) => shot(a, b, env, (k, t) => { const A = anch(t), x = A[0] + OFS[p][0], z = A[1] + OFS[p][1]; camera.position.set(x + dx, 1.35, z + d - 0.8 * smooth(k)); camera.lookAt(x, FIG(P[p].h) * 0.47, z); },
  () => { const A = anch(NOW); return [A[0] + OFS[p][0], 1.0, A[1] + OFS[p][1]]; }, {start: 1.0, creep: 0.14}, 10);
const macro = (a, b, env, oy = 1.05) => shot(a, b, env, (k, t) => { const A = anch(t); camera.position.set(A[0] + 0.85 - 0.2 * smooth(k), oy + 0.05, A[1] + 3.6 - 0.9 * smooth(k)); camera.lookAt(A[0] + 0.62, oy, A[1] + 1.1); },
  () => { const A = anch(NOW); return [A[0] + 0.62, 1.0, A[1] + 1.1]; }, {start: 0.97, creep: 0.12}, 8);

L.play({
  seconds: 38.2, fade: 0, captions: CAPS,
  shots: [
    shot(0, B.q1, 'amanecer', DRONE, droneFocus, {start: 0.97, creep: 0.03}, 40),
    closeP(B.q1, B.congelo, 'dia', 'ram', 0.4),
    macro(B.congelo, 6.25, 'dia', 1.15),
    shot(6.25, B.g1, 'dia', look([COC[0] - 0.6, 1.5, COC[1] + 5.0], [COC[0] + 0.6, 1.7, COC[1] + 3.2], [COC[0] + 0.8, 1.2, COC[1] - 0.6], [COC[0] + 1.9, 1.5, COC[1] - 1.6]), () => [COC[0] + 1.8, 1.0, COC[1] - 1.6], {start: 0.97, creep: 0.06}, 10),
    closeP(B.g1, B.burla, 'dia', 'hi', -0.5, 4.6),
    wide(B.burla, B.g2, 'dia'),
    closeP(B.g2, 14.3, 'dia', 'cu', 0.4, 4.8),
    closeP(14.3, B.viaje, 'dia', 'ram', -0.7, 4.4),
    shot(B.viaje, B.apagon, 'atardecer', k => arc([CAL[0] + 2.4, 0, CAL[1] - 0.4, 0.9], 9.0, -0.5 + 0.5 * smooth(k), 2.1), () => [AUTO_P[0], 0.6, AUTO_P[1]], {start: 0.95, creep: 0.05}, 22),
    shot(B.apagon, B.volver, 'noche', k => arc([CAL[0] + 2.0, 0, CAL[1] - 1.0, 1.5], 9.0, 0.45 - 0.7 * smooth(k), 2.4), () => [CAL[0] + 1.0, 0.8, CAL[1]], {start: 0.95, creep: 0.06}, 22),
    shot(B.volver, B.carne, 'dia', look([CAL[0] + 1.0, 1.6, CAL[1] + 9.5], [CAL[0] + 0.4, 1.45, CAL[1] + 7.6], [CAL[0] + 3.0, 1.0, CAL[1] - 0.6], [CAL[0] + 0.8, 1.05, CAL[1]]), () => [CAL[0] + 1.5, 0.8, CAL[1]], {start: 0.97, creep: 0.05}, 18),
    wide(B.carne, B.abrio, 'dia', 0.6),
    shot(B.abrio, B.fondo, 'nublado', look([COC[0] - 1.0, 1.5, COC[1] + 4.6], [COC[0] - 0.2, 1.4, COC[1] + 2.9], [COC[0] + 0.6, 1.25, COC[1] - 0.6], [COC[0] + 1.5, 1.35, COC[1] - 1.5]), () => [COC[0] + 1.2, 1.0, COC[1] - 1.0], {start: 1.0, creep: 0.1}, 10),
    macro(B.fondo, B.signif, 'nublado', 1.02),
    macro(B.signif, B.danada, 'nublado', 1.0),
    wide(B.danada, B.salvo, 'nublado', 0.3, 7.4),
    closeP(B.salvo, B.nadie, 'atardecer', 'ram', 0.3, 4.6),
    wide(B.nadie, B.lesson, 'atardecer', -0.4),
    shot(B.lesson, B.end, 'atardecer', look([COC[0] - 0.4, 1.5, COC[1] + 8.0], [COC[0] + 6, 12, COC[1] + 18], [COC[0] - 0.3, 1.1, COC[1]], [COC[0] + 6, 0.5, COC[1] - 6]), () => [COC[0], 0.8, COC[1]], {start: 0.95, creep: 0.04}, 34),
  ],
  world(t) {},
});
