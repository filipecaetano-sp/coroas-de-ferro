---
name: testar-regressoes
description: Rodar testes e verificar regressões no Coroas de Ferro, escolhendo o conjunto proporcional à mudança.
argument-hint: "[motor|navegador|saves|servidor|tudo]"
---

# Testes: $ARGUMENTS

Ambiente novo: `node ferramentas/preparar.cjs` uma vez.

| Mudança | Comando |
|---|---|
| Qualquer, durante o trabalho | `node ferramentas/testes-relevantes.cjs` (escolhe pelos arquivos alterados) |
| Motor | `bash ferramentas/testar.sh motor` |
| Telas, desenho, arte | `node build-win.cjs` e `bash ferramentas/testar.sh navegador` |
| Formato salvo | `bash ferramentas/testar.sh saves` |
| Comandos, servidor | `bash ferramentas/testar.sh servidor` |
| Antes de integrar mudança ampla | `bash ferramentas/testar.sh tudo` (~9 min) |

- Falhou: ler só o log indicado. Não repetir conjunto que já passou sem mudança no código.
- `test.js`, `check.py`, `menu-test.py` e outros estão fora da suíte (`docs/ARQUIVOS.md`).
- Relatar quantos passaram, quais falharam com a mensagem, e o que não foi rodado. Aparelho real nunca conta como testado.
