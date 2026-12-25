---
name: corrigir-bug
description: Diagnosticar e corrigir defeito, travamento ou comportamento errado no Coroas de Ferro.
argument-hint: "[sintoma]"
---

# Bug: $ARGUMENTS

1. Reproduzir: teste de motor (`cat core.js caso.js | node`) ou navegador (Playwright). Não reproduziu: dizer e listar o que falta.
2. Achar a causa, não só o sintoma. Grep antes de ler; não abrir `core.js` nem o HTML.
3. Criar o teste que falha, corrigir o fonte, ver o teste passar. Não afrouxar asserção existente.
4. Partida já gravada com o defeito: cobrir em `recovery.ts` e testar.
5. `node compile-core.cjs` (ou `node build-win.cjs`) e skill `testar-regressoes`.
6. Relatar causa, correção e o que não foi verificado (aparelho real).
