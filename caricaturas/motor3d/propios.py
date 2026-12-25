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
