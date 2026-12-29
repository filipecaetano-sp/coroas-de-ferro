#!/usr/bin/env python3
"""Afina a faixa de todas as molduras de retrato, sem redesenhar nenhuma.
Uso: python3 ferramentas/molduras-finas.py   (depois de refazer a arte de uma moldura; bash build.sh em seguida)
A faixa entre 7% e 17,5% da borda encolhe para 70%, igual nos dois eixos: cantos, pedras e gravuras continuam os mesmos, só mais delgados.
O que passa para fora da moldura (coroas, asas, espinhos) não muda. Cada arquivo leva a marca `fina` e nunca é afinado duas vezes.
A mesma conta está em `molduraFina` (prestigio.js), que diz ao brilho onde ficaram as pedras."""
import glob, os
from PIL import Image
import numpy as np
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FORA, DENTRO, FATOR, MARCA = .07, .175, .70, b'fina'
FIM = FORA + (DENTRO - FORA) * FATOR

def origem(n):
    """De que ponto da arte original vem cada coluna (ou linha) da arte nova."""
    p = (np.arange(n) + .5) / n
    return np.interp(p, [0, FORA, FIM, 1 - FIM, 1 - FORA, 1], [0, FORA, DENTRO, 1 - DENTRO, 1 - FORA, 1]) * n - .5

def eixo(a, k):
    """Reamostra um eixo pela média da área coberta: afinar não serrilha."""
    n = a.shape[k]; b = np.moveaxis(a, k, 0); passos = 4
    lim = (np.arange(n * passos) + .5) / passos - .5
    pos = np.clip(np.interp(lim, np.arange(n), origem(n)), 0, n - 1)
    i = np.floor(pos).astype(int); j = np.minimum(i + 1, n - 1); f = (pos - i).reshape((-1,) + (1,) * (b.ndim - 1))
    r = b[i] * (1 - f) + b[j] * f
    return np.moveaxis(r.reshape((n, passos) + b.shape[1:]).mean(1), 0, k)

feitas = 0
for f in sorted(glob.glob(os.path.join(RAIZ, 'assets/identidade/frames/moldura_*.webp')) + glob.glob(os.path.join(RAIZ, 'assets/loja/frames/moldura_*.webp'))):
    im = Image.open(f)
    if MARCA in im.info.get('xmp', b''): continue
    a = np.array(im.convert('RGBA')).astype(float); a[..., :3] *= a[..., 3:] / 255
    a = eixo(eixo(a, 0), 1); t = a[..., 3:]; a[..., :3] = np.where(t > 0, a[..., :3] * 255 / np.maximum(t, 1e-6), 0)
    Image.fromarray(np.clip(np.round(a), 0, 255).astype('uint8')).save(f, 'WEBP', quality=92, method=6, xmp=b'<x:xmpmeta xmlns:x="adobe:ns:meta/">' + MARCA + b'</x:xmpmeta>')
    feitas += 1
print(feitas, 'molduras afinadas')
