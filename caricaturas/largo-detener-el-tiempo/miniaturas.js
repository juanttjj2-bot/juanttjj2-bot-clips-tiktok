// Miniaturas 1920x1080.  FORMATO=16:9 node miniaturas.js CARPETA_DE_SALIDA
process.env.FORMATO = '16:9'
const Z = require('./comun.js'), fs = require('fs'), D = process.argv[2]
const { W, H, TINTA, PI, M, lienzo, ovalo, caja, poli, trazo, en, alfa, degradado, personaje, E, O } = Z, g = M.g
M.t = 1.3; g.lineJoin = g.lineCap = 'round'
const letra = (s, x, y, px, c, giro = 0) => en(x, y, 1, giro, () => { g.font = `${px}px Mont`; g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.lineWidth = px * .34; g.strokeText(s, 0, 0); g.strokeStyle = TINTA; g.lineWidth = px * .22; g.strokeText(s, 0, 0); g.fillStyle = c; g.fillText(s, 0, 0) })
const brillo = (x, y, r, c) => { const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, c); d.addColorStop(1, c.slice(0, 7) + '00'); g.fillStyle = d; g.fillRect(0, 0, W, H) }
const rayos = (x, y, c, n = 16) => { for (let i = 0; i < n; i++) en(x, y, 1, i * 2 * PI / n + .1, () => poli([[0, 0], [170, 1900], [-170, 1900]], c)) }
const aro = f => { g.save(); g.shadowColor = '#ffffff'; g.shadowBlur = 46; f(); g.restore(); f() }
const guarda = n => { fs.writeFileSync(`${D}/${n}.jpg`, lienzo.toBuffer('image/jpeg', 93)); g.setTransform(1, 0, 0, 1, 0, 0) }

// A: el anciano en el pupitre de Nico
g.save(); g.translate(W / 2, H / 2); g.scale(1.25, 1.25); g.translate(-560, -1010); E.aula(true); g.restore(); alfa(.35, () => { g.fillStyle = '#2a1a66'; g.fillRect(0, 0, W, H) }); brillo(640, 560, 1000, '#ffd23fcc')
personaje('lola', 1560, 850, 2.0, { cara: 'susto', gira: -.6, mira: [-1, .1], brazos: [[-150, -20], [118, 150]] })
aro(() => personaje('anciano', 620, 850, 2.35, { cara: 'susto', boca: .95, mira: [.1, 0], brazos: [[-150, -10], [150, 60]], enMano: [1, () => O.reloj(10, -40, .62, { cadena: 0 })] }))
letra('¡TENGO 10!', 1335, 225, 172, '#ffe100', -.05); guarda('A-tengo-10')

// B: antes y después
g.fillStyle = degradado(0, H, '#35c3ff', '#0a7de0'); g.fillRect(0, 0, W, H); rayos(480, 620, '#ffffff22'); g.save(); g.beginPath(); g.moveTo(1040, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(880, H); g.closePath(); g.clip(); g.fillStyle = degradado(0, H, '#ff5a36', '#a8123c'); g.fillRect(0, 0, W, H); rayos(1450, 620, '#ffffff1c'); g.restore()
personaje('nico', 420, 870, 2.1, { cara: 'feliz', gira: .3, mira: [.6, 0], brazos: [[-140, 130], [150, 20]] }); personaje('anciano', 1500, 870, 2.1, { cara: 'susto', boca: .95, gira: -.2, mira: [-.5, .1], brazos: [[-140, 10], [140, 10]] })
trazo([[1040, -20], [880, H + 20]], TINTA, 34); trazo([[1040, -20], [880, H + 20]], '#fff', 18)
brillo(960, 600, 420, '#fff3a0ee'); g.save(); g.beginPath(); g.rect(600, 400, 720, 700); g.clip(); O.reloj(960, 640, 1.45, {}); g.restore()
letra('10 AÑOS', 440, 190, 158, '#ffffff', -.04); letra('80 AÑOS', 1480, 190, 158, '#ffe100', .04); guarda('B-10-y-80')

// C: a punto de apretar, el mundo congelado
g.save(); g.translate(W / 2, H / 2); g.scale(1.12, 1.12); g.translate(-560, -1010); const f = (q, i) => q === 'nico' || q === 'lola' ? null : { ...Z.vida(i, 1), ...Z.HELADOS[q] }; E.aula(false); E.clase(f); g.restore(); Z.enfria(1); alfa(.3, () => { g.fillStyle = '#0a1c66'; g.fillRect(0, 0, W, H) }); brillo(1330, 640, 900, '#ffd23fdd')
for (let i = 0; i < 14; i++) en(1380, 660, 1, i * PI / 7, () => poli([[0, 250], [60, 760], [-60, 760]], '#ffe27a77'));
aro(() => personaje('nico', 520, 885, 2.35, { cara: 'susto', boca: .95, gira: .3, mira: [.9, 0], brazos: [[-140, 30], [130, 130]] }))
O.reloj(1380, 660, 2.35, {})
for (const [c, a] of [[TINTA, 150], ['#ffd8b5', 122]]) trazo([[2000, 60], [1700, -40, 1440, 250]], c, a); ovalo(1432, 268, 30, 22, '#ffe9d6', 6)
letra('¡NO LO APRIETES!', 830, 185, 158, '#ffe100', -.035); guarda('C-no-lo-aprietes')
