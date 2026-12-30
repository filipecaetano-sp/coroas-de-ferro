# Safra do reino · 0.83.0 (92)

Base `953c1ab`. Regras 2027-01-07.1. Ambiente de desenvolvimento Linux, Node 24, Chromium e PostgreSQL de ensaio. [Cálculos e fontes](0.83.0/ECONOMIA.md) e [resultados](0.83.0/RESULTADOS.md).

## Motor e dados

A execução final de `node ferramentas/testes-relevantes.cjs` passou em 34 testes e nas 43 partidas. Os JSON de tabelas e de 2.560 ensaios de perda coincidiram byte a byte na repetição com o motor final.

- `cat core.js safra-test.js | node` verifica custos e durações de 22 tipos em 40 níveis, progressão da produção, cópia dos preços, quatro classes, dez degraus e baixas de 10%, 25%, 50% e 100%. Também testa reserva sem morte, expiração de VIP, lotes em estados distintos, financiamento e migração repetida.
- `bash ferramentas/testar.sh saves` passou nas 43 partidas, incluindo a nova revisão 3. Sem acesso a uma cópia de produção. O teste de retirada agora mede a diferença entre saldo fracionário anterior e posterior. O de VIP verifica a borda exata de 120.000 ms e a recusa em 120.001 ms. Para a mudança de ritmo dos rivais, o ensaio de reforço verifica a recusa sem embaixada antes de preparar a embaixada.
- Os testes de um e dez anos excederam 4 s em tentativas iniciais. Após o agrupamento dos turnos em ausências longas, `cat core.js time-test.js | node` passou com o limite original. Repetir sem outros processos concorrentes ao analisar desempenho.
- Foram geradas as tabelas de 880 obras e 533 combinações de tecnologia e nível, 40 lotes militares, 10 níveis VIP e pacotes de loja. As simulações longas ocorreram antes da otimização de ausência superior a 90 dias. Os perfis não fazem saltos contínuos desse tamanho. Os ensaios de perda são sintéticos, separados das campanhas integradas.
- `node servidor/testes/central-test.cjs`, `central-telas-test.cjs`, `convivencia-test.cjs`, `online-test.cjs` e `auditoria-test.cjs` passaram no banco local. Cobrem permissões de leitura, dados agregados, alteração da prévia, quatro contas, 83 ordens na soma da convivência e auditoria, repetição, reinício e restauração. A consulta nova não habilita gravação de parâmetros em produção.
- `node servidor/testes/carga.cjs 16 10` mediu 15,4 solicitações/s, 45 ordens aceitas, nenhum erro e p95 de 69,8 ms para estado e 87,6 ms para ordens. É uma amostra curta de uma máquina compartilhada.

## Interface e aparelho

- Casca Android recompilada e aprovada em Robolectric. Pacote montado com `node build-win.cjs --no-tests`. Verificados catálogo, HTML único, versão, manifesto e templates de economia.
- Chromium abriu planejamento, serraria e armazém em 360×740, 393×851, 407×904 e 851×393. Sem erros de console, NaN ou excesso de largura do documento. Na paisagem os detalhes ficam em região rolável. O teste de digitação `python3 chat-desempenho.py` obteve 48 FPS com pico de 217 ms, zero repinturas do histórico e zero quadros da cidade. A amostra não representa o aparelho real.
- Pendente instalar sobre a versão anterior no POCO X6 Pro sem limpar dados. Comparar custos, filas, teclado após trocar moldura, consumo de bateria, retomada e conexão com o reino publicado. A validação no WebView físico e o acompanhamento de inflação e retenção continuam necessários.
