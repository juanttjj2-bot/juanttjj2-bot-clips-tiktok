"""Portada: mete un plano extra en una copia de video.js.  python pena/miniatura.py  ->  pena/_mini.js   (cuadro 30030)"""
P = """
    S(1000, 'estadio', (u, un, c, K) => {
      X.est = K; K.haz.visible = false
      N.pollo.mallas.cabeza.material.color.copy(C('#ff4a3e')); REPARTO.pollo.p.rubor = 'rgba(190,20,40,.45)'
      pon('pollo', { x: .62, z: 1.45, g: -.18, ex: 'susto', D: ala(-1, 0), I: ala(1, 0), cab: [.04, 0, .07], cara: { lid: [0, 0], pupila: .5, mira: [-.55, .05], sudor: 1, ceja: D.K2(1, .3), boca: { abre: .16, ancho: 1.15, risa: -.6, dientes: 1 } } })
      P('sofi', { x: -.72, z: .95, g: .55, ...rie(1), cad: 0, D: abajo(-1, 0), I: senala(1, V(-.02, 1.06, .42), V(.5, .05, .8)) })
      P('lalo', { x: -1.52, z: .55, g: .65, ...rie(0), cad: 0, D: abajo(-1, 0), I: senala(1, V(-.02, 1.06, .42), V(.5, .05, .8)) })
      lluvia(1.3, .45, -.55, { ya: 1, r: 1.7, n: 34, h: 3.0, s: 1.1 })
      c.pos = V(0, 1.15, 4.7); c.mira = V(-.02, 1.34, 0); c.fov = 35; c.giro = -.02 }, () => {
      const { x, W, H, M } = E
      const letra = (t, X, Y, tam, col, g) => { x.save(); x.translate(X * W, Y * H); x.rotate(g); x.font = '900 ' + tam * M + 'px Mont'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = tam * .30 * M; x.strokeStyle = '#150a22'; x.strokeText(t, 0, tam * .07 * M); x.strokeText(t, 0, 0); const q = x.createLinearGradient(0, -tam * .42 * M, 0, tam * .42 * M); col.forEach((v, i) => q.addColorStop(i / (col.length - 1), v)); x.fillStyle = q; x.fillText(t, 0, 0); x.restore() }
      letra('+$1,000,000', .30, .135, 158, ['#d8ffb0', '#5ce65a', '#1fa83a'], -.03) }, { luzSigue: 1 })
"""
s = open('pena/video.js').read()
u = "import * as Z from './base.js'\nconst { E, THREE, V, C, N, X, D, REPARTO, pon, P, rie, ala, abajo, senala, lluvia } = { ...Z, REPARTO: R0 }\n"
s = s.replace("import a from", "import { REPARTO as R0 } from '../motor3d/reparto.js'\n" + u.replace('E, ', '', 1) + "import a from", 1).replace('d(S) } })', 'd(S)' + P + '} })')
open('pena/_mini.js', 'w').write(s)
