# Economia e progressão · 0.75.0

Simulação determinística com o motor compartilhado. Cada número nas tabelas é a mediana das sementes 1, 23 e 71, salvo indicação diferente. O saldo soma madeira, comida, pedra e ferro disponíveis na cidade. Reserva e itens fechados aparecem à parte. Somar materiais mede volume, sem supor que valem o mesmo. Nenhum gasto real foi feito.

## Resultado por horizonte

O ativo visita sete vezes ao dia, cerca de 12 minutos por sessão, e pode faltar 1 dia em 30. O casual visita duas vezes, cerca de 7 minutos, e pode faltar 1 dia em 7. A primeira visita dura 75 e 25 minutos, respectivamente. Guerra é um ensaio de perdas deliberado. A cada três dias elegíveis a partir do castelo 8 tenta atacar o rival com mais soldados usando uma fração do exército. Pausa interrompe as visitas entre os dias 30 e 180. Inativo para depois do dia 7. Pagante usa o perfil ativo e uma carteira simulada que tenta adquirir os pacotes de Madeira até Ouro por mês. Todos os demais usam apenas a parte gratuita da loja.

O roteiro escolhe ordens a cada seis minutos simulados e ao fim da visita. Usa agenda, coleta, ajuda, pesquisa, cura, pavilhão, mercado e aceleradores. Não representa uma pessoa aprendendo nem mede retenção. Sementes também alteram a data inicial e os ciclos do reino. Durante pausas há avanço até cada marco, sem resgates ou comandos de jogador.


| Perfil | Dia | Castelo | Saldo | Reserva | Pacotes fechados¹ | Carga fechada (h) | Aceleradores (h) | Tropas | Mortos² | Curados² | Obras do Legado² |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ativo | 1 | 8 | 105.145 | 0 | 9.275 | 0 | 7,6 | 1.065 | 0 | 102 | 0 |
| ativo | 7 | 15 | 832.415 | 0 | 75.089 | 1 | 0,8 | 4.140 | 4 | 25.135 | 0 |
| ativo | 30 | 22 | 8.378.932 | 0 | 689.048 | 3 | 0,3 | 7.305 | 8.209 | 169.104 | 0 |
| ativo | 60 | 26 | 8.813.434 | 0 | 1.164.933 | 4 | 0,0 | 9.750 | 30.720 | 392.198 | 0 |
| ativo | 90 | 29 | 25.441.712 | 0 | 1.492.651 | 2 | 4,3 | 11.535 | 56.445 | 668.487 | 0 |
| ativo | 180 | 35 | 51.546.066 | 0 | 7.224.668 | 23 | 0,0 | 15.518 | 198.312 | 2.086.084 | 0 |
| ativo | 365 | 40 | 76.979.635 | 0 | 19.734.980 | 58 | 363,2 | 19.905 | 657.362 | 7.913.010 | 12 |
| ativo | 730 | 40 | 165.924.865 | 0 | 50.555.160 | 110 | 1.614,9 | 20.490 | 1.685.821 | 20.265.189 | 62 |
| casual | 1 | 3 | 6.919 | 0 | 2.857 | 1 | 3,2 | 0 | 0 | 0 | 0 |
| casual | 7 | 8 | 212.167 | 0 | 29.605 | 1 | 11,2 | 702 | 0 | 20 | 0 |
| casual | 30 | 17 | 1.122.486 | 0 | 201.850 | 0 | 0,0 | 2.960 | 3.802 | 21.338 | 0 |
| casual | 60 | 22 | 5.915.461 | 0 | 298.723 | 1 | 0,0 | 3.944 | 15.309 | 81.373 | 0 |
| casual | 90 | 25 | 2.907.716 | 0 | 439.875 | 0 | 0,0 | 6.497 | 35.577 | 180.353 | 0 |
| casual | 180 | 30 | 21.416.340 | 0 | 2.141.529 | 7 | 0,0 | 7.667 | 120.311 | 596.232 | 0 |
| casual | 365 | 39 | 116.463.912 | 0 | 7.117.020 | 15 | 0,0 | 11.822 | 377.468 | 1.874.751 | 0 |
| casual | 730 | 40 | 161.387.707 | 0 | 34.837.400 | 75 | 839,7 | 15.027 | 1.059.496 | 4.963.805 | 32 |
| guerra | 1 | 8 | 105.145 | 0 | 9.275 | 0 | 7,6 | 1.065 | 0 | 102 | 0 |
| guerra | 7 | 15 | 794.968 | 0 | 74.897 | 1 | 0,3 | 4.140 | 295 | 25.542 | 0 |
| guerra | 30 | 22 | 7.162.839 | 0 | 573.013 | 3 | 0,0 | 7.283 | 12.916 | 173.919 | 0 |
| guerra | 60 | 26 | 18.705.235 | 0 | 883.044 | 1 | 0,0 | 9.720 | 40.767 | 420.083 | 0 |
| guerra | 90 | 29 | 26.356.342 | 0 | 1.046.394 | 2 | 0,8 | 11.520 | 78.265 | 718.676 | 0 |
| guerra | 180 | 35 | 45.119.171 | 0 | 7.439.514 | 24 | 0,0 | 15.518 | 248.360 | 2.229.424 | 0 |
| guerra | 365 | 40 | 78.268.382 | 0 | 19.962.741 | 59 | 367,5 | 19.904 | 781.573 | 8.142.095 | 12 |
| guerra | 730 | 40 | 166.716.656 | 0 | 51.180.885 | 111 | 1.638,8 | 20.489 | 1.998.966 | 20.461.853 | 62 |
| pausa | 1 | 8 | 105.145 | 0 | 9.275 | 0 | 7,6 | 1.065 | 0 | 102 | 0 |
| pausa | 7 | 15 | 832.415 | 0 | 75.089 | 1 | 0,8 | 4.140 | 4 | 25.135 | 0 |
| pausa | 30 | 22 | 6.388.019 | 0 | 677.167 | 3 | 0,8 | 6.915 | 8.198 | 167.066 | 0 |
| pausa | 60 | 22 | 6.388.019 | 0 | 677.167 | 3 | 0,8 | 5.638 | 9.733 | 167.066 | 0 |
| pausa | 90 | 22 | 6.281.264 | 0 | 677.167 | 3 | 0,8 | 5.638 | 9.733 | 167.066 | 0 |
| pausa | 180 | 22 | 5.949.957 | 0 | 677.167 | 3 | 0,8 | 5.638 | 9.733 | 167.066 | 0 |
| pausa | 365 | 37 | 44.445.284 | 0 | 9.725.120 | 29 | 0,0 | 16.875 | 291.037 | 3.662.519 | 0 |
| pausa | 730 | 40 | 137.883.031 | 0 | 39.819.149 | 89 | 1.102,5 | 20.490 | 1.253.093 | 14.973.573 | 42 |
| inativo | 1 | 8 | 105.145 | 0 | 9.275 | 0 | 7,6 | 1.065 | 0 | 102 | 0 |
| inativo | 7 | 15 | 1.011.440 | 0 | 39.600 | 0 | 0,0 | 4.140 | 4 | 23.436 | 0 |
| inativo | 30 | 15 | 937.509 | 0 | 39.600 | 0 | 0,0 | 3.228 | 812 | 23.436 | 0 |
| inativo | 60 | 15 | 831.061 | 0 | 39.600 | 0 | 0,0 | 3.228 | 812 | 23.436 | 0 |
| inativo | 90 | 15 | 831.061 | 0 | 39.600 | 0 | 0,0 | 3.228 | 812 | 23.436 | 0 |
| inativo | 180 | 15 | 831.061 | 0 | 39.600 | 0 | 0,0 | 3.228 | 812 | 23.436 | 0 |
| inativo | 365 | 15 | 831.061 | 0 | 39.600 | 0 | 0,0 | 3.228 | 812 | 23.436 | 0 |
| inativo | 730 | 15 | 831.061 | 0 | 39.600 | 0 | 0,0 | 3.228 | 812 | 23.436 | 0 |
| pagante | 1 | 8 | 122.946 | 0 | 92.225 | 15 | 49,6 | 1.065 | 0 | 102 | 0 |
| pagante | 7 | 16 | 1.650.038 | 0 | 1.526.060 | 60 | 48,1 | 4.418 | 53 | 27.638 | 0 |
| pagante | 30 | 22 | 5.000.390 | 0 | 13.979.757 | 209 | 28,8 | 7.416 | 9.931 | 169.288 | 0 |
| pagante | 60 | 27 | 11.271.559 | 0 | 36.552.981 | 407 | 26,3 | 10.305 | 29.728 | 400.046 | 0 |
| pagante | 90 | 29 | 14.649.523 | 0 | 63.905.499 | 593 | 36,5 | 11.595 | 51.525 | 661.373 | 0 |
| pagante | 180 | 36 | 37.512.196 | 0 | 133.512.666 | 1.036 | 22,5 | 15.464 | 202.941 | 2.130.648 | 0 |
| pagante | 365 | 40 | 71.720.537 | 0 | 234.932.719 | 1.699 | 906,7 | 19.973 | 677.049 | 8.198.891 | 15 |
| pagante | 730 | 40 | 167.095.701 | 0 | 662.618.156 | 3.041 | 3.838,8 | 20.490 | 1.684.186 | 21.160.705 | 65 |

¹ Pacotes de valor fixo mais o equivalente dos carregamentos à produção de cada marco. O valor pode variar sem abrir um item. A coluna de horas discrimina parte desse valor. ² Acumulado. Obras incluem renovações.

## Comparação com a mesma rotina na 0.74

O controle na 0.75 desliga somente a decisão de investir. Os dois motores compartilham o mesmo roteiro. A diferença entre os dois cenários da versão nova inclui mudanças na estratégia e na produção que volta a caber depois de investir. Assim, o gasto acumulado não precisa coincidir com a diferença do saldo.


| Perfil | Dia | 0.74 | 0.75 sem investir | 0.75 investindo | Variação vs. 0.74 | Gasto acumulado no Legado |
| --- | --- | --- | --- | --- | --- | --- |
| ativo | 1 | 178.240 | 105.145 | 105.145 | -41,0% | 0 |
| ativo | 7 | 1.078.850 | 832.415 | 832.415 | -22,8% | 0 |
| ativo | 30 | 9.292.483 | 8.378.932 | 8.378.932 | -9,8% | 0 |
| ativo | 60 | 12.188.934 | 8.813.434 | 8.813.434 | -27,7% | 0 |
| ativo | 90 | 23.971.661 | 25.441.712 | 25.441.712 | 6,1% | 0 |
| ativo | 180 | 82.402.639 | 51.546.066 | 51.546.066 | -37,4% | 0 |
| ativo | 365 | 843.044.672 | 153.964.470 | 76.979.635 | -90,9% | 558.500.000 |
| ativo | 730 | 5.404.564.260 | 485.254.881 | 165.924.865 | -96,9% | 2.956.900.000 |
| casual | 1 | 9.973 | — | 6.919 | -30,6% | 0 |
| casual | 7 | 481.550 | — | 212.167 | -55,9% | 0 |
| casual | 30 | 2.027.047 | — | 1.122.486 | -44,6% | 0 |
| casual | 60 | 6.473.116 | — | 5.915.461 | -8,6% | 0 |
| casual | 90 | 8.044.074 | — | 2.907.716 | -63,9% | 0 |
| casual | 180 | 32.755.499 | — | 21.416.340 | -34,6% | 0 |
| casual | 365 | 154.604.802 | — | 116.463.912 | -24,7% | 0 |
| casual | 730 | 2.612.706.131 | — | 161.387.707 | -93,8% | 1.504.900.000 |
| guerra | 1 | 178.240 | — | 105.145 | -41,0% | 0 |
| guerra | 7 | 771.630 | — | 794.968 | 3,0% | 0 |
| guerra | 30 | 7.961.736 | — | 7.162.839 | -10,0% | 0 |
| guerra | 60 | 16.066.283 | — | 18.705.235 | 16,4% | 0 |
| guerra | 90 | 26.809.778 | — | 26.356.342 | -1,7% | 0 |
| guerra | 180 | 58.751.445 | — | 45.119.171 | -23,2% | 0 |
| guerra | 365 | 791.641.084 | — | 78.268.382 | -90,1% | 558.500.000 |
| guerra | 730 | 5.252.029.411 | — | 166.716.656 | -96,8% | 2.953.100.000 |

## Sensibilidade por semente


| Perfil | Semente | Saldo 365 | Saldo 730 | Chegada ao 40 (dias) | Ataques a cidades | Vitórias | Derrotas | Loja simulada (R$) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ativo | 1 | 73.308.135 | 165.924.865 | 264,7 | 0 | 0 | 0 | 0,00 |
| ativo | 23 | 98.637.748 | 158.262.523 | 261,1 | 0 | 0 | 0 | 0,00 |
| ativo | 71 | 76.979.635 | 169.358.336 | 261,0 | 0 | 0 | 0 | 0,00 |
| casual | 1 | 99.126.479 | 161.387.707 | 355,1 | 0 | 0 | 0 | 0,00 |
| casual | 23 | 136.462.182 | 162.838.654 | 370,8 | 0 | 0 | 0 | 0,00 |
| casual | 71 | 116.463.912 | 146.337.180 | 369,1 | 0 | 0 | 0 | 0,00 |
| guerra | 1 | 78.268.382 | 166.716.656 | 265,7 | 235 | 1 | 234 | 0,00 |
| guerra | 23 | 95.540.891 | 159.618.254 | 263,0 | 236 | 2 | 234 | 0,00 |
| guerra | 71 | 59.716.659 | 168.053.759 | 262,7 | 235 | 2 | 233 | 0,00 |
| pausa | 1 | 19.845.126 | 130.482.540 | 422,5 | 0 | 0 | 0 | 0,00 |
| pausa | 23 | 44.445.284 | 137.883.031 | 415,0 | 0 | 0 | 0 | 0,00 |
| pausa | 71 | 56.267.988 | 160.413.699 | 413,7 | 0 | 0 | 0 | 0,00 |
| inativo | 1 | 1.108.756 | 1.108.756 | — | 0 | 0 | 0 | 0,00 |
| inativo | 23 | 408.523 | 408.523 | — | 0 | 0 | 0 | 0,00 |
| inativo | 71 | 831.061 | 831.061 | — | 0 | 0 | 0 | 0,00 |
| pagante | 1 | 104.114.811 | 164.822.625 | 248,5 | 0 | 0 | 0 | 2.880,00 |
| pagante | 23 | 71.005.556 | 167.095.701 | 245,8 | 0 | 0 | 0 | 2.995,20 |
| pagante | 71 | 71.720.537 | 168.827.334 | 242,5 | 0 | 0 | 0 | 2.880,00 |

## Quando cada nível ficou pronto

Dias de partida, incluindo períodos sem visita. Um traço significa que pelo menos duas sementes não chegaram ao marco em dois anos.

| Nível | ativo | casual | guerra | pausa | inativo | pagante |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 0,000 | 0,000 | 0,000 | 0,000 | 0,000 | 0,000 |
| 2 | 0,013 | 0,013 | 0,013 | 0,013 | 0,013 | 0,013 |
| 3 | 0,025 | 0,065 | 0,025 | 0,025 | 0,025 | 0,025 |
| 4 | 0,046 | 1,067 | 0,046 | 0,046 | 0,046 | 0,046 |
| 5 | 0,083 | 2,073 | 0,083 | 0,083 | 0,083 | 0,078 |
| 6 | 0,194 | 2,094 | 0,194 | 0,194 | 0,194 | 0,192 |
| 7 | 0,394 | 4,109 | 0,394 | 0,394 | 0,394 | 0,354 |
| 8 | 0,967 | 6,503 | 0,967 | 0,967 | 0,967 | 0,961 |
| 9 | 1,068 | 7,262 | 1,068 | 1,068 | 1,068 | 1,068 |
| 10 | 1,279 | 7,686 | 1,279 | 1,279 | 1,279 | 1,177 |
| 11 | 2,078 | 11,778 | 2,078 | 2,078 | 2,078 | 1,854 |
| 12 | 2,900 | 13,419 | 2,900 | 2,900 | 2,900 | 2,299 |
| 13 | 3,852 | 15,071 | 3,857 | 3,852 | 3,852 | 2,959 |
| 14 | 5,096 | 16,111 | 5,098 | 5,096 | 5,096 | 3,403 |
| 15 | 6,040 | 18,435 | 6,071 | 6,040 | 6,040 | 4,676 |
| 16 | 8,801 | 23,302 | 8,821 | 8,801 | — | 6,843 |
| 17 | 11,001 | 25,886 | 10,977 | 11,001 | — | 7,627 |
| 18 | 14,636 | 31,839 | 14,849 | 14,636 | — | 12,105 |
| 19 | 17,070 | 36,594 | 17,021 | 17,070 | — | 13,957 |
| 20 | 21,201 | 45,804 | 21,247 | 21,201 | — | 17,961 |
| 21 | 24,018 | 50,656 | 23,905 | 24,018 | — | 20,307 |
| 22 | 29,719 | 57,724 | 29,846 | 29,719 | — | 26,956 |
| 23 | 34,475 | 65,977 | 34,936 | 184,067 | — | 30,698 |
| 24 | 41,475 | 77,072 | 42,137 | 192,069 | — | 36,567 |
| 25 | 47,162 | 86,714 | 47,269 | 198,074 | — | 43,504 |
| 26 | 56,550 | 101,308 | 56,980 | 209,078 | — | 52,394 |
| 27 | 62,694 | 108,075 | 63,174 | 214,291 | — | 57,572 |
| 28 | 74,508 | 126,906 | 74,716 | 228,406 | — | 68,645 |
| 29 | 82,585 | 137,071 | 83,913 | 236,413 | — | 76,850 |
| 30 | 101,260 | 162,693 | 101,267 | 255,564 | — | 92,623 |
| 31 | 117,626 | 181,742 | 117,283 | 271,720 | — | 108,648 |
| 32 | 130,954 | 205,740 | 130,444 | 285,128 | — | 120,945 |
| 33 | 141,086 | 217,425 | 140,372 | 294,968 | — | 130,835 |
| 34 | 156,717 | 244,419 | 156,253 | 310,617 | — | 145,843 |
| 35 | 168,833 | 258,976 | 167,856 | 322,966 | — | 155,853 |
| 36 | 186,880 | 291,090 | 189,344 | 341,301 | — | 179,769 |
| 37 | 200,590 | 305,387 | 203,072 | 354,785 | — | 189,183 |
| 38 | 222,016 | 327,765 | 223,943 | 375,856 | — | 211,991 |
| 39 | 237,126 | 343,709 | 238,949 | 391,269 | — | 223,856 |
| 40 | 261,080 | 369,057 | 262,957 | 414,978 | — | 245,847 |

## Estoques e fluxos do ativo

Produção é a taxa naquele instante. Fluxos acumulam todas as entradas ou saídas das categorias indicadas desde a fundação. Não são um balanço completo.

| Dia | Madeira | Comida | Pedra | Ferro | Produção/h total | Comida consumida/h | Metas | Poço | Recolha local | Retornos | Treino | Cura | Pesquisa |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 50.376 | 37.061 | 12.281 | 6.308 | 8.482 | 1.041 | 47.595 | 0 | 109.203 | 42.589 | 15.675 | 369 | 2.064 |
| 7 | 86.563 | 319.749 | 303.094 | 198.792 | 41.099 | 3.539 | 400.978 | 54.917 | 3.472.539 | 1.766.821 | 62.214 | 113.808 | 32.262 |
| 30 | 1.857.139 | 3.903.953 | 1.244.056 | 1.305.353 | 156.364 | 6.993 | 834.184 | 1.272.492 | 52.809.255 | 17.302.188 | 232.265 | 765.614 | 481.108 |
| 60 | 1.194.912 | 3.665.391 | 1.827.271 | 2.012.932 | 250.926 | 5.755 | 1.107.133 | 6.465.682 | 190.536.571 | 41.845.643 | 585.486 | 1.772.430 | 2.753.453 |
| 90 | 6.104.501 | 9.341.249 | 6.919.448 | 3.045.026 | 301.467 | 9.082 | 1.325.758 | 14.610.919 | 368.329.530 | 71.586.061 | 1.018.629 | 3.025.295 | 4.498.423 |
| 180 | 16.145.317 | 21.037.666 | 9.944.464 | 5.776.605 | 392.278 | 6.816 | 1.891.708 | 47.412.421 | 1.043.658.548 | 179.582.090 | 3.206.952 | 9.427.237 | 17.183.202 |
| 365 | 40.486.436 | 35.871.862 | 2.330.475 | 2.169.823 | 438.539 | 8.808 | 2.010.508 | 147.569.853 | 2.672.026.038 | 434.064.230 | 9.188.120 | 28.262.152 | 201.371.894 |
| 730 | 70.528.072 | 68.674.781 | 14.759.585 | 11.962.427 | 741.703 | 16.207 | 2.010.508 | 426.644.861 | 5.731.427.391 | 921.045.597 | 22.282.710 | 67.230.969 | 413.733.678 |

## Limites de interpretação

- Atingir o castelo 40 não encerra a simulação. O roteiro alterna os três projetos, prioriza os menos desenvolvidos e exige saldo de pelo menos 135% de cada custo. Uma pessoa pode recusar todos e acumular mais.
- Pacotes antigos não expiram. O espaço por material, a entrega integral e a cota de 24 horas de produção por dia limitam a conversão, mas ainda se pode juntar patrimônio fechado. Pilhas de aceleradores também permanecem relevantes.
- O perfil de guerra procura o alvo mais difícil propositalmente. Sua taxa de vitória não estima o equilíbrio do PvP entre jogadores. Há 12 rivais controlados pelo motor e nenhum jogador remoto na simulação.
- Os roteiros não exercitam cooperação humana, todas as receitas da Ferraria, transferência entre contas ou temporadas competitivas. O objetivo do ensaio é detectar excesso, travas e recuperação. Para decidir limites definitivos ainda é preciso medir o uso real de cada rota.

## Reprodução

Usar o mesmo arquivo de simulação para todos os cenários. O campo de datas do motor é independente da data do computador.

```sh
git show c5be7d79e2566a9bcc86e504fbd8d16b832c06f9:core.js > /tmp/coroas074.js
bash ferramentas/bienio.sh /tmp/antes /tmp/coroas074.js ativo guerra casual
bash ferramentas/bienio.sh /tmp/depois core.js ativo guerra casual pausa inativo pagante
SEM_PROJETOS=1 bash ferramentas/bienio.sh /tmp/controle core.js ativo
python3 ferramentas/relatorio-bienio.py /tmp/antes /tmp/depois /tmp/controle
```
