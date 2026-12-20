# Qué tomamos del paquete «shorts-animados-claude» (LuisPa / Mr omi, MIT) para nuestros shorts

Medida del video «llave-barbilla» con herramientas/medir_30fps.py (referencia entre paréntesis):
brillo mediano 0.45 (0.57) · cámara en movimiento 65.7 % (>80 %) · cortes 38 (0–1) · saturación 0.47 (alta).

Reglas que aplicamos desde ahora:
1. Color: `grade.txt` junto a scene.js (curvas + saturación + sombras frías). Atardecer: sombras violeta-azul, nunca cafés.
2. Cámara: nunca quieta; empuje lento en cada pausa (0.15–0.35 %/cuadro, 0.6 % en palabras fuertes); giros de 4° en énfasis;
   sacudida en impactos que cambia de signo y se apaga en 7 cuadros. Menos cortes: deslizamientos suaves de 18–40 cuadros
   dentro del mismo lugar; corte solo al cambiar de lugar.
3. Desenfoque: primeros planos 12–16 px, planos medios 10–12, tomas abiertas 0; enfoque en los ojos.
4. Objetos de primer plano desenfocados (hombro, poste, letrero) en ~1/3 de los planos medios y cercanos, cubriendo 10–25 % de
   un borde. Nada a menos de ~2 m del lente que quede como mancha (ojo con la nuca en contraplanos).
5. Reacciones en pantalla 0–3 cuadros antes de su palabra.
6. Medir cada render con medir_30fps.py antes de entregar.
Se mantiene lo del canal: subtítulos, burlas con voces, personajes 2D del kit.
