# Caricaturas

Videos verticales 2D dibujados solo con código. Cada episodio es una carpeta con `guion.json` (líneas, duraciones y efectos) y `escena.js` (actuación y cámara).

    cd caricaturas/motor && npm install && cd ../..      # una vez; también hacen falta ffmpeg y numpy
    python caricaturas/motor/render.py caricaturas/cabeza-mentirosa salida/cabeza-mentirosa.mp4
    python caricaturas/motor/render.py caricaturas/cabeza-mentirosa salida/hoja.jpg --muestra 35

Para poner voces, guarda `voz/01.wav`, `voz/02.wav`… en la carpeta del episodio y vuelve a renderizar: los tiempos y las bocas se ajustan solos.
