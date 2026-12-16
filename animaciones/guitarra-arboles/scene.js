// «La guitarra de árboles» · 61.4 s, 9:16. Voz: voz.wav · música y efectos: sfx.wav (sfx.py).
// Historia real: Pedro Martín Ureta (Córdoba, Argentina) plantó con sus hijos miles de árboles con forma de guitarra
// para cumplir el sueño de su esposa Graciela, que murió en 1977. Él nunca la vio desde el aire: le tenía miedo a volar.
// Mundo 3D (pampa, árboles instanciados que crecen) para girar la cámara; personajes 2D de frente o de espaldas; vehículos con 5 vistas.
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#f0d8b8', fog: '#f0d8b8', fogDensity: 0.005, exposure: 1.12, focus: 6, blur: 5, bloom: [0.7, 0.55, 0.75], seed: 1977});
const {THREE, scene, camera, rnd, tex, add, INK, at, mix, smooth} = L;
camera.position.set(0, 20, 30);
const C = c => new THREE.Color(c), V = (x, y, z) => new THREE.Vector3(x, y, z);
const c01 = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k;
const loader = new THREE.TextureLoader();
const img = (f, rep) => new Promise(ok => loader.load('/scene/img/' + f, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } ok(t); }));
const ONE = ['plantin', 'pala', 'regadera', 'balde', 'caja-plantines', 'poste-alambrado', 'tranquera', 'buzon-rural', 'flores-silvestres', 'piedra', 'guitarra-aerea'];
const T = Object.fromEntries(await Promise.all(ONE.map(async n => [n, await img(n + '.png')])));
const MV = ['casa-estancia', 'molino', 'tractor', 'camioneta-70s', 'carretilla', 'bicicleta', 'avioneta', 'avion-pasajeros'];
const VIEWS = Object.fromEntries(await Promise.all(MV.map(async n => [n, await Promise.all(['000', '045', '090', '135', '180'].map(a => img(`${n}-${a}.png`)))])));
const TX = Object.fromEntries(await Promise.all(['tex-pasto-pampa', 'tex-pasto-seco', 'tex-trigo-dorado', 'tex-tierra-arada', 'tex-camino-tierra'].map(async n => [n, await img(n + '.jpg', [1, 1])])));
const PANC = {}; const PAN = Object.fromEntries(await Promise.all(['cielo-amanecer', 'cielo-dia', 'cielo-atardecer', 'cielo-noche-estrellas', 'cielo-tormenta'].map(async n => [n, await img(n + '.jpg')])));
for (const k in PAN) { const im = PAN[k].image, W = 1024, Hh = 512, c = document.createElement('canvas'); c.width = W; c.height = Hh * 2; const g = c.getContext('2d');
  g.drawImage(im, 0, Hh, W, Hh); const d = g.getImageData(0, Hh, W, 12).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
  const n = d.length / 4, top = `rgb(${r / n | 0},${gg / n | 0},${b / n | 0})`, deep = `rgb(${Math.min(255, r / n * 1.05 + 12) | 0},${Math.min(255, gg / n * 1.05 + 12) | 0},${Math.min(255, b / n * 1.1 + 16) | 0})`;
  const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, deep); gr.addColorStop(1, top); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
  const fade = g.createLinearGradient(0, Hh, 0, Hh + 110); fade.addColorStop(0, top); fade.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = fade; g.fillRect(0, Hh, W, 110);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(6, 140 / 64); PAN[k] = t; PANC[k] = new THREE.Color(deep); }

// ---------- la pampa: campos en mosaico, el camino, el campo del balde ----------
const MASK = tex(1024, 1024, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  const P = (x, z) => [(x + 80) / 160 * w, (z + 80) / 160 * h], S = m => m / 160 * w;
  const free = (x0, z0, x1, z1) => !(x1 > -27 && x0 < 31 && z1 > -14 && z0 < 16) && !(x1 > -8 && x0 < 22 && z1 > 15 && z0 < 33) && !(x1 > -54 && x0 < -26 && z1 > -52 && z0 < -24);
  for (let gx = -80; gx < 80; gx += 22) for (let gz = -80; gz < 80; gz += 18) { const x0 = gx + 0.7, z0 = gz + 0.7, x1 = gx + 22 - 0.7, z1 = gz + 18 - 0.7;
    if (!free(x0, z0, x1, z1)) continue; const r = rnd(); if (r < 0.38) continue; g.fillStyle = r < 0.7 ? '#ff0000' : '#00ff00'; const [a, b] = P(x0, z0); g.fillRect(a, b, S(x1 - x0), S(z1 - z0)); }
  // el campo del balde (lo que Graciela vio desde el avión)
  g.fillStyle = '#00ff00'; { const [a, b] = P(-53, -51); g.fillRect(a, b, S(26), S(26)); }
  g.fillStyle = '#ff0000'; g.beginPath(); { const q = [P(-47, -33), P(-33, -33), P(-35, -45), P(-45, -45)]; g.moveTo(...q[0]); q.slice(1).forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); }
  g.strokeStyle = '#ff0000'; g.lineWidth = S(1.4); g.beginPath(); { const [a, b] = P(-40, -33); g.ellipse(a, b, S(7.6), S(8.5), 0, 0, Math.PI); g.stroke(); }
  // camino de tierra y la entrada de la estancia
  g.fillStyle = '#0000ff'; { const [a, b] = P(-80, 29.1); g.fillRect(a, b, w, S(1.8)); } { const [a, b] = P(5.2, 21); g.fillRect(a, b, S(1.6), S(9)); } });
MASK.colorSpace = THREE.NoColorSpace; MASK.flipY = false; MASK.wrapS = MASK.wrapT = THREE.ClampToEdgeWrapping; MASK.needsUpdate = true;
const GU = {tP: {value: TX['tex-pasto-pampa']}, tS: {value: TX['tex-pasto-seco']}, tT: {value: TX['tex-trigo-dorado']}, tA: {value: TX['tex-tierra-arada']}, tC: {value: TX['tex-camino-tierra']}, tM: {value: MASK}};
const groundM = new THREE.MeshLambertMaterial({color: '#ffffff'});
groundM.onBeforeCompile = sh => { Object.assign(sh.uniforms, GU);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tP, tS, tT, tA, tC, tM; varying vec3 vWp;')
    .replace('#include <map_fragment>', `
      vec3 mk = texture2D(tM, (vWp.xz + 80.0) / 160.0).rgb; vec2 uv = vWp.xz * 0.16;
      float n = sin(vWp.x * 0.07) * sin(vWp.z * 0.09 + 1.3) * 0.5 + 0.5;
      vec3 c = mix(texture2D(tP, uv).rgb, texture2D(tS, uv * 0.9).rgb, smoothstep(0.55, 0.9, n) * 0.55);
      c = mix(c, texture2D(tT, uv * 1.2).rgb * 1.08, mk.r); c = mix(c, texture2D(tA, uv * 1.1).rgb, mk.g); c = mix(c, texture2D(tC, uv * 1.4).rgb, mk.b);
      diffuseColor.rgb *= c;`); };
const ground = add(new THREE.PlaneGeometry(220, 220), groundM, [0, 0, 0], [-Math.PI / 2, 0, 0], true); ground.receiveShadow = true;
const sky = add(new THREE.CylinderGeometry(70, 70, 140, 96, 1, true), new THREE.MeshBasicMaterial({map: PAN['cielo-dia'], side: THREE.BackSide, fog: false}), [0, 62, 0], [0, 0, 0], false);

// ---------- la guitarra: cipreses (contorno), eucaliptos (cuerdas), estrella ----------
const LB = {u: -11, r: 7}, UB = {u: -2.4, r: 5.5}, NW = 1.9, NE = 18, HW = 2.5, HE = 22.5, STAR = {u: -2.4, R: 2.5, r: 1.05};
const prim = [(u, v, m) => Math.hypot(u - LB.u, v) < LB.r - m, (u, v, m) => Math.hypot(u - UB.u, v) < UB.r - m,
  (u, v, m) => u >= UB.u + m && u <= NE - m && Math.abs(v) < NW - m, (u, v, m) => u >= NE + m && u <= HE - m && Math.abs(v) < HW - m];
const other = (i, u, v) => prim.some((f, j) => j !== i && f(u, v, 0.3));
const TREES = []; const tree = (u, v, kind, grp, extra = {}) => TREES.push({x: u, z: v, kind, grp, k: 0, j: 0.86 + 0.28 * rnd(), yaw: rnd() * 6.28, ...extra});
const OUT = [];
[[LB, 0], [UB, 1]].forEach(([c, i]) => { const n = Math.round(2 * Math.PI * c.r / 0.8), a0 = i === 0 ? Math.PI - 0.5 : Math.PI;
  for (let s = 0; s < n; s++) { const a = a0 + 2 * Math.PI * s / n, u = c.u + c.r * Math.cos(a), v = c.r * Math.sin(a); if (!other(i, u, v)) OUT.push([u, v]);
    const ri = c.r - 0.85, ui = c.u + ri * Math.cos(a), vi = ri * Math.sin(a);
    if (s % 1 === 0 && !other(i, ui, vi) && !(Math.abs(vi) < 1.6 && ui > -13.8) && Math.hypot(ui - STAR.u, vi) > 3.3) OUT.push([ui, vi, 1]); } });
for (const sv of [-1, 1]) for (let u = UB.u; u <= NE; u += 0.8) if (!other(2, u, sv * NW)) OUT.push([u, sv * NW]);
for (let v = -HW; v <= HW + 1e-6; v += 0.62) OUT.push([NE, v]);
for (const sv of [-1, 1]) for (let u = NE + 0.75; u <= HE; u += 0.75) OUT.push([u, sv * HW]);
for (let v = -HW + 0.62; v <= HW - 0.6; v += 0.62) OUT.push([HE, v]);
const OUTF = OUT.filter(([u, v, inner]) => !inner || OUT.every(([a, b, i2]) => i2 || Math.hypot(a - u, b - v) > 0.62));
OUTF.forEach(([u, v, inner], i) => tree(u, v, 0, 'out', {k: i / (OUTF.length - 1), inner: !!inner}));
// la estrella del centro
{ const vs = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? STAR.r : STAR.R; vs.push([STAR.u + r * Math.cos(a), r * Math.sin(a)]); }
  const pts = []; for (let i = 0; i < 10; i++) { const [a, b] = vs[i], [c, d] = vs[(i + 1) % 10], l = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(l / 0.5));
    for (let s = 0; s < n; s++) pts.push([a + (c - a) * s / n, b + (d - b) * s / n]); }
  pts.forEach(([u, v], i) => tree(u, v, 0, 'star', {k: i / (pts.length - 1), small: true})); }
// las seis cuerdas y el puente
{ const VS = [-1.05, -0.63, -0.21, 0.21, 0.63, 1.05], pts = [];
  for (let u = -13; u <= NE - 0.5; u += 0.55) VS.forEach(v => { if (Math.hypot(u - STAR.u, v) > STAR.R + 0.45) pts.push([u, v]); });
  for (let v = -2.4; v <= 2.41; v += 0.45) pts.push([-13.7, v]);
  pts.sort((a, b) => a[0] - b[0]).forEach(([u, v], i) => tree(u, v, 1, 'str', {k: i / (pts.length - 1)})); }
// árboles de otros campos: cortinas de cipreses y el monte de eucaliptos de la estancia
for (let x = -36; x <= 38; x += 1.7) tree(x, -17 + 0.2 * Math.sin(x), 0, 'deco', {big: 1.8});
for (let z = -15; z <= 26; z += 1.9) tree(36 + 0.2 * Math.sin(z), z, 0, 'deco', {big: 1.6});
for (let i = 0, tries = 0; i < 26 && tries < 2000; tries++) { const x = -4 + rnd() * 24, z = 21.5 + rnd() * 6.5;
  if (x > 1 && x < 11 && z < 23.5) continue; if (Math.abs(x - 6) < 1.6) continue; if (Math.hypot(x + 1.5, z - 21.5) < 2.4) continue;
  if (TREES.some(t => t.grp === 'deco' && t.kind === 1 && Math.hypot(t.x - x, t.z - z) < 2.2)) continue; tree(x, z, 1, 'deco', {big: 2.6}); i++; }
const NCYP = TREES.filter(t => t.kind === 0).length, NEUC = TREES.filter(t => t.kind === 1).length;
const wob = (geo, a) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + a * (Math.sin(x * 9.1 + y * 5.3) * Math.sin(z * 7.7 + y * 3.1) + 0.5 * Math.sin(y * 17 + x * 3));
  p.setXYZ(i, x * n, y, z * n); } geo.computeVertexNormals(); return geo; };
const cypGeo = wob(new THREE.LatheGeometry([[0, 0], [0.42, 0.06], [0.52, 0.22], [0.5, 0.45], [0.4, 0.66], [0.24, 0.84], [0.08, 0.97], [0, 1]].map(([a, b]) => new THREE.Vector2(a, b)), 12), 0.09);
const crownGeo = (() => { const parts = [[0, 0, 0, 1], [0.55, -0.15, 0.2, 0.7], [-0.5, -0.1, -0.25, 0.72], [0.1, 0.35, -0.45, 0.66], [-0.15, -0.2, 0.55, 0.62]].map(([x, y, z, r]) => { const g = new THREE.IcosahedronGeometry(r, 1).toNonIndexed(); g.translate(x, y, z); return g; });
  const n = parts.reduce((a, g) => a + g.attributes.position.count, 0), arr = new Float32Array(n * 3); let o = 0; parts.forEach(g => { arr.set(g.attributes.position.array, o); o += g.attributes.position.array.length; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(arr, 3)); g.scale(0.82, 0.82, 0.82); return wob(g, 0.1); })(), trunkGeo = new THREE.CylinderGeometry(0.6, 1, 1, 6); trunkGeo.translate(0, 0.5, 0);
const leafM = c => new THREE.MeshLambertMaterial({color: '#ffffff', flatShading: true});
const cypI = new THREE.InstancedMesh(cypGeo, leafM(), NCYP), crI = new THREE.InstancedMesh(crownGeo, leafM(), NEUC), trI = new THREE.InstancedMesh(trunkGeo, new THREE.MeshLambertMaterial({color: '#d8cfc0'}), NEUC);
[cypI, crI, trI].forEach(m => { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); });
{ let a = 0, b = 0; TREES.forEach(t => { if (t.kind === 0) { t.id = a++; cypI.setColorAt(t.id, C('#2c5a2a').offsetHSL((rnd() - 0.5) * 0.03, 0, (rnd() - 0.5) * 0.06)); }
  else { t.id = b++; crI.setColorAt(t.id, C(t.grp === 'deco' ? '#6f9a72' : '#4f8f80').offsetHSL((rnd() - 0.5) * 0.03, 0, (rnd() - 0.5) * 0.07)); } }); }
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), SC = new THREE.Vector3(), PO = new THREE.Vector3(), YA = new THREE.Vector3(0, 1, 0), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
let lastG = '';
function forest(plant, G) {
  const key = JSON.stringify(plant) + G.toFixed(4); if (key === lastG) return; lastG = key;
  TREES.forEach(t => { const on = t.grp === 'deco' || t.k <= plant[t.grp] + 1e-6, g = (t.grp === 'deco' ? 1 : G) * t.j;
    Q.setFromAxisAngle(YA, t.yaw);
    if (t.kind === 0) { if (!on) { cypI.setMatrixAt(t.id, ZERO); return; } const H = (t.big ? 3.4 * t.big : t.small ? 2.7 : 3.4) * g, R = (t.big ? 0.5 * t.big : t.small ? 0.4 : 0.5) * Math.max(g, 0.35) * (t.inner ? 0.92 : 1);
      cypI.setMatrixAt(t.id, M4.compose(PO.set(t.x, 0, t.z), Q, SC.set(R, H, R))); }
    else { if (!on) { crI.setMatrixAt(t.id, ZERO); trI.setMatrixAt(t.id, ZERO); return; } const b = t.big || 1, th = 1.25 * b * g, cr = 0.33 * b * Math.max(g, 0.35);
      trI.setMatrixAt(t.id, M4.compose(PO.set(t.x, 0, t.z), Q, SC.set(0.07 * b * Math.max(g, 0.4), th + cr * 0.5, 0.07 * b * Math.max(g, 0.4))));
      crI.setMatrixAt(t.id, M4.compose(PO.set(t.x, th + cr * 0.85, t.z), Q, SC.set(cr, cr * 1.15, cr))); } });
  [cypI, crI, trI].forEach(m => { m.instanceMatrix.needsUpdate = true; });
}
const front = grp => { const P = PLANT[grp]; let best = null; TREES.forEach(t => { if (t.grp === grp && t.k <= P && (!best || t.k > best.k)) best = t; }); return best; };

// ---------- recortes ----------
const SPR = [];
function spr(key, x, z, h, opts = {}) {
  const t = T[key], m = new THREE.SpriteMaterial({map: t, alphaTest: 0.5, fog: opts.fog ?? true});
  const s = new THREE.Sprite(m); s.center.set(0.5, opts.mid ? 0.5 : 0); s.userData.ar = t.image.width / t.image.height; s.userData.h = h; s.userData.flip = opts.flip ? -1 : 1;
  s.scale.set(h * s.userData.ar * s.userData.flip, h, 1); s.position.set(x, opts.y ?? 0, z); s.layers.set(L.AIR); scene.add(s);
  m.userData.base = C(opts.tint || '#ffffff'); m.userData.glow = !!opts.glow; SPR.push(m); return s;
}
function setH(s, h) { s.userData.h = h; s.scale.set(h * s.userData.ar * s.userData.flip, h, 1); }
const MVS = [];
function veh(key, x, z, h, yaw, opts = {}) { const s = spr('piedra', x, z, h, opts); s.material.map = VIEWS[key][0]; s.userData.key = key; s.userData.yaw = yaw; MVS.push(s); return s; }
const vR = new THREE.Vector3();
function views() { camera.updateMatrixWorld(); vR.setFromMatrixColumn(camera.matrixWorld, 0); vR.y = 0; vR.normalize();
  for (const s of MVS) { if (!s.visible) continue; const fx = Math.sin(s.userData.yaw), fz = Math.cos(s.userData.yaw), cx = camera.position.x - s.position.x, cz = camera.position.z - s.position.z, cl = Math.hypot(cx, cz) || 1;
    const a = Math.atan2(fx * vR.x + fz * vR.z, (fx * cx + fz * cz) / cl), k = Math.min(4, Math.round(Math.abs(a) / (Math.PI / 4))), t = VIEWS[s.userData.key][k];
    s.material.map = t; s.userData.ar = t.image.width / t.image.height; s.userData.flip = a < 0 ? -1 : 1; setH(s, s.userData.h); } }
const HOUSE = veh('casa-estancia', 6, 19.6, 3.6, Math.PI), MILL = veh('molino', -1.5, 21.6, 6.2, Math.PI), TRAC = veh('tractor', 12.4, 17.6, 1.7, -2.2), BIKE = veh('bicicleta', 9.8, 17.9, 0.95, -1.4);
const TRUCK = veh('camioneta-70s', -13.2, 30, 1.75, Math.PI / 2), BARROW = veh('carretilla', -20.5, -2.1, 0.78, Math.PI / 2 + 0.3);
const PLANE = veh('avion-pasajeros', 0, 0, 4.6, 0, {fog: false, tint: '#d8d8dc'}), CESSNA = veh('avioneta', 0, 0, 2.0, 0, {fog: false, tint: '#d8d8dc'});
const tools = {pala: spr('pala', -19.2, -0.15, 1.05), caja: spr('caja-plantines', -19.75, 1.85, 0.42), reg: spr('regadera', -19.7, -3.15, 0.42), balde: spr('balde', -20.7, 3.05, 0.38), pl: spr('plantin', -19.1, 1.3, 0.32)};
const gate = spr('tranquera', 6, 29.0, 1.25), mail = spr('buzon-rural', 7.9, 29.4, 1.15), flowers = spr('flores-silvestres', -0.6, 20.4, 0.8), rocks = [spr('piedra', -22.6, -1.6, 0.45), spr('piedra', 3.2, 17.0, 0.4)];
const posts = []; for (let x = -24; x <= 4; x += 2.6) posts.push(spr('poste-alambrado', x, 28.6, 1.15));
const wireM = new THREE.LineBasicMaterial({color: '#6a6058'}); [0.45, 0.8].forEach(y => { const g = new THREE.BufferGeometry().setFromPoints([V(-24, y, 28.6), V(4, y, 28.6)]); scene.add(new THREE.Line(g, wireM)); });

// ---------- brillos, lluvia, globo de pensamiento, letrero ----------
const glowT = tex(256, 256, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,240,1)'); r.addColorStop(0.18, 'rgba(255,230,150,0.95)');
  r.addColorStop(0.45, 'rgba(255,190,90,0.35)'); r.addColorStop(1, 'rgba(255,160,60,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const glowS = (s, col = '#ffffff') => { const m = new THREE.Sprite(new THREE.SpriteMaterial({map: glowT, transparent: true, depthWrite: false, fog: false, toneMapped: false, color: col, blending: THREE.AdditiveBlending}));
  m.scale.set(s, s, 1); m.layers.set(L.AIR); scene.add(m); m.visible = false; return m; };
const winG = [glowS(1.1, '#ffc46a'), glowS(1.1, '#ffc46a')], spark = [glowS(3, '#fff2b0'), glowS(3, '#bff6ff'), glowS(3, '#fff2b0')], sunG = glowS(14, '#ffcf8a'), flash = glowS(60, '#dfe8ff');
const puffT = tex(128, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(0.5, 'rgba(255,255,255,0.4)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h); });
const fall = (n, col, size) => { const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), seed = Array.from({length: n}, () => [rnd(), rnd(), rnd()]); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.PointsMaterial({color: col, size, transparent: true, opacity: 0.8, depthWrite: false, map: puffT}); const pts = new THREE.Points(g, m); pts.layers.set(L.AIR); pts.frustumCulled = false; scene.add(pts);
  return {pts, upd(c, t, speed, span = 14) { for (let i = 0; i < n; i++) { const [a, b, cc] = seed[i]; p[i * 3] = c.x + (a - 0.5) * span + Math.sin(t * 0.7 + i) * 0.2; p[i * 3 + 2] = c.z + (b - 0.5) * span;
    p[i * 3 + 1] = c.y + 7 - ((cc * 9 + t * speed) % 9); } g.attributes.position.needsUpdate = true; }}; };
const RAIN = fall(1400, '#c8d4e8', 0.05), POLLEN = fall(260, '#fff0b8', 0.06);
const bubble = (() => { const im = T['guitarra-aerea'].image, t = tex(512, 640, (g, w, h) => { g.lineWidth = 12; g.strokeStyle = INK; g.fillStyle = '#fffaf0';
    [[150, 600, 26], [205, 548, 40]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); });
    g.beginPath(); g.arc(256, 256, 236, 0, 7); g.fill(); g.stroke(); g.save(); g.beginPath(); g.arc(256, 256, 210, 0, 7); g.clip(); g.drawImage(im, 46, 46, 420, 420); g.restore(); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: t, transparent: true, depthWrite: false, fog: false})); s.layers.set(L.AIR); s.center.set(0.2, 0); scene.add(s); s.visible = false; return s; })();
const label = (txt, col) => { const t = tex(1024, 256, (g, w, h) => { g.font = '900 150px Arial Black, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 22; g.strokeStyle = INK;
  g.strokeText(txt, w / 2, h / 2); g.fillStyle = col; g.fillText(txt, w / 2, h / 2); }); const s = new THREE.Sprite(new THREE.SpriteMaterial({map: t, transparent: true, depthTest: false, fog: false, toneMapped: false}));
  s.layers.set(L.AIR); s.renderOrder = 50; scene.add(s); s.visible = false; return s; };
const KM = label('+1 KM', '#ffe27a');

// ---------- luz ----------
const hemi = new THREE.HemisphereLight('#fff6e6', '#6a7a44', 1.05); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d0', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 160; scene.add(sun, sun.target);
const ENV = {
  dia: {pan: 'cielo-dia', sun: '#fff4e0', si: 2.7, dir: [0.5, 0.8, 0.45], sky: '#eef6ff', gnd: '#7a8a50', hi: 1.15, fog: '#e4ecf2', fd: 0.004, tint: '#ffffff', night: 0},
  amanecer: {pan: 'cielo-amanecer', sun: '#ffcf98', si: 2.6, dir: [0.7, 0.32, -0.55], sky: '#ffe6d4', gnd: '#6a6a48', hi: 1.1, fog: '#f4dcc8', fd: 0.005, tint: '#fff2e6', night: 0},
  atardecer: {pan: 'cielo-atardecer', sun: '#ffb070', si: 2.8, dir: [-0.8, 0.33, -0.35], sky: '#ffd8b0', gnd: '#6a5a3a', hi: 1.05, fog: '#f2c8a0', fd: 0.005, tint: '#fff0e0', night: 0},
  noche: {pan: 'cielo-noche-estrellas', sun: '#93a4e6', si: 1.0, dir: [-0.3, 0.8, 0.45], sky: '#6e78bc', gnd: '#3a3a30', hi: 1.0, fog: '#2a3048', fd: 0.008, tint: '#a8acd4', night: 1},
  tormenta: {pan: 'cielo-tormenta', sun: '#a8b0c8', si: 0.95, dir: [-0.3, 0.8, 0.4], sky: '#8088a8', gnd: '#3a3a34', hi: 0.95, fog: '#4a5062', fd: 0.012, tint: '#a8acc0', night: 1},
};
const CUR = {env: 'dia', sb: 30, fc: [0, 0, 0]}; var NOW = 0;
const tintC = new THREE.Color();
function light(bolt = 0) {
  const e = ENV[CUR.env]; const dir = V(...e.dir).normalize(), fc = V(...CUR.fc); tintC.set(e.tint);
  sky.material.map = PAN[e.pan]; scene.background.copy(PANC[e.pan]); sky.position.set(camera.position.x, 62, camera.position.z); sun.color.set(e.sun); sun.intensity = e.si + bolt * 4; sun.target.position.copy(fc); sun.position.copy(fc).addScaledVector(dir, 70);
  const sc = sun.shadow.camera; if (sc.right !== CUR.sb) { sc.left = sc.bottom = -CUR.sb; sc.right = sc.top = CUR.sb; sc.updateProjectionMatrix(); }
  hemi.color.set(e.sky); hemi.groundColor.set(e.gnd); hemi.intensity = e.hi + bolt * 1.5; scene.fog.color.set(e.fog); scene.fog.density = e.fd;
  SPR.forEach(m => { m.color.copy(m.userData.base); if (!m.userData.glow) m.color.multiply(tintC); if (bolt) m.color.multiplyScalar(1 + bolt); });
  winG.forEach((g, i) => { g.visible = e.night > 0.5; g.position.set(6 + (i ? 1.05 : -1.05), 1.45, 18.95); g.scale.setScalar(1.3 * (0.92 + 0.08 * Math.sin(NOW * 7 + i))); });
}

// ---------- personas (2D: de frente, o de espaldas con su nuca) ----------
const FIG = h => h * 2100 / 2000;
const mk = (looks, h) => { const m = L.person({hat: false, apron: false, flour: false, zip: false, holding: 'none', buttons: true, tie: null, ...looks}, [0, 0, 0], h, 0.14);
  return {m, sh: scene.children[scene.children.length - 1], h}; };
const P = {
  pedro: {...mk({seed: 5, hair: '#2a1a10', top: '#4a6a8a', topShade: '#36506a', face: 'happy'}, 1.72), hairB: '#3a2416', must: '#2a1a10'},
  grace: {...mk({seed: 11, hair: '#6a3a1a', top: '#d0506a', topShade: '#a83a52', buttons: false, face: 'happy'}, 1.6), hairL: '#6a3a1a'},
  k1: mk({seed: 21, hair: '#3a2414', top: '#e2b23a', topShade: '#b88a20', buttons: false, face: 'happy'}, 1.2),
  k2: {...mk({seed: 23, hair: '#6a3a1a', top: '#4aa0a0', topShade: '#367a7a', buttons: false, face: 'happy'}, 1.06), hairL: '#6a3a1a'},
  k3: mk({seed: 27, hair: '#2a1a10', top: '#c8402e', topShade: '#9a2e20', buttons: false, face: 'happy'}, 0.95),
  k4: {...mk({seed: 31, hair: '#8a5a2a', top: '#8a6ab8', topShade: '#6a4e94', buttons: false, face: 'happy'}, 0.84), hairL: '#8a5a2a'},
  viejo: {...mk({seed: 5, hair: '#dcd8d0', top: '#6a5a48', topShade: '#54463a', face: 'tired'}, 1.68), hairB: '#cfcac0', must: '#ece8e0'},
  v1: {...mk({seed: 41, hair: '#3a2a1a', top: '#a07a40', topShade: '#7a5a2a', face: 'smirk'}, 1.7), must: '#3a2a1a'},
  v2: mk({seed: 43, hair: '#5a4030', top: '#5a7a4a', topShade: '#445e38', face: 'shock'}, 1.64),
};
const PP = Object.values(P);
function put(p, x, z) { p.m.position.set(x, FIG(p.h) / 2, z); p.sh.position.set(x, 0.012, z + 0.02); p.on = true; p.g = 0; }
function hide(p) { p.m.position.set(0, -60, 0); p.sh.position.set(0, -60, 0); p.on = false; }
function overlay(p, kind) {
  const g = p.m.userData.canvas.getContext('2d'); g.save(); g.lineWidth = 11; g.strokeStyle = INK; g.lineJoin = 'round';
  if (kind === 'espalda') { g.beginPath(); g.ellipse(500, 760, 262, 234, 0, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.ellipse(500, 760, 246, 218, 0, 0, 7); g.save(); g.clip();
    g.fillStyle = '#efe0d2'; g.fillRect(200, 520, 600, 500); const sh2 = g.createRadialGradient(430, 640, 60, 500, 760, 300); sh2.addColorStop(0, 'rgba(255,255,255,0)'); sh2.addColorStop(1, 'rgba(150,120,110,0.5)'); g.fillStyle = sh2; g.fillRect(200, 520, 600, 500);
    g.fillStyle = p.hairB || '#6a4428'; g.beginPath(); g.moveTo(246, 800); g.bezierCurveTo(262, 470, 738, 470, 754, 800); g.bezierCurveTo(650, 840, 350, 840, 246, 800); g.fill();
    g.strokeStyle = 'rgba(255,232,205,0.25)'; g.lineWidth = 14; for (const dx of [-90, 0, 90]) { g.beginPath(); g.moveTo(500 + dx, 560); g.quadraticCurveTo(500 + dx * 1.3, 700, 500 + dx * 1.1, 840); g.stroke(); }
    g.restore(); }
  else if (kind === 'boina') { g.beginPath(); g.ellipse(500, 556, 262, 66, -0.06, 0, 7); g.fillStyle = '#26283a'; g.fill(); g.stroke();
    g.beginPath(); g.ellipse(500, 588, 236, 26, 0, 0, Math.PI); g.fillStyle = '#1a1c2a'; g.fill(); g.stroke();
    g.beginPath(); g.ellipse(486, 492, 13, 20, 0.2, 0, 7); g.fillStyle = '#26283a'; g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.ellipse(410, 534, 70, 16, -0.1, 0, 7); g.fill(); }
  else if (kind === 'bigote') { g.fillStyle = p.must; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(500, 838); g.bezierCurveTo(500 + sx * 40, 822, 500 + sx * 88, 836, 500 + sx * 96, 868);
      g.bezierCurveTo(500 + sx * 66, 860, 500 + sx * 34, 858, 500, 856); g.closePath(); g.fill(); g.lineWidth = 7; g.stroke(); } }
  else if (kind === 'pelo') { g.save(); g.beginPath(); g.rect(0, 0, 1400, 2100); g.ellipse(500, 760, 250, 222, 0, 0, 7); g.clip('evenodd'); g.fillStyle = p.hairL;
    for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(500 + sx * 200, 600); g.bezierCurveTo(500 + sx * 330, 700, 500 + sx * 320, 1000, 500 + sx * 290, 1140);
      g.bezierCurveTo(500 + sx * 240, 1150, 500 + sx * 200, 1100, 500 + sx * 210, 1020); g.bezierCurveTo(500 + sx * 230, 900, 500 + sx * 240, 760, 500 + sx * 200, 600); g.fill(); g.stroke(); }
    g.restore(); g.beginPath(); g.moveTo(262, 712); g.bezierCurveTo(272, 520, 728, 520, 738, 712); g.bezierCurveTo(660, 640, 580, 646, 520, 700); g.bezierCurveTo(470, 650, 360, 640, 262, 712);
    g.fillStyle = p.hairL; g.fill(); g.stroke(); }
  g.restore(); p.m.userData.tex.needsUpdate = true;
}
function pose(p, set, kinds = []) { L.face(p.m); L.act(p.m, set); kinds.forEach(k => overlay(p, k)); }
const pedroK = ['boina', 'bigote'], viejoK = ['boina', 'bigote'], backK = ['espalda', 'boina'];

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
const B = {hook1: 4.94, arg: 7.92, fam: 9.72, avion: 12.9, dice: 15.78, loco: 19.64, muere: 21.22, anos25: 24.2, destro: 25.94, decide: 27.02, cumplir: 28.76, planta: 30.22,
  cip: 31.62, euc: 33.1, est: 34.32, anos: 35.84, vecinos: 38.34, crec: 40.38, pilotos: 42.02, km: 45.96, sat: 49.28, nunca: 51.42, porque: 53.82, terror: 54.84, carta: 57.24, end: 61.4};
const PLANT = {out: 0, str: 0, star: 0};
function growth(t) {
  if (t < B.arg) return [{out: 1, str: 1, star: 1}, 1];
  if (t < B.planta) return [{out: -1, str: -1, star: -1}, 0];
  const p = {out: t < B.cip ? 0.05 + 0.04 * at(t, B.planta, B.cip) : 0.09 + 0.91 * smooth(at(t, B.cip, B.euc - 0.1)), str: t < B.euc ? -1 : smooth(at(t, B.euc, B.est - 0.1)), star: t < B.est ? -1 : smooth(at(t, B.est, B.est + 1.2))};
  const G = t < B.cip ? 0.13 : t < B.anos ? 0.3 : t < B.vecinos ? lerp(0.3, 0.6, at(t, B.anos, B.vecinos)) : t < B.crec ? 0.62 : t < B.pilotos ? lerp(0.62, 1, smooth(at(t, B.crec, B.pilotos - 0.2))) : 1;
  return [p, G]; }
const plane = (s, A, Bp, u) => { const p = A.clone().lerp(Bp, u); s.position.copy(p); s.userData.yaw = Math.atan2(Bp.x - A.x, Bp.z - A.z); s.visible = true; return p; };
const PA = [V(-12, 24, -10), V(-58, 24, -50)], CA = [V(-34, 15, 24), V(26, 15, -16)], TA = [V(-25, 4.2, 9), V(-27.5, 4.9, -11)];

// ---------- la historia ----------
function story(t) {
  const env = ENV[CUR.env], bolt = CUR.env === 'tormenta' ? Math.max(0, 1 - Math.abs(t - 22.0) * 9, 1 - Math.abs(t - 23.5) * 9, 0.7 - Math.abs(t - 26.4) * 8) : 0;
  light(bolt); flash.visible = bolt > 0.05; if (flash.visible) { flash.position.copy(camera.position).add(camera.getWorldDirection(V(0, 0, 0)).multiplyScalar(30)).add(V(0, 8, 0)); flash.material.opacity = bolt * 0.6; }
  const [pl, G] = growth(t); Object.assign(PLANT, pl); forest(pl, G);
  // brillos donde se planta
  spark.forEach(s => { s.visible = false; });
  if (t >= B.cip && t < B.anos) ['out', 'str', 'star'].forEach((grp, i) => { const f = PLANT[grp] > 0 && PLANT[grp] < 1 ? front(grp) : null; if (!f) return; const s = spark[i]; s.visible = true;
    s.position.set(f.x, 1.2, f.z); s.scale.setScalar(4.5 * (0.85 + 0.15 * Math.sin(t * 20 + i))); });
  // la casa y el campo
  [HOUSE, MILL, TRAC, BIKE].forEach(s => { s.visible = true; s.position.y = 0; });
  TRUCK.visible = t >= B.vecinos && t < B.crec; BARROW.visible = t >= B.planta && t < B.cip; Object.values(tools).forEach(s => { s.visible = BARROW.visible; });
  flowers.visible = t >= B.muere; PLANE.visible = CESSNA.visible = false;
  if (t >= B.avion && t < B.dice) plane(PLANE, PA[0], PA[1], at(t, B.avion, B.dice));
  if (t >= B.pilotos && t < B.sat) plane(CESSNA, CA[0], CA[1], at(t, B.pilotos, B.sat + 1.5));
  if (t >= B.terror && t < B.carta) { const p = plane(CESSNA, TA[0], TA[1], smooth(at(t, B.terror + 0.2, B.carta))); CESSNA.position.y += 0.2 * Math.sin(t * 3); }
  bubble.visible = t >= B.dice + 0.9 && t < B.loco; if (bubble.visible) { const k = smooth(at(t, B.dice + 0.9, B.dice + 1.3)); bubble.position.set(5.62, 1.62, 15.6); bubble.scale.set(0.72 * k, 0.9 * k, 1); }
  KM.visible = t >= 47.0 && t < B.sat; if (KM.visible) { const k = smooth(at(t, 47.0, 47.5)); KM.position.set(2, 8 + 2 * k, 0); KM.scale.set(16 * k, 4 * k, 1); }
  sunG.visible = false; if (sunG.visible) { const d = V(...env.dir).normalize(); sunG.position.copy(camera.position).addScaledVector(d, 60); sunG.scale.setScalar(16); }
  RAIN.pts.visible = t >= B.muere && t < B.decide; POLLEN.pts.visible = (t >= B.fam && t < B.dice) || (t >= B.planta && t < B.cip) || t >= B.nunca;
  const cf = camera.position.clone().add(camera.getWorldDirection(V(0, 0, 0)).multiplyScalar(5)); RAIN.upd(cf, t, 15); POLLEN.upd(cf, t, 0.5, 10);

  // ---- personas ----
  PP.forEach(hide);
  if (t >= B.hook1 && t < B.arg) { put(P.viejo, -21.2, 0.3); pose(P.viejo, {face: 'tired'}, backK); }
  if (t >= B.fam && t < B.avion) { const row = [['pedro', 4.0], ['grace', 4.85], ['k1', 5.7], ['k2', 6.4], ['k3', 7.0], ['k4', 7.55]];
    row.forEach(([k, x], i) => { const p = P[k]; put(p, x, 15.6 + (i % 2) * 0.05); pose(p, {face: 'happy', bob: i > 1 ? 14 * Math.abs(Math.sin(t * 7 + i)) : 0, blink: t > 11 + i * 0.2 && t < 11.12 + i * 0.2},
      k === 'pedro' ? pedroK : p.hairL ? ['pelo'] : []); }); }
  if (t >= B.dice && t < B.loco) { put(P.grace, 5.2, 15.6); pose(P.grace, {face: t > B.dice + 0.9 ? 'smirk' : 'happy', tilt: 4, blink: t > 17.6 && t < 17.72}, ['pelo']); }
  if (t >= B.loco && t < B.muere) { put(P.pedro, 4.2, 15.6); pose(P.pedro, {face: 'happy', bob: 10 * Math.abs(Math.sin(t * 10)), tilt: -6 + 4 * Math.sin(t * 8)}, pedroK); }
  if (t >= B.destro && t < B.decide) { put(P.pedro, 4.0, 17.0); pose(P.pedro, {face: 'down', tilt: -8, blink: t > 26.5 && t < 26.62}, pedroK); }
  if (t >= B.decide && t < B.planta) { put(P.pedro, -3, 11.5); if (t < B.cumplir) pose(P.pedro, {face: 'tired'}, backK); else pose(P.pedro, {face: 'smirk', tilt: 3}, pedroK); }
  if (t >= B.planta && t < B.cip) { const C2 = [['k1', -19.95, -3.5, 'happy', [-19.7, 0.35, -3.2]], ['pedro', -19.65, -0.8, 'smirk', [-19.25, 0.9, -0.2]], ['k2', -19.95, 1.05, 'happy', [-19.75, 0.35, 1.7]],
      ['k3', -20.25, 2.45, 'happy', null], ['k4', -20.6, 3.55, 'happy', null]];
    C2.forEach(([k, x, z, f, r], i) => { const p = P[k]; put(p, x, z); pose(p, {face: f, reach: r || undefined, bob: k === 'pedro' ? 18 * Math.abs(Math.sin(t * 5)) : 6 * Math.abs(Math.sin(t * 6 + i)), lean: k === 'pedro' ? 4 : 0},
      k === 'pedro' ? pedroK : p.hairL ? ['pelo'] : []); }); }
  if (t >= B.vecinos && t < B.crec) { put(P.v1, -9.3, 31.4); pose(P.v1, {face: 'smirk', bob: 10 * Math.abs(Math.sin(t * 9)), tilt: 6}, ['boina', 'bigote']);
    put(P.v2, -8.1, 31.6); pose(P.v2, {face: t < 39.3 ? 'shock' : 'happy', bob: t < 39.3 ? 0 : 10 * Math.abs(Math.sin(t * 9 + 1)), reach: [-8.0, 1.5, 28]}); }
  if (t >= B.nunca && t < B.terror) { put(P.viejo, -21.2, 0.3); pose(P.viejo, {face: t < B.porque ? 'down' : 'tired', tilt: t < B.porque ? -6 : 4, blink: t > 52.6 && t < 52.72}, viejoK); }
  if (t >= B.terror && t < B.carta) { put(P.viejo, -21.2, 0.3); pose(P.viejo, {face: 'shock', lean: 3 * Math.sin(t * 38), tilt: 5}, viejoK); }
  if (t >= B.carta) { put(P.viejo, -21.2, 0.3); pose(P.viejo, {face: 'tired'}, backK); }
  views();
}

// ---------- cámara ----------
const arc = (c, r, th, y) => { camera.position.set(c[0] + r * Math.sin(th), y, c[2] + r * Math.cos(th)); camera.lookAt(...c); };
const look = (a, b, la, lb) => k => { camera.position.set(...mix(a, b, smooth(k))); camera.lookAt(...mix(la, lb || la, smooth(k))); };
const top = (c, y, th) => { camera.position.set(c[0] - 0.12 * y * Math.cos(th), y, c[2] - 0.12 * y * Math.sin(th)); camera.lookAt(...c); };
const shot = (from, to, env, cam, focus, zoom = {start: 0.92, creep: 0.08}, sb = 30) => ({from, to, zoom, focusOn: () => focus(),
  camera(t, k) { NOW = t; CUR.env = typeof env === 'function' ? env(t) : env; CUR.sb = sb; const f = focus(); CUR.fc = [f[0], 0, f[2]]; cam(k, t); story(t); }});
const shake = a => { camera.position.x += a * Math.sin(NOW * 47); camera.position.y += a * Math.sin(NOW * 61); };
const faceOf = p => [p.m.position.x, FIG(p.h) * 0.47, p.m.position.z];

const WORDS = `Este|0 hombre|0.2 plantó|0.4 7.000|0.82 árboles|1.28 para|1.58 dibujar|1.76 una|2.08 guitarra|2.22 gigante|2.66 que|3.18 se|3.5 ve|3.66 desde|3.76 el|3.88 cielo.|4.1 ¿Y|4.94 lo|5.1 más|5.18 loco?|5.3 Él|6.1 nunca|6.24 la|6.54 vio.|6.7
Argentina,|7.92 1977.|8.4 Pedro|9.72 y|9.98 Graciela|10.14 viven|10.48 en|10.68 un|10.78 campo|10.86 de|11.08 la|11.22 pampa|11.3 con|11.54 sus|11.7 cuatro|11.86 hijos.|12.06 Un|12.9 día,|13.02 volando|13.18 en|13.58 avión,|13.7 ella|14.26 ve|14.3 un|14.4 campo|14.52 con|14.8 forma|15.04 de|15.28 balde|15.44
y|15.78 le|16.04 dice:|16.12 «Nosotros|16.82 deberíamos|17.12 tener|17.58 uno|17.84 con|18.02 forma|18.24 de|18.46 guitarra».|18.6 A|19.64 él|19.78 le|19.84 pareció|19.92 una|20.14 locura.|20.24 Ese|21.22 mismo|21.48 año,|21.7 Graciela|22.34 muere|22.72 de|23.16 repente.|23.3
Tenía|24.2 25|24.46 años.|24.86 Pedro|25.94 queda|26.28 destrozado.|26.44 Y|27.02 entonces|27.84 decide|28.1 cumplirle|28.76 el|29.38 sueño.|29.52 Con|30.22 sus|30.52 hijos|30.64 empieza|30.84 a|31.12 plantar:|31.3 cipreses|31.62 para|32.2 el|32.34 contorno,|32.46
eucaliptos|33.1 para|33.48 las|33.6 cuerdas,|33.76 una|34.32 estrella|34.44 en|34.84 el|34.92 centro.|35.04 Árbol|35.84 por|36.2 árbol,|36.52 durante|37.2 años.|37.3 Los|38.34 vecinos|38.48 pensaban|38.68 que|39.0 se|39.1 había|39.18 vuelto|39.3 loco.|39.54
Pero|40.38 los|40.72 árboles|40.86 crecieron.|41.06 Y|42.02 un|42.1 día,|42.2 los|42.62 pilotos|42.66 que|42.94 pasaban|43.02 por|43.3 encima|43.42 empezaron|43.7 a|44.3 ver|44.38 algo|44.52 imposible:|44.7 una|45.96 guitarra|46.16 de|46.56 más|46.72 de|46.8 un|46.94 kilómetro|47.12
en|47.68 medio|47.84 del|48.0 campo.|48.2 Hoy|49.28 cualquiera|49.46 puede|49.8 verla|49.96 desde|50.24 un|50.34 satélite.|50.46 Pero|51.42 Pedro…|51.82 nunca.|52.02 ¿Por|53.82 qué?|54.06 Porque|54.84 Pedro|55.06 le|55.28 tenía|55.44 terror|55.66 a|56.04 volar.|56.22
Construyó|57.24 la|57.68 carta|57.78 de|57.98 amor|58.12 más|58.3 grande|58.54 del|58.86 mundo…|59.04 y|60.12 nunca|60.2 subió|60.34 a|60.5 leerla.|60.66`
  .split(/\s+/).map(s => { const [w, a] = s.split('|'); return [w, +a]; });
const CAPS = []; { let cur = [], end = B.end;
  const flush = (nextT) => { if (!cur.length) return; CAPS.push([cur[0][1], Math.min(nextT, cur[cur.length - 1][1] + 1.1), cur.map(w => w[0]).join(' ')]); cur = []; };
  WORDS.forEach(([w, a], i) => { const txt = cur.map(c => c[0]).concat(w).join(' '); if (cur.length && txt.length > 16) flush(a); cur.push([w, a]); if (/[.?…»:,]$/.test(w) && txt.length > 9) flush(WORDS[i + 1] ? WORDS[i + 1][1] : end); });
  flush(end); }
const DN = t => Math.floor((t - B.anos) / 0.32) % 2 ? 'noche' : 'dia';
const GC = [2, 0, 0];

L.play({
  seconds: B.end, fade: 0, captions: CAPS,
  shots: [
    // gancho: la guitarra de árboles vista desde el cielo, al atardecer
    shot(0, B.hook1, 'atardecer', k => { const y = lerp(50, 38, smooth(k)), th = lerp(0.0, 0.5, smooth(k)); top([GC[0] - 1.5 * k, 0, GC[2]], y, th); }, () => GC, {start: 0.95, creep: 0.06}, 34),
    // …y él nunca la vio: de espaldas, frente a sus árboles
    shot(B.hook1, B.arg, 'atardecer', look([-24.6, 1.5, 1.0], [-23.4, 1.45, 0.75], [-12, 1.7, -0.2]), () => faceOf(P.viejo), {start: 0.95, creep: 0.08}, 16),
    // Argentina, 1977: la pampa vacía
    shot(B.arg, B.fam, 'amanecer', k => arc([5, 1, 17], 22, 2.75 - 0.5 * smooth(k), 11 - 3 * k), () => [5, 1, 17], {start: 0.92, creep: 0.04}, 34),
    // Pedro, Graciela y sus cuatro hijos frente a la estancia
    shot(B.fam, B.avion, 'dia', look([4.9, 1.3, 7.9], [6.3, 1.3, 8.3], [5.8, 1.3, 17]), () => faceOf(P.grace), {start: 0.95, creep: 0.06}, 18),
    // volando en avión, ella ve un campo con forma de balde
    shot(B.avion, B.dice, 'dia', k => { const u = at(NOW, B.avion, B.dice), p = PA[0].clone().lerp(PA[1], u); camera.position.set(p.x + 14 - 2 * k, p.y + 6 + 5 * k, p.z + 12);
      camera.lookAt(...mix([p.x, p.y - 3, p.z], [-40, 0, -39], 0.45 * smooth(at(NOW, 13.6, 15.2)))); }, () => [-40, 0, -39], {start: 0.92, creep: 0.05}, 34),
    // «nosotros deberíamos tener uno con forma de guitarra»
    shot(B.dice, B.loco, 'dia', look([5.35, 1.55, 12.0], [5.4, 1.55, 12.5], [5.5, 1.62, 15.6]), () => faceOf(P.grace), {start: 0.95, creep: 0.1, punches: [[16.82, 0.06, 0.3]]}, 14),
    // a él le pareció una locura
    shot(B.loco, B.muere, 'dia', look([4.1, 1.5, 13.1], [4.2, 1.5, 13.5], [4.2, 1.5, 15.6]), () => faceOf(P.pedro), {start: 0.95, creep: 0.1}, 14),
    // ese mismo año, Graciela muere de repente (tormenta de noche)
    shot(B.muere, B.anos25, 'tormenta', look([6, 1.4, 7.5], [6, 1.7, 10.5], [6, 1.9, 19.5]), () => [6, 1.5, 19.6], {start: 0.92, creep: 0.06}, 18),
    // tenía veinticinco años: el molino y sus flores bajo la lluvia
    shot(B.anos25, B.destro, 'tormenta', look([-4.2, 1.1, 16.6], [-3.4, 1.3, 17.6], [-0.9, 2.2, 21.2]), () => [-0.6, 0.5, 20.4], {start: 0.95, creep: 0.06}, 14),
    // Pedro queda destrozado
    shot(B.destro, B.decide, 'tormenta', look([4.0, 1.45, 14.7], [4.0, 1.45, 15.1], [4.0, 1.45, 17.0]), () => faceOf(P.pedro), {start: 1.0, creep: 0.08}, 14),
    // y entonces decide cumplirle el sueño: de espaldas mirando el campo, al amanecer
    shot(B.decide, B.cumplir, 'amanecer', look([-2.5, 1.55, 14.7], [-2.7, 1.5, 13.9], [-7, 1.1, 0]), () => faceOf(P.pedro), {start: 0.95, creep: 0.06}, 20),
    shot(B.cumplir, B.planta, 'amanecer', look([-3.1, 1.5, 9.0], [-3.05, 1.5, 9.4], [-3, 1.52, 11.5]), () => faceOf(P.pedro), {start: 0.95, creep: 0.1}, 14),
    // con sus hijos empieza a plantar
    shot(B.planta, B.cip, 'dia', look([-23.4, 1.15, -1.4], [-23.3, 1.2, 0.9], [-19.4, 0.75, -0.5], [-19.4, 0.75, 0.7]), () => faceOf(P.pedro), {start: 0.95, creep: 0.05}, 14),
    // cipreses para el contorno, eucaliptos para las cuerdas…
    shot(B.cip, B.est, 'dia', k => { const u = at(NOW, B.cip, B.est); top([GC[0] - 2 * u, 0, GC[2]], lerp(40, 34, smooth(u)), -0.15 + 0.3 * u); }, () => GC, {start: 0.92, creep: 0.04}, 34),
    // …una estrella en el centro
    shot(B.est, B.anos, 'dia', k => { camera.position.set(...mix([-10, 30, 3], [-8.5, 12, 2], smooth(k))); camera.lookAt(-2.4, 0, 0); }, () => [-2.4, 0, 0], {start: 0.92, creep: 0.06}, 24),
    // árbol por árbol, durante años (día y noche)
    shot(B.anos, B.vecinos, DN, k => arc(GC, 27, 0.7 + 1.2 * smooth(k), 15), () => GC, {start: 0.92, creep: 0.04}, 34),
    // los vecinos pensaban que se había vuelto loco
    shot(B.vecinos, B.crec, 'dia', look([-8.4, 1.5, 35.4], [-8.6, 1.45, 34.7], [-8.6, 1.3, 24]), () => faceOf(P.v1), {start: 0.95, creep: 0.08}, 16),
    // pero los árboles crecieron: la cámara sube entre los cipreses
    shot(B.crec, B.pilotos, 'dia', look([-20.2, 0.5, 4.2], [-21.5, 7.5, 6.5], [-12, 1.6, 0.6], [-6, 0.5, 0]), () => [-13, 1, 0], {start: 0.92, creep: 0.05}, 24),
    // y un día los pilotos que pasaban por encima…
    shot(B.pilotos, B.km, 'dia', k => { const u = at(NOW, B.pilotos, B.sat + 1.5), p = CA[0].clone().lerp(CA[1], u); camera.position.set(p.x - 9, p.y + 3.5 + 3 * k, p.z + 10 - 2 * k);
      camera.lookAt(...mix([p.x, p.y, p.z], GC, smooth(at(NOW, 43.4, 45.4)))); }, () => GC, {start: 0.92, creep: 0.05}, 34),
    // una guitarra de más de un kilómetro en medio del campo
    shot(B.km, B.sat, 'dia', k => arc(GC, 31, 3.5 - 0.9 * smooth(k), 30), () => GC, {start: 0.92, creep: 0.04}, 34),
    // hoy cualquiera puede verla desde un satélite
    shot(B.sat, B.nunca, 'dia', k => top(GC, lerp(34, 66, smooth(k)), 0.25 * k), () => GC, {start: 0.95, creep: 0.04}, 40),
    // pero Pedro… nunca
    shot(B.nunca, B.porque, 'atardecer', look([-19.0, 1.45, 1.1], [-19.3, 1.42, 0.95], [-21.2, 1.42, 0.3]), () => faceOf(P.viejo), {start: 0.95, creep: 0.1}, 14),
    // ¿por qué?
    shot(B.porque, B.terror, 'atardecer', look([-19.9, 1.45, 0.75], [-20.0, 1.45, 0.72], [-21.2, 1.45, 0.3]), () => faceOf(P.viejo), {start: 1.0, creep: 0.12}, 14),
    // porque le tenía terror a volar: una avioneta pasa por encima
    shot(B.terror, B.carta, 'atardecer', k => { camera.position.set(...mix([-18.5, 1.15, 1.8], [-18.8, 1.2, 1.6], smooth(k))); camera.lookAt(-21.6, 2.0, 0.1); shake(0.012); }, () => faceOf(P.viejo), {start: 0.95, creep: 0.06}, 16),
    // construyó la carta de amor más grande del mundo… y nunca subió a leerla
    shot(B.carta, B.end, 'atardecer', k => { const u = smooth(k); camera.position.set(lerp(-24.5, -33, u), lerp(1.5, 44, Math.pow(u, 1.4)), lerp(0.9, 0.3, u)); camera.lookAt(...mix([-21.2, 1.4, 0.3], [0, 0, 0], smooth(c01(k * 1.4)))); },
         () => faceOf(P.viejo), {start: 0.95, creep: 0.03}, 36),
  ],
  world(t) {},
});
