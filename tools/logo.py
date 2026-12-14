# -*- coding: utf-8 -*-
"""Vetoriza a logo 94 ARQ (post 125, branco sobre preto) com upscale x4 + potrace.
Saída: img/logo.svg (cor da tinta), js/logo-path.js (paths '94' e 'ARQ' separados), favicons."""
import os, subprocess, numpy as np, potrace
from PIL import Image
SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(SITE, '..', '_ref', 'ig', '125_CgP46mgJb91.jpg')
UP = os.path.join(SITE, '..', '_ref', 'prep', 'logo_x4.png')
FER = r'C:/Users/dslru/Documents/L R G Z/Ferramentas/ferramentas/realesrgan'
if not os.path.exists(UP):
    subprocess.run([FER + '/realesrgan-ncnn-vulkan.exe', '-i', SRC, '-o', UP, '-n', 'realesrgan-x4plus', '-m', FER + '/models'], check=True)
a = np.asarray(Image.open(UP).convert('L')).astype(np.float32)
m = a > 128
H, W = m.shape
ys, xs = np.nonzero(m)
x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
print('bbox', x0, y0, x1, y1, W, H)

def f(v): return f"{v:.1f}".rstrip('0').rstrip('.')
def trace(bm):
    out = []
    for c in potrace.Bitmap(bm).trace(turdsize=40, alphamax=1.0, opticurve=True, opttolerance=.2):
        pts = [g.end_point for g in c.segments]
        if max(q.x for q in pts) - min(q.x for q in pts) > W * .95: continue  # moldura da imagem
        s = c.start_point; d = [f"M{f(s.x)} {f(s.y)}"]
        for g in c.segments:
            if g.is_corner: d.append(f"L{f(g.c.x)} {f(g.c.y)}L{f(g.end_point.x)} {f(g.end_point.y)}")
            else: d.append(f"C{f(g.c1.x)} {f(g.c1.y)} {f(g.c2.x)} {f(g.c2.y)} {f(g.end_point.x)} {f(g.end_point.y)}")
        out.append(''.join(d) + 'Z')
    return ''.join(out)
# ARQ: faixa de baixo, à esquerda da perna do 4 (o 4 desce até o fim)
rows = m.sum(1)
# topo do ARQ: procurar a linha onde aparece tinta a esquerda do 9 na parte de baixo
arq = np.zeros_like(m); n94 = m.copy()
import cv2
n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8))
ytop_arq = None
for i in range(1, n):
    x, y, w, h, ar = st[i]
    if y > y0 + (y1 - y0) * .78 and h < (y1 - y0) * .25:  # letras pequenas no pé
        arq[lab == i] = 1; n94[lab == i] = 0
print('arq px', arq.sum())
d94, darq = trace(n94), trace(arq)
pad = 20
vb = f"{x0 - pad} {y0 - pad} {x1 - x0 + 2 * pad} {y1 - y0 + 2 * pad}"
open(os.path.join(SITE, 'img', 'logo.svg'), 'w').write(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><path fill="#141516" fill-rule="evenodd" d="{d94}{darq}"/></svg>')
open(os.path.join(SITE, 'js', 'logo-path.js'), 'w').write(f'window.LOGO={{vb:"{vb}",n94:"{d94}",arq:"{darq}"}};\n')
# ícones: logo em papel sobre tinta (como o perfil delas)
crop = Image.fromarray((m * 255).astype(np.uint8)).crop((x0, y0, x1, y1))
for sz, nome in ((32, 'favicon-32.png'), (180, 'apple-touch-icon.png'), (192, 'icon-192.png')):
    bg = Image.new('RGB', (sz, sz), (20, 21, 22)); r = sz * .74 / max(crop.size)
    c = crop.resize((max(1, round(crop.width * r)), max(1, round(crop.height * r))), Image.LANCZOS)
    bg.paste((241, 240, 236), ((sz - c.width) // 2, (sz - c.height) // 2), c); bg.save(os.path.join(SITE, 'img', nome))
print('ok', vb, len(d94), len(darq))
