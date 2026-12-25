# Ambiente de desenvolvimento (Claude Code 2.1.358, Windows)

## Preparar um clone
`node ferramentas/preparar.cjs` instala as dependências de teste, põe os fins de linha em LF, fixa a conta do GitHub e gera `out/`.
Requer Node 22.13+, Python 3.12+ e Git para Windows.

## Claude Code
| Peça | Onde | O que faz |
|---|---|---|
| Agentes | `.claude/agents/` | `engineering-quality`, `security-multiplayer`, `art-design`; sem a ferramenta `Agent` |
| Skills | `.claude/skills/` | `desenvolver-funcionalidade`, `corrigir-bug`, `auditoria-completa`, `balanceamento`, `polimento-visual`, `preparar-multiplayer`, `testar-regressoes`, `build-android`, `sincronizar-github` |
| Antes da ferramenta | `.claude/hooks/guarda.cjs` | bloqueia edição de arquivo gerado, criação de chave e `force push` |
| Depois de editar | `.claude/hooks/pos-edicao.cjs` | sintaxe, determinismo do motor e nome global repetido no arquivo editado |
| Fim do turno | `ferramentas/testes-relevantes.cjs --hook` | só os testes do que mudou; não repete o que já passou; uma vez por turno |
| Permissões | `.claude/settings.json` | libera comandos de montagem e teste; nega leitura da chave e da senha |

O modo de permissão (Auto) não é alterado pelo projeto. Os hooks não chamam IA. Arquivo novo em `.claude/` pode exigir
reiniciar a sessão; na primeira abertura, o Claude Code pede para confiar na pasta.

## GitHub
- Há duas contas no Git Credential Manager desta máquina. Sem conta fixada, o seletor abre a cada operação:
  `git config --local credential.https://github.com.username filipecaetano-sp`
- Envio grande por HTTPS estoura o tempo do servidor (HTTP 408). `python ferramentas/enviar-github.py [branch]` envia os blobs em
  lotes por um branch temporário, monta um índice bitmap (sem ele o git reenvia tudo no último passo) e apaga o temporário.
  Não reescreve histórico, não força e pode ser repetido.

## Particularidades do Windows
- `python3` é o atalho da Microsoft Store: os scripts usam `python`.
- `convert` do Windows não é o ImageMagick: montar com `node build-win.cjs`.
- Alguns testes regravam capturas versionadas da raiz; `testar.sh` as restaura.
