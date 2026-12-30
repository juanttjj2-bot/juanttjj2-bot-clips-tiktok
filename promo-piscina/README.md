# Promo piscina (30 s, 9:16)
1. `npm i` y `pip install numpy opencv-python-headless`
2. `python3 clips.py <video-de-la-piscina.mp4>` prepara el video real
3. `python3 musica.py` genera los efectos (`fx.wav`) y `python3 mezcla.py voz.wav musica.wav voz-inicio.wav` une voz, música y efectos
4. `node render.js` deja `salida/promo-piscina-voz.mp4` (`node render.js foto 9` saca un fotograma)

Los textos están en `textos()` dentro de `escena.js`.
