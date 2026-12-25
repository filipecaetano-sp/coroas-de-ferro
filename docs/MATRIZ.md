# Matriz de cobertura (0.57.0)
> Retrato da 0.57.0 inicial, mantido como histórico. Estado atual: `REGRAS_DO_JOGO.md` e `PENDENCIAS.md`.

Situação: Completa, Parcial, Ausente, Dependente de multiplayer, Não verificado. E = estimado. Detalhe por construção em COBERTURA.md.

| Sistema de referência | Comportamento esperado | Implementação atual | Falta | Problemas | Depende de | Prioridade | Critério de aceite | Situação | Testes |
|---|---|---|---|---|---|---|---|---|---|
| Progressão do castelo | 1–40 com requisitos | Castelo 1–40, requisitos parciais | desbloqueios ligados às fases | requisitos E | economia | Alta | requisitos visíveis e sem pulo | Parcial | progression, unlock |
| Recursos | produção, coleta, offline, proteção | 4 recursos, offline 10 h por construção, coleta individual, proteção por armazém | toque direto no prédio do mapa para coletar | — | — | Média | cada produtor acumula e coleta sozinho | Completa (local) | units, economy, fuzz |
| Consumo das tropas | comida por hora | implementado | dados confirmados | valores E | — | Baixa | nunca negativo | Completa | economy, fuzz |
| Construções | catálogo com id, categoria, limites | 17 tipos, 61 lotes, limites por unidade | Mercado, Ferraria, Taverna, Salão de Guerra, Armadilhas, Poço | sem limite compartilhado | arte | Média | função própria por construção | Parcial | unlock, e2e |
| Filas e tarefas | cancelar, reembolso, acelerar, ajuda, recuperação | obra, pesquisa, treino, cura, marcha | gerenciador único documentado | relógio atrasado congelava filas (corrigido) | — | Alta | conclui uma única vez | Parcial | fuzz, gameplay |
| Território | compacto, lotes, névoa, farol, estradas | implementado em 0.40–0.43 | — | sem validação em aparelho | — | Média | sem sobreposição | Completa | sector, roads, grid |
| Tropas | 4 classes, subclasses, degraus 4…30 | degraus 1–10 por classe, atributos, promoção, registro único, especializações | degraus diferentes convivendo na mesma classe | valores E | economia | Alta | registro militar único | Parcial | military, war |
| Combate | motor separado, determinístico | combat.ts puro, sem sorteio, registro por rodada | sorte com semente (não adotada) | — | tropas | Baixa | mesmas entradas, mesmo resultado | Completa | traps, military, war |
| Formações | bônus por composição | implementado | — | — | combate | Baixa | bônus aplicado uma vez | Completa | strategy |
| Hospital e defesa | feridos, leitos, armadilhas | hospital, muro e armadilhas | tipos de armadilha | valores E | construções | Média | excedente tratado | Parcial | war, traps, branch |
| Academia | árvore de tecnologia | 10 pesquisas em 3 ramos com pré-requisitos | mais níveis de ramo, pesquisa de tropas por classe | valores E | modificadores | Média | requisito não pulável | Parcial | study, tree |
| Modificadores | motor central | modifiers.ts: produção, ataque, defesa, carga, tempos; tela de bônus ativos | formação, clã e volume/velocidade das tendas | — | — | Média | cada fonte declarada uma vez | Parcial | modifiers |
| Mapa, marchas, espionagem | estados explícitos | estados de marcha; espionagem em três níveis, aviso de espião, estoque finito com regeneração, busca de alvos | disputa de ponto ocupado, monstros, ruínas | — | — | Média | retorno garantido | Parcial | realm, war, realm-ai |
| IA dos reinos | personalidades | 4 perfis com tropas e armadilhas próprias; pesquisa, relação, espionagem antes do ataque, pactos propostos e respondidos, reforço, revide | coalizões entre rivais, expansão territorial | — | economia | Média | comportamentos distintos | Parcial | realm-ai, pact |
| Alianças, diplomacia | cooperação e território | local simulado: postos por contribuição, 3 pesquisas, ajuda, reforço, ataque conjunto, pactos | líder e cargos jogáveis, território da aliança, chat, servidor | dependente de multiplayer | servidor | Baixa | — | Parcial | admin, war, ally |
| Talentos, heróis, forja | progressão do senhor | talentos e 3 oficiais | heróis/taverna, forja | — | construções | Baixa | — | Parcial | inventory |
| Civilizações e dragões | atrás de flags | não existe | tudo | — | núcleo estável | Baixa | — | Ausente | — |
| Missões, correio, relatórios | guia e histórico | implementado | cadeias longas | — | — | Média | relatório não recalculado | Parcial | activities |
| Torneio do trono e eventos | disputa e ranking | Capital e taça simuladas | identificar participantes simulados em todas as telas | não auditado nesta rodada | — | Baixa | — | Parcial | royal, imperial |
| Persistência | versão, relógio, idempotência | migração, recibos de comando, relógio | contrato de servidor | — | — | Alta | repetir comando não duplica | Completa (local) | fuzz, progression |
| Desempenho Android | fluido no aparelho | medido só em desktop sem tela | medição real | não testado em aparelho | aparelho | Alta | 60 fps no POCO/aparelho alvo | Não verificado | benchmark desktop |
