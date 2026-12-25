"""Sonido de este episodio: musica por tramos, efectos amarrados a las palabras y mezcla."""
import re
from sonido import *
# ---- sonidos propios
def aullido(t, d=2.0, g=.05, f0=330, f1=560, pan=0):   # lobo: sube, se sostiene y cae, con eco
    u = seg(d); x = u / d; f = f0 + (f1 - f0) * np.sin(np.minimum(x / .30, 1) * np.pi / 2) - (f1 - f0) * .75 * np.maximum(0, (x - .72) / .28) ** 1.5 + 7 * np.sin(u * 32) * np.minimum(x * 2, 1); q = PI2 * np.cumsum(f) / sr
    y = (np.sin(q) + .42 * np.sin(2 * q) + .20 * np.sin(3 * q) + .05 * fil(rui(u), [500, 1800], 'band')) * np.minimum(u / .18, 1) * np.minimum((d - u) / .45, 1)
    for k, a in ((0, 1), (.27, .30), (.55, .15)): pon(y, t + k, g * a, pan * (1 - k))
def ladra(t, g=.10, f=420): u = seg(.13); q = PI2 * np.cumsum(f * np.exp(-u * 5) + 90) / sr; [pon(np.tanh(3 * (np.sin(q) + .5 * np.sin(2.01 * q) + .4 * fil(rui(u), [600, 3000], 'band'))) * np.exp(-u * 20) * np.minimum(u / .006, 1), t + k, g) for k in (0, .22)]
def gruñe(t, d=.8, g=.09): u = seg(d); pon(fil(np.tanh(4 * np.sin(PI2 * 62 * u + 2 * np.sin(PI2 * 23 * u))) + .5 * rui(u), [90, 900], 'band') * (.7 + .3 * np.sign(np.sin(PI2 * 27 * u))) * np.minimum(u / .08, 1) * np.minimum((d - u) / .15, 1), t, g)
def rasguño(t, g=.34):
    for k in range(3): u = seg(.20); pon(fil(rui(u), [900 + 500 * k, 7000], 'band') * np.sin(np.pi * u / .2) ** .6 * (1 + .6 * np.sin(u * 420)), t + k * .035, g * .6, (-.4, 0, .4)[k])
    golpe(t + .06, g, 40, 4)
def pajaros(t, d, g=.012):
    q = t + .2
    while q < t + d - .4: a = r.uniform(2300, 3600); [desliza(q + i * .11, .08, a, a * r.uniform(1.1, 1.35), g, 20) for i in range(r.randint(2, 5))]; q += r.uniform(.9, 2.0)
def noche(t, d): viento(t, d, .030); [grillo(q, .9, .010) for q in np.arange(t + .1, t + d - 1, 1.9)]
def pasos(t, d, p=.22, g=.10): [paso_s(q, g) for q in np.arange(t, t + d, p)]
def tren(t, d, g=.05): u = seg(d); pon(fil(rui(u), [200, 1500], 'band') * (.5 + .5 * np.abs(np.sin(u * 17))) * np.minimum(u / .2, 1) * np.minimum((d - u) / .2, 1), t, g)
def cascos(t, d): [paso_s(q + k, .22) for q in np.arange(t, t + d, .42) for k in (0, .10, .21)]
def nana(t, ns=(76, 72, 69, 71, 72, 69, 64), p=.5, g=.045): cajita(t, ns, p, g)
# ---- musica (calla justo antes de los remates)
tenso(0, P(1, 4) - .10, puls=.3); tenso(P(1, 4) + .1, F(1), puls=.2, g=1.2); travieso(L(2), P(2, 2) - .1, 116); tenso(P(2, 2), P(2, 7) - .15, puls=.3); tenso(P(2, 9), P(2, 13) - .1, puls=.5); tenso(P(2, 13), F(2), puls=0, g=.7)
tierno(L(3), F(4), 70, MEN); travieso(L(5), P(5, 9) - .2, 100); fiesta(L(6), F(6), 128); travieso(L(7), F(8) - .3, 116)
fiesta(L(9), P(9, 14), 112); travieso(P(9, 14), F(12), 104, MAY); marcha(L(13), F(14), 138); marcha(L(15), F(16), 128); tenso(L(17), F(17), puls=0, g=.8); travieso(L(18), F(18), 92); tenso(L(19), F(21), puls=.5); tenso(L(22), P(22, 4) - .15, puls=0); travieso(L(23), F(23), 112)
travieso(L(24), P(25, 5) - .2, 104); travieso(P(25, 5), F(25), 96, MAY); maravilla(L(26), F(27), 0, .9); travieso(L(28), F(28), 104); maravilla(P(29, 3), P(29, 14), -3, .8); travieso(P(29, 14), F(30), 104, MAY)
tenso(L(31), F(32), puls=.4); tenso(L(33), P(33, 4) - .1, puls=.33); tierno(L(34), F(35), 78, MAY, 0, 1, 1); marcha(L(36), F(37), 108)
fiesta(L(38), F(38), 118); travieso(L(39), P(39, 10), 104, MAY); marcha(P(39, 10), F(40), 124); travieso(L(41), F(41), 92); ranchero(L(42), F(43), 172); travieso(L(44), P(45, 14) - .2, 108); travieso(L(46), F(47), 100, MAY)
maravilla(L(48), F(48), 2, .8); marcha(L(49), F(50), 112); travieso(L(51), F(52), 108, MAY)
tierno(L(53), P(53, 11) + 1.0, 76, MAY, 0, 1.1, 1); fiesta(L(54), F(54), 120); travieso(L(55), P(55, 6) - .1, 112); maravilla(L(56), P(56, 17), -2, .9); tierno(P(56, 17), F(56), 80, MAY, 0, 1, 1); travieso(L(57), F(58), 108); pon(nota(98, 1.0, 3), L(59), .05)
tenso(L(60), F(60), puls=0, g=.7); tenso(L(62), F(62), puls=0, g=.6); tenso(L(63), F(63), puls=.33, g=1.1)
# primer cobro
tenso(L(64) + .1, F(64), puls=.25); marcha(L(65), F(65), 132); marcha(L(66), F(66), 112); ranchero(L(67), P(67, 14) - .1, 170); fiesta(P(67, 14), F(67), 130); travieso(L(68) + .6, F(68), 108)
maravilla(L(69), F(69), 0, .9); travieso(L(70), F(71), 104, MAY); marcha(L(72), F(72), 116); travieso(L(73), P(73, 4) - .2, 100); travieso(L(74), F(74), 92)
tenso(L(75), F(75), puls=.25); marcha(L(76), F(76), 118); travieso(L(77), F(79), 104, MEN); fiesta(L(80), P(80, 4) - .1, 124); travieso(P(80, 4), F(81), 92)
marcha(L(82), F(82), 110); tenso(L(83), F(83), puls=.5, g=.9); travieso(L(84), F(84), 92); tierno(L(85), P(85, 9), 78, MAY, 0, 1, 1); maravilla(P(85, 9), F(85), 2, 1)
tenso(L(86), F(86), puls=0); tenso(L(87), P(87, 9) - .2, puls=.33); tierno(L(88), F(88), 78, MAY, 0, 1.1, 1)
tierno(L(89), F(89), 66, MEN, 0, .9); tierno(L(90), F(90), 70, MAY, 0, 1.0, 1); tenso(L(91), F(91), puls=.33); travieso(L(92), F(93), 100); fiesta(L(94), F(94), 126)
# segundo cobro
tenso(L(95) + .1, F(95), puls=.25); travieso(L(96), P(96, 7), 104, MAY); travieso(L(97) + 1.3, F(98), 108)
travieso(L(99), F(99), 92, MEN); travieso(L(100), F(101), 100, MAY); tenso(L(102), P(102, 12) - .15, puls=.33); tenso(L(105), F(106), puls=.5, g=.8)
tierno(L(107), F(107), 64, MEN, 0, 1); tierno(L(108), F(108), 80, MAY, 0, 1, 1); tierno(L(109), F(110), 70, MEN, 0, .9); tierno(L(113), F(113), 60, MEN, 0, .8)
tenso(L(114), F(114), puls=0, g=.9); tierno(L(115), F(115), 74, MAY, 0, 1, 1); tenso(L(116), F(116), puls=.5); nana(L(117) + 2.0, (76, 72, 69, 71, 72, 69, 64, 67, 69, 65, 60, 64), .62, .040); tierno(L(118), P(118, 23), 76, MAY, 0, 1, 1); tenso(P(118, 23), F(118), puls=0, g=.7)
tierno(L(119), F(120), 66, MEN, 0, .8); tierno(P(121, 0), F(121) + .4, 80, MAY, 0, 1.1, 1)
travieso(L(122), F(122), 108); travieso(L(123) + 1.0, P(123, 9), 104); tenso(L(124), F(124), puls=.5); travieso(L(125), F(125), 104); marcha(L(126), F(126), 100); tierno(L(127), F(127), 64, MEN, 0, 1)
# lo que no sale en las peliculas
maravilla(L(128), F(128), 0, 1); tierno(L(129), F(130), 66, MEN, 0, 1); tierno(L(131), F(132), 62, MEN, 0, .9); tierno(L(133), F(133), 60, MEN, 0, 1); cajita(L(134) + .3, (69, 72, 76, 74, 72, 69, 71, 67), .85, .050); cajita(L(136), (76, 72, 69, 64), .5, .035)
tenso(L(137), F(137), puls=0, g=.6); tierno(L(139), F(139), 58, MEN, 0, .8); marcha(L(140), F(140), 128); travieso(L(142), F(142), 112)
# tercer cobro
tenso(L(143) + .1, F(143), puls=0, g=.9); tierno(L(144), F(145), 64, MEN, 0, 1.0); marcha(L(146), F(147), 100); travieso(L(148), P(148, 9) - .1, 100, MAY); tenso(P(148, 9), F(148), puls=0); travieso(L(149), P(149, 10) - .1, 104, MAY)
ranchero(L(152), P(152, 10) - .1, 160); travieso(L(153), F(153), 92, MEN); tierno(L(154), F(154), 72, MEN, 0, .9); tierno(L(155), F(155) + .1, 58, MEN, 0, 1.1); travieso(L(156), F(156), 104)
tenso(L(158), P(158, 8), puls=0, g=.7); tierno(P(158, 11), F(159), 84, MAY, 0, 1.2, 1); tierno(L(162), F(162), 60, MEN, 0, 1.2); tierno(L(163), P(163, 5), 62, MEN, 0, .8); travieso(P(163, 5), P(163, 13), 104, MAY); tenso(P(163, 13), F(163), puls=.5); tierno(P(165, 1), F(165), 56, MEN, 0, .7)
tenso(L(166), P(166, 10) - .1, puls=.25, g=1.2); tenso(L(168), F(168), puls=0, g=.6); tierno(L(170), F(170), 64, MEN, 0, 1.0, 1); tierno(L(171), P(172, 3), 68, MAY, 0, 1.0); tierno(P(172, 3), F(173) + .4, 76, MAY, 0, 1.4, 1)
# la respuesta
maravilla(L(174), F(174), 0, 1.1); tenso(L(175), P(175, 7) - .1, puls=0, g=.8); fiesta(P(175, 7), P(175, 17), 112); tenso(P(175, 17), F(175), puls=0, g=.6); tierno(L(176), F(176), 72, MAY, 0, 1.1, 1); tierno(L(177), F(177), 66, MAY, 0, 1.2, 1); tierno(L(178), F(178) + .3, 60, MAY, 0, 1.1, 1)
fiesta(L(180), F(180), 116); travieso(L(181), F(181), 112, MAY); tierno(L(182), F(183), 80, MAY, 0, 1.1, 1); travieso(L(184), F(185), 100, MAY); ranchero(L(186), F(186) + .3, 168); fiesta(L(187), F(187), 132); travieso(L(189), F(189) + .4, 112, MAY)
# ---- un soplo en cada corte
cortes = sorted({round(L(int(a)) - .06 if q == 'i0' else P(int(a), int(b)) - .05, 2) for f in (1, 2, 3) for q, a, b in re.findall(r"(?:S\(|\(S, )(i0|p)\((\d+)(?:, (\d+))?\)", open(f'{EP}/acto{f}.js').read())})
calla = [(L(134), F(135) + .3), (L(155), F(155)), (L(160), F(161)), (L(165), F(165)), (L(177), F(178))]
for i, t in enumerate(cortes): soplo(t, .20, (900, 5200) if i % 2 else (600, 3600), .012 if any(a <= t <= b for a, b in calla) else .045, .5 if i % 2 else -.5)
# ---- ambientes
for a, b in ((P(1, 4), F(1)), (P(3, 5), P(3, 14)), (P(19, 1), P(20, 5)), (L(31), F(35)), (L(60), F(63)), (L(97), F(97)), (P(126, 13), F(126)), (P(127, 5), F(127)), (P(128, 4), P(128, 8)), (L(137), F(139)), (L(158), F(158)), (L(160), F(160)), (L(166), F(171)), (L(173), F(173))): noche(a, b - a)
for a, b in ((L(2), P(2, 2)), (L(9), F(12)), (P(30, 0), F(30)), (P(24, 0), F(25)), (P(48, 0), F(48)), (P(66, 16), F(66)), (L(69), F(69)), (P(70, 3), F(70)), (P(72, 7), P(72, 12)), (L(94), F(94)), (P(98, 5), F(98)), (P(128, 8), F(128)), (P(163, 5), P(163, 13)), (P(172, 3), P(172, 14)), (P(178, 8), F(178)), (L(180), F(183))): pajaros(a, b - a)
for a, b in ((L(22), F(22)), (L(86), F(88)), (L(89), F(91)), (P(107, 0), F(107)), (P(108, 8), F(108)), (L(129), F(130)), (L(134), F(135) + .4)): viento(a, b - a + .3, .050)
for a, b in ((P(85, 4), P(85, 13)), ): flama(a, b - a, .035)
for a, b in ((L(152), P(152, 10)), (P(155, 9), P(155, 12))): murmullo(a, b - a, .04); plato_r(a + .4, .05); plato_r(a + 1.1, .04)
# ---- efectos: gancho y arranque
vuela(0, 1.2, .08); sube(P(1, 3), .35, .05); golpe(P(1, 4) - .04, .42, 38, 4); aullido(P(1, 6) + .1, 1.5, .030, 300, 500, -.4); golpe(P(1, 8) - .03, .44, 36, 4)
pop(P(2, 0) + .1, .10); rasguño(P(2, 7) - .04, .40); [golpe(P(2, k) - .03, .30, 46, 5) for k in (9, 11, 13)]; rechina(P(2, 13) + .4, .8, .02)
aullido(P(3, 5) - .1, 1.6, .025, 300, 480, .5); cuenta(P(3, 10), .5, .03); golpe(P(3, 10) + .4, .26, 46, 5); golpe(P(5, 11) - .02, .40, 40, 4); fanfarria(P(6, 0), .045); papel(P(6, 0) + .5, .10); cuenta(P(6, 2), .8, .03); clic(P(6, 10) + .32, .45); golpe(P(6, 10) + .32, .22, 80, 8); latido(L(7) + .1, .14); clic(F(8) + .05, .4); prende(F(8), .5, .05)
magia(L(9), .035, 12); ding(P(9, 2), (1046, 1318), .05); telefono_t = L(11) - .06; [zumba(telefono_t + k, .26, .025, 425) for k in (0, .34)]; rechina(P(12, 3) + .5, 1.0, .025); pop(P(9, 14), .10)
tren(L(13), F(16) - L(13), .055); [rechina(q, .25, .015) for q in np.arange(L(13) + .3, F(16), .9)]; bocina(P(14, 4), .25, .04); freno(L(17) - .05, .24); golpe(L(17) + .25, .36, 60, 6); gas_s(L(17) + .3, .9, .06); grillo(P(17, 9) + .3, .6, .03)
interr(L(19), .30); [desliza(P(19, 1) + k, .30, 600, 260, .05) for k in (.1, .7, 1.3)]; pon(nota(311, .8, 4), P(19, 8), .08); vidrio(L(20) + .4, .03, 5); ding(P(20, 6), (1318, 988), .05); desliza(L(22), 1.1, 420, 90, .06); golpe(P(22, 0), .26, 40, 4); golpe(P(22, 4), .30, 44, 5)
[paso_s(P(24, 4) + k, .30) for k in (0, .35, .7)]; gruñe(P(24, 4) + .2, .9, .06); [desliza(P(24, 7) + k, .16, 420, 360, .05) for k in (.9, 1.15)]; gas_s(L(25) + .2, 1.1, .05); ding(P(27, 1), (1046, 1568), .05); interr(P(28, 1), .18); magia(P(29, 4), .045, 12); latido(P(29, 6), .16); soplo(P(29, 18), .4, (500, 3000), .10); plop(P(29, 18) + .28, .16); clic(P(30, 6) + .9, .2)
pasos(P(31, 3), 1.4, .34, .12); [soplo(P(31, 9) + k, .16, (800, 3500), .08) for k in (.1, .45, .8, 1.15)]; gruñe(P(33, 4) - .1, .7, .06); [plop(L(34) + k, .10) for k in (.25, .75, 1.2, 1.65)]; [plop(L(35) + k, .06) for k in (.3, .9)]; teclas(L(36) + .2, .5, .12)
[pop(P(37, 6) - .1 + i * .11, .10) for i in range(7)]; cuenta(P(37, 9) + .3, 1.2, .025); aullido(P(37, 14), 1.4, .022, 320, 520, .4)
[muerde(L(38) + k, .05) for k in (.6, 1.2)]; plop(P(39, 0), .12); cuenta(P(39, 10), .5, .03); golpe(P(39, 11), .22, 46, 5); cuenta(P(39, 18), .7, .03); golpe(P(39, 20), .28, 42, 5); pon(nota(196, .5, 5), P(41, 1), .08); rechina(P(42, 3) - .1, .3, .03); golpe(P(42, 3) + .15, .28, 80, 8); [muerde(P(42, 5) + k, .10) for k in (.3, .9, 1.6, 2.3)]
desliza(L(43) + .95, .45, 700, 240, .06); golpe(L(43) + 1.42, .24, 80, 9); pasos(P(45, 5), 1.4, .2, .09); splash(P(45, 16) + .05, .16); [plop(P(45, 16) + k, .12) for k in (.1, .25, .42)]
sube(L(48) + 1.0, .8, .05); magia(L(48) + 1.9, .04, 10); pasos(P(48, 11), 1.0, .16, .08); golpe(P(48, 11) + 1.33, .20, 90, 9); cuenta(P(49, 8), .4, .03); [pop(L(50) + .25 + i * .55, .09) for i in range(5)]; golpe(P(50, 13), .30, 44, 5); pop(P(51, 3), .10); golpe(P(52, 5) - .02, .24, 50, 6)
ding(P(53, 11), (784, 988, 1174), .06, .1); fanfarria(P(54, 4) - .05, .045); golpe(P(55, 5) + .85, .30, 50, 5); [clic(P(55, 5) + .85 + i * .06, .3) for i in range(6)]; [golpe(P(55, 5) + 1.5 + i * .11, .12, 110, 12) for i in range(5)]; papel(L(56) + .1, .08); pasos(P(56, 7), 2.6, .17, .07); [pop(P(56, k), .14) for k in (18, 19, 22)]; golpe(P(57, 7), .22, 60, 7); metal(48, P(58, 2), .5, .05); interr(L(59), .20)
aullido(P(61, 0) + .9, 1.4, .012, 300, 420, .6); pop(P(62, 2), .08); sube(P(63, 3), 1.6, .05); rasguño(F(63) - .1, .22)
# ---- el cuerpo
rasguño(L(64) - .10, .24); pasos(L(65), 1.4, .13, .16); golpe(P(65, 9), .30, 44, 5); cuenta(P(66, 11), .6, .03); golpe(P(66, 13), .30, 42, 4); golpe(P(67, 9) + .12, .22, 120, 11); soplo(P(67, 9) + .3, .4, (400, 3000), .10); bocina(P(67, 14), .5, .035); golpe(L(68) + .10, .42, 62, 6); [paso_s(P(68, 2) + k, .20) for k in (.1, .45, .8, 1.15)]
[soplo(L(69) + k, .20, (800, 3500), .08) for k in (.3, .65, 1.0, 1.35)]; magia(P(69, 3), .04, 10); cuenta(P(70, 4), .7, .03); pasos(P(70, 5), 2.5, .28, .07); ding(P(70, 17), (1046, 1318), .05); [ding(L(72) + .7 + i * .15, (1318,), .05) for i in (0, 1)]; pon(nota(196, .4, 7), L(72) + 1.0, .08); pasos(P(72, 18), 1.4, .10, .13); [soplo(L(73) + k, .16, (800, 3500), .07) for k in (.1, .4)]; eructo(P(73, 4) + .15, .7, .16); ding(P(73, 0) + .7, (1318, 1760), .04)
cascos(L(75), 2.2); golpe(P(75, 5), .24, 50, 5); cuenta(P(76, 4), .7, .025); [golpe(P(76, k), .24, 46, 6) for k in (10, 13)]; cascos(P(76, 15), 1.2); plop(L(79) + .1, .10); [muerde(L(80) + k, .10) for k in (.3, .8, 1.4, 2.2)]; [plop(L(81) + k, .09) for k in (.2, .5, .8, 1.1)]
cuenta(P(82, 5), .7, .03); golpe(P(82, 8), .22, 46, 5); desliza(P(82, 13) + .1, 1.0, 620, 210, .06); [pop(L(83) + .1 + i * .04, .05) for i in range(10)]; golpe(P(83, 2), .28, 44, 5); [papel(P(83, 10) + i * .25, .08) for i in range(4)]; [clic(P(83, 17) + .35 + i * .32, .3) for i in range(4)]; apaga(P(83, 17) + 1.2, .8, .06)
flama(P(85, 4), .5, .09); magia(P(85, 13), .045, 12); ding(P(85, 14), (784, 1174, 1568), .05); vidrio(L(86) + .2, .05, 8); [pon(nota(r.uniform(1500, 1900), .03, 60), q, .05) for q in np.arange(P(86, 4), P(87, 9), .085)]; pasos(L(88), 1.8, .2, .08); [plop(P(88, 7) + i * .12, .06) for i in range(6)]
pasos(P(89, 9), 1.5, .3, .09); [ladra(t, .045, f) for t, f in ((P(89, 14) + .2, 430), (P(90, 0) + 1.0, 520), (P(90, 0) + 1.5, 380))]; golpe(P(90, 12), .26, 40, 4); [desliza(L(91) + i * .8, .75, 620 if i % 2 else 820, 820 if i % 2 else 620, .018) for i in range(4)]; [ladra(P(91, 5) + k, .11, f) for k, f in ((0, 420), (.45, 340), (.9, 480), (1.3, 400))]; gruñe(P(91, 5) + .2, 1.2, .05); caja_r(P(93, 4), .06); ding(P(94, 6) + .1, (1568, 2093, 2637), .06); clic(P(94, 6), .4); [zumba(P(94, 9) + k, .16, .025, 425) for k in (0, .26, .52)]
# ---- las palabras
rasguño(L(95) - .10, .26); [pop(P(96, 4) + i * .045, .035) for i in range(18)]; vidrio(P(96, 7) + .1, .06, 8); aullido(L(97) + .3, 1.2, .025, 380, 620, .4); golpe(P(97, 3), .18, 60, 7)
[clic(t, .10) for t in np.arange(L(99), F(100), .30)]; golpe(P(99, 9), .24, 50, 5); [desliza(P(99, 15) + k, .10, 500, 760, .04) for k in (.2, .4)]; plato_r(P(100, 10) + .2, .05); plato_r(P(100, 11) + .3, .05); cuenta(P(102, 2), .3, .03); [desliza(P(102, 9) + k, .12, 420, 640, .05) for k in (0, .2, .5, .7)]; golpe(P(102, 12) - .02, .46, 38, 4); interr(P(102, 12), .30); golpe(L(103), .20, 60, 6); golpe(L(104) + .70, .34, 80, 8); papel(L(104) + .66, .16)
[clic(t, .09) for t in np.arange(L(105), F(106), .5)]; agua_s(P(106, 6), 2.0, .02, (3000, 8000)); ding(P(107, 1), (523, 784), .05); pasos(P(107, 4), 2.4, .36, .09); ding(P(107, 17), (659, 784), .05); burbujas(L(108), 2.0, 18, .05); plop(L(108) + 1.1, .16); pasos(P(108, 8), 2.0, .15, .09)
[papel(P(109, 5) + i * .35, .10) for i in range(5)]; cuenta(P(109, 8), .4, .025); flama(P(109, 10), 1.8, .015); [golpe(P(111, k) - .02, .24, 60, 6) for k in (0, 2)]; pon(nota(196, .9, 3), L(112) + .2, .06); [papel(P(113, 0) + i * .3, .06) for i in range(3)]; apaga(P(113, 7), 1.0, .05)
[ladra(t, .05, f) for t, f in ((L(114) + .8, 420), (P(114, 5) + 1.0, 520), (P(114, 18) + .1, 400), (P(114, 18) + .8, 340))]; pasos(P(114, 10), 1.6, .24, .07); [pop(P(115, 6) + .45 + i * .5, .08) for i in range(3)]; rechina(P(116, 1), 1.6, .030); golpe(F(116) - .1, .26, 70, 7)
cuenta(P(117, 8), .7, .02); [ding(P(118, 0) + .4 + i * .22, (784 * 2 ** (i / 12),), .035) for i in range(8)]; desliza(P(118, 7) + .4, 1.8, 300, 760, .025); desliza(P(118, 23) + .1, .9, 300, 360, .03); golpe(P(118, 23) + .9, .20, 44, 5); ding(P(121, 4), (659, 988, 1318), .06, .12)
golpe(P(122, 0), .20, 60, 7); papel(P(122, 9), .10); clic(P(122, 14), .35); interr(L(123), .32); clic(P(123, 2) + .1, .4); golpe(P(123, 11) + .20, .46, 56, 6); [papel(L(124) + k, .10) for k in (.1, .5, .9)]; moneda(P(124, 6) + .5, 8, .05); caja_r(P(124, 7) + .2, .05); [papel(P(126, 8) + i * .2, .08) for i in range(3)]; [soplo(L(127) + .5 + i * .25, .3, (300, 2500), .08) for i in (0, 1)]
# ---- la loba
aullido(P(128, 6) - .2, 1.5, .030, 340, 560, -.3); [soplo(P(128, 8) + k, .16, (800, 3500), .05) for k in (.2, .5)]; pasos(P(129, 0), 3.4, .62, .10); golpe(P(131, 13), .24, 42, 4); flama(P(133, 10), 3.0, .012); gas_s(P(133, 16) + .3, .5, .02); papel(P(134, 5), .08); soplo(P(134, 5) + .4, .7, (300, 1800), .08)
cascos(L(140) - .05, 2.4); gruñe(L(141) - .05, .9, .13); [paso_s(P(142, 6) + k, .22) for k in (0, .16, .33, .5, .7)]; rechina(P(142, 9), .5, .02)
# ---- el lugar
rasguño(L(143) - .10, .32); rechina(P(143, 5) + .2, 1.0, .02); golpe(P(144, 8) - .02, .24, 42, 4); [desliza(t, .32, 520, 470, .030, 60) for t in (P(144, 11) + .6, P(145, 11) + .4, P(145, 12) + .3)]; clic(P(146, 4), .4); cuenta(P(146, 7), .4, .025); [golpe(t, .40, 58, 6) for t in (P(147, 8) - .08, P(147, 15) + .04)]
[clic(t, .22) for t in np.arange(L(148) + .2, P(148, 5), .24)]; ding(P(148, 9), (988, 740), .05); [pon(nota(H(n), .25, 6), L(149) + .1 + i * .2, .04) for i, n in enumerate((64, 67, 71, 67, 64, 67, 71, 74, 71))]; murmullo(L(149), 2.1, .04); golpe(P(149, 10) + .72, .50, 62, 6); vidrio(P(149, 10) + .72, .12, 14); [golpe(P(149, 10) + 1.1 + i * .14, .10, 130, 12) for i in range(4)]; chispazo(P(149, 10) + .75, .5, .06); interr(L(151), .18)
[muerde(L(152) + k, .09) for k in (.6, 1.3, 1.9)]; caja_r(P(152, 10), .07); golpe(P(152, 11) - .02, .52, 40, 4); pum(P(152, 11), .25); pasos(L(154), 1.0, .26, .10); moneda(P(154, 5), 4, .035); papel(P(154, 12), .08); golpe(P(154, 14) - .02, .24, 48, 5); [desliza(P(154, 16) + i * .14, .10, 460, 380, .03) for i in range(5)]
pasos(L(157), 1.0, .28, .10); pasos(L(158), 1.3, .30, .08); aullido(P(158, 5) - .2, 1.7, .050, 230, 400); [aullido(P(158, 12) + k, d, g, a, b, q) for k, d, g, a, b, q in ((.15, 1.8, .034, 320, 540, -.7), (.40, 1.8, .034, 360, 610, .7), (.70, 1.6, .028, 290, 480, .2), (.95, 1.5, .024, 400, 660, -.3))]; [soplo(P(160, 7) + k, .18, (800, 3500), .05) for k in (0, .4)]
golpe(P(162, 6), .26, 40, 4); [plop(P(163, 5) + .3 + i * 1.11, .10) for i in range(3)]; pierde_t = P(163, 12); pon(nota(311, .5, 6), pierde_t, .06); chispazo(P(163, 13) + .15, .4, .05); [latido(P(163, 16) + i * .9, .16) for i in range(4)]; [zumba(q, .30, .016, 425) for q in np.arange(P(165, 1), F(165), .62)]
pasos(L(166), 3.7, .15, .16); [soplo(q, .22, (500, 2500), .05) for q in np.arange(L(166), P(166, 10), .45)]; aullido(P(166, 10) - .1, 1.1, .030, 340, 560); [aullido(L(167) + k, 1.7, g, 330, 560, q) for k, g, q in ((.9, .014, .6), (1.3, .007, -.6))]
prende(P(168, 3), .9, .035); magia(P(170, 5), .035, 10); latido(P(170, 5), .16); latido(L(171), .18); golpe(P(172, 0) - .02, .20, 40, 4); [magia(P(172, k), .022, 7) for k in (3, 6, 10)]; cuenta(P(172, 3), 1.8, .016); plato_r(P(172, 16), .06)
# ---- la respuesta
golpe(P(174, 1) - .02, .28, 42, 4); golpe(P(175, 4), .30, 42, 4); ding(P(175, 9), (1046, 1318, 1568), .05); [pop(P(175, k), .12) for k in (12, 15, 18)]; [latido(P(176, 10) + i * .9, .10) for i in range(2)]; ding(P(177, 15), (784, 988, 1174), .04, .12)
clic(P(179, 3) + .1, .4); soplo(P(179, 5), .4, (400, 3000), .10); pasos(L(180), 1.4, .14, .16); golpe(P(180, 3) - .05, .20, 70, 7); [plato_r(t, .08) for t in (P(180, 3), P(181, 6))]; burbujas(L(181), 2.2, 8, .025); [soplo(L(184) + k, .16, (800, 3500), .08) for k in (.1, .4, .75)]; plato_r(L(185) + .3, .06); [ding(P(186, 10) + k, (1046, 1568), .06) for k in (0, .16)]
fanfarria(L(187), .05); [plop(P(187, 4) + i * .1, .09) for i in range(4)]; muerde(L(188) + .05, .24); gruñe(L(188), .8, .09); rechina(L(188) + .15, .5, .03); golpe(P(189, 9) + .1, .24, 50, 5); tuba(F(189) - .2, .06)
mezcla()
