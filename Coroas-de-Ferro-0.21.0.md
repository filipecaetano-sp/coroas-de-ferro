# Coroas de Ferro 0.21.0 — Economia e progressão sustentável

20/12/2026 · Android versionCode 22 · Atualização da 0.20.0.

## Auditoria e ajustes

- Uma configuração econômica compartilhada centraliza os parâmetros de custo, produção, pesquisa, reembolso, socorro, capacidade militar e tributos. Os níveis iniciais de produção e o tutorial permanecem equivalentes; os custos avançados recebem aumento gradual enquanto os bônus avançados de produção e pesquisa têm retornos moderados. Pesquisas também exigem armazenamento compatível.
- Planejamento econômico no Armazém e na Evolução do Governante: próximo requisito de construção, custo, déficit por recurso, estoque/reserva disponíveis, projeção de tempo de produção e previsão de saturação. A estimativa supõe coleta, produção e bônus atuais constantes; não inclui novos gastos, batalhas, aceleradores ou futuras obras. Nenhum recurso é gasto automaticamente.
- Limite total militar cresce com castelo, edificações militares e praça de reunião. Feridos, treinamentos pendentes, tropas em marcha e reforços emprestados ocupam vagas; cartas de recrutamento passam pela mesma regra. Exércitos existentes acima do limite permanecem intactos. Curar é recuperar soldados, não recrutar; o hospital admite tratamento parcial conforme a comida disponível.
- Fortes possuem limite crescente com castelo e embaixada, custo de fortificação proporcional ao nível e ranking do forte, e até 72 horas de produção territorial entre coletas. Tributos acumulados até o último salvamento antigo são integralmente creditados na migração. Fortes existentes acima do novo limite não são removidos. Uma conquista concorrente não cria território acima do limite.
- Socorro emergencial de seis em seis horas, condicionado às provisões existentes na cidade, estoque e reserva. O resgate não acumula recursos gratuitos quando as provisões já são suficientes. Não gera soldados adicionais enquanto houver exército comprometido.
- Oito objetivos diários e quatro tipos de eventos semanais adequam metas e recompensas ao nível do castelo no início do período. Metas permanecem estáveis durante o período. Coletar recursos no mapa, curar feridos, treinar, completar obras e pesquisas pontuam conforme a ação realmente finalizada; três marcos diários (20/50/75) permitem concluir atividades mesmo em níveis altos. Recompensas são resgatáveis uma única vez em cada período.
- IA dos rivais prefere desbloquear a próxima melhoria de castelo, priorizar produção quando um recurso está indisponível e reservar materiais para construções. A simulação pioneira aplica a mesma curva aos rivais, preservando o estado e o estoque já existentes; o modo clássico mantém seu ritmo de laboratório.
- O servidor local aceita comandos de recompensa do governante, com os mesmos requisitos do motor offline. A validação evita filas inconsistentes. Mensagens e valores de custo atualizados em português brasileiro.

## Simulação de progressão

Cenários automatizados, sem aceleradores, compras, administração ou concessões artificiais de recursos. Os custos são pagos pela produção; as filas são reutilizadas imediatamente nos testes. Estes números não são promessa de prazo de um jogador real.

| Castelo | Dias simulados, nível 10 plenamente desenvolvido → nível indicado |
|---|---:|
| 15 | 94 |
| 20 | 246 |
| 25 | 370 |
| 30 | 489 |
| 35 | 637 |
| 40 | 827 |

O cenário serial completou a trajetória do Castelo 1 ao 40 em cerca de 2.047 dias simulados, e a suíte verificou todos os 640 níveis de edifícios, os 100 níveis do governante e os 20 pontos de talento. O ritmo real varia muito conforme paralelismo, coletas, bônus, eventos, estratégia e aceleradores.

## Verificação

- 15 suítes de motor: economia, combate, territórios, inventário, eventos, progressão, filas, migração, proteção imperial, entre outras. Inclui estado após 30 dias offline.
- 11 suítes JavaScript de interface, mapa/arte e localização, incluindo os novos testes de planejamento, limites, treinamento, cura, metas e estados máximos.
- Migração executada a partir do APK 0.20.0 real em duas campanhas, preservando nível, inventário, recursos, tropas e estoque fracionário.
- Duas suítes HTTP/SQLite verificaram autorização, persistência, idempotência, comando do governante e guerra imperial.
- APK reempacotado com a mesma assinatura v2 (SHA-256 d83bca8c6c8b4d23231386ffad46e94674b7d6869c89f5a0e74565f757b9d7c5), pacote br.com.valedouro.coroas.v2 e código nativo idêntico. HTML interno confere byte a byte.
- Não houve execução em aparelho físico nem teste visual real dos novos menus neste ambiente: o executável Chromium está ausente. Os modelos de interface foram executados em VM JavaScript. O benchmark de renderização do mapa não foi repetido, pois o renderizador e os assets não mudaram. Testes não eliminam a possibilidade de falhas futuras ou ajustes de balanceamento após uso real.

Não é necessário desinstalar a versão anterior. Atualize por cima usando o APK assinado. A economia continua offline; a aplicação online pública requer infraestrutura e validação adicional.
