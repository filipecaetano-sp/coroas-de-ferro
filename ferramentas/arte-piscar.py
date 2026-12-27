"""Pálpebras fechadas de Sir Aldric, para o retrato piscar.

    python ferramentas/arte-piscar.py

Parte dos seis rostos prontos (assets/identidade/frames/aldric_*.webp), sem mexer neles: pinta a pálpebra com a pele do próprio
rosto, dobra e linha dos cílios, e grava só o recorte dos olhos de cada expressão, um embaixo do outro, em aldric_pisca.webp.
O jogo cola o recorte sobre o retrato por um instante (story-ui.js, aldricPisca)."""
import os
import numpy as np
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'identidade', 'frames')
ROSTOS = ['neutra', 'satisfeita', 'preocupada', 'determinada', 'solene', 'comemorativa']
X, Y, W, H = 250, 104, 148, 56                       # recorte no quadro de 512 px
# centro, meia largura, abertura para cima e para baixo, inclinação; e o quanto cada expressão desloca os olhos
OLHOS = [(287, 125, 26, 9, 7, .06), (372, 138, 17, 9.5, 7.5, .36)]
DESLOCA = {'neutra': 0, 'satisfeita': -1.8, 'preocupada': .5, 'determinada': -1.2, 'solene': 1.6, 'comemorativa': -2.6}
def suave(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def fechar(c, dy):
    """c: rosto RGB 512x512 em float. Devolve cor e cobertura da pálpebra."""
    yy, xx = np.mgrid[0:512, 0:512].astype(np.float32); cor, cob = c.copy(), np.zeros((512, 512), np.float32)
    for x, y, rx, ac, ab, inc in OLHOS:
        y += dy; u = (xx - x) / rx; eixo = y + (xx - x) * inc; arco = np.sqrt(np.clip(1 - u * u, 0, 1))
        cima, baixo = eixo - ac * arco, eixo + ab * arco
        v = (yy - cima) / np.maximum(baixo - cima, 1e-3)                    # 0 na dobra, 1 na linha dos cílios
        # Pele: a da maçã do rosto logo abaixo, escurecida em direção à sobrancelha e ao canto.
        ref = c[int(y + ab + 5):int(y + ab + 10), int(x - rx * .5):int(x + rx * .5)].reshape(-1, 3).mean(0)
        tom = .5 + .34 * suave(.1, .75, v) - .1 * suave(.8, 1.05, v) - .2 * np.abs(u) ** 2.5
        cilio = np.exp(-((yy - baixo + 1.4) / 1.5) ** 2) * suave(1.0, .55, np.abs(u)) * .62
        dobra = np.exp(-((v - .22) / .09) ** 2) * .1 * suave(1, .5, np.abs(u))
        pele = ref[None, None] * (tom * (1 - cilio) * (1 - dobra))[..., None]
        m = suave(-.5, 5, yy - cima) * suave(-1.8, 1.2, baixo + .8 - yy) * suave(1.02, .72, np.abs(u))
        cor = cor * (1 - m[..., None]) + pele * m[..., None]; cob = np.maximum(cob, m)
    return cor, cob
if __name__ == '__main__':
    folha = Image.new('RGBA', (W, H * len(ROSTOS)))
    for i, n in enumerate(ROSTOS):
        c = np.asarray(Image.open(f'{D}/aldric_{n}.webp').convert('RGBA'), np.float32)[..., :3]
        cor, cob = fechar(c, DESLOCA[n])
        im = Image.fromarray(np.dstack([np.clip(cor, 0, 255), cob * 255]).astype(np.uint8), 'RGBA')
        folha.paste(im.crop((X, Y, X + W, Y + H)), (0, H * i))
    arq = f'{D}/aldric_pisca.webp'; folha.save(arq, quality=86, method=6, alpha_quality=90, exact=True)
    print(arq, folha.size, os.path.getsize(arq) // 1024, 'KB')
