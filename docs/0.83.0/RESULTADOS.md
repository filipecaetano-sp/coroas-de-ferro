# Safra · medições

## Dias desde a criação até concluir o castelo

|Campanha|5|10|15|20|25|30|35|40|
|---|---:|---:|---:|---:|---:|---:|---:|---:|
|antes ativo|0.08|1.42|6.66|21.83|50.74|111.57|189.29|286.70|
|antes casual|2.07|6.69|16.93|44.16|82.36|173.23|273.81|379.42|
|depois ativo|0.28|5.40|18.46|47.56|91.66|165.32|272.74|450.72|
|depois casual|2.27|9.86|25.54|56.51|105.12|184.19|300.68|509.76|
|validacao ativo|1.14|7.96|21.50|53.86|103.86|187.43|306.59|488.35|
|validacao casual|7.11|16.13|33.83|67.85|121.46|211.05|340.53|562.09|

Antes e depois usam a semente 1 na versão anterior e no primeiro ajuste. Validação usa 23 com o ajuste final. Campanhas de 730 dias com rivais locais e sem pagamentos. Uma semente por combinação não estima a distribuição da população.

## Perfis no dia 90

|Perfil|Castelo|Poder|Tropas|Pesquisas|Dias com avanço|Ociosidade de obra (%)|Horas aceleradas|
|---|---:|---:|---:|---:|---:|---:|---:|
|casual|22|105620|4362|100|83|41|206.4|
|moderado|23|145040|5870|132|90|27|285.9|
|ativo|23|180040|7353|173|89|26|343|
|intensivo|23|211860|9053|189|89|17|407.1|
|economico|23|138600|3149|173|89|26|306.8|
|guerra|23|182320|7478|172|89|26|361.3|
|ocasional|23|182540|7449|165|90|29|462.7|
|frequente|25|198950|8866|147|89|22|947.5|
|atacado|23|180040|7353|173|89|26|345|
|retorno|21|136010|5865|128|63|48|232.1|

Semente 71. Rivais sem turnos autônomos salvo no cenário de guerra, que precisou dos turnos para gerar defensores. Houve 29 incursões nessa execução. Retorno pausa do dia 30 ao 59. Atacado perde 25% dos soldados presentes a cada sétimo dia elegível. O dano passa pelo hospital. As compras são simulações. Avanço conta dias distintos de conclusão de obra, pesquisa ou forja. Ociosidade é a fração das filas de obras sem trabalho.

## Como ler os anexos

- Edifícios, pesquisas e caminho usam segundos ou horas indicados no cabeçalho. Custos por nível, sem somar níveis anteriores. Caminho conta uma unidade por requisito, sem assumir que todas as filas rodam juntas.
- Militar usa 100 soldados por linha, cidade sintética maximizada e demais estudos zerados. Pacotes mostram a soma de preços individuais dos itens em moedas e horas segundo o catálogo, sem cobrar dinheiro.
- Perdas reúne 2.560 semanas sintéticas com posições de partida fixas por faixa, sem mapa. São 20 amostras por combinação de castelo, visitas e percentual de baixas. Colunas de feridos, mortos, fila e dias são medianas. Dias equivalentes dividem custo ponderado de cura e reposição por retirada média diária ponderada. A fila é um piso com escolas separadas. Não são previsões de vitória ou de prazo garantido.
- Movimentos soma deltas lançados no caixa, sem recontar estoques como emissão. Coleta é retirada dos lotes. Retorno pode misturar saques, pontos e expedições. Manutenção e produção ainda no lote ficam fora do livro de caixa.
