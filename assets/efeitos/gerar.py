"""Folha de efeitos do reino (fogo, poeira, desabamento, estilhaços, brasas), calculada por simulação de fluido 2D. Tudo próprio e repetível.
python gerar.py [folha de conferência.png]"""
import json, os, sys
import cv2, numpy as np
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__))

class Fluido:
    def __init__(s, w, h, semente):
        s.w, s.h = w, h; s.u = np.zeros((h, w), np.float32); s.v = s.u.copy(); s.r = np.random.default_rng(semente)
        s.X, s.Y = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
        kx, ky = np.meshgrid(np.fft.rfftfreq(w) * 2 * np.pi, np.fft.fftfreq(h) * 2 * np.pi); s.kx, s.ky = kx, ky; s.k2 = kx ** 2 + ky ** 2; s.k2[0, 0] = 1
    def leva(s, q, k=1.0): return cv2.remap(q, s.X - s.u * k, s.Y - s.v * k, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
    def passo(s, empuxo, vort=.35, freio=.985):
        s.u, s.v = s.leva(s.u) * freio, s.leva(s.v) * freio - empuxo
        c = cv2.Sobel(s.v, -1, 1, 0) / 8 - cv2.Sobel(s.u, -1, 0, 1) / 8; a = np.abs(c); gx, gy = cv2.Sobel(a, -1, 1, 0), cv2.Sobel(a, -1, 0, 1); n = np.hypot(gx, gy) + 1e-4
        s.u += vort * gy / n * c; s.v -= vort * gx / n * c
        U, V = np.fft.rfft2(s.u), np.fft.rfft2(s.v); d = (s.kx * U + s.ky * V) / s.k2
        s.u, s.v = np.fft.irfft2(U - s.kx * d, s.u.shape).astype(np.float32), np.fft.irfft2(V - s.ky * d, s.v.shape).astype(np.float32)

def bolha(f, x, y, rx, ry): return np.exp(-(((f.X - x) / rx) ** 2 + ((f.Y - y) / ry) ** 2)).astype(np.float32)
def rampa(t, pts):
    xs = [p[0] for p in pts]; return np.stack([np.interp(t, xs, [p[1][i] for p in pts]) for i in range(4)], -1)
FOGO = [(0, (120, 20, 5, 0)), (.10, (150, 28, 8, 70)), (.28, (214, 66, 14, 190)), (.5, (246, 128, 26, 235)), (.72, (255, 196, 72, 250)), (1, (255, 246, 196, 255))]
def laco(qs, n):
    """Fecha o ciclo: os últimos quadros se dissolvem nos que vêm antes do primeiro."""
    m = len(qs) - n; r = [q.astype(np.float32) for q in qs[m:]]
    for i in range(m): w = (i + 1) / (m + 1); r[n - m + i] = r[n - m + i] * (1 - w) + qs[i].astype(np.float32) * w
    return r
def premul(q): q = q.astype(np.float32); q[..., :3] *= q[..., 3:] / 255; return q

def fogo(w=112, h=150, n=16, larg=.24, sem=3, forte=1.0):
    f = Fluido(w, h, sem); T = np.zeros((h, w), np.float32); qs = []
    for i in range(70 + (n + 6) * 3):
        for k in range(3):
            x = w / 2 + f.r.normal(0, w * larg * .55); T = np.maximum(T, bolha(f, x, h - 13 + f.r.normal(0, 2), w * larg * (.35 + .4 * f.r.random()), 7) * (.8 + .35 * f.r.random()))
        f.u += bolha(f, w / 2 + f.r.normal(0, 10), h - 26, 16, 14) * f.r.normal(0, .5)
        f.passo(T * .15 * forte, .5); T = f.leva(T); T = np.maximum(0, T * .984 - .0105); T = cv2.GaussianBlur(T, (0, 0), .55)
        if i >= 70 and (i - 70) % 3 == 0: qs.append(premul(rampa(np.clip(T * 1.12, 0, 1), FOGO)))
    return laco(qs, n)
def ruido(w, h, sem, passo=9):
    r = np.random.default_rng(sem); q = np.zeros((h, w), np.float32); a = 1.0
    for k in range(4):
        g = r.random((max(2, h // max(1, passo)) + 3, max(2, w // max(1, passo)) + 3)).astype(np.float32); q += a * cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC); a *= .55; passo = max(1, passo // 2)
    return (q - q.min()) / (q.max() - q.min())
def nuvem(w, h, n, sem, clara, sombra, qtd=30, largo=1.0, alto=.5, y0=.86, raio=(.05, .15), quente=0, dens=1.0):
    """Baforadas iluminadas de cima e da esquerda, roídas por ruído ao se desfazer. quente: quantos quadros a labareda dura."""
    r = np.random.default_rng(sem); Y, X = np.mgrid[0:h, 0:w].astype(np.float32); N = ruido(w * 2, h * 2, sem); qs = []
    P = [dict(a=r.uniform(-np.pi, 0), v=r.uniform(.3, 1), r=r.uniform(*raio) * w, d=r.uniform(0, .16), s=r.uniform(.75, 1.15), ox=int(r.integers(0, w)), oy=int(r.integers(0, h))) for _ in range(qtd)]
    P.sort(key=lambda p: -abs(np.cos(p['a'])))
    for i in range(n):
        t = (i + .7) / n; c = np.zeros((h, w, 4), np.float32)
        for p in P:
            u = (t - p['d']) / (1 - p['d']) * p['s']
            if not 0 < u < 1: continue
            k = 1 - (1 - u) ** 2.6; x = w / 2 + np.cos(p['a']) * p['v'] * w * .40 * largo * k; y = h * y0 + np.sin(p['a']) * p['v'] * h * alto * k - u * h * .07 * alto; R = p['r'] * (.55 + .95 * k)
            d = np.hypot((X - x) / R, (Y - y) / (R * .86)); m = np.clip(1.12 - d, 0, 1) ** .8; rn = N[p['oy']:p['oy'] + h, p['ox']:p['ox'] + w]; m = np.clip((m - rn * (.30 + .85 * u)) * 2.2, 0, 1) * (1 - u) ** .7 * dens
            luz = np.clip(.62 - ((X - x) * .55 + (Y - y) * .75) / R * .55 + (rn - .5) * .35, 0, 1)[..., None]; cor = np.array(sombra) * (1 - luz) + np.array(clara) * luz
            q = np.dstack([cor * m[..., None], m * 235])
            if quente:
                calor = np.clip(1.25 - i / quente, 0, 1) * np.clip(1.25 - d * .9 - rn * .5, 0, 1); f = premul(rampa(np.clip(calor * 1.25, 0, 1), FOGO)) * np.clip(m * 1.6, 0, 1)[..., None]; q = q * (1 - f[..., 3:] / 255) + f
            c = c * (1 - q[..., 3:] / 255) + q
        qs.append(c)
    return qs
def fagulhas(w, h, n, sem, qtd, cor0, cor1, g=.16, v=3.2, sobe=False, raio=1.1, dur=1.0, traco=True):
    """Partículas com rastro, desenhadas em 4x."""
    r = np.random.default_rng(sem); K = 4; qs = []; P = []
    for _ in range(qtd):
        a = r.uniform(-np.pi * .95, -np.pi * .05); s = v * r.uniform(.35, 1); P.append([w / 2 + r.normal(0, w * (.2 if sobe else .03)), h * (.86 if sobe else .72) + r.normal(0, h * (.05 if sobe else .02)), np.cos(a) * s * (.35 if sobe else 1), np.sin(a) * s * (.5 if sobe else 1), r.uniform(.45, 1) * dur, r.uniform(.6, 1.3), r.uniform(0, 6.3), r.uniform(0, .45) if sobe else 0])
    for i in range(n):
        t = (i + .6) / n; c = np.zeros((h * K, w * K, 4), np.float32)
        for x, y, vx, vy, vida, tam, fase, atraso in P:
            u = (t - atraso) / max(.05, vida * (1 - atraso))
            if not 0 < u < 1: continue
            T = u * vida * n * .62; pos = lambda T: (x + vx * T + (np.sin(fase + T * .5) * 2.2 if sobe else 0), y + vy * T + (0 if sobe else g * T * T * .5) - (T * .9 if sobe else 0))
            p, q = pos(T), pos(max(0, T - (1.1 if traco else 0))); k = 1 - u; cor = np.array(cor0) * k + np.array(cor1) * (1 - k); al = min(1, k * 1.8)
            cv2.line(c, (int(q[0] * K), int(q[1] * K)), (int(p[0] * K), int(p[1] * K)), (*[float(z * al) for z in cor], 255 * al), max(1, int(raio * tam * K * (.5 + .6 * k))), cv2.LINE_AA)
        qs.append(cv2.resize(c, (w, h), interpolation=cv2.INTER_AREA))
    return qs
def pedras(w=150, h=110, n=12, sem=9, qtd=26):
    r = np.random.default_rng(sem); K = 3; P = [(np.cos(a := r.uniform(-np.pi * .92, -np.pi * .08)) * (s := r.uniform(2.2, 6.4)), np.sin(a) * s * 1.05, r.uniform(2.2, 6.2), r.uniform(0, 6), r.uniform(-.7, .7), r.integers(0, 3)) for _ in range(qtd)]; qs = []
    for i in range(n):
        c = np.zeros((h * K, w * K, 4), np.float32); T = (i + .5) * 1.15
        for j, (vx, vy, tam, g0, gv, tom) in enumerate(P):
            x, y = w / 2 + vx * T * .92, h - 14 + vy * T + .5 * .82 * T * T
            if y > h - 7: y = h - 7 - abs(vx) * .2
            al = 1 - max(0, (i / n - .62) / .38); ang = g0 + gv * T; base = np.array([(128, 120, 106), (150, 142, 124), (104, 98, 90)][tom], float); rr = np.random.default_rng(j); pts = [(x + np.cos(ang + k * 1.05) * tam * (.7 + .5 * rr.random()), y + np.sin(ang + k * 1.05) * tam * (.6 + .4 * rr.random())) for k in range(6)]
            pol = np.array(pts) * K; cv2.fillPoly(c, [pol.astype(np.int32)], (*(base * .55 * al), 255 * al), cv2.LINE_AA); m = pol.mean(0); cv2.fillPoly(c, [((pol - m) * .74 + m - K * tam * .16).astype(np.int32)], (*(np.minimum(255, base * 1.18) * al), 255 * al), cv2.LINE_AA)
        qs.append(cv2.resize(c, (w, h), interpolation=cv2.INTER_AREA))
    return qs
def anel(w=200, h=112, n=16, sem=21):
    """Labaredas soltas em volta dos pés do Rei das Cinzas, de trás para a frente."""
    r = np.random.default_rng(sem); fam = [fogo(56, 84, n, .15, 30 + k, .8) for k in range(3)]; F = sorted([(2 * np.pi * (k + r.uniform(-.3, .3)) / 17, r.integers(0, 3), int(r.integers(0, n)), r.uniform(.42, .78), r.random() < .5) for k in range(17)], key=lambda q: np.sin(q[0])); qs = []
    for i in range(n):
        c = np.zeros((h, w, 4), np.float32); cx, cy = w / 2, h * .66
        for a, k, fase, e, vira in F:
            fr = fam[k][(i + fase) % n]; fr = fr[:, ::-1] if vira else fr; e *= .78 + .22 * (np.sin(a) + 1) / 2; fr = cv2.resize(fr, None, fx=e, fy=e, interpolation=cv2.INTER_AREA); fh, fw = fr.shape[:2]; X0, Y0 = int(cx + np.cos(a) * w * .38 - fw / 2), int(cy + np.sin(a) * h * .24 - fh * .84)
            x0, y0, x1, y1 = max(0, X0), max(0, Y0), min(w, X0 + fw), min(h, Y0 + fh); q = fr[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0]; c[y0:y1, x0:x1] = c[y0:y1, x0:x1] * (1 - q[..., 3:] / 255) + q
        qs.append(c)
    return qs

E = {  # nome: (quadros, ms, laço, âncora x, âncora y, luz)
    'fogo': (fogo(), 62, 1, .5, .93, 1), 'chama': (fogo(56, 84, 12, .16, 8, .85), 66, 1, .5, .86, 1),
    'poeira': (nuvem(170, 84, 12, 4, (226, 208, 170), (140, 120, 90), 30, 1.05, .42), 62, 0, .5, .86, 0), 'explosao': (nuvem(150, 140, 14, 6, (120, 108, 100), (38, 33, 32), 34, .82, .60, .62, (.07, .17), 7, 1.05), 60, 0, .5, .62, 1),
    'desabe': (nuvem(220, 130, 16, 12, (206, 194, 172), (104, 94, 82), 44, 1.0, .55, .86, (.05, .14)), 75, 0, .5, .86, 0),
    'faiscas': (fagulhas(120, 100, 9, 2, 40, (255, 240, 180), (236, 104, 28), g=.55, v=11.5, raio=1.9), 48, 0, .5, .72, 1), 'brasas': (fagulhas(120, 150, 16, 7, 40, (255, 190, 84), (196, 54, 16), sobe=True, raio=2.0, v=4.6), 85, 0, .5, .9, 1),
    'cinzas': (fagulhas(170, 150, 18, 17, 90, (178, 166, 150), (74, 68, 64), sobe=True, raio=2.7, v=4.8, traco=False), 85, 0, .5, .9, 0), 'lascas': (fagulhas(90, 70, 9, 23, 20, (226, 186, 120), (122, 84, 44), g=.8, v=9.5, raio=2.3), 52, 0, .5, .72, 0),
    'pedras': (pedras(), 58, 0, .5, .87, 0), 'anel': (anel(), 66, 1, .5, .62, 1)}
L = 1536; x = y = alt = 0; dados = {}; itens = []
for nome, (qs, ms, volta, ax, ay, luz) in sorted(E.items(), key=lambda e: -e[1][0][0].shape[0]):
    h, w = qs[0].shape[:2]; pos = []
    for q in qs:
        if x + w > L: x = 0; y += alt; alt = 0
        pos.append((x, y)); itens.append((q, x, y)); x += w; alt = max(alt, h)
    dados[nome] = dict(w=w, h=h, ms=ms, laco=volta, ax=ax, ay=ay, luz=luz, q=pos)
folha = np.zeros((y + alt, L, 4), np.float32)
for q, a, b in itens: folha[b:b + q.shape[0], a:a + q.shape[1]] = q
al = folha[..., 3:]; rgb = np.where(al > .5, folha[..., :3] * 255 / np.maximum(al, .5), 0).clip(0, 255).astype(np.uint8)
im = Image.fromarray(np.dstack([rgb, al[..., 0].clip(0, 255).astype(np.uint8)])); im.save(AQUI + '/frames/fx_reino.webp', quality=66, alpha_quality=72, method=6); json.dump(dados, open(AQUI + '/efeitos.json', 'w'), separators=(',', ':'))
print(im.size, os.path.getsize(AQUI + '/frames/fx_reino.webp') // 1024, 'KB')
if sys.argv[1:]:
    b = Image.new('RGBA', im.size, (96, 112, 82, 255)); b.alpha_composite(im); b.convert('RGB').save(sys.argv[1])
