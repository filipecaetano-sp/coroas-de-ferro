# Retomada da economia após A22.10

A primeira caixa aberta é **A25.01**. Foram aprovadas 15 de 190 caixas. A00 e A22 estão conferidas. A etapa A permanece aberta. O diário está no [prompt mestre](PROMPT_MESTRE_ECONOMIA.md). Não há processo de ensaio aguardando coleta nem bloqueio registrado.

## Mensagem para a próxima IA

> Trabalhe na branch trabalho/economia-etapa-a do Coroas de Ferro. Verifique que o histórico contém ae2bfb5 e que o checklist indica pelo menos 15/190. Leia integralmente docs/PROMPT_MESTRE_ECONOMIA.md e os documentos indicados. Confira o estado local e a main remota sem sobrescrever alterações. Encontre a primeira caixa ainda aberta. Se continuar A25.01, registre no diário, antes de editar, uma sequência reproduzível de comandos idênticos do simulador, laboratório e servidor de ensaio. Compare saldos por material, IDs, custos, duração e horário de conclusão das filas sob o mesmo relógio. Exija diferença inexplicada zero. Consulte ferramentas/progressao.js, ferramentas/reino.js, lab/server.cjs e servidor/testes/contabilidade-saldos-test.cjs. Use o motor real, preserve o protocolo e as sementes reservadas. Não marque nem avance sem prova e documentação. Atualize checklist, quadro e diário a cada marco. Use logs em arquivo e resumos curtos. Não publique nem toque em produção sem autorização.

## Última sequência verificada

| Commit | Evidência |
|---|---|
| 09fe9d8 | [Estornos e filas, inclusive agenda repetida e forja cheia](evidencias/economia/A22.06.md) |
| 92ba033 | [Origens orgânicas, intervenções, IA e ensaios](evidencias/economia/A22.07.md) |
| 60270ae | [Duas contas, fundo, caravana, falha e restauração](evidencias/economia/A22.08.md) |
| 83db896 | [Distribuição e atividade](evidencias/economia/A22.09.md) |
| ae2bfb5 | [Alertas e controles](evidencias/economia/A22.10.md) |

As mil variações de A22.10 são controles de alertas. As 3.000 combinações de campanhas previstas no protocolo continuam pendentes. Esta entrega não alterou as curvas de produção e custos.

## Recuperação em outra máquina

O pacote incremental exige a base pública 633e6ca0ab2fec5ea7b60f75de11fe7214377e26 já obtida pelo Git. Os comandos abaixo servem para um clone novo com o arquivo .bundle na pasta superior. Se a branch já existir nesta máquina, use a cópia local e confira o status antes de trocar de branch.

```bash
git clone https://github.com/filipecaetano-sp/coroas-de-ferro.git
cd coroas-de-ferro
git bundle verify ../economia-A22.10.bundle
git fetch ../economia-A22.10.bundle refs/heads/trabalho/economia-etapa-a
git switch -c trabalho/economia-etapa-a FETCH_HEAD
git status -sb
git log -1 --oneline
```

Para preparar os testes, consulte [ambiente e regressão inicial](evidencias/economia/A00.03.md). A base continua em 0.83.0, Android 92, Safra 3. A main oficial não recebeu esses commits. Não há APK novo, alteração de infraestrutura ou validação do POCO físico nesta passagem.
