"""Sonido del video de los oceanos (44.1 kHz): voces + musica + efectos sintetizados.
python oceanos/audio.py voz_o.json CARPETA_VOCES SALIDA.wav tomas.json      (los instrumentos y efectos base son los de pensamientos/audio.py)"""
import json, sys
base = open('pensamientos/audio.py').read(); inst, resto = base.split("# ---- musica\nTD ="); mezcla = resto.split("# ---- mezcla\n")[1]
exec(inst.replace("D = 86.4", "D = 546.7"))
TOMAS = [(c[1], float(c[2]), float(c[3])) for c in json.load(open(sys.argv[4]))]
# ---- sonidos propios
def oleaje(t, d, g=.05):
    u = seg(d)
    for p, q in ((-.6, 0), (.6, 1.7)): pon(fil(rui(u), [250, 3200], 'band') * (.35 + .65 * np.maximum(0, np.sin(PI2 * u / 5.2 + q)) ** 2) * np.minimum(u / .3, 1) * np.minimum((d - u) / .3, 1), t, g, p)
def hondo(t, d, g=.05): u = seg(d); pon((np.sin(PI2 * 55 * u + 2 * np.sin(u * .9)) + .6 * np.sin(PI2 * 82.6 * u)) * np.minimum(u / .6, 1) * np.minimum((d - u) / .4, 1), t, g)
def bajo_agua(t, d, g=.06): u = seg(d); pon(fil(rui(u), [60, 420], 'band') * np.minimum(u / .3, 1) * np.minimum((d - u) / .3, 1), t, g); [burbuja(t + r.uniform(0, d), .022) for _ in range(int(d * 5))]
def hora(k, t):   # tarjeta de la hora: golpe, campana y tic tac
    golpe(t + .02, .42, 44, 4.5); clic(t + .02, .3); [pon(nota(f, 1.3, 3), t + .04, .045) for f in (523.2, 784, 1046.5)]; tictac(t + .30, t + 1.7, .17, .05); soplo(t, .5, (250, 2200), .12)
def chillido(t, d=.5, g=.03): desliza(t, d, 1500, 2300, g, 30); desliza(t + d * .7, d * .6, 2500, 1500, g * .7, 40)
def ballena_s(t, d=1.8, g=.05): desliza(t, d, 130, 260, g, 8); desliza(t + d * .8, d, 280, 110, g * .8, 6)
def telefono(t, n=2): [pon(np.sin(PI2 * 425 * seg(.55)) * np.minimum(seg(.55) / .02, 1) * np.minimum((.55 - seg(.55)) / .02, 1), t + i * .85, .04) for i in range(n)]
def chapoteo(t, g=.12): u = seg(.35); pon(fil(rui(u), [500, 5000], 'band') * np.exp(-u * 12), t, g); [burbuja(t + .05 + i * .05, g * .5) for i in range(4)]
def pierde(t): [pon(nota(H(n), .32, 7, (1, .4)), t + i * .16, .06) for i, n in enumerate((67, 64, 60))]
def mar_cae(t, d, g=.16): estruendo(t, d, g, (40, 700)); agua_s(t + d * .3, d * .7, g * .35, (500, 5000))
# ---- musica (calla justo antes de los remates)
tenso(0, P(1, 6) - .12, puls=.3, g=1.0); tenso(P(1, 6) + .1, 3.95, puls=.2, g=1.2); tenso(4.2, 6.15, puls=.2, g=1.1)
ranchero(7.2, 14.15, 172); travieso(14.4, 17.7, 104, MAY); travieso(17.8, 19.1, 104, MEN); travieso(22.2, 26.4, 126, MAY); tenso(26.6, 30.2, puls=.5)
fiesta(32.8, F(12) - .5, 126, MAY); travieso(36.3, 40.0, 104, MEN); tenso(41.0, 46.8, puls=.3); marcha(47.1, 54.3, 122); travieso(54.5, 60.4, 108, MEN)
maravilla(60.5, 68.7, 0, 1); tenso(68.9, 71.9, puls=.5); travieso(72.0, 76.8, 104, MEN); marcha(77.1, 86.0, 124); travieso(86.1, 87.2, 110, MAY); fiesta(87.4, 91.1, 132, MAY, 2)
ranchero(91.3, 98.5, 170); travieso(98.7, 103.3, 104, MAY); tenso(103.6, 108.6, puls=.5)
fiesta(110.7, 116.9, 128, MAY, 2); maravilla(117.0, 123.0, 2, 1.1); travieso(123.4, 128.0, 100, MAY); travieso(128.8, 133.1, 100, MAY, 3); tierno(133.2, 138.5, 84, MAY, 0, 1.0, 1); tenso(138.7, 144.2, puls=.5); travieso(144.5, 149.7, 104, MEN)
maravilla(152.2, 162.2, -3, 1.1); travieso(162.4, 170.1, 104, MEN); fiesta(170.3, 171.6, 138, MAY); travieso(172.5, 176.9, 118, MEN); maravilla(177.0, 182.3, 0, 1); travieso(182.6, 186.6, 88, MEN); tenso(186.8, 188.7, puls=0); ranchero(188.8, 192.6, 176)
tenso(195.0, 200.7, puls=.5); travieso(201.6, 205.1, 112, MEN); tenso(205.2, 209.4, puls=.33, g=1.1); tierno(209.6, 214.9, 66, MEN, 0, .8); marcha(215.1, 224.8, 116); travieso(224.9, 229.0, 104, MAY)
maravilla(229.2, 235.0, 3, 1.1); fiesta(235.1, 237.4, 136, MAY); tenso(237.5, 242.9, puls=.25); travieso(243.0, 245.7, 100, MEN); tictac(245.9, 249.2, .25, .04); fiesta(249.4, 252.7, 140, MEN); travieso(252.9, 254.9, 104, MAY)
travieso(257.2, 260.3, 100, MEN); maravilla(260.4, 269.6, 5, 1.2); tenso(269.8, 279.2, puls=.5); tierno(279.4, 287.2, 66, MEN, 0, 1); travieso(287.3, 301.3, 108, MEN)
maravilla(301.6, 309.7, -2, 1); maravilla(309.8, 313.7, -4, 1); travieso(313.8, 315.4, 104, MEN); tenso(315.5, 321.0, puls=.2, g=1.2); travieso(321.1, 325.8, 112, MAY)
maravilla(329.9, 338.0, -5, 1.1); fiesta(338.2, 342.2, 134, MAY); tenso(342.3, 345.9, puls=.33); travieso(346.5, 351.6, 96, MEN)
tenso(354.0, 361.8, puls=.5, g=1.1); tierno(362.2, 376.1, 66, MEN, 0, 1.1); tenso(376.3, 384.2, puls=0, g=.8); tierno(384.3, 388.4, 60, MEN, 0, .7); cajita(388.7, (76, 72, 69, 71, 69, 64), .75, .045); tierno(394.0, 396.2, 84, MAY, 0, 1.2, 1)
fiesta(396.3, P(128, 3) - .25, 134, MAY); tenso(405.1, 412.9, puls=.5, g=1.1); tenso(415.0, 416.9, puls=0, g=.6); tenso(417.4, 421.2, puls=.5, g=.6)
tierno(423.3, 429.1, 72, MEN, 0, 1.0); marcha(429.3, 433.1, 132); tenso(433.2, 445.7, puls=.25, g=1.2); travieso(445.9, 447.4, 100, MEN); tenso(447.5, 456.3, puls=.25, g=1.2); tierno(456.6, 464.2, 66, MAY, 0, 1.2); tenso(464.5, 467.1, puls=.166, g=1.3)
tenso(475.0, 480.2, puls=.166, g=1.4); tenso(480.3, 482.1, puls=.166, g=1.2); fiesta(482.2, 489.3, 144, MAY, 5); tierno(489.5, 500.2, 72, MAY, 5, 1.3, 1)
tierno(500.6, 510.7, 70, MEN, 0, 1.0); maravilla(510.8, 518.5, 0, 1.2); ranchero(518.8, 528.8, 172); fiesta(529.1, 533.7, 130, MAY); ranchero(534.1, 540.0, 160); tenso(540.2, 543.0, puls=.2, g=1.2)
# ---- cambios de toma y ambientes
for i, (l, t, d) in enumerate(TOMAS[1:]): soplo(t, .20, (900, 5200) if i % 2 else (600, 3600), .040, .5 if i % 2 else -.5)
oleaje(0, 1.7, .05); oleaje(7.2, 20.5, .035); oleaje(534.1, 9.0, .035); oleaje(500.6, 2.3, .03); oleaje(516.7, 8.3, .03); oleaje(526.6, 7.3, .03)
for a, b in ((31, 41), (47, 60.4), (68.9, 79), (82.7, 91.2), (98.7, 105.4), (123.4, 133.1), (138.7, 144.4), (235.1, 238.6), (311.3, 313.7), (330.2, 338.1), (342.3, 351.8), (412.8, 423.2)): viento(a, b - a, .035)
for a, b in ((109, 123.3), (133.2, 138.6), (144.5, 155.2), (155.3, 158), (162.4, 172.0), (193.3, 197.9), (201, 205.1), (215.1, 216.9), (220, 221.4), (224.9, 226), (227.6, 229.1), (243, 250.7), (252.9, 263.6), (267, 269.6), (278.1, 279.3), (287.3, 290.5), (293.6, 301.5), (313.8, 315.4), (321.1, 330.1), (338.2, 340.8), (352.2, 356.6)): motor(a, b - a, .022, 58, 66)
for a, b in ((150.4, 188.6), ): hondo(a, b - a, .022)
for a, b in ((358, 396.2), ): agua_s(a, b - a, .018)
for a, b in ((396.3, 435.8), (438.2, 445.8), (447.5, 450.6), (452.6, 456.5), (460, 461.5), (471.2, 474.9)): agua_s(a, b - a, .022, (150, 1400))
for a, b in ((480.3, 500.5), (512.7, 514.3), (525.1, 526.5)): bajo_agua(a, b - a, .07)
for k, t in ((1, 31.0), (3, 108.95), (6, 150.4), (12, 193.3), (15, 255.6), (20, 328.05), (23, 352.2)): hora(k, t)
# ---- efectos
golpe(P(1, 4) - .04, .38, 42, 4); sube(P(1, 5) - .3, .75, .06); golpe(P(1, 6) - .04, .50, 38, 4); apaga(P(1, 6), 1.0, .06); chapoteo(P(1, 8) + .1, .14); golpe(P(1, 8) - .04, .34, 46, 5)
chapoteo(4.35, .05); golpe(P(2, 8) - .04, .48, 40, 4); pierde(P(2, 8) + .35)
soplo(7.2, .6, (250, 1800), .10); pop(P(3, 1), .10); desliza(P(3, 1), .25, 500, 900, .04); ding(P(3, 5), (1046.5, 1318.5), .035); [desliza(P(3, 14) + .25 + k, .08, 700, 420, .05) for k in (0, .14)]; chillido(12.6, .3, .012)
pop(14.6, .10); [clic(14.8 + i * .09, .10) for i in range(8)]; ding(P(5, 6) + .1, (1568, 2093), .045); rechina(18.2, .3, .02); interr(P(7, 1) - .02, .45); golpe(P(7, 1), .25, 60, 6); grillo(20.8, 1.3, .035)
[paso_s(22.3 + i * .16, .14) for i in range(3)]; golpe(22.3, .24, 80, 9); clic(24.7, .3); desliza(25.4, .3, 300, 800, .04); golpe(P(11, 4) - .04, .40, 40, 4); mar_cae(27.8, 2.6, .07); apaga(28.6, 1.4, .05)
desliza(33.5, 1.5, 300, 1100, .045); golpe(F(12) - .35, .55, 60, 6); pum(F(12) - .35, .30); [papel(F(12) - .30 + i * .08, .07) for i in range(4)]; [desliza(36.4 + i * .3, .2, 900, 600, .02, 10) for i in range(2)]; grillo(40.3, .5, .03)
cuenta(41.4, 1.5, .035); golpe(P(16, 6), .28, 44, 5); mar_cae(41.0, 2.5, .05); desliza(44.1, .8, 200, 800, .05); golpe(45.0, .30, 50, 6); [pop(45.1 + i * .06, .04) for i in range(12)]
[paso_s(47.1 + i * .15, .14) for i in range(6)]; cuenta(51.7, 1.5, .035); [plop(51.8 + i * .09, .05) for i in range(20)]; golpe(P(18, 11), .30, 44, 5); splash(53.3, .14); pierde(56.3); golpe(57.4, .22, 60, 7)
desliza(60.6, 1.0, 900, 300, .04); golpe(P(22, 10) - .04, .32, 46, 5); [paso_s(64.2 + i * .24, .12) for i in range(9)]; ding(P(23, 9) + .3, (1318.5, 1760), .05); desliza(66.9, .9, 700, 240, .05); golpe(P(24, 4) + .1, .28, 48, 5); bocina(69.0, .9, .05, (110, 146)); pum(70.3, .25)
[plop(72.4 + i * .3, .05) for i in range(4)]; llanto(75.4); golpe(77.2, .24, 60, 6); desliza(80.2, 1.3, 700, 160, .06); golpe(81.7, .36, 42, 4.5); pop(84.6, .14); destapa(85.0, .10); bocina(87.45, .28, .06, (392, 494)); bocina(87.8, .4, .06, (392, 494)); fanfarria(88.1, .05)
rechina(89.2, .5, .03); chispazo(89.4, .5, .05); [clic(90.15 + k, .4) for k in (0, .12)]; golpe(90.25, .30, 120, 10); plato_r(90.27, .14); plato_r(90.42, .09); golpe(93.8, .26, 80, 8); vidrio(93.85, .05, 6); golpe(P(34, 0), .30, 55, 5)
[desliza(100.7 + k, .08, 700, 420, .06) for k in (0, .14)]; pierde(102.4); [ding(P(38, k) + .1, (1046.5, 1568), .05) for k in (2, 5)]; vidrio(P(38, 5) + .2, .05, 6); golpe(P(38, 11) - .04, .34, 42, 4); ding(P(38, 11) + .2, (622, 466), .05, .16)
desliza(P(39, 10) - .3, 1.2, 380, 160, .04); vuela(111.9, 1.4, .06); magia(113.8, .035, 12); bocina(114.8, .3, .04); estruendo(115.6, 1.3, .06); soplo(117.0, .4, (300, 2500), .12); golpe(P(41, 1) - .04, .40, 38, 3.5); estruendo(P(41, 1), 1.8, .10); flama(P(41, 1) + .2, 1.6, .05); magia(121.8, .03, 10)
[chapoteo(t, .12) for t in (124.0, 124.8, 125.5)]; magia(127.0, .03, 8); golpe(128.1, .26, 60, 7); magia(P(45, 3), .035, 12); chapoteo(130.6, .06); clic(P(47, 6) + .45, .5); golpe(P(47, 6) + .46, .14, 120, 12); chapoteo(133.9, .08)
cuenta(138.9, 1.5, .035); golpe(P(48, 6) - .04, .30, 44, 5); [plato_r(140.6 + i * .25, .04) for i in range(8)]; pierde(143.4); [plato_r(142.9 + i * .12, .03) for i in range(4)]; [plop(146.5 + i * .3, .05) for i in range(3)]; chapoteo(148.7, .16); chapoteo(149.1, .10)
[pon(nota(H(n), 2.0, 2, (1, .3)), 152.8 + i * .16, .05, .4 * np.sin(i)) for i, n in enumerate((69, 73, 76, 81, 85))]; soplo(152.7, 1.0, (500, 6000), .09); golpe(P(52, 12) - .04, .24, 44, 5); magia(155.5, .03, 14); zumba(158.1, .9, .012, 120); clic(158.5, .2); [plop(159.15 + i * .11, .06) for i in range(5)]; pop(160.2, .10); desliza(161.4, .3, 420, 700, .04)
ding(164.3, (1046.5, 1318.5, 1568), .04, .1); magia(164.5, .025, 10); golpe(165.3, .26, 58, 6); ding(168.6, (1568, 2093), .035); freno(170.75, .16); golpe(171.1, .46, 50, 5); [desliza(171.15 + i * .16, .14, 260 + i * 40, 520 + i * 60, .07) for i in range(3)]; plato_r(171.2, .08)
chispazo(174.0, .9, .07); chispazo(176.0, .6, .05); [pon(nota(H(84 + (0, 7, 3, 10, 5)[i % 5]), .08, 30), 177.2 + i * .10, .020, .5 * np.sin(i)) for i in range(36)]; golpe(P(61, 0), .22, 46, 5); chispazo(181.1, .7, .05); [pon(nota(f, .25, 9), 183.9 + i * .18, .05) for i, f in enumerate((622, 466))]; golpe(P(64, 6) - .04, .34, 40, 4); grillo(186.2, .5, .025)
clic(P(65, 6) + .45, .4); ding(P(65, 6) + .5, (1568, 2093, 2637), .055); vidrio(191.2, .04, 6)
desliza(198.2, 1.3, 800, 180, .05); pop(P(67, 10) + .3, .14); desliza(P(67, 10) + .3, .25, 400, 700, .05); golpe(201.7, .28, 55, 6); viento(203.0, 6.2, .10); soplo(205.6, 1.2, (300, 2600), .14); soplo(206.9, 1.2, (300, 2600), .14); apaga(208.2, 1.0, .05)
[soplo(t, .5, (500, 2500), .06) for t in (211.0, 212.0, 213.0)]; [ding(P(71, 7) + i * .22, (1760 + 260 * i,), .035) for i in range(5)]; golpe(218.5, .26, 46, 5); cuenta(221.7, .7, .03); golpe(P(74, 3) - .04, .28, 46, 5); soplo(223.0, .5, (400, 3000), .10); viento(226.0, 1.6, .12); pierde(228.3)
desliza(229.3, 1.3, 300, 900, .06, 6); golpe(230.4, .36, 44, 4.5); soplo(P(77, 11), .5, (300, 3000), .10); ding(P(77, 17) + .2, (1046.5, 1318.5, 1568), .05); fanfarria(235.2, .04); golpe(236.3, .22, 90, 9); freno(237.5, .16); [ding(238.8 + i * .72, (523 * 2 ** (i / 6),), .05) for i in range(5)]
golpe(244.7, .34, 42, 4); clic(246.0, .2); [pop(t, .10) for t in (P(82, 3), P(82, 8))]; cuenta(248.3, .8, .03); golpe(249.4, .44, 40, 4); chispazo(249.45, .4, .05); gas_s(250.8, 1.7, .10); burbujas(250.9, 1.6, 14, .05); rechina(253.3, .3, .015); vidrio(253.6, .06, 8)
vidrio(257.6, .05, 6); golpe(P(85, 14) - .04, .20, 70, 8); pierde(259.6); estruendo(260.4, 2.6, .10); golpe(261.6, .30, 38, 3.5); cuenta(263.9, 1.5, .03); ding(P(86, 13), (1046.5, 1568), .04); llanto(268.4)
soplo(271.0, .6, (300, 2500), .07); [pop(271.4 + i * .35, .05) for i in range(5)]; pierde(273.7); [plop(274.6 + i * .08, .06) for i in range(10)]; desliza(276.3, .7, 300, 900, .05); ding(277.0, (1318.5, 1760), .05); golpe(278.2, .18, 50, 6)
desliza(280.0, .8, 1400, 400, .04); plop(280.85, .14); agua_s(282.6, 1.6, .04); apaga(283.4, .9, .04); papel(284.5, .05); papel(284.9, .05); flama(285.5, 1.7, .05); golpe(289.6, .26, 56, 6); gas_s(290.8, 1.0, .05); ding(292.6, (1046.5, 1318.5, 1568), .05); magia(294.0, .03, 10); golpe(296.1, .28, 50, 5); golpe(P(96, 4), .22, 60, 7); golpe(P(96, 6), .26, 54, 6); grillo(300.5, .7, .03)
papel(301.6, .14); magia(302.0, .035, 14); golpe(P(98, 9) - .04, .30, 44, 5); agua_s(305.0, 2.6, .04); golpe(P(99, 10) - .1, .30, 48, 5); apaga(307.7, 1.6, .06); golpe(309.9, .26, 50, 5); [papel(310.2 + i * .1, .04) for i in range(4)]; cuenta(311.8, .8, .03)
rechina(316.0, .6, .03); golpe(P(102, 4) - .04, .50, 36, 3.5); pum(P(102, 4), .34); [paso_s(317.1 + r.uniform(0, .6), .2) for _ in range(12)]; mar_cae(317.3, 3.6, .13); splash(318.2, .22); golpe(P(102, 10), .30, 44, 4); ding(323.2, (1318.5, 1760), .05); magia(325.0, .025, 8); ding(326.2, (1046.5, 1568, 2093), .06, .12)
bocina(331.0, 1.6, .05, (98, 123.5)); hondo(330.2, 3.7, .05); golpe(P(106, 13) - .04, .28, 40, 4); cuenta(335.4, 1.2, .035); golpe(P(107, 9), .28, 44, 5); moneda(338.3, 10, .035); caja_r(338.6, .06); golpe(339.3, .22, 60, 7); soplo(341.0, .4, (400, 4000), .14); desliza(341.0, .4, 300, 900, .05)
fanfarria(342.5, .04); golpe(343.9, .32, 46, 5); rechina(345.5, .5, .035); magia(345.7, .03, 8); pop(P(112, 1) - .02, .14); pierde(347.6); [plato_r(346.6 + k, .04) for k in (0, .12)]; grillo(350.9, .8, .03)
gas_s(354.1, 1.6, .05); golpe(P(115, 5) - .04, .24, 46, 5); [plop(355.4 + i * .25, .06) for i in range(4)]; golpe(356.8, .28, 40, 4); ballena_s(358.2, 1.4, .035); magia(360.2, .03, 12); ballena_s(366.0, 1.8, .05); chillido(368.4, .5, .03); chillido(369.2, .4, .025); [plop(370.0 + i * .12, .07) for i in range(5)]; [chapoteo(t, .07) for t in (364.0, 364.8, 365.5, 367.0, 371.5)]; golpe(P(118, 13), .22, 44, 4.5)
magia(374.6, .025, 8); [latido(t, .13) for t in np.arange(376.6, 382, 1.05)]; gas_s(379.2, 2.6, .06); burbujas(379.2, 2.6, 24, .05); golpe(382.5, .20, 60, 7); ding(384.6, (1568,), .05); [latido(t, .16) for t in (387.1, 388.2)]; chapoteo(389.9, .16); vidrio(389.95, .04, 5)
[latido(t, .22) for t in (390.6, 391.3, 392.0, 392.7, 393.4)]; [golpe(P(124, k) - .03, .16, 60, 9) for k in (5, 6, 7)]; [chapoteo(394.1 + i * .3, .10) for i in range(4)]; magia(394.2, .05, 18); ding(394.6, (1046.5, 1318.5, 1568, 2093), .05)
fanfarria(396.4, .05); agua_s(397.6, 2.8, .08, (150, 1800)); golpe(P(126, 2), .24, 46, 5); cuenta(401.4, .8, .03); pop(403.6, .10); destapa(404.2, .12); pierde(P(128, 4) + .45); golpe(405.8, .24, 70, 8); rechina(405.9, .5, .025); [golpe(t - .03, .28, 44, 4.5) for t in (P(130, 1), P(130, 4), P(130, 6), P(131, 2))]
latido(414.3, .20); latido(415.6, .16); golpe(P(133, 1), .28, 44, 4.5); [pop(t, .10) for t in (P(134, 4), P(134, 5), 420.7)]; latido(421.2, .24); golpe(421.8, .26, 42, 4); soplo(425.3, .4, (400, 3000), .10); interr(P(136, 11) + .2, .30); llanto(428.1); [golpe(t, .32, 52, 5) for t in (429.4, 430.6)]; bocina(432.2, .4, .05)
desliza(434.6, .4, 260, 700, .05); desliza(436.0, 1.6, 180, 900, .06); golpe(P(140, 6) - .04, .36, 42, 4); tictac(438.3, 445.7, .25, .05); golpe(439.8, .28, 50, 5); teclas(442.8, .5, .2); pon(nota(990, .2, 14), 443.7, .06); telefono(444.4, 2); clic(445.9, .3)
tictac(447.5, 456.4, .25, .045); golpe(P(146, 7) - .04, .30, 44, 4.5); pon(nota(392, 1.2, 3), 456.5, .05); grillo(460.9, .6, .025); magia(463.2, .03, 10)
tictac(464.5, 469.3, .166, .08); [golpe(P(150, k) - .03, .30, 52, 6) for k in (0, 2, 3, 4)]; rechina(467.4, .5, .05); [clic(467.6 + k, .35) for k in (0, .07)]; interr(P(152, 0) - .02, .55); golpe(P(152, 0), .30, 50, 5); grillo(471.0, 1.3, .035)
estruendo(473.4, 2.2, .14, (40, 260)); chapoteo(474.6, .10); [paso_s(475.0 + i * .13, .18) for i in range(10)]; mar_cae(475.0, 5.4, .22); golpe(P(156, 3) - .03, .42, 38, 3.5); golpe(P(156, 5) - .03, .52, 36, 3.2); splash(480.25, .45); pum(480.25, .40)
apaga(480.5, 1.4, .06); burbujas(480.4, 1.8, 26, .06); fanfarria(482.4, .06); [desliza(483.4 + k, .08, 700, 420, .08) for k in (0, .14)]; desliza(485.2, 2.3, 200, 900, .07); burbujas(485.2, 2.6, 26, .05); ballena_s(486.0, 1.5, .03); [desliza(488.8 + k, .08, 700, 420, .07) for k in (0, .14)]
magia(491.4, .035, 14); [soplo(t, .5, (300, 1800), .07) for t in (493.0, 494.2)]; magia(495.2, .035, 16); ballena_s(495.4, 2.0, .045); pop(499.5, .06); ballena_s(499.0, 1.4, .03)
golpe(P(164, 6) - .04, .22, 46, 5); agua_s(505.1, 3.0, .05); cuenta(507.6, 1.6, .03); golpe(P(165, 9), .30, 42, 4); lluvia(510.8, 1.9, .05); magia(513.0, .03, 10); golpe(P(166, 12) - .04, .20, 46, 5); chapoteo(520.0, .08); burbujas(520.0, .6, 6, .05)
golpe(520.8, .26, 56, 6); golpe(522.1, .22, 60, 7); burbujas(525.1, 1.3, 10, .05); plop(525.5, .10); golpe(526.8, .22, 60, 7); clic(P(172, 6) + .45, .4); ding(P(172, 6) + .5, (1568, 2093, 2637), .06); magia(532.0, .03, 10)
soplo(534.1, .5, (300, 2500), .08); ding(538.6, (1568, 2093), .05); desliza(537.4, .6, 1200, 600, .035); rechina(540.6, .3, .02); [paso_s(541.3 + i * .12, .18) for i in range(10)]; soplo(542.2, .7, (300, 3000), .16); interr(P(176, 0) - .02, .60); apaga(P(176, 0) + .05, 1.1, .10); golpe(P(176, 0), .30, 42, 4); [pop(545.4 + k, .07) for k in (0, .18)]
exec(mezcla.replace("{i + 1:02}.wav", "{i + 1:03}.wav").replace("for n in (4, 7, 12, 13, 21):", "for n in ():").replace("out[-int(.25 * sr):] *= np.linspace(1, 0, int(.25 * sr))[:, None]", "corte = int((P(176, 0) + 1.6) * sr)")
     # ningun efecto tapa una palabra: donde hay voz, el efecto queda al menos 9 dB abajo
     .replace("out = musica + fx", "voz_e = np.sqrt(np.maximum(suave(v ** 2, .06), 0)); fx_e = np.sqrt(np.maximum(suave((fx.mean(1) * .74) ** 2, .02), 0)) + 1e-6; baja = np.minimum(1, np.maximum(.36 * voz_e, .012) / fx_e); baja = np.where(suave(hab, .02) > .5, baja, 1); fx = fx * suave(baja, .02)[:, None]\nout = musica + fx", 1))
