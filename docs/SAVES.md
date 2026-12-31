# Compatibilidade de partidas salvas

## Referências de custo

O campo opcional pedido preserva a identidade de uma obra agendada. A fila anterior continua válida. Ver [recuperação de duplicatas](economia/CUSTOS.md).

## 0.77.0 · Territórios

- Planta 12 para 13: obra em território aberto não se move. Obra em chão que passou a ter névoa vem para o recinto; a que não acha vaga vira anexo, com nível, produção e obra em curso, e recebe lote próprio quando o território abre. Nada é demolido nem devolvido.
- `story.versao` 2 para 3: entram `regioes` (cenas já vistas) e `semGuia`. Quem já passou do castelo não volta ao passo do recinto; território já conquistado não refaz a cena.
- No reino online a mesma conversão passa por **todas as contas** (`fichaPessoal` em cada governador humano). Sem isso o servidor recusaria abrir o reino.
- Provas: `territorio-test.js` (240 plantas geradas e as partidas `save-076*` da 0.76.2) e `servidor/testes/territorio-test.cjs`.
- **Não há volta:** aplicativo anterior à 82 não lê uma partida já convertida. O servidor responde "atualize" a ele.

## 0.75.0 · Continuidade

Mantém as coordenadas e o formato de partida. Sem `legado`, `remessas` ou `region.mutirao`, começa sem contrato, sem carga diária usada e sem contribuição semanal. A migração não reduz estoque antigo. A formação nova foi acrescentada ao final da lista para preservar os índices. A amostra `save-074-remessas.json.gz` entra na rotina de 39 partidas. As contas do laboratório ficam fora dos dados de campanha e os backups não restauram sessões.

| Item | Valor na 0.71.0 | Onde |
|---|---|---|
| Banco | IndexedDB `CoroasVale` v1, coleção `data` (campanha clássica: `Valedouro1`) | `gateway.ts` |
| Chaves | `world`, `backup`, `quarantine`, `recoveryLog`, `receiptOrder`, `cmd<id>` (até 512 recibos) | `gateway.ts` |
| `schema` | 3 | `domain.ts` |
| `mapRevision` | 4 | `catalog.ts` |
| `economyRevision` | 2 | `catalog.ts` (`ECONOMY.revision`) |
| `cityLayoutRevision` | 13 | `lotes.ts` |
| Entidades (servidor) | 1 | `entities.ts` |

- **Abertura:** `migrate` → `ensureLayout` → `simulate` → `valid`. Falhou: `repairSave` ou cópia anterior; o original vai para `quarantine`.
- **Lotes:** `layout[i]` = número do lote; `0` = posição fixa (castelo e muro); negativo `-k` = anexo no lote da construção `k`;
  `null` = não construída. Revisão 11 (66 lotes da 0.59.0) e grades anteriores convertem sempre com o mesmo resultado.
- **Narrativa (0.61.0):** campo opcional `story` na cidade do jogador (`schema` segue 3). Partida sem ele, com progresso ou da
  campanha clássica, entra com prólogo visto, tutorial pulado e prêmio do tutorial já recebido; partida nova entra zerada.
  Rivais não têm o campo.
- **Filas** guardam custo e prazo próprios: mudar regra não altera obra, marcha ou pesquisa em andamento.
- **Troca de versão:** `cache.js` apaga só câmera e cópias de página; nunca o banco.
- O banco pertence à origem do WebView e ao pacote: mudar a URL em `android/Main.java`, o pacote ou o certificado perde o acesso.

## Ao mudar o formato
1. Aumentar a revisão correspondente e escrever a conversão a partir de **todas** as anteriores, sem sorteio.
2. Preservar níveis, recursos, tropas, itens, pesquisas e filas; o que não couber precisa de destino explícito.
3. Acrescentar o save da versão que sai em `ferramentas/fixtures/save-NNN.json.gz`.
4. Rodar `bash ferramentas/testar.sh saves` e `python3 ferramentas/atualizacao.py <html antigo> <html novo>`.

## Fixtures (sintéticas, sem dados de jogador)
`save-046` a `save-060`, `save-mmo0` (0.57.0 após a orientação a MMO), `save-059-cheia` (66 obras) e `motor-0.31.js.gz`
(motor da 0.31.0, usado por `valley-domain-test.cjs` e `fortress-domain-test.cjs`).

## 0.62.0: VIP e correio
Campos opcionais, `schema` 3: `s.vip {pontos,diario,hist}`, `s.post[]`, `s.avisoEscudo`, `s.story.pacote`. `migrate` concede VIP 1 e
o pacote a quem já passou do tutorial; `s.story.pacote` impede o segundo. `repairSave` não reabre presentes nem o diário.
O diário compara o dia de `s.t`, que não recua; sem servidor, adiantar o relógio do aparelho ainda antecipa. Fixture: `save-061`.

## 0.63.0: perfil do governante e tutorial por objetivos
- Campo opcional `s.perfil` (`schema` 3): nome, personagem, tratamento, retrato, moldura, título, estilo, brasão, destaques, descrição e
  `privado {faixa}`. `migrate` cria o perfil inicial em partida antiga, sem registro obrigatório: o convite para se identificar aparece
  uma vez e pode ser dispensado. O nome do reino continua em `s.cityName`.
- `privado` nunca sai em `perfilPublico()`, relatório, classificação ou resposta do servidor. A data de nascimento não é gravada nem enviada.
- `story.versao` 2: os 17 passos antigos são convertidos em objetivos cumpridos; tutorial pulado, concluído, prêmios e capítulos ficam como estavam.
- Cartas antigas de outros remetentes passam a ser assinadas por Sir Aldric; conteúdo e anexos não mudam.
- `perfilRepair` recupera campo inválido um a um, sem descartar o resto. Fixtures: `save-062` e `save-062-cheia`.

## 0.64.0: VIP com ativação
- `s.vip` passa a `{versao: 2, pontos, ativoAte, hist, concessoes, pacote}` (`schema` 3). `vipMigrar` roda uma vez por partida: mantém os pontos,
  retira só os que o próprio histórico prova terem vindo de missões e metas, recalcula capítulos pela tabela nova e concede os 30 dias iniciais.
  Quem teve ajuste recebe a carta `vip-ajuste`. Repetir a migração não muda nada; o pacote de boas-vindas não é entregue de novo.
- Lotes não mudaram: `cityLayoutRevision` 12. O agrupamento automático só escolhe lugar para construção nova.
- `layout`, níveis, recursos, tropas e itens entram iguais. Fixtures: `save-063` e `save-063-cheia`, abertas também no navegador (`polimento-test.py`).

## 0.65.0: coleta com permanência, requisitos e etapas da cidade
- `schema` 3 e `cityLayoutRevision` 12 continuam. Nenhum campo obrigatório novo: `colhido`, `limite` e `saque` só existem em marcha que chega ao ponto com esta versão.
- Marcha de coleta gravada pela 0.64.0 continua: na estrada, chega e colhe pela regra nova; já no ponto, termina no horário que tinha, com a carga que tinha.
- Castelo, construções, tropas, itens e pesquisas entram iguais. Quem já passou de um nível com requisitos diferentes não perde nada; a tabela nova vale do próximo em diante.
- `perfil.tratamento` guardado é respeitado. A partir desta versão ele acompanha o personagem quando a identidade é salva de novo.
- `s.story.conselhos` (opcional) guarda quando cada conselho apareceu; a etapa da cidade não é gravada, sai do nível do castelo.
- Fixtures: `save-064` (tutorial com a marcha na estrada) e `save-064-cheia` (castelo 14, coleta no ponto e na estrada, obra, treino e feridos), abertas também no navegador.

## 0.66.0: agenda de obras, troca e conferência da forja
- `schema` 3 e `cityLayoutRevision` 12 continuam. Campo opcional novo: `s.agenda = [{id,i,alvo,cost}]`, apagado quando fica vazio. Sem ele, nada muda.
- `s.region.market` ganha `swapDay` e `swap` (valor trocado no dia). Ausentes valem zero.
- Obras, pesquisas e marchas em andamento terminam no prazo que tinham; custos e tempos novos valem para o que começar depois.
- `decide` passa a remover do estado o campo que o comando apagou. Antes o campo antigo ficava até reabrir.
- Fila de forja é conferida por inteiro (`validForge`). Uma fila ilegível, que antes travaria o tempo ao terminar, agora é retirada na recuperação e devolve os materiais.
- Agenda ilegível: devolve os custos que ainda der para ler e recomeça vazia (nota `agenda` na recuperação).
- `story`, `perfil`, `vip` e `post` são aceitos também em governadores `human` do servidor; nos rivais continuam inválidos e são retirados.
- Fixtures: `save-065` (tutorial, marcha na estrada) e `save-065-cheia` (castelo 14, coletas, obra, treino e forja), gravadas pelo motor da 0.65.0.

## 0.67.0: vigor, caçadas e chefes
- `schema` 3 e `cityLayoutRevision` 12 continuam. Todos os campos novos são opcionais; partida antiga abre com a barra cheia e sem registro de caçadas.
- `s.vigor = {n,t,dia?}`: pontos no instante `t` e o que já se bebeu no dia. O valor de agora é sempre calculado.
- `s.caca = {abates,melhor,primeiras,dano,dia,semana,hist}`: registro do caçador, contratos e desafio do período.
- `w.cacadas = {vagas,chefes,marca,historico}` (do reino): só o que não dá para calcular, ou seja, criaturas feridas ou vencidas neste período e chefes presentes. Criaturas intactas não são gravadas.
- Marcha de caçada: `action:'cacar'`, `alvo:{id,e,n,p}`, `vigor` (reserva) e, depois da luta, `gasto`, `guard`, `battle`, `dano`.
- Registro ilegível: a recuperação conserta só o campo atingido, sem encher a barra nem reabrir prêmio (nota `vigor` ou `caçadas`).
- Retratos novos no catálogo do perfil; quem não os escolheu não muda.
- Fixtures: `save-066` (tutorial) e `save-066-cheia` (castelo 16, coleta no ponto, duas obras, agenda e aliança), gravadas pelo motor da 0.66.0.

## 0.68.0: reino maior, cerco visível e privacidade
- `schema` 3 e `cityLayoutRevision` 12 continuam. `mapRevision` passa de 2 para 3: ao abrir, toda coordenada gravada (cidades, marchas, pontos, favoritos, territórios, acampamentos, chefes, cartas) soma 128 nos dois eixos, uma vez.
  Distâncias, prazos, tropas, cargas e estoques ficam iguais. Quem estava na revisão 1 passa pelas duas migrações em ordem.
- Marchas na estrada mantêm partida e chegada; o traçado gravado vira a reta entre as duas pontas.
- `region.golpe`, `region.queda` e `region.reparo` (instantes, opcionais): último choque, última derrota da cidade e último reparo. Sem eles o castelo aparece inteiro.
- `perfil.social = {foto?,privacidade?}` (opcional): escolha de usar foto própria e níveis de privacidade. A imagem não entra na partida: fica no banco `CoroasSocial` do aparelho ou na rota de fotos do servidor.
- Chat e relações sociais não fazem parte da partida: `localStorage.chatLocal` no aparelho, banco próprio no servidor local.
- Fixtures: `save-067` (tutorial) e `save-067-cheia` (castelo adiantado, marchas, criaturas feridas e chefes), gravadas pelo motor da 0.67.0.

## 0.69.0: reino de 384, Academia maior e marcos
- `schema` 3 e `cityLayoutRevision` 12 continuam. `mapRevision` passa de 3 para 4 (`reduzirReino`, `war.ts`), uma vez e sempre com o mesmo resultado: cada cidade vai para um lugar equivalente na mesma província, na
  mesma ordem de distância da capital; territórios, marchas, pontos, favoritos e acampamentos vão junto com a cidade de que dependem.
- Marcha na estrada mantém tropa, carga, comandante e horário de chegada. Coleta em curso continua num ponto do mesmo recurso e nível. O que não cabe mais no mapa volta para casa com tudo.
- `tech` passa de 16 para 49 números: os 16 primeiros ficam iguais e os novos começam em zero.
- `job.parte` (de onde saiu o trecho em curso) e `job.voltaMs` são opcionais; marchas antigas não os têm e seguem as contas de antes.
- `cacadas.retratos` guarda a força lida das cidades; sem ele, o primeiro é feito na abertura. `perfil.marcos` (opcional) guarda a data de cada conquista; zero quer dizer "antes de o reino anotar datas".
- Fixtures: `save-068` (tutorial), `save-068-cheia` (marchas, coleta, pesquisa e território) e `save-068-longe` (cidade perto da borda antiga), gravadas pelo motor da 0.68.0.

## 0.70.0: VIP refeito, fortes separados e Sir Aldric com memória
- `schema` 3, `cityLayoutRevision` 12 e `mapRevision` 4 continuam. Nenhum lote muda.
- VIP: pontos iguais e nível relido pela tabela nova, que não tem limiar acima da antiga. Os 30 dias iniciais não são dados de novo. `vip.folego` (opcional) guarda até quando cada fila de treino e cura descansa.
- `estates.lands` sobre forte que saiu do mapa vai para o forte livre mais próximo do mesmo nível (`fortesSepara`), com `since` e `rank` iguais; favorito acompanha e um aviso explica. Repetir não muda nada.
- `story.marcos`, `story.historico` e `story.soEssencial` (opcionais): acontecimentos recentes, últimos conselhos e a escolha de reduzir dicas. `semDicas` de partidas antigas vale como "Nenhum".
- Fixtures: `save-069` (tutorial com obra em curso) e `save-069-cheia` (castelo 22, VIP antigo com 3.600 pontos, cura, treino, estudo e obra em curso, forte colado a outro e marcha para acampamento que saiu), do motor da 0.69.0.

## 0.71.0: carteira da Moeda Real e aparências
- `schema` 3, `cityLayoutRevision` 12 e `mapRevision` 4 continuam. Nenhum lote, recurso ou tropa muda.
- `carteira` (nova, só na cidade do jogador): abre com saldo zero, uma vez; abrir de novo dá o mesmo resultado. Feitos já alcançados ficam para resgatar; eventos passados não pagam. Guarda saldo, livro (200), fechamento, limites,
  histórico (120), pedidos entregues, dívida de reembolso e ambiente. `validCarteira` recusa a partida se o saldo não for a soma do livro.
- `perfil.visual` (opcional): aparências em uso. Compras ficam em `perfil.desbloqueios`, que já existia. Item que não é do jogador não pode ser vestido.
- `stats.dias`, `stats.lideranca`, `stats.trocado`, `stats.diaVisto` (opcionais): contadores das molduras de mérito.
- **Reparo:** carteira estragada volta pela cópia ou pelo que o livro prova, sem criar moeda. Contadores, contratos do dia, poço, comércio e mercado com número estragado agora são refeitos; até a 0.70.0 um deles tornava a
  partida irrecuperável.
- Fixtures: `save-070` (casual, 2 dias) e `save-070-cheia` (ativo, 14 dias), do motor da 0.70.0.
