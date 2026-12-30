# Conselho das alianças · 0.82.0 (91)

Base `59d4213`. Regras `2027-01-06.2`. Ver [desenho e balanceamento](CONSELHO.md). Testes locais em Linux, Node 24, Chromium automatizado e PostgreSQL descartável. Não usar dados de produção.

## Como verificar

1. Executar `node build-win.cjs --no-tests` e `node ferramentas/testes-relevantes.cjs` com as alterações locais. Para repetir o roteiro do Conselho após o commit, executar `cat core.js conselho-test.js | node` e `bash ferramentas/testar.sh saves`.
2. Executar `node lab/teste-servidor.cjs`, depois `python3 chat-ui-test.py servidor`, `python3 chat-ui-test.py local` e `python3 chat-desempenho.py`.
3. Com PostgreSQL de teste em 127.0.0.1 na porta 55432 e dependências de servidor instaladas, executar individualmente com Node os roteiros `convivencia-test.cjs`, `auditoria-test.cjs` e `online-test.cjs` de `servidor/testes/`. Cada roteiro cria e apaga o próprio banco.
4. Executar `CAPTURAS=/tmp/conselho python3 conselho-ui-test.py`. O roteiro prepara uma campanha, envia comandos pelos botões, antecipa o término da obra somente no save de teste, reabre a partida e percorre quatro escalas do mapa. Usar `python3 ui-audit.py 360x740,393x851` para as telas gerais.
5. Executar `node strategy-ui-test.cjs`, `node expansion-art-test.cjs`, `node pacote-test.cjs` e `bash android/teste/testar.sh`. A verificação da assinatura está em [BUILD](BUILD.md).

## Resultados

- Passaram o roteiro do Conselho e 42 partidas comprimidas, incluindo a nova partida com estudo e torre. Foram conferidos os requisitos, duplicidades, autorização, doação, cronômetros, reconstrução de entidades, resgates, vigília, reparo, destruição e perda de bônus após expulsão.
- O laboratório passou 35 cenários com quatro clientes, incluindo concorrência via HTTP, interrupção, recibos e recuperação. O servidor com PostgreSQL passou a convivência com quatro contas, a auditoria e o teste online. A convivência exercitou 57 ordens e a auditoria, 32. A união cobre os 83 tipos aceitos. A ajuda encurtou a fila de outra conta. A repetição foi recusada. O tesouro ficou invisível para o ex-membro.
- Passaram chat local e servidor. Uma resposta real a outra conta rendeu dois créditos uma vez. A declaração forjada foi recusada. O ensaio isolado com moldura imperial, 50 mensagens, teclado simulado e digitação de “teste” mediu 59 FPS e 33 ms no pior intervalo. Não houve repintura da cidade nem brilho contínuo com o chat aberto.
- No ciclo de revisão, a auditoria geral abriu 308 telas sem erro. O novo roteiro passou em 393 × 851 e conferiu a largura dos painéis em 320 × 568, 412 × 915 e 860 × 412. O mapa foi conferido no Chromium, com a torre em obra e ativa. O ensaio verificou reutilização do desenho em cache. Não é uma medição de FPS no celular.
- Passaram integridade de pacote, arte, interface de loja e casca Android com Robolectric. A gravação usa uma partida preparada com o prazo de obra antecipado. Não corresponde a um servidor público.
- A rodada agregada de testes relevantes acusou apenas `time-test.js`. O salto de dez anos excedeu o limite de quatro segundos tanto na referência 0.81.1 como nesta revisão. Uma repetição da revisão também excedeu o limite no salto de um ano. Em medição diagnóstica separada com os mesmos cenários, o salto de dez anos levou 3,610 s, 3,561 s e 4,789 s. O limite do teste foi mantido. O cálculo de produção evita percorrer duas vezes madeira, pedra e ferro. Foram comparados 50 estados serializados antes e depois dessa otimização e todos coincidiram.

## Ainda em aparelho

Instalar por cima da versão assinada anterior sem limpar armazenamento. Conferir áreas seguras e legibilidade em retrato e paisagem. Alternar moldura, abrir o teclado, digitar com histórico cheio, alternar cidade e mapa e testar dois territórios adjacentes. Repetir com movimento reduzido, dados móveis e suspensão durante uma compra. Medir estabilidade térmica em um POCO X6 Pro real. Conferir a versão do servidor depois do deploy antes de liberar o Conselho para uma população maior.
