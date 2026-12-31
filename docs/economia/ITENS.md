# Itens, direito a resgate e reserva · A22.04

## Saldos independentes

O motor fornece `posicaoItens(cidades)`. Compare a posição de abertura mais os movimentos assinados com a posição final, **por conta e por identificador de item**. A pilha speed30 fica em boost no save e aparece uma única vez em mochila. Um acelerador fechado é uma unidade do item. A conversão para horas e a efetividade do uso pertencem à análise de tempo.

| Conta | Unidade | Regra |
| --- | --- | --- |
| correio | item em anexo pendente | Postagem aumenta o direito. Resgate ou cancelamento do anexo em estorno reduz esse direito |
| mochila | item disponível | Resgate transfere do correio. Entrada, saída, uso e estorno alteram a quantidade efetiva |
| reserva | madeira, comida, pedra e ferro | Parcela pendente acima do teto técnico do caixa. Retirada transfere só o que cabe |
| caixa | recursos disponíveis | Conversão de pacote ou carregamento pelo valor aceito no instante do uso |

O estoque de produção e a reserva de jazida têm livros próprios. A proteção contra saque é parte do caixa. O espaço local limita as aberturas voluntárias antes do débito do item. A reserva técnica em pending é diferente desse espaço.

Exemplo com o baú supplies. Uma unidade sai em abrir, três pilhas entram em conteudo. A madeira só entra no caixa quando wood100 é convertido. A previsão de valor da mochila e o valor nominal de baús não se somam ao caixa. Recolher duas unidades de wood100 produz 200, mesmo se o recibo for pedido novamente. Um carregamento depende da produção básica no uso e da cota diária.

A entrega de ensaio divide o pacote entre a mochila e uma única carta por operação quando necessário. O comprovante fica na carteira. A carta usa a sequência local da carteira, sem expor o pedido. Ao estornar, cancelar o anexo ainda pendente e descontar da mochila apenas a parte efetivamente transferida. Se o anexo já foi retirado, todo o lote passou pela mochila. Aplicar a regra existente para faltas. Os 120 recibos detalhados mais recentes permanecem na carteira. Uma chave de pedido arquivado bloqueia nova entrega após sair da janela. O servidor de ensaio mantém também os próprios pedidos. Cobrança real continua desligada.

## Persistência e leitura

- O quarto observador de watchFlows recebe cidade, conta, evento, item e quantidade assinada. Para reserva o item é nulo e a quantidade é um vetor. Durante a decisão os lançamentos ainda são candidatos. O escritor descarta os de ordens recusadas e grava os aceitos junto com o recibo e as entidades. Em um reino novo, a fundação provisória é descartada antes do primeiro saldo.
- Em jogo.fluxos as chaves `@item/conta/evento/id` usam só a primeira posição do vetor do lote para a quantidade. O leitor administrativo expõe essa posição como `itens[].quantidade` em texto decimal. A chave `@reserva/evento` usa todas as posições e sai em `reservas`. O retrato `acervo` é agregado das cidades presentes. Somatórios de reserva superiores ao inteiro seguro saem em texto decimal. Filtre `causa like '@fonte/organica/%' and causa not like '@fonte/organica/@%'` para extrair apenas caixa.
- Lançamentos agrupados por dia UTC e causa não permitem inferir a ordem individual. Para reconstituir uma trajetória de ensaio use os saldos de abertura e os movimentos do simulador, conforme [provas](../evidencias/economia/A22.04.md). A separação por origem administrativa e IA segue em A22.07.
- A atualização conserva o formato dos saves. As propriedades anexo e as chaves arquivadas são opcionais. Antes da atualização não havia discriminação da parte truncada em recibos de ensaio. Não reconstruir créditos retroativos. A proteção contra reenvio de recibos antigos já descartados depende do registro do servidor.
- Para reverter, preservar partidas, banco e recibos. Manter os filtros do painel, a proteção de repetição e o tratamento de anexos no estorno. Caso contrário suspender as operações de pacotes no ensaio até restaurar o leitor compatível. Nunca reaplicar o histórico como se fosse uma lista de entregas.
