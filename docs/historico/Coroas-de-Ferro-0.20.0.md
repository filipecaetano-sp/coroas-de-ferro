# Coroas de Ferro — 0.20.0
20/12/2026 · Android versionCode 21

## Evolução de longo prazo

- Limite do castelo e das 15 estruturas de suporte ampliado de 10 para 40. Quatro fases: Fundação (1–10), Expansão (11–20), Domínio (21–30) e Soberania (31–40). Os requisitos variam entre economia, infraestrutura, defesa, academia e treinamento, evitando dependências circulares.
- Preservada a campanha inicial. Custos avançados crescem aproximadamente ao quadrado em vez de multiplicadores exponenciais ilimitados. Armazém, produção e disponibilidade são calculados juntos. Requisitos de armazenamento tornam explícito quando o jogador precisa melhorar a capacidade.
- Duas filas de obras liberadas ao chegar ao Castelo 10, três ao Castelo 20. Filas independentes, sem duplicidade de melhoria, com cancelamento e reaproveitamento. IA continua com uma obra por vez; escolhe dependências da próxima melhoria do castelo e treina de forma proporcional ao progresso, sem depender diretamente do castelo do jogador.
- Governante: 100 níveis de experiência permanente, concedida por obras e pesquisas concluídas, marcos de missão, objetivos diários e semanais. Recompensas em intervalos de 5 níveis, escaladas por maturidade; resgate único. O jogador vê sua EXP, próximo objetivo, fila de obras e recompensas ao tocar no poder ou abrir Missões. Classificação inclui nível do governante e castelo. Saves anteriores recuperam EXP estimada das construções, pesquisas, vitórias e missões registradas; nenhum conteúdo histórico é duplicado.
- Missões do castelo estendidas até 40. Recursos e recompensas crescem além do nível 10. Eventos diários e semanais escalam seus itens por fase.
- Academia: Economia e Doutrina até 40; Logística até 8, com três marchas no máximo e bônus posteriores de carga e velocidade. Doutrina passa a ter ganho marginal menor após nível 10.
- Comandantes: até 20 talentos, limitados pelo castelo, com limiar de EXP crescente e ganhos menores após talento 4. O antigo equipamento e EXP são preservados.
- Treinamento de cada classe: até 975 unidades por lote na estrutura máxima; hospital cresce até 1.250 leitos. A coleta no mapa recebe bônus de rendimento nos níveis avançados, limitado pela carga disponível. As unidades continuam sendo quatro classes agregadas; esta versão não introduz árvores de tropas individuais.
- 100 ilustrações originais de arquitetura dos níveis 11–20 ativadas, com dimensões limitadas para celular (até 256 px nas estruturas de suporte e 448 px no castelo). Total de 372 texturas. Dez eras visuais; acima do nível 20 a última arquitetura é reutilizada, com identificação da fase e do nível. O mapa mundial e seu cache gráfico permanecem os mesmos.

## Simulações e validação

- Simulação sequencial da jornada desde a campanha inicial: castelo 10 em cerca de 53 dias, castelo 40 em 2.047 dias; as 640 etapas das 16 estruturas foram alcançadas sem recursos administrativos, usando produção e custos reais.
- Simulação paralela a partir de uma cidade com todas as estruturas no nível 10, recursos iniciais dentro do armazém e ações sempre que possível, sem aceleradores: nível 15 em 94 dias; 20 em 246; 25 em 370; 30 em 489; 35 em 625; 40 em 763. O tempo real depende da frequência de jogo, bônus, perdas e uso de itens.
- 24 suítes de domínio, interface, localização, arte e geografia; duas suítes HTTP/SQLite; migração das duas campanhas do APK real 0.19.0. Validação das filas concorrentes, recrutamento, recompensas únicas, capacidade sem estouro numérico, bloqueios e limites.
- APK com identificador e certificado originais e HTML embutido idêntico. Não foi instalado em Android físico; desempenho e legibilidade no POCO X6 Pro ainda precisam de validação no aparelho.
- O APK de referência foi identificado como arquivo ZIP legível; nenhum código, tabela de custos ou arte proprietária foi incorporado. Sistema e regras do Coroas de Ferro são próprios.

## Referências consultadas
- Guia de evolução de castelo e requisitos (histórico, sem assumir custos atuais): https://www.mejoress.com/clash-of-kings-castle-upgrade-requirements/
- Histórico de atualizações com progressão além do nível 30: https://www.ipa4fun.com/history/14072/30/
- Discussão sobre progressão e infraestrutura: https://www.dhakatribune.com/magazine-archive/weekend-tribune/17606/clash-of-kings-the-west
