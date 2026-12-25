# Arquitetura atual (0.60.0)

```
index.html + menu.css
  script 1: out/textures.js  → sources = {id: webp em base64}; o próprio script se remove da página
  script 2: core.js (motor) → cache.js → geografia → geometria → desenho → telas
APK: android/wrapper.zip (WebView compilado) + HTML em assets/index.html
```

## Motor (`*.ts` → `core.js`)
- `compile-core.cjs` concatena 29 arquivos e remove os tipos (Node 22.13+). Escopo único, sem módulos; a ordem importa.
- Estado: um objeto por partida (jogador na raiz, 12 rivais em `bots`), com `t` como tempo do mundo.
- `simulate(mundo, t)` processa eventos em ordem; ausência longa usa passos maiores (`RULES.mundo.recuperacao`).
- Toda ação passa por `decide(estado, comando, respostaAnterior, privilegiado)`: idempotente por `commandId`, versão esperada e
  gravação só depois de `valid()`.
- `modifiers.ts` soma os bônus; cada fonte é declarada uma vez.

## Desenho
- `art.js`: câmera (`CITY_CAMERA`), laço de quadros, cena guardada com folga. `cidade.js`: ladrilhos, lotes, profundidade, chama,
  panos, água, guardas e rondas. `ambience.js`: população e carroças. `realm-render.js` e `region.js`: mapa do reino.
- Profundidade: `cidade_prof` (exportada do Blender) + silhueta das obras escondem pessoas e efeitos ponto a ponto.
- Arte é decodificada sob demanda; na economia de energia as animações param.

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
