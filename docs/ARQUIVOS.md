# Arquivos essenciais e obsoletos
A 0.80.0 exclui os antigos ornamentos de interface do pacote pelo filtro `arte-fora.cjs`. As matrizes de arte permanecem no acervo.

## Essenciais
| Grupo | Arquivos |
|---|---|
| Motor | os `*.ts` listados em `compile-core.cjs` |
| Telas e desenho | `index.html`, `interface.css`, `menu.css`, `fontes.css`, `central.css`, `entrada.css`, `social.css`, `predios.css`, `movimento.css` e os `*.js` escritos à mão listados em `build.sh` |
| Gerados e versionados | `core.js`, `Coroas-de-Ferro.html`, `pacote/arte-*.js`, `plano.ts`, `nevoa-dados.js`, `cidade-fx.js`, `cidade-copas.js`, `arquitetura-geom.js`, `fontes.css`, `sons-dados.js`, `docs/CREDITOS.md`: não editar à mão |
| Build | `build.sh`, `build-win.cjs`, `build-win.ps1`, `pacote.cjs`, `compile-core.cjs`, `pack.cjs`, `ground-pack.cjs`, `geography-plan.cjs`, `roads-plan.cjs`, `arte-fora.cjs`, `android.sh`, `android/{wrapper.zip,repack.py,AndroidManifest.xml,Main.java,res}` |
| Assets do pacote | tudo o que `pack.cjs` e `ground-pack.cjs` leem em `assets/`, incluindo `imagens-fixas` e `cidade/frames` |
| Testes | `*-test.{js,cjs,py}` (exceto os da lista abaixo), `e2e.py`, `inicio-test.py` (início do jogo por toques reais), `polimento-test.py` (agrupamento, indicadores, arraste, saves e interrupção), `cacadas-ui-test.py` (vigor, caçada, chefe e os 40 castelos), `reino-test.py` (mover, coleta e disputa, requisitos, sons, etapas, treino grátis, agenda e troca), `referencias-test.cjs` (nenhuma tela lê número de regra que não existe), `ui-audit.py`, `assets-audit.py`, `ferramentas/`, `lab/` |

## Fontes de arte e som (não entram no jogo; guardar)
- `assets/cidade/nevoa.py` (névoa dos territórios), `assets/cidade/trecho-etapas.py` (refaz só os ladrilhos tocados nas etapas da cidade) e `ferramentas/arte-capitulo.py` (ilustração do capítulo X, a partir de `assets/narrativa/academia-vista.png`), 0.77.0.
- `assets/unidades/*.py` e `assets/criaturas/{rig,esqueletos,montar}.py` geram as folhas de `frames/` (0.68.0); exigem `requirements-arte.txt`. `ferramentas/arte-vip.py` e `ferramentas/icone-chat.py`: emblemas e medalhão do chat. `ferramentas/arte-academia.py` (0.69.0): os 33 emblemas novos da Academia. `assets/covis/fogueiras.py` (0.69.0) tirou a chama solta
- `ferramentas/arte-loja.py` e `assets/loja/modelo.py` (0.71.0): 124 imagens da loja, molduras e busca em `assets/loja/frames`; `ferramentas/arte-busto.py`: assentamento do busto do Rei Fundador.
- `assets/cidade/trecho.py` (0.70.0): refaz só um trecho da pintura da cidade e os ladrilhos tocados; `ferramentas/arte-piscar.py`: pálpebras de Sir Aldric; `ferramentas/medir-lotes.js`: mede se picar treino e cura burla o GRÁTIS.
  da pintura dos acampamentos; já foi aplicado, não rodar de novo sobre as imagens prontas.
- `assets/cacadas/frames` e `assets/castelo/frames` entram no pacote. `ferramentas/arte-cacadas.py` e `ferramentas/icones-cacadas.py` refazem os primeiros a partir do pacote de arte recebido na 0.67.0 (fora do
  repositório); as peças do castelo foram separadas à mão a partir das 40 pinturas e não têm roteiro de refação versionado.
- `assets/sons/{montar.py,catalogo.json,fontes}`: originais com licença conferida e a mistura. `assets/cidade/etapas*.py` e `assets/fortaleza/ruina.py`: etapas da reconstrução.
- `assets/cidade/*.py`, `assets/arquitetura/blender`, `assets/construcao/compor-obras.py` e as pastas `render/`: refazem a cidade.
- `compile-{construcao,coroa,demolicao,evolucao,expansao,fortaleza,inventory,movimento,populacao,valley}.py`, `curate-evolucao.py`,
  `export-evolucao.py`, `roads-texture.py`: recorte das pranchas originais; uso único, só se a prancha mudar.
- `assets/muralhas/folhas`: coleção de muralhas; o jogo usa sete portões dela.
- Fora do Git, por tamanho e por serem regeneráveis: `assets/cidade/render/prof.exr` (61 MB; `cenario.py prof .75`) e `S.npy`
  (12 MB; `mapas.py`).

## Fora do pacote desde a 0.64.0
As pinturas antigas das construções (`era01_` a `era10_`, `royal_`, `imperial_` exceto a capital, `work_`, `demo_` e as avulsas) foram substituídas pelas
peças do catálogo. Continuam em `assets/` e listadas em `arte-fora.cjs`; nenhum código as cita (`assets-audit.py`). Remover do repositório é decisão à parte.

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
