# Tiempos de palabra para los subtítulos (karaoke). Frases medidas con silencedetect sobre voz.wav;
# dentro de cada frase el tiempo se reparte por sílabas habladas.
import json, re
FR = [(0.00, 1.68, "Si te salen alas* para volar…"),
      (1.79, 5.11, "con tus 70|setenta kilos* necesitas alas* de 7|siete metros.*"),
      (5.33, 7.61, "Así que tu pecho se llena de músculo,*"),
      (7.78, 8.51, "como un pájaro.*"),
      (8.98, 10.09, "Pero* tus huesos pesan…*"),
      (10.28, 11.91, "así que los vuelves huecos.*"),
      (12.27, 13.17, "Y así serías…"),
      (13.44, 13.97, "un ángel.*")]
COL = {'alas': '#FFD23F', 'kilos': '#FF5A4E', '70': '#FF5A4E', 'metros': '#FFD23F', '7': '#FFD23F', 'músculo': '#FF5A4E',
       'pájaro': '#4FC3F7', 'pero': '#FF8A3D', 'pesan': '#FF5A4E', 'huecos': '#7CFC6A', 'ángel': '#FFD23F'}
sil = lambda w: max(1, len(re.findall(r'[aeiouáéíóúü]+', w.lower())))
words = []
for a, b, txt in FR:
    toks = txt.split(); ws = []
    for t in toks:
        key = t.rstrip('*'); show, _, said = key.partition('|'); ws.append((show, sil(said or show), t.endswith('*')))
    tot = sum(s for _, s, _ in ws); t0 = a
    for show, s, kw in ws:
        d = (b - a) * s / tot; base = re.sub(r'[^\wáéíóúñ]', '', show.lower())
        words.append([show, round(t0, 3), round(t0 + d, 3), COL.get(base) if kw or base in ('70', '7') else None]); t0 += d
CH = [4, 2, 4, 2, 3, 4, 4, 3, 4, 4, 1, 3, 2]          # palabras por línea de subtítulo
assert sum(CH) == len(words), (sum(CH), len(words))
caps, i = [], 0
for n in CH: caps.append(list(range(i, i + n))); i += n
first = lambda w, k=0: [x for x in words if x[0].lower().strip('.,…') == w][k][1]
B = {'alas': first('alas'), 'kilos': first('70'), 'alas2': first('alas', 1), 'metros': first('7'), 'asi1': 5.33, 'musculo': first('músculo'),
     'como': 7.78, 'pajaro': first('pájaro'), 'pero': 8.98, 'pesan': first('pesan'), 'asi2': 10.28, 'huecos': first('huecos'), 'y': 12.27, 'angel': first('ángel'), 'un': 13.44, 'end': 15.0}
json.dump({'B': B, 'words': words, 'caps': caps}, open('tiempos.json', 'w'), ensure_ascii=False, indent=0)
print(B)
