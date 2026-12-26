# Balanceamento e escala (regras 2026-12-26.1)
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

Pontos: presença 10 por dia, semana completa 40, capítulos 20/30/40/50/60 (200 no total). Teto gratuito perto de 5.900 por ano.

Simulação de presença (`cat core.js ferramentas/simular-vip.js | node`; pontos e nível):

| Perfil | 30 dias | 90 dias | 180 dias | 365 dias |
|---|---|---|---|---|
| Assíduo | 550 · VIP 2 | 1.520 · VIP 3 | 3.000 · VIP 3 | 5.930 · VIP 4 |
| Regular | 300 · VIP 1 | 850 · VIP 2 | 1.650 · VIP 3 | 3.330 · VIP 3 |
| Casual | 100 · VIP 1 | 300 · VIP 1 | 590 · VIP 2 | 1.180 · VIP 2 |

Na 0.62.0 o mesmo sistema levava um jogador ao VIP 5 em 7 dias, porque missões e metas pagavam pontos. Os níveis 5 a 10 ficam fora do
alcance só com as fontes de hoje: são espaço para fontes futuras (eventos), não uma promessa. Referência do gênero (guias públicos de Rise of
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
