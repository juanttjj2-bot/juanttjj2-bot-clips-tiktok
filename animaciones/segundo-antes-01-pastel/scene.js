// «El segundo antes» · Episodio 1: el pastel. 13 s, 9:16, sin sonido.
// La firma de la serie: el video ABRE CONGELADO en el instante del desastre (órbita de 360°), REBOBINA
// y cuenta cómo se llegó ahí con cámara lenta, arcos de cámara y cambios de foco hacia lo que importa.
// Todo lo que pasa depende del "tiempo de la historia" s; cada plano decide qué s mostrar (congelar, rebobinar, cámara lenta).
// Probar:  python3 <skill>/run.py cartoon animaciones/segundo-antes-01-pastel/scene.js --stills 1,3.7,5,7.5,9.4,12
import {makeLook} from '/cartoon/look.js';
import {drawPerson} from '/cartoon/person.js';

const L = makeLook({bg: '#141326', fog: '#1c1a33', fogDensity: 0.03, exposure: 1.0, focus: 1.8, blur: 7.0,
                    bloom: [0.32, 0.5, 0.9], seed: 41});
const {THREE, scene, camera, rnd, tex, line, brush, shade, paint, add, box, INK, at, mix, smooth, ease} = L;
camera.position.set(0, 1.4, 2);

const FONT = '"Arial Rounded MT Bold", "Nunito", "Arial Black", "Segoe UI Black", "DejaVu Sans", sans-serif';
const frame = (g, w, h, a = 8, b = 11) => { line(g, a, a, w - a, a, a); line(g, w - a, a, w - a, h - a, b); line(g, w - a, h - a, a, h - a, b); line(g, a, h - a, a, a, a); };
const v3 = (a) => new THREE.Vector3(...a);
const lerp3 = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);

// ---------- texturas ----------
const wallTex = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#7d6fa8'; g.fillRect(0, 0, w, h); brush(g, w, h, '#8c7fb6', 120, 60, 0.3); brush(g, w, h, '#6c5f97', 80, 50, 0.2);
  for (let x = 0; x < w; x += 128) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(x, 0, 52, h); }        // papel a rayas
  g.fillStyle = '#5b4e86'; g.fillRect(0, h * 0.86, w, h * 0.14); line(g, 0, h * 0.86, w, h * 0.86, 5);
}, [3, 1]);
const woodFloor = tex(1024, 1024, (g, w, h) => {
  const n = 8, p = h / n;
  for (let i = 0; i < n; i++) {
    g.fillStyle = shade('#8a5a3a', (rnd() - 0.5) * 0.08); g.fillRect(0, i * p, w, p);
    for (let k = 0; k < 4; k++) { const y = i * p + 8 + rnd() * (p - 16); line(g, rnd() * 100, y, w - rnd() * 100, y + (rnd() - 0.5) * 10, 2, 'rgba(60,35,22,0.35)'); }
    line(g, 0, i * p, w, i * p, 5); const cut = rnd() * w; line(g, cut, i * p, cut, (i + 1) * p, 4);
  }
}, [4, 4]);
const banner = tex(1024, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const cols = ['#f2b632', '#e2483d', '#3b8fd9', '#4cab6a', '#e85d9a', '#9b5fc0'], text = 'FELIZ CUMPLE';
  const n = text.length, step = w / n;
  line(g, 0, 18, w, 18, 6);
  for (let i = 0; i < n; i++) {
    const x = i * step; g.beginPath(); g.moveTo(x + 6, 20); g.lineTo(x + step - 6, 20); g.lineTo(x + step / 2, h - 10); g.closePath();
    g.fillStyle = cols[i % cols.length]; g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
    g.fillStyle = '#fff6dc'; g.font = `900 92px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text[i], x + step / 2, 92);
  }
});
const nightWin = tex(512, 768, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#0d1640'); grd.addColorStop(1, '#2c4683'); g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff4d0'; g.beginPath(); g.arc(w * 0.68, h * 0.24, 50, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) { g.globalAlpha = 0.3 + rnd() * 0.6; g.fillRect(rnd() * w, rnd() * h * 0.6, 3, 3); } g.globalAlpha = 1;
  g.fillStyle = '#0a1030'; g.beginPath(); g.moveTo(0, h * 0.75); for (const [x, y] of [[100, 0.68], [200, 0.72], [300, 0.62], [400, 0.7], [512, 0.66]]) g.lineTo(x, h * y); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  g.fillStyle = '#ffcf7a'; for (const [x, y] of [[80, 0.8], [260, 0.76], [420, 0.82]]) g.fillRect(x, h * y, 24, 30);
});
const glowTex = (c) => tex(256, 512, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, c); grd.addColorStop(1, shade(c, -0.15)); g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(120,70,40,0.35)'; g.fillRect(0, h * 0.8, w, h * 0.2); line(g, 0, h * 0.8, w, h * 0.8, 5);
});
const doorTex = tex(512, 1024, (g, w, h) => {
  g.fillStyle = '#e9e1cf'; g.fillRect(0, 0, w, h);
  for (const [y, hh] of [[90, 380], [560, 380]]) { g.fillStyle = '#ddd3bc'; g.fillRect(70, y, w - 140, hh); line(g, 70, y, w - 70, y, 6); line(g, w - 70, y, w - 70, y + hh, 8); line(g, w - 70, y + hh, 70, y + hh, 8); line(g, 70, y + hh, 70, y, 6); }
  frame(g, w, h);
});
const giftTex = (a, b) => tex(256, 256, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; g.fillRect(w * 0.42, 0, w * 0.16, h); g.fillRect(0, h * 0.42, w, h * 0.16); frame(g, w, h, 6, 8); });

// ---------- materiales ----------
const M = {
  wall: paint({map: wallTex}), floor: paint({map: woodFloor, roughness: 0.6}), ceil: paint({color: '#4a4466'}),
  trim: paint({color: '#e9e1cf'}), door: paint({map: doorTex}), banner: new THREE.MeshLambertMaterial({map: banner, transparent: true, side: THREE.DoubleSide}),
  night: new THREE.MeshBasicMaterial({map: nightWin}), kitchen: new THREE.MeshBasicMaterial({map: glowTex('#ffd28e'), toneMapped: false}),
  hall: new THREE.MeshBasicMaterial({map: glowTex('#fff1cf'), toneMapped: false}),
  couch: paint({color: '#3e7c8c'}), couchDark: paint({color: '#2f6170'}), cushion: paint({color: '#f2b632'}),
  table: paint({color: '#9a6a40'}), cloth: paint({color: '#f4f1ea'}), dark: paint({color: '#24150f'}),
  sponge: paint({color: '#c98a4f'}), frost: paint({color: '#f6a9c8'}), frostTop: paint({color: '#fff1f6'}), cherry: paint({color: '#d23b2e'}),
  candle: paint({color: '#7fc4ef'}), flame: new THREE.MeshBasicMaterial({color: '#ffcf5a', toneMapped: false}),
  bulb: new THREE.MeshBasicMaterial({color: '#fff0c8', toneMapped: false}), string: paint({color: '#e9e1cf'}),
  gift: [giftTex('#3b8fd9', '#ffd84a'), giftTex('#e2483d', '#fff6dc'), giftTex('#4cab6a', '#e85d9a')].map(t => paint({map: t})),
};
M.kitchen.color.setScalar(0.9); M.hall.color.setScalar(0.0); M.flame.color.multiplyScalar(2.2);

// ---------- la sala (paredes: atrás z = -2.5, izquierda x = -2.8, derecha x = 2.8, frente z = 3) ----------
add(new THREE.PlaneGeometry(7, 7), M.floor, [0, 0, 0], [-Math.PI / 2, 0, 0], false);
add(new THREE.PlaneGeometry(7, 7), M.ceil, [0, 2.8, 0], [Math.PI / 2, 0, 0], false);
const DOOR_X = 1.3, DW = 0.95, DH = 2.1;
for (const [x0, x1] of [[-3, DOOR_X - DW / 2], [DOOR_X + DW / 2, 3]]) box(x1 - x0, 2.8, 0.2, M.wall, [(x0 + x1) / 2, 1.4, -2.6], 0.005);
box(DW, 2.8 - DH, 0.2, M.wall, [DOOR_X, (2.8 + DH) / 2, -2.6], 0.005);
for (const [z0, z1] of [[-2.7, -0.3], [0.75, 3.1]]) box(0.2, 2.8, z1 - z0, M.wall, [-2.9, 1.4, (z0 + z1) / 2], 0.005);   // izquierda, con la puerta de la cocina
box(0.2, 0.7, 1.05, M.wall, [-2.9, 2.45, 0.225], 0.005);
add(new THREE.PlaneGeometry(1.05, 2.1), M.kitchen, [-3.5, 1.05, 0.225], [0, Math.PI / 2, 0], false);
box(0.2, 2.8, 6, M.wall, [2.9, 1.4, 0], 0.005);
box(6, 2.8, 0.2, M.wall, [0, 1.4, 3.1], 0.005);
add(new THREE.PlaneGeometry(1.0, 1.3), M.night, [-2.79, 1.55, -1.5], [0, Math.PI / 2, 0], false);              // la ventana con la luna
box(0.12, 0.08, 1.14, M.trim, [-2.77, 2.24, -1.5]); box(0.14, 0.08, 1.14, M.trim, [-2.76, 0.88, -1.5]);
box(0.12, 1.4, 0.08, M.trim, [-2.77, 1.55, -2.06]); box(0.12, 1.4, 0.08, M.trim, [-2.77, 1.55, -0.94]);
// la puerta del pasillo (atrás): por ahí entra Tomás
box(0.08, DH + 0.08, 0.26, M.trim, [DOOR_X - DW / 2 - 0.02, DH / 2, -2.48], 0.01); box(0.08, DH + 0.08, 0.26, M.trim, [DOOR_X + DW / 2 + 0.02, DH / 2, -2.48], 0.01);
box(DW + 0.12, 0.08, 0.26, M.trim, [DOOR_X, DH + 0.02, -2.48], 0.01);
add(new THREE.PlaneGeometry(DW, DH), M.hall, [DOOR_X, DH / 2, -3.3], [0, 0, 0], false);
const doorPivot = new THREE.Group(); doorPivot.position.set(DOOR_X + DW / 2, DH / 2, -2.55); scene.add(doorPivot);
const doorPanel = box(DW - 0.04, DH - 0.04, 0.05, M.door, [0, 0, 0], 0.01); doorPivot.add(doorPanel); doorPanel.position.set(-DW / 2, 0, 0);
box(0.08, 0.12, 0.03, M.trim, [DOOR_X - DW / 2 - 0.22, 1.2, -2.49], 0.01);                                     // el interruptor
// la guirnalda "FELIZ CUMPLE" y las lucecitas
add(new THREE.PlaneGeometry(2.6, 0.65), M.banner, [0.4, 2.2, -2.48], [0, 0, 0], false);
const fairy = [];
for (let i = 0; i < 26; i++) {
  const x = -2.6 + i * 0.2, y = 2.62 - 0.12 * Math.sin((i / 25) * Math.PI * 3) ** 2;
  const b = add(new THREE.SphereGeometry(0.025, 10, 8), new THREE.MeshBasicMaterial({color: ['#ffd27a', '#ff8fb0', '#9fe0ff'][i % 3], toneMapped: false}), [x, y, -2.45], [0, 0, 0], false);
  b.material.color.multiplyScalar(2.0); b.layers.set(L.AIR); fairy.push(b);
}

// el sofá (Diego se esconde detrás del respaldo), la mesita, la mesa de la fiesta
const CX = 0.55, CZ = -0.6;
box(1.9, 0.42, 0.75, M.couch, [CX, 0.21, CZ], 0.06);
box(1.9, 0.85, 0.22, M.couchDark, [CX, 0.425, CZ - 0.38], 0.06);
for (const s of [-1, 1]) box(0.2, 0.6, 0.85, M.couchDark, [CX + s * 1.0, 0.3, CZ - 0.04], 0.06);
for (const s of [-1, 1]) box(0.7, 0.14, 0.6, M.couch, [CX + s * 0.42, 0.49, CZ + 0.02], 0.06);
box(0.38, 0.32, 0.12, M.cushion, [CX - 0.6, 0.66, CZ - 0.22], 0.05, [0.2, 0.3, 0.1]);
box(1.0, 0.06, 0.55, M.table, [0.45, 0.42, 1.2], 0.02);
for (const [dx, dz] of [[-0.42, -0.2], [0.42, -0.2], [-0.42, 0.2], [0.42, 0.2]]) box(0.05, 0.4, 0.05, M.table, [0.45 + dx, 0.2, 1.2 + dz], 0.01);
box(1.4, 0.06, 0.7, M.cloth, [-1.7, 0.75, -1.85], 0.02);
for (const [dx, dz] of [[-0.62, -0.28], [0.62, -0.28], [-0.62, 0.28], [0.62, 0.28]]) box(0.06, 0.72, 0.06, M.table, [-1.7 + dx, 0.36, -1.85 + dz], 0.01);
for (const [i, [dx, dz, s]] of [[-0.35, -0.1, 0.3], [0.1, 0.05, 0.24], [0.45, -0.12, 0.2]].entries()) box(s, s * 0.8, s, M.gift[i], [-1.7 + dx, 0.78 + s * 0.4, -1.85 + dz], 0.01, [0, 0.4 * i, 0]);
for (let i = 0; i < 5; i++) add(new THREE.CylinderGeometry(0.04, 0.03, 0.1, 14), M.gift[i % 3], [-2.25 + i * 0.13, 0.83, -1.6]);

// globos cerca del techo (se mecen con la historia: congelados, se quedan quietos)
const balloons = [];
for (const [i, [x, y, z]] of [[-2.2, 2.35, -2.1], [-1.9, 2.5, -2.25], [2.3, 2.4, -2.1], [2.5, 2.25, -1.6], [-2.4, 2.3, 2.4], [2.4, 2.4, 2.5], [1.9, 0.2, 2.3]].entries()) {
  const col = ['#e2483d', '#3b8fd9', '#f2b632', '#e85d9a', '#4cab6a', '#9b5fc0', '#e2483d'][i];
  const b = add(new THREE.SphereGeometry(0.18, 22, 16).scale(1, 1.15, 1), paint({color: col, roughness: 0.35}), [x, y, z]);
  if (y > 1) add(new THREE.CylinderGeometry(0.003, 0.003, y - 0.2, 4), M.string, [x, (y - 0.2) / 2, z], [0, 0, 0], false);
  balloons.push([b, y]);
}

// la lámpara del techo (se enciende cuando Tomás entra)
const ceilBulb = add(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 24), M.bulb, [0.3, 2.77, -0.4], [0, 0, 0], false);

// ---------- el pastel ----------
const cake = new THREE.Group(); scene.add(cake);
const part = (geo, mat, at) => { const m = add(geo, mat, [0, 0, 0]); cake.add(m); m.position.set(...at); return m; };
part(new THREE.CylinderGeometry(0.23, 0.23, 0.02, 32), M.cloth, [0, -0.01, 0]);                 // el plato
part(new THREE.CylinderGeometry(0.17, 0.17, 0.11, 32), M.sponge, [0, 0.055, 0]);
part(new THREE.CylinderGeometry(0.175, 0.175, 0.03, 32), M.frost, [0, 0.11, 0]);
part(new THREE.CylinderGeometry(0.125, 0.13, 0.08, 32), M.frost, [0, 0.165, 0]);
part(new THREE.CylinderGeometry(0.128, 0.128, 0.02, 32), M.frostTop, [0, 0.21, 0]);
for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; part(new THREE.SphereGeometry(0.022, 10, 8), M.cherry, [Math.cos(a) * 0.15, 0.13, Math.sin(a) * 0.15]); }
const flames = [];
for (let i = 0; i < 5; i++) {
  const a = i / 5 * Math.PI * 2 + 0.3, x = Math.cos(a) * 0.07, z = Math.sin(a) * 0.07;
  part(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 8), M.candle, [x, 0.255, z]);
  const f = part(new THREE.ConeGeometry(0.012, 0.04, 10), M.flame, [x, 0.31, z]); f.castShadow = false; f.layers.set(L.AIR); flames.push(f);
}
const candleLight = new THREE.PointLight('#ffb35c', 0.9, 2.4, 1.8); scene.add(candleLight);

// gotas de crema que salen volando
const DROPS = Array.from({length: 12}, (_, i) => ({at: 3.5 + i * 0.03, v: [(rnd() - 0.5) * 1.6, 0.4 + rnd() * 1.4, (rnd() - 0.5) * 1.6], r: 0.014 + rnd() * 0.02}))
  .map(d => ({...d, m: add(new THREE.SphereGeometry(d.r, 12, 10), M.frost, [0, -1, 0])}));

// confeti: estalla de las manos de Diego (cuadritos de color, sin tinta)
const CONF_N = 170, CONF_AT = 3.1;
const confBase = Array.from({length: CONF_N}, (_, i) => ({o: [CX - 0.05 + (i % 2 ? 0.38 : -0.38), 1.62, -1.12], v: [(rnd() - 0.5) * 2.4 + (i % 2 ? 0.5 : -0.5), 0.9 + rnd() * 1.8, (rnd() - 0.2) * 1.8]}));
const confPos = new Float32Array(CONF_N * 3), confCol = new Float32Array(CONF_N * 3), confGeo = new THREE.BufferGeometry();
confBase.forEach((_, i) => { const c = new THREE.Color(['#f2b632', '#e2483d', '#3b8fd9', '#4cab6a', '#e85d9a', '#ffffff'][i % 6]); confCol.set([c.r, c.g, c.b], i * 3); });
confGeo.setAttribute('position', new THREE.BufferAttribute(confPos, 3)); confGeo.setAttribute('color', new THREE.BufferAttribute(confCol, 3));
const confetti = new THREE.Points(confGeo, new THREE.PointsMaterial({size: 0.035, vertexColors: true, transparent: true, depthWrite: false}));
confetti.layers.set(L.AIR); confetti.frustumCulled = false; scene.add(confetti);

// ---------- luz: sala a oscuras, velas cálidas, luna azul; luego Tomás enciende ----------
const hemi = new THREE.HemisphereLight('#5a68b8', '#1d1528', 0.55); scene.add(hemi);
const moon = new THREE.DirectionalLight('#8fa8ff', 0.9); moon.position.set(-4, 3, -1.5); moon.target.position.set(0.5, 0, -0.5);
moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); moon.shadow.camera.left = -4; moon.shadow.camera.right = 4; moon.shadow.camera.top = 4; moon.shadow.camera.bottom = -4;
moon.shadow.bias = -0.0015; moon.shadow.radius = 5; scene.add(moon, moon.target);
const kitchenLight = new THREE.PointLight('#ffc477', 1.8, 4.5, 1.7); kitchenLight.position.set(-2.5, 1.5, 0.25); scene.add(kitchenLight);
const fairyLight = new THREE.PointLight('#ffb3d0', 1.0, 3.5, 1.6); fairyLight.position.set(0, 2.4, -2.1); scene.add(fairyLight);
const roomLight = new THREE.PointLight('#fff1d6', 0, 7, 1.4); roomLight.position.set(0.3, 2.55, -0.4); roomLight.castShadow = true;
roomLight.shadow.mapSize.set(1024, 1024); roomLight.shadow.radius = 6; scene.add(roomLight);
const hallLight = new THREE.PointLight('#fff1cf', 0, 4, 1.6); hallLight.position.set(DOOR_X, 1.6, -3.0);   // detrás de Tomás: lo recorta, no lo quema scene.add(hallLight);

// ---------- la gente ----------
const FIG = h => h * 2100 / 2000;
function cast(looks, at, h, glow) {
  const m = L.person(looks, at, h, glow), sh = scene.children[scene.children.length - 1];
  return {m, sh, h, looks};
}
const place = (p, x, gy, z) => { p.m.position.set(x, FIG(p.h) / 2 + gy, z); p.sh.position.set(x, 0.005, z + 0.02); };
const ana = cast({seed: 2, hat: false, hair: '#3a2216', top: '#e85d9a', topShade: '#b8437a', apron: null, buttons: false, zip: false,
                  collar: '#fff0f6', face: 'happy', holding: 'none'}, [-2.3, 0, 0.25], 1.68, 0.42);
const diego = cast({seed: 6, hat: false, hair: '#c98b3a', top: '#f2b632', topShade: '#c98d1e', apron: null, buttons: false, zip: true,
                    face: 'smirk', holding: 'none'}, [CX - 0.05, 0, -1.15], 1.74, 0.42);
const tomas = cast({seed: 12, hat: false, hair: '#2b211c', top: '#3b6fd0', topShade: '#2a52a3', apron: null, buttons: true, zip: false,
                    collar: '#ffffff', face: 'tired', holding: 'none'}, [DOOR_X, 0, -2.3], 1.78, 0.42);
const PEOPLE = [ana, diego, tomas];

// Diego con el pastel en la cabeza: crema rosa, el bizcocho, una vela todavía encendida
function cakeHead(c) {
  const g = c.getContext('2d');          // drawPerson deja el lienzo movido (200, 100) e inclinado con lean: se dibuja encima tal cual
  g.save();
  g.fillStyle = '#c98a4f'; g.beginPath(); g.ellipse(500, 520, 230, 120, 0, Math.PI, 0); g.fill();
  g.fillStyle = '#f6a9c8';
  g.beginPath(); g.ellipse(500, 585, 275, 120, 0, Math.PI, 0); g.lineTo(775, 640); g.lineTo(225, 640); g.closePath(); g.fill();
  for (const [x, len, wd] of [[290, 110, 36], [380, 160, 30], [470, 95, 34], [560, 175, 30], [650, 120, 36], [720, 80, 28]]) {
    g.beginPath(); g.roundRect(x - wd / 2, 600, wd, len, wd / 2); g.fill();
  }
  g.fillStyle = '#fff1f6'; g.beginPath(); g.ellipse(470, 515, 120, 30, -0.1, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = 12; g.lineJoin = 'round';
  g.beginPath(); g.ellipse(500, 585, 275, 120, 0, Math.PI, 0); g.stroke();
  g.fillStyle = '#d23b2e'; for (const [x, y] of [[360, 500], [600, 492]]) { g.beginPath(); g.arc(x, y, 22, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#7fc4ef'; g.fillRect(515, 360, 22, 120); g.strokeRect(515, 360, 22, 120);
  g.fillStyle = '#ffcf5a'; g.beginPath(); g.ellipse(526, 335, 16, 28, 0, 0, 7); g.fill();
  g.restore();
}

// ---------- la historia en función de s ----------
const S_FREEZE = 3.7, LAUNCH = 3.45, LAND = 3.95, LIGHTS = 4.35;
const anaX = s => mix([-2.3], [-0.15], Math.min(1, s / 2.9))[0];
const held = s => [anaX(s) + 0.32, 0.78, 0.36];
const headTarget = [CX - 0.05, 1.28, -1.02];
function cakeAt(s) {
  if (s < LAUNCH) return {p: held(s), r: [0, 0, 0]};
  const u = Math.min(1, (s - LAUNCH) / (LAND - LAUNCH)), p = lerp3(held(LAUNCH), headTarget, u);
  p[1] += 0.45 * 4 * u * (1 - u);
  return {p, r: [-1.3 * u, 0.6 * u, 2.1 * u]};
}
const diegoY = s => s < 3.0 ? -0.1 + 0.015 * Math.sin(s * 9)
  : s < 3.2 ? mix([-0.1], [0.1], ease(at(s, 3.0, 3.2)))[0] : mix([0.1], [0], smooth(at(s, 3.2, 3.5)))[0];

function stage(s, faceAll = true) {
  const lit = smooth(at(s, LIGHTS, LIGHTS + 0.15));
  hemi.intensity = 0.55 + 0.75 * lit; roomLight.intensity = 2.4 * lit; M.bulb.color.setScalar(0.06 + 1.5 * lit);
  const door = smooth(at(s, 4.2, 4.5)); doorPivot.rotation.y = -1.35 * door; hallLight.intensity = 2.2 * door; M.hall.color.setScalar(0.95 * door);
  for (const [b, y] of balloons) b.position.y = y + 0.03 * Math.sin(s * 1.7 + y * 5);
  fairy.forEach((b, i) => { b.visible = (Math.floor(s * 2.5) + i) % 4 !== 0; });

  // el pastel y sus velas
  const onHead = s >= LAND, c = cakeAt(s);
  cake.visible = !onHead; cake.position.set(...c.p); cake.rotation.set(...c.r);
  flames.forEach((f, i) => { f.scale.set(1, 1 + 0.25 * Math.sin(s * 23 + i * 2), 1); f.rotation.z = s > LAUNCH ? -0.6 : 0.08 * Math.sin(s * 11 + i); });
  candleLight.position.set(...(onHead ? [headTarget[0], 1.65, headTarget[2] + 0.1] : [c.p[0] + 0.1, c.p[1] + 0.15, c.p[2] + 0.25]));
  candleLight.intensity = onHead ? 0.5 : 0.9;
  for (const d of DROPS) {
    const tau = s - d.at; d.m.visible = tau > 0 && s < 4.6;
    if (tau > 0) { const o = cakeAt(d.at).p; d.m.position.set(o[0] + d.v[0] * tau, Math.max(0.02, o[1] + 0.15 + d.v[1] * tau - 1.6 * tau * tau), o[2] + d.v[2] * tau); }
  }
  confetti.visible = s > CONF_AT;
  confBase.forEach(({o, v}, i) => { const tau = Math.max(0, s - CONF_AT), drag = (1 - Math.exp(-2.2 * tau)) / 2.2;
    confPos.set([o[0] + v[0] * drag, Math.max(0.01, o[1] + v[1] * drag - 0.55 * tau * tau), o[2] + v[2] * drag], i * 3); });
  confGeo.attributes.position.needsUpdate = true;

  // la gente
  const ax = anaX(s), walking = s < 2.9;
  place(ana, ax, 0, 0.25); place(diego, CX - 0.05, diegoY(s), -1.15); place(tomas, DOOR_X, 0, -2.3);
  if (faceAll) PEOPLE.forEach(p => L.face(p.m));
  const flail = smooth(at(s, LAUNCH - 0.05, LAUNCH + 0.25)), hp = held(Math.min(s, LAUNCH));
  L.act(ana.m, {face: s < 3.2 ? 'happy' : 'shock', walk: walking ? s * 7 : undefined, bob: walking ? -Math.abs(Math.sin(s * 7)) * 12 : (s > 3.2 ? -14 * smooth(at(s, 3.2, 3.35)) : 0),
    lean: s > 3.2 ? -9 * smooth(at(s, 3.2, 3.5)) : 2, tilt: s < 3.2 ? 4 * Math.sin(s * 2.2) : -6,
    reach: lerp3([hp[0] + 0.16, hp[1], hp[2]], [ax + 0.5, 1.5, 0.25], flail), reachL: lerp3([hp[0] - 0.16, hp[1], hp[2]], [ax - 0.45, 1.45, 0.25], flail),
    blink: (s > 1.2 && s < 1.27) || (s > 2.5 && s < 2.57)});

  diego.m.visible = s > 2.0; diego.sh.visible = s > 3.0;
  const up = s >= 3.0, hx = CX - 0.05;
  const dPose = {face: s < 3.0 ? 'smirk' : s < LAUNCH + 0.1 ? 'happy' : 'shock', tilt: s < 3.0 ? -8 : 6,
    wave: up ? mix([90], [10], smooth(at(s, 3.0, 3.15)))[0] : undefined,
    reachL: up ? [hx - 0.45, 1.75 + diegoY(s), -1.15] : undefined, blink: s > 2.75 && s < 2.82 || s > 5.62 && s < 5.69};
  L.redraw(diego.m, cv => { drawPerson({...diego.looks, ...Object.fromEntries(Object.entries(dPose).filter(([, v]) => v !== undefined)),
    reachL: dPose.reachL ? onCanvasOf(diego.m, dPose.reachL) : undefined, into: cv}); if (onHead) cakeHead(cv); });

  tomas.m.visible = tomas.sh.visible = s > 4.28;
  L.act(tomas.m, {face: s < 4.8 ? 'tired' : 'shock', tilt: 10, lean: -3, armL: -20, blink: s > 5.5 && s < 5.57});
}
// la misma cuenta que usa L.act para llevar una mano a un punto del mundo
function onCanvasOf(m, place) {
  m.updateMatrixWorld(true);
  const eye = m.worldToLocal(camera.position.clone()), p = m.worldToLocal(v3(place));
  p.lerp(eye, p.z / (p.z - eye.z));
  const {width, height} = m.geometry.parameters;
  return [(p.x / width + 0.5) * 1400, (0.5 - p.y / height) * 2100];
}

// ---------- cámara ----------
const C = cakeAt(S_FREEZE).p;                                    // donde el pastel queda congelado
const orbit = (center, r, th, y) => { camera.position.set(center[0] + r * Math.sin(th), y, center[2] + r * Math.cos(th)); camera.lookAt(...center); };
const TH0 = 0.35, OC = [0.3, 1.2, -0.4];                     // la órbita gira alrededor del medio de la escena
const rack = (a, b, k) => () => lerp3(a(), b(), k);              // foco que viaja de a hacia b
const cakePos = () => cake.visible ? cake.position.toArray() : headTarget;
const faceOf = p => () => [p.m.position.x, p.m.position.y + 0.17, p.m.position.z];

let S = 0;                                                       // el tiempo de la historia de este cuadro
L.play({
  seconds: 13, fade: 0,
  captions: [[0.15, 1.6, '¿Cómo'], [1.6, 3.15, 'pasó esto?'], [3.25, 4.2, '◀◀ 4 seg. antes'],
             [4.35, 6.3, 'Todo iba perfecto…'], [6.5, 8.1, 'Hasta que Diego…'], [8.3, 9.35, '¡SORPRESA!'],
             [9.45, 10.55, '…muy pronto.'], [11.3, 12.95, '¿Me perdí algo?']],
  shots: [
    // 1 · CONGELADO: el pastel en el aire, el confeti colgando; la cámara da una vuelta completa
    {from: 0, to: 3.2, zoom: {start: 0.86, creep: 0.08}, focusOn: () => C,
     camera(t, k) {
       S = S_FREEZE + 0.015 * k;
       orbit(OC, 2.0, TH0 + 2 * Math.PI * (0.8 * k + 0.2 * smooth(k)), 1.78 + 0.12 * Math.sin(Math.PI * k));
       stage(S);
     }},
    // 2 · REBOBINAR: todo vuelve atrás a toda velocidad mientras la cámara gira al revés
    {from: 3.2, to: 4.2, zoom: {start: 0.86, creep: 0}, focusOn: () => C,
     camera(t, k) {
       S = mix([S_FREEZE], [0.6], smooth(k))[0];
       orbit(OC, 2.0, TH0 - Math.PI * smooth(k), 1.8 + 0.2 * k);
       stage(S);
     }},
    // 3 · PLANO DE SITUACIÓN: la sala a oscuras, grúa que baja; el foco pasa de las velas a Ana
    {from: 4.2, to: 6.4, zoom: {start: 0.95, creep: 0.1}, focusOn: () => rack(cakePos, faceOf(ana), smooth(at(S, 1.1, 1.7)))(),
     camera(t, k) {
       S = mix([0.6], [2.0], k)[0];
       camera.position.set(...mix([2.35, 2.35, 2.45], [1.95, 1.75, 2.15], smooth(k))); camera.lookAt(...mix([-1.3, 0.75, -0.2], [-0.9, 0.85, 0.0], smooth(k)));
       stage(S);
     }},
    // 4 · LA AMENAZA: Ana se acerca al fondo con las velas; el foco viaja hasta Diego, escondido y sonriendo a cámara
    {from: 6.4, to: 8.2, zoom: {start: 0.95, creep: 0.14}, focusOn: () => rack(faceOf(ana), faceOf(diego), smooth(at(S, 2.3, 2.7)))(),
     camera(t, k) {                                                   // detrás del sofá: Diego nos mira, cómplice; Ana se acerca desenfocada
       S = mix([2.0], [3.0], k)[0];
       camera.position.set(...mix([1.95, 1.05, -2.05], [1.85, 1.02, -1.95], smooth(k))); camera.lookAt(0.37, 0.88, -0.71);
       stage(S);
     }},
    // 5 · CÁMARA LENTA (0.4x) con un arco de 160°: Diego salta, Ana se asusta, el pastel despega
    {from: 8.2, to: 10.6, zoom: {start: 0.88, creep: 0.08}, focusOn: () => cakePos(),
     camera(t, k) {
       S = mix([3.0], [LAND], k)[0];
       const M0 = [0.2, 1.2, -0.45];
       orbit(M0, 2.0, mix([-1.4], [1.4], smooth(k))[0], 1.62 + 0.1 * Math.sin(Math.PI * k));
       stage(S);
     }},
    // 6 · EL REMATE: Diego coronado de pastel; se encienden las luces y el foco pasa a Tomás en la puerta
    {from: 10.6, to: 13, zoom: {start: 1.05, creep: 0.1}, focusOn: () => rack(faceOf(diego), faceOf(tomas), smooth(at(S, 4.6, 5.0)))(),
     camera(t, k) {
       S = mix([LAND], [LAND + 1.7], k)[0];
       camera.position.set(...mix([0.12, 1.22, 0.75], [0.18, 1.2, 0.55], smooth(k))); camera.lookAt(0.78, 1.12, -1.65);
       stage(S);
     }},
  ],
  world(t) {},
});
