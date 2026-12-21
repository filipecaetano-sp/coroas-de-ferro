# Assets originais de estradas — Coroas de Ferro 0.23.0

- Pavimento.png: material de pedra antiga com juntas e desgaste.
- Acessorios.png: prancha RGBA original de sinalização, marco de pedra, mureta e carroça.
- redes.json: malha preparada por roads-plan.cjs, incluindo classes, pontos de curvas, elementos decorativos e estado das 86 cabeceiras duplas.

O build transforma o material em WebP 512 e 192 (mip) e recorta os quatro acessórios em WebP RGBA de até 256 px. As estradas de terra e trilhas reutilizam o cascalho original da atualização Terra Viva; não duplicam texturas. As curvas, junções e acessos são geometrias pré-calculadas, não sprites repetidos.

As posições e o tipo de cada rua são fixados para todo o reino durante o build. A malha visual não altera a lógica das marchas ou as coordenadas das pontes.
