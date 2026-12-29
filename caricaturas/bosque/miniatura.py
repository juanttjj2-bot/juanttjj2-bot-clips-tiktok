"""Portada horizontal al estilo de la referencia: mete un plano extra en una copia de acto3.js.  python bosque/miniatura.py  ->  bosque/_mini.js y bosque/_acto3m.js   (cuadro 30030)"""
s = open('bosque/acto3.js').read()
P = """
  S(1000, 'cimaT', (u, un, c) => { X.musgo(true); cosa(X.brochaM ||= (() => { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const k = cv.getContext('2d'), g = k.createLinearGradient(0, 0, 0, 512); [[0, '#1a0a5a'], [.45, '#5a1ec8'], [.72, '#ff3a8a'], [1, '#ffb040']].forEach(q => g.addColorStop(...q)); k.fillStyle = g; k.fillRect(0, 0, 1024, 512); k.fillStyle = '#fff4c0'; k.beginPath(); k.arc(500, 210, 108, 0, 7); k.fill(); k.fillStyle = '#f0dc98'; for (const [a, b, r] of [[470, 180, 20], [535, 235, 26], [520, 165, 12], [455, 245, 14]]) { k.beginPath(); k.arc(a, b, r, 0, 7); k.fill() } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(15, 7.5), new THREE.MeshBasicMaterial({ map: t, fog: false, toneMapped: false })); m.userData.aire = 1; const G = new THREE.Group(); G.add(m); G.userData.aire = 1; E.mundo?.add?.(G); return G })(), .2, 2.4, -5.2)
    B('g', { x: -.60, z: 1.0, g: .22, ex: 'susto', cab: [-.02, .06, -.08], cara: { boca: { abre: .75, ancho: 1.3, dientes: 1 }, mira: [.55, .05] }, D: cintura(-1), I: encoge(1) })
    lo(X.lo, .58, .05, -.34, { modo: 'sienta', boca: .8, orejas: .3 }, 1.75)
    cam(c, [.08, 1.18, 3.1], null, [.08, 1.27, 0], null, 40, 40, 2) }, () => {
    const x = E.x, W = x.canvas.width, H = x.canvas.height, M = W / 1920
    const linea = (P, cx, y, tam, g) => { x.save(); x.translate(cx * W, y * H); x.rotate(g); x.font = '900 ' + tam * M + 'px Mont'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.lineJoin = 'round'; const e = tam * .26 * M, an = P.map(q => x.measureText(q[0]).width), tot = an.reduce((a, b) => a + b, 0) + e * (P.length - 1); for (const z of [0, 1]) { let a = -tot / 2; P.forEach((q, i) => { if (z) { x.fillStyle = q[1]; x.fillText(q[0], a, 0) } else { x.lineWidth = 60 * M; x.strokeStyle = '#170a2e'; x.strokeText(q[0], a, 12 * M); x.strokeText(q[0], a, 0) } a += an[i] + e }) } x.restore() }
    linea([['MI MAMÁ', '#ffffff'], ['ES LOBA', '#ffe000']], .5, .115, 178, 0)
    x.save(); x.translate(W * .85, H * .86); x.rotate(-.03); const w = 480 * M, h = 230 * M, R = (a, b, c, d, r, f) => { x.fillStyle = f; x.beginPath(); x.roundRect(a, b, c, d, r); x.fill() }
    x.shadowColor = '#ff1030'; x.shadowBlur = 90 * M; R(-w / 2, -h / 2, w, h, 34 * M, '#160818'); x.shadowBlur = 0; R(-w / 2, -h / 2, w, h, 34 * M, '#4a4560'); R(-w / 2 + 12 * M, -h / 2 + 12 * M, w - 24 * M, h - 24 * M, 26 * M, '#1a0a1c'); R(-w / 2 + 26 * M, -h / 2 + 26 * M, w - 52 * M, h - 52 * M, 18 * M, '#d8102c')
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#ffb0b0'; x.shadowBlur = 30 * M; x.fillStyle = '#fff'; x.font = '900 ' + 128 * M + 'px Mont'; x.fillText('AÑO 19', 0, 6 * M, w - 80 * M); x.restore() }, { luzSigue: 1 })
"""
i = s.rstrip().rindex('}'); open('bosque/_acto3m.js', 'w').write(s[:i] + P + s[i:])
v = open('bosque/video.js').read(); assert "./acto3.js" in v
open('bosque/_mini.js', 'w').write(v.replace('./acto3.js', './_acto3m.js'))
