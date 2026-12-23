"""Arma una caricatura completa.  python render.py CARPETA SALIDA.mp4 [--muestra N]

CARPETA lleva guion.json, escena.js y, si ya existen, voz/01.wav, voz/02.wav…
Con voces, cada línea dura lo que dura su audio y las bocas siguen el volumen; sin ellas usa "dur".
--muestra N solo guarda una hoja con N fotogramas repartidos (rápido, sin video).
"""
import json, os, shutil, subprocess, sys, tempfile, wave
from pathlib import Path
import numpy as np

SR, FPS = 44100, 30
AQUI = Path(__file__).parent
rng = np.random.default_rng(7)


def leer(ruta, recorta=True):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", str(ruta), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(b, np.float32)
    if not recorta:
        return x
    v = np.flatnonzero(np.abs(x) > 0.012)
    return x[max(v[0] - 900, 0):v[-1] + 2600] if len(v) else x


def grabacion(n):
    r = next((p for e in ("wav", "mp3") if (p := AQUI.parent / "recursos" / f"{n}.{e}").exists()), None)
    return leer(r) if r else None


def tono(f, forma=np.sin):
    return forma(2 * np.pi * np.cumsum(f) / SR)


def ruido(n, k):
    return np.convolve(rng.standard_normal(n + k), np.ones(k) / np.sqrt(k), "valid")[:n]


def efecto(n):
    """Usa la grabación recursos/sfx-<n>.wav|mp3 si existe; si no, la sintetiza."""
    r = grabacion("sfx-" + n)
    if r is not None:
        return r / (np.abs(r).max() + 1e-6) * .8
    e = lambda d: np.linspace(0, 1, int(d * SR), endpoint=False)
    if n == "pop":
        u = e(.12); return tono(300 + 900 * u) * np.exp(-u * 5)
    if n == "whoosh":
        u = e(.32); return ruido(len(u), 14) * np.sin(np.pi * u) ** 2 * .35
    if n == "inflar":  # goma que se estira: chirrido que sube
        u = e(.6); f = 180 + 620 * u ** 1.6 + 40 * np.sin(u * 95)
        return (tono(f) + .4 * tono(f * 2.01)) * .5 * np.sin(np.pi * u) ** .5 * (.75 + .25 * np.sin(u * 160)) + ruido(len(u), 5) * .07 * np.sin(np.pi * u)
    if n == "desinflar":  # globo suelto
        u = e(1.7); f = 520 - 330 * u + 130 * np.sin(u * 31) + 50 * np.sin(u * 83)
        return np.tanh(3 * tono(f)) * (.55 + .45 * np.sin(u * 420)) * .4 * (1 - u ** 6) + ruido(len(u), 3) * .1 * (1 - u)
    if n == "golpe":
        u = e(.4); return tono(150 * np.exp(-u * 3) + 40) * np.exp(-u * 6) + ruido(len(u), 20) * .3 * np.exp(-u * 18)
    if n == "campana":
        u = e(.9); return sum(np.sin(2 * np.pi * f * u * .9) * a for f, a in ((880, .5), (1320, .3), (2217, .15))) * np.exp(-u * 6)
    if n == "ventilador":
        u = e(1.6); return ruido(len(u), 30) * (.5 + .5 * np.sin(2 * np.pi * 9 * u * 1.6)) ** 2 * np.sin(np.pi * u) * .5
    if n == "rebobinar":
        u = e(.5); return np.tanh(2 * tono(500 + 1800 * u + 300 * np.sin(u * 120))) * .3 * np.sin(np.pi * u)
    if n == "clic":
        u = e(.16); return ruido(len(u), 2) * np.exp(-u * 40) * .5 + np.sin(2 * np.pi * 2300 * u * .16) * np.exp(-u * 22) * .5 + np.roll(ruido(len(u), 2) * np.exp(-u * 40) * .4, int(.06 * SR))
    if n == "congelar":  # el mundo se frena: tono que cae y brillo de cristal
        u = e(1.5); return tono(420 * np.exp(-u * 3.2) + 35) * np.exp(-u * 2.2) * .6 + sum(np.sin(2 * np.pi * f * u * 1.5) for f in (1760, 2349, 3136)) * .09 * np.exp(-u * 4)
    if n == "rodar":
        u = e(1.1); return ruido(len(u), 9) * (.5 + .5 * np.sin(2 * np.pi * 15 * u * 1.1)) ** 3 * .4 * (1 - u)
    if n == "mosca":
        u = e(.9); return np.tanh(2 * tono(190 + 25 * np.sin(u * 22))) * .25 * np.sin(np.pi * u)
    if n == "alarma":
        u = e(1.3); return np.sign(np.sin(2 * np.pi * 14 * u * 1.3)) * 0 + (np.sin(2 * np.pi * 2100 * u * 1.3) + .6 * np.sin(2 * np.pi * 2650 * u * 1.3)) * (.5 + .5 * np.sin(2 * np.pi * 26 * u * 1.3)) * .4 * np.minimum(1, (1 - u) * 12)
    if n == "timbre":
        u = e(1.5); return sum(np.sin(2 * np.pi * f * u * 1.5) * a for f, a in ((1180, .4), (1770, .3), (2960, .2))) * (.6 + .4 * np.sin(2 * np.pi * 19 * u * 1.5)) * np.minimum(1, (1 - u) * 5) * .6
    if n == "pasos":
        m = np.zeros(int(1.6 * SR))
        for k in range(8):
            a = int(k * .2 * SR); w = np.arange(2600) / SR; m[a:a + 2600] += (np.sin(2 * np.pi * (150 - k % 2 * 25) * w) * .7 + ruido(2600, 12) * .25) * np.exp(-w * 55)
        return m
    if n == "ladrido":
        m = np.zeros(int(.6 * SR))
        for a in (0, .28):
            u = e(.15); s = np.tanh(3 * tono(520 - 260 * u + 90 * np.sin(u * 40))) * np.sin(np.pi * u) * .5 + ruido(len(u), 4) * .12 * np.sin(np.pi * u); k = int(a * SR); m[k:k + len(s)] += s
        return m
    if n == "claxon":
        u = e(.45); return (np.sign(tono(np.full(len(u), 392.))) + np.sign(tono(np.full(len(u), 494.)))) * .16 * np.sin(np.pi * u) ** .3
    if n == "descongelar":
        return efecto("congelar")[::-1][int(.5 * SR):] * .9
    if n == "piano":
        return notas([(i * .16, m, .4) for i, m in enumerate([60, 64, 67, 72, 76, 79, 84, 79, 76, 72, 74, 77, 81, 86, 81, 77, 71, 74, 79, 83, 79, 74, 72, 76, 79, 84, 88, 91, 96])], 6, 2.2)
    if n == "paginas":
        m = np.zeros(int(1.4 * SR))
        for i in range(9):
            k = int(i * .13 * SR); w = np.linspace(0, 1, 4200); m[k:k + 4200] += ruido(4200, 3) * np.sin(np.pi * w) ** 2 * .22
        return m
    if n == "olas":
        u = e(4); return ruido(len(u), 40) * (np.sin(np.pi * u * 2) ** 2) * .4
    if n == "latido":
        m = np.zeros(int(3 * SR))
        for i in range(3):
            for d, a in ((0, .9), (.24, .6)):
                k = int((i * 1.0 + d) * SR); w = np.arange(9000) / SR; m[k:k + 9000] += np.sin(2 * np.pi * (52 + 30 * np.exp(-w * 30)) * w) * np.exp(-w * 16) * a
        return m
    if n == "engranajes":
        m = np.zeros(int(1.8 * SR)); w = np.arange(1500) / SR
        for i in range(14):
            k = int(i * .12 * SR); m[k:k + 1500] += (np.sin(2 * np.pi * (1700 + 500 * (i % 2)) * w) * .3 + ruido(1500, 2) * .12) * np.exp(-w * 160)
        return m
    if n == "resorte-roto":
        u = e(.7); return tono(700 - 380 * u + 160 * np.sin(u * 120)) * np.exp(-u * 4) * .55
    if n == "maceta":
        u = e(.9); m = tono(110 * np.exp(-u * 4) + 38) * np.exp(-u * 7) + ruido(len(u), 6) * np.exp(-u * 11) * .45
        for i in range(7):
            k = int((.05 + i * .05) * SR); w = np.arange(3000) / SR; m[k:k + 3000] += np.sin(2 * np.pi * (1500 + 370 * i) * w) * np.exp(-w * 90) * .22
        return m
    if n == "magia":
        return notas([(i * .09, [72, 76, 79, 83, 84, 88, 91, 95][i % 8] + 12 * (i // 8), .22) for i in range(22)], 3.2, 3)
    if n == "patio":
        u = e(4); return ruido(len(u), 8) * .05 * np.sin(np.pi * u) + sum(np.sin(2 * np.pi * np.cumsum(620 + 90 * k + 80 * np.sin(u * (30 + 11 * k))) / SR) * np.maximum(0, np.sin(u * (17 + 5 * k) + k)) ** 6 for k in range(4)) * .06
    if n == "pasos-lentos":
        m = np.zeros(int(2 * SR))
        for k in range(3):
            a = int(k * .65 * SR); w = np.arange(5000) / SR; m[a:a + 5000] += (np.sin(2 * np.pi * 95 * w) * .8 + ruido(5000, 16) * .35) * np.exp(-w * 32)
        return m
    if n == "tic":
        w = np.arange(2500) / SR; return (np.sin(2 * np.pi * 2600 * w) * .6 + ruido(2500, 2) * .2) * np.exp(-w * 140)
    raise ValueError(n)


def notas(lista, dur, cae):  # notas tipo piano: (segundo, midi, volumen)
    m = np.zeros(int((dur + 3) * SR))
    for t0, nota, a in lista:
        w = np.arange(int(min(3, 5 / cae) * SR)) / SR; f = 440 * 2 ** ((nota - 69) / 12); k = int(t0 * SR)
        s = sum(np.sin(2 * np.pi * f * h * w) * b * np.exp(-w * cae * (1 + .5 * h)) for h, b in ((1, 1), (2, .4), (3, .18), (4, .07))) * a * np.minimum(1, w * 300)
        s = s[:max(0, len(m) - k)]; m[k:k + len(s)] += s
    return m[:int(dur * SR)]


# acordes, pulso y dibujo de cada ambiente con piano y cuerdas
AMBIENTES = {"triste": (66, [[57, 60, 64], [53, 57, 60], [48, 55, 64], [55, 59, 62]], [0, 1, 2, 1], .3, 1.6, .09),
             "aventura": (126, [[48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60]], [0, 2, 1, 2, 0, 2, 1, 2], .3, 4, .1),
             "tension": (138, [[45, 48, 52], [45, 48, 52], [46, 50, 53], [44, 47, 52]], [0, 0, 1, 0, 2, 0, 1, 0], .34, 7, .09),
             "emocion": (84, [[53, 57, 60], [55, 59, 62], [48, 52, 55], [57, 60, 64]], [0, 1, 2, 1, 2, 1], .3, 2, .15)}


def armonia(total, tipo):
    bpm, ac, dib, vol, cae, cuerdas = AMBIENTES[tipo]; paso = 60 / bpm / (1 if tipo == "triste" else 2); L, compas = [], len(dib) * paso
    for c in range(int(total / compas) + 1):
        a = ac[c % 4]; L.append((c * compas, a[0] - 12, vol))
        L += [(c * compas + i * paso, a[j] + 12, vol * (.8 if i % 2 else 1)) for i, j in enumerate(dib)]
        if tipo in ("emocion", "aventura") and c % 2: L += [(c * compas + i * 2 * paso, a[(i + c) % 3] + 24, vol * .7) for i in range(len(dib) // 2)]
    n = int(total * SR); m = notas([x for x in L if x[0] < total - .1], total + .01, cae)[:n]; u = np.arange(int(compas * SR)) / SR; b = np.sin(np.pi * u / compas) ** .4 * cuerdas
    capas = [sum(np.sin(2 * np.pi * 440 * 2 ** ((x - 69 + o) / 12) * u + .8 * np.sin(2 * np.pi * 5 * u)) * v for x in a for o, v in ((0, .5), (12, .25))) * b for a in ac]
    for c in range(int(total / compas) + 1):
        k = int(c * compas * SR); s = capas[c % 4][:max(0, n - k)]; m[k:k + len(s)] += s
    return m[:n] * .75


def musica(total):  # pizzicato travieso en la menor
    n = int(total * SR); m = np.zeros(n + SR)
    paso = 60 / 124 / 2
    bajo = [45, 0, 52, 0, 45, 0, 52, 0, 41, 0, 48, 0, 43, 0, 47, 0]
    mel = [69, 0, 72, 71, 0, 69, 0, 64, 65, 0, 69, 67, 0, 65, 62, 0, 69, 0, 72, 76, 0, 74, 72, 0, 71, 0, 67, 71, 0, 68, 64, 0]
    for i in range(int(total / paso)):
        for nota, a, d in ((bajo[i % 16], .5, .3), (mel[i % 32], .3, .22)):
            if nota:
                u = np.arange(int(d * SR)) / SR; f = 440 * 2 ** ((nota - 69) / 12)
                s = (np.sin(2 * np.pi * f * u) + .45 * np.sin(4 * np.pi * f * u) + .2 * np.sin(6 * np.pi * f * u)) * np.exp(-u * 13) * a
                k = int(i * paso * SR); m[k:k + len(s)] += s
        if i % 2:
            k = int(i * paso * SR); s = ruido(1800, 2) * np.exp(-np.arange(1800) / 350) * .05; m[k:k + 1800] += s
    m = m[:n]; f = int(1.2 * SR); m[-f:] *= np.linspace(1, 0, f)
    return m


def ambiente(n, tipo):
    """Fondos tranquilos para tramos largos: «misterio» (notas sueltas y tictac) y «quieto» (solo un colchón muy leve)."""
    u = np.arange(n) / SR; m = np.zeros(n + 3 * SR)
    for k, (f, a) in enumerate(((110, .16), (164.8, .1), (220, .07), (261.6, .05))):
        m[:n] += np.sin(2 * np.pi * f * u) * a * (.6 + .4 * np.sin(2 * np.pi * u / (7 + k * 2) + k))
    if tipo == "misterio":
        v = np.arange(2 * SR) / SR
        for i in range(int(n / SR / .5)):
            k = int(i * .5 * SR); q = ruido(900, 1) * np.exp(-np.arange(900) / 120) * (.12 if i % 2 else .08); m[k:k + 900] += q
            nota = [69, 0, 0, 72, 0, 76, 0, 0, 75, 0, 0, 72, 0, 68, 0, 0][i % 16]
            if nota:
                f = 440 * 2 ** ((nota - 69) / 12); m[k:k + len(v)] += (np.sin(2 * np.pi * f * v) + .3 * np.sin(6 * np.pi * f * v)) * np.exp(-v * 2.6) * .2
    return m[:n]


def banda(G, L, total):
    if "musica" not in G:
        return musica(total)
    N = int(total * SR); m = np.zeros(N); c = [max(0, int((L[i]["s"] - .1 + (G["musica"][k][2] if len(G["musica"][k]) > 2 else 0)) * SR)) if k else 0 for k, (i, *_) in enumerate(G["musica"])] + [N]
    for k, (_, tipo, *_o) in enumerate(G["musica"]):
        n = c[k + 1] - c[k]; g = grabacion("musica-" + tipo); x = np.resize(g, n) / (np.sqrt(np.mean(g ** 2)) + 1e-6) * .16 if g is not None else musica(n / SR + 2)[:n] if tipo == "traviesa" else armonia(n / SR + .1, tipo)[:n] if tipo in AMBIENTES else ambiente(n, tipo) * (1.0 if tipo == "misterio" else .7)
        f = min(int(.25 * SR), n // 2); x = x.copy(); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); m[c[k]:c[k + 1]] += x
    return m


def palabra(l, w):
    import re
    lim = lambda s: re.sub(r"[^a-záéíóúñü]", "", s.lower())
    return next(d for x, d in l["palabras"] if lim(x) == w)


def main():
    carpeta, salida = Path(sys.argv[1]), Path(sys.argv[2]).resolve()
    muestra = int(sys.argv[sys.argv.index("--muestra") + 1]) if "--muestra" in sys.argv else 0
    G = json.loads((carpeta / "guion.json").read_text())
    t, voces, env = 0.12, {}, {}
    pj = carpeta / "voz" / "palabras.json"
    PAL = json.loads(pj.read_text()) if pj.exists() else {}
    for l in G["lineas"]:
        r = next((p for e in ("wav", "mp3") if (p := carpeta / "voz" / f"{l['id']}.{e}").exists()), None)
        if r:
            if l["id"] in PAL: l["palabras"] = PAL[l["id"]]
            x = leer(r, l["id"] not in PAL); voces[l["id"]] = x; l["dur"] = len(x) / SR
            h = SR // FPS; q = np.array([np.sqrt(np.mean(x[i:i + h] ** 2)) for i in range(0, len(x), h)])
            env[l["id"]] = np.clip(q / (np.percentile(q, 92) + 1e-6), 0, 1).round(2).tolist()
        l["s"] = round(t, 3); l["e"] = round(t + l["dur"], 3); t = l["e"] + l["pausa"]
    total = t + G["cola"]
    faltan = [l["id"] for l in G["lineas"] if l["id"] not in voces]
    print(f"{total:.1f} s;", f"sin voz: {', '.join(faltan)}" if faltan else "todas las voces")
    salida.parent.mkdir(parents=True, exist_ok=True)
    tmp = Path(tempfile.mkdtemp(prefix="cuadros-"))
    try:
        tj = tmp / "tiempos.json"; tj.write_text(json.dumps({"lineas": G["lineas"], "env": env, "total": total, "formato": G.get("formato", "9:16")}))
        n = round(total * FPS); k = os.cpu_count() or 2; orden = ["node", str(AQUI / "cuadros.js"), str(carpeta), str(tj), str(tmp)]
        if muestra:
            paso = max(1, n // muestra); trozos = [(j * paso, n, k * paso) for j in range(k)]
        else:
            c = -(-n // k); trozos = [(j * c, (j + 1) * c, 1) for j in range(k)]
        ps = [subprocess.Popen(orden + [str(v) for v in z]) for z in trozos]
        if any([p.wait() for p in ps]):
            sys.exit("falló el dibujo")
        if muestra:
            col = 7; filas = -(-len(list(tmp.glob("*.jpg"))) // col)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-pattern_type", "glob", "-i", str(tmp / "*.jpg"), "-vf", f"scale=270:-1,tile={col}x{filas}", "-frames:v", "1", str(salida)], check=True)
            return
        N = int(total * SR); voz, fx = np.zeros(N + SR * 4), np.zeros(N + SR * 4); L = {l["id"]: l for l in G["lineas"]}
        for i, x in voces.items():
            a = int(L[i]["s"] * SR); voz[a:a + len(x)] += x / (np.sqrt(np.mean(x ** 2)) + 1e-6) * .13
        dur0 = {l["id"]: l["dur"] for l in json.loads((carpeta / "guion.json").read_text())["lineas"]}
        for nombre, i, off, vol in G["efectos"]:
            # los desfases posteriores al final de la línea se corren con la duración real de la voz
            i, _, w = i.partition("@")
            d = off + palabra(L[i], w) if w else off + (L[i]["dur"] - dur0[i] if off >= dur0[i] else 0)
            s = efecto(nombre); a = max(0, int((L[i]["s"] + d) * SR)); fx[a:a + len(s)] += s * vol * .42
        mus = banda(G, L, total); habla = np.zeros(N)
        for i in voces: habla[int(L[i]["s"] * SR):int(L[i]["e"] * SR)] = 1
        habla = np.convolve(habla[::441], np.ones(25) / 25, "same"); baja = np.interp(np.arange(N), np.arange(len(habla)) * 441, habla)
        mix = voz[:N] + fx[:N] * (1 - .35 * baja) + mus[:N] * .2 * (1 - .55 * baja)
        w = tmp / "mezcla.wav"
        with wave.open(str(w), "wb") as f:
            f.setparams((1, 2, SR, 0, "NONE", "")); f.writeframes((np.clip(mix, -1, 1) * 32767).astype("<i2").tobytes())
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", str(tmp / "%05d.jpg"), "-i", str(w), "-af", "loudnorm=I=-14:TP=-1.5:LRA=9",
                        "-ar", "44100", "-c:v", "libx264", "-preset", "medium", "-crf", "22", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", str(salida)], check=True)
    finally:
        shutil.rmtree(tmp)
    print("listo", salida)


if __name__ == "__main__":
    main()
