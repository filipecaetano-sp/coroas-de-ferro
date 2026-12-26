"""Covis vivos: cada pintura vira uma base sem os panos e uma tira de remendos com bandeiras, toldos e samambaias ao vento; e uma versão
queimada, para o lugar abandonado depois da derrota. Usa a mesma malha das criaturas (assets/criaturas/rig.py). python montar.py [conferência.png]"""
import json, os, sys
import cv2, numpy as np, skia
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI + '/../criaturas')
import rig
from rig import Corpo, Pintura
FONTE = AQUI + '/../cacadas/frames/'; N = 10
# coordenadas em décimos da largura e da altura da pintura; pano: contorno, âncora, direção, comprimento (décimos da largura), amplitude
P = {
 'posto': [dict(poly=[(7.45, .75), (9.2, 1.1), (9.0, 1.9), (7.45, 2.35)], de=(7.45, 1.5), dir=(1, .05), compr=1.6, amp=.16, onda=.9), dict(poly=[(.4, 2.0), (2.3, 1.9), (2.3, 4.4), (1.6, 4.4), (1.6, 3.4), (.5, 3.2)], de=(2.25, 2.6), dir=(-1, .25), compr=1.5, amp=.15, onda=.9), dict(poly=[(1.4, 5.0), (3.9, 5.4), (3.9, 6.6), (1.5, 6.4)], de=(2.6, 5.1), dir=(0, 1), compr=1.0, amp=.07, onda=.5), dict(poly=[(8.4, 5.6), (9.1, 5.5), (9.1, 7.1), (8.4, 7.1)], de=(8.7, 5.6), dir=(0, 1), compr=1.1, amp=.07, onda=.5)],
 'acampamento': [dict(poly=[(7.55, .1), (9.7, .7), (9.6, 1.6), (7.55, 1.9)], de=(7.55, 1.0), dir=(1, .1), compr=1.9, amp=.17, onda=.9), dict(poly=[(1.7, 2.9), (3.0, 2.8), (3.0, 4.5), (1.7, 4.5)], de=(2.4, 2.9), dir=(0, 1), compr=1.2, amp=.08, onda=.35), dict(poly=[(3.3, 3.1), (6.9, 2.5), (6.9, 4.6), (4.7, 4.5), (3.4, 4.2)], de=(5, 2.9), dir=(0, 1), compr=1.4, amp=.08, onda=.5), dict(poly=[(6.9, 4.0), (9.2, 4.0), (9.2, 5.3), (7.2, 5.4)], de=(8, 4.1), dir=(0, 1), compr=1.1, amp=.08, onda=.5), dict(poly=[(8.0, 5.7), (9.2, 5.5), (9.2, 7.1), (8.1, 7.2)], de=(8.6, 5.7), dir=(0, 1), compr=1.2, amp=.07, onda=.4)],
 'toca': [dict(poly=[(6.9, 3.3), (9.2, 3.6), (9.3, 5.4), (7.7, 5.5)], de=(7.7, 5.4), dir=(.5, -1), compr=1.7, amp=.10, onda=.5), dict(poly=[(.3, 5.6), (2.4, 5.7), (2.6, 8.0), (.9, 8.2)], de=(1.5, 8.0), dir=(0, -1), compr=2.0, amp=.10, onda=.5), dict(poly=[(7.0, 5.4), (9.6, 5.6), (9.7, 7.6), (7.9, 7.2)], de=(8.5, 7.2), dir=(0, -1), compr=1.6, amp=.10, onda=.5), dict(poly=[(4.35, 1.6), (5.1, 1.5), (5.2, 2.6), (4.5, 2.7)], de=(5.1, 1.7), dir=(-.5, 1), compr=.9, amp=.12, onda=.5)],
 'fortaleza': [dict(poly=[(6.2, .1), (7.1, .1), (7.1, 1.5), (6.2, 1.5)], de=(6.2, .6), dir=(1, .5), compr=.9, amp=.12, onda=.8), dict(poly=[(4.35, 4.05), (5.45, 4.05), (5.45, 5.4), (4.35, 5.4)], de=(4.9, 4.1), dir=(0, 1), compr=1.1, amp=.07, onda=.5), dict(poly=[(7.65, 2.1), (8.1, 2.1), (8.1, 3.4), (7.65, 3.4)], de=(7.7, 2.3), dir=(.3, 1), compr=.9, amp=.07, onda=.5), dict(poly=[(7.8, 5.3), (8.35, 5.3), (8.35, 6.9), (7.8, 6.9)], de=(8.1, 5.3), dir=(0, 1), compr=1.4, amp=.06, onda=.5), dict(poly=[(2.95, 2.2), (3.45, 2.2), (3.45, 3.5), (2.95, 3.5)], de=(3.2, 2.2), dir=(0, 1), compr=1.0, amp=.06, onda=.5), dict(poly=[(1.6, 6.9), (2.3, 6.9), (2.3, 8.2), (1.6, 8.2)], de=(2, 7), dir=(0, 1), compr=1.0, amp=.06, onda=.5)],
 'pico': [dict(poly=[(8.25, 3.2), (9.2, 3.4), (9.2, 4.8), (8.25, 4.9)], de=(8.3, 3.9), dir=(1, .1), compr=.8, amp=.11, onda=.8), dict(poly=[(.85, 4.1), (1.4, 4.1), (1.4, 5.2), (.85, 5.2)], de=(1.0, 4.5), dir=(1, .1), compr=.4, amp=.07, onda=.6)],
 'trono': [dict(poly=[(2.7, 4.8), (3.4, 4.8), (3.4, 7.2), (2.7, 7.2)], de=(3.05, 4.9), dir=(0, 1), compr=1.3, amp=.07, onda=.5), dict(poly=[(6.35, 4.8), (7.1, 4.8), (7.1, 7.2), (6.35, 7.2)], de=(6.7, 4.9), dir=(0, 1), compr=1.3, amp=.07, onda=.5), dict(poly=[(8.65, 4.6), (9.1, 4.6), (9.1, 6.0), (8.65, 6.0)], de=(8.9, 4.7), dir=(0, 1), compr=.8, amp=.05, onda=.5)]}
# Acampamentos e fortes comuns do reino: pinturas já prontas no pacote (out/textures), reduzidas ao tamanho do mapa.
def pan(poly, de, dir, compr, amp=.08, onda=.6): return dict(poly=poly, de=de, dir=dir, compr=compr, amp=amp, onda=onda)
OUTROS = {'tenda': ('acampamento', 300), 'bandoleiros': ('map_bandit', 309), 'baluarte': ('fortaleza_inimiga', 300)}
P.update({
 'tenda': [pan([(3.5, 1.3), (4.75, 1.2), (4.7, 3.0), (3.6, 3.0)], (4.7, 1.5), (-.7, .9), 1.4, .13, .8), pan([(5.55, .9), (6.4, 1.1), (6.3, 2.2), (5.55, 2.2)], (5.6, 1.3), (1, .5), .8, .11, .9), pan([(1.7, 7.9), (2.8, 7.9), (2.8, 9.5), (1.7, 9.5)], (2.3, 8.0), (0, 1), 1.2, .07, .5), pan([(8.0, 7.7), (8.8, 7.6), (8.8, 9.0), (8.0, 9.1)], (8.4, 7.7), (0, 1), 1.2, .07, .5), pan([(6.4, 5.0), (8.8, 5.0), (8.6, 6.6), (6.0, 7.0)], (7.6, 5.0), (0, 1), 1.3, .06, .4)],
 'bandoleiros': [pan([(1.6, 1.0), (3.0, .9), (3.0, 3.2), (1.65, 3.2)], (2.9, 1.3), (-.8, .8), 1.5, .13, .8), pan([(3.05, .8), (4.05, .8), (4.05, 1.7), (3.05, 1.8)], (3.05, 1.2), (1, -.1), .9, .10, .9), pan([(5.0, 3.5), (6.55, 3.9), (6.5, 5.0), (5.0, 5.0)], (5.8, 3.8), (0, 1), .9, .07, .5), pan([(6.6, 4.2), (9.2, 4.6), (9.2, 6.0), (6.2, 6.1)], (7.8, 4.4), (0, 1), 1.2, .06, .45), pan([(.9, 3.3), (4.2, 3.3), (4.1, 5.8), (.9, 5.8)], (2.8, 3.4), (0, 1), 1.9, .05, .4)],
 'baluarte': [pan([(5.05, .7), (6.65, .9), (6.65, 1.9), (5.05, 1.7)], (5.08, 1.1), (1, .3), 1.5, .15, 1.0), pan([(1.5, 3.1), (3.4, 3.2), (3.4, 4.0), (1.5, 4.0)], (1.52, 3.5), (1, .1), 1.8, .14, 1.0), pan([(8.35, 3.9), (10, 4.1), (10, 5.1), (8.35, 4.8)], (8.38, 4.3), (1, .3), 1.6, .15, 1.0), pan([(4.15, 4.8), (5.15, 4.8), (5.15, 5.6), (4.15, 5.5)], (4.18, 5.1), (1, .3), .9, .10, 1.0), pan([(4.7, 3.0), (5.5, 3.0), (5.5, 5.2), (4.7, 5.2)], (5.1, 3.1), (0, 1), 1.9, .06, .6), pan([(2.15, 6.9), (2.75, 6.9), (2.75, 8.5), (2.15, 8.5)], (2.45, 7.0), (0, 1), 1.4, .06, .6), pan([(4.15, 7.4), (4.65, 7.4), (4.65, 9.1), (4.15, 9.1)], (4.4, 7.5), (0, 1), 1.4, .06, .6), pan([(8.35, 6.3), (8.9, 6.3), (8.9, 7.9), (8.35, 7.9)], (8.6, 6.4), (0, 1), 1.3, .06, .6)],
})
def ruido(w, h, sem, passo):
    r = np.random.default_rng(sem); q = np.zeros((h, w), np.float32); a = 1.
    for _ in range(4): q += a * cv2.resize(r.random((h // passo + 3, w // passo + 3)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC); a *= .55; passo = max(1, passo // 2)
    return (q - q.min()) / (q.max() - q.min())
def queimado(im, sem):
    """Teto e panos desabados, madeira em carvão, brasas no miolo e entulho em volta."""
    h, w = im.shape[:2]; f = im.astype(np.float32); r1, r2 = ruido(w, h, sem, 26), ruido(w, h, sem + 9, 7); Y, X = np.mgrid[0:h, 0:w].astype(np.float32); cx = np.abs(X / w - .5) * 2
    corte = h * (.50 + .16 * (r1 - .5) * 2 - .10 * np.sin(X / w * 23 + sem) + .06 * cx); fica = np.clip((Y - corte) / 5 + (r2 - .5) * 3, 0, 1)
    al = f[..., 3] / 255 * fica; g = f[..., :3].mean(-1, keepdims=True); carv = f[..., :3] * .30 + g * .30; carv = carv * np.array([.92, .88, .86]) * (.52 + .55 * r1[..., None]); base = np.clip((Y / h - .80) / .12, 0, 1)[..., None]; rgb = carv * (1 - base * .75) + f[..., :3] * .72 * base * .75
    borda = np.clip(1 - np.abs(Y - corte) / 16, 0, 1) * (r2 > .60) * (1 - cx * .5); rgb = rgb * (1 - borda[..., None] * .85) + np.array([246, 112, 30]) * borda[..., None] * .85
    mancha = (np.clip((r2 - .74) * 9, 0, 1) * np.clip((Y / h - .5) * 4, 0, 1) * np.clip((.93 - Y / h) * 9, 0, 1) * (1 - cx))[..., None]; rgb = rgb * (1 - mancha * .8) + np.array([255, 140, 44]) * mancha * .8
    return np.dstack([rgb.clip(0, 255), (al * 255).clip(0, 255)]).astype(np.uint8)
dados, conf = {}, []
for k, panos in P.items():
    im = Image.open(AQUI + '/../../out/textures/' + OUTROS[k][0] + '.webp' if k in OUTROS else FONTE + 'covil_' + k + '.webp').convert('RGBA'); im = im.resize((OUTROS[k][1] // 2 * 2, round(im.height * (OUTROS[k][1] // 2 * 2) / im.width)), Image.LANCZOS) if k in OUTROS else im; w, h = im.size; q = lambda a: (a[0] * w / 10, a[1] * h / 10); arq = '/tmp/covil_%s.png' % k; im.save(arq)
    C = Corpo([('Q', None), ('P', 'Q')], [], [('corpo', 'Q', 'P', 60)]); pan = [dict(p, poly=[q(a) for a in p['poly']], de=q(p['de']), compr=p['compr'] * w / 10, amp=p['amp'] * w / 10, fase=i * .37, dir=p['dir']) for i, p in enumerate(panos)]
    pt = Pintura(arq, C, {'Q': (w / 2, h * .8), 'P': (w / 2, h * .3)}, 1, w / 2, [], pan, passo=5); ox, oy = rig.MARGEM + 220 - w // 2, rig.MARGEM; qs = []
    # O rig ancora em y=608: a pintura inteira anda junto e o recorte devolve ao lugar.
    for i in range(N + 1):
        sup = skia.Surface(*rig.TELA); c = sup.getCanvas(); c.clear(0); pt.desenha(c, pt.juntas, fase=i / N, vento=float(i < N)); qs.append(sup.makeImageSnapshot().toarray(colorType=skia.kRGBA_8888_ColorType, alphaType=skia.kPremul_AlphaType)[oy:oy + h, ox:ox + w].astype(np.float32))
    neutro = qs.pop(); orig = np.asarray(im).astype(np.float32); orig[..., :3] *= orig[..., 3:] / 255; base = np.asarray(im).copy(); dif = np.max([np.abs(f - neutro).max(-1) for f in qs], 0) > 9; m = cv2.morphologyEx(dif.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9))); n, rot, est, _ = cv2.connectedComponentsWithStats(cv2.dilate(m, np.ones((5, 5)))); caixas = []
    for x, y, a, b, area in est[1:]:
        if area < 40: continue
        caixas.append((max(0, x - 1), max(0, y - 1), min(w, x + a + 1), min(h, y + b + 1)))
    mudou = True                                            # junta caixas que se tocam
    while mudou:
        mudou = False
        for i in range(len(caixas)):
            for j in range(i + 1, len(caixas)):
                a, b = caixas[i], caixas[j]
                if a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]: caixas[i] = (min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3])); caixas.pop(j); mudou = True; break
            if mudou: break
    lin = 0; pos = []; L = max(sum(c[2] - c[0] for c in caixas), 1); A = max(c[3] - c[1] for c in caixas); folha = np.zeros((A * N, L, 4), np.float32); x = 0
    for c in caixas:
        pos.append([int(v) for v in (c[0], c[1], c[2] - c[0], c[3] - c[1], x)])
        for i in range(N): folha[i * A:i * A + c[3] - c[1], x:x + c[2] - c[0]] = qs[i][c[1]:c[3], c[0]:c[2]]
        base[c[1] + 1:c[3] - 1, c[0] + 1:c[2] - 1, 3] = 0; x += c[2] - c[0]
    al = folha[..., 3:]; rgb = np.where(al > .5, folha[..., :3] * 255 / np.maximum(al, .5), 0).clip(0, 255); fo = Image.fromarray(np.dstack([rgb, al[..., 0]]).astype(np.uint8))
    Image.fromarray(base).save(f'{AQUI}/frames/covilv_{k}.webp', quality=86, method=6); fo.save(f'{AQUI}/frames/covilp_{k}.webp', quality=78, method=6); qm = queimado(np.asarray(im), len(k) * 7 + ord(k[0])); Image.fromarray(qm).save(f'{AQUI}/frames/covilr_{k}.webp', quality=82, method=6)
    dados[k] = dict(w=w, h=h, alto=int(A), quadros=N, caixas=pos); conf.append((im, qs[3], qm, base)); print(k, caixas, fo.size)
json.dump(dados, open(AQUI + '/covis.json', 'w'), separators=(',', ':'))
print(sum(os.path.getsize(AQUI + '/frames/' + f) for f in os.listdir(AQUI + '/frames')) // 1024, 'KB')
if sys.argv[1:]:
    o = Image.new('RGBA', (3 * 350, len(conf) * 170), (104, 122, 88, 255))
    for i, (im, f, qm, base) in enumerate(conf):
        a = f[..., 3:]; g = Image.fromarray(np.dstack([np.where(a > .5, f[..., :3] * 255 / np.maximum(a, .5), 0), a[..., 0]]).clip(0, 255).astype(np.uint8))
        for j, v in enumerate((g, Image.fromarray(qm), Image.fromarray(base))): v = v.resize((v.width // 2, v.height // 2)); o.alpha_composite(v, (j * 350 + (0 if j else 0), i * 170))
    o.convert('RGB').save(sys.argv[1])
