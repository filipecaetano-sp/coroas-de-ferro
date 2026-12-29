// Jornada do reino: junta num só quadro o que já existe (tutorial, crônicas, objetivos, metas e tarefas do dia), por
// categoria. Não cria prêmio novo: cada recompensa continua sendo paga pela regra de origem. Só leitura, sem tela.
const JORNADA_CATEGORIAS=[
  {id:'historia',nome:'História principal',arte:'medal_book'},{id:'desenvolvimento',nome:'Desenvolvimento',arte:'medal_build'},
  {id:'economia',nome:'Economia',arte:'medal_collect'},{id:'exercito',nome:'Exército',arte:'medal_army'},
  {id:'exploracao',nome:'Exploração',arte:'medal_map'},{id:'aliancas',nome:'Alianças',arte:'medal_alliance'},{id:'opcionais',nome:'Opcionais',arte:'medal_crown'},
]
const obraRotulo=(s:any,i:number)=>s.levels[i]?'Melhorar':'Construir'
// Destino de cada objetivo da campanha: lote, treino ou ponto do mapa.
function jornadaDestino(s:any,q:number){
  if(q===1)return {ir:s.levels[1]?'recolher:0':'lote:1',acao:s.levels[1]?'Recolher':'Construir'}
  if(q===7)return {ir:s.levels[2]?'treinar':'lote:2',acao:s.levels[2]?'Treinar':'Construir'}
  if(q===9)return {ir:'marcha:'+primeiroPosto(s).join(','),acao:'Ir'}
  if(q===10)return {ir:'marchas',acao:'Acompanhar'}
  return {ir:'lote:'+guidance[q],acao:obraRotulo(s,guidance[q])}
}
// O que o próximo nível do castelo libera: orienta sem prometer nada além da tabela UNLOCKS.
function proximoCastelo(s:any){
  const nivel=s.levels[0]+1
  if(nivel>MAX_LEVEL)return null
  const libera=UNLOCKS.map((u:any,i:number)=>({i,...u})).filter((u:any)=>u.nivel===nivel&&!s.levels[u.i]).map((u:any)=>names[u.i])
  return {nivel,libera:[...new Set(libera)] as string[],falta:plan(s,0).req.map(([i,n]:any)=>names[i]+' no nível '+n)}
}
function jornadaView(s:any){
  const itens:any[]=[],add=(cat:string,x:any)=>itens.push({cat,atual:0,alvo:1,pronta:false,recebida:false,...x})
  const v=storyView(s),passo=s.story?.tutorial==='ativo'?storySituacao(s):null,licao=passo?null:storyObjetivo(s)
  if(passo)add('historia',{id:'passo',titulo:passo.objetivo,detalhe:'Capítulo '+passo.capitulo.numero+' · '+passo.capitulo.titulo,atual:passo.indice,alvo:passo.total-1,ir:passo.alvo,acao:passo.tipo==='cerimonia'?'Continuar':'Ir'})
  v.capitulos.forEach((c,i)=>{
    const d=STORY.capitulos[i]
    if(!c.liberado||c.resgatado)return
    const falta=c.objetivos.find(o=>o.atual<o.alvo)
    add('historia',{id:c.id,titulo:d.titulo,detalhe:falta?falta.texto:tratar(s,d.conclusao.texto),atual:c.objetivos.filter(o=>o.atual>=o.alvo).length,alvo:c.objetivos.length,pronta:c.completo,
      recursos:d.premio.recursos,aceleradores:d.premio.acelerador,vip:VIP.fontes.capitulo.pontos[i],receber:{type:'story',payload:{op:'capitulo',id:c.id}},ir:falta&&licao&&licao.passo.startsWith(c.id+':')&&!licao.alvo.startsWith('fila')?licao.alvo:falta?.lote!==undefined?'lote:'+falta.lote:'mapa',acao:falta?.lote===undefined?'Ir':obraRotulo(s,falta.lote)})
  })
  const lista=s.pioneer?chapters:quests,q=quest(s),prontas=storyMissoes(s)
  if(prontas)add('desenvolvimento',{id:'campanha',titulo:prontas>1?prontas+' objetivos cumpridos':lista[s.reward],detalhe:prontas>1?'De "'+lista[s.reward]+'" a "'+lista[s.reward+prontas-1]+'"':'Objetivo cumprido',atual:prontas,alvo:prontas,pronta:true,
    recursos:Array.from({length:prontas},(_,k)=>missionReward({pioneer:s.pioneer,reward:s.reward+k},true)).reduce((a,b)=>a.map((n,i)=>n+b[i])),aceleradores:prontas,itens:missionItemsAhead(s,prontas),receber:{type:'reward',payload:{todas:true}}})
  if(q>=0)add('desenvolvimento',{id:'objetivo',titulo:lista[q],detalhe:'Objetivo '+(q+1)+' de '+lista.length,recursos:missionReward({pioneer:s.pioneer,reward:q},true),aceleradores:1,...(s.pioneer?jornadaDestino(s,q):{ir:'campanha',acao:'Ir'}),
    ...(s.pioneer&&q===7?{atual:Math.min(30,s.trained),alvo:30}:s.pioneer&&q>10?{atual:s.levels[0],alvo:q-8}:{})})
  GOALS.forEach((g,i)=>{
    const m=goalState(s,i)
    if(m.alvo===undefined)return
    add(['desenvolvimento','desenvolvimento','exercito','economia'][i],{id:'meta'+i,titulo:'Meta · '+g.nome,detalhe:g.texto,atual:Math.min(m.valor,m.alvo),alvo:m.alvo,pronta:m.pronta,recursos:m.recursos,itens:{[m.item]:m.qtd},
      receber:{type:'goal',payload:{i}},ir:['lote:0','construir',s.levels[2]?'treinar':'lote:2',s.levels[8]?'pesquisa':'lote:8'][i],acao:i===2&&s.levels[2]?'Treinar':'Ir'})
  })
  // Tarefas do dia: contam pontos para os baús diários, recebidos em Eventos.
  const dia=s.activity?.daily||[],cats=['economia','desenvolvimento','exercito','desenvolvimento','exploracao','exploracao','aliancas','exploracao']
  const ir=['recursos','construir',s.levels[2]?'treinar':'lote:2',s.levels[8]?'pesquisa':'lote:8','mapa','mapa','alianca','mapa']
  const cabe=[true,true,true,s.levels[0]>=UNLOCKS[8].nivel,sum(s.army)>0,sum(s.army)>0,s.region.clan>=0,sum(s.army)>0]
  if(s.levels[0]>=2)dailyTasks.forEach((d,i)=>{
    if(!cabe[i])return
    const alvo=dailyGoal(s,i),atual=Math.min(alvo,dia[i]||0)
    add(cats[i],{id:'dia'+i,titulo:d[0],detalhe:'Tarefa do dia · '+d[2]+' pontos',atual,alvo,recebida:atual>=alvo,ir:ir[i],acao:'Ir',diaria:true})
  })
  if(activityReady(s))add('opcionais',{id:'baus',titulo:'Baús de eventos',detalhe:activityReady(s)+' prontos para receber',atual:1,alvo:1,ir:'eventos',acao:'Ver baús'})
  if(s.pioneer&&!s.won&&s.levels[2])add('exploracao',{id:'acampamento',titulo:'Vença o acampamento próximo',detalhe:'Guarda de 8 soldados, perto da estrada',ir:'marcha:'+primeiroPosto(s).join(','),acao:'Ir'})
  if(s.region.clan<0&&s.levels[0]>=2)add('aliancas',{id:'entrar',titulo:'Entre em uma aliança',detalhe:'Opcional: ajuda em obras e reforços',ir:'alianca',acao:'Ver alianças'})
  if(s.levels[0]>=RULES.legado.castelo){
    const l=s.legado,ativo=l?.ate>s.t,max=RULES.legado.etapas*RULES.legado.projetos.length
    add('desenvolvimento',{id:'legado',titulo:'Legado do reino',detalhe:ativo?RULES.legado.projetos[l.i].nome+' em serviço':'Financie uma obra para os próximos sete dias',atual:sum(l?.obras||[]),alvo:max,ir:'legado',acao:'Ver obras'})
  }
  if(s.human&&s.region.clan>=0&&governors(s).filter(b=>b.human).length>=RULES.alianca.mutirao.minimo){
    const m=mutirao(s,s),c=RULES.alianca.mutirao
    add('aliancas',{id:'mutirao',titulo:'Mutirão das guildas',detalhe:m.ativo?'Ajuda ampliada em pesquisa e cura':'Juntem contribuições de '+c.minimo+' casas nesta semana',atual:Math.min(c.minimo,m.n),alvo:c.minimo,ir:'alianca',acao:'Ver aliança'})
  }
  const estilo=perfilItem('estilos',s.perfil?.estilo)
  if(estilo)estilo.ordens.forEach((o:any,k:number)=>{const atual=Math.min(o.alvo,o.valor(s));add('opcionais',{id:'ordem'+k,titulo:o.texto,detalhe:'Sugestão do estilo '+estilo.nome+' · sem prêmio',atual,alvo:o.alvo,recebida:atual>=o.alvo,ir:o.ir,acao:'Ir'})})
  return JORNADA_CATEGORIAS.map(c=>{const l=itens.filter(x=>x.cat===c.id);return {...c,itens:l,prontas:l.filter(x=>x.pronta).length}}).filter(c=>c.itens.length)
}
const jornadaProntas=(s:any)=>storyMissoes(s)+GOALS.filter((_:any,i:number)=>goalState(s,i).pronta).length+storyView(s).capitulos.filter(c=>c.liberado&&c.completo&&!c.resgatado).length

// ---------- proteção: o que vale agora, até quando e o que a encerra ----------
function protecaoView(s:any){
  const escudo=Math.max(0,s.region.shield-s.t),tregua=Math.max(0,s.region.peace-s.t),iniciante=newcomer(s,s.t)
  const agressor=s.levels[0]<PVP.casteloMinimo&&!iniciante
  return {
    ativa:escudo>0||tregua>0||iniciante,iniciante,escudo,tregua,
    fim:Math.max(s.region.shield,s.region.peace),
    castelo:s.levels[0],casteloMinimo:PVP.casteloMinimo,
    volta:agressor?s.region.hostil+PVP.agressaoMs:0,
    agressaoHoras:PVP.agressaoMs/3600000,
    foraDosMuros:storyMarchas(s).filter((j:any)=>j.kind!=='back').reduce((n:number,j:any)=>n+sum(j.a||[]),0),
  }
}
// Saquear outra cidade encerra escudo, trégua e a proteção de iniciante: a lista do que se perde, para confirmar antes.
function protecaoPerdas(s:any){
  const p=protecaoView(s),r:string[]=[]
  if(p.escudo)r.push('Escudo da Paz')
  if(p.tregua)r.push('Trégua')
  if(p.iniciante)r.push('Proteção de iniciante, por '+p.agressaoHoras+' horas')
  return r
}

// ---------- retorno ao reino: só fatos, comparando a partida salva com a simulada ----------
const RESUMO_MINIMO_MS=1800000
function resumoAusencia(antes:any,depois:any){
  const ausencia=depois.t-antes.t
  if(!(ausencia>=RESUMO_MINIMO_MS))return null
  const ficou=new Set(depois.jobs.map((j:any)=>j.id)),fim=antes.jobs.filter((j:any)=>!ficou.has(j.id)),de=(k:string)=>fim.filter((j:any)=>j.kind===k)
  const r={
    ausencia,
    // Inclui o que estava na agenda e começou e terminou durante a ausência.
    obras:[...new Set([...de('build').filter((j:any)=>!j.demolition),...agendaDe(antes)].map((j:any)=>j.i))].filter((i:any)=>depois.levels[i]>antes.levels[i]).map((i:any)=>({i,nivel:depois.levels[i]})),
    pesquisas:de('tech').map((j:any)=>({i:j.i,nivel:depois.tech[j.i]})),
    treinados:de('train').reduce((n:number,j:any)=>n+sum(j.a),0),
    curados:de('heal').reduce((n:number,j:any)=>n+sum(j.a),0),
    colunas:antes.jobs.filter((j:any)=>j.p&&!depois.jobs.some((x:any)=>x.p&&x.id===j.id)).length,
    producao:[0,1,2,3].map(k=>Math.max(0,collectable(depois,k)-collectable(antes,k))),
    ataques:depois.mail.filter((m:any)=>m.t>antes.t&&m.defending&&!m.sighted).length,
    cartas:(depois.post||[]).filter((m:any)=>m.t>antes.t&&!m.lido).length,
    escudoCaiu:antes.region.shield>antes.t&&depois.region.shield<=depois.t,
  }
  return {...r,vazio:!r.obras.length&&!r.pesquisas.length&&!r.treinados&&!r.curados&&!r.colunas&&!sum(r.producao)&&!r.ataques&&!r.cartas&&!r.escudoCaiu}
}

// ---------- Central de ajuda ----------
// Textos curtos; os números vêm das regras, para nunca divergirem do jogo. ir = destino do botão (ver irPara na interface).
const AJUDA=[
  {id:"inicio",titulo:"Primeiros passos",arte:"medal_city",ir:"missoes",acao:"Ver jornada",texto:()=>["Siga os objetivos de Sir Aldric. Recolha a produção e confira os requisitos antes de ampliar o castelo."]},
  {id:"economia",titulo:"Economia",arte:"medal_collect",ir:"recursos",acao:"Ver produção",texto:()=>["Compare produção e consumo das tropas antes de treinar. O excedente dos itens vai para a reserva da mochila. Confira o estoque antes de pedir ajuda emergencial."]},
  {id:"combate",titulo:"Combate",arte:"medal_target",ir:"mapa",acao:"Ver mapa",texto:()=>["Confira a previsão, as perdas e os leitos livres. Atacar outro reino pode encerrar sua proteção. Leia o aviso da ordem antes de partir."]},
  {id:"hospital",titulo:"Hospital",arte:"item_heal3600",ir:"hospital",acao:"Ver hospital",texto:()=>["Confira os leitos antes de sair. Feridos precisam de cura para voltar à tropa. Confira o custo e o prazo antes de iniciar."]},
  {id:"equipamento",titulo:"Equipamentos",arte:"item_armor",ir:"forja",acao:"Abrir Ferraria",texto:()=>["Guarde as peças da mochila no arsenal. Na Ferraria, confira os atributos e equipe a peça no comandante."]},
  {id:"vip",titulo:"VIP",arte:"medal_crown",ir:"vip",acao:"Ver benefícios",texto:()=>["Os pontos definem seu nível. Confira o prazo ativo e a janela de conclusão grátis. O botão aparece nas filas elegíveis quando resta pouco tempo."]},
  {id:"eventos",titulo:"Eventos",arte:"medal_event",ir:"eventos",acao:"Ver eventos",texto:()=>["Confira o prazo e as metas de cada evento. Resgate os prêmios disponíveis antes da virada do ciclo."]},
  {id:"loja",titulo:"Loja Real",arte:"loja_cesta",ir:"loja",acao:"Visitar loja",texto:()=>["Selecione o produto, confira quantidade, saldo final e cotas antes de confirmar. Abrir uma oferta não faz uma compra. Pagamentos reais estão desligados."]},
  {id:"moeda",titulo:"Moeda Real",arte:"moeda_real",ir:"loja:recompensas",acao:"Ver recompensas",texto:()=>["Resgate moedas em conquistas e eventos elegíveis. Elas não podem ser transferidas. Consulte os lançamentos no extrato da carteira."]},
  {id:"cosmeticos",titulo:"Cosméticos",arte:"medal_crown",ir:"perfil",acao:"Ver perfil",texto:()=>["Retrato, moldura e brasão identificam seu reino. Teste a prévia antes de equipar. Aparências não aumentam o poder militar."]},
  {id:"seguranca",titulo:"Segurança",arte:"item_shield8",ir:"perfil",acao:"Ver perfil",texto:()=>["Não compartilhe dados pessoais no chat. Use bloqueio e denúncia em caso de abuso. Exporte a partida nos ajustes antes de trocar de aparelho. Desinstalar apaga os dados locais."]},
  {id:"faq",titulo:"Perguntas frequentes",arte:"busca_lupa",ir:"mochila",acao:"Ver mochila",texto:()=>["Sumiu uma carga? Confira a reserva. Sem vigor? Aguarde a recuperação ou consulte os contratos. Um acelerador não aparece? Confira o tipo da fila e o saldo do item."]},

  {id:'recursos',titulo:'Recursos',arte:'item_supplies',ir:'recursos',acao:'Ver recursos',texto:()=>['Madeira e comida sustentam obras e tropa; pedra e ferro entram nas construções maiores.','A produção se acumula nas próprias construções. Toque no balão sobre elas, ou recolha tudo de uma vez.','O Mercado troca o recurso que sobra pelo que falta, com uma taxa que diminui a cada nível e um limite por dia.','O Armazém protege uma parte do estoque contra saques.']},
  {id:'territorio',titulo:'Névoa e território',arte:'medal_map',ir:'lote:0',acao:'Ver castelo',texto:()=>['A cidade se abre em três partes. '+REGIOES[0].nome+': desde o início. '+REGIOES[1].nome+': castelo '+REGIOES[1].castelo+'. '+REGIOES[2].nome+': castelo '+REGIOES[2].castelo+'.','No recinto cabem uma construção de cada tipo e as segundas unidades de fazenda, serraria e tenda. Nada do que o castelo exige antes do nível '+REGIOES[1].castelo+' fica sem lugar.','Construção de partida antiga que estava sob a névoa veio para o recinto. Se faltou lote, ela divide o de outra do mesmo tipo, com nível e produção inteiros, e ganha lote próprio quando a região abrir.']},
  {id:'construcoes',titulo:'Castelo e construções',arte:'medal_build',ir:'construir',acao:'Abrir construções',texto:()=>['O castelo limita o nível de tudo: nenhuma construção passa dele.','Obra com até '+Math.round(FREE_SECONDS/60)+' minutos restantes pode ser concluída sem custo pelo medalhão GRÁTIS. O nível VIP amplia esse limite, mesmo com o VIP parado.','Com o VIP ativo, o mesmo medalhão conclui treinamentos: cada fila separada, dentro do tempo do seu nível.','A partir do castelo '+RULES.obras.agendaCastelo+', com os pedreiros ocupados, dá para agendar a próxima melhoria: ela é paga na hora e começa sozinha, mesmo com o jogo fechado. Cabem '+RULES.obras.agenda+' na agenda, ou '+(RULES.obras.agenda+RULES.obras.agendaVip)+' com o VIP ativo.','Cancelar uma obra devolve '+Math.round(ECONOMY.refundRate*100)+'% dos recursos.']},
  {id:'aceleracao',titulo:'Acelerações',arte:'item_speed300',ir:'mochila',acao:'Abrir mochila',texto:()=>['O medalhão dourado GRÁTIS só aparece quando a conclusão não custa nada.','O botão azul Acelerar usa itens da sua mochila. O jogo não vende acelerações.','Acelerações de construção, pesquisa, treino e cura só servem para a fila com o mesmo nome.']},
  {id:'tropas',titulo:'Exército e hospital',arte:'medal_army',ir:'treinar',acao:'Treinar',texto:()=>['Infantaria sai do Quartel. Arqueiros, cavalaria e cerco têm as próprias escolas.','Parte de quem cai em combate volta ferida. O Hospital cura; sem leito, a pessoa se perde.','Tropa consome comida. Se faltar, amplie as fazendas antes de treinar mais.']},
  {id:'marchas',titulo:'Marchas',arte:'medal_map',ir:'mapa',acao:'Abrir mapa',texto:()=>['No mapa, toque em um bosque, campo ou jazida e escolha a tropa. Ela marcha, fica no ponto trabalhando e volta com a carga: mais gente rende mais, até o limite de frentes do ponto.','O ponto é seu enquanto a tropa estiver nele, mas outro reino pode atacá-lo. Quem vence leva parte do colhido; quem perde volta com o que conseguir carregar. Os dois recebem relatório.','Acampamentos têm guarda. A tela de marcha mostra a previsão do combate antes de você confirmar.','Você pode chamar uma coluna de volta a qualquer momento. O relatório chega pelo correio.','Toque numa tropa em marcha para ver composição, carga e hora de chegada. Dali você acelera, ergue o estandarte, muda o destino ou manda recuar de onde ela está.']},
  {id:'busca',titulo:'Busca do reino',arte:'busca_lupa',ir:'busca',acao:'Abrir busca',texto:()=>['No mapa, o botão Buscar encontra criaturas, covis, chefes, acampamentos, recursos, castelos e marcos. Escolha o nível exato ou uma faixa, a dificuldade, a província e a distância.','Localizar leva a câmera até o alvo e o destaca. As setas passam ao próximo da lista.','A busca nunca envia tropa: a marcha só sai quando você confirma.']},
  {id:'cacadas',titulo:'Caçadas',arte:'medal_caca',ir:'pavilhao',acao:'Abrir pavilhão',texto:()=>['A partir do castelo '+CACA.castelo+', criaturas e bandos aparecem no mapa. Toque em uma delas: a tela mostra a guarda, a dificuldade, o vigor pedido e o que a vitória rende.','Combate não tem sorte: a prévia é a conta que vale. A criatura ferida continua ferida, e outra investida logo em seguida encontra menos gente.','Perto da sua cidade há alvos fáceis e difíceis, na medida da sua força. O nível de cada criatura é o mesmo para todo mundo e não muda depois que ela aparece. Os troféus viram materiais e itens no pavilhão.']},
  {id:'vigor',titulo:'Vigor',arte:'medal_stamina',ir:'vigor',acao:'Ver vigor',texto:()=>['Só as caçadas gastam vigor. Ele volta sozinho, 1 ponto a cada '+VIGOR.regeneraMs/60000+' minutos, até '+VIGOR.maximo+', mesmo com o jogo fechado.','O vigor fica reservado durante a marcha e só é gasto quando a luta acontece. Se o alvo sumir ou você voltar antes, ele não é cobrado.','Poções recuperam até '+VIGOR.maximo+', com limite de '+VIGOR.pocaoPorDia+' pontos por dia.']},
  {id:'chefes',titulo:'Chefes do reino',arte:'medal_trombeta',ir:'pavilhao:chefes',acao:'Ver chefes',texto:()=>['Gigantes e reis têm vida própria: o dano de cada assalto fica, e outros reinos também atacam.','O prêmio segue a parte do dano que cada um causou, com faixas iguais para todos. Quem dá o último golpe não ganha mais por isso.','Você pode reunir aliados para um assalto conjunto. O resultado e a partilha chegam pelo correio quando o encontro termina.']},
  {id:'pesquisa',titulo:'Pesquisa',arte:'medal_book',ir:'pesquisa',acao:'Abrir Academia',texto:()=>['A Academia abre no castelo '+UNLOCKS[8].nivel+'. Cada estudo melhora uma área da cidade ou da tropa e vale para sempre.','Só um estudo por vez. Comece pelo que alivia o recurso que mais falta.','São '+ACADEMIA.length+' estudos em seis árvores. A ficha de cada um mostra o que falta e leva direto ao requisito.']},
  {id:'protecao',titulo:'Proteção',arte:'item_shield8',ir:'protecao',acao:'Ver proteção',texto:()=>['Cidade abaixo do castelo '+PVP.casteloMinimo+' que não saqueou ninguém nas últimas '+PVP.agressaoMs/3600000+' horas não pode ser saqueada.','Escudo e trégua protegem a cidade, não as tropas que estão fora dela.','Saquear outra cidade encerra a sua proteção na hora. O jogo sempre pede confirmação antes.']},
  {id:'aliancas',titulo:'Alianças',arte:'medal_alliance',ir:'alianca',acao:'Ver alianças',texto:()=>['Aliança é opcional. Aliados encurtam obras, mandam reforços e dividem território.','Nesta versão local, os outros reinos são conduzidos pelo jogo, e isso aparece no perfil deles.']},
  {id:'inventario',titulo:'Inventário e correio',arte:'medal_bag',ir:'mochila',acao:'Abrir mochila',texto:()=>['Pacotes de recursos, acelerações e escudos ficam na mochila até você usar.','Presentes chegam pelo correio e não somem enquanto não forem recebidos.']},
  {id:'missoes',titulo:'Jornada do reino',arte:'medal_book',ir:'missoes',acao:'Abrir jornada',texto:()=>['A jornada reúne história, metas e tarefas do dia. Receber tudo paga cada recompensa uma única vez.','Objetivos cumpridos fora de ordem contam do mesmo jeito.']},
  {id:'identidade',titulo:'Identidade e brasão',arte:'medal_crown',ir:'perfil',acao:'Abrir perfil',texto:()=>['Nome, retrato, brasão, moldura e estilo podem ser trocados quando quiser, sem custo.','O estilo de governo muda apenas o emblema e as sugestões. Não dá bônus nem fecha caminhos.','A data de nascimento não é guardada: o aparelho registra só a faixa de idade, fora do perfil público.']},
]
const ajudaTema=(id:string)=>AJUDA.find(a=>a.id===id)
