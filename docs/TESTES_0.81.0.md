# Verificação da interface cinematográfica

Base 0.80.1 (`2221e1b`). Os testes foram feitos no Chromium e na casca Android com Robolectric. Nenhuma conta de produção foi usada. O desempenho no POCO X6 Pro físico ainda precisa de medição.

## Reprodução

- Monte com `node build-win.cjs --no-tests`. Para capturas, defina `CAPTURAS` em um diretório temporário e execute `python3 interface-test.py`, `python3 cinematografico-test.py` e `python3 chat-ui-test.py servidor`.
- O novo roteiro verifica a vista correspondente a cada tipo de prédio, a prévia do castelo, o estado das abas ao voltar, os atalhos laterais, o filtro de itens e a troca entre mapa e cidade.
- O teste local do chat passou a exigir que as quatro extremidades coincidam com as da tela móvel. A gaveta de 50% a 72% da altura foi substituída pela tela inteira. A checagem do atalho recolhido revelou sobreposição com o novo rodapé. O canto direito passou a ser reservado para o chat. Repetição em 360 e 412 px aprovada.
- Em `python3 chat-desempenho.py`, 50 mensagens com moldura e teclado simulado em dez etapas resultaram em 59 FPS, intervalo máximo de 33 ms e zero pinturas da cidade ou brilhos no histórico. É uma amostra do navegador.

## Bateria de regressão

A suíte `bash ferramentas/testar.sh tudo` foi executada durante a integração. Após ajustes de apresentação, os testes afetados foram repetidos individualmente. O conjunto completo não foi repetido sobre o APK.

- Passaram 41 testes CJS e 83 JS. O teste `time-test.js` ainda excede 4 s no salto de um ano, como na base. O hash do motor não mudou.
- A auditoria de layout abriu 154 telas em cada uma das resoluções 320 × 568, 360 × 740, 393 × 851, 412 × 860, 860 × 412 e 1366 × 768. Nenhuma falha detectada. As 22 construções também passaram nos cenários de melhoria, fila e recursos. A verificação de memória passou após 1.240 aberturas.
- Na primeira execução passaram 23 dos 28 roteiros do navegador. O chat local passou após o ajuste acima. A comparação visual dos níveis do castelo foi colocada nas duas abas. Passaram isoladamente `cacadas-ui-test.py castelos`, `cacadas-ui-test.py cacar`, `mundo-vivo-test.py folhas` e `reino-test.py mesa`.
- Passaram 41 partidas antigas, nove testes do laboratório e 15 do servidor online. A primeira tentativa de `servidor/testes/atualizacao-test.cjs` excedeu o tempo ao esperar a reconexão. A repetição isolada passou, inclusive recuperação da rede e retorno da campanha para o reino.
- A casca recompilada passou em Robolectric e o catálogo passou em `node pacote-test.cjs`. O HTML único local tem 65.845.123 bytes e SHA-256 `3dd41b69427a18932c920a3c4b58b9b4ff62890d4f354e839da0d476022639eb`. A recompilação da arte no GitHub Actions pode alterar o tamanho.

## Movimento da marcha

O quinto roteiro de navegador com falha foi `batedor-test.py`. A instrumentação registrou 64,7 e 100,4 ms entre amostrar a posição da linha e apresentar o batedor durante a pintura da paisagem. A coluna passa a avançar pelo tempo transcorrido até o desenho, sem alterar datas nem comandos da missão. Passaram `node marcha-relogio-test.cjs`, três execuções de `python3 batedor-test.py`, `python3 mundo-vivo-test.py marchas` e `python3 cacadas-ui-test.py cacar`.
