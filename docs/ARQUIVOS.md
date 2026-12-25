# Arquivos essenciais e obsoletos
Nada foi excluído. "Obsoleto" é indicação para uma limpeza futura, com aprovação.

## Essenciais
| Grupo | Arquivos |
|---|---|
| Motor | os 32 `*.ts` listados em `compile-core.cjs` |
| Telas e desenho | `index.html`, `menu.css` e os 30 `*.js` escritos à mão listados em `build.sh` |
| Gerados e versionados | `core.js`, `Coroas-de-Ferro.html`, `plano.ts`, `cidade-fx.js`, `arquitetura-geom.js`: não editar à mão |
| Build | `build.sh`, `build-win.cjs`, `build-win.ps1`, `compile-core.cjs`, `pack.cjs`, `ground-pack.cjs`, `geography-plan.cjs`, `roads-plan.cjs`, `arte-fora.cjs`, `android.sh`, `android/{wrapper.zip,repack.py,AndroidManifest.xml,Main.java,res}` |
| Assets do pacote | tudo o que `pack.cjs` e `ground-pack.cjs` leem em `assets/`, incluindo `imagens-fixas` e `cidade/frames` |
| Testes | `*-test.{js,cjs,py}` (exceto os da lista abaixo), `e2e.py`, `inicio-test.py` (início do jogo por toques reais), `ui-audit.py`, `assets-audit.py`, `ferramentas/`, `lab/` |

## Fontes de arte (não entram no jogo; guardar)
- `assets/cidade/*.py`, `assets/arquitetura/blender`, `assets/construcao/compor-obras.py` e as pastas `render/`: refazem a cidade.
- `compile-{construcao,coroa,demolicao,evolucao,expansao,fortaleza,inventory,movimento,populacao,valley}.py`, `curate-evolucao.py`,
  `export-evolucao.py`, `roads-texture.py`: recorte das pranchas originais; uso único, só se a prancha mudar.
- `assets/muralhas/folhas`: coleção de muralhas; o jogo usa sete portões dela.
- Fora do Git, por tamanho e por serem regeneráveis: `assets/cidade/render/prof.exr` (61 MB; `cenario.py prof .75`) e `S.npy`
  (12 MB; `mapas.py`).

## Obsoletos
| Arquivos | Motivo |
|---|---|
| `test.js`, `check.py`, `menu-test.py`, `pioneer.py`, `play.py`, `regional.py`, `events.py`, `stress.py`, `inventory-browser.py` | testes de telas e regras antigas; falham e estão fora da suíte |
| `terrain-render.cjs` | desenha o terreno antigo; não executa mais |
| `royal-browser.cjs`, `benchmark-browser.cjs`, `frontier.py` | capturas e medições antigas, fora da suíte (os dois primeiros não foram validados); use `ferramentas/desempenho.py` |
| `android/repack_v3.py` | variante com outro pacote (`…v3`); não usar: instalaria um segundo app |
| `Construcoes-0.32.0.png`, `Demolicoes-0.32.0.png`, `DuasContas.png`, `Mapa-Cache-025.png` | capturas geradas por testes |
| `assets/terreno/01-Pradaria-Verde.png`, `02-Campo-Seco.png`, `assets/geografia/03-Grama.png` | sem referência no código (verificação estática) |
| `docs/MATRIZ.md`, `docs/COBERTURA.md`, `docs/historico/` | retratos de versões passadas |
| `legado/0.32/` (205 arquivos) | só existiam na linha 0.32.x do repositório: capturas, vídeos, `grid.ts` e testes da grade antiga, documentos e um APK. Movidos com `git mv`, histórico preservado |
