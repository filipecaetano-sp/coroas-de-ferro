# Coroas de Ferro · Prompt mestre e checklist da economia

**Arquivo de trabalho** `docs/PROMPT_MESTRE_ECONOMIA.md`

**Projeto** [filipecaetano-sp/coroas-de-ferro](https://github.com/filipecaetano-sp/coroas-de-ferro) · referência `main`

**Uso** ChatGPT, Codex, Claude Code ou outro agente com acesso autorizado ao projeto. O arquivo é autossuficiente para orientar a execução. As evidências pertencem à revisão que foi realmente testada.

## Comando para iniciar ou retomar

> Execute o plano de `docs/PROMPT_MESTRE_ECONOMIA.md`. Leia as regras do projeto e o último registro de execução. Confirme a revisão atual e encontre a primeira caixa em aberto na ordem do arquivo. Trabalhe somente nessa caixa e nas correções indispensáveis para resolvê-la. Reproduza o problema, implemente a correção no jogo, teste os casos normais e adversos, compare antes e depois e salve as evidências. Só marque a caixa quando todos os seus critérios estiverem satisfeitos. Repita o processo em ordem. Se um teste falhar, corrija a causa e teste novamente. Se faltar evidência obrigatória ou existir bloqueio real, mantenha a caixa aberta, registre o próximo passo exato e pare nesse ponto. Não avance por percentual, prazo ou conveniência. Atualize este mesmo arquivo antes de encerrar ou trocar de agente.

Ao receber o arquivo como anexo, procure primeiro a cópia no repositório. Compare revisão e histórico. Preserve o progresso mais recente comprovado. Se ainda não houver cópia, instale este arquivo no caminho acima. Evite duas listas independentes.

Para uma nova IA, a ordem começa pela medição e pela contabilidade. Vá direto ao [checklist](#checklist-de-execução), ao [diário](#diário-de-execução) ou ao [verificador](#verificação-mecânica-do-checklist) conforme a necessidade.

## Estado para a próxima sessão

| Campo | Valor inicial a substituir conforme a execução |
|---|---|
| Situação | EM ANDAMENTO |
| Etapa e frente | A25 · Simulador de campanhas completas |
| Primeira caixa aberta | A25.01 |
| Última caixa aprovada | A22.10 |
| Referência histórica | 0.83.0 · Android 92 · regras 2027-01-07.1 · revisão econômica 3 |
| Commit histórico | `6ee342da06181a7cd7ceda1993a7554aec09bfa6` |
| Branch, revisão e alterações locais verificadas na execução | trabalho/economia-etapa-a · A22.10 em ae2bfb5 · conferir git status -sb na retomada |
| Último teste e evidência | A22.10 · Quatro sinais detectados e zero alertas em mil controles, semente 71. Nove testes e Chromium. Revisão humana, sem sanção automática. · docs/evidencias/economia/A22.10.md |
| Bloqueio atual | Nenhum registrado |
| Próxima ação | A25.01 comparar comandos reais no laboratório e no servidor de ensaio. Começar pela prova no diário. |

O quadro serve de índice. Se divergir das caixas ou das provas, prevalece a primeira obrigação sem comprovação. Mantenha a ordem do arquivo mesmo quando os números das frentes forem diferentes. Os números de 01 a 29 preservam os temas da lista original.

## Missão e limites

Atue como desenvolvedor sênior de MMORTS, economista de jogos e responsável pela qualidade. Trabalhe no produto existente em português brasileiro. Preserve a progressão, o conteúdo, o combate, os controles sociais e a arte medieval cinematográfica em vinho e dourado. Entregue soluções funcionais integradas ao servidor, ao cliente, ao simulador e à persistência onde aplicável.

A economia deve sustentar escolhas diárias, evolução F2P e competição por anos. Nenhuma conta deve depender de pagamento para sair de um bloqueio. Não crie custos secretos por jogador, venda oportunista após derrota, reinício de progresso, moeda ou mecânica nova sem necessidade demonstrada e autorização pertinente.

Consulte as fontes de Clash of Kings, Rise of Kingdoms, King of Avalon, Lords Mobile, Evony, State of Survival e Whiteout Survival registradas na documentação. Quando um parâmetro depender de comparação externa, arquive URL, data, plataforma, unidade, contexto e confiabilidade. Separe tabela oficial, guia comunitário, percepção, estimativa e decisão de design. Não invente números ausentes nem copie código ou assets proprietários.

### Regra de 100% para cada caixa

1. **Escolha uma única caixa.** A unidade de trabalho é a primeira linha `- [ ]` da seção de execução. Não marque uma frente inteira de uma vez. As telas, migrações e testes necessários à caixa fazem parte dela. Diagnósticos podem revelar itens de outra frente. Registre-os com o ID de destino. Se impedirem a aprovação atual, resolva a dependência dentro da própria caixa.
2. **Defina a prova antes da alteração.** Registre o comportamento esperado, a hipótese, os limites numéricos, o cenário, o tamanho da amostra e as condições de falha. Use as regras vigentes e as metas deste arquivo. Para valores ainda indefinidos, justifique a escolha com os dados de referência antes de medir a solução. Se a decisão ultrapassar a autorização ou contrariar requisito do dono, mantenha a caixa aberta.
3. **Reproduza e meça.** Identifique os arquivos responsáveis e o estado inicial mínimo. Registre o resultado anterior. Para defeitos, crie um teste que reproduza a falha. Para funcionalidade ausente, demonstre a lacuna. Para auditoria, declare o universo contado e os casos excluídos.
4. **Corrija a origem.** Edite os fontes, preserve as interfaces necessárias e reutilize o motor comum. Se a obrigação já estiver integralmente atendida, comprove na revisão atual e evite uma reescrita. Não altere o critério de aprovação depois de ver um resultado desfavorável.
5. **Verifique.** Execute os testes específicos, as regressões afetadas e as invariantes aplicáveis. Inclua limites, falta de recursos, repetição, permissões e falhas intermediárias onde fizer sentido. Para UI, guarde captura e valide a ação. Para balanceamento, use cenários de validação independentes. Para dados, prove migração, recuperação e conservação.
6. **Julgue o resultado.** Exija todos os subcasos previstos aprovados, nenhum teste obrigatório ignorado, nenhuma regressão aberta no escopo e comparação reproduzível. Avalie efeitos colaterais nas frentes já fechadas. Uma média boa não compensa perda de saldo, erro de permissão ou falha individual de integridade.
7. **Registre antes de marcar.** Adicione uma linha ao diário com ID, revisão ou resumo verificável do diff, cenário, resultado e caminho de evidência. Só então troque a caixa por `[x]` e atualize o quadro. Ao chegar ao fecho de uma etapa, confira todas as provas e rode a regressão conjunta. Um fecho aberto impede iniciar a etapa seguinte.
8. **Continue ou pare com precisão.** Após aprovação prossiga automaticamente, salvo limite explícito da solicitação corrente. Se houver falha, mantenha a mesma caixa ativa. Tente alternativas seguras. Se o ambiente impedir a prova, registre BLOQUEADO e o que falta. Tempo esgotado, ausência de aparelho, autorização pendente, teste instável e estimativa não equivalem a sucesso. Não pule a caixa.
9. **Reabra quando necessário.** Se nova evidência invalidar uma conclusão, volte a caixa para `[ ]`, registre a causa e reabra os fechos e itens dependentes afetados. Preserve o histórico. Suspenda o trabalho posterior até restaurar a sequência. Não apague, renumere ou reduza o escopo para aumentar o percentual.

**100% significa que todos os critérios definidos para a caixa foram comprovados na revisão avaliada.** Não significa garantia de inexistência de defeitos futuros. Um resultado estatístico só passa dentro dos limites e incertezas pré-definidos. Se um caso for realmente inaplicável, documente a razão técnica. Só retire uma exigência explícita mediante decisão registrada do responsável.

### Continuidade e segurança

- Leia `AGENTS.md`, depois `docs/CONTINUIDADE.md`, `CLAUDE.md` e `docs/PENDENCIAS.md`. Aplique as regras compartilhadas independentemente da ferramenta. Confira as instruções locais em subpastas. Consulte `docs/REGRAS_DO_JOGO.md`, `docs/SAVES.md`, `docs/SERVIDOR_ONLINE.md`, `docs/BUILD.md`, `docs/LOJA_REAL.md`, `docs/IDENTIDADE_VISUAL.md` e os documentos vigentes da área.
- Em toda retomada, confira `git status -sb`, `git branch --show-current`, `git log -1 --oneline` e, havendo acesso, `git fetch origin main` e `git rev-parse HEAD origin/main`. Compare os dois lados, proteja alterações alheias e respeite a branch em andamento. Não use reset destrutivo, sobrescrita automática ou force push.
- Use busca dirigida e scripts. Não inspecione manualmente nem edite `core.js`, o HTML montado, `plano.ts` ou `out/`. Recompile pelos comandos do projeto. Mantenha uma única implementação de regras. O motor é determinístico e recebe tempo e aleatoriedade controlados.
- Campanha local, reino de ensaio e reino oficial permanecem separados. No online o servidor decide tempo, custos, permissões, débitos, créditos e resultados. Operações financeiras precisam de atomicidade, idempotência e trilha auditável. O cliente não grava diretamente no banco.
- Preserve a proteção de iniciante vigente e o combate determinístico. A Moeda Real não compra tropas, combate, níveis, VIP ou sorteios. Não habilite cobrança real, não crie castelos de IA automaticamente, não exponha dados pessoais, backups ou segredos. Use dados sintéticos ou cópias autorizadas e protegidas. Não altere infraestrutura ou banco de produção por conta deste arquivo.
- Preserve filas pagas, itens, moedas, tropas, feridos, expedições e recibos legítimos. Mudança de formato exige migração versionada e idempotente, ensaio de restauração, teste e nova partida de referência em `ferramentas/fixtures`. Nunca instrua a desinstalar o aplicativo para corrigir saves.
- Atualize as regras, continuidade, progresso e pendências junto com cada mudança relevante. Executar este plano não autoriza por si só push, publicação, geração de APK ou implantação. Cumpra a autorização da solicitação vigente e o fluxo do repositório.
- A cada interrupção, inclusive por limite de contexto, salve a caixa atual, o que mudou, comandos já executados, última saída, processo em andamento, evidência e próximo comando. O próximo agente precisa conseguir retomar sem depender do histórico da conversa.

## Referência quantitativa da 0.83.0

Reconfirme os dados na revisão real antes de usá-los. Consulte [arquitetura e fórmulas](0.83.0/ECONOMIA.md), [resultados](0.83.0/RESULTADOS.md), [testes anteriores](TESTES_0.83.0.md) e os CSV de `docs/0.83.0/`. São registros históricos. Nenhuma caixa desta nova auditoria vem previamente aprovada.

| Castelo | Faixa F2P ativo em dias acumulados | Ativo histórico | Casual histórico |
|---:|---:|---:|---:|
| 5 | 1–2 | 1,14 | 7,11 |
| 10 | 5–10 | 7,96 | 16,13 |
| 15 | 20–35 | 21,50 | 33,83 |
| 20 | 50–80 | 53,86 | 67,85 |
| 25 | 100–150 | 103,86 | 121,46 |
| 30 | 180–270 | 187,43 | 211,05 |
| 35 | 300–450 | 306,59 | 340,53 |
| 40 | 450–650 | 488,35 | 562,09 |

- A validação histórica usou uma semente por combinação longa. O ativo teve avanço em 337 dias no primeiro ano e em 250 no segundo. Obra, pesquisa ou forja concluída eram os eventos contados. Preserve essa série para comparação. Registre outras conquistas permanentes separadamente. Login, abrir baú ou receber saldo não contam como evolução permanente.
- Meça seis dias de progresso em sete no F2P ativo. Informe a fração de janelas móveis que alcançam a meta, a distribuição por mês, os piores intervalos e as sequências sem progresso. Não declare sucesso em cada semana usando apenas o total anual.
- A serraria 30 passou de 6.036 para 9.959/h e a fazenda 30 para 12.072/h. O retorno ponderado no nível 30 foi de 360 h antes de incluir a fila. A capacidade inicial dos produtores foi ajustada para 12 h.
- A produção interna representou 77,3% da soma de duas entradas de madeira, retirada de lotes e retornos mistos. Esse denominador não mede toda a emissão. A composição de referência para testes é 35% interna, 35% mapa, 15% missões e eventos, 10% PvE e 5% alianças e outras fontes sistêmicas. Avalie por recurso, nível e perfil, excluindo transferências.
- O ativo usou 1.975,9 h de aceleração e terminou com 824,4 h guardadas. Avalie 10–20% de redução gratuita após o tutorial por fila elegível. Não divida horas universais de todas as atividades pela capacidade de uma única fila.
- Aos 90 dias, ativo gratuito, ocasional e frequente alcançaram respectivamente 180.040, 182.540 e 198.950 de poder. A diferença de cerca de 10,5% na amostra não prova equidade em dois anos.
- Já existiam VIP 1 por 30 dias, 120 s gratuitos, VIP 2 com 150 s, seis prêmios iniciais somando 6 h, reserva alimentar, painel Safra com prévias e exportação. Preserve os benefícios e verifique-os. As prévias não aplicam parâmetros reais.
- Houve 34 testes de regressão, 43 partidas de compatibilidade, 880 combinações de obra, 533 de pesquisa, 40 lotes militares e 2.560 ensaios sintéticos de perdas. Atualize os denominadores pelo catálogo vigente. Não conte os ensaios de uma semana como campanhas completas. O teste histórico com 16 contas e o Chromium não validam centenas de contas nem o POCO físico.

## Como medir sem distorcer o jogo

- No caixa, calcule saldo final menos saldo inicial por recurso. Reconcilie com entradas e saídas do mesmo compartimento. No reino, inclua lotes, caixa, reservas, marcha, mercado, aliança e demais compartimentos. Cada transferência tem contrapartida identificável. Diferença inexplicada tolerada para valores inteiros é zero.
- Classifique emissão, consumo, transferência, estorno, taxa, conversão e ajuste administrativo. Registre reservas e liquidação do mesmo fato sem dupla contagem. Pacotes de valor variável permanecem em unidades próprias até a abertura. A valorização estimada deve aparecer separadamente.
- Projete `saldo/h = produção bruta/h − manutenção/h`. Calcule lotação por lote, corte os intervalos nos instantes de mudança de bônus, fila ou versão e não descarte excedentes antigos. Registre arredondamentos e frações.
- Calcule `retorno em horas = soma(custo × peso) / ganho horário líquido ponderado`. Use os pesos históricos 1, 1, 6 e 12 para madeira, comida, pedra e ferro apenas como referência. Justifique mudanças por escassez. Ganho nulo ou negativo exige diagnóstico. Exiba também tempo até recuperar o investimento desde o início da obra.
- Para coleta, considere ida, tempo efetivo e retorno. Limite a entrega por carga, estoque e trabalho realizado. Para guerra, some cura, reposição, custos e dias de recuperação por insumo e por fila. Não confunda valor equivalente com capacidade de pagar cada material.
- Publique medianas e percentis, número de trajetórias, datas simuladas, parâmetros, sementes, intervalos de confiança, perdas e casos que não atingiram o marco. Compare versões com as mesmas condições e use novas sementes reservadas para aprovação.

## Ordem de execução

| Etapa | Versão sugerida | Entrega principal |
|---|---|---|
| A | 0.84.0 | Base, contabilidade, simulador e calibração |
| B | 0.85.0 | Produtores, castelo, oferta e pesquisas |
| C | 0.86.0 | Exércitos, alimentação, hospital e PvP |
| D | 0.87.0 | Coleta, criaturas e territórios |
| E | 0.88.0 | Tutorial, missões e aceleradores |
| F | 0.89.0 | VIP, loja, alianças e comércio |
| G | 0.90.0 | Administração econômica |
| H | 0.91.0 | Eventos, inflação e longevidade |
| I | 0.92.0 | Integridade, sincronização, interface, Android e aprovação |

Os números são sugestões de planejamento. Confirme o versionamento vigente antes de uma entrega. Valide segurança, migração e interface a cada alteração que as afete, mesmo antes da revisão transversal da etapa I. A etapa A fecha quando os instrumentos detectam e explicam os desvios. Cada correção de balanceamento tem uma frente própria adiante.

## Checklist de execução

### A · Base confiável e instrumentos de medição


#### A00 · Preparação do trabalho

- [x] **A00.01** · Conferir branch, revisão local, main remota, alterações em andamento, instruções e última evidência. Salvar o ponto de partida sem perder trabalho de outro agente.
- [x] **A00.02** · Inventariar fontes e versões do motor, servidor, cliente, simulador, persistência e catálogos. Mapear cada uma das 29 frentes aos arquivos e testes atuais.
- [x] **A00.03** · Preparar ambiente isolado. Executar a regressão de referência e registrar falhas anteriores. Resolver qualquer falha que impeça confiar no diagnóstico.
- [x] **A00.04** · Reproduzir a queda de desempenho do chat, a produção e a retomada em cenários de referência disponíveis. Registrar o que é observação histórica, problema reproduzido ou hipótese. A prova em aparelho real pertence à frente I29.
- [x] **A00.05** · Fixar o protocolo de avaliação, os critérios mensuráveis por perfil, as métricas de segurança e os limites de aceitação. Versionar o protocolo antes de ajustar coeficientes.

#### A22 · Contabilidade completa e inflação

- [x] **A22.01** · Mapear cada comando que cria, consome, move ou devolve recursos. Publicar uma matriz de fonte, destino, dono, moeda, instante, identificador e função responsável.
- [x] **A22.02** · Separar produção não recolhida, retirada de lote, tributos e manutenção. Conciliar intervalos fracionados com um intervalo único sob as mesmas condições.
- [x] **A22.03** · Separar carga em viagem, saque, coleta, PvE, caravana, reforço, retorno, interrupção e devolução. Provar conservação do envio à entrega.
- [x] **A22.04** · Conciliar itens, pacotes, baús, correio e reservas. Demonstrar que abertura e resgate só contabilizam uma vez o valor efetivamente criado.
- [x] **A22.05** · Conciliar moedas premium, contribuição individual, fundo coletivo, aceleradores por tipo e quaisquer conversões ou taxas.
- [x] **A22.06** · Classificar custos de obra, estudo, treino, cura, promoção, equipamento, reparo, cancelamento e reembolso. Vincular cada estorno ao lançamento original.
- [x] **A22.07** · Isolar concessões administrativas, compensações, compras simuladas e movimentos de IA da progressão orgânica.
- [x] **A22.08** · Validar saldos iniciais e finais de jogador, aliança e reino. Testar duas contas, falha entre débito e crédito, nova tentativa, restauração e reconexão. Exigir diferença inexplicada zero.
- [x] **A22.09** · Calcular estoque médio, mediana, P90, P99, concentração, desigualdade, riqueza por ativo e por castelo. Explicitar população, unidade e janelas diária, semanal e mensal.
- [x] **A22.10** · Criar alertas de emissão anormal, acúmulo, duplicação e escassez. Testar tanto a detecção de casos sintéticos quanto o controle de falsos positivos. Manter revisão humana para suspeitas.

#### A25 · Simulador de campanhas completas

- [ ] **A25.01** · Verificar que o simulador invoca as funções reais do motor. Comparar uma sequência de comandos idêntica no laboratório e no servidor de ensaio até obter os mesmos saldos e finais de fila.
- [ ] **A25.02** · Automatizar 1, 7, 15, 30, 60, 90, 180, 365 e 730 dias para casual de 10–20 min, moderado de 30–60 min, ativo de 1–2 h e dedicado em múltiplas sessões.
- [ ] **A25.03** · Cobrir os mesmos marcos para F2P econômico, F2P militar, pagante ocasional, pagante frequente, atacado regularmente e retorno após inatividade. Registrar o orçamento de teste sem pagamentos reais.
- [ ] **A25.04** · Variar horários, decisões de investimento, ausências, especializações, filas, aceleradores, eventos, coletas interrompidas e ataques. Demonstrar por contadores que o comportamento planejado realmente ocorreu.
- [ ] **A25.05** · Simular guerras prolongadas e alianças pequenas, grandes e dominantes com adversários ativos. Separar cenários sem turnos de IA e ensaios sintéticos de perdas.
- [ ] **A25.06** · Registrar nível, poder, obras, pesquisas, exército, patrimônio, saldo líquido, estoque de horas, ociosidade, bloqueios por insumo, recuperação e progresso por dia.
- [ ] **A25.07** · Implementar retomada por semente e cenário. Comparar execução interrompida e contínua, sem perder ou repetir trajetórias. Registrar duração e consumo de memória.
- [ ] **A25.08** · Executar milhares de campanhas completas reproduzíveis. Declarar previamente o tamanho da amostra por perfil, incluir todas as faixas e guardar contagem de falhas. Não substituir trajetórias longas por projeções.
- [ ] **A25.09** · Gerar relatório por perfil, percentis de chegada aos marcos, incerteza, dias sem evolução e estratégias dominantes. Identificar os casos que ficaram abaixo da meta até o final.

#### A26 · Calibração matemática automatizada

- [ ] **A26.01** · Consolidar parâmetros versionados e determinísticos de produção, custo, tempo, limites, descontos, conversões, probabilidades, VIP, combate, eventos e recompensas. Comparar cliente e servidor.
- [ ] **A26.02** · Validar todas as curvas do nível mínimo ao máximo. Cobrir monotonicidade quando esperada, saltos, arredondamentos, precisão do banco, overflow, zero, negativos, NaN e infinito.
- [ ] **A26.03** · Normalizar e ponderar desvios de progressão, inflação, escassez, excesso, ociosidade, desigualdade, recuperação, recompensa, vantagem paga e falta de atividades. Publicar a fórmula e os pesos.
- [ ] **A26.04** · Impedir que a pontuação compense violações de integridade, perda de progresso, indisponibilidade ou exploração conhecida. Rejeitar automaticamente tais candidatos.
- [ ] **A26.05** · Comparar curvas históricas, segmentadas e alternativas justificadas. Executar busca reproduzível para produção, custos, armazenamento, tempos de fila, tropa, cura, coleta e stamina.
- [ ] **A26.06** · Incluir na busca recompensas, aceleradores, benefícios VIP, monetização simulada, território e comércio. Comparar os dez perfis e apontar efeitos cruzados.
- [ ] **A26.07** · Variar em ±10% e ±20% os principais parâmetros, isolados e combinados. Registrar os casos instáveis e demonstrar que o método consegue detectá-los.
- [ ] **A26.08** · Separar ajuste e validação final. Repetir a avaliação fora da amostra, arquivar candidatos aceitos e rejeitados e indicar a frente responsável por cada desvio.

- [ ] **A99.01** · **Fecho A.** Reexecutar uma amostra independente, reproduzir totais e demonstrar detecção de um erro conhecido de saldo e de um desvio de progressão. Exigir matriz completa, todos os IDs A aprovados e relatórios recuperáveis. Sem esses instrumentos, não iniciar B.

### B · Economia da cidade


#### B01 · Fazendas, serrarias, pedreiras e minas

- [ ] **B01.01** · Medir cada produtor em todos os níveis, com produção horária, diária, custo, duração, capacidade e ganho marginal. Identificar níveis sem vantagem real.
- [ ] **B01.02** · Calibrar madeira para infraestrutura e expansão. Comparar a renda com a cadeia completa de obras em cada etapa.
- [ ] **B01.03** · Calibrar comida para treino, cura e manutenção. Verificar exércitos pequenos, médios e máximos sem inviabilizar a evolução civil.
- [ ] **B01.04** · Calibrar pedra e ferro nas fases de desbloqueio e avançadas. Provar que não existe pré-requisito circular ou recurso sem uso.
- [ ] **B01.05** · Rever quantidade e desbloqueio dos produtores conforme os lotes disponíveis, espaço urbano e custo de especialização.
- [ ] **B01.06** · Comparar capacidades de 10, 12 e 14 horas com horários reais de coleta. Medir transbordamento evitado e produção perdida em ausências.
- [ ] **B01.07** · Testar conjunto de estudos, itens, equipamentos, governante, VIP, territórios e eventos. Conferir os limites de empilhamento e os efeitos de expiração.
- [ ] **B01.08** · Calcular retorno de cada melhoria com fila, raridade, tempo de permanência na faixa e custo de adiar outra obra. Corrigir retornos inviáveis e documentar as exceções intencionais.

#### B02 · Castelo e demais construções

- [ ] **B02.01** · Construir o grafo de requisitos de todos os tipos e níveis. Verificar desbloqueios, ciclos, caminhos impossíveis e disponibilidade de lotes.
- [ ] **B02.02** · Recalcular custos, tempos e vantagens por prédio. Comparar construções secundárias com a principal e explicar qualquer exceção de custo.
- [ ] **B02.03** · Medir a transição do Castelo 4 para o 5. Corrigir o salto inicial e comparar a experiência casual e ativa com a referência histórica.
- [ ] **B02.04** · Calcular o tempo total de cada nível com aquisição de recursos, construção, pré-requisitos, agenda, pesquisas, ajuda, filas paralelas e períodos offline.
- [ ] **B02.05** · Identificar intervalos de espera sem alternativas. Garantir progresso útil durante obras de vários dias sem exigir compras.
- [ ] **B02.06** · Validar os oito marcos nas campanhas de longo prazo, publicar resultados por semente e corrigir desvios segundo o protocolo da etapa A.

#### B03 · Oferta e demanda

- [ ] **B03.01** · Construir o balanço por dia, nível, recurso e perfil. Separar renda sistêmica de transferência entre contas.
- [ ] **B03.02** · Calcular a participação da cidade, mapa, missões, eventos, PvE e alianças usando denominadores corretos. Comparar com as referências iniciais e justificar mudanças.
- [ ] **B03.03** · Verificar evolução casual com atividades simples, vantagem do planejamento ativo e utilidade da coleta em todos os estágios.
- [ ] **B03.04** · Eliminar caminhos permanentemente dominantes, excesso sem destino e bloqueios por falta de material. Revalidar com estratégias de gasto diferentes.

#### B11 · Academia e pesquisas

- [ ] **B11.01** · Enumerar ramos, estudos e níveis pelo catálogo atual. Conferir requisitos, tempos, custos, efeitos e benefícios exibidos em cada combinação.
- [ ] **B11.02** · Medir retorno das tecnologias dos quatro produtores, armazenamento, proteção e manutenção.
- [ ] **B11.03** · Rever velocidade de coleta, capacidade de carga, logística e marcha em rotas curtas e longas.
- [ ] **B11.04** · Medir tempo e custo economizados em obras, pesquisa, treinamento, cura e capacidade hospitalar.
- [ ] **B11.05** · Comparar ataque, defesa, tecnologia avançada e especializações. Corrigir empilhamentos ilimitados e progressões que tornam uma ordem obrigatória.
- [ ] **B11.06** · Demonstrar estratégias alternativas viáveis e retornos mensuráveis para perfis econômicos e militares.

#### B12 · Governante, comandantes e equipamentos

- [ ] **B12.01** · Revisar experiência por nível e recompensas do governante. Medir sobreposição com tutorial e eventos.
- [ ] **B12.02** · Verificar habilidades econômicas e militares, comandantes e duração dos efeitos em filas já iniciadas.
- [ ] **B12.03** · Calcular obtenção, raridade, custos de fabricação, evolução e consumo de materiais por equipamento.
- [ ] **B12.04** · Testar combinações máximas de equipamentos e habilidades. Corrigir acúmulos desproporcionais e comprovar utilidade de especializações distintas.

- [ ] **B99.01** · **Fecho B.** Entregar tabelas de todos os níveis, caminhos e pesquisas. Repetir validadores da etapa A com as curvas novas. Fechar todos os IDs B e registrar evolução, renda por fonte e retorno sobre investimento antes e depois.

### C · Economia militar


#### C04 · Treinamento e promoção

- [ ] **C04.01** · Comparar todas as classes e tiers. Calcular custo unitário, custo de lotes mínimo e máximo, duração, poder, velocidade, carga e eficiência por recurso.
- [ ] **C04.02** · Calibrar custos e tempos de treinamento. Medir crescimento militar nos dias 1, 7, 15 e 30 e impedir volumes desproporcionais.
- [ ] **C04.03** · Rever capacidade máxima, vagas, tendas, quartéis, escolas e limites simultâneos de formação.
- [ ] **C04.04** · Auditar promoção, descontos, cancelamento e devolução. Comparar promover, treinar do zero e manter tropas inferiores para logística.
- [ ] **C04.05** · Simular composições mistas e testar a utilidade estratégica das tropas inferiores frente aos tiers avançados.

#### C05 · Manutenção alimentar

- [ ] **C05.01** · Contar tropas estacionadas, em marcha, coletando, reforçando, reunidas, feridas, em tratamento e em trânsito. Garantir que cada unidade seja cobrada corretamente uma vez.
- [ ] **C05.02** · Medir consumo por categoria e tier com exércitos pequenos, médios e máximos durante paz e guerras prolongadas.
- [ ] **C05.03** · Verificar reserva de recuperação, comida zerada, produção negativa e reconexão. Garantir que não haja morte automática, saldo negativo ou criação de comida ao aplicar o piso.
- [ ] **C05.04** · Calibrar reduções por especialização produtiva, pesquisa e VIP. Comparar o consumo final com a renda diária e preservar uma rota gratuita de recuperação.
- [ ] **C05.05** · Conferir a decomposição por classe e o saldo exibido contra o débito real do servidor.

#### C06 · Hospitais e recuperação

- [ ] **C06.01** · Recalcular capacidade e custo de expansão por faixa de castelo. Comparar os 500 leitos históricos por nível com o contingente exposto.
- [ ] **C06.02** · Rever feridos, mortos, leitos reservados e excedentes em batalhas sucessivas, reforço e reuniões de guerra.
- [ ] **C06.03** · Conferir cura versus reposição em custo e tempo para todas as classes, tiers e lotes mistos. Preservar benefícios de conclusão gratuita quando aplicáveis.
- [ ] **C06.04** · Simular perdas de 10%, 25%, 50% e 100% em exércitos diferentes. Medir tempo e recursos para retomar a capacidade militar, civil e de coleta.
- [ ] **C06.05** · Repetir em campanhas com ataques sucessivos e filas ocupadas, comparando F2P, VIP, iniciantes e veteranos. Corrigir derrotas economicamente irrecuperáveis.

#### C07 · Combate PvP e saques

- [ ] **C07.01** · Calibrar saque por proteção, poder relativo, carga sobrevivente e resultado. Testar iniciantes, escudos, trégua e diferenças extremas de força.
- [ ] **C07.02** · Verificar débito do defensor, carga em trânsito e crédito único no retorno em ataques individuais, conjuntos e simultâneos.
- [ ] **C07.03** · Avaliar repetição de ataques e reservas mínimas. Corrigir pressão contínua contra contas fracas sem eliminar o risco estratégico.
- [ ] **C07.04** · Simular conflitos entre alianças de tamanhos distintos e mudanças de relação durante a marcha. Medir custo e recuperação de ambos os lados.
- [ ] **C07.05** · Investigar padrões de transferência disfarçada e exploração de castelos de IA criados pela administração. Validar medidas defensivas sem punir a cooperação legítima.

- [ ] **C99.01** · **Fecho C.** Exigir conservação de recursos e contingentes, tabelas de recuperação por perda, verificação de todas as combinações militares e campanhas com combate comprovado. Conferir todos os IDs C.

### D · Mapa e atividades


#### D08 · Coleta externa

- [ ] **D08.01** · Recalcular estoque e regeneração de cada nível de ponto por recurso. Verificar esgotamento, reaparecimento e tempo ocioso.
- [ ] **D08.02** · Comparar classes, quantidade de tropas, carga e velocidade. Confirmar permanência das tropas no local até a coleta acabar.
- [ ] **D08.03** · Medir o ciclo completo com distância, ida, coleta, volta, risco e interrupção. Conferir a prévia com a entrega efetiva.
- [ ] **D08.04** · Validar bônus e limites de territórios de aliança, inclusive ao mudar o domínio durante a coleta.
- [ ] **D08.05** · Testar reserva simultânea, disputa, retirada parcial, cancelamento, reconexão e retorno duplicado. Conciliar remanescente, parcela trabalhada e entregue.
- [ ] **D08.06** · Modelar e implementar densidade regional configurável conforme população e atividade. Evitar pontos infinitos ou surgimento sobre posições ocupadas e protegidas.
- [ ] **D08.07** · Comparar regiões vazias e congestionadas. Ajustar a distribuição dos recursos raros e medir concorrência, viagens e rendimento por sessão.

#### D09 · Monstros, stamina e PvE

- [ ] **D09.01** · Recalcular dificuldade e recompensa por espécie e nível. Incluir cura, reposição, stamina, marcha e oportunidade da fila.
- [ ] **D09.02** · Avaliar regeneração histórica de um ponto a cada cinco minutos, capacidade e limite diário das poções. Testar virada do dia e ausência offline.
- [ ] **D09.03** · Medir quantidade sustentável de combates por sessão e dia nos dez perfis. Testar repetição de criaturas fáceis e impedir emissão ilimitada.
- [ ] **D09.04** · Balancear experiência, materiais, equipamentos e aceleradores por esforço e raridade. Medir rendimento líquido por ponto de stamina.
- [ ] **D09.05** · Rever chefes, participações coletivas, contribuições, distribuição por dano e prêmios únicos.
- [ ] **D09.06** · Calibrar distribuição geográfica, reaparecimento e acesso em áreas concorridas. Preservar confrontos já iniciados após reconexão.

#### D10 · Acampamentos e territórios

- [ ] **D10.01** · Rever custos de conquista, recompensas e tributos. Calcular o retorno líquido após defesa, perdas e manutenção.
- [ ] **D10.02** · Verificar limites de ocupação, troca de domínio e encerramento de propriedade. Impedir tributo duplicado.
- [ ] **D10.03** · Comparar disputas e concentração territorial entre grupos pequenos e dominantes. Corrigir vantagens que se tornam irreversíveis.

- [ ] **D99.01** · **Fecho D.** Conferir os IDs D e repetir campanhas com mapa disputado. Exigir trajetórias e saldos reconciliados, rendimentos por tempo total e ausência de duplicação por interrupção.

### E · Recompensas e tempo


#### E13 · Tutorial e primeira semana

- [ ] **E13.01** · Mapear recursos, tropas, itens e acelerações iniciais em tutorial completo, pulado, interrompido e retomado.
- [ ] **E13.02** · Calibrar cada recompensa para ensinar produção, coleta, armazenamento, construção e recuperação sem permitir ignorar toda a economia inicial.
- [ ] **E13.03** · Simular os sete primeiros dias com visitas curtas e longas. Medir bloqueios, esperas e recursos faltantes antes das liberações importantes.
- [ ] **E13.04** · Provar que novatos podem avançar sem compras, presentes excepcionais, ajuda obrigatória ou conexão contínua.

#### E14 · Missões, correio e recompensas

- [ ] **E14.01** · Inventariar missões principais, secundárias, diárias e semanais. Medir esforço, renda e prazo por faixa de castelo.
- [ ] **E14.02** · Recalcular conquistas, metas do reino, login, evolução do governante e recompensas de campanhas.
- [ ] **E14.03** · Auditar presentes do correio, baús, pacotes, recompensas acumuladas e compensações administrativas. Separar emissão ordinária da excepcional.
- [ ] **E14.04** · Calibrar prêmios segundo esforço e etapa. Validar nível de referência, mudança de nível antes do resgate e correspondência entre previsão e entrega.
- [ ] **E14.05** · Verificar resgate único em clique duplo, duas sessões, reconexão, limpeza de correio, virada de período e inventário lotado. Demonstrar recuperação sem perda.

#### E15 · Aceleradores

- [ ] **E15.01** · Inventariar aceleradores universais, de construção, pesquisa, treinamento, cura e marcha. Identificar origem, finalidade, prazo e restrições.
- [ ] **E15.02** · Calcular entrada, gasto, tempo efetivamente poupado, desperdício e estoque diário, semanal e mensal por perfil e fila.
- [ ] **E15.03** · Rastrear a origem das 824,4 h acumuladas na referência. Identificar tipos ociosos, ciclos lucrativos e situações de conclusão instantânea repetida.
- [ ] **E15.04** · Avaliar a redução gratuita de 10–20% da carga normal após o tutorial por fila. Separar bônus de velocidade, minutos grátis, ajuda e itens.
- [ ] **E15.05** · Corrigir distribuição de início, missões, eventos, loja e VIP. Proteger estoques legítimos anteriores e testar uso no limite da fila.

- [ ] **E99.01** · **Fecho E.** Conferir os IDs E, produzir orçamento de emissão por origem e provar ausência de resgates repetidos e ciclos de aceleração autossustentados. Revalidar o prólogo e as metas de progressão.

### F · VIP, loja e cooperação


#### F16 · Sistema VIP

- [ ] **F16.01** · Comprovar VIP 1 gratuito por 30 dias, 120 segundos de conclusão e VIP 2 com 150 segundos. Testar bordas exatas e um milissegundo além do limite.
- [ ] **F16.02** · Rever todos os níveis, pontos crescentes, fontes F2P, duração, extensão e reativação. Não reduzir níveis já conquistados.
- [ ] **F16.03** · Balancear produção, coleta, construção, pesquisa, treino, cura e marcha. Distinguir vantagens pelo nível das que dependem de ativação.
- [ ] **F16.04** · Calibrar itens diários, conclusão gratuita e filas de lote fracionadas. Preservar o benefício de cura e evitar consumo repetido indevido.
- [ ] **F16.05** · Medir tempo F2P para cada nível e vantagem econômica e militar acumulada em 365 e 730 dias, inclusive com outras bonificações.

#### F17 · Loja e moedas premium

- [ ] **F17.01** · Inventariar preços, quantidades, origem gratuita de moedas, limites, conteúdo e valor econômico por item, baú e pacote.
- [ ] **F17.02** · Comparar preços avulsos, descontos, ofertas e cotas mensais. Medir horas de progresso economizadas e potencial de compra concentrada.
- [ ] **F17.03** · Privilegiar personalização, visuais de castelo e conveniência. Impedir preços derivados de vulnerabilidade, urgência artificial e exigência de pagamento para recuperar derrotas.
- [ ] **F17.04** · Testar compra, reserva, entrega, cancelamento, reconexão, reembolso e duplicação com transações simuladas. Conciliar saldo, histórico e itens.
- [ ] **F17.05** · Validar a rejeição de pagamentos reais no estado vigente. Se houver fluxo de recibos em ambiente autorizado de teste, comprovar validação no servidor, unicidade e estorno sem ativar cobrança.
- [ ] **F17.06** · Comparar poder, tecnologia, exército e dias até cada marco entre F2P, pagante ocasional e frequente em cenários pareados até dois anos. Ajustar diferenças que excedam os limites acordados.

#### F18 · Economia das alianças

- [ ] **F18.01** · Rever nível e custo de criação, doações por recurso, limites diários e participação de contas novas.
- [ ] **F18.02** · Conciliar depósito coletivo, gastos autorizados e moeda individual. Provar que trocar ou sair de aliança não duplica saldo ou recompensa.
- [ ] **F18.03** · Calibrar mérito por ajuda efetiva e participação legítima no chat. Testar duplicação, mensagens repetidas e limites sem incentivar spam.
- [ ] **F18.04** · Rever preços, estoque, reposição e entrega da loja da aliança. Testar permissão, concorrência e cotas por jogador.
- [ ] **F18.05** · Recalcular tecnologias, tempo, ajuda às filas e benefícios coletivos. Verificar efeitos na entrada, saída e mudança de associação.
- [ ] **F18.06** · Calcular custos de torres, ajuda, reparação e reconstrução. Conferir bônus territoriais com posição, dano, sobreposição e perda de domínio.
- [ ] **F18.07** · Balancear missões e recompensas coletivas com participação efetiva. Comparar grupos de tamanhos e atividade diferentes.
- [ ] **F18.08** · Verificar concentração territorial, alimentação por contas secundárias e vantagem acumulativa. Garantir oportunidades reais para grupos menores.

#### F19 · Mercado e comércio

- [ ] **F19.01** · Medir valor relativo e escassez dos materiais por faixa. Revisar taxas, capacidade de caravana, prazos, limites de envio e recebimento.
- [ ] **F19.02** · Conciliar débito, taxas, mercadoria em trânsito, entrega ou devolução em cancelamento, troca de aliança e desconexão.
- [ ] **F19.03** · Examinar conversões em cadeia entre mercado, itens, moedas, loja e aliança. Eliminar ciclos que devolvem vantagem líquida indevida após taxas e arredondamentos.
- [ ] **F19.04** · Validar detecção de transferências artificiais entre contas e separar ajuda legítima de movimentações suspeitas.

- [ ] **F99.01** · **Fecho F.** Conferir os IDs F, comprovar unicidade de compras e transferências, cotas, equidade dentro dos critérios e bloqueio de pagamentos reais. Anexar comparativos de dois anos.

### G · Administração econômica


#### G27 · Central Safra

- [ ] **G27.01** · Revalidar a aba Safra, estoques, médias, medianas, P90, P99, concentração, produção, consumo, janela de sete dias, exportação JSON e prévias. Conferir cálculos contra o livro de movimentações.
- [ ] **G27.02** · Definir permissões separadas de leitura, simulação, edição, aprovação, publicação e restauração. Negar acesso indevido no servidor e registrar ações administrativas.
- [ ] **G27.03** · Criar edição validada de produção por recurso, edifício e nível, capacidade, custos e tempos. Validar limites, unidades, monotonicidade e compatibilidade.
- [ ] **G27.04** · Adicionar configuração de pesquisa, treino, hospital, cura, manutenção, coleta, stamina, saque e proteção.
- [ ] **G27.05** · Adicionar configuração de recompensas, VIP, aceleradores, loja e eventos. Impedir efeitos individualizados ocultos e alterações retroativas.
- [ ] **G27.06** · Integrar o simulador real sob demanda. Permitir comparar versões, cenários, impactos por perfil, intervalos de confiança e alertas antes da publicação.
- [ ] **G27.07** · Implementar gráficos históricos, filtros, agregação no servidor, paginação, carregamento sob demanda e exportação segura. Medir tempo de resposta e uso de memória.
- [ ] **G27.08** · Implementar rascunhos, revisão de diferenças, validação, confirmação explícita de impacto e controle de edições concorrentes. Testar rejeição de versão desatualizada.
- [ ] **G27.09** · Implementar publicação global agendada, distribuição da versão correta ao cliente e registro de autor, horário, motivo, valores anteriores e novos. Ensaiar somente em ambiente autorizado.
- [ ] **G27.10** · Ensaiar restauração de configuração anterior sem apagar transações posteriores. Verificar operações simultâneas, reinício, expiração e filas em andamento.

- [ ] **G99.01** · **Fecho G.** Conferir todos os IDs G. Demonstrar em ambiente de ensaio o percurso de leitura, simulação, aprovação, vigência e reversão. Comprovar que um jogador comum não altera nenhum parâmetro e que toda gravação autorizada fica auditável.

### H · Eventos, inflação e longevidade


#### H20 · Eventos econômicos

- [ ] **H20.01** · Inventariar calendários e estruturar janelas diárias, semanais, mensais e sazonais conforme os sistemas disponíveis. Testar períodos sobrepostos.
- [ ] **H20.02** · Calibrar construção, pesquisa, treino, caça, coleta, cooperação, guerras e expansão territorial. Separar mérito por participação, desempenho e classificação.
- [ ] **H20.03** · Estimar e medir emissão por evento em recursos, itens, moedas, experiência e aceleradores. Confrontar com o orçamento por jogador ativo e por reino.
- [ ] **H20.04** · Garantir participação viável em diferentes níveis e tamanhos de aliança. Comparar jogadores de atividade equivalente com e sem compras.
- [ ] **H20.05** · Validar pontuação, entrada tardia, mudança de aliança, saída, reinício, virada de período e resgate simultâneo. Impedir dupla contagem de ações canceladas ou devolvidas.

#### H21 · Conteúdo após o Castelo 40

- [ ] **H21.01** · Medir por recurso a renda, despesas, concentração e patrimônio após atingir o máximo. Separar riqueza útil, ociosa e exposta a saque.
- [ ] **H21.02** · Avaliar e ampliar projetos de legado, investimentos permanentes, pesquisa avançada, especialização e desenvolvimento de equipamento conforme a necessidade demonstrada.
- [ ] **H21.03** · Projetar objetivos coletivos de reino, disputas sazonais, reconstrução, conquistas e cosméticos. Validar os custos, benefícios e efeitos distributivos de cada proposta antes de implementá-la.
- [ ] **H21.04** · Manter destinos sustentáveis para os quatro recursos sem confiscar estoque ou desvalorizar investimentos antigos. Não depender apenas de novos níveis de castelo.
- [ ] **H21.05** · Medir regularidade por janelas móveis de sete dias no segundo e terceiro ano. Investigar o resultado histórico de 250 dias no segundo ano. Corrigir períodos prolongados sem atividades permanentes.
- [ ] **H21.06** · Simular pelo menos até o fim do terceiro ano nos cenários de longevidade. Comparar jogadores antigos, retornantes e novos, guerras repetidas e alianças dominantes.
- [ ] **H21.07** · Recalcular indicadores de inflação, desigualdade, vantagem paga e utilidade de cada recurso com os eventos ativos. Corrigir desvios e repetir em sementes reservadas.

- [ ] **H99.01** · **Fecho H.** Comprovar os IDs H, metas de regularidade e limites de emissão por período. Exigir resultados de longo prazo e pelo menos uma estratégia viável por perfil. Não usar login como substituto de avanço.

### I · Integridade, sincronização e experiência


#### I23 · Auditoria defensiva de operações econômicas

- [ ] **I23.01** · Inventariar operações econômicas e comprovar validação autoritativa de dono, papel, estado, custo, saldo, posição, tempo, resultado e limites por requisição.
- [ ] **I23.02** · Testar valores inválidos, fora de faixa, não finitos, tentativas de usar o relógio local e repetição de comando. Esperar recusa sem efeito indevido.
- [ ] **I23.03** · Testar concorrência de duas sessões e de várias contas nos resgates, compras, doações, saques, trocas e entregas. Exigir um único efeito por operação.
- [ ] **I23.04** · Validar cancelamento e estorno de construção, pesquisa, treinamento, cura e marcha em cada fronteira temporal, inclusive durante conclusão.
- [ ] **I23.05** · Verificar atomicidade em falhas intermediárias, perda da resposta, repetição após reinício e recuperação de transações incompletas.
- [ ] **I23.06** · Auditar exploração de eventos, contas alternativas, IA, transferências e conversões. Usar cenários defensivos isolados e dados fictícios. Registrar limites, alertas e falsos positivos.
- [ ] **I23.07** · Reconciliar saldos e contrapartidas após os testes. Investigar toda diferença, duplicação, saldo negativo e permissão indevida antes de avançar.

#### I24 · Produção offline e sincronização

- [ ] **I24.01** · Usar tempo confiável do servidor no online. Comparar cálculo em um único avanço com sucessivos intervalos equivalentes.
- [ ] **I24.02** · Dividir o tempo por término de obras, mudanças de nível, bônus, VIP, eventos e versões de regras. Verificar múltiplas expirações no mesmo instante e impedir retroatividade.
- [ ] **I24.03** · Testar desconexão, queda durante gravação, reinício de servidor, troca de aparelho e acessos simultâneos. Verificar estoque, frações, fila, marcha, coleta e recibo.
- [ ] **I24.04** · Testar ausências de minutos a anos em contas iniciais e avançadas. Verificar desempenho, campanhas locais, rivais de IA e preservação de batalhas e recompensas válidas.
- [ ] **I24.05** · Validar compatibilidade entre versões de cliente e servidor. Evitar confirmação de preço ou prazo desatualizado e orientar atualização quando necessária.
- [ ] **I24.06** · Ensaiar migração repetida nos saves de referência e em cópia protegida e autorizada do reino. Comparar antes e depois e comprovar restauração sem sobrescrever produção. Se faltar acesso obrigatório, manter a caixa aberta.

#### I28 · Interface econômica do jogador

- [ ] **I28.01** · Mostrar saldo, proteção, exposição a saque, produção por origem, consumo por classe e saldo líquido. Comparar os valores e arredondamentos com o servidor.
- [ ] **I28.02** · Apresentar estimativas para 24 horas, sete e trinta dias. Explicitar capacidade por lote, tempo para encher, pausas previstas, bônus temporários e efeitos de permanecer offline.
- [ ] **I28.03** · Mostrar próxima produção, incremento, custo de fila e retorno das construções produtivas e pesquisas. Permitir comparar investimentos viáveis.
- [ ] **I28.04** · Em falta de recurso, mostrar quantidade, prazo realista ou motivo sem previsão, além de ações para recolher, coletar no mapa, abrir inventário, fazer missões ou comerciar. Evitar pressão de compra.
- [ ] **I28.05** · Exibir histórico pessoal de receitas e despesas e alertas configuráveis de lotação e déficit alimentar sem notificações em excesso.
- [ ] **I28.06** · Revisar contraste, ícones, fontes, toque, teclado, textos longos, estados vazios e de erro, navegação e movimento reduzido. Preservar estilo vinho e dourado sem sobrecarregar o mapa.

#### I29 · Android, desempenho e carga

- [ ] **I29.01** · Testar em navegador e WebView, retrato e paisagem, aparelhos estreitos, resolução e escala do POCO X6 Pro. Verificar áreas seguras, rolagem e acesso às ações.
- [ ] **I29.02** · Reproduzir a sequência crítica de trocar a moldura, abrir chat com histórico longo, escrever “teste”, enviar, abrir e fechar o teclado repetidamente e retornar ao jogo. Guardar FPS, tempo entre quadros, travamentos e repinturas antes e depois.
- [ ] **I29.03** · Medir mapa em vários níveis de zoom, marchas simultâneas, territórios, alianças grandes, histórico longo e painel administrativo carregado. Conferir leitura, memória e fluidez.
- [ ] **I29.04** · Medir consumo de memória, aquecimento, bateria e retomada após horas em segundo plano. Separar medições reais das projeções de laboratório.
- [ ] **I29.05** · Realizar carga gradual com centenas de contas em ambiente de ensaio compatível. Registrar concorrência real, duração, vazão, p50, p95, p99, erros, filas, CPU, memória e divergências contábeis.
- [ ] **I29.06** · Validar no POCO X6 Pro físico uma atualização assinada sobre a versão anterior sem limpar dados. Comparar conta, inventário, filas, chat, retorno e conexão. Usar artefato autorizado da revisão candidata. Sem aparelho ou artefato, registrar bloqueio explícito.
- [ ] **I29.07** · Reexecutar os cenários críticos com a versão candidata final. Verificar assinatura, pacote, versionCode e SHA-256 quando houver APK. Documentar limitações e falhas, inclusive intermitentes.

- [ ] **I99.01** · **Fecho I.** Exigir todos os IDs I e fechos anteriores aprovados. Executar a suíte completa, refazer auditoria de saldos e confirmações de regressão. Conferir todas as evidências e registrar o relatório final. Não encerrar com testes obrigatórios bloqueados.

## Roteiro técnico para cada sessão

A lista tem **190 caixas**, incluindo a preparação e os nove fechos. Há 29 frentes temáticas. Use busca por ID para abrir apenas a seção em trabalho. O progresso é a quantidade de caixas comprovadas dividida por 190. A porcentagem é informativa. Nenhuma média libera uma caixa pendente.

Quando reabrir um item, suspenda também as marcações posteriores para manter uma sequência contínua. Guarde as provas passadas. Na retomada, confira em ordem quais evidências continuam válidas na revisão nova. Repita os testes afetados e registre uma nova aprovação para cada caixa antes de marcá-la. Não confunda a suspensão com perda de trabalho já realizado.

### Mapa inicial do código

Confirme os caminhos da revisão corrente. Use o índice em `CLAUDE.md` para localizar dependências.

| Área | Comece por |
|---|---|
| Coeficientes, tabelas e regras | `rules.ts`, `economy.ts`, `catalog.ts`, `domain.ts`, `modifiers.ts` |
| Filas, estudo e inventário | `agenda.ts`, `academia.ts`, `inventory.ts`, `activities.ts` |
| Tropas, território, marchas e criaturas | `military.ts`, `combat.ts`, `war.ts`, `marcha.ts`, `coleta.ts`, `cacadas.ts` |
| Comércio, alianças e legado | `alliances.ts`, `strategy.ts`, `loja-catalogo.ts`, `loja.ts`, `legado.ts` |
| Persistência, ordens e migração | `gateway.ts`, `commands.ts`, `entities.ts`, `recovery.ts`, `servidor/mundo.cjs` |
| Autorização e central | `servidor/principal.cjs`, `servidor/central.cjs`, `servidor/economia.cjs`, `central-ui.js` |
| Interface | `ui.js`, `predio-ui.js`, `coleta-ui.js`, `online.js` |
| Simulador e relatórios | `ferramentas/progressao.js`, `ferramentas/safra.js`, `ferramentas/risco-safra.js`, `ferramentas/calibrar-safra.py`, `ferramentas/relatorio-safra.py` |

### Comandos de referência

Confira as instruções atuais do repositório. Execute na raiz e escolha os comandos da caixa atual. Registre código de saída e resultado. Não substitua testes de integração por testes de fórmulas. Para servidor use exclusivamente banco isolado de ensaio. Os comandos longos podem consumir bastante CPU. Não rode testes de latência junto com campanhas pesadas.

```bash
set -eo pipefail
git status -sb
git log -1 --oneline
node compile-core.cjs
# Para mudanças de interface ou arte, remonte o jogo antes da validação.
bash build.sh
node ferramentas/testes-relevantes.cjs
cat core.js safra-test.js | node
cat core.js economy-test.js | node
cat core.js time-test.js | node
node economy-ui-test.cjs
bash ferramentas/testar.sh saves
git diff --check
```

```bash
# Exemplos de integração no ambiente local de ensaio com PostgreSQL.
set -eo pipefail
node servidor/testes/online-test.cjs
node servidor/testes/convivencia-test.cjs
node servidor/testes/auditoria-test.cjs
node servidor/testes/central-test.cjs
node servidor/testes/central-telas-test.cjs
python3 chat-desempenho.py
# Antes de fechar uma versão, com as dependências do projeto disponíveis.
bash ferramentas/testar.sh tudo
```

```bash
# Exemplos de medição. Guarde os resultados em local persistente antes de fechar a sessão.
set -eo pipefail
d=$(mktemp -d)
echo "$d"
cat core.js ferramentas/safra.js | node > "$d/def.json"
cat core.js ferramentas/risco-safra.js | SEMENTE=71 node > "$d/risco.json"
SEMENTES=23 PROCESSOS=2 bash ferramentas/bienio.sh "$d/validacao" core.js ativo casual
DIAS=90 SEMENTE=71 bash ferramentas/perfis-safra.sh "$d/perfis"
```

Esses exemplos reproduzem recortes. A caixa A25 exige ampliar a execução. Consulte `docs/0.83.0/ECONOMIA.md` para os insumos históricos do relatório. Registre se turnos dos rivais estavam habilitados, se houve batalhas e se as sementes foram reservadas. Nunca complete uma série ausente com números inventados.

### Formato obrigatório de evidência

Grave uma nota reproduzível por caixa ou ensaio em `docs/evidencias/economia/`. Sugestão de nome `A00.01-revisao-curta.md`. Duas caixas podem usar o mesmo relatório se houver resultados individualizados por ID. Não publique saídas brutas com credenciais, conversas ou dados de contas. Resuma os resultados e referencie o local autorizado dos dados necessários. A evidência deve permanecer acessível depois de fechar a sessão.

```text
ID e título da caixa
Data e hora UTC, agente, branch, revisão de base e versão das regras
Arquivos alterados e identificação do diff avaliado
Objetivo, critério fixado antes da mudança e casos obrigatórios
Comportamento anterior, reprodução e causa confirmada
Correção integrada ou demonstração de que o comportamento já era correto
Ambiente, versões, contas de ensaio, cenários, duração e sementes
Comandos exatos, códigos de saída, quantidade aprovada, falhas e testes ignorados
Comparação antes/depois, unidades, amostra, denominadores e incerteza
Efeito sobre outras frentes, regressões, dados existentes e estratégia de reversão
Caminho das tabelas, capturas, logs sanitizados e testes de regressão
Veredito e justificativa, pendências e próxima ação reproduzível
```

### Diário de execução

Acrescente uma linha por mudança de estado imediatamente abaixo da tabela. Preserve as anteriores em ordem cronológica. Use UTC no formato `AAAA-MM-DDTHH:MMZ`. O ID deve ser literal, sem formatação. A revisão pode ser o hash de base acompanhado da identificação do diff registrada na evidência. Para caminhos use texto simples relativo à raiz. Evite o caractere de separação de coluna nos campos.

Estados aceitos no diário são `EM ANDAMENTO`, `FALHOU`, `BLOQUEADO`, `REABERTO` e `APROVADO`. Só o último estado da caixa vale. Em linhas ainda sem evidência, use um traço na coluna Evidência. Para suspender aprovações posteriores, lance REABERTO para cada caixa suspensa. Se houver interrupção, registre o comando de retomada e atualize o quadro inicial. O diário começa vazio de propósito.

| ID | UTC | Agente | Revisão | Estado | Resultado ou impedimento | Evidência | Próximo passo |
|---|---|---|---|---|---|---|---|
| A00.01 | 2026-12-30T14:12Z | Codex | 633e6ca | APROVADO | HEAD e origin/main idênticos, árvore limpa e diário inicial vazio | docs/evidencias/economia/A00.01.md | Inventariar versões e vincular 29 frentes aos fontes e testes |
| A00.02 | 2026-12-30T14:12Z | Codex | 4a17155 | EM ANDAMENTO | Critério definido de 29 frentes sem lacuna, versões conferidas nos fontes | — | Verificar caminhos, versões e testes existentes |
| A00.02 | 2026-12-30T14:13Z | Codex | 4a17155 | APROVADO | 29/29 frentes em ordem com caminhos e versões conferidos | docs/evidencias/economia/A00.02.md | Preparar o ensaio de referência isolado |
| A00.03 | 2026-12-30T14:13Z | Codex | 4b11c28 | EM ANDAMENTO | Critério prévio de motor, saves, preparação e ensaio online locais sem falha de diagnóstico | — | Executar o motor e os saves antes das provas online |
| A00.03 | 2026-12-30T14:15Z | Codex | 4b11c28 | EM ANDAMENTO | Falha anterior no HUD, rotina do Conselho ausente no ensaio. Cenário atualizado passou isoladamente | — | Concluir motor, saves e integração. Repetir cada falha e conferir os arquivos gerados |
| A00.03 | 2026-12-30T14:20Z | Codex | 4b11c28 | APROVADO | 127 casos após três repetições, 43 saves e cinco integrações locais | docs/evidencias/economia/A00.03.md | Isolar cenários de chat, produção e retomada |
| A00.04 | 2026-12-30T14:20Z | Codex | 08805aa | EM ANDAMENTO | Exigir sequência moldura e chat com teste, 12 h por lote, reconexão e relógio repartido. Distinguir hipótese de observação | — | Executar chat-desempenho.py e confirmar o cenário reproduzido |
| A00.04 | 2026-12-30T14:23Z | Codex | 08805aa | FALHOU | Dois saltos de dez anos excederam 4 s, inclusive 4.190 ms isolado. Chat, produção e sete retomadas passaram | docs/evidencias/economia/A00.04.md | Perfilar simulate e reproduzir o estado com relógio fixo antes de otimizar |
| A00.04 | 2026-12-30T14:29Z | Codex | 08805aa | APROVADO | Retomada otimizada, 24 estados idênticos, duas séries abaixo de 4 s, 15 testes e 43 saves, 9 regressões e chat remontado a 53 FPS | docs/evidencias/economia/A00.04.md | Fixar protocolo de aceitação por perfil e segurança antes da calibração |
| A00.05 | 2026-12-30T14:29Z | Codex | 61cf4a9 | EM ANDAMENTO | Exigir protocolo versionado com dez perfis, nove horizontes, oito metas, conjuntos independentes e reprovação de falhas de integridade. Testar parâmetros ausentes e sobreposição de sementes | — | Conferir perfis da Safra, versionar os limites e validar cobertura e rejeições |
| A00.05 | 2026-12-30T14:30Z | Codex | 61cf4a9 | EM ANDAMENTO | Corrigi duplicação do diário dentro do exemplo Bash pelo auxiliar local. Verificador restaurado literalmente da base e executado diretamente do Markdown | — | Registrar e verificar limites das dez populações |
| A00.05 | 2026-12-30T14:31Z | Codex | 61cf4a9 | FALHOU | Validador rejeitou a fronteira permitida de 450 dias entre Castelo 35 e 40 | — | Permitir somente contato de extremos e testar sobreposição real |
| A00.05 | 2026-12-30T14:33Z | Codex | 61cf4a9 | APROVADO | Protocolo v1 registrado, 30 grupos planejados, 12 mutações e 60 medições inválidas rejeitadas, dois orçamentos verificados | docs/evidencias/economia/A00.05.md | Inventariar comandos e fontes de emissão, consumo, transferência e estorno |
| A22.01 | 2026-12-30T14:33Z | Codex | cc4b1e0 | EM ANDAMENTO | Exigir cobertura de todos os comandos do motor e entradas online, inclusive fluxos automáticos, colunas completas, teste de omissão e referências a arquivos reais | — | Extrair catálogos de comandos, rotas e gatilhos do servidor e conferir efeitos e identificadores |
| A22.01 | 2026-12-30T14:39Z | Codex | cc4b1e0 | APROVADO | 124 linhas, 83 ordens públicas, 163 entradas com variantes e 42 gatilhos ou continuações, cinco controles negativos | docs/evidencias/economia/A22.01.md | Reproduzir contabilidade de lotes, tributos e consumo em relógios fracionados |
| A22.02 | 2026-12-30T14:39Z | Codex | 0b3a62d | EM ANDAMENTO | Exigir zero resíduo em unidades nativas de caixa, lotes, tributos e manutenção. Comparar passo único e partições irregulares, vários lotes, bônus, reserva e restauração | — | Reproduzir diferença com produção inferior ao consumo e confrontar watchFlows, tributos e retirada |
| A22.02 | 2026-12-30T14:41Z | Codex | 0b3a62d | FALHOU | Diferença no agregado de 219 unidades de 1/3600000 de comida e por lote de -667 e +448 ao comparar um salto com 997 de 17 ms | — | Exigir paridade de estoque e manutenção em passo único e série, conferindo os dois livros antes de alterar o motor |
| A22.02 | 2026-12-30T14:45Z | Codex | 0b3a62d | FALHOU | O ensaio PostgreSQL encontrou 216000000 frações adicionais no lote de madeira, concessão da primeira obra omitida da matriz | — | Reabrir A22.01 e discriminar madeira e comida das primeiras obras |
| A22.01 | 2026-12-30T14:45Z | Codex | 0b3a62d | REABERTO | Prova online mostrou duas concessões na conclusão de obra sem linha específica. A22.02 suspensa com diff preservado | docs/evidencias/economia/A22.01.md | Exigir as duas emissões e verificar todas as escritas diretas em stock |
| A22.01 | 2026-12-30T14:45Z | Codex | 0b3a62d | APROVADO | Revisão de todas as atribuições em stock. Matriz agora com 126 linhas, 44 gatilhos e sete testes de mutação | docs/evidencias/economia/A22.01.md | Retomar a conciliação das primeiras concessões na A22.02 |
| A22.02 | 2026-12-30T14:45Z | Codex | 0f5cc39 | EM ANDAMENTO | Matriz restaurada, manter zero resíduo e exigir 60 madeiras e 350 comidas em lançamentos de estreia apenas | — | Instrumentar as conclusões iniciais e repetir a prova PostgreSQL |
| A22.02 | 2026-12-30T19:21Z | Codex | 0f5cc39 | EM ANDAMENTO | Retomada em 0f5cc39, origin/main 633e6ca. Primeira concessão e produção separadas em PostgreSQL com 540 intervalos, falha, reenvio e reinício. Última regressão anterior à estreia 15 testes e 43 saves | — | Reexecutar testes selecionados com concessões e regressões online em banco local |
| A22.02 | 2026-12-30T19:22Z | Codex | 0f5cc39 | FALHOU | Caso adverso adicional de dez anos e 1000001 soldados acima da capacidade atual. Caixa igual, foodCarry divergiu em 23 frações | — | Limitar produtos inteiros intermediários, preservar viradas de período e comparar 3650 dias |
| A22.02 | 2026-12-30T19:26Z | Codex | 0f5cc39 | APROVADO | Lotes sem diferença em 997 passos, 12 cenários, dez anos e 540 intervalos online. 15 testes, 43 saves, seis integrações, chat a 59 FPS | docs/evidencias/economia/A22.02.md | Mapear trajetos e testar conservação de cargas com interrupção, devolução e retorno |
| A22.03 | 2026-12-30T19:26Z | Codex | f345a76 | EM ANDAMENTO | Exigir identificação da carga e origem, conservação por recurso e tropa da partida até a volta em coleta completa, disputa, retirada, PvE, PvP, apoio e caravana. Incluir falhas, salvamento e reenvio | — | Conferir j.loot, j.load, j.saque, j.allyLoot, baixas e estados out/hold/back no motor e no servidor |
| A22.03 | 2026-12-30T19:28Z | Codex | f345a76 | FALHOU | Duas disputas com lugar livre na jazida reduziram o conjunto de 7008 para 7002 de madeira. Em ponto cheio a reposição pode ainda ser limitada pelo teto | — | Devolver também o saque anterior excedente, registrar a parcela limitada, observar as etapas e testar os dois casos |
| A22.03 | 2026-12-30T19:33Z | Codex | f345a76 | EM ANDAMENTO | Retomada após teste duplo de disputa, carga mista e quatro devoluções ou entregas de caravana. Exigir também duas contas no PostgreSQL com falha, reinício e reenvio sem diferenças por recurso. | — | Testar persistência da carga e executar regressões. |
| A22.03 | 2026-12-30T19:36Z | Codex | f345a76 | APROVADO | Corrigida perda de seis madeiras na segunda disputa. Duas contas, reenvio e dois reinícios com conservação exata. 23 testes, 43 saves e cinco integrações passaram. | docs/evidencias/economia/A22.03.md | A22.04 · registrar critérios de itens, reservas e resgates. |
| A22.04 | 2026-12-30T19:36Z | Codex | 698601d | EM ANDAMENTO | Antes de alterar, exigir para cada via de criação e baixa de item, pacote, baú, correio e reserva diferença zero em quantidade e recursos. Testar ao menos uma abertura simples e em lote, teto, repetição, migração, falha e retomada online, sem valor duplicado. | — | Rastrear as operações e reproduzir lacunas na base. |
| A22.04 | 2026-12-30T19:38Z | Codex | 698601d | FALHOU | Na base 698601d, cat core.js contabilidade-itens-test.js enviado ao Node saiu 1. Abrir supplies não publicou a baixa do baú nem as três entradas de pacote. | — | Adicionar contas de mochila, anexo e reserva, sem alterar o valor das recompensas. |
| A22.04 | 2026-12-30T19:41Z | Codex | 698601d | FALHOU | Teste PostgreSQL encontrou 12 tipos de anexos de boas-vindas da cidade fundadora provisória antes da entrada da primeira conta. Cidade ausente do mapa e do saldo. | — | Excluir lançamentos do preparo descartado do reino novo. Revalidar primeira conta e retomada. |
| A22.04 | 2026-12-30T19:45Z | Codex | 698601d | FALHOU | Os 40 casos passaram. Novo teste de pacote Madeira com pilha cheia falhou no estorno. Antes 100000, depois 99999, sem uso. A entrega truncava, o recibo declarava o total. | — | Reservar excesso no correio e estornar só a parcela entregue. Cobrir resgate, repetição e histórico compactado. |
| A22.04 | 2026-12-30T19:45Z | Codex | 698601d | EM ANDAMENTO | 40 aberturas, seis pacotes de ensaio, estorno antes e depois do resgate, repetição após 120 recibos e primeira conta passaram. PostgreSQL confirmou reenvio e 200 madeiras. Quatro perfis em D1 e D7 sem resíduo. | — | Conferir regressão final com loja, ensaio de pagamentos e nova montagem antes da aprovação. |
| A22.04 | 2026-12-30T19:48Z | Codex | 698601d | APROVADO | 40 aberturas, seis pacotes e estorno antes e depois do resgate. Cinco trajetórias sem diferença em dez marcos. PostgreSQL confirmou débito único e 31 testes e 43 saves passaram. | docs/evidencias/economia/A22.04.md | A22.05 · definir provas de moedas, contribuições, fundo, aceleração e taxas. |
| A22.05 | 2026-12-30T19:48Z | Codex | 53d9142 | EM ANDAMENTO | Exigir saldo inicial mais lançamentos igual ao final para Moeda Real, dívida, cooperação individual e fundo de aliança. Provar conversões e taxas por unidade, concessão e uso de cada acelerador, tempo nominal, efetivo e excesso. Testar teto, repetição, estorno, falha e retomada, sem resíduo. | — | Localizar escritas e reproduzir lacunas no servidor e no simulador. |
| A22.05 | 2026-12-30T19:50Z | Codex | 53d9142 | FALHOU | Mercado 4, 300 de madeira a 31%, recebeu 206 em vez de 207. Mercado 15, envio de 600 a 19,5% perde uma unidade. Produto binário truncado. Em 440000 casos por modalidade, 92 trocas de peso 1 e 12 envios divergiram. | — | Exigir zero nos mesmos 880000 casos, além dos doze pares e da prévia, valores e tempos por categoria. |
| A22.05 | 2026-12-30T19:54Z | Codex | 53d9142 | FALHOU | Contabilidade de duas contas fechou no PostgreSQL. Comparação estrita de recibo reaberto falhou. A doação sem ferro gerou -0 na memória e 0 em JSON. | — | Normalizar zero no livro antes do recibo. Repetir a mesma comparação sem relaxar o teste. |
| A22.05 | 2026-12-30T19:56Z | Codex | 53d9142 | EM ANDAMENTO | Após interrupção do executor, diff preservado. PG e mercado-valores-test.py passaram com a correção do recibo. A22.05-mercado.jpg arquivada. No dia 7, 125 e 170 aceleradores sem resíduo. | — | Conferir resultado da repetição de node ferramentas/testes-relevantes.cjs em ../scratch/a22/fim5.log (PID 92656). Rodar integrações finais e registrar evidência. |
| A22.05 | 2026-12-31T01:41Z | Codex | 53d9142 | APROVADO | 880000 liquidações, 12 pares, 13 aceleradores, 42 testes e 43 saves. Seis suítes PG, laboratório de loja e toque no Mercado passaram. Pausa solicitada para passagem a outra IA. Sem processo de teste pendente. | docs/evidencias/economia/A22.05.md | A22.06 · ler docs/RETOMADA_ECONOMIA.md, registrar critério e conciliar despesas e estornos com sua origem. Não avançar sem prova. |
| A22.06 | 2026-12-31T01:43Z | Codex | 6b093ab | EM ANDAMENTO | Antes da alteração exigir diferença zero por material em obra, estudo, treino, cura, promoção, equipamento, reparo, cancelamento e reembolso. Uma referência por débito e estorno, inclusive agendamentos, migração, teto, falha e reenvio online. | — | Rastrear lançamentos e reproduzir perda ou duplicação no cancelamento. |
| A22.06 | 2026-12-31T01:44Z | Codex | 6b093ab | FALHOU | Teste custos-test.js na base 6b093ab saiu 1. Agenda duplicada devolveu 9003480 em vez de 9000000 de madeira. Forja em arsenal cheio trunca materiais quando a mochila está no limite. | — | Vincular débito e baixa à ordem paga original. Não creditar duplicatas. Resgatar excesso de material pelo correio. |
| A22.06 | 2026-12-31T01:49Z | Codex | 6b093ab | FALHOU | As duas campanhas de 7 dias fecharam, mas a saída de marcha gratuita criou uma falsa rubrica pagamento/legado com quatro zeros. | docs/evidencias/economia/A22.06.md | Reservar legado para recuperação e repetir os testes e campanhas sem rubrica falsa. |
| A22.06 | 2026-12-31T01:49Z | Codex | 6b093ab | EM ANDAMENTO | Teste específico aprovado incluindo a saída de marcha. A primeira bateria já cobriu 43 saves e o estorno de 28 de 35 após falha. | docs/evidencias/economia/A22.06.md | Conferir sel6b.log, build6b.log e extra6b.log no diretório temporário ../scratch/a22. Verificar ausência de pagamento/legado nas duas campanhas. |
| A22.06 | 2026-12-31T01:51Z | Codex | 6b093ab | FALHOU | Repetição do seletor falhou em recovery-fuzz-test.js com sem reparo base.0 10. A remoção de uma coordenada passa por every em vetor esparso. | docs/evidencias/economia/A22.06.md | Validar as duas posições, adicionar caso fixo e repetir a mesma bateria. |
| A22.06 | 2026-12-31T01:51Z | Codex | 6b093ab | EM ANDAMENTO | Corrigidos buraco de coordenada e referência compartilhada. Teste dedicado de cidade danificada com obra paga passou. A bateria completa roda novamente. | docs/evidencias/economia/A22.06.md | Conferir ../scratch/a22/final6c.log e extra6c.log. Somente após saída 0 registrar veredito e marcar. |
| A22.06 | 2026-12-31T01:53Z | Codex | 6b093ab | APROVADO | Agenda sem duplicar 3480 de madeira. Forja devolve inclusive excesso. Estorno único de 28 após débito de 35. Bateria final 22 testes, 43 saves, sete integrações e duas trajetórias. | docs/evidencias/economia/A22.06.md | A22.07 · separar movimentos administrativos, compensações, compras simuladas e IA. |
| A22.07 | 2026-12-31T01:53Z | Codex | 09fe9d8 | EM ANDAMENTO | Antes da mudança exigir que cada lançamento tenha exatamente uma origem. A soma das origens deve reproduzir o total por conta. Comprovar ensaio administrativo, compensação, compra simulada e IA sem inflar a série orgânica, inclusive após falha e reinício. | — | Inspecionar origens do livro e do simulador. |
| A22.07 | 2026-12-31T01:56Z | Codex | 09fe9d8 | FALHOU | Em 09fe9d8 dois créditos iguais de dez madeiras a jogador e bot chegam ao observador com origem indefinida. Arquivo origens-test.js saiu 1. | — | Identificar o agente no motor, manter a partição no lote PG e no simulador. Bloquear vazamento entre operações. |
| A22.07 | 2026-12-31T01:58Z | Codex | 09fe9d8 | EM ANDAMENTO | Retomada após compactação. Motor distingue créditos iguais, falta validar persistência e reconciliação. | — | Validar PG e campanhas. |
| A22.07 | 2026-12-31T02:03Z | Codex | 09fe9d8 | APROVADO | 36 testes, 43 saves, nove integrações PG e ensaio da loja. Três pacotes isolados. Diferença zero em duas campanhas e no caixa do reino. | docs/evidencias/economia/A22.07.md | A22.08 validar posições com duas contas, falha e restauração. |
| A22.08 | 2026-12-31T02:03Z | Codex | 92ba033 | EM ANDAMENTO | Comparar duas contas humanas, fundo da aliança e agregado de reino em PG. Por conta e material exigir resíduo zero, inclusive falha entre débito e crédito, nova tentativa, restauração, reenvio simultâneo e reconexão. Injetar divergência unitária e exigir detecção. | — | Reproduzir lacuna e medir posições completas. |
| A22.08 | 2026-12-31T02:04Z | Codex | 92ba033 | FALHOU | Na base 92ba033 há apenas agregados no painel. Trocar uma madeira entre titulares preserva o total. Primeiro teste de saldos interrompido por ausência do módulo de conciliação antes de executar o cenário. | — | Adicionar conferência local exata por titular e validar contra o livro PG. |
| A22.08 | 2026-12-31T02:07Z | Codex | 92ba033 | APROVADO | Dois titulares, fundo e reino. Sete cortes com resíduo zero, três desvios unitários detectados. Onze testes PG. | docs/evidencias/economia/A22.08.md | A22.09 calcular distribuição e atividade. |
| A22.09 | 2026-12-31T02:07Z | Codex | 60270ae | EM ANDAMENTO | Sobre estoque disponível por material calcular média, mediana, P90/P99 por posto, participação do topo de 10%, Gini e riqueza média por nível e por ativo nas últimas 24h, 7 e 30 dias. Validar vazio, 1, igualdade, concentração, 100 valores conhecidos, duplicata, IA e limites de tempo, erro menor que 1e-10. Exigir PG e sigilo. | — | Verificar dados de atividade do painel e comparar com oráculo. |
| A22.09 | 2026-12-31T02:08Z | Codex | 60270ae | FALHOU | Na base 60270ae, distribuição 1 a 100 arredondava a média a 51 e tomava o 50º valor como mediana. Teste saiu 1, esperados 50,5. Ausentes Gini e coortes. | — | Calcular no servidor e validar na Central. |
| A22.09 | 2026-12-31T02:10Z | Codex | 60270ae | APROVADO | Média e mediana 50,5. Gini 0,33 e topo 955 de 5.050. Oito testes e Chromium com três contas, sem divergência. | docs/evidencias/economia/A22.09.md | Definir alertas de revisão A22.10. |
| A22.10 | 2026-12-31T02:11Z | Codex | 83db896 | EM ANDAMENTO | Triagem humana, sem punição. Ontem UTC maior que 3 vezes a mediana de 5 dias positivos e meio dia de produção potencial. Em 10 ou mais ativos semanais de castelo 5 ou superior, maioria estrita acima de 30 dias de produção ou até a reserva alimentar em déficit. Duplicação por segundo estorno positivo da mesma fila na cidade. Exigir 4 sinais sintéticos, zero alarmes no controle, limites, transferências, amostra curta e fontes externas. Validar painel e sigilo. | — | Reproduzir ausência de alertas e integrar leitura. |
| A22.10 | 2026-12-31T02:12Z | Codex | 83db896 | FALHOU | Em 83db896 o relatório retornou undefined no controle sem sinais. Teste de alertas saiu 1. | — | Integrar os quatro detectores e os controles. |
| A22.10 | 2026-12-31T02:13Z | Codex | 83db896 | APROVADO | Quatro sinais detectados e zero alertas em mil controles, semente 71. Nove testes e Chromium. Revisão humana, sem sanção automática. | docs/evidencias/economia/A22.10.md | A25.01 comparar comandos reais no laboratório e no servidor de ensaio. Começar pela prova no diário. |
<!-- FIM DO DIÁRIO -->

### Verificação mecânica do checklist

Depois de editar, rode o bloco inteiro em Bash na raiz do projeto, com Python 3. O verificador lê este arquivo, confere a sequência, o diário e a existência das notas de aprovação. Ele não altera o projeto, não julga a veracidade de uma nota e não impede commits. A revisão técnica das evidências continua obrigatória. Não aprove o próprio item pela simples execução deste verificador.

```bash
python3 - <<'PY'
from pathlib import Path
import re
from datetime import datetime

def exigir(ok, motivo):
    if not ok:
        raise SystemExit("ERRO · " + motivo)

raiz = Path.cwd().resolve()
texto = (raiz / "docs/PROMPT_MESTRE_ECONOMIA.md").read_text(encoding="utf-8")
def trecho(inicio, fim):
    exigir(inicio in texto and fim in texto, "seção ausente")
    return texto.split(inicio, 1)[1].split(fim, 1)[0]

bloco = trecho("\n## Checklist de execução\n", "\n## Roteiro técnico para cada sessão\n")
grupos = "A00=5 A22=10 A25=9 A26=8 A99=1 B01=8 B02=6 B03=4 B11=6 B12=4 B99=1 C04=5 C05=5 C06=5 C07=5 C99=1 D08=7 D09=6 D10=3 D99=1 E13=4 E14=5 E15=5 E99=1 F16=5 F17=6 F18=8 F19=4 F99=1 G27=10 G99=1 H20=5 H21=7 H99=1 I23=7 I24=6 I28=6 I29=7 I99=1"
ids = []
for par in grupos.split():
    prefixo, total = par.split("=")
    ids.extend(f"{prefixo}.{i:02d}" for i in range(1, int(total)+1))
caixas = re.findall(r"^- \[([ xX])\] \*\*([A-I]\d{2}\.\d{2})\*\* · .+$", bloco, re.M)
exigir([chave for _, chave in caixas] == ids and bloco.count("- [") == len(ids),
       "caixa removida, duplicada, fora de ordem ou com formato inválido")
diario = trecho("\n|---|---|---|---|---|---|---|---|\n", "<!-- FIM DO DIÁRIO -->")
ultimo = {}
for linha in diario.strip().splitlines():
    if not linha.strip():
        continue
    col = [v.strip() for v in linha.strip().strip("|").split("|")]
    exigir(len(col) == 8 and all(col), "linha incompleta no diário")
    chave, data, agente, revisao, estado, resultado, prova, proximo = col
    exigir(chave in ids, "ID desconhecido " + chave)
    datetime.strptime(data, "%Y-%m-%dT%H:%MZ")
    exigir(estado in {"EM ANDAMENTO", "FALHOU", "BLOQUEADO", "REABERTO", "APROVADO"},
           "estado desconhecido " + chave)
    if estado == "APROVADO":
        pendente = next((k for k in ids[:ids.index(chave)]
                         if ultimo.get(k, ("", ""))[0] != "APROVADO"), None)
        exigir(pendente is None, f"diário aprovou {chave} antes de {pendente}")
    ultimo[chave] = (estado, prova)
aberto = None
aprovadas = 0
for marca, chave in caixas:
    estado, prova = ultimo.get(chave, ("", ""))
    if marca == " ":
        aberto = aberto or chave
        exigir(estado != "APROVADO", "registrar reabertura ou conferir marcação de " + chave)
        continue
    exigir(aberto is None, f"{chave} foi marcada antes de {aberto}")
    exigir(estado == "APROVADO", "sem aprovação no diário para " + chave)
    nota = (raiz / prova).resolve()
    exigir(not Path(prova).is_absolute() and raiz / "docs/evidencias/economia" in nota.parents
           and nota.is_file() and nota.suffix == ".md"
           and chave in nota.read_text(encoding="utf-8"), "falta nota identificada de " + chave)
    aprovadas += 1
print(f"{aprovadas}/{len(ids)} caixas marcadas com registro")
print("Primeira pendência", aberto or "nenhuma, conferir relatório final")
PY
```

### Encerramento da sessão

Antes de responder, confirme que o quadro, o diário, as caixas, o diff e as evidências concordam. Informe em português, de forma breve, o ID trabalhado, diagnóstico, alteração concreta, métricas, testes executados, limitações, arquivos modificados e primeira caixa aberta. Em caso de bloqueio, explique a dependência exata e o ponto de retomada. Não declare que uma alteração local chegou à main.

No fecho final, anexe relatório com fórmulas, coeficientes, tabelas de evolução, curvas de produção, recuperação militar, comparação F2P e pagantes, custos, distribuição de recursos, indicadores de inflação, riscos, fontes e testes. Diferencie laboratório, servidor de ensaio, produção, navegador, emulador e aparelho físico. Verifique `git status -sb` e a revisão publicada, se houver.

Quando a entrega incluir versão autorizada, siga `docs/BUILD.md`. Preserve o pacote `br.com.valedouro.coroas.v2`, aumente o versionCode conforme o projeto e use o certificado oficial existente. Confirme revisão, execução do fluxo, assinatura, SHA-256 e instalação sobre a versão anterior. Só informe links efetivamente verificados. Se algum critério obrigatório permanecer sem prova, mantenha o fecho aberto.
