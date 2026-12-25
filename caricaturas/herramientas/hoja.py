"""Junta cuadros en una hoja numerada.  python hoja.py CARPETA SALIDA.jpg COLUMNAS ANCHO [por_hoja]"""
import sys, os; from PIL import Image, ImageDraw
d, o, col, w = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); F = sorted(os.listdir(d)); q = int(sys.argv[5]) if len(sys.argv) > 5 else len(F) or 1
for k in range(0, len(F), q):
    G = F[k:k + q]; a, b = Image.open(f'{d}/{G[0]}').size; h = w * b // a; I = Image.new('RGB', (col * w, -(-len(G) // col) * h)); D = ImageDraw.Draw(I)
    for i, n in enumerate(G): x, y = i % col * w, i // col * h; I.paste(Image.open(f'{d}/{n}').resize((w, h)), (x, y)); D.rectangle((x, y, x + 34, y + 14), fill='black'); D.text((x + 3, y + 1), n.strip('f').split('.')[0], fill='white')
    s = o.replace('%d', str(k // q + 1)); I.save(s, quality=88); print(s, len(G), 'cuadros')
