# Estado do Projeto — Coroas de Ferro

Atualizado em: 21/12/2026 · Versão atual: `0.32.1` (`versionCode="34"`, branch `main`, base anterior `0.32.0` / commit `6334f554`).

## Visão geral
Jogo de estratégia medieval offline inspirado em Clash of Kings, focado em Android (`br.com.valedouro.coroas.v2`), desktop e navegador. Contém arquitetura experimental HTTP/SQLite em `lab/` para evolução multiplayer futura.

## Arquitetura e arquivos principais
- `build.sh`: compila o núcleo TS (`compile-core.cjs` ou `tsc`), planeja geografia/estradas, empacota texturas (`pack.cjs`) e gera `Coroas-de-Ferro.html`.
- `compile-core.cjs`: transpila os 12 módulos TypeScript para `core.js` via `node:module` (`stripTypeScriptTypes`).
- `catalog.ts`: constantes globais, `ECONOMY`, nomes, custos base, requisitos, unidades, mapa 512×512, capital imperial e rivais.
- `grid.ts`: vale fortificado 104×104 (`cityOutline` irregular com 22 vértices, `gateCorner` fixo), 15 expansões pares (níveis 12–40), rio sinuoso, lago, pontes (`cityBridges`), máscaras de construção/caminhada e migração `CITY_LAYOUT_REVISION = 4`.
- `domain.ts`: simulação determinista, filas, combate, economia, `pioneerPlan`, `advancedPlan`, demolição controlada, XP do governante e eventos.
- `inventory.ts`: catálogo de itens (recursos, aceleradores, escudos, reparo, cura, XP, equipamentos, recrutamento e baús) e validações atômicas contra consumo duplicado/negativo.
- `sprites.js`: carregamento assíncrono das 640 texturas WebP, máscaras de toque, seletores arquitetônicos por nível/era e estágios de obra/demolição.
- `art.js`: renderização do mapa da cidade (`townStatic`, muralhas, torres, portão, névoa interna `drawDistrictFog`, barras de progresso), câmera (`fortressBounds`, `townMinZoom`, `clampTownCamera`) e mapa do reino.
- `ambience.js`: rotas de pedestres/carroças, estradas orgânicas (`scenicTracks`), decoração natural, clima, luz, fumaça e animações de trabalhadores/construção (`animateConstruction`).
- `ui.js`: HUD, menus, câmera/gestos mobile (pinça, arraste, zoom), polling de estado e notificações (incluindo alertas do Farol).
- `inventory-ui.js`: interface do inventário, filtro de aceleradores por fila, quantidade validada e uso seguro.
- `android.sh`: empacotamento/assinatura APK (exige keystore e senha privadas externas).

## Estado da v0.32.0 + refinamentos desta continuidade
- Vale fortificado 104×104 com 1.051 células edificáveis iniciais e 5.786 no nível 40.
- 16 tipos funcionais de construção; Farol com 12 artes e 14 marcos de inteligência militar (níveis 1–40).
- 640 texturas WebP (24 adicionadas na 0.32.0: 12 Faróis, 4 bosques, 3 rochas/colinas, 1 lago, 2 pontes, 1 cascata e 1 margem de riacho).
- **Refinamentos aplicados nesta etapa** (ver `docs/DECISIONS.md`):
  - Câmera da fortaleza com `townMinZoom()` baseado em `fortressBounds()`, limites de pan proporcionais às muralhas, transições suaves e pinça mobile estabilizada.
  - Muralhas, torres e portão visualmente mais imponentes com sombra de contato aterrada (sem alterar coordenadas/colisões).
  - Névoa interna otimizada (escala de composição menor, atualização ~7 Hz e 10 anéis de transição alfa mantendo bordas orgânicas e exterior 100% visível).
  - Estradas medievais orgânicas em `scenicTracks()` (curvas suavizadas, variações determinísticas de largura/tonalidade, marcas de passagem e pedras nas margens, em cache estático).
  - Barras de progresso de obra aprimoradas com fase (quando `z >= 0.55`) e botão rápido de aceleração (`⚡`) direto para `bag(job.id)`.
  - Animação de carrinho de mão com pausa nas extremidades, cadência sincronizada à distância percorrida, sombra aterrada e remoção de rotação pendular nas carroças.
  - Tempos de construção iniciais (`pioneerBuildBase`, `pioneerCastleSec`, `pioneerBuildGrowth`) centralizados em `ECONOMY` (`catalog.ts`) e consumidos por `pioneerPlan()` (`domain.ts`).

## Arquivos de build Windows (sem dependência de bash/cat)
- `build-win.cjs`: compila `core.js` via `compile-core.cjs`, reaproveita `out/textures.js`/`out/geography.js` (ou extrai de `Coroas-de-Ferro.html` para evitar conflito com `convert.exe` do Windows), monta `Coroas-de-Ferro.html` e roda os 5 testes de domínio (`test.js`, `grid-test.js`, `pioneer-test.js`, `war-test.js`, `frontier-test.js`). Use `--pack` apenas se o ImageMagick estiver no `PATH`.
- `build-win.ps1`: wrapper PowerShell que detecta ferramentas (`node`, `python`, `git`, `java`, `ANDROID_HOME`), audita arquivos sensíveis em `git ls-files`, executa `build-win.cjs`, empacota o APK preservando `br.com.valedouro.coroas.v2` via `android/repack.py` (quando `$env:KEY` e `$env:KEY_PASSWORD_FILE` existem) e faz commit/push (`-Push`).

## Estado de testes e ambiente (21/12/2026)
- **Ferramentas verificadas:** Node.js `v24.19.0`, Python `3.12.10` (`cryptography 51.0.1` instalado), Git, Oracle JDK `25.0.2 LTS` (`javac 25.0.2`), `@napi-rs/canvas` instalado localmente (ignorado pelo `.gitignore`). `magick` e Android SDK completo ausentes, porém `android/wrapper.zip` + `android/repack.py` permitem reempacotar/assinar o APK com a chave original sem SDK.
- **Testes aprovados (29/29):** `test.js`, `grid-test.js`, `pioneer-test.js` (`pioneerRates: [340, 400, 270, 200]` → Castelo 2 em `0,55 h`, 3 em `3,38 h`, 4 em `9,42 h`, 5 em `20,41 h`), `war-test.js`, `frontier-test.js`, `economy-test.js`, `inventory-test.js`, `demolition-test.js`, `imperial-test.js`, `progression-test.js`, `long-progression-test.js`, `parallel-progression-test.js`, `realm-test.js`, `royal-test.js`, `strategy-test.js`, `item-revision-test.js`, `valley-domain-test.cjs`, `fortress-domain-test.cjs`, `camera-test.cjs`, `construction-test.cjs`, `construction-city-test.cjs`, `crowd-behavior-test.cjs`, `crown-layout-test.cjs`, `crown-ui-test.cjs`, `economy-ui-test.cjs`, `progression-ui-test.cjs`, `strategy-ui-test.cjs`, `localization-test.cjs`, `valley-api-test.cjs` + checagem `node --check`.
- **APK:** Identidade permanente PKCS12 configurada em `%LOCALAPPDATA%\Coroas-de-Ferro-Signing` (fora do Git/OneDrive, SHA-256 `048df8173fb96d08755f9a04212b0bffb1778ea2d8c77cfd9a69e072e04a430b`). `build-win.ps1 -BuildApk` gera, valida assinatura v2 e distribui `Coroas-de-Ferro-v0.32.1.apk` em `Downloads\Coroas de Ferro` (com `Histórico`) e `Coroas-de-Ferro-Latest.apk` em `OneDrive\Coroas de Ferro`, preservando `br.com.valedouro.coroas.v2`.
- **Ambiente remoto (21/12/2026):** repositório movido para `C:\Users\Filipe Windows 11\Documents\GitHub\coroas-de-ferro` (fora do OneDrive, histórico Git preservado). `OneDrive.exe` ativo (`Account=Personal`, `C:\Users\Filipe Windows 11\OneDrive`), remote `origin` configurado com `https://filipecaetano-sp@github.com/filipecaetano-sp/coroas-de-ferro.git`, e Windows em `Desempenho Máximo` sem suspensão nem hibernação (`0`).
- Teste em aparelho Android físico (POCO X6 Pro) permanece pendente.
