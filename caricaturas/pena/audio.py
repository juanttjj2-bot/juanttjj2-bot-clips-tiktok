"""Sonido de la muestra (renglones 1 a 10): musica por tramos, efectos amarrados a las palabras y mezcla."""
from sonido import *
fiesta(0, F(1) + .1, 128); travieso(L(2), F(2), 88); marcha(L(3), P(3, 5) - .1, 118); fiesta(P(3, 5), F(3) + .2, 126)
travieso(L(4), P(4, 2), 108); fiesta(P(4, 5), F(5) + .1, 122); travieso(L(6), P(6, 4), 100); tenso(P(6, 4), F(7), puls=.4, g=.7); fiesta(L(8), F(8) + .1, 122)
ranchero(L(9), P(9, 8) - .1, 172); travieso(P(9, 8), P(9, 15), 96); fiesta(P(9, 15), F(9) + .1, 122); tierno(L(10), P(10, 10) - .2, 70, tr=-2); fiesta(P(10, 10), F(10) + 1.1, 122)
def paga(t, n=8): moneda(t, n, .045); ding(t, (1046, 1568, 2093), .08); golpe(t, .22, 60, 7); magia(t + .08, .025)
gentio(0, F(1), .06); soplo(0, .5); soplo(P(1, 4) - .08, .2); plop(P(1, 4) + .02, .14); [gallo(P(1, 4) + .12)]; soplo(P(1, 7) - .08, .25); golpe(P(1, 7), .26, 48, 5); soplo(P(1, 11) - .1, .2); paga(P(1, 14), 14); golpe(P(1, 14), .36, 42, 4)
interr(L(2) - .12, .22); motor(L(2) - .1, F(2) - L(2) + .3, .035, 58, 66); apaga(P(2, 2), .6, .05)
pum(L(3) - .08, .30); gentio(L(3), 1.4, .05); [pop(P(3, k), .10) for k in (0, 1, 2, 4)]; soplo(P(3, 5) - .08, .2); sube(P(3, 5), P(3, 9) - P(3, 5), .05); golpe(P(3, 9) + .02, .40, 42, 4); paga(P(3, 9) + .06, 12)
soplo(L(4) - .1, .2); [paso_s(L(4) + k * .28 - .05, .12) for k in range(2)]; desliza(P(4, 2) - .06, .45, 900, 260, .07); pum(P(4, 2) + .40, .46); gentio(P(4, 5) - .05, 2.4, .07); soplo(L(5) - .12, .18); paga(L(5), 6)
soplo(L(6) - .1, .2); interr(P(6, 4) - .02, .26); grillo(P(6, 4) + .1, F(7) - P(6, 4), .035); soplo(L(7) - .1, .3, g=.08); gentio(L(8) - .1, .9, .08); paga(L(8), 8)
soplo(L(9) - .1, .2); silbido(L(9) + .1, .03); soplo(P(9, 8) - .1, .2); interr(P(9, 8) + .2, .2); desliza(P(9, 10), .7, 520, 300, .05, 8); paga(P(9, 15), 10); gentio(P(9, 12), 1.6, .05)
soplo(L(10) - .1, .25); lluvia(L(10), 1.9, .02); llanto(L(10) + .3); llanto(L(10) + 1.0); soplo(P(10, 6) - .1, .25); interr(P(10, 10) - .14, .26); paga(P(10, 10), 16); fanfarria(F(10) + .3, .04)
mezcla()
