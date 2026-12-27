# Simulação anual de progressão

Uma trajetória por perfil, semente 1. Os números descrevem o roteiro automático e não medem retenção de pessoas. A coluna de pesquisas soma níveis concluídos. O poder militar usa a função de classificação do jogo. Horas de obra são a soma das durações das filas encerradas, inclusive filas paralelas. Recursos em estoque na ordem madeira, comida, pedra e ferro, sem reserva nem itens.

As visitas seguem ferramentas/progressao.js. No ensaio anual o roteiro toma decisões a cada seis minutos durante a sessão e mantém o avanço do relógio entre visitas. Casual faz duas visitas diárias, ativo sete e muito ativo doze, sujeitos a faltas. Gratuito usa o perfil casual sem colher o presente VIP. VIP usa o ativo sem acessar a Loja Real. Todos recebem os benefícios iniciais normais. O ensaio moderado tenta adquirir Ferro, Bronze e Prata a cada mês. O intensivo tenta um pacote de cada até Ouro. Não há pagamentos reais.

Militar treina até 98% da capacidade dentro do orçamento e visita até oito acampamentos por dia. Econômico mira 32% e evita acampamentos. Coleta mira 80% e evita também caçadas. Retorno pula as visitas dos dias 30 a 59. Não há guerra entre jogadores humanos no ensaio.

| Perfil | 7 d | 30 d | 60 d | 90 d | 180 d | 365 d |
|---|---:|---:|---:|---:|---:|---:|
| Casual | 8 | 17 | 22 | 24 | 31 | 40 |
| Ativo | 15 | 21 | 26 | 29 | 35 | 40 |
| Muito ativo | 16 | 23 | 27 | 30 | 36 | 40 |
| Gratuito sem resgate diário VIP | 8 | 17 | 22 | 25 | 30 | 40 |
| VIP gratuito sem loja | 15 | 21 | 26 | 29 | 35 | 40 |
| Pagante moderado | 16 | 22 | 27 | 29 | 35 | 40 |
| Pagante intensivo | 16 | 23 | 27 | 30 | 36 | 40 |
| Militar | 15 | 21 | 26 | 29 | 35 | 40 |
| Econômico | 15 | 21 | 25 | 28 | 34 | 40 |
| Coleta | 15 | 21 | 25 | 28 | 34 | 40 |
| Retorno após pausa | 15 | 21 | 22 | 26 | 33 | 40 |

## Casual

| Dia | Castelo | Poder militar | Tropas | Pesquisas | Estoque | Horas de obra | Principal obstáculo do intervalo |
|---:|---:|---:|---:|---:|---|---:|---|
| 7 | 8 | 10976 | 702 | 7 | 241125 / 209013 / 20879 / 10533 | 7 | fila ocupada 6x, obra em curso 4x |
| 30 | 17 | 0 | 2437 | 32 | 160323 / 1177655 / 199744 / 312266 | 297 | obra em curso 23x, falta Madeira 6x |
| 60 | 22 | 0 | 3793 | 66 | 5519710 / 9165684 / 5775 / 574372 | 965 | obra em curso 37x, falta Pedra 6x |
| 90 | 24 | 98872 | 6166 | 100 | 9654568 / 21914503 / 359202 / 821796 | 1928 | falta Pedra 25x, obra em curso 24x |
| 180 | 31 | 0 | 7197 | 172 | 11551754 / 14333676 / 1483427 / 1936371 | 6631 | obra em curso 89x, falta Madeira e Comida 11x |
| 365 | 40 | 248421 | 13954 | 375 | 104801881 / 131933840 / 7975583 / 15812725 | 17911 | obra em curso 283x, castelo máximo 20x |

## Ativo

| Dia | Castelo | Poder militar | Tropas | Pesquisas | Estoque | Horas de obra | Principal obstáculo do intervalo |
|---:|---:|---:|---:|---:|---|---:|---|
| 7 | 15 | 56155 | 4185 | 19 | 210044 / 340653 / 361448 / 220409 | 166 | obra em curso 29x, fila ocupada 4x |
| 30 | 21 | 106823 | 6848 | 41 | 802449 / 1285531 / 1870352 / 1393695 | 1003 | obra em curso 80x, falta Madeira e Comida 16x |
| 60 | 26 | 32240 | 9771 | 82 | 2817019 / 5253423 / 3766457 / 2426987 | 2867 | obra em curso 176x, falta Madeira 14x |
| 90 | 29 | 0 | 9009 | 140 | 1397871 / 2651806 / 9363311 / 5516456 | 4702 | obra em curso 162x, falta Madeira e Comida 33x |
| 180 | 35 | 79671 | 15495 | 246 | 13939986 / 18110097 / 24483339 / 21031168 | 10774 | obra em curso 392x |
| 365 | 40 | 69532 | 19829 | 474 | 313817370 / 428874327 / 56313813 / 56349941 | 23570 | castelo máximo 655x, obra em curso 598x |

## Muito ativo

| Dia | Castelo | Poder militar | Tropas | Pesquisas | Estoque | Horas de obra | Principal obstáculo do intervalo |
|---:|---:|---:|---:|---:|---|---:|---|
| 7 | 16 | 61852 | 5491 | 17 | 240142 / 280688 / 641167 / 457862 | 244 | obra em curso 61x, falta Madeira e Comida 9x |
| 30 | 23 | 143222 | 8900 | 56 | 2972219 / 3113664 / 2529762 / 2547930 | 1502 | obra em curso 187x, falta Comida 3x |
| 60 | 27 | 117883 | 11603 | 92 | 3960848 / 5463665 / 6022518 / 5055647 | 3490 | obra em curso 349x, falta Madeira e Comida 8x |
| 90 | 30 | 167472 | 13796 | 144 | 12986675 / 10644361 / 13786425 / 9740014 | 5576 | obra em curso 304x, falta Madeira e Comida 40x |
| 180 | 36 | 315430 | 18318 | 292 | 43728708 / 44976918 / 38495279 / 28951038 | 11628 | obra em curso 720x |
| 365 | 40 | 158313 | 22661 | 491 | 402081544 / 569671948 / 88409928 / 88081682 | 25158 | castelo máximo 1453x, obra em curso 767x |

## Gratuito sem resgate diário VIP

| Dia | Castelo | Poder militar | Tropas | Pesquisas | Estoque | Horas de obra | Principal obstáculo do intervalo |
|---:|---:|---:|---:|---:|---|---:|---|
| 7 | 8 | 10976 | 702 | 7 | 241125 / 209013 / 20879 / 10533 | 7 | fila ocupada 6x, obra em curso 4x |
| 30 | 17 | 0 | 2427 | 33 | 277517 / 1117913 / 229562 / 323340 | 287 | obra em curso 26x, fila ocupada 2x |
| 60 | 22 | 71269 | 4824 | 70 | 3979377 / 8440756 / 95821 / 616726 | 957 | obra em curso 37x, falta Madeira 5x |
| 90 | 25 | 0 | 4894 | 97 | 41770 / 6090166 / 101500 / 702874 | 2017 | obra em curso 35x, falta Madeira e Pedra 10x |
| 180 | 30 | 127792 | 9081 | 179 | 5806613 / 9194573 / 2183018 / 2427113 | 6203 | obra em curso 79x, falta Madeira e Comida 21x |
| 365 | 40 | 0 | 10469 | 375 | 95787819 / 123335639 / 9720898 / 21744761 | 17582 | obra em curso 284x, falta Madeira e Comida 19x |

## VIP gratuito sem loja

| Dia | Castelo | Poder militar | Tropas | Pesquisas | Estoque | Horas de obra | Principal obstáculo do intervalo |
|---:|---:|---:|---:|---:|---|---:|---|
| 7 | 15 | 50500 | 4095 | 20 | 38643 / 195182 / 321712 / 207940 | 165 | obra em curso 29x, fila ocupada 5x |
| 30 | 21 | 107103 | 6923 | 41 | 675850 / 1050321 / 1248669 / 1299425 | 1043 | obra em curso 74x, falta Madeira e Comida 12x |
| 60 | 26 | 92735 | 9773 | 82 | 4236696 / 4997980 / 1026622 / 2285510 | 2908 | obra em curso 181x, falta Madeira 12x |
| 90 | 29 | 168198 | 11565 | 139 | 3038740 / 5224724 / 6430633 / 3928957 | 4819 | obra em curso 157x, falta Madeira e Comida 37x |
| 180 | 35 | 101312 | 15495 | 237 | 9114930 / 13370846 / 19312022 / 15110818 | 10868 | obra em curso 392x |
| 365 | 40 | 69571 | 19829 | 473 | 308068096 / 405485420 / 46069839 / 45860291 | 23980 | castelo máximo 663x, obra em curso 590x |

## Pagante moderado

| Dia | Castelo | Poder militar | Tropas | Pesquisas | Estoque | Horas de obra | Principal obstáculo do intervalo |
|---:|---:|---:|---:|---:|---|---:|---|
| 7 | 16 | 70065 | 4463 | 20 | 321191 / 388020 / 389932 / 254729 | 156 | obra em curso 26x, fila ocupada 8x |
| 30 | 22 | 113254 | 7350 | 51 | 255748 / 289278 / 2039884 / 1578272 | 1175 | obra em curso 80x, falta Madeira e Comida 11x |
| 60 | 27 | 133491 | 10238 | 85 | 5956114 / 7235781 / 5205550 / 2860695 | 3014 | obra em curso 181x, falta Madeira e Comida 14x |
| 90 | 29 | 0 | 9078 | 139 | 1392406 / 2113752 / 9580744 / 6121061 | 5004 | obra em curso 149x, falta Madeira e Comida 38x |
| 180 | 35 | 82302 | 15563 | 254 | 10519602 / 11138840 / 24420367 / 21834021 | 10975 | obra em curso 377x, falta Madeira e Comida 13x |
| 365 | 40 | 302525 | 19973 | 478 | 382761371 / 440365361 / 57994188 / 58425059 | 24265 | castelo máximo 795x, obra em curso 458x |

## Pagante intensivo

| Dia | Castelo | Poder militar | Tropas | Pesquisas | Estoque | Horas de obra | Principal obstáculo do intervalo |
|---:|---:|---:|---:|---:|---|---:|---|
| 7 | 16 | 52963 | 4350 | 17 | 169729 / 137705 / 340457 / 261291 | 144 | obra em curso 29x, fila ocupada 8x |
| 30 | 23 | 118385 | 7688 | 56 | 151556 / 701372 / 2313108 / 1725100 | 1183 | obra em curso 87x, falta Madeira e Comida 5x |
| 60 | 27 | 151266 | 10238 | 92 | 561651 / 149334 / 5203402 / 3291695 | 3020 | obra em curso 183x, falta Madeira e Comida 18x |
| 90 | 30 | 174891 | 12128 | 143 | 10094715 / 11538597 / 11314123 / 7349853 | 4950 | obra em curso 156x, falta Madeira e Comida 34x |
| 180 | 36 | 201713 | 16030 | 275 | 5304648 / 4201839 / 26122281 / 23598045 | 11097 | obra em curso 383x, falta Madeira e Comida 9x |
| 365 | 40 | 172479 | 19995 | 483 | 334252698 / 420885399 / 56184959 / 58831367 | 24380 | castelo máximo 828x, obra em curso 425x |

## Militar

| Dia | Castelo | Poder militar | Tropas | Pesquisas | Estoque | Horas de obra | Principal obstáculo do intervalo |
|---:|---:|---:|---:|---:|---|---:|---|
| 7 | 15 | 73607 | 5577 | 20 | 203322 / 307750 / 402602 / 254287 | 163 | obra em curso 29x, fila ocupada 7x |
| 30 | 21 | 136708 | 9027 | 41 | 1240732 / 1450536 / 1630157 / 1715809 | 1079 | obra em curso 83x, falta Madeira e Comida 11x |
| 60 | 26 | 153647 | 12680 | 82 | 5367488 / 6628600 / 3201400 / 3287448 | 2926 | obra em curso 175x, falta Madeira 14x |
| 90 | 29 | 201970 | 15045 | 138 | 9896935 / 11337065 / 10250532 / 5840862 | 4937 | obra em curso 160x, falta Madeira e Comida 37x |
| 180 | 35 | 169284 | 20186 | 240 | 3757224 / 10415298 / 26591119 / 19783675 | 11035 | obra em curso 392x |
| 365 | 40 | 327808 | 25912 | 474 | 352990807 / 446274270 / 72565745 / 58507887 | 23989 | castelo máximo 699x, obra em curso 554x |

## Econômico

| Dia | Castelo | Poder militar | Tropas | Pesquisas | Estoque | Horas de obra | Principal obstáculo do intervalo |
|---:|---:|---:|---:|---:|---|---:|---|
| 7 | 15 | 23710 | 1639 | 21 | 59787 / 209031 / 202059 / 135175 | 154 | obra em curso 29x, fila ocupada 8x |
| 30 | 21 | 37815 | 2909 | 47 | 298481 / 2149976 / 25165 / 480603 | 989 | obra em curso 76x, falta Madeira 14x |
| 60 | 25 | 38710 | 3956 | 83 | 4554011 / 7624889 / 374004 / 448211 | 2651 | obra em curso 159x, falta Madeira e Pedra 17x |
| 90 | 28 | 0 | 4003 | 139 | 8271311 / 9429275 / 860928 / 232441 | 4517 | obra em curso 171x, falta Madeira e Comida 11x |
| 180 | 34 | 67136 | 6372 | 240 | 6591802 / 6637585 / 4169459 / 6749931 | 10407 | obra em curso 363x, falta Madeira e Comida 16x |
| 365 | 40 | 165847 | 8461 | 474 | 241527509 / 355028128 / 29196291 / 30100180 | 23911 | obra em curso 664x, castelo máximo 589x |

## Coleta

| Dia | Castelo | Poder militar | Tropas | Pesquisas | Estoque | Horas de obra | Principal obstáculo do intervalo |
|---:|---:|---:|---:|---:|---|---:|---|
| 7 | 15 | 71496 | 4424 | 20 | 99665 / 125246 / 9468 / 41121 | 168 | obra em curso 33x, fila ocupada 4x |
| 30 | 21 | 116754 | 7280 | 41 | 624610 / 664863 / 61464 / 24529 | 1004 | obra em curso 65x, falta Madeira e Comida e Pedra 28x |
| 60 | 25 | 158801 | 9920 | 82 | 2592310 / 3495655 / 227681 / 27724 | 2697 | obra em curso 162x, falta Madeira e Comida e Pedra 33x |
| 90 | 28 | 191206 | 11840 | 138 | 6433524 / 6647383 / 643570 / 129124 | 4440 | obra em curso 152x, falta Madeira e Comida e Pedra 20x |
| 180 | 34 | 274122 | 15928 | 246 | 10533492 / 10817339 / 2105384 / 5237632 | 10332 | obra em curso 364x, falta Madeira e Comida 17x |
| 365 | 40 | 413553 | 21104 | 476 | 223802837 / 304432357 / 26064345 / 26044382 | 23472 | obra em curso 704x, castelo máximo 549x |

## Retorno após pausa

| Dia | Castelo | Poder militar | Tropas | Pesquisas | Estoque | Horas de obra | Principal obstáculo do intervalo |
|---:|---:|---:|---:|---:|---|---:|---|
| 7 | 15 | 56155 | 4185 | 19 | 210044 / 340653 / 361448 / 220409 | 166 | obra em curso 29x, fila ocupada 4x |
| 30 | 21 | 79192 | 6803 | 39 | 543206 / 886613 / 1855558 / 1381943 | 1003 | obra em curso 78x, falta Madeira e Comida 16x |
| 60 | 22 | 105637 | 7258 | 42 | 93198 / 1509159 / 1775340 / 1370805 | 1131 | obra em curso 2x |
| 90 | 26 | 142510 | 9773 | 82 | 3413022 / 4530967 / 2981356 / 1675992 | 2867 | obra em curso 166x, falta Madeira e Comida 22x |
| 180 | 33 | 80364 | 14127 | 217 | 16968296 / 19688068 / 14998800 / 12190669 | 8758 | obra em curso 360x, falta Madeira e Comida 28x |
| 365 | 40 | 181999 | 19654 | 462 | 211590005 / 313821910 / 42821894 / 44848643 | 21891 | obra em curso 785x, castelo máximo 470x |

## Fluxos acumulados aos 365 dias

Valores em milhões de unidades, somando materiais sem ajuste de valor relativo. A coleta interna inclui recolhimentos. Retorno agrega cargas que chegaram de marchas. Mercado é o saldo nominal das trocas, sem corrigir preços relativos. As colunas não incluem todas as rubricas. Gastos dos perfis pagantes são fictícios, em reais, e dependem de viradas de mês civil.

| Perfil | Coleta interna | Retorno | Poço | Obras | Pesquisa | Treino | Cura | Saques sofridos | Mercado | Horas aceleradas | Gasto simulado |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Casual | 2039,40 | 57,40 | 96,18 | 1885,02 | 30,26 | 5,63 | 7,82 | 25,73 | 8,00 | 1046,60 | 0,00 |
| Ativo | 2856,58 | 435,11 | 147,92 | 2356,36 | 190,05 | 8,82 | 27,00 | 19,94 | 9,53 | 1281,10 | 0,00 |
| Muito ativo | 2885,82 | 870,78 | 148,92 | 2459,59 | 232,16 | 9,92 | 49,08 | 19,45 | 5,08 | 1383,70 | 0,00 |
| Gratuito sem resgate diário VIP | 2021,29 | 58,65 | 104,17 | 1899,13 | 29,21 | 5,57 | 7,71 | 25,44 | 19,06 | 1033,10 | 0,00 |
| VIP gratuito sem loja | 2818,06 | 427,04 | 147,53 | 2357,19 | 189,81 | 9,38 | 28,18 | 19,88 | 10,46 | 1161,70 | 0,00 |
| Pagante moderado | 2946,19 | 440,16 | 154,33 | 2408,27 | 203,33 | 9,18 | 29,02 | 19,36 | 10,48 | 2370,60 | 685,10 |
| Pagante intensivo | 2941,24 | 456,41 | 153,45 | 2477,00 | 229,69 | 9,14 | 28,75 | 16,37 | 9,69 | 2969,80 | 1497,60 |
| Militar | 2795,37 | 576,12 | 146,56 | 2353,97 | 190,05 | 10,87 | 33,78 | 15,45 | 8,18 | 1297,50 | 0,00 |
| Econômico | 2886,92 | 176,36 | 142,21 | 2320,43 | 210,24 | 4,28 | 9,40 | 23,24 | 9,77 | 1213,50 | 0,00 |
| Coleta | 2784,26 | 163,67 | 137,35 | 2288,10 | 202,72 | 9,20 | 7,13 | 14,62 | 8,20 | 1050,80 | 0,00 |
| Retorno após pausa | 2540,63 | 372,04 | 128,63 | 2234,95 | 158,29 | 8,85 | 26,75 | 19,90 | 11,89 | 1269,40 | 0,00 |
