# Testes e desempenho da 0.65.0

Executado em 26/12/2026, em Linux com Chromium sem placa de vídeo. **Nenhum teste rodou em Android real** e ninguém ouviu os sons.

| Conjunto | Resultado |
|---|---|
| Motor (`*-test.js`) | 67 sem falha. `time-test.js` é sensível à carga da máquina: o salto de dez anos leva 3,0 a 3,6 s sozinho (0.64.0: 3,0 a 3,7 s) e passa do limite de 4 s com outros processos ao lado, o que aconteceu duas vezes |
| Domínio, arte e interface (`*-test.cjs`) | 30 sem falha |
| Navegador | 12 sem falha: os 11 anteriores (`ui-audit.py`: 400 telas sem problema) e `reino-test.py` |
| Partidas antigas | 24 de `ferramentas/fixtures` (0.46.0 a 0.64.0) válidas, com níveis, recursos e tropas iguais |
| Atualização 0.64.0 → 0.65.0 no navegador | 3 casos com níveis, tropas, pesquisas, itens, filas, lotes e produção iguais |
| Servidor local | 5 sem falha |

## Testes novos
- `coleta-test.js`: ritmo e carga por tropa, permanência até a carga encher, esgotamento, chamada de volta no meio (e repetida), ponto ocupado, os dois resultados do ataque,
  conservação de tropas e recursos, iniciante, aliado, pacto, escudo, ponto vazio na chegada, o que o batedor revela por nível de torre e a disputa feita pelos rivais.
- `requisitos-test.js`: castelo 2 a 40 cumprido passo a passo, sem exigir nível acima do castelo nem construção bloqueada; no máximo três exigências; variedade ao longo da subida.
- `conselheiro-test.js`: cada conselho nasce de uma situação real, com descanso próprio, lembrança única e nada que o jogador não possa saber.
- `reino-test.py` (toques e mouse reais). Partes: `mover`, `coleta`, `requisitos`, `sons`, `etapas`, `gratis`; aceita os nomes como argumento.
  - **mover:** toque longo e mouse, lugar válido, ocupado, bloqueado e fora do mapa, Cancelar, Confirmar, recarregar, zoom, castelo e muralha fixos, toque curto e arraste da câmera iguais;
  - **coleta:** marcha, permanência, painel do ponto, chamada de volta, ponto ocupado, ataque vencido e defesa vencida com cartas, reabertura no meio e depois do combate;
  - **sons:** nada toca antes do primeiro toque, três volumes separados e silêncio guardados, os 30 sons decodificados, créditos com autor, licença e origem;
  - **etapas:** quatro aparências, na troca certa de nível (1, 3, 4, 7, 8, 10, 11 e 25), e os 54 quadros das etapas abrem;
  - **gratis:** treino com VIP ativo e inativo, selo preso ao quartel em arraste e zoom, toque repetido conclui uma vez.

## Testes alterados de propósito
- **Regra nova de coleta:** `march-stock-test.js`, `mapa-test.js`, `story-test.js`, `polimento-test.py` e `lab/multiplayer.py` (a segunda conta agora encontra "Ponto ocupado · retorno").
- **Requisitos do castelo:** `parallel-progression-test.js`.
- **GRÁTIS no treino e selo menor:** `vip-test.js`, `inicio-test.py` (disco de até 36 px, toque de 48 px ou mais) e `polimento-test.py`.
- **Registro:** `perfil-test.js` e `inicio-test.py` (Governador inicial e tratamento automático).
- **Listas de arquivos, arte e versão:** `construction`, `crown-ui`, `economy-ui`, `expansion-ui`, `expansion-art`, `crown-art` e `fortress-art` (`*-test.cjs`).
- O tutorial com toques automáticos leva 122 s: a permanência no bosque (40 s) é o que o alongou.

## Desempenho
`ferramentas/desempenho.py 4` (processador freado 4×), 393×850 a 2,75×. Castelo 25: ordem 0.64, 0.65, 0.65, 0.64 (duas medidas de cada). Castelo 3 (cidade abandonada): uma medida de cada.

| | 0.64.0, castelo 25 | 0.65.0, castelo 25 | 0.64.0, castelo 3 | 0.65.0, castelo 3 |
|---|---|---|---|---|
| Abertura | 0,91 e 1,00 s | 1,03 e 1,43 s | 1,19 s | 1,06 s |
| Arraste, quadros/s | 31,0 e 35,5 | 36,8 e 28,5 | 30,7 | 33,8 |
| Arraste, tarefas longas em 5 s | 25 e 20 | 13 e 31 | 32 | 12 |
| Zoom, quadros/s | 32,9 e 21,5 | 32,5 e 36,5 | 33,0 | 35,9 |
| Zoom, pior quadro | 104 e 186 ms | 116 e 98 ms | 111 ms | 89 ms |
| Parado, quadros/s (limite 30) | 23,2 e 22,2 | 24,2 e 20,9 | 21,2 | 27,4 |
| Memória após coleta | 454 e 451 MB | 468 e 487 MB | 450 MB | 479 MB |
| HTML | 27.661.096 bytes | 36.089.098 bytes | | |

- As duas versões caem na mesma faixa em arraste, zoom e parado; a variação entre duas medidas da mesma versão é maior que a diferença entre elas.
- Memória: 14 a 36 MB a mais, pelo HTML maior (três aparências da cidade em 51 ladrilhos e os sons). A cidade em uso continua carregando só os ladrilhos da própria etapa.
- A abertura no castelo 25 ficou 0,1 a 0,5 s mais lenta nas duas medidas; no castelo 3, não.
- Medição anterior à troca de algumas gravações de som por outras do mesmo tamanho; o código de desenho é o mesmo.
