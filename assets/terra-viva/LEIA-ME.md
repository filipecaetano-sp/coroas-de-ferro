# Terra Viva — arte original de Coroas de Ferro 0.22.0

Materiais de paisagem criados para o jogo, sem copiar assets de terceiros:

- Pradaria.png — superfície de prado em vista aérea, 1254 × 1254.
- Agua.png — textura de água doce, 1254 × 1254.
- Cascalho.png — solo mineral e cascalho, 1254 × 1254.
- Ponte.png — ponte medieval de três arcos, perspectiva isométrica, fundo transparente.
- Margens.png — atlas RGBA com junco, pedras de margem, cascalho úmido e arbusto ribeirinho.

A rotina ground-pack.cjs realiza fechamento das costuras de textura, recortes, geração de versões reduzidas (mipmaps) e compressão WebP. A textura fina de grama usa uma escala fixa em coordenadas do mundo e uma segunda camada de detalhe em zoom próximo. A ponte substitui o asset lógico map_bridge. O código de renderização segue as coordenadas existentes do rio, curva visual e largura variável. Nenhum elemento decorativo altera a economia ou cria objetos selecionáveis.
