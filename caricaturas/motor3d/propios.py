"""PERSONAJES PROPIOS (la forma). Aqui se esculpe el protagonista de cada canal; los colores y accesorios van en propios.js.
Medidas en metros: x = ancho (+ es su izquierda), y = fondo (- es el frente), z = alto. Cabeza: centro (0, 0, 1.31), radio .28; cuello z = 1.05.
La cara se dibuja sola en el frente: ojos en z = 1.335 (x = +-.11) y boca en z = 1.17. Dejar ahi una superficie lisa y curva, sin adornos.
Piezas de formas.py: elip(P, centro, radios) · cono(P, a, b, ra, rb) · cadena(P, puntos, radios) · curva(P, puntos, radios) tubo suave · une(a, b, k) funde · quita(a, b, k) resta
Un molde recibe (base, hojas) y devuelve (cabeza, adornos). Adornos: 'hojas' (lo de arriba) y 'extra' (cuernos, orejas, pelusa): (funcion, caja_min, caja_max, paso)
La cabeza completa debe caber en x +-.42, y +-.40, z .98 a 1.82; un adorno puede salir mas si su caja lo cubre.

Ejemplo (una gota con dos orejas):
def orejon(base, hojas):
    def cabeza(P): return une(base(P), elip(P, (0, .01, 1.50), (.17, .16, .16)), .08)
    def orejas(P): return np.minimum(curva(P, [(-.2, .02, 1.45), (-.33, .02, 1.6), (-.3, .02, 1.74)], [.06, .05, .02]), curva(P, [(.2, .02, 1.45), (.36, .02, 1.5), (.42, .02, 1.38)], [.06, .05, .03]))
    return cabeza, {'extra': (orejas, (-.42, -.08, 1.28), (.48, .12, 1.80), .0036)}
MOLDES['orejon'] = orejon;  GROSOR['orejon'] = 1.1;  CUERPO['orejon'] = lambda k, P: une(k, elip(P, (0, -.01, .78), (.11, .10, .13)), .05)   # pancita
"""
import numpy as np; from formas import *
MOLDES = {}   # nombre: funcion(base, hojas)
GROSOR = {}   # nombre: grosor de cuerpo y brazos (1 = palito, 1.75 = robusto)
MANOS = {}    # nombre: tamano de manos (1.32 normal)
CUERPO = {}   # nombre: funcion(k, P) que agrega volumen al cuerpo (pancita, etc.)

# ---- Elenco del estilo de dibujo (sudadera, delantal): el volumen va aqui; los colores y las costuras se pintan en propios.js (zona)
def brote2(base, hojas): return base, {'hojas': (lambda P: hojas(np.stack([P[..., 0] / 1.35, P[..., 1] / 1.35, 1.53 + (P[..., 2] - 1.53) / 1.35], -1)) * 1.2, (-.26, -.13, 1.50), (.33, .13, 1.88), .0034)}
MOLDES['brote2'] = brote2; GROSOR['brote2'] = 1.42; MANOS['brote2'] = 1.40
def sudadera2(k, P):   # torso de sudadera, orilla abultada y gorro caido atras
    k = une(k, cono(P, (0, .004, .72), (0, 0, .95), .112, .084), .03); k = une(k, elip(P, (0, .004, .665), (.112, .098, .034)), .014)
    R = np.hypot(P[..., 0], (P[..., 1] - .012)); z = P[..., 2] - 1.035 - .10 * P[..., 1]; return une(k, np.hypot(R - .092, z) - .040, .018)
CUERPO['brote2'] = sudadera2
def mama(base, hojas):
    def pelo(P):
        k = elip(P, (0, .035, 1.345), (.306, .285, .272)); k = quita(k, elip(P, (0, -.30, 1.255), (.262, .27, .235)), .012); k = np.maximum(k, 1.13 - .35 * P[..., 1] - P[..., 2])
        for q, x in ((-1, .16), (1, .10)): k = une(k, cadena(P, [(.05, -.10, 1.565), (.05 + q * x, -.215, 1.50), (q * .262, -.12, 1.36)], [.050, .046, .034], .02), .02)
        return une(k, elip(P, (0, .05, 1.665), (.128, .122, .108)), .014)
    return base, {'hojas': (pelo, (-.36, -.32, 1.02), (.36, .36, 1.82), .0046)}
MOLDES['mama'] = mama; GROSOR['mama'] = 1.35; MANOS['mama'] = 1.36
CUERPO['mama'] = lambda k, P: une(une(k, cono(P, (0, .004, .60), (0, 0, .92), .150, .080), .03), elip(P, (0, .004, .56), (.158, .135, .040)), .02)
