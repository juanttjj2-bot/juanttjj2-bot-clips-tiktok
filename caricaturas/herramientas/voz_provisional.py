"""Tiempos provisionales a partir del guion, para montar las escenas ANTES de tener el audio.   python herramientas/voz_provisional.py EPISODIO
Escribe DATOS/voz_EPISODIO.json con el mismo formato que voz.py (al llegar el audio, voz.sh lo reemplaza)."""
import sys, os, re, json, math
from voz import grupos, plano
ep = sys.argv[1]; EL = json.load(open('elenco.json'))['voces']; t = 0; V = []
CF = json.load(open(f'{ep}/voz.json')) if os.path.exists(f'{ep}/voz.json') else {}
for l in open(f'{ep}/COMANDO-VOCES.txt'):
    m = re.match(r'(\d+)\. ([^:(]+?)(?: \((.*?)\))?: (.*)', l)
    if not m: continue
    n, q, _, x = m.groups(); ps = x.split(); t += CF.get('silencios', {}).get(n, .12 if n == '1' else .20); tp = []; d = 0
    for y in ps: tp.append(d + .03); d += .11 + .052 * len(plano(y)) + (.16 if y.endswith('...') else .12 if y[-1] in '.!?:' else .05 if y[-1] == ',' else 0)
    if n == '1': k = CF.get('gancho', 3.6) / d; tp = [a * k for a in tp]; d *= k
    e = [round(.35 + .6 * abs(math.sin(i * .9)), 2) for i in range(int(d * 30))]
    V.append({'q': EL[q]['letra'], 't': round(t, 3), 'f': round(t + d, 3), 'e': e, 'p': [round(t + a, 3) for a in tp], 'w': ps, 'g': grupos(ps, tp, t, d)}); t += d
json.dump(V, open(f"{os.environ['DATOS']}/voz_{ep}.json", 'w'), ensure_ascii=False)
for i, r in enumerate(V): print(i + 1, f"{r['t']:.1f}-{r['f']:.1f}", ' '.join(f'{k}:{w}' for k, w in enumerate(r['w'])))
