# Colheita · estudo econômico

## Antes das alterações

Base 953c1ab, motor 0.82.0. A auditoria reproduzível em `ferramentas/safra.js` calcula a cadeia de um exemplar por tipo. Entre os castelos 26 e 30, os pré-requisitos novos e o castelo somam 98,42 dias de trabalho bruto e exigem 118,405 milhões de madeira e 106,155 milhões de comida. Do 36 ao 40, 326,74 dias de trabalho e 406,548 e 298,772 milhões. Não são dias corridos, pois há pesquisa, agenda, bônus e três filas.

A serraria e a fazenda 30 entregam 6.036/h por lote. A melhoria custa 1.019.044 do recurso complementar e acrescenta apenas 288/h. Retorno de 3.538 h. Para pedreira e mina são 7.151 e 9.436 h com pesos de reposição 1, 1, 6, 12, definidos pela razão das taxas básicas de nível um. São pesos de planejamento, não uma cotação de comércio. Capacidade inicial de dez horas, perda potencial de quatro horas por dia com duas retiradas pontuais a cada 12 h. A previsão de financiamento tratava comida bruta como líquida e não percebia déficit militar. VIP 1 gratuito por 30 dias, conclusão de 60 s. Os seis primeiros prêmios de nível juntos liberavam 12 h universais.

## Pesquisa

Fontes primárias de apresentação, consultadas na Google Play. Descrições promocionais confirmam a presença de mecânicas, sem comprovar taxas de progressão. Avaliações são percepções individuais, sem representatividade estatística.

- [Clash of Kings](https://play.google.com/store/apps/details?id=com.hcg.cok.gp&hl=en) relaciona tropas, pesquisa, momento do ataque e campanha de aliança. Para produção e custo, a base já distingue células de guias de fãs e interpolação em [Referências](../REFERENCIAS.md). Fandom recusou a nova consulta. Não há APK de referência validado.
- [Rise of Kingdoms](https://play.google.com/store/apps/details?id=com.lilithgame.roc.gp&hl=en) descreve despacho para coleta e expansão por alianças. O [guia independente](https://riseofkingdomsguides.com/farm/) relaciona tropas, comandantes e território. Comparar carga com tempo completo do percurso.
- [King of Avalon](https://play.google.com/store/apps/details?id=com.funplus.kingofavalon&hl=en) destaca cooperação. Há queixa de bloqueio por requisitos de atualização. Auditar a cadeia completa.
- [Lords Mobile](https://play.google.com/store/apps/details?id=com.igg.android.lordsmobile&hl=en) combina artefatos e guildas. Avaliação menciona diferença entre contas gratuitas e pagantes. Medir a vantagem acumulada.
- [Evony](https://play.google.com/store/apps/details?id=com.topgamesinc.evony&hl=en) combina construção, treino e diplomacia. Preservar múltiplos caminhos de abastecimento.
- [State of Survival](https://play.google.com/store/apps/details?id=com.kingsgroup.sos&hl=en) relaciona coleta com abrigo, defesa e treino. Medir custo de reposição após ataques.
- [Whiteout Survival](https://play.google.com/store/apps/details?id=com.gof.global&hl=en) liga recursos e gestão dos sobreviventes. A [tabela comunitária da Fornalha](https://www.whiteoutsurvival.wiki/buildings/furnace/) lista 10, 30 e 60 minutos nos níveis 5, 6 e 7, com requisitos distintos. Não extrapolar essa razão ao restante do jogo.

As fontes consultadas não comprovam tabelas completas de VIP, hospital, consumo, eventos, preços ou dias F2P dos sete jogos. Todos os alvos são decisões próprias.

## Mapa de fluxos

- Produção em domain.ts, por lote, estoque em milionésimos de hora de trabalho (3.600.000 frações por unidade). A retirada move valor já produzido. O consumo de tropas ativas inclusive em marcha debita comida. Feridos não consomem até voltar.
- Obras e cancelamento, agenda, pesquisa, tropas, promoção, cura e armadilhas usam os planos do motor. Devolução parcial é estorno. Academia, comandantes, equipamento, VIP, corte e Conselho alteram eficácia, não constituem depósitos.
- Coleta reserva o ponto na chegada e devolve a parcela não trabalhada. Saque transfere do defensor à marcha. Retorno liquida carga, sem presumir nova emissão. Tributos, acampamentos e caçadas são fontes do mundo. Vigor limita tentativas. Cura e perdas consomem valor.
- História, missões, calendário, eventos, correio, conquistas e loja entregam itens, moedas, recursos ou tempo. Abrir pacote ou gastar acelerador é conversão. Doações movem para o fundo, geram mérito e financiam pesquisa ou torres. Mercado troca com deságio. Legado consome excedentes no 40. Administração, pagamentos simulados e compensações devem ser separados do ganho orgânico. Cobrança real permanece bloqueada.

## Implementação e calibração

A versão 0.83.0 usa regras 2027-01-07.1 e revisão de economia 3. O motor lê uma configuração global congelada. Mudanças econômicas não dependem de perfil, derrotas ou propensão a comprar. O aplicativo mostra estimativas. O mundo online valida e executa os comandos.

O [relatório](RESULTADOS.md) e os CSV nesta pasta são o registro das medições. Não são dados de jogadores. As metas dos castelos foram usadas como intervalos. A primeira aproximação comparou duração observada de cada trecho e distância entre centros dos intervalos. Para corrigir o tempo, a busca linear de 0,80 a 1,20 em passos de 0,01 penaliza a distância ao intervalo dividida pela meta inferior, ao quadrado, mais 0,05 do quadrado do desvio ao centro dividido pelo limite superior. Peso 1 para ativo e 0,25 para casual. O teste de sensibilidade sobre o primeiro ajuste deu erros 0,4081, 0,1591, 0,0431, 0,0399 e 0,0808 para escalas de 80, 90, 100, 110 e 120%. A escala uniforme ótima nesse modelo aproximado foi 105%. Como o ativo ainda entrava cedo na maioria das faixas, priorizamos os trechos intermediários, com ajuste manual por família e nova partida na semente 23. A função não otimiza inflação ou vantagem militar.

- Produção por lote é a tabela histórica multiplicada pelo fator interpolado em `RULES.safra.producao`, arredondada à unidade. Madeira segue 1, 1,18, 1,38, 1,55, 1,65 e 1,78 nos níveis 1, 5, 10, 20, 30 e 40. Comida segue 1, 1,25, 1,55, 1,85, 2 e 2,2 para absorver o sustento. Pedra segue 1, 1,10, 1,23, 1,36 e 1,52 em 1, 10, 20, 30 e 40. Ferro segue 1, 1,09, 1,2 e 1,45 em 1, 15, 25 e 40. A primeira fazenda e a primeira serraria continuam acessíveis gratuitamente. Mantidos os desbloqueios de até dez fazendas, dez serrarias, cinco pedreiras e cinco minas. Aumentar também o número de edifícios pressionaria os lotes e ampliaria a oferta.
- Armazenamento do produtor cobre 12 h antes de estudos. A hora de lotação global considera o último lote a encher. As previsões de receita extrapolam a taxa atual. O cálculo efetivo separa expirações de VIP e impulso e conclusões de filas. A reserva líquida do armazém tem limite próprio. Um custo que o saldo ainda não cobre e que excede o giro local não ganha previsão finita só pela produção.
- Custo produtivo é o histórico vezes o menor de 1 e (ganho horário ponderado × prazo / custo histórico ponderado). Aplica-se piso à unidade e preserva-se, por insumo, o valor do nível anterior quando maior. Por isso o prazo é alvo e o CSV mostra o valor realizado. Prazos de 12, 48, 96, 168, 240, 360, 480 e 600 h em 1, 10, 15, 20, 25, 30, 35 e 40. A ficha mostra retorno após entrega com bônus atuais. Para retorno desde o início, somar o tempo ocupado. No 30 são 360 h mais 19,28 h brutas de obra. O custo de adiar outra obra varia com a fila.
- Duração dos outros prédios segue a curva antiga multiplicada por `1 + peso × (fator − 1)`. Pesos 1 para castelo e muro, 0,65 para academia e armazém, 0,35 para os demais. Fatores nos níveis 3, 4, 5, 7, 10, 15, 20, 25, 30, 35, 40 são 1, 5, 10, 7, 4,5, 3,8, 2,7, 2,25, 1,91, 1,98, 1,9. Impõe-se duração não decrescente. Exceções explícitas do castelo de 4 a 10 em segundos ficam em `baseCastelo`. A mudança de 30 min no 4 para 27 h no 5 marca a saída do prólogo após liberar caçadas. Acompanhar abandono nessa transição.
- Frente de coleta cresce 0%, 15%, 28% e 40% nos castelos 10, 20, 30 e 40. Não afeta equipes pequenas abaixo da capacidade do ponto. A taxa da viagem divide a carga prevista pelo tempo no local mais duas vezes a ida. Se a marcha for interrompida, o retorno é recalculado. Não foi implantado ajuste dinâmico de densidade por população.
- Cada classe consome 1, 1, 2 ou 2 por hora, vezes 1 + 0,12 por degrau adicional. Arredondamento para cima na soma. A manutenção não baixa a comida em caixa além do menor entre o protegido e duas horas de sustento, nem aumenta saldos abaixo desse piso. A cura custa 30% da base de treino, antes de descontos específicos, com duração máxima de 70% da reposição pela mesma composição, respeitado um segundo. Mantidos 500 leitos por nível e os limites de exército e lotes. O teste de baixas mede custo e fila, sem inferir que toda conta consegue pagar os quatro insumos.
- VIP 1 por 30 dias, 120 s grátis. VIP 2 passa a 150 s. VIP 3 segue em 180 s. Níveis e benefícios constam em vip.csv. Mantidos os limites de conclusão por fila e as regras de treino e cura. Os seis prêmios iniciais de aceleração do governante somam 6 h. Pagamentos são simulados. Nenhum recibo real é processado. Mantidos limites mensais e catálogo.
- Após 90 dias sem interação, só em campanha local sem outros humanos ou expedição de caça ou reunião pendente, a recuperação agrupa turnos de administração dos rivais depois da primeira semana. Resolve chefes já presentes, omite surgimentos intermediários sem participantes e volta ao ciclo das duas semanas finais. A cronologia de jogadores, produção, marchas, itens e trabalhos não é abreviada. A retomada pode mudar decisões de IA após longa ausência.

## Limites e indicadores

Na validação, as oito faixas do ativo foram atingidas. A meta de avanço de seis dias em sete foi atendida em média no primeiro ano (337/365), mas não no segundo (250/365). A medição é diária e não prova regularidade em toda janela móvel. O perfil ativo completou 35 projetos de legado. No 90º dia o pagante frequente tinha 10,5% a mais de poder que o ativo F2P. Não há estimativa populacional de equidade.

A parcela interna de madeira foi alta. No ativo, 1.530.089.698 retirados contra 450.315.403 de retornos mistos. Dos dois fluxos combinados, 77,3% vieram dos lotes. A divisão de referência 35/35/15/10/5 não está demonstrada. Não somar novamente aberturas de pacotes como emissão. O ativo utilizou 1.975,9 h de aceleração em todas as filas e reteve 824,4 h. Só as filas de obras tiveram 51.072 h de capacidade. O objetivo de 10–20% da carga total não foi comprovado. Rastrear tempo recebido por fonte, saques em trânsito, estoque em itens e as pressões de pedra e ferro antes de outra rodada. A central mede caixa e potencial, não inflação líquida de todo o mundo.

## Reprodução e operação

Com Node 24, Bash e Python 3, depois de compilar o motor, use um diretório de trabalho externo. Para reproduzir a linha de base use o motor de 953c1ab e o roteiro correspondente. O diretório depois contém o ensaio intermediário antes de ajustar a duração, mantido no arquivo de evidências.

```sh
d=/tmp/safra
mkdir -p "$d"
node compile-core.cjs
cat core.js ferramentas/safra.js | node > "$d/def.json"
cat core.js ferramentas/risco-safra.js | SEMENTE=71 node > "$d/risco.json"
SEMENTES=23 PROCESSOS=2 bash ferramentas/bienio.sh "$d/validacao" core.js ativo casual
SEM_TURNOS=1 DIAS=90 bash ferramentas/perfis-safra.sh "$d/perfis"
cat core.js ferramentas/progressao.js | PERFIL=ativo LOJA=gratis SEMENTE=71 ESTILO=guerra DIAS=90 ANUAL=1 JSON=1 node > "$d/guerra-real.json"
python3 ferramentas/calibrar-safra.py "$d/def.json" "$d/depois/ativo-1.json" "$d/depois/casual-1.json"
python3 ferramentas/relatorio-safra.py "$d" "$d/relatorio"
```

A central Safra lê `GET /admin/central/economia` sob a autorização da central. Percentis usam posto superior. Concentração usa os maiores saldos de cada recurso, arredondando a quantidade de contas para cima. Não engloba IA, inventário ou marchas nos percentis. Fluxos abrangem o reino e a janela de sete dias do relógio simulado. As prévias de ±10 e ±20% são locais. Exporte dados antes de decidir. Não há edição econômica em produção pelo navegador. Para alterar regras, editar a configuração, subir RULES_VERSION, executar os roteiros, revisar as diferenças, publicar servidor e aplicativo compatíveis e monitorar.

Antes de instalar no servidor, seguir [operação](../SERVIDOR_ONLINE.md) para copiar e ensaiar restauração. Migrar a cópia em ambiente isolado, conferir saldos, filas, itens, recibos e expedições. A revisão 2 passa à 3 uma única vez. Não há DDL, conversão de recursos ou reembolso. Os custos já pagos e os finais agendados continuam valendo. A taxa nova vale desde o último instante processado pelo save. Não há divisão temporal por data histórica de publicação. Clientes antigos podem exibir previsões antigas e devem ser atualizados. Para reverter, preferir correção das curvas numa nova versão compatível com revisão 3. Voltar ao binário antigo requer cópia anterior e conciliação das operações posteriores. Não restaurar sobre movimentação nova sem reconciliação.
