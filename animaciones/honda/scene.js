// «Soichiro Honda» · 9:16. Voz: voz.wav · música y efectos: sfx.wav (sfx.py) · tiempos: tiempos.json.
// Leyenda contada como historia: Soichiro, rechazado en una gran fábrica, abre su taller, lo rechazan otra vez, estudia, y crea la moto más vendida de la historia.
// Gancho: dron de ~2.5 s que baja hasta Soichiro. Siempre hay alguien burlándose del protagonista hasta el triunfo.
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#a8c8ec', fog: '#eadcc8', fogDensity: 0.006, exposure: 1.15, focus: 6, blur: 5, bloom: [0.7, 0.55, 0.75], seed: 7070});
const {THREE, scene, camera, rnd, tex, add, INK, at, mix, smooth} = L;
camera.position.set(0, 8, 20);
const J = await (await fetch('/scene/tiempos.json')).json(), B = J.B;
const C = c => new THREE.Color(c), V = (x, y, z) => new THREE.Vector3(x, y, z);
const c01 = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k;
const loader = new THREE.TextureLoader();
const img = (f, rep) => new Promise(ok => loader.load('/scene/img/' + f, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } ok(t); }));

const ONE = ['anillos-piston','banco-trabajo','bandera-japon-antigua','barril-aceite','caja-herramientas','carta-rechazo','cartel-madera','cerca-bambu','cerezo','copa-trofeo','escritorio','farol-calle','farol-papel','joyas','libros','llave-inglesa','maletin','mapa-japon','motor-pequeno','pino-japones','piston'];
const T = Object.fromEntries(await Promise.all(ONE.map(async n => [n, await img(n + '.png')])));
const MV = ['auto-antiguo','bicicleta-motor','casa-japonesa','fabrica-grande','moto-pequena','oficina','taller-pequeno','taller-ruinas'];
const VIEWS = Object.fromEntries(await Promise.all(MV.map(async n => [n, await Promise.all(['000', '045', '090', '135', '180'].map(a => img(`${n}-${a}.png`)))])));
const TX = Object.fromEntries(await Promise.all(['suelo-tierra','suelo-calle','suelo-oficina','suelo-taller'].map(async n => [n, await img(n + '.jpg', [1, 1])])));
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

// ---------- el mundo: Japón de los años 30-50 ----------
const sky = add(new THREE.CylinderGeometry(70, 70, 140, 96, 1, true), new THREE.MeshBasicMaterial({map: PAN['cielo-dia'], side: THREE.BackSide, fog: false}), [0, 62, 0], [0, 0, 0], false);
const rep = (t, a, b) => { t = t.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(a, b); t.needsUpdate = true; return t; };
const plane = (tx, x0, x1, z0, z1, y, ra = 3) => { const m = add(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshLambertMaterial({map: rep(TX[tx], (x1 - x0) / ra, (z1 - z0) / ra)}), [(x0 + x1) / 2, y, (z0 + z1) / 2], [-Math.PI / 2, 0, 0], true); m.receiveShadow = true; return m; };
plane('suelo-tierra', -110, 110, -110, 110, 0, 6); plane('suelo-oficina', -15, -3, -6, 1, 0.01, 2.5); plane('suelo-taller', 4, 16, -6, 1, 0.012, 2.5); plane('suelo-calle', -14, 14, 1.2, 8, 0.011, 3);
const OFI_B = veh('oficina', -9, -8, 5.4, 0.1); veh('fabrica-grande', -21, -14, 9.5, 0.3); veh('casa-japonesa', 20, -7, 4.6, -0.4); veh('casa-japonesa', -24, 2, 4.4, 0.8);
const TAL_B = veh('taller-pequeno', 10, -8, 4.2, 0), RUI_B = veh('taller-ruinas', 10, -8, 4.2, 0);
const AUTO = veh('auto-antiguo', -5.0, 0.6, 1.3, 0.6);
const BIC = [0, 1, 2].map(i => veh('bicicleta-motor', 0, 0, 1.1, i % 2 ? -1.2 : 1.2)), MOTO = veh('moto-pequena', 0, 0, 1.2, -0.6);
[RUI_B, MOTO, ...BIC].forEach(s => { s.visible = false; });
spr('banco-trabajo', 7.8, -3.6, 0.95); spr('barril-aceite', 14.2, -3.4, 0.9); spr('caja-herramientas', 12.8, -3.0, 0.5); spr('llave-inglesa', 8.6, -2.9, 0.5); spr('escritorio', -12.6, -3.6, 1.2);
[[-7.4, 7.6], [8.6, 8.2], [-5, 12], [10, 6.8]].forEach(([x, z]) => spr('farol-papel', x, z, 1.4, {glow: true}));
spr('mapa-japon', -2.4, 8.2, 1.6); spr('bandera-japon-antigua', -14.5, -3.0, 2.4); spr('cartel-madera', 5.6, -1.5, 1.0);
[[-18, 6], [18, 3], [-22, -6], [22, -12], [3, -16], [-3, -15]].forEach(([x, z]) => spr('cerezo', x, z, 4.4 + rnd()));
for (let i = 0; i < 18; i++) spr('pino-japones', -40 + i * 4.6 + rnd() * 2, -28 - rnd() * 6, 5 + rnd() * 2.4, {flip: rnd() < 0.5});
for (let x = -14; x <= 14; x += 1.8) spr('cerca-bambu', x, 8.4, 0.8);
const FL = {carta: spr('carta-rechazo', 0, 0, 0.55, {mid: true}), joyas: spr('joyas', 0, 0, 0.5, {mid: true}), pist: spr('piston', 0, 0, 0.5, {mid: true}), anil: spr('anillos-piston', 0, 0, 0.4, {mid: true}), lib: spr('libros', 0, 0, 0.5, {mid: true}), mot: spr('motor-pequeno', 0, 0, 0.55, {mid: true})};
Object.values(FL).forEach(s => { s.visible = false; });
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
  so: mk({seed: 91, hair: '#1a120c', top: '#4a7a5a', topShade: '#325a40', face: 'smirk'}, 1.68),
  en: mk({seed: 73, hair: '#b8b8b8', top: '#2a2a3a', topShade: '#1a1a28', face: 'smirk'}, 1.8),
  m1: {...mk({seed: 61, hair: '#3a2416', top: '#c8402e', topShade: '#9a2e20', face: 'happy'}, 1.74), wrap: '#e8a030'},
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
const OFI = [-9.0, -2.4], TAL = [10.0, -2.4], CAL = [0.0, 2.4];
const anch = t => t < B.joyas ? OFI : t < B.calle ? TAL : CAL;
function story(t) {
  light();
  const A = anch(t), fAt = A[0], fz = A[1];
  TAL_B.visible = t < B.guerra; RUI_B.visible = t >= B.guerra; AUTO.visible = t < B.joyas + 0.01;
  BIC.forEach((s, i) => { s.visible = t >= 22.0; if (s.visible) { const o = [[-3.4, 1.3], [3.6, 1.1], [5.0, 2.0]][i]; s.position.set(fAt + o[0], 0, fz + o[1]); s.userData.yaw = i % 2 ? -1.2 : 1.2; } });
  MOTO.visible = t >= B.moto; if (MOTO.visible) { MOTO.position.set(CAL[0] + 2.7, 0, CAL[1] + 0.2); MOTO.position.y = 0.01 * Math.sin(t * 3); }
  // objetos flotantes (planos cercanos)
  const fl = (s, a, b, ox = 0.55, oy = 1.0) => { s.visible = t >= a && t < b; if (s.visible) { s.position.set(fAt + ox, oy + 0.04 * Math.sin(t * 3), fz + 1.1); s.material.rotation = 0.2 * Math.sin(t * 2); } };
  fl(FL.carta, B.rech, B.joyas - 0.2, 1.3, 1.1); fl(FL.joyas, B.joyas, B.taller); fl(FL.pist, B.compro, 13.6); fl(FL.anil, 12.4, 13.6, 1.1, 0.9); fl(FL.carta, B.carta, B.rieron, 1.3, 1.1); fl(FL.lib, B.estudia, B.mejoro); fl(FL.mot, B.motores, 22.54);
  MOTES.pts.visible = CUR.env !== 'nublado'; { const cf = camera.position.clone().add(camera.getWorldDirection(V(0, 0, 0)).multiplyScalar(5)); MOTES.upd(cf, t); }
  // ---- personas ----
  PP.forEach(hide);
  const triunfo = t >= B.calle, war = t >= B.guerra && t < B.motores;
  const lau = !triunfo && !war && t >= B.q1 && t >= 2.54;
  const bob = (ph = 0) => 12 * Math.abs(Math.sin(t * 9 + ph));
  const sf = t < B.q1 ? 'smirk' : t < B.rech ? 'smirk' : t < B.joyas ? 'down' : t < B.taller ? 'angry' : t < B.carta ? 'happy' : t < B.rieron ? 'shock' : t < B.estudia ? 'down' : t < B.mejoro ? 'angry' : t < B.guerra ? 'happy' : t < B.motores ? 'down' : t < B.calle ? 'smirk' : 'happy';
  put(P.so, fAt, fz);
  pose(P.so, {face: sf, tilt: triunfo ? 3 : -5, bob: triunfo ? 4 * Math.abs(Math.sin(t * 5)) : 0, blink: Math.sin(t * 2.3) > 0.97, reach: (t >= B.estudia && t < B.mejoro) ? [fAt + 0.55, 1.0, fz + 1.1] : undefined}, []);
  const enOn = (t >= B.pidio && t < B.joyas) || t >= B.compro;
  if (t >= B.q1) { const mm = triunfo ? 'happy' : war ? 'shock' : 'happy', moving = triunfo || lau;
    put(P.m1, fAt - 1.2, fz + 0.55); pose(P.m1, {face: mm, bob: moving ? bob(0) : 0, tilt: moving ? 7 : -3, reach: (lau) ? [fAt, 1.0, fz] : undefined}, ['panuelo']);
    put(P.m2, fAt + (enOn ? 2.45 : 1.15), fz + 0.5); pose(P.m2, {face: mm, bob: moving ? bob(1.3) : 0, tilt: moving ? -7 : 3, reach: (lau) ? [fAt, 1.0, fz] : undefined}, ['panuelo']); }
  if (enOn) { const ef = t < B.rech ? 'smirk' : t < B.joyas ? 'happy' : t < B.carta ? 'smirk' : t < B.rieron ? 'angry' : t < B.guerra ? 'happy' : t < B.calle ? 'shock' : 'shock'; const lg = (t >= B.rech && t < B.joyas) || (t >= B.rieron && t < B.guerra) || (t >= B.motores && t < B.calle);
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

const DRONE = k => { const e = smooth(k), sw = 4 * Math.sin(Math.PI * k) * (1 - k); camera.position.set(lerp(-1, OFI[0] - 0.3, e) + sw, lerp(12, 1.45, Math.pow(e, 1.1)), lerp(18, OFI[1] + 7.2, e)); const l = smooth(k);
  camera.lookAt(lerp(-6, OFI[0] + 0.4, l), lerp(1.0, 1.2, l), lerp(0, OFI[1], l)); };
const droneFocus = () => { const l = smooth(at(NOW, 0, B.q1)); return [lerp(-6, OFI[0], l), 0, lerp(0, OFI[1], l)]; };
const wide = (a, b, env, dx = 0) => shot(a, b, env, (k, t) => { const A = anch(t), z = A[1] + 7.6 - 0.8 * smooth(k); camera.position.set(A[0] + dx + 0.3 - 0.2 * smooth(k), 1.45 - 0.03 * smooth(k), z); camera.lookAt(A[0] + 0.5, 1.15, A[1]); },
  () => { const A = anch(NOW); return [A[0] + 0.5, 1.0, A[1]]; }, {start: 0.98, creep: 0.06}, 16);
const OFS = {so: [0, 0], en: [1.5, -0.4], m1: [-1.2, 0.55], m2: [1.15, 0.5]};
const closeP = (a, b, env, p, dx = 0, d = 6.4) => shot(a, b, env, (k, t) => { const A = anch(t), x = A[0] + OFS[p][0], z = A[1] + OFS[p][1]; camera.position.set(x + dx, 1.4, z + d - 0.7 * smooth(k)); camera.lookAt(x, FIG(P[p].h) * 0.47, z); },
  () => { const A = anch(NOW); return [A[0] + OFS[p][0], 1.0, A[1] + OFS[p][1]]; }, {start: 1.0, creep: 0.12}, 10);
const macro = (a, b, env) => shot(a, b, env, (k, t) => { const A = anch(t); camera.position.set(A[0] + 0.9 - 0.2 * smooth(k), 1.08, A[1] + 4.2 - 0.9 * smooth(k)); camera.lookAt(A[0] + 0.7, 1.05, A[1] + 1.1); },
  () => { const A = anch(NOW); return [A[0] + 0.7, 1.0, A[1] + 1.1]; }, {start: 0.97, creep: 0.1}, 8);

L.play({
  seconds: 33.8, fade: 0, captions: CAPS,
  shots: [
    shot(0, B.q1, 'amanecer', DRONE, droneFocus, {start: 0.97, creep: 0.03}, 40),
    wide(B.q1, B.pidio, 'amanecer'),
    wide(B.pidio, B.rech, 'dia', 0.6),
    closeP(B.rech, B.joyas, 'dia', 'en', -0.3),
    closeP(B.joyas, B.taller, 'dia', 'so'),
    shot(B.taller, B.compro, 'dia', k => arc([10, 0, -8, 1.4], 11.0, -0.35 + 0.5 * smooth(k), 1.7), () => [10, 0.6, -5], {start: 0.95, creep: 0.05}, 22),
    wide(B.compro, B.carta, 'dia', 0.8),
    macro(B.carta, B.rieron, 'nublado'),
    wide(B.rieron, B.estudia, 'nublado'),
    closeP(B.estudia, B.guerra, 'dia', 'so', 0.2),
    shot(B.guerra, B.motores, 'nublado', k => arc([10, 0, -8, 1.2], 10.0, 0.3 - 0.6 * smooth(k), 1.6), () => [10, 0.6, -5], {start: 0.95, creep: 0.05}, 22),
    macro(B.motores, B.calle, 'dia'),
    wide(B.calle, B.moto, 'dia', -0.4),
    shot(B.moto, B.q2, 'atardecer', k => arc([CAL[0] + 2.7, 0, CAL[1] + 0.2, 0.7], 5.6, 0.7 - 1.3 * smooth(k), 1.25), () => [CAL[0] + 2.7, 0.6, CAL[1] + 0.2], {start: 0.93, creep: 0.06}, 16),
    closeP(B.q2, B.rindio, 'dia', 'so'),
    wide(B.rindio, B.lesson, 'atardecer', -0.6),
    shot(B.lesson, B.end, 'atardecer', look([CAL[0] - 0.5, 1.45, CAL[1] + 7.6], [4, 11, CAL[1] + 17], [CAL[0] + 0.5, 1.1, CAL[1]], [0, 0.4, -6]), () => [CAL[0], 0.8, CAL[1]], {start: 0.95, creep: 0.04}, 34),
  ],
  world(t) {},
});
