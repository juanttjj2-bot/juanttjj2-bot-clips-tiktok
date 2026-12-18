# juanttjj2-bot-clips-tiktok

Saca clips verticales para TikTok de videos y en vivos de YouTube.

## Cómo funciona

1. **1 - Transcribir en vivo** (Actions): recibe el enlace, baja solo el audio, lo transcribe con
   Whisper y guarda el texto con marcas de tiempo en `transcripciones/<id>.txt`.
2. Con esa transcripción se eligen los mejores momentos y se escribe `clips/<id>.json`:

   ```json
   {
     "url": "https://www.youtube.com/watch?v=...",
     "formato": "fondo_borroso",
     "clips": [
       {"inicio": "00:12:30", "fin": "00:13:20", "gancho": "NO VAS A CREER LO QUE DIJO", "nombre": "clip1"}
     ]
   }
   ```

   `formato` puede ser `fondo_borroso` (el video completo al centro con el fondo desenfocado) o
   `recorte_centro` (recorta el centro a pantalla completa).
3. **2 - Hacer clips** (Actions): descarga solo esos tramos, los pone en 1080x1920, les quema el
   gancho arriba y subtítulos palabra por palabra, y los publica como un *release* del repositorio.

## Animaciones (Shorts de caricatura 2.5D)

Cada animación es un archivo `animaciones/<nombre>/scene.js`, escrito con la skill
`.claude/skills/sen-yapardin-blender-shorts-25d-cartoon`.

**4 - Animar** (Actions) se lanza solo al subir un `scene.js` nuevo o cambiado (o a mano, indicando la escena):
reparte los fotogramas entre 20 máquinas en paralelo, junta el MP4 vertical (1080x1920) y lo publica como
*release* `animacion-<nombre>-<n>`, con una hoja de contactos para revisarlo de un vistazo.

Serie **«El segundo antes»**: cada episodio abre congelado en el instante del desastre (órbita de 360°),
rebobina y cuenta cómo se llegó ahí con cámara lenta, arcos de cámara y cambios de foco.

## Si YouTube bloquea la descarga

A veces YouTube pide iniciar sesión cuando descarga un servidor. En ese caso se puede guardar un
archivo de cookies de YouTube (formato Netscape) en el secreto `YT_COOKIES` del repositorio.
