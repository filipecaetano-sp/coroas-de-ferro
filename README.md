# Coroas de Ferro

MMORTS medieval isométrico em um único arquivo HTML, embalado em APK (WebView). O motor (`*.ts`) é o mesmo no aparelho e
no servidor local (`lab/`).

- **Montar:** `bash build.sh` (Windows: `node build-win.cjs`). **Testar:** `bash ferramentas/testar.sh motor`.
- **Assumindo o projeto agora:** `AGENTS.md` e `docs/CONTINUIDADE.md`.
- **Regras de trabalho, comandos e índice dos documentos:** `CLAUDE.md`.
- **APK, assinatura e versão:** `docs/BUILD.md`.

## Cidade
- `assets/cidade/plano.py`: planta (patamares, 48 lotes, 13 espaços decorativos, escadas, ruas). Fonte única: gera `plano.json` e `plano.ts`.
- `assets/cidade/cenario.py` e `cenas.py`: modelam e pintam o cenário na projeção do jogo (Blender: `pip install bpy`).
- `assets/cidade/acabamento.py`: acabamento e recorte em 30 ladrilhos (`frames/`).
- `lotes.ts`: regras dos lotes e conversão dos saves antigos. `ruas.ts`: caminhos. `cidade.js`: desenho, toque e câmera.
- `arte-fora.cjs`: arte que existe em `assets/` mas não vai para o jogo.

Andamento e decisões em `docs/PROGRESSO.md`. Notas de versões antigas em `docs/historico/`.
