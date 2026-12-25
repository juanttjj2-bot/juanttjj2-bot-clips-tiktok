"""Portada vertical: mete un plano extra en una copia de video.js.  python ultimo/miniatura.py  ->  ultimo/_mini.js   (cuadro 30030)"""
s = open('ultimo/video.js').read()
P = """
    S(1000, 'ocaso', (u, un, c) => { cosa(X.monte, .55, 0, -3.6, 0, 1.15); const m = V(0, 0, 0); X.calz.visible = true
      B({ x: -.02, z: .1, D: enCara(-1), I: enCara(1), ex: 'susto', cab: [-.03, 0, -.06], cara: { boca: { abre: .95 }, mira: [0, .05] } }); const h = D.mundoDe(N.brote, 'cabeza', V(.215, .02, .235)); cosa(X.lag, h.x, h.y, h.z, 0, 1.5).userData.aire = 1; E.cam(c, [0, 1.12, 2.25], null, [0, 1.19, 0], null, 44, 44, 2) }, () => {
      const x = E.x, W = x.canvas.width, H = x.canvas.height, M = W / 1080
      const linea = (t, y, tam, col) => { x.save(); x.translate(W / 2, y * H); x.rotate(-.02); x.font = '900 ' + tam * M + 'px Mont'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 62 * M; x.strokeStyle = '#170a2e'; x.strokeText(t, 0, 12 * M); x.strokeText(t, 0, 0); x.fillStyle = col; x.fillText(t, 0, 0); x.restore() }
      linea('SOLO', .100, 250, '#ffffff'); linea('QUEDAS TÚ', .197, 146, '#ffe000')
      x.save(); x.translate(W * .5, H * .86); x.rotate(.025); const w = 860 * M, h = 270 * M, R = (a, b, c, d, r, f) => { x.fillStyle = f; x.beginPath(); x.roundRect(a, b, c, d, r); x.fill() }
      x.shadowColor = '#ff1030'; x.shadowBlur = 90 * M; R(-w / 2, -h / 2, w, h, 36 * M, '#160818'); x.shadowBlur = 0; R(-w / 2, -h / 2, w, h, 36 * M, '#4a4560'); R(-w / 2 + 12 * M, -h / 2 + 12 * M, w - 24 * M, h - 24 * M, 28 * M, '#1a0a1c'); R(-w / 2 + 28 * M, -h / 2 + 28 * M, w - 56 * M, h - 56 * M, 20 * M, '#d8102c')
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#ffb0b0'; x.shadowBlur = 30 * M; x.fillStyle = '#fff'; x.font = '900 ' + 100 * M + 'px Mont'; x.fillText('POBLACIÓN: 1', 0, 4 * M, w - 90 * M); x.restore() }, { luzSigue: 1 })
"""
i = s.rindex("  }\n})"); s = s[:i] + P + s[i:]
open('ultimo/_mini.js', 'w').write(s)
