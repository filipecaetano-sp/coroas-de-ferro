# AGENTS.md

Entrada para qualquer agente (Codex, ChatGPT, Claude ou outro). Leia nesta ordem:

1. [`docs/CONTINUIDADE.md`](docs/CONTINUIDADE.md): estado atual, como começar, ciclo de trabalho e armadilhas.
2. [`CLAUDE.md`](CLAUDE.md): regras do projeto, comandos, mapa do código e decisões consolidadas. **Fonte única das regras e vale para todo agente**, apesar do nome. Só a seção "Delegação" é específica do Claude Code.
3. [`docs/PENDENCIAS.md`](docs/PENDENCIAS.md): problemas conhecidos e o que falta.

Ao retomar o plano de economia, leia o [prompt mestre e checklist](docs/PROMPT_MESTRE_ECONOMIA.md). Use a primeira caixa aberta e registre a prova antes de avançar.

O que nunca pode ser feito, em resumo:
- Editar arquivo gerado (`core.js`, `Coroas-de-Ferro.html`, `plano.ts` e outros listados em `CONTINUIDADE.md`).
- `force push`, chave ou senha no repositório (ele é público), ou criar chave de assinatura nova.
- Quebrar partida salva: formato novo exige migração, teste e save em `ferramentas/fixtures`.
- Habilitar cobrança real.
- Afrouxar teste para ele passar.
- Gerar APK ou publicar versão sem pedido explícito.

A versão anterior deste arquivo (linha 0.32.x) está em `legado/0.32/AGENTS.md` e não vale mais.
