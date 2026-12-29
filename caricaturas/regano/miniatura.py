"""Portada: mete un plano extra en una copia de video.js.  python regano/miniatura.py  ->  regano/_mini.js   (cuadro 30030)"""
s = open('regano/video.js').read()
P = """
    S(1000, 'azul', (u, un, c) => {
      fuerza(1.25); MA({ x: -1.30, y: .02, z: .85, g: .50, ...enojada(1.3), D: { ...noDedo(-1, 0) }, I: cinM(1), cab: [.06, 0, -.10], cara: { lid: [.22, .22], pupila: .6, ceja: [[-1.4, -.9], [-1.4, -.9]], boca: { abre: 1.25, ancho: 1.25, risa: -.5, dientes: 1 } } })
      B({ x: .62, z: .62, g: -.10, ex: 'serio', D: br(V(-.20, 1.50, .02), V(.10, 1, 0), V(.2, .1, .9), V(-1, -.2, -.2), { abre: .02, dedos: [[.02, .03, .02], ...Array(3).fill([1.45, 1.6, 1.1])], pulgar: [.9, -.1, .7, .8], suelta: 1 }), I: cinM(1), cara: { lid: [.46, .46], mira: [0, 0] } })
      grito('mama', V(.9, .05, .1), .5, { a: .22, b: .62, l: .9, v: 2.1 }); const p = D.yema(N.brote, 'D'); cosa(X.voc, p.x + .1, p.y - .10, p.z - .55, 1.15, .95); X.voc.rotation.z = -.05
      c.pos = V(0, 1.05, 4.55); c.mira = V(0, 1.36, 0); c.fov = 38; c.giro = -.02 }, () => {
      const { x, W, H, M } = E
      const letra = (t, X, Y, tam, col, g) => { x.save(); x.translate(X * W, Y * H); x.rotate(g); x.font = '900 ' + tam * M + 'px Mont'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = tam * .30 * M; x.strokeStyle = '#150a22'; x.strokeText(t, 0, tam * .07 * M); x.strokeText(t, 0, 0); const q = x.createLinearGradient(0, -tam * .42 * M, 0, tam * .42 * M); col.forEach((v, i) => q.addColorStop(i / (col.length - 1), v)); x.fillStyle = q; x.fillText(t, 0, 0); x.restore() }
      letra('¡LA TOALLA!', .262, .125, 124, ['#ffffff', '#ffffff'], -.035); letra('2,000 KG', .775, .885, 140, ['#fff48a', '#ffd21a', '#ff9412'], -.03) }, { luzSigue: 1 })
"""
i = s.rindex('\n  }\n})'); open('regano/_mini.js', 'w').write(s[:i] + P + s[i:])
