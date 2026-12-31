# Continuidade: como assumir o projeto

## Cofres da Coroa

Catálogo 2 em loja-catalogo.ts. Conferir [preços e limites](LOJA_REAL.md) e rodar python3 cofres-test.py depois de montar o HTML. Atualizar o motor online junto ao cliente antes de oferecer os novos IDs no servidor.

Depois de gerar core.js, execute `cat core.js loja-test.js | node` e `node lab/teste-loja.cjs`. Ao alterar limites, confira o caso em que a semana termina depois do ciclo de 30 dias. A data de liberação vem de lojaCabe em loja.ts.

## Sinais econômicos

A Central indica situações para revisão humana. Conferir os critérios e a cobertura antes de investigar, sem sanção automática. [A22.10](evidencias/economia/A22.10.md)

## Riqueza por atividade

A Central agrega o caixa atual de cidades humanas por nível e por última atividade em 24 h, 7 e 30 dias. Essas janelas se sobrepõem e não formam um histórico de caixa. [A22.09](evidencias/economia/A22.09.md)

## Conferência de saldos

No ensaio, conferir cada titular antes de aceitar o total do reino. A auditoria local preserva o sigilo dos jogadores e não corrige saldos automaticamente. [A22.08](evidencias/economia/A22.08.md)

## Origem dos lançamentos

Reexecutar [A22.07](evidencias/economia/A22.07.md) ao editar o observador, IA, socorro, administração ou carteira.

## Cancelamentos e recuperação

Reproduzir [A22.06](evidencias/economia/A22.06.md) ao editar filas ou reembolsos. Preservar pedido na transição de obra agendada para ativa.

## Moedas e conversões

Usar [A22.05](evidencias/economia/A22.05.md) para validar taxas, fundos e tempo. Manter a escala do mercado igual na prévia e na liquidação.

## Itens e reserva

Ao tocar em correio, loja, inventário ou pending, reproduzir os testes de [A22.04](evidencias/economia/A22.04.md). Somente os pacotes abertos entram no caixa de recursos.

## Contabilidade de marchas

Ver [trânsito](economia/MARCHAS.md) e executar as provas A22.03 ao mudar coleta, combate, reforço ou caravana.

## Livro de estoques

Ver [conciliação dos lotes](economia/LOTES.md) e reproduzir os testes de A22.02 ao mudar produção, tributação ou manutenção. Preservar a separação de escalas na central e a gravação das observações junto do mundo.

## Auditoria econômica em andamento · etapa A

Na branch de trabalho `trabalho/economia-etapa-a`, siga o [quadro de retomada e o diário](PROMPT_MESTRE_ECONOMIA.md) e confirme a primeira caixa em aberto. A base de comparação é `633e6ca`. Para reproduzir a retomada local, recompile o motor e execute `cat core.js retomada-safra-test.js | node` e `cat core.js time-test.js | node` separadamente. Não concorra com o Chromium durante medições de tempo. Veja [A00.04](evidencias/economia/A00.04.md).
O [protocolo v1](PROTOCOLO_ECONOMIA.md) fixa as condições antes da calibração. Para validá-lo, execute `node protocolo-economia-test.cjs`.
Consulte a [matriz de comandos e movimentos](economia/MATRIZ.md) e rode `node matriz-economia-test.cjs` ao alterar o contrato.

## 0.83.0 · Safra do reino · Android 92

Base `953c1ab`. Ler [economia](0.83.0/ECONOMIA.md), [medições](0.83.0/RESULTADOS.md) e [testes](TESTES_0.83.0.md). Configuração em RULES.safra, revisão 3. O motor atende WebView, navegador, simulador e servidor. Não recalcular filas pagas. A aba administrativa Safra projeta variações sem gravá-las.

## 0.82.0 · Conselho das alianças · Android 91

Base `59d4213`. Ler [regras do Conselho](CONSELHO.md) e [testes](TESTES_0.82.0.md). O núcleo em `alliances.ts` usa `RULES.conselho` e os comandos `allyCouncil` e `allyAid`. O segundo traduz o índice do membro. Não traduzir o índice de pesquisa. Bônus temporais e cores são derivados do estado. A interface está em `alliance-ui.js`, `region.js` e `interface.css`. A torre é desenhada em `art.js` sobre o mapa isométrico. Não promover automaticamente o jogador por inatividade de outro. A prova da conversa é exclusiva do servidor. Não aceitar prova na carga enviada pelo cliente.

## 0.81.1 · Botões do reino · Android 90

Base 0.81.0 (`ddcecca`). Leia [identidade visual](IDENTIDADE_VISUAL.md) e [verificações](TESTES_0.81.1.md). As superfícies estão em `interface.css` e o toque delegado em `fx.js`. Evite criar eventos por botão ao redesenhar o painel. Preserve os gestos de pressionar para ler a ajuda e a posição dos comandos no mapa.

Sem alteração do motor, custos ou partidas. A validação no POCO X6 Pro físico segue pendente.

## 0.81.0 · Interface medieval cinematográfica · Android 89

A base foi a 0.80.1 (`2221e1b`). Veja [identidade visual](IDENTIDADE_VISUAL.md) e [testes](TESTES_0.81.0.md).

- Registre o grupo da tela em `menu-ui.js`. Na ficha de construção, use o tipo do edifício para selecionar a vista. A função do painel guarda a aba escolhida para voltar do menu seguinte.
- Na mochila, a pesquisa filtra os itens da categoria atual. O histórico do chat conserva as molduras estáticas. Não reinicie a pintura da cidade enquanto o teclado estiver em uso.
- Não há migração, alteração de comandos, autorização, preços ou regras. Continuam pendentes as medições no Android físico.

## 0.80.1 · Desempenho do chat · Android 88

A correção de desempenho do chat está incluída nesta versão. Ao digitar no celular, o jogo pausa o desenho da cena e mantém a rede e a partida em andamento. Confira a abertura e o fechamento do teclado após trocar a moldura no POCO X6 Pro físico. Veja [ensaio do chat](TESTES_0.80.0.md) e execute `python3 chat-desempenho.py`.

## 0.80.0 · Interface medieval contemporânea · Android 87

Base `6d5779b`. Leia [as verificações e capturas](TESTES_0.80.0.md) e o [sistema visual](IDENTIDADE_VISUAL.md).

- `interface.css` entra por último nas duas montagens. Ao abrir uma tela, passe sua chave a `show` e registre arte e ajuda em `menu-ui.js`. A pilha conserva a chave quando o jogador volta. A ficha de prédio também envia o contexto específico do prédio.
- Em até 640 px, a tela ampla cobre a cidade. `cobreCena` suspende o desenho principal até fechar ou mudar a largura. Relógios, comandos, filas e rede continuam. A Central mantém sua pausa própria. Teste entrada, saída e rotação com `python3 interface-test.py`.
- A arte retirada da distribuição está em `arte-fora.cjs`. Para reaplicar o filtro a um pacote anterior, use `node build-win.cjs --filtrar-arte`. Preserve as molduras cosméticas, a heráldica e as fontes locais com suas licenças.
- Sem alteração de regras, migração de partidas, banco, autenticação ou contratos online. A casca foi recompilada pela versão.

## 0.79.0 · Tutorial curto, cidade viva e castelos de IA · Android 86

Leia [os testes](TESTES_0.79.0.md).

- **Tutorial:** `storyLicao` é o que aparece na tela (até `STORY_GUIA_ATE`); `storyObjetivo` é o próximo objetivo em qualquer nível, para Jornada e central de Aldric. `tutorial-test.js` segue só o guia, com 80 partidas de desvios: rode ao mexer em `story.ts`, `ingresso.ts` ou nos custos do começo.
- **Castelos de IA:** toda lista de cidades filtra por `noMapa(b)`. Fora do mapa a cidade mora em `foraDoMapa(i)`, uma casa por posição, por causa da unicidade no banco. Na partida, `mundo.aposentarRivais()` retira os fundadores uma vez e registra na auditoria.
- **Relógio:** o servidor manda `relogio` em toda resposta de estado; `OnlineGateway.hora()` conta por `performance.now()`. Nunca comparar prazo do reino com `Date.now()`.
- **Lotes e espaços decorativos** são guardados pelo centro (`u`,`v`), não pelo canto.
- **Gente na cidade:** posto, ronda e conversa passam por `semNevoa`; o povo usa `rotasDoPovo()`.

## 0.78.1 · Central fluida · Android 85

Leia [as medidas e os testes](TESTES_0.78.1.md).

- **Cena parada** (`art.js`): `cenaPausa(true)` quando uma tela opaca cobre o jogo. Todo laço contínuo de desenho começa com `if(cenaEspera(f))return`; laço novo sem isso volta a gastar por baixo da central. Tarefa por tempo que só mostra algo na cidade consulta `cenaParada`.
- **A central não usa o `aside`.** Painel com `fn.central=true` desenha em `#central` por `ceVeste` + `ceBlocos([nome, html, fixo])`; `render()` só o chama de novo. Bloco `fixo` é formulário: não é refeito por dado novo.
- Arte repetida em lista entra por classe (`ceIcone`), nunca por imagem em cada linha.
- Medida: `node servidor/testes/central-desempenho.cjs 6 <html> [outro.html]`, com a máquina livre.

## 0.78.0 · Central administrativa · Android 84

Leia [a entrega](TESTES_0.78.0.md) e a seção de administração em [SERVIDOR_ONLINE.md](SERVIDOR_ONLINE.md).

- Três portas separadas: **administração** (`central-ui.js`, papel `administrador`), **moderação do chat** (`perfil-ui.js`, papel `moderador` ou `administrador`) e **ferramentas de desenvolvedor** (`admin-ui.js`, só no aparelho com `DEV_TOOLS`). `gateway.adminAllowed()` é sempre falso no online.
- Papel é relido do banco antes de cada uso administrativo. Rota nova de administração entra em `servidor/central.cjs`, atrás da mesma conferência, e grava em `jogo.auditoria`.
- Novidade que se queira esconder depois: acrescentar no **fim** de `AJUSTES` (`relatos.ts`). A posição é o bit enviado ao aparelho; não reordenar.
- O que o reino manda sobre a central vai na mesma mensagem do WebSocket que abre a conexão. Aplicativo antigo ignora campo que não conhece.
- O servidor tem de funcionar sem as tabelas novas: o Render implanta no push, e a migração é aplicada à mão.
- `VERSAO_DO_REINO` segue em 82.

## 0.77.1 · Auditoria do multiplayer · Android 83

Leia [os achados](TESTES_0.77.1.md).

- **A tela online recebe um mundo recortado** (`servidor/visao.cjs`). Função do motor usada na tela não pode supor `army`, `tech`, `goals` ou `grudge` dos outros: usar `tratoCom` e os campos que a visão envia. `telas-test.cjs` abre as telas com contas de verdade e acusa o que faltar.
- `auditoria-test.cjs` e `convivencia-test.cjs` juntos precisam cobrir todas as ordens de `servidor/comandos.cjs`. Ordem nova sem prova derruba o segundo.
- O que o aparelho guarda sobre a partida leva `contaMarca` no nome.
- O formato do mundo não mudou: `VERSAO_DO_REINO` segue em 82. O servidor completa com listas vazias o que o aplicativo 82 espera; isso pode sair quando o piso passar a 83.

## 0.77.0 · Territórios · Android 82

Leia [a entrega](TESTES_0.77.0.md) e a seção de territórios em [REGRAS_DO_JOGO.md](REGRAS_DO_JOGO.md).

- Território, nome e castelo vivem em `RULES.territorio.regioes`. A que território cada lote pertence vem de `assets/cidade/plano.py`. Mudou a planta: rodar `plano.py`, refazer os ladrilhos tocados com `trecho.py` e `trecho-etapas.py` e a névoa com `nevoa.py`, subir `CITY_LAYOUT_REVISION` e escrever a migração.
- Mudou o que se libera até o castelo 7: `territorio-test.js` prova que ainda cabe no recinto e que dá para chegar ao 10 só seguindo o guia, sem compra.
- Conversão de partida precisa alcançar **todas as contas do reino**, não só a primeira: `fichaPessoal` em `migrate`. O teste que abre no motor novo um reino gravado pelo antigo é `servidor/testes/territorio-test.cjs`.
- Formato de partida mudou: subir `VERSAO_DO_REINO` em `servidor/config.cjs` junto com o versionCode.

## 0.76.2 · Reino online · Android 81

O jogo tem dois modos separados: a campanha do aparelho, igual à 0.75.0, e o reino online. Leia [a arquitetura](ARQUITETURA_MMO.md), [a operação](SERVIDOR_ONLINE.md), os testes ([0.76.0](TESTES_0.76.0.md), [0.76.2](TESTES_0.76.2.md)) e [o que falta](PENDENCIAS.md).

- **Reino publicado** em `https://coroas-de-ferro.onrender.com`, no Render Free, com implantação automática a cada envio à `main`. Falta o APK 0.76.2 assinado e a prova no aparelho.
- No WebView, `location.reload()` passa pela casca e pode ser barrado em silêncio, o que não aparece no Chromium. Usar sempre `jogoReabrir()`; os testes de entrada imitam essa regra (`servidor/testes/aparelhos.cjs`).
- Produção é `servidor/`. `lab/` é só ensaio local; não expor.
- Migração já enviada não se edita: criar outro arquivo em `supabase/migrations`. Enviar à `main` pode aplicá-la no projeto real.
- Mudou `android/Main.java`, manifesto ou ícone: `android/casca.sh` recompila o `wrapper.zip`, e `android/teste/testar.sh` confere. HTML e JS não precisam disso.
- Regra nova vale para os dois modos: o servidor carrega o mesmo `core.js`. Atualizar o servidor antes de distribuir o APK; `VERSAO_MINIMA` obriga a atualizar o aplicativo.

## 0.75.0 · Legado do reino · Android 78

Base `c5be7d7`, regras `2026-12-30.5`. Leia [a entrega](TESTES_0.75.0.md), [a classificação por sistema](0.75.0/AUDITORIA.md) e [a operação do laboratório](0.75.0/SERVIDOR.md). A prioridade seguinte é medir no aparelho e concluir a recuperação de contas antes de qualquer teste remoto. HTML validado no Chromium. APK oficial pendente.

O clone abre pelo HTML da raiz junto dos catálogos em `pacote/`. O arquivo para distribuição e Android fica em `out/Coroas-de-Ferro.html`. Um clone limpo com Node 24 reproduz o jogo com `node build-win.cjs`. A geração seletiva de arte dos quatro entrepostos usa `--oficios`. O laboratório escuta somente em 127.0.0.1 e exige um convite por conta. Os links antigos são exclusivos de ensaios isolados.

## 0.74.0 · Android 77

Base 1560dc7. Cores, fogo, portão, batedor a cavalo, menus de construção, recompensas, inventário e central de Sir Aldric. Leia [a validação](TESTES_0.74.0.md) e [pendências](PENDENCIAS.md). Monte com `bash build.sh`
(a arte mudou; no Windows, `node build-win.cjs --pack`). Não enviar APK de teste para Releases.

## 0.73.0 · candidata para testes · Android 76

Base 375e9c4. Leia [etapas e evidências](0.73.0/ETAPAS.md) e [pendências](PENDENCIAS.md). Monte com `node build-win.cjs --loja --no-tests` e confira o hash em BUILD.md. As capturas são do navegador. A chave de teste desta compilação é diferente da 0.72.0. Não enviar APK de teste para Releases.

### Histórico anterior

Atualização de 27/12/2026, 0.72.0 (versionCode 75). A referência anterior é 0acae54. Leia [a validação com capturas](TESTES_0.72.0.md) antes de retomar o trabalho.

## Estado
- O desenvolvimento segue na main. Os relatos do POCO X6 Pro referem-se à versão anterior. A 0.75.0 foi exercitada em Chromium.
- O HTML passou na comparação SHA-256. O APK oficial sai do workflow manual do GitHub Actions, com os segredos já cadastrados; o Windows é a reserva. Não substituir a chave.
- Pagamentos reais desligados. O fluxo só existe em ensaio, no servidor local.
- Servidor publicado no Render Free, com Supabase e Google configurados. O código está em `servidor/` e foi testado aqui com PostgreSQL e Supabase Auth reais, em rede local.
- Situação do APK e das chaves: `BUILD.md`, seção "Assinatura".

## Primeiros passos
```bash
node ferramentas/preparar.cjs          # dependências, fim de linha, out/
bash build.sh                          # Linux, com ImageMagick; no Windows: node build-win.cjs
bash ferramentas/testar.sh motor       # confere que o clone está são
```
`preparar.cjs` fixa a conta do GitHub usada na máquina do dono; noutro ambiente isso não atrapalha.

## Ciclo de trabalho
1. Ler o documento do assunto (índice no fim do `CLAUDE.md`) e procurar com `grep`; não abrir `core.js`, o HTML nem `out/`.
2. Editar os fontes. `*.ts` são o motor; `*.js`, a tela.
3. Remontar: `node compile-core.cjs` se só mudou `*.ts`; `build.sh` ou `build-win.cjs` se mudou `*.js`, CSS ou arte.
4. `node ferramentas/testes-relevantes.cjs`; antes de fechar versão, `bash ferramentas/testar.sh tudo`.
5. Registrar em `PROGRESSO.md` e `PENDENCIAS.md`. O HTML da raiz, os catálogos de arte e o `core.js` montados são versionados junto do código.

No Claude Code, ganchos em `.claude/hooks` fazem parte disso sozinhos (barram edição de gerado e `force push`, conferem sintaxe e determinismo, rodam os testes ligados à mudança). **Outros agentes não têm esses ganchos: precisam cumprir os passos por conta própria.** As
receitas por tipo de tarefa em `.claude/skills/*/SKILL.md` são texto comum e servem a qualquer um.

## Arquivos gerados: nunca editar à mão
| Arquivo | Vem de |
|---|---|
| `core.js` | `*.ts`, por `compile-core.cjs` |
| `Coroas-de-Ferro.html` e `pacote/arte-*.js` | fontes do cliente e arte por `build.sh` ou `build-win.cjs`, distribuídos por `pacote.cjs` |
| `plano.ts` | `assets/cidade/plano.py` |
| `cidade-fx.js`, `cidade-copas.js` | scripts de `assets/cidade` |
| `arquitetura-geom.js` | scripts de `assets/arquitetura` |
| `sons-dados.js`, `docs/CREDITOS.md` | `assets/sons/montar.py` |
| `relevo.ts` | `ferramentas/relevo.cjs` |
| `out/geography.js` (fora do Git) | `geography-plan.cjs` e `roads-plan.cjs`; `setores.js`, que o lê, é escrito à mão |
| `fontes.css` | `assets/fontes/preparar.py` |

## Armadilhas conhecidas
- Cor da cidade e do mapa é gravada na textura por `tom.cjs`. Não corrigir tom com filtro CSS: muda com o zoom e pesa no aparelho.
- A barra `.pd-obra` fica fixa sobre a folha: tudo que precise estar visível num menu de construção tem de ficar acima dela.
- `reino-test.py mesa` e `cacadas-ui-test.py cacar` medem instantes curtos e podem falhar com a máquina cheia; repetir sozinhos.
- `menu-test.py` é antigo e não faz parte de `testar.sh`; quem cobre os menus é `predios-test.py`.
- Tudo é concatenado num escopo só. Um nome global repetido em dois arquivos quebra o jogo sem aviso claro.
- Arquivo novo entra em `compile-core.cjs` **e** em `build.sh`.
- O motor não pode usar `Math.random`, `Date.now`, `window` nem `localStorage`. O mesmo código roda no servidor.
- `time-test.js` mede velocidade: falha com a máquina ocupada. Repetir com ela livre antes de concluir que há defeito.
- `cacadas-ui-test.py` procura um instante curto da luta e também sofre com a máquina ocupada.
- Alguns testes regravam as capturas PNG da raiz; `testar.sh` as restaura, mas o teste rodado solto não.
- Outra versão do ImageMagick muda os bytes do HTML, não o jogo. Para um APK igual ao repositório, empacotar o HTML versionado (`-SkipBuild`).
- Mudou número de regra: subir `RULES_VERSION`. Mudou preço ou conteúdo da loja: `LOJA_VERSAO`.
- `legado/` e as artes listadas em `arte-fora.cjs` parecem lixo, mas são guardadas de propósito.

## Por onde seguir
1. Relato do teste no POCO X6 Pro: abertura, quadros por segundo na cidade e no mapa, memória, gestos, som e atualização sem perder a partida. **Ajustes → Exportar partida** antes de atualizar.
2. Corrigir o que o aparelho mostrar, com teste automático para cada defeito.
3. Só depois, os itens de `PENDENCIAS.md`. Servidor publicado e contas vêm antes de qualquer cobrança (`ARQUITETURA_MMO.md`, `LOJA_REAL.md`).
