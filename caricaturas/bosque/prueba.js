import * as E from '../motor3d/episodio.js'
import * as Q from './cosas.js'
import * as LU from './lugares.js'
const { V, cam, cosa, X, pon, N } = E
const L = { noche: () => LU.bosque('noche'), dia: () => LU.bosque('dia'), nieveB: () => LU.bosque('nieve'), cimaN: () => LU.cima('noche'), cimaT: () => LU.cima('tarde'), cueva: () => LU.cuevaL('noche'), foroA: () => LU.foro(), lab: () => LU.lab(), rusia: () => LU.rusia(), casa31: () => LU.casa31(), teatro: () => LU.teatro(), cunero: () => LU.cunero(Q.cuna), pelu: () => LU.peluqueria(), cuartoE: () => LU.cuartoE(), fonda: () => LU.fonda(), mitad: () => LU.mitad(), ladera: () => LU.ladera('tarde'), comedor: () => LU.comedor() }
const nom = Object.keys(L); let k = 0
E.crea({ voz: 'bosque', elenco: ['brote'], dur: 90, lugares: L, async prepara(X) { X.lo = Q.loba(); X.lv = Q.loba(1); X.l = [0, 1, 2].map(Q.lobo); X.ca = [0, 1, 2].map(Q.cachorro); X.leo = Q.leona(); X.an = Q.antilope(); X.cb = Q.caballo(); X.ch = Q.cabra(); X.pe = [0, 1].map(Q.perro); X.os = Q.oso(); X.ja = Q.jabali(); X.bu = Q.buho(); X.vi = Q.vibora(); X.cap = Q.capa(N.brote); for (const n of ['carriola', 'mantaC', 'mantel', 'biberon', 'fogata', 'cerebro', 'tapaPie', 'bascula', 'reloja', 'puertaL', 'radioV', 'losa', 'cascoS', 'sillonS', 'fotoN', 'pesa', 'periquera', 'cobijaL', 'red']) X[n] = Q[n](); X.ne = [0, 1].map(Q.nene); X.c8 = Q.cascoS(1) },
  tomas(S) {
    const a = (t, l, f) => S(t, l, f); let t = 0
    const cc = (c, p, m, f = 42) => { c.pos = V(...p); c.mira = V(...m); c.fov = f }
    for (const n of nom) a(t++, n, (u, un, c, l) => { l.ojos?.(9); cc(c, n.startsWith('cima') ? [0, 2.0, 6] : [0, 1.5, 5], [0, n.startsWith('cima') ? 0 : 1.2, -1], 48) })
    // 18: animales
    a(t++, 'dia', (u, un, c) => { X.lo.pon({ modo: 'para' }); cosa(X.lo, -1.2, 0, 0, .7); X.lv.pon({ modo: 'sienta', boca: .4 }); cosa(X.lv, 0, 0, 0, .3); X.l[1].pon({ modo: 'echa' }); cosa(X.l[1], 1.2, 0, 0, .6); X.ca[0].pon({ modo: 'sienta' }); cosa(X.ca[0], -.5, 0, .9, .2); X.ca[1].pon({ modo: 'anda', f: 1 }); cosa(X.ca[1], .5, 0, .9, -.6); cc(c, [0, 1.1, 3.6], [0, .5, 0]) })
    a(t++, 'dia', (u, un, c) => { X.lo.pon({ boca: 1, orejas: 1, lengua: 0 }); cosa(X.lo, 0, 0, 0, .35); cc(c, [0, .85, 1.7], [.1, .75, 0], 36) })
    a(t++, 'dia', (u, un, c) => { X.l[0].pon({ modo: 'corre', f: 1 }); cosa(X.l[0], -1.3, 0, 0, 1.57); X.l[2].pon({ modo: 'duerme', ojos: 1 }); cosa(X.l[2], .6, 0, .3, 1.0); X.leo.pon(); cosa(X.leo, 1.4, 0, -.8, -.7); X.an.pon(); cosa(X.an, .1, 0, 1.0, .5); cc(c, [0, 1.3, 4], [0, .5, 0]) })
    a(t++, 'dia', (u, un, c) => { X.cb.pon({ modo: 'anda', f: 1 }); cosa(X.cb, -1.6, 0, -1, .8); X.ch.pon(); cosa(X.ch, 0, 0, .6, .6); X.pe.forEach((p, i) => { p.pon({ modo: i ? 'sienta' : 'para' }); cosa(p, .9 + i * .9, 0, .4, -.4) }); cc(c, [0, 1.5, 4.6], [0, .8, 0]) })
    a(t++, 'dia', (u, un, c) => { X.os.pon({ boca: .5 }); cosa(X.os, -1.3, 0, -.4, .5); X.ja.pon(); cosa(X.ja, .3, 0, 0, -.5); cosa(X.bu, 1.2, 0, 0); X.vi.pon(1); cosa(X.vi, .9, 0, 1, -.5); cc(c, [0, 1.3, 4], [0, .5, 0]) })
    a(t++, 'foroA', (u, un, c) => { cosa(X.carriola, -1.6, 0, 0, .6); cosa(X.mantaC, -1.6, 0, 0, .6); cosa(X.bascula, -.4, 0, 0); cosa(X.sillonS, 1, 0, 0, -.3); cosa(X.cascoS, 2.2, 1, 0); cosa(X.c8, 2.2, 1.9, 0); cosa(X.tapaPie, -2.4, 2.0, -.5, .2); cc(c, [0, 1.6, 5.6], [0, 1.2, 0]) })
    a(t++, 'foroA', (u, un, c) => { cosa(X.reloja, -2.3, 0, 0); X.puertaL.va(.5); cosa(X.puertaL, -.3, 0, -.5); cosa(X.radioV, 1.1, .8, 0); cosa(X.losa, 2.2, 0, 0); cosa(X.cerebro, 1.2, 1.9, 0, .3); cosa(X.fogata, 1.2, 0, .6); X.fogata.va(1); cc(c, [0, 1.6, 5.6], [0, 1.2, 0]) })
    a(t++, 'foroA', (u, un, c) => { X.periquera.position; cosa(X.periquera, 0, 0, -.8); X.ne.forEach((n, i) => { n.pon(1, { boca: i ? .8 : .3, brazo: [i, 0] }); cosa(n, -.6 + i * 1.2, .73, 0) }); cosa(X.cobijaL, 1.9, .3, 0); cosa(X.fotoN, -1.9, 1.3, 0); cc(c, [0, 1.3, 3.2], [0, 1.0, 0]) })
    // Brote: edades y a gatas
    const ed = (e, h) => { N.brote.alto = e; N.brote.G.scale.setScalar(e); N.brote.H.cabeza.scale.setScalar(h) }
    const { br, g4 } = E.D
    const gat = (o = {}) => pon('brote', { cad: [1.35, 0, 0], sube: V(0, -.30, -.10), cue: [-.45, 0, 0], cab: [-.75, 0, 0], pies: { D: { en: V(-.12, .07, -.52), giro: [1.2, 0, 0], codo: V(0, -1, .5) }, I: { en: V(.12, .07, -.52), giro: [1.2, 0, 0], codo: V(0, -1, .5) } }, D: br(V(-.16, .07, .42), V(0, -.35, 1), V(1, 0, 0), V(-.6, .2, -1), { suelta: 1, dedos: g4(.1), sinTorso: 1 }), I: br(V(.16, .07, .42), V(0, -.35, 1), V(-1, 0, 0), V(.6, .2, -1), { suelta: 1, dedos: g4(.1), sinTorso: 1 }), ...o })
    a(t++, 'dia', (u, un, c) => { ed(1, 1); X.cap.ve(true, 1); gat({ x: 0, z: 0, g: .8 }); cc(c, [0, 1.0, 2.6], [0, .4, 0]) })
    a(t++, 'dia', (u, un, c) => { ed(1, 1); X.cap.ve(true, 1); gat({ x: 0, z: 0, g: 0 }); cc(c, [0, .9, 2.4], [0, .45, 0]) })
    a(t++, 'dia', (u, un, c) => { ed(.46, 1.3); X.cap.ve(false); pon('brote', { x: 0, z: 0, ex: 'susto' }); X.lo.pon(); cosa(X.lo, -.8, 0, 0, .6); cc(c, [0, .9, 2.6], [0, .45, 0]) })
  } })
