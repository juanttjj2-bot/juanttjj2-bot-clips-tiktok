"""Sonido de este episodio: musica por tramos, efectos amarrados a las palabras y mezcla."""
from sonido import *
# musica
tenso(0, P(1, 6) - .06, puls=.25); tenso(P(1, 12) - .05, F(1), puls=0, g=.9); travieso(L(2), F(2), 104); marcha(L(3), P(3, 8) - .1, 118); fiesta(P(3, 8), F(3) + .2, 126)
travieso(L(4), F(4), 100); fiesta(L(6), F(6) + .05, 118); travieso(L(7), F(7), 96); fiesta(P(9, 2), F(9), 112); travieso(L(10), P(10, 11) - .1, 108); tenso(P(10, 11), F(10), puls=.3); marcha(L(12), F(12), 124)
marcha(L(13), P(13, 7) - .1, 116); ranchero(P(13, 10), F(13) + .1, 176); travieso(L(14), P(14, 9) - .15, 112); cajita(L(15) - .1, (76, 72, 69, 64, 69, 72, 76), .42); tierno(L(16) - .1, F(16), 72, tr=-2)
tenso(L(17), F(17), puls=.2); tenso(L(19), P(19, 3) + .1, puls=0, g=.9); tierno(L(20) - .3, F(21) + .1, 76); fiesta(L(22) + .1, F(22) + 1.1, 112)
# 1
motor(0, 1.5, .08, 80, 190); bocina(.10, .9, .035, (330, 415)); tropel(0, .1); soplo(P(1, 6) - .10, .25); viento(P(1, 6), 1.3, .03); pop(P(1, 6) + .12, .16); soplo(P(1, 12) - .1, .25); motor(P(1, 12) - .1, F(1) - P(1, 12) + .2, .06, 150, 90); golpe(P(1, 13), .34, 42, 4)
# 2, 3
soplo(L(2) - .12, .2); [rechina(L(2) + .15 + k * .42, .30, .022) for k in range(4)]; plop(P(2, 1), .12); pum(L(3) - .08, .30); [pop(P(3, k), .10) for k in (3, 4, 7)]; soplo(P(3, 8) - .06, .2); sube(P(3, 8), P(3, 11) - P(3, 8), .05); golpe(P(3, 11) + .02, .40, 42, 4); ding(P(3, 11) + .05, (784, 1046, 1568), .06)
# 4, 5, 6
soplo(L(4) - .1, .2); vuela(P(4, 1) + .22, .42, .08); splash(P(4, 1) + .64, .16); pum(L(5) - .10, .42); ding(P(6, 0) + .02, (1046, 1568), .09); golpe(P(6, 0) + .02, .22, 60, 7); sube(P(6, 0) + .2, .3, .04)
# 7, 8, 9
soplo(L(7) - .08, .2); destapa(L(7) - .04, .16); zumba(L(7), F(7) - L(7), .022, 100); pum(L(8) - .1, .42); soplo(L(9) - .08, .18); ding(L(9) + .02, (1046, 1568, 2093), .08); golpe(L(9) + .02, .26, 55, 6); [rechina(P(9, 2) + .1 + k * .7, .22, .02) for k in range(2)]; golpe(P(9, 2) + .08, .26, 48, 5)
# 10, 11, 12
soplo(L(10) - .1, .2); [plop(L(10) + .1 + k * .35, .09) for k in range(5)]; soplo(P(10, 7) - .06, .2); [agua_s(P(10, 7) + k * .62, .5, .035) for k in range(2)]; magia(P(10, 9), .035); soplo(P(10, 11) - .06, .2); splash(P(10, 14) + .03, .20); golpe(P(10, 14) + .05, .34, 40, 4)
pum(L(11) - .1, .45); soplo(L(12) - .08, .2); cuenta(L(12), .5, .03); golpe(L(12) + .45, .24, 42, 4); ding(L(12) + .48, (1046, 1568, 2093), .07)
# 13
soplo(L(13) - .1, .2); pum(L(13) + .25, .34); gentio(L(13) + .3, 2.9, .035); ding(P(13, 7), (784, 988, 1175), .08); golpe(P(13, 7), .28, 50, 5); soplo(P(13, 10) - .06, .2); [rechina(P(13, 10) + .3 + k * .9, .2, .014) for k in range(2)]; soplo(P(13, 17) - .06, .2); muerde(P(13, 24) + .05, .24); muerde(P(13, 24) + .4, .18)
# 14, 15, 16
soplo(L(14) - .1, .2); [splash(L(14) + .22 + k * .30, .10) for k in range(3)]; soplo(P(14, 5) - .06, .2); sube(P(14, 5), P(14, 9) - P(14, 5) - .12, .04); interr(P(14, 9) - .12, .20); grillo(P(14, 9) + .1, 1.6, .04)
soplo(P(15, 4) - .1, .2, g=.08); apaga(P(16, 4) - .55, .9, .055); [pop(P(16, 4) - .5 + k * .09, .05) for k in range(6)]; golpe(P(16, 4), .30, 38, 3)
# 17, 18, 19
soplo(L(17) - .1, .2); motor(L(17) - .1, P(17, 8) - L(17), .07, 90, 170); bocina(P(17, 3), 1.0, .025, (330, 415)); soplo(P(17, 8) - .1, .2); [latido(P(17, 8) + k * .42, .18) for k in range(4)]; motor(P(17, 8), F(17) - P(17, 8), .03, 120, 190)
pum(L(18) - .1, .5); estruendo(L(18), 1.3, .07); viento(L(18), 1.4, .08); sube(L(19) - .30, 1.15, .05); cuenta(L(19) - .17, .95, .05); motor(L(19), P(19, 3) + .24 - L(19), .035, 150, 230); bocina(P(19, 3) - .1, .32, .03, (330, 415))
t = P(19, 3) + .24; pum(t, .38); golpe(t, .36, 32, 2.2); chispazo(t, .5, .07); vidrio(t + .05, .08); [plato_r(t + .8 + k * .13, .07) for k in range(4)]; rechina(t + .2, .8, .015); gas_s(t + .8, .8, .04); golpe(t + 1.12, .5, 40, 4)
# 20, 21, 22
soplo(L(20) - .35, .35); grillo(L(20) - .2, F(22) + 1.0 - L(20), .02); papel(L(20) + .3, .12); clic(L(20) + .5, .18); clic(L(20) + .75, .18); magia(P(20, 5), .05); interr(L(21) - .16, .12); ding(L(22) - .02, (1046, 1568, 2093), .10); golpe(L(22), .24, 60, 7); fanfarria(F(22) + .25, .045)
mezcla()
