# Arquitetura atual (0.63.0)

```
index.html + menu.css
  script 1: out/textures.js  → sources = {id: webp em base64}; o próprio script se remove da página
  script 2: core.js (motor) → cache.js → geografia → geometria → desenho → telas
APK: android/wrapper.zip (WebView compilado) + HTML em assets/index.html
```

## Motor (`*.ts` → `core.js`)
- `compile-core.cjs` concatena 32 arquivos e remove os tipos (Node 22.13+). Escopo único, sem módulos; a ordem importa.
- Estado: um objeto por partida (jogador na raiz, 12 rivais em `bots`), com `t` como tempo do mundo.
- `simulate(mundo, t)` processa eventos em ordem; ausência longa usa passos maiores (`RULES.mundo.recuperacao`).
- Toda ação passa por `decide(estado, comando, respostaAnterior, privilegiado)`: idempotente por `commandId`, versão esperada e
  gravação só depois de `valid()`.
- `modifiers.ts` soma os bônus; cada fonte é declarada uma vez.
- Regras de identidade e início não conhecem tela: `perfil.ts` (catálogo, validação, `perfilPublico`), `story.ts` (`storySituacao` diz o
  próximo passo a partir do estado) e `jornada.ts` (missões, proteção, `resumoAusencia`, ajuda). Todas passam por `decide()`, então o
  servidor pode usá-las sem mudança. Dado privado fica só em `s.perfil.privado` e nunca sai em `perfilPublico()`.

## Desenho
- `art.js`: câmera (`CITY_CAMERA`), laço de quadros, cena guardada com folga. `cidade.js`: ladrilhos, lotes, profundidade, chama,
  panos, água, guardas e rondas. `ambience.js`: população e carroças. `realm-render.js` e `region.js`: mapa do reino.
- Profundidade: `cidade_prof` (exportada do Blender) + silhueta das obras escondem pessoas e efeitos ponto a ponto.
- `heraldica.js`: tinge símbolo, escudo e estandarte uma vez por combinação e guarda a tela pronta; o quadro só copia a imagem.
  `panosDaCidade()` refaz a folha de panos apenas quando o brasão muda.
- Arte é decodificada sob demanda; na economia de energia as animações param.

## Telas do início
- `story-ui.js` lê `storySituacao`, acha o alvo na tela (`alvoNaTela`) e desenha o cartão; não guarda progresso próprio.
- `irPara(destino)` (`jornada-ui.js`) é a única navegação usada por guia, missões, filas, ajuda e retorno.
- Toda recompensa é desenhada por `premioGrade` (`fx.js`); toda sobreposição usa a classe `.sobretela`.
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
Etapas de obra: `assets/arquitetura/blender/obras.py` + `assets/arquitetura/acabamento.py` e `assets/construcao/compor-obras.py`.
