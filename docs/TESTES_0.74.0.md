# Testes e desempenho da 0.74.0

Executado em 28/12/2026, em Linux com Chromium sem placa de vídeo. **Nenhum teste rodou em Android real.** Base de comparação: 0.73.0 (`1560dc7`).

| Conjunto | Resultado |
|---|---|
| Motor, domínio, arte e interface (`*-test.js`, `*-test.cjs`) | 114 arquivos; 113 sem falha. `time-test.js` ("salto lento") passa do limite de tempo nesta máquina, e a 0.73.0 também |
| Navegador | 23 roteiros sem falha, três deles novos |
| Auditoria de telas (`ui-audit.py`) | 154 telas em 6 tamanhos (320×568 a 1366×768) sem corte, sobreposição, rolagem lateral nem erro de console |
| Partidas antigas (`compat-saves.sh`) | 38 válidas, com a nova `save-073-cheia` (espião a caminho e histórico antigo de Aldric), gravada pelo motor da 0.73.0 |
| Servidor local | 7 roteiros sem falha |

`reino-test.py mesa` e `cacadas-ui-test.py cacar` falharam uma vez cada, com três baterias ocupando a máquina, e passaram inteiros rodando sozinhos.

## Testes novos
- `batedor-test.py`: um cavaleiro só, ordem espera, partida, galope, chegada e volta, direção, desenho na posição da missão e tempo de ida igual ao da volta.
- `cena-viva-test.py`: cor igual no primeiro quadro, depois de trocar de tela e em vários zooms; toda chama com suporte; portão aberto sempre que há alguém no vão, fechado depois do último, sem repique.
- `predios-test.py`: 22 construções nos estados melhorar, falta de recurso, em obra, fila ocupada, treino em andamento e nível máximo, com a ação principal visível; inventário, eventos e detalhe do prêmio.
- `spy-test.js`: velocidade do batedor pela regra, igual para jogador e rival, volta igual à ida.

## Testes ajustados porque a regra mudou de propósito
- `conselheiro-test.js` e `inicio-test.py retorno`: central de mensagens no lugar dos balões e da tela de volta.
- `activities-ui-test.cjs`, `economy-ui-test.cjs`, `crown-ui-test.cjs`: menus, recompensas e inventário novos. `realm-cache-test.cjs` só ganhou a função nova que o mapa chama.
- `mundo-vivo-test.py`, `reino-test.py`: folhas do batedor e textos novos dos menus.
- `ui-audit.py`: abre as seções recolhidas antes de conferir, para que também sejam medidas.

## Defeitos achados e corrigidos
- Guia do tutorial apontava para o botão "Treinar" coberto pela barra fixa em 360×640; o passo ficava sem saída.
- Barra fixa passava de 40% da altura em tela pequena com obra e agenda; o agendamento do nível seguinte foi para o corpo do menu, e o nível já pago não repete o preço.
- Povo e carroças davam meia-volta embaixo do arco e o portão nunca fechava.
- Balões dos moradores cobriam os botões fixos.
- Erro dentro de um comando virava "Falha ao salvar" sem registro; agora vai para o console.

## Desempenho (processador freado 4×, qualidade média)
| Cidade | 0.73.0 | 0.74.0 |
|---|---|---|
| Abertura | 2,16 s | 2,15 s |
| Memória após coleta | 521 MB | 532 MB |
| Parado, quadros/s | 21,1 | 19,7 |
| Arraste, quadros/s | 33,7 | 31,0 |
| Zoom, quadros/s | 25,8 | 29,3 |

| Mapa (três medidas, ordem alternada) | 0.73.0 | 0.74.0 |
|---|---|---|
| Parado, quadros/s | 18,4 · 18,4 · 18,1 | 18,2 · 19,0 · 18,5 |
| Arraste, quadros/s | 4,9 · 3,8 · 4,8 | 6,6 · 4,4 · 5,4 |
| Zoom, quadros/s | 16,7 · 12,6 · 13,2 | 10,5 · 11,6 · 20,5 |
| Memória após 16 idas e voltas | 714 MB | 694 MB |

As diferenças cabem na variação entre medidas da mesma versão. O arraste rápido do mapa segue pesado sem placa de vídeo, como antes.

## Capturas (antes à esquerda, depois à direita)
![Primeiro quadro e mapa](0.74.0/primeiro-quadro.webp)
![Menus](0.74.0/menus.webp)
![Inventário e eventos](0.74.0/inventario-eventos.webp)

Só da 0.74.0:
![Central de Sir Aldric](0.74.0/aldric.webp)
![Pedreiros ocupados](0.74.0/obras-ocupadas.webp)
![Portão](0.74.0/portao.webp)
![Batedor, ida e volta](0.74.0/batedor.webp)
