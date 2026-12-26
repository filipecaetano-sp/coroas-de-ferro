# Testes e desempenho da 0.68.0

Executado em 26/12/2026, em Linux com Chromium sem placa de vídeo. **Nenhum teste rodou em Android real**, ninguém ouviu os sons e nenhum servidor foi exposto à internet.

| Conjunto | Resultado |
|---|---|
| Motor (`*-test.js`) | 72 sem falha, três por vez |
| Domínio, arte e interface (`*-test.cjs`) | 32 sem falha |
| Navegador | 15 roteiros sem falha: os treze da 0.67.0 mais `mundo-vivo-test.py` e `chat-ui-test.py` |
| Auditoria de telas (`ui-audit.py`) | 570 telas em 5 tamanhos (320×568 a 1366×768), sem problema nem erro de console |
| Partidas antigas | 30 de `ferramentas/fixtures` (0.46.0 a 0.67.0) válidas, com níveis, recursos e tropas iguais, e um dia simulado depois |
| Atualização 0.67.0 → 0.68.0 no navegador | castelos 6, 18 e 30 com lotes, produção e fila iguais |
| Servidor local | 5 roteiros sem falha; `teste-servidor.cjs` com 35 cenários, `multiplayer.py` com duas contas e `seguranca.cjs` com 3.000 comandos aleatórios |
| Simulação de progressão | casual, ativo e intensivo em 7, 30, 60 e 90 dias, contra a 0.67.0 (`BALANCEAMENTO.md`) |
| Conferência visual | cenas filmadas com relógio controlado nas duas versões: criaturas paradas, lutas, chefes por fase, derrota, cerco, incêndio, reparo, castelos 5, 14, 26, 32 e 40, coleta dos quatro recursos, retornos, covil e nove marcos |

- `time-test.js` exige 4 s por salto e oscila nesta máquina: em quatro execuções isoladas falhou uma vez, só por tempo, no salto de dez anos. Também oscilou na 0.67.0.
- O último ajuste (ordem de entrada das folhas de animação) veio depois da bateria completa; os 17 roteiros que tocam mapa, arte, memória, cidade e chat e os 32 de arte foram repetidos sobre o arquivo final.

## Testes novos
- `provincias-test.js`: dez províncias, capital central protegida, criaturas e recursos por província, reta entre origem e destino, migração de reinos de 512 com marcha na estrada.
- `social-test.js`: amizade, bloqueio, silêncio, curtida, denúncia, canais, limite de envio, histórico e privacidade.
- `mundo-vivo-test.py`: folhas inteiras e com movimento no corpo (37 ações de tropa, 1.968 quadros; 48 ações de criatura, 544 quadros); marcha com a composição e a carga reais; linha reta em regra e em desenho; castelo ferido
  na cidade e no mapa depois de reiniciar; níveis de animação por qualidade; brilho de VIP e painéis que liberam o toque ao fechar.
- `chat-ui-test.py`: canais, conversa privada, bloqueio e perfil em partida local e entre duas contas do servidor local.
- `lab/teste-servidor.cjs`: treze cenários de perfil social, chat e autorização por canal.
- Fixtures `save-067` e `save-067-cheia`, gravadas pelo motor da 0.67.0.

## Defeitos achados pelos testes e pela conferência visual, corrigidos
- A chegada de uma marcha podia ser notada até 0,8 s depois; a luta começava pelo meio e a abertura (grito, passo à frente) se perdia. A consulta agora cai no instante da chegada.
- Durante arraste e zoom do mapa, a camada animada era redesenhada em todo quadro: 3,9 quadros/s no zoom com o processador freado. Agora acompanha a câmera e é refeita em ritmo próprio.
- Quadros intermediários do golpe apagavam a cabeça das criaturas (mais visível no ogro); as oito folhas foram refeitas.
- Pares de batedores, guerreiros e arqueiros ficavam sobrepostos.
- Toque perdido em qualquer painel quando um estado novo chegava com o dedo encostado: a tela era redesenhada e o botão, trocado. O redesenho agora espera o dedo sair.
- Botão de acelerar obra por baixo da faixa de missão, que a barra do chat empurrou para cima.
- Ponto de coleta escondido atrás da sede de uma província.
- Duas mensagens de chefe no chat com o nome trocado por "undefined" (a segunda só apareceu na conferência visual; `social-test.js` agora cobre as duas).

## Testes alterados de propósito
- **`war-test.js`, `realm-test.js`, `teleporte-test.js`, `cacadas-test.js`:** reino de 768, sem rio nem travessia, marcha em linha reta e perdas novas do PvE.
- **`geography`, `relevo`, `trail-shape`, `terra-viva`, `castle-road`, `expansion-scene`, `realm-cache` (`.cjs`):** mapa novo, sem rio e pontes; criaturas e castelos na camada viva.
- **`expansion-art`, `admin-ui`, `crown-ui` (`.cjs`):** artes novas, versão e coordenadas do reino maior.
- **`lab/audit-api.py`, `lab/multiplayer.py`:** coordenadas deslocadas em 128.
- **`inicio-test.py`:** os retratos por gênero são contados pelo catálogo (há doze), não por um número fixo; a medida da tela espera a folha terminar de entrar (0,26 s).
- **`memoria-test.py`:** mede depois que a última folha de animação entrou, já que elas agora vêm após a primeira tela. O limite é o mesmo: nenhum texto de arte retido.
- **`chat-ui-test.py`:** dois toques esperam o painel recém-aberto parar de deslizar.
- **`ui-audit.py`:** painéis agora entram e saem com animação. O roteiro mede depois da entrada e exige que, ao fechar, o toque seja liberado na hora e o painel suma em até 1 s.
- **`cacadas-ui-test.py`:** a lista de criaturas pintadas também guarda acampamentos e restos de covil, que não têm número de criatura.

## Desempenho
`ferramentas/desempenho.py 4` (processador freado 4×), 393×850 a 2,75×, castelo 25, versões medidas alternadas na mesma máquina. A máquina oscila até 40% entre rodadas iguais.

| Cidade | 0.67.0 | 0.68.0 |
|---|---|---|
| Abertura | 1,70 e 1,79 s | 1,31 e 1,84 s |
| Arraste, quadros/s | 31,0 e 36,5 | 29,3 e 35,6 |
| Zoom, quadros/s | 35,8 e 33,0 | 33,1 e 37,5 |
| Parado, quadros/s (limite 30) | 23,3 e 27,5 | 26,1 e 24,2 |
| Memória após coleta | 495 e 483 MB | 500 e 513 MB |

| Mapa (perto de casa, 36 criaturas contra 9) | 0.67.0 | 0.68.0 |
|---|---|---|
| Arraste, quadros/s | 12,9 e 9,2 | 13,8 e 14,7 |
| Zoom contínuo, quadros/s | 10,6 e 4,3 | 10,3 e 4,2 |
| Pior quadro no zoom | 760 e 1.001 ms | 759 e 1.074 ms |
| Parado, quadros/s | 24,0 e 25,7 | 18,5 e 18,7 |
| Desenho por quadro, parado | 1,0 e 1,4 ms | 17,4 e 18,3 ms |
| Repintura afastada (0,385), sem freio | 113 ms | 115 ms |
| Repintura perto (0,7), sem freio | 62 ms | 63 ms |
| Memória do processo no mapa | 645 a 651 MB | 754 a 777 MB |

| Pacote | 0.67.0 | 0.68.0 |
|---|---|---|
| HTML | 42.744.546 bytes | 55.878.227 bytes (+31%) |

- A cidade ficou na mesma faixa. O mapa parado custa mais porque antes quase nada se mexia: perto de 5 ms por quadro sem freio.
- Arraste e zoom do mapa se mantiveram com quatro vezes mais criaturas: a camada viva acompanha a câmera e, em aparelho lento, a repintura no meio do gesto sai em rascunho e volta nítida em 0,2 s.
- Numa série só de abertura, quatro vezes cada: 1,43 a 1,73 s na 0.67.0 e 1,37 a 2,06 s na 0.68.0, com o arquivo 31% maior. As folhas de animação entram depois da primeira tela, em tempo ocioso.
- A memória no mapa sobe cerca de 120 MB com todas as espécies à vista. As folhas abrem sob demanda e saem da memória quando deixam de aparecer.
- A qualidade baixa e o movimento reduzido desligam corpos animados, partículas e brilho.

## Não executado
- Aparelho Android (toque, vibração, áudio, consumo de bateria, atualização sobre a versão instalada), APK e build no Windows.
- Multiplayer online: só contas locais, em `127.0.0.1`, num processo.
