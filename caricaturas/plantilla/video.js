// PLANTILLA que funciona: ¿Que pasaria si el Sol se apagara ahorita?  (vertical).  Se cambia todo menos la estructura.
import * as E from '../motor3d/episodio.js'
import * as Q from './cosas.js'
import { cintura, abajo } from '../motor3d/poses.js'
import { mete, esf } from '../motor3d/utileria.js'
const { THREE, V, C, lim, mez, paso, li, cam, med, cara, pon, cosa, l0, l1, pal, titulo, cifra, fuente, tx, placa, flecha, circulo, pan, PROTA, AM, CI, RO, Sn, sube, N, X } = E
const { coge, alza, encoge, senala, palma, extiende, mejilla } = E.D
E.crea({
  voz: 'plantilla', elenco: [PROTA, 'foco'],
  async prepara(X) { X.sol = Q.sol(); X.rec = Q.recibo(); X.luz = new THREE.Group(); X.luz.userData.aire = 1; mete(X.luz, esf(.09, 20, 14), new THREE.MeshBasicMaterial({ color: '#fff27a' }), 0, 0, 0, { b: .012 }) },
  tomas(S) {
    const tierra = (l, x, y, z, s) => { l.tierra.position.set(x, y, z); l.tierra.scale.setScalar(s); l.tierra.rotation.y = E.T * .25 }
    // 1 GANCHO: el sol llena el cuadro; al decir APAGARA, se apaga
    S(0, 'espacio', (u, un, c, l) => { tierra(l, 0, -50, 0, .01); cosa(X.sol, 0, 1.2, 0, u * .2).apaga(0); cam(c, [0, 1.2, 7.2], [0, 1.2, 5.6], [0, 1.2, 0], null, 40, 40, u, 1.6) }, u => { titulo([['¿QUÉ', pal(1, 0) - .06, 1], ['PASARÍA', pal(1, 1), 1]], .5, .120, 118); titulo([['SI', pal(1, 2)], ['EL', pal(1, 3)]], .5, .190, 84); titulo([['SOL…', pal(1, 4), 1]], .5, .262, 150) })
    S(pal(1, 5) - .04, 'espacio', (u, un, c, l) => { const k = paso(.10, .32, u); tierra(l, 0, -50, 0, .01); cosa(X.sol, 0, 1.2, 0, .5).apaga(k); c.pos = li([.4, 1.3, 5.2], [.1, 1.2, 4.6], paso(0, .3, u)); c.mira = V(0, 1.2, 0); c.fov = 42; c.tiembla = .10 * Math.exp(-Math.max(0, u - .2) * 6) * (u > .2) }, u => titulo([['SE', pal(1, 5)], ['APAGARA', pal(1, 6), RO]], .5, .150, 122))
    // 2 RESPUESTA DIRECTA: nadie se entera; 500 segundos
    S(l0(2) - .06, 'parque', (u, un, c) => { pon(PROTA, { x: 0, z: .4, D: abajo(-1, E.T), I: cintura(1), ex: 'feliz', cab: [0, .10 * Sn(1.4), .04] }); med(c, u, 0, .4, { d: 2.7, my: 1.02 }) }, u => titulo([['NO', pal(2, 0)], ['TE', pal(2, 1)], ['ENTERARÍAS', pal(2, 2), 1]], .5, .150, 88))
    S(pal(2, 3) - .05, 'espacio', (u, un, c, l) => { cosa(X.sol, -1.15, 1.9, 0, .4, .50).apaga(1); tierra(l, 1.0, 1.35, 0, .34); const k = lim(u / 3.0); cosa(X.luz, mez(-.55, .60, k), mez(1.86, 1.42, k), .2); cam(c, [.3, 1.4, 8.6], [0, 1.4, 7.8], [0, 1.4, 0], null, 40, 40, u, .9) }, u => { cifra(500, 'SEGUNDOS · 8 MIN 20 S', u - (pal(2, 4) - pal(2, 3)), { y: .125, dur: 1.4 }); if (u > .5) { const p = pan(X.luz.position); tx('SU ÚLTIMA LUZ', p[0] / E.W + .03, p[1] / E.H - .045, 40, '#fff27a') } })
    // 3 EL PORQUE, con su cifra y su fuente
    S(l0(3) - .06, 'laboratorio', (u, un, c) => { pon('foco', { x: 0, z: .4, I: alza(1, 7, 1.18), D: palma(-1), ex: 'gozo' }); med(c, u, 0, .4, { d: 2.5, my: 1.08, push: .5, dur: .4 }) }, u => titulo([['8 MIN', l0(3) + .15, 1], ['DE VIAJE', l0(3) + .35]], .5, .130, 96))
    S(pal(3, 6) - .05, 'laboratorio', (u, un, c) => { pon('foco', { x: 0, z: .4, I: senala(1), D: cintura(-1), ex: 'gozo', cara: { mira: [.2, .5] } }); med(c, u, 0, .4, { d: 3.1, my: 1.22, lat: -.3 }) }, u => { cifra(150, 'MILLONES DE KM', u - .15, { y: .115, dur: .9 }); fuente('Unión Astronómica Internacional, 2012', u - .4, { y: .235 }) })
    // 4 EL CHISTE SALE DEL DATO: carga el recibo con las dos manos
    S(l0(4) - .06, 'sala', (u, un, c) => { cosa(X.rec, 0, .58 + .006 * Sn(9), .74); pon(PROTA, { x: 0, z: .4, D: coge(-1, X.rec), I: coge(1, X.rec), ex: 'duda', cab: [.12, 0, .05] }); med(c, u, 0, .4, { d: 2.4, my: 1.0 }) })
    S(pal(4, 8) - .05, 'sala', (u, un, c) => { cosa(X.rec, 0, .60 + .012 * Sn(16), .74); pon(PROTA, { x: 0, z: .4, D: coge(-1, X.rec), I: coge(1, X.rec), ex: 'enojo', cab: [-.02, .05 * Sn(10), 0] }); med(c, u, 0, .4, { d: 1.9, my: .98, push: .5, dur: .25 }) }, u => { const p = pan(V(0, .908, .78)); circulo(p, 320, u - .25, RO, { a: .34, g: -.05 }) })
    // 5 REMATE
    S(l0(5) - .06, 'azotea', (u, un, c) => { pon(PROTA, { x: -.36, z: .3, g: .25, ex: 'feliz', D: abajo(-1, E.T), I: abajo(1, E.T) }); pon('foco', { x: .42, z: .1, g: -.2, ex: 'feliz', I: cintura(1) }); med(c, u, 0, .3, { d: 3.0, my: 1.05 }) }, u => titulo([['TODO', pal(5, 4)], ['BIEN', pal(5, 6), 1]], .5, .150, 110), { osc: 0 })
    S(pal(5, 7) - .05, 'azotea', (u, un, c) => { pon(PROTA, { x: 0, z: .4, ex: 'triste', cara: { mira: [0, 0] }, D: abajo(-1, E.T), I: abajo(1, E.T), cab: [.10, 0, .06] }); cara(c, u, 0, .4, { d: 1.75, push: .8, dur: .3 }) }, u => titulo([['COMO', pal(5, 7)], ['TU', pal(5, 8)], ['EX', pal(5, 9), RO]], .5, .150, 110))
  }
})
