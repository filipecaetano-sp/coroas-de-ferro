---
name: desenvolver-funcionalidade
description: Implementar mecânica, tela ou recurso novo no Coroas de Ferro. Usar quando o pedido for acrescentar ou ampliar uma funcionalidade.
argument-hint: "[funcionalidade]"
---

# Funcionalidade: $ARGUMENTS

1. Delimitar: só o que foi pedido. Mecânica extra não entra.
2. Localizar com Grep pelo mapa do CLAUDE.md; reaproveitar o que já existe.
3. Regra primeiro: números em `rules.ts`/`economy.ts`/`catalog.ts` (subir `RULES_VERSION`), lógica no motor, ação via
   `decide()` em `commands.ts`, tela por último.
4. Arquivo novo entra em `compile-core.cjs` **e** `build.sh`. Nome global não se repete.
5. Mudou o que é salvo: seguir "Ao mudar o formato" em `docs/SAVES.md`.
6. Escrever o teste (`<assunto>-test.js`) junto.
7. Montar: `node compile-core.cjs`; mudou tela: `node build-win.cjs`.
8. Validar: skill `testar-regressoes`. Atualizar `docs/REGRAS_DO_JOGO.md` se a regra mudou.
