# Regras do jogo (0.60.0, regras 2026-12-24.4)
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
- Retorno só antes de chegar (ou durante coleta). Custos de fila cancelada voltam pela taxa de reembolso, uma vez.
- Tropas em marcha contam na capacidade do exército e nunca ficam em duas marchas.

## Economia
Quatro recursos (madeira, comida, pedra, ferro). Fontes: produção, coleta, saque, missões, itens. Ralos: obras,
pesquisa, treino, cura, armadilhas, equipamento, reparo, doações, consumo de comida. Saque é transferência, não ralo.

## Inventário
`inventory.ts`: ID único, categoria, raridade, empilhamento, limite, origem (`itemOrigins`). Consumo passa pelo comando
atômico. Nenhum item expira hoje.

## Pesquisa, talentos e equipamento
- 10 pesquisas e 6 maestrias (Academia 21–29, 10 níveis cada); todas alcançam o limite (`ferramentas/bonus.js`).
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

## Cidade e lotes (0.60.0)
- 48 lotes: 14 principais (um por estrutura única) e 34 produtivos. Liberação por castelo: tabela em `PROGRESSO.md` (0.60.0); fonte
  única em `assets/cidade/plano.py`.
- Tipo repetível sem nenhuma unidade tem vaga reservada: a primeira nunca é barrada.
- Obra excedente de partida antiga vira anexo: divide o lote com outra do mesmo tipo e continua produzindo, melhorando e demolindo.
- 13 espaços decorativos não são lotes, não têm toque nem bônus.
- **Agrupamento automático (0.64.0):** a construção nova recebe o lote produtivo de menor nota (`clusterScore`): perto das irmãs, no mesmo
  patamar, sem rua ou lago no meio e perto do trono; a primeira de um tipo procura um canto onde o grupo possa crescer. Só lê plano e
  ocupação: mesmo estado, mesma resposta, para jogador, rivais e servidor.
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
| Terras do Reino | até 75 casas | ×1,0 | 1 |
| Marcas | até 170 | ×1,3 | 2 |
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

## Narrativa, tutorial e capítulos (`story.ts`; números Coroas, estimados)
- Tutorial de 14 objetivos em 6 capítulos (I A identidade da Coroa a VI Um novo reinado). O avanço vem do estado real; objetivo cumprido
  não se desfaz e vale mesmo se feito antes de ser pedido. `storySituacao` diz o que fazer agora: agir, concluir grátis, esperar a fila ou buscar o que falta.
- Medido no motor: 26 ações e 46 s de espera somada; em 60 ordens diferentes, a maior espera foi de 52 s. Combate e coleta usam as regras normais.
- Terminar ou pular dá o mesmo pacote, uma vez. As crônicas VII a XI abrem depois do tutorial, pelo castelo (1, 2, 4, 5, 6) e após o
  resgate da anterior (`RULES.historia`).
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
- Vale para obra e pesquisa quando o tempo restante cabe na faixa do nível VIP (5 min no VIP 1, até 20 min no VIP 10). Treino, cura e marcha não têm.
- Regra única: selo GRÁTIS na cidade, botão da tela e comando `finish` consultam a mesma função. O selo só aparece quando o comando seria aceito.

## VIP (0.64.0, regras 2026-12-25.4)
- **Nível** sai dos pontos e nunca cai. **Ativação** é tempo: todo reino começa no VIP 1, com 0 ponto e 30 dias ativos.
- Do nível, para sempre: conclusão grátis mais longa. Só com o VIP ativo: produção maior e itens da presença do dia. Nada militar e nada pago.
- **Pontos**, uma vez por ciclo cada: presença do dia 10, semana completa 40, capítulos 20 a 60. Missões comuns, monstros e metas não dão pontos;
  o tutorial não alcança o VIP 2 (500 pontos).
- Vencida a ativação, o nível, os pontos e o histórico ficam. Ainda não há forma de renová-la dentro do jogo; `vipConcessao` já aceita tempo (`ms`).
- Rivais não têm VIP nem correio.

## Correio e boas-vindas
- Terminar ou pular o tutorial envia a carta `boasvindas` com o pacote, uma vez. Partida anterior que já passou do tutorial recebe o mesmo ao carregar.
- Correio: boas-vindas, capítulo concluído, subida de VIP e aviso a 2 h do fim do escudo. Presente por resgatar não expira,
  não é apagado nem cortado. Relatórios de batalha continuam em `s.mail` e podem ser apagados um a um.
- Proteção: escudo, trégua e regra de iniciante valem contra saque e ataque conjunto, no envio e na chegada. Coletar e combater
  acampamentos não a removem; sacar ou entrar em ataque conjunto remove. Quem está num ataque conjunto não ativa escudo.
- `BESTIARIO` (`story.ts`): dados de orcs e feras para PvE futuro, ainda sem jogabilidade.

