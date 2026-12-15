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

## Si YouTube bloquea la descarga

A veces YouTube pide iniciar sesión cuando descarga un servidor. En ese caso se puede guardar un
archivo de cookies de YouTube (formato Netscape) en el secreto `YT_COOKIES` del repositorio.
