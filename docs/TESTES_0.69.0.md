# Testes e desempenho da 0.69.0

Executado em 27/12/2026, em Linux com Chromium sem placa de vídeo. **Nenhum teste rodou em Android real**, ninguém ouviu os sons e nenhum servidor foi exposto à internet.

| Conjunto | Resultado |
|---|---|
| Motor (`*-test.js`) | 75 sem falha |
| Domínio, arte e interface (`*-test.cjs`) | 32 sem falha |
| Navegador | 17 roteiros sem falha na versão final: os quinze da 0.68.0 mais `camera-ui-test.py` e `estrategia-ui-test.py` |
| Auditoria de telas (`ui-audit.py`) | 5 tamanhos (320×568 a 1366×768) sem corte, sobreposição nem erro de console, já com busca, marchas e as seis árvores |
| Partidas antigas | 33 de `ferramentas/fixtures` (0.46.0 a 0.68.0) válidas, com níveis, recursos e tropas iguais, e um dia simulado depois |
| Atualização 0.68.0 → 0.69.0 no navegador | as três partidas `save-068*`, no mesmo endereço: níveis, tropas, estudos, província e marchas iguais; reabertas, iguais de novo |
| Servidor local | 5 roteiros sem falha; `teste-servidor.cjs` com 35 cenários; `seguranca.cjs` com 3.000 comandos aleatórios |
| Simulação de progressão | casual, ativo e intensivo em 7, 30, 60 e 90 dias, duas sementes, contra a 0.68.0 (`BALANCEAMENTO.md`) |

- `chat-ui-test.py local` falhou uma vez, com três navegadores ao mesmo tempo, porque a tela de foto não abriu depois do toque. Passou nas três repetições seguintes, e 110 toques seguidos no mesmo botão, com processador
  freado e carga, não perderam nenhum. A causa daquela falha não foi encontrada.
- `time-test.js` exige 4 s por salto e oscila quando quatro testes rodam juntos; na bateria final passou.
- Depois da bateria completa mudou só a largura das categorias da busca (`menu.css`); a auditoria nos dois menores tamanhos e o roteiro da busca foram repetidos sobre o arquivo final.

## Testes novos
- `academia-test.js`: a conferência acusa cada tipo de erro de propósito e fica vazia na árvore real; cada estudo muda exatamente a conta que promete e nenhuma outra; tetos com tudo no máximo; fila, requisitos, custo cobrado uma
  vez, pedido repetido, jogo fechado; os 16 antigos nos mesmos índices e a partida da 0.68.0 preservada.
- `marcha-test.js`: posição, aceleração, estandarte, recuo no meio do caminho, novo destino, posse, pedido repetido e item gasto uma vez.
- `busca-test.js`: índice igual à varredura casa a casa, filtros, ordem, filtro estragado, ponto ocupado, alvo que sumiu, poder recomendado conferido no combate, privacidade e nenhuma alteração na partida.
- `perfil-test.js` (ampliado): títulos, molduras e conquistas por feito, marcos, estatísticas e privacidade.
- `estrategia-ui-test.py`: pela tela, com toque: buscar por nível, localizar, marchar, tocar na tropa, acelerar, usar o estandarte, recuar, mudar destino, repetir, pesquisar na Academia e ver o bônus, trocar foto e moldura, reiniciar e conferir.
- `camera-ui-test.py`: distância entre camadas quadro a quadro em pinça, arraste e botões, ponto do gesto e nomes de província contra os controles em quatro distâncias.
- `chat-ui-test.py servidor`: foto e moldura entre duas contas no cabeçalho, perfil, chat e classificação; cartão de perfil; curtida; retirada.
- Fixtures `save-068`, `save-068-cheia` e `save-068-longe`, gravadas pelo motor da 0.68.0.

## Testes ajustados porque a regra mudou de propósito
- Coordenadas, limites e migração do reino de 384: `provincias-test.js`, `realm-test.js`, `balance-test.js`, `geography`, `relevo`, `castle-road`, `realm-cache`, `admin-ui` e `crown-ui` (`.cjs`).
- Nível das criaturas pela força por perto: `cacadas-test.js`.
- Academia, retrato único e casas decimais em português: `expansion-ui-test.cjs` e `progression-ui-test.cjs`.
- `realm-cache-test.cjs`: a câmera agora pousa no pixel da tela.
- `inicio-test.py`: a palavra proibida "idade" passou a ser procurada inteira, porque a conquista "cidadela" a contém.

## Defeitos achados nesta versão, corrigidos
- Chama dos acampamentos pintada na imagem num ponto e animada em outro.
- Camadas do mapa e da cidade com origens e arredondamentos diferentes: na pinça rápida as figuras chegavam a 74 px do chão; pelos botões, 117 px. Agora, até 0,007 px (Chromium, 393×851).
- Fotografia e moldura desenhadas por três caminhos diferentes; o cabeçalho mostrava uma moldura fixa.
- Folhas de animação e telas do mapa nunca saíam da memória depois de voltar para a cidade.
- Compartilhar no chat por uma aba sem conversa não tinha efeito; trocar de aba perdia o cartão.
- Poder recomendado mostrado dez vezes menor que o poder da marcha.
- Nome de província por baixo dos botões de zoom e, com o reino menor, por cima de outro nome.

## Desempenho
`ferramentas/desempenho.py 4` (processador freado 4×), 393×850 a 2,75×, castelo 25, versões alternadas na mesma máquina, sem outro processo pesado. `MAPA=1` mede o mapa. A máquina oscila até 40% entre rodadas iguais.

| Mapa, três pares de rodadas | 0.68.0 | 0.69.0 |
|---|---|---|
| Parado, quadros/s (limite 30) | 19,5 · 22,9 · 23,0 | 23,1 · 23,2 · 23,4 |
| Parado, desenho por quadro | 15,3 · 14,1 · 11,4 ms | 11,0 · 10,5 · 8,6 ms |
| Arraste, quadros/s | 7,4 · 4,7 · 9,6 | 9,2 · 12,1 · 12,7 |
| Arraste, 95% dos quadros até | 405 · 488 · 394 ms | 272 · 215 · 191 ms |
| Zoom contínuo, quadros/s | 11,2 · 6,1 · 12,4 | 13,9 · 15,7 · 24,7 |
| Pior quadro no zoom | 749 · 1.016 · 751 ms | 447 · 441 · 426 ms |
| Memória da página no mapa | 763 · 770 · 761 MB | 767 · 778 · 767 MB |
| Depois de 16 idas e voltas | 775 · 780 · 772 MB | 775 · 789 · 778 MB |

| Memória privada da página, uma rodada | 0.68.0 | 0.69.0 |
|---|---|---|
| No mapa | 542 MB | 519 MB |
| No mapa há 28 s | 509 MB | 487 MB |
| De volta à cidade há 29 s | 510 MB | 400 MB |

| Cidade | 0.68.0 | 0.69.0 |
|---|---|---|
| Abertura | 1,38 s | 0,97 s |
| Parado, arraste e zoom, quadros/s | 30,0 · 45,2 · 40,6 | 29,4 · 45,2 · 43,8 |
| Memória após coleta | 524 MB | 525 MB |

| Pacote | 0.68.0 | 0.69.0 |
|---|---|---|
| HTML | 55.878.227 bytes | 56.084.416 bytes (+0,4%) |

- **Ganho real:** arraste, zoom e repouso do mapa, e a memória ao voltar para a cidade. A estrada passou a ser desenhada com menos da metade das fatias (3.630 para 1.464 em zoom médio) com a mesma imagem.
- **Sem mudança:** memória com o mapa aberto e desempenho da cidade ficam dentro da oscilação. A abertura foi medida uma vez só; não vale como ganho.
- As idas e voltas somam cerca de 10 MB nas oito primeiras e param aí, nas duas versões: não há vazamento.
- Quadros por segundo com o processador freado e sem placa de vídeo servem para comparar versões, não para prever o aparelho.

## Não executado
- Aparelho Android (toque, vibração, áudio, bateria, atualização sobre a versão instalada), APK e build no Windows.
- Multiplayer online: só contas locais, em `127.0.0.1`, num processo.
