# Testes e desempenho da 0.67.0

Executado em 26/12/2026, em Linux com Chromium sem placa de vídeo. **Nenhum teste rodou em Android real**, ninguém ouviu os sons e nenhum servidor foi exposto à internet.

| Conjunto | Resultado |
|---|---|
| Motor (`*-test.js`) | 70 sem falha, três por vez |
| Domínio, arte e interface (`*-test.cjs`) | 32 sem falha |
| Navegador | 13 roteiros sem falha: os doze da 0.66.0 e `cacadas-ui-test.py` (vigor, caçada, chefe e os 40 castelos) |
| Auditoria de telas (`ui-audit.py`) | 570 telas em 5 tamanhos (320×568 a 1366×768), sem problema nem erro de console |
| Partidas antigas | 28 de `ferramentas/fixtures` (0.46.0 a 0.66.0) válidas, com níveis, recursos e tropas iguais, e um dia simulado depois |
| Atualização 0.66.0 → 0.67.0 no navegador | tutorial e reino adiantado com níveis, tropas, filas e lotes iguais |
| Servidor local | 5 roteiros sem falha; `teste-servidor.cjs` com 22 cenários e `multiplayer.py` com duas contas |
| Simulação de progressão | casual, ativo e intensivo, 90 dias, contra a 0.66.0 (`BALANCEAMENTO.md`) |

## Testes novos
- `cacadas-test.js`: vigor (tempo, limite, poções, relógio que volta, reserva e cobrança única); população, regiões e lugar das criaturas; prévia igual ao resultado; ataques simultâneos; criatura ferida e ressurgimento;
  hospital; contratos, desafio, invasão, primeira vitória e troca, cada prêmio uma vez; chefes com fases, assalto conjunto, partilha por dano e saída; rivais; save antigo e registro ilegível; determinismo.
- `relevo-test.cjs`: 20.459 criaturas em três momentos, nenhuma com os pés sobre montanha, lago, bosque ou rio pintados; 240 encontros de chefe com a base livre e longe das cidades.
- `cacadas-ui-test.py`: por toques, abrir o painel do vigor e beber poção; tocar na criatura, escolher tropa, enviar, fechar o jogo na estrada, ver a luta e ler o relatório; assalto a chefe e placar; os 40 castelos
  pintados, diferentes do anterior e com no máximo 29 guardados.
- `lab/teste-servidor.cjs`: caçada em que alvo, vigor e prêmio são decididos pelo servidor.
- Fixtures `save-066` e `save-066-cheia`, gravadas pelo motor da 0.66.0.

## Defeitos achados pelos testes e corrigidos
- Criaturas feridas e chefes não apareciam na visão de cada conta do servidor local.
- O texto dos sons ficava preso na página depois de aberta (1 MB); agora sai junto com o das texturas (`memoria-test.py`).
- Castelo de nível único dizia "Níveis 16".

## Testes alterados de propósito
- **`fortress-art-test.cjs`, `crown-art`, `late-art`, `valley-art`, `realm-cache`, `terrain-render`:** o castelo deixou de ser uma pintura por era; agora conferem as 40 receitas (peças existentes, nível diferente do anterior,
  mesmo corpo dentro da era, conjunto que não encolhe).
- **`inventory-test.js`, `localization-test.cjs`:** 59 itens (eram 51), com poções e troféus. **`items-test.js`:** novo tipo de item, troféu.
- **`expansion-art`, `expansion-scene`, `construction`, `crown-ui`, `economy-ui`, `activities-ui`:** nomes de arte e versão novos.
- **`conselheiro-test.js`, `ui-audit.py` (12 telas a mais), `polimento-test.py`:** conselhos, telas e saves novos.
- **`polimento-test.py`:** a página anterior é fechada antes de abrir cada save antigo; com a máquina ocupada, ela regravava o desvio de relógio do save anterior e a marcha já aparecia concluída. A conferência é a mesma.

## Desempenho
`ferramentas/desempenho.py 4` (processador freado 4×), 393×850 a 2,75×, castelo 25, versões medidas alternadas na mesma máquina.

| | 0.66.0 | 0.67.0 |
|---|---|---|
| Abertura | 1,20 e 1,56 s | 1,35 e 1,23 s |
| Arraste, quadros/s | 34,7 e 35,2 | 37,5 e 35,7 |
| Zoom, quadros/s | 36,7 e 35,4 | 36,0 e 35,3 |
| Parado, quadros/s (limite 30) | 23,9 e 25,3 | 24,6 e 25,2 |
| Memória após coleta, na cidade | 483 e 470 MB | 501 e 496 MB |
| Memória após coleta, depois do mapa | 651 MB | 673 MB |
| Repintura do mapa, afastado (0,385) | 114 e 111 ms | 120 e 109 ms |
| Repintura do mapa, perto (0,7) | 64 e 63 ms | 68 e 61 ms |
| HTML | 36.109.451 bytes | 42.744.546 bytes (+18%) |

- Fluidez e abertura na mesma faixa da 0.66.0; memória 3% a 5% maior. As criaturas custam de 5 a 8 ms por repintura do mapa (`ferramentas/repintura-mapa.py`, sem freio).
- Zoom contínuo do mapa com freio de 4×: 3,5 a 10 quadros/s nas duas versões, com variação grande demais para comparar.
- Os 40 castelos não existem como imagens: 18 peças (650 KB) montam qualquer nível, e só ficam guardados cinco grandes e vinte e quatro pequenos.

## Não executado
- Aparelho Android (toque, vibração, áudio, ícone, atualização sobre a versão instalada), APK e build no Windows.
- Multiplayer online: só contas locais, em `127.0.0.1`, num processo.
