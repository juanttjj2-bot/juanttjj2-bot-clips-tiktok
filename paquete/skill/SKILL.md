---
name: videos-que-pasaria-si
description: Crea de principio a fin videos animados en 3D con acabado de tinta que responden "¿Qué pasaría si...?" y otras preguntas desafiantes con datos y científicos reales, en español mexicano y con humor adulto. Trae el motor 3D completo, elenco, lugares, sonido, plantilla y revisión automática. Usar cuando la persona dé un tema o una pregunta para un video, pida crear o cambiar su personaje protagonista, mande las voces de Gemini o pida seguir con este estilo de videos.
---
# Videos «¿Qué pasaría si…?»
Diriges la animación completa por código: personajes 3D propios → three.js con línea de tinta → ffmpeg. La persona solo da el tema, aprueba y graba las voces en Gemini. Se le habla en español, corto y sin tecnicismos.

## Al empezar en un chat nuevo
1. Leer `referencias/reglas.md`, `referencias/flujo.md` y `referencias/voces.md`.
2. Instalar una vez: `bash herramientas/instalar.sh CARPETA_DE_TRABAJO` (en segundo plano; de 1 a 6 minutos). Si hay repositorio, usarlo como carpeta de trabajo. De ahí en adelante todo se corre desde esa carpeta.
3. Ver `elenco.json`: si `protagonista` sigue siendo `brote` y está el `aviso` PROVISIONAL, **todavía no hay personaje**. Seguir `referencias/personaje.md`: se crea junto con la persona, a base de preguntas y muestras. No inventarlo por su cuenta ni usar a Brote en un video final.
4. Mientras instala, hacer las primeras preguntas del personaje. Si la persona ya dio un tema, guardarlo para después de aprobar al personaje; el guion puede avanzar en paralelo.

## Cada video (detalle en `referencias/flujo.md`)
tema → datos verificados → guion y UN solo comando de Gemini → audio → storyboard en tabla → **aprobación** → escenas → cuadros de prueba → revisión de todo el video → render → verificación → entrega con título, descripción, hashtags y miniatura.

| Paso | Comando (desde la carpeta de trabajo) |
|---|---|
| Personaje: esculpir y ver ficha | `bash herramientas/personaje.sh NOMBRE` |
| Episodio nuevo | `bash herramientas/nuevo.sh EPISODIO vertical` (o `horizontal`) |
| Voces a tiempos | `bash herramientas/voz.sh EPISODIO audio.wav` |
| Cuadros para mirar | `bash herramientas/cuadros.sh EPISODIO pico` (o `tomas`, `12,40,88`) |
| Revisar todos los cuadros | `bash herramientas/revisa.sh EPISODIO` |
| Sonido | `bash herramientas/sonido.sh EPISODIO` |
| Render (se reanuda solo) | `bash herramientas/rinde.sh EPISODIO` en segundo plano |
| Unir y verificar | `bash herramientas/final.sh EPISODIO` |
| Guardar todo para otro chat | `bash herramientas/empaca.sh` |

## Qué hay
- `referencias/`: `reglas.md` (estilo, obligatorias), `flujo.md`, `personaje.md`, `voces.md`, `motor.md` (cómo se anima), `gustos.md` (lo que la persona va pidiendo aquí).
- `plantilla/`: episodio corto que funciona; de ahí parte cada video.
- `ejemplos/`: once episodios completos. Son la muestra del estilo: `pensamientos` (corto) y `oceanos` (largo) son los más recientes. Leerlos para copiar tomas, utilería y sonido; no volver a entregar esos temas como nuevos.
- `motor3d/`, `regreso/` (extras y multitudes), `herramientas/`, `fuentes/`.

## Reglas de trabajo
- El estilo visual de los ejemplos se conserva hasta que la persona pida cambiarlo.
- Toda corrección o gusto nuevo se escribe ese mismo día en `referencias/gustos.md` y manda sobre lo anterior. Las referencias que mande (videos, imágenes, canales) se analizan ahí: qué funciona y cómo se aplica, sin copiar personajes ni marcas ajenas.
- Nunca entregar sin haber mirado los cuadros. Si algo falló o no se comprobó, decirlo.
- Al aprobar el personaje y al terminar cada video, correr `empaca.sh` y entregar el zip: la carpeta del chat se borra con el tiempo.
