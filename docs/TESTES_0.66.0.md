# Testes e desempenho da 0.66.0

Executado em 26/12/2026, em Linux com Chromium sem placa de vídeo. **Nenhum teste rodou em Android real**, ninguém ouviu os sons e nenhum servidor foi exposto à internet.

| Conjunto | Resultado |
|---|---|
| Motor (`*-test.js`) | 69 sem falha, três por vez, inclusive `time-test.js` (salto de dez anos, limite de 4 s) |
| Domínio, arte e interface (`*-test.cjs`) | 31 sem falha |
| Navegador | 12 roteiros sem falha: partida nova com tutorial por toques, tutorial interrompido e pulado, partida completa, agrupamento e VIP, cidade, memória, vazamento, recuperação, diplomacia, versão antiga, imagens, `reino-test.py` (7 partes) e `ui-audit.py` |
| Auditoria de telas (`ui-audit.py`) | 510 telas em 5 tamanhos (320×568 a 1366×768), reino com filas cheias, sem problema nem erro de console |
| Partidas antigas | 26 de `ferramentas/fixtures` (0.46.0 a 0.65.0) válidas, com níveis, recursos e tropas iguais, e um dia simulado depois |
| Atualização 0.65.0 → 0.66.0 no navegador | 3 casos com níveis, tropas, pesquisas, itens, filas, lotes e produção iguais |
| Servidor local | 5 roteiros sem falha; `teste-servidor.cjs` com 21 cenários (ataques simultâneos, queda forçada, comando repetido, reconexão após 30 dias) e `multiplayer.py` com duas contas |
| Simulação de progressão | casual e ativo, 60 dias com 3 sementes e 180 dias com 1 (`BALANCEAMENTO.md`) |

## Testes novos
- `agenda-test.js`: castelo mínimo, limite com e sem VIP, pagamento único, início sozinho na ordem, também com o jogo fechado, espera por requisito, devolução de 80% e de 100%, comando repetido, save ilegível; e a troca do Mercado (ida e volta perde, taxa, limite por dia, pedidos inválidos).
- `correcoes66-test.js`: defeitos do motor corrigidos nesta versão (forja, recuperação, conquista de ponto, aniquilação mútua, carga tomada, relógio sem armazenamento), renovação do VIP e ficha por conta.
- `referencias-test.cjs`: toda referência das telas a uma tabela de regras existe. É o teste que teria pego o Livro do reinado quebrado desde a 0.64.0.
- `reino-test.py agenda`: por toques, agendar, reabrir com a fila terminada, retirar, trocar no Mercado, coletar de novo pelo relatório, Livro do reinado e cartão de capítulo.
- `lab/teste-servidor.cjs`: ficha própria por conta com agenda e troca; ponto ocupado e ataque a caminho visíveis sem revelar tropa; recibos limitados.
- Fixtures `save-065` e `save-065-cheia`, gravadas pelo motor da 0.65.0.

## Testes alterados de propósito
- **`vip-test.js`:** a simulação de um ano passou a contar o terceiro baú do dia; a faixa esperada subiu de VIP 4 para 5 (todo dia) e de 2 para 3 (fim de semana). Ganhou a conferência de que quem joga todo dia mantém a ativação.
- **`admin-ui-test.cjs`:** simulava o `confirm()` do sistema; agora usa o diálogo do jogo e confere que recusar não altera nada.
- **`ui-audit.py`:** 22 telas a mais e reino ocupado; aceita os tamanhos como argumento.
- **`polimento-test.py`** e **`expansion-art-test.cjs`:** saves e versão novos.

## Desempenho
`ferramentas/desempenho.py 4` (processador freado 4×), 393×850 a 2,75×, castelo 25, máquina livre. Ordem: 0.65, 0.66, 0.66, 0.65.

| | 0.65.0 | 0.66.0 |
|---|---|---|
| Abertura | 1,41 e 1,11 s | 1,47 e 1,15 s |
| Arraste, quadros/s | 20,9 e 25,1 | 30,5 e 24,2 |
| Arraste, pior quadro | 143 e 147 ms | 100 e 128 ms |
| Zoom, quadros/s | 21,3 e 34,1 | 33,4 e 34,4 |
| Parado, quadros/s (limite 30) | 18,7 e 15,9 | 19,6 e 19,1 |
| Memória após coleta | 473 e 484 MB | 468 e 472 MB |
| HTML | 36.089.098 bytes | 36.109.451 bytes |

- As duas versões caem na mesma faixa; a variação entre duas medidas da mesma versão é maior que a diferença entre elas. O desenho da cidade não mudou. Números absolutos menores que os de
  `TESTES_0.65.0.md` valem só para a máquina de hoje: as duas versões foram medidas lado a lado.
- Motor: voltar depois de 30 dias fora caiu de cerca de 1,8 para 1,3 s de cálculo, com o estado final idêntico.

## Não executado
- Aparelho Android (toque, vibração, áudio, atualização sobre a versão instalada), APK e build no Windows.
- Multiplayer online: só contas locais, em `127.0.0.1`, num processo.
