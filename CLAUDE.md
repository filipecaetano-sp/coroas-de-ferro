# Coroas de Ferro — guia do projeto

MMORTS medieval isométrico, referência de gênero Clash of Kings. Um único HTML (`out/Coroas-de-Ferro.html`) dentro de um WebView
Android. O mesmo motor TypeScript roda no aparelho, no servidor do reino online (`servidor/`) e no laboratório (`lab/`). Versão atual: **0.83.0**, versionCode **92**.

## Como trabalhar
- Responder em português do Brasil; textos do jogo e comentários de código também.
- Executar direto nos arquivos existentes, sem planejamento longo nem código no chat. Relatar só alterações, testes e impedimentos.
- Só declarar correção, teste, build ou push com evidência. Separar motor, navegador e aparelho real (POCO X6 Pro, nunca testado).
- Nunca reconstruir do zero. Não acrescentar mecânica fora do pedido.
- Não afrouxar asserção para o teste passar. Regra mudou de propósito: atualizar o teste e dizer.
- Ambiente online já configurado (Supabase, Render, Google, segredos do Actions): não pedir esses passos de novo sem necessidade técnica comprovada.
- APK oficial pelo GitHub Actions (`android-apk.yml`, manual; `docs/BUILD.md`), não pelo computador do dono.
- Gerar APK, publicar versão ou enviar ao GitHub só quando for pedido. Nunca `force push`.
- Sem emojis no jogo e nos documentos. Sem serviços pagos, contratação ou servidor exposto à internet.

Para continuar o plano de economia, siga o [prompt mestre e checklist compartilhado](docs/PROMPT_MESTRE_ECONOMIA.md). Retome pela primeira caixa pendente e atualize o diário no mesmo arquivo.

## Delegação e economia de tokens
| Tarefa | Quem faz |
|---|---|
| Simples | Agente principal sozinho |
| Especializada | No máximo um subagente |
| Complexa | No máximo dois subagentes |
| Auditoria completa | No máximo três subagentes |

- Subagentes: `engineering-quality`, `security-multiplayer`, `art-design`. São o limite, não a meta.
- Modelo econômico (`sonnet`, `haiku` para busca) quando bastar; subir só com motivo.
- Sem delegação recursiva nem Agent Teams permanentes.
- Passar ao subagente escopo, arquivos e o que já foi apurado; não repetir leitura nem teste. Retorno de até 20 linhas.
- Grep antes de ler; nunca abrir `core.js`, o HTML ou `out/`. Documentos e Skills só quando o assunto pedir.
- O agente principal integra e valida tudo (diff e testes) antes de declarar pronto.

## Comandos
```bash
node ferramentas/preparar.cjs        # uma vez por clone: dependências, fim de linha, credencial, out/
node ferramentas/testes-relevantes.cjs   # só os testes ligados ao que mudou
bash build.sh                        # core.js, texturas e HTML (~2 min limpo; exige ImageMagick)
node build-win.cjs                   # Windows, sem ImageMagick; --pack se a arte mudou
bash ferramentas/testar.sh motor     # motor|navegador|saves|servidor|online|tudo  (tudo: ~9 min; online exige PostgreSQL de ensaio)
cat core.js X-test.js | node         # um teste de motor
node X-test.cjs                      # um teste de arte, interface ou domínio
```
O HTML da raiz usa `pacote/arte-*.js`. Todos são gerados e devem ser versionados juntos. `node pacote.cjs --unico` remonta o arquivo de distribuição em `out/`.

Os testes leem `core.js` e o HTML montados: depois de editar `*.ts`, rodar `node compile-core.cjs`; depois de editar `*.js`, `build.sh`.

## Mapa do código
| O quê | Onde |
|---|---|
| Números das regras (fonte única) | `rules.ts` (subir `RULES_VERSION` ao mudar), `economy.ts`, `catalog.ts` |
| Motor (sem tela, relógio ou sorteio próprios) | demais `*.ts`, na ordem de `compile-core.cjs` |
| Comandos: `decide()` valida, aplica numa cópia e devolve recibo | `commands.ts` |
| Gravação no aparelho e recuperação | `gateway.ts`, `recovery.ts` |
| Cidade: planta, lotes, ruas, desenho | `assets/cidade/plano.py` → `plano.ts`; `lotes.ts`; `ruas.ts`; `cidade.js` |
| Arte de prédios | `catalogo-arte.js` (fonte única: estágios, etapas de obra, âncora, escala); muralha e farol em `sprites.js`; fontes Blender em `assets/arquitetura/blender`; `arte-fora.cjs` |
| Castelo 1–40 (cidade, prévia e mapa) | `castelo-arte.js`: receita de peças `cast_*` por nível, montada na hora; peças em `assets/castelo/frames` |
| Porta no eixo da escadaria | `CASTELO_EIXO`/`ESCADARIA_X` em `castelo-arte.js`; `castelo-eixo-test.cjs`; `assets/cidade/trecho.py` refaz só os ladrilhos tocados |
| Pátio militar, comandante, guardas, rondas e serviço | `patio.js` (só lê o estado); folhas `uni_{pinf,parq,pcav,pest,pofi,gua,com_*}` por `assets/unidades/patio.py` |
| Vida e luz da cidade | `vida.js` (fumaça, brasas, copas, folhas, ofícios; níveis em `VIDA`), `assets/cidade/luz.py` → ladrilhos e `cidade-copas.js` |
| Onde a construção nova entra | `lotes.ts` (`URBANISMO`, `clusterScore`, `suggestParcel`); nunca move o que já existe |
| Etapas da cidade (ruína → restaurada) | `ETAPAS_CIDADE`/`cityStage` em `cidade.js`; ladrilhos `cidade_e{0,1,2}_*` de `assets/cidade/etapas.py` + `etapas-ladrilhos.py`; salão em ruínas `assets/fortaleza/ruina.py` |
| Tom de cidade e mapa (gravado na textura) e luz da hora | `tom.cjs`, chamado por `pack.cjs`; `luzDoMundo`/`luzDaCena` em `ambience.js` |
| Portão da muralha: abrir, esperar, fechar | `portao.js`; arte em `assets/cidade/portao.py`; fogo e braseiros em `flame`/`braseiroPeca` (`cidade.js`) |
| Menus de construção (todos os tipos) | `predio-ui.js`, `predios.css`; barra fixa `.pd-obra`; conferidos por `predios-test.py` |
| Batedor a cavalo (espionagem) | `RULES.rota.batedor`, `marchSeconds` (`capital.ts`), `batedorPasso`/`batedorEspera` em `tropas-mapa.js`, folhas `uni_batedor_*` |
| Névoa territorial, cadeados e cena de expansão | `nevoa.js` (presa ao cenário por CSS; só lê o estado), arte por `assets/cidade/nevoa.py` → `nevoa_*` e `nevoa-dados.js`; ajustes de ensaio em `nevoaTeste` e na aba Território (`admin-ui.js`) |
| Mover construção (toque longo) | `placement.js` (grade e gesto), comando `relocate` |
| Coleta com permanência e disputa de pontos | `coleta.ts` (regras em `RULES.coleta`), `coleta-ui.js` |
| Vigor (stamina) | `vigor.ts` (regras em `RULES.vigor`), indicador e painel em `cacada-ui.js` |
| Academia: 49 estudos em seis árvores | `academia.ts` (dados, efeitos, tetos e `academiaErros`), `academia-ui.js`; emblemas por `ferramentas/arte-academia.py` |
| Marcha em andamento: posição, recuo, novo destino | `marcha.ts`, `marcha-ui.js` (toque, cartão, acelerar, estandarte, painel geral) |
| Busca do reino | `busca.ts` (cinco grupos em `BUSCA_GRUPOS`), `busca-ui.js`, ícones `busca_*` |
| Moeda Real, Loja Real, pacotes e cotas | `loja-catalogo.ts` (fonte única de preço e conteúdo), `loja.ts` (livro-razão: todo movimento passa por `carteiraLanca`), `loja-ui.js`; arte por `ferramentas/arte-loja.py` |
| Pagamentos (só ensaio, sem cobrança real) | `lab/pagamentos.cjs`; pacote só entra por `lojaEntregaPacote`, chamada pelo servidor |
| Aparências em cena e prévias | `visuais.js` (marcha, chegada, luz, portão, monumento, estandarte, título, fundo); escolhas em `perfil.visual` |
| Falas e pensamentos dos moradores | `vozes.js` (bancos por ofício), `vozes-ui.js` (balões, ritmo, memória); contagem em `vozes-test.cjs` |
| Caçadas, chefes, invasão, contratos | `cacadas.ts` (regras em `RULES.cacadas`; nível por perto em `RULES.cacadas.local`; `cacaDestino`: leves, feridos e mortos), luta em `cacada-arte.js`, telas em `cacada-ui.js`, `relevo.ts` gerado por `ferramentas/relevo.cjs` (onde criatura cabe) |
| Requisitos do castelo | `RULES.castelo.requisitos` → `castleNeeds` (`economy.ts`), `requisitos-ui.js` |
| Agenda de obras (melhorias pagas que começam sozinhas) | `agenda.ts` (regras em `RULES.obras`), cartão e lista em `operations-ui.js` |
| Troca e caravana do Mercado | `structures.ts` (`trocaPlano`, regras em `RULES.mercado`), `structures-ui.js` |
| Simulador de jogador casual, ativo e intensivo (1 a 180 dias) | `ferramentas/progressao.js` |
| Conselhos de Sir Aldric | `conselheiro.ts` (o que dizer e quando: fases, acontecimentos, histórico, `conselhosPendentes`, `CONSELHO_RITMO`), ícone com contador e central em `story-ui.js`; pálpebra em `ferramentas/arte-piscar.py` |
| Sons | `sons.js` (mesa, prioridade, distância, laços e cenas), `sons-dados.js` (gerado), `assets/sons/montar.py` + `catalogo.json` (licença de cada arquivo) |
| Mapa do reino | `region.js`, `realm-render.js`, `frontier-ui.js`; paisagem por setor lida por `setores.js` (dados gerados por `geography-plan.cjs`, `roads-plan.cjs`) |
| Acampamentos e fortes: distância mínima | `RULES.reino.acampamentos`, `acampamentoSobra`/`forteSobra` em `catalog.ts`; `fortesSepara` em `war.ts` |
| Profundidade no mapa (quem passa por trás some) | `mapaSolido`, `mapaPisa`, `mapaAtras` em `realm-render.js` |
| Dimensões do reino, dez províncias, sedes e marcos | `RULES.reino`; `provincias.ts` (regras), `provincias-ui.js`; geração do terreno em `ferramentas/provincias.cjs` |
| Motor de animação (criaturas, tropas, efeitos) | `animacao.js` (`animaNivel`, `ANIMA_NIVEIS`), folhas de `assets/{criaturas,unidades,efeitos,covis}` |
| Marchas, carroças, coleta e desfecho no mapa | `tropas-mapa.js` (sempre em linha reta; nunca desviar), peso em `RULES.rota` |
| Castelos vivos, cerco, incêndio e reparo | `castelo-vida.js`; marcas em `war.ts` (`marcaCerco`, `cercoGrau`), regras em `RULES.cerco` |
| Brilho de VIP, molduras e poder | `prestigio.js`, `movimento.css` |
| Abertura de painéis, nuvens, prêmios, desfile | `movimento.js`, `movimento.css` |
| Servidor do reino online | `servidor/`: `principal.cjs` (rotas e WebSocket), `mundo.cjs` (relógio, fila, gravação), `identidade.cjs` (tokens do Supabase), `visao.cjs` (o que cada conta recebe), `banco.cjs`, `convivio.cjs`; `config.cjs` só lê variáveis de ambiente |
| Banco do reino online | `supabase/migrations` (só acrescentar arquivo novo; nunca editar um já enviado), esquema `jogo` fechado ao aplicativo |
| Entrar e sair de um reino em andamento | `ingresso.ts` (`ingressa`, `desocupa`) |
| Castelos de IA do reino online | `castelos-ia.ts` (`iaOrdem`, `iaAposenta`; `b.ia` marca, `b.fora` tira do mapa, `noMapa(b)` filtra), limite em `RULES.reino.castelosIa`; `mundo.castelosIa`, `/admin/central/castelos`, telas `ceIa*` em `central-ui.js` |
| Conta e ligação com o reino no aparelho | `online.js` (sessão PKCE, `OnlineGateway`; recarregar só por `jogoReabrir()`, nunca `location.reload()`), `entrada-ui.js`, `entrada.css`; ponte e cofre em `android/Main.java` |
| Hospedagem no Render Free | `infra/render-montar.sh`, `gerenciado` em `servidor/config.cjs` e `principal.cjs`; `servidor/testes/render-test.cjs` |
| Instalação, HTTPS, vigia, cópias | `infra/`, `servidor/{conferir,copia,senha}.cjs`; guia em `docs/SERVIDOR_ONLINE.md` |
| Perfil social e chat | `social.ts` (regras em `RULES.social`), `chat-ui.js`, `perfil-ui.js`, `social.css`, `servidor/social.cjs` |
| Relatos, convite, contador, avisos e advertência no jogo | `feedback-ui.js`, `central.css`; limites, categorias, estados e chaves remotas em `relatos.ts` (`RELATO`, `AJUSTES`) |
| Cena parada sob tela opaca | `cenaPausa`/`cenaEspera` em `art.js`: todo laço de desenho novo consulta `cenaEspera(f)` no começo |
| Central Administrativa (só papel de administrador) | `central-ui.js` (tela própria `#central`, fora do `aside`; blocos por `ceBlocos`), `central.css`; servidor em `servidor/central.cjs` (`/admin/central/*`); tabelas em `20261229120000_central.sql`; provas `central-test.cjs`, `central-telas-test.cjs`, `central-cena-test.cjs`; medida em `central-desempenho.cjs` |
| Falhas técnicas do aplicativo | `diagnostico.js` (só no reino online, limpa por `falhaLimpar`); recusa de regra nunca vira falha |
| Telas | `ui.js`, `menu-ui.js`, `*-ui.js`, `interface.css` (variáveis e componentes em comum), `menu.css`, `fontes.css`; confirmação sempre por `perguntar`/`pedirCmd`, nunca `confirm()` |
| Perfil, heráldica, estilos, privacidade | `perfil.ts` (catálogo e regras), `perfil-ui.js`, `registro-ui.js`, `heraldica.js` (cache de brasões), `ferramentas/arte-identidade.py` → `assets/identidade` |
| Abertura, tutorial por objetivos, capítulos | `story.ts` (textos e regras; `storyLicao`/`storyGuia` conduzem só até o castelo `STORY_GUIA_ATE` = 4; depois, objetivos opcionais por `storyObjetivo`; prova em `tutorial-test.js`; narrador único: Sir Aldric), `intro.js`, `story-ui.js` |
| Missões, proteção, ajuda, retorno | `jornada.ts` (regras), `jornada-ui.js` (`irPara(destino)` é a navegação única) |
| Medições locais | `telemetria.js` (nada sai do aparelho; nunca nome ou idade) |
| VIP, correio, botão GRÁTIS, efeitos | `inventory.ts` (regras), `vip-ui.js`, `correio-ui.js`, `ancoras-ui.js`, `fx.js` (`premioGrade`: grade única de recompensas; `fxAnunciar`: fila única de anúncios), simulação em `ferramentas/simular-vip.js` |

Tudo é concatenado num escopo só: nome global repetido quebra o jogo. Arquivo novo entra em `compile-core.cjs` **e** `build.sh`
(`build-win.cjs` lê a lista do `build.sh`).

## O que não pode quebrar
1. **Partidas salvas.** Banco `CoroasVale`, `schema` 3 e revisões. Mudou formato ou lote: migração determinística + teste + novo
   save em `ferramentas/fixtures`. Ver `docs/SAVES.md`. Nunca sugerir desinstalar o app: apaga o progresso.
2. **Identidade Android.** Pacote `br.com.valedouro.coroas.v2`, versionCode sempre maior, certificado `048df817…430b`. Trocar de
   certificado impede a atualização do app instalado. Ver `docs/BUILD.md`.
3. **Segredos.** `*.p12`, senha, `service_role`, Client Secret, senha do banco e tokens ficam fora do repositório, que é **público**. Nunca imprimir o conteúdo deles. No cliente só cabe a chave `sb_publishable_`.
4. **Determinismo.** Motor sem `Math.random`, `Date.now`, `window` ou `localStorage` (só `gateway.ts` acessa o ambiente).
5. **Mesma regra para todos.** Jogador, rivais e servidor passam pelas mesmas funções; proteção PvP vale para qualquer atacante.
6. **Arte própria.** Clash of Kings é referência de gênero: não copiar arte, nomes ou tabelas proprietárias. Número sem fonte é
   declarado como estimativa.

## Decisões consolidadas (não reabrir sem pedido)
- A cidade é uma pintura única em 30 ladrilhos (Blender), com camada animada por cima. Não há grade nem muralha de madeira. Névoa, só sobre território fechado.
- 56 lotes fixos em três territórios (`RULES.territorio`): recinto (castelo 1, 18 lotes), Terraços do Carvalho (8, mais 11) e Baixada dos Lagos (10, mais 27). Tudo o que se libera até o castelo 7 cabe no recinto. 11 espaços decorativos sem toque nem bônus.
- Obra excedente de save antigo vira anexo, nunca some.
- Reino de 384×384 com dez províncias do mesmo mundo, sem rio. Dimensão só em `RULES.reino`. Toda marcha é a reta entre origem e destino, em regra e em desenho.
- Combate determinístico, sem sorte. Proteção de iniciante até o castelo 8.
- Desempenho: nada de filtro, sombra com desfoque ou repintura da cidade por quadro; em movimento a camada viva redesenha quadro sim,
  quadro não. Medir com `ferramentas/desempenho.py` antes e depois de mexer no desenho.
- Moeda Real nunca compra tropa, combate, nível, VIP ou sorteio. Cobrança real desligada até haver servidor publicado, provedor oficial e credenciais fora do repositório (`docs/LOJA_REAL.md`).
- Campanha do aparelho, reino de teste e reino oficial são mundos separados: nenhum save local entra no online. O aplicativo nunca escreve no banco; toda ordem passa pelo servidor.
- Google entra sempre pelo navegador do sistema, nunca dentro do WebView. A confirmação de e-mail não se desliga.
- Administração sem senha só no modo local de desenvolvimento (`DEV_TOOLS`, `COROAS_DEV_ADMIN=1`).

## Documentos
Consultar só o do assunto. `docs/CONTINUIDADE.md` (para quem assume o projeto) · `docs/AMBIENTE.md` (agentes, Skills, hooks, GitHub) · `docs/ARQUITETURA.md` · `REGRAS_DO_JOGO.md` · `BALANCEAMENTO.md` · `SAVES.md` · `IDENTIDADE_VISUAL.md` · `ARQUITETURA_MMO.md`
(multiplayer) · `BUILD.md` (build, assinatura, versão) · `SERVIDOR_ONLINE.md` (instalar, cuidar, restaurar) · `TESTES_0.83.0.md` · `LOJA_REAL.md` (moeda, preços, pagamentos) · `CREDITOS.md` (sons e licenças) · `PENDENCIAS.md` · `ARQUIVOS.md` (essenciais e
obsoletos) · `PROGRESSO.md` (diário por versão). `legado/` é a linha 0.32.x arquivada: não ler nem alterar sem motivo.
