"""Audio de Gemini -> cortes por renglon, tiempos por palabra y subtitulos.   python herramientas/voz.py EPISODIO audio1.wav [audio2.wav ...]
Lee EPISODIO/COMANDO-VOCES.txt (renglones «12. BROTE (gesto): texto») y EPISODIO/voz.json (opcional: lentas, rapidez, silencios, gancho, pensados).
Escribe DATOS/voz_EPISODIO.json (lo usa el video) y DATOS/cortes/EPISODIO/NNN.wav (los usa el sonido). Avisa lo que no coincide con el guion."""
import sys, os, re, json, glob, wave, subprocess, unicodedata, difflib, shutil, numpy as np
from concurrent.futures import ProcessPoolExecutor
SR = 24000; DATOS, MODELO = os.environ['DATOS'], os.environ['MODELO']
_U = 'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiuno veintidos veintitres veinticuatro veinticinco veintiseis veintisiete veintiocho veintinueve'.split()
def letra(n):   # 52500 -> cincuenta y dos mil quinientos (el oido escribe las cifras con numeros)
    if n < 30: return _U[n]
    if n < 100: return 'treinta cuarenta cincuenta sesenta setenta ochenta noventa'.split()[n // 10 - 3] + (' y ' + _U[n % 10] if n % 10 else '')
    if n == 100: return 'cien'
    if n < 1000: return 'ciento doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos'.split()[n // 100 - 1] + (' ' + letra(n % 100) if n % 100 else '')
    if n < 10 ** 6: return ('' if n < 2000 else letra(n // 1000) + ' ') + 'mil' + (' ' + letra(n % 1000) if n % 1000 else '')
    return ('un millon' if n < 2 * 10 ** 6 else letra(n // 10 ** 6) + ' millones') + (' ' + letra(n % 10 ** 6) if n % 10 ** 6 else '')
cifras = lambda s: re.sub(r'\d{1,3}(?:[.,]\d{3})+|\d{1,9}', lambda m: letra(int(re.sub('[.,]', '', m[0]))), s)
plano = lambda s: _plano(cifras(s))
_plano = lambda s: re.sub('[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())
RUIDO = re.compile('a+u+|g?r+|agu')   # aullidos y grunidos: no son palabras, el oido les pone cualquier cosa
def leer(p): w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
def guarda(p, z): o = wave.open(p, 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(z, -1, 1) * 32767).astype(np.int16).tobytes()); o.close()
def a16(s): return np.interp(np.arange(0, len(s), 1.5), np.arange(len(s)), s).astype('float32')
def energia(s, h=240): return np.array([np.sqrt(np.mean(s[i:i + h] ** 2)) for i in range(0, max(1, len(s) - h), h)])
_m = None
def modelo():
    global _m
    if _m is None: from faster_whisper import WhisperModel; _m = WhisperModel(MODELO, compute_type='int8', cpu_threads=1)
    return _m
def oye(s): return ' '.join(c.text.strip() for c in modelo().transcribe(np.pad(a16(s), (1600, 4000)), language='es', beam_size=2, condition_on_previous_text=False)[0])
def tono(s):   # altura mediana de la voz en Hz (para ver que no cambio de voz)
    f = []
    for i in range(0, len(s) - 960, 480):
        q = s[i:i + 960] - s[i:i + 960].mean()
        if np.sqrt((q ** 2).mean()) < .03: continue
        r = np.correlate(q, q, 'full')[959:]; k = 48 + int(np.argmax(r[48:340]))
        if r[k] > .5 * r[0]: f.append(SR / k)
    return round(float(np.median(f))) if f else 0
def corta(t):   # un renglon: quita silencios internos, ajusta velocidad y mide palabras
    n, s, lenta, vel, d, gancho = t; h = 240; e = energia(s, h); mudo = e < .009; tope = 22 if n == 1 else 34 if lenta else 17; out = []; i = 0
    while i < len(e):
        j = i
        while j < len(e) and mudo[j] == mudo[i]: j += 1
        if mudo[i] and j - i > tope and i > 0 and j < len(e): out += [s[i * h:(i + tope // 2) * h], s[(j - (tope - tope // 2)) * h:j * h]]
        else: out.append(s[i * h:j * h])
        i = j
    f = 72; z = out[0]
    for q in out[1:]:
        if len(q) > f and len(z) > f: r = np.linspace(0, 1, f); z = np.r_[z[:-f], z[-f:] * (1 - r) + q[:f] * r, q[f:]]
        else: z = np.r_[z, q]
    if n == 1 and vel is None: vel = min(1.4, max(1, len(z) / SR / gancho))
    p = f'{d}/{n:03}.wav'; tt = f'{d}/t{n}.wav'; guarda(tt, z); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tt, '-af', f'atempo={vel or 1:.3f}', '-ar', str(SR), '-c:a', 'pcm_s16le', p], check=True); os.remove(tt); z = leer(p)
    g, _ = modelo().transcribe(np.pad(a16(z), (3200, 8000)), language='es', word_timestamps=True, beam_size=1, condition_on_previous_text=False)
    return {'n': n, 'd': len(z) / SR, 'hz': tono(z), 'w': [(c.word.strip(), c.start - .2, c.end - .2) for b in g for c in b.words]}
def alinea(L, S):   # renglones con trozos de audio, en orden; un renglon puede venir en varios trozos
    n, m = len(L), len(S); A = [plano(x) for x in L]; B = [plano(x) for x in S]; I = 1e9; C = np.full((n + 1, m + 1), I); de = {}; C[0, :] = np.arange(m + 1) * .6; sim = {}
    for j in range(1, m + 1): de[0, j] = (0, j - 1)
    for i in range(1, n + 1):
        for j in range(m + 1):
            if C[i - 1, j] + 1.2 < C[i, j]: C[i, j] = C[i - 1, j] + 1.2; de[i, j] = (i - 1, j)
            if j and C[i, j - 1] + .6 < C[i, j]: C[i, j] = C[i, j - 1] + .6; de[i, j] = (i, j - 1)
            for k in range(1, 6):
                if j - k < 0 or C[i - 1, j - k] >= I: continue
                y = ''.join(B[j - k:j]); q = max(difflib.SequenceMatcher(None, A[i - 1], y, False).ratio(), .75 if k == 1 and RUIDO.fullmatch(A[i - 1]) and len(y) < 45 else 0); c = C[i - 1, j - k] + (1 - q) + .02 * (k - 1)
                if q > .35 and c < C[i, j]: C[i, j] = c; de[i, j] = (i - 1, j - k); sim[i, j, j - k] = q
    R = [None] * n; i, j = n, m
    while i or j:
        a, b = de[i, j]
        if a == i - 1 and b < j: R[a] = (b, j, sim[i, j, b])
        elif a == i: print('AVISO: sobra audio (repetido o de mas):', S[b])
        i, j = a, b
    return R
def grupos(ps, tp, t, D):   # subtitulos de 1 a 3 palabras
    g = []; c = []
    for k, y in enumerate(ps):
        c.append(k); corto = len(c) == 1 and len(plano(y)) <= 3 and k + 1 < len(ps) and y[-1] not in '.!?'; largo = sum(len(ps[j]) + 1 for j in c) + (len(ps[k + 1]) if k + 1 < len(ps) else 0) > 22
        if (y[-1] in '.,!?:…' and not corto) or len(c) == 3 or largo: g.append(c); c = []
    if c: g.append(c)
    for i in range(len(g) - 1, 0, -1):
        fin = tp[g[i + 1][0]] if i + 1 < len(g) else D
        if fin - tp[g[i][0]] < .22 and len(g[i - 1]) + len(g[i]) <= 4: g[i - 1] += g[i]; del g[i]
    return [[c[0], c[-1], round(t + (tp[c[0]] if i else 0), 3), round(t + (tp[g[i + 1][0]] if i + 1 < len(g) else D), 3)] for i, c in enumerate(g)]
if __name__ == '__main__':
    ep, audios = sys.argv[1], sys.argv[2:]; EL = json.load(open('elenco.json'))['voces']; CF = json.load(open(f'{ep}/voz.json')) if os.path.exists(f'{ep}/voz.json') else {}
    T = [re.match(r'\d+\. ([^:(]+?)(?: \((.*?)\))?: (.*)', l).groups() for l in open(f'{ep}/COMANDO-VOCES.txt') if re.match(r'\d+\. [^:(]+(\(.*?\))?: ', l)]; malos = {q for q, _, _ in T if q not in EL}
    if malos: sys.exit(f'Faltan en elenco.json: {malos}')
    d = f'{DATOS}/cortes/{ep}'; shutil.rmtree(d, ignore_errors=True); os.makedirs(d); trozos = []
    for k, p in enumerate(audios):
        q = f'{d}/ent{k}.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-ac', '1', '-ar', str(SR), '-c:a', 'pcm_s16le', q], check=True); a = leer(q); os.remove(q); e = energia(a); on = np.where(e > .009)[0]; g = [[on[0], on[0]]]
        for i in on[1:]:
            if i - g[-1][1] > 55: g.append([i, i])
            else: g[-1][1] = i
        trozos += [(a, x * 240, (y + 1) * 240) for x, y in g if y - x > 8]
    with ProcessPoolExecutor(min(4, os.cpu_count())) as ex:
        oido = f'{DATOS}/oido_{ep}.json'; firma = [[int(x), int(y)] for _, x, y in trozos]; O = json.load(open(oido)) if os.path.exists(oido) else {}
        dichos = O['d'] if O.get('f') == firma else list(ex.map(oye, [a[max(0, x - 1200):y + 2600] for a, x, y in trozos])); json.dump({'f': firma, 'd': dichos}, open(oido, 'w'))   # lo ya oido no se repite
        R = alinea([t[2] for t in T], dichos); trabajos = []; vel = CF.get('velocidad', 1.09)
        for i, r in enumerate(R):
            if r is None: sys.exit(f'FALTA el renglon {i + 1}: {T[i][2]}\nOido: {dichos}')
            if r[2] < .72: print(f'AVISO: el renglon {i + 1} suena distinto ({r[2]:.2f}): «{" ".join(dichos[r[0]:r[1]])}» y el guion dice «{T[i][2]}»')
            s = []
            for a, x, y in trozos[r[0]:r[1]]: s += ([np.zeros(int(.4 * SR))] if s else []) + [a[max(0, x - 960):y + 2160]]
            n = i + 1; len_ = n in CF.get('lentas', []); v = CF.get('rapidez', {}).get(str(n), None if n == 1 else 1.0 if len_ else vel); trabajos.append((n, np.concatenate(s), len_, v, d, CF.get('gancho', 3.6)))
        pal = list(ex.map(corta, trabajos))
    V = []; t = 0; hz = {}
    for P, (q, gesto, x) in zip(pal, T):
        n = P['n']; a = leer(f'{d}/{n:03}.wav'); h = SR // 30; D = P['d']; t += CF.get('silencios', {}).get(str(n), .12 if n == 1 else .20); hz.setdefault(q, []).append((n, P['hz']))
        e = energia(a, h); e = np.clip(e / np.percentile(e, 92), 0, 1); ps = x.replace('…', '… ').split(); act = np.where(e > .08)[0]; i0, i1 = act[0] / 30, min(D, act[-1] / 30 + .04)
        A = ''.join(map(plano, ps)); ia = np.cumsum([0] + [len(plano(y)) for y in ps]); B = ''.join(plano(y[0]) for y in P['w']); tb = []
        for y in P['w']:
            k = len(plano(y[0])); tb += list(np.linspace(max(0, y[1]), max(y[1] + .02, y[2]), k, endpoint=False)) if k else []
        px, py = [0], [i0]
        for m in difflib.SequenceMatcher(None, A, B, False).get_matching_blocks():
            if m.size >= 3: px += [m.a + k for k in range(m.size)]; py += [tb[m.b + k] for k in range(m.size)]
        o = np.argsort(px, kind='stable'); px = np.r_[np.array(px)[o], len(A)]; py = np.r_[np.array(py)[o], i1]; tp = np.clip(np.maximum.accumulate(np.interp(ia[:-1], px, py)), 0, max(0, i1 - .08)); tp[0] = min(tp[0], i0 + .03)
        r = {'q': EL[q]['letra'], 't': round(t, 3), 'f': round(t + D, 3), 'e': [round(float(v), 2) for v in e], 'p': [round(t + float(v), 3) for v in tp], 'w': ps, 'g': grupos(ps, tp, t, D)}
        if n in CF.get('pensados', []) or (gesto or '').startswith('pensamiento'): r['pensado'] = 1
        V.append(r); t += D
    json.dump(V, open(f'{DATOS}/voz_{ep}.json', 'w'), ensure_ascii=False)
    for i, r in enumerate(V): print(i + 1, T[i][0], f"{r['t']:.2f}-{r['f']:.2f}", ' '.join(f"{k}:{w}@{p - r['t']:.2f}" for k, (w, p) in enumerate(zip(r['w'], r['p']))))
    print('\nTono por personaje (Hz por renglon; un salto grande = Gemini cambio la voz):'); [print(' ', q, 'mediana', round(np.median([z for _, z in L])), ' '.join(f'{n}:{z}' for n, z in L)) for q, L in hz.items()]
    print('Gancho:', round(V[0]['f'] - V[0]['t'], 2), 's (ideal 3.5 a 3.8).  Fin de la voz:', round(t, 2), 's')
