# Personagens medievais originais — Coroas de Ferro
Cinco perfis: cidadão, camponesa, mercador, artesão e guarda. Cada prancha original possui 16 poses: 0–7 caminhada de frente em três quartos, 8–11 caminhada de costas, 12–15 repouso e gestos individuais. O sentido horizontal é espelhado pelo renderizador.
`frames/` contém os 80 PNG transparentes registrados. Cada célula de 192×192 preserva a escala de seu personagem e âncora dos pés (0,5; 0,9375). Os atlas PNG de 768×768 são as fontes de empacotamento; a distribuição utiliza cinco atlas WebP com alfa. `manifest.json` fornece retângulos, ação e pivô.
Para reproduzir o recorte e o registro: na raiz do projeto, `python compile-populacao.py` (Pillow, NumPy e SciPy); `node pack.cjs` para empacotar WebP. Nenhum desenho de jogo comercial foi extraído ou usado.

Desde a 0.70.0 o guarda desta coleção não entra no jogo: guardas e rondas usam a folha 3D de oito direções `uni_gua_*` (`assets/unidades/patio.py`). Os outros quatro papéis seguem iguais.
