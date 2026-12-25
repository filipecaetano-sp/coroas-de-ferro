"""Arte da identidade: retratos, expressões de Aldric, heráldica, emblemas, molduras, baú e medalhão GRÁTIS.
Uso, na raiz do projeto:
  1. python assets/identidade/modelo.py RENDERS                       (Blender: pip install bpy shapely)
  2. python ferramentas/arte-identidade.py recortar RECORTES          (separa os recortes pintados)
  3. node assets/identidade/ampliar.cjs x2 <id>.png <id>_2x.png ...   (para cada recorte)
  4. python ferramentas/arte-identidade.py montar RENDERS RECORTES    (grava assets/identidade/frames, que pack.cjs copia)
Precisa de pillow, numpy, scipy e opencv-python-headless. As expressões de Aldric saem do mesmo quadro pintado, por
deformação local e correção de luz: é sempre o mesmo rosto. Leão e lobo são os relevos já pintados do projeto."""
import sys, os, json
import numpy as np, cv2
from PIL import Image
from scipy import ndimage
D = 'assets/identidade/frames'
def gravar(im, nome, lado, q=84):
    im = im.convert('RGBA')
    if im.size != (lado, lado): im = im.resize((lado, lado), Image.LANCZOS)
    im.save(f'{D}/{nome}.webp', quality=q, method=6, alpha_quality=90)

FOLHA = 'assets/expansao/03-Governantes-e-Comandantes'
def recortar(P):
    """Cor estendida além da borda (sem franja escura ao ampliar) e transparência em arquivo separado."""
    os.makedirs(P, exist_ok=True); im = Image.open(FOLHA + '.png').convert('RGBA')
    for k, v in json.load(open(FOLHA + '.json'))['frames'].items():
        r = v['frame']; a = np.array(im.crop((r['x'], r['y'], r['x'] + r['w'], r['y'] + r['h']))).astype(np.float32); w = a[..., 3:] / 255; c = a[..., :3] * w; s = c.copy(); f = w.copy()
        for raio in (1.5, 3, 6, 12, 30, 80):
            b = cv2.GaussianBlur(c, (0, 0), raio); p = cv2.GaussianBlur(w, (0, 0), raio)[..., None]; q = np.clip(1 - f, 0, 1) * np.clip(p * 4, 0, 1); s += b / np.maximum(p, 1e-4) * q; f = np.clip(f + q, 0, 1)
        Image.fromarray(np.clip(s, 0, 255).astype(np.uint8)).save(f'{P}/{k}.png'); Image.fromarray(a[..., 3].astype(np.uint8)).save(f'{P}/{k}_a.png')
    r = json.load(open('assets/expansao/02-Interface-Heraldica.json'))['frames']['crest_wolf']['frame']
    lobo = Image.open('assets/expansao/02-Interface-Heraldica.png').convert('RGBA').crop((r['x'], r['y'], r['x'] + r['w'], r['y'] + r['h']))
    for n, i in (('leao', Image.open('assets/coroa/frames/medal_alliance.png').convert('RGBA')), ('lobo', lobo)):
        f = Image.new('RGB', i.size, (20, 25, 45)); f.paste(i, (0, 0), i); f.save(f'{P}/{n}.png')
def relevo(P, n):
    """Separa o relevo dourado do campo azul e devolve só o metal, em cinza neutro para receber a tinta do brasão."""
    c = cv2.imread(f'{P}/{n}_2x.png').astype(np.float32); h, w = c.shape[:2]; b, g, r = c[..., 0], c[..., 1], c[..., 2]
    m = (r - b) + .25 * (r + g + b) / 3; rot, _ = ndimage.label(m > 14); meio = rot[int(h * .4):int(h * .6), int(w * .4):int(w * .6)]; alvo = np.bincount(meio[meio > 0]).argmax()
    corpo = ndimage.binary_dilation(ndimage.binary_fill_holes(rot == alvo) & (m > 4), iterations=1); a = np.clip((m - 6) / 34, 0, 1) * corpo; a = np.maximum(a, ndimage.binary_erosion(corpo, iterations=3) * 1.)
    y = c.mean(2); lo, hi = np.percentile(y[a > .9], [2, 98]); y = np.clip((y - lo) / (hi - lo), 0, 1) ** .85 * 205 + 30
    im = Image.fromarray(np.dstack([y, y, y, a * 255]).astype(np.uint8), 'RGBA').crop(Image.fromarray((a * 255).astype(np.uint8)).point(lambda v: 255 * (v > 40)).getbbox())
    e = 466 / max(im.size); im = im.resize((round(im.width * e), round(im.height * e)), Image.LANCZOS); f = Image.new('RGBA', (512, 512)); f.paste(im, ((512 - im.width) // 2, (512 - im.height) // 2)); return f

# ---------- retratos ----------
def retrato(P, k):
    c = cv2.imread(f'{P}/{k}_2x.png'); a = cv2.imread(f'{P}/{k}_a.png', 0); h, w = c.shape[:2]
    a = cv2.resize(a, (w, h), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255
    a = np.clip((a - .06) / .88, 0, 1); return c.astype(np.float32), a
def quadro(c, a, lado=512):
    """Centraliza na largura e apoia na base, sem distorcer."""
    im = Image.fromarray(np.dstack([np.clip(c[..., ::-1], 0, 255), a * 255]).astype(np.uint8), 'RGBA'); w, h = im.size; m = max(w, h)
    f = Image.new('RGBA', (m, m)); f.paste(im, ((m - w) // 2, m - h)); return f
def deformar(c, a, pontos):
    """pontos = (x, y, dx, dy, raio) no espaço original de 309 px; o deslocamento cai suavemente com a distância."""
    h, w = c.shape[:2]; e = w / 309; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); mx, my = xx.copy(), yy.copy()
    for x, y, dx, dy, r in pontos:
        g = np.exp(-(((xx / e - x) ** 2 + (yy / e - y) ** 2) / (2 * r * r))); mx -= g * dx * e; my -= g * dy * e
    return cv2.remap(c, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), cv2.remap(a, mx, my, cv2.INTER_LINEAR)
def luz(c, ganho=1., tom=(1, 1, 1), contraste=1., sat=1.):
    c = c / 255; m = .32; c = (c - m) * contraste + m; g = c.mean(2, keepdims=True); c = g + (c - g) * sat
    return np.clip(c * ganho * np.array(tom[::-1], np.float32), 0, 1) * 255
def sombra(c, x, y, rx, ry, f):
    h, w = c.shape[:2]; e = w / 309; yy, xx = np.mgrid[0:h, 0:w]; g = np.exp(-(((xx / e - x) / rx) ** 2 + ((yy / e - y) / ry) ** 2) / 2)[..., None]
    return np.clip(c * (1 + g * f), 0, 255)
OD, OE, SD, SE, BD, BE = (172, 76), (222, 82), (172, 65), (222, 69), (183, 124), (218, 125)   # olhos, sobrancelhas, cantos da boca
ROSTOS = {
    'neutra': ([], {}, []),
    'satisfeita': ([(*BD, -3.6, -3.8, 6.5), (*BE, 2.8, -3.4, 6), (157, 99, -.6, -2.6, 10), (228, 102, .6, -2.2, 8), (172, 83, 0, -1.7, 6.5), (222, 88, 0, -1.6, 5.5), (*SD, 0, -1.2, 10), (*SE, 0, -1.1, 8)], dict(ganho=1.07, tom=(1.05, 1.0, .94)), []),
    'preocupada': ([(190, 66, .8, -4.4, 6.5), (212, 69, -.8, -4.2, 5.5), (153, 68, 0, 2.8, 7), (235, 73, 0, 2.6, 6), (*BD, .6, 3.0, 6), (*BE, -.6, 2.8, 6)], dict(ganho=.93, tom=(.95, 1.0, 1.06), sat=.86), [(200, 57, 9, 5, -.16)]),
    'determinada': ([(190, 66, 1.8, 4.2, 6.5), (212, 69, -1.8, 4.0, 5.5), (153, 66, -.4, -2.2, 7), (235, 71, .4, -2.2, 6), (172, 82, 0, -1.8, 6), (222, 87, 0, -1.6, 5), (*BD, 1.6, .5, 6), (*BE, -1.6, .5, 6)], dict(contraste=1.16, tom=(1.03, .99, .95)), [(201, 68, 5, 8, -.24)]),
    'solene': ([(172, 71, 0, 3.0, 5.2), (222, 77, 0, 2.7, 4.6), (*SD, 0, 1.6, 9), (*SE, 0, 1.5, 7), (*BD, .4, 1.0, 6), (*BE, -.4, 1.0, 6)], dict(ganho=.84, tom=(.97, .99, 1.05), sat=.78, contraste=1.05), []),
    'comemorativa': ([(*BD, -4.2, -4.8, 6.5), (*BE, 3.4, -4.6, 6), (200, 127, 0, 1.0, 6), (157, 99, -.8, -3.4, 10), (228, 102, .8, -3.0, 8), (172, 84, 0, -2.2, 6.5), (222, 89, 0, -2.0, 5.5), (*SD, 0, -2.8, 10), (*SE, 0, -2.6, 8)], dict(ganho=1.12, tom=(1.04, 1.01, .92)), []),
}
def montar(R, P):
    os.makedirs(D, exist_ok=True)
    for n in ('leao', 'lobo'): gravar(relevo(P, n), 'simbolo_' + n, 256)
    ids = list(json.load(open(FOLHA + '.json'))['frames'])
    for k in ids:
        if k == 'portrait_dinis': continue
        gravar(quadro(*retrato(P, k)), k, 512, 82)
    c, a = retrato(P, 'portrait_dinis')
    for n, (pontos, tom, sombras) in ROSTOS.items():
        d, b = deformar(c, a, pontos) if pontos else (c, a)
        for s in sombras: d = sombra(d, *s)
        gravar(quadro(luz(d, **tom), b), 'aldric_' + n, 512, 82)
    tam = {'simbolo': 256, 'escudo': 320, 'estandarte': 320, 'ornamento': 320, 'estilo': 256, 'moldura': 384, 'bau': 512, 'gratis': 288, 'seta': 192, 'elmo': 512}
    for f in sorted(os.listdir(R)):
        nome, lado = f[:-4], tam.get(f[:-4].split('_')[0])
        if not lado: continue
        im = Image.open(f'{R}/{f}')
        if nome == 'seta': im = im.crop(im.getbbox()); m = max(im.size); q = Image.new('RGBA', (m, m)); q.paste(im, ((m - im.width) // 2, 0)); im = q
        # Elmo ocupa o lugar do retrato do rival que cedeu o rosto a Aldric (1) e do que o jogador escolher (2).
        if nome.startswith('elmo'): im = im.crop((36, 72, 476, 512))
        gravar(im, nome, lado)
    print(len(os.listdir(D)), 'arquivos', sum(os.path.getsize(f'{D}/{x}') for x in os.listdir(D)) // 1024, 'KB')
if __name__ == '__main__':
    if len(sys.argv) == 3 and sys.argv[1] == 'recortar': recortar(sys.argv[2])
    elif len(sys.argv) == 4 and sys.argv[1] == 'montar': montar(*sys.argv[2:])
    else: sys.exit(__doc__)
