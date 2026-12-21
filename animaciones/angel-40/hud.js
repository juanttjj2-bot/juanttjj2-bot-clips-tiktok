// Capa 2D de «angel-40» (1080x1920, fondo transparente): subtítulos karaoke arriba, paneles de rayos X,
// cámara térmica, etiquetas, barras y contadores. Va encima de los clips 3D (montaje.py). Tiempos: tiempos.json.
const W = 1080, H = 1920, cv = document.getElementById('c'), g = cv.getContext('2d');
const J = await (await fetch('tiempos.json')).json(), B = J.B, WD = J.words;
for (const [n, f] of [['Mont', 'Montserrat.ttf'], ['JB', 'JetBrainsMono.ttf']]) { const ff = new FontFace(n, `url(fonts/${f})`, {weight: '100 900'}); await ff.load(); document.fonts.add(ff); }
const load = f => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.src = 'img/' + f; });
const PN = {}; for (const n of ['rayosx-normal', 'rayosx-pecho-ave', 'hueso-macizo-corte', 'hueso-hueco-corte', 'rayosx-pulmones-humanos', 'rayosx-pulmones-sacos-aire', 'termica-frio', 'termica-plumas']) PN[n] = await load(n + '.jpg');
const BURGER = await load('hamburguesa.png');

const c01 = x => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k, at = (t, a, b) => c01((t - a) / (b - a)), smooth = x => x * x * (3 - 2 * x);
const outBack = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const show = (t, a, b, i = 0.22, o = 0.18) => t < a || t > b ? 0 : Math.min(c01((t - a) / i), c01((b - t) / o));
const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const RED = '#FF5A4E', YEL = '#FFD23F', GRN = '#7CFC6A', BLU = '#4FC3F7', CYA = '#7fdcff';

function tag(x, y, title, sub, col, k, big = 1) {
  if (k <= 0) return; const s = (0.6 + 0.4 * outBack(c01(k))) * big; g.save(); g.globalAlpha = c01(k * 1.6); g.translate(x, y); g.scale(s, s);
  g.font = '800 34px JB'; const w1 = g.measureText(title).width; g.font = '500 23px JB'; const w2 = sub ? g.measureText(sub).width : 0;
  const w = Math.max(w1, w2) + 44, h = sub ? 94 : 62; rr(-w / 2, -h / 2, w, h, 10); g.fillStyle = 'rgba(10,14,24,0.9)'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = col; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.font = '800 34px JB'; g.fillText(title, 0, sub ? -17 : 1);
  if (sub) { g.fillStyle = '#dfe6f0'; g.font = '500 23px JB'; g.fillText(sub, 0, 22); } g.restore(); }
function panel(a, b, mixk, head, k, y0 = 640) {
  if (k <= 0) return; const w = 660, h = 660, x = (W - w) / 2, y = y0 + 60 * (1 - outBack(c01(k))); g.save(); g.globalAlpha = c01(k * 1.5);
  g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 30; rr(x, y, w, h, 18); g.fillStyle = '#0b1630'; g.fill(); g.shadowColor = 'transparent';
  g.save(); rr(x, y, w, h, 18); g.clip(); g.drawImage(PN[a], x, y, w, h); if (b && mixk > 0) { g.globalAlpha *= mixk; g.drawImage(PN[b], x, y, w, h); } g.restore();
  rr(x, y, w, h, 18); g.lineWidth = 5; g.strokeStyle = CYA; g.stroke();
  g.fillStyle = CYA; g.font = '700 24px JB'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('● ' + head, x + 22, y + 30); g.restore(); }
function bar(k, title, val, max, unit, col, y = 1600) {
  if (k <= 0) return; const x = 70, w = 560, h = 104; y += 40 * (1 - c01(k)); g.save(); g.globalAlpha = c01(k * 1.5);
  rr(x, y, w, h, 12); g.fillStyle = 'rgba(10,14,24,0.88)'; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,0.25)'; g.stroke();
  g.font = '700 26px JB'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#dfe6f0'; g.fillText(title, x + 22, y + 30);
  g.textAlign = 'right'; g.fillStyle = col; g.fillText(unit(val), x + w - 22, y + 30);
  rr(x + 22, y + 60, w - 44, 22, 11); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fill(); rr(x + 22, y + 60, Math.max(22, (w - 44) * c01(val / max)), 22, 11); g.fillStyle = col; g.fill(); g.restore(); }
function badge(x, y, k, ok) { if (k <= 0) return; const s = outBack(c01(k)); g.save(); g.globalAlpha = c01(k * 2); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fillStyle = ok ? GRN : RED; g.fill(); g.lineWidth = 5; g.strokeStyle = ok ? '#0c3a10' : '#4a0d08'; g.stroke();
  g.beginPath(); if (ok) { g.moveTo(-20, 2); g.lineTo(-5, 18); g.lineTo(22, -16); } else { g.moveTo(-17, -17); g.lineTo(17, 17); g.moveTo(17, -17); g.lineTo(-17, 17); }
  g.lineWidth = 11; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = ok ? '#0c3a10' : '#fff'; g.stroke(); g.restore(); }
function big(x, y, text, sub, col, k) {   // contador grande (velocímetro, altura)
  if (k <= 0) return; g.save(); g.globalAlpha = c01(k * 1.6); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '800 120px JB'; g.lineWidth = 16; g.strokeStyle = 'rgba(10,14,24,0.95)'; g.strokeText(text, x, y); g.fillStyle = col; g.fillText(text, x, y);
  g.font = '700 34px JB'; g.lineWidth = 9; g.strokeText(sub, x, y + 86); g.fillStyle = '#ffffff'; g.fillText(sub, x, y + 86); g.restore(); }
function ruler(k, y) {
  if (k <= 0) return; const grow = smooth(c01(k * 1.4)), cx = W / 2, hw = 470 * grow; g.save(); g.globalAlpha = c01(k * 2); g.strokeStyle = YEL; g.lineWidth = 7; g.lineCap = 'round';
  g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 8; g.beginPath(); g.moveTo(cx - hw, y); g.lineTo(cx + hw, y); g.moveTo(cx - hw, y - 24); g.lineTo(cx - hw, y + 24); g.moveTo(cx + hw, y - 24); g.lineTo(cx + hw, y + 24); g.stroke(); g.restore();
  tag(cx, y - 70, '7 METROS', 'de punta a punta', YEL, k); }
function burgers(t, a, k) {   // fila de 10 hamburguesas que aparecen una a una
  if (k <= 0) return; g.save(); g.globalAlpha = c01(k * 1.6);
  for (let i = 0; i < 10; i++) { const p = at(t, a + i * 0.09, a + i * 0.09 + 0.25); if (p <= 0) continue; const s = outBack(p), col = i % 5, row = i / 5 | 0;
    const x = 190 + col * 175, y = 1320 + row * 150; g.save(); g.translate(x, y); g.scale(s, s); g.drawImage(BURGER, -70, -70 * BURGER.height / BURGER.width, 140, 140 * BURGER.height / BURGER.width); g.restore(); }
  g.restore(); }
function captions(t) {
  const caps = J.caps; let ci = -1; for (let i = 0; i < caps.length; i++) if (t >= WD[caps[i][0]][1] - 0.06) ci = i; if (ci < 0) return;
  const ws = caps[ci].map(i => WD[i]); let fs = 70; g.font = `900 ${fs}px Mont`; let sp = fs * 0.3;
  let tw = ws.reduce((s, w) => s + g.measureText(w[0]).width, 0) + sp * (ws.length - 1); if (tw > W - 120) { const r = (W - 120) / tw; fs *= r; sp *= r; g.font = `900 ${fs}px Mont`; tw = W - 120; }
  let x = (W - tw) / 2; const y = 235; g.textBaseline = 'middle'; g.textAlign = 'left';
  for (const [w, a, b, col] of ws) { const ww = g.measureText(w).width, said = t >= a, pop = said ? 1 + 0.14 * Math.max(0, 1 - (t - a) / 0.14) : 1;
    g.save(); g.translate(x + ww / 2, y); g.scale(pop, pop); g.lineJoin = 'round';
    g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 14; g.shadowOffsetY = 5; g.lineWidth = 12; g.strokeStyle = '#111'; g.strokeText(w, -ww / 2, 0);
    g.shadowColor = 'transparent'; g.fillStyle = said ? (col || '#ffffff') : 'rgba(225,225,225,0.55)'; g.fillText(w, -ww / 2, 0); g.restore(); x += ww + sp; } }

window.draw = t => {
  g.clearRect(0, 0, W, H);
  // 2) peso y alas de 7 m; la puerta
  const hk = at(t, B.huecos, B.huecos + 0.6), peso = lerp(70, 64, smooth(hk));
  bar(Math.max(show(t, B.kilos, B.p3 - 0.1), show(t, B.p4, B.p5 - 0.1)), 'TU PESO', peso, 100, v => v.toFixed(0) + ' kg', hk > 0.3 ? GRN : RED);
  ruler(show(t, B.metros - 0.05, B.cabes - 0.1), 760);
  tag(W / 2, 1380, 'PUERTA: 0,9 m', 'tus alas: 7 m', RED, show(t, B.cabes, B.p3 - 0.08)); badge(W / 2 + 250, 1340, show(t, B.cabes + 0.15, B.p3 - 0.08, 0.25), false);
  // 3) pecho de paloma
  panel('rayosx-normal', 'rayosx-pecho-ave', smooth(at(t, B.paloma - 0.2, B.paloma + 0.25)), 'RAYOS X', show(t, B.p3 + 0.1, B.p4 - 0.06));
  tag(W / 2, 1380, 'MÚSCULOS DE VUELO', '= 1/4 del peso de un ave', RED, show(t, B.cuarta - 0.05, B.p4 - 0.06));
  // 4) huesos huecos
  panel('hueso-macizo-corte', 'hueso-hueco-corte', smooth(at(t, B.huecos - 0.2, B.huecos + 0.25)), 'CORTE DEL HUESO', show(t, B.p4 + 0.05, B.p5 - 0.08));
  tag(W / 2, 1380, 'HUESO MACIZO', 'pesado', RED, show(t, B.pesan - 0.05, B.huecos - 0.1));
  tag(W / 2, 1380, 'HUESO HUECO', 'lleno de aire, como el de un águila', GRN, show(t, B.huecos, B.p5 - 0.08));
  // 5) pulmones con sacos de aire
  const ox = t < B.sacos ? lerp(100, 18, smooth(at(t, B.p5 + 0.3, B.ahogas + 0.4))) : lerp(18, 100, smooth(at(t, B.sacos, B.sacos + 0.8)));
  bar(show(t, B.p5 + 0.2, B.p6 - 0.1), 'OXÍGENO', ox, 100, v => v.toFixed(0) + ' %', ox < 50 ? RED : GRN);
  panel('rayosx-pulmones-humanos', 'rayosx-pulmones-sacos-aire', smooth(at(t, B.sacos - 0.2, B.sacos + 0.25)), 'RAYOS X · PULMONES', show(t, B.ahogas, B.p6 - 0.08));
  tag(W / 2, 1380, 'SACOS DE AIRE', 'el aire va en un solo sentido', BLU, show(t, B.sacos, B.p6 - 0.08));
  // 6) hamburguesas
  burgers(t, B.hamb - 0.5, show(t, B.hamb - 0.5, B.p7 - 0.08));
  tag(W / 2, 1650, '10 HAMBURGUESAS', '≈ 5.000 kcal al día', YEL, show(t, B.hamb + 0.3, B.p7 - 0.08));
  // 7) altura y frío
  const alt = 3000 * smooth(at(t, B.p7, B.tresmil + 0.4)), temp = lerp(15, -5, smooth(at(t, B.grados - 0.3, B.grados + 0.5)));
  bar(show(t, B.p7, B.p8 - 0.1), 'ALTURA', alt, 3000, v => Math.round(v).toLocaleString('es') + ' m', CYA, 1470);
  bar(show(t, B.grados - 0.3, B.p8 - 0.1), 'TEMPERATURA', temp + 20, 40, () => Math.round(temp) + ' °C', temp < 5 ? BLU : YEL, 1600);
  panel('termica-frio', 'termica-plumas', smooth(at(t, B.plumas - 0.2, B.plumas + 0.25)), 'CÁMARA TÉRMICA', show(t, B.grados + 0.2, B.p8 - 0.08), 600);
  // 8) picada
  tag(W / 2, 1380, 'SIN TRÁFICO', 'sin filas', GRN, show(t, B.p8 + 0.1, B.picada - 0.05));
  const vel = 389 * smooth(at(t, B.picada, B.cuatrocientos + 0.3));
  big(W / 2, 1360, Math.round(vel) + ' km/h', 'EN PICADA', t > B.cuatrocientos ? RED : YEL, show(t, B.picada, B.p9 - 0.08));
  tag(W / 2, 1610, 'HALCÓN PEREGRINO', 'el animal más rápido del mundo', YEL, show(t, B.halcon - 0.05, B.p9 - 0.08));
  // 9) dormir boca arriba
  tag(W / 2, 1380, 'DORMIR BOCA ARRIBA', null, RED, show(t, B.p9 + 0.4, B.p10 - 0.08)); badge(W / 2 + 270, 1380, show(t, B.nunca, B.p10 - 0.08, 0.25), false);
  // 10) final
  const fl = show(t, B.angel - 0.05, B.angel + 0.55, 0.12, 0.45); if (fl > 0) { const r = g.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H * 0.45, W); r.addColorStop(0, `rgba(255,240,200,${0.5 * fl})`); r.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H); }
  tag(W / 2, 1610, 'ÁNGEL', null, GRN, show(t, B.angel + 0.05, B.end + 1), 1.7);
  captions(t);
};
window.READY = true;
