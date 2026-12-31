# Moedas, fundos, tempo e taxas · A22.05

## Como conferir

`posicaoValores(cidades,casas)` separa a Moeda Real disponível, a dívida, o mérito individual e os quatro recursos de cada fundo. Para o reino, passe cada cidade presente e cada aliança uma vez. Para uma conta, use uma única cidade e uma lista vazia de alianças. A dívida é positiva quando há obrigação. Saldo líquido da carteira é saldo menos dívida. O caixa de materiais, as licenças cosméticas, a experiência e os pontos VIP não são conversíveis em Moeda Real.

Os lançamentos de carteira continuam no livro original, com ordem, comprovante, saldo e fechamento. A conciliação nova agrega só valores por tipo e sentido. Um estorno sem cobertura gera um passivo. A entrada seguinte paga a dívida até o limite do crédito e registra as duas baixas. Não somar quitação à venda. A exclusão da conta dá baixa em seus saldos.

O mérito é a moeda de contribuição individual. Só entra o crédito que efetivamente coube no teto. O limite de 5.000, o período de compras e as regras de participação continuam os mesmos. A loja debita mérito e entrega itens. Pontos de evolução coletiva, atividade e limite de compras não são dinheiro disponível. A doação retira materiais do jogador e põe o mesmo vetor no fundo. Pesquisa, torre e reparo são despesas coletivas. A dissolução baixa o restante, sem repartir ou duplicar recursos. O mérito acompanha o membro na saída normal.

## Conversões

A taxa do mercado tem resolução de um milésimo, o menor passo da tabela vigente. Primeiro se multiplica a quantidade pela cotação de origem. A troca usa os pesos 1, 1, 6 e 12. Cada componente de caravana usa peso 1 na origem e no destino. Para bruto B, taxa inteira T e peso de destino P, a quantidade recebida é o piso de B × (1000 − T) / (1000 × P). A decomposição exata, em milésimos da unidade de origem equivalente, é

```text
bruto      = 1000 × B
taxa       = B × T
entregue   = 1000 × P × quantidade recebida
resto      = bruto − taxa − entregue
0 ≤ resto < 1000 × P
```

A taxa e a fração não entregável são sumidouros. Para uma caravana já lançada, a taxa total em unidades inteiras continua no [livro de marcha](MARCHAS.md). É uma segunda representação, nunca um débito adicional. A mudança não recalcula caravanas em trânsito. Os novos envios e trocas usam a mesma conta no motor local e no servidor. O painel mostra até uma casa decimal do percentual.

As trocas da caça e a fusão de materiais permanecem débitos e créditos no [livro de itens](ITENS.md), com quantidade e item de cada lado. Aceleração de prazo consome unidades de uma pilha. Para um item fixo, nominal é a quantidade vezes a duração em milissegundos. O uso efetivo é limitado ao prazo restante. Para o selo de marcha, o corte de 25% é arredondado para cima em cada uso sucessivo sobre o restante. O nominal é o corte calculado sobre aquela viagem, sem atribuir segundos à pilha fechada. Não somar esse corte ao valor de aceleradores fixos em estoque.

## Dados e operação

O quinto observador de watchFlows recebe a cidade, conta, evento e quatro inteiros. O fundo é do reino, representado pelo objeto raiz mesmo quando a posição 0 está fora do mapa. O escritor grava o prefixo `@valor/` na mesma transação. O endpoint administrativo separa `saldos`, `valores` e `escalaMercado`. A leitura de valores dá nomes às posições da tabela genérica.

| Conta | Evento | Campos na ordem de armazenamento |
| --- | --- | --- |
| carteira, divida, merito | origem ou destino | quantidade assinada, três zeros |
| fundo | doacao, estudo, torre, reparo ou dissolucao | madeira, comida, pedra e ferro com sinal |
| tempo | item e tipo de fila | unidades, nominalMs, efetivoMs e excessoMs |
| troca | índices de origem e destino | bruto, entregue, taxa e resto |
| envio | índice do recurso | bruto, entregue, taxa e resto |

As séries diárias agregam o reino, sem nomes ou pedidos. O simulador individual acompanha a carteira e o mérito do jogador, os fundos de todas as casas e as próprias conversões. Use ferramentas/conferir-valores.cjs conforme [evidência](../evidencias/economia/A22.05.md). Em atualização ou reversão preserve os recibos, partidas e colunas. Não recalcule operações anteriores. Para extrair caixa use `causa like '@fonte/organica/%' and causa not like '@fonte/organica/@%'` e retenha o filtro em qualquer painel anterior. Não há migração destrutiva.
