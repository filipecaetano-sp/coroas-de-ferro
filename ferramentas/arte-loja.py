"""Converte os renders da Loja Real, dos cosméticos e dos ícones da busca para os quadros do jogo.
Uso, na raiz do projeto:
  1. python assets/loja/modelo.py RENDERS [filtro,filtro]     (Blender: pip install bpy shapely)
  2. python ferramentas/arte-loja.py RENDERS                  (grava assets/loja/frames, que pack.cjs copia)
O nome do arquivo decide o tamanho. Ícone é recortado no conteúdo; moldura e praça guardam o quadro inteiro, porque o
encaixe do retrato e o pé no chão dependem dele."""
import sys, os, glob
from PIL import Image
D = 'assets/loja/frames'
# prefixo → (lado, recorta no conteúdo, qualidade)
REGRAS = [('moldura_', 384, False, 86), ('pacote_', 384, True, 86), ('item_bauTesouro', 256, True, 86), ('item_', 224, True, 84), ('busca_', 160, True, 86), ('moeda_real_p', 128, True, 88), ('moeda_', 320, True, 88),
          ('simbolo_', 256, False, 84), ('portrait_', 384, False, 86), ('praca_', 320, False, 86), ('oferta_', 320, True, 85), ('loja_', 320, True, 85), ('', 224, True, 84)]
def grava(src):
    n = os.path.basename(src)[:-4]; im = Image.open(src).convert('RGBA')
    if n.startswith('fundo_'): im.convert('RGB').resize((800, 450), Image.LANCZOS).save(f'{D}/{n}.webp', quality=82, method=6); return
    _, lado, corta, q = next(r for r in REGRAS if n.startswith(r[0]))
    if corta:
        a = im.getchannel('A').point(lambda v: 255 if v > 8 else 0); x0, y0, x1, y1 = a.getbbox(); k = int(max(x1 - x0, y1 - y0) * 1.04) + 1
        t = Image.new('RGBA', (k, k)); t.paste(im.crop((x0, y0, x1, y1)), ((k - (x1 - x0)) // 2, (k - (y1 - y0)) // 2)); im = t
    im.resize((lado, lado), Image.LANCZOS).save(f'{D}/{n}.webp', quality=q, method=6, alpha_quality=90)
if __name__ == '__main__':
    os.makedirs(D, exist_ok=True); l = sorted(glob.glob(sys.argv[1] + '/*.png'))
    for f in l: grava(f)
    print(len(l), 'quadros,', sum(os.path.getsize(f) for f in glob.glob(D + '/*.webp')) // 1024, 'KB')
