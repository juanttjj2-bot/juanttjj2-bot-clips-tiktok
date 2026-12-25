# Crear al protagonista, junto con la persona
El personaje sale de sus respuestas. Nada de entregarlo hecho: preguntar, mostrar, corregir, aprobar.

## Lo que ya dijo
Un personaje «como Brote, pero distinto»: llamativo, tipo stickman 3D, **raro**, como un Teletubby o como una de las emociones de Intensamente, bastante peculiar. Son una pista del aire que busca (forma simple, color fuerte, una rareza que se recuerde), no algo que copiar: el resultado tiene que ser original para poder monetizarlo. Confirmarlo al empezar, por si cambió de idea.

## 1. Preguntas (de dos o tres por mensaje, con opciones para elegir)
1. **Cabeza:** gota, frijol, nube, gomita, piedra, estrella, algo sin nombre… ¿Suave o con picos?
2. **Color:** uno que domine y uno que contraste. Avisar si se parece a uno del elenco (verde Brote, amarillo Foco, rosa Chispa, azul Nube y Gota, gris Roca, rojo Brasa).
3. **La rareza:** una sola cosa que nadie más tenga: antena que cambia de color con la emoción, ojos distintos, un cuerno chueco, un hueco en el pecho, cola, collar…
4. **Ojos y gesto en reposo:** desvelado, desconfiado, de loco, de todo me vale.
5. **Cuerpo:** palito, pancita, robusto, chaparro. Zapatos o descalzo.
6. **Personalidad:** ¿qué quiere, a qué le tiene miedo, de qué se burla? ¿Cómo habla y qué frase repite?
7. **Voz:** hombre, mujer o indefinida; grave o aguda. Proponer 2 voces de Gemini que no use nadie (`voces.md`); quedan libres, por ejemplo, Sadachbia, Zubenelgenubi, Achird, Zephyr, Orus, Autonoe y Despina. Comprobar que existan en Gemini.
8. **Nombre:** 3 a 5 propuestas cortas que salgan de lo contestado. Revisar que no exista ya un personaje conocido igual.
9. **Elenco:** ¿se quedan Vale, Foco, Tuna y los demás, o quiere compañeros nuevos? Los nuevos se crean igual.

Preguntar lo siguiente según lo que conteste. Si dice «lo que tú quieras», proponer algo concreto y seguir.

## 2. Muestras
Hacer **2 o 3 versiones que se distingan de verdad** (silueta, no solo color), con nombres provisionales, y enseñar las fichas juntas.
1. Forma en `motor3d/propios.py` (`MOLDES`, `GROSOR`, `CUERPO`); colores, ojos y accesorios en `motor3d/propios.js`. Cada archivo trae medidas y un ejemplo.
2. `bash herramientas/personaje.sh NOMBRE` → `trabajo/ficha-NOMBRE.jpg` (8 cuadros: gestos, giro, espalda, manos). Tarda menos de un minuto.
3. Mirarla antes de enseñarla: silueta clara aun en negro, cara lisa y sin adornos encima, boca visible, manos bien, contraste entre cabeza, ojos y fondo, adornos sin bultos ni pedazos sueltos. Lo que falle se arregla primero.
4. Preguntar qué se queda, qué se va y qué se exagera. Repetir hasta el «me gusta».

Si cambia mucho el tamaño de la cabeza o le salen cosas a los lados, probarlo en dos o tres poses de la plantilla: que las manos alcancen la cara y nada se encime.

## 3. Guardarlo
1. `elenco.json`: `protagonista`, su renglón en `voces` (`letra` única, `voz`, `actor`) y quitar el `aviso`. Las plantillas usan `PROTA`, así que cambia solo.
2. `referencias/voces.md`: su voz fija, con descripción. No cambia nunca.
3. `referencias/protagonista.md` (crear): quién es, qué quiere, miedos, muletillas, cómo trata a cada personaje, colores exactos y lo que nunca haría.
4. En `plantilla/COMANDO-VOCES.txt`, cambiar a BROTE por el nuevo.
5. Borrar las versiones descartadas de `propios.py`, `propios.js` y `datos/`. Dejar a Brote fuera de los videos, salvo que la persona lo pida.
6. `bash herramientas/empaca.sh` y entregar el zip nuevo.
