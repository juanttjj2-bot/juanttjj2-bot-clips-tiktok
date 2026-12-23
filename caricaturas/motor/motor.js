// Motor de caricaturas 2D verticales (1080x1920, 30 fps) dibujadas solo con código.
const path = require('path'), { createCanvas, GlobalFonts } = require('@napi-rs/canvas')
GlobalFonts.registerFromPath(path.join(__dirname, '../../recursos/fuentes/Montserrat-Black.otf'), 'Mont')
const HOR = process.env.FORMATO === '16:9', W = HOR ? 1920 : 1080, H = HOR ? 1080 : 1920, FPS = 30, TINTA = '#2b1a3d', BLANCO = '#fffaf0', PI = Math.PI
const { sin, cos, abs, min, max } = Math
const lienzo = createCanvas(W, H)
const M = { g: lienzo.getContext('2d'), t: 0 }
const lim = (x, a = 0, b = 1) => max(a, min(b, x))
const suave = x => { x = lim(x); return x * x * (3 - 2 * x) }
const sube = (a, d = .4) => suave((M.t - a) / d)
const rebote = (a, d = .45) => { const x = lim((M.t - a) / d); return x <= 0 ? 0 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2 }
const mezcla = (a, b, u) => a + (b - a) * u

function pinta(c, w) { const g = M.g; if (c) { g.fillStyle = c; g.fill() } if (w) { g.lineWidth = w; g.strokeStyle = TINTA; g.stroke() } }
function ovalo(x, y, a, b, c, w = 0) { M.g.beginPath(); M.g.ellipse(x, y, a, b, 0, 0, 2 * PI); pinta(c, w) }
function caja(x, y, a, b, r, c, w = 0) { M.g.beginPath(); M.g.roundRect(x, y, a, b, r); pinta(c, w) }
function poli(p, c, w = 0) { M.g.beginPath(); p.forEach((q, i) => i ? M.g.lineTo(...q) : M.g.moveTo(...q)); M.g.closePath(); pinta(c, w) }
function trazo(p, c = TINTA, w = 6) { // puntos [x,y] o curvas [cx,cy,x,y]
  const g = M.g; g.beginPath(); g.moveTo(...p[0])
  for (const q of p.slice(1)) q.length === 2 ? g.lineTo(...q) : g.quadraticCurveTo(...q)
  g.strokeStyle = c; g.lineWidth = w; g.stroke()
}
function en(x, y, s, r, f) { const g = M.g; g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); f(); g.restore() }
function alfa(a, f) { const g = M.g; g.save(); g.globalAlpha *= lim(a); f(); g.restore() }
function degradado(y0, y1, ...c) { const d = M.g.createLinearGradient(0, y0, 0, y1); c.forEach((k, i) => d.addColorStop(i / (c.length - 1), k)); return d }
function texto(s, x, y, px, c, borde = 0) {
  const g = M.g; g.font = `${px}px Mont`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'
  if (borde) { g.lineWidth = borde; g.strokeStyle = TINTA; g.strokeText(s, x, y) }
  g.fillStyle = c; g.fillText(s, x, y)
}
function chispas(x, y, t0, n = 14, radio = 320, col = ['#ffd43b', '#ffffff', '#ff7a59']) {
  const u = (M.t - t0) / .7; if (u <= 0 || u >= 1) return
  for (let i = 0; i < n; i++) {
    const a = i * 2 * PI / n + .3 * sin(i * 9), d = radio * (1 - (1 - u) ** 3) * (.75 + .25 * sin(i * 5))
    en(x + cos(a) * d, y + sin(a) * d, 1 - u, u * 4 + i, () => { const p = []; for (let k = 0; k < 8; k++) { const r = k % 2 ? 9 : 28; p.push([cos(k * PI / 4) * r, sin(k * PI / 4) * r]) } poli(p, col[i % col.length], 4) })
  }
}

// ---------------------------------------------------------------- personajes
/* Ficha: piel, ropa, pelo [peinado, color, brillo], torso (dibujo de la ropa), alto (cuello-cadera), pierna, pantalon, zapato, gafas, bigote, nariz */
const ADULTO = { alto: 250, pierna: 190 }, NINO = { alto: 180, pierna: 140, pantalon: '#3e5c9a', zapato: '#ffffff' }
const ELENCO = {
  nico: { ...NINO, piel: '#ffd8b5', piel2: '#f3b48b', ropa: '#e8433f', ropa2: '#b92c38', pelo: ['picos', '#6b3a1e', '#9a5a30'], torso: 'sudadera' },
  lola: { ...NINO, piel: '#c98d62', piel2: '#a56a45', ropa: '#ffc531', ropa2: '#e09a16', pelo: ['monos', '#5b2a86', '#8a4fc0'], torso: 'rayas', pantalon: '#5b2a86', zapato: '#ff8fb0' },
  anciano: { ...NINO, piel: '#f7d3b4', piel2: '#dfa981', ropa: '#e8433f', ropa2: '#b92c38', pelo: ['picos', '#e9e6ee', '#ffffff'], torso: 'sudadera', pierna: 165, barba: '#e9e6ee', arrugas: 1 },
  // Nico a cada edad: pelo largo (11), bigote (22), barba (28), canoso (55)
  nico11: { ...NINO, piel: '#ffd8b5', piel2: '#f3b48b', ropa: '#e8433f', ropa2: '#b92c38', pelo: ['picoslargos', '#6b3a1e', '#9a5a30'], torso: 'sudadera', pierna: 155, pecas: 1 },
  nico12: { ...NINO, piel: '#ffd8b5', piel2: '#f3b48b', ropa: '#e8433f', ropa2: '#b92c38', pelo: ['picos', '#6b3a1e', '#9a5a30'], torso: 'sudadera', pierna: 178, alto: 190, pecas: 1 },
  nico22: { ...NINO, piel: '#ffd2ab', piel2: '#eeac80', ropa: '#e8433f', ropa2: '#b92c38', pelo: ['picos', '#6b3a1e', '#9a5a30'], torso: 'sudadera', pierna: 200, alto: 215, bigote: '#6b3a1e', nariz: '#f0b48e' },
  nico28: { ...NINO, piel: '#f9cba2', piel2: '#e3a377', ropa: '#e8433f', ropa2: '#b92c38', pelo: ['picoslargos', '#6b3a1e', '#9a5a30'], torso: 'sudadera', pierna: 200, alto: 215, barba: '#7d4826', nariz: '#eeb089' },
  nico55: { ...NINO, piel: '#f7cfa9', piel2: '#dfa981', ropa: '#d9544f', ropa2: '#a8353c', pelo: ['picoslargos', '#a59daa', '#c9c4d2'], torso: 'sudadera', pierna: 190, alto: 205, barba: '#a59daa', nariz: '#eeb089', arrugas: 1 },
  maestra: { ...ADULTO, piel: '#d9a074', piel2: '#b87d52', ropa: '#4a8dff', ropa2: '#2f68c9', pelo: ['melena', '#3a2218', '#6a4330'], torso: 'corazon', pantalon: '#4b4560', zapato: '#e8433f' },
  cocinera: { ...ADULTO, piel: '#e9b083', piel2: '#c98a5c', ropa: '#ffffff', ropa2: '#d9d5de', pelo: ['mono', '#d9683f', '#ff9a6a'], torso: 'delantal', pantalon: '#36b5a6', zapato: '#4b4560' },
  ninoprofe: { ...NINO, piel: '#f6c9a4', piel2: '#dd9f78', ropa: '#2f8f6b', ropa2: '#1f6b52', pelo: ['raya', '#4a3026', '#6d4a3a'], torso: 'corbata', gafas: 1, pantalon: '#4b4560' },
  profe: { ...ADULTO, piel: '#f6c9a4', piel2: '#dd9f78', ropa: '#2f8f6b', ropa2: '#1f6b52', pelo: ['calvo', '#d9d5de', '#d9d5de'], torso: 'corbata', gafas: 1, bigote: '#d9d5de', nariz: '#eeb089', pantalon: '#3e5c9a', zapato: '#4a2f27' },
  // compañeros
  beto: { ...NINO, piel: '#8d5a3b', piel2: '#6f4229', ropa: '#36b5a6', ropa2: '#23877c', pelo: ['rizos', '#2a1c22', '#4b3540'], torso: 'numero', num: '7', pantalon: '#e8433f' },
  sara: { ...NINO, piel: '#ffdcc2', piel2: '#f0b594', ropa: '#7d5be0', ropa2: '#5a3db5', pelo: ['melena', '#e2622a', '#ff9354'], torso: 'corazon', pantalon: '#2f8f6b' },
  tomas: { ...NINO, piel: '#f2c08e', piel2: '#d69a66', ropa: '#4a8dff', ropa2: '#2f68c9', pelo: ['gorra', '#2f8f6b', '#ffd43b'], torso: 'rayas', pantalon: '#6b4a3a' },
  mia: { ...NINO, piel: '#e9b083', piel2: '#c98a5c', ropa: '#ff8fb0', ropa2: '#dc6188', pelo: ['cola', '#2b2140', '#54457a'], torso: 'estrella', pantalon: '#4a8dff' },
  leo: { ...NINO, piel: '#ffd8b5', piel2: '#f0b48e', ropa: '#ff8a3d', ropa2: '#d5651f', pelo: ['corto', '#f0b93a', '#ffdf85'], torso: 'liso', gafas: 1, pantalon: '#4b4560' },
  ana: { ...NINO, piel: '#b87850', piel2: '#925a38', ropa: '#5cc46a', ropa2: '#3c9a4b', pelo: ['trenzas', '#3a2218', '#6a4330'], torso: 'overol', pantalon: '#4a6fc4' },
  dani: { ...NINO, piel: '#f6cda6', piel2: '#dba277', ropa: '#4b4560', ropa2: '#332e47', pelo: ['copete', '#23202e', '#4a4560'], torso: 'rayo', pantalon: '#36a0b5' },
  sofi: { ...NINO, piel: '#ffe0c8', piel2: '#f0bb9c', ropa: '#36b5a6', ropa2: '#23877c', pelo: ['tazon', '#d8478a', '#ff86bb'], torso: 'corazon', gafas: 1, pantalon: '#5b2a86' },
  gabi: { ...NINO, piel: '#d9a074', piel2: '#b87d52', ropa: '#ffc531', ropa2: '#e09a16', pelo: ['melena', '#2a1c22', '#5a4350'], torso: 'estrella', pantalon: '#e8433f' },
  hugo: { ...NINO, piel: '#ffd8b5', piel2: '#f0b48e', ropa: '#5cc46a', ropa2: '#3c9a4b', pelo: ['rizos', '#d9683f', '#ff9a6a'], torso: 'rayo', pantalon: '#4b4560' },
  // adultos
  mama: { ...ADULTO, piel: '#ffd2ab', piel2: '#eeac80', ropa: '#ff8a5c', ropa2: '#dd6238', pelo: ['mono', '#6b3a1e', '#9a5a30'], torso: 'delantal', pantalon: '#4b4560', zapato: '#e8433f' },
  conserje: { ...ADULTO, piel: '#a86f4a', piel2: '#855234', ropa: '#5f86b8', ropa2: '#44668f', pelo: ['gorra', '#44668f', '#ffc531'], torso: 'overol', bigote: '#2a1c22', nariz: '#96603e', pantalon: '#44668f', zapato: '#4a2f27' },
  vecina: { ...ADULTO, piel: '#ffe0c8', piel2: '#f0bb9c', ropa: '#b06ad6', ropa2: '#8a48b0', pelo: ['rizos', '#d9d5de', '#ffffff'], torso: 'liso', gafas: 1, pantalon: '#36b5a6', zapato: '#5b2a86' }
}
const R = 150, COMPAS = ['beto', 'sara', 'tomas', 'mia', 'leo', 'ana', 'dani', 'sofi', 'gabi', 'hugo']
const casco = (c, y = -88) => { const g = M.g; g.beginPath(); g.moveTo(-150, -10); g.quadraticCurveTo(-154, -168, 0, -166); g.quadraticCurveTo(154, -168, 150, -10); g.quadraticCurveTo(112, y + 10, 30, y); g.quadraticCurveTo(-70, y + 8, -150, -10); g.closePath(); pinta(c, 9) }
const brilloPelo = c => trazo([[-88, -112], [-40, -142, 24, -134]], c, 9)
const PICOS = [[-146, -38], [-168, -110], [-122, -104], [-128, -186], [-66, -146], [-34, -218], [10, -154], [72, -204], [82, -138], [146, -156], [128, -92], [160, -52], [138, -34], [96, -84], [48, -62], [6, -92], [-44, -58], [-92, -84]]
function peloAtras(q) {
  const [k, c, l] = ELENCO[q].pelo
  if (k === 'monos') for (const d of [-1, 1]) { ovalo(d * 128, -118, 66, 62, c, 8); trazo([[d * 100, -140], [d * 130, -150, d * 150, -120]], l, 7) }
  if (k === 'melena' || k === 'picoslargos') { const g = M.g; g.beginPath(); g.moveTo(-160, -40); g.quadraticCurveTo(-200, 120, -164, 196); g.quadraticCurveTo(0, 222, 164, 196); g.quadraticCurveTo(200, 120, 160, -40); g.quadraticCurveTo(140, -176, 0, -176); g.quadraticCurveTo(-140, -176, -160, -40); g.closePath(); pinta(c, 9) }
  if (k === 'cola') { const m = sin(M.t * 3) * 10; trazo([[110, -120], [230, -150, 214 + m, 30]], TINTA, 78); trazo([[110, -120], [230, -150, 214 + m, 30]], c, 60); ovalo(132, -122, 22, 26, '#ff8fb0', 7) }
  if (k === 'trenzas') for (const d of [-1, 1]) { for (let i = 0; i < 4; i++) ovalo(d * (150 + i * 9), 24 + i * 44, 31 - i * 3, 29, c, 8); ovalo(d * 184, 192, 14, 14, '#ff5a4d', 6) }
  if (k === 'mono') { ovalo(0, -196, 62, 54, c, 9); trazo([[-24, -212], [0, -226, 26, -212]], l, 8) }
  if (k === 'rizos') for (let i = 0; i < 9; i++) { const a = PI + i * PI / 8; ovalo(cos(a) * 146, sin(a) * 138 - 14, 50, 48, c, 8) }
}
function peloDelante(q) {
  const [k, c, l] = ELENCO[q].pelo
  if (k === 'picos' || k === 'picoslargos') { poli(PICOS, c, 9); trazo([[-80, -118], [-56, -140, -30, -134]], l, 8); trazo([[40, -128], [62, -146, 88, -134]], l, 8) }
  else if (k === 'calvo') { for (const d of [-1, 1]) { ovalo(d * 143, -26, 28, 46, c, 8); ovalo(d * 134, -66, 22, 24, c, 7) } trazo([[-36, -142], [-8, -186, 28, -146]], c, 10); trazo([[0, -146], [30, -178, 50, -138]], c, 9) }
  else if (k === 'rizos') { for (let i = 0; i < 6; i++) ovalo(-112 + i * 45, -112 - 26 * sin(i * PI / 5), 40, 36, c, 8); caja(-112, -138, 224, 40, 20, c); trazo([[-70, -128], [-52, -146, -34, -132]], l, 7); trazo([[20, -140], [38, -156, 56, -140]], l, 7) }
  else if (k === 'gorra') { M.g.beginPath(); M.g.moveTo(-154, -56); M.g.quadraticCurveTo(-150, -184, 0, -186); M.g.quadraticCurveTo(150, -184, 154, -56); M.g.quadraticCurveTo(0, -92, -154, -56); M.g.closePath(); pinta(c, 9); M.g.beginPath(); M.g.moveTo(-60, -80); M.g.quadraticCurveTo(70, -116, 206, -56); M.g.quadraticCurveTo(110, -36, -60, -56); M.g.closePath(); pinta(l, 9); ovalo(0, -184, 15, 11, l, 6) }
  else if (k === 'corto') { casco(c, -104); poli([[-60, -160], [-30, -196], [-6, -166], [26, -200], [50, -160]], c, 8); caja(-56, -166, 100, 24, 6, c); brilloPelo(l) }
  else if (k === 'copete') { casco(c, -100); M.g.beginPath(); M.g.moveTo(-120, -110); M.g.quadraticCurveTo(-110, -236, 40, -226); M.g.quadraticCurveTo(150, -214, 118, -120); M.g.quadraticCurveTo(20, -76, -120, -110); M.g.closePath(); pinta(c, 9); trazo([[-60, -170], [-10, -208, 60, -190]], l, 10) }
  else if (k === 'tazon') { M.g.beginPath(); M.g.moveTo(-162, 40); M.g.quadraticCurveTo(-172, -178, 0, -176); M.g.quadraticCurveTo(172, -178, 162, 40); M.g.lineTo(122, 34); M.g.lineTo(118, -52); M.g.lineTo(-118, -52); M.g.lineTo(-122, 34); M.g.closePath(); pinta(c, 9); trazo([[-96, -112], [-40, -146, 40, -136]], l, 10) }
  else if (k === 'raya') { M.g.beginPath(); M.g.moveTo(-150, -8); M.g.quadraticCurveTo(-154, -168, 0, -164); M.g.quadraticCurveTo(154, -168, 150, -8); M.g.quadraticCurveTo(120, -88, 60, -92); M.g.quadraticCurveTo(-40, -96, -70, -104); M.g.quadraticCurveTo(-120, -80, -150, -8); M.g.closePath(); pinta(c, 9) }
  else { casco(c); brilloPelo(l) }
}
function nuca(q) { // cabeza vista por detrás
  const [k, c, l] = ELENCO[q].pelo, g = M.g
  if (k === 'calvo') { g.save(); g.beginPath(); g.ellipse(0, 0, 150, 144, 0, 0, 2 * PI); g.clip(); ovalo(0, 74, 190, 96, c, 8); g.restore(); g.beginPath(); g.ellipse(0, 0, 150, 144, 0, 0, 2 * PI); pinta(null, 9); for (const d of [-1, 1]) ovalo(d * 143, 0, 27, 44, c, 8); return }
  if (k === 'melena') { peloAtras(q); trazo([[-70, -60], [-90, 60, -70, 170]], l, 9); trazo([[50, -60], [70, 60, 50, 176]], l, 9); return }
  if (k === 'picos' || k === 'picoslargos') poli([[-150, -10], ...PICOS.slice(1, 12), [150, -10]], c, 9)
  g.beginPath(); g.moveTo(-148, 20); g.quadraticCurveTo(-160, -150, 0, -156); g.quadraticCurveTo(160, -150, 148, 20); g.quadraticCurveTo(120, 118, 60, 104); g.quadraticCurveTo(0, 126, -60, 104); g.quadraticCurveTo(-120, 118, -148, 20); g.closePath(); pinta(c, k === 'picos' ? 0 : 9)
  if (k === 'gorra') { trazo([[-140, 30], [0, 66, 140, 30]], l, 14) } else if (k !== 'picos') trazo([[-80, -90], [-30, -124, 40, -112]], l, 10); else trazo([[-70, -80], [-30, -110, 30, -100]], l, 10)
}
// cara: normal | feliz | susto | sospecha | orgullo | llanto | mareo ; boca: 0..1 apertura al hablar
function rostro(q, { cara = 'normal', boca = 0, mira = [0, 0], fase = 0, gira = 0 }) {
  const susto = cara === 'susto' || cara === 'llanto', t = M.t, gafas = !!ELENCO[q].gafas, dx = mira[0] * 16 + gira * 34
  const parpadeo = !susto && ((t + fase) % 3.1) < .12
  for (const d of [-1, 1]) {
    const x = d * 52 + dx, a = susto ? 45 : 37, b = susto ? 52 : cara === 'sospecha' ? 24 : cara === 'orgullo' ? 20 : 43
    ovalo(d * 98 + dx * .6, 48, 25, 15, '#ff6f6155')
    if (cara === 'mareo') { M.g.beginPath(); for (let i = 0; i < 40; i++) { const r = i * .85, k = i * .42 + t * 9 * d; M.g.lineTo(x + cos(k) * r, r * sin(k)) } pinta(null, 7) }
    else if (cara === 'estornudo') trazo([[x - d * 30, -20], [x + d * 6, 2], [x - d * 30, 22]].map(([a, b]) => [2 * x - a, b]), TINTA, 9)
    else if (parpadeo || cara === 'feliz') trazo([[x - 30, 4], [x, cara === 'feliz' ? -30 : 22, x + 30, 4]], TINTA, 9)
    else {
      M.g.save(); ovalo(x, 0, a, b, '#fff', 7); M.g.clip()
      ovalo(x + mira[0] * 15, mira[1] * 16, susto ? 13 : 20, susto ? 14 : 23, TINTA); ovalo(x + mira[0] * 15 + 6, mira[1] * 16 - 8, 6, 6, '#fff')
      M.g.restore()
    }
    const cy = -b - 20 - (susto ? 14 : 0), inc = { susto: -14, llanto: -20, sospecha: d * 14 + 8, orgullo: -8, normal: 0 }[cara] || 0
    if (cara !== 'mareo') trazo([[x - d * 34, cy + inc * -.2 + (susto ? -12 : 6)], [x, cy - 12, x + d * 32, cy + (susto ? 16 : 4) - (cara === 'sospecha' ? d * 16 : 0)]], q === 'profe' || ELENCO[q].arrugas ? '#a8a2b3' : TINTA, q === 'profe' || ELENCO[q].arrugas ? 14 : 10)
    if (gafas) { caja(x - 48, -46, 96, 92, 24, '#bfe6ff33', 8); trazo([[d * 100 + dx, -8], [d * 142, -14]], TINTA, 8) }
    if (ELENCO[q].arrugas) { trazo([[d * 84 + dx, 30], [d * 96 + dx, 40, d * 112 + dx, 38]], '#c98d68', 6); trazo([[d * 34 + dx, 38], [d * 50 + dx, 48, d * 68 + dx, 40]], '#c98d68', 6) }
    if (cara === 'llanto') for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1; ovalo(x + d * 26 + d * u * 40, 36 + u * 130, 10, 15, '#6fd0ff', 4) }
  }
  if (gafas) trazo([[-6 + dx, -8], [6 + dx, -8]], TINTA, 8)
  if (q === 'nico' || ELENCO[q].pecas) for (const [x, y] of [[-24, 34], [-8, 42], [24, 34], [8, 42]]) ovalo(x * 1.3 + dx, y - 2, 4, 4, '#d98a5a')
  if (ELENCO[q].nariz) { ovalo(dx * 1.3, 34, 24, 20, ELENCO[q].nariz, 6) }
  if (ELENCO[q].barba) { // barba y nariz
    poli([[-132 + dx * .4, 40], [-104 + dx, 62], [-50 + dx, 50], [dx, 58], [50 + dx, 50], [104 + dx, 62], [132 + dx * .4, 40], [120, 112], [84, 150], [58, 196], [26, 176], [0, 226], [-26, 176], [-58, 196], [-84, 150], [-120, 112]], ELENCO[q].barba, 8)
    for (const d of [-1, 1]) { trazo([[d * 60, 120], [d * 52, 146, d * 40, 160]], '#00000022', 7) }
    ovalo(dx * 1.3, 34, 25, 21, '#eeb089', 6)
  }
  const x = dx * 1.1, y = ELENCO[q].barba ? 92 : 82
  if (boca > .06) { // boca que se abre con la voz
    const b = 9 + boca * (susto ? 42 : 34), a = 38 - boca * 6
    M.g.save(); ovalo(x, y + 4, a, b, '#5a1730', 7); M.g.clip(); caja(x - 30, y - b - 6, 60, 15, 4, '#fff'); ovalo(x, y + b + 4, 27, 17, '#ff6b7d'); M.g.restore()
    M.g.beginPath(); M.g.ellipse(x, y + 4, a, b, 0, 0, 2 * PI); pinta(null, 7)
  } else if (cara === 'estornudo') { ovalo(x, y + 6, 30, 34, '#5a1730', 7); ovalo(x, y + 24, 18, 10, '#ff6b7d') } else if (susto) trazo([[x - 27, y + 9], [x - 13, y - 5, x, y + 5], [x + 13, y + 14, x + 27, y]], TINTA, 9) // susto con la boca CERRADA: solo se abre al hablar
  else if (cara === 'mareo') trazo([[x - 36, y], [x - 18, y - 18, x, y], [x + 18, y + 18, x + 36, y]], TINTA, 8)
  else if (cara === 'sospecha') trazo([[x - 28, y + 6], [x + 4, y - 6, x + 30, y + 2]], TINTA, 9)
  else if (cara === 'orgullo') trazo([[x - 38, y - 2], [x + 6, y + 26, x + 42, y - 14]], TINTA, 9)
  else trazo([[x - 34, y - 6], [x, y + (cara === 'feliz' ? 40 : 24), x + 34, y - 6]], TINTA, 9)
  if (ELENCO[q].bigote) for (const d of [-1, 1]) { M.g.beginPath(); M.g.moveTo(dx, 52); M.g.quadraticCurveTo(d * 40 + dx, 38, d * 84 + dx, 72); M.g.quadraticCurveTo(d * 40 + dx, 84, dx, 66); M.g.closePath(); pinta(ELENCO[q].bigote, 7) }
}

function ropaEncima(c, alto) {
  const k = c.torso
  if (k === 'sudadera') { trazo([[-26, 14], [-28, 62]], '#fff', 7); trazo([[26, 14], [28, 62]], '#fff', 7); caja(-48, 112, 96, 52, 18, c.ropa2, 6) }
  if (k === 'rayas') for (const y of [62, 104, 146]) trazo([[-88, y], [0, y + 14, 88, y]], '#fff', 13)
  if (k === 'corbata') { poli([[-40, 0], [0, 78], [40, 0]], '#fff', 7); poli([[-13, 22], [13, 22], [21, 122], [0, 148], [-21, 122]], c.gafas && c.alto > 200 ? '#e8433f' : '#5cc46a', 6) }
  if (k === 'numero') texto(c.num, 0, 128, 92, '#fff', 12)
  if (k === 'corazon') { M.g.beginPath(); M.g.moveTo(0, 134); M.g.bezierCurveTo(-76, 84, -34, 40, 0, 74); M.g.bezierCurveTo(34, 40, 76, 84, 0, 134); pinta('#ffe3ae', 7) }
  if (k === 'estrella') { const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 16 : 38; p.push([sin(i * PI / 5) * r, 92 - cos(i * PI / 5) * r]) } poli(p, '#ffe27a', 7) }
  if (k === 'rayo') poli([[10, 40], [-30, 100], [-4, 100], [-14, 146], [32, 82], [6, 82]], '#ffd43b', 7)
  if (k === 'overol') { caja(-52, 84, 104, alto - 76, 10, c.pantalon, 7); for (const d of [-1, 1]) { trazo([[d * 44, 92], [d * 52, 8]], c.pantalon, 18); ovalo(d * 44, 94, 8, 8, '#ffd43b', 5) } caja(-26, 116, 52, 34, 6, '#00000022', 5) }
  if (k === 'delantal') { poli([[-46, 54], [46, 54], [74, alto + 6], [-74, alto + 6]], '#fff6e4', 7); trazo([[-46, 54], [-34, 4]], '#fff6e4', 9); trazo([[46, 54], [34, 4]], '#fff6e4', 9); caja(-34, 140, 68, 46, 8, '#ffd9c2', 5) }
  if (k === 'liso') { trazo([[-40, 6], [0, 34, 40, 6]], c.ropa2, 9) }
}
function mano(q, x, y) { ovalo(x, y, 27, 26, ELENCO[q].piel, 8) }
/* Origen: el cuello. o = {cabeza, giro, inclina, brazos:[[x,y],[x,y]], piernas:'firme'|'cuelga'|'corre', paso (fase al caminar), dir:±1, agachado 0..1,
   cara, boca, mira, gira:-1..1 (hacia dónde apunta la cabeza), espalda, enMano:[i,fn], mochila} */
function personaje(q, x, y, s, o = {}) {
  const c = ELENCO[q], t = M.t, hs = o.cabeza || 1, tieso = max(0, hs - 1), alto = c.alto, L = c.pierna
  const anda = o.paso !== undefined, dir = o.dir || 1, ph = o.paso || 0, corre = o.piernas === 'corre' ? 1.45 : 1
  const resp = sin(t * 3.4 + (o.fase || 0)) * 4, bota = anda ? -abs(sin(ph)) * 13 * corre : 0, ag = o.agachado || 0
  en(x, y + bota * s, s, (o.giro || 0) + (anda ? .035 * dir * corre : 0), () => {
    if (o.mochila) { const mx = o.espalda ? 0 : -dir * 62; caja(mx - 66, 18, 132, 150, 38, o.mochila, 9); if (o.espalda !== true) caja(mx - 44, 86, 88, 56, 16, '#00000022', 5) }
    if (o.piernas || anda) for (const d of [-1, 1]) {
      let hx = d * 38, px = d * 42, py = alto + L, kx = px, ky = alto + L * .5, a = 0
      if (o.piernas === 'cuelga') { px += sin(t * 7 + d) * 22; kx = (hx + px) / 2 + 6 }
      else if (anda) { const f = ph + (d > 0 ? PI : 0); px = d * 14 + sin(f) * 72 * corre * dir; py -= max(0, cos(f)) * 42 * corre + bota; kx = (hx + px) / 2 + dir * (16 + 34 * max(0, cos(f))) * corre; a = -max(0, cos(f)) * .45 * dir }
      else if (ag) { py -= L * .62 * ag; kx = d * 120 * ag + hx * (1 - ag); ky = alto + L * .12; px = d * 66 }
      trazo([[hx, alto - 20], [kx, ky, px, py]], TINTA, 52); trazo([[hx, alto - 20], [kx, ky, px, py]], c.pantalon, 35)
      en(px, py, 1, a, () => { caja(-32 + dir * 9, -10, 72, 42, 19, c.zapato, 8); caja(-30 + dir * 9, 18, 68, 10, 5, '#00000022') })
    }
    const torso = () => { const g = M.g; g.beginPath(); g.moveTo(-58, 0); g.quadraticCurveTo(-92, 14, -96, alto); g.quadraticCurveTo(0, alto + 26, 96, alto); g.quadraticCurveTo(92, 14, 58, 0); g.closePath() }
    torso(); M.g.save(); pinta(c.ropa); M.g.clip(); caja(26, -10, 90, alto + 60, 0, c.ropa2 + '88'); if (!o.espalda) ropaEncima(c, alto); else trazo([[0, 30], [0, alto - 10]], c.ropa2, 7); M.g.restore(); torso(); pinta(null, 9)
    if (o.mochila) { if (o.espalda) { caja(-68, 14, 136, 156, 38, o.mochila, 9); caja(-46, 86, 92, 58, 16, '#ffffff33', 6) } else for (const d of [-1, 1]) trazo([[d * 46, 6], [d * 60, 70, d * 56, 124]], o.mochila, 17) }
    ;[-1, 1].forEach((d, i) => {
      let m = o.brazos && o.brazos[i]
      if (!m) m = anda ? [d * 96 - sin(ph + (d > 0 ? PI : 0)) * 78 * corre * dir, 146 - abs(sin(ph)) * 26 * corre] : [d * 118, 166]
      const cx = d * 128 + (m[0] - d * 118) * .35, cy = 60 + (m[1] - 40) * .35
      trazo([[d * 72, 42], [cx, cy, ...m]], TINTA, 50); trazo([[d * 72, 42], [cx, cy, ...m]], i ? c.ropa2 : c.ropa, 33); if (o.enMano && o.enMano[0] === i) en(m[0], m[1], 1, 0, o.enMano[1]); mano(q, ...m)
    })
    en(0, 14, hs, (o.inclina || 0) + (anda ? .03 * sin(ph) : 0), () => en(0, -R + resp * .5, 1, 0, () => { // cabeza: el punto fijo es el cuello
      const g = M.g
      if (!o.espalda || c.pelo[0] !== 'melena') peloAtras(q)
      if (c.pelo[0] !== 'monos' && c.pelo[0] !== 'melena' && c.pelo[0] !== 'tazon') for (const d of [-1, 1]) ovalo(d * 146 - (o.gira || 0) * 20, 16, 27, 33, c.piel2, 8)
      g.save(); ovalo(0, 0, 150, 144, c.piel); g.clip()
      ovalo(-26, -26, 164, 154, '#ffffff22'); g.beginPath(); g.ellipse(0, 0, 170, 170, 0, 0, 2 * PI); g.ellipse(-34, -30, 156, 152, 0, 0, 2 * PI, true); g.fillStyle = c.piel2 + '99'; g.fill('evenodd')
      if (tieso) alfa(min(tieso * .8, .55), () => ovalo(0, 60, 160, 90, '#ff5a4d66'))
      g.restore(); g.beginPath(); g.ellipse(0, 0, 150, 144, 0, 0, 2 * PI); pinta(null, 9)
      if (o.espalda) nuca(q); else { peloDelante(q); rostro(q, o) }
      if (tieso > .1) alfa(min(1, tieso), () => trazo([[-112, 64], [-132, 20, -122, -14]], '#ffffffcc', 11))
    }))
  })
}
// coloca a alguien de pie: (x, y) es el punto del suelo que pisa; añade su sombra
function dePie(q, x, piso, s, o = {}) {
  const c = ELENCO[q], h = c.alto + c.pierna + 30 - (o.agachado || 0) * c.pierna * .62
  ovalo(x, piso, 118 * s, 20 * s, '#2b1a3d44'); personaje(q, x, piso - h * s, s, { piernas: o.paso === undefined ? 'firme' : undefined, ...o })
}
// camina de x0 a x1 entre t0 y t1; los pies van al ritmo del avance
function camina(q, x0, x1, t0, t1, piso, s, o = {}) {
  const u = lim((M.t - t0) / (t1 - t0)), x = x0 + (x1 - x0) * u, dir = Math.sign(x1 - x0) || 1, q2 = o.piernas === 'corre' ? 52 : 40
  dePie(q, x, piso, s, u > 0 && u < 1 ? { gira: dir * .9, dir, paso: abs(x - x0) / (q2 * s) + (o.fase || 0), ...o } : { gira: dir * .5, ...o, piernas: 'firme' }); return x
}

// ---------------------------------------------------------------- subtítulos
function subtitulos(lineas, y = HOR ? 985 : 1400, tam = HOR ? .8 : 1) {
  const t = M.t, g = M.g
  for (const l of lineas) {
    if (t < l.s || t > l.e + .12) continue
    const p = l.texto.split(' ').filter(w => /[\wáéíóúñ]/i.test(w)), tot = p.reduce((a, w) => a + w.length + 2, 0)
    let k = l.s; const w = l.palabras ? l.palabras.map(([x, d]) => ({ x, s: l.s + d })) : p.map(x => { const o = { x, s: k }; k += (l.e - l.s) * (x.length + 2) / tot; return o })
    const gr = []; let a = []
    w.forEach(o => { a.push(o); if (a.length === 3 || /[.,?!…]$/.test(o.x)) { gr.push(a); a = [] } }); if (a.length) gr.push(a)
    const act = gr.filter(q => q[0].s <= t).pop() || gr[0]
    const limpio = act.map(o => o.x.replace(/[.,…]+$/, '').toUpperCase())
    g.font = '82px Mont'; const an = limpio.map(s => g.measureText(s).width), total = an.reduce((x, z) => x + z + 24, -24)
    const e = min(tam, (W - 120) / total) * (.8 + .2 * rebote(act[0].s, .16)), ia = act.filter(o => o.s <= t).length - 1
    en(W / 2, y, e, 0, () => { let x = -total / 2; g.lineJoin = 'round'
      limpio.forEach((s, i) => { texto(s, x + an[i] / 2, 28, 82, i === max(ia, 0) ? '#ffd60a' : '#fff', 20); x += an[i] + 24 }) })
    return
  }
}
// instante en que se dice una palabra dentro de una línea
function cuando(l, w, n = 1) { const f = s => s.toLowerCase().replace(/[^a-záéíóúñü]/g, ''); for (const [x, d] of l.palabras || []) if (f(x) === f(w) && !--n) return l.s + d; throw Error(`«${w}» no está en ${l.id}`) }
function vineta() { const g = M.g, v = g.createRadialGradient(W / 2, H * .45, min(W, H) * .56, W / 2, H * .45, max(W, H) * .66); v.addColorStop(0, '#2b1a3d00'); v.addColorStop(1, '#2b1a3d80'); g.fillStyle = v; g.fillRect(0, 0, W, H) }
function pegatina(s, t0, x = W / 2, y = 400, dur = 1.5, col = '#e8433f') { const u = M.t - t0; if (u < 0 || u > dur) return
  en(x, y, rebote(t0, .3) * (1 - suave((u - dur + .15) / .15)), -.06 + .02 * sin(u * 20) * Math.exp(-u * 3), () => { M.g.font = '92px Mont'; const a = M.g.measureText(s).width; caja(-a / 2 - 46, -86, a + 92, 146, 34, TINTA); caja(-a / 2 - 36, -76, a + 72, 126, 28, col); caja(-a / 2 - 36, -76, a + 72, 40, 20, '#ffffff22'); texto(s, 0, 20, 92, '#fff', 0) }) }
function bocaDe(l, env) { // apertura: envolvente real si hay audio; si no, sílabas simuladas
  const t = M.t; if (!l || t < l.s || t > l.e) return 0
  if (env && env[l.id]) return env[l.id][Math.floor((t - l.s) * FPS)] || 0
  return lim(.15 + .75 * abs(sin((t - l.s) * 14)) * (.7 + .3 * sin((t - l.s) * 5)))
}
module.exports = { HOR, cuando, vineta, pegatina, W, H, FPS, TINTA, BLANCO, PI, M, R, lienzo, createCanvas, lim, suave, sube, rebote, mezcla, pinta, ovalo, caja, poli, trazo, en, alfa, degradado, texto, chispas, personaje, dePie, camina, ELENCO, COMPAS, subtitulos, bocaDe }
