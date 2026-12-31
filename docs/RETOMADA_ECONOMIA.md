# Retomada da economia após A22.05

A pausa foi solicitada pelo proprietário. A primeira caixa aberta é **A22.06**. Foram aprovadas 10 de 190 caixas. Ainda não houve o fecho da etapa A. O diário e o checklist permanecem juntos em [PROMPT_MESTRE_ECONOMIA.md](PROMPT_MESTRE_ECONOMIA.md). A [prova mais recente](evidencias/economia/A22.05.md) traz os comandos, as falhas já corrigidas e os resultados. Não há ensaio pendente de coleta.

## Mensagem para a próxima IA

> Trabalhe na branch trabalho/economia-etapa-a do Coroas de Ferro. Confira que o histórico local contém o commit 741eda1 de A22.05 e que o checklist confirma 10/190. Leia integralmente docs/PROMPT_MESTRE_ECONOMIA.md e siga o protocolo e os documentos nele indicados. Confira a main remota sem sobrescrever o trabalho local. Retome pela primeira caixa aberta, A22.06. Antes de editar o motor, registre no diário a prova, os limites e as falhas esperadas. Classifique os custos de obra, estudo, treino, cura, promoção, equipamento, reparo, cancelamento e reembolso. Relacione cada estorno ao débito original. Examine a matriz, a gravação de recibos do servidor, as filas em domain.ts e agenda.ts, as devoluções em equipment.ts e os pedidos em loja.ts. Teste interrupção, repetição, reinício e partidas antigas. Não marque nem avance sem evidência de todos os subcasos. Atualize checklist, quadro, diário e documentos a cada marco. Continue na ordem até concluir ou encontrar impedimento técnico real. Use logs em arquivo e resumos curtos. Preserve dados e não publique sem autorização.

## Recuperação em outra máquina

O pacote incremental exige a base pública 633e6ca0ab2fec5ea7b60f75de11fe7214377e26 já obtida pelo Git. Os comandos abaixo servem para um clone novo com o arquivo .bundle na pasta superior. Se a branch já existir nesta máquina, use a cópia local e confira o status antes de trocar de branch.

```bash
git clone https://github.com/filipecaetano-sp/coroas-de-ferro.git
cd coroas-de-ferro
git bundle verify ../economia-A22.05.bundle
git fetch ../economia-A22.05.bundle refs/heads/trabalho/economia-etapa-a
git switch -c trabalho/economia-etapa-a FETCH_HEAD
git status -sb
git log -1 --oneline
```

Para preparar os testes, consulte [ambiente e regressão inicial](evidencias/economia/A00.03.md). A base continua em 0.83.0, Android 92, Safra 3. A main oficial não recebeu esses commits. Não há APK novo, alteração de infraestrutura ou validação do POCO físico nesta passagem.
