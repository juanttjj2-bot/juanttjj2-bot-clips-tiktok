// Miniaturas: planos extra que se insertan en video.js.   node oceanos/miniaturas.js > oceanos/_mini.js ; dibujar.js oceanos/_mini.js CARPETA 1920 1 30030,30330
const fs = require('fs'), P = `
  { const S = (t0, l, haz, encI, o = {}) => TOMAS.push({ t0, l, haz, enc: encI, ...o }); TOMAS = []
  const letra = (s, a, b, tam, col, rot = -.03) => { x.save(); x.translate(a * W, b * H); x.rotate(rot); texto(x, s, 0, 0, tam * M, col, { g: .24 }); x.restore() }
  S(1000, 'titanic', (u, un, c, l) => { l.t.position.set(-4.2, -.3, -15); l.t.rotation.set(0, -.30, .05); pon('brote', { x: -.62, z: 2.3, g: .15, D: enCara(-1), I: enCara(1), ex: 'susto', cara: { boca: { abre: .9 } } }); pato(); enCub(.52, 0, 2.2, { v: 1, s: 1.7, g: -.6 }); cam(c, [.35, 1.05, 5.0], null, [.35, 1.12, 0], null, 40, 40, 2) }, () => { letra('24', .82, .22, 350, AM); letra('HORAS', .82, .43, 150, '#fff'); flecha([.88 * W, .60 * H], [.68 * W, .76 * H], 1, '#ff2a3a', .2) })
  S(1010, 'orilla', (u, un, c, l) => { pon('brote', { x: -.55, z: 1.5, g: .25, D: enCara(-1), I: enCara(1), ex: 'susto', cara: { boca: { abre: .9 } } }); pato(); pon('foco', { x: 1.75, z: .6, g: -.35, D: alzF(-1, 2), I: alzF(1, 2), ex: 'susto' }); cosa(X.mon, .55, 0, 2.0, 0, 1.1); cosa(X.cad, .55, .03, 2.0, 0, 1.6); cam(c, [.5, 1.2, 5.2], null, [.5, 1.25, 0], null, 40, 40, 2) }, () => { letra('¿FUI YO?', .70, .16, 190, AM); flecha([.60 * W, .40 * H], [.53 * W, .64 * H], 1, '#ff2a3a', .2) }) }
`
const s = fs.readFileSync(__dirname + '/video.js', 'utf8'), k = 'TOMAS.sort((a, b) => a.t0 - b.t0);', i = s.indexOf(k, s.indexOf('export async function prepara')) + k.length
// los planos usan ayudantes de tomas(): se meten ahi, al final
const j = s.indexOf('TOMAS = tomas();'); if (i < 0 || j < 0) throw 'no encuentro el lugar'
process.stdout.write(s.slice(0, i) + P + s.slice(i))
