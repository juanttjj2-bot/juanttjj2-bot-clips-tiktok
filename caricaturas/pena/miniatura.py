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
'triste': """
      B({ x: 0, z: 0, g: .22, ex: 'triste', D: encoge(-1), I: encoge(1), cad: 0, cab: [.05, 0, .10], cara: { lid: [.22, .22], pupila: .9, mira: [.25, -.15], ceja: D.K2(.9, .5), boca: { abre: 0, ancho: .9, risa: -1.1, lado: 0 } } })
      c.pos = V(0, 1.22, 3.1); c.mira = V(0, 1.12, 0); c.fov = 25""",
'rico': """
      pon('pollo', { x: 0, z: 0, g: -.20, ex: 'picaro', D: tiene(-1, .84, .34, .40), I: tiene(1, .84, .34, .40), cad: 0, cab: [-.03, 0, .08], cara: { lid: [.42, .42], mira: [-.25, .02], ceja: [[1.15, .08], [-.15, -.05]], boca: { abre: .55, ancho: 1.2, risa: 1.1, lado: .2, dientes: 1 } } })
      enM(X.bil[0], 'pollo', 'I', -.03, .13, .03, [0, 0, .12], 1.0); enM(X.bil[2], 'pollo', 'D', .03, .13, .03, [0, 0, -.12], 1.0)
      c.pos = V(0, 1.22, 3.1); c.mira = V(0, 1.14, 0); c.fov = 25""",
'rojo': """
      B({ x: 0, z: 0, g: .30, ex: 'susto', D: mejilla(-1), I: mejilla(1), cad: 0, cab: [-.02, 0, -.08], cara: { lid: [0, 0], pupila: .42, mira: [.45, .02], sudor: 1, ceja: D.K2(1.1, .5), boca: { aprieta: 1, abre: 1.05, ancho: 1.4, risa: -1 } } }); Z.rojo(1)
      c.pos = V(0, 1.22, 3.1); c.mira = V(0, 1.14, 0); c.fov = 25""",
'mama': """
      MA({ x: 0, z: 0, g: -.24, ex: 'gozo', D: tiene(-1, .90, .36, .40), I: cintura(1), cad: 0, cab: [-.06, 0, .09], cara: { lid: [1, 1], ceja: D.K2(1.1, .1), boca: { abre: 1.05, ancho: 1.35, risa: 1.1, dientes: 1 } } })
      c.pos = V(0, 1.40, 3.1); c.mira = V(0, 1.24, 0); c.fov = 26""",
'sofi': """
      P('sofi', { x: 0, z: 0, g: 0, ex: 'gozo', D: tapaBoca(-1), cad: 0, cab: [-.10, 0, -.10], cara: { lid: [1, 1], boca: { abre: .9, ancho: 1.2, risa: 1, dientes: 1 } } })
      c.pos = V(0, 1.22, 3.1); c.mira = V(0, 1.10, 0); c.fov = 26""",
'elote': """
      B({ x: 0, z: 0, g: 0, ex: 'triste', D: encoge(-1), I: encoge(1), cad: 0, cab: [-.06, 0, .06], cara: { lid: [.05, .05], pupila: 1.15, ceja: D.K2(1.0, .6), sudor: 1, boca: { abre: .75, ancho: 1.1, risa: -1.2, dientes: 0 } } }); X.elo.visible = true
      c.pos = V(0, 1.22, 3.1); c.mira = V(0, 1.10, 0); c.fov = 28""",
'orador': """
      B({ x: 0, z: 0, g: .22, ex: 'gozo', D: abajo(-1, 0), I: tiene(1, 1.0, .36, .20), cad: 0, cab: [-.04, 0, -.08], cara: { lid: [.42, .42], mira: [.2, .05], ceja: [[-.15, -.05], [1.15, .08]], boca: { abre: .7, ancho: 1.15, risa: 1.1, lado: .3, dientes: 1 } } }); enM(X.micro, 'brote', 'I', 0, .10, .03, [-.25, 0, -.15], 1.25)
      c.pos = V(0, 1.22, 3.1); c.mira = V(0, 1.14, 0); c.fov = 25""",
'novia': """
      P('ana', { x: 0, z: 0, g: -.30, ex: 'susto', D: tiene(-1, .86, .34, .14), I: mejilla(1), cad: 0, cab: [-.04, 0, .09], cara: { lid: [0, 0], pupila: .36, mira: [-.45, .05], sudor: 1, ceja: D.K2(1.0, .5), boca: { aprieta: 1, abre: 1.05, ancho: 1.4, risa: -1 } } }); enM(X.ramo, 'ana', 'D', .02, .10, .03, [0, 0, 0], 1.0)
      c.pos = V(0, 1.30, 3.1); c.mira = V(0, 1.10, 0); c.fov = 25""",
'novio': """
      P('memo', { x: 0, z: 0, g: -.12, ex: 'susto', D: abajo(-1, 0), I: abajo(1, 0), cad: 0, cab: [0, 0, -.10], cara: { lid: [0, 0], pupila: .45, mira: [-.4, 0], ceja: D.K2(-.9, -.4), boca: { aprieta: 1, abre: .9, ancho: 1.25, risa: -1 } } }); X.mon.visible = true
      c.pos = V(0, 1.22, 3.1); c.mira = V(0, 1.10, 0); c.fov = 26""",
'elenco': """
      ['brote', 'mama', 'lalo', 'ana', 'memo', 'sofi', 'fut', 'profe', 'poli', 'chuy', 'doc', 'vecina', 'chispa', 'nube', 'roca', 'tuna', 'gota', 'foco', 'champi', 'brasa'].forEach((n, i) => pon(n, { x: -2.7 + (i % 10) * .6, y: i < 10 ? 1.55 : 0, z: 0, ex: 'gozo', D: abajo(-1, 0), I: abajo(1, 0) }))
      c.pos = V(0, 1.6, 9); c.mira = V(0, 1.6, 0); c.fov = 22""",
'nada': "\n      c.pos = V(0, 1.2, 9); c.mira = V(0, 1.2, 0); c.fov = 33"}
P = """
    S(1000, 'rosa', (u, un, c, K) => {
      const tapa = X.tapa ||= (() => { const m = new THREE.Mesh(new THREE.SphereGeometry(40, 16, 12), new THREE.MeshBasicMaterial({ color: '%s', side: THREE.BackSide, fog: false, toneMapped: false })); m.frustumCulled = false; return m })(); K.E.traverse(o => { if (o.isMesh && o !== tapa) o.visible = false }); K.E.add(tapa); tapa.visible = true;%s
      c.giro = 0 }, () => {}, { luzSigue: 1 })
""" % (col, L[capa])
ropa = {'novia': "REPARTO.ana.p.zona = { cuerpo: zonaCamisa('#ffffff', '#ffffff', '#f6c49c', 1.42, {}) }", 'novio': "REPARTO.memo.p.zona = { cuerpo: zonaCamisa('#2b3a78', '#2b3a78', '#a8683e', 1.42, { larga: 1, cor: '#2b3a78' }) }"}.get(capa, '')
s = open('pena/video.js').read()
u = "import { zonaCamisa } from '../motor3d/propios.js'\nimport * as Z from './base.js'\nimport { DIB } from '../motor3d/motor3d.js'\nimport { REPARTO } from '../motor3d/reparto.js'\nDIB.linea = 2.3; for (const n of ['ana', 'fut', 'chuy', 'memo', 'sofi']) REPARTO[n].p.lineaOjo = 1\n" + ropa + "\nconst { THREE, V, C, N, X, D, pon, P, MA, cintura, tiene, enM, mejilla, graba, B, encoge, tapaBoca, abajo } = Z, PI = Math.PI\n"
s = s.replace("import a from", u + "import a from", 1).replace('d(S) } })', 'd(S)' + P + '} })')
if capa == 'elenco': s = s.replace('...config,', "...config, elenco: [...config.elenco, 'chispa', 'nube', 'roca', 'tuna', 'gota', 'foco', 'champi', 'brasa'],", 1)
open(f'pena/_mini-{capa}-{fondo}.js', 'w').write(s)
