# A22.07 · Origem de cada movimento

Cada lançamento tem uma origem. Ela descreve a operação ou a coorte observada. Não rastreia a genealogia de cada unidade depois que se mistura ao saldo. A origem do custo de fila continua sendo o identificador do pedido.

- `organica` cobre o jogo regular. Abater um monstro do mapa é PvE orgânico.
- `ia` cobre rivais e castelos artificiais, inclusive ativação e retirada do mapa, parcela do fundo atribuível ao ator e os dois lados do saque envolvendo IA. A marca da carga acompanha a viagem até a entrega.
- `administracao` acompanha a ordem do painel local, inclusive acertos de saldo. As observações seguintes do protagonista com intervenção no histórico de auditoria também ficam separadas por cautela.
- `compensacao` acompanha socorro e reparação de partida. Devoluções contratuais de filas continuam na conta de custo.
- `ensaio` cobre entrega e estorno simulados. Após a primeira compra registrada a conta permanece nesse grupo durante o ensaio, mesmo após estorno. Assim a conversão de pacotes fungíveis não infla a curva gratuita. Só habilitar a carteira de teste não altera a classificação.
- `comercial` reserva um grupo distinto para a interface da carteira. Nenhuma cobrança foi ativada.
- `legado` preserva agregados antigos sem origem demonstrável. Não é possível inferir sua composição retroativamente.

A operação explícita externa tem precedência, depois o ator artificial, a intervenção local e o histórico de ensaio. Escopos são síncronos e restaurados mesmo quando uma validação falha. Não aceitar uma categoria da requisição.

## Consulta

O escritor usa `@fonte/<origem>/<rubrica>` em jogo.fluxos, na mesma transação. Nos demais documentos a chave depois desse prefixo identifica a conta. A leitura administrativa mantém as sete listas orgânicas no topo, com as demais em `outrasOrigens[origem]`. Não some custos novamente ao caixa nem trate estoque fracionário como material inteiro. Posições são fotografias de todos os presentes. O resumo por nível continua limitado às contas humanas. A ausência de série nova logo após atualização não significa riqueza zero.

No simulador, compare `porOrigem` com os totais acumulados por conta via `node ferramentas/conferir-origens.cjs < campanha.json`. O ensaio de reino verifica o caixa lançado por book. Durante reversão mantenha o leitor compatível e o filtro SQL da nova versão. Preserve linhas históricas sem renomear ou reprocessar pedidos.

[Provas e comandos](../evidencias/economia/A22.07.md)
