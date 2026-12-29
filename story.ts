// Narrativa "A Coroa de Ferro": abertura, livro do reinado (os seis capítulos do tutorial) e crônicas. Só dados e regras, sem tela.
// O ensino guiado é curto e termina no castelo STORY_GUIA_ATE: os passos (I a VI), na primeira sessão, e as crônicas VII e VIII. Dali em
// diante o jogador evolui como quiser: as crônicas IX a XII são objetivos opcionais com prêmio, na Jornada, e Sir Aldric só dá dicas.
// Uma única voz conta tudo: Sir Aldric. O avanço vem do estado real da partida; s.story guarda apenas o que o estado
// não conta (cenas vistas, passos já cumpridos e prêmios recebidos). Rivais não têm s.story e não participam.
// Os números dos prêmios ficam em RULES.historia. Textos usam o tratamento do jogador: {meu senhor|minha senhora}.
const storyObra=(i:number,n:number)=>(s:any)=>Math.min(n,s.levels[i])
const storyCastelo=(n:number,texto='Castelo no nível '+n)=>({texto,alvo:n,lote:0,valor:storyObra(0,n)})
const storyPremio=(i:number)=>({recursos:RULES.historia.capitulos[i].recursos,acelerador:RULES.historia.capitulos[i].acelerador})
const STORY_VERSAO=3
const STORY_GUIA_ATE=4
const STORY={
  conselheiro:{id:'aldric',nome:'Sir Aldric',cargo:'Conselheiro da Coroa',rostos:['neutra','satisfeita','preocupada','determinada','solene','comemorativa']},
  // Abertura curta, falada sobre a cidade. Dura poucos segundos e pode ser pulada no primeiro toque.
  abertura:[
    {rosto:'solene',plano:'vale',texto:'Durante anos, estas muralhas protegeram nosso povo.'},
    {rosto:'preocupada',plano:'muro',texto:'Quando o último senhor partiu, a névoa subiu dos lagos e engoliu metade da cidade.'},
    {rosto:'determinada',plano:'castelo',texto:'Resta este recinto, e resta {o senhor|a senhora}. {reino} espera por {nome}.'},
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
      texto:'Há pegadas de batedores orcs na beira da névoa. Quero um muro antes da próxima lua.'},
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
  // Falas das expansões, por região aberta (RULES.territorio). A cena toca uma vez e pode ser pulada; `depois` fica no histórico dele.
  expansoes:{
    2:{rosto:'comemorativa',titulo:'Os Terraços do Carvalho',texto:'Veja, {meu senhor|minha senhora}: a névoa solta os terraços! O velho carvalho ainda está de pé, e há terra boa à volta dele.',
      depois:'Os Terraços do Carvalho são nossos outra vez. Mais fazendas, mais leitos e a Embaixada já têm onde ficar.'},
    3:{rosto:'solene',titulo:'A Baixada dos Lagos',texto:'Onze invernos esperei por esta manhã. Dos lagos ao portão, {meu senhor|minha senhora}, a cidade inteira volta a ver o sol.',
      depois:'Da escadaria ao portão não resta um palmo de névoa. Agora o limite desta cidade é o que o senhor dela decidir erguer.'},
  } as Record<number,any>,
  // Frases por situação, usadas quando o passo ainda não pode avançar como está escrito.
  apoio:{
    gratis:{rosto:'satisfeita',texto:'Falta pouco nesta obra. Toque no medalhão GRÁTIS e os pedreiros terminam agora, sem custo.',objetivo:'Conclua a obra sem custo'},
    obra:{rosto:'neutra',texto:'Os pedreiros já trabalham. Aguarde ou use uma aceleração.',objetivo:'Obra em andamento'},
    fila:{rosto:'neutra',texto:'Os pedreiros ainda estão em outra obra. Assim que terminarem, seguimos.',objetivo:'Aguarde a obra atual'},
    estudo:{rosto:'satisfeita',texto:'Os estudiosos já trabalham. O saber vem com o tempo, ou com uma aceleração.',objetivo:'Estudo em andamento'},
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
    colher:{rosto:'determinada',texto:'Falta {recurso}, e o reino tem de sobra. Mande uma coluna colher enquanto a cidade produz.',objetivo:'Colha {recurso} no mapa'},
    produzir:{rosto:'neutra',texto:'Falta {recurso} toda semana. Vamos à raiz: melhore {obra} e a conta passa a fechar.',objetivo:'Melhore {obra}'},
    antes:{rosto:'neutra',texto:'Para chegar lá, primeiro precisamos disto: {obra}.',objetivo:'{obra}'},
    livre:{rosto:'neutra',texto:'Seguimos quando quiser. Eu guardo o lugar onde paramos.',objetivo:'Continue quando quiser'},
  } as Record<string,any>,
  // Tutoriais contextuais: um por vez, só quando a mecânica já existe para o jogador. ajuda = tema da Central de ajuda.
  dicas:[
    {id:'dica_livre',rosto:'comemorativa',texto:'O básico está ensinado, {meu senhor|minha senhora}. Daqui em diante o caminho é seu; se quiser um conselho, é só tocar em mim.',alvo:'cronica',acao:'Ver objetivos',ajuda:'missoes'},
    {id:'dica_expansao',rosto:'solene',texto:'A névoa dos terraços está mais rala. No castelo '+RULES.territorio.regioes[1].castelo+' ela recua, e teremos lugar para mais fazendas, tendas e leitos.',alvo:'lote:0',acao:'Ver castelo',ajuda:'territorio'},
    {id:'dica_recinto',rosto:'neutra',texto:'O recinto está cheio, e isso é bom sinal. Até a névoa recuar, crescemos para cima: melhore o que já está de pé.',alvo:'lote:0',acao:'Ver castelo',ajuda:'territorio'},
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
  // Crônicas: cada objetivo ensina uma coisa e traz a fala que o explica. `lote`: construção; `tipo`: treinar, estudar, marcha, caca, terraco.
  capitulos:[
    {id:'cap1',arte:7,titulo:'VII. Leitos e celeiros',castelo:2,
      abertura:{rosto:'neutra',texto:'Vencemos uma escaramuça, não o inverno. Primeiro cuidemos de quem caiu e do que colhemos.'},
      conclusao:{rosto:'satisfeita',texto:'Contei doze chaminés acesas esta noite. As famílias estão voltando.'},
      objetivos:[
        {texto:'Hospital construído',alvo:1,lote:3,valor:storyObra(3,1),rosto:'preocupada',fala:'Quem cai em combate vai para o leito e volta a lutar. Sem leito, não volta. Erga o hospital.'},
        {texto:'Armazém construído',alvo:1,lote:4,valor:storyObra(4,1),rosto:'neutra',fala:'Celeiro aberto alimenta saqueador. O armazém guarda mais e esconde uma parte.'},
        {...storyCastelo(3),rosto:'determinada',fala:'Para ampliar o castelo, uma obra puxa a outra. Eu aponto qual vem primeiro.'}],
      premio:storyPremio(0)},
    {id:'cap2',arte:8,titulo:'VIII. Pedra sobre pedra',castelo:3,
      abertura:{rosto:'preocupada',texto:'Os tambores soam mais perto à noite. Muro alto não assusta orc, mas deixa criança dormir.'},
      conclusao:{rosto:'satisfeita',texto:'Encostei a mão no muro novo. Ele não treme. Nós também não.'},
      objetivos:[
        {texto:'Campo de arqueiros construído',alvo:1,lote:9,valor:storyObra(9,1),rosto:'determinada',fala:'Escudo segura, flecha decide. Um campo de arqueiros completa a nossa linha.'},
        {texto:'Muralha no nível 3',alvo:3,lote:12,valor:storyObra(12,3),rosto:'preocupada',fala:'O muro cresce junto com o castelo, ou o castelo vira alvo.'},
        {...storyCastelo(4),rosto:'neutra',fala:'No quarto nível cabem mais uma fazenda e mais uma serraria. É disso que o povo precisa.'}],
      premio:storyPremio(1)},
    {id:'cap3',arte:9,titulo:'IX. Estandartes no pátio',castelo:4,
      abertura:{rosto:'determinada',texto:'Muros não detêm ninguém para sempre. Dê-me gente treinada e eu lhe dou um exército.'},
      conclusao:{rosto:'comemorativa',texto:'Hoje passei a tropa em revista. Ninguém baixou os olhos.'},
      objetivos:[
        {texto:'Duas fazendas na cidade',alvo:2,lote:17,valor:(s:any)=>Math.min(2,unitCount(s,5)),rosto:'neutra',fala:'Mais bocas pedem mais campo. A segunda fazenda vale por muitos níveis da primeira.'},
        {texto:'Soldados de infantaria treinados',alvo:60,tipo:'treinar',lote:2,valor:(s:any)=>s.trained,rosto:'determinada',fala:'Mantenha o quartel ocupado enquanto os pedreiros trabalham. Uma fila não atrapalha a outra.'},
        {texto:'Criaturas vencidas',alvo:1,tipo:'caca',valor:(s:any)=>cacaTotal(s),rosto:'preocupada',fala:'Lobos rondam a estrada. Comece pelos fracos: a tela mostra a dificuldade antes de a tropa sair.'},
        {...storyCastelo(5),rosto:'determinada',fala:'No quinto nível a Academia reabre. Falta pouco, {meu senhor|minha senhora}.'}],
      premio:storyPremio(2)},
    {id:'cap4',arte:12,titulo:'X. A luz da Academia',castelo:5,
      abertura:{rosto:'neutra',texto:'Achei os livros antigos secos e inteiros. Só falta quem os abra.'},
      conclusao:{rosto:'satisfeita',texto:'Há luz na Academia até tarde. Reino que estuda não depende da sorte.'},
      objetivos:[
        {texto:'Academia construída',alvo:1,lote:8,valor:storyObra(8,1),rosto:'solene',fala:'Muro se ergue uma vez; saber rende todo dia. Reabra a Academia.'},
        {texto:'Primeiro estudo concluído',alvo:1,tipo:'estudar',lote:8,valor:(s:any)=>sum(s.tech),rosto:'neutra',fala:'Um estudo por vez, e cada um vale para sempre. Comece pelo que alivia o que mais falta.'},
        {texto:'Marchas enviadas',alvo:5,tipo:'marcha',valor:(s:any)=>s.region.dispatches,rosto:'neutra',fala:'O que falta no armazém sobra no mapa. Mande colunas a colher enquanto a obra anda.'},
        {...storyCastelo(6),rosto:'determinada',fala:'Com o muro no quinto nível, o castelo sobe outra vez.'}],
      premio:storyPremio(3)},
    {id:'cap5',arte:10,titulo:'XI. A névoa recua',castelo:6,
      abertura:{rosto:'solene',texto:'Desci até a beira da névoa. Ela já não sobe o degrau. Mais dois níveis, e os terraços voltam.'},
      conclusao:{rosto:'comemorativa',texto:'Pisei nos terraços pela primeira vez em onze invernos. O carvalho me reconheceu.'},
      objetivos:[
        {...storyCastelo(7),rosto:'determinada',fala:'O recinto está quase cheio. Agora crescemos para cima: Academia, campos e castelo.'},
        {texto:'Hospital no nível 4',alvo:4,lote:3,valor:storyObra(3,4),rosto:'preocupada',fala:'Quem vai entrar na névoa quer saber se há leito na volta. Amplie o hospital e a tenda.'},
        {...storyCastelo(RULES.territorio.regioes[1].castelo),rosto:'solene',fala:'Falta um degrau. Muralha firme, leitos prontos, e a névoa solta os terraços.'}],
      premio:storyPremio(4)},
    {id:'cap6',arte:11,titulo:'XII. A cidade inteira',castelo:RULES.territorio.regioes[1].castelo,
      abertura:{rosto:'determinada',texto:'Os terraços são nossos. Falta a baixada, com os lagos e o velho portão.'},
      conclusao:{rosto:'comemorativa',texto:'A Coroa ainda não tem dono. Mas hoje, no vale, já se diz o seu nome sem baixar a voz.'},
      objetivos:[
        {texto:'Construções nos Terraços do Carvalho',alvo:2,tipo:'terraco',valor:(s:any)=>(s.layout||[]).filter((p:any)=>cityLot(p)?.regiao===2).length,rosto:'satisfeita',fala:'Terreno vazio não rende. Erga duas obras nos terraços: fazenda, tenda ou o que mais lhe falta.'},
        {texto:'Embaixada construída',alvo:1,lote:14,valor:storyObra(14,1),rosto:'neutra',fala:'Outros senhores vão querer conversar, e nem todos com espada. Dê-lhes uma embaixada.'},
        {...storyCastelo(RULES.territorio.regioes[2].castelo),rosto:'solene',fala:'Dois níveis, {meu senhor|minha senhora}, e a cidade inteira volta a ver o sol.'}],
      premio:storyPremio(5)},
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
  dica_livre:s=>s.story?.tutorial==='concluido'&&s.levels[0]>=STORY_GUIA_ATE&&s.levels[0]<=STORY_GUIA_ATE+1,
  dica_expansao:s=>s.levels[0]===RULES.territorio.regioes[1].castelo-1,
  dica_recinto:s=>s.levels[0]>=4&&s.levels[0]<RULES.territorio.regioes[1].castelo&&!!s.layout&&!lotesLivres(s,'produtivo'),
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
function storyNew(){return {versao:STORY_VERSAO,prologo:false,tutorial:'ativo',feitos:[] as string[],premio:false,capitulos:[] as string[],regioes:[] as number[]}}
// Regiões que já estavam abertas quando a partida chegou a esta versão: a cena da expansão não se repete para elas.
const storyRegioes=(s:any):number[]=>REGIOES.filter((r:any)=>r.id>1&&regiaoAberta(r.id,s.levels[0])).map((r:any)=>r.id)
// Expansão conquistada cuja cena ainda não foi vista. Fica gravada na partida (e no servidor): uma vez por região, em qualquer aparelho.
const storyExpansao=(s:any)=>s.story?storyRegioes(s).find(id=>!(s.story.regioes||[]).includes(id))||0:0
// Partida sem s.story: quem já jogou (ou está na campanha clássica) não é obrigado a nada.
function storyFrom(s:any){
  return !s.pioneer||storyJogou(s)?{...storyNew(),prologo:true,tutorial:'pulado',premio:true,regioes:storyRegioes(s)}:storyNew()
}
// Save de 0.61 e 0.62: o roteiro mudou, o progresso não volta. Quem já tinha cumprido tudo o que se pedia continua
// com o prêmio à disposição, sem ganhar tarefa nova; quem estava no meio segue do primeiro passo que falta.
const STORY_ANTIGOS=['castelo','recursos','serraria','fazenda','coletar','missoes','tenda','muralha','suprimentos','acelerar','nivel2','gratis','soldo','quartel','treinar','mapa','marcha']
function storyMigrate(s:any){
  const x=s.story
  if(!x||x.versao===STORY_VERSAO)return
  if(!Array.isArray(x.feitos))return
  const marca=(id:string)=>{if(!x.feitos.includes(id))x.feitos.push(id)}
  if(x.versao===undefined){
    if(STORY_ANTIGOS.every(id=>x.feitos.includes(id)))marca('acampamento')
    if(x.prologo||x.feitos.length||storyJogou(s)){marca('identidade');x.prologo=true}
  }
  // 0.77: o recinto e a névoa entraram no roteiro. Quem já passou do castelo não volta; expansões já conquistadas não refazem a cena.
  if(x.feitos.includes('castelo'))marca('recinto')
  x.regioes=storyRegioes(s)
  x.versao=STORY_VERSAO
}
function validStory(x:any){
  const textos=(a:any)=>Array.isArray(a)&&a.every(v=>typeof v==='string')&&new Set(a).size===a.length
  return !!x&&x.versao===STORY_VERSAO&&typeof x.prologo==='boolean'&&STORY_ESTADOS.includes(x.tutorial)&&typeof x.premio==='boolean'&&textos(x.feitos)&&textos(x.capitulos)&&
    Array.isArray(x.regioes)&&new Set(x.regioes).size===x.regioes.length&&Array.from(x.regioes).every((n:any)=>Number.isInteger(n)&&n>1&&n<=REGIOES.length)&&(x.semGuia===undefined||typeof x.semGuia==='boolean')&&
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
  // O passo do recinto saiu do roteiro na 0.79. Marcado junto com o castelo, o aplicativo anterior também segue adiante.
  if(s.story.feitos.includes('castelo'))storyMark(s,'recinto')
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
  if(['wood','food','stone','iron'].some((n,i)=>i===k&&itemCatalog.reduce((v:number,d:any)=>v+(d.id.startsWith(n)?d.amount*itemCount(s,d.id):0),0)>=Math.max(1,falta[i]*.05))||itemCount(s,'supplies')>0&&k<3)return dado('mochila','mochila')
  const volta=storyMarchas(s).find((j:any)=>j.kind==='back'&&j.loot?.[k]>0)
  if(volta)return dado('volta','fila:'+volta.id,{fim:volta.end})
  if(s.t>=s.aid&&sum(aidPlan(s))>0)return dado('socorro','socorro')
  const hora=rate(s,k)
  return dado('espera',['lote:1','lote:5','lote:6','lote:7'][k],hora>0?{fim:s.t+Math.ceil((falta[k]-collectable(s,k))/hora*3600000)}:{bloqueio:'sem produção de '+recurso})
}
// Bosque seguro para a primeira marcha: o do início, se ainda estiver livre e perto; senão, o depósito livre mais próximo.
// Com `k`, só depósitos daquele recurso (null se não houver nenhum ao alcance).
function storyColeta(s:any,k=-1){
  const livre=(p:any)=>inRealm(p)&&!(s.used[String(p)]>s.t)&&(k<0?tile(p).k>=0&&tile(p).k<4:tile(p).k===k)&&nodeStock(s,p,s.t)>=50&&!pontoOcupado(s,p)
  const perto=(p:any)=>Math.hypot(p[0]-s.base[0],p[1]-s.base[1])
  if(k<1&&livre(starterWood)&&perto(starterWood)<=12)return starterWood.slice()
  let melhor:any=null
  for(let dx=-12;dx<=12;dx++)for(let dy=-12;dy<=12;dy++){const p=[s.base[0]+dx,s.base[1]+dy];if(livre(p)&&(!melhor||perto(p)<perto(melhor)))melhor=p}
  return melhor||(k<0?starterWood.slice():null)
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
  const cabe=armySpace(s)
  const treinar=(n:number,chave?:string)=>!s.levels[2]?storyObraRumo(s,2,1):!treino&&cabe<n?storyObraRumo(s,16,s.levels[16]+1):treino?{estado:'andamento',chave:'treino',alvo:'fila:'+treino.id,fim:treino.end}:storyApoio(s,train(s,0,n).cost)||{estado:chave?'falta':'pronto',alvo:'treinar',...(chave?{chave}:{})}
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
// ---------- crônicas guiadas (depois da cerimônia) ----------
// O primeiro objetivo aberto da crônica em curso, com a obra que falta de fato: se a construção pedida depende de outra, aponta a outra.
// Nunca pede compra: tudo o que indica sai de produção, coleta, missões e tempo.
function storyLicaoEstado(s:any,o:any):any{
  const passo=(p:any)=>storyPassoEstado(s,p)
  if(o.tipo==='treinar'){
    if(!s.levels[2])return storyObraRumo(s,2,1)
    const n=Math.max(1,Math.min(o.alvo-s.trained,trainingLimit(s,0),20))
    return armySpace(s)<n?storyObraRumo(s,0,s.levels[0]+1):{...passo({tipo:'treinar',minimo:s.trained+n})}
  }
  if(o.tipo==='estudar'){
    if(!s.levels[8])return storyObraRumo(s,8,1)
    const j=s.jobs.find((j:any)=>j.kind==='tech');if(j)return {estado:'andamento',chave:'estudo',alvo:'fila:'+j.id,fim:j.end}
    const k=research.map((_:any,k:number)=>k).filter((k:number)=>s.tech[k]<researchLimit(s,k)&&!researchMissing(s,k).length).sort((a:number,b:number)=>sum(techPlan(s,a).cost)-sum(techPlan(s,b).cost))[0]
    return k===undefined?storyObraRumo(s,8,s.levels[8]+1):storyApoio(s,techPlan(s,k).cost)||{estado:'pronto',alvo:'pesquisa'}
  }
  if(o.tipo==='caca'){
    const m=conselhoCaca(s);if(m)return {estado:'pronto',alvo:'caca:'+m.p}
    const minha=storyMarchas(s)[0];if(minha)return {estado:'andamento',chave:minha.kind==='back'?'voltando':minha.kind==='hold'?'coletando':'indo',alvo:'fila:'+minha.id,fim:minha.end}
    return sum(s.army)<40&&s.levels[2]?passo({tipo:'treinar',minimo:s.trained+Math.max(1,Math.min(40-sum(s.army),trainingLimit(s,0)))}):{estado:'pronto',alvo:'busca'}
  }
  if(o.tipo==='marcha')return passo({tipo:'marcha',acao:'gather',minimo:10})
  if(o.tipo==='terraco'){
    // Uma obra nova que caiba agora; sem nenhuma, basta mudar para lá o que estiver no recinto.
    const i=[17,18,1,26,27,16,52,53,3,43,14,POCO].find(i=>!parcelActive(s,i)&&!castleLock(s,i)&&!plan(s,i).req.length&&cityLot(suggestParcel(s,i))?.regiao===2)
    return i===undefined?{estado:'pronto',alvo:'construir'}:storyObraRumo(s,i,1)
  }
  return storyRende(s,storyObraRumo(s,o.lote,o.alvo))
}
// Espera longa por recurso não é passo vazio: enquanto a cidade produz, o guia manda colher no mapa ou melhorar quem produz.
function storyRende(s:any,e:any){
  if(e.chave!=='espera'||e.fim<s.t+1800000)return e
  const k=e.falta.findIndex((v:number)=>v>0),tropa=Math.min(sum(s.army),marchSize(s))
  if(tropa>=10&&!storyMarchas(s).length){const p=storyColeta(s,k);if(p)return {...e,chave:'colher',alvo:'marcha:'+p,fim:undefined,acao:'gather'}}
  if(s.jobs.filter((j:any)=>j.kind==='build').length<buildLimit(s)){
    const i=slotsOf([1,5,6,7][k]).filter((i:number)=>s.levels[i]&&s.levels[i]<s.levels[0]).sort((a:number,b:number)=>s.levels[a]-s.levels[b])[0]
    if(i!==undefined){const p=plan(s,i);if(!p.req.length&&p.cost.every((v:number,q:number)=>v<=s.r[q]))return {...e,chave:'produzir',alvo:'lote:'+i,fim:undefined,obra:names[i]}}
  }
  return e
}
// Caminho até a construção i no nível n: ela mesma ou a primeira exigência que ainda falta.
function storyObraRumo(s:any,i:number,n:number):any{
  const x=nextInvestment(s,i);if(!x)return {estado:'pronto',alvo:'lote:'+i}
  const e=storyPassoEstado(s,{tipo:'construir',lote:x.i})
  const obra=x.i===0?'castelo no nível '+(s.levels[0]+1):s.levels[x.i]?names[x.i]+' no nível '+(s.levels[x.i]+1):'construir '+names[x.i]
  if(!s.levels[x.i]&&s.layout&&x.i!==12&&e.estado==='pronto'&&suggestParcel(s,x.i)===null)return {estado:'falta',chave:'livre',alvo:'lote:0',bloqueio:'sem lote para '+names[x.i]}
  return x.i===i&&(i||n===s.levels[0]+1)?e:e.chave?e:{...e,chave:'antes',obra}
}
// Orientação na tela: só até o castelo STORY_GUIA_ATE. Capítulo que já ficou completo ainda mostra onde receber o prêmio.
function storyLicao(s:any){
  if(s.story?.semGuia)return null
  const q=storyObjetivo(s);if(!q||s.levels[0]<STORY_GUIA_ATE)return q
  return q.alvo==='cronica'&&STORY.capitulos.find(c=>c.id===q.capitulo.id)!.castelo<STORY_GUIA_ATE?q:null
}
// O próximo objetivo das crônicas e o caminho até ele, em qualquer nível: a Jornada e a central de Sir Aldric o oferecem a quem procurar.
function storyObjetivo(s:any){
  const x=s.story;if(!x||x.tutorial!=='concluido')return null
  const n=STORY.capitulos.findIndex(c=>!x.capitulos.includes(c.id));if(n<0||s.levels[0]<STORY.capitulos[n].castelo)return null
  const c:any=STORY.capitulos[n],k=c.objetivos.findIndex((o:any)=>o.valor(s)<o.alvo),o=c.objetivos[k]
  const e=o?storyLicaoEstado(s,o):{estado:'pronto',alvo:'cronica'},apoio=e.chave?STORY.apoio[e.chave]:null
  const troca=(t:string)=>tratar(s,t.replace(/\{recurso\}/g,e.recurso||'').replace(/\{obra\}/g,e.obra||''))
  const [numero,titulo]=c.titulo.split('. '),inicial=(t:string)=>t.charAt(0).toUpperCase()+t.slice(1)
  return {passo:c.id+':'+(o?k:'fim'),tipo:o?.tipo||(o?'construir':'cronica'),cronica:true,indice:o?k:c.objetivos.length,total:c.objetivos.length+1,capitulo:{id:c.id,numero,titulo},
    estado:e.estado,chave:e.chave||'',alvo:e.alvo,fim:e.fim,falta:e.falta,bloqueio:e.bloqueio,acao:e.acao||(o?.tipo==='marcha'?'gather':undefined),
    rosto:apoio&&e.chave!=='antes'?apoio.rosto:o?.rosto||c.conclusao.rosto,
    // A fala que ensina vem primeiro; a frase de situação só a substitui quando muda o que o jogador deve fazer.
    texto:o?troca(e.chave==='antes'?o.fala:apoio?.texto||o.fala):troca(STORY.dicas.find(d=>d.id==='dica_cronica')!.texto),
    objetivo:inicial(troca(apoio?.objetivo||(o?o.texto+(o.alvo>1&&o.lote!==0?' · '+Math.min(o.alvo,o.valor(s))+' de '+o.alvo:''):'Receba o prêmio do capítulo'))),meta:o?.texto||c.titulo}
}
// O que a tela mostra agora: o roteiro da primeira sessão ou, depois dele, a crônica em curso.
const storyGuia=(s:any)=>s.story?.tutorial==='ativo'?storySituacao(s):storyLicao(s)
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
    check(id==='recinto'||STORY.passos.some(p=>p.id===id&&p.tipo==='ver')||STORY.dicas.some(d=>d.id===id),'INVALID')
    storyMark(s,id)
  }
  else if(op==='conselho')conselhoMarcar(s,id)
  // Central de mensagens: várias lidas de uma vez, num só recibo.
  else if(op==='lidas'){check(Array.isArray(ids)&&ids.length>0&&ids.length<=40&&new Set(ids).size===ids.length,'INVALID');for(const q of ids)conselhoMarcar(s,q)}
  // Mensagens de Sir Aldric: 2 todas, 1 só as essenciais, 0 nenhuma.
  else if(op==='dicas'){if(n===undefined)n=x.semDicas?2:0;check([0,1,2].includes(n),'INVALID');delete x.semDicas;delete x.soEssencial;if(n===0)x.semDicas=true;if(n===1)x.soEssencial=true}
  // Na primeira sessão, pular entrega o pacote e encerra o roteiro; nas crônicas, só desliga a orientação (os prêmios continuam lá).
  else if(op==='pular'){if(x.tutorial==='ativo'){x.tutorial='pulado';x.premio=true;vipConceder(s)}else if(x.tutorial==='concluido')x.semGuia=true}
  else if(op==='retomar'){delete x.semGuia;if(x.tutorial==='pulado'){x.tutorial='ativo';storySync(s)}}
  // Cena da expansão vista (ou pulada): fica gravada e não se repete em aparelho nenhum.
  else if(op==='expansao'){check(Number.isInteger(n)&&n===storyExpansao(s),'REQUIREMENT');x.regioes=[...x.regioes,n]}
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
  return validStory(backup)?structuredClone(backup):{...storyNew(),prologo:true,tutorial:'pulado',premio:true,pacote:true,capitulos:STORY.capitulos.map(c=>c.id),regioes:REGIOES.slice(1).map((r:any)=>r.id)}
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
