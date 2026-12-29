# Coroas de Ferro

**0.79.0 · Tutorial curto, cidade viva e castelos de IA · Android 86**

MMORTS medieval isométrico em desenvolvimento. O motor TypeScript serve à campanha individual e ao [servidor local com contas](docs/0.75.0/SERVIDOR.md). O serviço ainda não está publicado. Pagamentos reais permanecem desligados.

No clone, abra `Coroas-de-Ferro.html` com a pasta `pacote/` ao lado. Para distribuir em um só arquivo ou gerar o conteúdo do WebView, rode `node pacote.cjs --unico` e use `out/Coroas-de-Ferro.html`.

[O que mudou e como foi testado](docs/TESTES_0.76.0.md) · [Colocar o reino no ar](docs/SERVIDOR_ONLINE.md) · [Auditoria e próximas versões](docs/0.75.0/AUDITORIA.md) · [Primeiras horas](docs/0.75.0/INICIO.md) · [Dois anos de economia](docs/0.75.0/ECONOMIA.md)

- **Montar:** `bash build.sh` (Windows: `node build-win.cjs`). **Testar:** `bash ferramentas/testar.sh motor`.
- **Assumindo o projeto agora:** `AGENTS.md` e `docs/CONTINUIDADE.md`.
- **Regras de trabalho, comandos e índice dos documentos:** `CLAUDE.md`.
- **APK, assinatura e versão:** `docs/BUILD.md`.

## Cidade
- `assets/cidade/plano.py`: planta (patamares, 56 lotes em três territórios, 11 espaços decorativos, escadas, ruas). Fonte única: gera `plano.json` e `plano.ts`.
- `assets/cidade/cenario.py` e `cenas.py`: modelam e pintam o cenário na projeção do jogo (Blender: `pip install bpy`).
- `assets/cidade/acabamento.py`: acabamento e recorte em 30 ladrilhos (`frames/`).
- `lotes.ts`: regras dos lotes e conversão dos saves antigos. `ruas.ts`: caminhos. `cidade.js`: desenho, toque e câmera.
- `arte-fora.cjs`: arte que existe em `assets/` mas não vai para o jogo.

Andamento e decisões em `docs/PROGRESSO.md`. Notas de versões antigas em `docs/historico/`.
