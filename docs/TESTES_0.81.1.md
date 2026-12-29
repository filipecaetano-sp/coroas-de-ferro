# Verificação dos botões do reino

Base 0.81.0 (`ddcecca`). O motor permanece com SHA-256 `c1abe9f65555fee1e0e0cc2f0a2a85cc7083bb3b0c978a865b59a1e87bf9a116`. Esta revisão concentra os testes nos controles e na casca do Android. Não houve mudança de formato de partida, comandos ou preços.

## Como repetir

- Depois de montar o HTML, execute `python3 botoes-test.py`. O roteiro usa o quartel, o perfil e a jornada. Verifica o toque sobre um ícone, a substituição da animação no toque repetido, a entrada pelo teclado, o treino inválido e a redução de movimento do sistema e do jogo. Também verifica o modo de efeitos reduzidos. O roteiro faz parte de `bash ferramentas/testar.sh navegador`.
- Para capturas, defina `CAPTURAS` e execute `python3 cinematografico-test.py` e `python3 interface-test.py`. Compare a tipografia e o filete das ações do armazém, quartel e perfil. Observe o botão de prêmio e as ações de confirmação.
- Execute `python3 predios-test.py`, `python3 ui-audit.py 320x568,360x740,393x851,412x860,860x412,1366x768`, `python3 chat-ui-test.py` e `python3 chat-desempenho.py`. Faça a medição de desempenho sem outras instâncias do navegador disputando CPU.
- No aparelho, teste a instalação sobre a 0.81.0, o toque longo, a alternância de abas e os atalhos sobre o mapa. Troque a moldura e digite no chat com o teclado do Android.

## Resultados

O primeiro reflexo usava uma faixa deslocada além do limite do botão. A auditoria detectou aumento de largura interna nas ações principais. A correção move a luz dentro de uma superfície fixa. O teste de economia passou a carregar as funções de abas, ícones e navegação usadas no jogo desde a versão anterior.

Passaram os testes de modelos de economia, operações e progressão, som, expansão de arte e integridade de pacote. A auditoria de arte encontrou 1.102 imagens e nenhuma ausência ou imagem vazia. A casca Android passou em Robolectric.

O roteiro de botões passou no Chromium, incluindo a largura durante a pressão e depois de soltar, a dica por toque longo e a entrada por espaço. `predios-test.py` passou em 393 × 851 e 360 × 640 para os 22 tipos de construção. A auditoria abriu 154 telas em cada uma das seis resoluções, totalizando 924 aberturas sem erro ou problema de layout detectado após a correção.

No ensaio isolado de digitação com 50 mensagens e teclado simulado, o Chromium registrou 53 FPS e intervalo máximo de 133 ms. Nenhuma pintura da cidade nem brilho de moldura ocorreu durante a amostra. O resultado é uma medição no navegador da máquina de testes. Ainda falta medir no POCO X6 Pro físico.

O chat entre duas contas no servidor de teste passou. Na execução simultânea com as auditorias, a verificação de variação de tamanho da partida local falhou em 412 px. Na repetição isolada passou em 360 e 412 px. O JPEG de 14.521 bytes ficou na base de fotos e a partida cresceu 14 caracteres nos dois casos. O roteiro mantém o limite anterior de 200 caracteres e passou a verificar também o indicador booleano e a ausência de JPEG em URL de dados na partida.

A bateria desta correção foi direcionada à interface e ao empacotamento. Para o histórico da bateria completa anterior, veja [0.81.0](TESTES_0.81.0.md).
