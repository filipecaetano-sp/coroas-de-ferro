# Coroas de Ferro 0.22.0 — Terra Viva

20/12/2026 · Android versionCode 23. Atualização direta da 0.21.0.

## Revisão visual
- Pradaria original de alta definição em perspectiva aérea, com folhas em escala coerente, verde mais natural e variação de terreno. Textura corrigida para continuidade nas bordas, aplicada com período mundial fixo de 640 unidades; detalhe adicional de período fixo em zoom aproximado. Mip de 384 px para visualização distante.
- Rio original com água natural azul-esverdeada, material de textura própria, largura variável, meandros e margens de cascalho. Retiradas as faixas internas de cor artificial da versão anterior.
- Ponte de pedra original de três arcos, com alvenaria detalhada, parapeitos e piso empedrado. Recorte com transparência, WebP de até 768 px. Preserva as coordenadas de travessia, orientação compatível com a estrada.
- Estradas com terra e cascalho ilustrados, largura discretamente variável, contorno irregular e interrupção do piso na água sob a ponte.
- Quatro novos recortes de margem: junco, pedras com musgo, leito de cascalho e arbusto ribeirinho. Distribuição determinística; sem interações falsas. Novas decorações evitam as cabeceiras das pontes.
- Planejamento de 4.411 elementos naturais que evita sobreposição com o canal. Ajuste visual de recursos à margem quando necessário, sem mudar sua classificação, posição lógica, custo, seleção ou rota. Foram preservadas as 262.144 classificações de células, bem como o sistema de capital, escudo, progresso e economia.
- Pequenos anéis de propriedade permanecem, mas o preenchimento opaco circular debaixo de fortes e acampamentos foi removido em favor de tinta transparente.

## Otimização
Cinco imagens-fonte novas, três materiais principais, três mipmaps, ponte e quatro decorações ribeirinhas; 11 recursos finais WebP (380 imagens empacotadas no jogo). Texturas preparadas offline. Contornos desenhados em regiões agrupadas e texturas em coordenadas do mundo. As superfícies de cache estático existentes permanecem limitadas a aproximadamente 3,6 milhões de pixels; as decorações são reconstruídas apenas na regeneração da cena. Movimentos da água são limitados a pequenos reflexos e respeitam o modo gráfico.

Teste local Canvas, viewport 412 × 915, sem dispositivo Android: na região do rio, reconstrução direta média da cena 0.21 foi 25,96 ms e da 0.22 foi 34,82 ms nas amostras medidas. A arte adicional custa mais em reconstruções. O cache 0.22 manteve 24 deslocamentos de câmera sem reconstrução (0,29 ms médios de trabalho medido no laboratório), 18 mudanças de zoom com uma reconstrução (3,74 ms médios) e 18 deslocamentos na capital sem reconstrução (0,27 ms médios). Estes resultados não correspondem a FPS medido em um celular, nem são comparação de desempenho do cache da 0.21.

## Validação
- 15 suítes de motor, 12 suítes de interface/geografia/arte e duas suítes HTTP/SQLite aprovadas.
- Teste do cache real: seleção reprojetada, 262.144 células, limites de memória, zoom estratégico/tático, bordas da câmera e invalidação de estado.
- Validação de 11 materiais e sprites decodificados, continuidade das texturas, transparência, 4.088 seções do rio, pontes, continuidade das estradas e deslocamento visual.
- Seis regiões renderizadas pelo motor real em Canvas: Mapa-Rio-022, Mapa-Vale-022, Mapa-Detalhe-022, Mapa-Montanhas-022, Mapa-Capital-022, Mapa-Reino-022. As imagens são prévias do mapa, sem HUD Android; não são capturas de um aparelho.
- Migração do APK real anterior preservou campanhas, recursos, construções, tropas, inventário e estoque.
- Verificada assinatura APK v2 original, manifesto, identidade do DEX, conteúdo HTML interno byte a byte. Mesmo pacote e assinatura.
- Não foi realizado teste de FPS, touch ou instalação em Android físico. Não é necessário desinstalar a versão anterior; instale por cima. O navegador Chromium do ambiente não estava disponível, por isso a renderização foi testada com Canvas nativo em laboratório.
