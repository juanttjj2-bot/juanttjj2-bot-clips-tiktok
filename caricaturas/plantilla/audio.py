"""Sonido de este episodio: musica por tramos, efectos amarrados a las palabras y mezcla."""
from sonido import *
# musica: calla un instante antes de cada golpe
tenso(0, P(1, 5) - .15, puls=.3); tenso(P(1, 6) + .1, F(1), puls=0, g=.8); travieso(L(2), C(2, 3), 104); maravilla(C(2, 3), F(2), 0, .9); fiesta(L(3), F(3), 126); travieso(L(4), F(4), 112); tierno(L(5), C(5, 7) - .25, 84); cajita(C(5, 7), (76, 72, 69, 64), .34)
# efectos
soplo(.30, .6, (300, 2500), .10); flama(.1, P(1, 5), .05); sube(P(1, 4), .5, .04); interr(P(1, 6), .30); golpe(P(1, 6) + .05, .42, 38, 4); apaga(P(1, 6) + .1, 1.0, .06)
soplo(L(2) - .04, .2); ding(P(2, 2), (784, 659), .04); soplo(C(2, 3), .2); cuenta(P(2, 4), 1.4, .025); ding(P(2, 4) + 1.4, (1318, 1760), .05)
soplo(L(3) - .04, .2); cuenta(P(3, 8), .8, .025); golpe(P(3, 8) + .8, .2, 60, 7); soplo(L(4) - .04, .2); papel(L(4) + .05, .10); soplo(C(4, 8), .14); caja_r(P(4, 8) + .25)
soplo(L(5) - .04, .2); grillo(L(5) + .4, 1.4, .02); soplo(C(5, 7), .16); golpe(P(5, 9), .22, 46, 5)
mezcla()
