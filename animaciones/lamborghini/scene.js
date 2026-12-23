// «Ferruccio Lamborghini» · 9:16. Voz: voz.wav · música y efectos: sfx.wav (sfx.py) · tiempos: tiempos.json.
// Leyenda contada como historia: Ferruccio, fabricante de tractores, se queja del embrague de su Ferrari; se burlan de él; funda su propia marca.
// Gancho: toma de dron de ~2 s que baja hasta Ferruccio. Siempre hay alguien burlándose del protagonista hasta el triunfo.
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#a8c8ec', fog: '#eadcc8', fogDensity: 0.006, exposure: 1.15, focus: 6, blur: 5, bloom: [0.7, 0.55, 0.75], seed: 6060});
const {THREE, scene, camera, rnd, tex, add, INK, at, mix, smooth} = L;
camera.position.set(0, 8, 20);
const J = await (await fetch('/scene/tiempos.json')).json(), B = J.B;
const C = c => new THREE.Color(c), V = (x, y, z) => new THREE.Vector3(x, y, z);
const c01 = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k;
const loader = new THREE.TextureLoader();
const img = (f, rep) => new Promise(ok => loader.load('/scene/img/' + f, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } ok(t); }));

const ONE = ['caja-motor','cerca-piedra','cipres','copa-trofeo','embrague','llave-inglesa','maletin','mesa-dibujo','olivo','planos','vina','bandera-meta','barril-aceite','caja-herramientas','cartel-madera','farol-calle','neumaticos'];
const T = Object.fromEntries(await Promise.all(ONE.map(async n => [n, await img(n + '.png')])));
const MV = ['deportivo-rojo','tractor','deportivo-amarillo','toro','taller','fabrica','casa-toscana'];
const VIEWS = Object.fromEntries(await Promise.all(MV.map(async n => [n, await Promise.all(['000', '045', '090', '135', '180'].map(a => img(`${n}-${a}.png`)))])));
const TX = Object.fromEntries(await Promise.all(['suelo-tierra','suelo-adoquin','suelo-asfalto','suelo-taller'].map(async n => [n, await img(n + '.jpg', [1, 1])])));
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
function veh(key, x, z, h, yaw, opts = {}) { const s = spr('cipres', x, z, h, opts); setMap(s, VIEWS[key][0]); s.userData.key = key; s.userData.yaw = yaw; MVS.push(s); return s; }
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

// ---------- el mundo: campo italiano, plaza, taller, casa ----------
const sky = add(new THREE.CylinderGeometry(70, 70, 140, 96, 1, true), new THREE.MeshBasicMaterial({map: PAN['cielo-dia'], side: THREE.BackSide, fog: false}), [0, 62, 0], [0, 0, 0], false);
const rep = (t, a, b) => { t = t.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(a, b); t.needsUpdate = true; return t; };
const plane = (tx, x0, x1, z0, z1, y, ra = 3) => { const m = add(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshLambertMaterial({map: rep(TX[tx], (x1 - x0) / ra, (z1 - z0) / ra)}), [(x0 + x1) / 2, y, (z0 + z1) / 2], [-Math.PI / 2, 0, 0], true); m.receiveShadow = true; return m; };
plane('suelo-tierra', -110, 110, -110, 110, 0, 6); plane('suelo-adoquin', -7, 8, -1, 9, 0.01, 2.5); plane('suelo-taller', -16, -8, -6, 0.5, 0.012, 2.5); plane('suelo-asfalto', -60, 60, 9.4, 13, 0.008, 4);
veh('taller', -12, -8, 5.0, 0.2); veh('casa-toscana', 10, -7, 5.4, -0.3); const FAB = veh('fabrica', 0, -27, 9.5, 0);
veh('tractor', 7.6, 3.8, 1.9, -1.2); veh('tractor', -15.5, 1.5, 1.9, 0.9);
const RED = veh('deportivo-rojo', -2.4, 2.4, 1.2, 0.6), YEL = veh('deportivo-amarillo', 2.4, 2.4, 1.15, -0.5), BULL = veh('toro', 5.6, 2.2, 1.5, -0.7);
spr('barril-aceite', -16.4, -1.6, 0.9); spr('neumaticos', -9.0, -1.2, 0.7); spr('caja-herramientas', -14.3, 0.2, 0.55); spr('llave-inglesa', -8.9, 0.1, 0.5);
const MESA = spr('mesa-dibujo', -10.2, -3.6, 1.2), PLAN = spr('planos', -10.2, -3.5, 0.55, {mid: true, y: 1.15}), CAJA = spr('caja-motor', -14.0, -3.4, 0.9);
const EMB = spr('embrague', 0, 0, 0.6, {mid: true}); EMB.visible = false; const COPA = spr('copa-trofeo', 4.2, 4.6, 0.8), BAND = spr('bandera-meta', -3.4, 3.2, 2.0);
[COPA, BAND, FAB, YEL, BULL].forEach(s => { s.visible = false; });
[[-7.4, 7.6], [8.6, 8.2], [-5, 12], [10, 6.8]].forEach(([x, z]) => spr('farol-calle', x, z, 2.6, {glow: true}));
for (let i = 0; i < 20; i++) spr('cipres', -42 + i * 4.4 + rnd() * 1.5, -16 - rnd() * 3, 6 + rnd() * 2, {flip: rnd() < 0.5});
for (let i = 0; i < 14; i++) spr('olivo', -40 + i * 6 + rnd() * 2, -32 - rnd() * 8, 4.5 + rnd() * 1.8, {flip: rnd() < 0.5});
[[-20, 5], [20, 2], [-21, -6], [19, -12]].forEach(([x, z]) => spr('olivo', x, z, 4 + rnd()));
for (let i = 0; i < 12; i++) { spr('vina', 14 + i * 1.8, -14 - (i % 2) * 0.4, 1.6); spr('vina', -26 - i * 1.8, -15 - (i % 2) * 0.4, 1.6); }
for (let x = -7; x <= 8; x += 1.9) spr('cerca-piedra', x, -1.1, 0.7);
const MOTES = (() => { const g = new THREE.BufferGeometry(), n = 200, p = new Float32Array(n * 3), seed = Array.from({length: n}, () => [rnd(), rnd(), rnd()]); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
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
  fe: mk({seed: 81, hair: '#1a120c', top: '#2f5fa0', topShade: '#1f4478', face: 'smirk'}, 1.72),
  en: mk({seed: 71, hair: '#c4c4c4', top: '#8a1c1c', topShade: '#5e1212', face: 'smirk'}, 1.8),
  m1: {...mk({seed: 61, hair: '#3a2416', top: '#c8742a', topShade: '#9a5018', face: 'happy'}, 1.74), wrap: '#e8a030'},
  m2: {...mk({seed: 63, hair: '#1a1a1a', top: '#8a5ac0', topShade: '#6a3a9a', face: 'happy'}, 1.66), wrap: '#3a9a6a'},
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
const PLZ = [-0.6, 4.2], TAL = [-12.0, -2.4];
function story(t) {
  light();
  const A = (t >= B.taller && t < B.auto) ? TAL : PLZ, plaza = A === PLZ;
  // vehículos
  RED.visible = t < B.auto + 0.01 ? true : true; YEL.visible = t >= B.auto; BULL.visible = t >= B.miura; COPA.visible = BAND.visible = t >= B.miura; FAB.visible = t >= B.miura;
  RED.position.y = (t > 5.72 && t < 7.5) ? 0.02 * Math.sin(t * 45) : 0;
  // embrague flotante (plano macro)
  const emb = t >= B.desc && t < B.reian; EMB.visible = emb; if (emb) { EMB.position.set(TAL[0] + 0.55, 1.0 + 0.04 * Math.sin(t * 3), TAL[1] + 1.1); EMB.material.rotation = 0.25 * Math.sin(t * 2); setH(EMB, 0.55 + 0.03 * Math.sin(t * 5)); }
  MOTES.pts.visible = CUR.env !== 'nublado'; { const cf = camera.position.clone().add(camera.getWorldDirection(V(0, 0, 0)).multiplyScalar(5)); MOTES.upd(cf, t); }
  // ---- personas ----
  PP.forEach(hide);
  const triunfo = t >= B.miura, shock = (t >= B.reian && t < B.decidio) || (t >= B.auto && t < B.miura);
  const lau = (t >= 2.4 && t < 5.5) || (t >= B.cita && t < B.calla) || (t >= B.taller && t < B.reian) || (t >= B.decidio && t < B.auto) || (t >= B.rio && t < B.cita);
  const bob = (ph = 0) => 12 * Math.abs(Math.sin(t * 9 + ph));
  const fAt = A[0], fz = A[1];
  put(P.fe, fAt, fz);
  pose(P.fe, {face: triunfo ? 'happy' : (t >= B.desc && t < B.reian) ? 'shock' : (t >= B.decidio && t < B.auto) ? 'smirk' : t < 2.4 ? 'smirk' : (t >= B.cita || t >= 5.72 && t < B.enzo) ? 'angry' : 'down',
    tilt: triunfo ? 3 : -5, bob: triunfo ? 4 * Math.abs(Math.sin(t * 5)) : (t >= B.decidio && t < B.auto) ? 3 * Math.abs(Math.sin(t * 6)) : 0, blink: Math.sin(t * 2.3) > 0.97, reach: (t >= B.desc && t < B.reian) ? [TAL[0] + 0.55, 1.0, TAL[1] + 1.1] : undefined}, []);
  // vecinos: se burlan de Ferruccio (y al final lo aplauden)
  const showM = t >= 2.4 && !(t >= 5.5 && t < B.enzo) && !(t >= B.calla && t < B.taller);
  if (showM) { const mm = triunfo ? 'happy' : shock ? 'shock' : 'happy', moving = triunfo || (lau && !shock);
    put(P.m1, fAt - 1.2, fz + 0.55); pose(P.m1, {face: mm, bob: moving ? bob(0) : 0, tilt: moving ? 7 : -3, reach: (lau && !shock && !triunfo) ? [fAt, 1.0, fz] : undefined}, ['panuelo']);
    put(P.m2, fAt + (t >= B.enzo && plaza ? 2.4 : 1.15), fz + 0.5); pose(P.m2, {face: mm, bob: moving ? bob(1.3) : 0, tilt: moving ? -7 : 3, reach: (lau && !shock && !triunfo) ? [fAt, 1.0, fz] : undefined}, ['panuelo']); }
  // Enzo Ferrari
  if (t >= B.enzo && plaza) { const ef = t >= B.ignoro && t < B.miura ? 'angry' : t >= B.miura || t >= B.auto ? 'shock' : t >= B.rio ? 'happy' : 'smirk'; const lg = t >= B.rio && t < B.calla;
    put(P.en, fAt + 1.5, fz - 0.4); pose(P.en, {face: ef, bob: lg ? bob(0.6) : 0, tilt: lg ? 6 : 0, reach: lg ? [fAt, 1.0, fz] : undefined}, []); }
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

const DRONE = k => { const e = smooth(k), sw = 4 * Math.sin(Math.PI * k) * (1 - k); camera.position.set(lerp(8, -0.9, e) + sw, lerp(12, 1.45, Math.pow(e, 1.1)), lerp(18, 10.6, e)); const l = smooth(k);
  camera.lookAt(lerp(0, -0.4, l), lerp(1.0, 1.2, l), lerp(0, PLZ[1], l)); };
const droneFocus = () => { const l = smooth(at(NOW, 0, 2.4)); return [lerp(0, PLZ[0], l), 0, lerp(0, PLZ[1], l)]; };
const fe = () => [P.fe.m.position.x, 1.0, P.fe.m.position.z];
const wide = (a, b, env, dx = 0) => shot(a, b, env, look([PLZ[0] + dx, 1.45, 10.4], [PLZ[0] + dx * 0.4, 1.42, 9.6], [PLZ[0] + 0.5, 1.15, PLZ[1]]), () => [PLZ[0] + 0.5, 1.0, PLZ[1]], {start: 0.98, creep: 0.06}, 16);
const tallerW = (a, b, env) => shot(a, b, env, look([TAL[0] + 0.3, 1.45, TAL[1] + 7.6], [TAL[0] + 0.2, 1.42, TAL[1] + 6.8], [TAL[0], 1.15, TAL[1]]), () => [TAL[0], 1.0, TAL[1]], {start: 0.98, creep: 0.06}, 16);

L.play({
  seconds: 41.3, fade: 0, captions: CAPS,
  shots: [
    shot(0, 2.4, 'amanecer', DRONE, droneFocus, {start: 0.97, creep: 0.03}, 40),
    wide(2.4, 5.5, 'amanecer'),
    // el embrague se rompe: primer plano del deportivo con Ferruccio delante
    shot(5.5, B.enzo, 'dia', look([-4.2, 1.2, 7.4], [-3.4, 1.15, 6.6], [-2.4, 0.9, 2.4]), () => [-2.0, 0.8, 3.4], {start: 0.96, creep: 0.06}, 14),
    wide(B.enzo, B.cita, 'dia', 0.8),
    // Enzo se ríe en su cara
    shot(B.cita, B.pueblo, 'dia', look([1.1, 1.5, 8.0], [1.3, 1.5, 7.4], [PLZ[0] + 1.5, 1.35, PLZ[1] - 0.4]), () => [PLZ[0] + 1.5, 1.0, PLZ[1] - 0.4], {start: 0.98, creep: 0.1}, 12),
    shot(B.pueblo, B.calla, 'nublado', look([-4.5, 1.3, 10.0], [2.5, 1.3, 10.0], [0, 1.15, PLZ[1]], [0.4, 1.15, PLZ[1]]), () => [0, 1.0, PLZ[1]], {start: 0.96, creep: 0.04}, 20),
    shot(B.calla, B.taller, 'nublado', look([-0.6, 1.42, 7.0], [-0.6, 1.4, 6.3], [PLZ[0], 1.32, PLZ[1]]), () => faceOf(P.fe), {start: 1.0, creep: 0.12}, 10),
    // al taller (órbita alrededor del edificio)
    shot(B.taller, B.desc, 'nublado', k => arc([-12, 0, -8, 1.4], 11.0, -0.35 + 0.5 * smooth(k), 1.7), () => [-12, 0.6, -5], {start: 0.95, creep: 0.05}, 22),
    // el embrague es la misma pieza que la de sus tractores
    shot(B.desc, B.reian, 'dia', look([TAL[0] + 0.9, 1.08, TAL[1] + 4.1], [TAL[0] + 0.7, 1.04, TAL[1] + 3.2], [TAL[0] + 0.55, 1.0, TAL[1] + 1.1]), () => [TAL[0] + 0.55, 1.0, TAL[1] + 1.1], {start: 0.97, creep: 0.1}, 8),
    tallerW(B.reian, B.decidio, 'dia'),
    // construye su propio deportivo, le dicen que está loco
    shot(B.decidio, B.auto, 'dia', k => arc([-12, 0, -8, 1.4], 10.0, 0.25 - 0.6 * smooth(k), 1.6), () => [-12, 0.6, -5], {start: 0.95, creep: 0.05}, 22),
    // presenta su primer auto (órbita alrededor del auto)
    shot(B.auto, B.ignoro, 'dia', k => arc([2.4, 0, 2.4, 0.7], 5.2, 0.6 - 1.2 * smooth(k), 1.2), () => [2.4, 0.6, 2.4], {start: 0.93, creep: 0.06}, 16),
    // Ferrari lo ignora
    shot(B.ignoro, B.miura, 'nublado', look([PLZ[0] + 1.4, 1.5, 7.4], [PLZ[0] + 1.6, 1.5, 6.9], [PLZ[0] + 1.5, 1.3, PLZ[1] - 0.4]), () => [PLZ[0] + 1.5, 1.0, PLZ[1] - 0.4], {start: 0.98, creep: 0.08}, 12),
    // llega el Miura y el mundo lo aplaude
    shot(B.miura, B.q2, 'atardecer', k => arc([3.0, 0, 2.4, 0.7], 6.4, -0.3 + 1.0 * smooth(k), 1.35), () => [3.0, 0.6, 2.4], {start: 0.93, creep: 0.06}, 18),
    shot(B.q2, B.porque, 'dia', look([-0.6, 1.42, 7.0], [-0.6, 1.4, 6.3], [PLZ[0], 1.32, PLZ[1]]), () => faceOf(P.fe), {start: 1.0, creep: 0.12}, 10),
    wide(B.porque, B.lesson, 'atardecer', -0.8),
    shot(B.lesson, B.end, 'atardecer', look([-0.9, 1.45, 10.4], [4, 11, 20], [PLZ[0] + 0.5, 1.1, PLZ[1]], [0, 0.4, -4]), () => [PLZ[0], 0.8, PLZ[1]], {start: 0.95, creep: 0.04}, 34),
  ],
  world(t) {},
});
