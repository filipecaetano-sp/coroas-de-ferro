# Matriz de cobertura (0.44.0)
> Retrato da 0.44.0, mantido como histórico. Estado atual: `REGRAS_DO_JOGO.md`.

Estado: **Integrado** = regra, tela e salvamento; **Parcial** = falta parte do comportamento; **Ausente** = não existe em Coroas.
Dados: C = confirmado em fonte; E = estimado; I = indisponível.

| CoK | Coroas | Unidades | Custo/tempo | Benefício | Estado |
|---|---|---|---|---|---|
| Castle | Castelo | 1 | C parcial / E | requisitos C parcial | Integrado |
| Walls | Muro | 1 | C parcial / E | integridade E | Integrado |
| Farm | Fazenda | até 10 (liberação E) | C parcial / E | produção C (1–30) | Integrado |
| Sawmill | Serraria | até 10 (liberação E) | E | produção usa a da fazenda (C) | Integrado |
| Iron Mine | Pedreira | até 5 (E) | E | produção C (1–25) | Integrado |
| Mithril Mine | Mina de ferro | até 5 (E) | E | produção E | Integrado |
| Depot | Armazém | 1 | C parcial / E | proteção E | Integrado |
| Hospital | Hospital | até 10 (liberação E) | C parcial / E | leitos C (11–15), demais E | Integrado |
| Military Tent | Tenda militar | até 10 (liberação E) | C parcial / E | volume e velocidade E | Integrado; arte pendente |
| Barracks | Quartel | 1 | C parcial / E | tropas por nível E | Parcial: degraus de tropa do CoK (4, 7, 10…) não adotados |
| Range | Campo de arqueiros | 1 | E (tabela do quartel) | E | Parcial |
| Stable | Estábulo | 1 | E (tabela do quartel) | E | Parcial |
| Chariot Plant | Oficina de cerco | 1 | E (tabela do quartel) | E | Parcial |
| College | Academia | 1 | C parcial / E | pesquisas próprias de Coroas | Parcial: árvore de pesquisa do CoK não reproduzida |
| Embassy | Embaixada | 1 | C parcial / E | ajudas E | Parcial: valores exibidos, mecânica de ajuda da aliança inalterada |
| Watchtower | Farol | 1 | C parcial / E | informações de ataque (próprias) | Integrado |
| Drill Grounds | Praça de reunião | 1 | C parcial / E | marcha C (nível 30), curva E | Integrado |
| Hall of War | — | — | I | ataque conjunto | Ausente |
| Market / Trading Post | — | — | I | envio de recursos | Ausente |
| Fortress (armadilhas) | — | — | I | armadilhas | Ausente |
| Blacksmith | — | — | I | equipamentos | Ausente |
| Tavern | — | — | I | missões/heróis | Ausente |
| Wishing Well | — | — | I | recursos diários | Ausente |
| Prestígio / maravilha e demais lojas de evento | — | — | I | — | Ausente |

## Sistemas
| Sistema | Estado |
|---|---|
| Produção individual, total e offline com limite de 10 h | Integrado |
| Coleta | Integrado (0.47.0): por construção ou tudo de uma vez |
| Consumo de comida pelas tropas | Integrado (E); tropas não morrem de fome |
| Capacidade militar, hospitalar e de marcha | Integrado |
| Filas | Parcial: mantidas as filas gratuitas de Coroas |
| Limite por unidade e por nível de castelo | Integrado |
| Terrenos internos/externos e limite compartilhado | Ausente: território atual preservado |
| Missões iniciais e recompensas do CoK | Ausente (I): mantido o tutorial de Coroas |
| Poder por construção | Parcial: exibido por construção onde há tabela |
| Experiência do senhor | Inalterada |
| Demolir, mover e melhorar | Integrado |
| Salvamentos antigos | Integrado: migração automática |

## Conclusão
A cobertura **não é total**: as linhas "Ausente" e "Parcial" acima ainda precisam de sistemas e arte próprios.

## Ritmo simulado (conta gratuita, filas paralelas)
Iniciante: castelo 8 em 4 dias, 20 em 69, 30 em 296, 40 em 695 (maior espera cerca de 50 dias).
Intermediário e avançado: 40 em 848 dias. Jogando com uma única fila de obra, o caminho passa de 12 anos.
