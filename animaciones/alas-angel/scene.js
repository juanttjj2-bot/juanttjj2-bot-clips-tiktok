// «Si te salieran alas…» · piloto 15 s, formato «¿y si…?» · 9:16.
// Voz: voz.wav · música y efectos: sfx.wav (sfx.py) · palabras: tiempos.json (tiempos.py).
// Mundo 3D con recortes ilustrados (Gemini); encima, capa 2D: subtítulos karaoke arriba, paneles de rayos X, etiquetas y barras.
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#9cc8f0', fog: '#cfe2f2', fogDensity: 0.006, exposure: 1.05, focus: 5, blur: 4, bloom: [0.3, 0.4, 0.97], seed: 4242});
const {THREE, scene, camera, rnd, tex, add, at, mix, smooth} = L;
camera.position.set(0, 8, 20);
const J = await (await fetch('/scene/tiempos.json')).json(), B = J.B, WD = J.words;
const W = 1080, H = 1920, V = (x, y, z) => new THREE.Vector3(x, y, z), C = c => new THREE.Color(c);
const c01 = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k;
for (const [n, f] of [['Mont', 'Montserrat.ttf'], ['JB', 'JetBrainsMono.ttf']]) { const ff = new FontFace(n, `url(/scene/fonts/${f})`, {weight: '100 900'}); await ff.load(); document.fonts.add(ff); }

const loader = new THREE.TextureLoader();
const img = (f, rep) => new Promise(ok => loader.load('/scene/img/' + f, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } ok(t); }));
const ONE = ['chico-frente', 'chico-alas-pequenas-frente', 'chico-alas-gigantes-frente', 'chico-pecho-musculoso-frente', 'chico-despegando-frente', 'chico-volando-espalda', 'chico-angel-final',
  'nube-1', 'nube-2', 'nube-3', 'paloma-volando-lado', 'pluma'];
const T = Object.fromEntries(await Promise.all(ONE.map(async n => [n, await img(n + '.png')])));
const PNL = Object.fromEntries(await Promise.all(['rayosx-normal', 'rayosx-pecho-ave', 'hueso-macizo-corte', 'hueso-hueco-corte'].map(async n => [n, (await img(n + '.jpg')).image])));
const VIEWS = Object.fromEntries(await Promise.all(['colina', 'arbol', 'pueblo'].map(async n => [n, await Promise.all(['000', '045', '090', '135', '180'].map(a => img(`${n}-${a}.png`)))])));
const SKY = {dia: await img('cielo-dia.jpg'), atardecer: await img('cielo-atardecer.jpg')};
for (const k in SKY) { SKY[k].wrapS = THREE.MirroredRepeatWrapping; SKY[k].repeat.set(6, 1); }

// ---------- recortes ----------
const SPR = [];
function spr(key, x, z, h, opts = {}) {
  const t = T[key] || VIEWS[key][0], m = new THREE.SpriteMaterial({map: t, alphaTest: opts.at ?? 0.5, fog: opts.fog ?? true});
  const s = new THREE.Sprite(m); s.center.set(0.5, opts.mid ? 0.5 : 0); s.userData.ar = t.image.width / t.image.height; s.userData.h = h; s.userData.flip = opts.flip ? -1 : 1;
  s.scale.set(h * s.userData.ar * s.userData.flip, h, 1); s.position.set(x, opts.y ?? 0, z); s.layers.set(L.AIR); scene.add(s);
  m.userData.base = C(opts.tint || '#ffffff'); m.userData.glow = !!opts.glow; SPR.push(m); return s;
}
function setH(s, h) { s.userData.h = h; s.scale.set(h * s.userData.ar * s.userData.flip, h, 1); }
function setMap(s, t) { if (s.material.map === t) return; s.material.map = t; s.userData.ar = t.image.width / t.image.height; setH(s, s.userData.h); }
const MVS = [];
function veh(key, x, z, h, yaw, opts = {}) { const s = spr(key, x, z, h, opts); s.userData.key = key; s.userData.yaw = yaw; MVS.push(s); return s; }
const vR = new THREE.Vector3();
function views() { camera.updateMatrixWorld(); vR.setFromMatrixColumn(camera.matrixWorld, 0); vR.y = 0; vR.normalize();
  for (const s of MVS) { const fx = Math.sin(s.userData.yaw), fz = Math.cos(s.userData.yaw), cx = camera.position.x - s.position.x, cz = camera.position.z - s.position.z, cl = Math.hypot(cx, cz) || 1;
    const a = Math.atan2(fx * vR.x + fz * vR.z, (fx * cx + fz * cz) / cl), k = Math.min(4, Math.round(Math.abs(a) / (Math.PI / 4))), t = VIEWS[s.userData.key][k];
    s.material.map = t; s.userData.ar = t.image.width / t.image.height; s.userData.flip = a < 0 ? -1 : 1; setH(s, s.userData.h); } }

// ---------- el mundo: una colina verde sobre un pueblo ----------
const sky = add(new THREE.CylinderGeometry(90, 90, 150, 96, 1, true), new THREE.MeshBasicMaterial({map: SKY.dia, side: THREE.BackSide, fog: false}), [0, 60, 0], [0, 0, 0], false);
const grass = await img('cesped-textura.jpg', [60, 60]);
const ground = add(new THREE.PlaneGeometry(360, 360), new THREE.MeshLambertMaterial({map: grass}), [0, 0, 0], [-Math.PI / 2, 0, 0], true); ground.receiveShadow = true;
const blobT = tex(256, 256, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(20,30,10,0.55)'); r.addColorStop(1, 'rgba(20,30,10,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const blob = add(new THREE.PlaneGeometry(1.6, 0.7), new THREE.MeshBasicMaterial({map: blobT, transparent: true, depthWrite: false}), [0, 0.02, 0.05], [-Math.PI / 2, 0, 0], false);
const ring = (n, r0, r1, key, h0, h1) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + rnd() * 0.4, r = lerp(r0, r1, rnd()); if (Math.abs(Math.sin(a) * r) < 7 && Math.cos(a) * r > 0 && r < 26) continue; veh(key, Math.sin(a) * r, Math.cos(a) * r, lerp(h0, h1, rnd()), rnd() * 6.28, {flip: rnd() < 0.5}); } };
ring(9, 16, 30, 'colina', 4, 8); ring(10, 34, 52, 'colina', 8, 14); ring(14, 7, 24, 'arbol', 3.2, 5.0);
veh('colina', 0.6, -6.5, 3.2, 0.2);
[[-12, -30, 5.2, 0.4], [15, -36, 6, -0.5], [2, -50, 6.5, 0], [-30, 10, 6, 1.6], [26, 22, 5.5, -2.2]].forEach(([x, z, h, y]) => veh('pueblo', x, z, h, y));
const CLOUD = [];
for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = 55 + rnd() * 20; CLOUD.push(spr(['nube-1', 'nube-2', 'nube-3'][i % 3], Math.sin(a) * r, Math.cos(a) * r, 10 + rnd() * 8, {y: 14 + rnd() * 18, fog: false, at: 0.3, flip: rnd() < 0.5})); }

// el protagonista y lo que vuela
const CH = {frente: ['chico-frente', 1.8], peq: ['chico-alas-pequenas-frente', 1.8], gig: ['chico-alas-gigantes-frente', 1.88], mus: ['chico-pecho-musculoso-frente', 1.88],
  desp: ['chico-despegando-frente', 1.9], esp: ['chico-volando-espalda', 2.25], angel: ['chico-angel-final', 1.92]};
const HERO = spr('chico-frente', 0, 0, 1.8);
const PALOMA = spr('paloma-volando-lado', 0, 0, 0.62, {mid: true, tint: '#e8e8e8'}); PALOMA.visible = false;
const PLUMAS = Array.from({length: 12}, (_, i) => { const s = spr('pluma', 0, 0, 0.18 + rnd() * 0.1, {mid: true, at: 0.3}); s.userData.seed = [rnd(), rnd(), rnd()]; s.visible = false; return s; });
const MOTES = (() => { const puff = tex(64, 64, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
  const g = new THREE.BufferGeometry(), n = 160, p = new Float32Array(n * 3), sd = Array.from({length: n}, () => [rnd(), rnd(), rnd()]); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({color: '#fff3c0', size: 0.05, transparent: true, opacity: 0.8, depthWrite: false, map: puff, toneMapped: false, blending: THREE.AdditiveBlending}));
  pts.layers.set(L.AIR); pts.frustumCulled = false; scene.add(pts);
  return (c, t) => { for (let i = 0; i < n; i++) { const [a, b, cc] = sd[i], u = ((cc * 8 + t * 0.3) % 8 + 8) % 8; p[i * 3] = c.x + (a - 0.5) * 10 + Math.sin(t * 0.7 + i) * 0.3; p[i * 3 + 2] = c.z + (b - 0.5) * 10; p[i * 3 + 1] = c.y - 2 + u; } g.attributes.position.needsUpdate = true; }; })();

// ---------- luz ----------
const hemi = new THREE.HemisphereLight('#fff6e6', '#6a8a44', 1.1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d0', 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 160; [sun.shadow.camera.left, sun.shadow.camera.right, sun.shadow.camera.top, sun.shadow.camera.bottom] = [-30, 30, 30, -30]; scene.add(sun, sun.target);
const ENV = {
  dia: {sky: 'dia', sun: '#fff2d8', si: 2.8, dir: [0.5, 0.8, 0.6], hs: '#f0f6ff', hg: '#6a8a4a', hi: 1.15, fog: '#d4e6f4', fd: 0.006, tint: '#ffffff', bg: '#a9d0f2'},
  atardecer: {sky: 'atardecer', sun: '#ffb070', si: 2.6, dir: [-0.6, 0.35, 0.7], hs: '#ffd8b0', hg: '#7a6a30', hi: 1.1, fog: '#f2c49c', fd: 0.007, tint: '#ffe6cc', bg: '#f6c08a'},
};
let ENVK = 'dia';
const tintC = new THREE.Color();
function light() { const e = ENV[ENVK]; sky.material.map = SKY[e.sky]; scene.background.set(e.bg); sky.position.set(camera.position.x, 60, camera.position.z);
  sun.color.set(e.sun); sun.intensity = e.si; sun.target.position.set(0, 0, 0); sun.position.copy(V(...e.dir).normalize().multiplyScalar(70));
  hemi.color.set(e.hs); hemi.groundColor.set(e.hg); hemi.intensity = e.hi; scene.fog.color.set(e.fog); scene.fog.density = e.fd; tintC.set(e.tint);
  SPR.forEach(m => { m.color.copy(m.userData.base); if (!m.userData.glow) m.color.multiply(tintC); }); }

// ---------- el desenfoque y el trazo también ven los recortes (igual que en los episodios anteriores) ----------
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
const heroY = t => t < B.y ? 0 : t < B.un ? lerp(0.15, 1.5, smooth(at(t, B.y, B.un))) : 1.5 + 0.9 * smooth(at(t, B.un, B.end)) + 0.06 * Math.sin(t * 4);
const heroC = t => V(0, heroY(t) + 1.0, 0);
function story(t) {
  light();
  const k = t < B.alas ? 'frente' : t < B.alas2 ? 'peq' : t < B.asi1 ? 'gig' : t < B.y ? 'mus' : t < B.un ? 'esp' : t < B.angel ? 'desp' : 'angel';
  const [key, h] = CH[k]; setMap(HERO, T[key]); setH(HERO, h * (1 + 0.006 * Math.sin(t * 2.2)));
  HERO.position.set(0, heroY(t), 0);
  HERO.material.userData.base.set(t >= B.angel ? '#f4ead6' : '#e4e4e4'); HERO.material.userData.glow = t >= B.angel;
  const hy = heroY(t); blob.scale.setScalar(Math.max(0.2, 1 - hy * 0.35)); blob.material.opacity = Math.max(0, 1 - hy * 0.5);
  // la paloma cruza delante en «como un pájaro»
  const pk = at(t, B.como - 0.15, B.pero - 0.2); PALOMA.visible = pk > 0 && pk < 1;
  if (PALOMA.visible) PALOMA.position.set(lerp(-2.2, 2.4, pk), 2.5 + 0.2 * Math.sin(pk * 9), 1.9);
  // plumas: brotan con las alas y caen al final
  PLUMAS.forEach((s, i) => { const [a, b, c] = s.userData.seed;
    const burst = at(t, B.alas, B.alas + 1.8), fall = at(t, B.y + b * 1.2, B.end + 0.6);
    if (burst > 0 && burst < 1) { s.visible = true; s.position.set((a - 0.5) * 2.6 * burst, 1.4 + b * 0.8 + 0.6 * burst - 1.2 * burst * burst, 0.3 + c * 0.6); s.material.rotation = (a - 0.5) * 6 * burst; }
    else if (t >= B.y && fall < 1) { s.visible = true; s.position.set((a - 0.5) * 3.2 + 0.3 * Math.sin(t * 2 + i), heroY(t) + 2.6 - 2.8 * fall, 0.4 + c * 0.8); s.material.rotation = Math.sin(t * 2.5 + i) * 0.8; }
    else s.visible = false; });
  CLOUD.forEach((s, i) => { s.position.x += 0; s.material.rotation = 0; });
  MOTES(camera.position.clone().add(camera.getWorldDirection(V(0, 0, 0)).multiplyScalar(4)), t);
  views();
}

// ---------- cámara ----------
const shot = (from, to, env, cam, zoom = {start: 0.97, creep: 0.05}, fade) => ({from, to, zoom, fade, focusOn: t => { const c = heroC(t); return [c.x, c.y, c.z]; },
  camera(t, k) { ENVK = env; cam(k, t); story(t); }});
const put = (p, l) => { camera.position.set(...p); camera.lookAt(...l); };
const A_END = 5.25, S3 = 5.25, S4 = B.pero - 0.2, S5 = B.y - 0.12, S6 = B.un - 0.08;
// 1) dron corto que baja hasta él, se queda con él y se aleja para enseñar las alas de 7 metros
const DRON = (k, t) => {
  const d = smooth(at(t, 0, 2.3)), back = smooth(at(t, B.alas2 - 0.15, B.metros + 0.35));
  const sw = 3 * Math.sin(Math.PI * d) * (1 - d);
  const p = [lerp(-4, 0.25, d) + sw + lerp(0, -0.2, back), lerp(17, 1.55, Math.pow(d, 1.15)) + 0.4 * back, lerp(24, 5.0, d) + 4.3 * back + 0.25 * at(t, 2.3, B.alas2)];
  const l = [0, lerp(0, 1.2, d) + 0.25 * back, lerp(-5, 0, d)];
  put(p, l); };
// 2) travelling lateral sobre el pecho (rayos X)
const LAT = (k, t) => { const e = smooth(k); put([lerp(-0.9, 0.9, e), 1.5, lerp(4.3, 3.8, e)], [lerp(-0.15, 0.15, e), 1.32, 0]); };
// 3) grúa baja que sube (huesos)
const GRUA = (k, t) => { const e = smooth(k); put([lerp(0.6, 0.2, e), lerp(0.55, 1.65, e), lerp(4.9, 4.2, e)], [0, lerp(1.0, 1.35, e), 0]); };
// 4) desde atrás y abajo: despega hacia el atardecer
const ESP = (k, t) => { const e = smooth(k), c = heroC(t); put([0.7 - 0.3 * e, lerp(0.7, 1.9, e), -4.6 + 0.5 * e], [c.x, c.y + 0.3, c.z]); };
// 5) de frente, la cámara sube con él: el ángel
const ANG = (k, t) => { const e = smooth(k), c = heroC(t); put([0.15 * e, c.y + lerp(-0.4, 0.1, e), lerp(6.2, 5.0, e)], [c.x, c.y + 0.05, c.z]); };

// ---------- capa 2D: subtítulos karaoke, paneles, etiquetas, barra y regla ----------
const g = window.FRAME.getContext('2d');
const outBack = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const show = (t, a, b, i = 0.22, o = 0.18) => t < a || t > b ? 0 : Math.min(c01((t - a) / i), c01((b - t) / o));
const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
function tag(x, y, title, sub, col, k, big = 1) {
  if (k <= 0) return; const s = (0.6 + 0.4 * outBack(c01(k))) * big; g.save(); g.globalAlpha = c01(k * 1.6); g.translate(x, y); g.scale(s, s);
  g.font = '800 34px JB'; const w1 = g.measureText(title).width; g.font = '500 23px JB'; const w2 = sub ? g.measureText(sub).width : 0;
  const w = Math.max(w1, w2) + 44, h = sub ? 94 : 62; rr(-w / 2, -h / 2, w, h, 10); g.fillStyle = 'rgba(10,14,24,0.9)'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = col; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.font = '800 34px JB'; g.fillText(title, 0, sub ? -17 : 1);
  if (sub) { g.fillStyle = '#dfe6f0'; g.font = '500 23px JB'; g.fillText(sub, 0, 22); } g.restore(); }
function panel(a, b, mixk, head, k) {
  if (k <= 0) return; const w = 660, h = 660, x = (W - w) / 2, y = 700 + 60 * (1 - outBack(c01(k))); g.save(); g.globalAlpha = c01(k * 1.5);
  g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 30; rr(x, y, w, h, 18); g.fillStyle = '#0b1630'; g.fill(); g.shadowColor = 'transparent';
  g.save(); rr(x, y, w, h, 18); g.clip(); g.drawImage(PNL[a], x, y, w, h); if (b && mixk > 0) { g.globalAlpha *= mixk; g.drawImage(PNL[b], x, y, w, h); } g.restore();
  rr(x, y, w, h, 18); g.lineWidth = 5; g.strokeStyle = '#7fdcff'; g.stroke();
  g.fillStyle = '#7fdcff'; g.font = '700 24px JB'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('● ' + head, x + 22, y + 30); g.restore(); }
function bar(t, k, val, col) {
  if (k <= 0) return; const x = 70, y = 1600 + 40 * (1 - c01(k)), w = 560, h = 104; g.save(); g.globalAlpha = c01(k * 1.5);
  rr(x, y, w, h, 12); g.fillStyle = 'rgba(10,14,24,0.88)'; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,0.25)'; g.stroke();
  g.font = '700 26px JB'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#dfe6f0'; g.fillText('TU PESO', x + 22, y + 30);
  g.textAlign = 'right'; g.fillStyle = col; g.fillText(val.toFixed(0) + ' kg', x + w - 22, y + 30);
  rr(x + 22, y + 60, w - 44, 22, 11); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fill(); rr(x + 22, y + 60, (w - 44) * val / 100, 22, 11); g.fillStyle = col; g.fill(); g.restore(); }
function check(x, y, k) { if (k <= 0) return; const s = outBack(c01(k)); g.save(); g.globalAlpha = c01(k * 2); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fillStyle = '#7CFC6A'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#0c3a10'; g.stroke();
  g.beginPath(); g.moveTo(-20, 2); g.lineTo(-5, 18); g.lineTo(22, -16); g.lineWidth = 11; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#0c3a10'; g.stroke(); g.restore(); }
const proj = v => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
function ruler(t, k) {
  if (k <= 0) return; const hw = HERO.scale.x / 2 * 0.97, yy = HERO.position.y + HERO.scale.y * 0.86;
  const [ax, ay] = proj(V(-hw, yy, 0)), [bx, by] = proj(V(hw, yy, 0)), cx = (ax + bx) / 2, cy = (ay + by) / 2 - 70, grow = smooth(c01(k * 1.4));
  const lx = cx - (cx - ax) * grow, rx = cx + (bx - cx) * grow; g.save(); g.globalAlpha = c01(k * 2); g.strokeStyle = '#FFD23F'; g.lineWidth = 6; g.lineCap = 'round';
  g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 8; g.beginPath(); g.moveTo(lx, cy); g.lineTo(rx, cy); g.moveTo(lx, cy - 22); g.lineTo(lx, cy + 22); g.moveTo(rx, cy - 22); g.lineTo(rx, cy + 22); g.stroke(); g.restore();
  tag(cx, cy - 64, '7 METROS', 'de punta a punta', '#FFD23F', k); }
// subtítulos: palabras dichas en blanco (o en su color), las que faltan en gris; la recién dicha da un saltito
function captions(t) {
  const caps = J.caps; let ci = -1; for (let i = 0; i < caps.length; i++) if (t >= WD[caps[i][0]][1] - 0.06) ci = i; if (ci < 0) return;
  const ws = caps[ci].map(i => WD[i]); let fs = 70; g.font = `900 ${fs}px Mont`; let sp = g.measureText(' ').width * 1.15;
  let tw = ws.reduce((s, w) => s + g.measureText(w[0]).width, 0) + sp * (ws.length - 1); if (tw > W - 120) { const r = (W - 120) / tw; fs *= r; sp *= r; g.font = `900 ${fs}px Mont`; tw = W - 120; }
  let x = (W - tw) / 2; const y = 235; g.textBaseline = 'middle'; g.textAlign = 'left';
  for (const [w, a, b, col] of ws) { const ww = g.measureText(w).width, said = t >= a, pop = said ? 1 + 0.14 * Math.max(0, 1 - (t - a) / 0.14) : 1;
    g.save(); g.translate(x + ww / 2, y); g.scale(pop, pop); g.lineJoin = 'round';
    g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 14; g.shadowOffsetY = 5; g.lineWidth = 12; g.strokeStyle = '#111'; g.strokeText(w, -ww / 2, 0);
    g.shadowColor = 'transparent'; g.fillStyle = said ? (col || '#ffffff') : 'rgba(225,225,225,0.55)'; g.fillText(w, -ww / 2, 0); g.restore(); x += ww + sp; } }
function hud(t) {
  // peso: aparece con «70 kilos», vuelve con «pero tus huesos pesan» y baja con los huesos huecos
  const hk = at(t, B.huecos, B.huecos + 0.6), val = lerp(70, 64, smooth(hk)), col = hk > 0.3 ? '#7CFC6A' : '#FF5A4E';
  bar(t, Math.max(show(t, B.kilos, S3 - 0.1), show(t, B.pesan - 0.1, S5 - 0.05)), val, col);
  ruler(t, show(t, B.metros - 0.05, S3 - 0.12));
  // rayos X del pecho
  const px = show(t, S3 + 0.15, B.como - 0.05);
  panel('rayosx-normal', 'rayosx-pecho-ave', smooth(at(t, B.musculo - 0.25, B.musculo + 0.2)), 'RAYOS X', px);
  tag(W / 2, 1405, 'PECTORALES', 'grandes como los de un ave', '#FF5A4E', show(t, B.musculo, B.como - 0.05));
  tag(W / 2 + 230, 1180 - 520, 'PALOMA', 'pecho = motor de vuelo', '#4FC3F7', show(t, B.pajaro - 0.1, S4));
  check(W / 2 + 300, 560, show(t, B.pajaro + 0.15, S4, 0.25));
  // corte del hueso
  const hx = show(t, B.pero + 0.05, S5 - 0.1);
  panel('hueso-macizo-corte', 'hueso-hueco-corte', smooth(at(t, B.huecos - 0.2, B.huecos + 0.25)), 'CORTE DEL HUESO', hx);
  tag(W / 2, 1405, 'HUESO MACIZO', 'pesado', '#FF5A4E', show(t, B.pesan - 0.05, B.huecos - 0.1));
  tag(W / 2, 1405, 'HUESO HUECO', 'como el de las aves', '#7CFC6A', show(t, B.huecos, S5 - 0.1));
  // final
  const fl = show(t, B.angel - 0.05, B.angel + 0.55, 0.12, 0.45); if (fl > 0) { const r = g.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H * 0.45, W); r.addColorStop(0, `rgba(255,240,200,${0.45 * fl})`); r.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H); }
  tag(W / 2, 1610, 'ÁNGEL', null, '#7CFC6A', show(t, B.angel + 0.05, B.end + 1), 1.7);
  captions(t);
}

L.play({
  seconds: 15, fade: 0.22, captions: [],
  shots: [
    shot(0, S3, 'dia', DRON, {start: 0.97, creep: 0.03}),
    shot(S3, S4, 'dia', LAT, {start: 1.0, creep: 0.08}),
    shot(S4, S5, 'dia', GRUA, {start: 1.0, creep: 0.06}),
    shot(S5, S6, 'atardecer', ESP, {start: 0.95, creep: 0.06}),
    shot(S6, B.end, 'atardecer', ANG, {start: 1.0, creep: 0.06}),
  ],
  world(t) {},
});
const rf = window.renderFrame;
window.renderFrame = async f => { await rf(f); hud(f / (window.FPS || 30)); };
