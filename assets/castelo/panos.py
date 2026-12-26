"""Panos do castelo ao vento: cada peça com bandeira, flâmula ou estandarte ganha uma tira de remendos (10 quadros em laço). O jogo troca
só os remendos, na ordem de pintura das peças, então nada passa na frente de uma torre. python panos.py [conferência.png]"""
import json, os, sys, tempfile
import cv2, numpy as np, skia
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI + '/../criaturas')
import rig
from rig import Corpo, Pintura
N, K = 10, .60                                              # quadros e redução em relação à peça
def flamula(x0, y0, x1, y1, pino, amp=.13): return dict(poly=[(x0, y0 - .08), (x1 + .12, y0 - .05), (x1 + .12, y1 + .1), (x0, y1 + .08)], de=(pino, (y0 + y1) / 2), dir=(1, .12), compr=x1 - x0, amp=amp, onda=1.0)
def pendao(x0, y0, x1, y1, amp=.055): return dict(poly=[(x0 - .06, y0), (x1 + .06, y0), (x1 + .06, y1 + .1), (x0 - .06, y1 + .1)], de=((x0 + x1) / 2, y0), dir=(0, 1), compr=(y1 - y0), amp=amp, onda=.55)
P = {
 'base_1': [pendao(3.35, 4.1, 4.4, 5.4, .10), pendao(5.3, 5.6, 5.9, 6.9, .08)],
 'base_4': [pendao(.4, 4.4, 1.05, 5.8, .10), pendao(8.88, 3.7, 9.3, 5.1, .08), pendao(2.75, 4.15, 3.6, 5.95), pendao(6.15, 6.15, 6.8, 7.75, .08)],
 'base_8': [pendao(2.75, 4.05, 3.45, 5.5), pendao(1.0, 5.95, 1.6, 7.55), pendao(4.75, 6.65, 5.4, 8.35)],
 'base_11': [pendao(1.0, 6.0, 1.7, 7.45), pendao(5.9, 6.85, 6.65, 8.35)],
 'base_16': [flamula(5.64, .42, 6.95, 1.05, 5.6), flamula(1.87, 2.08, 3.15, 2.68, 1.84), flamula(8.27, 2.25, 9.62, 2.95, 8.23), pendao(1.2, 6.35, 1.95, 7.85), pendao(5.8, 7.15, 6.55, 8.5)],
 'base_21': [flamula(6.9, .32, 7.68, .8, 6.86), flamula(2.6, 2.5, 3.62, 3.0, 2.56), pendao(1.0, 6.65, 1.75, 8.0), pendao(5.65, 6.9, 6.4, 8.4)],
 'base_26': [flamula(6.0, .33, 7.15, .86, 5.96), flamula(2.55, 1.85, 3.5, 2.35, 2.51), flamula(8.71, 3.12, 9.35, 3.52, 8.68), pendao(.85, 6.85, 1.55, 8.25), pendao(5.72, 7.2, 6.4, 8.8)],
 'base_31': [flamula(5.52, .33, 6.48, .85, 5.48), flamula(2.77, 1.82, 3.55, 2.28, 2.73), flamula(1.84, 2.76, 2.34, 3.16, 1.81), flamula(7.84, 2.22, 8.48, 2.62, 7.81), flamula(8.87, 3.15, 9.38, 3.52, 8.84), pendao(.88, 6.65, 1.55, 8.15), pendao(5.0, 7.1, 5.7, 8.65)],
 'base_36': [flamula(5.52, .36, 6.35, .82, 5.48), flamula(8.52, 2.7, 9.18, 3.15, 8.49), pendao(1.22, 6.05, 1.9, 7.55), pendao(3.0, 5.0, 3.5, 6.75, .04), pendao(5.15, 5.1, 5.72, 6.95, .04), pendao(6.65, 6.65, 7.3, 8.35)],
 'ardosia': [pendao(6.05, 6.25, 7.95, 8.6, .16)], 'bastiao': [pendao(4.1, 5.0, 6.1, 7.9, .16)], 'casa': [pendao(2.1, 4.45, 3.1, 6.75, .10)],
 'gotica': [pendao(2.0, 7.05, 3.35, 8.7, .11), pendao(6.7, 7.05, 8.1, 8.7, .11)], 'madeira': [pendao(2.9, 5.05, 4.2, 7.55, .12), pendao(5.8, 5.1, 7.1, 7.6, .12)],
 'bandeira': [dict(poly=[(1.95, 1.35), (9.3, 1.9), (9.3, 5.5), (1.95, 5.5)], de=(1.9, 3.4), dir=(1, .05), compr=7.3, amp=.55, onda=1.0)],
 'estandarte': [dict(poly=[(2.95, 2.1), (8.35, 2.1), (8.35, 8.85), (2.95, 8.85)], de=(5.6, 2.1), dir=(0, 1), compr=13.2, amp=.42, onda=.7)],
}
dados, conf, tot = {}, [], 0
for k, panos in P.items():
    im = Image.open(f'{AQUI}/frames/cast_{k}.webp').convert('RGBA'); e = K if im.width > 300 else .85; a = np.asarray(im).astype(np.float32); a[..., :3] *= a[..., 3:] / 255
    w, h = round(im.width * e / 2) * 2, round(im.height * e); a = cv2.resize(a, (w, h), interpolation=cv2.INTER_AREA); al = a[..., 3:]; im = Image.fromarray(np.dstack([np.where(al > .5, a[..., :3] * 255 / np.maximum(al, .5), 0), al]).clip(0, 255).astype(np.uint8))
    arq = os.path.join(tempfile.gettempdir(), 'cast_%s.png' % k); im.save(arq); q = lambda p: (p[0] * w / 10, p[1] * h / 10)
    C = Corpo([('Q', None), ('P', 'Q')], [], [('corpo', 'Q', 'P', 60)])
    pan = [dict(p, poly=[q(b) for b in p['poly']], de=q(p['de']), compr=p['compr'] * (w / 10 if p['dir'][0] or k == 'estandarte' else h / 10), amp=p['amp'] * w / 10, fase=i * .37, dir=p['dir']) for i, p in enumerate(panos)]
    pt = Pintura(arq, C, {'Q': (w / 2, h * .8), 'P': (w / 2, h * .3)}, 1, w / 2, [], pan, passo=4); ox, oy = rig.MARGEM + 220 - w // 2, rig.MARGEM; qs = []
    for i in range(N + 1):
        sup = skia.Surface(*rig.TELA); c = sup.getCanvas(); c.clear(0); pt.desenha(c, pt.juntas, fase=i / N, vento=float(i < N))
        qs.append(sup.makeImageSnapshot().toarray(colorType=skia.kRGBA_8888_ColorType, alphaType=skia.kPremul_AlphaType).astype(np.float32))
    neutro = qs[-1]; ys, xs = np.nonzero(neutro[..., 3] > 8); yo, xo = np.nonzero(np.asarray(im)[..., 3] > 8); dx, dy = xs.min() - xo.min(), ys.min() - yo.min()
    dx, dy = min(((x, y) for x in range(dx - 2, dx + 3) for y in range(dy - 2, dy + 3) if x >= 0 and y >= 0), key=lambda o: np.abs(neutro[o[1]:o[1] + h, o[0]:o[0] + w] - a).mean())
    qs = [f[dy:dy + h, dx:dx + w] for f in qs]; neutro = qs.pop(); assert neutro.shape[:2] == (h, w), (k, neutro.shape)
    dif = np.max([np.abs(f - neutro).max(-1) for f in qs], 0) > 9; m = cv2.morphologyEx(dif.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)); m = cv2.dilate(m, np.ones((3, 3), np.uint8)); _, _, est, _ = cv2.connectedComponentsWithStats(m)
    cx = [(max(0, x - 1), max(0, y - 1), min(w, x + a_ + 1), min(h, y + b + 1)) for x, y, a_, b, ar in est[1:] if ar >= 30]; mudou = True
    while mudou:
        mudou = False
        for i in range(len(cx)):
            for j in range(i + 1, len(cx)):
                u, v = cx[i], cx[j]
                if u[0] < v[2] and v[0] < u[2] and u[1] < v[3] and v[1] < u[3]: cx[i] = (min(u[0], v[0]), min(u[1], v[1]), max(u[2], v[2]), max(u[3], v[3])); cx.pop(j); mudou = True; break
            if mudou: break
    L, A = sum(c[2] - c[0] for c in cx), max(c[3] - c[1] for c in cx); fo = np.zeros((A * N, L, 4), np.float32); x = 0; pos = []
    for c in cx:
        pos.append([int(v) for v in (c[0], c[1], c[2] - c[0], c[3] - c[1], x)])
        for i in range(N): fo[i * A:i * A + c[3] - c[1], x:x + c[2] - c[0]] = qs[i][c[1]:c[3], c[0]:c[2]]
        x += c[2] - c[0]
    al = fo[..., 3:]; f = Image.fromarray(np.dstack([np.where(al > .5, fo[..., :3] * 255 / np.maximum(al, .5), 0).clip(0, 255), al[..., 0]]).astype(np.uint8)); arq = f'{AQUI}/frames/castp_{k}.webp'; f.save(arq, quality=76, method=6); tot += os.path.getsize(arq)
    dados[k] = dict(w=w, h=h, alto=int(A), quadros=N, caixas=pos); conf.append((neutro, qs[2], qs[7])); print(k, (w, h), len(pos), f.size, os.path.getsize(arq) // 1024, 'KB', float(np.abs(neutro - a).mean()).__round__(2))
json.dump(dados, open(AQUI + '/panos.json', 'w'), separators=(',', ':')); print(tot // 1024, 'KB')
if sys.argv[1:]:
    o = Image.new('RGBA', (6 * 400, 6 * 430), (104, 122, 88, 255))
    for i, t in enumerate(conf):
        for j, f in enumerate(t[1:]): a = f[..., 3:]; o.alpha_composite(Image.fromarray(np.dstack([np.where(a > .5, f[..., :3] * 255 / np.maximum(a, .5), 0), a[..., 0]]).clip(0, 255).astype(np.uint8)), ((i * 2 + j) % 6 * 400, (i * 2 + j) // 6 * 430))
    o.convert('RGB').save(sys.argv[1])
