# Continuidade: como assumir o projeto

Escrito em 2026-12-27, no fechamento da 0.71.0 (versionCode 74), para quem chega sem o histórico das conversas. Regras e mapa do código estão em `CLAUDE.md`; aqui está o que não se deduz lendo o código.

## Estado
- Ramo `main` = 0.71.0, com a bateria inteira passando (`TESTES_0.71.0.md`). O ciclo novo parte dela.
- **Nunca testado em Android real.** O dono do projeto vai testar num POCO X6 Pro; o que ele relatar vem antes de qualquer funcionalidade nova.
- Pagamentos reais desligados. O fluxo só existe em ensaio, no servidor local.
- Não há servidor publicado: multiplayer, chat e perfil social entre contas funcionam só em `lab/`, na rede local.
- Situação do APK e das chaves: `BUILD.md`, seção "Assinatura".

## Primeiros passos
```bash
node ferramentas/preparar.cjs          # dependências, fim de linha, out/
bash build.sh                          # Linux, com ImageMagick; no Windows: node build-win.cjs
bash ferramentas/testar.sh motor       # confere que o clone está são
```
`preparar.cjs` fixa a conta do GitHub usada na máquina do dono; noutro ambiente isso não atrapalha.

## Ciclo de trabalho
1. Ler o documento do assunto (índice no fim do `CLAUDE.md`) e procurar com `grep`; não abrir `core.js`, o HTML nem `out/`.
2. Editar os fontes. `*.ts` são o motor; `*.js`, a tela.
3. Remontar: `node compile-core.cjs` se só mudou `*.ts`; `build.sh` ou `build-win.cjs` se mudou `*.js`, CSS ou arte.
4. `node ferramentas/testes-relevantes.cjs`; antes de fechar versão, `bash ferramentas/testar.sh tudo`.
5. Registrar em `PROGRESSO.md` e `PENDENCIAS.md`. O HTML e o `core.js` montados são versionados junto do código.

No Claude Code, ganchos em `.claude/hooks` fazem parte disso sozinhos (barram edição de gerado e `force push`, conferem sintaxe e determinismo, rodam os testes ligados à mudança). **Outros agentes não têm esses ganchos: precisam cumprir os passos por conta própria.** As
receitas por tipo de tarefa em `.claude/skills/*/SKILL.md` são texto comum e servem a qualquer um.

## Arquivos gerados: nunca editar à mão
| Arquivo | Vem de |
|---|---|
| `core.js` | `*.ts`, por `compile-core.cjs` |
| `Coroas-de-Ferro.html` | tudo, por `build.sh` ou `build-win.cjs` |
| `plano.ts` | `assets/cidade/plano.py` |
| `cidade-fx.js`, `cidade-copas.js` | scripts de `assets/cidade` |
| `arquitetura-geom.js` | scripts de `assets/arquitetura` |
| `sons-dados.js`, `docs/CREDITOS.md` | `assets/sons/montar.py` |
| `relevo.ts` | `ferramentas/relevo.cjs` |
| `out/geography.js` (fora do Git) | `geography-plan.cjs` e `roads-plan.cjs`; `setores.js`, que o lê, é escrito à mão |
| `fontes.css` | `assets/fontes/preparar.py` |

## Armadilhas conhecidas
- Tudo é concatenado num escopo só. Um nome global repetido em dois arquivos quebra o jogo sem aviso claro.
- Arquivo novo entra em `compile-core.cjs` **e** em `build.sh`.
- O motor não pode usar `Math.random`, `Date.now`, `window` nem `localStorage`. O mesmo código roda no servidor.
- `time-test.js` mede velocidade: falha com a máquina ocupada. Repetir com ela livre antes de concluir que há defeito.
- `cacadas-ui-test.py` procura um instante curto da luta e também sofre com a máquina ocupada.
- Alguns testes regravam as capturas PNG da raiz; `testar.sh` as restaura, mas o teste rodado solto não.
- Outra versão do ImageMagick muda os bytes do HTML, não o jogo. Para um APK igual ao repositório, empacotar o HTML versionado (`-SkipBuild`).
- Mudou número de regra: subir `RULES_VERSION`. Mudou preço ou conteúdo da loja: `LOJA_VERSAO`.
- `legado/` e as artes listadas em `arte-fora.cjs` parecem lixo, mas são guardadas de propósito.

## Por onde seguir
1. Relato do teste no POCO X6 Pro: abertura, quadros por segundo na cidade e no mapa, memória, gestos, som e atualização sem perder a partida. **Ajustes → Exportar partida** antes de atualizar.
2. Corrigir o que o aparelho mostrar, com teste automático para cada defeito.
3. Só depois, os itens de `PENDENCIAS.md`. Servidor publicado e contas vêm antes de qualquer cobrança (`ARQUITETURA_MMO.md`, `LOJA_REAL.md`).
