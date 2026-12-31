# Carga em marcha · A22.03

A partida conserva quatro componentes em ordem de madeira, comida, pedra e ferro. `posicaoMarchas` lê as ordens vivas, uma vez por cidade. Relatórios de batalha são cópias históricas. O reforço se mantém com o remetente em ida, permanência ou volta. Os feridos são informados à parte até chegarem ao hospital.

## Reconciliação

Para cada recurso, some à abertura de trânsito as entradas e saídas assinadas abaixo. O resultado deve ser a posição final. O caixa registra sua própria contrapartida. O primeiro retrato após a atualização inclui as ordens que já estavam viajando.

| Fase em marchas | Efeito em trânsito | Interpretação |
| --- | --- | --- |
| envio/caravana | + | Carga líquida após taxa do mercado |
| destino/caravana | − | Entrega aceita pelo aliado até a cota |
| ocupacao | + | Reserva retirada da jazida e eventual saque anterior, em parcelas distintas |
| liberacao | − | Baixa da ocupação por saída ou recálculo após combate |
| volta | + | Só o que os sobreviventes trazem. A caravana já entrou no envio |
| entrega | − | Retorno efetivo, inclusive sobra de caravana |

O saque de cidade ou ataque conjunto tem origem no caixa do defensor. A parte do aliado no ataque cooperativo viaja com o titular e é creditada ao aliado no retorno. Prêmio de acampamento e caça tem origem sistêmica. A coleta distingue a reserva ainda indisponível do montante transportado após interrupção ou término. O saque do ocupante anterior fica separado da extração. Em uma segunda derrota, o saque anterior que deixa de caber nos sobreviventes também volta à jazida.

Três diagnósticos positivos **fora da soma** explicam a diferença entre origem e destino. `taxa/caravana` é o custo do envio. `devolucao/jazida` é a reposição efetiva. `teto/jazida` é o excedente que a regeneração do ponto impede repor. Na volta da coleta, `loot` já inclui `saque`. Quando um retorno antigo de vencedor não permite identificar as parcelas, `mista-antiga` preserva o total sem inventar a composição.

## Operação

O servidor agrega por dia UTC de liquidação e evento, no mesmo commit de estado e recibos. A consulta administrativa separa `@marcha/` em `marchas` com inteiros em texto e calcula `emTransito` sob demanda. O histórico diário agrega as cidades, sem identificador individual. O observador no motor recebe a cidade e a ordem para auditoria de trajetórias. O simulador inclui os movimentos e a posição nos marcos. Para caixa puro em SQL, use `causa like '@fonte/organica/%' and causa not like '@fonte/organica/@%'`. Mantenha essa separação ao reverter. Preserve a tabela, as partidas e os recibos. Não reexecute entregas antigas. [Provas](../evidencias/economia/A22.03.md).
