// «El pueblo que venció a un volcán» · 54.6 s, 9:16. Voz: voz.wav · música y efectos: sfx.wav (sfx.py).
// Historia real: erupción del Eldfell en Heimaey (Islandia), 1973; enfriaron la lava con agua de mar y salvaron el puerto.
// Mundo 3D (isla, volcán, lava, casas, tubos) para girar la cámara; personajes 2D de frente o de espaldas; vehículos con 5 vistas.
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#2a2030', fog: '#2a2030', fogDensity: 0.01, exposure: 1.12, focus: 6, blur: 5, bloom: [0.75, 0.55, 0.75], seed: 1973});
const {THREE, scene, camera, rnd, tex, add, INK, at, mix, smooth} = L;
camera.position.set(0, 6, 25);
const C = c => new THREE.Color(c), V = (x, y, z) => new THREE.Vector3(x, y, z);
const c01 = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k;
const loader = new THREE.TextureLoader();
const img = (f, rep) => new Promise(ok => loader.load('/scene/img/' + f, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } ok(t); }));
const ONE = ['casa-enterrada-ceniza', 'fuente-lava', 'columna-humo', 'nube-vapor', 'chorro-agua', 'bomba-agua', 'roca-lava-brillante', 'roca-lava-negra', 'poste-luz', 'bote-salvavidas', 'cajas-pescado', 'red-pesca', 'barril', 'faro'];
const T = Object.fromEntries(await Promise.all(ONE.map(async n => [n, await img(n + '.png')])));
const MV = ['barco-pesquero', 'barco-bomba', 'camion-70s', 'excavadora', 'auto-70s', 'bicicleta', 'moto-70s'];
const VIEWS = Object.fromEntries(await Promise.all(MV.map(async n => [n, await Promise.all(['000', '045', '090', '135', '180'].map(a => img(`${n}-${a}.png`)))])));
const TX = Object.fromEntries(await Promise.all(['pasto-islandia', 'ceniza-negra', 'roca-volcanica', 'lava-brillante', 'muelle-concreto'].map(async n => [n, await img(n + '.jpg', [1, 1])])));
const aguaT = await img('agua-mar.jpg', [16, 16]), aguaT2 = await img('agua-mar.jpg', [5, 5]);
const PAN = Object.fromEntries(await Promise.all(['cielo-noche-erupcion', 'cielo-ceniza-gris', 'cielo-islandia-dia', 'cielo-vapor-atardecer', 'mar-puerto-amanecer'].map(async n => [n, await img(n + '.jpg')])));
for (const k in PAN) { const im = PAN[k].image, W = 1024, Hh = 512, c = document.createElement('canvas'); c.width = W; c.height = Hh * 2; const g = c.getContext('2d');
  g.drawImage(im, 0, Hh, W, Hh); const d = g.getImageData(0, Hh, W, 12).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
  const n = d.length / 4, top = `rgb(${r / n | 0},${gg / n | 0},${b / n | 0})`, deep = `rgb(${Math.min(255, r / n * 1.05 + 12) | 0},${Math.min(255, gg / n * 1.05 + 12) | 0},${Math.min(255, b / n * 1.1 + 16) | 0})`;
  const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, deep); gr.addColorStop(1, top); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
  const fade = g.createLinearGradient(0, Hh, 0, Hh + 110); fade.addColorStop(0, top); fade.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = fade; g.fillRect(0, Hh, W, 110);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(4, 120 / 44); PAN[k] = t; }

// ---------- la isla: pueblo al sur, puerto al norte, el volcán nuevo al este ----------
const hsh = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x, z) => { const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  return lerp(lerp(hsh(i, j), hsh(i + 1, j), ux), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), ux), uz) * 2 - 1; };
const fbm = (x, z) => vn(x, z) * 0.5 + vn(x * 2.03 + 5.2, z * 2.03 + 1.3) * 0.25 + vn(x * 4.1 + 9.1, z * 4.1 + 3.7) * 0.125;
const segD = (x, z, ax, az, bx, bz) => { const vx = bx - ax, vz = bz - az, l2 = vx * vx + vz * vz, s = ((x - ax) * vx + (z - az) * vz) / l2, k = c01(s);
  return [Math.hypot(x - ax - vx * k, z - az - vz * k), s]; };
const HARB = {x: -2, z: -10.5, rx: 11, rz: 4.6};
function water(x, z) { const hb = smooth(c01((1 - Math.hypot((x - HARB.x) / HARB.rx, (z - HARB.z) / HARB.rz)) * 4)), [dc] = segD(x, z, 6, -11, 15, -22), ch = smooth(c01((3.4 - dc) / 1.4));
  const sea = Math.max(smooth(c01((-z - 17) / 2)) * smooth(c01((x - 7) / 2)), smooth(c01((-z - 27) / 2)), smooth(c01((x - 31) / 3)), smooth(c01((-x - 33) / 3)));
  return Math.max(hb, ch, sea); }
const H0 = (x, z) => { let h = 1.0 + 0.55 * fbm(x * 0.06, z * 0.06) + 0.07 * fbm(x * 0.5, z * 0.5);
  const pen = smooth(c01((-z - 15) / 1.3)) * smooth(c01((5 - x) / 2)); h += pen * (5.5 + 2.2 * fbm(x * 0.15, z * 0.15));
  return lerp(h, -2.6 + 0.3 * fbm(x * 0.2, z * 0.2), water(x, z)); };
const VC = {x: 19, z: 1}, LC = {x: 17.2, z: -1.2}, LE = {x: 9.2, z: -13.6}, LLEN = Math.hypot(LE.x - LC.x, LE.z - LC.z);
const coneS = (x, z) => { const r = Math.hypot(x - VC.x, z - VC.z); return 9 * Math.pow(c01(1 - r / 9.5), 1.3) - 2.2 * smooth(c01(1 - r / 1.9)); };
const ashS = (x, z) => 1.5 * smooth(c01(1 - Math.hypot((x - 11) / 11, (z - 5) / 9)));
let ST = 0;
const coneK = s => s < 9.48 ? 0 : 0.22 + 0.78 * smooth(at(s, 9.6, 21));
const ashK = s => smooth(at(s, 20.6, 22.9));
const frontK = s => 0.08 * smooth(at(s, 9.6, 12.5)) + 0.74 * smooth(at(s, 22.4, 27.2)) + 0.11 * smooth(at(s, 27.2, 44));
const coolK = (s, sp) => smooth(c01((s - 31 - (1 - sp) * 10) / 1.5));
const crustGlow = s => s < 44 ? 0.5 : lerp(0.5, 0.06, c01((s - 44) / 4));
function lavaAt(x, z, s) { const [d, sp] = segD(x, z, LC.x, LC.z, LE.x, LE.z), w = 4.0 - 1.4 * c01(sp) + 0.5 * fbm(x * 0.3, z * 0.3), fr = frontK(s);
  return {sp, inside: smooth(c01((w - d) / 1.1)) * smooth(c01((fr - sp) * 9)) * (fr > 0.01 ? 1 : 0)}; }
const Hd = (x, z, s = ST) => { let h = H0(x, z) + coneK(s) * coneS(x, z) + ashK(s) * ashS(x, z); const lv = lavaAt(x, z, s);
  return lerp(h, Math.max(h + 0.55, 1.5 + 0.4 * (1 - c01(lv.sp))), lv.inside); };

const N = 250, geo = new THREE.PlaneGeometry(84, 84, N, N); geo.rotateX(-Math.PI / 2);
const P = geo.attributes.position, NV = P.count, B0 = new Float32Array(NV), BC = new Float32Array(NV), BA = new Float32Array(NV), BS = new Float32Array(NV), BD = new Float32Array(NV), BR = new Float32Array(NV), BW = new Float32Array(NV);
for (let i = 0; i < NV; i++) { const x = P.getX(i), z = P.getZ(i); B0[i] = H0(x, z); BC[i] = coneS(x, z); BA[i] = ashS(x, z); const [d, sp] = segD(x, z, LC.x, LC.z, LE.x, LE.z);
  BS[i] = sp; BD[i] = d - 0.5 * fbm(x * 0.3, z * 0.3); BW[i] = water(x, z);
  const sl = Math.hypot(H0(x + 0.4, z) - B0[i], H0(x, z + 0.4) - B0[i]) / 0.4; BR[i] = Math.max(smooth(c01((sl - 0.8) / 0.8)), smooth(c01((0.35 - B0[i]) / 0.4))); }
const WTS = new Float32Array(NV * 4), GLW = new Float32Array(NV);
geo.setAttribute('wts', new THREE.BufferAttribute(WTS, 4)); geo.setAttribute('glw', new THREE.BufferAttribute(GLW, 1));
let lastS = -1;
function terrain(s) {
  if (Math.abs(s - lastS) < 1e-4) return; lastS = s;
  const ck = coneK(s), ak = ashK(s), fr = frontK(s), cg = crustGlow(s), erupt = s >= 9.6 && s < 44;
  for (let i = 0; i < NV; i++) { const x = P.getX(i), z = P.getZ(i);
    let h = B0[i] + ck * BC[i] + ak * BA[i];
    const w = 4.0 - 1.4 * c01(BS[i]), inside = fr > 0.01 ? smooth(c01((w - BD[i]) / 1.1)) * smooth(c01((fr - BS[i]) * 9)) : 0;
    h = lerp(h, Math.max(h + 0.55, 1.5 + 0.4 * (1 - c01(BS[i]))), inside); P.setY(i, h);
    const cone = c01(ck * BC[i] / 2.5), crater = erupt ? smooth(c01(1 - Math.hypot(x - VC.x, z - VC.z) / 2.4)) * ck : 0;
    const cool = coolK(s, BS[i]), hot = inside * (1 - cool), crust = inside * cool;
    let g = 1 - BR[i], a = Math.max(cone, ak * (BA[i] / 1.5 + 0.45 * (1 - BW[i]))), r = BR[i];
    const rest = 1 - c01(hot + crust + crater); g *= rest * (1 - c01(a)); a = c01(a) * rest; r = r * rest + crust; const hv = hot + crater;
    WTS[i * 4] = g; WTS[i * 4 + 1] = a; WTS[i * 4 + 2] = r; WTS[i * 4 + 3] = hv; GLW[i] = hv * 1.8 + crust * cg; }
  P.needsUpdate = true; geo.attributes.wts.needsUpdate = true; geo.attributes.glw.needsUpdate = true; geo.computeVertexNormals();
}
const TU = {tG: {value: TX['pasto-islandia']}, tA: {value: TX['ceniza-negra']}, tR: {value: TX['roca-volcanica']}, tL: {value: TX['lava-brillante']}, glowK: {value: 1}};
const terrM = new THREE.MeshLambertMaterial({color: '#ffffff'});
terrM.onBeforeCompile = sh => { Object.assign(sh.uniforms, TU);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 wts; attribute float glw; varying vec4 vWt; varying float vGl; varying vec3 vWp;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWt = wts; vGl = glw; vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tG, tA, tR, tL; uniform float glowK; varying vec4 vWt; varying float vGl; varying vec3 vWp;')
    .replace('#include <map_fragment>', `
      vec2 vU = vWp.xz * 0.2;
      vec3 lav = texture2D(tL, vU * 0.9).rgb;
      vec3 tc = texture2D(tG, vU).rgb * vWt.x + texture2D(tA, vU * 1.3).rgb * vWt.y + texture2D(tR, vU * 0.9).rgb * vWt.z + lav * vWt.w;
      tc /= max(0.001, vWt.x + vWt.y + vWt.z + vWt.w); diffuseColor.rgb *= tc;`)
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += (lav * lav * vec3(2.4, 1.4, 0.7) + vec3(0.22, 0.05, 0.0) * step(1.0, vGl)) * vGl * glowK;'); };
const ground = add(geo, terrM, [0, 0, 0], [0, 0, 0], true); ground.receiveShadow = true;
const WY = 0;
const waterM = new THREE.MeshStandardMaterial({map: aguaT, color: '#bcd8dc', roughness: 0.6, metalness: 0.0});
add(new THREE.PlaneGeometry(130, 130), waterM, [0, WY, 0], [-Math.PI / 2, 0, 0], false);
const glintM = new THREE.MeshBasicMaterial({map: aguaT2, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false});
const glint = add(new THREE.PlaneGeometry(130, 130), glintM, [0, WY + 0.01, 0], [-Math.PI / 2, 0, 0], false); glint.layers.set(L.AIR);
const sky = add(new THREE.CylinderGeometry(40, 40, 120, 96, 1, true), new THREE.MeshBasicMaterial({map: PAN['cielo-noche-erupcion'], side: THREE.BackSide, fog: false}), [0, 54, 0], [0, 0, 0], false);
// el muelle
const pierM = new THREE.MeshLambertMaterial({map: (() => { const t = TX['muelle-concreto'].clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 1); t.needsUpdate = true; return t; })()});
const pier = add(new THREE.BoxGeometry(18, 2.6, 1.8), pierM, [-3, -0.15, -6.0], [0, 0, 0], true); pier.receiveShadow = true;
const PIERY = 1.15;

// ---------- casas y la iglesia (3D de verdad) ----------
function wallTex(col, door, night) { return tex(512, 256, (g, w, h) => { g.fillStyle = night ? '#000' : col; g.fillRect(0, 0, w, h);
  if (!night) { g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 3; for (let y = 10; y < h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }
  const win = (x, y) => { g.fillStyle = night ? '#ffc46a' : '#f4f2ea'; g.fillRect(x - 34, y - 38, 68, 76); if (!night) { g.fillStyle = '#5a7a96'; g.fillRect(x - 26, y - 30, 52, 60); }
    if (!night) { g.fillStyle = '#f4f2ea'; g.fillRect(x - 3, y - 30, 6, 60); g.fillRect(x - 26, y - 3, 52, 6); } };
  if (door) { win(110, 110); win(400, 110); if (!night) { g.fillStyle = '#2a4a3a'; g.fillRect(226, 120, 60, 136); g.fillStyle = '#f4f2ea'; g.fillRect(220, 114, 72, 8); } }
  else { win(150, 110); win(360, 110); } }); }
const roofTex = col => tex(256, 256, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x, 0, 5, h); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x + 6, 0, 3, h); } });
const HOUSES = [];
function house(x, z, yaw, col, roof, w = 2.6, d = 2.2, h = 1.9) {
  const y = H0(x, z) - 0.1, grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = yaw; scene.add(grp);
  const front = new THREE.MeshLambertMaterial({map: wallTex(col, true), emissiveMap: wallTex(col, true, true), emissive: '#000000'}), side = new THREE.MeshLambertMaterial({map: wallTex(col, false), emissiveMap: wallTex(col, false, true), emissive: '#000000'});
  const plain = new THREE.MeshLambertMaterial({color: col});
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, plain, plain, front, side]); body.position.y = h / 2; body.castShadow = body.receiveShadow = true; grp.add(body);
  const sh = new THREE.Shape(); sh.moveTo(-d / 2 - 0.18, 0); sh.lineTo(0, 1.05); sh.lineTo(d / 2 + 0.18, 0); sh.lineTo(-d / 2 - 0.18, 0);
  const rg = new THREE.ExtrudeGeometry(sh, {depth: w + 0.3, bevelEnabled: false}); rg.translate(0, 0, -(w + 0.3) / 2); rg.rotateY(Math.PI / 2);
  const rm = new THREE.MeshLambertMaterial({map: roofTex(roof)}); const r = new THREE.Mesh(rg, rm); r.position.y = h; r.castShadow = true; grp.add(r);
  const ch = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.7, 0.3), new THREE.MeshLambertMaterial({color: '#8a4a3a'})); ch.position.set(w * 0.25, h + 0.75, -0.25); ch.castShadow = true; grp.add(ch);
  HOUSES.push({grp, mats: [front, side]}); return grp; }
const COLS = [['#c8402e', '#3a3a3a'], ['#3a6aa8', '#2a2a30'], ['#e2b23a', '#2f5a3a'], ['#f2efe6', '#b8302a'], ['#7a9a5a', '#3a2a2a'], ['#f2efe6', '#2a4a7a']];
const church = new THREE.Group(); { const cx = -9, cz = 7.5, y = H0(cx, cz) - 0.1; church.position.set(cx, y, cz); scene.add(church);
  const w = new THREE.MeshLambertMaterial({color: '#f4f2ec'}), rm = new THREE.MeshLambertMaterial({map: roofTex('#b8302a')});
  const nave = new THREE.Mesh(new THREE.BoxGeometry(3, 2.4, 5), [w, w, w, w, w, new THREE.MeshLambertMaterial({map: wallTex('#f4f2ec', true), emissiveMap: wallTex('#f4f2ec', true, true), emissive: '#000000'})]);
  nave.position.y = 1.2; const sh = new THREE.Shape(); sh.moveTo(-1.7, 0); sh.lineTo(0, 1.4); sh.lineTo(1.7, 0); sh.lineTo(-1.7, 0); const rg = new THREE.ExtrudeGeometry(sh, {depth: 5.3, bevelEnabled: false}); rg.translate(0, 0, -2.65);
  const roofM = new THREE.Mesh(rg, rm); roofM.position.y = 2.4; const tw = new THREE.Mesh(new THREE.BoxGeometry(1.3, 3.8, 1.3), w); tw.position.set(0, 1.9, 3.1);
  const sp = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.4, 4), rm); sp.position.set(0, 5.0, 3.1); sp.rotation.y = Math.PI / 4;
  [nave, roofM, tw, sp].forEach(m => { m.castShadow = m.receiveShadow = true; church.add(m); }); }
for (let i = 0, tries = 0; i < 30 && tries < 4000; tries++) {
  const x = -21 + rnd() * 31, z = -2.4 + rnd() * 16; if (water(x, z) > 0.05 || Math.hypot(x - VC.x, z - VC.z) < 9.5 || Math.hypot(x + 9, z - 7.5) < 4.2 || Math.abs(x + 2) < 1.6) continue;
  if ([[-6.1, 2.6, 3.4], [-6.1, 5.0, 2.6], [6.4, -3.2, 2.4]].some(([a, b, r]) => Math.hypot(x - a, z - b) < r) || (x > -0.5 && z > 3.4 && z < 8.6)) continue;
  if (HOUSES.some(hh => Math.hypot(hh.grp.position.x - x, hh.grp.position.z - z) < 3.6)) continue;
  const c = COLS[(rnd() * COLS.length) | 0]; house(x, z, (rnd() < 0.5 ? 0 : Math.PI / 2) + (rnd() - 0.5) * 0.3, c[0], c[1], 2.3 + rnd() * 0.8, 2.0 + rnd() * 0.5, 1.7 + rnd() * 0.5); i++; }
const DOOR = house(4.6, 2.6, -0.25, '#3a6aa8', '#2a2a30');                        // la casa de la mujer que despierta

// ---------- recortes ----------
const SPR = [];
function spr(key, x, z, h, opts = {}) {
  const t = T[key], m = new THREE.SpriteMaterial({map: t, alphaTest: 0.5, fog: opts.fog ?? true});
  const s = new THREE.Sprite(m); s.center.set(0.5, opts.mid ? 0.5 : 0); s.userData.ar = t.image.width / t.image.height; s.userData.h = h; s.userData.flip = opts.flip ? -1 : 1;
  s.scale.set(h * s.userData.ar * s.userData.flip, h, 1); s.position.set(x, opts.y ?? H0(x, z), z); s.layers.set(L.AIR); scene.add(s);
  m.userData.base = C(opts.tint || '#ffffff'); m.userData.glow = !!opts.glow; SPR.push(m); return s;
}
function setH(s, h) { s.userData.h = h; s.scale.set(h * s.userData.ar * s.userData.flip, h, 1); }
// vehículos con 5 vistas: el frente mira a (sin yaw, cos yaw); la cámara decide qué foto se ve
const MVS = [];
function veh(key, x, z, h, yaw, opts = {}) { const s = spr('faro', x, z, h, opts); s.material.map = VIEWS[key][0]; s.userData.key = key; s.userData.yaw = yaw; s.userData.wy = opts.wy; MVS.push(s); return s; }
const vR = new THREE.Vector3(), vF = new THREE.Vector3();
function views() { camera.updateMatrixWorld(); vR.setFromMatrixColumn(camera.matrixWorld, 0); vR.y = 0; vR.normalize();
  for (const s of MVS) { if (!s.visible) continue; const fx = Math.sin(s.userData.yaw), fz = Math.cos(s.userData.yaw), cx = camera.position.x - s.position.x, cz = camera.position.z - s.position.z, cl = Math.hypot(cx, cz) || 1;
    const a = Math.atan2(fx * vR.x + fz * vR.z, (fx * cx + fz * cz) / cl), k = Math.min(4, Math.round(Math.abs(a) / (Math.PI / 4))), t = VIEWS[s.userData.key][k];
    s.material.map = t; s.userData.ar = t.image.width / t.image.height; s.userData.flip = a < 0 ? -1 : 1; setH(s, s.userData.h); } }
function place(s, x, z, y) { s.position.set(x, y ?? Hd(x, z), z); }

// barcos en el puerto (amarrados y en medio)
const MOOR = [[-10.5, -7.4], [-6.5, -7.4], [-2.5, -7.5], [1.5, -7.4], [-8.5, -11.2], [-3.5, -12.0], [1.0, -11.3], [-12.5, -12.2]].map(([x, z], i) => ({x, z, yaw: i < 4 ? Math.PI / 2 : (i % 2 ? -Math.PI / 2 : Math.PI / 2) + 0.4 * (rnd() - 0.5),
  s: veh('barco-pesquero', x, z, 3.4, 0, {y: WY - 0.35})}));
MOOR.forEach(b => { b.s.userData.yaw = b.yaw; });
const fireboat = veh('barco-bomba', 3.6, -11.4, 3.0, Math.PI / 2 - 0.35, {y: WY - 0.3});
const car = veh('auto-70s', -2, 9, 1.15, Math.PI), truck = veh('camion-70s', -2, 13, 1.7, Math.PI), dozer = veh('excavadora', 7.4, -3.8, 1.6, -2.2), bike = veh('bicicleta', -4.6, -4.6, 0.85, 0.4), moto = veh('moto-70s', 2.8, -3.6, 0.85, -0.9);
const pumps = [[3.4, -5.9], [5.0, -6.1]].map(([x, z]) => spr('bomba-agua', x, z, 0.75, {y: PIERY}));
const props = [spr('cajas-pescado', -8.6, -5.7, 0.55, {y: PIERY}), spr('red-pesca', -11.2, -5.6, 0.5, {y: PIERY}), spr('barril', -5.2, -5.5, 0.55, {y: PIERY}), spr('barril', -0.6, -5.4, 0.5, {y: PIERY}),
  spr('bote-salvavidas', -12.6, -5.9, 0.5, {y: PIERY}), spr('faro', -14, -17.6, 3.2)];
const lamps = [[-6.5, -4.7], [-0.8, -4.7], [4.5, -4.8], [-2, 1.5], [-2, 7.5], [-13, 3]].map(([x, z]) => ({x, z, s: spr('poste-luz', x, z, 1.9), g: null}));

// ---------- la erupción: fuentes, humo, vapor, chorros, bombas de lava ----------
const glowT = tex(256, 256, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,250,230,1)'); r.addColorStop(0.15, 'rgba(255,200,110,1)');
  r.addColorStop(0.4, 'rgba(255,120,40,0.45)'); r.addColorStop(1, 'rgba(255,80,20,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const glowS = (s, col = '#ffffff') => { const m = new THREE.Sprite(new THREE.SpriteMaterial({map: glowT, transparent: true, depthWrite: false, fog: false, toneMapped: false, color: col, blending: THREE.AdditiveBlending}));
  m.scale.set(s, s, 1); m.layers.set(L.AIR); scene.add(m); return m; };
lamps.forEach(l => { l.g = glowS(0.9, '#ffcf80'); });
const puffT = tex(128, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(0.5, 'rgba(255,255,255,0.4)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h); });
const fx = (key, h, add2 = false) => { const s = spr(key, 0, 0, h, {y: -60, mid: false, fog: false}); s.material.alphaTest = 0.04; s.material.transparent = true; s.material.depthWrite = false;
  if (add2) { s.material.blending = THREE.AdditiveBlending; s.material.toneMapped = false; } s.material.userData.glow = true; return s; };
const FOUNT = Array.from({length: 7}, () => fx('fuente-lava', 3, true));
const smokeCol = fx('columna-humo', 16); smokeCol.material.userData.glow = false;
const STEAM = Array.from({length: 26}, () => fx('nube-vapor', 2.4)); STEAM.forEach(s => { s.material.userData.glow = false; });
const JETS = Array.from({length: 5}, () => fx('chorro-agua', 2.2)); JETS.forEach(s => { s.center.set(0, 0.5); s.material.userData.glow = false; });
const BOMBS = Array.from({length: 14}, (_, i) => ({s: fx('roca-lava-brillante', 0.35, false), v: V(rnd() * 2 - 1, 0, rnd() * 2 - 1).normalize().multiplyScalar(1.5 + rnd() * 3), vy: 7 + rnd() * 5, ph: rnd() * 2.2}));
const SPRAY = Array.from({length: 12}, () => { const m = new THREE.SpriteMaterial({map: puffT, transparent: true, depthWrite: false, fog: false}); const s = new THREE.Sprite(m); s.layers.set(L.AIR); scene.add(s); s.visible = false; return s; });
const craterL = new THREE.PointLight('#ff7a30', 0, 60, 1.2); scene.add(craterL); const craterG = glowS(8, '#ff9a50');
const frontL = new THREE.PointLight('#ff8a40', 0, 14, 1.4); scene.add(frontL);
// la ceniza y la lluvia que caen
const fall = (n, col, size) => { const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), seed = Array.from({length: n}, () => [rnd(), rnd(), rnd()]); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.PointsMaterial({color: col, size, transparent: true, opacity: 0.85, depthWrite: false, map: puffT}); const pts = new THREE.Points(g, m); pts.layers.set(L.AIR); pts.frustumCulled = false; scene.add(pts);
  return {pts, upd(c, t, speed, span = 14) { for (let i = 0; i < n; i++) { const [a, b, cc] = seed[i]; p[i * 3] = c.x + (a - 0.5) * span + Math.sin(t * 0.7 + i) * 0.3; p[i * 3 + 2] = c.z + (b - 0.5) * span;
    p[i * 3 + 1] = c.y + 7 - ((cc * 9 + t * speed) % 9); } g.attributes.position.needsUpdate = true; }}; };
const ASH = fall(700, '#2a2626', 0.09), RAIN = fall(900, '#c8d4e8', 0.05);
// el letrero de toneladas
const label = (txt, col) => { const t = tex(1024, 256, (g, w, h) => { g.font = '900 150px Arial Black, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 22; g.strokeStyle = INK;
  g.strokeText(txt, w / 2, h / 2); g.fillStyle = col; g.fillText(txt, w / 2, h / 2); }); const s = new THREE.Sprite(new THREE.SpriteMaterial({map: t, transparent: true, depthTest: false, fog: false, toneMapped: false}));
  s.layers.set(L.AIR); s.renderOrder = 50; scene.add(s); s.visible = false; return s; };
const TONS = label('6.000.000 t', '#9fe6ff');
// los tubos sobre la lava (3D)
const PIPES = [[[3.4, -5.9], [6.2, -6.6], [8.6, -8.1], [10.4, -10.0]], [[5.0, -6.1], [7.6, -5.4], [10.8, -6.2], [12.6, -8.0]], [[3.0, -5.8], [5.6, -7.6], [7.2, -9.9], [8.6, -11.4]]]
  .map(pts => { const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => V(x, Hd(x, z, 34) + 0.16, z))); const g = new THREE.TubeGeometry(curve, 80, 0.12, 10, false);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({color: '#9aa2a8', metalness: 0.6, roughness: 0.4})); m.castShadow = true; scene.add(m); m.visible = false;
    return {m, curve, n: g.index.count, end: pts[pts.length - 1]}; });

// ---------- luz ----------
const hemi = new THREE.HemisphereLight('#fff6e6', '#6a7a44', 1.05); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d0', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 120; scene.add(sun, sun.target);
const ENV = {
  noche: {pan: 'cielo-noche-erupcion', sun: '#8ea0e0', si: 0.85, dir: [-0.4, 0.7, -0.5], sky: '#6a6aa8', gnd: '#7a3a20', hi: 1.0, fog: '#3a2430', fd: 0.012, tint: '#a8a0c8', night: 1},
  dia: {pan: 'cielo-islandia-dia', sun: '#fff4e0', si: 2.6, dir: [0.4, 0.7, 0.55], sky: '#eef6ff', gnd: '#6a7a50', hi: 1.1, fog: '#dfe8f0', fd: 0.006, tint: '#ffffff', night: 0},
  ceniza: {pan: 'cielo-ceniza-gris', sun: '#e8e0d8', si: 1.3, dir: [0.3, 0.8, 0.4], sky: '#a8a8b0', gnd: '#3a3430', hi: 0.95, fog: '#7a7478', fd: 0.02, tint: '#d8d4d4', night: 0.3},
  vapor: {pan: 'cielo-vapor-atardecer', sun: '#ffc888', si: 2.6, dir: [-0.5, 0.35, -0.7], sky: '#ffe2c0', gnd: '#5a4a3a', hi: 1.05, fog: '#f2d4b0', fd: 0.01, tint: '#ffeedd', night: 0},
  amanecer: {pan: 'mar-puerto-amanecer', sun: '#ffd0a0', si: 2.7, dir: [0.2, 0.4, -0.9], sky: '#ffe6d4', gnd: '#6a6a48', hi: 1.1, fog: '#f4dcc8', fd: 0.008, tint: '#fff0e6', night: 0},
};
const CUR = {env: 'noche', sb: 16, fc: [0, 0, 0]}; var NOW = 0;
const tintC = new THREE.Color();
function light() {
  const e = ENV[CUR.env]; const dir = V(...e.dir).normalize(), fc = V(...CUR.fc); tintC.set(e.tint);
  sky.material.map = PAN[e.pan]; sun.color.set(e.sun); sun.intensity = e.si; sun.target.position.copy(fc); sun.position.copy(fc).addScaledVector(dir, 50);
  const sc = sun.shadow.camera; if (sc.right !== CUR.sb) { sc.left = sc.bottom = -CUR.sb; sc.right = sc.top = CUR.sb; sc.updateProjectionMatrix(); }
  hemi.color.set(e.sky); hemi.groundColor.set(e.gnd); hemi.intensity = e.hi; scene.fog.color.set(e.fog); scene.fog.density = e.fd; waterM.color.copy(C('#bcd8dc').multiply(tintC));
  SPR.forEach(m => { m.color.copy(m.userData.base); if (!m.userData.glow) m.color.multiply(tintC); });
  HOUSES.forEach(hh => hh.mats.forEach(m => { m.emissive.setScalar(e.night * 0.9); }));
  church.children[0].material[5].emissive.setScalar(e.night * 0.9);
  lamps.forEach(l => { l.g.visible = e.night > 0.5; l.g.position.set(l.x + 0.25, H0(l.x, l.z) + 1.85, l.z); });
}

// ---------- personas (2D: de frente, o de espaldas con su nuca) ----------
const FIG = h => h * 2100 / 2000;
const mk = (looks, h) => { const m = L.person({hat: false, apron: false, flour: false, zip: false, holding: 'none', buttons: false, tie: null, ...looks}, [0, 0, 0], h, 0.14);
  return {m, sh: scene.children[scene.children.length - 1], h}; };
const PP = [[3, '#3a2414', '#c8402e', '#9a2e20'], [9, '#1a120c', '#3a5a8a', '#2a4268'], [14, '#7a5030', '#e2b23a', '#b88a20'], [21, '#2a1a10', '#4a6a3a', '#36502a'],
  [25, '#c8a070', '#8a5a9a', '#6a4078'], [29, '#5a3820', '#d8d0c0', '#b0a898'], [33, '#24160e', '#2a6a6a', '#1e5050'], [37, '#9a9a9a', '#6a4a3a', '#50362a']]
  .map(([seed, hair, top, topShade], i) => ({...mk({seed, hair, top, topShade, face: 'happy'}, 1.56 + 0.05 * (i % 3)), hair, hairB: ['#7a4a2a', '#4a3020', '#9a6a3a', '#5a3a22', '#c8a070', '#6a4428', '#3a2618', '#a8a8a8'][i]}));
function put(p, x, z, y) { const g = y ?? Hd(x, z); p.m.position.set(x, g + FIG(p.h) / 2, z); p.sh.position.set(x, Math.max(Hd(x, z), WY) + 0.012, z + 0.02); p.on = true; p.g = g; }
function hide(p) { p.m.position.set(0, -60, 0); p.sh.position.set(0, -60, 0); p.on = false; }
function overlay(p, kind) {
  const g = p.m.userData.canvas.getContext('2d'); g.save(); g.lineWidth = 11; g.strokeStyle = INK; g.lineJoin = 'round';
  if (kind === 'espalda') { g.beginPath(); g.ellipse(500, 760, 262, 234, 0, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.ellipse(500, 760, 246, 218, 0, 0, 7); g.save(); g.clip();
    g.fillStyle = '#efe9e4'; g.fillRect(200, 520, 600, 500); const sh2 = g.createRadialGradient(430, 640, 60, 500, 760, 300); sh2.addColorStop(0, 'rgba(255,255,255,0)'); sh2.addColorStop(1, 'rgba(150,140,170,0.55)'); g.fillStyle = sh2; g.fillRect(200, 520, 600, 500);
    g.fillStyle = p.hairB || '#6a4428'; g.beginPath(); g.moveTo(246, 800); g.bezierCurveTo(262, 470, 738, 470, 754, 800); g.bezierCurveTo(650, 840, 350, 840, 246, 800); g.fill();
    g.strokeStyle = 'rgba(255,232,205,0.25)'; g.lineWidth = 14; for (const dx of [-90, 0, 90]) { g.beginPath(); g.moveTo(500 + dx, 560); g.quadraticCurveTo(500 + dx * 1.3, 700, 500 + dx * 1.1, 840); g.stroke(); }
    g.restore(); }
  else if (kind === 'cascoA') { g.beginPath(); g.moveTo(236, 640); g.bezierCurveTo(236, 400, 764, 400, 764, 640); g.closePath(); g.fillStyle = '#f2c230'; g.fill(); g.stroke();
    g.beginPath(); g.ellipse(500, 642, 300, 32, 0, 0, 7); g.fillStyle = '#d8a820'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(500, 420); g.lineTo(500, 630); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(400, 500, 60, 24, -0.5, 0, 7); g.fill(); }
  else if (kind === 'gorro') { g.beginPath(); g.moveTo(262, 640); g.bezierCurveTo(262, 420, 738, 420, 738, 640); g.closePath(); g.fillStyle = '#2a4a7a'; g.fill(); g.stroke();
    g.beginPath(); g.roundRect(250, 600, 500, 70, 30); g.fillStyle = '#e8e4dc'; g.fill(); g.stroke(); g.beginPath(); g.arc(500, 440, 46, 0, 7); g.fillStyle = '#e8e4dc'; g.fill(); g.stroke(); }
  else if (kind === 'gafas') { g.lineWidth = 13; for (const sx of [-1, 1]) { g.beginPath(); g.arc(500 + sx * 72, 790, 54, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(468, 784); g.quadraticCurveTo(500, 768, 532, 784); g.stroke(); }
  else if (kind === 'panuelo') { g.beginPath(); g.moveTo(240, 700); g.bezierCurveTo(240, 420, 760, 420, 760, 700); g.lineTo(700, 640); g.bezierCurveTo(640, 540, 360, 540, 300, 640); g.closePath(); g.fillStyle = '#b8302a'; g.fill(); g.stroke(); }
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
const vs = new THREE.Vector3(), ve = new THREE.Vector3();
function aim(s, from, to) { camera.updateMatrixWorld(); vs.copy(from).applyMatrix4(camera.matrixWorldInverse); ve.copy(to).applyMatrix4(camera.matrixWorldInverse);
  s.material.rotation = Math.atan2(ve.y - vs.y, ve.x - vs.x); }
// un chorro de agua de A a B (arco), y su vapor donde cae
function jet(i, A, Bp, t) { const s = JETS[i]; camera.updateMatrixWorld(); const a = A.clone().applyMatrix4(camera.matrixWorldInverse), b = Bp.clone().applyMatrix4(camera.matrixWorldInverse);
  if (a.z > -0.3 || b.z > -0.3) { s.visible = false; return; } const k = a.z / b.z, bx = b.x * k - a.x, by = b.y * k - a.y, len = Math.hypot(bx, by), rot = Math.atan2(by, bx), up = Math.abs(rot) > Math.PI / 2;
  s.visible = true; s.position.copy(A); s.scale.set(len, len * 0.42 * (up ? -1 : 1), 1); s.material.rotation = rot; s.material.opacity = 0.85 + 0.15 * Math.sin(t * 20 + i); }
let steamN = 0;
function steam(at3, t, n = 4, size = 2.4, ph = 0) { for (let j = 0; j < n && steamN < STEAM.length; j++) { const s = STEAM[steamN++], u = ((t * 0.55 + j / n + ph) % 1);
  s.visible = true; s.position.set(at3.x + Math.sin(j * 2.3 + ph) * 0.8 * u, at3.y + u * 3.2, at3.z + Math.cos(j * 1.7) * 0.6 * u); setH(s, size * (0.5 + u)); s.material.opacity = 0.9 * Math.sin(Math.PI * u); } }
const FRONT = s => { const k = frontK(s), x = lerp(LC.x, LE.x, k), z = lerp(LC.z, LE.z, k); return V(x, Hd(x, z, s), z); };

// ---------- la historia ----------
function story(t) {
  const s = ST, env = ENV[CUR.env]; light(); terrain(s); TU.glowK.value = env.night > 0.5 ? 1.3 : 1.15;
  aguaT.offset.set(t * 0.01, t * 0.006); aguaT2.offset.set(-t * 0.016, t * 0.011);
  const erupt = s >= 9.6 && s < 44, ck = coneK(s), top = V(VC.x, Hd(VC.x, VC.z, s) + 0.4, VC.z);
  // volcán
  FOUNT.forEach((f, i) => { f.visible = false; });
  if (erupt) { if (s < 12.6) for (let i = 0; i < 7; i++) { const u = i / 6, x = lerp(16.5, 21.5, u), z = lerp(-5, 7, u), on = smooth(at(s, 9.6 + 0.3 * i, 10.6 + 0.3 * i));
      if (on <= 0) continue; const f = FOUNT[i]; f.visible = true; f.position.set(x, Hd(x, z, s) - 0.2, z); setH(f, (1.6 + 1.6 * on) * (1 + 0.12 * Math.sin(t * 9 + i))); }
    else { const f = FOUNT[0]; f.visible = true; f.position.copy(top).add(V(0, -0.8, 0)); setH(f, 5.5 * (1 + 0.1 * Math.sin(t * 7))); const g = FOUNT[1]; g.visible = true; g.position.copy(top).add(V(0.8, -0.8, 0.4)); setH(g, 3.6 * (1 + 0.15 * Math.sin(t * 11))); } }
  smokeCol.visible = s >= 12 && s < 54; if (smokeCol.visible) { const k = s < 44 ? 1 : 0.45; smokeCol.position.copy(top).add(V(0, 2.5, 0)); setH(smokeCol, 20 * k * (0.9 + 0.1 * Math.sin(t * 0.7)));
    smokeCol.material.opacity = s < 44 ? 0.95 : 0.55; smokeCol.material.color.copy(CUR.env === 'noche' ? C('#a07060') : C('#ffffff').multiply(tintC)); }
  craterL.position.copy(top).add(V(0, 3, 0)); craterL.intensity = erupt ? (env.night > 0.5 ? 260 : 90) * (0.85 + 0.15 * Math.sin(t * 13)) : 0;
  craterG.visible = erupt; craterG.position.copy(top).add(V(0, 1.5, 0)); craterG.scale.setScalar((env.night > 0.5 ? 6.5 : 5) * (0.9 + 0.1 * Math.sin(t * 9)));
  BOMBS.forEach((b, i) => { const u = ((t + b.ph) % 2.2) / 2.2, on = erupt && s >= 12.6 && s < 42; b.s.visible = on; if (!on) return; const tt = u * 2.2;
    b.s.position.set(top.x + b.v.x * tt, top.y + 2 + b.vy * tt - 6 * tt * tt, top.z + b.v.z * tt); setH(b.s, 0.4); b.s.material.rotation = t * 3 + i; });
  // el frente de lava que brilla
  const F = FRONT(s), hotF = s >= 22 && s < 44; frontL.position.copy(F).add(V(0, 1.5, 0)); frontL.intensity = hotF ? (env.night > 0.5 ? 40 : 14) * (1 - 0.7 * c01((s - 36) / 8)) : 0;
  // barcos: amarrados en la noche; la evacuación los saca; al final vuelven
  MOOR.forEach((b, i) => { let x = b.x, z = b.z, yaw = b.yaw;
    if (t >= 16.68 && t < 25.3 && i < 4) { const u = smooth(at(t, 17.4 + 0.35 * i, 25.3)); if (u > 0) { const a = V(b.x, 0, b.z), m = V(6.8, 0, -12.6), e = V(14, 0, -22.5), p = u < 0.5 ? a.clone().lerp(m, u * 2) : m.clone().lerp(e, (u - 0.5) * 2);
        const q = u < 0.5 ? m.clone().sub(a) : e.clone().sub(m); x = p.x; z = p.z; yaw = Math.atan2(q.x, q.z); } }
    if (t >= 49.3 && i < 4) { const u = smooth(at(t, 49.3 + 0.5 * i, 54.6)), a = V(16, 0, -24 - i * 1.5), m = V(7.0, 0, -13.2), e = V(b.x + 1.5, 0, -9.6 - 0.2 * i), p = u < 0.5 ? a.clone().lerp(m, u * 2) : m.clone().lerp(e, (u - 0.5) * 2);
      const q = u < 0.5 ? m.clone().sub(a) : e.clone().sub(m); x = p.x; z = p.z; yaw = Math.atan2(q.x, q.z); }
    b.s.userData.yaw = yaw; place(b.s, x, z, WY - 0.35 + 0.06 * Math.sin(t * 1.6 + i)); b.s.visible = !(t >= 30.6 && t < 43.6 && i >= 4); });
  fireboat.visible = t >= 30.6 && t < 46.3; place(fireboat, 3.6, -11.4, WY - 0.3 + 0.05 * Math.sin(t * 1.4));
  // coches de la evacuación
  car.visible = truck.visible = t >= 16.68 && t < 19.5; if (car.visible) { const u = at(t, 16.68, 19.5); place(car, -2, lerp(8.5, -2.6, smooth(u))); place(truck, -2, lerp(13, 2.4, smooth(u))); }
  bike.visible = t >= 16.68 && t < 27.2; moto.visible = t < 5.38 || (t >= 30.6 && t < 46.3); place(bike, -4.6, -4.6, PIERY); place(moto, 2.8, -3.6);
  dozer.visible = t >= 32.5 && t < 42.7; if (dozer.visible) { const u = smooth(at(t, 32.5, 38.6)); place(dozer, lerp(7.4, 9.2, u), lerp(-3.8, -5.6, u)); dozer.userData.yaw = -2.4; }
  // tubos, bombas, chorros, vapor
  const pipesOn = s >= 32.84; PIPES.forEach((p, i) => { p.m.visible = pipesOn; p.m.geometry.setDrawRange(0, Math.floor(p.n * c01((s - 32.84 - 0.25 * i) / 1.6))); });
  pumps.forEach(p => { p.visible = s >= 32.5; p.position.y = PIERY + 0.01 * Math.sin(t * 40); });
  JETS.forEach(j => { j.visible = false; }); STEAM.forEach(st => { st.visible = false; }); steamN = 0; SPRAY.forEach(sp => { sp.visible = false; });
  if (s >= 30.6 && s < 44) {
    const fb = V(fireboat.position.x + 0.4, WY + 2.3, fireboat.position.z); const hit = V(LE.x + 1.6, 1.6, LE.z + 2.2); if (fireboat.visible) { jet(0, fb, hit, t); steam(hit, t, 5, 2.6, 0.1); }
    if (pipesOn) PIPES.forEach((p, i) => { const e = p.curve.getPoint(1), tgt = e.clone().add(V(1.6, -0.4, -1.4)); if (c01((s - 33.2 - 0.25 * i) / 1.2) >= 1) { jet(i + 1, e.clone().add(V(0, 0.3, 0)), tgt, t); steam(tgt, t, 4, 2.4, i * 0.3); } });
  }
  if (t < 5.38) { const A = V(8.75, Hd(8.6, -6.2) + 1.0, -6.6), hit = V(12.0, Hd(12.0, -6.6) + 0.2, -6.6); jet(4, A, hit, t); steam(hit, t, 6, 2.8, 0.5); }
  // el letrero de las toneladas
  TONS.visible = t >= 39.94 && t < 42.7; if (TONS.visible) { const k = smooth(at(t, 39.94, 40.4)); TONS.position.set(12, 9 + 1.2 * k, -8); TONS.scale.set(9 * k, 2.25 * k, 1); }
  // las olas rompen contra la muralla nueva
  if (t >= 46.34 && t < 49.3) [[10.2, -14.6], [11.8, -15.2], [13.2, -15.9]].forEach(([x, z], i) => steam(V(x, 0.6, z), t, 3, 1.8, i * 0.37));
  if (false) SPRAY.forEach((sp, i) => { const u = ((t * 0.8 + i / 12) % 1), px = lerp(9.6, 13.2, (i % 6) / 5), pz = -15.6 - (i % 3) * 0.5; sp.visible = true;
    sp.position.set(px, 0.6 + u * 2.0, pz); sp.scale.setScalar(0.4 + 1.5 * u); sp.material.opacity = 0.55 * Math.sin(Math.PI * u); });
  // ceniza y lluvia
  ASH.pts.visible = (t >= 19.5 && t < 30.6) || (t >= 38.66 && t < 42.7); RAIN.pts.visible = t >= 12.48 && t < 16.68;
  const cf = camera.position.clone().add(camera.getWorldDirection(V(0, 0, 0)).multiplyScalar(5)); ASH.upd(cf, t, 1.6); RAIN.upd(cf, t, 14);
  props.forEach(p => { p.visible = true; }); lamps.forEach(l => { place(l.s, l.x, l.z, l.z < -4 ? PIERY : undefined); });

  // ---- personas ----
  PP.forEach(hide);
  const helmet = ['cascoA'];
  if (t < 5.38) { const p = PP[3]; put(p, 8.6, -6.2); pose(p, {face: 'smirk', reach: [8.2, Hd(8.6, -6.2) + 1.05, -6.25], reachL: [8.0, Hd(8.6, -6.2) + 0.85, -6.2], lean: -3}, ['espalda', ...helmet]); }
  if (t >= 9.48 && t < 12.48) { const p = PP[4]; put(p, 4.4, 6.1); pose(p, {face: t > 10.9 ? 'shock' : 'tired', blink: t > 10.0 && t < 10.12, tilt: t > 10.9 ? -5 : 0}, ['panuelo']); }
  if (t >= 16.68 && t < 19.5) [0, 1, 2, 5, 6].forEach((k, i) => { const p = PP[k], x = lerp(-11.4, -6.6, at(t, 16.68, 19.5)) + i * 0.9 - (i % 2) * 0.2, z = -5.55 - (i % 2) * 0.32; put(p, x, z, PIERY);
    pose(p, {walk: t * 9 + i, face: 'tired'}, ['espalda', ...(i % 2 ? ['gorro'] : [])]); });
  if (t >= 25.32 && t < 27.16) { const p = PP[6]; put(p, -3.2, -5.4, PIERY); pose(p, {face: 'down', tilt: -6, blink: t > 26.2 && t < 26.32}, ['gorro']); }
  if (t >= 27.16 && t < 30.6) { const pr = PP[7]; put(pr, -6.2, 1.2); const up = t > 29.42; pose(pr, {face: up ? 'smirk' : 'happy', reach: up ? [-6.45, Hd(-6.2, 1.2) + 1.35, 1.3] : undefined, tilt: up ? 6 : 0}, ['gafas']);
    [[PP[0], -7.4, 1.9], [PP[2], -4.9, 1.8]].forEach(([p, x, z]) => { put(p, x, z); pose(p, {face: t > 29.62 ? 'shock' : 'tired'}, ['gorro']); }); }
  if (t >= 35.48 && t < 38.66) [PP[3], PP[1]].forEach((p, i) => { const u = at(t, 35.48, 38.66), x = lerp(8.0, 9.6, u) + i * 0.9, z = lerp(-6.3, -8.1, u) + i * 0.4; put(p, x, z);
    pose(p, {walk: t * 8 + i * 2, face: 'tired', lean: 4}, ['espalda', ...helmet]); });
  if (t >= 42.76 && t < 43.66) { const p = PP[3]; put(p, 6.4, -4.4); pose(p, {face: 'tired', blink: t > 43.2 && t < 43.32}, helmet); }
  if (t >= 49.3 && t < 51.6) [0, 2, 4, 5, 6, 7].forEach((k, i) => { const p = PP[k]; put(p, -6.6 + i * 0.85, -5.35 - (i % 2) * 0.3, PIERY);
    pose(p, {face: 'happy', wave: 30 + 14 * Math.sin(t * 9 + i), bob: 12 * Math.abs(Math.sin(t * 8 + i))}, i % 3 === 1 ? ['gorro'] : i === 5 ? ['gafas'] : []); });
  views();
}

// ---------- cámara ----------
const arc = (c, r, th, y) => { camera.position.set(c[0] + r * Math.sin(th), y, c[2] + r * Math.cos(th)); camera.lookAt(...c); };
const look = (a, b, la, lb) => k => { camera.position.set(...mix(a, b, smooth(k))); camera.lookAt(...mix(la, lb || la, smooth(k))); };
const sTime = t => t < 5.38 ? 33.6 : t;
const shot = (from, to, env, cam, focus, zoom = {start: 0.92, creep: 0.08}, sb = 16) => ({from, to, zoom, focusOn: () => focus(),
  camera(t, k) { NOW = t; ST = sTime(t); CUR.env = typeof env === 'function' ? env(t) : env; CUR.sb = sb; terrain(ST); const f = focus(); CUR.fc = [f[0], 0, f[2]]; cam(k, t); story(t); }});
const shake = a => { camera.position.x += a * Math.sin(NOW * 47); camera.position.y += a * Math.sin(NOW * 61); };
const faceOf = p => [p.m.position.x, p.g + FIG(p.h) * 0.47, p.m.position.z];
const G = (x, z, dy = 0) => [x, Hd(x, z) + dy, z];

const WORDS = `¿Qué|0 pasa|0.1 si|0.44 le|0.64 disparas|0.74 agua|1.22 de|1.56 mar|1.74 a|1.94 un|2.2 volcán|2.34 durante|2.8 cinco|3.6 meses?|4.28 Enero|5.38 de|5.8 1973,|5.94 una|7.38 pequeña|7.64 isla|7.98 de|8.42 Islandia.|8.54
De|9.48 madrugada,|9.58 la|10.42 tierra|10.48 se|10.72 abrió|10.94 junto|11.2 a|11.42 las|11.6 casas.|11.74 Esa|12.48 noche,|12.68 por|13.2 una|13.36 tormenta,|13.5 todos|14.14 los|14.32 barcos|14.6 pesqueros|14.9 estaban|15.36 en|15.58 el|15.8 puerto.|15.94
En|16.68 pocas|16.9 horas|17.12 sacaron|17.34 a|17.72 cinco|17.88 mil|18.14 personas.|18.5 Pero|19.5 el|19.66 volcán|19.78 no|20.04 paró.|20.2 La|20.92 ceniza|21 enterró|21.28 400|21.6 casas,|21.92 y|22.74 un|22.9 río|23.02 de|23.24 lava|23.38 avanzó|23.54
directo|23.96 hacia|24.36 el|24.48 puerto.|24.62 Sin|25.32 puerto,|25.5 la|26.36 isla|26.52 moría.|26.78 Entonces|27.16 un|28.1 profesor|28.42 de|28.78 física|28.9 dijo|29.12 algo|29.42 absurdo:|29.62 «Enfriemos|30.62 la|31.12 lava|31.3 con|31.5 el|31.7 mar».|31.84
Trajeron|32.5 bombas,|32.84 tendieron|33.5 tubos|33.76 sobre|34.2 la|34.38 roca|34.54 ardiente,|34.74 y|35.48 los|35.5 hombres|35.64 caminaron|35.8 sobre|36.34 la|36.52 lava|36.66 que|36.78 todavía|36.9 brillaba|37.2 por|37.74 dentro.|37.92
Día|38.66 y|38.96 noche.|39.24 Seis|39.94 millones|40.34 de|40.98 toneladas|41.32 de|41.78 agua.|41.98 ¿Y|42.76 qué|42.86 pasó?|42.94 La|43.66 lava|43.78 se|43.96 detuvo|44.12 justo|44.42 en|44.8 la|45 entrada|45.04 del|45.26 puerto.|45.48
Y|46.34 al|46.38 enfriarse,|46.46 formó|47.18 una|47.44 muralla|47.6 contra|48.02 las|48.3 olas.|48.52 El|49.3 volcán|49.46 que|49.96 quería|50.14 destruirlos…|50.46 les|51.52 regaló|51.7 uno|52.08 de|52.26 los|52.38 mejores|52.52 puertos|53.12 de|53.78 Islandia.|53.96`
  .split(/\s+/).map(s => { const [w, a] = s.split('|'); return [w, +a]; });
const CAPS = []; { let cur = [], end = 54.9;
  const flush = (nextT) => { if (!cur.length) return; CAPS.push([cur[0][1], Math.min(nextT, cur[cur.length - 1][1] + 1.1), cur.map(w => w[0]).join(' ')]); cur = []; };
  WORDS.forEach(([w, a], i) => { const txt = cur.map(c => c[0]).concat(w).join(' '); if (cur.length && txt.length > 16) flush(a); cur.push([w, a]); if (/[.?…»:]$/.test(w)) flush(WORDS[i + 1] ? WORDS[i + 1][1] : end); });
  flush(end); }
const DN = t => Math.floor((t - 38.66) / 0.62) % 2 ? 'noche' : 'vapor';

L.play({
  seconds: 54.9, fade: 0, captions: CAPS,
  shots: [
    // gancho: de espaldas, un hombre dispara agua de mar a la lava
    shot(0, 2.8, 'noche', look(G(6.1, -4.4, 1.35), G(7.0, -5.0, 1.3), G(11.2, -8.2, 0.9)), () => faceOf(PP[3]), {start: 0.95, creep: 0.12}),
    // …durante cinco meses: la grúa sube y aparece el volcán en erupción
    shot(2.8, 5.38, 'noche', look(G(6.6, -4.0, 1.6), [1.5, 14, 6], [11.5, 1.2, -8], [15, 2, -4]), () => [13, 1, -6], {start: 0.92, creep: 0.05}, 26),
    // enero de 1973, una pequeña isla: vuelta aérea del pueblo
    shot(5.38, 9.48, 'dia', k => arc([-2, 0, -2], 29, 0.95 - 0.55 * smooth(k), 15 - 2 * k), () => [-2, 1, -2], {start: 0.92, creep: 0.04}, 30),
    // de madrugada la tierra se abrió junto a las casas
    shot(9.48, 12.48, 'noche', k => { camera.position.set(...mix(G(0.4, 7.4, 1.3), G(1.3, 7.0, 1.25), smooth(k))); camera.lookAt(16, 3.2, 3.5); shake(NOW > 10.9 ? 0.03 : 0); }, () => faceOf(PP[4]), {start: 0.92, creep: 0.08, punches: [[10.94, 0.08, 0.3]]}, 24),
    // los barcos pesqueros en el puerto (vuelta al puerto)
    shot(12.48, 16.68, 'noche', k => arc([-2, 0.5, -9.5], 13, 3.6 - 0.7 * smooth(k), 5.4 - 1.4 * k), () => [-2, 0, -9], {start: 0.92, creep: 0.05}, 22),
    // en pocas horas sacaron a cinco mil personas
    shot(16.68, 19.5, 'noche', look([-14.2, PIERY + 1.3, -4.6], [-11.8, PIERY + 1.25, -4.8], [-4, 1.2, -6.8], [-2, 1.0, -8]), () => faceOf(PP[0]), {start: 0.95, creep: 0.06}),
    // pero el volcán no paró
    shot(19.5, 20.92, 'ceniza', k => { camera.position.set(...mix([4, 6.5, 13], [5.5, 6.2, 11.5], k)); camera.lookAt(19, 5.5, 1); shake(0.02); }, () => [19, 5, 1], {start: 0.95, creep: 0.06, punches: [[20.2, 0.1, 0.3]]}, 24),
    // la ceniza enterró cuatrocientas casas
    shot(20.92, 22.74, 'ceniza', look([-4.5, 7.5, 17], [-3, 6.5, 15], [6, 0.6, 4], [7, 0.5, 3.5]), () => [6, 1, 4], {start: 0.92, creep: 0.08}, 20),
    // un río de lava avanzó directo hacia el puerto (sigue el frente)
    shot(22.74, 25.32, 'ceniza', k => { const F = FRONT(ST); camera.position.set(F.x - 4.5, F.y + 7.5, F.z + 6.5); camera.lookAt(F.x + 0.6, F.y, F.z + 0.4); }, () => { const F = FRONT(ST); return [F.x, F.y, F.z]; }, {start: 0.92, creep: 0.06}, 18),
    // sin puerto, la isla moría
    shot(25.32, 27.16, 'ceniza', look(G(-3.4, -2.2, 1.0), G(-3.3, -2.8, 1.0), [-3.2, PIERY + 0.95, -5.4]), () => faceOf(PP[6]), {start: 1.0, creep: 0.1}),
    // un profesor de física dijo algo absurdo
    shot(27.16, 30.62, 'ceniza', look(G(-6.0, 4.4, 1.05), G(-6.1, 3.5, 1.05), G(-6.15, 1.2, 1.0)), () => faceOf(PP[7]), {start: 0.95, creep: 0.12, punches: [[29.62, 0.1, 0.3]]}),
    // «enfriemos la lava con el mar»: el barco bomba dispara
    shot(30.62, 32.5, 'vapor', look([-1, 1.4, -13.5], [0, 1.6, -13], [6, 1.5, -11.5], [9, 1.5, -11]), () => [5, 1, -11.5], {start: 0.92, creep: 0.06, punches: [[31.84, 0.08, 0.3]]}, 18),
    // trajeron bombas, tendieron tubos sobre la roca ardiente (vuelta a los tubos)
    shot(32.5, 35.48, 'vapor', k => arc([8, 1.6, -7.5], 8, 2.6 - 0.9 * smooth(k), 5 - 1.5 * k), () => [8, 1, -7.5], {start: 0.92, creep: 0.05}, 18),
    // los hombres caminaron sobre la lava que todavía brillaba
    shot(35.48, 38.66, 'noche', k => { const u = at(NOW, 35.48, 38.66), x = lerp(8.0, 9.6, u), z = lerp(-6.3, -8.1, u); camera.position.set(x - 1.7, Hd(x, z) + 1.25, z + 2.0); camera.lookAt(x + 0.8, Hd(x, z) + 0.6, z - 1.6); },
         () => faceOf(PP[3]), {start: 0.95, creep: 0.06}),
    // día y noche, seis millones de toneladas de agua (vuelta grande al campo de lava)
    shot(38.66, 42.76, DN, k => arc([9, 1, -8], 24, 2.25 - 0.9 * smooth(k), 14), () => [11, 1, -8], {start: 0.92, creep: 0.04}, 24),
    // ¿y qué pasó?
    shot(42.76, 43.66, 'vapor', look(G(6.4, -2.6, 0.95), G(6.4, -3.0, 0.95), G(6.4, -4.4, 0.95)), () => faceOf(PP[3]), {start: 1.0, creep: 0.1}),
    // la lava se detuvo justo en la entrada del puerto (grúa sobre la entrada)
    shot(43.66, 46.34, 'amanecer', look([2, 6, -6], [3, 16, -4], [9.5, 0.5, -14], [8.5, 0, -14]), () => [9, 0, -14], {start: 0.92, creep: 0.05}, 22),
    // formó una muralla contra las olas (vuelta a la muralla)
    shot(46.34, 49.3, 'amanecer', k => arc([11, 1.2, -14.5], 9, 0.9 + 0.8 * smooth(k), 3.4 - 0.6 * k), () => [11, 1, -15], {start: 0.92, creep: 0.05}, 18),
    // el pueblo celebra en el muelle
    shot(49.3, 51.6, 'amanecer', look([-4.3, PIERY + 1.2, -2.2], [-4.2, PIERY + 1.15, -2.8], [-4.4, PIERY + 0.95, -5.5]), () => faceOf(PP[5]), {start: 0.95, creep: 0.08}),
    // …uno de los mejores puertos de Islandia
    shot(51.6, 54.9, 'amanecer', look([-6, 3, -1], [-9, 15, 9], [-1, 1, -10], [3, 1, -8]), () => [0, 0, -10], {start: 0.92, creep: 0.04}, 30),
  ],
  world(t) {},
});
