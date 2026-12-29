"""Sonido de este episodio: musica por tramos, efectos amarrados a las palabras y mezcla."""
from sonido import *
# musica: calla un instante antes de cada golpe
tenso(0, P(1, 5) - .10, puls=.3); tenso(P(1, 6), F(1), puls=0, g=.8); tenso(L(2), P(2, 14) - .10, puls=.35, g=.9); travieso(P(2, 14), F(2), 104)
fiesta(L(3), F(3), 126); travieso(L(4), F(4), 100); marcha(L(5), P(5, 6) - .2, 112); travieso(P(5, 6), F(6), 104); marcha(L(7), F(7), 116); fiesta(L(8), F(8) + .1, 126); travieso(L(9), P(9, 10) - .1, 100); tenso(P(9, 10), F(9), puls=.4)
travieso(L(10), P(10, 7) - .3, 104); marcha(L(11), F(11), 118); fiesta(L(12), F(12), 118); travieso(L(13), F(13), 96); tenso(L(14), P(14, 6) - .05, puls=.3); cajita(P(14, 11), (76, 72, 69, 64, 69), .42)
fiesta(L(15), P(15, 7) - .15, 108); tenso(L(16), F(16), puls=.4); travieso(L(17), F(17), 118); ranchero(L(18), F(18), 168); tenso(L(19), F(19), puls=.3); tierno(L(20), F(20), 80); maravilla(L(21), F(21), 0, .8); tierno(L(22), F(22), 72, tr=-2)
tenso(L(23), F(23), puls=.4); marcha(L(24), F(24), 124); tenso(L(25), P(25, 2) + .2, puls=.4); fiesta(P(25, 3), P(25, 10) - .15, 116); tierno(P(25, 10), F(25), 72); marcha(L(26), F(26), 116); travieso(L(27), F(27), 96); ranchero(L(28), F(28) + .1, 176); fiesta(L(29), F(29) + .8, 122)
# 1, 2
soplo(.1, .5, (300, 2500), .08); burbuja(.45, .14); [ding(.12 + k, (659, 523), .03) for k in (0, .2)]; soplo(P(1, 2) - .05, .3); sube(P(1, 4) - .1, .45, .035); golpe(P(1, 5) + .02, .34, 40, 5); soplo(P(1, 6) - .05, .2); golpe(P(1, 8) + .04, .38, 36, 4); zumba(P(1, 6), F(1) - P(1, 6), .02, 210)
soplo(L(2) - .04, .2); gas_s(P(2, 4), 1.2, .06); golpe(P(2, 6), .28, 44, 5); soplo(P(2, 7) - .05, .2); golpe(P(2, 13) + .03, .36, 40, 4); soplo(P(2, 14) - .05, .2); zumba(P(2, 14), 1.4, .02, 210); silbido(P(2, 19) + .1, .04)
# 3, 4
soplo(L(3) - .04, .2); vuela(L(3), .7, .06); soplo(P(3, 4) - .05, .2); [ding(P(3, k), (1046, 1568), .06) for k in (7, 9, 13)]; soplo(P(3, 10) - .05, .2); vuela(P(3, 12), .4, .05); caja_r(P(3, 13) + .25)
soplo(L(4) - .06, .3); ding(P(4, 2), (784, 659), .06)
# 5, 6
ding(L(5) + .05, (784, 1046), .05); soplo(P(5, 6) - .05, .3); [pop(P(5, 6) + .3 + k * .07, .09) for k in range(6)]; soplo(L(6) - .04, .2); gas_s(L(6) + .1, .8, .06)
# 7, 8, 9
soplo(L(7) - .04, .2); plop(L(7) + .1, .16); soplo(P(7, 5) - .05, .2); [burbuja(P(7, 5) + k * .42, .09) for k in range(6)]; [rechina(P(7, 10) + k * .42, .10, .014) for k in range(3)]; soplo(P(7, 15) - .05, .2); candado_s(P(7, 15) + .38)
soplo(L(8) - .04, .2); golpe(L(8) + .05, .26, 50, 6); soplo(L(9) - .04, .2); gas_s(L(9) + .1, 1.2, .05); pop(P(9, 6), .15); pop(P(9, 9), .15); soplo(P(9, 11) - .05, .2); vuela(P(9, 12), 1.2, .05); ding(P(9, 15), (1318, 1760), .06); golpe(P(9, 19) + .04, .34, 40, 4)
# 10, 11
soplo(L(10) - .04, .2); [papel(L(10) + .1 + k * .12, .08) for k in range(5)]; golpe(P(10, 7) + .03, .34, 42, 4); soplo(L(11) - .04, .2); prende(L(11) + .1, .5, .04); soplo(P(11, 6) - .05, .2); golpe(P(11, 9) + .03, .28, 46, 5); soplo(P(11, 13) - .05, .2); sube(P(11, 13), .9, .04); ding(P(11, 16), (880, 1174), .05); plop(P(11, 20), .12)
# 12 a 14
soplo(L(12) - .04, .2); ding(L(12) + .35, (1568, 2093), .05); soplo(L(13) - .04, .2); apaga(P(13, 9), .8, .08)
soplo(L(14) - .04, .2); [bocina(L(14) + .1 + k * .55, .22, .025) for k in range(int((P(14, 5) - L(14)) / .55))]; interr(P(14, 6) + .02, .24); apaga(P(14, 6) + .05, .6, .07); soplo(P(14, 11) - .05, .2); grillo(P(14, 11) + .2, 1.0, .03)
# 15, 16, 17
soplo(L(15) - .04, .2); viento(L(15), P(15, 7) - L(15), .03); soplo(P(15, 2) - .05, .2); golpe(P(15, 8) + .02, .28, 46, 5); soplo(L(16) - .04, .2); golpe(P(16, 0) + .05, .24, 50, 6); soplo(P(16, 2) - .05, .2); splash(P(16, 2), .14); plop(P(16, 3) + .15, .16); caja_r(P(16, 5) + .1); pum(P(16, 7) + .30, .34); soplo(P(16, 9) - .05, .2); papel(P(16, 9) + .3, .12); ding(P(16, 16), (784, 1046), .05)
soplo(L(17) - .04, .2); desliza(P(17, 5), .4, 900, 260, .06); pum(P(17, 5) + .48, .26); plop(P(17, 5) + .8, .10)
# 18, 19
soplo(L(18) - .04, .2); golpe(L(18) + .05, .26, 46, 5); [pop(P(18, k), .15) for k in (5, 8, 12)]; soplo(P(18, 10) - .05, .2); soplo(P(18, 13) - .05, .2); [burbuja(P(18, 13) + k * .3, .07) for k in range(6)]; soplo(L(19) - .04, .2); [plop(L(19) + .5 + k * .9, .10) for k in range(3)]; golpe(P(19, 6), .26, 44, 5)
# 20, 21, 22
soplo(L(20) - .04, .3); viento(L(20), F(20) - L(20), .035); soplo(P(20, 8) - .05, .2); zumba(P(20, 8), 1.6, .014, 210); cuenta(P(20, 10), .7, .02); golpe(P(20, 13), .30, 42, 4); soplo(L(21) - .04, .2); magia(L(21) + .05, .06)
soplo(L(22) - .04, .2); cuenta(P(22, 2), .6, .02); splash(P(22, 8), .26); agua_s(P(22, 8), P(22, 9) - P(22, 8), .08); soplo(P(22, 9) - .05, .3); viento(P(22, 9), F(22) - P(22, 9), .05); [rechina(P(22, 9) + k, .25, .018) for k in (.4, 1.3)]; golpe(P(22, 14) + .03, .26, 40, 4)
# 23, 24, 25
soplo(L(23) - .04, .2); golpe(P(23, 3) + .03, .30, 44, 5); rechina(P(23, 7) + .3, .25, .025); soplo(L(24) - .04, .2); golpe(P(24, 1) + .03, .44, 36, 4); [chispazo(P(24, 1) + k, .15, .10) for k in (0, .3, .6)]; flama(L(24), F(24) - L(24), .03)
soplo(L(25) - .04, .2); golpe(P(25, 2), .22, 50, 6); soplo(P(25, 3) - .05, .2); magia(P(25, 9), .06); soplo(P(25, 10) - .05, .5); [golpe(P(25, k) + .02, v, 46, 5) for k, v in ((12, .22), (14, .22), (17, .34))]; viento(P(25, 14), F(25) - P(25, 14), .05)
# 26 a 29
soplo(L(26) - .04, .2); [ding(P(26, k), (1046, 1568), .05) for k in (2, 3, 4, 6)]; soplo(P(26, 7) - .05, .2); burbujas(P(26, 7), 2.2, 16, .05); soplo(P(26, 11) - .05, .2); [pop(P(26, 12) + k * .1, .11) for k in range(3)]; golpe(P(26, 15), .24, 46, 5)
soplo(L(27) - .04, .2); plop(P(27, 5), .10); [caja_r(P(27, 4) - .4 + k * .24) for k in range(4)]; pum(L(28) - .04, .24); rechina(L(28), .16, .03); soplo(P(28, 2) - .15, .2, g=.05); splash(P(28, 6) + .1, .14); agua_s(P(28, 6) + .05, F(28) - P(28, 6), .035); vuela(P(28, 7), .8, .025); llanto(P(28, 8) + .3)
soplo(L(29) - .04, .2); ding(L(29) + .05, (1318, 1760), .06); soplo(P(29, 8) - .05, .2); soplo(F(29) + .1, .5); candado_s(F(29) + .5)
mezcla()
