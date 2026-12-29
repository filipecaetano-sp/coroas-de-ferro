# Balanceamento e escala (regras 2027-01-06.1)

## 0.79.0 · Menos aceleração no começo e GRÁTIS menor

| VIP | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| GRÁTIS antes (min) | 2 | 3 | 4 | 5 | 7 | 9 | 11 | 14 | 17 | 20 |
| GRÁTIS agora (min) | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12 | 14 |

- Boas-vindas: 62 min de aceleração em vez de 112. Aceleradores dos capítulos, da subida de nível do governante e das missões do começo também caíram.
- Simulação (`ferramentas/progressao.js`), perfil ativo: castelo 4 e castelo 8 no mesmo tempo de antes (cerca de 1,5 h até o 4); castelo 9 em 0,68 dia em vez de 0,49. Horas aceleradas: 15,9 → 13 no primeiro dia, 50,3 → 42,3 na primeira semana. Perfil intensivo: castelo 10 em 0,94 dia em vez de 0,46.
- O que já está na mochila não muda.

## 0.77.0 · Territórios

Custos, tempos e produção não mudaram. Mudaram o castelo de quatro unidades repetidas (ver REGRAS_DO_JOGO), os prêmios das crônicas (seis, com aceleradores e recursos crescentes) e os pontos de VIP delas (20 a 55; tutorial, crônicas e primeira semana juntos continuam abaixo do VIP 2).

Dia de chegada ao castelo na simulação de 14 dias (`ferramentas/progressao.js`), antes e depois:

| Perfil | 7 | 8 | 9 | 10 | 11 |
|---|---|---|---|---|---|
| Casual | 1,07 → 1,07 | 2,07 → 2,07 | 2,42 → 2,16 | 2,78 → 2,54 | 6,07 → 6,07 |
| Ativo | 0,31 → 0,31 | 0,49 → 0,40 | 0,85 → 0,49 | 1,13 → 1,12 | 1,40 → 1,48 |
| Intensivo | 0,15 → 0,15 | 0,16 → 0,16 | 0,29 → 0,29 | 0,52 → 0,46 | 0,94 → 0,86 |

## 0.75.0 · Estoque, gastos e recuperação

As nove primeiras etapas das metas usam 35%, 40%, 45%, 50%, 55%, 65%, 75%, 85% e 95% da base. O piso do Poço por material passou a 180, 180, 55 e 30. A capacidade local soma uma base e múltiplos do custo da próxima obra e da proteção. Valores em `RULES.abastecimento`. Não houve reajuste geral de custos, de vigor ou da janela inicial de 120 segundos do VIP.

[Primeira sessão](0.75.0/INICIO.md) · [Oito horizontes e controle sem projetos](0.75.0/ECONOMIA.md) · [Combate](0.75.0/COMBATE.md) · [Vigor, distâncias e formações](0.75.0/RITMO.md). Ao fim do primeiro ano, o saldo mediano do ativo com projetos é 76.979.635. Sem investir, 153.964.470. A riqueza fechada e os aceleradores continuam fora dessa soma. Os números abaixo são séries históricas.

As seções estão em ordem cronológica; quando divergirem, vale a mais recente e, acima dela, `rules.ts`.

**0.60.0:** sem mudança de números. Com 48 lotes (eram 66), a partida simulada de fila única chega ao castelo 25 em 413 dias
(0.59.0: 426) e ao 40 em 4.468 (4.465).

## Combate (MATRIZ_COMBATE.md)
- Com custo igual: infantaria vence cavalaria, cavalaria vence arqueiro, arqueiro vence infantaria.
- Cerco perde em campo aberto e reduz perdas contra muralha.
- Composições mistas (~30/40/30 de infantaria/arqueiro/cavalaria) vencem ~94% contra a grade; as puras, 60–73%.
  Mistura vencer é desejado; uma única mistura ótima é risco a medir com jogadores reais.
- Castelo murado e armadilhado pede cerca de 1,5× o exército.

## Vantagens de classe
+44% (infantaria e arqueiros) e +70% (cavalaria sobre arqueiros), com atributos próprios; ver "Equilíbrio militar" abaixo.

## Reino simulado (`ferramentas/reino.cjs`, 12 perfis, mesmos comandos, sem recursos de graça)
| Jogadores × dias | Castelo p10/50/90 no fim | Recuperação mediana / p90 (dias) | Tempo, memória |
|---|---|---|---|
| 50 × 365 | 28/32/32 | 0,7 / 4,0 | 31 s, 168 MB |
| 100 × 365 | 28/32/33 | 0,7 / 3,5 | 55 s, 181 MB |
| 500 × 90 | 15/21/23 | 0,6 / 1,7 | 80 s, 209 MB |
| 500 × 180 | 21/27/28 | 0,7 / 2,5 | 177 s, 209 MB |
| 1.000 × 90 | 16/21/23 | 0,6 / 1,7 | 159 s, 246 MB |
| 5.000 × 45 | 11/16/18 | 0,5 / 1,3 | 430 s, 528 MB |
Nenhuma falha de estado nas amostras. Cerca de 6–7 KB por jogador. Isto **não** mede capacidade de servidor.

Achados:
- Novatos que entram no dia 30 avançam no ritmo que os primeiros tiveram (500 jogadores, dia 90: castelo 18 contra 21).
- Jogo pouco frequente fica atrás: casual castelo 16 contra 24 do muito ativo (1.000 × 90); só os muito e razoavelmente
  ativos e os agressivos dominam o topo.
- **Acúmulo no fim de jogo**: mediana de ~46 milhões de recursos no dia 365 (~50 dias de produção). As obras passam a ser
  limitadas pelo tempo. Não alterei: falta um ralo tardio (equipamento, eventos) e dados reais para calibrar.
- O exército mediano estaciona cedo; os perfis passivos deixam de crescer nas tropas.
- Limites do modelo: sem alianças nem capital; perfis são roteiros, não pessoas.

## Lacunas conhecidas
- Castelo 28 não libera nada além de números.
- Capital de temporada longa (o ciclo de 1 h é para teste local).

## Medir com jogadores reais antes de ajustar
Vitória do atacante (~85–90% na simulação, porque a IA só ataca o que vence), saque por dia, tempo de recuperação,
estoque mediano por nível, composição dominante, abandono por castelo.

## Economia avançada (regras 2026-12-24.2)

**Diagnóstico** (100 jogadores × 365 dias, mediana de 46 M de recursos): quase tudo saía em obras; treino, cura e pesquisa consumiam menos de 1% da coleta; 100% das cidades avançadas ficavam sem pesquisa; a IA não passava da Academia 7. Madeira inflava em volume; ferro, em dias de produção.

**Mudanças** (configuração em `rules.ts`, `tropa` e `maestria`; valores próprios, não são do Clash of Kings):
- Preço por degrau 1 → 11 (poder 1 → 2,08): promover e treinar tropa alta consome muito, tropa baixa continua útil.
- Sustento +15% por degrau. Cura: 30% do treino no degrau atual, em madeira e comida.
- Seis maestrias (Academia 21–29, 10 níveis, custo ×1,35 por nível; ~390 M de madeira+comida no total): +2% ataque e vida por classe, +3% leitos, +2% marcha.

**Medição após a mudança** (mesma semente): pesquisa passou a absorver ~2,9 bilhões de madeira e comida no reino (antes ~0,8 M); mediana 46 M → 40 M; obras paradas nas cidades 26–30 caíram de 75% para 45%. O p90 subiu (74 M → 119 M) porque a IA agora sobe a Academia e a pesquisa Economia aumenta a produção. Forja e Poço (etapas 3–4) são os próximos destinos.

### Estruturas e equipamento (etapas 3–4)

**Decisões** (configuração em `rules.ts`: `mercado`, `salao`, `poco`, `equipamento`):
- Forja, aprimoramento e oferenda do Poço cobram **só madeira e comida**, os recursos que sobravam. Cobrando pedra, o Poço travava o castelo (pedra é o gargalo das obras).
- Desejo grátis vale meia hora de produção, no máximo 5 por dia (teto de +10% num recurso).
- Qualidade lendária depende de `mat5` (1% por oferenda): destino de longo prazo para o excedente.
- Bônus de equipamento tem teto por linha (35/35/30/45%).

**Medição** (100 × 365 dias): mediana 46,4 → 28,2 M; p10/p90 13,1/58,8 M; castelo mediano 32 → 29.
Limite: são os rivais do jogo decidindo, não jogadores reais; 730 dias ainda não foi simulado.

## Equilíbrio militar (etapa 5, regras 2026-12-24.3)

| Problema medido | Mudança | Depois |
|---|---|---|
| Vantagem da cavalaria sobre arqueiros caía com +29% de bônus (as outras, com ~+50%) | cavalaria +70% contra arqueiros (as outras seguem +44%) | as três caem com 50–55% |
| Muralha de escudos vencia 92% dos confrontos contra Equilibrada | escudos: −6% de dano na infantaria, −8% no dano da cavalaria dela; investida: cavalaria +10% de dano, +5% recebido | nenhuma formação passa de 56% |

Verificado na `MATRIZ_COMBATE.md`: equipamento máximo sozinho ou maestria sozinha não invertem o ciclo; os dois juntos contra ninguém invertem. O cerco reduz as baixas contra muralha (26% contra 44% num comício) e perde em campo aberto. Valores próprios, sem validação com jogadores.

## Simulações da etapa 10 (2026-12-24, `ferramentas/reino.cjs`)
Motor congelado antes dos itens de bônus (que os rivais não usam). Zero falhas do motor em todas.

| Jogadores × dias | Castelo p10/p25/p50/p90 no fim | Gini riqueza | Top 10% | Tempo / memória |
|---|---|---|---|---|
| 50 × 730 | 32/33/36/37 | 0,34 | 23% | 69 s / 184 MB |
| 100 × 365 | 28/29/31/31 | 0,36 | 22% | 82 s / 192 MB |
| 100 × 730 | 32/33/36/38 | 0,34 | 22% | 178 s / 197 MB |
| 500 × 365 | 28/29/30/31 | 0,33 | 21% | 541 s / 249 MB |
| 1.000 × 180 | 20/25/27/27 | 0,34 | 21% | 582 s / 286 MB |
| 5.000 × 45 | 11/16/17/19 | 0,55 | 30% | 659 s / 579 MB |

- 100 × 365 contra as medições anteriores: recursos (mediana) 45,3 M na base → 34,0 M; castelo 33 → 31; saques 14.360 → 19.522; recuperação mediana 0,7 → 1,0 dia; Gini **subiu** de 0,28 para 0,36.
- Alianças: castelo mediano 29 (organizados) × 28 (independentes) no dia 365; no dia 60 era 18 × 14.
- Novatos que entram tarde alcançam os veteranos (castelo 28 × 29 em 335 dias; 24 × 25 em 150).
- Usuário pesado de aceleradores (500 jogadores): castelo 29, igual à média. Sem vantagem dominante.
- Estratégias na frente: econômica e coletora (castelo 31) sobre militar (28). A vantagem militar não se converte em desenvolvimento: **a ajustar**.
- Equipamento: 99% equipados no dia 365. Material vindo do mapa pesa no começo (31,5 × 11,5 aos 90 dias) e quase nada no fim (140 × 138 aos 365): materiais **sobram** no longo prazo.
- Recursos continuam acumulando até 730 dias (mediana ~100 M): falta ralo de fim de jogo.

**O simulador não cobre** capital, diplomacia, ataques conjuntos, itens de bônus nem concorrência real.

## Consolidação multiplayer (2026-12-24, regras 2026-12-24.4)
200 jogadores, 365 dias, mesma semente; "antes" = 2026-12-24.3.

| Medida | Antes | Depois |
|---|---|---|
| Exército mediano (p10/p50/p90) | 697 / 3.041 / 6.576 | 1.823 / 6.459 / 13.543 |
| Casual / militar (efetivo) | 1.199 / 6.934 | 2.755 / 13.543 |
| Recuperação após derrota, mediana / p90 (dias) | 1,0 / 3,7 | 0,7 / 3,2 |
| Castelo p50 | 29 | 28 |
| Gini de riqueza / militar | 0,34 / 0,40 | 0,36 / 0,40 |

- Desigualdade: sem saques 0,32, sem alianças 0,31, com tudo 0,34. A diferença entre 0,28 e 0,36 medida antes veio dos sumidouros (forja, aprimoramento, oferenda): gasto parecido em valor absoluto pesa mais em quem guarda menos. Quem está no fundo são iniciantes e casuais, sem perda de castelo (p10 28).
- Gargalo de fim de jogo é comida (castelo pede madeira e comida iguais, mas a comida também sustenta o exército). Madeira sobra; não foi alterado.
- Militar custa cerca de 3 níveis de castelo frente ao perfil econômico e rende saque e tropas: troca, não desvantagem.
- Composições (35, custo igual): nenhuma vence todas sem bônus; com o bônus temporário máximo de um lado, duas vencem todas (vantagem esperada do item). Ver MATRIZ_COMBATE.md.

### Matriz de reinos persistentes (2026-12-24, regras 2026-12-24.4)
`ferramentas/reino.cjs`; último dia de cada execução. Estoque = soma dos quatro recursos, mediana. Nada disto mede
capacidade de servidor.

| Jogadores | Dias | Semente | Castelo p10/p50/p90/máx | Exército p50 | Estoque p50 | Gini | 10% mais ricos | Recuperação mediana/p90 (dias) | Falhas |
|---|---|---|---|---|---|---|---|---|---|
| 50 | 730 | 1 | 30/33/35/35 | 8.520 | 130,8 M | 0,33 | 23% | 0,8 / 6,0 | 0 |
| 50 | 730 | 2 | 29/33/35/36 | 8.218 | 99,1 M | 0,35 | 23% | 0,7 / 6,3 | 0 |
| 50 | 730 | 3 | 30/34/35/36 | 8.620 | 113,3 M | 0,33 | 23% | 0,7 / 4,7 | 0 |
| 100 | 730 | 1 | 30/32/35/35 | 8.802 | 120,9 M | 0,37 | 27% | 0,7 / 4,7 | 0 |
| 100 | 730 | 2 | 31/33/35/35 | 8.620 | 157,1 M | 0,36 | 22% | 0,7 / 7,3 | 0 |
| 100 | 730 | 3 | 30/33/35/36 | 7.793 | 122,0 M | 0,35 | 23% | 0,8 / 7,4 | 0 |
| 500 | 365 | 1 | 27/28/30/31 | 6.892 | 34,0 M | 0,36 | 25% | 0,7 / 2,7 | 0 |
| 500 | 365 | 2 | 27/28/30/32 | 5.665 | 33,2 M | 0,38 | 26% | 0,7 / 2,9 | 0 |
| 1.000 | 180 | 1 | 20/24/26/27 | 3.904 | 11,4 M | 0,37 | 25% | 0,7 / 2,2 | 0 |
| 5.000 | 30 | 1 | 9/14/15/17 | 1.204 | 0,6 M | 0,55 | 33% | 0,3 / 0,9 | 0 |

- As sementes concordam entre si (castelo ±1, Gini ±0,02).
- **Aberto: acúmulo de fim de jogo.** O estoque mediano quadruplica entre os dias 365 e 730 (≈33 M → ≈125 M): os
  consumos atuais não acompanham a produção de quem passou do castelo 30. Precisa de atividades de fim de jogo que
  gastem recursos com retorno estratégico (nada foi inventado nesta etapa).
- O perfil militar termina com cerca do dobro do exército e 3–5 castelos abaixo do econômico.

## VIP e pacote (0.64.0; estimativas próprias; `RULES.vip` e `RULES.boasVindas`)
| VIP | Pontos | Grátis (min, permanente) | Produção (com VIP ativo) |
|---|---|---|---|
| 1 | 0 | 5 | 2% |
| 2 | 500 | 6 | 3% |
| 3 | 1.500 | 7 | 4% |
| 4 | 3.500 | 8 | 5% |
| 5 | 7.500 | 10 | 6% |
| 6 | 13.000 | 12 | 7% |
| 7 | 21.000 | 14 | 8% |
| 8 | 32.000 | 16 | 9% |
| 9 | 46.000 | 18 | 10% |
| 10 | 65.000 | 20 | 12% |

Pontos: presença 10 por dia, dia completo 10 (+12 h de ativação, 0.66.0), semana completa 40 (+48 h), capítulos 20/30/40/50/60 (200 no total). Teto gratuito perto de 9.600 por ano.

Simulação de presença (`cat core.js ferramentas/simular-vip.js | node`; pontos e nível):

| Perfil | 30 dias | 90 dias | 180 dias | 365 dias | Dias com VIP ativo em 1 ano |
|---|---|---|---|---|---|
| Assíduo (todo dia, 90% dos dias completos) | 820 · VIP 2 | 2.330 · VIP 3 | 4.620 · VIP 4 | 9.210 · VIP 5 | 96% |
| Regular (4 dias por semana, metade completos) | 380 · VIP 1 | 1.110 · VIP 2 | 2.160 · VIP 3 | 4.370 · VIP 4 | 43% |
| Casual (fim de semana, metade completos) | 140 · VIP 1 | 420 · VIP 1 | 840 · VIP 2 | 1.700 · VIP 3 | 22% |

A tabela não inclui caçadas. Desde a 0.67.0 o desafio da semana completo soma 10 pontos e a primeira queda de cada chefe 20 e 30, uma vez: no máximo 570 no primeiro ano, sem mudar a faixa de nível de nenhum
perfil acima (assíduo com tudo: 9.780, ainda VIP 5).

Na 0.62.0 o mesmo sistema levava um jogador ao VIP 5 em 7 dias, porque missões e metas pagavam pontos. Os níveis 6 a 10 ficam fora do
alcance do primeiro ano só com as fontes de hoje: são espaço para fontes futuras (eventos), não uma promessa. Referência do gênero (guias públicos de Rise of
Kingdoms, Evony e March of Empires): nível permanente separado do tempo de ativação e pontos diários pequenos. Valores de Clash of Kings e
Lords Mobile não foram confirmados.

Pacote: 2.000 madeira, 2.000 comida, 500 pedra, 250 ferro, 5 de 30 s, 4 de 5 min, 2 de construção 15 min, 1 de 1 h,
escudo 24 h, 20 soldados em cartas, 40 XP de comandante e 1 baú de recursos. Castelo 1 a 8 custa 16.176 madeira e comida e
5.127 s de obra: o pacote cobre só o começo.

## Coleta, requisitos do castelo e treino grátis (0.65.0; estimativas próprias)
**Coleta** (`RULES.coleta`): trabalho por soldado e por segundo 0,05 / 0,04 / 0,03 / 0,02 (infantaria, arqueiro, cavalaria, catapulta). Teto do ponto 1,5 + 0,6 × nível por segundo:
um ponto 4 enche com cerca de 78 infantes e rende perto de 14.000 por hora com qualquer exército maior; daí em diante só a carga cresce. Antes a permanência dependia
só da quantidade, e a tropa não fazia diferença no ritmo.

- Tutorial: 7 s de ida, 40 s no bosque e 7 s de volta com 10, 20 ou 30 soldados. O tutorial automático inteiro leva 122 s (eram 26 ações e 46 s de espera somada antes da permanência).
- Disputa: o vencedor leva no máximo metade do que o defensor tinha colhido. O total de recursos e de tropas se conserva em todos os desfechos (`coleta-test.js`).

**Requisitos do castelo:** 2 por nível em média, 17 tipos diferentes ao longo da subida, contra praticamente os mesmos (muro, armazém e um par que girava) antes. A partida simulada de
fila única chega ao 40 em 4.898 dias (limite do teste: 5.475).

**Treino grátis:** mesmo tempo do nível VIP (5 a 20 min), só com a ativação em vigor. Lotes pequenos terminam na hora; o limite do lote (40% da capacidade) e o custo não mudaram,
então o ganho é de tempo, nunca de tropa ou recurso.

## Progressão de longo prazo (0.66.0, regras 2026-12-26.2; estimativas próprias)
Todos os números abaixo são **nossos**, escolhidos por simulação. Nenhum foi copiado de outro jogo.

**O que a auditoria mostrou na 0.65.0** (`ferramentas/progressao.js`, mesmo roteiro): a cidade parava por falta de pedra (36 das visitas do casual em 60 dias) enquanto mais de 13 milhões
de comida ficavam sem uso; o VIP vencia no dia 30 e não voltava; as filas ficavam vazias entre uma visita e outra.

| O que mudou | Onde ajustar | Valor |
|---|---|---|
| Custo por nível de construção | `economy.ts`, tabela `cost` | 0,12 no 8 · 0,115 no 12 · 0,105 no 16 · 0,10 no 20 · 0,085 no 25 · 0,065 no 30 · 0,04 no 40 |
| Tempo por nível | `economy.ts`, tabela `time` | 0,08 no 4 · 0,14 no 6 · 0,24 no 8 · 0,36 no 10 · 0,48 no 12 · 0,6 do 16 ao 30 · 0,45 no 40 |
| Estoque dos pontos do mapa | `RULES.mundo.estoque` | por recurso e nível; pedra e ferro crescem menos que madeira e comida |
| Troca no Mercado | `RULES.mercado.troca` | valor 1/1/6/12, taxa de 35% a 10%, limite diário 1.200 × nível² |
| Agenda de obras | `RULES.obras` | castelo 4, 2 pedidos (3 com VIP ativo) |
| Renovação do VIP | `RULES.vip.fontes` | dia completo 12 h, semana completa 48 h |
| Saque repetido pelo mesmo rival | `RULES.ia.saciadoMs` | 3 dias depois de um saque vencido |

Custo e tempo crescem a cada nível em todas as construções (conferido do 1 ao 40). Obras já em andamento guardam o prazo antigo.

**Premissas dos dois perfis.** Casual: 2 visitas por dia de 7 min, falta 1 dia em cada 7, primeira visita de 25 min. Ativo: 7 visitas de 12 min, falta 1 dia em cada 30, primeira visita de 75 min.
Sem compras e sem recurso de graça. Os dois recolhem, constroem, pesquisam, treinam, coletam no mapa, vencem acampamentos, trocam no Mercado e recebem prêmios. São os mesmos comandos da tela.

Semente 1 (as sementes 2 e 3 dão os mesmos castelos, com um nível a mais no primeiro dia do casual, soma de níveis até 6% e poder até 16% diferentes):

| Dia | Casual: castelo · soma de níveis · poder | Ativo: castelo · soma de níveis · poder | Rivais: menor, mediano, maior |
|---|---|---|---|
| 1 | 8 · 95 · 16.730 | 10 · 145 · 34.580 | 2, 3, 6 |
| 7 | 13 · 220 · 43.190 | 15 · 397 · 83.560 | 6, 8, 12 |
| 14 | 15 · 288 · 49.900 | 18 · 504 · 103.390 | 8, 11, 15 |
| 30 | 19 · 477 · 85.170 | 21 · 705 · 141.920 | 11, 14, 19 |
| 60 | 23 · 787 · 139.960 | 25 · 1.005 · 199.710 | 15, 18, 22 |
| 90 | 25 · 985 · 171.750 | 28 · 1.230 · 240.570 | 17, 21, 24 |
| 120 | 27 · 1.105 · 194.320 | 30 · 1.321 · 264.580 | 20, 23, 26 |
| 180 | 30 · 1.310 · 207.710 | 33 · 1.438 · 298.260 | 23, 27, 28 |

Recursos guardados e o que segurou a cidade em cada período:

| Dia | Casual: madeira / comida / pedra / ferro (mil) | Gargalo do casual | Ativo: madeira / comida / pedra / ferro (mil) | Gargalo do ativo |
|---|---|---|---|---|
| 1 | 40 / 30 / 23 / 11 | filas ocupadas | 75 / 64 / 40 / 19 | filas ocupadas; madeira e comida |
| 7 | 147 / 97 / 60 / 30 | obra em curso | 38 / 64 / 11 / 38 | obra em curso; madeira e comida |
| 14 | 296 / 528 / 56 / 57 | obra em curso | 869 / 1.044 / 90 / 64 | obra em curso; pedra começa a pesar |
| 30 | 734 / 1.249 / 105 / 168 | obra em curso; madeira e pedra | 793 / 732 / 65 / 85 | obra em curso; madeira, comida e pedra |
| 60 | 1.011 / 3.372 / 62 / 207 | obra em curso; madeira e pedra | 664 / 1.543 / 70 / 4 | obra em curso; madeira, comida e pedra |

Na 0.65.0, com o mesmo roteiro: casual castelo 19 e soma 561 no dia 60 (poder 92.570); ativo 22 e 854 (168.800). O ganho maior é de quem entra pouco (+40% de soma de níveis, contra +18%), e a distância
entre os dois perfis caiu de 52% para 28%.

**Limites.** O roteiro não erra, não se cansa e não desiste; não ataca cidades nem disputa a capital. Serve para comparar versões e achar travas, não para prever o ritmo de uma pessoa. Recursos no dia são
uma fotografia: variam bastante entre sementes conforme a última compra. Falta medir com jogadores reais.

Uso: `node compile-core.cjs && cat core.js ferramentas/progressao.js | PERFIL=casual SEMENTE=1 DIAS=60 node` (cerca de 20 s).

## Caçadas e vigor (0.67.0, regras 2026-12-26.3; estimativas próprias)
Meta: dar o que fazer com a tropa todos os dias sem virar o caminho mais rápido de crescer. Custos e castelos de entrada são os do pedido; o resto foi escolhido por simulação.

Mesmo roteiro da 0.66.0 com e sem caçadas (`ferramentas/progressao.js`, semente 1). Castelo · soma de níveis · poder:

| Dia | Casual 0.66 | Casual 0.67 | Ativo 0.66 | Ativo 0.67 | Intensivo 0.66 | Intensivo 0.67 |
|---|---|---|---|---|---|---|
| 1 | 8 · 95 · 16.700 | 8 · 95 · 16.730 | 10 · 145 · 34.600 | 10 · 145 · 34.580 | 10 · 149 · 34.000 | 10 · 149 · 33.950 |
| 7 | 13 · 220 · 43.200 | 13 · 220 · 43.190 | 15 · 397 · 83.600 | 15 · 400 · 81.580 | 15 · 417 · 93.900 | 15 · 418 · 94.250 |
| 30 | 19 · 477 · 85.200 | 19 · 480 · 85.550 | 21 · 705 · 141.900 | 21 · 711 · 143.680 | 22 · 734 · 162.800 | 22 · 802 · 169.680 |
| 60 | 23 · 787 · 140.000 | 22 · 782 · 136.370 | 25 · 1.005 · 199.700 | 25 · 1.013 · 200.510 | 26 · 1.063 · 225.000 | 26 · 1.071 · 225.580 |
| 90 | 25 · 985 · 171.800 | 24 · 981 · 167.220 | 28 · 1.230 · 240.600 | 28 · 1.217 · 214.870 | 29 · 1.250 · 266.000 | 29 · 1.243 · 265.090 |

- **Sem inflação de progresso:** castelo e soma de níveis ficam na faixa da 0.66.0 nos três perfis. O que as caçadas dão (recursos, aceleradores, materiais) volta em tropa perdida, cura e treino.
- Em 90 dias: casual 128 caçadas e 79 assaltos a chefes; ativo 971 e 450; intensivo 1.664 e 439. Materiais I a V do ativo: 722, 268, 83, 13 e 7.
- Aceleradores usados em 90 dias: +17% (casual), +34% (ativo) e +30% (intensivo). Pontos VIP: +4%, +12% e +6%.
- Mortos em 90 dias sobem nos três perfis: casual de 30 para 43 mil, ativo de 48 para 76 mil, intensivo de 44 para 84 mil. O roteiro repete assaltos a chefes sempre que há vigor; a parte de cada tipo de luta não foi separada.
- Intensivo: 12 visitas por dia de 25 min, sem faltar, primeira visita de 150 min.
- O poder do ativo no dia 90 fica 11% abaixo da 0.66.0: o exército estava menor naquele dia (8.631 soldados); a soma de níveis fica 1% abaixo e no dia 60 o poder era igual.
- `SEMCACA=1` desliga as caçadas no roteiro, para comparar na mesma versão.
- O roteiro escolhe sempre o alvo vencível e a tropa automática. Gente erra mais e caça menos: tratar como teto.

## Perdas do PvE revistas (0.68.0, regras 2026-12-27.5; estimativas próprias)
Pergunta: caçar todos os dias deixava o jogador mais fraco? Medido com o roteiro da 0.67.0 instrumentado por tipo de luta (`ferramentas/progressao.js`; 90 dias, semente 1, já com as marchas retas).

Mortos em 90 dias por origem, com as regras de caça da 0.67.0 e com as novas:

| Perfil | Caça, covil e chefe (0.67) | Caça, covil e chefe (0.68) | Cidades e reuniões (0.67) | Cidades e reuniões (0.68) |
|---|---|---|---|---|
| Casual | 4.847 | 1.579 | 37.144 | 37.044 |
| Ativo | 25.131 | 8.787 | 46.011 | 48.331 |
| Intensivo | 41.253 | 9.186 | 30.502 | 37.241 |

- **A maior parte das mortes nunca foi das caçadas**, e sim de ataques e reuniões contra cidades, que o roteiro repete sempre que vence. Essa regra não mudou: guerra entre reinos continua custando caro.
- Nas caçadas o prejuízo tinha duas partes: 6% das baixas morriam mesmo com hospital livre, e a marcha saía da vaga de uma coleta que renderia cerca de 340 mil recursos. Para quem joga pouco, ignorar as criaturas
  dava quase o mesmo resultado.
- **Mudanças:** 35% de quem cai volta com ferimento leve; contra criatura comum ninguém morre com leito livre (chefe: 3%, era 6%); recursos por vitória 3,6 → 5 (chefe 1,5 → 1,8); duas primeiras vitórias do dia
  rendem cinco vezes mais (`RULES.cacadas.fartura`).

Castelo · soma de níveis · poder · mortos acumulados, 0.68.0, semente 1:

| Dia | Casual | Ativo | Intensivo |
|---|---|---|---|
| 7 | 13 · 218 · 42.990 · 0 | 15 · 404 · 85.460 · 6 | 15 · 414 · 92.020 · 245 |
| 30 | 19 · 485 · 89.450 · 3.973 | 22 · 756 · 151.590 · 8.207 | 22 · 795 · 168.840 · 8.745 |
| 60 | 22 · 817 · 139.820 · 17.158 | 26 · 1.042 · 207.470 · 29.394 | 27 · 1.074 · 230.570 · 24.036 |
| 90 | 25 · 995 · 171.810 · 38.629 | 29 · 1.218 · 218.450 · 57.213 | 29 · 1.268 · 265.950 · 47.053 |
| 90 na 0.67.0 | 24 · 981 · 167.220 · 42.864 | 28 · 1.217 · 214.870 · 76.392 | 29 · 1.243 · 265.090 · 84.085 |

Quem caça contra quem ignora as criaturas, dia 90 (soma de níveis · poder):

| Perfil, semente | Caça | Não caça |
|---|---|---|
| Casual, 1 | 995 · 171.810 | 972 · 169.320 |
| Casual, 2 | 1.008 · 173.220 | 981 · 154.280 |
| Casual, 3 | 991 · 155.240 | 971 · 152.830 |
| Ativo, 1 | 1.218 · 218.450 | 1.231 · 213.550 |
| Ativo, 2 | 1.224 · 245.530 | 1.215 · 239.610 |

- Em todas as comparações quem caça termina com mais poder; na soma de níveis ganha em quatro de cinco e perde 1% na outra. A vantagem é pequena de propósito (1% a 3%, com um caso de 12%): caçar não vira o caminho obrigatório.
- Limites: jogador simulado, três sementes no casual, duas no ativo e uma no intensivo (sem a versão que não caça). Gente erra mais e escolhe pior; tratar como direção, não como previsão.

## Reino menor, inimigos por perto e Academia (0.69.0, regras 2026-12-28.1; estimativas próprias)

**Reino** (`cat core.js ferramentas/reino-medidas.js | node`)

| Medida | 0.68.0 | 0.69.0 |
|---|---|---|
| Casas | 589.824 | 147.456 |
| Pontos de coleta por mil casas | 129,1 | 112,4 (−12,9%) |
| Bosques, campos, pedreiras e minas | 18.876, 19.048, 19.080 e 19.114 | 4.196, 4.172, 4.123 e 4.079 |
| Criaturas no reino | — | 2.950, de 19 a 21 por mil casas em cada província |
| Lotação estimada | — | 368 cidades (limite dado pelas criaturas; pontos dariam 552 e espaço confortável, 899) |

**Dificuldade em volta da cidade** (combate real, exército do momento; a meta é 25/45/20/10)

| Castelo e tropa | Fácil | Adequada | Desafiadora | Perigosa | Fora de alcance |
|---|---|---|---|---|---|
| 4, 60 soldados | 21% | 51% | 18% | 10% | 0% |
| 8, 320 | 26% | 41% | 23% | 10% | 0% |
| 13, 2 mil | 28% | 36% | 21% | 0% | 15% |
| 18, 5 mil | 23% | 38% | 28% | 0% | 10% |
| 25, 7 mil | 26% | 38% | 26% | 10% | 0% |
| 30, 11 mil | 26% | 41% | 23% | 10% | 0% |

Dentro de 14 casas; em todos os casos há catorze criaturas vencíveis a até 20 casas. "Fora de alcance" é a que passa do limite de 14 níveis acima do castelo.

**Academia.** Exemplos de custo (madeira/comida) e tempo sem bônus: economia, nível 1, 550/240 e 15 min; nível 10, 37.795/16.493 e 13 h. Faixa média, nível 1, 4.560/4.000 e 1 h; nível 10, 175 mil/154 mil e 23 h.
Caçada imperial, nível 1, 44,5 mil/40 mil e 4 h; nível 10, 919 mil/826 mil e 49 h. Os 16 estudos antigos não mudaram de preço nem de tempo.

**Progressão simulada** (`ferramentas/progressao.js`, mesma rotina nas duas versões, duas sementes; em cada célula, 0.68.0 → 0.69.0, semente 1 e semente 2)

| Perfil e dia | Castelo | Poder | Níveis de estudo |
|---|---|---|---|
| Casual, 7 | 13→13 · 13→13 | 43.460→43.160 · 43.160→43.160 | 8→8 · 8→8 |
| Casual, 30 | 19→19 · 19→19 | 89.580→86.450 · 76.770→84.550 | 37→37 · 41→38 |
| Casual, 60 | 22→22 · 22→23 | 139.840→128.920 · 126.510→144.180 | 67→73 · 70→76 |
| Casual, 90 | 24→25 · 25→25 | 168.430→162.150 · 172.520→174.420 | 93→100 · 95→101 |
| Ativo, 7 | 15→15 · 15→15 | 84.850→84.870 · 83.660→85.100 | 21→17 · 19→16 |
| Ativo, 30 | 22→22 · 22→22 | 151.160→155.210 · 156.320→156.140 | 44→45 · 43→54 |
| Ativo, 60 | 26→26 · 27→27 | 207.320→208.460 · 212.890→215.650 | 77→83 · 77→86 |
| Ativo, 90 | 29→29 · 29→29 | 219.420→249.510 · 245.260→250.830 | 99→138 · 99→139 |
| Intensivo, 7 | 16→16 · 16→16 | 97.260→98.480 · 98.550→100.010 | 10→16 · 20→10 |
| Intensivo, 30 | 22→23 · 23→23 | 171.560→174.650 · 172.150→176.940 | 52→57 · 50→57 |
| Intensivo, 60 | 27→27 · 27→27 | 229.340→232.810 · 232.820→232.020 | 80→94 · 79→94 |
| Intensivo, 90 | 29→30 · 29→30 | 264.480→275.420 · 265.730→275.490 | 95→145 · 95→146 |

- Noventa dias, casual/ativo/intensivo (semente 1): coleta 170,9→188,8 mi, 334,0→368,1 mi e 369,0→404,0 mi; saque de caçada 9,4→11,0 mi, 66,0→79,3 mi e 95,5→118,7 mi; gasto em estudo 0,67→2,77 mi, 1,45→4,60 mi e
  1,78→4,70 mi; mortos 36,3→34,9 mil, 52,5→54,6 mil e 42,1→57,0 mil; produção por hora 225→259 mil, 269→305 mil e 290→303 mil.
- Caçadas vencidas em 90 dias: 229→196 (casual), 763→547 (ativo) e 1.196→1.548 (intensivo). O nível acompanha a tropa: quem joga pouco faz menos lutas, cada uma rendendo mais.
- **Sem curva exponencial:** o castelo do dia 90 muda no máximo um nível e o poder entre −4% e +14%. Os estudos novos somam teto por efeito, então o ganho para de crescer quando a árvore fecha.
- O intensivo perde mais gente nas duas sementes (42→57 mil e 36→53 mil). Quase tudo vem de atacar mais cidades (49→60 lutas na segunda semente); caçada comum continua sem mortos, só com feridos, que
  dobraram porque os bandos por perto agora são do tamanho do exército.

## VIP refeito, cura grátis e acampamentos (0.70.0, regras 2026-12-30.1; estimativas próprias)

| VIP | Pontos | Degrau | GRÁTIS (0.69.0) | GRÁTIS (0.70.0) | Produção | Itens da presença |
|---|---|---|---|---|---|---|
| 1 | 0 | — | 5 min | **2 min** | +2% | 1 |
| 2 | 400 (era 500) | 400 | 6 min | **3 min** | +3% | 2 |
| 3 | 1.000 (1.500) | 600 | 7 min | **4 min** | +4% | 3 |
| 4 | 1.900 (3.500) | 900 | 8 min | **5 min** | +5% | 6 |
| 5 | 3.300 (7.500) | 1.400 | 10 min | **7 min** | +6% | 4, maiores |
| 6 | 5.400 (13.000) | 2.100 | 12 min | **9 min** | +7% | 5 |
| 7 | 8.500 (21.000) | 3.100 | 14 min | **11 min** | +8% | 8 |
| 8 | 13.200 (32.000) | 4.700 | 16 min | **14 min** | +9% | 9 |
| 9 | 20.200 (46.000) | 7.000 | 18 min | **17 min** | +10% | 10 |
| 10 | 30.800 (65.000) | 10.600 | 20 min | **20 min** | +12% | 9, os maiores |

Cada degrau custa perto de uma vez e meia o anterior. O GRÁTIS de obra e estudo é do nível; o de treino e cura, e a produção, pedem ativação.
Pontos só com fontes gratuitas (`cat core.js ferramentas/simular-vip.js | node`; hábitos de jogo estimados):

| Perfil | 7 dias | 30 dias | 60 dias | 90 dias | 180 dias | 1 ano | Dias do ano com VIP ativo |
|---|---|---|---|---|---|---|---|
| Assíduo, todo dia | 205, VIP 1 | 940, VIP 2 | 1.775, VIP 3 | 2.660, VIP 4 | 5.285, VIP 5 | 10.490, VIP 7 | 96% |
| Regular, 4 dias por semana | 95, VIP 1 | 435, VIP 2 | 890, VIP 2 | 1.285, VIP 3 | 2.515, VIP 4 | 5.035, VIP 5 | 43% |
| Casual, fim de semana | 50, VIP 1 | 155, VIP 1 | 345, VIP 1 | 490, VIP 2 | 975, VIP 2 | 1.965, VIP 4 | 22% |

Nesse ritmo o VIP 10 leva cerca de 3 anos para o assíduo e 6 anos e meio para o regular.

**Progressão simulada** (`ferramentas/progressao.js`, mesma rotina nas duas versões; 0.69.0 → 0.70.0, semente 1)

| Perfil e dia | Castelo | Poder | VIP (pontos) | Horas poupadas no GRÁTIS | Só na cura | Treinados | Curados | Mortos | Caçadas | Acampamentos |
|---|---|---|---|---|---|---|---|---|---|---|
| Casual, 7 | 13→12 | 43.160→39.130 | 1 (170)→1 (310) | 3,9→2,4 | 0,5 | 2.180→1.977 | 2.880→2.762 | 0→0 | 38→35 | 0→0 |
| Casual, 30 | 19→19 | 86.450→82.650 | 2 (730)→2 (905) | 7,6→4,2 | 1 | 7.365→8.460 | 38.045→36.494 | 3.759→4.904 | 147→116 | 15→17 |
| Casual, 60 | 22→22 | 128.920→137.280 | 2 (1.410)→3 (1.650) | 11,9→8,4 | 1,3 | 20.838→19.476 | 102.774→94.313 | 16.652→14.214 | 175→140 | 35→41 |
| Casual, 90 | 25→25 | 162.150→173.080 | 3 (2.050)→4 (2.270) | 15,0→10,6 | 1,3 | 40.168→42.108 | 201.969→202.305 | 34.863→35.643 | 196→158 | 49→57 |
| Ativo, 7 | 15→15 | 84.870→84.740 | 1 (210)→2 (405) | 8,2→4,9 | 1 | 4.513→4.559 | 36.954→33.285 | 135→204 | 178→153 | 21→12 |
| Ativo, 30 | 22→21 | 155.210→144.770 | 2 (840)→3 (1.080) | 14,8→12,3 | 4,7 | 17.614→15.414 | 185.557→159.851 | 10.283→8.561 | 373→311 | 84→72 |
| Ativo, 60 | 26→26 | 208.460→207.730 | 3 (1.640)→4 (1.910) | 23,5→25,9 | 10 | 39.040→37.963 | 426.024→396.342 | 29.350→28.273 | 472→397 | 170→161 |
| Ativo, 90 | 29→29 | 249.510→248.340 | 3 (2.370)→4 (2.655) | 31,6→35,3 | 12,3 | 66.004→58.611 | 732.351→697.638 | 54.599→47.273 | 547→484 | 251→242 |
| Intensivo, 7 | 16→16 | 98.480→93.930 | 1 (210)→2 (435) | 13,7→9,1 | 3 | 5.426→5.551 | 83.790→75.871 | 60→228 | 296→283 | 48→48 |
| Intensivo, 30 | 23→23 | 174.650→176.540 | 2 (890)→3 (1.160) | 27,1→28,0 | 13,1 | 23.694→21.905 | 395.552→395.974 | 14.743→12.725 | 753→658 | 186→186 |
| Intensivo, 60 | 27→27 | 232.810→232.140 | 3 (1.690)→4 (1.960) | 41,3→51,2 | 26 | 45.144→47.429 | 884.353→881.386 | 33.566→35.851 | 1161→1019 | 366→366 |
| Intensivo, 90 | 30→30 | 275.420→275.150 | 3 (2.490)→4 (2.790) | 52,7→71,6 | 36,2 | 70.640→84.072 | 1.470.640→1.502.761 | 56.953→70.385 | 1548→1395 | 546→546 |

- **Castelo e poder não mudam de curva:** no máximo um nível de castelo e entre −9% e +7% de poder em qualquer marco; no dia 90, −0,5% a +7%. A segunda semente (casual e ativo) dá o mesmo desenho.
- **A cura grátis não apaga a perda:** o custo de curar continua, os mortos continuam mortos e o tempo poupado na cura vai de 1 h (casual) a 36 h (intensivo) em noventa dias.
- **Caçadas:** 9% a 20% a menos. A oferta de criaturas por perto é a mesma (43 contra 44 a até 30 casas) e jogar com o mapa antigo não muda o resultado; com o GRÁTIS antigo a diferença some em uma semente e cai pouco na outra.
  A causa principal é o GRÁTIS menor do VIP 1, que faz render menos cada visita curta.
- **Acampamentos:** vencidos no mesmo ritmo com 33% menos deles no mapa: quem joga nunca ficou sem alvo.
- **Lotes picados:** sem o fôlego, treinar e curar em lotes mínimos zeraria a espera. Com ele, partir o lote nunca rende mais que o tempo que correu no relógio (`ferramentas/medir-lotes.js`).

## Moeda Real e Loja Real (0.71.0; estimativas próprias)
Jogadores simulados com o motor real (`LOJA=gratis|casual|moderado|intensivo|elevado` em `ferramentas/progressao.js`), 180 dias, mesma rotina para quem paga e para quem não paga. Quem paga compra os pacotes no primeiro dia em que o
castelo permite, repete a cada 30 dias e gasta as moedas no que mais adianta a conta. "Elevado" compra todo o limite: é o máximo que a loja aceita. Preços e conteúdos em `LOJA_REAL.md`.

| Rotina e gasto por 30 dias | Dia | Castelo | Poder | Contra o gratuito | Tropa | Contra o gratuito | Recursos guardados | Moedas em caixa |
|---|---|---|---|---|---|---|---|---|
| Ativo · Gratuito | 1 | 10 | 25.150 | — | 1.260 | — | 0,2 mi | 0 |
|  | 7 | 15 | 84.690 | — | 4.373 | — | 0,9 mi | 1 |
|  | 30 | 22 | 153.500 | — | 7.350 | — | 9,1 mi | 0 |
|  | 90 | 29 | 249.530 | — | 11.640 | — | 40,2 mi | 5 |
|  | 180 | 35 | 317.600 | — | 15.518 | — | 43,3 mi | 3 |
| Ativo · Casual pagante, R$ 10,50 | 1 | 11 | 37.580 | +49% | 2.123 | +68% | 0,2 mi | 10 |
|  | 7 | 16 | 88.830 | +5% | 4.605 | +5% | 1,6 mi | 0 |
|  | 30 | 22 | 154.630 | +1% | 7.380 | +0% | 9,9 mi | 19 |
|  | 90 | 29 | 250.530 | +0% | 11.640 | +0% | 14,5 mi | 2 |
|  | 180 | 35 | 317.700 | +0% | 15.518 | +0% | 48,7 mi | 22 |
| Ativo · Moderado, R$ 52,70 | 1 | 11 | 34.900 | +39% | 1.898 | +51% | 0,2 mi | 1.475 |
|  | 7 | 16 | 84.830 | +0% | 4.695 | +7% | 1,6 mi | 934 |
|  | 30 | 23 | 161.490 | +5% | 7.958 | +8% | 8,4 mi | 1.478 |
|  | 90 | 29 | 250.460 | +0% | 11.663 | +0% | 39,8 mi | 1.820 |
|  | 180 | 36 | 324.610 | +2% | 16.140 | +4% | 55,8 mi | 3.194 |
| Ativo · Intensivo, R$ 115,20 | 1 | 11 | 35.100 | +40% | 1.898 | +51% | 0,1 mi | 1.578 |
|  | 7 | 17 | 91.340 | +8% | 5.063 | +16% | 1,0 mi | 3.713 |
|  | 30 | 23 | 163.590 | +7% | 8.003 | +9% | 4,4 mi | 6.891 |
|  | 90 | 30 | 257.790 | +3% | 12.195 | +5% | 41,3 mi | 12.589 |
|  | 180 | 36 | 326.230 | +3% | 16.163 | +4% | 95,8 mi | 22.570 |
| Ativo · Elevado, R$ 303,50 | 1 | 11 | 37.290 | +48% | 2.100 | +67% | 0,2 mi | 4.565 |
|  | 7 | 17 | 96.960 | +14% | 5.205 | +19% | 0,9 mi | 13.100 |
|  | 30 | 24 | 174.730 | +14% | 8.400 | +14% | 7,3 mi | 25.668 |
|  | 90 | 30 | 258.560 | +4% | 12.240 | +5% | 22,0 mi | 49.837 |
|  | 180 | 37 | 335.950 | +6% | 16.755 | +8% | 77,1 mi | 87.973 |
| Casual · Gratuito | 1 | 7 | 14.730 | — | 682 | — | 0,1 mi | 0 |
|  | 7 | 12 | 39.130 | — | 1.997 | — | 0,3 mi | 2 |
|  | 30 | 19 | 85.590 | — | 3.669 | — | 1,2 mi | 4 |
|  | 90 | 25 | 160.880 | — | 5.304 | — | 23,8 mi | 10 |
|  | 180 | 31 | 243.330 | — | 9.449 | — | 30,3 mi | 5 |
| Casual · Casual pagante, R$ 10,50 | 1 | 7 | 14.730 | +0% | 682 | +0% | 0,1 mi | 20 |
|  | 7 | 13 | 41.160 | +5% | 2.030 | +2% | 0,4 mi | 10 |
|  | 30 | 19 | 78.170 | −9% | 2.934 | −20% | 2,3 mi | 23 |
|  | 90 | 25 | 164.180 | +2% | 5.497 | +4% | 28,9 mi | 13 |
|  | 180 | 31 | 245.180 | +1% | 9.554 | +1% | 22,6 mi | 18 |
| Casual · Moderado, R$ 52,70 | 1 | 7 | 14.730 | +0% | 682 | +0% | 0,1 mi | 1 |
|  | 7 | 13 | 43.900 | +12% | 2.200 | +10% | 0,5 mi | 1.475 |
|  | 30 | 20 | 85.530 | −0% | 3.065 | −16% | 3,4 mi | 1.505 |
|  | 90 | 26 | 170.120 | +6% | 5.574 | +5% | 20,7 mi | 1.787 |
|  | 180 | 32 | 231.870 | −5% | 8.065 | −15% | 23,1 mi | 1.793 |
| Casual · Elevado, R$ 303,50 | 1 | 7 | 14.730 | +0% | 682 | +0% | 0,1 mi | 445 |
|  | 7 | 13 | 44.380 | +13% | 2.200 | +10% | 0,6 mi | 7.565 |
|  | 30 | 21 | 96.750 | +13% | 4.142 | +13% | 1,9 mi | 25.638 |
|  | 90 | 28 | 198.030 | +23% | 7.761 | +46% | 36,3 mi | 48.934 |
|  | 180 | 34 | 262.390 | +8% | 10.725 | +14% | 18,9 mi | 85.255 |
| Intensivo · Gratuito | 1 | 11 | 46.260 | — | 2.831 | — | 0,2 mi | 2 |
|  | 7 | 16 | 98.970 | — | 5.289 | — | 1,8 mi | 1 |
|  | 30 | 23 | 172.170 | — | 8.758 | — | 12,2 mi | 2 |
|  | 90 | 30 | 274.850 | — | 13.847 | — | 47,0 mi | 3 |
|  | 180 | 36 | 347.160 | — | 18.292 | — | 209,6 mi | 5 |
| Intensivo · Elevado, R$ 303,50 | 1 | 11 | 55.170 | +19% | 3.358 | +19% | 0,3 mi | 4.565 |
|  | 7 | 17 | 107.590 | +9% | 6.095 | +15% | 2,6 mi | 13.424 |
|  | 30 | 24 | 192.790 | +12% | 9.843 | +12% | 12,2 mi | 25.728 |
|  | 90 | 31 | 283.740 | +3% | 14.467 | +4% | 36,1 mi | 50.241 |
|  | 180 | 38 | 369.910 | +7% | 19.684 | +8% | 188,8 mi | 88.975 |

| Elevado contra gratuito, três sementes | Dia 1 | 7 | 30 | 90 | 180 |
|---|---|---|---|---|---|
| Ativo: poder | +23% a +48% | +13% a +20% | +11% a +14% | +4% a +10% | +5% a +12% |
| Ativo: tropa | +31% a +67% | +18% a +23% | +14% a +15% | +5% a +18% | +7% a +8% |
| Ativo: castelo do gratuito → do pagante | 10→11, 10→11, 10→11 | 15→17, 15→17, 15→17 | 22→24, 22→24, 22→24 | 29→30, 29→31, 29→30 | 35→37, 35→37, 35→37 |
| Ativo: um contra um, tropa que sobra ao pagante | 74%, 57%, 57% | 51%, 52%, 47% | 42%, 46%, 41% | 32%, 43%, 73% | 52%, 87%, 45% |
| Ativo: gratuitos juntos que vencem o pagante | 2, 2, 2 | 2, 2, 2 | 2, 2, 2 | 2, 2, 2 | 2, 4, 2 |
| Casual: poder | +0% | +8% a +18% | +13% a +22% | +14% a +23% | +8% a +20% |
| Casual: tropa | +0% | +8% a +20% | +13% a +17% | +17% a +46% | +14% a +53% |
| Casual: castelo do gratuito → do pagante | 7→7, 7→7, 7→7 | 12→13, 13→13, 13→13 | 19→21, 19→21, 19→21 | 25→28, 25→28, 25→28 | 31→34, 31→34, 31→34 |
| Casual: um contra um, tropa que sobra ao pagante | perde, perde, perde | 35%, 40%, 55% | 19%, 45%, 47% | 69%, 47%, 45% | 32%, 60%, 34% |
| Casual: gratuitos juntos que vencem o pagante | 2, 2, 2 | 2, 2, 2 | 2, 2, 2 | 2, 2, 2 | 2, 2, 2 |

Casual que gasta R$ 303,50 por mês contra ativo que não gasta: dia 1 −41%, dia 7 −48%, dia 30 −37%, dia 90 −21%, dia 180 −17% de poder.

**Leitura**
- **Quanto o dinheiro adianta:** do dia 7 em diante, comprar tudo dá de 3% a 23% a mais de poder sobre a mesma rotina sem pagar. Gastos de até R$ 115,20 ficam entre −9% e +12%, dentro da variação de uma partida para outra.
- **Primeiro dia:** é onde a diferença aparece mais (de 23% a 48% no perfil ativo, cerca de um nível de castelo). Gastar R$ 10,50 ou R$ 303,50 dá quase o mesmo, porque a cota semanal de aceleração segura; no dia 7 ela já caiu.
- **Tempo de jogo vale mais que dinheiro:** o casual que compra tudo segue atrás do ativo que não gasta em todos os marcos.
- **Combate:** o pagante vence sozinho um gratuito de mesma rotina. **Dois gratuitos juntos vencem o pagante em 29 das 30 medições**; na que falta (ativo, semente 2, dia 180) foram precisos quatro, porque quase três quartos da tropa
  do gratuito estavam em treino ou em cura naquele instante. Numa aliança, a marcha de quem não paga continua decidindo a reunião.
- **Tropa do casual** varia muito de uma medição para outra (a guerra do dia pesa mais que a compra): de +8% a +53%. É o ponto a vigiar com jogadores reais.
- **Inflação e acúmulo:** o estoque de quem paga não cresce de forma constante sobre o do gratuito; o carregamento entrega horas da própria produção e tem cota. O que sobra é **moeda**: quem compra tudo termina 180 dias com cerca de 88 mil
  paradas, contra 29.050 que custam todas as aparências. A tela avisa antes da compra.
- **De graça:** em 180 dias o casual junta 390 moedas e o ativo cerca de 920, o bastante para uma moldura lendária ou várias raras. Nenhuma vantagem de jogo é exclusiva de quem paga.
- **Abuso:** cotas somam avulsos e ofertas, não voltam com o relógio atrasado, e a loja não vende moeda, recurso avulso, tropa nem sorteio; não há compra que se revenda (`loja-test.js`, `fuzz-test.js`).

**Ajuste feito pela simulação.** Na primeira versão os pacotes somavam 414 h de aceleração por 30 dias. Diferença de poder no dia 30, comprar tudo contra gratuito:

| Pacotes | Casual, seis sementes | Ativo, quatro sementes |
|---|---|---|
| Primeira versão (414 h) | +24% em média, até +35% | +15% em média, até +19% |
| **Final (296 h; Prata, Ouro e Diamante reduzidos)** | **+14%, até +22%** | **+12%, até +14%** |
| Sem aceleração nem carregamento, para comparar | +4%, até +13% | não medido |

São jogadores simulados: hábitos, abandono e guerra entre pessoas podem mudar estes números.
