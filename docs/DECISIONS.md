# Decisões Técnicas e de Produto — Coroas de Ferro

Registro objetivo de decisões permanentes para evitar retrabalho entre sessões.

## D-001 — Perímetro fixo e vale 104×104 (v0.32.0)
- `cityOutline` (22 vértices) e `gateCorner` permanecem nas mesmas coordenadas do nível 1 ao 40.
- As 15 expansões (níveis 12–40 pares) recuam apenas a névoa interna e liberam células de `cityBuildMask`/`cityWalkMask`.

## D-002 — Câmera baseada em `fortressBounds()`
- O zoom mínimo da cidade (`townMinZoom()`) e o clamp de pan passam a derivar dos limites reais de `curtainPoints` (com margem externa fixa), substituindo o piso rígido `.3` e os limites amplos `terrainW/2, terrainH/2`.
- Chamadas de `hud()` foram removidas de `zoom()` na cidade para evitar recomputação de DOM durante pinça/arraste contínuo.
- Pinça mobile limita o fator por evento em `[0.75, 1.35]` com distância mínima de `12 px` para evitar saltos ao tocar/soltar o segundo dedo.

## D-003 — Muralhas mais imponentes sem alterar colisões
- Ampliação puramente visual (largura, sobreposição, altura e sombra de contato) em `fortressParts()` e `drawFortressLayer()`. A geometria lógica e os lotes de construção permanecem inalterados.

## D-004 — Otimização conservadora da névoa interna
- Mantém o mesmo visual orgânico via composição `destination-out` restrita ao polígono interno `curtainPoints`, reduzindo a resolução da camada auxiliar (`0.58` normal / `0.42` eco), cadência de deriva (~7 Hz) e passos de transição alfa (18 → 10 anéis).

## D-005 — Estradas medievais orgânicas em cache estático
- `scenicTracks()` continua sendo renderizado apenas dentro de `townStatic()` -> `baseMap`, portanto o custo por quadro durante movimentação/animação é nulo.
- Curvas quadráticas e variações determinísticas (baseadas em `terrainHash`) quebram o aspecto reto/vetorial sem alterar as rotas lógicas (`villageRoutes`, `villagePromenades`) nem pontes (`cityBridges`).

## D-006 — Progresso de obras e aceleração rápida
- Barras de obra no mapa usam altura de 6px com borda escura, fase condicional (`z >= 0.55`) e alvo de toque independente (`⚡`) abrindo diretamente `bag(job.id)` (que já filtra aceleradores compatíveis).

## D-007 — Animação realista de carrinho e carroça
- Carrinho de mão no canteiro ganha pausa breve nas extremidades (evita giro deslizando), progresso de movimento com aceleração/desaceleração suave e balanço vertical vinculado à distância efetivamente percorrida.
- Carroças de rota perdem a rotação pendular artificial, mantendo apenas micro-amortecimento vertical e sombra aterrada.

## D-008 — Centralização dos tempos iniciais em `ECONOMY`
- `pioneerBuildBase`, `pioneerCastleSec` e `pioneerBuildGrowth` foram movidos para `ECONOMY` (`catalog.ts`) e lidos por `pioneerPlan()` (`domain.ts`), garantindo que o nível 1 leve segundos (15–90 s) e escale suavemente até o nível 10 sem alterar `advancedPlan` (níveis 11–40), custos, requisitos ou saves.
- A fórmula de níveis 2–10 na campanha pioneira deve ser validada com `pioneer-test.js` assim que o terminal estiver disponível.

## D-009 — Build nativo Windows (`build-win.cjs` + `build-win.ps1`)
- No Windows, `convert` aponta para `C:\Windows\System32\convert.exe` (NTFS), causando falha em `pack.cjs` e `geography-plan.cjs` quando o ImageMagick não está antes no `PATH`.
- `build-win.cjs` preserva `build.sh`/`android.sh`, compila `core.js`, reaproveita ou extrai `out/textures.js` (mín. 600 WebPs) e `out/geography.js` de `Coroas-de-Ferro.html` (usando `--pack` apenas quando quiser regerar atlas com ImageMagick), remonta o HTML com replacer funcional (`() => ...`, seguro contra `$` em strings JS) e executa os testes de domínio via stdin do Node.js.
- `build-win.ps1` audita arquivos sensíveis via `git ls-files`, executa o build/testes, empacota o APK somente com keystore original (`$env:KEY` e `$env:KEY_PASSWORD_FILE`, sem criar chave nova) e suporta `-Push` seguro sem `force push`.
## D-010 — Ajuste de produção pioneira e testes multiplataforma (v0.32.1)
- `ECONOMY.pioneerRates` centralizado em `[340, 400, 270, 200]` (`catalog.ts` / `domain.ts`), reduzindo a progressão inicial do Castelo 5 de `57,04 h` para `20,41 h` (Castelo 2 em `0,55 h`, 3 em `3,38 h`, 4 em `9,42 h`) sem alterar a economia clássica (`[720, 900, 540, 360]`) nem `advancedPlan` (nv. 11–40).
- `valley-domain-test.cjs` e `crown-layout-test.cjs` usam Python `zipfile` (com fallback para `unzip`) para rodar nativamente no Windows; `crown-layout-test.cjs` constrói o save legado 26×26 via `legacyGround` quando não recebe um APK v0.29 externo.
- `economy-ui-test.cjs` recebeu os stubs `architectureName`/`architectureRange` que faltavam no mock (funções já existentes em `sprites.js`).

## D-011 — Entrega permanente de APKs em `Downloads\Coroas de Ferro`
- `build-win.ps1` automatiza: geração temporária em `out/Coroas-de-Ferro-v<versão>.apk`, validação criptográfica v2 via `android/repack.py verify` (removendo o temporário e abortando se inválido), arquivamento de versões anteriores na subpasta `Histórico` (com sufixo de timestamp em caso de conflito de nome) e movimentação do APK mais recente para `%USERPROFILE%\Downloads\Coroas de Ferro\Coroas-de-Ferro-v<versão>.apk`.
- Também publica uma cópia fixa validada em `%OneDrive%\Coroas de Ferro\Coroas-de-Ferro-Latest.apk` (substituindo a anterior) para download direto pelo app OneDrive no Android, mantendo o histórico local e sem jamais sincronizar chaves ou senhas nessa pasta.
- Regras permanentes registradas em `AGENTS.md`: entregar apenas o APK (nome versionado) e resposta final enxuta, mantendo o HTML/artefatos internos fora de links de download salvo solicitação explícita.

## D-012 — Nova identidade de assinatura permanente local (`v0.32.1`)
- Mediante autorização explícita do proprietário em 21/12/2026, foi gerada uma nova chave PKCS12 RSA-3072 permanente em `%LOCALAPPDATA%\Coroas-de-Ferro-Signing\` (fora do Git e do OneDrive), com fingerprint público SHA-256 `048df8173fb96d08755f9a04212b0bffb1778ea2d8c77cfd9a69e072e04a430b`.
- `build-win.ps1` reutiliza essa mesma chave automaticamente em todas as próximas versões (mantendo `br.com.valedouro.coroas.v2` e nunca criando nova chave silenciosamente). Para instalar a `v0.32.1` sobre uma instalação antiga assinada com a chave anterior, é necessário desinstalar a versão antiga uma única vez.

## D-013 — Ambiente remoto nativo e repositório fora do OneDrive (21/12/2026)
- Após desativar o backup de pastas pessoais no cliente oficial do OneDrive, o repositório oficial passou a residir em `C:\Users\Filipe Windows 11\Documents\GitHub\coroas-de-ferro` (fora da nuvem, evitando sincronizar `.git` e `node_modules`). A pasta antiga `OneDrive\Documentos\GitHub\coroas-de-ferro` ficou vazia e não é mais utilizada.
- O cliente `OneDrive.exe` (`Account=Personal`, `C:\Users\Filipe Windows 11\OneDrive`) sincroniza apenas `Coroas de Ferro\Coroas-de-Ferro-Latest.apk`.
- Remote `origin` fixado em `https://filipecaetano-sp@github.com/filipecaetano-sp/coroas-de-ferro.git` para autenticar sempre na conta correta sem intervenção manual.
- Energia do Windows validada em `Desempenho Máximo` com `STANDBYIDLE=0` e `HIBERNATEIDLE=0`.

## D-014 — Reformulação visual da fortaleza e câmera portrait (`v0.32.2`)
- `townMinZoom()` agora usa `Math.max(byWidth, byHeight)` baseado em `fortressBounds()` para eliminar o zoom out excessivo em portrait Android (mantendo a fortaleza ocupando a largura útil com margens `160`/`140`).
- Muralhas, torres e portão ampliados (`w*1.44`/`stretch 1.65+`, torres `132+`/`1.32+`, portão `245+`/`1.28`) com fundação de talude em 3 camadas; sombra projetada desenhada apenas no passe `interactive=true` para não vazar sobre a névoa.
- `drawDistrictBoundary()` traça o limite orgânico da expansão atual (`14%–16%`) e do próximo anel (`11%`) dentro de `curtainPoints`.
- Árvores internas ampliadas ~35% (`118 + h%92`) com variação sub-célula e sombra de copa aterrada.
- `scenicTracks()` reformulado com `smoothOrganicRoad()` (Chaikin suave) + `roadRibbonPolygon()` (largura variável orgânica) preenchido com textura real `realm_earth` (e `plaza_cobble` nv. 3+), marcas duplas de roda, clareiras de junção e pedrinhas/solo gasto nas margens, sem duplicar rotas.

## D-015 — Encaixe estrutural muralha/torre, 15 delimitações e névoa sem anéis (`v0.32.3`)
- Faixas geométricas de base (`lineWidth` 64/42/22 em `clearing()`) removidas; integração natural via sombra de contato macia e pedras musgosas em `drawFortressLayer()` (apenas no passe `interactive=true`).
- `fortressParts()` agora posiciona torres deduplicadas por canto/vão primeiro e recorta cada pano de muralha pelas extremidades (`towerInset`/`gateGap`), com `sortY` dando prioridade visual às torres nas junções (`towerW=112+tier*2.2+(lv-1)*0.2`, `wall stretch=1.72+(lv-1)*0.01`).
- `drawDistrictBoundary()` corrigido para executar **também** em cache hit de `wardFogCanvas` e desenhar linhas topográficas contínuas ultra-discretas de **todas** as expansões bloqueadas (`d = current .. 14`).
- `drawDistrictFog()` substitui os 10 polígonos concêntricos `destination-out` por um único passe `g.filter = 'blur(...)'` sobre nuvens `fog_1..6` mais densas e véu translúcido `#b8c5be38`.
- `dirtRoadPattern()` cria um padrão terroso medieval em cache (terra compactada + manchas úmidas + micro-pedrinhas) com transição grama→terra esfumada em 3 passes, marcas duplas de roda com realce lateral e filtro contra pontas soltas de `villagePromenades`.
