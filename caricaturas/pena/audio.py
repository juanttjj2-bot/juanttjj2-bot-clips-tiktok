"""Sonido completo (91 renglones): musica por tramos, efectos amarrados a las palabras y mezcla."""
from sonido import *
def paga(t, n=8, k=1): moneda(t, n, .045); ding(t, (1046, 1568, 2093), .08); golpe(t, .22 * k, 60, 7); magia(t + .08, .025)
def s(t, g=.2): soplo(t - .08, g)
def dia(n): soplo(L(n) - .12, .3); plop(L(n), .10)
def nada(t): apaga(t, .5, .06); golpe(t, .16, 90, 9)
def pasos(t, n, d=.28, g=.11): [paso_s(t + i * d, g) for i in range(n)]
def risa(t, d=1.4, g=.06): gentio(t, d, g); [desliza(t + .1 + i * .13, .08, 520 + 40 * (i % 3), 380, .018) for i in range(int(d / .16))]
def cae(t, d=.45, g=.44): desliza(t, d, 900, 260, .07); pum(t + d, g)
def fila_pop(n, ks, g=.10): [pop(P(n, k), g) for k in ks]
FIN = F(91)

# ================= MUSICA
fiesta(0, F(1) + .1, 128); travieso(L(2), F(2), 88); marcha(L(3), P(3, 5) - .1, 118); fiesta(P(3, 5), F(3) + .2, 126)
travieso(L(4), P(4, 2), 108); fiesta(P(4, 5), F(5) + .1, 122); travieso(L(6), F(7), 100); fiesta(L(9), F(9) + .1, 122)
marcha(L(10), F(10), 112); travieso(L(11), P(12, 1) - .1, 116); travieso(L(13), F(13), 92); maravilla(L(14), P(14, 28) - .2); travieso(P(14, 28), F(14), 96); fiesta(L(15), F(15) + .1, 118)
ranchero(L(16), P(16, 8) - .1, 172); travieso(P(16, 8), P(16, 15), 96); fiesta(P(16, 15), F(16) + .1, 122); tierno(L(17), P(17, 10) - .2, 70, tr=-2); fiesta(P(17, 10), F(17), 122)
travieso(L(18), P(18, 17) - .1, 104); fiesta(P(18, 17), F(18), 122); travieso(L(19), P(19, 6) - .1, 112); travieso(P(19, 11), P(19, 23) - .15, 90); fiesta(P(19, 23), F(19), 122)
marcha(L(20), F(20), 116); marcha(L(21), P(21, 13) - .1, 112, ); tierno(P(21, 13), F(21) + .1, 78)
travieso(L(22), P(22, 14) - .1, 100); tierno(P(22, 14), F(22), 80); travieso(L(23), F(25), 104); fiesta(L(26), P(26, 2) - .1, 122); tierno(P(26, 2), F(26), 76)
travieso(L(27), F(27), 112); tierno(L(29), P(29, 25) - .1, 72); tierno(P(29, 25), F(29) + .1, 72, tr=2)
marcha(L(30), F(31) + .1, 120); travieso(L(32), P(32, 15) - .1, 94); ranchero(P(32, 15), F(32), 176); fiesta(L(34), F(34), 124)
ranchero(L(35), P(35, 9) - .05, 170); tierno(P(35, 9), P(35, 19) - .1, 74, tr=-3); travieso(P(35, 19), F(35), 98); tenso(L(36), P(36, 5) - .05, puls=.4, g=.7); travieso(P(36, 9), F(36) - .1, 90); fiesta(L(37), F(37), 126)
maravilla(L(38), F(38)); travieso(L(39), F(39), 104); fiesta(L(40), F(40) + .1, 124); marcha(L(41), P(41, 11) - .1, 124); travieso(P(41, 11), F(42), 96); fiesta(L(43), F(43), 124)
tenso(L(44), F(44), puls=.55, g=.7); maravilla(L(45), F(45)); travieso(L(46), P(46, 17) - .1, 102); fiesta(P(46, 17), F(46) + .1, 122)
fiesta(L(47), P(47, 16) - .1, 126); travieso(P(47, 16), F(47), 108); marcha(L(48), P(48, 19) - .1, 126); travieso(P(48, 19), F(50), 92)
tenso(L(51), P(51, 6) - .1, puls=.35, g=1); ranchero(P(51, 8), F(51) + .15, 186); ranchero(L(52), F(52) + .1, 190); fiesta(L(53), F(53) + .3, 138); fiesta(L(54), P(54, 23) - .15, 126)
marcha(L(55), F(55), 120); ranchero(L(56), P(56, 1) - .05, 186); tenso(L(57), F(58) + .1, puls=.45, g=.8); tierno(L(59), F(59) + .1, 64, MEN, tr=-3)
travieso(L(60), F(60), 122); tenso(L(61), F(61) + .1, puls=.4, g=.9); travieso(L(62), P(62, 16) - .1, 100); tenso(P(62, 16), F(62), puls=.7, g=.5)
tierno(L(63), F(64) + .2, 58, MEN, tr=-3); maravilla(L(65), F(65)); tierno(L(66), F(66) + .3, 62, tr=-3)
tenso(L(67), F(67), puls=.45, g=.8); tierno(L(68), F(68), 60, MEN, tr=-5); tenso(L(69), F(69), puls=.35, g=1); marcha(L(70), P(70, 18) - .1, 108); tenso(L(71), P(71, 11) - .1, puls=.8, g=.5); tenso(P(71, 11), F(71), puls=.4, g=.8)
tierno(L(72), F(73), 70, arpa=1); tierno(P(74, 1) + .4, F(74) + .2, 66, g=.6); tenso(P(75, 1), F(75), puls=.3, g=1); tierno(L(76), F(76) + .1, 68, arpa=1); maravilla(L(77), F(77)); tenso(L(78), P(78, 4) - .1, puls=.7, g=.5)
tierno(L(79), F(80), 84, arpa=1); fiesta(L(81) - .1, F(81) + .5, 132); tierno(L(82), F(83) + .3, 70, arpa=1)
travieso(L(84), P(84, 2), 108); fiesta(P(84, 5), F(84) + .1, 122); fiesta(L(85), F(86) + .1, 126); tierno(L(87), F(87), 80, arpa=1); fiesta(L(88), P(88, 8) - .1, 126); travieso(P(88, 8), F(88), 92); fiesta(L(90), FIN + 1.1, 126)

# ================= EFECTOS
gentio(0, F(1), .06); soplo(0, .5); s(P(1, 4)); plop(P(1, 4) + .02, .14); gallo(P(1, 4) + .12); s(P(1, 7), .25); golpe(P(1, 7), .26, 48, 5); s(P(1, 11)); paga(P(1, 14), 14); golpe(P(1, 14), .36, 42, 4)
interr(L(2) - .12, .22); motor(L(2) - .1, F(2) - L(2) + .3, .035, 58, 66); nada(P(2, 2))
pum(L(3) - .08, .30); gentio(L(3), 1.4, .05); fila_pop(3, (0, 1, 2, 4)); s(P(3, 5)); sube(P(3, 5), P(3, 9) - P(3, 5), .05); golpe(P(3, 9) + .02, .40, 42, 4); paga(P(3, 9) + .06, 12)
def tropiezo(n): dia(n); pasos(L(n) - .05, 2); cae(P(n, 2) - .06, .46); s(P(n, 5)); risa(P(n, 5) - .05, 2.0)
tropiezo(4); s(L(5)); paga(L(5), 6)
s(L(6)); zumba(P(6, 2), .5, .06); s(P(6, 5)); interr(P(6, 5), .2); ding(P(6, 8), (784, 1175)); s(L(7)); pop(P(7, 4)); s(P(7, 7)); interr(P(7, 11) + .3, .26); grillo(P(7, 13), .8, .03); s(L(8)); s(L(9)); paga(L(9), 8); risa(L(9), .8, .05)
s(L(10)); ding(P(10, 2), (880, 1318)); plop(P(10, 4)); s(P(10, 5)); fila_pop(10, (9, 10)); paga(P(10, 11), 10); s(P(10, 13)); plop(P(10, 16))
s(L(11)); s(P(11, 6)); golpe(P(11, 6), .3, 48, 5); cartel(3, P(11, 6)); s(P(11, 7)); clic(P(11, 7) + .4, .2); cae(P(11, 12), .55); s(P(11, 16)); [paso_s(P(11, 16) + i * .12, .10) for i in range(12)]
s(L(12)); nada(P(12, 1)); grillo(P(12, 1) + .2, 1.1, .04); s(P(12, 3)); [clic(P(12, 3) + i * .14, .12) for i in range(5)]
s(L(13)); clic(P(13, 2), .4); golpe(P(13, 2), .3, 60, 7); s(P(13, 4)); sube(P(13, 4), P(13, 11) - P(13, 4), .05); s(P(13, 11)); flama(P(13, 11), 1.3, .07)
s(L(14), .3); fila_pop(14, (0, 1)); s(P(14, 6)); papel(P(14, 6), .14); s(P(14, 14)); pop(P(14, 19)); s(P(14, 21)); ding(P(14, 23)); s(P(14, 28)); rechina(P(14, 28) + .3, .7, .03); s(P(14, 32)); golpe(P(14, 37), .32, 48, 5); latido(P(14, 34), .25)
s(L(15)); clic(P(15, 6), .3); [papel(P(15, 6) + i * .14, .12) for i in range(5)]; ding(P(15, 6), (1046, 1568)); s(P(15, 8)); [ding(P(15, 9) + i * .22, (1200,), .06) for i in range(4)]; bocina(P(15, 13), .3, .035, (196, 208))
dia(16); silbido(L(16) + .1, .03); s(P(16, 8)); interr(P(16, 8) + .2, .2); desliza(P(16, 10), .7, 520, 300, .05, 8); paga(P(16, 15), 10); risa(P(16, 12), 1.6, .05)
s(L(17), .25); lluvia(L(17), 1.9, .02); llanto(L(17) + .3); llanto(L(17) + 1.0); s(P(17, 6), .25); interr(P(17, 10) - .14, .26); paga(P(17, 10), 14)
s(L(18)); ding(L(18) + .3, (988,), .05); s(P(18, 3)); clic(P(18, 3) + .5, .2); bocina(P(18, 5), .4, .04, (196, 208)); s(P(18, 7)); gentio(P(18, 7), .8, .05); s(P(18, 9)); clic(P(18, 12) - .15, .3); rechina(P(18, 16), .5, .05); golpe(P(18, 16), .3, 50, 5); s(P(18, 17)); paga(P(18, 17), 12)
s(L(19)); motor(L(19), F(19) - L(19), .03, 58, 66); s(P(19, 6)); gallo(P(19, 9)); golpe(P(19, 10), .3, 50, 5); [(s(P(19, k)), interr(P(19, k) + d, .16)) for k, d in ((11, .6), (14, .3), (17, .85))]; paga(P(19, 23), 14)
s(L(20)); grillo(L(20), 1.0, .02); papel(L(20) + .3); s(P(20, 5)); [clic(P(20, 5) + i * .17, .2) for i in range(6)]; paga(P(20, 9), 10); s(P(20, 14)); cuenta(P(20, 14), .55); pop(P(20, 14) + .6)
s(L(21)); plop(P(21, 3)); s(P(21, 5)); [pop(P(21, 5) + i * .20, .09) for i in range(9)]; cuenta(P(21, 5), 1.9, .03); s(P(21, 13)); magia(P(21, 13) + .3, .03); latido(P(21, 17), .22); paga(P(21, 22), 16)
# miercoles
dia(22); s(P(22, 9)); papel(P(22, 9)); s(P(22, 14)); magia(P(22, 17), .05); s(L(23)); risa(L(23) + .8, 1.1, .04); [(s(P(24, k)), clic(P(24, k), .45)) for k in (0, 6, 11)]; burbujas(L(24), 1.1, 10, .04); [desliza(P(24, 17) + i * .18, .12, 480, 380, .06, 30) for i in range(2)]; llanto(P(24, 14)); s(L(25)); pop(P(25, 3)); interr(P(25, 4) + .3, .2)
s(L(26)); paga(L(26), 14); s(P(26, 5)); magia(P(26, 5), .03); s(L(27)); risa(L(27), 1.4, .05); s(P(27, 5)); splash(P(27, 7), .22); agua_s(P(27, 7), .9, .06); s(P(27, 15)); flama(P(27, 15), .9, .05); s(P(27, 19)); nada(P(27, 22)); s(L(28))
s(L(29)); s(P(29, 3)); magia(P(29, 3) + .2, .045); s(P(29, 12)); pop(P(29, 14)); s(P(29, 18)); moneda(P(29, 18), 14, .035); s(P(29, 25)); latido(P(29, 26), .3); golpe(P(29, 29), .4, 44, 4)
# jueves
dia(30); pasos(L(30), 5); s(P(30, 6)); ding(P(30, 11)); s(P(30, 12)); papel(P(30, 13)); clic(P(30, 14), .35); s(P(30, 17)); papel(P(30, 17)); [clic(P(30, 21) + i * .12, .12) for i in range(6)]; s(L(31))
s(L(32)); s(P(32, 7)); desliza(P(32, 10), .3, 700, 1100, .05); golpe(P(32, 11), .26, 55, 6); viento(P(32, 9), 1.2, .06); s(P(32, 12)); s(P(32, 15)); pasos(P(32, 15), 9); s(P(32, 21)); gentio(P(32, 21), 1.2, .05); interr(P(32, 23), .2); s(L(33)); s(L(34)); paga(L(34), 16)
s(L(35), .35); gentio(L(35), 1.6, .04); s(P(35, 6)); clic(P(35, 8), .3); llanto(P(35, 9)); s(P(35, 10)); interr(P(35, 14), .24); s(P(35, 19)); pop(P(35, 25)); s(L(36)); s(P(36, 5)); golpe(P(36, 5) + .02, .5, 40, 3); interr(P(36, 5), .3); s(P(36, 9)); plop(P(36, 20)); s(L(37)); paga(L(37) - .1, 10); golpe(L(37) - .1, .20, 42, 5)
s(L(38)); s(P(38, 4)); rechina(P(38, 7), .5, .025); s(P(38, 9)); pop(P(38, 15)); s(P(38, 16)); latido(P(38, 18), .28); latido(P(38, 21), .28); chispazo(P(38, 20), 1.3, .06); s(P(38, 25)); golpe(P(38, 27), .45, 42, 4); s(P(38, 28)); [pop(P(38, 34) + i * .08, .08) for i in range(3)]; s(L(39)); moneda(P(39, 5), 8)
s(L(40)); pum(P(40, 6) - .02, .40); s(P(40, 7)); bocina(P(40, 8), .22); bocina(P(40, 8) + .26, .22); s(P(40, 9)); clic(P(40, 13), .4); pum(P(40, 13) + .2, .2)
motor(L(41), 3.1, .06, 60, 130); s(P(41, 6)); [(motor(P(41, k) - .05, .55, .07, 95, 50), apaga(P(41, k + 2), .5, .10), pum(P(41, k + 2) + .1, .18)) for k in (11, 16)]; s(P(41, 21)); golpe(P(41, 23), .3, 50, 5); pasos(P(41, 24), 5, .24, .14); risa(P(41, 11) + .8, 3.5, .035); s(L(42)); s(L(43)); paga(L(43), 12); pop(P(43, 5))
s(L(44)); grillo(L(44), F(44) - L(44), .025); tictac(L(44) + .2, P(44, 7), .5, .04); s(P(44, 7)); [pop(P(44, 7) + .1 + i * .22, .08) for i in range(5)]; murmullo(P(44, 7), 3.8, .05); s(P(44, 14)); pop(P(44, 14) + .25); pop(P(44, 14) + .75); s(P(44, 21)); [pop(P(44, 21) + i * .13, .08) for i in range(7)]
s(L(45)); bocina(P(45, 1), .35, .03, (330, 262)); s(P(45, 6)); pasos(P(45, 6), 6); s(P(45, 11)); pop(P(45, 14)); s(P(45, 18)); plop(P(45, 18) + .15); s(P(45, 21)); cuenta(P(45, 21), .4); pop(P(45, 22)); cuenta(P(45, 27), .4); golpe(P(45, 30), .34, 46, 5); ding(P(45, 30))
s(L(46)); murmullo(L(46), 1.8, .03); s(P(46, 7)); [pop(P(46, 7) + i * .2, .08) for i in range(3)]; s(P(46, 17)); paga(P(46, 19), 12)
# viernes
dia(47); [clic(L(47) + .3 + i * .21, .20) for i in range(8)]; gentio(L(47), 2.4, .05); s(P(47, 10)); pop(P(47, 14)); s(P(47, 16)); cae(P(47, 20), .42); [clic(P(47, 20) + .5 + i * .06, .18) for i in range(3)]; s(L(48)); s(P(48, 6)); s(P(48, 10), .4); gentio(P(48, 10), 2.4, .07); golpe(P(48, 16), .32, 46, 4); s(P(48, 19)); plop(P(48, 21)); gallo(P(48, 22) + .1); s(L(49)); s(L(50))
s(L(51)); clic(P(51, 1), .5); apaga(P(51, 1), .9, .09); clic(P(51, 4), .6); golpe(P(51, 4), .34, 44, 4); s(P(51, 7)); interr(P(51, 11), .30)
s(L(52)); gentio(L(52), F(52) - L(52), .05); s(P(52, 3)); cae(P(52, 3) + .1, .42); s(P(52, 5)); prende(P(52, 5), .5); s(P(52, 7)); cae(P(52, 7) + .46, .36); risa(P(52, 11), 2.6, .12); [pop(P(52, 15) + i * .1, .09) for i in range(6)]
[(s(P(53, k)), paga(P(53, k), n // 2, .7 + n / 40), golpe(P(53, k), .10 + n / 120, 44, 5)) for k, n in ((0, 10), (2, 14), (4, 24))]; gentio(P(53, 4), 1.5, .05); fanfarria(F(53) + .05, .03)
s(L(54)); ding(L(54), (784, 988, 1175), .05); s(P(54, 4)); gentio(P(54, 4), 1.1, .05); s(P(54, 8)); [pum(P(54, 8) + .42 + i * .9, .22) for i in range(1)]; s(P(54, 13)); gallo(P(54, 15)); gallo(P(54, 20)); s(P(54, 23)); bocina(P(54, 23), .5, .025, (196, 247))
# sabado
dia(55); gentio(L(55), F(55) - L(55), .06); [(s(P(55, k)), golpe(P(55, k), .24, 50, 6)) for k in (6, 8, 10)]; s(L(56)); interr(P(56, 1), .28); grillo(P(56, 1) + .2, 1.6, .05); s(P(56, 3)); nada(P(56, 3))
s(L(57)); s(P(57, 3)); apaga(P(57, 4), .4, .07); prende(P(57, 6), .5); s(P(57, 7)); soplo(P(57, 8) + .25, .5, g=.2); nada(P(57, 9)); s(P(57, 10)); pasos(P(57, 10), 8, .13, .14); s(L(58)); ding(L(58) + 1.3, (440,), .05)
s(L(59)); latido(L(59) + .2, .2); s(P(59, 10)); flama(P(59, 10), 1.3, .07); s(P(59, 18)); s(P(59, 24)); golpe(P(59, 25), .30, 42, 4)
s(L(60)); s(P(60, 3)); pop(P(60, 7)); gentio(P(60, 7), .8, .05); s(P(60, 8)); [pon(nota(f, .35, 5), P(60, 8) + i * .16, .05) for i, f in enumerate((523, 659, 494, 740))]; soplo(P(60, 11) + .2, .4, (3000, 9000), .10); s(P(60, 12)); magia(P(60, 14), .03); nada(P(60, 19)); nada(P(60, 20)); s(P(60, 21)); silbido(P(60, 21), .05); pasos(P(60, 21), 6, .14, .13)
s(L(61)); golpe(P(61, 4), .3, 42, 4); s(P(61, 5)); golpe(P(61, 10), .42, 40, 4); s(L(62)); freno(L(62) + .3, .14); gentio(L(62) + .4, .9, .05); s(P(62, 5)); [muerde(P(62, 6) + i * .45, .14) for i in range(4)]; s(P(62, 12)); [muerde(P(62, 13) + i * .4, .16) for i in range(2)]; s(P(62, 16)); s(P(62, 25)); interr(P(62, 27), .26); s(P(62, 28)); apaga(P(62, 31), .8, .06)
s(L(64), .3); s(P(64, 3)); s(P(64, 8)); plato_r(P(64, 9), .08); pasos(P(64, 10), 3, .4, .08); s(P(64, 12), .3); grillo(P(64, 14), 1.6, .02)
s(L(65)); ding(P(65, 5)); s(P(65, 6)); pop(P(65, 17)); magia(P(65, 18), .03); s(P(65, 19)); pum(P(65, 21), .2); flama(P(65, 25), .5, .04); s(P(65, 27)); ding(P(65, 31), (1046, 1568)); s(P(65, 33)); bocina(P(65, 37), .3, .03, (196, 208)); s(L(66)); s(P(66, 7)); pop(P(66, 7)); magia(P(66, 8), .04); s(P(66, 11), .3); viento(P(66, 11), 2.2, .05)
# domingo
dia(67); s(P(67, 4)); papel(P(67, 4)); clic(P(67, 10), .5); golpe(P(67, 10), .28, 55, 6); s(P(67, 11)); vuela(P(67, 12), .9, .12); s(P(67, 15)); motor(P(67, 15), .8, .07, 70, 120); s(P(67, 19)); clic(P(67, 21), .4); pum(P(67, 21), .2)
s(L(68), .3); grillo(L(68), F(68) - L(68), .022); pasos(L(68) + .2, 6, .42, .08); s(P(68, 10)); s(P(68, 19)); nada(P(68, 19)); s(L(69)); pop(P(69, 2)); s(P(69, 4)); sube(P(69, 4) - .3, .8, .06); golpe(P(69, 6), .5, 40, 3)
s(L(70)); papel(L(70) + .2); s(P(70, 11)); [(papel(P(70, k), .16), clic(P(70, k), .2)) for k in (15, 16, 17)]; s(P(70, 18)); s(L(71)); s(P(71, 6)); latido(P(71, 7), .2); latido(P(71, 9), .25); s(P(71, 11)); flama(P(71, 15), 1.6, .045); [latido(P(71, 11) + i * .55, .26) for i in range(4)]
s(L(72)); magia(P(72, 1), .025); s(P(72, 6)); [latido(P(72, 6) + i * .6, .24) for i in range(3)]; magia(P(72, 10), .04); s(L(73)); pasos(L(73), 4, .34, .09); grillo(L(73), 3.4, .015); s(P(73, 5)); s(P(73, 13)); [golpe(P(73, 13) + .12 + i * .24, .34, 150, 14) for i in range(3)]; [clic(P(73, 13) + .12 + i * .24, .3) for i in range(3)]; s(P(73, 16)); rechina(P(73, 16), .5, .02); [plop(P(73, 16) + .15 + i * .22, .07) for i in range(6)]; s(P(73, 25))
[latido(F(73) + .1 + i * .62, .30) for i in range(3)]; s(P(74, 4) + .6); grillo(F(74), 1.3, .03); s(P(75, 1)); flama(P(75, 1), 1.9, .09); [latido(P(75, 1) + i * .42, .30) for i in range(5)]; s(P(75, 10)); [ding(P(75, 10) + i * .13, (1046, 1568), .05) for i in range(9)]; zumba(P(75, 10), 1.3, .07); moneda(P(75, 12), 18, .04)
s(L(76)); zumba(L(76), .8, .025); s(P(76, 4), .3); s(P(76, 11)); magia(P(76, 13), .035); s(L(77)); ding(P(77, 3)); s(P(77, 6)); plop(P(77, 11)); s(P(77, 16)); plop(P(77, 18)); ding(P(77, 22)); s(L(78)); s(P(78, 4)); [latido(P(78, 5) + i * .6, .28) for i in range(4)]
s(L(79) - .25); s(P(79, 3)); [pop(P(79, 3) + i * .1, .06) for i in range(5)]; s(L(80) - .25); magia(P(80, 4), .05); s(L(81) - .4); paga(L(81) - .15, 14, 1.0); golpe(L(81) - .15, .30, 40, 5); fanfarria(F(81) + .02, .035); moneda(F(81), 20, .03)
s(L(82), .3); pasos(L(82), 4, .36, .08); grillo(L(82), 1.5, .02); s(P(82, 6)); pop(P(82, 8)); s(P(82, 12)); flama(P(82, 17), .9, .04); s(P(82, 22)); plato_r(P(82, 26), .10); magia(P(82, 27), .03); s(L(83)); pop(P(83, 3))
tropiezo(84); s(L(85)); pasos(L(85), 3, .22); cae(P(85, 3) + .02, .48, .36); risa(P(85, 4) + .1, .9, .05); s(P(85, 5)); magia(P(85, 6), .04); s(L(86)); s(L(87)); nada(P(87, 3)); s(P(87, 5)); magia(P(87, 7), .035)
s(L(88)); golpe(P(88, 4), .3, 48, 5); magia(P(88, 4), .03); s(P(88, 8)); pasos(P(88, 8), 4, .26, .12); interr(P(88, 13), .26); s(L(89)); s(L(90)); paga(L(90), 14)
s(L(91)); s(P(91, 6)); teclas(P(91, 6) + .2, 1.3, .08); s(P(91, 13)); nada(P(91, 14)); s(P(91, 16)); risa(P(91, 16), 1.9, .08); magia(P(91, 21), .04); fanfarria(FIN + .25, .04)
mezcla()
