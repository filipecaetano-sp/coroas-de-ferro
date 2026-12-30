# Matriz dos movimentos econômicos · Safra 3

Universo na base cc4b1e0. Os nomes da primeira coluna reproduzem o contrato de entrada. Um ponto separa comando e variante (operação, ação ou tipo de item). Uma linha pode descrever variantes com fluxo comum. O prefixo auto indica continuação ou gatilho interno. O prefixo centralIA cobre apenas o POST de castelos da central. As demais consultas do painel, perfis sociais e mensagens não dão saldo diretamente. O chat só fornece prova para o Conselho. Uma ação sem saldo direto permanece na lista para que se detecte qualquer mudança de função.

## Convenções de leitura

- R representa o vetor madeira, comida, pedra e ferro, sempre por componente. Lotes e tributos usam frações de 1/3.600.000. I significa unidades discriminadas por item, inclusive duração e tipo dos aceleradores. T significa tropas por classe, tier e estado. M é mérito individual. MR é Moeda Real. XP sempre identifica seu titular. Tempo é direito, prazo ou duração, sem valor monetário implícito.
- J é o governante que dá a ordem, D o destinatário ou defensor, A a aliança, P cada participante, W o reino ou mapa. Usar identidade estável da conta ou entidade de ensaio, nunca o índice relativo da tela. Uma saída para efeito representa consumo. Origem sistema representa emissão. “Sem saldo” indica que não há lançamento material na própria ordem.
- C indica mundo, titular e commandId aceito. No servidor ver comando em servidor/mundo.cjs e permitidos em servidor/comandos.cjs. Em campanha ver decide em commands.ts. Para chamadas diretas de IA sem commandId, usar o turno, assento e ordinal da ação. F significa mundo, titular e job.id mais fase. E é evento com mundo, instante de simulação, dono, tipo e discriminador da linha. Os sufixos distinguem as pernas de um fato. São chaves de conciliação, algumas ainda precisam ser persistidas. O histórico curto de book não é um diário financeiro completo.
- A ordem é contabilizada quando aceita no candidato que foi efetivamente salvo. Um comando recusado ou reexecutado não representa novo fato. Em crédito de R, a parcela que excede o teto técnico segue para pending. Reserva, trânsito e entrega do mesmo ativo não são três emissões. O período é o do motor. O tempo online é decidido no servidor. Valores variáveis de pacotes só viram R na abertura.

## Ordens e continuações

| Entrada | Fonte | Destino | Dono | Unidade | Instante | Chave | Arquivo e função |
|---|---|---|---|---|---|---|---|
| build tech train trap | caixa | custo de fila | J | R | início | C+F | domain.ts#act |
| heal | caixa e feridos | custo e tratamento | J | R T | início | C+F | domain.ts#act |
| demolish | obra existente | demolição sem reembolso | J | nível | fim | C+F | domain.ts#concluir |
| relocate | lote | outro lote sem cobrança | J | posição | ordem | C+lote | domain.ts#act |
| agenda | caixa | custo pré-pago | J | R | inclusão | C+agenda.id | agenda.ts#agendaOrder |
| agendaCancelar | pré-pagamento | caixa parcial e perda | J | R | cancelamento | C+agenda.id | agenda.ts#agendaOrder |
| auto.agenda | pré-pagamento | fila sem novo débito ou devolução | J | R | revisão | E+agenda.id | agenda.ts#agendaAvanca |
| cancel | custo pago e reservas | caixa parcial, feridos ou materiais | J | R T I | cancelamento | C+F | domain.ts#act |
| boost | bolsa speed30 | redução do prazo | J | I tempo | ordem | C+F | inventory.ts#applyItem |
| finish | cota gratuita elegível | término de fila | J | tempo | ordem | C+F | domain.ts#act |
| auto.fila | fila paga | nível, estudo, tropas, armadilhas ou XP | J | T nível XP | vencimento | F+fim | domain.ts#concluir |
| auto.serraria | sistema | lote inicial da serraria, exceto reconstrução | J | madeira | primeira conclusão do slot 1 | F+estreia | domain.ts#concluir |
| auto.fazenda | sistema | lote inicial da fazenda pioneira, exceto reconstrução | J | comida | primeira conclusão do slot 5 | F+estreia | domain.ts#concluir |
| promote specialize | caixa | tier ou ramo | J | R nível | ordem | C+classe | domain.ts#act |
| repair | caixa | reparo do muro | J | R | ordem | C | war.ts#regionOrder |
| legado | caixa | projeto do reino | J | R nível | ordem | C+projeto | legado.ts#legadoInveste |
| formation fav skip | sem saldo | preferência ou narrativa | J | estado | ordem | C | domain.ts#act |
| talent | XP como requisito | talento | J | nível | ordem | C+oficial | war.ts#regionOrder |
| auto.producao | sistema | lote held agregado em stock | J | R fracionário | intervalo | E+lote+início | domain.ts#accrueStock |
| auto.sustento | produção, lote e caixa protegida pelo piso | alimentação | J | comida e carry | intervalo | E+início | domain.ts#accrueStock |
| collect collectUnit | lote | caixa | J | R inteiro | retirada | C+lote | domain.ts#act |
| pending | pendente | caixa e sobra pendente | J | R | retirada | C+recurso | domain.ts#act |
| auto.tributo | sistema | tributos dos feudos | J | R fracionário | intervalo | E+feudo | frontier.ts#accrue |
| tax | tributos | caixa | J | R inteiro | ordem | C | frontier.ts#frontierOrder |
| fortify | caixa | fortificação | J | R | ordem | C+ponto | frontier.ts#frontierOrder |
| pact | caixa | custo do tratado | J | R | ordem | C+D | frontier.ts#frontierOrder |
| offer | caixa se aceitar | tratado ou recusa sem gasto | D IA | R | resposta | C+oferta | realm-ai.ts#answerOffer |
| supply | caixa | caixa aliada | J D | R | ordem | C+D | frontier.ts#frontierOrder |
| troca | caixa de origem | caixa de destino conforme cotação líquida | J | R | ordem | C+par | structures.ts#trocar |
| send | caixa | carga líquida e taxa | J | R | partida | C+F | structures.ts#sendResources |
| auto.caravana | carga | caixa aliada e sobra no retorno | J D | R | chegada | F+D | structures.ts#deliverTrade |
| march.gather march.attack march.raid march.scout march.assist march.capital march.rally | guarnição e apoio | marcha | J P | T | partida | C+F | domain.ts#act |
| march.cacar | guarnição e vigor livre | marcha e vigor reservado | J | T vigor | partida | C+F+alvo | cacadas.ts#cacadaParte |
| redirect | marcha | rota alterada | J | T reserva | ordem | C+F | marcha.ts#marchaDesvia |
| recall | saída, reforço ou coleta | retorno com coleta parcial elegível | J | T R | retirada | C+F | domain.ts#act |
| auto.jazida | sistema | ponto finito | W | R | tempo desde última alteração | E+ponto | strategy.ts#nodeStock |
| auto.reserva | jazida | coleta em curso | W J | R | chegada | F+ponto | coleta.ts#iniciarColeta |
| auto.coleta | reserva | carga realizada e devolução à jazida | W J | R | fim ou interrupção | F+ponto | coleta.ts#fecharColeta |
| auto.disputa | coleta e tropas em conflito | cargas, jazida, feridos e perdas | J D W | R T | encontro | F+ponto+defensor | coleta.ts#disputaPonto |
| auto.cidade | guarnições, defesa e caixa exposta | reforço, baixas ou saque em trânsito | J D P | R T armadilhas | chegada | F+D | war.ts#cityArrival |
| auto.campo | sistema e tropa | carga PvE, baixa ou território | J W | R T XP | batalha | F+alvo | domain.ts#concluir |
| auto.sitio | sistema | prêmio de exploração | J | I | vitória elegível | F+ponto | mapa.ts#claimSite |
| auto.desafio | sistema | prêmio de desafio e mérito se aliado | J | I M XP | retorno vitorioso | F+desafio | strategy.ts#challengeReward |
| auto.retorno | marcha e prêmio elegível | caixa, exército, hospital, XP e bolsa | J | R T XP I | volta | F+back | domain.ts#concluir |
| auto.vigor | sistema | reserva de vigor total limitada | J | vigor | intervalo | E+início | vigor.ts#vigorTotal |
| auto.cobranca | reserva da caça | consumo efetivo | J | vigor | luta | F+alvo | vigor.ts#vigorCobra |
| auto.cacada | criatura e combatentes | recompensas, feridos e perdas | J | I T XP | encontro | F+alvo | cacadas.ts#cacadaChega |
| auto.chefe | chefe e participantes | partilha e baixas | P | I T XP | encontro | F+chefe+P | cacadas.ts#chefeResolveConjunto |
| auto.expiracao | chefe elegível | correio de participação | P | I | sino | E+chefe+P | cacadas.ts#chefeEncerra |
| caca.contrato caca.semana caca.invasao caca.tudo | sistema | bolsa | J | I | resgate | C+período+meta | cacadas.ts#cacaOrder |
| caca.troca | itens de caça | item da semana | J | I | ordem | C+semana+item | cacadas.ts#cacaOrder |
| rallyStart rallyJoin | guarnição | reunião e marcha | J P | T reserva | ordem | C+F+anfitrião | structures.ts#structureOrder |
| rallyCancel rallyLeave | reunião | liberação do participante | J P | T | cancelamento | C+F+P | structures.ts#structureOrder |
| auto.reuniao | oponentes e participantes | cargas e baixas rateadas | P D | R T | resolução | F+P | structures.ts#resolveRally |
| auto.parceiro | reserva aliada e carga | tropas e caixa do aliado | P | R T | restituição | F+P | war.ts#restorePartner |
| signup royalAppoint | sem saldo | inscrição ou cargo | J D | estado | ordem | C+ciclo | domain.ts#act |
| capitalWithdraw | ocupação | retorno | J | T | retirada | C+F | capital.ts#withdrawCapital |
| auto.capital | ocupantes e atacantes | guarnição, baixas e retorno | P | T | disputa | F+ciclo | capital.ts#contest |
| auto.coroa | sistema | caixa do campeão | J | R | fim de ciclo | E+ciclo | capital.ts#settleCup |
| equip unequip | arsenal ou slot | slot ou arsenal | J | equipamento | ordem | C+peça | equipment.ts#equipmentOrder |
| forge | caixa e materiais | fila de forja | J | R I | início | C+F | equipment.ts#equipmentOrder |
| auto.forja | fila | peça ou restituição se cheio | J | equipamento R I | fim | F | equipment.ts#finishForge |
| enhance | caixa e materiais | aprimoramento | J | R I nível | ordem | C+peça | equipment.ts#equipmentOrder |
| salvage combine | peça ou materiais | materiais | J | equipamento I | ordem | C+tipo | equipment.ts#equipmentOrder |
| useItem.resource useItem.carga | pacote ou remessa | caixa pelo valor aberto | J | I R | uso | C+item | inventory.ts#applyItem |
| useItem.speed useItem.march | acelerador | prazo abatido e excedente | J | I tempo | uso | C+F | inventory.ts#applyItem |
| useItem.vigor | poção | vigor e excesso confirmado | J | I vigor | uso | C+item | inventory.ts#applyItem |
| useItem.shield useItem.buff useItem.teleport useItem.repair | item | proteção, bônus, posição ou reparo | J | I efeito | uso | C+item | inventory.ts#applyItem |
| useItem.heal useItem.recruit | item e feridos se cura | guarnição | J | I T | uso | C+item | inventory.ts#applyItem |
| useItem.xp useItem.gear useItem.chest | item | oficial, arsenal ou conteúdo | J | I XP equipamento | abertura | C+item+componente | inventory.ts#applyItem |
| reward | sistema | caixa, bolsa, aceleração e XP de governante | J | R I XP | resgate | C+índice de missão | domain.ts#act |
| goal | sistema | caixa e bolsa | J | R I | resgate | C+meta+grau | domain.ts#act |
| claimLord | sistema | bolsa | J | I | resgate | C+nível | domain.ts#claimLord |
| claimDaily claimWeekly | sistema | bolsa, XP e progresso VIP elegível | J | I XP pontos | resgate | C+período+faixa | activities.ts#claimActivity |
| dailyItem | sistema | bolsa | J | I | retirada | C+dailyStep | domain.ts#act |
| contract | sistema | bolsa | J | I | resgate | C+contrato | structures.ts#claimContract |
| aid | sistema | caixa e recrutas | J | R T | socorro | C+prazo | domain.ts#act |
| wish | sistema | caixa | J | R | tentativa gratuita | C+dia+uso | structures.ts#wish |
| wishPaid | caixa | material e acelerador eventual | J | R I | oferenda | C+dia+uso | structures.ts#wishPaid |
| story.prologo story.visto story.conselho story.lidas story.dicas story.retomar story.expansao | sem saldo | narrativa | J | estado | ordem | C | story.ts#storyOrder |
| story.pular story.premio | sistema | boas-vindas uma vez por conta | J | anexo I | tutorial | C+vip.pacote | inventory.ts#vipConceder |
| story.capitulo | sistema | prêmio, pontos e mensagem | J | I pontos VIP | resgate | C+capítulo | story.ts#storyOrder |
| perfil.registrar perfil.editar perfil.padrao perfil.convite perfil.privacidade | sem saldo | cadastro ou preferência | J | estado | ordem | C | perfil.ts#perfilOrder |
| vip.diario | sistema | pontos de presença e itens se ativo | J | pontos VIP I | resgate | C+dia | inventory.ts#vipOrder |
| auto.vip | sistema | ativação inicial | J | tempo | inicialização elegível | E+inicial | inventory.ts#vipIniciar |
| auto.correio | sistema | anexo pendente | J | direito a I | postagem | E+mensagem | inventory.ts#postAdd |
| post.coletar post.coletarTudo | anexo não recebido | bolsa | J | I | retirada | C+mensagem+item | inventory.ts#postOrder |
| post.ler post.lerTudo post.apagar post.apagarLidas post.apagarRelatorio | sem saldo | estado de leitura ou exclusão permitida | J | estado | ordem | C+mensagem | inventory.ts#postOrder |
| loja.comprar | carteira | bolsa ou aparência | J | MR I licença | compra | C+produto | loja.ts#lojaCompra |
| loja.resgatar | cesta, feito ou evento | bolsa ou carteira | J | I MR | retirada | C+id+período | loja.ts#lojaResgata |
| auto.pacote | concessão de ensaio | carteira, itens em bolsa ou anexo e licenças | J | MR I licença | entrega | pedido+ambiente | loja.ts#lojaEntregaPacote |
| auto.estorno | carteira, itens em bolsa ou anexo e licença | revogação, dívida ou faltas | J | MR I licença | reversão | pedido+ambiente | loja.ts#lojaEstornaPacote |
| allyCreate | caixa | fundação | J A | R | ordem | C+aliança | alliances.ts#allianceOrder |
| allyWithdraw allyReject allyInvite allyRole allyTransfer allyOpen allyDiplomacy | sem saldo | vínculo, acesso ou diplomacia | J D A | estado | ordem | C+aliança | alliances.ts#allianceOrder |
| join allyRequest allyAccept allyAnswer | vínculo anterior se houver | pedido ou entrada, possível dissolução da casa anterior | J D A | estado R coletivo | mudança | C+aliança | alliances.ts#allianceOrder |
| allyKick allyLeave | vínculo e eventual fundo remanescente | saída ou exclusão da aliança sem membros | J D A | estado R coletivo | desligamento | C+aliança | alliances.ts#exitAlliance |
| give | caixa e sistema | tesouro, pontos e mérito | J A | R M pontos | doação | C+aliança | war.ts#regionOrder |
| help | direito de ajuda | redução da própria fila | J A | tempo | ordem | C+F | war.ts#regionOrder |
| support | tropa de aliado IA | reforço | D J | T | ordem | C+F | war.ts#regionOrder |
| allianceBuy | mérito | bolsa | J | M I | compra | C+item+dia | strategy.ts#buyAlliance |
| allyCouncil.cor allyCouncil.editar allyCouncil.direito | sem saldo | aparência ou permissão | J A | estado | ordem | C+aliança | alliances.ts#ordemCasa |
| allyCouncil.doar | caixa e sistema | tesouro e mérito | J A | R M | doação | C+aliança | alliances.ts#ordemCasa |
| allyCouncil.estudo allyCouncil.obra allyCouncil.reparar | fundo | pesquisa, torre ou reparo | A | R | ordem | C+aliança+alvo | alliances.ts#ordemCasa |
| allyCouncil.vigiar allyCouncil.cercar | caixa individual | vigília ou cerco | J A | R | ordem | C+torre | alliances.ts#ordemCasa |
| allyCouncil.apoiar allyCouncil.erguer allyAid.ajudar | sistema | redução e mérito elegível | J D A | tempo M | ajuda | C+alvo+ajudante | alliances.ts#ordemCasa |
| allyCouncil.meta allyCouncil.chat | sistema | mérito | J A | M | resgate ou prova de chat | C+período+origem | alliances.ts#ordemCasa |
| admin.advanceTime admin.complete | relógio de ensaio | liquidações antecipadas | W J | tempo | intervenção | C+ação+alvo | admin.ts#adminOrder |
| admin.allItems admin.item admin.allResources admin.resource admin.provision | concessão ou conta | conta ou remoção | J | I R | intervenção | C+ação+alvo | admin.ts#adminOrder |
| admin.wound admin.heal admin.troops | exército, feridos ou sistema | alteração dirigida | J | T | intervenção | C+ação+alvo | admin.ts#adminOrder |
| admin.building admin.research admin.tutorial admin.shield admin.repair admin.xp | intervenção | progressão ou efeito | J | nível XP estado | intervenção | C+ação+alvo | admin.ts#adminOrder |
| admin.vigor admin.moedas | ajuste de ensaio | reserva ou carteira | J | vigor MR | intervenção | C+ação+alvo | admin.ts#adminOrder |
| centralIA.criar centralIA.configurar | administração autorizada | governante artificial e saldo configurado | W IA | R T nível | lote salvo | E+ação+assento | castelos-ia.ts#iaOrdem |
| centralIA.desativar centralIA.remover centralIA.ativar centralIA.mover | mundo ou reserva IA | recolhimento, remoção ou reposição | W IA P | R T estado | lote salvo | E+ação+assento | castelos-ia.ts#iaOrdem |
| auto.atividade | sistema | XP do governante | J | XP | meta cruzada | E+dia+tarefa | activities.ts#recordActivity |
| auto.conquista | sistema | pontos VIP | J | pontos VIP | marco novo | E+conquista | perfil.ts#perfilMarcos |
| auto.concessao | sistema | tempo ou pontos VIP | J | tempo pontos | concessão | chave+período | inventory.ts#vipConcessao |
| auto.divida | crédito recebido | quitação de dívida de estorno | J | MR | crédito | carteira.seq+ref | loja.ts#carteiraLanca |
| auto.baixas | tropas em combate | hospital e mortes | P | T | resolução | F+P+classe | war.ts#harm |
| auto.honra | sistema | honra por abates elegíveis | J | honra | combate | F+defensor | rankings.ts#honrar |
| auto.nova | sistema | conta pioneira | J | R I T | origem | E+início | domain.ts#pioneerWorld |
| auto.ingresso | sistema | conta online | J | R I T | criação | E+vaga | ingresso.ts#ingressa |
| auto.saida | tropas e marchas | recolhimento e vaga liberada | J P | T R | desocupação | E+vaga | ingresso.ts#desocupa |
| auto.rival | IA | comandos acima | IA | conforme ordem | turno | E+assento+ordinal | domain.ts#turnBot |
| auto.migracao | estado anterior | esquema vigente | W | todas | leitura | E+revisão | war.ts#migrate |
| auto.reparo | cópia ou partida | restauração de componentes | W | todas | recuperação | E+revisão | recovery.ts#repairSave |
| auto.descarte | fila inválida | recuperação elegível | J | R T I | falha de conclusão | F+erro | recovery.ts#discardJob |

## Limites do inventário

O motor local aceita admin exclusivamente pelo caminho privilegiado. O adaptador online não aceita esse tipo. A central delega a ação de IA validada a iaOrdem. Não existe autorização de cobrança real nesta matriz. Entrega e estorno de pacote são funções internas de ensaio, sem rota de pagamento no servidor atual. Ganhos do mapa, ocorrências de período e retornos dependem da execução de simulate e das condições de cada função.

O mapa identifica responsabilidades. Ele não comprova conservação. Medir em A22.02 o resíduo do sustento fracionado. Em A22.03 separar origens hoje agrupadas em Retorno. Em A22.04 medir perda ao atingir teto de item, em A22.05 o destino do tesouro quando exitAlliance exclui a última casa e em A22.06 a restituição limitada de materiais de forja. Em A22.07 separar administração e IA, inclusive o saldo de partida. Em A22.08 reconciliar também falhas intermediárias, reutilização de vaga e descarte da cópia candidata.
