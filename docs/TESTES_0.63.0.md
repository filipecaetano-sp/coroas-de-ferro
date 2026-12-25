# Testes e desempenho da 0.63.0

Executado em 25/12/2026, em Linux com Chromium sem placa de vídeo. **Nenhum teste rodou em Android real** e o áudio não foi ouvido.

| Conjunto | Resultado |
|---|---|
| Domínio, arte e interface (`*-test.cjs`) | 30 sem falha |
| Motor (`*-test.js`) | 63 sem falha; `time-test.js` falha no "salto lento" (limite de 4 s) nesta máquina, também com o código da 0.62.0 |
| Navegador | 10 sem falha: os 9 anteriores (`ui-audit.py`: 400 telas sem problema) e `inicio-test.py` |
| Partidas antigas | todas as de `ferramentas/fixtures` (0.46.0 a 0.62.0) válidas, com níveis, recursos e tropas iguais |
| Atualização 0.62.0 → 0.63.0 no navegador | 3 casos iguais: castelo 18; castelo 30 com 66 obras; obra em andamento |
| Servidor local | 5 sem falha |

## Início do jogo (`inicio-test.py`)
Partidas novas jogadas por toques na tela, sem atalho no motor para avançar o tutorial. Partes: `registro`, `tutorial`,
`interrompido`, `pular`, `telas`, `retorno`. Com `CAPTURAS=pasta`, grava as telas. Cobre:
- registro feminino e masculino, nomes e datas inválidos, data que não fica gravada, sete estilos, brasão e persistência;
- tutorial completo, pulado, interrompido no meio, retomado e fora de ordem; toque repetido em GRÁTIS e em Receber;
- pacote entregue uma vez, cerimônia que não se repete, navegação depois dela e retorno após ausência;
- texto em coluna, elemento cortado, botão coberto, sobreposto ou pequeno em 320×568, 360×640, 393×851, 800×1200 e 740×360.

| Medida | Valor |
|---|---|
| Registro até a primeira ação do reino | menos de 60 s (com toques automáticos) |
| Tutorial completo com toques automáticos | 86 s |
| Espera somada das filas no tutorial | 46 s (pior de 60 ordens: 52 s) |

Os 86 s são o piso, sem leitura. O tempo de uma pessoa não foi medido; a meta de 5 a 10 minutos segue sem confirmação.

## Desempenho
`ferramentas/desempenho.py 4`, 393×850 a 2,75×, castelo 25 cheio, 3 pares alternados. Faixa das três medidas:

| | 0.62.0 | 0.63.0 |
|---|---|---|
| Abertura | 1,17–1,43 s | 1,14–1,46 s |
| Parado, quadros/s | 28,6–32,2 | 28,0–31,0 |
| Arraste, quadros/s | 21,2–24,6 | 20,2–22,0 |
| Zoom, quadros/s | 23,4–28,6 | 24,0–29,8 |
| Memória após coleta | 449–464 MB | 455–470 MB |

O arraste ficou cerca de 6–8% abaixo nos três pares. Investigado: cena, número de elementos, chamadas de desenho por quadro (77 e 80), área
pintada (0,61 e 0,60 Mpx) e recálculos de estilo (1 por quadro) são iguais. Na mesma máquina, uma única versão variou de 13 a 20 quadros/s
entre medidas; em densidade 1 a 0.63.0 empatou ou ficou à frente. Não foi achado trabalho a mais, mas a diferença não está descartada:
confirmar no aparelho. O HTML cresceu 1,6 MB (retratos ampliados, heráldica, expressões e baú).
