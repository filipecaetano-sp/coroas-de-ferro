// Narrativa "A Coroa de Ferro": abertura, livro do reinado (os seis capítulos do tutorial) e crônicas. Só dados e regras, sem tela.
// Uma única voz conta tudo: Sir Aldric. O avanço vem do estado real da partida; s.story guarda apenas o que o estado
// não conta (cenas vistas, passos já cumpridos e prêmios recebidos). Rivais não têm s.story e não participam.
// Os números dos prêmios ficam em RULES.historia. Textos usam o tratamento do jogador: {meu senhor|minha senhora}.
const storyObra=(i:number,n:number)=>(s:any)=>Math.min(n,s.levels[i])
const storyCastelo=(n:number,texto='Castelo no nível '+n)=>({texto,alvo:n,lote:0,valor:storyObra(0,n)})
const storyPremio=(i:number)=>({recursos:RULES.historia.capitulos[i].recursos,acelerador:RULES.historia.capitulos[i].acelerador})
const STORY_VERSAO=2
const STORY={
  conselheiro:{id:'aldric',nome:'Sir Aldric',cargo:'Conselheiro da Coroa',rostos:['neutra','satisfeita','preocupada','determinada','solene','comemorativa']},
  // Abertura curta, falada sobre a cidade. Dura poucos segundos e pode ser pulada no primeiro toque.
  abertura:[
    {rosto:'solene',plano:'vale',texto:'Durante anos, estas muralhas protegeram nosso povo.'},
    {rosto:'preocupada',plano:'muro',texto:'Mas nenhuma fortaleza permanece de pé sem trabalhadores, alimento e soldados.'},
    {rosto:'determinada',plano:'castelo',texto:'Hoje começa o seu reinado, {meu senhor|minha senhora}. {reino} espera por {nome}.'},
  ],
  cerimonia:{rosto:'comemorativa',texto:'Quando chegamos aqui havia cinza e silêncio. Hoje há pão, muro e guarda. {Meu senhor|Minha senhora}, o vale já sabe de quem é esta casa.'},
  // Saudação na volta: conforme o que houve e o tempo longe. Dentro de cada grupo, muda de um dia para o outro.
  retorno:{rosto:'satisfeita',texto:'Que bom ver {o senhor|a senhora} de volta. Enquanto esteve fora:',
    ataque:['Ainda bem que voltou, {meu senhor|minha senhora}. Tivemos visita armada. Isto é o que apurei:','Segurei o que pude na sua ausência. Houve combate às nossas portas:'],
    curta:['Que bom ver {o senhor|a senhora} de volta. Enquanto esteve fora:','Mantive as contas em dia. Eis o que aconteceu:','O reino não dormiu. Veja o que avançou:'],
    longa:['Faz dias que a sua cadeira está vazia, {meu senhor|minha senhora}. Guardei tudo anotado:','Acendemos o fogo do salão todas as noites, à sua espera. Eis o que houve:']},
  // "História da Coroa": opcional, aberta pelo Livro do reinado.
  prologo:[
    {arte:'prologo_1',titulo:'A noite em que a Coroa se partiu',texto:'Eu estava de guarda quando o velho rei morreu sem herdeiro. A Coroa de Ferro rachou sobre o peito dele, e ninguém ousou recolher os pedaços.'},
    {arte:'prologo_2',titulo:'Os reinos separados',texto:'Cada casa levou um fragmento e chamou aquilo de trono. Vi irmãos marcharem contra irmãos enquanto as fronteiras ficavam sem sentinela.'},
    {arte:'prologo_3',titulo:'Tambores na montanha',texto:'Quando os reinos brigam, as tribos orcs contam os nossos mortos. Os fortes abandonados voltaram a ter fogo, e não é fogo nosso.'},
    {arte:'prologo_4',titulo:'O castelo que restou',texto:'Este castelo não caiu porque alguém ficou. Agora há quem o governe, e eu continuo de guarda.'},
  ],
  livro:[
    {id:'identidade',numero:'I',titulo:'A identidade da Coroa',texto:'Um reino precisa saber a quem seguir. Diga-me o seu nome e o nome destas terras.'},
    {id:'trono',numero:'II',titulo:'A ascensão ao trono',texto:'O trono estava vazio fazia anos. Venha ver o que lhe cabe.'},
    {id:'reconstrucao',numero:'III',titulo:'A reconstrução do reino',texto:'Antes de estandartes, telhados e pão.'},
    {id:'defesa',numero:'IV',titulo:'A defesa da Coroa',texto:'Quem tem celeiro precisa de muro, e quem tem muro precisa de gente sobre ele.'},
    {id:'muralhas',numero:'V',titulo:'Além das muralhas',texto:'O vale não termina no nosso portão. O perigo também não.'},
    {id:'reinado',numero:'VI',titulo:'Um novo reinado',texto:'O povo quer ver quem reergueu esta casa.'},
  ],
  // Passo: id estável, capítulo, dependências (req), evento que o conclui e o que mostrar em cada situação.
  // A condição de conclusão está em STORY_FEITO; a situação (pronto, em andamento, falta recurso...) em storySituacao.
  passos:[
    {id:'identidade',cap:'identidade',tipo:'registro',req:[],evento:'perfil',objetivo:'Apresente-se ao reino',rosto:'solene',texto:'Diga-me o seu nome, para que eu o anuncie nas muralhas.'},
    {id:'castelo',cap:'trono',tipo:'ver',req:['identidade'],evento:'visto',alvo:'lote:0',objetivo:'Toque no castelo',rosto:'neutra',texto:'Este castelo é o que nos restou, {meu senhor|minha senhora}. É por ele que vamos recomeçar. Toque nele.'},
    {id:'serraria',cap:'reconstrucao',tipo:'construir',lote:1,req:['castelo'],evento:'obra',objetivo:'Construa a serraria',rosto:'determinada',
      texto:'Sem madeira não há telhado, ponte nem lança. Comece pela serraria.'},
    {id:'madeira',cap:'reconstrucao',tipo:'coletar',lote:1,recurso:0,req:['serraria'],evento:'coleta',objetivo:'Recolha a madeira',rosto:'satisfeita',
      texto:'As primeiras toras estão cortadas. Recolha-as antes que a chuva as apodreça.'},
    {id:'fazenda',cap:'reconstrucao',tipo:'construir',lote:5,req:['madeira'],evento:'obra',objetivo:'Construa a fazenda',rosto:'neutra',
      texto:'Serradores com fome não serram por muito tempo. O povo precisa de uma fazenda.'},
    {id:'missoes',cap:'reconstrucao',tipo:'recompensa',minimo:3,req:['fazenda'],evento:'recompensa',objetivo:'Receba as recompensas da jornada',rosto:'satisfeita',
      texto:'Cada obra sua é lembrada. As casas fiéis mandaram o que podiam: receba.'},
    {id:'tenda',cap:'defesa',tipo:'construir',lote:16,req:['missoes'],evento:'obra',objetivo:'Construa a tenda militar',rosto:'determinada',
      texto:'Há gente disposta a lutar por nós, dormindo no barro. Dê-lhes uma tenda.'},
    {id:'muralha',cap:'defesa',tipo:'construir',lote:12,req:['tenda'],evento:'obra',objetivo:'Construa a muralha',rosto:'preocupada',
      texto:'Vi pegadas de batedores orcs perto do rio. Quero um muro antes da próxima lua.'},
    {id:'nivel2',cap:'defesa',tipo:'melhorar',lote:0,nivel:2,req:['muralha'],evento:'obra',objetivo:'Castelo no nível 2',rosto:'determinada',
      texto:'Nada no reino cresce além do castelo. Amplie-o e poderemos erguer um quartel.'},
    {id:'quartel',cap:'defesa',tipo:'construir',lote:2,req:['nivel2'],evento:'obra',objetivo:'Construa o quartel',rosto:'neutra',
      texto:'Coragem temos. Falta quem a ensine a segurar um escudo. Erga o quartel.'},
    {id:'treinar',cap:'defesa',tipo:'treinar',lote:2,unidade:0,minimo:10,req:['quartel'],evento:'treino',objetivo:'Treine 10 soldados',rosto:'determinada',
      texto:'Dez voluntários esperam no pátio. Treine-os, e o vale saberá que há guarda outra vez.'},
    {id:'marcha',cap:'muralhas',tipo:'marcha',acao:'gather',req:['treinar'],evento:'marcha',objetivo:'Busque madeira no vale',rosto:'neutra',
      texto:'Há um bosque a poucos passos do portão. Escolha os soldados: eles vão até lá, ficam cortando madeira e só voltam com a carga cheia.'},
    {id:'acampamento',cap:'muralhas',tipo:'marcha',acao:'attack',minimo:10,req:['marcha'],evento:'vitoria',objetivo:'Vença o acampamento próximo',rosto:'preocupada',
      texto:'Bandidos acamparam perto da estrada. São poucos. Dez dos nossos bastam, se formos agora.'},
    {id:'cerimonia',cap:'reinado',tipo:'cerimonia',req:['acampamento'],evento:'premio',objetivo:'Receba a homenagem do reino',rosto:'comemorativa',
      texto:'O povo está no pátio, {meu senhor|minha senhora}. Eles vieram ver quem reergueu esta casa.'},
  ],
  // Frases por situação, usadas quando o passo ainda não pode avançar como está escrito.
  apoio:{
    gratis:{rosto:'satisfeita',texto:'Falta pouco nesta obra. Toque no medalhão GRÁTIS e os pedreiros terminam agora, sem custo.',objetivo:'Conclua a obra sem custo'},
    obra:{rosto:'neutra',texto:'Os pedreiros já trabalham. Aguarde ou use uma aceleração.',objetivo:'Obra em andamento'},
    fila:{rosto:'neutra',texto:'Os pedreiros ainda estão em outra obra. Assim que terminarem, seguimos.',objetivo:'Aguarde a obra atual'},
    treino:{rosto:'satisfeita',texto:'Os recrutas já estão no pátio. Aguarde o fim do treino ou use uma aceleração.',objetivo:'Treino em andamento'},
    recolher:{rosto:'neutra',texto:'Falta {recurso} para o próximo passo, e há produção pronta. Recolha.',objetivo:'Recolha {recurso}'},
    missao:{rosto:'satisfeita',texto:'Falta {recurso}, mas há recompensas da jornada à sua espera.',objetivo:'Receba as recompensas'},
    mochila:{rosto:'neutra',texto:'Falta {recurso}. Há mantimentos guardados na mochila; abra e use.',objetivo:'Use um pacote da mochila'},
    socorro:{rosto:'preocupada',texto:'Falta {recurso}. Posso pedir socorro às casas fiéis.',objetivo:'Peça socorro'},
    volta:{rosto:'neutra',texto:'A coluna volta com carga. Quando ela entrar pelo portão, teremos {recurso}.',objetivo:'Aguarde a coluna'},
    espera:{rosto:'neutra',texto:'Falta {recurso}. A produção da cidade cobre isso em pouco tempo.',objetivo:'Aguarde a produção'},
    semTropa:{rosto:'preocupada',texto:'Não há soldados suficientes na cidade. Treine mais alguns antes de sair.',objetivo:'Treine mais soldados'},
    indo:{rosto:'neutra',texto:'A coluna está na estrada. Acompanhe pelo mapa; ela volta sozinha.',objetivo:'Acompanhe a marcha'},
    coletando:{rosto:'satisfeita',texto:'Chegaram e já cortam madeira. O ponto é nosso enquanto ficarem, mas outro senhor pode atacá-lo. Se quiser, chame-os de volta antes.',objetivo:'Acompanhe a coleta'},
    voltando:{rosto:'satisfeita',texto:'Os nossos estão voltando com o que conseguiram carregar.',objetivo:'Aguarde o retorno'},
    livre:{rosto:'neutra',texto:'Seguimos quando quiser. Eu guardo o lugar onde paramos.',objetivo:'Continue quando quiser'},
  } as Record<string,any>,
  // Tutoriais contextuais: um por vez, só quando a mecânica já existe para o jogador. ajuda = tema da Central de ajuda.
  dicas:[
    {id:'dica_identidade',rosto:'solene',texto:'O reino cresce e ainda não sei como anunciar o seu nome. Quer escolher nome, rosto e brasão?',alvo:'perfil',acao:'Escolher',ajuda:'identidade'},
    {id:'dica_correio',rosto:'satisfeita',texto:'Chegaram cartas com presentes. O que vier por elas só é seu depois de receber.',alvo:'correio',acao:'Abrir correio',ajuda:'inventario'},
    {id:'dica_cronica',rosto:'comemorativa',texto:'Mais um capítulo do seu reinado está completo. Há prêmio à sua espera.',alvo:'cronica',acao:'Ver capítulo',ajuda:'missoes'},
    {id:'dica_hospital',rosto:'preocupada',texto:'Temos feridos e nenhum leito. Com um hospital, eles voltam à tropa em vez de definhar.',alvo:'lote:3',acao:'Ver hospital',ajuda:'tropas'},
    {id:'dica_curar',rosto:'preocupada',texto:'Há feridos no hospital. A cura custa pouco e devolve soldados já treinados.',alvo:'hospital',acao:'Curar',ajuda:'tropas'},
    {id:'dica_mochila',rosto:'neutra',texto:'O que você recebe fica na mochila até ser usado. Guarde as acelerações longas para obras longas.',alvo:'mochila',acao:'Abrir mochila',ajuda:'inventario'},
    {id:'dica_acelerar',rosto:'neutra',texto:'Esta obra vai demorar. Uma aceleração da mochila encurta a espera.',alvo:'acelerar',acao:'Ver obra',ajuda:'aceleracao'},
    {id:'dica_vip',rosto:'satisfeita',texto:'O seu prestígio abre portas: há um presente VIP por dia, sem custo.',alvo:'vip',acao:'Ver VIP',ajuda:'aceleracao'},
    {id:'dica_patio',rosto:'solene',texto:'A tropa que fica na cidade entra em forma no pátio das armas. Toque nela para ver quem está pronto, quem marcha e quem se cura.',alvo:'patio',acao:'Ver pátio',ajuda:'tropas'},
    {id:'dica_coleta',rosto:'neutra',texto:'O que falta no armazém costuma sobrar no mapa. Mande uma coluna a um ponto de coleta; ela colhe e volta sozinha.',alvo:'mapa',acao:'Abrir mapa',ajuda:'recursos'},
    {id:'dica_vip_filas',rosto:'satisfeita',texto:'Com o VIP ativo, treino e cura que faltem pouco também terminam sem custo, como as obras. Quanto maior o nível, maior esse tempo.',alvo:'vip',acao:'Ver VIP',ajuda:'aceleracao'},
    {id:'dica_protecao',rosto:'determinada',texto:'Reino novo não pode ser saqueado antes do castelo '+RULES.protecao.casteloMinimo+'. Use esse tempo para erguer muro, hospital e tropa.',alvo:'protecao',acao:'Ver proteção',ajuda:'protecao'},
    {id:'dica_pesquisa',rosto:'determinada',texto:'A Academia está de portas abertas. Um estudo por vez, e cada um vale para sempre.',alvo:'pesquisa',acao:'Pesquisar',ajuda:'pesquisa'},
    {id:'dica_arvore',rosto:'satisfeita',texto:'Os estudos se ramificam em seis árvores. Quem escolhe um caminho chega mais longe do que quem prova de tudo.',alvo:'academia',acao:'Ver as árvores',ajuda:'pesquisa'},
    {id:'dica_marcha',rosto:'neutra',texto:'Nossa tropa está na estrada. No mapa, toque nela: dá para apressar, reforçar ou mandar voltar de onde estiver.',alvo:'marchas',acao:'Ver marchas',ajuda:'marchas'},
    {id:'dica_busca',rosto:'determinada',texto:'O reino é largo para procurar a pé. Diga o que quer e o nível, e meus batedores apontam o lugar.',alvo:'busca',acao:'Abrir busca',ajuda:'busca'},
    {id:'dica_alianca',rosto:'neutra',texto:'Outros reinos do vale formam alianças. Quem tem amigos termina obras mais cedo. A escolha é sua.',alvo:'alianca',acao:'Ver alianças',ajuda:'aliancas'},
    {id:'dica_espiao',rosto:'preocupada',texto:'Antes de atacar, mande um só homem olhar. Um batedor conta o que há atrás do muro.',alvo:'mapa',acao:'Abrir mapa',ajuda:'marchas'},
    {id:'dica_armadilha',rosto:'determinada',texto:'A muralha comporta armadilhas. Elas lutam por nós mesmo quando a tropa está fora.',alvo:'lote:12',acao:'Ver muralha',ajuda:'protecao'},
    {id:'dica_forja',rosto:'satisfeita',texto:'A Ferraria já aceita encomendas. Peças de equipamento valem para todas as suas tropas.',alvo:'forja',acao:'Ver ferraria',ajuda:'tropas'},
    {id:'dica_escudo',rosto:'neutra',texto:'O Escudo da Paz impede saques à cidade. Atacar outro senhor o desfaz na hora.',alvo:'escudo',acao:'Ver proteção',ajuda:'protecao'},
  ],
  capitulos:[
    {id:'cap1',titulo:'VII. Fumaça nas chaminés',castelo:1,
      abertura:{rosto:'neutra',texto:'Todo reino começa com um teto, um campo e um muro. O nosso não será diferente.'},
      conclusao:{rosto:'satisfeita',texto:'Contei doze chaminés acesas esta noite. As famílias estão voltando.'},
      objetivos:[storyCastelo(2),
        {texto:'Serraria construída',alvo:1,lote:1,valor:storyObra(1,1)},
        {texto:'Fazenda construída',alvo:1,lote:5,valor:storyObra(5,1)},
        {texto:'Muralha erguida',alvo:1,lote:12,valor:storyObra(12,1)}],
      premio:storyPremio(0)},
    {id:'cap2',titulo:'VIII. Pedra sobre pedra',castelo:2,
      abertura:{rosto:'preocupada',texto:'Os tambores soam mais perto à noite. Muro alto não assusta orc, mas deixa criança dormir.'},
      conclusao:{rosto:'satisfeita',texto:'Encostei a mão no muro novo. Ele não treme. Nós também não.'},
      objetivos:[storyCastelo(4),
        {texto:'Muralha no nível 3',alvo:3,lote:12,valor:storyObra(12,3)},
        {texto:'Hospital construído',alvo:1,lote:3,valor:storyObra(3,1)}],
      premio:storyPremio(1)},
    {id:'cap3',titulo:'IX. Estandartes no pátio',castelo:4,
      abertura:{rosto:'determinada',texto:'Muros não detêm ninguém para sempre. Dê-me gente treinada e eu lhe dou um exército.'},
      conclusao:{rosto:'comemorativa',texto:'Hoje passei a tropa em revista. Ninguém baixou os olhos.'},
      objetivos:[storyCastelo(5),
        {texto:'Quartel no nível 4',alvo:4,lote:2,valor:storyObra(2,4)},
        {texto:'Campo de arqueiros construído',alvo:1,lote:9,valor:storyObra(9,1)},
        {texto:'Soldados de infantaria treinados',alvo:100,lote:2,valor:(s:any)=>s.trained}],
      premio:storyPremio(2)},
    {id:'cap4',titulo:'X. A estrada além do portão',castelo:5,
      abertura:{rosto:'neutra',texto:'Os outros senhores do vale já ouviram falar de {reino}. Melhor que nos vejam na estrada do que atrás da porta.'},
      conclusao:{rosto:'satisfeita',texto:'Nossas colunas foram longe e voltaram. Isso, no vale, vale mais que ameaça.'},
      objetivos:[storyCastelo(6),
        {texto:'Acampamento próximo vencido',alvo:1,valor:(s:any)=>+!!s.won},
        {texto:'Marchas enviadas',alvo:5,valor:(s:any)=>s.region.dispatches}],
      premio:storyPremio(3)},
    {id:'cap5',titulo:'XI. Os fragmentos da Coroa',castelo:6,
      abertura:{rosto:'solene',texto:'As grandes casas voltaram os olhos para cá. Cada uma guarda um pedaço da Coroa e teme quem possa reuni-los.'},
      conclusao:{rosto:'comemorativa',texto:'A Coroa ainda não tem dono. Mas hoje, no vale, já se diz o seu nome sem baixar a voz.'},
      objetivos:[storyCastelo(8),
        {texto:'Embaixada construída',alvo:1,lote:14,valor:storyObra(14,1)},
        {texto:'Soldados de infantaria treinados',alvo:500,lote:2,valor:(s:any)=>s.trained}],
      premio:storyPremio(4)},
  ],
}
const STORY_ESTADOS=['ativo','pulado','concluido']
const storyMarchas=(s:any)=>s.jobs.filter((j:any)=>j.p)
// Início da campanha: castelo e baluarte prontos. Qualquer coisa além disso mostra que a partida já andou.
const storyJogou=(s:any)=>s.reward>0||s.trained>0||s.id>0||s.jobs.length>0||s.ledger.length>0||s.levels.some((l:number,i:number)=>l>(i===0||i===13?1:0))
// O que o estado real já comprova: objetivo antecipado conta, na ordem que for.
const STORY_FEITO:Record<string,(s:any)=>any>={
  identidade:s=>s.perfil?.registrado,
  castelo:s=>s.levels[1]>0||s.jobs.length>0,
  serraria:s=>s.levels[1]>0,
  madeira:s=>s.taken||s.levels[0]>=2,
  fazenda:s=>s.levels[5]>0,
  missoes:s=>s.reward>=3,
  tenda:s=>s.levels[16]>0,
  muralha:s=>s.levels[12]>0,
  nivel2:s=>s.levels[0]>=2,
  quartel:s=>s.levels[2]>0,
  treinar:s=>s.trained>=10,
  marcha:s=>s.won||s.region.dispatches>0&&!storyMarchas(s).length,
  acampamento:s=>s.won,
}
const storyPrecisaAcelerar=(s:any)=>s.jobs.find((j:any)=>['build','tech','train'].includes(j.kind)&&j.end-s.t>vipGratis(s)*1000&&j.end-s.t>600000)
const STORY_DICA:Record<string,(s:any)=>any>={
  dica_identidade:s=>s.perfil&&!s.perfil.registrado&&s.perfil.convite,
  dica_correio:s=>(s.post||[]).some(postPendente),
  dica_cronica:s=>storyCronicaPronta(s),
  dica_hospital:s=>sum(s.hurt)>0&&!s.levels[3]&&s.levels[0]>=2,
  dica_curar:s=>sum(s.hurt)>0&&s.levels[3]>0&&!s.jobs.some((j:any)=>j.kind==='heal'),
  dica_mochila:s=>Object.keys(s.inventory||{}).length>0,
  dica_acelerar:s=>storyPrecisaAcelerar(s)&&itemCatalog.some((d:any)=>d.kind==='speed'&&itemCount(s,d.id)>0),
  dica_vip:s=>s.vip&&vipView(s).diarioDisponivel,
  dica_patio:s=>s.levels[0]>=2&&sum(s.army)>=20,
  dica_coleta:s=>s.levels[0]>=3&&sum(s.army)>=20&&s.region.dispatches<3&&!s.jobs.some((j:any)=>j.p),
  dica_vip_filas:s=>s.vip&&vipAtivo(s)&&s.levels[0]>=2&&s.jobs.some((j:any)=>j.kind==='train'||j.kind==='heal'),
  dica_protecao:s=>s.levels[0]>=3&&s.levels[0]<PVP.casteloMinimo,
  dica_pesquisa:s=>s.levels[8]>0&&!sum(s.tech)&&!s.jobs.some((j:any)=>j.kind==='tech'),
  dica_arvore:s=>s.levels[8]>=3&&sum(s.tech)>=3,
  dica_marcha:s=>s.levels[0]>=3&&s.region.dispatches>=2&&s.jobs.some((j:any)=>j.p&&j.kind==='out'&&j.end-s.t>20000),
  dica_busca:s=>s.levels[0]>=CACA.castelo&&s.won,
  dica_alianca:s=>s.levels[0]>=4&&s.region.clan<0,
  dica_espiao:s=>s.levels[0]>=5&&s.won&&sum(s.army)>0,
  dica_armadilha:s=>s.levels[12]>=2&&!s.traps&&trapCapacity(s)>0,
  dica_forja:s=>s.levels[FERRARIA]>0,
  dica_escudo:s=>itemCount(s,'shield24')+itemCount(s,'shield8')+itemCount(s,'shield1')>0,
}
function storyNew(){return {versao:STORY_VERSAO,prologo:false,tutorial:'ativo',feitos:[] as string[],premio:false,capitulos:[] as string[]}}
// Partida sem s.story: quem já jogou (ou está na campanha clássica) não é obrigado a nada.
function storyFrom(s:any){
  return !s.pioneer||storyJogou(s)?{...storyNew(),prologo:true,tutorial:'pulado',premio:true}:storyNew()
}
// Save de 0.61 e 0.62: o roteiro mudou, o progresso não volta. Quem já tinha cumprido tudo o que se pedia continua
// com o prêmio à disposição, sem ganhar tarefa nova; quem estava no meio segue do primeiro passo que falta.
const STORY_ANTIGOS=['castelo','recursos','serraria','fazenda','coletar','missoes','tenda','muralha','suprimentos','acelerar','nivel2','gratis','soldo','quartel','treinar','mapa','marcha']
function storyMigrate(s:any){
  const x=s.story
  if(!x||x.versao===STORY_VERSAO)return
  if(!Array.isArray(x.feitos))return
  const marca=(id:string)=>{if(!x.feitos.includes(id))x.feitos.push(id)}
  if(STORY_ANTIGOS.every(id=>x.feitos.includes(id)))marca('acampamento')
  if(x.prologo||x.feitos.length||storyJogou(s)){marca('identidade');x.prologo=true}
  x.versao=STORY_VERSAO
}
function validStory(x:any){
  const textos=(a:any)=>Array.isArray(a)&&a.every(v=>typeof v==='string')&&new Set(a).size===a.length
  return !!x&&x.versao===STORY_VERSAO&&typeof x.prologo==='boolean'&&STORY_ESTADOS.includes(x.tutorial)&&typeof x.premio==='boolean'&&textos(x.feitos)&&textos(x.capitulos)&&
    (x.pacote===undefined||typeof x.pacote==='boolean')&&(x.semDicas===undefined||typeof x.semDicas==='boolean')&&(x.soEssencial===undefined||typeof x.soEssencial==='boolean')&&
    (x.conselhos===undefined||validConselhos(x.conselhos))&&(x.marcos===undefined||validConselhoMarcos(x.marcos))&&(x.historico===undefined||validHistorico(x.historico))
}
const storyDone=(s:any,feitos:string[],id:string)=>feitos.includes(id)||!!STORY_FEITO[id]?.(s)
function storyMark(s:any,id:string){if(s.story&&!s.story.feitos.includes(id))s.story.feitos.push(id)}
const storyPassos=STORY.passos.filter(p=>p.tipo!=='cerimonia')
// Grava o que já foi cumprido: demolir ou agir fora de ordem depois não desfaz o passo.
function storySync(s:any){
  perfilMarcos(s)
  if(!s.story)return
  for(const p of storyPassos)if(storyDone(s,s.story.feitos,p.id))storyMark(s,p.id)
  // Retomou depois de pular (pacote já enviado): ao terminar os passos, o tutorial se encerra sozinho.
  const x=s.story
  if(x.tutorial==='ativo'&&x.premio&&storyPassos.every(p=>x.feitos.includes(p.id)))x.tutorial='concluido'
}
const storyIndice=(s:any,x:any)=>x.tutorial==='concluido'?-1:storyPassos.findIndex(p=>!storyDone(s,x.feitos,p.id))
const storyCronicaPronta=(s:any)=>{const x=s.story;return !!x&&x.tutorial!=='ativo'&&STORY.capitulos.some((c,i)=>!x.capitulos.includes(c.id)&&s.levels[0]>=c.castelo&&(!i||x.capitulos.includes(STORY.capitulos[i-1].id))&&c.objetivos.every((o:any)=>o.valor(s)>=o.alvo))}

// ---------- situação do passo: o que o jogador pode fazer agora, e por quê ----------
// alvo: 'lote:i', 'gratis:id', 'fila:id', 'recolher:k', 'missao', 'cronica', 'mochila', 'socorro', 'treinar', 'marcha:x,y', 'registro', 'cerimonia'.
const STORY_RECURSOS=['madeira','comida','pedra','ferro']
function storyMissoes(s:any){const q=quest(s);return Math.max(0,(q<0?(s.pioneer?chapters:quests).length:q)-s.reward)}
function storyApoio(s:any,custo:number[]):any{
  const falta=custo.map((v,k)=>Math.max(0,v-s.r[k])),k=falta.findIndex(v=>v>0)
  if(k<0)return null
  const recurso=STORY_RECURSOS[k],dado=(chave:string,alvo:string,extra:any={})=>({estado:'falta',chave,alvo,recurso,falta,...extra})
  if(collectable(s,k)>=Math.min(falta[k],20)&&collectable(s,k)>0)return dado('recolher','recolher:'+k)
  if(storyMissoes(s))return dado('missao','missao')
  if(['wood','food','stone','iron'].some((n,i)=>i===k&&itemCatalog.some((d:any)=>d.id.startsWith(n)&&itemCount(s,d.id)>0))||itemCount(s,'supplies')>0&&k<3)return dado('mochila','mochila')
  const volta=storyMarchas(s).find((j:any)=>j.kind==='back'&&j.loot?.[k]>0)
  if(volta)return dado('volta','fila:'+volta.id,{fim:volta.end})
  if(s.t>=s.aid&&sum(aidPlan(s))>0)return dado('socorro','socorro')
  const hora=rate(s,k)
  return dado('espera',['lote:1','lote:5','lote:6','lote:7'][k],hora>0?{fim:s.t+Math.ceil((falta[k]-collectable(s,k))/hora*3600000)}:{bloqueio:'sem produção de '+recurso})
}
// Bosque seguro para a primeira marcha: o do início, se ainda estiver livre e perto; senão, o depósito livre mais próximo.
function storyColeta(s:any){
  const livre=(p:any)=>inRealm(p)&&!(s.used[String(p)]>s.t)&&tile(p).k>=0&&tile(p).k<4&&nodeStock(s,p,s.t)>=50&&!pontoOcupado(s,p)
  const perto=(p:any)=>Math.hypot(p[0]-s.base[0],p[1]-s.base[1])
  if(livre(starterWood)&&perto(starterWood)<=12)return starterWood.slice()
  let melhor:any=null
  for(let dx=-12;dx<=12;dx++)for(let dy=-12;dy<=12;dy++){const p=[s.base[0]+dx,s.base[1]+dy];if(livre(p)&&(!melhor||perto(p)<perto(melhor)))melhor=p}
  return melhor||starterWood.slice()
}
function storyPassoEstado(s:any,p:any):any{
  if(p.tipo==='registro')return {estado:'pronto',alvo:'registro'}
  if(p.tipo==='ver')return {estado:'pronto',alvo:p.alvo}
  if(p.tipo==='cerimonia')return {estado:'pronto',alvo:'cerimonia'}
  if(p.tipo==='construir'||p.tipo==='melhorar'){
    const obras=s.jobs.filter((j:any)=>j.kind==='build'),minha=obras.find((j:any)=>j.i===p.lote)
    if(minha)return freeFinish(s,minha)?{estado:'andamento',chave:'gratis',alvo:'gratis:'+minha.id,fim:minha.end}:{estado:'andamento',chave:'obra',alvo:'fila:'+minha.id,fim:minha.end}
    if(obras.length>=buildLimit(s)){const j=obras.slice().sort((a:any,b:any)=>a.end-b.end)[0];return freeFinish(s,j)?{estado:'fila',chave:'gratis',alvo:'gratis:'+j.id,fim:j.end}:{estado:'fila',chave:'fila',alvo:'fila:'+j.id,fim:j.end}}
    return storyApoio(s,plan(s,p.lote).cost)||{estado:'pronto',alvo:'lote:'+p.lote}
  }
  if(p.tipo==='coletar'){
    if(collectable(s,p.recurso)>0)return {estado:'pronto',alvo:'recolher:'+p.recurso}
    const hora=rate(s,p.recurso)
    return {estado:'espera',chave:'espera',recurso:STORY_RECURSOS[p.recurso],alvo:'lote:'+p.lote,...(hora>0?{fim:s.t+Math.ceil(3600000/hora)}:{bloqueio:'sem produção'})}
  }
  if(p.tipo==='recompensa')return storyMissoes(s)?{estado:'pronto',alvo:'missao',atual:s.reward,total:p.minimo}:{estado:'espera',chave:'livre',alvo:'missao',bloqueio:'nenhuma recompensa pronta'}
  const treino=s.jobs.find((j:any)=>j.kind==='train'&&j.i===0)
  const treinar=(n:number,chave?:string)=>treino?{estado:'andamento',chave:'treino',alvo:'fila:'+treino.id,fim:treino.end}:storyApoio(s,train(s,0,n).cost)||{estado:chave?'falta':'pronto',alvo:'treinar',...(chave?{chave}:{})}
  if(p.tipo==='treinar')return treinar(Math.max(1,p.minimo-s.trained))
  // marcha
  const posto=primeiroPosto(s),alvo=p.acao==='attack'?posto:storyColeta(s),colunas=storyMarchas(s),minha=colunas.find((j:any)=>j.kind!=='back'&&(p.acao!=='attack'||same(j.p,posto)))||colunas[0]
  if(minha)return {estado:'andamento',chave:minha.kind==='back'?'voltando':minha.kind==='hold'?'coletando':'indo',alvo:'fila:'+minha.id,fim:minha.end}
  const minimo=p.minimo||1
  if(sum(s.army)<minimo)return treinar(minimo-sum(s.army),'semTropa')
  return {estado:'pronto',alvo:'marcha:'+alvo.join(',')}
}
// Tudo o que a tela precisa para orientar, já no tratamento do jogador. Nunca devolve passo sem alvo nem motivo.
function storySituacao(s:any){
  const x=s.story||storyFrom(s),n=storyIndice(s,x),fim=n<0
  if(fim&&(x.premio||x.tutorial==='concluido'))return null
  const p:any=fim?STORY.passos[STORY.passos.length-1]:storyPassos[n]
  const e=storyPassoEstado(s,p),apoio=e.chave?STORY.apoio[e.chave]:null
  const troca=(t:string)=>tratar(s,t.replace(/\{recurso\}/g,e.recurso||''))
  const cap=STORY.livro.find(c=>c.id===p.cap)!
  return {passo:p.id,tipo:p.tipo,indice:fim?storyPassos.length:n,total:STORY.passos.length,capitulo:{id:cap.id,numero:cap.numero,titulo:cap.titulo},
    estado:e.estado,chave:e.chave||'',alvo:e.alvo,fim:e.fim,falta:e.falta,bloqueio:e.bloqueio,
    rosto:apoio?.rosto||p.rosto,texto:troca(apoio?.texto||p.texto),objetivo:troca(apoio?.objetivo||p.objetivo),meta:p.objetivo}
}
// Diagnóstico para suporte e testes: passo, estado, alvo, dependências e motivo do bloqueio, sem dado pessoal.
function storyDiagnostico(s:any){
  const x=s.story||storyFrom(s),q=storySituacao(s)
  return {tutorial:x.tutorial,passo:q?.passo||null,estado:q?.estado||'encerrado',alvo:q?.alvo||null,bloqueio:q?.bloqueio||null,falta:q?.falta||null,
    dependencias:STORY.passos.map(p=>({id:p.id,feito:p.tipo==='cerimonia'?x.premio:storyDone(s,x.feitos,p.id),req:p.req,aberto:p.req.every(r=>storyDone(s,x.feitos,r))}))}
}
function storyLivro(s:any){
  const x=s.story||storyFrom(s),feito=(p:any)=>x.tutorial==='concluido'||(p.tipo==='cerimonia'?x.premio:storyDone(s,x.feitos,p.id))
  return STORY.livro.map(c=>{const ps=STORY.passos.filter(p=>p.cap===c.id);return {...c,feitos:ps.filter(feito).length,total:ps.length,passos:ps.map(p=>({id:p.id,objetivo:p.objetivo,feito:feito(p)}))}})
}
function storyView(s:any){
  const x=s.story||storyFrom(s)
  const passo=storyIndice(s,x)
  const dica=x.tutorial==='ativo'||x.semDicas||x.soEssencial?null:STORY.dicas.find(d=>!x.feitos.includes(d.id)&&STORY_DICA[d.id](s))?.id||null
  return {
    dica,dicas:!x.semDicas,conselhos:x.semDicas?0:x.soEssencial?1:2,
    prologo:x.prologo,tutorial:x.tutorial,passo,
    premioDisponivel:passo<0&&!x.premio,
    premio:{itens:{...RULES.boasVindas} as Record<string,number>},
    capitulos:STORY.capitulos.map((c,i)=>{
      const resgatado=x.capitulos.includes(c.id)
      const objetivos=c.objetivos.map((o:any)=>({texto:o.texto,atual:resgatado?o.alvo:Math.min(o.alvo,o.valor(s)),alvo:o.alvo,...(o.lote===undefined?{}:{lote:o.lote})}))
      return {
        id:c.id,
        // As crônicas continuam a história depois do Capítulo VI; durante o tutorial ficam fechadas para não misturar as duas.
        liberado:resgatado||x.tutorial!=='ativo'&&s.levels[0]>=c.castelo&&(!i||x.capitulos.includes(STORY.capitulos[i-1].id)),
        objetivos,
        completo:objetivos.every(o=>o.atual>=o.alvo),
        resgatado,
      }
    }),
  }
}
function storyGrant(s:any,premio:any,causa:string){
  s.boost=Math.min(itemLimit,s.boost+premio.acelerador)
  credit(s,premio.recursos.slice(),causa)
}
function storyOrder(s:any,{op,id,ids,n}:any){
  const x=s.story
  check(x,'REQUIREMENT')
  if(op==='prologo')x.prologo=true
  else if(op==='visto'){
    check(STORY.passos.some(p=>p.id===id&&p.tipo==='ver')||STORY.dicas.some(d=>d.id===id),'INVALID')
    storyMark(s,id)
  }
  else if(op==='conselho')conselhoMarcar(s,id)
  // Central de mensagens: várias lidas de uma vez, num só recibo.
  else if(op==='lidas'){check(Array.isArray(ids)&&ids.length>0&&ids.length<=40&&new Set(ids).size===ids.length,'INVALID');for(const q of ids)conselhoMarcar(s,q)}
  // Mensagens de Sir Aldric: 2 todas, 1 só as essenciais, 0 nenhuma.
  else if(op==='dicas'){if(n===undefined)n=x.semDicas?2:0;check([0,1,2].includes(n),'INVALID');delete x.semDicas;delete x.soEssencial;if(n===0)x.semDicas=true;if(n===1)x.soEssencial=true}
  else if(op==='pular'){if(x.tutorial==='ativo'){x.tutorial='pulado';x.premio=true;vipConceder(s)}}
  else if(op==='retomar'){if(x.tutorial==='pulado')x.tutorial='ativo'}
  else if(op==='premio'){
    check(storyView(s).premioDisponivel,'REQUIREMENT')
    x.premio=true;x.tutorial='concluido'
    vipConceder(s)
  }
  else if(op==='capitulo'){
    const c=storyView(s).capitulos.find(c=>c.id===id)
    check(c&&c.liberado&&c.completo&&!c.resgatado,'REQUIREMENT')
    x.capitulos.push(c.id)
    const dados=STORY.capitulos.find(k=>k.id===c.id)!,n=STORY.capitulos.indexOf(dados)
    storyGrant(s,dados.premio,'Capítulo')
    postAdd(s,{id:'capitulo-'+c.id,cat:'sistema',de:STORY.conselheiro.nome,titulo:'Capítulo concluído · '+dados.titulo,texto:tratar(s,dados.conclusao.texto)})
    vipPontos(s,'capitulo',c.id,n)
  }
  else check(false,'INVALID')
}
// Registro ilegível: usa a cópia anterior; sem ela, nenhum prêmio volta a ficar disponível.
function storyRepair(backup:any){
  return validStory(backup)?structuredClone(backup):{...storyNew(),prologo:true,tutorial:'pulado',premio:true,pacote:true,capitulos:STORY.capitulos.map(c=>c.id)}
}

// Bestiário: nomes e histórias. Força, vigor, castelo exigido e prêmios ficam em RULES.cacadas.
// `saber` abre por graus conforme as vitórias (RULES.cacadas.saber); a tela nunca mostra o que ainda não foi aprendido.
const BESTIARIO={
  versao:2,
  faccoes:{
    orcs:{nome:'Tribos Orcs',origem:'Quando a Coroa se partiu, as guarnições da serra desceram para lutar entre si e deixaram os fortes vazios. Os clãs só precisaram atravessar a neve e acender o fogo.'},
    feras:{nome:'Feras dos Ermos',origem:'Doze invernos sem caça nem guarda. Os lobos perderam o medo da estrada antes de nós perdermos o medo deles.'},
    ancestrais:{nome:'Antigos da serra',origem:'As velhas pedreiras cavaram fundo demais. O que dormia na rocha acordou com o barulho das nossas guerras.'},
  },
  tipos:[
    {id:'lobo',faccao:'feras',nome:'Lobo cinzento',plural:'lobos cinzentos',tropa:'lobos',lema:'Rápido, magro e nunca sozinho.',
      saber:['Investe em linha reta. Infantaria de escudos fechados o segura.','O bando segue uma loba velha. Quando ela recua, todos recuam.','Caçam de madrugada, junto às plantações. Os fazendeiros aprenderam a dormir de lanterna acesa.']},
    {id:'batedor',faccao:'orcs',nome:'Batedor orc',plural:'batedores orcs',tropa:'batedores',lema:'Conta as nossas fogueiras e volta para contar aos outros.',
      saber:['Anda leve e luta mal. O perigo é o que ele viu antes de morrer.','Marca as árvores com três riscos. Um risco a mais significa ouro.','Foram os primeiros a descer a serra. Acharam os fortes abertos e a comida ainda no sal.']},
    {id:'guerreiro',faccao:'orcs',nome:'Guerreiro orc',plural:'guerreiros orcs',tropa:'guerreiros',lema:'Machado de ferro ruim, braço de ferro bom.',
      saber:['Linha fechada e lenta. Arqueiros fazem o estrago antes do encontro.','Cada cicatriz no peito é uma lua de serviço ao clã.','Não queima o que pretende morar. Por isso tantos fortes ainda estão de pé.']},
    {id:'arqueiro',faccao:'orcs',nome:'Atirador orc',plural:'atiradores orcs',tropa:'atiradores',lema:'Flecha preta, pena de corvo.',
      saber:['Sozinho é frágil. Cavalaria o alcança antes da terceira flecha.','Usa arco de teixo roubado das nossas torres de caça.','Dizem que não atira em sinos. Ninguém descobriu por quê.']},
    {id:'ogro',faccao:'orcs',nome:'Ogro de cerco',plural:'ogros de cerco',tropa:'ogros',lema:'Não conhece porta. Conhece parede.',
      saber:['Pesado e devagar. Ataque depressa, antes que ele escolha onde bater.','Os clãs o alimentam com metade de cada saque.','A brecha da nossa muralha norte tem a largura dos ombros de um deles.']},
    {id:'chefe',faccao:'orcs',nome:'Chefe de clã',plural:'chefes de clã',tropa:'guarda do clã',lema:'Usa coroa de osso e não ri dela.',
      saber:['Traz de tudo na guarda. Leve um exército equilibrado.','Só manda enquanto vence. Cada chefe caído abre uma briga entre os clãs.','Todos juraram ao mesmo rei, no trono de cinzas. Nenhum o viu sem elmo.']},
    {id:'gigante',faccao:'ancestrais',nome:'Gigante de granito',plural:'gigantes de granito',tropa:'pedras vivas',lema:'A montanha levantou para ver quem fazia tanto barulho.',
      saber:['A primeira pele é pedra: máquinas de cerco ferem mais que lâminas.','Dorme quando o cansam. As feridas continuam abertas para o próximo assalto.','Nas pedreiras velhas há o contorno de um corpo deitado, do tamanho de uma aldeia.']},
    {id:'rei',faccao:'orcs',nome:'Rei das Cinzas',plural:'reis das cinzas',tropa:'guarda das cinzas',lema:'Um fragmento da Coroa de Ferro arde na testa dele.',
      saber:['Muda de guarda conforme sangra. Mude de tropa também.','Desce com a invasão e senta onde mais se queimou.','Diz-se que um dia guardou um forte do rei antigo, e que esperou um reforço que nunca veio.']},
  ],
  acampamentos:[
    {id:'posto',nome:'Posto de batedores',plural:'postos de batedores',faccao:'orcs',regiao:0,lema:'Quatro estacas e olhos demais.',tropa:'batedores'},
    {id:'toca',nome:'Toca de lobos',plural:'tocas de lobos',faccao:'feras',regiao:0,lema:'O bando inteiro, e de barriga vazia.',tropa:'lobos'},
    {id:'acampamento',nome:'Acampamento de guerra',plural:'acampamentos de guerra',faccao:'orcs',regiao:1,lema:'Saqueia caravanas e divide à noite.',tropa:'guerreiros'},
    {id:'fortaleza',nome:'Fortaleza ocupada',plural:'fortalezas ocupadas',faccao:'orcs',regiao:2,lema:'Muro nosso, bandeira deles.',tropa:'guarnição orc'},
  ],
}
