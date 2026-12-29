"""Cortes de voz + guion -> voz_t.json (inicio, volumen por cuadro, palabras y letras).  python guion.py CARPETA_CORTES SALIDA.json"""
import sys, json, wave, re, unicodedata, difflib, numpy as np
d = sys.argv[1]; pal = json.load(open(d + '/pal.json'))
# silencio antes de la linea, letras (| separa cada golpe)
G = [(.20, '¿QUÉ PASARÍA|SI PUDIERAS|DETENER EL TIEMPO?'), (.10, '¡BROTE!|¡NO TOQUES ESE BOTÓN,|CHAMACO MENSO!'), (.08, '¿CUÁL, PROFE?|¿ESTE MERO?'), (.62, '¡AY, GÜEY!|¿QUIÉN NO PAGÓ LA LUZ?'), (.16, 'PRIMERA BRONCA:|TE QUEDAS CIEGO.|TÚ VES PORQUE LA LUZ|ENTRA A TUS OJOS.|SI LA LUZ SE PARA,|NO TE LLEGA NADA.'),
 (.14, '¡NO MANCHES!|¡ESTOY ATORADO|COMO TAMAL EN OLLA!'), (.14, 'SEGUNDA BRONCA:|EL AIRE.|CUANDO CAMINAS,|LO VAS EMPUJANDO.|SI NO SE QUITA,|ES COMO ESTAR METIDO|EN CEMENTO.'), (.10, '¡Y TAMPOCO|PUEDO RESPIRAR!'), (.08, 'PUES NO.|EL AIRE TAMPOCO ENTRA.|DURARÍAS UNOS MINUTITOS,|MI REY.'), (.12, '¡YA ESTUVO!|¡QUE SE PARE TODO,|MENOS LA LUZ|Y EL PINCHE AIRE!'),
 (.10, 'PINCHE TRAMPOSO.|PERO VA.'), (.25, '¿EXAMEN?|DIEZ.|DIEZ.|¡Y DIEZ, PAPÁ!'), (.12, '¡GOL!|¡GOL!|¡Y GOLAZO, PERROS!'), (.14, 'VALE,|¿ME DISPARAS TU PIZZA?|EL QUE CALLA, OTORGA,|MIJA.'), (.18, 'TERCERA BRONCA,|Y ES LA PEOR:|EL TIEMPO SE PARÓ|PARA TODOS,|MENOS PARA TI.'), (.10, '¿Y ESO QUÉ?'), (.10, 'QUE TU CUERPO|SIGUE JALANDO.|TE DA HAMBRE,|TE DA SUEÑO,|Y TE HACES VIEJO|TÚ SOLITO.'),
 (.12, 'AH, NO. YA LE APAGO.|NO BAJA.|¡NO BAJA!|¡YA VALIÓ!|¡NO BAJA!'), (.25, 'DÍA CIEN.|NI QUIÉN ME ECHE|UNA RETA.'), (.20, 'DÍA TRES MIL|SEISCIENTOS.|ME AGARRÉ A TRANCAZOS|CON UNA PALOMA.|Y ME PUSO|UNA CHINGA.'), (.45, '¡SE MOVIÓ!|¡SE MOVIÓ ESTA MADRE!'), (.62, '¿CÓMO QUE|VOY PERDIENDO, GÜEY?'), (.12, 'OYE, GÜEY,|¿Y ESAS BARBAS|DE CHIVO?'), (.10, '¡NO MAMES, VALE!|¡PASARON DIEZ AÑOS!'), (.12, 'PASÓ UN SEGUNDO,|MENSO.|¿Y MI PIZZA?'),
 (.40, 'PROFE, ¿ENTONCES SÍ|SE PUEDE PARAR|EL TIEMPO?'), (.10, 'PARARLO, NO.|¡PERO FRENARLO, SÍ!|LO DESCUBRIÓ EINSTEIN:|ENTRE MÁS RÁPIDO VAS,|MÁS LENTO|PASA TU TIEMPO.'), (.08, 'NO INVENTE, PROFE.'), (.08, '¡ESTÁ COMPROBADO!|UN ASTRONAUTA QUE PASA|SEIS MESES EN LA|ESTACIÓN ESPACIAL|ENVEJECE COMO|CINCO MILÉSIMAS|DE SEGUNDO|MENOS QUE TÚ.'), (.10, '¿CINCO MILÉSIMAS?|¡QUÉ POQUITO!|¡NO LA AMUELE!'),
 (.10, 'PUES SÚBETE A UNA NAVE|QUE CASI ALCANCE|A LA LUZ.|PARA TI PASA UN AÑO.|¡Y AQUÍ EN LA TIERRA|PASAN DIEZ!'), (.12, 'ÓRALE.|REGRESO,|Y TODOS YA ESTÁN RUCOS.'), (.25, 'ENTONCES, ¿QUÉ PASARÍA?|SI DETIENES TODO,|TE QUEDAS CIEGO,|ATORADO|Y SIN AIRE.|Y SI HACES TRAMPA,|EL ÚNICO QUE SE HACE|VIEJO ERES TÚ.'), (.18, 'EL TIEMPO NO SE PARA.|NOMÁS SE ESTIRA.'), (.18, 'MUY BONITO TODO.|PRESTA EL|PINCHE BOTÓN.'), (.12, 'SUSCRÍBETE, GÜEY,|ANTES DE QUE|APRIETE EL BO...')]
lim = lambda s: re.sub('[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())
R = []; t = 0
for (g, L), P in zip(G, pal):
    w = wave.open(f"{d}/{P['n']:02}.wav"); a = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; h = w.getframerate() // 24; D = len(a) / w.getframerate(); t += g
    e = np.array([np.sqrt(np.mean(a[i:i + h] ** 2)) for i in range(0, len(a), h)]); e = np.clip(e / np.percentile(e, 92), 0, 1); L = L.split('|'); mias = [x for l in L for x in l.split()]; W = P['w']
    # cada letra del guion toma el tiempo de la palabra reconocida que le corresponde
    A = ''.join(map(lim, mias)); ia = np.cumsum([0] + [len(lim(x)) for x in mias]); B = ''.join(lim(x[0]) for x in W); tb = []
    for x in W: n = max(1, len(lim(x[0]))); tb += list(np.linspace(max(0, x[1]), x[2], n, endpoint=False)) if lim(x[0]) else []
    px, py = [0], [0.]
    for m in difflib.SequenceMatcher(None, A, B, False).get_matching_blocks():
        if m.size >= 2: px += [m.a + k for k in range(m.size)]; py += [tb[m.b + k] for k in range(m.size)]
    px.append(len(A)); py.append(D); tp = np.maximum.accumulate(np.interp(ia[:-1], px, py)); k = 0; T = []; ini = []
    for l in L: ini.append(0. if not k else float(tp[k])); k += len(l.split())
    T = [[x, round(t + i, 2), round(t + (ini[j + 1] if j + 1 < len(L) else D + .06), 2)] for j, (x, i) in enumerate(zip(L, ini))]
    R.append({'q': P['q'], 't': round(t, 3), 'f': round(t + D, 2), 'e': [round(float(x), 2) for x in e], 'p': [round(t + float(x), 2) for x in tp], 'l': T}); print(P['n'], P['q'], round(t, 2), R[-1]['f'], [(x[0], x[1]) for x in T]); t += D
json.dump(R, open(sys.argv[2], 'w'), ensure_ascii=False)
for r in R:
    for x in r['l']: assert x[2] - x[1] > .18, x
