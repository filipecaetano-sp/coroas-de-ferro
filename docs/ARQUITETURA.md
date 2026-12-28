# Arquitetura atual (0.75.0)

A distribuição abaixo é o HTML autônomo de `out/`. O HTML da raiz carrega seis catálogos JS locais antes dos sons. `pacote.cjs` recompõe o mesmo objeto na ordem original e verifica sua soma antes da distribuição e do uso no servidor. A divisão no Git facilita a transferência. Ela não implica carregamento sob demanda no WebView.

`legado.ts` centraliza limites, permissões e contratação de obras. A camada de terreno exibida é a própria superfície de cache. Somente a câmera move a imagem por CSS. Movimento, rótulos e seleção mantêm camadas próprias. Na volta à cidade, a inatividade libera as superfícies e as miniaturas do reino. O relógio visual absorve pequenas diferenças entre leituras. O motor continua decidindo a posição e o resultado de cada missão.

```
index.html + menu.css
  script 1: out/textures.js  → sources = {id: webp em base64}; o próprio script se remove da página
  script 2: core.js (motor) → cache.js → geografia → geometria → desenho → telas
APK: android/wrapper.zip (WebView compilado) + HTML em assets/index.html
```

## Motor (`*.ts` → `core.js`)
- `compile-core.cjs` concatena 45 arquivos e remove os tipos (Node 22.13+). Escopo único, sem módulos; a ordem importa.
- Estado: um objeto por partida (jogador na raiz, 12 rivais em `bots`), com `t` como tempo do mundo.
- `simulate(mundo, t)` processa eventos em ordem; ausência longa usa passos maiores (`RULES.mundo.recuperacao`).
- Toda ação passa por `decide(estado, comando, respostaAnterior, privilegiado)`: idempotente por `commandId`, versão esperada e
  gravação só depois de `valid()`.
- `modifiers.ts` soma os bônus; cada fonte é declarada uma vez.
- Regras de identidade e início não conhecem tela: `perfil.ts` (catálogo, validação, `perfilPublico`), `story.ts` (`storySituacao` diz o
  próximo passo a partir do estado) e `jornada.ts` (missões, proteção, `resumoAusencia`, ajuda). Todas passam por `decide()`, então o
  servidor pode usá-las sem mudança. Dado privado fica só em `s.perfil.privado` e nunca sai em `perfilPublico()`.

- **Coleta e disputa** (`coleta.ts`): `coletaPrevia` (antes de enviar), `coletaEstado` (em curso), `disputaPonto` (chegada de ataque ou batedor) e `botPonto` (rivais).
  Tudo é função do estado e do tempo do mundo, resolvido uma vez em `simulate`; as telas (`coleta-ui.js`) só leem.
- **Conselheiro** (`conselheiro.ts`): `conselhosAgora(s)` devolve o que vale dizer agora, com tema, alvo e descanso. `conselhosPendentes(s)` (0.74.0) ordena, tira repetidos e dosa; `story-ui.js` mostra o ícone com contador e a central (`aldricPainel`), sem balão. Desde a 0.70.0: cinco fases do reinado (`REINADO_FASES`), orientações por fase
  no máximo a cada 50 min, conselhos por acontecimento (`conselhoMarco`), histórico dos últimos trinta e a escolha Todos, Só os essenciais ou Nenhum (`CONSELHO_RITMO`).
- **Menus de construção** (`predio-ui.js`, `predios.css`, 0.74.0): um molde só para todos os tipos. `buildingUI(i)` monta cabeçalho, comparação do nível e a parte própria do prédio; `.pd-obra` é a barra fixa no
  rodapé da folha (custo, tempo, requisito que falta, ação principal). Botão da fila, falta de recurso e bloqueio trocam o conteúdo da barra, nunca o lugar. O guia do tutorial rola o alvo para cima dela.
- **Cor da cena** (`tom.cjs`, 0.74.0): o tom de cidade e mapa é aplicado às texturas na montagem (`pack.cjs`), não por filtro CSS. Por isso está certo desde o primeiro quadro e não muda com zoom, troca de tela
  ou retomada. A luz da hora fica em `#luz-mundo` (`luzDoMundo`, `luzDaCena` em `ambience.js`), atrás da interface.
- **Portão** (`portao.js`, `assets/cidade/portao.py`, 0.74.0): folhas pintadas entram na lista de profundidade da cidade. `portaoPede` olha quem se aproxima ou está no vão; abre antes, espera o último e só então
  fecha, com folga para não repicar. A rota do povo vai até a estrada externa (`rebuildRoutes`).
- **Vigor** (`vigor.ts`): `vigorAgora`, `vigorGasta`, `vigorBebe`; o valor nasce de um ponto e um horário, sem relógio correndo.
- **Caçadas** (`cacadas.ts`): `monstroEm`/`monstrosEntre` calculam as criaturas de cada quadro a partir do período; `cacadaPrevia` é a mesma conta usada na chegada; `chefesAtualiza` abre, muda de fase e
  encerra encontros; `invasaoInfo` diz quando há invasão. `relevo.ts` é gerado por `ferramentas/relevo.cjs` e diz onde uma criatura cabe.
- **Províncias** (`provincias.ts`, 0.68.0): `provinciaDe(casa)`, sedes, marcos e modificadores de terreno, sem estado: qualquer aparelho ou servidor responde igual.
- **Academia** (`academia.ts`, 0.69.0): `ACADEMIA` declara cada estudo (árvore, lugar, requisitos, custo, tempo, efeito) e `ESTUDO_EFEITOS` diz em que conta o efeito entra e o seu teto. `academiaErros()` valida tudo; as contas
  de `modifiers.ts`, `military.ts`, `coleta.ts`, `economy.ts` e `war.ts` consultam só o efeito, nunca o número do estudo.
- **Marcha em andamento** (`marcha.ts`, 0.69.0): `marchaPonto`, `marchaTrecho` e `marchaRetirada` dizem onde a tropa está; `marchaDesvia` troca o destino a partir dali. Os botões chamam comandos comuns de `decide()`.
- **Busca** (`busca.ts`, 0.69.0): `buscaReino(w,s,filtros)` lê o que o mapa já mostra, em anéis a partir da cidade; `postoRecomendado` é a mesma conta de combate. A tela guarda filtros e favoritas; nada disso muda a partida.
- **Nível das criaturas** (`cacadas.ts`): `retratoReino` guarda a cada 3 h a força de marcha das cidades; `monstroEm` é função do retrato em que a criatura nasceu, então o nível não muda depois.
- **Dimensões do reino:** só em `RULES.reino`. Para mudar, a ordem das ferramentas está ao lado do número.
- **Setores** (`setores.js`, 0.68.0): paisagem, estradas e enfeites do reino ficam guardados por setor e só são abertos e indexados quando a câmera ou uma consulta chega perto.
- **Rotas** (`route` em `war.ts`): a reta entre dois pontos. Não existe mais busca de caminho.
- **Cerco** (`cercoGrau`, `marcaCerco`, `muroPronto` em `war.ts`): o grau de estrago é função do dano da muralha e do horário da queda.
- **Social** (`social.ts`): canais, acesso, recusas, amizades, bloqueios e denúncias como funções puras, iguais no aparelho e no servidor.
- **Loja** (`loja-catalogo.ts`, `loja.ts`, 0.71.0): catálogo só com dados; `carteiraLanca` é a porta única do livro-razão; `lojaCabe` e `lojaPreco` são as mesmas contas na tela e no comando; `lojaEntregaPacote` e
  `lojaEstornaPacote` só são chamadas pelo servidor. Detalhes em `LOJA_REAL.md`.
- **Aparências** (`perfil.ts`): `VISUAL_CAMPOS` liga cada campo de `perfil.visual` ao grupo do catálogo; `visualDe(b)` responde para qualquer reino.
- **Requisitos do castelo:** tabela em `RULES.castelo.requisitos`, lida só por `castleNeeds` (`economy.ts`); tela em `requisitos-ui.js`.
- **Conclusão grátis:** `freeState` e `freeMotivo` (`catalog.ts`) decidem por fila a partir de `RULES.gratis.filas`.

## Desenho
- **Etapas da cidade (0.65.0):** `ETAPAS_CIDADE` (`cidade.js`) liga o nível do castelo a uma aparência: até 3 fortaleza abandonada, até 7 primeiros reparos, até 10 pedra
  refeita, depois a cidade restaurada (os ladrilhos de sempre). `cityFundo` usa `cidade_e{etapa}_{linha}_{coluna}` quando existe e cai no ladrilho final quando não. A etapa
  também escolhe decoração, fogos, panos, fonte, guardas e rondas. É só desenho: lotes, toque, profundidade e save são os mesmos.
- **Mover construção** (`placement.js`): o gesto começa em `ui.js` (toque longo) e segue em `arrastoIniciar`, `arrastoMover` e `arrastoSoltar`; a gravação continua no comando `relocate`.
- `art.js`: câmera (`CITY_CAMERA`), laço de quadros, cena guardada com folga. `cidade.js`: ladrilhos, lotes, profundidade, chama,
  panos, água, guardas e rondas. `vida.js`: fumaça, brasas, copas, folhas e ofícios. `ambience.js`: população e carroças. `realm-render.js` e
  `region.js`: mapa do reino.
- **Duas camadas (0.64.0):** `#city-layer` guarda a cidade pintada com folga em volta da tela e só é deslocada e ampliada por CSS durante arraste e
  zoom; `paintCity` repinta (com as placas de nível) quando a folga acaba ou o gesto termina. `#scene` traz só o que se mexe, em um a cada dois ou três quadros se o
  aparelho atrasa, e nunca no mesmo quadro da repintura. Parado, `proximoQuadro` só pede ao navegador o quadro que vai desenhar.
- **Qualidade gráfica** (`graphicMode`): alta, média, econômica ou automática; muda resolução, efeitos de `VIDA.niveis` e o limite da cena parada (alta 60, demais 30, movimento reduzido 12 quadros/s).
  Na automática, `townAdapt` baixa a resolução se o arraste atrasa e `vidaRitmo` tira efeitos se a cena parada atrasa.
- **Catálogo** (`catalogo-arte.js`): toda escolha de desenho de construção passa por ele. Tipo novo = uma linha no catálogo e a peça em `ARQ`.
- **Indicadores** (`ancoras-ui.js`): um elemento por obra, ancorado no topo do desenho e movido no mesmo quadro da câmera. O selo GRÁTIS só consulta `freeFinish`.
- **Castelo** (`castelo-arte.js`): cada nível é uma receita de peças (`cast_*`) montada na hora e guardada em memória, no máximo cinco versões grandes e vinte e quatro pequenas. Os 40 desenhos não existem no
  pacote nem são carregados juntos.
- **Criaturas e luta** (`cacada-arte.js`): criaturas paradas entram na pintura do mapa; só as que lutam são desenhadas por quadro. A cena dura 7 s e é função do relatório da luta: não decide nada.
- **Telas de caçada** (`cacada-ui.js`): indicador e painel do vigor, ficha da criatura, lista com filtros, chefes, invasão, bestiário, contratos e troca de troféus.
- **Motor de animação** (`animacao.js`, 0.68.0): `animaDados` traz as folhas de criaturas, unidades, efeitos, covis e panos. Criatura = tira de quadros recortados por ação; unidade = grade de direção × quadro, com âncora no
  pé. `animaNivel()` (0 a 2) sai da qualidade gráfica, do movimento reduzido e do atraso medido; `ANIMA_NIVEIS` limita bichos, tropas e efeitos por quadro. Folhas são decodificadas ao aparecer e largadas depois.
  Desenhos: `cacada-arte.js` (criaturas, luta, covis), `tropas-mapa.js` (colunas e coleta), `castelo-vida.js` (castelos, cerco e fogo), `prestigio.js` (metal, pedra e aura), `movimento.js` (painéis, nuvens, desfile, prêmio).
- **Câmera única (0.69.0):** cada quadro usa uma câmera só, presa ao pixel da tela enquanto a escala é a da pintura (`camAlinhada`); a camada viva acompanha o chão por `camVivaPosa`, com a mesma origem na cidade e no reino.
- **Memória por mundo (0.69.0):** `mundoMemoria` (`cidade.js`) solta, 25 s depois de sair da cidade ou do mapa, o que só aquele lado usa. As fitas das estradas juntam trechos retos (`roadCorda`).
- **Retrato (0.69.0):** `retratoMoldura` (`heraldica.js`) é o único desenho de foto com moldura: cabeçalho, perfil, chat, amigos e classificações.
- **Gente armada da cidade** (`patio.js`, 0.70.0): pátio militar, comandante, guardas, rondas, carroças, serviço de obra, macas e conversas. Só lê tropa, marchas, obras e feridos; nada decide. `patioConta` transforma soldados na
  cidade em figuras (faixas 4–8, 9–16, 17–28, 29–40 e até 58) e `patioFiguras` reparte por arma. Desenha na mesma lista de profundidade dos moradores (`gentePinta`), pelo contato dos pés.
- **Profundidade no mapa** (`realm-render.js`, 0.70.0): a pintura do mapa anota a base de tudo que é sólido (`mapaSolido`). `mapaPisa`/`mapaFolgas` calculam uma vez, por pintura, onde criatura e guarda podem andar; `mapaAtras` recorta
  quem passa por trás, com teto de recortes por quadro (`ANIMA_NIVEIS.recortes`). Marchas continuam na reta: só o desenho é coberto.
- **Passo das tropas** (`tropas-mapa.js`): a cadência sai da velocidade no chão e da passada medida de cada folha (`tropaRitmo`); a cavalaria vai a passo até 54 px/s e galopa acima (`tropaAndar`). A cor do reino é aplicada só na tira do rumo que aparece (`tropaTira`, teto de 28 MB) e a folha é decodificada fora do quadro (`animaFolha`).
- **Som** (`sons.js`, 0.70.0): um barramento por canal e um compressor no fim; vozes com peso e teto (12, ou 7 em qualidade baixa); `somLugar` dá volume e lado pela câmera; `ambienteTick` cuida dos laços e `ambienteCena` sorteia cenas
  sem repetir as últimas; `somReceber` junta resgates do mesmo instante. Som aberto tem teto de 14 MB; em segundo plano o relógio de áudio para.
- **Aparências em cena** (`visuais.js`, 0.71.0): rastro de marcha, chegada, luz da cidade, portão, monumento da praça e estandarte vivo. `visualVe(b)` devolve a prévia em curso ou a escolha gravada; `visualAtivo()` mantém o
  mapa desenhando enquanto há prévia ou chegada.
- **Vozes** (`vozes.js`, `vozes-ui.js`, 0.71.0): bancos de frases por ofício, com lacunas; `vozes-ui.js` escolhe quem fala entre as figuras já desenhadas, guarda as últimas falas e pinta os balões na camada viva.
- **Mapa em camadas:** cena parada em cache → marcas da natureza → retas das marchas → castelos → criaturas → colunas. As retas nunca desviam; quem está na frente cobre.
- **Unidades e criaturas:** `assets/unidades/*.py` (Blender) e `assets/criaturas/montar.py` (esqueleto sobre a pintura original) refazem as folhas.
- Profundidade: `cidade_prof` (exportada do Blender) + silhueta das obras escondem pessoas e efeitos ponto a ponto.
- `heraldica.js`: tinge símbolo, escudo e estandarte uma vez por combinação e guarda a tela pronta; o quadro só copia a imagem.
  `panosDaCidade()` refaz a folha de panos apenas quando o brasão muda.
- Arte é decodificada sob demanda; na economia de energia as animações param.

## Áudio
- `assets/sons/montar.py` mistura as fontes e grava `sons-dados.js` (43 sons em Opus, cerca de 760 KB) e `CREDITOS.md`. `sons.js` toca: `tocar(id)`, `somOrdem` (som de cada comando aceito),
  ambiente em laço (vento, água, fogo, chuva, aves e feira conforme a câmera, a hora e o tempo) e volumes (`fx`, `amb`, `music`, `mudo` em `localStorage`). Nada soa antes do primeiro toque.

## Telas do início
- `story-ui.js` lê `storySituacao`, acha o alvo na tela (`alvoNaTela`) e desenha o cartão; não guarda progresso próprio.
- `irPara(destino)` (`jornada-ui.js`) é a única navegação usada por guia, missões, filas, ajuda e retorno.
- Toda recompensa é desenhada por `premioGrade` (`fx.js`); toda sobreposição usa a classe `.sobretela`.
- Anúncios de progresso: `fxMudanca` compara o estado anterior com o novo e `fxAnunciar` mostra um por vez, sem capturar toque; esperam se há painel aberto.
- Confirmações usam `perguntar` ou `pedirCmd`; o `confirm()` do sistema ficou só na área do desenvolvedor.
- Sistema visual: variáveis no fim de `menu.css` (cores, raios, tempos, sombras) e três fontes próprias do pacote em `fontes.css` (SIL OFL).
- `telemetria.js`: contadores em `localStorage.coroasMetricas`, sem envio; consulta em Ajustes.

## Persistência
`gateway.ts` (IndexedDB) implementa a interface `GameGateway`; um adaptador remoto pode substituí-lo sem tocar nas telas.
Formato e migrações em `SAVES.md`. `entities.ts` divide a partida em entidades, sem perdas, para o servidor.

## Servidor local
`lab/server.cjs`: HTTP + SQLite (`node:sqlite`), só em `127.0.0.1`, mesmo `core.js`. Detalhes e limites em `ARQUITETURA_MMO.md`.

## Cadeia da arte da cidade
`cenario.py prof .75` → `cenario.py decor 2 36` → `cenario.py 1.5 28` (25–30 min) → `panos.py` → `mapas.py` → `acabamento.py` →
`efeitos.py` → `plano.py`, todos em `assets/cidade/`. Precisa de `requirements-arte.txt` e de um build anterior (`out/textures`).
Só é necessária para mudar a cidade: o resultado (`frames/`, `plano.ts`, `cidade-fx.js`) está versionado.
Construções: `assets/arquitetura/blender/{produtivos,principais,canteiro,interface}.py` desenham as peças, `emissores.py` marca chaminés e fogos, e
`acabamento.py` recorta e gera `arquitetura-geom.js`. Luz e copas: `assets/cidade/luz.py` (depois de `acabamento.py` da cidade).
Etapas da cidade: `cenario.py` com `etapas.py` (estado 0, 1 e 2; cerca de 20 min cada) → `etapas-ladrilhos.py`; salão entre ruínas em `assets/fortaleza/ruina.py`.
Etapas de obra: `assets/arquitetura/blender/obras.py` + `assets/arquitetura/acabamento.py` e `assets/construcao/compor-obras.py`.
