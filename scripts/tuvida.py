"""Motor 2D para el formato «Tu vida si fueras…».

Uso: python scripts/tuvida.py CARPETA_VIDEO CARPETA_RECURSOS SALIDA.mp4 [--frames t1,t2,...]

CARPETA_VIDEO tiene escenas.py (lista ESCENAS), texto.txt y palabras.json.
CARPETA_RECURSOS tiene los PNG (croma verde #00FF00) y los WAV de Gemini.
Con --frames solo guarda fotogramas de prueba en PNG (t en segundos).
"""
import difflib
import json
import math
import os
import random
import re
import runpy
import subprocess
import sys
import unicodedata

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1080, 1920, 30
FONT = "/usr/share/fonts/opentype/montserrat/Montserrat-Black.otf"
if not os.path.exists(FONT):
    FONT = os.path.join(os.path.dirname(__file__), "..", "recursos", "fuentes", "Montserrat-Black.otf")
GAP = 0.5          # silencio extra tras el gancho (para la moneda)
SUB_Y = 1290       # centro vertical de los subtítulos
PIE_Y = 1730       # línea de los pies de los personajes
AMARILLO = (255, 214, 10)

_fonts = {}


def fuente(px):
    if px not in _fonts:
        _fonts[px] = ImageFont.truetype(FONT, px)
    return _fonts[px]


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9ñ]", "", s)


def ease_out(x):
    x = min(max(x, 0.0), 1.0)
    return 1 - (1 - x) ** 3


def ease_back(x):
    x = min(max(x, 0.0), 1.0)
    c1 = 1.70158
    c3 = c1 + 1
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2


def ease_inout(x):
    x = min(max(x, 0.0), 1.0)
    return 0.5 - 0.5 * math.cos(math.pi * x)


# ---------------------------------------------------------------- recursos
class Recursos:
    def __init__(self, carpeta):
        self.dir = carpeta
        self.cache = {}

    def fondo(self, nombre):
        k = ("bg", nombre)
        if k not in self.cache:
            im = Image.open(os.path.join(self.dir, nombre + ".png")).convert("RGB")
            if im.size != (W, H):
                r = max(W / im.width, H / im.height)
                im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
                x, y = (im.width - W) // 2, (im.height - H) // 2
                im = im.crop((x, y, x + W, y + H))
            self.cache[k] = im
        return self.cache[k]

    def sprite(self, nombre):
        """PNG con croma verde -> RGBA recortado."""
        k = ("sp", nombre)
        if k not in self.cache:
            a = np.asarray(Image.open(os.path.join(self.dir, nombre + ".png")).convert("RGB")).astype(np.int16)
            r, g, b = a[..., 0], a[..., 1], a[..., 2]
            d = g - np.maximum(r, b)
            alpha = np.clip((90 - d) / 60.0, 0, 1)
            g2 = np.where(d > 0, np.maximum(r, b), g)  # quita el borde verde
            rgba = np.dstack([r, g2, b, (alpha * 255)]).astype(np.uint8)
            im = Image.fromarray(rgba, "RGBA")
            im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox())
            self.cache[k] = im
        return self.cache[k]

    def escalado(self, nombre, alto, sil=False):
        k = ("sc", nombre, alto, sil)
        if k not in self.cache:
            im = self.sprite(nombre)
            r = alto / im.height
            im = im.resize((max(1, round(im.width * r)), alto), Image.LANCZOS)
            if sil:
                negro = Image.new("RGBA", im.size, (22, 22, 34, 255))
                negro.putalpha(im.getchannel("A"))
                im = negro
            self.cache[k] = im
        return self.cache[k]


# ---------------------------------------------------------------- carteles
def caja_texto(texto, px, fg, bg, borde, pad=(38, 22), radio=22, grosor=7):
    f = fuente(px)
    lineas = texto.split("\n")
    tam = [f.getbbox(l) for l in lineas]
    anchos = [b[2] - b[0] for b in tam]
    alto_l = px * 1.08
    w = max(anchos) + pad[0] * 2
    h = int(alto_l * len(lineas)) + pad[1] * 2
    im = Image.new("RGBA", (w + 20, h + 20), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((10 + 6, 10 + 8, 10 + w + 6, 10 + h + 8), radio, fill=(0, 0, 0, 70))  # sombra
    d.rounded_rectangle((10, 10, 10 + w, 10 + h), radio, fill=bg, outline=borde, width=grosor)
    for i, l in enumerate(lineas):
        y = 10 + pad[1] + i * alto_l - f.getbbox(l)[1] + (alto_l - (tam[i][3] - tam[i][1])) / 2
        d.text((10 + (w - anchos[i]) / 2 - tam[i][0], y), l, font=f, fill=fg)
    return im


def cartel(estilo, texto):
    if estilo == "ano":
        im = caja_texto(texto, 110, (214, 64, 44), (253, 238, 214), (214, 64, 44))
        return im.rotate(4, expand=True, resample=Image.BICUBIC)
    if estilo == "cartel":
        im = caja_texto(texto, 80, (30, 30, 42), (255, 201, 60), (30, 30, 42))
        return im.rotate(-2, expand=True, resample=Image.BICUBIC)
    if estilo == "rojo":
        im = caja_texto(texto, 80, (255, 255, 255), (220, 50, 50), (90, 10, 10))
        return im.rotate(3, expand=True, resample=Image.BICUBIC)
    if estilo == "nombre":
        return caja_texto(texto, 66, (30, 30, 42), (255, 255, 255), (30, 30, 42))
    if estilo == "tag":  # etiqueta de equipaje «ERES …»
        f1, f2 = fuente(34), fuente(84)
        w = max(f2.getbbox(texto)[2], 200) + 150
        h = 190
        im = Image.new("RGBA", (w + 30, h + 30), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        pts = [(15 + 50, 15), (15 + w, 15), (15 + w, 15 + h), (15 + 50, 15 + h), (15, 15 + h / 2)]
        d.polygon([(x + 6, y + 8) for x, y in pts], fill=(0, 0, 0, 70))
        d.polygon(pts, fill=(246, 230, 205), outline=(60, 40, 30))
        d.line(pts + [pts[0]], fill=(60, 40, 30), width=6)
        d.ellipse((15 + 38, 15 + h / 2 - 14, 15 + 66, 15 + h / 2 + 14), fill=(60, 40, 30))
        cx = 15 + 50 + (w - 50) / 2
        d.text((cx - f1.getbbox("ERES")[2] / 2, 15 + 24), "ERES", font=f1, fill=(60, 40, 30))
        d.text((cx - f2.getbbox(texto)[2] / 2, 15 + 66), texto, font=f2, fill=(214, 64, 44))
        return im.rotate(6, expand=True, resample=Image.BICUBIC)
    raise ValueError(estilo)


def pegar_escalado(frame, im, cx, cy, s):
    if s <= 0.02:
        return
    if abs(s - 1) > 0.01:
        im = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.BILINEAR)
    frame.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))


# ---------------------------------------------------------------- subtítulos
def fmt_num(n):
    return f"{int(n):,}".replace(",", " ")


class Subtitulos:
    def __init__(self, palabras):
        self.p = palabras
        # grupos de hasta 3 palabras; corta en signos de puntuación
        self.grupos, g = [], []
        for i, w in enumerate(palabras):
            g.append(i)
            if len(g) == 3 or re.search(r"[.,:;…?!]$", w["w"]):
                self.grupos.append(g)
                g = []
        if g:
            self.grupos.append(g)
        self.cache = {}

    def dibujar(self, frame, t):
        for gi, g in enumerate(self.grupos):
            ini = self.p[g[0]]["s"]
            fin = self.p[self.grupos[gi + 1][0]]["s"] if gi + 1 < len(self.grupos) else self.p[g[-1]]["e"] + 0.4
            fin = min(fin, self.p[g[-1]]["e"] + 0.7)
            if ini <= t < fin:
                activa = max([j for j, i in enumerate(g) if self.p[i]["s"] <= t] or [0])
                k = (gi, activa)
                if k not in self.cache:
                    self.cache[k] = self.render([self.p[i]["w"] for i in g], activa)
                pegar_escalado(frame, self.cache[k], W / 2, SUB_Y, 0.82 + 0.18 * ease_back((t - ini) / 0.14))
                return

    def render(self, palabras, activa):
        f = fuente(74)
        palabras = [re.sub(r"[.,:;…]+$", "", w).upper() for w in palabras]
        esp = 20
        anchos = [f.getbbox(w)[2] for w in palabras]
        total = sum(anchos) + esp * (len(palabras) - 1)
        im = Image.new("RGBA", (total + 40, 120), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        x = 20
        for j, w in enumerate(palabras):
            col = AMARILLO if j == activa else (255, 255, 255)
            d.text((x, 22), w, font=f, fill=col, stroke_width=9, stroke_fill=(0, 0, 0))
            x += anchos[j] + esp
        if im.width > W - 60:
            r = (W - 60) / im.width
            im = im.resize((int(im.width * r), int(im.height * r)), Image.LANCZOS)
        return im


# ---------------------------------------------------------------- efectos
def confeti(frame, tl, seed=1, n=90):
    rnd = random.Random(seed)
    d = ImageDraw.Draw(frame)
    cols = [(255, 92, 141), (255, 201, 60), (80, 200, 255), (120, 230, 120), (190, 120, 255), (255, 140, 60)]
    for _ in range(n):
        x0 = rnd.uniform(0, W)
        v = rnd.uniform(450, 900)
        y = -60 + (tl - rnd.uniform(0, 0.8)) * v
        if y < -60 or y > H:
            continue
        x = x0 + math.sin(tl * rnd.uniform(2, 4) + x0) * 40
        a = tl * rnd.uniform(3, 8) + x0
        s = rnd.uniform(10, 18)
        pts = [(x + math.cos(a + k * math.pi / 2) * s * (1 if k % 2 else 0.5), y + math.sin(a + k * math.pi / 2) * s) for k in range(4)]
        d.polygon(pts, fill=rnd.choice(cols))


def lluvia(frame, tl):
    capa = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(capa)
    rnd = random.Random(7)
    for _ in range(140):
        x0, y0, v = rnd.uniform(-200, W), rnd.uniform(0, H), rnd.uniform(1400, 2000)
        y = (y0 + tl * v) % (H + 200) - 100
        x = x0 + (y - y0) * 0.18
        d.line((x, y, x + 10, y + 55), fill=(190, 215, 255, 120), width=3)
    capa.alpha_composite(Image.new("RGBA", (W, H), (20, 30, 60, 60)))
    frame.alpha_composite(capa)


def pin(frame, tl, x, y, texto):
    caida = ease_out(tl / 0.35)
    yy = -150 + (y + 150) * caida
    if tl > 0.35:
        yy = y - abs(math.sin((tl - 0.35) * 14)) * 30 * max(0, 1 - (tl - 0.35) * 3)
    d = ImageDraw.Draw(frame)
    r = 46
    d.polygon([(x - r * 0.8, yy - r * 1.6), (x + r * 0.8, yy - r * 1.6), (x, yy)], fill=(214, 64, 44), outline=(40, 20, 20))
    d.ellipse((x - r, yy - r * 2.6, x + r, yy - r * 0.6), fill=(214, 64, 44), outline=(40, 20, 20), width=6)
    d.ellipse((x - 16, yy - r * 1.6 - 16, x + 16, yy - r * 1.6 + 16), fill=(255, 255, 255))
    if texto and tl > 0.4:
        im = caja_texto(texto, 58, (30, 30, 42), (255, 255, 255), (30, 30, 42))
        pegar_escalado(frame, im, x, yy - r * 2.6 - 70, ease_back((tl - 0.4) / 0.25))


def contador(frame, tl, desde, hasta, pre="", sub=""):
    v = desde + (hasta - desde) * ease_out(tl / 1.6)
    txt = pre + fmt_num(v)
    f = fuente(104)
    w = f.getbbox(txt)[2] + 80
    caja = Image.new("RGBA", (max(w, 700), 250 if sub else 170), (0, 0, 0, 0))
    d = ImageDraw.Draw(caja)
    d.rounded_rectangle((0, 0, caja.width - 1, caja.height - 1), 30, fill=(28, 30, 52, 235), outline=(255, 255, 255), width=6)
    d.text(((caja.width - f.getbbox(txt)[2]) / 2, 26), txt, font=f, fill=(255, 255, 255))
    if sub:
        f2 = fuente(56)
        d.text(((caja.width - f2.getbbox(sub)[2]) / 2, 160), sub, font=f2, fill=AMARILLO)
    if caja.width > W - 40:
        r = (W - 40) / caja.width
        caja = caja.resize((int(caja.width * r), int(caja.height * r)), Image.LANCZOS)
    pegar_escalado(frame, caja, W / 2, 760, ease_back(tl / 0.3))


def interrogacion(frame, x, y, r=95):
    d = ImageDraw.Draw(frame)
    d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 255, 255), outline=(22, 22, 34), width=8)
    f = fuente(130)
    b = f.getbbox("?")
    d.text((x - (b[2] + b[0]) / 2, y - (b[3] + b[1]) / 2), "?", font=f, fill=(22, 22, 34))


# ---------------------------------------------------------------- escena
def dibujar_items(frame, rec, esc, tl):
    for it in esc.get("items", []):
        alto = it.get("h", 1000)
        sp = rec.escalado(it["s"], alto, it.get("sil", False))
        if it.get("flip"):
            sp = sp.transpose(Image.FLIP_LEFT_RIGHT)
        x = it.get("x", 0.5) * W
        pie = it.get("y", PIE_Y)
        t = tl - it.get("delay", 0)
        if t < 0:
            continue
        ent = it.get("enter", "pop")
        s = 1.0
        if ent == "pop":
            s = 0.35 + 0.65 * ease_back(t / 0.32)
        elif ent == "slide-l":
            x = -sp.width + (x + sp.width) * ease_out(t / 0.4)
        elif ent == "slide-r":
            x = W + sp.width - (W + sp.width - x) * ease_out(t / 0.4)
        elif ent == "drop":
            pie = -200 + (pie + 200) * ease_back(t / 0.45)
        anim = it.get("anim", "bob")
        rot = 0
        if anim in ("bob", "baile"):
            pie += math.sin(t * 5.5 + x) * 7
        if anim == "baile":
            rot = math.sin(t * 9) * 5
        if anim == "gira":
            rot = -t * 120
        if anim == "tiembla":
            x += math.sin(t * 60) * 5 * max(0, 1 - t * 2)
        if anim == "desliza":  # moonwalk: se desliza sin rebotar
            x += it.get("dx", -200) * t
        im = sp
        if abs(s - 1) > 0.01:
            im = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.BILINEAR)
        if rot:
            im = im.rotate(rot, resample=Image.BICUBIC, expand=True)
        if anim == "gira":
            frame.alpha_composite(im, (int(x - im.width / 2), int(it.get("y", 900) - im.height / 2)))
        else:
            frame.alpha_composite(im, (int(x - im.width / 2), int(pie - im.height)))
        if it.get("sil"):
            interrogacion(frame, x, pie - alto * (1 - it.get("cabeza", 0.17)) + 0, 90)


def escena_moneda(rec, tl, texto):
    frame = rec.fondo("fondo-papel").convert("RGBA")
    coin = rec.escalado("moneda", 560)
    if tl < 0.75:
        y = -350 + (930 + 350) * ease_out(tl / 0.75)
        sx = max(0.06, abs(math.cos(tl * 16)))
        im = coin.resize((max(1, int(coin.width * sx)), coin.height), Image.BILINEAR)
        frame.alpha_composite(im, (int(W / 2 - im.width / 2), int(y - im.height / 2)))
    else:
        tt = tl - 0.75
        # rayos detrás
        capa = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(capa)
        for k in range(16):
            a = k * math.pi / 8 + tt * 0.6
            d.polygon([(W / 2, 930), (W / 2 + math.cos(a) * 1600, 930 + math.sin(a) * 1600),
                       (W / 2 + math.cos(a + 0.18) * 1600, 930 + math.sin(a + 0.18) * 1600)], fill=(255, 255, 255, 60))
        frame.alpha_composite(capa)
        c = coin.copy()
        d = ImageDraw.Draw(c)
        f = fuente(70)
        lineas = texto.split("\n")
        for i, l in enumerate(lineas):
            b = f.getbbox(l)
            y = c.height / 2 - len(lineas) * 42 + i * 84
            d.text(((c.width - b[2]) / 2, y), l, font=f, fill=(110, 58, 22), stroke_width=2, stroke_fill=(250, 200, 140))
        pegar_escalado(frame, c, W / 2, 930, 1 + 0.08 * ease_back(tt / 0.3) - 0.08 * ease_out(tt / 0.6))
    return frame


# ---------------------------------------------------------------- ruleta de famosos (tira horizontal)
RUL_Y = 930          # centro vertical de la tira
CARD_W = 400         # foto carné vertical 2:3
PASO_CARTA = CARD_W + 36


def caras_ruleta(rec, esc):
    """Ganador + otros famosos (cara-*.png en los recursos), mezclados."""
    k = ("caras", esc["elegido"])
    if k not in rec.cache:
        todas = sorted(f[5:-4] for f in os.listdir(rec.dir) if f.startswith("cara-") and f.endswith(".png"))
        otras = [c for c in todas if c != esc["elegido"]]
        random.Random(esc["elegido"]).shuffle(otras)
        lista = otras[:esc.get("n", 12) - 1]
        lista.insert(len(lista) // 2, esc["elegido"])
        rec.cache[k] = lista
    return rec.cache[k]


def foto_carne(rec, nombre, w):
    k = ("carne", nombre, w)
    if k not in rec.cache:
        im = Image.open(os.path.join(rec.dir, f"cara-{nombre}.png")).convert("RGB")
        h = round(w * 1.5)
        r = max(w / im.width, h / im.height)
        im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
        x, y = (im.width - w) // 2, max(0, (im.height - h) // 3)
        im = im.crop((x, y, x + w, y + h))
        b = max(6, w // 30)
        out = Image.new("RGBA", (w + 2 * b + 14, h + 2 * b + 16), (0, 0, 0, 0))
        d = ImageDraw.Draw(out)
        d.rounded_rectangle((8, 10, w + 2 * b + 8, h + 2 * b + 10), 10, fill=(0, 0, 0, 90))  # sombra
        d.rounded_rectangle((0, 0, w + 2 * b, h + 2 * b), 10, fill=(250, 250, 246), outline=(40, 40, 50), width=3)
        out.paste(im, (b, b))
        rec.cache[k] = out
    return rec.cache[k]


def secuencia_ruleta(rec, esc):
    caras = caras_ruleta(rec, esc)
    rep = esc.get("vueltas", 4)
    seq = caras * (rep + 1)
    esc["_meta"] = rep * len(caras) + caras.index(esc["elegido"])
    return seq


def posicion_ruleta(esc, t):
    """Índice (fraccionario) de la carta que está bajo la marca."""
    u = min(max(t / esc["stop"], 0), 1)
    c0 = 1.0
    return c0 + (esc["_meta"] - c0) * (1 - (1 - u) ** 3)


def escena_ruleta(rec, esc, tl):
    frame = Image.new("RGBA", (W, H), (20, 18, 34, 255))
    capa = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(capa)
    cx = W / 2
    for k in range(18):  # rayos
        a = k * math.pi / 9 + tl * 0.5
        d.polygon([(cx, RUL_Y), (cx + math.cos(a) * 1700, RUL_Y + math.sin(a) * 1700),
                   (cx + math.cos(a + 0.17) * 1700, RUL_Y + math.sin(a + 0.17) * 1700)], fill=(255, 255, 255, 22))
    frame.alpha_composite(capa)
    seq = secuencia_ruleta(rec, esc)
    ch = round(CARD_W * 1.5)
    # franja
    d2 = ImageDraw.Draw(frame)
    d2.rectangle((0, RUL_Y - ch / 2 - 40, W, RUL_Y + ch / 2 + 40), fill=(12, 12, 22))
    for yy in (RUL_Y - ch / 2 - 40, RUL_Y + ch / 2 + 40):
        d2.rectangle((0, yy - 5, W, yy + 5), fill=(255, 201, 60))
    ts = tl - esc["stop"]
    pos = posicion_ruleta(esc, tl)
    vel = (posicion_ruleta(esc, tl + 0.02) - pos) / 0.02 * PASO_CARTA
    tira = Image.new("RGBA", (W, ch + 60), (0, 0, 0, 0))
    k0 = int(pos) - 3
    for k in range(max(0, k0), min(len(seq), k0 + 8)):
        if ts >= 0 and k == esc["_meta"]:
            continue
        x = cx + (k - pos) * PASO_CARTA
        if -CARD_W < x < W + CARD_W:
            c = foto_carne(rec, seq[k], CARD_W)
            tira.alpha_composite(c, (int(x - c.width / 2), int(30 + ch / 2 - c.height / 2)))
    desenfoque = min(vel / 4000 * 10, 10)
    if desenfoque > 0.6:
        tira = tira.filter(ImageFilter.BoxBlur(desenfoque))
    if ts >= 0:
        tira.putalpha(tira.getchannel("A").point(lambda v: int(v * (1 - 0.7 * ease_out(ts / 0.3)))))
    frame.alpha_composite(tira, (0, int(RUL_Y - ch / 2 - 30)))
    # marca central
    for y0, sgn in ((RUL_Y - ch / 2 - 46, 1), (RUL_Y + ch / 2 + 46, -1)):
        d2.polygon([(cx - 40, y0 - sgn * 10), (cx + 40, y0 - sgn * 10), (cx, y0 + sgn * 52)], fill=(220, 50, 50),
                   outline=(255, 255, 255))
    if ts < 0:
        d2.rectangle((cx - 3, RUL_Y - ch / 2 - 20, cx + 3, RUL_Y + ch / 2 + 20), fill=(220, 50, 50))
    else:  # la carta ganadora crece
        p = ease_back(ts / 0.45)
        c = foto_carne(rec, esc["elegido"], 540)
        pegar_escalado(frame, c, cx, RUL_Y + 60 * min(p, 1), (CARD_W / 540) + (1 - CARD_W / 540) * p)
        if "_nom" not in esc:
            esc["_nom"] = caja_texto(esc["nombre"], 100, (30, 30, 42), (255, 201, 60), (30, 30, 42)).rotate(
                -2, expand=True, resample=Image.BICUBIC)
        pegar_escalado(frame, esc["_nom"], W / 2, RUL_Y + 580, ease_back((ts - 0.2) / 0.3))
        confeti(frame, ts, seed=7)
    if "_cab" not in esc:
        esc["_cab"] = caja_texto("TU VIDA SI FUERAS…", 84, (255, 255, 255), (220, 50, 50), (90, 10, 10))
    pegar_escalado(frame, esc["_cab"], W / 2, RUL_Y - ch / 2 - 200, ease_back(tl / 0.3))
    return frame


def componer(rec, esc, tl, dur):
    if esc.get("tipo") == "ruleta":
        return escena_ruleta(rec, esc, tl)
    if esc.get("tipo") == "moneda":
        return escena_moneda(rec, tl, esc.get("texto", "TU VIDA\nSI FUERAS"))
    bg = rec.fondo(esc["bg"])
    if esc.get("gira_fondo"):
        k = ("big", esc["bg"])
        if k not in rec.cache:
            rec.cache[k] = bg.resize((int(H * 1.25), int(H * 1.25)), Image.BILINEAR)
        big = rec.cache[k].rotate(tl * 10, resample=Image.BILINEAR)
        bg = big.crop(((big.width - W) // 2, (big.height - H) // 2, (big.width - W) // 2 + W, (big.height - H) // 2 + H))
    frame = bg.convert("RGBA")
    dibujar_items(frame, rec, esc, tl)
    fx = esc.get("fx", {})
    if "lluvia" in fx:
        lluvia(frame, tl)
    if "pin" in fx:
        x, y, txt = fx["pin"]
        pin(frame, tl - 0.15, x * W, y * H, txt)
    # cámara: empuje lento hacia el foco
    z0, z1 = esc.get("zoom", (1.0, 1.07))
    z = z0 + (z1 - z0) * ease_inout(tl / max(dur, 0.1))
    if z > 1.001:
        fx_, fy_ = esc.get("foco", (0.5, 0.55))
        cw, ch = W / z, H / z
        cx = W / 2 + (fx_ * W - W / 2) * (1 - 1 / z) * 2
        cy = H / 2 + (fy_ * H - H / 2) * (1 - 1 / z) * 2
        cx = min(max(cx, cw / 2), W - cw / 2)
        cy = min(max(cy, ch / 2), H - ch / 2)
        frame = frame.crop((int(cx - cw / 2), int(cy - ch / 2), int(cx + cw / 2), int(cy + ch / 2))).resize((W, H), Image.BILINEAR)
    if "confeti" in fx:
        confeti(frame, tl, seed=hash(esc.get("at", "")) % 1000)
    if "contador" in fx:
        contador(frame, tl - 0.1, *fx["contador"])
    return frame


# ---------------------------------------------------------------- tiempos
def alinear(texto, palabras):
    """Palabras del guion con los tiempos de Whisper."""
    tok = texto.split()
    a = [norm(w) for w in tok]
    b = [norm(p["w"]) for p in palabras]
    t = [None] * len(tok)
    for m in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(m.size):
            t[m.a + k] = (palabras[m.b + k]["s"], palabras[m.b + k]["e"])
    for i in range(len(tok)):  # interpola huecos
        if t[i] is None:
            prev = next((t[j][1] for j in range(i - 1, -1, -1) if t[j]), 0.0)
            nxt_i = next((j for j in range(i + 1, len(tok)) if t[j]), None)
            nxt = t[nxt_i][0] if nxt_i is not None else prev + 0.4
            hueco = [j for j in range(i, nxt_i if nxt_i is not None else len(tok))]
            paso = (nxt - prev) / (len(hueco) + 0)
            for k, j in enumerate(hueco):
                t[j] = (prev + paso * k, prev + paso * (k + 1))
    return [{"w": w, "s": s, "e": e} for w, (s, e) in zip(tok, t)]


def main():
    carpeta, recursos, salida = sys.argv[1:4]
    pruebas = None
    if "--frames" in sys.argv:
        pruebas = [float(x) for x in sys.argv[sys.argv.index("--frames") + 1].split(",")]
    cfg = runpy.run_path(os.path.join(carpeta, "escenas.py"))
    escenas = cfg["ESCENAS"]
    texto = open(os.path.join(carpeta, "texto.txt"), encoding="utf-8").read()
    pal = alinear(texto, json.load(open(os.path.join(carpeta, "palabras.json"), encoding="utf-8")))
    # hueco tras el gancho
    i_corte = next(i for i, p in enumerate(pal) if p["w"].endswith(".")) + 1
    corte = (pal[i_corte - 1]["e"] + pal[i_corte]["s"]) / 2
    for p in pal[i_corte:]:
        p["s"] += GAP
        p["e"] += GAP
    ruleta = escenas[0] if escenas[0].get("tipo") == "ruleta" else None
    PRE = ruleta.get("pre", 1.6) if ruleta else 0.0
    for p in pal:
        p["s"] += PRE
        p["e"] += PRE
    if ruleta:  # se detiene cuando la voz dice el nombre
        i_nom = next(i for i, p in enumerate(pal) if norm(p["w"]) == "fueras") + 1
        ruleta["stop"] = pal[i_nom]["s"]
        ruleta["flash"] = ruleta["stop"]
    norm_pal = [norm(p["w"]) for p in pal]

    def buscar(frase, desde):
        f = [norm(x) for x in frase.split()]
        for i in range(desde, len(pal)):
            if norm_pal[i:i + len(f)] == f:
                return i
        raise ValueError("no encuentro: " + frase)

    idx = 0
    for e in escenas:
        if "at" in e:
            idx = buscar(e["at"], idx)
            e["t0"] = pal[idx]["s"] - 0.05
        if "label_at" in e:
            e["label_t"] = pal[buscar(e["label_at"], idx)]["s"]
    for i, e in enumerate(escenas):
        if e.get("tipo") == "moneda":
            e["t0"] = escenas[i + 1]["t0"] - e.get("dur", 1.4)
    fin_total = pal[-1]["e"] + 1.6
    for i, e in enumerate(escenas):
        e["t1"] = escenas[i + 1]["t0"] if i + 1 < len(escenas) else fin_total
    escenas[0]["t0"] = 0.0

    rec = Recursos(recursos)
    subs = Subtitulos(pal)
    carteles = {}

    vin = Image.new("L", (W, H), 0)
    dv = ImageDraw.Draw(vin)
    for k in range(40):  # viñeta suave
        dv.rectangle((k * 6, k * 9, W - k * 6, H - k * 9), outline=int(90 * (1 - k / 40) ** 2), width=6)
    vin = vin.filter(ImageFilter.GaussianBlur(40))
    vineta = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    vineta.putalpha(vin)
    TR = 0.24
    tipos = ["push-l", "zoom", "push-up", "push-r", "zoom"]

    def escena_frame(e, tl):
        fr = componer(rec, e, tl, e["t1"] - e["t0"])
        if "label" in e:
            k = id(e)
            if k not in carteles:
                carteles[k] = cartel(*e["label"])
            lt = tl - (e.get("label_t", e["t0"] + 0.1) - e["t0"])
            if lt >= 0:
                lx = W * (0.32 if e["label"][0] == "tag" else 0.5)
                pegar_escalado(fr, carteles[k], lx, e.get("label_y", 330), ease_back(lt / 0.28))
        return fr

    def frame_en(t):
        i = next((j for j, e in enumerate(escenas) if e["t0"] <= t < e["t1"]), len(escenas) - 1)
        e = escenas[i]
        tl = t - e["t0"]
        fr = escena_frame(e, tl)
        prev = escenas[i - 1] if i > 0 else None
        if (prev and tl < TR and e.get("flash") != 0 and "moneda" not in (e.get("tipo"), prev.get("tipo"))):
            pf = escena_frame(prev, prev["t1"] - prev["t0"] + tl)
            p = ease_inout(tl / TR)
            tipo = tipos[i % len(tipos)]
            if tipo == "zoom":
                z = 1 + 0.35 * p
                pz = pf.resize((int(W * z), int(H * z)), Image.BILINEAR)
                pz = pz.crop(((pz.width - W) // 2, (pz.height - H) // 2, (pz.width - W) // 2 + W, (pz.height - H) // 2 + H))
                fr = Image.blend(pz, fr, p)
            else:
                c = Image.new("RGBA", (W, H))
                dx, dy = {"push-l": (-W, 0), "push-r": (W, 0), "push-up": (0, -H)}[tipo]
                c.paste(pf, (int(dx * p), int(dy * p)))
                c.paste(fr, (int(dx * p - dx), int(dy * p - dy)))
                fr = c.filter(ImageFilter.GaussianBlur(math.sin(math.pi * p) * 14))
        fr.alpha_composite(vineta)
        if e.get("tipo") not in ("moneda", "ruleta"):
            subs.dibujar(fr, t)
        fl = e.get("flash")
        if fl is not None and 0 <= tl - fl < 0.4:
            a = 1 - (tl - fl) / 0.4
            fr = Image.blend(fr.convert("RGB"), Image.new("RGB", (W, H), (255, 255, 255)), a * 0.9).convert("RGBA")
        return fr.convert("RGB")

    if pruebas:
        os.makedirs(salida, exist_ok=True)
        for t in pruebas:
            frame_en(t).save(os.path.join(salida, f"t{t:06.2f}.jpg"), quality=85)
        print("pruebas listas")
        return

    # ------------------------------------------------ audio
    voz = os.path.join(recursos, "voz.wav")
    ins = ["-i", voz, "-i", os.path.join(recursos, "musica-fondo.wav"), "-i", os.path.join(recursos, "musica-triste.wav")]
    filtros = [f"[0:a]atrim=0:{corte:.3f},asetpts=PTS-STARTPTS[va]",
               f"[0:a]atrim={corte:.3f},asetpts=PTS-STARTPTS,adelay={int(GAP * 1000)}:all=1[vb]",
               f"[va][vb]concat=n=2:v=0:a=1,adelay={int(PRE * 1000)}:all=1,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2,volume=1.2,asplit=2[voz][llave]"]
    tristes = [(e["t0"], e["t1"]) for e in escenas if e.get("musica") == "triste"]
    tramos = []
    for a, b in tristes:  # junta tramos seguidos
        if tramos and abs(tramos[-1][1] - a) < 0.05:
            tramos[-1] = (tramos[-1][0], b)
        else:
            tramos.append((a, b))
    expr = "+".join(f"between(t,{a:.2f},{b:.2f})" for a, b in tramos) or "0"
    filtros.append(f"[1:a]aloop=loop=-1:size=2e9,atrim=0:{fin_total:.2f},volume='0.12*(1-0.85*({expr}))':eval=frame,"
                   f"afade=t=out:st={fin_total - 1.2:.2f}:d=1.2[mus]")
    mezcla = ["[mus]"]
    n_in = 3
    for k, (a, b) in enumerate(tramos):
        filtros.append(f"[2:a]atrim=0:{b - a + 0.6:.2f},afade=t=in:d=0.3,afade=t=out:st={b - a - 0.2:.2f}:d=0.8,"
                       f"volume=0.45,adelay={int(a * 1000)}:all=1[tr{k}]")
        mezcla.append(f"[tr{k}]")
    # efectos: pocos, bajitos y por debajo de la voz
    fuera = {"sfx-buzzer", "sfx-scratch", "sfx-tic", "sfx-caja", "sfx-flash", "sfx-aww", "sfx-sello"}
    sfx = []
    for j, e in enumerate(escenas):
        for s in e.get("sfx", []):
            nombre, off, vol = s if isinstance(s, tuple) else (s, 0, 0.7)
            if nombre not in fuera and not (nombre == "sfx-whoosh"):
                sfx.append((nombre, e["t0"] + off, vol * 0.3))
        if "label" in e:
            sfx.append(("sfx-pop", e.get("label_t", e["t0"] + 0.1), 0.1))
        if j > 0 and tipos[j % len(tipos)] != "zoom" and e.get("flash") != 0:
            sfx.append(("sfx-whoosh", e["t0"] - 0.08, 0.1))
    if ruleta:
        tic = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(recursos, "sfx-tic.wav"), "-t", "0.12",
                                            "-f", "s16le", "-ac", "1", "-ar", "44100", "-"], capture_output=True, check=True).stdout,
                            np.int16).astype(np.float32)
        pista = np.zeros(int((ruleta["stop"] + 1) * 44100), np.float32)
        secuencia_ruleta(rec, ruleta)
        ult, sector = -1.0, None
        for ms in range(int(ruleta["stop"] * 1000) + 1):
            t = ms / 1000
            sc = int(posicion_ruleta(ruleta, t) + 0.5)
            if sc != sector and t - ult > 0.055:
                i0 = int(t * 44100)
                pista[i0:i0 + len(tic)] += tic[:len(pista) - i0]
                ult = t
            sector = sc
        ruta_tic = salida + ".tic.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", "44100", "-ac", "1", "-i", "-", ruta_tic],
                       input=np.clip(pista / 32768, -1, 1).astype(np.float32).tobytes(), check=True)
        ins += ["-i", ruta_tic]
        filtros.append(f"[{n_in}:a]volume=0.25[tics]")
        mezcla.append("[tics]")
        n_in += 1
        sfx.append(("sfx-pop", ruleta["stop"], 0.25))
    for k, (nombre, t, vol) in enumerate(sfx):
        ins += ["-i", os.path.join(recursos, nombre + ".wav")]
        filtros.append(f"[{n_in}:a]volume={vol},adelay={int(max(t, 0) * 1000)}:all=1[s{k}]")
        mezcla.append(f"[s{k}]")
        n_in += 1
    filtros.append("".join(mezcla) + f"amix=inputs={len(mezcla)}:normalize=0:duration=longest[fondo]")
    filtros.append("[fondo][llave]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=350[fondo2]")
    filtros.append(f"[voz][fondo2]amix=inputs=2:normalize=0:duration=longest,atrim=0:{fin_total:.2f},"
                   "loudnorm=I=-14:TP=-1.5:LRA=9[a]")
    audio = salida + ".m4a"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(filtros),
                    "-map", "[a]", "-c:a", "aac", "-b:a", "192k", audio], check=True)

    # ------------------------------------------------ video
    n = int(fin_total * FPS)
    proc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                             "-r", str(FPS), "-i", "-", "-i", audio, "-map", "0:v", "-map", "1:a",
                             "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p",
                             "-c:a", "copy", "-movflags", "+faststart", "-shortest", salida], stdin=subprocess.PIPE)
    for i in range(n):
        proc.stdin.write(frame_en(i / FPS).tobytes())
        if i % 300 == 0:
            print(f"{i}/{n}", flush=True)
    proc.stdin.close()
    proc.wait()
    print("listo", salida, f"{fin_total:.1f} s")


if __name__ == "__main__":
    main()
