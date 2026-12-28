# Auditoria do reino e plano de evolução

A 0.75.0 é uma etapa jogável. O mundo de 384 × 384, as dez províncias, a cidade em patamares, os 40 castelos, as partidas, o narrador e o motor compartilhado foram preservados. Os estados abaixo descrevem o que se pode usar hoje. “Completo” vale para a função indicada e o ambiente testado. As conclusões de diversão e retenção ainda precisam de jogadores reais.

## O que orientou a escolha

Na [descrição de Clash of Kings pela Elex](https://play.google.com/store/apps/details?id=com.hcg.cok.gp&hl=en_US), a formação depende do confronto entre infantaria, cavalaria, arqueiros e cerco. Em Coroas, o objetivo foi dar aos arqueiros uma decisão que faltava entre as quatro posturas. A [expedição semanal de guilda de Forge of Empires](https://support.innogames.com/kb/ForgeOfEmpires/en_DK/1147) inspirou uma meta com prazo e esforço compartilhado. O mutirão usa o sistema de doações já pago pelo membro. A [referência comunitária de território em Rise of Kingdoms](https://riseofkingdomsguides.com/rise-of-kingdoms-alliance-territory-guide/) sugere tratar a conexão entre posições como uma decisão política futura. Nomes, artes, custos e efeitos desta versão são próprios.

## Economia e progressão

| Sistema | Estado | Diagnóstico e decisão |
|---|---|---|
| Produção e horas fechadas | Funcional, mas precisa de refinamento | Os produtores já paravam quando cheios. O estoque central aceitava retiradas quase sem fim. O novo limite por material restringe a retirada e preserva o saldo. Conferir partidas com poucos armazéns. |
| Armazém, exposição e reserva | Funcional, mas precisa de refinamento | A proteção contra saque continua independente do limite de retirada. O painel separa protegido, exposto e cheio. Retorno de expedição ainda pode exceder a faixa. |
| Itens de recursos e baús | Parcialmente implementado | A abertura precisa de espaço. Carregamentos têm cota diária. Os fechados continuam guardáveis, e um carregamento cresce com a produção. Medir patrimônio fechado por idade antes de qualquer nova política. |
| Metas, missões iniciais e Poço | Funcional, mas precisa de refinamento | Havia concentração de recursos nas primeiras etapas e piso fixo até para ferro. Curva corrigida sem reduzir itens concedidos nem alterar o tutorial. Avaliar a primeira hora com novatos. |
| Custos, desbloqueios, agenda e filas | Funcional, mas precisa de refinamento | O ritmo passa de horas a meses. Os 48 lotes impõem escolhas. O simulador ainda repete tentativas sem lote em cidades cheias. Sugerir expansão útil ou substituição com prévia. |
| Coleta, carga, marcha e esgotamento | Funcional, mas precisa de refinamento | Carga, duração e estoque são distintos. Os recursos mudam de aparência e mostram posse. A oferta não responde a uma população de centenas de pessoas. |
| Comida, treino, promoção e cura | Funcional, mas precisa de refinamento | Consumo descontado sem matar o exército. Hospital e recuperação após baixas existem. Medir dias para recompor a mesma composição após derrotas PvP comparáveis. |
| Mercado, caravanas, saques e trocas | Inadequado para multiplayer real | Regras e limites locais não medem fluxos circulares entre contas. Registrar origem, destino, volume líquido e concentração de pares antes de abrir transferências públicas. |
| Equipamentos e materiais | Parcialmente implementado | Forja, equipar, aprimorar e reciclar existem. O roteiro econômico não cobre todas as receitas. Falta comparar opções de conjunto e configurações vinculadas à marcha. |
| VIP e conclusão gratuita | Funcional, mas precisa de refinamento | VIP 1 por 30 dias, janela inicial de 120 s e exigência crescente preservados. Testar tempo economizado por fila ao longo de vários meses. |
| Aceleradores e ofertas | Desequilibrado | Há acúmulo de horas no segundo ano e possibilidade de converter estoque fechado muito tempo depois. Medir economia efetiva e distribuição por origem antes de rever ofertas. |
| Loja Real e pagamentos | Parcialmente implementado | Catálogo e ensaio local existem. Pagamento real desativado. Nenhuma venda direta de poder militar. |
| Dias, semanas e calendário | Parcialmente implementado | Tarefas e eventos já têm períodos. O mutirão reutiliza a semana do motor. Ainda faltam um calendário editorial e controle agregado de itens de eventos sobrepostos. |
| Desenvolvimento após o nível 40 | Parcialmente implementado | Três obras, dezoito marcos e manutenção voluntária. Sem bônus de ataque acumulável. Após completar as faixas, falta variar a demanda por estação. |

## Cidade, interface e exploração

| Sistema | Estado | Diagnóstico e decisão |
|---|---|---|
| Geografia e navegação | Funcional, mas precisa de refinamento | Mesmas coordenadas, relevo, estradas, busca e minimapa de províncias. A vegetação e o solo agora acompanham o material dos veios. Testar transições e gargalos nos limites de províncias. |
| Arquitetura e patamares | Parcialmente implementado | Quatro pinturas gerais e seis fases de diversas famílias. Decorações ganharam marcos até o 32. Pedra, pontes e praças ainda atingem o acabamento final cedo. Separar componentes na cena-fonte e renderizar pares de comparação. |
| Castelo e identidade dos prédios | Funcional, mas precisa de refinamento | Há 40 receitas visuais, com teste de sequência. Falta testar reconhecimento sem legenda das seis fases de cada família no zoom mínimo. |
| Atlas e carregamento | Funcional, mas precisa de refinamento | Quatro novos WebP. [Dimensões e memória das 1.113 texturas](ARTE.md). A existência de um arquivo não atesta sua qualidade artística. Não remover os nomes compostos em tempo de execução. |
| Personagens e monstros | Parcialmente implementado | Folhas direcionais e poses por função coexistem com criaturas laterais. Produzir primeiro as vistas ausentes de chefes e os ciclos de impacto e queda com pés fixos. |
| Pátio, moradores e hospitais | Funcional, mas precisa de refinamento | Carregadores nas obras, formação militar, carroças e guardas continuam atrelados ao estado. Feridos distribuem macas entre hospitais e tratamento ativo recebe suprimentos. Ainda há rotinas cíclicas. |
| Portão e tropas | Funcional, mas precisa de refinamento | Coluna visual cruza o arco mesmo em missão curta. Batedor montado e grupo ordenado por arma. Verificar cruzamento com carroças civis e portas em baixa qualidade. |
| Ambiência | Funcional, mas precisa de refinamento | Os sons existentes de rodas, passos e cascos agora seguem também a coluna na cidade. Prioridade por volume e distância. Mixagem de aparelho e novas gravações ainda pendentes. |
| HUD, menus e atalhos | Funcional, mas precisa de refinamento | O anel de ações já existe. Legado chega por castelo, governante, recursos e missões. O mapa ainda acumula muitos ícones. Medir toques antes de mover o que os jogadores usam. |
| Inventário, atalho de compra e recompensas | Funcional, mas precisa de refinamento | A descrição agora distingue falta de estoque e falta de espaço. Continuar o rastreio de todos os itens sem produto exato ou atividade acionável. |
| Sir Aldric e primeiros objetivos | Funcional, mas precisa de refinamento | Narrador único, alertas por capacidade e orientação no nível 40. O primeiro retorno após o tutorial ainda precisa de observação humana. |
| Renderização mobile | Parcialmente implementado | Camada estática, detalhes por zoom, recuperação de memória e prioridade de câmera. Medição no Chromium não confirma 60 FPS, aquecimento ou autonomia no Android. |

## Guerra, cooperação e operação

| Sistema | Estado | Diagnóstico e decisão |
|---|---|---|
| Formação, bônus e contra-ataques | Funcional, mas precisa de refinamento | Chuva de flechas exige 40% de arqueiros. O comparativo usa o mesmo exército dos dois lados da decisão. [Confrontos](COMBATE.md) e [duração, vigor e composição](RITMO.md). |
| Relatórios e consequências | Funcional, mas precisa de refinamento | Aptos, baixas, vantagem de classe e muralha usam a carta gravada. Cartas antigas sem efetivo original não inventam repartição. Expandir o relatório de cerco conjunto por participante. |
| Comandantes e identidade | Parcialmente implementado | Talentos, experiência, aparência e patentes existem. Falta selecionar conjuntos de equipamento por marcha. Companheiro lendário permanece fora até ter custo e função comprovados. |
| Monstros, chefes, invasão e vigor | Funcional, mas precisa de refinamento | Alvos e consumo reais. Preservados 100 pontos e um ponto a cada cinco minutos. O cenário de poções é um teto hipotético. Faltam rotas sazonais de exploração. |
| Ajuda, doação e pesquisa coletiva | Parcialmente implementado | Ajuda normal ainda pode ser pedida sem resposta de um segundo jogador. O mutirão exige três casas humanas e recompensa somente contribuintes. Falta tornar ajuda ativa entre membros. |
| Loja, contribuição e diplomacia | Inadequado para multiplayer real | Créditos, cargos, propostas e alianças funcionam no laboratório. Três contas diferentes não provam três pessoas. Auditar alternância, reciprocidade, combinação e expulsões. |
| Capital, trono, reforços e ataques conjuntos | Inadequado para multiplayer real | Regras locais e relógio compartilhado existem. Medir janelas de participação, defesa fora de horário e reconquista antes de temporada persistente. |
| Fronteira conectada, bandeiras e depósito coletivo | Ausente | A posse de fortes não forma uma cadeia de abastecimento. Prototipar corredor entre dois fortes com manutenção, ruptura e retomada. |
| Temporada entre reinos | Ausente | Não há pares de servidores, ciclo de pareamento ou transferência autorizada. Começar com uma temporada regional de objetivo rotativo. |
| Contas, sessão e autorização | Parcialmente implementado | Convites e login locais, sessão revogável e isolamento do laboratório. Recuperação de conta, proteção de borda e acesso de moderação em produção permanecem pendentes. |
| Persistência e avanço | Funcional, mas precisa de refinamento | SQLite transacional, relógio do servidor e reexecução protegida. O caminho privado evita cópia integral em parte das ordens. Validação e varredura de entidades ainda globais. |
| Chat, bloqueios e denúncias | Funcional, mas precisa de refinamento | Testes locais em navegador e servidor. Faltam processo humano, retenção definida e recursos de apelação antes da internet. |
| Backup e restauração local | Completo | Bancos do reino e da comunidade verificados e restaurados em pasta nova, sem sessões ativas. Cópia externa cifrada, rotação e restauração agendada são itens de operação futura. |
| Migração do acervo de testes | Completo | 39 partidas validadas até a 0.74, inclusive após avançar 24 h. Não é garantia sobre todo arquivo de terceiros. |
| Ferramentas de desenvolvimento | Parcialmente implementado | Cenários de feridos, recursos de obra, meses e anos, pesquisa e capacidade. Múltiplos jogadores e carga usam processos de teste separados. |
| Serviço online publicado | Ausente | Somente loopback. Não houve contratação, abertura de porta pública ou publicação de backend. |

## Próximas entregas e critérios para avançar

1. **0.75.1 · Aparelho e operação.** Assinar em ambiente autorizado. Atualizar uma instalação de teste com o mesmo certificado e abrir a partida preservada. Medir 15 minutos de cidade e mapa com temperatura, bateria, p95 de quadro e memória, em POCO X6 Pro e um aparelho mais modesto. Repetir o percurso no modo econômico. Tratar regressões antes de acrescentar texturas.
2. **0.76 · Economia e guerra.** Medir os primeiros 15, 60 e 180 minutos com e sem tutorial, preço efetivo por minuto de fila e perdas em confrontos de força equivalente. Introduzir metas de manutenção de fortes somente depois de testar a opção de não participar. Repetir as mesmas sementes, publicar fundos separados entre cidade, inventário e reserva. Preservar partidas sem confisco.
3. **0.77 · Cooperação.** Pedido com aceite por outro membro, concessão transacional, auditoria por conta e histórico de benefício. Simular entrada, saída, expulsão, doação em duplicidade e grupo de contas relacionadas. Crescer acima de 13 identidades só após desacoplar os índices fixos do mundo e a projeção privada por jogador.
4. **0.78 · Reino e cidade.** Reprocessar as fontes de pontes e bairros em estágios, calibrar vegetação e contornos regionais e concluir direções prioritárias dos monstros. Comparar telas em níveis 1, 4, 8, 12, 20, 28, 32 e 40, medir acerto de identificação sem textos e orçamento de textura por camada.
5. **0.79 · Territórios.** Corredores de suprimento, passagens e disputa de fortalezas em temporada local. Alternar objetivos e janelas, limitar ganhos permanentes e simular concentração e retorno de perdedores. Registrar histórico político do reino.
6. **Prévia online, condicionada à autorização.** Completar testes com identidades independentes, recuperação de acesso, auditoria de moderadores, monitoramento e cópias fora da máquina. Fazer um ensaio privado com persistência e rollback. Não vender pacotes nem abrir o serviço nesta etapa.
