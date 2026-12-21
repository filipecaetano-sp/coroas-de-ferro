# Coroas de Ferro — arquitetura evolutiva
Coleção original de 10 pranchas PNG RGBA. Cada etapa visual representa dois níveis de construção. Um edifício muda sua arquitetura ao atingir os níveis 3, 5, 7, 9, 11, 13, 15, 17 e 19; níveis pares mantêm a arquitetura da etapa e podem melhorar estatísticas. O nível é o próprio, não o do castelo.

| Era | Níveis | Materiais e acabamento |
|---|---|---|
| 1 | 1–2 | Madeira crua, telha de madeira, paliçada |
| 2 | 3–4 | Madeira robusta, fundações de pedra |
| 3 | 5–6 | Base de pedra, estrutura enxaimel |
| 4 | 7–8 | Vila de pedra e madeira, argamassa e aberturas |
| 5 | 9–10 | Burgo, pedra trabalhada e telhas escuras |
| 6 | 11–12 | Burgo fortificado, portas reforçadas, defesas mais fortes |
| 7 | 13–14 | Condado próspero, janelas e acabamentos talhados |
| 8 | 15–16 | Cidade nobre, alvenaria refinada e brasões |
| 9 | 17–18 | Cidadela real, pedra clara, arcos e ferragens |
| 10 | 19–20 | Capital imperial, torres e acabamento monumental |

## Ordem das construções (5 colunas × 4 linhas)
1. Castelo, serraria, quartel, hospital, depósito.
2. Fazenda, pedreira, mina, academia, campo de tiro.
3. Estábulo, oficina, muralha, torre de vigia, embaixada.
4. Praça de reunião, mercado, ferraria, taverna, capela.

As primeiras 16 são construções do jogo. As últimas 4 foram planejadas para usos comerciais e civis; mercado, ferraria e taverna já têm utilidade visual em telas anteriores, mas não são lotes construtíveis na campanha pioneira. Capela é futura.

## Recorte e integração
Cada JSON descreve posições x/y/largura/altura no PNG correspondente. Os 20 recortes têm pelo menos 40 pixels de margem transparente entre células do atlas recomposto; não foram desenhados textos nem linhas sobre as artes. Âncora padrão inferior central [0.5,1]. IDs estáveis: era01_castelo, era02_hospital, etc. Fórmula: era = min(10,max(1,ceil(nível/2))). Sprite selecionado por nível individual.

A coleção cobre 200 ilustrações distintas e 400 combinações de nível/edifício (dois níveis por ilustração). Em 0.8.0 os níveis jogáveis continuam 1–5 conforme o balanceamento existente; o empacotador carrega somente 3 eras para poupar memória. Níveis 6–20 e os 4 lotes futuros estão preparados graficamente, não foram liberados sem custos/requisitos/produção equilibrados. As pranchas possuem resolução original dos sprites, sem ampliação artificial.

Pesquisa contextual: https://clashofkingswiki.weebly.com/main-castle.html (progressão do castelo como requisito dos demais edifícios). A arquitetura, artes e regra de dois níveis são próprias do Coroas de Ferro.
