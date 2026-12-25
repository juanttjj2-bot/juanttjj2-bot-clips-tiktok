"""Sonido de este episodio: musica por tramos, efectos amarrados a las palabras y mezcla."""
from sonido import *
# musica: calla un instante antes de cada golpe
tenso(0, P(1, 5) - .10, puls=.3); tenso(P(1, 6) + .1, F(1), puls=0, g=.8); tenso(L(2), P(2, 24) - .30, puls=.35, g=.9)
fiesta(L(3), F(3) + .1, 126); travieso(L(4), F(5) - .3, 108); tenso(L(6), F(6), puls=.25); travieso(L(7), F(8), 104); marcha(L(9), P(10, 14) - .25, 116); travieso(L(11), F(11), 100)
marcha(L(12), P(13, 2) - .1, 120); tenso(L(14), F(14), puls=.5); tierno(L(15), F(15) + .1, 70); cajita(L(16), (76, 72, 69, 64, 69), .46); travieso(L(17), F(17), 100)
maravilla(L(18), P(18, 19) - .15, 0, .8); travieso(P(18, 19), P(20, 10) - .35, 98); tenso(L(21), P(21, 6) - .25, puls=.4); tierno(L(22), F(23) + .1, 76, tr=-2)
fiesta(L(24), F(24), 124); tierno(L(25), P(25, 2) - .05, 88); ranchero(P(25, 2), F(25) + .1, 176); travieso(L(26), F(26), 104); fiesta(L(27), F(27) + .8, 122)
# 1 gancho, 2 respuesta
viento(0, 3.4, .035); soplo(.25, .5, (300, 2500), .07); sube(P(1, 4), .45, .035); golpe(P(1, 5) + .02, .30, 42, 5); golpe(P(1, 6) + .04, .22, 50, 6); soplo(P(1, 7) - .05, .2); golpe(P(1, 10) + .05, .42, 34, 4)
soplo(L(2) - .04, .2); cuenta(P(2, 0) + .2, .5, .02); apaga(P(2, 6), .9, .10); interr(P(2, 6), .22); soplo(P(2, 7) - .05, .2); agua_s(P(2, 7), 1.6, .07); splash(P(2, 11), .16); soplo(P(2, 13) - .05, .2); golpe(P(2, 24) + .03, .42, 40, 4)
# 3, 4
soplo(L(3) - .04, .2); [pop(P(3, k), .13) for k in (1, 3, 7)]; ding(P(3, 7) + .05, (1046, 1568), .05); soplo(P(3, 8) - .05, .2); vuela(P(3, 8), .9, .05)
soplo(L(4) - .04, .2); rechina(L(4) + .2, .5, .025); rechina(L(4) + 1.0, .5, .02); soplo(P(4, 6) - .05, .2); silbido(P(4, 8) + .25, .03); soplo(P(4, 12) - .2, .2); caja_r(P(4, 15) - .05)
# 5, 6
plop(L(5), .14); soplo(L(5), .16); ding(P(5, 5), (784, 1046), .05); soplo(P(5, 6) - .05, .2); motor(P(5, 6), P(5, 18) - P(5, 6), .035, 60, 64); apaga(P(5, 18) - .1, 1.4, .12); cuenta(P(5, 20) - .6, .6, .025); golpe(P(5, 20) + .05, .40, 40, 4)
soplo(L(6) - .04, .2); soplo(P(6, 2) - .05, .2); [ding(P(6, 6) + k, (659, 523), .05) for k in (0, .5)]
# 7, 8
soplo(L(7) - .04, .2); motor(L(7) + .1, .8, .04, 70, 40); apaga(P(7, 2), .7, .07); soplo(P(7, 6) - .05, .2); agua_s(P(7, 6), F(7) - P(7, 6), .08); cuenta(P(7, 13) - .5, .9, .025); golpe(P(7, 13) + .42, .34, 44, 4); burbujas(P(7, 18), .9, 10, .05)
splash(L(8), .22); agua_s(L(8), F(8) - L(8), .05); [rechina(L(8) + k, .16, .018) for k in (.6, 1.3)]; soplo(P(8, 7) - .05, .2); silbido(P(8, 10), .05)
# 9, 10, 11
soplo(L(9) - .04, .2); golpe(P(9, 1) - .02, .22, 60, 6); soplo(L(10) - .04, .2); ding(P(10, 2), (1318, 1760), .05); soplo(P(10, 3) - .05, .2); pop(P(10, 5), .12); pop(P(10, 6), .12); vuela(P(10, 8), P(10, 14) - P(10, 8), .06); cuenta(P(10, 14) - .3, .9, .025); golpe(P(10, 14) + .6, .42, 38, 4); fanfarria(P(10, 17), .035)
soplo(L(11) - .04, .2); plato_r(L(11) + .1, .08); interr(P(11, 5) + .1, .16)
# 12, 13, 14
soplo(L(12) - .04, .2); [papel(L(12) + .15 + k * .28, .09) for k in range(6)]; gas_s(P(12, 10), .8, .06); soplo(L(13) - .04, .2); motor(L(13), .35, .07, 60, 48); [chispazo(L(13) + .3 + k, .15, .10) for k in (0, .25)]; pum(L(13) + .62, .24); soplo(P(13, 2) - .05, .2); llanto(P(13, 7) + .35)
soplo(L(14) - .04, .3); grillo(L(14) + .2, F(15) - L(14), .022); golpe(P(14, 5) + .05, .20, 38, 4)
# 15 a 17
[zumba(L(15) + .55 + k, .32, .03, 425) for k in (0, .62)]; soplo(P(15, 2) - .05, .2); golpe(P(15, 6) + .1, .24, 52, 6); soplo(L(16) - .04, .2); flama(L(16), F(16) - L(16) + .3, .03); [grillo(P(16, 3) + .4, .6, .03)]; soplo(L(17) - .04, .2); ding(L(17), (784, 659), .05)
# 18 a 20: la cueva
soplo(L(18) - .04, .3); soplo(P(18, 3) - .05, .2); golpe(P(18, 3) + .1, .24, 46, 4); [burbuja(t, .05) for t in np.arange(P(18, 3), P(20, 10), 1.35)]; soplo(P(18, 11) - .05, .2); [clic(P(18, 12) - .3 + i * .075, .10) for i in range(23)]; golpe(P(18, 12) + 1.45, .36, 40, 4); soplo(P(18, 19) - .05, .2); [desliza(P(18, 25) + k, .08, 2100, 2700, .035) for k in (0, .14)]
soplo(L(19) - .04, .2); pop(P(19, 3), .12); soplo(L(20) - .04, .2); [desliza(L(20) + .5 + k, .08, 2100, 2700, .03) for k in (0, .15)]; clic(P(20, 5), .2); soplo(P(20, 6) - .05, .2); desliza(P(20, 10) + .02, .16, 700, 260, .08); pum(P(20, 10) + .19, .42); [pon(nota(f, 1.1, 4.5, (1, .6, .5)), P(20, 10) + .19, .10) for f in (620, 1490, 2310)]
# 21 a 23
soplo(L(21) - .04, .2); [pop(L(21) + .1 + k * .12, .09) for k in range(2)]; sube(P(21, 5) - .1, .7, .05); cuenta(P(21, 6) - .3, .6, .025); golpe(P(21, 6) + .35, .44, 38, 4); latido(P(21, 9) + .3, .26)
soplo(L(22) - .04, .2); golpe(P(22, 2), .30, 44, 4); soplo(P(22, 3) - .05, .2); ding(P(22, 4), (1046, 1568), .06); vuela(P(22, 9), 1.4, .06); golpe(P(22, 11) + .1, .40, 36, 3.5); viento(P(22, 11), 1.4, .06); soplo(L(23) - .04, .2); ding(P(23, 6), (659, 523), .04)
# 24 a 27
bocina(L(24) - .02, .25, .03); prende(L(24), .5, .04); golpe(L(24) + .05, .30, 60, 7); soplo(P(24, 5) - .05, .2); ding(P(24, 7), (880, 1174), .05); soplo(L(25) - .04, .2); magia(P(25, 2) - .05, .05); soplo(L(26) - .04, .2); papel(P(26, 0), .14); caja_r(P(26, 3) - .05)
soplo(L(27) - .04, .2); ding(P(27, 3), (1318, 1760), .06); soplo(P(27, 5) - .05, .2); desliza(P(27, 5), .30, 160, 90, .05); pum(P(27, 8) + .05, .28); candado_s(F(27) + .12)
mezcla()
