# Moeda Real, Loja Real e pagamentos (0.71.0)

## Cofres da Coroa

O catálogo 2 acrescenta três ofertas com Moedas Reais da carteira, acessíveis pelo baú da cidade, pelo próprio perfil e pela Loja Real. Cada uma tem limite de uma aquisição por período fixo de 30 dias do motor. A data local de renovação parte do relógio do jogo. Os três cofres somam 19 horas e compartilham as cotas dos aceleradores, de 20 h por semana e 60 h por período de 30 dias. Compras avulsas podem reduzir a disponibilidade.

A semana reinicia na segunda-feira às 00h UTC. Os ciclos de 30 dias são contados desde a época Unix. Se ambos os limites impedirem a compra, a vitrine informa quando o último deles libera a oferta, em horário local. Falta de espaço no inventário exige liberar espaço.

As ofertas of_obra, of_campanha e of_mudanca passam a consumir também as cotas de carregamentos, vigor e proteção dos itens incluídos. A correção vale para novas compras, sem descontos retroativos.

| Cofre | Conteúdo em horas | Avulsos | Preço final |
|---|---|---:|---:|
| Vigília da Torre | Construção 1, cura 1 | 23 | 21 |
| Legado do Chanceler | Construção 2, pesquisa 2, universal 1 | 78 | 66 |
| Tesouro do Soberano | Universal 8, treino 2, cura 2 | 175 | 140 |

A vitrine informa a economia inteira após arredondamento pelo motor. O fluxo usa lojaProduto, confirmação, comando loja e recibo existentes. Os seis pacotes em reais continuam separados e a cobrança real permanece desativada. Não é preciso migrar a carteira.

## Entrega de ensaio com pilha cheia

O excedente fica no correio. O recibo identifica a carta para o estorno. A carteira mantém uma chave para impedir repetição após compactar o histórico. Ver [procedimento](economia/ITENS.md). Vendas reais continuam fechadas.

## Atualização 0.72.0

A tela monta atalhos com os IDs reais em LOJA_PRODUTOS. O fluxo de compra continua em lojaProduto e lojaComprar. Sem avulso, a interface orienta a consultar as recompensas. A origem fica na pilha até a confirmação. A compra concluída fecha o painel e mantém o cartão da marcha selecionada. O inventário e a loja resolvem o mesmo identificador de arte do item.

As novas pinturas em assets/loja/frames foram geradas para o projeto e empacotadas em WebP. A regeneração pelo antigo script de arte da loja pode sobrescrever as pinturas. Preserve os WebP versionados.

**Situação: nenhuma cobrança real existe nem pode ser ligada.** No aparelho, os pacotes aparecem com conteúdo e preço previsto, com o aviso "Vendas ainda não abertas", sem botão de compra. No servidor local há um
ambiente de **ensaio** que percorre pedido, pagamento, confirmação e entrega, com a palavra "ensaio" em cada tela. Pedir o modo de produção faz o servidor recusar a partida.

## Peças
| Etapa | Onde | O que faz |
|---|---|---|
| Catálogo | `loja-catalogo.ts` | Moeda, 6 pacotes, produtos, preços, cotas e ganhos gratuitos. Só dados |
| Carteira e compras | `loja.ts` | Livro-razão, limites, compra com Moedas Reais, resgates, entrega e estorno de pacote. Regras puras |
| Transações em dinheiro | `lab/pagamentos.cjs` | Pedido, comprovante assinado, confirmação, entrega, reembolso, conciliação. Só no servidor |
| Inventário | `inventory.ts`, `perfil.ts` | Itens na mochila; aparências em `perfil.desbloqueios` |
| Telas | `loja-ui.js`, `visuais.js` | Loja, carteira, guarda-roupa, prévias e aparência em cena |
| Administração | `admin-ui.js`, aba "Loja" | Pedidos, livro, eventos, conciliação, reembolso, ajuste registrado de moedas |

## Moeda Real
- Não se produz, não se transfere e não se troca por recurso nem por outra moeda. Só entra por feito único, evento com teto, pacote ou ajuste do administrador (registrado).
- **Livro-razão:** cada movimento guarda número único, instante, quantidade, tipo, origem, destino e saldo resultante. O saldo tem de ser a soma do livro; partida em que a conta não fecha é recusada, e o reparo nunca cria moeda.
- Livro com 200 lançamentos no save; os antigos viram um saldo de abertura. No servidor, uma tabela só de acréscimo guarda todos.
- **Ambientes:** `local`, `ensaio` e `producao`. Crédito de um ambiente é recusado em outro, e carteira que já movimentou moeda de teste não vira carteira de produção.
- **Relógio:** resgate único não depende da hora; cotas usam o período do jogo e não voltam quando a hora recua; moedas de evento param em 600 na vida de uma partida local, porque ali o relógio é do aparelho.
  Numa partida só do aparelho, quem altera o próprio arquivo altera o próprio saldo: por isso esse saldo não vale para produção.

## Ganhos gratuitos
- 17 feitos únicos (castelo 10 a 40, chefes, capital, estudos, caçadas, batalhas, defesas e colheita): 1.270 moedas ao todo.
- Eventos: Queda do Rei das Cinzas (15) e Vitória na disputa da capital (40), até duas vezes a cada 30 dias cada um.
- Cesta do intendente, semanal e sem moeda: 1 carregamento de 1 h, seis acelerações de 15 min e 1 tônico de 10.
- 10 molduras de mérito, que não se compram.

## Pacotes
Preços em reais são referência. As cotas abaixo limitam a compra a cada 30 dias; o castelo mínimo evita venda a quem acabou de chegar.

| Pacote | Preço | Moedas | Conteúdo | Exclusivo | Limite | Castelo |
|---|---|---|---|---|---|---|
| Madeira | R$ 2,60 | 100 | 1 × Aceleração · 1 h; 1 × Aceleração de construção · 1 h; 2 × Carregamento real · 1 h | nenhum | 4 | 3 |
| Ferro | R$ 7,90 | 320 | 2 × Aceleração · 1 h; 2 × Aceleração de construção · 1 h; 2 × Aceleração de treinamento · 1 h; 2 × Aceleração de cura · 1 h; 1 × Carregamento real · 4 h; 2 × Tônico do caçador · 25 | nenhum | 3 | 5 |
| Bronze | R$ 14,90 | 650 | 1 × Baú do tesouro real; 4 × Aceleração · 1 h; 3 × Aceleração de construção · 1 h; 3 × Aceleração de pesquisa · 1 h; 3 × Aceleração de treinamento · 1 h; 3 × Aceleração de cura · 1 h; 1 × Elixir de vigor · 50; 1 × Teleporte de aliança | Título em bronze | 2 | 8 |
| Prata | R$ 29,90 | 1.400 | 2 × Baú do tesouro real; 8 × Aceleração · 1 h; 6 × Aceleração de construção · 1 h; 6 × Aceleração de pesquisa · 1 h; 5 × Aceleração de treinamento · 1 h; 5 × Aceleração de cura · 1 h; 1 × Carregamento real · 12 h; 2 × Elixir de vigor · 50; 1 × Escudo da Paz · 8 h; 1 × Teleporte de aliança | Luar sobre o castelo | 2 | 10 |
| Ouro | R$ 59,90 | 3.000 | 4 × Baú do tesouro real; 2 × Aceleração · 8 h; 4 × Aceleração · 1 h; 8 × Aceleração de construção · 1 h; 8 × Aceleração de pesquisa · 1 h; 6 × Aceleração de treinamento · 1 h; 6 × Aceleração de cura · 1 h; 2 × Carregamento real · 12 h; 2 × Fôlego do campeão · 100; 1 × Escudo da Paz · 24 h; 1 × Teleporte dirigido | Estandarte real | 1 | 12 |
| Diamante | R$ 119,90 | 6.400 | 8 × Baú do tesouro real; 4 × Aceleração · 8 h; 8 × Aceleração · 1 h; 14 × Aceleração de construção · 1 h; 14 × Aceleração de pesquisa · 1 h; 10 × Aceleração de treinamento · 1 h; 10 × Aceleração de cura · 1 h; 5 × Carregamento real · 12 h; 4 × Fôlego do campeão · 100; 2 × Escudo da Paz · 24 h; 2 × Teleporte dirigido | Rosto do sol e Fogo de diamante | 1 | 15 |

- Quem já tem a aparência exclusiva recebe um Baú do tesouro real no lugar, declarado na tela antes da compra.
- Comprar todo o limite custa R$ 303,50 a cada 30 dias. O pacote maior rende até 39% mais moedas por real do que o menor.
- **Aceleração nos pacotes:** 296 h por 30 dias comprando tudo, já com os baús. Eram 414 h na primeira versão; Prata, Ouro e Diamante foram reduzidos porque o perfil casual passava de 25% de vantagem (`BALANCEAMENTO.md`).
- Quem já tem moedas para todas as aparências que faltam é avisado, antes de comprar, de que mais moedas ficariam paradas.

## Produtos por Moedas Reais
| Produto | Moedas | Limite por semana |
|---|---|---|
| Aceleração · 1 h | 18 | 10 |
| Aceleração · 8 h | 135 | 2 |
| Aceleração de construção · 1 h | 15 | 10 |
| Aceleração de pesquisa · 1 h | 15 | 10 |
| Aceleração de treinamento · 1 h | 12 | 10 |
| Aceleração de cura · 1 h | 8 | 10 |
| Aceleração de marcha · 25% | 12 | 10 |
| Carregamento real · 1 h | 10 | 10 |
| Carregamento real · 4 h | 38 | 6 |
| Carregamento real · 12 h | 108 | 3 |
| Tônico do caçador · 25 | 18 | 6 |
| Elixir de vigor · 50 | 34 | 4 |
| Fôlego do campeão · 100 | 64 | 2 |
| Bênção da Colheita · 8 h | 30 | 3 |
| Teleporte aleatório | 40 | 2 |
| Teleporte de aliança | 80 | 2 |
| Teleporte dirigido | 180 | 1 |
| Escudo da Paz · 8 h | 40 | 4 |
| Escudo da Paz · 24 h | 105 | 2 |
| Kit de reparo | 6 | 20 |
| Canteiro completo | 83 (15% menos que os avulsos) | 2 |
| Mesa dos sábios | 77 (15% menos que os avulsos) | 2 |
| Mochila de campanha | 92 (15% menos que os avulsos) | 2 |
| Mudança segura | 194 (12% menos que os avulsos) | 1 |
| Conjunto do cavaleiro | 464 (20% menos que os avulsos) | única |

- **Ofertas** ficam sempre abertas, sem contagem regressiva. O desconto sai, na hora, da soma dos avulsos: não há preço "de" inventado. O conjunto cobra só as peças que faltam.
- **Cotas somadas** entre avulsos e ofertas: 20 h de aceleração por semana e 60 h por mês; 36 h de carregamento, 300 de vigor e 48 h de proteção por semana.
- **Não se vende:** tropa, poder de combate, nível de castelo ou de estudo, pontos VIP, moeda por moeda e caixa com conteúdo sorteado. `loja-test.js` barra a entrada de qualquer um deles no catálogo.

## Aparências
| Molduras à venda | Quantidade | Preços |
|---|---|---|
| Comuns | 12 | Carvalho antigo 30, Freixo claro 30, Paliçada 45, Ferro rebitado 40, Bronze antigo 55, Estanho polido 35, Cobre martelado 45, Couro de sela 50, Cordame 40, Pedra de cantaria 60, Olaria do vale 50, Colheita trançada 80 |
| Raras | 10 | Prata nobre 140, Cavaleiro 180, Fortaleza 160, Floresta 120, Inverno 150, Mercador 170, Explorador 130, Guardião 160, Galhada 110, Vinhedo 100 |
| Épicas | 8 | Esmeraldas 340, Rubis 360, Safiras 350, Glória militar 420, Trigal dourado 300, Asas do falcão 400, Vitral 280, Maré 320 |
| Lendárias | 6 | Chamas 900, Gelo eterno 850, Obsidiana 800, Tempestade 1000, Dragão 1200, Ouro imperial 700 |
| Imperiais | 4 | Coroa Real 2400, Diamantes 2800, Sol da Coroa de Ferro 2000, Eclipse 1600 |

| Outras aparências | Preços em moedas |
|---|---|
| Retrato | Elmo coroado 180, Vigia do inverno 320, Cavaleiro das cinzas 360, Rosto do sol (só no pacote) |
| Cor do título | Título em prata 60, Título em esmeralda 120, Título em safira 120, Título em rubi 120, Título em ouro 280, Título em bronze (só no pacote), Título da aurora 620 |
| Fundo do perfil | Alvorada no vale 140, Último sol 150, Noite de tempestade 280, Aurora do norte 340, Luar sobre o castelo (só no pacote) |
| Aparência de marcha | Outono em marcha 150, Rastro de brasas 320, Ventos do norte 320, Cortejo dourado 650 |
| Chegada da tropa | Toque de clarins 160, Chuva de pétalas 180, Relâmpago 380, Coroação 700 |
| Iluminação | Fogo azul 140, Fogo esmeralda 140, Fogo rubro 150, Fogo violeta 290, Fogo de diamante (só no pacote) |
| Portão | Portão em festa 180, Portão das lanternas 160, Portão real 750 |
| Monumento | Estátua do fundador 300, Fonte dos lírios 340, Obelisco da vitória 680 |
| Símbolo do brasão | Estrela 40, Chave 50, Machados 60, Chama 100 |
| Estandarte vivo | Franja dourada 120, Estandarte da geada 300, Estandarte em brasas 300, Estandarte real (só no pacote) |

- Aparecem no perfil, no chat, na lista da aliança, nas classificações, no mapa e na cidade; as outras contas do servidor veem. Nenhuma muda poder: comprar e vestir as onze categorias deixa o poder igual (`loja-ui-test.py`).

## Compra segura
- O comando de compra tem número próprio; repetir o mesmo não cobra de novo. O preço visto na tela vai junto só para conferência: se mudou, a compra é recusada.
- Pacote: o servidor lê preço e conteúdo do próprio catálogo; confere assinatura, valor, conta e ambiente do comprovante; e marca o pedido como entregue na mesma transação de banco que credita moedas e itens.
- Queda de conexão: o comprovante fica no aparelho até o servidor confirmar, e a confirmação repetida devolve o mesmo resultado.
- **Reembolso** retira moedas, itens ainda guardados e a aparência exclusiva; o que já foi gasto vira dívida, descontada dos próximos créditos.
- **Conciliação** compara pedidos, carteiras e livro; entrega o que foi pago e ficou no caminho e só aponta (nunca corrige sozinha) diferença de saldo.
- O segredo que assina o ensaio nasce com o processo e não vai para disco, registro ou repositório.

## Ensaio no servidor local
```bash
COROAS_PAGAMENTOS=ensaio node lab/server.cjs   # sem a variável, mostra os pacotes e não vende; "producao" recusa iniciar
node lab/teste-loja.cjs                        # pedidos, repetição, queda, assinatura falsa, reembolso, conciliação
python3 lab/loja-ui-test.py                    # o mesmo fluxo pelo navegador, com duas contas e o administrador
```
O ambiente fica gravado no banco: um banco de ensaio não abre como produção.

## Antes de cobrar de verdade
1. **Servidor publicado** com contas verificadas, HTTPS e cópia de segurança. Hoje só há o servidor em `127.0.0.1`.
2. **Provedor oficial.** Para o app na Google Play, a política de pagamentos pede o faturamento da própria loja para bem digital e moeda usada dentro do jogo ([política](https://support.google.com/googleplay/android-developer/answer/9858738?hl=en)).
   O APK distribuído fora da loja exigiria outro provedor. Em ambos, a conferência do comprovante é feita entre servidores, no lugar de `verificar` em `lab/pagamentos.cjs`.
3. **Preços.** A Google informou em 2015 mínimo de R$ 0,99 no Brasil ([anúncio](https://android-developers.googleblog.com/2015/11/minimum-purchase-price-for-apps-and-in.html)), abaixo dos R$ 2,60 do Pacote Madeira. A tabela atual do
   Play Console **não foi conferida** (página inacessível deste ambiente): confirmar o mínimo, os impostos e se R$ 2,60 é aceito tal como está.
4. **Menores de idade.** O ECA Digital (Lei 15.211/2025) vale desde 17/03/2026 ([Agência Senado](https://www12.senado.leg.br/noticias/materias/2026/03/17/eca-digital-para-protecao-on-line-de-criancas-e-adolescentes-entra-em-vigor)) e trata de compras,
   supervisão e caixas de recompensa. O jogo não tem caixa sorteada paga e o servidor recusa pedido de quem declarou menos de 18 anos (não há autorização de responsável), mas idade declarada não é
   verificação e quem não a informou ainda consegue comprar no ensaio. Pede revisão jurídica; o texto da lei não foi lido aqui.
5. **Nota fiscal, termos de uso, política de reembolso e atendimento**, que não existem.
6. Credenciais só em variáveis do servidor ou cofre próprio. **O repositório é público.**
