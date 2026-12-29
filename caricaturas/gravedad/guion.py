"""Une cortes de voz + guion -> voz_v.json (inicio, volumen por cuadro, letras). python guion.py CARPETA_CORTES SALIDA.json"""
import sys, json, wave, numpy as np
d = sys.argv[1]; pal = json.load(open(d + '/pal.json'))
# quien, inicio en el video, letras (| separa cada golpe)
G = [('n', .30, '¿QUÉ PASARÍA|SI PUDIERAS|APAGAR LA|GRAVEDAD?'), ('b', 3.35, 'SOLO UN|SEGUNDITO.|¿QUÉ PUEDE|SALIR MAL?'), ('b', 9.0, '¡ESTOY|VOLANDO!'), ('b', 11.65, 'ESPERA...|¿Y CÓMO|SE BAJA?'), ('n', 13.75, 'ESE ES|EL PROBLEMA.|NO SE BAJA.'),
 ('n', 16.55, 'SIN GRAVEDAD|CUALQUIER|SALTITO|TE MANDA|HACIA ARRIBA.|PARA SIEMPRE.'), ('v', 20.75, '¡BROTE!|¡MI PIZZA!|¡SE VA|MI PIZZA!'), ('b', 24.35, '¿Y YO QUÉ?'), ('v', 25.55, 'TÚ NO|TIENES|QUESO.'),
 ('n', 27.65, 'Y ESO NO ES|LO PEOR.|LA GRAVEDAD|TAMBIÉN|SUJETA EL AIRE.|SIN ELLA,|EL AIRE|SE ESCAPA|AL ESPACIO.'), ('b', 34.0, '¿CUÁL|AIRE?'), ('n', 35.6, 'EXACTO.|ESE AIRE.'), ('b', 37.9, '¡EL BOTÓN!|¡YA CASI...|YA CASI|LO TENGO!'),
 ('v', 43.0, '¡NO LO|APRIETES!|¡MIRA QUÉ|TAN ALTO|ESTÁS!'), ('b', 46.45, '¡LISTO!|GRAVEDAD|ENCENDIDA.'), ('b', 49.0, 'AY, NO.'), ('b', 50.5, '¡AAAAAH!'), ('n', 54.3, 'SUSCRÍBETE.|ÉL YA CAYÓ.'), ('v', 56.75, 'OYE,|¿Y ESTE|OTRO BOTÓN|QUÉ HACE?'), ('b', 59.55, '¡VALE, NO!')]
R = []
for (q, t0, L), P in zip(G, pal):
    w = wave.open(f"{d}/{P['n']:02}.wav"); a = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; h = w.getframerate() // 24
    e = np.array([np.sqrt(np.mean(a[i:i + h] ** 2)) for i in range(0, len(a), h)]); e = np.clip(e / np.percentile(e, 92), 0, 1); L = L.split('|'); n = [len(x.split()) for x in L]; W = P['w']; D = len(a) / w.getframerate(); T = []
    if sum(n) == len(W): k = 0; ini = []; [ini.append(W[sum(n[:i])][1]) for i in range(len(L))]
    else: c = np.cumsum([0] + [len(x) for x in L]); ini = list(c[:-1] / c[-1] * D); print('proporcional', P['n'], L)
    ini[0] = 0.; T = [[x, round(t0 + max(0, i), 2), round(t0 + (ini[j + 1] if j + 1 < len(L) else D + .12), 2)] for j, (x, i) in enumerate(zip(L, ini))]
    R.append({'q': q, 't': t0, 'f': round(t0 + D, 2), 'e': [round(float(x), 2) for x in e], 'l': T}); print(P['n'], q, t0, R[-1]['f'], T)
json.dump(R, open(sys.argv[2], 'w'), ensure_ascii=False)
for a, b in zip(R, R[1:]): assert b['t'] >= a['f'] - .1, (a['l'], b['l'])
