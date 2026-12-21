# Tiempos por palabra: el texto es el del guion y los tiempos los da Whisper (palabras.json, flujo 7-transcribir).
import json, re, difflib
G = ("Si te salieran alas*… lo primero es que ninguna camiseta* te volvería a quedar. Pero con tus 70* kilos* necesitas alas de 7* metros*… "
     "y ya no cabes* por la puerta*. Así que te pones pecho de paloma*: en las aves, los músculos del vuelo son la cuarta* parte* de su peso. "
     "Pero tus huesos pesan*… así que los vuelves huecos* y llenos de aire, como los de un águila*. Despegas, pero a los 10 aleteos te ahogas*… "
     "así que tus pulmones reciben sacos* de* aire*, como las aves. Pero volar quema tanto que comerías como 10* hamburguesas* al día. "
     "Subes a 3.000* metros* y hace 20* grados* menos… así que te cubres de plumas*. Ahora sí: sin tráfico, sin filas, y en picada* vas a casi "
     "400* por* hora*, como un halcón*. Eso sí, dormir boca arriba… nunca* más*. Y así, con alas, plumas y mucha hambre… serías un ángel*.")
COL = {'alas': '#FFD23F', 'camiseta': '#FF5A4E', '70': '#FF5A4E', 'kilos': '#FF5A4E', '7': '#FFD23F', 'metros': '#FFD23F', 'cabes': '#FF5A4E', 'puerta': '#FF5A4E',
       'paloma': '#4FC3F7', 'cuarta': '#FF5A4E', 'parte': '#FF5A4E', 'pesan': '#FF5A4E', 'huecos': '#7CFC6A', 'águila': '#FFD23F', 'ahogas': '#FF5A4E',
       'sacos': '#4FC3F7', 'de': '#4FC3F7', 'aire': '#4FC3F7', '10': '#FFD23F', 'hamburguesas': '#FFD23F', '3000': '#4FC3F7', '20': '#4FC3F7', 'grados': '#4FC3F7',
       'plumas': '#7CFC6A', 'picada': '#FF5A4E', '400': '#FFD23F', 'por': '#FFD23F', 'hora': '#FFD23F', 'halcón': '#FFD23F', 'nunca': '#FF5A4E', 'más': '#FF5A4E', 'ángel': '#FFD23F'}
nz = lambda w: re.sub(r'[^\wáéíóúñü]', '', w.lower())
toks = G.split(); disp = [t.replace('*', '') for t in toks]; kw = ['*' in t for t in toks]
P = json.load(open('palabras.json'))['words']
a, b = [nz(w) for w in disp], [nz(w['w']) for w in P]
tm = [None] * len(disp)
for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if op == 'equal': tm[i1:i2] = [(P[j]['a'], P[j]['b']) for j in range(j1, j2)]
    elif i2 > i1:   # reparte el tramo de Whisper entre las palabras del guion
        t0 = P[j1]['a'] if j2 > j1 else (P[j1 - 1]['b'] if j1 else 0); t1 = P[j2 - 1]['b'] if j2 > j1 else t0 + 0.2
        for k in range(i1, i2): tm[k] = (t0 + (t1 - t0) * (k - i1) / (i2 - i1), t0 + (t1 - t0) * (k - i1 + 1) / (i2 - i1))
words = [[d, round(s, 3), round(e, 3), COL.get(nz(d)) if k else None] for d, k, (s, e) in zip(disp, kw, tm)]
# líneas de subtítulo: corta en puntuación o a los ~16 caracteres
caps, cur = [], []
for i, w in enumerate(words):
    txt = ' '.join(words[j][0] for j in cur + [i])
    if cur and len(txt) > 17: caps.append(cur); cur = []
    cur.append(i)
    if re.search(r'[.…:,]$', w[0]) and len(' '.join(words[j][0] for j in cur)) > 3: caps.append(cur); cur = []
if cur: caps.append(cur)
def at(w, k=0): return [x for x in words if nz(x[0]) == w][k][1]
B = {'camiseta': at('camiseta'), 'p2': at('pero'), 'kilos': at('70'), 'metros': at('7'), 'cabes': at('cabes'), 'p3': at('así'), 'paloma': at('paloma'),
     'cuarta': at('cuarta'), 'p4': at('pero', 1), 'pesan': at('pesan'), 'huecos': at('huecos'), 'p5': at('despegas'), 'ahogas': at('ahogas'), 'sacos': at('sacos'),
     'p6': at('pero', 3), 'hamb': at('hamburguesas'), 'p7': at('subes'), 'tresmil': at('3000'), 'grados': at('20'), 'plumas': at('plumas'), 'cubres': at('cubres'), 'p8': round(at('sí') - 0.35, 3),
     'picada': at('picada'), 'cuatrocientos': at('400'), 'halcon': at('halcón'), 'p9': at('eso'), 'nunca': at('nunca'), 'p10': at('y', 4), 'angel': at('ángel'),
     'end': round(P[-1]['b'] + 1.0, 2)}
json.dump({'B': B, 'words': words, 'caps': caps}, open('tiempos.json', 'w'), ensure_ascii=False, indent=0)
print(B); print(' | '.join(' '.join(words[i][0] for i in c) for c in caps))
