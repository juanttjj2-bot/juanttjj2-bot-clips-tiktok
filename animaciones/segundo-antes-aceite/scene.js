// «El segundo antes» · Aceite en llamas. 29.5 s, 9:16. La voz (voz.wav) se mezcla al juntar el video en Actions.
// Dos tomas de la misma cocina: la toma MAL (agua al aceite: bola de fuego) y la toma BIEN (apagar, tapar, no mover).
// Cada plano decide qué toma y qué instante s mostrar: congelar, rebobinar, cámara lenta.
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#2a2030', fog: '#3a2c36', fogDensity: 0.02, exposure: 0.95, focus: 1.8, blur: 6.5,
                    bloom: [0.4, 0.55, 0.85], seed: 57});
const {THREE, scene, camera, rnd, tex, line, brush, shade, paint, add, box, INK, at, mix, smooth, ease} = L;
camera.position.set(0, 1.5, 2.5);
const lerp3 = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
const FONT = '"Arial Rounded MT Bold", "Nunito", "Arial Black", "Segoe UI Black", "DejaVu Sans", sans-serif';

// ---------- texturas ----------
const tiles = tex(1024, 1024, (g, w, h) => {                       // azulejo de metro en la pared
  g.fillStyle = '#7f8a8c'; g.fillRect(0, 0, w, h);
  const rows = 16, bh = h / rows, bw = w / 6;
  for (let r = 0; r < rows; r++) for (let k = -1; k < 7; k++) {
    const x = k * bw + (r % 2) * bw / 2; g.fillStyle = shade('#e9efe9', (rnd() - 0.5) * 0.05); g.fillRect(x + 4, r * bh + 4, bw - 8, bh - 8);
  }
  for (let r = 0; r <= rows; r++) line(g, 0, r * bh, w, r * bh, 3, '#8a7f78');
}, [4, 2]);
const floorTex = tex(1024, 1024, (g, w, h) => {
  const n = 8, t = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = shade((i + j) % 2 ? '#e7dcc6' : '#b8574a', (rnd() - 0.5) * 0.05); g.fillRect(i * t, j * t, t, t); }
  for (let i = 0; i <= n; i++) { line(g, i * t, 0, i * t, h, 4); line(g, 0, i * t, w, i * t, 4); }
}, [4, 4]);
const wallTex = tex(512, 512, (g, w, h) => { g.fillStyle = '#e8c98a'; g.fillRect(0, 0, w, h); brush(g, w, h, '#f0d6a0', 80, 50, 0.3); }, [3, 2]);
const doorsTex = tex(512, 512, (g, w, h) => {                      // frentes de los muebles
  g.fillStyle = '#4f8a7a'; g.fillRect(0, 0, w, h);
  for (const x of [0, w / 2]) { g.fillStyle = '#5c9a88'; g.fillRect(x + 30, 30, w / 2 - 60, h - 60); line(g, x + 30, 30, x + w / 2 - 30, 30, 5); line(g, x + w / 2 - 30, 30, x + w / 2 - 30, h - 30, 6); line(g, x + w / 2 - 30, h - 30, x + 30, h - 30, 6); line(g, x + 30, h - 30, x + 30, 30, 5);
    g.fillStyle = '#d9a441'; g.fillRect(x + (x ? 50 : w / 2 - 70), h / 2 - 40, 16, 80); }
}, [3, 1]);
const sky = tex(512, 512, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#3b3f8c'); grd.addColorStop(0.6, '#e98a5a'); grd.addColorStop(1, '#f4c27a'); g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2a2448'; g.beginPath(); g.moveTo(0, h * 0.8); for (const [x, y] of [[90, 0.7], [180, 0.76], [280, 0.64], [380, 0.72], [512, 0.68]]) g.lineTo(x, h * y); g.lineTo(w, h); g.lineTo(0, h); g.fill();
});
const signTex = tex(1024, 512, (g, w, h) => {                      // el cartel de la regla, pegado en la nevera
  g.fillStyle = '#fff6dc'; g.fillRect(0, 0, w, h); brush(g, w, h, '#f3e6c0', 30, 60, 0.3);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#c0392b'; g.font = `900 120px ${FONT}`; g.fillText('NUNCA AGUA', w / 2, h * 0.32);
  g.fillStyle = '#2f7a4f'; g.font = `900 120px ${FONT}`; g.fillText('SIEMPRE TAPA', w / 2, h * 0.7);
  line(g, 10, 10, w - 10, 10, 12); line(g, w - 10, 10, w - 10, h - 10, 14); line(g, w - 10, h - 10, 10, h - 10, 14); line(g, 10, h - 10, 10, 10, 11);
});

// ---------- materiales ----------
const M = {
  floor: paint({map: floorTex}), wall: paint({map: wallTex}), tiles: paint({map: tiles}), ceil: paint({color: '#e9dcc2'}),
  cab: paint({map: doorsTex}), top: paint({color: '#d8d2c4', roughness: 0.5}), steel: paint({color: '#b9bec4', metalness: 0.45, roughness: 0.35}),
  black: paint({color: '#2b2d33', roughness: 0.4}), pan: paint({color: '#3a3a40', metalness: 0.3, roughness: 0.45}), handle: paint({color: '#1f1b1a'}),
  oil: paint({color: '#e0a83a', roughness: 0.2, emissive: '#8a5a10', emissiveIntensity: 0.3}), fridge: paint({color: '#f1efe8', roughness: 0.4}),
  sky: new THREE.MeshBasicMaterial({map: sky}), sign: paint({map: signTex}), knob: paint({color: '#e9e1cf'}),
  glass: new THREE.MeshStandardMaterial({color: '#cfe8ff', transparent: true, opacity: 0.55, roughness: 0.1}),
  water: new THREE.MeshBasicMaterial({color: '#7cc4ff', toneMapped: false}), steam: new THREE.MeshLambertMaterial({color: '#f4f6fa', transparent: true, opacity: 0.85}),
  smoke: new THREE.MeshLambertMaterial({color: '#6d6670', transparent: true, opacity: 0.7}), lid: paint({color: '#c8ccd2', metalness: 0.5, roughness: 0.3}),
  lamp: new THREE.MeshBasicMaterial({color: '#fff1d0', toneMapped: false}),
};
const FIRE = ['#fff3a8', '#ffd84a', '#ffab2e', '#ff7a1f', '#e8471c'].map(c => { const m = new THREE.MeshBasicMaterial({color: c, toneMapped: false}); m.color.multiplyScalar(1.6); return m; });

// ---------- la cocina: isla en el centro (para girar alrededor), muebles atrás, nevera a la derecha ----------
add(new THREE.PlaneGeometry(8, 8), M.floor, [0, 0, 0], [-Math.PI / 2, 0, 0], false);
add(new THREE.PlaneGeometry(8, 8), M.ceil, [0, 2.7, 0], [Math.PI / 2, 0, 0], false);
box(7, 2.7, 0.2, M.wall, [0, 1.35, -2.7], 0.005); box(0.2, 2.7, 7, M.wall, [-3.1, 1.35, 0], 0.005); box(0.2, 2.7, 7, M.wall, [3.1, 1.35, 0], 0.005);
box(7, 2.7, 0.2, M.wall, [0, 1.35, 3.4], 0.005);
add(new THREE.PlaneGeometry(4.6, 0.7), M.tiles, [-0.4, 1.27, -2.59], [0, 0, 0], false);
box(4.6, 0.88, 0.62, M.cab, [-0.4, 0.44, -2.28], 0.01); box(4.66, 0.05, 0.66, M.top, [-0.4, 0.905, -2.27], 0.01);
box(4.6, 0.7, 0.35, M.cab, [-0.4, 2.0, -2.43], 0.01);
add(new THREE.PlaneGeometry(1.1, 0.75), M.sky, [-1.3, 1.3, -2.58], [0, 0, 0], false);       // ventana sobre el fregadero
for (const [w, hh, x, y] of [[1.2, 0.06, -1.3, 1.69], [1.2, 0.06, -1.3, 0.92], [0.06, 0.8, -1.88, 1.3], [0.06, 0.8, -0.72, 1.3], [0.04, 0.75, -1.3, 1.3]]) box(w, hh, 0.06, M.knob, [x, y, -2.56], 0.01);
box(0.6, 0.06, 0.4, M.steel, [-1.3, 0.92, -2.25], 0.01);
add(new THREE.TorusGeometry(0.1, 0.018, 10, 20, Math.PI), M.steel, [-1.3, 1.08, -2.42], [0, 0, 0]);
box(0.8, 1.9, 0.7, M.fridge, [2.45, 0.95, -2.2], 0.04);
const sign = box(0.6, 0.3, 0.01, M.sign, [2.45, 1.45, -1.845], 0.005);
for (let i = 0; i < 5; i++) add(new THREE.CylinderGeometry(0.04, 0.035, 0.14, 14), paint({color: ['#c0392b', '#f2b632', '#3b8fd9', '#4cab6a', '#e85d9a'][i]}), [-2.3 + i * 0.16, 1.0, -2.3]);
// la isla con la placa
box(1.7, 0.88, 0.9, M.cab, [0, 0.44, 0], 0.01); box(1.76, 0.05, 0.96, M.top, [0, 0.905, 0], 0.01);
box(0.62, 0.02, 0.55, M.black, [0.2, 0.94, -0.05], 0.01);
for (const [dx, dz] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.12], [0.14, 0.12]]) add(new THREE.TorusGeometry(0.07, 0.008, 8, 24), M.steel, [0.2 + dx, 0.952, -0.05 + dz], [Math.PI / 2, 0, 0], false);
const knobs = [0, 1, 2, 3].map(i => add(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 16), M.knob, [0.05 + i * 0.1, 0.78, 0.465], [Math.PI / 2, 0, 0]));
knobs.forEach(k => { const mark = add(new THREE.BoxGeometry(0.006, 0.03, 0.006), M.handle, [0, 0, 0]); k.add(mark); mark.position.set(0, -0.016, 0.018); });
const KNOB = knobs[2];                                               // el del sartén
// el sartén: fondo, aceite, mango hacia la derecha
const PAN = [0.34, 0.95, 0.07];
add(new THREE.CylinderGeometry(0.17, 0.14, 0.06, 32, 1, true), M.pan, [PAN[0], PAN[1] + 0.03, PAN[2]]);
add(new THREE.CylinderGeometry(0.14, 0.14, 0.01, 32), M.pan, [PAN[0], PAN[1] + 0.005, PAN[2]]);
add(new THREE.CylinderGeometry(0.155, 0.155, 0.01, 32), M.oil, [PAN[0], PAN[1] + 0.035, PAN[2]]);
box(0.26, 0.025, 0.04, M.handle, [PAN[0] + 0.29, PAN[1] + 0.05, PAN[2]], 0.01, [0, 0, 0.12]);
// la tapa (toma BIEN) y el vaso de agua (toma MAL)
const lid = new THREE.Group(); scene.add(lid);
const lidMesh = add(new THREE.SphereGeometry(0.18, 28, 10, 0, Math.PI * 2, 0, 0.5), M.lid, [0, 0, 0]); lid.add(lidMesh); lidMesh.position.set(0, -0.155, 0);
const lidKnob = add(new THREE.SphereGeometry(0.025, 12, 8), M.handle, [0, 0, 0]); lid.add(lidKnob); lidKnob.position.set(0, 0.035, 0);
const LID_REST = [0.7, 0.935, 0.3];
const glass = add(new THREE.CylinderGeometry(0.04, 0.034, 0.12, 18, 1, true), M.glass, [0, 0, 0]);
const glassWater = add(new THREE.CylinderGeometry(0.036, 0.032, 0.08, 18), M.water, [0, 0, 0]);
const GLASS_REST = [-0.55, 0.99, 0.22];

// ---------- fuego, agua, vapor, humo ----------
const flames = Array.from({length: 16}, (_, i) => {
  const a = i / 16 * Math.PI * 2 + rnd(), r = 0.03 + rnd() * 0.1;
  const m = add(new THREE.ConeGeometry(0.045, 0.2, 10), FIRE[1 + (i % 4)], [PAN[0] + Math.cos(a) * r, PAN[1] + 0.12, PAN[2] + Math.sin(a) * r], [0, 0, 0], false);
  m.castShadow = false; return {m, a, r, ph: rnd() * 6, h: 0.7 + rnd() * 0.6};
});
const BALL = Array.from({length: 46}, (_, i) => {                  // la bola de fuego: bolas pintadas que suben y se abren
  const m = add(new THREE.SphereGeometry(1, 16, 12), FIRE[i % 5], [0, -5, 0], [0, 0, 0], false); m.castShadow = false;
  return {m, ang: rnd() * Math.PI * 2, out: 0.15 + rnd() * 0.6, up: 0.35 + rnd() * 0.65, size: 0.06 + rnd() * 0.12, lag: rnd() * 0.25};
});
const DROPS = Array.from({length: 16}, (_, i) => ({m: add(new THREE.SphereGeometry(0.018 + (i % 3) * 0.006, 10, 8), M.water, [0, -5, 0], [0, 0, 0], false), at: 2.7 + i * 0.022, j: [(rnd() - 0.5) * 0.06, (rnd() - 0.5) * 0.05, (rnd() - 0.5) * 0.06]}));
const STEAM = Array.from({length: 12}, () => ({m: add(new THREE.SphereGeometry(1, 14, 10), M.steam, [0, -5, 0], [0, 0, 0], false), ang: rnd() * 7, out: 0.05 + rnd() * 0.12, size: 0.04 + rnd() * 0.05}));
const SMOKE = Array.from({length: 10}, (_, i) => ({m: add(new THREE.SphereGeometry(1, 14, 10), M.smoke, [0, -5, 0], [0, 0, 0], false), at: i * 0.18, dx: (rnd() - 0.5) * 0.2}));
[...BALL, ...STEAM, ...SMOKE].forEach(p => p.m.layers.set(L.AIR));

// ---------- luz ----------
scene.add(new THREE.HemisphereLight('#ffe8c8', '#5a4048', 0.9));
const lamp = new THREE.PointLight('#fff1d6', 2.2, 8, 1.4); lamp.position.set(0, 2.5, 0.3); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.radius = 6; scene.add(lamp);
add(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 24), M.lamp, [0, 2.68, 0.3], [0, 0, 0], false);
const sun = new THREE.DirectionalLight('#ffb27a', 0.8); sun.position.set(-1.5, 2.5, -4); sun.target.position.set(0, 0.5, 0); scene.add(sun, sun.target);
const fireLight = new THREE.PointLight('#ff8a2a', 0, 5, 1.6); scene.add(fireLight);

// ---------- Luis ----------
const FIG = h => h * 2100 / 2000;
const luis = L.person({seed: 14, hat: false, hair: '#3b2a1e', top: '#3b6fd0', topShade: '#2a52a3', apron: '#f4f1ea', apronShade: '#d8d0c0',
                       flour: false, buttons: false, zip: false, face: 'happy', holding: 'none'}, [-0.35, 0, 0.75], 1.74, 0.34);
const luisShadow = scene.children[scene.children.length - 1];
const place = (x, z) => { luis.position.set(x, FIG(1.74) / 2, z); luisShadow.position.set(x, 0.005, z + 0.02); };

// ---------- las dos tomas en función de s ----------
const ERUPT = 2.95;                                                  // el agua llega al aceite
const waterArc = (u) => { const a = [-0.15, 1.32, 0.5], b = [PAN[0], PAN[1] + 0.04, PAN[2]], p = lerp3(a, b, u); p[1] += 0.28 * 4 * u * (1 - u); return p; };
function fireAt(level, s, eruption) {
  flames.forEach(({m, a, r, ph, h}) => { const fl = 0.8 + 0.3 * Math.sin(s * 19 + ph);
    m.visible = level > 0.02; m.scale.set(level, level * h * fl, level); m.position.y = PAN[1] + 0.04 + 0.1 * level * h * fl; });
  BALL.forEach(b => { const e = Math.max(0, eruption - b.lag) / (1 - b.lag);
    b.m.visible = e > 0 && e < 1.6;
    if (b.m.visible) { const rise = ease(Math.min(1, e)), fade = e > 1 ? 1 - (e - 1) / 0.6 : 1;
      b.m.position.set(PAN[0] + Math.cos(b.ang) * b.out * rise * 0.9, PAN[1] + 0.1 + b.up * rise * 1.5, PAN[2] + Math.sin(b.ang) * b.out * rise * 0.9);
      b.m.scale.setScalar(b.size * (0.6 + 2.6 * rise) * Math.max(0.05, fade)); } });
}
function wrong(s) {                                                  // toma MAL
  lid.position.set(LID_REST[0], LID_REST[1], LID_REST[2]); lid.rotation.set(0, 0, 0); KNOB.rotation.y = 0;
  const level = s < 0.3 ? 0 : s < ERUPT ? 0.25 + 0.75 * smooth(at(s, 0.3, 1.3)) : 1 - 0.7 * smooth(at(s, ERUPT, 3.3));
  const eruption = s < ERUPT ? 0 : (s - ERUPT) / 0.75;
  fireAt(level, s, eruption);
  fireLight.position.set(PAN[0], PAN[1] + 0.4 + 0.6 * Math.min(1, eruption), PAN[2]); fireLight.intensity = 1.5 * level + 7 * Math.min(1, eruption) * (eruption > 1.3 ? Math.max(0, 1 - (eruption - 1.3)) : 1);
  // el vaso: en la isla, en la mano, lanzado
  const grab = smooth(at(s, 1.6, 2.0)), lift = smooth(at(s, 2.0, 2.5)), toss = ease(at(s, 2.55, 2.72));
  const gp = lerp3(lerp3(lerp3(GLASS_REST, [-0.42, 1.05, 0.5], grab), [-0.2, 1.38, 0.55], lift), [-0.05, 1.28, 0.42], toss);
  glass.position.set(...gp); glass.rotation.set(0, 0, -1.9 * toss); glassWater.position.set(...gp); glassWater.rotation.copy(glass.rotation);
  glassWater.visible = s < 2.7;
  DROPS.forEach(d => { const u = (s - d.at) / 0.24; d.m.visible = u > 0 && u < 1; if (d.m.visible) d.m.position.set(...waterArc(u).map((x, i) => x + d.j[i])); });
  STEAM.forEach((p, i) => { const e = (s - ERUPT - i * 0.01) / 0.3; p.m.visible = e > 0 && e < 2.5;
    if (p.m.visible) { p.m.position.set(PAN[0] + Math.cos(p.ang) * p.out * (1 + e), PAN[1] + 0.06 + 0.25 * e, PAN[2] + Math.sin(p.ang) * p.out * (1 + e)); p.m.scale.setScalar(p.size * (1 + 1.6 * e)); } });
  SMOKE.forEach(p => { p.m.visible = false; });
  place(-0.35, 0.75);
  const hand = s < 1.6 ? undefined : gp;
  L.act(luis, {face: s < 0.7 ? 'happy' : s < 1.5 ? 'shock' : s < ERUPT ? 'angry' : 'shock',
    lean: s > ERUPT ? -12 * smooth(at(s, ERUPT, 3.2)) : s > 2.5 ? 6 : 0, bob: s > ERUPT ? -10 : 0,
    tilt: s < 0.7 ? 5 * Math.sin(s * 3) : s > ERUPT ? -8 : 0, reach: hand, armL: s > ERUPT ? -70 : 0,
    blink: s > 0.45 && s < 0.52});
}
function right(s) {                                                  // toma BIEN
  const knob = smooth(at(s, 0.35, 0.6)); KNOB.rotation.y = -1.6 * knob;
  const pick = smooth(at(s, 0.85, 1.15)), carry = smooth(at(s, 1.15, 1.7));
  const lp = lerp3(lerp3(LID_REST, [0.62, 1.2, 0.32], pick), [PAN[0], PAN[1] + 0.07, PAN[2]], carry); lp[1] += 0.12 * Math.sin(Math.PI * carry);
  lid.position.set(...lp); lid.rotation.set(0.4 * (1 - carry) * pick, 0, 0);
  const level = s < 1.65 ? 0.75 : 0.75 * (1 - smooth(at(s, 1.65, 2.9)));
  fireAt(Math.min(level, s < 1.65 ? 0.75 : 0.22 * (1 - smooth(at(s, 1.65, 2.9)))), s, 0);
  fireLight.position.set(PAN[0], PAN[1] + 0.4, PAN[2]); fireLight.intensity = 1.5 * level;
  glass.position.set(...GLASS_REST); glass.rotation.set(0, 0, 0); glassWater.position.set(...GLASS_REST); glassWater.rotation.set(0, 0, 0); glassWater.visible = true;
  DROPS.forEach(d => { d.m.visible = false; }); STEAM.forEach(p => { p.m.visible = false; });
  SMOKE.forEach(p => { const e = (s - 1.9 - p.at) / 1.4; p.m.visible = e > 0 && e < 1;
    if (p.m.visible) { p.m.position.set(PAN[0] + p.dx * e + 0.12, PAN[1] + 0.12 + 0.9 * e, PAN[2] + 0.05); p.m.scale.setScalar(0.04 + 0.08 * e); } });
  const back = smooth(at(s, 1.9, 2.4));
  place(-0.35 - 0.3 * back, 0.75 + 0.25 * back);
  const reach = s < 0.15 ? undefined : s < 0.7 ? [KNOB.position.x, KNOB.position.y, KNOB.position.z + 0.03] : s < 1.8 ? [lp[0], lp[1] + 0.04, lp[2]] : undefined;
  L.act(luis, {face: s < 2.4 ? 'smirk' : 'happy', reach, lean: back > 0 && back < 1 ? -4 : 0,
    wave: s > 3.2 && !reach ? 30 + 12 * Math.sin(s * 9) : undefined, tilt: s > 2.4 ? 6 : 0, blink: s > 2.6 && s < 2.67});
}

// ---------- cámara ----------
const orbit = (c, r, th, y) => { camera.position.set(c[0] + r * Math.sin(th), y, c[2] + r * Math.cos(th)); camera.lookAt(...c); };
const panTop = [PAN[0], PAN[1] + 0.1, PAN[2]];
const luisFace = () => [luis.position.x, 1.2, luis.position.z];
const rack = (a, b, k) => lerp3(a, b, k);
const S_FREEZE = 3.08, OC = [0.1, 1.35, 0.15];
const shot = (from, to, take, s0, s1, cam, focus, zoom = {start: 0.9, creep: 0.1}, sk = x => x) =>
  ({from, to, zoom, focusOn: () => focus(), camera(t, k) { const s = mix([s0], [s1], sk(k))[0]; cam(k, s); L.face(luis); take(s); }});

L.play({
  seconds: 29.5, fade: 0,
  captions: [[0.05, 0.9, 'Este error'], [0.9, 1.8, 'manda a miles'], [1.8, 2.75, 'al hospital'], [2.85, 4.05, '◀◀ 3 segundos'],
             [4.3, 4.75, 'El aceite'], [4.75, 5.6, 'se prende.'], [5.75, 7.4, 'Y lo primero…'], [7.8, 8.85, '¡le echan agua!'],
             [8.94, 9.6, 'GRAVE ERROR'], [9.6, 11.1, 'El agua se hunde'], [11.3, 12.7, 'hierve al instante'], [12.7, 14.1, 'y lanza el aceite'],
             [14.4, 15.4, 'Una bola de fuego'], [15.4, 16.3, 'en menos de 1 s'], [16.7, 17.35, '✔ Lo correcto:'], [17.5, 18.3, 'apaga la estufa'],
             [18.6, 19.6, 'tapa el sartén'], [19.6, 20.6, 'con tapa o bandeja'], [20.8, 21.8, 'y no lo muevas.'], [22.0, 22.55, 'Sin aire'],
             [22.6, 23.8, 'el fuego se apaga'], [24.1, 24.95, 'Aceite en llamas:'], [25.1, 26.0, 'NUNCA agua'], [26.1, 27.0, 'SIEMPRE tapa'],
             [27.2, 28.1, 'Mándaselo'], [28.1, 29.5, 'a quien cocina']],
  shots: [
    // MAL · congelado: la bola de fuego naciendo, el chorro de agua en el aire; giro casi completo
    shot(0, 2.85, wrong, S_FREEZE, S_FREEZE + 0.01, (k, s) => orbit(OC, 1.9, 0.5 + 5.6 * (0.8 * k + 0.2 * smooth(k)), 1.75), () => panTop, {start: 0.85, creep: 0.06}),
    // rebobinar: el fuego vuelve al sartén, la cámara gira al revés
    shot(2.85, 4.3, wrong, S_FREEZE, 0.0, (k, s) => orbit(OC, 1.9, 6.1 - 2.6 * smooth(k), 1.75 + 0.15 * k), () => panTop, {start: 0.85, creep: 0}, smooth),
    // situación: la cocina desde arriba, el aceite se prende
    shot(4.3, 5.75, wrong, 0.0, 1.4, (k) => { camera.position.set(...mix([1.9, 2.15, 2.3], [1.6, 1.85, 1.95], smooth(k))); camera.lookAt(0.05, 1.0, -0.1); }, () => panTop, {start: 0.9, creep: 0.12}),
    // desde detrás del sartén: las llamas delante, el foco viaja hasta Luis que agarra el vaso
    shot(5.75, 8.9, wrong, 1.4, 2.62, (k) => { camera.position.set(...mix([0.78, 1.18, -0.95], [0.72, 1.16, -0.85], smooth(k))); camera.lookAt(-0.2, 1.08, 0.75); },
         () => rack(panTop, luisFace(), smooth(at(k4(), 0.15, 0.5))), {start: 0.95, creep: 0.14}),
    // MUY LENTO, al ras del sartén: el agua entra, se hunde, hierve; la cámara sube con el fuego
    shot(8.9, 14.1, wrong, 2.62, 3.12, (k) => { camera.position.set(...mix([-0.42, 1.08, 0.45], [-0.36, 1.12, 0.38], smooth(k))); camera.lookAt(...mix([PAN[0], PAN[1] + 0.06, PAN[2]], [PAN[0], PAN[1] + 0.35, PAN[2]], smooth(at(k, 0.6, 1)))); },
         () => panTop, {start: 1.0, creep: 0.2, punches: [[8.95, 0.12, 0.2]]}),
    // la bola de fuego hasta el techo: arco de 160° en cámara lenta
    shot(14.1, 16.5, wrong, 3.12, 3.75, (k) => orbit([0.2, 1.55, 0.05], 2.1, -1.3 + 2.6 * smooth(k), 1.3), () => [PAN[0], 1.7, PAN[2]], {start: 0.82, creep: 0.06}),
    // BIEN · apagar la estufa: la mano en la perilla
    shot(16.5, 18.4, right, 0.0, 0.7, (k) => { camera.position.set(...mix([0.95, 1.2, 1.65], [0.85, 1.15, 1.5], smooth(k))); camera.lookAt(0.05, 0.95, 0.5); },
         () => rack(luisFace(), KNOB.position.toArray(), smooth(at(k6(), 0.25, 0.55))), {start: 0.8, creep: 0.12}),
    // tapar el sartén
    shot(18.4, 20.7, right, 0.7, 1.85, (k) => { camera.position.set(...mix([0.15, 1.5, 1.95], [0.2, 1.42, 1.7], smooth(k))); camera.lookAt(0.0, 1.0, 0.2); }, () => lid.position.toArray(), {start: 0.85, creep: 0.1}),
    // no moverlo: Luis se aparta
    shot(20.7, 21.95, right, 1.85, 2.45, (k) => { camera.position.set(-1.25, 1.05, 1.65); camera.lookAt(0.0, 1.0, 0.3); }, () => luisFace(), {start: 0.85, creep: 0.1}),
    // sin aire el fuego muere: giro de 90° alrededor del sartén
    shot(21.95, 23.95, right, 2.45, 3.25, (k) => orbit([PAN[0], PAN[1] + 0.05, PAN[2]], 1.0, 0.35 + 1.5 * smooth(k), 1.38), () => panTop, {start: 0.95, creep: 0.08}),
    // la regla: la cámara se aleja y encuentra el cartel de la nevera
    shot(23.95, 27.1, right, 3.25, 4.2, (k) => { camera.position.set(...mix([0.4, 1.45, 1.4], [1.25, 1.5, 0.15], smooth(k))); camera.lookAt(...mix([0.0, 1.1, 0.2], [2.45, 1.45, -1.85], smooth(at(k, 0.25, 0.85)))); },
         () => rack(luisFace(), sign.position.toArray(), smooth(at(k10(), 0.3, 0.7))), {start: 0.85, creep: 0.06}),
    // remate: Luis a cámara
    shot(27.1, 29.5, right, 4.2, 5.4, (k) => { camera.position.set(...mix([-0.5, 1.22, 2.05], [-0.55, 1.2, 1.8], smooth(k))); camera.lookAt(-0.6, 1.15, 0.95); }, () => luisFace(), {start: 0.95, creep: 0.12}),
  ],
  world(t) { NOW = t; },
});
// el avance (0 a 1) del plano en curso, para los cambios de foco
var NOW = 0;
function k4() { return at(NOW, 5.75, 8.9); }
function k6() { return at(NOW, 16.5, 18.4); }
function k10() { return at(NOW, 23.95, 27.1); }
