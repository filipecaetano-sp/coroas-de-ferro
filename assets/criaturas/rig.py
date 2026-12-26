"""Esqueleto e malha das criaturas do mapa.

Cada pintura (repouso, golpe armado, golpe) recebe juntas, camadas recortadas e panos soltos. A pose é resolvida no esqueleto
(pernas e braços com IK: o pé fica plantado quando o corpo respira) e a pintura é deformada por uma malha que segue os ossos.
Entre duas pinturas, o esqueleto interpola ângulos: o quadro intermediário é a pintura mais próxima levada até a posição do meio.
Nada aqui escala, gira ou move a imagem inteira para fingir movimento, a não ser a queda do corpo na morte.
"""
import math
import cv2, numpy as np, skia
from PIL import Image

MARGEM = 260            # sobra em volta da pintura para golpe, queda e pano
TELA = (440 + 2 * MARGEM, 644 + MARGEM + 120)
v2 = lambda a: np.array(a, dtype=np.float64)
def giro(g):
    r = math.radians(g); c, s = math.cos(r), math.sin(r); return np.array([[c, -s], [s, c]])
ang = lambda v: math.degrees(math.atan2(v[1], v[0]))
def menor(a, b, sentido=0):
    d = (b - a + 180) % 360 - 180
    if sentido > 0 and d < 0: d += 360
    if sentido < 0 and d > 0: d -= 360
    return d

def ik(a, c, l1, l2, lado):
    """Junta do meio entre a e c com ossos l1 e l2; lado = de que lado ela dobra."""
    d = c - a; n = np.linalg.norm(d) or 1e-6; m = min(n, (l1 + l2) * .999)
    x = (l1 * l1 - l2 * l2 + m * m) / (2 * m); h = math.sqrt(max(0, l1 * l1 - x * x)); u = d / n
    return a + u * x * (n / m) + np.array([-u[1], u[0]]) * h * lado

class Corpo:
    """Descrição do esqueleto: árvore de juntas, membros resolvidos por IK e ossos que puxam a malha."""
    def __init__(s, arvore, membros, ossos): s.arvore, s.membros, s.ossos = arvore, membros, ossos
    def lados(s, j):
        r = {}
        for a, m, b, *_ in s.membros:
            u, w = j[b] - j[a], j[m] - j[a]; r[m] = 1 if u[0] * w[1] - u[1] * w[0] > 0 else -1
        return r

def posa(corpo, base, rot={}, mov={}, pes={}, lados=None):
    """base: juntas; rot[j]: gira a subárvore em torno de j; mov[j]: desloca a subárvore; pes[t]: desloca o pé no chão (dx, dy, giro)."""
    lados = lados or corpo.lados(base); p, acc = {}, {}
    for j, pai in corpo.arvore:
        if pai is None: p[j] = base[j] + v2(mov.get(j, (0, 0))); acc[j] = rot.get(j, 0)
        else: p[j] = p[pai] + giro(acc[pai]) @ (base[j] - base[pai]) + v2(mov.get(j, (0, 0))); acc[j] = acc[pai] + rot.get(j, 0)
    for a, m, b, *resto in corpo.membros:
        if b not in p:                                    # perna: o pé manda
            dx, dy, g = (*pes.get(b, (0, 0, 0)), 0)[:3]; p[b] = base[b] + v2((dx, dy))
            if resto: p[resto[0]] = p[b] + giro(g) @ (base[resto[0]] - base[b])
        l1, l2 = np.linalg.norm(base[m] - base[a]), np.linalg.norm(base[b] - base[m])
        p[m] = ik(p[a], p[b], l1, l2, lados[m])
    return p

def mistura(corpo, A, B, t, sentido={}):
    """Esqueleto entre duas pinturas: ângulos e comprimentos interpolados; quem empresta o lado do cotovelo é a pintura mais próxima."""
    p = {}; membro = {m: 1 for _, m, *_ in corpo.membros}
    for j, pai in corpo.arvore:
        if pai is None: p[j] = A[j] * (1 - t) + B[j] * t; continue
        a, b = A[j] - A[pai], B[j] - B[pai]; la, lb = np.linalg.norm(a), np.linalg.norm(b)
        if la < 1 or lb < 1: p[j] = p[pai] + a * (1 - t) + b * t; continue
        g = math.radians(ang(a) + menor(ang(a), ang(b), sentido.get(j, 0)) * t); p[j] = p[pai] + np.array([math.cos(g), math.sin(g)]) * (la * (1 - t) + lb * t)
    L = corpo.lados(A if t < .5 else B)
    for a, m, b, *resto in corpo.membros:
        if b not in p:
            p[b] = A[b] * (1 - t) + B[b] * t
            if resto: p[resto[0]] = A[resto[0]] * (1 - t) + B[resto[0]] * t
        l1 = np.linalg.norm(A[m] - A[a]) * (1 - t) + np.linalg.norm(B[m] - B[a]) * t; l2 = np.linalg.norm(A[b] - A[m]) * (1 - t) + np.linalg.norm(B[b] - B[m]) * t
        p[m] = ik(p[a], p[b], l1, l2, L[m])
    return p

class Pintura:
    """Uma pintura pronta para deformar: camadas com malha, pesos por osso e panos."""
    def __init__(s, arquivo, corpo, juntas, escala, pe, camadas=(), panos=(), passo=9):
        im = np.asarray(Image.open(arquivo).convert('RGBA')).astype(np.float32)
        s.corpo, s.escala, s.pe = corpo, escala, pe; s.fonte = juntas
        s.para = lambda q: (v2(q) - v2((pe, 608))) * escala + v2((MARGEM + 220, MARGEM + 608))
        s.juntas = {k: s.para(q) for k, q in juntas.items()}
        a = im[..., 3:] / 255; h, w = a.shape[:2]; resto = im.copy(); s.camadas = []
        for c in camadas:                                 # recorta e completa o que ficou atrás
            m = np.zeros((h * 4, w * 4), np.uint8); cv2.fillPoly(m, [np.round(np.array(c['poly']) * 4).astype(np.int32)], 255)
            m = cv2.GaussianBlur(cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA), (0, 0), .8).astype(np.float32) / 255
            peca = im.copy(); peca[..., 3] *= m
            sob = resto[..., 3] / 255 * (1 - m); cheio = cv2.morphologyEx((sob > .5).astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (c.get('fecha', 45),) * 2))
            cheio = cv2.GaussianBlur(cheio.astype(np.float32), (0, 0), 1); furo = ((m > .02) & (cheio > .02)).astype(np.uint8)
            rgb = cv2.inpaint(resto[..., :3].astype(np.uint8), cv2.dilate(furo, np.ones((3, 3))), 4, cv2.INPAINT_TELEA)
            resto[..., :3] = np.where(furo[..., None] > 0, rgb, resto[..., :3]); resto[..., 3] = np.maximum(sob, np.where(m > .02, cheio, 0)) * 255
            s.camadas.append([peca, c.get('ossos'), c.get('atras', False)])
        ordem = [c for c in s.camadas if c[2]] + [[resto, None, False]] + [c for c in s.camadas if not c[2]]
        fora = {o for c in camadas for o in c.get('tira', ())}   # ossos da camada que não podem puxar o corpo que ficou atrás
        s.malhas = [s.malha(c[0], c[1], passo, () if c[1] else fora) for c in ordem]
        s.panos = []
        for p in panos:
            m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.round(np.array(p['poly'])).astype(np.int32)], 255); m = cv2.GaussianBlur(m, (0, 0), 7).astype(np.float32) / 255
            s.panos.append((m, p))
    def malha(s, im, so, n, fora=()):
        h, w = im.shape[:2]; al = im[..., 3]; pm = im.copy(); pm[..., :3] *= al[..., None] / 255
        img = skia.Image.fromarray(np.ascontiguousarray(pm.round().clip(0, 255).astype(np.uint8)), colorType=skia.kRGBA_8888_ColorType, alphaType=skia.kPremul_AlphaType)
        xs, ys = np.arange(0, w + n, n), np.arange(0, h + n, n); nx, ny = len(xs), len(ys)
        P = np.stack(np.meshgrid(xs, ys), -1).reshape(-1, 2).astype(np.float64)
        ossos = [o for o in s.corpo.ossos if (not so or o[0] in so) and (so or not o[4:] or not o[4]) and o[0] not in fora]
        W = []
        for nome, a, b, gross, *_ in ossos:
            A, B = v2(s.fonte[a]), v2(s.fonte[b]); d = B - A; k = np.clip(((P - A) @ d) / max(1e-6, d @ d), 0, 1)
            dist = np.linalg.norm(P - (A + k[:, None] * d), axis=1); W.append(np.maximum(dist - gross * .75, 1.2) ** -3.2)
        W = np.array(W); W /= W.sum(0); dono = W.argmax(0)
        tri = []
        cheio = cv2.dilate((al > 2).astype(np.uint8), np.ones((3, 3)))
        for j in range(ny - 1):
            for i in range(nx - 1):
                if not cheio[ys[j]:ys[j] + n, xs[i]:xs[i] + n].any(): continue
                k = j * nx + i; prof = s.corpo.ossos.index(ossos[dono[k]]); tri.append((prof, (k, k + 1, k + nx))); tri.append((prof, (k + 1, k + nx + 1, k + nx)))
        tri.sort(key=lambda q: q[0])
        return dict(img=img, P=P, W=W, ossos=ossos, tri=[i for _, q in tri for i in q])
    def desenha(s, tela, cfg, fase=0., vento=1., arrasto=(0, 0), raiz=None):
        """fase 0..1 anima os panos num ciclo fechado; arrasto empurra as pontas (inércia); raiz=(giro, dx, dy, achata) move o corpo todo na queda."""
        T = {}
        for m in s.malhas:
            P = m['P'].copy()
            for masc, p in s.panos:
                x, y = np.clip(P[:, 0], 0, masc.shape[1] - 1).astype(int), np.clip(P[:, 1], 0, masc.shape[0] - 1).astype(int); w = masc[y, x]
                a, d = v2(p['de']), v2(p['dir']); d = d / np.linalg.norm(d); k = np.clip(((m['P'] - a) @ d) / p['compr'], 0, 1.15)
                o = np.sin(2 * math.pi * (fase * p.get('ciclos', 1) - k * p.get('onda', .8) + p.get('fase', 0))) + .35 * np.sin(2 * math.pi * (fase * (p.get('ciclos', 1) + 1) - k * 1.7 * p.get('onda', .8) + .3))
                q = w * k ** 1.25; P += (np.array([-d[1], d[0]]) * (o * q * p['amp'] * vento)[:, None]) + v2(arrasto) * (q * p.get('leve', 1))[:, None]
            P = (P - v2((s.pe, 608))) * s.escala + v2((MARGEM + 220, MARGEM + 608)); R = np.zeros_like(P)
            for (nome, a, b, *_), w in zip(m['ossos'], m['W']):
                if nome not in T:
                    A, B, a2, b2 = s.juntas[a], s.juntas[b], cfg[a], cfg[b]; u, q = B - A, b2 - a2; lu, lq = np.linalg.norm(u), np.linalg.norm(q)
                    esc = min(1.35, max(.7, lq / lu)) if lu > 1 else 1; g = ang(q) - ang(u) if lu > 1 else 0; c = giro(-ang(u)); M = giro(ang(u) + g) @ np.diag([esc, 1]) @ c; T[nome] = (A, a2, M)
                A, a2, M = T[nome]; R += ((P - A) @ M.T + a2) * w[:, None]
            if raiz:
                g, dx, dy, ac = raiz; o = v2((MARGEM + 220, MARGEM + 600)); R = (R - o) @ giro(g).T; R[:, 1] *= ac; R += o + v2((dx, dy))
            vx = skia.Vertices(skia.Vertices.kTriangles_VertexMode, [skia.Point(*q) for q in R], [skia.Point(*q) for q in m['P']], None, m['tri'])
            tela.drawVertices(vx, skia.Paint(Shader=m['img'].makeShader(skia.TileMode.kDecal, skia.TileMode.kDecal, skia.SamplingOptions(skia.CubicResampler.Mitchell()))), skia.BlendMode.kSrcOver)

def quadro(itens):
    """Média de vários instantes (arrasto de movimento) em alfa pré-multiplicado. itens: [(peso, pintura, cfg, extras)]."""
    soma = np.zeros((TELA[1], TELA[0], 4), np.float32); total = sum(i[0] for i in itens)
    for peso, pint, cfg, ex in itens:
        sup = skia.Surface(*TELA); c = sup.getCanvas(); c.clear(0); pint.desenha(c, cfg, **ex); soma += sup.makeImageSnapshot().toarray(colorType=skia.kRGBA_8888_ColorType, alphaType=skia.kPremul_AlphaType).astype(np.float32) * (peso / total)
    return soma
