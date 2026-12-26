"""Quadros de animação das criaturas: python montar.py [criatura...] gera frames/<criatura>.webp e criaturas.json; python montar.py ver <criatura> grava uma folha de conferência."""
import json, math, os, sys
import numpy as np, cv2
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
from rig import *
from esqueletos import B, pronto
S = lambda x: math.sin(2 * math.pi * x)
SAI = {'fera_lobo': .46, 'orc_batedor': .38, 'orc_guerreiro': .4, 'orc_arqueiro': .38, 'orc_ogro': .46, 'orc_chefe': .4, 'gigante': .54, 'rei_orc': .48}

class Ator:
    def __init__(s, k):
        s.k = k; b, r = pronto(k); s.corpo = b['corpo']
        s.p = [Pintura(f'{AQUI}/fontes/{k}{"" if n == 0 else "_" + str(n)}.webp', b['corpo'], j, b['escala'][n], b['pe'][n], cam, pan) for n, (j, cam, pan) in enumerate(r)]
        s.j = [p.juntas for p in s.p]; s.lobo = k == 'fera_lobo'
    def q(s, n=0, rot={}, mov={}, pes={}, base=None, **ex): return (n, posa(s.corpo, base or s.j[n], rot, mov, pes), ex)
    def entre(s, a, b, t, rot={}, mov={}, pes={}, sentido={}, **ex):
        c = mistura(s.corpo, s.j[a], s.j[b], t, sentido); return (a if t < .5 else b, posa(s.corpo, c, rot, mov, pes), ex)

PERNA = {'e': 'te', 'd': 'td'}
def passo(t, tam, alto):
    """Trajeto do pé: metade do ciclo no chão recuando, metade no ar avançando (a criatura anda para a esquerda)."""
    t %= 1
    if t < .5: return (-tam + 4 * tam * t, 0, 0)
    u = (t - .5) * 2; k = u * u * (3 - 2 * u); return (tam - 2 * tam * k, -alto * math.sin(math.pi * u) ** 1.2, 14 * math.sin(2 * math.pi * u))

def humanoide(a, peso=1, forca=1, passada=26, giro01={}, giro12={}, armaRot=1, idleN=14, solta=1):
    """Conjunto comum: respirar, andar, golpear, sentir o golpe e cair. peso: quanto o corpo afunda; forca: amplitude do golpe; solta: quanto a pintura cede antes de trocar de pose (arma larga cede pouco)."""
    A = {}; arma = 'G' in a.j[0]; livres = [l for l in 'ed' if any(x == ('c' + l, 'o' + l) for x in a.corpo.arvore)]
    def braços(v): return {('o' + l): v * (1 if l == 'e' else -1) for l in livres}
    A['parado'] = [[(1, a.q(0, rot={'Q': .7 * S(t) * forca, 'N': 1.6 * S(t + .82), 'G': 1.3 * S(t + .7) * armaRot, **braços(2 * S(t + .75))},
                      mov={'Q': (0, 1.6 * peso * S(t + .5)), 'P': (0, -3.0 * peso * (.5 + .5 * S(t))), 'oe': (-1.1 * S(t), -.8 * S(t)), 'od': (1.1 * S(t), -.8 * S(t))}, fase=t))] for t in np.arange(idleN) / idleN]
    n = 12; A['andar'] = []
    for i in range(n):
        t = i / n; pe = passo(t, passada, 20 * peso ** .3 + 6); pd = passo(t + .5, passada, 20 * peso ** .3 + 6); junta = passada * .55
        A['andar'].append([(1, a.q(0, rot={'Q': -2.5 + 1.8 * S(t + .1), 'N': 1.2 - 1.6 * S(t + .2), 'P': -1.6 * S(t + .1), 'G': 2.2 * S(2 * t + .2) * armaRot, **braços(9 * S(t + .02))},
                                 mov={'Q': (3.2 * S(t + .02), 2 * peso - 3.4 * peso * S(2 * t + .12)), 'qe': (-2.5 * S(t + .25), 2 * S(t)), 'qd': (-2.5 * S(t + .75), 2 * S(t + .5))},
                                 pes={'te': (pe[0] + junta, pe[1], pe[2]), 'td': (pd[0] - junta, pd[1], pd[2])}, fase=t, arrasto=(5, -1)))])
    m = lambda **k: k
    def borra(ta, tb, p, q, s, n=9, **k): return [(1 + (i == n - 1) * n * 1.3, a.entre(p, q, ta + (tb - ta) * i / (n - 1), sentido=s, **k)) for i in range(n)]
    f = forca
    A['atacar'] = [
        [(1, a.q(0, rot={'Q': 2.5 * f, 'N': -3, 'G': -3 * armaRot}, mov={'Q': (4, 6 * peso)}, fase=.05))],
        [(1, a.entre(0, 1, .16 * solta, rot={'Q': 3 * f}, mov={'Q': (5, 7 * peso)}, sentido=giro01, fase=.12))],
        borra(.08 * solta, .27 * solta, 0, 1, giro01, fase=.2, arrasto=(0, 6)),
        borra(.62, .93, 0, 1, giro01, fase=.28, arrasto=(-4, 9)),
        [(1, a.q(1, rot={'Q': 4 * f, 'N': -2, 'G': 4}, mov={'Q': (3, -4)}, fase=.36, arrasto=(-6, 6)))],
        [(1, a.q(1, rot={'Q': 2 * f, 'G': 1}, mov={'Q': (2, 1)}, fase=.46, arrasto=(-2, 2)))],
        [(1, a.q(1, rot={'Q': 5 * f, 'N': -3, 'G': 6}, mov={'Q': (6, 6 * peso)}, fase=.55, arrasto=(2, 0)))],
        borra(.03 * solta, .24 * solta, 1, 2, giro12, 11, fase=.6, arrasto=(12, 0)),
        borra(.58, .98, 1, 2, giro12, 15, fase=.66, arrasto=(18, -6)),
        [(1, a.q(2, rot={'Q': -4 * f, 'N': 3, 'G': -3}, mov={'Q': (-5, 5 * peso)}, fase=.72, arrasto=(14, -4)))],
        [(1, a.q(2, rot={'Q': 1.5 * f, 'G': 2}, mov={'Q': (1, -2)}, fase=.8, arrasto=(4, 3)))],
        [(1, a.q(2, rot={'Q': .5 * f}, fase=.9))],
        [(1, a.entre(2, 0, .34, sentido={k: -v for k, v in {**giro01, **giro12}.items()} if False else {}, fase=.95))],
        [(1, a.entre(2, 0, .74, fase=0))]]
    A['ferido'] = [[(1, a.q(0, rot={'Q': 7 * f, 'N': 9, 'P': 3, 'G': -5, **braços(-10)}, mov={'Q': (9, 4)}, fase=.1, arrasto=(-9, 0)))],
                   [(1, a.q(0, rot={'Q': 9 * f, 'N': 5, 'P': 3, 'G': -8, **braços(-14)}, mov={'Q': (12, 8 * peso)}, pes={'td': (6, 0, 0)}, fase=.22, arrasto=(-6, 2)))],
                   [(1, a.q(0, rot={'Q': 4 * f, 'N': 2, 'G': -3, **braços(-6)}, mov={'Q': (6, 6 * peso)}, pes={'td': (4, 0, 0)}, fase=.36))],
                   [(1, a.q(0, rot={'Q': 1 * f, 'N': 1}, mov={'Q': (2, 2)}, fase=.5))]]
    d = []                                                # cambaleia, dobra os joelhos, tomba de costas e o corpo assenta
    for i, (qy, qx, rq, rn, rg, rz, ac, arr) in enumerate([(3, 10, 9, 14, -8, 0, 1, -8), (16, 10, 7, 8, -12, 0, 1, -4), (40, 6, -4, -10, -4, 0, 1, 0), (54, 10, -7, -15, 6, 4, 1, 0), (48, 14, 2, -6, 10, 16, .98, -6),
                                                        (34, 12, 5, 4, 14, 38, .94, -10), (18, 8, 5, 10, 12, 62, .88, -12), (6, 4, 3, 14, 4, 84, .8, 6), (8, 4, 2, 9, 1, 79, .83, -2), (7, 4, 3, 12, 3, 82, .81, 0)]):
        k = a.j[0]; alt = (k['td'][1] - k['qd'][1]) / 95
        d.append([(1, a.q(0, rot={'Q': rq, 'N': rn, 'G': rg, **braços(-rg * 1.6)}, mov={'Q': (qx, qy * alt)}, pes={'te': (min(1, rz / 70) * (k['td'][0] - k['te'][0]) * .62, -min(1, rz / 70) * 14, 0), 'td': (-min(1, rz / 70) * 26, 0, 0)}, fase=i / 10, arrasto=(arr, arr * -.4), raiz=(rz, -rz * 1.1, -78 * math.sin(math.radians(rz)) * a.p[0].escala, ac)))])
    A['morrer'] = d
    return A
MS = {'parado': 130, 'andar': 85, 'especial': 110, 'ferido': 80}
ATAQUE = [100, 80, 55, 55, 100, 120, 130, 45, 45, 120, 110, 140, 90, 90]; IMPACTO = 9
MORTE = [90, 100, 90, 100, 90, 70, 60, 70, 80, 120]

def vai(t, a=.25, b=.75):
    """Sobe, segura e volta (0..1..0), com chegada macia."""
    u = t / a if t < a else 1 if t < b else (1 - t) / (1 - b); return u * u * (3 - 2 * u)
N = 14; TT = [i / N for i in range(N)]
def especiais(a, A):
    k = a.k; E = []
    if k == 'orc_batedor':      # olha em volta, confere a corda e volta à guarda
        for t in TT:
            v, w = vai(t, .22, .5), max(0, min(1, (t - .45) / .2)) * min(1, (1 - t) / .2); E.append([(1, a.q(0, rot={'Q': 2.5 * v - 1.5 * w, 'P': 1.5 * v, 'N': 11 * v - 9 * w, 'G': -5 * v + 9 * w}, mov={'Q': (2 * v, -2 * v + 4 * w), 'P': (0, -3 * v), 'G': (0, -7 * w)}, fase=t))])
    if k == 'orc_guerreiro':    # sacode o machado, bate o pé e ruge
        for t in TT:
            v = vai(t, .25, .7); r = S(t * 5) * v; E.append([(1, a.q(0, rot={'Q': 3 * v + r * .8, 'P': 1.5 * v, 'N': -7 * v + 1.5 * r, 'G': 13 * v + 3 * r}, mov={'Q': (2 * v, -3 * v), 'P': (0, -6 * v), 'G': (2 * v, -14 * v), 'oe': (-2 * v, -3 * v), 'od': (2 * v, -3 * v)}, pes={'te': (-2 * v, -16 * max(0, S(t * 1.6 - .05)) * (t < .36), 0)}, fase=t, arrasto=(0, 3 * r)))])
    if k == 'orc_arqueiro':     # levanta a mira, ajusta e volta
        for t in TT:
            v = vai(t, .3, .7); r = S(t * 3); E.append([(1, a.q(0, rot={'Q': 4 * v, 'P': 2 * v, 'N': 4 * v, 'G': 9 * v + 1.2 * r * v, 'od': 5 * v, 'cd': -3 * v}, mov={'Q': (3 * v, 0), 'P': (0, -3 * v), 'G': (-1 * v, -10 * v)}, fase=t))])
    if k == 'orc_ogro':         # pisada pesada que levanta poeira (quadro 7)
        for t in TT:
            v = vai(t, .3, .45); b = 1 if .5 <= t < .65 else max(0, 1 - (t - .65) / .3) if t >= .65 else 0; E.append([(1, a.q(0, rot={'Q': 4 * v - 2.5 * b, 'N': -5 * v + 4 * b, 'G': -3 * v + 2 * b}, mov={'Q': (9 * v - 2 * b, -5 * v + 9 * b), 'P': (0, -5 * v)}, pes={'te': (-8 * v - 4 * b, -34 * v, 10 * v)}, fase=t, arrasto=(0, -5 * b)))])
    if k == 'orc_chefe':        # ergue o estandarte e comanda com o punho
        for t in TT:
            v = vai(t, .28, .72); r = S(t * 4) * v; E.append([(1, a.q(0, rot={'Q': 2 * v, 'P': 1 * v, 'N': 4 * v + r, 'G': 5 * v + 2.4 * r, 'od': -34 * v - 4 * r, 'cd': -52 * v - 7 * r}, mov={'Q': (0, -3 * v), 'P': (0, -4 * v), 'G': (0, -20 * v - 4 * r)}, fase=t, vento=1 + v, arrasto=(4 * v, 6 * r)))])
    if k == 'gigante':          # ergue os punhos e bate no chão (quadro 9)
        for t in TT:
            v = vai(t, .45, .55); b = 1 if .6 <= t < .75 else max(0, 1 - (t - .75) / .22) if t >= .75 else 0; E.append([(1, a.q(0, rot={'Q': 4 * v - 6 * b, 'N': 6 * v - 6 * b, 'oe': 30 * v - 6 * b, 'ce': 26 * v, 'od': -26 * v + 8 * b, 'cd': -30 * v}, mov={'Q': (4 * v - 4 * b, -4 * v + 16 * b), 'P': (0, -6 * v + 4 * b), 'oe': (-2 * v, -8 * v), 'od': (2 * v, -8 * v)}, fase=t, arrasto=(0, 8 * v - 9 * b)))])
    if k == 'rei_orc':          # avança a maça em brasa e chama as cinzas
        for t in TT:
            v = vai(t, .28, .72); r = S(t * 3.5) * v; E.append([(1, a.q(0, rot={'Q': 2.5 * v, 'P': 1.5 * v, 'N': 5 * v + r, 'G': -12 * v - 2 * r, 'od': -9 * v - 2 * r, 'cd': -14 * v - 3 * r}, mov={'Q': (2 * v, -3 * v), 'P': (0, -5 * v), 'G': (-3 * v, -16 * v)}, fase=t, vento=1 + 1.2 * v, arrasto=(5 * v, -6 * v)))])
    A['especial'] = E

def lobo(a):
    A = {}; q = a.q
    A['parado'] = [[(1, q(0, rot={'N': 1.6 * S(t + .8), 'C': 1.2 * S(t + .7), 'R0': 5 * S(t), 'R1': 8 * S(t - .15)}, mov={'Q': (0, 1 * S(t)), 'M': (0, -2.4 * S(t + .1)), 'P': (0, -1.6 * S(t + .05))}, fase=t))] for t in np.arange(14) / 14]
    E = []                                                # fareja o chão, ergue a cabeça e sacode as orelhas
    for t in TT:
        v = vai(t, .25, .62); r = S(t * 7) * v; E.append([(1, q(0, rot={'N': -13 * v, 'C': -9 * v + 2.5 * r, 'R0': -7 * v, 'R1': -10 * v + 4 * S(t * 2)}, mov={'P': (-3 * v, 7 * v), 'N': (-4 * v, 6 * v), 'C': (1.6 * r, 1.4 * r)}, fase=t))])
    A['especial'] = E; n = 12; W = []
    for i in range(n):                                    # trote: diagonais juntas
        t = i / n; f = lambda d, k=1: tuple(np.array(passo(t + d, 27 * k, 19)))
        W.append([(1, q(0, rot={'Q': 1.6 * S(2 * t), 'N': -2 * S(2 * t + .1), 'C': 1.5 * S(2 * t + .3), 'R0': 9 * S(t) + 8, 'R1': 10 * S(t - .2)}, mov={'Q': (0, 2.6 * S(2 * t + .1)), 'P': (0, -3 * S(2 * t + .1))}, pes={'te': f(0), 'td': f(.5), 'tf': f(.5, .8), 'tg': f(0, .8)}, fase=t, arrasto=(4, -2)))])
    A['andar'] = W
    def borra(ta, tb, p, r, n=9, **k): return [(1 + (i == n - 1) * n * 1.3, a.entre(p, r, ta + (tb - ta) * i / (n - 1), **k)) for i in range(n)]
    salto = lambda dx, dy: dict(raiz=(0, dx, dy, 1))
    A['atacar'] = [
        [(1, q(0, rot={'N': 3, 'R0': -6}, mov={'Q': (6, 4), 'P': (5, 6)}, fase=.05))],
        [(1, a.entre(0, 1, .2, fase=.12))], borra(.1, .28, 0, 1, fase=.2), borra(.62, .92, 0, 1, fase=.28),
        [(1, q(1, rot={'N': -2, 'R0': 6}, mov={'Q': (5, 3), 'P': (4, 5)}, fase=.36))], [(1, q(1, rot={'C': 3, 'R0': -5}, mov={'Q': (7, 4), 'P': (7, 7)}, fase=.46))], [(1, q(1, rot={'N': 2, 'C': -3}, mov={'Q': (10, 5), 'P': (10, 9)}, fase=.55))],
        borra(.04, .26, 1, 2, 10, fase=.6, **salto(-14, -10)), borra(.6, .97, 1, 2, 13, fase=.66, **salto(-46, -26)),
        [(1, q(2, rot={'N': -4, 'C': 6, 'R0': 6}, fase=.72, **salto(-62, -14)))], [(1, q(2, rot={'N': 5, 'C': -5, 'R0': -5}, mov={'P': (0, 6)}, fase=.8, **salto(-58, 0)))], [(1, q(2, rot={'N': 2}, mov={'P': (0, 3)}, fase=.9, **salto(-46, 0)))],
        [(1, a.entre(2, 0, .34, fase=.95, **salto(-26, 0)))], [(1, a.entre(2, 0, .75, fase=0, **salto(-8, 0)))]]
    A['ferido'] = [[(1, q(0, rot={'N': 12, 'C': 10, 'R0': -12}, mov={'Q': (8, 6), 'P': (10, 2)}, fase=.1, arrasto=(-6, 0)))], [(1, q(0, rot={'N': 15, 'C': 6, 'R0': -16}, mov={'Q': (12, 10), 'P': (12, 5)}, fase=.2, arrasto=(-4, 0)))],
                   [(1, q(0, rot={'N': 7, 'R0': -8}, mov={'Q': (6, 6), 'P': (6, 4)}, fase=.35))], [(1, q(0, rot={'N': 2, 'R0': -2}, mov={'Q': (2, 2)}, fase=.5))]]
    D = []
    for i, (qy, py, rn, rc, rr, g, dy, ac) in enumerate([(4, 2, 14, 10, -14, 0, 0, 1), (12, 14, 8, 4, -20, 0, 0, 1), (30, 34, -2, -4, -10, 3, 0, 1), (52, 56, -10, -8, 4, 7, 2, .98), (74, 72, -6, -4, 0, 9, 4, .94), (90, 82, 2, 2, -8, 10, 5, .88), (98, 88, 8, 6, -14, 10, 5, .82), (100, 90, 5, 3, -12, 10, 5, .84), (100, 90, 6, 4, -13, 10, 5, .83), (100, 90, 6, 4, -13, 10, 5, .83)]):
        s_ = i / 9; D.append([(1, q(0, rot={'N': rn, 'C': rc, 'R0': rr, 'R1': rr * .6}, mov={'Q': (6, qy), 'P': (0, py - qy)}, pes={'te': (-26 * s_, -4 * s_, 0), 'td': (22 * s_, -10 * s_, 0), 'tf': (-14 * s_, 6 * s_, 0), 'tg': (-24 * s_, 8 * s_, 0)}, fase=i / 10, raiz=(g, 0, dy, ac)))])
    A['morrer'] = D; return A

def anima(a):
    k = a.k
    if a.lobo: return lobo(a)
    cfg = {'orc_batedor': dict(forca=.9, passada=24), 'orc_guerreiro': dict(peso=1.2, passada=24, giro01={'a0': 1, 'a1': 1, 'me': 1, 'md': 1}, giro12={'a0': -1, 'a1': -1}), 'orc_arqueiro': dict(forca=.7, passada=22, armaRot=.6),
           'orc_ogro': dict(peso=1.6, passada=22, armaRot=.7, solta=.3), 'orc_chefe': dict(peso=1.2, passada=24, armaRot=.8, giro12={'a0': -1, 'a1': -1}), 'gigante': dict(peso=1.8, passada=20), 'rei_orc': dict(peso=1.4, passada=20, armaRot=.9, giro12={'a0': -1, 'a1': -1, 'b1': -1})}[k]
    A = humanoide(a, **cfg); especiais(a, A); return A

def rende(a, seq): return [quadro([(w, a.p[n], c, ex) for w, (n, c, ex) in it]) for it in seq]
def fundo(q, cor=(104, 122, 88)):
    al = q[..., 3:] / 255; return (q[..., :3] + np.array(cor) * (1 - al)).clip(0, 255).astype(np.uint8)
def ver(k, quais=None, esc=.36, sai=None, corte=(110, 60, 860, 960)):
    a = Ator(k); A = anima(a); linhas = []
    for nome, seq in A.items():
        if quais and nome not in quais: continue
        fs = [cv2.resize(fundo(q)[corte[1]:corte[3], corte[0]:corte[2]], None, fx=esc, fy=esc, interpolation=cv2.INTER_AREA) for q in rende(a, seq)]; linhas += [np.concatenate(fs[i:i + 7], 1) for i in range(0, len(fs), 7)]
    w = max(l.shape[1] for l in linhas); o = np.concatenate([np.pad(l, ((0, 4), (0, w - l.shape[1]), (0, 0)), constant_values=40) for l in linhas]); Image.fromarray(o).save(sai or f'/tmp/{k}.png'); print(k, o.shape)

def monta(k):
    a = Ator(k); A = anima(a); s = SAI[k]; quad, ind, faixas = [], {}, {}
    for nome in ('parado', 'especial', 'andar', 'atacar', 'ferido', 'morrer'):
        fs = rende(a, A[nome]); ini = len(quad)
        for q in fs:
            p = cv2.resize(q, None, fx=s, fy=s, interpolation=cv2.INTER_AREA); al = p[..., 3] > 6; ys, xs = np.where(al); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
            quad.append((p[y0:y1, x0:x1], x0 - (MARGEM + 220) * s, y0 - (MARGEM + 608) * s))
        faixas[nome] = [ini, len(fs), ATAQUE if nome == 'atacar' else MORTE if nome == 'morrer' else MS[nome]]
    ordem = sorted(range(len(quad)), key=lambda i: -quad[i][0].shape[0]); L = 2048; x = y = alt = 0; pos = {}
    for i in ordem:
        h, w = quad[i][0].shape[:2]
        if x + w + 2 > L: x = 0; y += alt + 2; alt = 0
        pos[i] = (x, y); x += w + 2; alt = max(alt, h)
    folha = np.zeros((y + alt, L, 4), np.float32)
    for i, (q, *_) in enumerate(quad): X, Y = pos[i]; folha[Y:Y + q.shape[0], X:X + q.shape[1]] = q
    larg = max(pos[i][0] + quad[i][0].shape[1] for i in pos); folha = folha[:, :larg]
    al = folha[..., 3:]; rgb = np.where(al > .5, folha[..., :3] * 255 / np.maximum(al, .5), 0).clip(0, 255).astype(np.uint8); m = (al[..., 0] > 40).astype(np.uint8)
    borda = cv2.dilate(rgb * m[..., None], np.ones((5, 5))); rgb = np.where(m[..., None] > 0, rgb, borda)
    Image.fromarray(np.dstack([rgb, al[..., 0].clip(0, 255).astype(np.uint8)])).save(f'{AQUI}/frames/bicho_{k}.webp', quality=64, alpha_quality=70, method=6)
    ps = {'fera_lobo': 27, 'orc_batedor': 24, 'orc_guerreiro': 24, 'orc_arqueiro': 22, 'orc_ogro': 22, 'orc_chefe': 24, 'gigante': 20, 'rei_orc': 20}[k]
    return dict(escala=s, passo=round(4 * ps * s, 1), corpo=[round(392 * s), round(max(q[0].shape[0] for q in quad[:14]))], anima=faixas, quadros=[[*pos[i], q.shape[1], q.shape[0], round(ox), round(oy)] for i, (q, ox, oy) in enumerate(quad)])

def grava(f, k, r):
    import fcntl
    with open(f + '.trava', 'w') as tr:                   # vários processos montam ao mesmo tempo
        fcntl.flock(tr, fcntl.LOCK_EX); d = json.load(open(f)) if os.path.exists(f) else {}; d[k] = r
        json.dump(dict(sorted(d.items())), open(f, 'w'), separators=(',', ':'))
    if os.path.exists(f + '.trava'): os.remove(f + '.trava')

if __name__ == '__main__':
    if sys.argv[1:2] == ['ver']: ver(sys.argv[2], sys.argv[4:] or None, sai=sys.argv[3]); sys.exit()
    f = f'{AQUI}/criaturas.json'
    for k in sys.argv[1:] or list(B):
        r = monta(k); grava(f, k, r); print(k, len(r['quadros']), os.path.getsize(f'{AQUI}/frames/bicho_{k}.webp') // 1024, 'KB', Image.open(f'{AQUI}/frames/bicho_{k}.webp').size)
