---
name: polimento-visual
description: Acabamento visual de telas, cidade, ícones, botões, tipografia, iluminação e animações do Coroas de Ferro.
argument-hint: "[tela ou elemento]"
---

# Polimento: $ARGUMENTS

1. `docs/IDENTIDADE_VISUAL.md`. Capturar a tela atual (Playwright, 393x850) e olhar a imagem.
2. Listar os problemas vistos; corrigir só o escopo pedido. Regra de jogo não muda.
3. Desempenho: se mexer no desenho, medir antes com `ferramentas/desempenho.py` e guardar o HTML antigo para comparar.
4. Editar (`menu.css`, `*-ui.js`, `cidade.js`, `sprites.js`), montar com `node build-win.cjs` (`--pack` se `assets/` mudou).
5. Capturar depois e comparar. Rodar `ui-audit.py`, `assets-audit.py` e, se tocou a cidade, `cidade-test.py`.
6. Declarar que o aparelho real não foi testado.
