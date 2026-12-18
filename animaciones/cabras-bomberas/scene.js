// «¿Por qué metió cien cabras a su propio bosque?» · 38.6 s, 9:16. Voz: voz.wav · música y efectos: sfx.wav.
// Las cabras se comen el pasto, los arbustos y la hojarasca; un incendio cruza el cerro y se detiene en su cerca.
// Recortes, texturas y fondos generados por el usuario con Gemini (carpeta img/).
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#8fc3f0', fog: '#dce9f2', fogDensity: 0.01, exposure: 1.02, focus: 3, blur: 5.5,
                    bloom: [0.5, 0.55, 0.82], seed: 97});
const {THREE, scene, camera, rnd, tex, paint, add, box, INK, at, mix, smooth, ease} = L;
camera.position.set(0, 2, 6);
const lerp3 = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
const cl = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, k)));
const loader = new THREE.TextureLoader();
const img = (f, rep) => new Promise(ok => loader.load('/scene/img/' + f, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } ok(t); }));
const NAMES = ['pino.png', 'pino-quemado.png', 'encino.png', 'arbusto-seco.png', 'arbusto-verde.png', 'cabra-1.png', 'cabra-2.png', 'cabra-3.png', 'cabra-4.png',
  'llama-1.png', 'llama-2.png', 'llama-3.png', 'humo-1.png', 'humo-2.png', 'cerca-alambre.png', 'casa-pueblo-1.png', 'casa-pueblo-2.png', 'colilla.png', 'camion-bomberos.png'];
const T = Object.fromEntries(await Promise.all(NAMES.map(async n => [n.replace('.png', ''), await img(n)])));
const [pastoT, tierraT, hojaT, cenizaT, cerrosDia, cerrosHumo, cerrosQuem] = await Promise.all([img('pasto-seco.jpg', [30, 30]), img('tierra-pelada.jpg', [5, 7]),
  img('hojarasca.jpg', [7, 7]), img('ceniza.jpg', [7, 7]), img('cerros-dia.jpg', [4, 1]), img('cerros-humo.jpg', [4, 1]), img('cerros-quemados.jpg', [4, 1])]);
[cerrosDia, cerrosHumo, cerrosQuem].forEach(t => { t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.y = 40 / 9; });

// ---------- recortes como sprites (siempre de frente a la cámara, sin contorno de borde) ----------
function spr(key, x, z, h, y = 0, opts = {}) {
  const t = T[key], m = new THREE.SpriteMaterial({map: t, alphaTest: opts.glow ? 0.05 : 0.5, transparent: !!opts.glow, depthWrite: !opts.glow, toneMapped: !opts.glow, fog: !opts.glow});
  if (opts.glow) m.color.setScalar(opts.glow);
  const s = new THREE.Sprite(m); s.center.set(0.5, opts.mid ? 0.5 : 0); s.scale.set(h * t.image.width / t.image.height, h, 1);
  s.position.set(x, opts.glow || opts.mid || y ? y : -0.025 * h, z); s.layers.set(L.AIR); scene.add(s); s.userData.h = h;
  if (opts.shadow) { const w = h * t.image.width / t.image.height * opts.shadow; const b = add(new THREE.PlaneGeometry(w, w * 0.45), BLOB, [x + 0.05 * w, 0.006, z + 0.06 * w], [-Math.PI / 2, 0, 0], false);
    b.layers.set(L.AIR); s.userData.blob = b; }
  return s;
}
// sombra de contacto suave (asienta los recortes en el suelo)
const BLOB = new THREE.MeshBasicMaterial({transparent: true, depthWrite: false, opacity: 0.55, fog: false, color: '#3a2410',
  alphaMap: tex(128, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, '#fff'); r.addColorStop(0.55, '#888'); r.addColorStop(1, '#000');
    g.fillStyle = r; g.fillRect(0, 0, w, h); })});
// borde suave para los parches de suelo
const soft = (fx, fy) => tex(256, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.filter = `blur(${Math.round(w * Math.min(fx, fy) * 0.5)}px)`;
  g.fillStyle = '#fff'; g.fillRect(w * fx, h * fy, w * (1 - 2 * fx), h * (1 - 2 * fy)); });

// ---------- el cerro: suelo, su bosque (izquierda), el bosque del pueblo (derecha), la cerca, el pueblo ----------
const sky = add(new THREE.CylinderGeometry(24, 24, 40, 64, 1, true), new THREE.MeshBasicMaterial({map: cerrosDia, side: THREE.BackSide, fog: false}), [0, 19.1, -1], [0, 0, 0], false);
const domeT = tex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4f8fe0'); gr.addColorStop(0.5, '#a9cdee'); gr.addColorStop(1, '#a9cdee'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const dome = add(new THREE.SphereGeometry(34, 32, 16), new THREE.MeshBasicMaterial({map: domeT, side: THREE.BackSide, fog: false}), [0, 0, 0], [0, 0, 0], false);
const P = (mat, w, d, x, z, y) => add(new THREE.PlaneGeometry(w, d), mat, [x, y, z], [-Math.PI / 2, 0, 0], false);
P(paint({map: pastoT}), 60, 60, 0, 0, 0);
const mineM = new THREE.MeshLambertMaterial({map: tierraT, transparent: true, opacity: 0, alphaMap: soft(0.12, 0.1), depthWrite: false}); P(mineM, 5.0, 7.2, -1.2, -2.6, 0.004).layers.set(L.AIR);
P(new THREE.MeshLambertMaterial({map: hojaT, transparent: true, alphaMap: soft(0.06, 0.1), depthWrite: false}), 8.4, 8.2, 5.7, -2.8, 0.003).layers.set(L.AIR);
const ashM = new THREE.MeshLambertMaterial({map: cenizaT}); const ash = P(ashM, 1, 7.6, 5.55, -2.8, 0.008); ash.layers.set(L.AIR);
// franja de transición: ceniza que se desvanece hacia el pasto, con borde irregular
const edgeT = tex(256, 1024, (g, w, h) => { g.drawImage(cenizaT.image, 0, 0, 1024, 1024, 0, 0, w * 1.2, h);
  g.globalCompositeOperation = 'destination-in'; const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.85)'); gr.addColorStop(1, '#000');
  g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 70; i++) { g.beginPath(); g.ellipse(w * (0.25 + 0.3 * rnd()), h * rnd(), w * (0.08 + 0.12 * rnd()), h * (0.01 + 0.02 * rnd()), 0, 0, 7); g.fillStyle = 'rgba(0,0,0,0.6)'; g.fill(); } });
edgeT.wrapS = edgeT.wrapT = THREE.ClampToEdgeWrapping;
const ashEdge = P(new THREE.MeshLambertMaterial({map: edgeT, transparent: true, depthWrite: false}), 0.9, 7.6, 0, -2.8, 0.01); ashEdge.layers.set(L.AIR);
const FENCE_X = 1.4;
for (let i = 0; i < 4; i++) { const f = add(new THREE.PlaneGeometry(2.0, 1.12), new THREE.MeshLambertMaterial({map: T['cerca-alambre'], alphaTest: 0.5, side: THREE.DoubleSide}), [FENCE_X, 0.56, 0.4 - i * 1.95], [0, Math.PI / 2, 0], false); f.layers.set(L.AIR);
  f.castShadow = true; f.customDepthMaterial = new THREE.MeshDepthMaterial({map: T['cerca-alambre'], alphaTest: 0.5, depthPacking: THREE.RGBADepthPacking}); }
const SH = {shadow: 0.9};
spr('casa-pueblo-1', -6.6, -1.6, 2.2, 0, SH); spr('casa-pueblo-2', -8.6, -2.8, 2.5, 0, SH); spr('casa-pueblo-1', -10.6, -1.2, 2.1, 0, SH); spr('casa-pueblo-2', -7.4, 1.4, 2.3, 0, SH);
const truck = spr('camion-bomberos', -12, 2.6, 1.05);
// árboles
const mineTrees = [], theirTrees = [];
for (let i = 0; i < 20; i++) { const x = -3.5 + rnd() * 4.5, z = -6 + rnd() * 5.0; const h = 2.0 + rnd() * 0.9;
  mineTrees.push(spr(rnd() < 0.65 ? 'pino' : 'encino', x, z, h, 0, {shadow: 0.55})); }
for (let i = 0; i < 30; i++) { const x = 2.0 + rnd() * 7.2, z = -6.4 + rnd() * 6.0, h = 2.0 + rnd() * 1.0, k = rnd() < 0.7 ? 'pino' : 'encino';
  theirTrees.push({live: spr(k, x, z, h, 0, {shadow: 0.55}), dead: spr('pino-quemado', x, z, h * 0.95), x, z, h}); }
const mineBush = Array.from({length: 14}, () => spr('arbusto-seco', -3.4 + rnd() * 4.4, -5.8 + rnd() * 5.6, 0.3 + rnd() * 0.2));
const theirBush = Array.from({length: 22}, () => { const x = 1.9 + rnd() * 7.2, z = -6.4 + rnd() * 6.8; return {s: spr('arbusto-seco', x, z, 0.32 + rnd() * 0.22), x, z}; });
// cabras
const GOATS = Array.from({length: 14}, (_, i) => { const k = ['cabra-1', 'cabra-2', 'cabra-3', 'cabra-4'][i % 4], h = {'cabra-1': 0.47, 'cabra-2': 0.32, 'cabra-3': 0.3, 'cabra-4': 0.5}[k];
  const gs = spr(k, 0, 0, h, 0, {shadow: 0.8}); gs.material.color.setScalar(k === 'cabra-1' ? 0.78 : 0.92);
  return {s: gs, x0: -3.2 + rnd() * 4.0, z0: -4.8 + rnd() * 5.0, vx: (rnd() - 0.5) * 0.12, vz: (rnd() - 0.5) * 0.1, ph: rnd() * 6, h}; });
// fuego: llamas en el suelo y en los árboles, humo, chispas, luces
const FLAMES = [];
for (let i = 0; i < 60; i++) { const x = 1.75 + rnd() * 7.5, z = -6.5 + rnd() * 7.2; FLAMES.push({s: spr(['llama-1', 'llama-2', 'llama-3'][i % 3], x, z, 1, 0, {glow: 1.7}), x, z, size: 0.8 + rnd() * 0.7, ph: rnd() * 6, j: rnd() * 0.5}); }
theirTrees.forEach((t, i) => { FLAMES.push({s: spr(['llama-1', 'llama-3'][i % 2], t.x, t.z + 0.05, 1, 0.3, {glow: 1.7}), x: t.x, z: t.z + 0.05, size: t.h * 0.95, ph: rnd() * 6, j: rnd() * 0.4}); });
const SMOKE = Array.from({length: 26}, (_, i) => ({s: spr(i % 2 ? 'humo-1' : 'humo-2', 0, 0, 1, 0, {mid: true}), x: 2.4 + rnd() * 6.6, z: -6 + rnd() * 5.5, ph: rnd(), size: 1.4 + rnd() * 1.6}));
SMOKE.forEach(p => { p.s.material.transparent = true; p.s.material.opacity = 0.85; p.s.material.alphaTest = 0.02; p.s.material.depthWrite = false; });
const EMBER = new THREE.MeshBasicMaterial({color: '#ffb040', toneMapped: false}); EMBER.color.multiplyScalar(2.2);
const EMBERS = Array.from({length: 70}, () => { const m = add(new THREE.SphereGeometry(0.018, 6, 5), EMBER, [0, -9, 0], [0, 0, 0], false); m.layers.set(L.AIR);
  return {m, x: 1.8 + rnd() * 7.2, z: -6 + rnd() * 6.5, ph: rnd(), sp: 0.5 + rnd() * 0.8}; });
const butt = spr('colilla', 7.0, -1.2, 0.16, 0.01);
const fireL = [0, 1, 2].map(() => { const l = new THREE.PointLight('#ff7a20', 0, 9, 1.4); scene.add(l); return l; });

// ---------- luz: mediodía brillante ----------
const hemi = new THREE.HemisphereLight('#fff6e6', '#8a7050', 1.0); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d0', 2.6); sun.position.set(5, 9, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {left: -9, right: 9, top: 9, bottom: -9, near: 0.5, far: 40}); sun.shadow.radius = 4; scene.add(sun, sun.target);

// ---------- personas ----------
const FIG = h => h * 2100 / 2000;
const mk = (looks, h) => { const m = L.person({seed: looks.seed, hat: false, apron: false, flour: false, zip: false, holding: 'none', ...looks}, [0, 0, 0], h, 0.1);
  return {m, sh: scene.children[scene.children.length - 1], h}; };
const aure = mk({seed: 31, hair: '#3a2a1e', top: '#e9e2c8', topShade: '#cfc4a2', buttons: true, tie: null, face: 'smirk'}, 1.74);
const nbs = [mk({seed: 5, hair: '#3a2418', top: '#d9534f', topShade: '#b03a36', buttons: false, face: 'happy'}, 1.7),
             mk({seed: 13, hair: '#4a2a18', top: '#5bb0a0', topShade: '#3f8f80', buttons: false, face: 'happy'}, 1.6)];
function put(p, x, z) { p.m.position.set(x, FIG(p.h) / 2, z); p.sh.position.set(x, 0.005, z + 0.02); }
function hide(p) { p.m.position.set(0, -30, 0); p.sh.position.set(0, -30, 0); }
function overlay(p, kind) {
  const g = p.m.userData.canvas.getContext('2d'); g.save(); g.lineWidth = 11; g.strokeStyle = INK; g.lineJoin = 'round';
  if (kind === 'straw') {
    g.beginPath(); g.ellipse(500, 585, 345, 62, 0, 0, 7); g.fillStyle = '#e7c46a'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(335, 585); g.bezierCurveTo(330, 400, 670, 400, 665, 585); g.closePath(); g.fillStyle = '#f0d27e'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(338, 548); g.bezierCurveTo(420, 565, 580, 565, 662, 548); g.lineTo(664, 585); g.bezierCurveTo(580, 600, 420, 600, 336, 585); g.closePath(); g.fillStyle = '#2f7a4f'; g.fill(); g.stroke();
  } else if (kind === 'cap') {
    g.beginPath(); g.ellipse(640, 600, 175, 42, -0.08, 0, 7); g.fillStyle = '#244a8a'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(255, 610); g.bezierCurveTo(250, 380, 750, 380, 745, 610); g.closePath(); g.fillStyle = '#2f62b8'; g.fill(); g.stroke();
  } else if (kind === 'bun') { g.beginPath(); g.arc(500, 500, 85, 0, 7); g.fillStyle = '#4a2a18'; g.fill(); g.stroke(); }
  g.restore(); p.m.userData.tex.needsUpdate = true;
}

// ---------- el desenfoque también ve los recortes (si no, corta los árboles en la línea del horizonte) ----------
{ const Rr = L.renderer, orig = Rr.render.bind(Rr); let edgeRT = null, wrote = false;
  Rr.render = (s, c) => {
    if (s === scene && scene.overrideMaterial) { edgeRT = Rr.getRenderTarget(); wrote = false; }
    const u = s.material && s.material.uniforms;
    if (edgeRT && u && u.ink && u.width && !wrote) { wrote = true;
      const prev = Rr.getRenderTarget(), ac = Rr.autoClear, bg = scene.background, fog = scene.fog, mask = camera.layers.mask, sw = [];
      scene.traverse(o => { if (o.isSprite && o.visible && o.material.depthWrite) { sw.push([o, o.material]);
        o.material = o.userData.nm || (o.userData.nm = new THREE.ShaderMaterial({uniforms: {map: {value: o.material.map}, ctr: {value: o.center}},
          vertexShader: 'uniform vec2 ctr; varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);' +
            ' vec2 sc = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)); mv.xy += (position.xy - (ctr - vec2(0.5))) * sc; gl_Position = projectionMatrix * mv; }',
          fragmentShader: 'uniform sampler2D map; varying vec2 vUv; void main(){ if (texture2D(map, vUv).a < 0.5) discard; gl_FragColor = vec4(0.5, 0.5, 1.0, 1.0); }'})); }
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
const FX = t => 9.2 - 7.6 * smooth(at(t, 15.9, 21.9));                // el frente del fuego avanza hacia su cerca
function fireAt(x, t) {                                              // 0..1: cuánto arde ese punto
  if (t < 14.5) return 0;
  const near = Math.abs(x - 7.0) < 0.9 && t < 16 ? smooth(at(t, 14.6, 15.9)) * 0.6 : 0;
  const fx = FX(t); if (x < fx - 0.15) return near;
  const ti = 15.9 + (9.2 - x) / 7.6 * 6.0;                            // cuándo llegó el frente
  let b = smooth(at(t, ti - 0.3, ti + 0.7)) * (1 - 0.8 * smooth(at(t, ti + 5.5, ti + 8.5)));
  if (x < 2.8) b *= 1 - smooth(at(t, 23.0, 24.6));                    // en la cerca: se detiene
  return Math.max(b, near);
}
function story(t) {
  const fire = smooth(at(t, 15.5, 18)) * (1 - 0.6 * smooth(at(t, 24, 30)));
  const after = smooth(at(t, 24, 30));
  sky.material.map = t < 15.6 ? cerrosDia : t < 28.9 ? cerrosHumo : cerrosQuem;
  sky.material.color.copy(cl('#ffffff', '#ffc08a', fire)); dome.material.color.copy(cl('#ffffff', '#ff9a5a', fire * 0.9));
  scene.fog.color.copy(cl('#dce9f2', '#ffb27a', fire)); scene.fog.density = 0.01 + 0.025 * fire;
  sun.color.copy(cl('#fff0d0', '#ff9a50', fire)); sun.intensity = 2.6 - 1.0 * fire; hemi.color.copy(cl('#fff6e6', '#ffc89a', fire));
  // su bosque: las cabras se comen el pasto y los arbustos
  const eat = smooth(at(t, 5.0, 9.2));
  mineM.opacity = eat; mineBush.forEach((b, i) => { const k = 1 - smooth(at(t, 5.3 + (i % 7) * 0.5, 6.6 + (i % 7) * 0.5)); b.scale.set(b.userData.h * 1.2 * k + 1e-3, b.userData.h * k + 1e-3, 1); });
  GOATS.forEach((g, i) => { const x = g.x0 + g.vx * t, z = g.z0 + g.vz * t; const gx = Math.max(-3.4, Math.min(1.1, x)); g.s.position.set(gx, -0.012 + 0.015 * Math.abs(Math.sin(t * 6 + g.ph)), z); g.s.userData.blob.position.set(gx + 0.02, 0.007, z + 0.03);
    const chew = 1 + 0.03 * Math.sin(t * 11 + g.ph); g.s.scale.set(g.s.scale.x, g.h * chew, 1); });
  // el bosque del pueblo arde
  const fx = FX(t);
  ash.scale.x = Math.max(0.001, t < 15.9 ? 0 : (9.5 - Math.max(FENCE_X + 0.04, fx - 0.15))); ash.position.x = 9.5 - ash.scale.x / 2 + 0.3; ash.visible = t > 15.9; ashEdge.visible = ash.visible; ashEdge.position.x = 9.5 - ash.scale.x - 0.15 + 0.3;
  theirTrees.forEach(tr => { const b = fireAt(tr.x, t), burnt = t > 15.9 && tr.x > fx + 0.6 && (t - (15.9 + (9.2 - tr.x) / 7.6 * 6.0)) > 1.4;
    tr.live.visible = !burnt; tr.dead.visible = burnt; tr.live.material.color.copy(cl('#ffffff', '#ff9a60', b)); });
  theirBush.forEach(b => { const ti = 15.9 + (9.2 - b.x) / 7.6 * 6.0; b.s.visible = !(t > ti + 0.8); });
  FLAMES.forEach(f => { const b = fireAt(f.x + f.j * 0.2, t); f.s.visible = b > 0.03;
    if (f.s.visible) { const fl = 0.85 + 0.25 * Math.sin(t * 17 + f.ph) + 0.1 * Math.sin(t * 31 + f.ph * 2); const h = f.size * b * fl;
      f.s.scale.set(h * f.s.material.map.image.width / f.s.material.map.image.height * (1 + 0.1 * Math.sin(t * 13 + f.ph)), h, 1); } });
  SMOKE.forEach(p => { const b = Math.max(fireAt(p.x, t), fireAt(p.x, t - 2)); p.s.visible = b > 0.05; const e = (t * 0.25 + p.ph) % 1;
    if (p.s.visible) { p.s.position.set(p.x - 0.8 * e, 0.8 + 3.5 * e, p.z); const sz = p.size * (0.5 + e) * Math.min(1, b * 2); p.s.scale.set(sz, sz, 1); p.s.material.opacity = 0.85 * (1 - e); } });
  EMBERS.forEach(e => { const b = fireAt(e.x, t); const u = (t * e.sp * 0.6 + e.ph) % 1; e.m.visible = b > 0.1;
    if (e.m.visible) e.m.position.set(e.x - 0.6 * u + 0.1 * Math.sin(t * 5 + e.ph * 9), 0.1 + 2.6 * u, e.z); });
  fireL.forEach((l, i) => { const z = [-0.6, -2.8, -5.0][i]; l.position.set(fx + 0.8, 1.2, z); l.intensity = 9 * fire * (t < 24.6 ? 1 : 0.4); });
  butt.visible = t > 12.9 && t < 17;
  truck.position.x = t < 17 ? -12 : -12 + 5 * smooth(at(t, 17, 20)); truck.visible = t > 16.5 && t < 21;
  // Aurelio
  let ax = -0.9, az = -0.2, face = 'smirk', tilt = 0, lean = 0, wave, blink = false, reach;
  if (t < 9.1) { ax = t < 2.95 ? -1.6 : -2.5; az = t < 2.95 ? -0.6 : -1.9; face = 'happy'; reach = t < 2.6 ? [-1.25, 0.55, -0.5] : undefined; }
  else if (t < 13.1) { ax = -0.4; az = 0.1; face = 'smirk'; tilt = t > 11.6 ? 9 * Math.sin((t - 11.6) * 5) : 0; lean = t > 11.6 ? 3 : 0; blink = t > 12.4 && t < 12.5; }
  else if (t < 24.4) { ax = -0.6; az = 0.2; face = t > 20.4 ? 'shock' : 'tired'; }
  else { ax = -0.9; az = 0.2; face = t > 33.8 ? 'happy' : 'smirk'; wave = t > 35.2 ? 30 + 12 * Math.sin(t * 9) : undefined; blink = t > 37.9 && t < 38.1; }
  if (t > 24.4 && t < 33.95) { hide(aure); return nbsStep(t); }
  put(aure, ax, az); L.face(aure.m); L.act(aure.m, {face, tilt, lean, wave, blink, reach}); overlay(aure, 'straw');
  nbsStep(t);
}
function nbsStep(t) {
  // vecinos
  const atFence = (t > 2.9 && t < 11.4) || (t > 20.3 && t < 22.35);
  nbs.forEach((p, i) => { if (!atFence) { hide(p); return; }
    put(p, t > 20 ? 0.75 + 0.25 * i : 2.0 + 0.2 * i, [-0.3, 0.45][i]); L.face(p.m);
    const laugh = t < 11.4 && t > 9.0;
    const pose = laugh ? {face: 'happy', tilt: 8 * Math.sin(NOW * 13 + i), lean: 4 * Math.sin(NOW * 9 + i)} : t < 11.4 ? {face: 'smirk', tilt: 4} : {face: 'shock', lean: -6};
    if (laugh && i === 0) pose.reach = [1.2, 1.2, -0.2];
    if (laugh && i === 1) pose.wave = 25 + 15 * Math.sin(NOW * 10);
    L.act(p.m, pose); overlay(p, i === 0 ? 'cap' : 'bun'); });
}

// ---------- cámara ----------
const arc = (c, r, th, y) => { camera.position.set(c[0] + r * Math.sin(th), y, c[2] + r * Math.cos(th)); camera.lookAt(...c); };
const look = (a, b, la, lb) => k => { camera.position.set(...mix(a, b, smooth(k))); camera.lookAt(...mix(la, lb || la, smooth(k))); };
const faceOf = p => p === aure ? [-0.9, FIG(p.h) * 0.66, 0.2] : [p.m.position.x, p.m.position.y + FIG(p.h) * 0.16, p.m.position.z];
const shot = (from, to, cam, focus, zoom = {start: 0.9, creep: 0.1}, story_t) => ({from, to, zoom, focusOn: () => focus(),
  camera(t, k) { cam(k, t); story(story_t ? story_t(t) : t); }});
const shake = a => { camera.position.x += a * Math.sin(NOW * 47); camera.position.y += a * Math.sin(NOW * 61); };

const FR = [[0.0, 2.54, '¿Por qué un hombre metió cien cabras a su propio bosque?'], [2.99, 5.2, 'Todo el pueblo pensó que se había vuelto loco.'],
  [5.2, 7.2, 'Las cabras se comían el pasto, los arbustos,'], [7.2, 8.69, 'hasta las hojas secas del suelo.'], [9.11, 11.21, '«Te van a dejar el monte pelón», le gritaban.'],
  [11.58, 12.92, 'Él solo se encogía de hombros.'], [13.29, 14.14, 'Un verano,'], [14.56, 15.8, 'una colilla encendió el cerro.'],
  [16.11, 18.3, 'El viento empujó el fuego directo al pueblo.'], [18.3, 20.01, 'Las llamas devoraron todo…'], [20.51, 21.76, 'hasta que llegaron a su bosque.'],
  [22.41, 22.73, 'Y ahí,'], [23.21, 23.85, 'se detuvieron.'], [24.47, 24.95, '¿Por qué?'], [25.26, 27.0, 'Porque el fuego necesita combustible.'],
  [27.0, 28.82, 'Y sus cabras ya se lo habían comido.'], [29.02, 31.27, 'Sin pasto seco, sin ramas y sin hojarasca,'], [31.6, 33.6, 'el fuego no tiene por dónde avanzar.'],
  [34.18, 37.92, 'Hoy, muchos países usan rebaños de cabras como bomberos contra incendios.']];
const CAPS = [];
for (const [a, b, text] of FR) { const chunks = []; let cur = '';
  for (const w of text.split(' ')) { if (cur && (cur + ' ' + w).length > 16) { chunks.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; } chunks.push(cur);
  const tot = chunks.reduce((s, c) => s + c.length, 0); let t0 = a;
  chunks.forEach(c => { const t1 = t0 + (b - a) * c.length / tot; CAPS.push([t0, Math.min(t1 + 0.1, 38.6), c]); t0 = t1; }); }

L.play({
  seconds: 38.6, fade: 0, captions: CAPS,
  shots: [
    shot(0, 2.95, k => arc([-1.3, 0.55, -1.0], 2.6, 0.2 + 1.1 * smooth(k), 1.3), () => [-1.4, 0.4, -0.7], {start: 0.85, creep: 0.08}),
    shot(2.95, 5.2, look([3.3, 1.4, 3.7], [3.1, 1.36, 3.4], [1.1, 0.8, -0.6]), () => [-1.2, 0.5, -1.2], {start: 0.88, creep: 0.08}),
    shot(5.2, 7.2, look([-0.75, 0.42, 0.75], [-0.85, 0.38, 0.6], [-1.7, 0.22, -0.7]), () => [-1.6, 0.25, -0.7], {start: 0.95, creep: 0.12}),
    shot(7.2, 9.1, look([0.35, 0.5, 0.35], [0.25, 0.45, 0.2], [-0.6, 0.15, -1.0]), () => [-0.6, 0.2, -1.0], {start: 0.95, creep: 0.12}),
    shot(9.1, 11.45, look([-0.4, 1.25, 2.6], [-0.1, 1.22, 2.3], [2.1, 0.95, 0.05]), () => faceOf(nbs[0]), {start: 0.9, creep: 0.12}),
    shot(11.45, 13.15, look([0.35, 1.45, 1.5], [0.25, 1.42, 1.3], [-0.4, 1.3, 0.1]), () => faceOf(aure), {start: 0.95, creep: 0.14}),
    shot(13.15, 14.45, look([0.5, 2.6, 3.2], [1.5, 2.5, 2.6], [6.5, 1.0, -2.5]), () => [6.5, 1, -2.5], {start: 0.85, creep: 0.08}),
    shot(14.45, 16.05, look([7.25, 0.22, -0.75], [7.22, 0.2, -0.82], [7.0, 0.07, -1.2]), () => [7.0, 0.07, -1.2], {start: 1.0, creep: 0.15}),
    shot(16.05, 18.3, k => { camera.position.set(...mix([2.5, 5.2, 6.0], [1.2, 4.4, 5.0], smooth(k))); camera.lookAt(...mix([7.4, 0.6, -2.4], [5.6, 0.6, -2.4], smooth(k))); shake(0.01); },
         () => [6.5, 0.8, -2.4], {start: 0.8, creep: 0.06}),
    shot(18.3, 20.4, k => { arc([4.8, 1.1, -2.6], 3.9, -0.45 + 1.0 * smooth(k), 1.5); shake(0.015); }, () => [4.8, 1.0, -2.0], {start: 0.82, creep: 0.06}),
    shot(20.4, 22.35, look([-0.6, 1.15, 0.95], [-0.4, 1.1, 0.8], [2.6, 0.9, -1.6]), () => [2.3, 0.8, -1.2], {start: 0.88, creep: 0.1}),
    shot(22.35, 24.4, look([FENCE_X - 0.75, 0.5, 1.9], [FENCE_X - 0.6, 0.48, 1.6], [FENCE_X + 0.35, 0.45, -3.0]), () => [FENCE_X + 0.6, 0.5, -0.4], {start: 0.9, creep: 0.12}),
    shot(24.4, 25.25, k => { camera.position.set(1.0 + 0.3 * k, 10 - 0.8 * k, 1.8); camera.lookAt(1.2, 0, -2.6); }, () => [1.2, 0, -2.6], {start: 0.8, creep: 0.1, punches: [[24.45, 0.12, 0.2]]}),
    shot(25.25, 28.95, k => arc([-1.5, 0.35, -1.4], 1.55, -0.6 + 1.5 * smooth(k), 0.7), () => [-1.5, 0.3, -1.2], {start: 0.88, creep: 0.06}),
    shot(28.95, 31.5, look([3.4, 0.5, 1.2], [-1.2, 0.5, 1.2], [3.0, 0.15, -1.0], [-1.4, 0.15, -1.0]), () => lerp3([3.0, 0.15, -1.0], [-1.4, 0.15, -1.0], smooth(at(NOW, 28.95, 31.5))), {start: 0.88, creep: 0.04}),
    shot(31.5, 33.95, look([FENCE_X + 0.55, 0.3, 0.55], [FENCE_X + 0.45, 0.26, 0.45], [FENCE_X + 0.1, 0.08, -0.5]), () => [FENCE_X + 0.2, 0.1, -0.5], {start: 0.95, creep: 0.12}),
    shot(33.95, 38.6, k => { const c = smooth(at(k, 0.35, 1)); camera.position.set(...mix([-0.3, 1.35, 1.75], [3.2, 7.0, 7.0], c)); camera.lookAt(...mix(faceOf(aure), [0.5, 0.3, -2.6], c)); },
         () => lerp3(faceOf(aure), [0.5, 0.3, -2.6], smooth(at(NOW, 35.5, 37.5))), {start: 0.9, creep: 0.04}),
  ],
  world(t) { NOW = t; },
});
