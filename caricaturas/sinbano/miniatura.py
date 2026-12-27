"""Portada vertical: mete un plano extra en una copia de video.js.  python sinbano/miniatura.py  ->  sinbano/_mini.js   (cuadro 30030)"""
s = open('sinbano/video.js').read()
P = """
    S(1000, 'bano', (u, un, c) => { B({ x: 0, z: .3, D: enCara(-1), I: enCara(1), ex: 'susto', cab: [-.03, 0, -.06], cara: { boca: { abre: .95 }, mira: [0, .05], sudor: 1 } }); mugre(3, 1); peste(0, 0, .3, -.45, 1.2); peste(1, 0, .9, -.6, 1.1); E.cam(c, [0, 1.12, 2.35], null, [0, 1.19, 0], null, 44, 44, 2) }, () => {
      const x = E.x, W = x.canvas.width, H = x.canvas.height, M = W / 1080
      const linea = (t, y, tam, col) => { x.save(); x.translate(W / 2, y * H); x.rotate(-.02); x.font = '900 ' + tam * M + 'px Mont'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 62 * M; x.strokeStyle = '#170a2e'; x.strokeText(t, 0, 12 * M); x.strokeText(t, 0, 0); x.fillStyle = col; x.fillText(t, 0, 0); x.restore() }
      linea('1 AÑO', .100, 250, '#ffe000'); linea('SIN BAÑO', .208, 170, '#ffffff')
      x.save(); x.translate(W * .5, H * .87); x.rotate(.025); const w = 860 * M, h = 240 * M, R = (a, b, c, d, r, f) => { x.fillStyle = f; x.beginPath(); x.roundRect(a, b, c, d, r); x.fill() }
      x.shadowColor = '#ff1030'; x.shadowBlur = 90 * M; R(-w / 2, -h / 2, w, h, 36 * M, '#160818'); x.shadowBlur = 0; R(-w / 2 + 14 * M, -h / 2 + 14 * M, w - 28 * M, h - 28 * M, 26 * M, '#d8102c')
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = '900 ' + 100 * M + 'px Mont'; x.fillText('¿SOBREVIVES?', 0, 4 * M, w - 90 * M); x.restore() }, { luzSigue: 1 })
"""
i = s.rindex("  }\n})"); s = s[:i] + P + s[i:]
open('sinbano/_mini.js', 'w').write(s)
