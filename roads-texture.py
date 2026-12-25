#!/usr/bin/env python3
"""Recorta os módulos de terra batida de assets/estradas/Terra-Batida.png.
Rodar só quando a folha original mudar; os PNGs gerados ficam versionados."""
from PIL import Image
import numpy as np

pasta = 'assets/estradas/'
folha = np.array(Image.open(pasta + 'Terra-Batida.png').convert('RGBA')).astype(np.float32)

def limpar(p):
    """Remove halo, salpicos e sombra externa; harmoniza o tom com a pradaria."""
    a = np.clip((p[..., 3] - 110) / 120, 0, 1)
    rgb = p[..., :3]
    cinza = rgb @ np.array([.299, .587, .114], np.float32)
    rgb = cinza[..., None] + (rgb - cinza[..., None]) * .88
    return np.dstack([np.clip(rgb * np.array([.91, .92, .87]), 0, 255), a * 255])

def reta(x0, x1, y0, y1):
    """Peça horizontal sem as pontas, com largura normalizada em 96 px."""
    p = folha[y0:y1, x0:x1]
    linhas = np.where((p[..., 3] > 200).mean(1) > .08)[0]
    p = p[linhas[0]:linhas[-1] + 1]
    return limpar(np.array(Image.fromarray(p.astype(np.uint8)).resize((192, 96), Image.LANCZOS)).astype(np.float32))

def emendar(a, b, n):
    t = np.linspace(0, 1, n, dtype=np.float32)[None, :, None]
    return np.concatenate([a[:, :-n], a[:, -n:] * (1 - t) + b[:, :n] * t, b[:, n:]], 1)

a, b = reta(60, 246, 135, 228), reta(779, 965, 728, 822)
fita = emendar(emendar(a, b, 40), a[::-1], 40)
# fecha o ciclo: o fim se funde com o começo
n = 40
t = np.linspace(0, 1, n, dtype=np.float32)[None, :, None]
ciclo = fita[:, n:].copy()
ciclo[:, -n:] = fita[:, -n:] * (1 - t) + fita[:, :n] * t

def esfumar(p, ini, fim):
    y = np.abs(np.linspace(-1, 1, p.shape[0], dtype=np.float32))
    k = np.clip((fim - y) / (fim - ini), 0, 1)[:, None]
    q = p.copy()
    q[..., 3] *= k
    return q

def salvar(nome, p, tam):
    Image.fromarray(np.clip(p, 0, 255).astype(np.uint8)).resize(tam, Image.LANCZOS).save(pasta + nome)

salvar('Trilha.png', esfumar(ciclo, .74, 1.0), (384, 96))
salvar('Miolo.png', esfumar(ciclo, .28, .70), (384, 96))
# entroncamento: centro do cruzamento, com máscara radial orgânica
c = limpar(folha[576 - 44:576 + 44, 871 - 60:871 + 60])
h, w = c.shape[:2]
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
u, v = xx / (w - 1) * 2 - 1, yy / (h - 1) * 2 - 1
ang = np.arctan2(v, u)
r = np.hypot(u, v) * (1 + .07 * np.sin(ang * 5) + .05 * np.sin(ang * 9 + 1))
c[..., 3] *= np.clip((.98 - r) / .5, 0, 1)
salvar('Entroncamento.png', c, (120, 88))
