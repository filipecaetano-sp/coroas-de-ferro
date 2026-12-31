# Regras do jogo (0.83.0, regras 2027-01-07.1)

## Cofres da Coroa

Cada um dos três cofres pode ser adquirido uma vez por ciclo fixo de 30 dias com moeda do jogo. Os aceleradores usam a mesma cota dos avulsos. [Valores e conteúdo](LOJA_REAL.md).

## Sinais econômicos

A Central indica situações para revisão humana. Conferir os critérios e a cobertura antes de investigar, sem sanção automática. [A22.10](evidencias/economia/A22.10.md)

## Riqueza por atividade

A Central agrega o caixa atual de cidades humanas por nível e por última atividade em 24 h, 7 e 30 dias. Essas janelas se sobrepõem e não formam um histórico de caixa. [A22.09](evidencias/economia/A22.09.md)

## Conferência de saldos

No ensaio, conferir cada titular antes de aceitar o total do reino. A auditoria local preserva o sigilo dos jogadores e não corrige saldos automaticamente. [A22.08](evidencias/economia/A22.08.md)

## Origem dos lançamentos

Socorro, intervenções administrativas, castelos de IA e ensaios de compra ficam separados da medição orgânica. A classificação não modifica preços nem recompensas.

## Cancelamento de filas

O cancelamento voluntário devolve 80% do custo pago, arredondado para baixo por material. Uma obra agendada que se tornou inviável devolve o custo inteiro. Materiais da forja sem espaço na mochila ficam no correio.

## Taxas de mercado

A taxa é aplicada em milésimos. A quantidade entregue é arredondada para baixo depois de converter o peso do material. Uma troca de 300 de madeira a 31% rende 207 de comida. A regra vale para novas operações.

## Entrega de pacotes

O excedente de pacote de ensaio que não cabe na mochila fica no correio. Libere espaço para recolhê-lo. O estorno cancela a parte pendente antes de descontar os itens recebidos.

## Disputas sucessivas

Se o ocupante perder o ponto, o saque de disputa anterior que não couber na volta também será devolvido à jazida até o limite do local.

## Consumo e retirada

A manutenção usa produção corrente, saldo de fazendas em ordem de lote e caixa acima do piso protegido. O restante fracionário acompanha o próximo débito. A primeira serraria recebe 60 madeiras e a primeira fazenda pioneira, 350 comidas. Reconstruir não repete a entrega. O estudo de tributos vale a partir da conclusão. Ver [regras de conciliação](economia/LOTES.md).

## Retomada da campanha local

A decisão dos rivais continua considerando terreno, ocupação e saldo regenerado no instante da decisão. No empate de pontuação de coleta ou ataque próximo, prevalece a menor coordenada x e depois a menor y. A otimização em [A00.04](evidencias/economia/A00.04.md) preserva esses critérios e o relógio.

## 0.83.0 · Safra do reino · Android 92

[Regras econômicas e tabelas](0.83.0/ECONOMIA.md). Os lotes guardam 12 horas básicas de produção. As tropas em serviço custam mais comida conforme o degrau. A manutenção preserva até duas horas de consumo dentro da proteção do armazém. A cura tem teto temporal relativo ao treino. VIP 1 oferece 120 segundos de conclusão gratuita e VIP 2 oferece 150 segundos. As seções de versões anteriores descrevem o histórico.

## 0.82.0 · Conselho das alianças · Android 91

[Regras, custos, fontes e conflitos do Conselho](CONSELHO.md). Esta seção atualiza a descrição histórica da 0.57. Os créditos são pessoais e persistem na saída. O tesouro é coletivo e só financia estudos, obras e reparos. Apenas a filiação dá direito aos bônus. Pacto não dá filiação nem acesso ao canal. Ordem já em marcha respeita a proteção na chegada. Combate de torre usa a relação na hora da ordem.

## Abastecimento e Legado

O espaço local de cada material considera o castelo, a próxima obra e a proteção do Armazém. A reserva pendente ocupa espaço. Retiradas de produtores respeitam a capacidade. Pacotes precisam caber por inteiro. Carregamentos usam a produção de base, com até 24 horas por dia. Não há confisco de excedente anterior, de saque ou da carga que volta de uma expedição. A proteção contra saque é calculada à parte.

No castelo 40, o governante pode financiar uma obra por sete dias. A Estrada dos mercadores aumenta a carga em 8%. A Casa dos cirurgiões reduz o tempo de cura em 8%. O Arquivo dos mestres reduz o tempo de pesquisa em 8%. Benefícios não se somam. Cada uma registra até seis marcos. Depois, um novo pagamento voluntário reativa o benefício sem conceder outro marco. Não há renovação automática.

## Escolhas militares e cooperação

Chuva de flechas exige 40% de arqueiros. Eles causam 9% a mais de dano e recebem 8% a mais. A cavalaria causa 6% a menos. Abaixo do requisito, vale a postura equilibrada. [Comparação de composições](0.75.0/RITMO.md).

O mutirão ativa quando três governantes humanos da mesma aliança contribuem na semana. Cada um precisa ter castelo 8 e pelo menos 24 horas de permanência. A primeira doação elegível registra a participação. Repetir a doação não multiplica a ajuda. Quem participa ganha até 60 segundos adicionais por ajuda em cura e pesquisa, respeitando o teto de 20% do tempo restante. Rivais automáticos não assinam.

## Progressão na 0.73.0

[Custos, requisitos e benefícios por nível](TABELAS.md). A Academia abre no 5, a Ferraria no 6 e o Salão no 12. Construções presentes, picos de demolição e obras já iniciadas conservam o acesso pelo mecanismo castleLock. Os estudos no plano pressupõem Academia no nível máximo possível e dependem de suas pesquisas anteriores. Monstros mantêm limites por força e condições de encontro.

Do nível 17 ao 24, a parcela da pedra substituída sobe 1,25 ponto percentual por nível até 10%. Cada unidade substituída custa três madeiras e seis comidas. Arredondamento para baixo. Custos de ordens já iniciadas permanecem registrados.
Fonte primária: `rules.ts` e os catálogos; tabelas por nível em `TABELAS.md`; confrontos em `MATRIZ_COMBATE.md`.
Todos os números são escolhas próprias ou estimativas, não dados oficiais de outro jogo.

## Proteções
**Universais (valem para qualquer atacante, humano ou IA)**
- Cidade abaixo do castelo 8 não pode ser saqueada, salvo se atacou alguém nas últimas 24 h.
- Depois de um ataque: 1 h se o ataque foi repelido ou até 24 h se a defesa perdeu (8, 16, 24 h conforme derrotas em 48 h;
  perda de 30% das tropas ou 25% do estoque já vale o degrau de 16 h).
- Atacar encerra o próprio escudo e a própria trégua.
- Saque reduzido contra cidade muito menor: até 3 níveis de diferença, saque cheio; depois −20% por nível, mínimo 20%.
- Recurso protegido pelo armazém não é saqueado.

**Proteção efetiva de um jogador** = a maior entre escudo (item/inicial), trégua, pacto, aliança e regra de iniciante.

**Só decisões da IA (não são regras)**: ritmo 4/16/32 turnos, alcance 16, não mira quem tem 2 níveis a menos, não soma
ataques ao mesmo alvo, não mira o jogador ausente há mais de 1 dia.

## Combate (determinístico)
- Atributos: infantaria 10/6/28, arqueiro 16/5/28, cavalaria 19/5/44, cerco 21/4/48 (ataque/defesa/vida); promoção e
  especialização multiplicam.
- Vantagem: infantaria → cavalaria (+44%) → arqueiro (+70%) → infantaria (+44%). Cerco ganha o bônus só contra muralha.
- Alvos: dano repartido pela preferência de cada classe e pela vida do alvo. Até 30 rodadas, ambos atacam juntos.
- Muralha: reduz o dano do atacante em 1% por ponto, teto 60%; cerco conta metade.
- Armadilhas: 40 de dano cada, teto de 20% da vida atacante; cada unidade de cerco desarma uma.
- Perdas: 75% viram feridos até lotar o hospital; o excedente morre. Reforço aliado segue a mesma regra.
- O relatório guarda forças, bônus, muralha, proteção e `versao` das regras.

## Marchas
- Vagas: 1 + pesquisa de logística, máximo 3. Capacidade: 40×castelo + 220×praça + 8×praça².
- Tempo: peso da rota ÷ velocidade da tropa mais lenta, reduzido por aliança e logística.
- Retorno só antes de chegar (ou durante a coleta, com o que já foi colhido). Custos de fila cancelada voltam pela taxa de reembolso, uma vez.
- Tropas em marcha contam na capacidade do exército e nunca ficam em duas marchas.

## Economia
Quatro recursos (madeira, comida, pedra, ferro). Fontes: produção, coleta, saque, missões, itens. Ralos: obras,
pesquisa, treino, cura, armadilhas, equipamento, reparo, doações, consumo de comida. Saque é transferência, não ralo.

## Inventário
`inventory.ts`: ID único, categoria, raridade, empilhamento, limite, origem (`itemOrigins`). Consumo passa pelo comando
atômico. Nenhum item expira hoje.

## Pesquisa, talentos e equipamento
- **Academia (0.69.0, `academia.ts`):** 49 estudos em seis árvores: Economia (10), Desenvolvimento (8), Militar (10), Defesa (7), Logística (5) e Maestrias (9). Os 16 da 0.68 mantêm índice, limite, custo e tempo.
  Cada um declara pré-requisitos, nível da Academia, nível do castelo, custo, tempo e onde o efeito entra na conta; `academiaErros()` reprova efeito sem uso, laço de requisito, índice repetido e teto estourado.
- Os 33 novos dão de 1% a 5% por nível, com teto por efeito (`ESTUDO_EFEITOS`). Bônus pronto vale na hora; ordem já em andamento mantém o prazo com que saiu. Só um estudo por vez, com acelerador, ajuda da aliança e VIP.
- Todos alcançam o limite (`ferramentas/bonus.js`). Poder tecnológico: 70 por nível de estudo, como antes.
- Bônus somam por fonte (`modifiers.ts`). Teto de ataque/defesa: +182,5% (doutrina 125 + aliança 20 + comandante 37,5),
  fora equipamento, maestria e itens temporários.
- Equipamento (`equipment.ts`, Ferraria): seis peças, tiers I–V, cinco raridades, aprimoramento até +10, conjuntos de 3 e 6 peças,
  fundição e desmanche de materiais. Teto por linha: ataque 35%, defesa 35%, produção 30%, carga e coleta 45%.

## Capital e trono
Ciclo de 1 h: inscrição 15 min, guerra até 45 min, até 3 envios por cidade (espera de 90 s), vence quem segurar mais
tempo. Rei nomeia 6 cargos com bônus pequenos, ativos fora da guerra, e troca a cada ciclo (nada permanente).
Para o online o ciclo precisa ser semanal, com mais participantes e torres; isso é parâmetro de temporada a definir.

## Missões e eventos
Recompensas únicas; períodos diários e semanais contados pelo tempo do mundo (no futuro, do servidor).

## Poder
`power()` soma construções e tropas: é medida de porte, não de força em batalha. Classificações separadas em `rankings.ts` (ver abaixo).

## Cidade, territórios e lotes (0.77.0)
- 56 lotes: 15 principais e 41 produtivos. Planta em `assets/cidade/plano.py`; nome e castelo de cada território em `RULES.territorio.regioes`, fonte única para motor, telas e servidor.

| Território | Castelo | Principais | Produtivos | Total | Acumulado |
|---|---|---|---|---|---|
| Recinto do castelo | 1 | 11 | 7 | 18 | 18 |
| Terraços do Carvalho | 8 | 4 | 7 | 11 | 29 |
| Baixada dos Lagos | 10 | 0 | 27 | 27 | 56 |

- Tudo o que se libera até o castelo 7 soma 18 construções e cabe no recinto. Para isso, a 3ª fazenda e a 3ª serraria passaram do 7 para o 8; o 2º hospital, do 6 para o 8 (3º no 9); a 3ª tenda, do 6 para o 8 (4ª no 9).
- Obra, sugestão automática e mudança só valem em território aberto. A regra está no motor (`lotUnlocked`), que é o mesmo do servidor.
- Ao chegar ao castelo do território, `abreRegioes` libera o chão e dá lote próprio aos anexos que couberem.
- A névoa cobre o que está fechado. A cena de abertura toca uma vez por território e fica gravada em `story.regioes`; quem já tinha o território na atualização não a vê.
- Tipo repetível sem nenhuma unidade tem vaga reservada: a primeira nunca é barrada.
- Obra excedente de partida antiga vira anexo: divide o lote com outra do mesmo tipo e continua produzindo, melhorando e demolindo.
- 11 espaços decorativos não são lotes, não têm toque nem bônus.
- **Agrupamento automático (0.64.0):** a construção nova recebe o lote produtivo de menor nota (`clusterScore`): perto das irmãs, no mesmo
  patamar, sem rua ou lago no meio e perto do trono; a primeira de um tipo procura um canto onde o grupo possa crescer. Só lê plano e
  ocupação: mesmo estado, mesma resposta, para jogador, rivais e servidor.
- **Construção automática (0.70.0):** construir pelo menu, por missão ou pelo tutorial não pede terreno: a obra começa no lote de menor nota e o aviso diz por quê. Terreno tocado antes tem preferência; "Escolher outro local" e o
  toque longo continuam. O comando `build` sem lote usa a mesma escolha. Sem terreno, a tela diz o motivo e oferece melhorar outra do mesmo tipo ou evoluir o castelo.
- Nada já construído muda de lugar sozinho. O jogador escolhe outro lote ao construir ou depois, em Mover, sem custo; castelo e muralha são fixos.

## Alianças (0.57.0)
- Fundar: castelo 8, Embaixada, 20.000 de madeira e de comida. Até 30 membros e 4 oficiais.
- Líder: cargos, liderança, abrir ou fechar a entrada. Oficiais: aceitar pedidos, convidar, remover membros e diplomacia.
- Trocar ou sair libera após 1 h, sem marchas nem reforços na cidade. Sem líder, assume um oficial; aliança vazia deixa de existir.
- Pacto de não agressão impede ataques entre as duas alianças; guerra declarada faz os rivais priorizarem o inimigo.

## Capital disputada (etapa 7; valores Coroas, estimados)
- Três postos: Trono, Torre Norte e Torre Sul. Uma aliança ocupa e reforça; aliado que chega a um posto ocupado vira reforço.
- Cada Torre da própria aliança dá +10% de ataque contra o Trono. O tempo nas Torres vale 25% do tempo no Trono na pontuação.
- Ataque conjunto à capital: o anfitrião reúne tropas; cada participante gasta a própria tentativa.
- Fadiga do campeão: cada vitória seguida anterior reduz 15% da pontuação, até o mínimo de 55%. Perder zera a sequência.
- Benefícios do rei e dos cargos valem só fora das fases de inscrição e batalha do ciclo seguinte; nada é permanente.

## Classificações
Poder total, força militar (tropas sãs × equipamento de combate), desenvolvimento, abates, coleta, eventos, conquistas, vitórias, fortes, nível e alianças.
Contra manipulação: só 2 batalhas por adversário por dia contam como abates; o mesmo forte conta uma vez por dia.

## Mapa
| Região | Distância da capital | Guardas | Faixa de material |
|---|---|---|---|
| Terras do Reino | até 62 casas | ×1,0 | 1 |
| Marcas | até 104 | ×1,3 | 2 |
| Ermos | além | ×1,7 | 3 |

- Acampamentos e fortes vencidos podem deixar material (até 6 por dia). Ruínas (castelo 8+, até 3 por dia) aparecem em coleta.
- Território: forte próprio a até 12 casas dá +15% de velocidade de coleta.

## Bônus temporários
| Item | Efeito | Por uso | Teto acumulado |
|---|---|---|---|
| Bênção da Colheita | produção +25% | 8 h | 72 h |
| Estandarte de Guerra | ataque +10% | 1 h | 12 h |
| Juramento da Guarda | defesa +10% | 4 h | 24 h |

- Usar o mesmo tipo soma duração, nunca força. Tipos diferentes coexistem. Não há cancelamento; uso recusado não consome.
- A produção termina no instante exato, mesmo com o jogo fechado. Defesa e ataque valem se o bônus estiver ativo no momento da batalha.
- Origem: presente diário (rotação) e loja da aliança (1 por dia de cada).

## Teletransporte e posição das cidades (`relocation.ts`; números Coroas, estimados)
| Item | Destino | Requisitos | Origem |
|---|---|---|---|
| Estreia | escolhido | castelo até 5 | conta nova (1) |
| Aleatório | sorteado pelo servidor | — | presente diário, loja da aliança (nv. 4) |
| Aliança | até 8 casas de aliado ou forte aliado (sem escolher: junto ao líder) | estar em aliança | loja (nv. 5) |
| Dirigido | escolhido | — | loja (nv. 10) |

- Todos: nenhuma marcha própria fora (coleta, reforço, caravana, ataque conjunto) e 30 min entre duas mudanças.
- Destino: terreno livre, sem rio, recurso, forte ou distrito imperial; a pelo menos 2 casas de outra cidade; fora de 3 casas de forte inimigo; Ermos exigem castelo 12. Recusa não consome o item.
- Quem vinha para o endereço antigo volta (ataques, espiões, reforços, caravanas com a carga); ataque conjunto contra a cidade é desfeito. Pactos, reforço de reunião e revide passam a apontar o novo endereço.
- Mudar para escapar de um ataque é permitido e gasta o item (estimativa: o gênero permite; não confirmado para o CoK).

## Reforço, pactos, capital e treino (2026-12-24; números Coroas, estimados)
- **Reforço:** "Enviar reforço" na cidade de um aliado. Exige Embaixada no aliado; cabe 300 × nível dela. Fica 4 h ou até ser recolhido, ocupa uma marcha e defende com todas as classes, sofrendo baixas na mesma proporção do dono da cidade.
- **Pacto entre alianças:** um oficial propõe, um oficial da outra aceita. Guerra e neutralidade valem na hora.
- **Capital:** a cada disputa um terço dos rivais participa, com força proporcional ao castelo.
- **Lote de treino:** até 40% da capacidade do exército por ordem (custo e tempo por soldado inalterados).

## Castelos de IA do reino online (0.79.0; `castelos-ia.ts`)
- O reino online não tem rivais por conta própria: só os que a administração puser, até 60 (`RULES.reino.castelosIa`), do nível 1 ao 30. A campanha do aparelho continua com os doze rivais fundadores.
- Seguem as mesmas regras de jogador (produção, filas, marcha, proteção), com o jeito de jogar escolhido: Mercador, Guardião, Conquistador ou Saqueador.
- **Desativado** sai do mapa, para de agir e guarda tudo. **Removido** não volta. Nos dois casos, marcha de jogador a caminho volta para casa com tropa e carga; ocupação e reforço são desfeitos sem perda para o jogador.
- Mudar o nível refaz construções, estudos e tropas no porte novo.

## Narrativa, tutorial e capítulos (`story.ts`; números Coroas, estimados)
- Tutorial de 14 objetivos em 6 capítulos (I A identidade da Coroa a VI Um novo reinado). O avanço vem do estado real; objetivo cumprido
  não se desfaz e vale mesmo se feito antes de ser pedido. `storySituacao` diz o que fazer agora: agir, concluir grátis, esperar a fila ou buscar o que falta.
- Medido no motor: 26 ações e 46 s de espera somada; em 60 ordens diferentes, a maior espera foi de 52 s. Combate e coleta usam as regras normais.
- Terminar ou pular dá o mesmo pacote, uma vez. As crônicas VII a XII abrem depois do tutorial, pelo castelo (2, 3, 4, 5, 6, 8) e após o
  resgate da anterior: hospital e armazém; arqueiros e muralha; exército; Academia, estudo e mapa; caminho até o castelo 8; terraços, Embaixada e castelo 10.
- **O guia termina no castelo 4 (`STORY_GUIA_ATE`, 0.79.0).** Dali em diante cartão e seta não aparecem; as crônicas seguem na Jornada e na central de Sir Aldric como objetivos opcionais, com o mesmo prêmio (`storyObjetivo`).
- Até lá, `storyLicao` conduz passo a passo: escolhe a obra que falta, manda recolher, colher no mapa, treinar ou estudar conforme o estado, e propõe algo útil quando a espera passa de 30 minutos. Nunca pede compra. Pode ser recolhida ou dispensada, e retomada nos ajustes.
- No início pioneiro, a primeira fazenda entrega 350 de comida (antes 115). Rivais não participam.

## Perfil do governante (`perfil.ts`; 0.63.0)
- Só aparência e identificação: retrato, brasão, moldura, título, estilo e destaques não alteram recurso, tempo ou combate.
- Nome de 3 a 18 e reino de 3 a 20 caracteres; nomes reservados e ofensivos são recusados. Brasão exige contraste mínimo entre as duas cores.
- Itens do catálogo têm id fixo e requisito verificável (castelo, pesquisa, marchas, vitórias, evento). Não há venda.
- Descrição pública só para quem informar 13 anos ou mais. É preparo de política, não verificação de idade nem conformidade legal.
- Reinos do jogo são identificados como "Conduzido pelo jogo".

## Jornada do reino e proteção (`jornada.ts`; 0.63.0)
- Categorias: História principal, Desenvolvimento, Economia, Exército, Exploração, Alianças e Opcionais. Nada impossível no momento é recomendado.
- "Receber tudo" envia um comando por prêmio: cada um é validado e pago uma vez.
- Saque e ataque conjunto encerram escudo e trégua e suspendem a proteção de iniciante por 24 h. A regra exige `confirm`; a tela lista o que se perde.

## Conclusão grátis (`RULES.gratis`, `freeFinish` em `catalog.ts`)
- Vale para obra, pesquisa, treino e cura quando o tempo restante cabe na faixa do nível VIP: 1, 2, 3, 4, 5, 6, 8, 10, 12 e 14 min, do VIP 1 ao 10 (0.79.0). Treino e cura exigem a ativação VIP em vigor. Marcha não tem.
- Regra única: selo GRÁTIS na cidade, botão da tela e comando `finish` consultam a mesma função. O selo só aparece quando o comando seria aceito.

## VIP (0.64.0; níveis, pontos e tempos refeitos na 0.70.0)
- **Nível** sai dos pontos e nunca cai. **Ativação** é tempo: todo reino começa no VIP 1, com 0 ponto e 30 dias ativos.
- Do nível, para sempre: conclusão grátis mais longa. Só com o VIP ativo: produção maior e itens da presença do dia. Nada militar e nada pago.
- **Pontos para o nível:** 0, 400, 1.000, 1.900, 3.300, 5.400, 8.500, 13.200, 20.200 e 30.800. Nenhum limiar subiu em relação às versões antigas: ninguém perde nível e os pontos guardados valem como estão.
- **Fontes**, uma vez por ciclo cada: presença do dia 10, dia completo 10, semana completa 40, semana de caça 10, invasão repelida 15 por semana, cada conquista do reino 15, capítulos 20 a 55, primeira queda de cada chefe
  20 e 30. Missões comuns, monstros e metas não dão pontos; o tutorial não alcança o VIP 2.
- **Renovar sem pagar (0.66.0):** o terceiro baú do dia soma 12 h de ativação e 10 pontos; o terceiro baú da semana, 48 h e 40 pontos (`RULES.vip.fontes`). O tempo acumula.
- Vencida a ativação, o nível, os pontos e o histórico ficam.
- Rivais não têm VIP nem correio.

## Correio e boas-vindas
- Terminar ou pular o tutorial envia a carta `boasvindas` com o pacote, uma vez. Partida anterior que já passou do tutorial recebe o mesmo ao carregar.
- Correio: boas-vindas, capítulo concluído, subida de VIP e aviso a 2 h do fim do escudo. Presente por resgatar não expira,
  não é apagado nem cortado. Relatórios de batalha continuam em `s.mail` e podem ser apagados um a um.
- Proteção: escudo, trégua e regra de iniciante valem contra saque e ataque conjunto, no envio e na chegada. Coletar e combater
  acampamentos não a removem; sacar ou entrar em ataque conjunto remove. Quem está num ataque conjunto não ativa escudo.
- `BESTIARIO` (`story.ts`): nomes, histórias e saberes das criaturas; os números ficam em `RULES.cacadas`.

## Coleta com permanência e disputa de pontos (0.65.0, regras 2026-12-26.1; `RULES.coleta`, `coleta.ts`)
Do gênero só está confirmado que a marcha tem limite de carga e que quem chega a um ponto ocupado dá meia-volta (`REFERENCIAS.md`). Os números e a regra de disputa são de Coroas.

- **Fluxo:** ponto e tropa → marcha → a tropa fica no ponto → volta quando a carga enche, o ponto esgota ou o jogador chama. Um exército por ponto.
- **Ritmo:** cada soldado trabalha a uma velocidade própria (infantaria 0,05, arqueiro 0,04, cavalaria 0,03 e catapulta 0,02 por segundo). O ponto tem frentes de
  trabalho limitadas (1,5 mais 0,6 por nível do ponto, por segundo): acima disso, mais gente só aumenta a carga. Logística, castelo acima do 10, comandante e
  território aliado somam. Poder de batalha não entra na conta.
- **Carga:** a de cada tropa (cavalaria e cerco carregam mais). Mínimo de 15 s no ponto; até o castelo 2 a permanência é de no máximo 40 s e até o 4, 150 s.
- **Tropa no ponto** não defende a cidade, não treina e não sai em outra marcha. Ela é a mesma contagem do exército: sai da cidade e só volta com o retorno.
- **Estoque:** o que a tropa vai colher é reservado ao chegar. Voltar antes devolve ao ponto o que não foi colhido.
- **Ponto ocupado:** quem vai coletar volta sem carga e recebe carta. Quem quiser disputar escolhe Atacar.
- **Disputa:** combate normal, sem muralha nem torres. Se o atacante vence, ocupa o ponto e colhe com a carga que lhe sobra; pode tomar até metade do que o defensor tinha
  colhido. Os sobreviventes do defensor voltam com o resto que ainda conseguem carregar; o que não cabe volta para o ponto. Se o defensor vence, continua colhendo
  com quem sobrou, e a carga cai junto com a tropa.
- **Baixas:** mortos e feridos pela regra de campo; feridos de quem volta entram no hospital ao chegar, dentro dos leitos.
- **Quem pode:** aliado e reino com pacto não atacam. Reino em proteção de iniciante tem a tropa poupada, contra qualquer atacante. Escudo e trégua protegem a cidade,
  não a tropa fora dela; atacar com escudo ativo pede confirmação e o derruba.
- **Cartas:** as duas partes recebem relatório, inclusive o defensor que venceu. Data, local, resultado e baixas próprias aparecem sempre. Tropa, comandante e origem do
  adversário dependem do farol de quem foi atacado (ou da espionagem de quem ataca), nas mesmas faixas do farol.
- **Rivais:** saem para atacar pontos com as mesmas funções, supondo a guarda pelo nível do castelo (não enxergam a tropa real). Ataque a caminho aparece no farol.

## Requisitos do castelo (0.65.0; `RULES.castelo.requisitos`)
Cada nível pede uma ou duas construções (três no 40), e elas mudam ao longo da subida; a tabela completa está em `TABELAS.md`. A muralha acompanha os níveis pares e as outras
se revezam. Os níveis 17 a 19 (mina, muralha e embaixada) coincidem com o que as fontes de fãs confirmam do Clash of Kings; o resto é próprio.

- Nada exige nível maior que o do castelo atual, nem construção ainda bloqueada ou sem lote (`requisitos-test.js`, do 2 ao 40).
- Castelo já conquistado nunca é rebaixado nem travado: a exigência vale só para o próximo nível.
- A tela do castelo mostra a exigência, o nível atual e o próximo passo de cada uma; "Ver o plano dos próximos níveis" antecipa custo, tempo e o que cada nível libera.

## Conclusão grátis por fila (0.65.0; treino e cura na 0.70.0; `RULES.gratis.filas`, `freeState`)
Construção e pesquisa usam o tempo do nível VIP, que não vence. **Treinamento e cura** usam o mesmo tempo, mas só com a **ativação VIP em vigor**. Vale por fila: conclui aquela fila, uma vez, sem gastar item, moeda ou recurso.
O custo de começar é cobrado sempre. No instante exato do limite já vale. O que conta é o VIP de agora: subir de nível ou ativar com fila em curso vale na hora; vencer a ativação tira treino e cura.
- **Fôlego de treino e cura:** esses lotes podem ser partidos à vontade. O tempo que uma conclusão grátis poupou desconta do limite do lote seguinte da mesma fila e volta sozinho, um segundo por segundo (`vip.folego`).
  Assim, picar o lote não zera o relógio (`ferramentas/medir-lotes.js`). Obra e estudo não se dividem e não têm fôlego.
Fora do direito, a tela diz por quê (`freeMotivo`): falta tempo, o VIP não está ativo ou a fila toma fôlego.

## Sir Aldric depois do tutorial (0.65.0; `conselheiro.ts`)
Desde a 0.74.0 não há mais balão sobre a cidade: o ícone no canto inferior esquerdo mostra quantas mensagens novas existem e o toque abre a central, separada por assunto, com atalho para a tela
de cada mensagem e a lista das já lidas (últimas trinta). Abrir a central marca tudo como lido. Chegam no máximo três dicas a cada dez minutos, uma orientação e uma lembrança por vez; obra pronta,
ataque e outros fatos não esperam. O mesmo assunto sobre o mesmo alvo nunca aparece duas vezes. Os conselhos saem do estado real do reino e só do que o jogador pode
saber; nenhum é inventado. Cada tema tem descanso próprio, e as lembranças sobre o reino aparecem uma vez. O tratamento ("meu senhor" ou "minha senhora") segue o personagem escolhido.

## Batedor a cavalo (0.74.0; `RULES.rota.batedor`)
A espionagem é feita por um único cavaleiro, três vezes mais rápido que a infantaria (a cavalaria anda 1,6 vez). Ida e volta levam o mesmo tempo, com os mesmos bônus de marcha, para jogador, rivais e
servidor. Continua gastando uma vaga de marcha e um soldado, que volta à tropa. O número é estimativa própria de Coroas.

## Mover construções (0.65.0)
Segurar o dedo (ou o botão do mouse) por 0,45 s sobre a construção abre a grade: livre, ocupado, bloqueado e outro uso. Arrastar escolhe, soltar mantém, Confirmar grava. Lugar que
não serve volta ao lote anterior. Castelo e muralha são fixos; construção em obra espera a obra. Nenhuma outra construção é movida.

## Agenda de obras (0.66.0; `RULES.obras`, `agenda.ts`)
- A partir do castelo 4, com todas as filas ocupadas, a próxima melhoria pode ser agendada: 2 pedidos, 3 com o VIP ativo. Só melhorias de construções que já existem ou estão em obra.
- É paga na hora de agendar, com o custo daquele nível. Começa sozinha quando uma fila termina, também com o jogo fechado, na ordem em que foi pedida; quem ainda espera um requisito cede a vez.
- Retirar devolve 80%, como cancelar uma obra. Se o pedido ficar impossível (obra anterior cancelada, construção desmontada), volta 100%.
- Não acelera nada: mesmo tempo, mesmas filas. Serve a quem entra poucas vezes por dia. Rivais não usam, porque agem a cada turno.

## Troca no Mercado (0.66.0; `RULES.mercado.troca`)
- Valores fixos em madeira: madeira 1, comida 1, pedra 6, ferro 12, a mesma proporção em que os produtores rendem. Trocar e destrocar sempre perde.
- Taxa de 35% menos 1 ponto por nível do Mercado, até o mínimo de 10%; o que ela tira é destruído. Limite por dia: 1.200 × nível² em valor.
- Não cria recurso, não passa pela caravana e vale igual para os rivais, que trocam só o que excede quatro vezes a reserva da próxima obra.

## Pontos do mapa e trégua de saque (0.66.0)
- Estoque por nível do ponto (`RULES.mundo.estoque`): madeira e comida 1.280 a 36.000; pedra 1.280 a 14.000; ferro 1.280 a 7.500. Recuperação completa em 2 h, como antes.
- Um rival que saqueou com sucesso não volta à mesma cidade por 3 dias (`RULES.ia.saciadoMs`). É decisão da IA, não regra contra pessoas.
- Conquistar um ponto conta como batalha vencida nas tarefas e nos contratos, mesmo que a tropa fique nele colhendo.

## Vigor (0.73.0; `RULES.vigor`, `vigor.ts`; números Coroas, estimados)
- Máximo 100; 1 ponto a cada 5 minutos, inclusive com o jogo fechado; de vazio a cheio em 8 h 20 min. Poções e tempo param em 100. Excedente prévio até 200 permanece até ser gasto. O servidor exige a perda exata confirmada ao usar parcialmente a última dose. Só o ganho efetivo entra na cota.
- Só caçada e assalto a chefe usam vigor. Coleta, acampamento, ataque e defesa nunca.
- Enviar a marcha **reserva** o custo; ele é **cobrado uma vez**, na luta. Alvo que sumiu, retirada no caminho e preparo cancelado soltam a reserva.
- Poções de 10, 25, 50 e 100, com limite de 150 pontos por dia. Origem: contratos, desafio da semana, invasão, primeira vitória e troca de troféus. A Loja Real oferece 25, 50 e 100 por Moedas Reais, com cotas.

## Caçadas (0.67.0, ajustadas na 0.68.0 e na 0.69.0; `RULES.cacadas`, `cacadas.ts`)
| Inimigo | Castelo | Vigor | Níveis | Guarda |
|---|---|---|---|---|
| Lobo cinzento | 4 | 5 | 1–32 | cavalaria |
| Batedor orc | 4 | 5 | 1–28 | mista leve |
| Guerreiro orc | 8 | 8 | 8–40 | infantaria |
| Atirador orc | 8 | 8 | 8–40 | arqueiros |
| Ogro de cerco | 15 | 12 | 15–40 | infantaria e cerco |
| Chefe de clã | 15 | 14 | 15–40 | equilibrada |
| Gigante de granito (chefe do reino) | 18 | 20 | 18–40 | muda a cada fase |
| Rei das Cinzas (chefe do reino) | 22 | 25 | 22–40 | muda a cada fase |

- **Lugar:** o reino é dividido em quadros de 12×12 casas com até três criaturas cada. Quem mora em cada vaga é conta pura do quadro e do período (12 h): não há lista gravada, e todo aparelho vê o mesmo.
  Só casas de `relevo.ts` servem: chão livre, fora de estrada, montanha, bosque e capital, sem recurso, acampamento ou forte colado, e a mais de 3 casas de qualquer cidade.
- **Nível (0.69.0):** segue a força de marcha das cidades por perto (tropa, classe, degrau e pesquisa), não o castelo sozinho. Raio de 14 casas em volta da cidade e influência até 36 (`RULES.cacadas.local.raio`).
  Meta perto do jogador: 25% fáceis, 45% adequadas, 20% desafiadoras e 10% perigosas; a primeira vaga de cada quadro a até 14 casas nunca é perigosa. Longe de todos, mistura única de 1 a 40, igual nas dez províncias.
  O reino lê a força das cidades de 3 em 3 horas; a criatura guarda o nível com que nasceu, é a mesma para todos, e só as próximas acompanham quem cresceu. Quem esconde tropa só baixa um patamar a cada 12 h.
  Dá para tentar até 14 níveis acima do castelo; a ficha avisa do risco.
- **Antes do combate:** a ficha mostra dificuldade, poder recomendado (a menor tropa, na proporção do seu exército, que vence perdendo até um quinto), sua melhor marcha, requisitos, baixas previstas e prêmios.
- **Tamanho (0.69.0):** cresce sem degrau com o nível: 1,00 até o 5; 1,06 no 10; 1,15 no 20; 1,25 no 30; 1,35 no 40. Sombra, animação, efeito, toque e profundidade usam a mesma medida. Só desenho.
- **Luta:** a mesma conta de `combat.ts`, sem sorte; a prévia da tela é o resultado. Criatura que sobrevive continua ferida para o próximo ataque, de quem for. Vencida, a vaga reabre em 1 h 30 min com outra.
- **Ataques simultâneos:** o segundo a chegar encontra o que sobrou; se já não há nada, volta sem gastar vigor.
- **Baixas (0.68.0):** 35% de quem cai tem ferimento leve e volta com a coluna; o resto vai para o hospital. Contra criatura comum ninguém morre enquanto houver leito; contra chefe morrem 3 em cada 100. Sem
  leito livre, o excedente morre. A prévia mostra mortos, feridos e leitos antes de enviar.
- **Fartura do dia (0.68.0):** as duas primeiras vitórias do dia trazem cinco vezes os recursos, fora do limite de carga.
- **Fartura:** as três primeiras vitórias do dia sobre criaturas e covis têm recursos triplicados e ignoram a carga.
- **Prêmios:** recursos pelo nível e pelo vigor gasto (dentro da carga da tropa), troféu da facção, experiência, e até 6 achados por dia. Primeira vitória contra cada espécie paga uma vez.
- **Saber de caçador:** 1, 10, 40, 120 e 300 vitórias contra a espécie abrem o bestiário e somam 1% de ataque contra ela por grau.

### Chefes do reino
- Vida única, que não volta entre assaltos. O gigante aparece a cada 2 dias e fica 36 h; o rei, a cada 7 dias e fica 72 h. O nível acompanha as três cidades mais fortes.
- Três fases por vida restante, cada uma com guarda, defesa e ataque próprios.
- Assalto individual ou conjunto (Salão de Guerra, +8% de ataque pela coordenação). Os outros reinos também atacam, até dois assaltos cada por encontro.
- **Partilha** no fim, por correio, na medida do dano: faixas em 1%, 5%, 15% e 35%, troféus proporcionais, +25% se o chefe caiu. O último golpe não vale mais. Há placar por dano.

### Invasão orc, contratos, desafio e troca
- Invasão: três dias por semana, a partir de sexta (UTC), covis (posto, toca, acampamento de guerra, fortaleza) surgem no mapa e trocam a cada 6 h; metas de 6, 20 e 45 covis.
- Três contratos por dia e três desafios por semana, com prêmio extra por completar os três. As metas são do castelo que se tinha no começo do período.
- Troféus viram materiais, poções e recursos no pavilhão, com limite por semana em cada troca.
- VIP: o desafio da semana completo e a primeira vitória contra cada chefe dão pontos (`RULES.vip.fontes`). Uma vez cada.
- Rivais caçam e assaltam chefes com as mesmas funções, custos e prêmios.

## Acampamentos e fortes no mapa (0.70.0, regras 2026-12-30.1; `RULES.reino.acampamentos`, `acampamentoSobra` e `forteSobra` em `catalog.ts`)
- Acampamento hostil fixo guarda pelo menos 3 passos de outro e de cidade fundadora, e não encosta em forte. Entre vizinhos fica o de menor número sorteado pelo mapa: conta local, igual para todos, sem estado novo.
- 4.715 → 3.151 no reino (−33%), entre 25% e 40% a menos em cada província. O do tutorial nunca sai. Recursos, criaturas e chefes não mudam.
- Dois fortes não se desenham um sobre o outro: 4.792 → 4.376. Quem possuía o que saiu recebe o forte livre mais próximo do mesmo nível, com a mesma guarda e o mesmo tempo de posse (`fortesSepara`, `war.ts`).
- Marcha que já ia para um acampamento retirado luta como combinado e volta; ordem nova é recusada.

## Mapa, províncias e marchas (0.69.0, regras 2026-12-28.1; `provincias.ts`, `catalog.ts`, `RULES.reino`, `RULES.rota`)
- O reino tem **384×384 casas** (147.456). As dimensões ficam só em `RULES.reino`. Assets mantêm o tamanho; mudou a distância entre as coisas.
- **Pontos de coleta:** 12,9% menos por casa do que na 0.68 (112 por mil; os quatro recursos na mesma medida). Só rareiam os de nível 2 a 5: os de nível 1, do começo, ficaram todos.
- **Lotação estimada:** cerca de 370 cidades com oito criaturas e trinta pontos para cada uma (`ferramentas/reino-medidas.js`). É estimativa de espaço e recurso, não de servidor.
- **Dez províncias** do mesmo mundo: Domínio Imperial no centro, com a Capital em (192,192), e nove em volta (Valedouro, Terras de Ferro, Montanhas de Cinzabruma, Fronteira Rubra, Planícies de Arvendal, Vale dos Reis,
  Floresta de Eldra, Campos de Aurelion e Terras de Corvália). `provinciaDe(casa)` responde sempre igual; as divisas são tortas e fixas.
- Cada uma tem lema, cor, terreno próprio, sede, um marco com história, coordenadas próprias (a partir da sede) e a mesma oferta de recursos, criaturas e chefes; a diferença entre a mais rica e a mais pobre é
  conferida por teste (`provincias-test.js`). São partes de um reino só, não servidores.
- **Não há mais rio.** Rios, lagos e cachoeiras da cidade continuam.
- **Marcha em linha reta:** o caminho é a distância direta entre origem e destino, com qualquer objetivo e para qualquer reino. Tempo = distância × 4 ÷ velocidade da classe mais lenta. O peso 4 mantém os tempos
  curtos na faixa de antes; trajetos que davam volta por ponte ficaram mais rápidos.

## Marcha em andamento (0.69.0; `marcha.ts`)
- Tocar numa tropa no mapa mostra missão, origem, destino, composição, poder, carga, bônus e chegada. Marcha de outro reino mostra só o que a Torre de vigia já permitia.
- **Acelerar:** cada acelerador retira 25% do tempo ainda restante, até dez itens por comando, com previsão e limite pelo tempo restante. Há venda avulsa na Loja Real. O corte parte da posição em que a tropa está. Vem da mochila, da loja da aliança (créditos) ou do pavilhão (8 presas de lobo, até 4 por semana).
- **Reforçar ataque:** o Estandarte de Guerra vale para o reino inteiro, na hora da luta, e não altera batalha já decidida; usar de novo soma tempo, não porcentagem.
- **Recuar:** a tropa volta de onde está, com soldados e carga, no mesmo passo.
- **Mudar destino:** coleta, acampamento, exploração e caçada aceitam outro ponto livre, a partir de onde a tropa está, com as exigências de uma marcha nova. Marcha contra outro reino não muda de rumo: quem defende
  tem direito ao aviso inteiro.
- Só o dono comanda; o motor recusa ordem sobre tropa alheia e pedido repetido.

## Busca do reino (0.69.0, refeita na 0.71.0; `busca.ts`)
- **Desde a 0.71.0:** cinco grupos (Criaturas, Postos, Recursos, Reinos e Marcos) com as categorias de cada um; nível mínimo e máximo; "Recomendados" usa a mesma conta de combate da marcha, com a tropa que está na cidade;
  o resto fica em "Filtros", recolhido. Tocar localiza no mapa. Alvo derrotado, ocupado ou esgotado é conferido na hora do toque e trocado, com aviso, pelo mais parecido.
- Onze categorias (monstros, espécies, chefes, covis, acampamentos, fortalezas, quatro recursos, castelos conhecidos e marcos), com nível exato ou faixa, espécie, dificuldade, província, distância, disponibilidade e
  "recomendado para meu exército"; ordena por proximidade, nível, dificuldade ou recomendação.
- Só lê o que já é visível no mapa. Nunca envia tropa. Alvo que sumiu leva a um equivalente.

## Cerco, incêndio e reparo (0.68.0; `RULES.cerco`, `cercoGrau` em `war.ts`)
- Todos veem três marcas por cidade: último choque, queda e reparo. O grau (0 a 3) sai do dano que a muralha ainda tem; defesa vitoriosa sem dano não deixa marca.
- Cena do choque: 7 s. Incêndio: até 45 min depois de uma cidade vencida, enfraquecendo. Obra do reparo aparece por 15 min. É só aparência: produção, defesa e custo seguem as regras de sempre.

## Perfil social e chat (0.68.0; `RULES.social`, `social.ts`)
- **Influência** (sem valor militar): 1 por curtida recebida, 5 por capítulo, 3 por conquista, 2 por título.
- **Vitrine, estatísticas e marcos (0.69.0):** até três conquistas em destaque; poder militar e tecnológico, estudos, obras, tropas, curados, defesas e recursos trazidos, sempre contados pelo jogo. São 23 conquistas, com
  títulos e quatro molduras novas por feito. Marco mostra a data em que o feito aconteceu; em partida antiga o feito comprovado aparece sem data, a não ser quando o próprio registro a guardava.
- Uma curtida por pessoa, que pode ser retirada; até 50 amizades, 30 pedidos e 100 bloqueios. Quem bloqueia não recebe mensagem, pedido nem curtida e some do chat para os dois lados.
- **Privacidade** por item (todos, só amigos ou ninguém): biografia, foto, números militares, troféus, conquistas, eventos, data de ingresso, província, atividade, mensagens e pedidos. Idade, tropa, recurso e defesa
  nunca saem no perfil. Atividade e mensagem privada começam em "só amigos".
- **Chat:** Global, Local (mesma província), Aliança e Privado. 240 caracteres, 1 mensagem a cada 1,2 s, 15 por minuto, sem repetir em 1 min; 200 mensagens guardadas por canal. Bloqueio por palavra ofensiva,
  denúncia, silêncio e retirada pela administração. Foto e chat só para quem informa 13 anos ou mais.
- Sem conexão, o chat mostra apenas o sistema e personagens do jogo, com esse aviso na tela, e não aceita envio.

## Moeda Real e Loja Real (0.71.0; `loja-catalogo.ts`, `loja.ts`; preços e conteúdos em `LOJA_REAL.md`)
- **Moeda Real** não é produzida, transferida nem trocada por recurso. De graça: 17 feitos únicos (1.270 ao todo), dois eventos com teto por mês e, sem moeda, a Cesta do intendente semanal.
- **Compra** por comando comum de `decide()`: confere preço, saldo, castelo e limite, cobra, entrega e registra de uma vez. Repetir o mesmo comando não cobra de novo.
- **Cotas** somam avulsos e ofertas: 20 h de aceleração por semana e 60 h por 30 dias, 36 h de carregamento, 300 de vigor e 48 h de proteção por semana. Itens dos pacotes têm limite próprio por 30 dias.
- **Carregamento real** entrega horas da produção de base das próprias construções, sem VIP nem bônus: vale o mesmo, em tempo, em qualquer castelo, e ligar um bônus antes de abrir não rende nada.
- **Nunca à venda:** tropa, combate, nível, estudo, pontos VIP, moeda por moeda e conteúdo sorteado.
- **Pacotes em dinheiro:** cobrança real desligada. Conta que declarou menos de 18 anos não consegue comprar, e a tela diz por quê.
- **Aparências** (50 molduras novas, das quais 10 de mérito, e outros dez tipos) não mudam poder. Molduras de mérito: castelo 30, 100 batalhas, 20 fortes tomados, 100 dias governados, 25 eventos, 30 dias liderando aliança,
  500 caçadas, 5 milhões negociados, 150 mil de produção por hora e 3 coroas da capital.

## Vozes da cidade (0.71.0; `vozes.js`, `vozes-ui.js`)
- Quatorze ofícios falam e pensam conforme a própria cidade: obras, feridos, hora, tempo, vitória e derrota recentes. Pensamento é balão de nuvem; fala, balão com ponta.
- Só citam o que o jogador já vê na sua cidade. Nunca falam de tropa, recurso ou plano de outro reino, nem dão instrução de jogo: isso é de Sir Aldric.
- No máximo dois balões por vez, sem sobreposição; calam com painel aberto, no mapa e durante o tutorial. Ajustes: Normal, Poucas ou Desligadas.
