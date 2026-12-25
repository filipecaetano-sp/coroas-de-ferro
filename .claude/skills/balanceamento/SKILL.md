---
name: balanceamento
description: Balanceamento matemático de custos, tempos, produção, combate e progressão no Coroas de Ferro.
argument-hint: "[sistema]"
---

# Balanceamento: $ARGUMENTS

1. Ler o fim de `docs/BALANCEAMENTO.md` (vale a seção mais recente) e o trecho de `rules.ts`/`economy.ts`/`catalog.ts`.
2. Medir antes: `ferramentas/reino.cjs` (população simulada), `ferramentas/matriz-combate.js` (combate),
   `ferramentas/tabelas.js` (tabelas), `long-progression-test.js` (progressão).
3. Definir a meta em número (ex.: dias até o castelo 25) antes de mexer.
4. Mudar um grupo por vez, subir `RULES_VERSION`, medir de novo, mostrar antes e depois.
5. Número sem fonte é estimativa. Não copiar tabelas de outro jogo.
6. Registrar em `docs/BALANCEAMENTO.md` e atualizar testes que dependiam do número antigo, dizendo quais.
