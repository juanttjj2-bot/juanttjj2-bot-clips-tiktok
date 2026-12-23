# Efectos sintéticos para «Fuga de gas» (30 s). Reusa las funciones de ../segundo-antes-aceite/sfx.py.
import numpy as np, wave, os
here = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(here, '../segundo-antes-aceite/sfx.py')).read().split('# 0–2.85')[0])
DUR = 30.0; N = int(SR * DUR); out = np.zeros(N)

def hiss(d):
    return norm(band(noise(d), 3500, 11000))

def creak(d, f0=180, f1=320):
    t = np.arange(int(d * SR)) / SR; f = f0 + (f1 - f0) * t / d + 15 * np.sin(2 * np.pi * 7 * t)
    return norm(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + band(noise(d), 200, 1500)) * np.sin(np.pi * t / d)

def click():
    return norm(band(noise(0.03), 2000, 9000)) * env(int(0.03 * SR), 0.001, 0.008)

# congelado: golpe + zumbido
put(0.0, hit(1.2), 0.9)
t = np.arange(int(2.7 * SR)) / SR
put(0.0, fade(np.sin(2 * np.pi * 70 * t) * 0.5 + 0.5 * hiss(2.7) * np.linspace(0, 0.4, len(t))), 0.25)
# rebobinado
d = 1.4; t = np.arange(int(d * SR)) / SR; f = 900 - 600 * t / d
rew = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4 + 0.6 * norm(band(noise(d), 1500, 7000)) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t))
put(2.73, fade(norm(rew), 0.05, 0.2), 0.5)
# llega: puerta que rechina, puerta que se cierra
put(4.2, creak(0.6), 0.18); put(5.6, hit(0.4), 0.35)
# el gas: siseo continuo de la estufa (toma MAL)
put(4.19, fade(hiss(6.2), 0.4, 0.3), 0.07)
put(5.8, fade(hiss(0.8), 0.1, 0.2), 0.16)
# GRAVE ERROR + el clic del interruptor
put(9.42, hit(0.8), 0.7); put(10.45, click(), 0.6)
# chispa en cámara lenta: chisporroteo eléctrico
put(10.7, fade(crackle(2.3, 90, 2500, 12000), 0.05, 0.3), 0.35)
d = 2.3; t = np.arange(int(d * SR)) / SR
put(10.7, fade(np.sin(2 * np.pi * 120 * t) * 0.4 * (0.6 + 0.4 * np.sin(2 * np.pi * 13 * t))), 0.12)
# la explosión en cámara lenta
d = 0.8; t = np.arange(int(d * SR)) / SR
put(12.3, norm(band(noise(d), 100, 2500)) * (t / d) ** 3, 0.5)
put(13.1, boom(2.8, 38), 1.0)
put(13.1, fade(fire(2.9, 60, 2500), 0.02, 1.0), 0.55)
# lo correcto
put(16.1, tone(1318, 0.6, 5) + 0.6 * tone(1760, 0.6, 5), 0.25)
put(16.1, fade(hiss(5.0), 0.2, 1.0), 0.05)
# ventana que sube, gas que se va, llave que cierra, puerta, afuera
put(21.6, whoosh(0.5, 200, 1500), 0.25)
put(22.95, click(), 0.5); put(23.0, norm(tone(260, 0.3, 12) + tone(640, 0.3, 14)), 0.25)
put(23.7, creak(0.6, 220, 360), 0.15)
put(24.6, fade(crackle(5.4, 25, 3000, 7000), 0.4, 0.8), 0.06)
for i in range(3): put(24.75 + i * 0.22, tone(1209 if i % 2 else 1336, 0.12, 20) + tone(770, 0.12, 20), 0.12)
# la regla
put(27.09, hit(0.7), 0.6); put(27.75, hit(0.7), 0.6)
put(29.4, tone(880, 0.35, 8) + tone(1320, 0.35, 8), 0.2)
for c in [4.19, 5.8, 6.6, 7.5, 9.42, 16.09, 18.6, 21.22, 22.6, 23.6, 24.6, 26.24, 28.82]:
    put(c - 0.22, whoosh(0.45), 0.2)
out = out / max(1.0, np.abs(out).max() / 0.9)
with wave.open(os.path.join(here, 'sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print('sfx.wav listo')
