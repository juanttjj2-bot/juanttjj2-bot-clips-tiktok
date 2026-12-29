"""Archivo de subtitulos para YouTube:  python pena/subtitulos.py  ->  salida/pena-subtitulos.srt   (textos del comando de voces, tiempos de la voz ya cortada)"""
import json, re
d = json.load(open('datos/voz_pena.json')); L = [m.group(1).strip() for m in (re.match(r'\d+\. [^:]*?: (.*)', l) for l in open('pena/COMANDO-VOCES.txt')) if m]; assert len(L) == len(d)
f = lambda t: (lambda m: '%02d:%02d:%02d,%03d' % (m // 3600000, m // 60000 % 60, m // 1000 % 60, m % 1000))(round(t * 1000))
o, n = [], 0
for i, (x, s) in enumerate(zip(d, L)):
    s = re.sub(r'\b[A-ZÁÉÍÓÚÑÜ]{2,}\b', lambda m: m[0].lower(), s); s = re.sub(r'(^[¿¡«]*|(?<!\.\.)[.!?]\s+[¿¡«]*)([a-zñáéíóú])', lambda m: m[1] + m[2].upper(), s); c = []
    for w in s.split():
        if c and len(c[-1]) + len(w) < 60 and not (re.search(r'[.?!]$', c[-1]) and len(c[-1]) > 28): c[-1] += ' ' + w
        else: c.append(w)
    tot, t = sum(map(len, c)), x['t']; assert x['f'] > t and (i == 90 or x['f'] <= d[i + 1]['t'] + .05), i
    for k in c: e = t + (x['f'] - x['t']) * len(k) / tot; n += 1; o.append(f'{n}\n{f(t)} --> {f(e - .02)}\n{k}\n'); t = e
open('salida/pena-subtitulos.srt', 'w').write('\n'.join(o))
