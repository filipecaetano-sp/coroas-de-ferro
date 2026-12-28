# Matriz de combate (regras 2026-12-30.5)

Gerada por `ferramentas/matriz-combate.js` com o motor real. Custo por soldado (recursos, degrau 1): Infantaria 15, Arqueiros 18, Cavalaria 26, Cerco 33.
Cada lado gasta 15000 recursos, salvo indicação. Simulação local: não substitui telemetria de jogadores.

## Custo igual, campo aberto

| Atacante | Defensor | Resultado |
| --- | --- | --- |
| Infantaria | Infantaria | empate/defesa · atacante perde 100% · defensor perde 100% · 30 r |
| Infantaria | Arqueiros | D · atacante perde 100% · defensor perde 53% · 4 r |
| Infantaria | Cavalaria | V · atacante perde 51% · defensor perde 100% · 4 r |
| Infantaria | Cerco | V · atacante perde 50% · defensor perde 100% · 5 r |
| Arqueiros | Infantaria | V · atacante perde 53% · defensor perde 100% · 4 r |
| Arqueiros | Arqueiros | D · atacante perde 100% · defensor perde 100% · 16 r |
| Arqueiros | Cavalaria | D · atacante perde 100% · defensor perde 55% · 3 r |
| Arqueiros | Cerco | V · atacante perde 49% · defensor perde 100% · 3 r |
| Cavalaria | Infantaria | D · atacante perde 100% · defensor perde 51% · 4 r |
| Cavalaria | Arqueiros | V · atacante perde 55% · defensor perde 100% · 3 r |
| Cavalaria | Cavalaria | D · atacante perde 100% · defensor perde 100% · 21 r |
| Cavalaria | Cerco | V · atacante perde 55% · defensor perde 100% · 4 r |
| Cerco | Infantaria | D · atacante perde 100% · defensor perde 50% · 5 r |
| Cerco | Arqueiros | D · atacante perde 100% · defensor perde 49% · 3 r |
| Cerco | Cavalaria | D · atacante perde 100% · defensor perde 55% · 4 r |
| Cerco | Cerco | D · atacante perde 100% · defensor perde 100% · 18 r |

## Efetivo igual (600 contra 600)

| Atacante | Defensor | Resultado |
| --- | --- | --- |
| Infantaria | Cavalaria | D · atacante perde 100% · defensor perde 40% · 3 r |
| Cavalaria | Arqueiros | V · atacante perde 30% · defensor perde 100% · 2 r |
| Arqueiros | Infantaria | V · atacante perde 38% · defensor perde 100% · 3 r |
| Cerco | Infantaria | V · atacante perde 25% · defensor perde 100% · 3 r |
| Cavalaria | Cerco | D · atacante perde 100% · defensor perde 75% · 6 r |

## Poder militar igual por tempo de treino

| Atacante | Defensor | Resultado |
| --- | --- | --- |
| Infantaria | Cavalaria | V · atacante perde 38% · defensor perde 100% · 3 r |
| Cavalaria | Arqueiros | V · atacante perde 47% · defensor perde 100% · 3 r |
| Arqueiros | Infantaria | D · atacante perde 100% · defensor perde 87% · 7 r |
| Cerco | Infantaria | D · atacante perde 100% · defensor perde 38% · 4 r |

## Castelo fortificado (muro 10, 300 armadilhas)

| Atacante | Defensor | Resultado |
| --- | --- | --- |
| Misto com cerco | 40/30/30 murado | D · atacante perde 100% · defensor perde 46% · 4 r |
| Sem cerco | 40/30/30 murado | D · atacante perde 100% · defensor perde 42% · 3 r |
| 1,5× sem cerco | 40/30/30 murado | V · atacante perde 75% · defensor perde 100% · 5 r |
| 2× sem cerco | 40/30/30 murado | V · atacante perde 49% · defensor perde 100% · 3 r |
| 1,5× misto com cerco | 40/30/30 murado | V · atacante perde 65% · defensor perde 100% · 4 r |
| 2× misto com cerco | 40/30/30 murado | V · atacante perde 35% · defensor perde 100% · 3 r |

## Reforços, comício e superioridade

| Atacante | Defensor | Resultado |
| --- | --- | --- |
| Misto | Misto + 50% de reforço | D · atacante perde 100% · defensor perde 35% · 3 r |
| Comício (2 exércitos) | Misto | V · atacante perde 22% · defensor perde 100% · 2 r |
| Efetivo 1,25× | Misto | V · atacante perde 50% · defensor perde 100% · 4 r |
| Degrau 4 (mesmo efetivo) | Degrau 1 | V · atacante perde 37% · defensor perde 100% · 3 r |
| Degrau 7 (mesmo efetivo) | Degrau 4 | V · atacante perde 42% · defensor perde 100% · 4 r |
| Bônus de ataque +15% (pesquisa/cargo) | Sem bônus | V · atacante perde 73% · defensor perde 100% · 5 r |
| Sem bônus | Bônus de defesa +15% | D · atacante perde 100% · defensor perde 73% · 5 r |

## Torneio de composições, sem bônus

35 composições em passos de 25%, custo igual. Composições que vencem todas as outras: **0**.

| Composição | Vence | Perde para | Saldo médio |
| --- | --- | --- | --- |
| 50% inf + 25% arq + 25% cav | 29 | 5 | 20% |
| 25% inf + 25% arq + 50% cav | 28 | 6 | 18% |
| 50% inf + 50% cav | 26 | 8 | 17% |
| 25% inf + 50% arq + 25% cav | 26 | 8 | 16% |
| 25% inf + 75% cav | 24 | 10 | 16% |
| 25% cav + 75% cer | 2 | 32 | -32% |
| 100% cer | 0 | 34 | -43% |

## Torneio de composições, com o bônus temporário máximo num lado (+10% ataque e defesa)

35 composições em passos de 25%, custo igual. Composições que vencem todas as outras: **2**.

| Composição | Vence | Perde para | Saldo médio |
| --- | --- | --- | --- |
| 50% inf + 25% arq + 25% cav | 34 | 0 | 31% |
| 25% inf + 25% arq + 50% cav | 34 | 0 | 30% |
| 25% inf + 50% arq + 25% cav | 32 | 2 | 28% |
| 50% inf + 50% cav | 29 | 5 | 28% |
| 75% inf + 25% cav | 29 | 5 | 27% |
| 25% cav + 75% cer | 6 | 28 | -20% |
| 100% cer | 0 | 34 | -35% |

## Formações (mesmo exército)

| Atacante | Defensor | Resultado |
| --- | --- | --- |
| Equilibrada | Equilibrada | D · atacante perde 100% · defensor perde 100% · 15 r |
| Muralha de escudos | Equilibrada | V · atacante perde 94% · defensor perde 100% · 10 r |
| Investida montada | Equilibrada | D · atacante perde 100% · defensor perde 100% · 15 r |
| Linha de cerco | Equilibrada | D · atacante perde 100% · defensor perde 100% · 15 r |
| Chuva de flechas | Equilibrada | D · atacante perde 100% · defensor perde 100% · 15 r |

## Equipamento e maestria contra o ciclo (custo igual; atacante está na desvantagem)

| Atacante | Defensor | Resultado |
| --- | --- | --- |
| Arqueiros com equipamento máximo (+35% ataque) | Cavalaria | D · atacante perde 100% · defensor perde 79% · 4 r |
| Arqueiros com maestria 10 | Cavalaria | D · atacante perde 100% · defensor perde 86% · 5 r |
| Arqueiros com equipamento e maestria máximos | Cavalaria | V · atacante perde 69% · defensor perde 100% · 3 r |
| Infantaria com equipamento máximo (+35% ataque) | Arqueiros | D · atacante perde 100% · defensor perde 79% · 5 r |
| Infantaria com maestria 10 | Arqueiros | D · atacante perde 100% · defensor perde 87% · 7 r |
| Infantaria com equipamento e maestria máximos | Arqueiros | V · atacante perde 64% · defensor perde 100% · 4 r |
| Cavalaria com equipamento máximo (+35% ataque) | Infantaria | D · atacante perde 100% · defensor perde 74% · 5 r |
| Cavalaria com maestria 10 | Infantaria | D · atacante perde 100% · defensor perde 81% · 7 r |
| Cavalaria com equipamento e maestria máximos | Infantaria | V · atacante perde 65% · defensor perde 100% · 4 r |

## Ataque conjunto, reforços e equipamento contra castelo murado

| Atacante | Defensor | Resultado |
| --- | --- | --- |
| Comício de 3 misto com cerco | Murado + 50% de reforço | V · atacante perde 26% · defensor perde 100% · 2 r |
| Comício de 3 sem cerco | Murado + 50% de reforço | V · atacante perde 44% · defensor perde 100% · 3 r |
| 1,5× com equipamento máximo | Murado com equipamento máximo | V · atacante perde 68% · defensor perde 100% · 3 r |
| 1,5× sem equipamento | Murado com equipamento máximo | V · atacante perde 93% · defensor perde 100% · 7 r |

## Torneio de 286 composições (passos de 10%, custo igual, ataque e defesa)

| Composição | Vitórias | Perda média |
| --- | --- | --- |
| 40 inf / 30 arq / 30 cav / 0 cer | 98% | 79% |
| 50 inf / 20 arq / 30 cav / 0 cer | 93% | 78% |
| 40 inf / 20 arq / 40 cav / 0 cer | 92% | 78% |
| 30 inf / 30 arq / 40 cav / 0 cer | 91% | 79% |
| 30 inf / 20 arq / 50 cav / 0 cer | 88% | 79% |
| 50 inf / 30 arq / 20 cav / 0 cer | 88% | 80% |
| 50 inf / 10 arq / 40 cav / 0 cer | 86% | 78% |
| 30 inf / 40 arq / 30 cav / 0 cer | 86% | 80% |
| … |  |  |
| Só Infantaria | 60% | 81% |
| Só Arqueiros | 60% | 83% |
| Só Cavalaria | 69% | 79% |
| Só Cerco | 0% | 100% |
