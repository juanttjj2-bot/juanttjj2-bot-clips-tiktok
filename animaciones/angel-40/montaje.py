# Montaje de «angel-40»: corta los clips 3D por tiempos de la voz, los lleva a 1080x1920 con una deriva lenta de cámara,
# pone encima la capa HUD (hud/ de hud.mjs) y mezcla voz + música + efectos. Uso: python3 montaje.py  → salida/angel-40.mp4
import json, os, subprocess, wave
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); os.chdir(AQUI)
J = json.load(open('tiempos.json')); B = J['B']; FPS = 30; END = B['end']

# (clip, origen desde, origen hasta, destino desde, destino hasta): la velocidad sale de los dos largos
SEG = [('c01', 1.3, 3.6, 0, B['camiseta'] - 0.25), ('c01', 5.6, 7.9, B['camiseta'] - 0.25, B['p2']),
       ('c02', 2.4, 6.4, B['p2'], B['cabes'] - 0.3), ('c03', 6.0, 7.6, B['cabes'] - 0.3, B['p3']),
       ('c04', 2.0, 8.0, B['p3'], B['p4']), ('c02', 5.0, 10.0, B['p4'], B['p5']),
       ('c05', 1.2, 7.4, B['p5'], B['p6']), ('c06', 1.0, 5.2, B['p6'], B['p7']),
       ('c07', 0.8, 4.4, B['p7'], B['cubres'] - 0.1), ('c07', 5.6, 6.7, B['cubres'] - 0.1, B['p8']),
       ('c08', 1.0, 8.0, B['p8'], B['p9']), ('c09', 5.5, 8.4, B['p9'], B['p10']), ('c10', 2.0, 7.5, B['p10'], END)]
DRIFT = [(0, -1), (1, 0), (-1, 0), (0, 1), (1, 1), (-1, 0), (0, -1), (1, 0), (0, 1), (-1, 0), (0, 1), (1, -1), (0, -1)]

def video():
    ins, fil = [], []
    for i, ((c, a, b, d0, d1), (dx, dy)) in enumerate(zip(SEG, DRIFT)):
        n = round(d1 * FPS) - round(d0 * FPS); sp = (b - a) / (n / FPS)
        print(f'{i:2d} {c} {a:4.1f}-{b:4.1f} → {d0:5.2f}-{d1:5.2f}  x{sp:.2f}')
        ins += ['-i', f'clips/{c}.mp4']
        # sobre-escala 8 % y desliza el recorte (deriva lenta) + nitidez; exactamente n cuadros
        fil.append(f'[{i}:v]trim={a}:{b},setpts=(PTS-STARTPTS)/{sp:.5f},fps={FPS},scale=1166:2074:flags=lanczos,'
                   f"crop=1080:1920:x='43+{dx}*40*(n/{n}-0.5)':y='77+{dy}*70*(n/{n}-0.5)',unsharp=5:5:0.6,"
                   f'tpad=stop_mode=clone:stop=2,trim=end_frame={n},setsar=1[v{i}]')
    fil.append(''.join(f'[v{i}]' for i in range(len(SEG))) + f'concat=n={len(SEG)}:v=1:a=0[base]')
    hud = len(SEG); ins += ['-framerate', str(FPS), '-i', 'hud/%05d.png']
    fil.append(f'[base][{hud}:v]overlay=0:0:format=auto,format=yuv420p[out]')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *ins, '-filter_complex', ';'.join(fil), '-map', '[out]',
                    '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-r', str(FPS), 'salida/video.mp4'], check=True)

R = 44100; N = int(END * R)
def leer(n):
    with wave.open(n) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32).reshape(-1, w.getnchannels()) / 32768
        if w.getframerate() != R: a = np.stack([np.interp(np.arange(0, len(a), w.getframerate() / R), np.arange(len(a)), a[:, k]) for k in range(a.shape[1])], 1)
        return a.mean(1) if a.shape[1] > 1 else a[:, 0]
def audio():
    fx = np.zeros((N, 2), np.float32)
    def poner(n, t, vol=1.0):
        a = leer(f'sfx/{n}.wav') * vol; i = max(0, int(t * R)); a = a[:max(0, N - i)]; fx[i:i + len(a)] += a[:, None]
    with wave.open('sfx/musica-curiosidad-42s.wav') as w:
        m = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32).reshape(-1, w.getnchannels()) / 32768
    m = m[:N] * 0.30; m[-int(1.2 * R):] *= np.linspace(1, 0, int(1.2 * R))[:, None]; fx[:len(m)] += m if m.shape[1] == 2 else np.repeat(m, 2, 1)
    for s in SEG[1:]: poner('sfx-whoosh-dron', s[3] - 0.25, 0.25)                 # aire en cada corte
    P = [('sfx-whoosh-dron', 0.0, 0.8), ('sfx-alas-brotan', B['camiseta'] - 0.4, 0.8), ('sfx-tela-rasgada', B['camiseta'], 0.9),
         ('sfx-ui-pop', B['kilos'], 0.6), ('sfx-aleteo-grande', B['p2'] + 0.5, 0.8), ('sfx-ui-pop', B['metros'], 0.6),
         ('sfx-golpe-puerta', B['cabes'], 1.0), ('sfx-rayosx', B['p3'] + 0.1, 0.5), ('sfx-dato', B['cuarta'], 0.7),
         ('sfx-rayosx', B['p4'] + 0.05, 0.5), ('sfx-hueso-crack', B['huecos'] - 0.15, 0.9), ('sfx-ui-check', B['huecos'] + 0.4, 0.6),
         ('sfx-aleteo-grande', B['p5'] + 0.2, 0.7), ('sfx-jadeo', B['ahogas'] - 0.2, 0.8), ('sfx-dato', B['sacos'], 0.7),
         ('sfx-mordisco', B['p6'] + 0.3, 0.8), ('sfx-mordisco', B['hamb'] + 0.4, 0.8), ('sfx-dato', B['hamb'] + 0.3, 0.6),
         ('sfx-viento-altura', B['p7'], 0.6), ('sfx-dientes-frio', B['grados'], 0.8), ('sfx-alas-brotan', B['plumas'] - 0.1, 0.8),
         ('sfx-claxon', B['p8'] + 0.2, 0.6), ('sfx-picada', B['picada'] - 0.2, 0.8), ('sfx-dato', B['halcon'], 0.6),
         ('sfx-ronquido', B['p9'] + 0.2, 0.8), ('sfx-ui-pop', B['nunca'], 0.6), ('sfx-brillo-final', B['angel'] - 0.05, 0.9)]
    for n, t, v in P: poner(n, t, v)
    voz = leer('voz.wav')[:N]; vz = np.zeros(N, np.float32); vz[:len(voz)] = voz
    env = np.convolve(np.abs(vz), np.ones(4410) / 4410, 'same'); duck = 1 - 0.45 * np.clip(env / 0.05, 0, 1)   # la música baja cuando habla
    mix = fx * duck[:, None] + vz[:, None] * 1.0; mix *= 0.95 / max(1e-6, np.abs(mix).max())
    with wave.open('salida/mezcla.wav', 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((mix * 32767).astype(np.int16).tobytes())

if __name__ == '__main__':
    os.makedirs('salida', exist_ok=True); audio(); video()
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'salida/video.mp4', '-i', 'salida/mezcla.wav', '-map', '0:v', '-map', '1:a',
                    '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest',
                    '-movflags', '+faststart', 'salida/angel-40.mp4'], check=True)
    print('listo: salida/angel-40.mp4')
