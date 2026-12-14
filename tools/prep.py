# -*- coding: utf-8 -*-
"""Prepara as imagens da prévia 94 Arq a partir de _ref/ig.
1) upscale (Real-ESRGAN x4plus) do que tiver lado menor < 1100
2) remove a marca d'água 94 do canto inferior direito dos renders (LaMa)
3) gera img/g/<id>.webp (4:5, 720x900), img/f/<id>.webp (lado maior 1600) e js/dados.js
Uso: python -I tools/prep.py (na pasta site)"""
import os, sys, json, subprocess, shutil, glob
import numpy as np, cv2
from PIL import Image
import onnxruntime as ort
sys.stdout.reconfigure(encoding='utf-8')
SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IG = os.path.join(SITE, '..', '_ref', 'ig')
TMP = os.path.join(SITE, '..', '_ref', 'prep')
FER = r'C:/Users/dslru/Documents/L R G Z/Ferramentas/ferramentas'
os.makedirs(TMP, exist_ok=True)
for d in ('img/g', 'img/f', 'js'): os.makedirs(os.path.join(SITE, d), exist_ok=True)

# (arquivo, categoria, título, foco_x 0..1, marca d'água?)
OBRAS = [
 ('080_CujqGhMutGf_1', 'interiores', 'Sala minimalista com painel amadeirado', .5, 1),
 ('029_DJ1wWtPx-_k_1', 'comercial', 'Loja Natura, Shopping Rio Claro', .5, 0),
 ('104_Conb_V3uUUq', 'fachadas', 'Residência I&M', .55, 1),
 ('075_CwDEzXqOMLB', 'externas', 'Área gourmet com churrasqueira e forno de pizza', .5, 1),
 ('094_Cq531VMOLYI_1', 'interiores', 'Cozinha C&J', .45, 'brd'),
 ('018_DT-lBtZjkdv_4', 'comercial', 'Studio de estética Bruna Sales', .5, 0),
 ('049_C7MhHKGuSxr_1', 'fachadas', 'Nova sede da ONG Pé na Rua', .5, 'bc'),
 ('058_C4wCFduu3ZQ', 'externas', 'Canto de descanso com jardim vertical', .5, 0),
 ('006_DePJxxtoMA-_1', 'interiores', 'Quarto com sapateira do piso ao teto', .5, 0),
 ('023_DNQiXnLxcba', 'comercial', 'Recepção com ripado e luz pendente', .5, 0),
 ('004_DejvKeYIDSE_1', 'fachadas', 'Fachada modernizada sem demolir', .5, 'bc'),
 ('059_C4qVZA0ulvk', 'externas', 'Deck num canto que estava sem uso', .5, 0),
 ('083_Cs9H6laOjpM_1', 'interiores', 'Lavabo minimalista', .5, 1),
 ('089_CsEQ_vjOzNb_4', 'comercial', 'Área externa de bar em verde', .5, 1),
 ('102_CpLE3Yruiy-_1', 'fachadas', 'Residência I&M, fachada posterior', .4, 1),
 ('047_C7ji8nxueBe', 'externas', 'Deck com iluminação indireta', .5, 0),
 ('014_DXMggQmjmKb_1', 'interiores', 'Sala de jantar com cristaleira, bar e adega', .6, 0),
 ('110_CnXX79hsS0I', 'comercial', 'Loja Bella Flor, franquia Natura', .5, 0),
 ('111_CmZnYpAuY3Q', 'fachadas', 'Casa S&F', .5, 1),
 ('078_Cvc4_CzLmWh', 'externas', 'Ofurô no jardim de inverno', .5, 0),
 ('071_CyjKkSgOEgr_1', 'interiores', 'Suíte master J&H', .45, 1),
 ('114_Cj0I0wHOxWT', 'comercial', 'Sala de atendimento monocromática', .5, 1),
 ('099_CqBUd9quO-w', 'fachadas', 'Fachada comercial em ACM azul com ripado', .45, 1),
 ('066_C0wjLcTRVoK_1', 'interiores', 'Studio de 30 m² com cor (projeto online)', .55, 'bld+brd'),
 ('117_Ci-8YDSOIbE_1', 'comercial', 'Choperia D\u2019Ville', .35, 1),
 ('120_Ch2JgTQOqyx_1', 'fachadas', 'Fachada da clínica CSM', .45, 1),
 ('074_CwpnUySOyif_3', 'interiores', 'Ap 34, sala em azul e rosa', .5, 1),
 ('084_Cs1pGzBOjOL_1', 'comercial', 'Jardim vertical na sala de espera de clínica', .5, 0),
 ('107_CoDPawFuMFM_1', 'fachadas', 'Quiosque da Villa, Ipeúna', .5, 1),
 ('092_CreQ51oOn8w_1', 'interiores', 'Quarto atemporal de menina', .5, 1),
 ('087_CsZhoNIOUri_1', 'comercial', 'Bar com pergolado suspenso', .5, 1),
 ('067_C0MWHkqu546_2', 'interiores', 'Studio de 30 m² em tons neutros', .6, 1),
 ('033_DHTyYsHx94z_1', 'comercial', 'Oficina sob medida', .4, 0),
 ('095_CqqcezEtnlT', 'interiores', 'Cozinha J&H em preto e madeira', .5, 0),
 ('118_Cicqa_HOiAy', 'comercial', 'Choperia em estilo industrial', .5, 1),
 ('069_CzWo27huOiA_1', 'interiores', 'Suíte com cabeceira e painel amadeirado', .5, 1),
 ('090_Cr3wJIVrkYR', 'interiores', 'Quarto de menino em cimento queimado', .5, 0),
 ('072_Cxv5LDrOXHW', 'interiores', 'Banheiro do Ap 34', .5, 0),
 ('062_C3iKLF6ulPh', 'interiores', 'Quarto minimalista', .5, 0),
 ('108_CnpEmy7uW3N', 'comercial', 'Acesso em laranja de loja Natura', .5, 0),
]
EXTRA = [  # usados no hero, antes × depois e sobre (não entram na grade)
 ('004_DejvKeYIDSE_3', 'bc+tc'), ('120_Ch2JgTQOqyx_2', 1), ('094_Cq531VMOLYI_3', 'brd'),
 ('121_ChlEvuNFlPU', 0), ('123_ChIhJYwOsFG', 0), ('124_ChFOuzDuXOF', 0), ('109_Cnhr_WZOltr', 0),
]

def up(name):
    """Devolve PIL do original, com upscale x4 (cache) se for pequeno."""
    src = os.path.join(IG, name + '.jpg')
    im = Image.open(src).convert('RGB')
    if min(im.size) >= 1100: return im
    out = os.path.join(TMP, name + '_x4.png')
    if not os.path.exists(out):
        subprocess.run([os.path.join(FER, 'realesrgan', 'realesrgan-ncnn-vulkan.exe'), '-i', src, '-o', out,
                        '-n', 'realesrgan-x4plus', '-m', os.path.join(FER, 'realesrgan', 'models')], check=True,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    im = Image.open(out).convert('RGB')
    if max(im.size) > 2400:
        r = 2400 / max(im.size); im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    return im

LAMA = ort.InferenceSession(os.path.join(FER, 'lama', 'lama_fp32.onnx'), providers=['CPUExecutionProvider'])
def tira_marca(im, pos='br'):
    """Marca d'água '94 ARQ' (traço claro). pos: br (canto inf. dir.), bc (centro embaixo), tc (texto no topo)."""
    a = np.array(im); h, w = a.shape[:2]
    if pos in ('br', 'brd', 'bld'):
        bw, bh = (int(w * .17), int(h * .22)) if w >= h else (int(w * .22), int(h * .17)); x0, y0 = (0 if pos == 'bld' else w - bw), h - bh
    elif pos == 'bc':
        bw, bh = int(w * .26), int(h * .26); x0, y0 = (w - bw) // 2, h - bh
    else:
        bw, bh = int(w * .3), int(h * .16); x0, y0 = (w - bw) // 2, 0
    box = cv2.cvtColor(a[y0:y0 + bh, x0:x0 + bw], cv2.COLOR_RGB2GRAY).astype(np.int16)
    bg = cv2.medianBlur(box.astype(np.uint8), 31).astype(np.int16)
    m = ((np.abs(box - bg) > 11) if pos in ('brd', 'bld') else ((box - bg) > 14)).astype(np.uint8)  # brd/bld: marca clara ou escura
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    keep = np.zeros_like(m)
    for i in range(1, n):
        x, y, ww, hh, ar = st[i]
        if ar > 8 and ar < .35 * ww * hh + 40: keep[lab == i] = 1
    if keep.sum() < 40: return im
    ys, xs = np.where(keep); k2 = np.zeros_like(keep)
    k2[max(0, ys.min() - 8):ys.max() + 8, max(0, xs.min() - 8):xs.max() + 8] = m[max(0, ys.min() - 8):ys.max() + 8, max(0, xs.min() - 8):xs.max() + 8]  # tudo dentro da caixa da marca (inclui o R do ARQ)
    mask = np.zeros((h, w), np.uint8); mask[y0:y0 + bh, x0:x0 + bw] = k2
    if pos in ('bc', 'tc'):  # cobre o retângulo inteiro da marca: cobre o retângulo inteiro (o ARQ fino escapa da detecção)
        yy, xx = np.where(mask); ex, ey = int((xx.max() - xx.min()) * .3) + 8, int((yy.max() - yy.min()) * .3) + 8
        mask[max(0, yy.min() - ey):min(h, yy.max() + ey + (int((yy.max() - yy.min()) * .35) if pos == 'bc' else 0)), max(0, xx.min() - ex):min(w, xx.max() + ex)] = 1
    mask = cv2.dilate(mask, np.ones((11, 11), np.uint8))
    yy, xx = np.where(mask); cx, cy = (xx.min() + xx.max()) // 2, (yy.min() + yy.max()) // 2
    s = int(max(xx.max() - xx.min(), yy.max() - yy.min()) * 2.2); s = max(256, min(s, w, h))
    X0 = int(min(max(cx - s // 2, 0), w - s)); Y0 = int(min(max(cy - s // 2, 0), h - s))
    crop = cv2.resize(a[Y0:Y0 + s, X0:X0 + s], (512, 512), interpolation=cv2.INTER_AREA)
    mk = (cv2.resize(mask[Y0:Y0 + s, X0:X0 + s], (512, 512), interpolation=cv2.INTER_NEAREST) > 0).astype(np.float32)
    out = LAMA.run(None, {'image': (crop.transpose(2, 0, 1)[None] / 255.).astype(np.float32), 'mask': mk[None, None]})[0][0].transpose(1, 2, 0)
    if out.max() <= 1.5: out = out * 255
    out = cv2.resize(np.clip(out, 0, 255).astype(np.uint8), (s, s), interpolation=cv2.INTER_CUBIC)
    mf = cv2.GaussianBlur(mask[Y0:Y0 + s, X0:X0 + s].astype(np.float32), (7, 7), 0)[..., None]
    a[Y0:Y0 + s, X0:X0 + s] = (a[Y0:Y0 + s, X0:X0 + s] * (1 - mf) + out * mf).astype(np.uint8)
    return Image.fromarray(a)

def corta(im, ar, fx=.5, fy=.5):
    w, h = im.size
    if w / h > ar:
        nw = round(h * ar); x = round((w - nw) * fx); return im.crop((x, 0, x + nw, h))
    nh = round(w / ar); y = round((h - nh) * fy); return im.crop((0, y, w, y + nh))

def full(im, name):
    r = min(1, 1600 / max(im.size)); f = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    f.save(os.path.join(SITE, 'img/f', name + '.webp'), 'WEBP', quality=84); return f.size

dados = []
for i, (name, cat, tit, fx, wm) in enumerate(OBRAS):
    im = up(name)
    for ps in (['brd'] if wm == 1 else wm.split('+') if wm else []): im = tira_marca(im, ps)
    im.save(os.path.join(TMP, name + '_limpa.jpg'), quality=92)
    corta(im, 4 / 5, fx).resize((720, 900), Image.LANCZOS).save(os.path.join(SITE, 'img/g', name + '.webp'), 'WEBP', quality=82)
    fw, fh = full(im, name)
    dados.append({'id': name, 'cat': cat, 't': tit, 'w': fw, 'h': fh})
    print(i, name, im.size, flush=True)
for name, wm in EXTRA:
    im = up(name)
    for ps in (['brd'] if wm == 1 else wm.split('+') if wm else []): im = tira_marca(im, ps)
    im.save(os.path.join(TMP, name + '_limpa.jpg'), quality=92)
    full(im, name); print('extra', name, im.size, flush=True)
with open(os.path.join(SITE, 'js', 'dados.js'), 'w', encoding='utf-8') as f:
    f.write('window.OBRAS=' + json.dumps(dados, ensure_ascii=False) + ';\n')
print('ok', len(dados))
