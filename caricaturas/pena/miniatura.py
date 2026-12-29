"""Portada con la receta de los 4 canales de referencia: cada personaje sale recortado (con transparencia) y luego se arma en portada.html.
   python pena/miniatura.py CAPA FONDO  ->  pena/_mini-CAPA-FONDO.js  (cuadro 30030).   CAPA: brote ana ninos nada;  FONDO: a b   Todo junto: bash pena/portada.sh"""
import sys
capa, fondo = sys.argv[1:3]; col = {'a': '#000000', 'b': '#0060ff'}[fondo]
L = {
'brote': """
      pon('pollo', { x: 0, z: 0, g: .16, ex: 'picaro', D: cintura(-1), I: tiene(1, .84, .34, .40), cad: 0, cab: [.02, -.02, -.07], cara: { lid: [.47, .47], pupila: 1, mira: [.30, .02], ceja: [[-.15, -.05], [1.15, .08]], boca: { abre: 0, ancho: 1.05, risa: 1, lado: .55 } } })
      enM(X.bil[0], 'pollo', 'I', -.03, .13, .03, [0, 0, .1], 1.15)
      c.pos = V(0, 1.22, 3.1); c.mira = V(.06, 1.14, 0); c.fov = 25""",
'ana': """
      P('ana', { x: 0, z: 0, g: -.32, ex: 'susto', D: mejilla(-1), I: mejilla(1), cad: 0, cab: [-.04, 0, .09], cara: { lid: [0, 0], pupila: .36, mira: [-.45, .05], sudor: 1, ceja: D.K2(1.0, .5), boca: { aprieta: 1, abre: 1.05, ancho: 1.4, risa: -1 } } })
      c.pos = V(0, 1.30, 3.1); c.mira = V(0, 1.10, 0); c.fov = 24""",
'ninos': """
      [['fut', -.56, 0, .15], ['chuy', 0, -.45, 0], ['memo', .56, 0, -.15]].forEach(([n, x, z, g], i) => graba(n, { x, z, g, cad: 0, cab: [-.05, 0, .06 * (i - 1)], cara: { lid: i === 1 ? [1, 1] : [.05, .05], boca: { abre: .8, ancho: 1.2, risa: 1, dientes: 1 } } }, i))
      c.pos = V(0, 1.15, 4.6); c.mira = V(0, 1.05, 0); c.fov = 34""",
'nada': "\n      c.pos = V(0, 1.2, 9); c.mira = V(0, 1.2, 0); c.fov = 33"}
P = """
    S(1000, 'rosa', (u, un, c, K) => {
      const tapa = X.tapa ||= (() => { const m = new THREE.Mesh(new THREE.SphereGeometry(40, 16, 12), new THREE.MeshBasicMaterial({ color: '%s', side: THREE.BackSide, fog: false, toneMapped: false })); m.frustumCulled = false; return m })(); K.E.traverse(o => { if (o.isMesh && o !== tapa) o.visible = false }); K.E.add(tapa); tapa.visible = true;%s
      c.giro = 0 }, () => {}, { luzSigue: 1 })
""" % (col, L[capa])
s = open('pena/video.js').read()
u = "import * as Z from './base.js'\nimport { DIB } from '../motor3d/motor3d.js'\nimport { REPARTO } from '../motor3d/reparto.js'\nDIB.linea = 2.3; for (const n of ['ana', 'fut', 'chuy', 'memo']) REPARTO[n].p.lineaOjo = 1\nconst { THREE, V, C, N, X, D, pon, P, MA, cintura, tiene, enM, mejilla, graba } = Z, PI = Math.PI\n"
s = s.replace("import a from", u + "import a from", 1).replace('d(S) } })', 'd(S)' + P + '} })')
open(f'pena/_mini-{capa}-{fondo}.js', 'w').write(s)
