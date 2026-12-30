// Identidade do governante: catálogo cosmético, validação, desbloqueios e perfil público. Só dados e regras, sem tela.
// Nada aqui altera produção, combate ou custo: estilo, brasão, moldura e título são aparência e informação.
// Os ids são estáveis e vão para o save: renomear o texto pode; trocar ou reaproveitar id, não.
const PERFIL_VERSAO=1
const PERFIL_LIMITES={nome:[3,18],reino:[3,20],descricao:90,destaques:3,idadeMaxima:120,idadeSocial:13,idadeAdulta:18}
// Condição de desbloqueio: null = livre. 'evento' e 'temporada' só abrem por perfilConceder (ainda sem uso no jogo).
const PERFIL_REQ:Record<string,{valor:(s:any)=>number,texto:(n:number)=>string}>={
  castelo:{valor:s=>s.levels[0],texto:n=>'Castelo no nível '+n},
  senhor:{valor:s=>lordLevel(s),texto:n=>'Governante no nível '+n},
  vitoria:{valor:s=>+!!s.won,texto:()=>'Vencer o primeiro acampamento'},
  soldados:{valor:s=>s.trained,texto:n=>'Treinar '+n.toLocaleString('pt-BR')+' soldados de infantaria'},
  curados:{valor:s=>s.healed,texto:n=>'Curar '+n+' feridos'},
  estudos:{valor:s=>sum(s.tech),texto:n=>n+' níveis de pesquisa'},
  marchas:{valor:s=>s.region.dispatches,texto:n=>n>1?'Enviar '+n+' marchas':'Enviar a primeira marcha'},
  muralha:{valor:s=>s.levels[12],texto:n=>'Muralha no nível '+n},
  alianca:{valor:s=>+(s.region.clan>=0),texto:()=>'Participar de uma aliança'},
  // No servidor o histórico das disputas é do reino, não da conta: o contador próprio (`stats.coroas`) cobre os dois casos.
  capital:{valor:s=>Math.max(s.stats?.coroas||0,(s.imperialHistory||[]).filter(h=>h.winner===0).length),texto:()=>'Vencer a disputa da capital'},
  disputas:{valor:s=>Math.max(s.stats?.copas||0,(s.imperialHistory||[]).filter(h=>h.entries.includes(0)).length),texto:n=>'Participar de '+n+' disputas da capital'},
  colheita:{valor:s=>s.stats?.coleta||0,texto:n=>'Trazer '+n.toLocaleString('pt-BR')+' recursos do mapa'},
  batalhas:{valor:s=>s.stats?.vitorias||0,texto:n=>'Vencer '+n+' batalhas contra outros reinos'},
  defesas:{valor:s=>s.stats?.defesas||0,texto:n=>'Repelir '+n+' ataques à sua cidade'},
  cacadas:{valor:s=>cacaTotal(s),texto:n=>n>1?'Vencer '+n+' caçadas':'Vencer a primeira caçada'},
  bestiario:{valor:s=>Object.keys(s.caca?.abates||{}).length,texto:n=>'Vencer '+n+' espécies do bestiário'},
  gigante:{valor:s=>s.caca?.abates?.gigante||0,texto:n=>'Ajudar a derrubar o Gigante de granito'+(n>1?' '+n+' vezes':'')},
  reicinzas:{valor:s=>s.caca?.abates?.rei||0,texto:()=>'Ajudar a derrubar o Rei das Cinzas'},
  // Só pela Loja Real: nenhum contador libera, só o registro da compra.
  loja:{valor:()=>0,texto:()=>'À venda na Loja Real'},
  pacote:{valor:()=>0,texto:n=>'Exclusivo do '+(LOJA.pacotes[n-1]?.nome||'pacote')},
  // Mérito: contadores que o motor guarda. Dias só contam quando há ordem dada no dia.
  territorios:{valor:s=>s.stats?.conquistas||0,texto:n=>'Tomar '+n+' fortes'},
  dias:{valor:s=>s.stats?.dias||0,texto:n=>'Governar em '+n+' dias diferentes'},
  lideranca:{valor:s=>s.stats?.lideranca||0,texto:n=>'Liderar uma aliança por '+n+' dias'},
  comercio:{valor:s=>(s.stats?.comercio||0)+(s.stats?.trocado||0),texto:n=>'Negociar '+n.toLocaleString('pt-BR')+' recursos no Mercado'},
  producao:{valor:s=>[0,1,2,3].reduce((n,k)=>n+producers(s,k).reduce((m,i)=>m+unitRate(typeOf(i),s.levels[i]),0),0),texto:n=>'Produzir '+n.toLocaleString('pt-BR')+' recursos por hora'},
  eventos:{valor:s=>Math.max(s.stats?.copas||0,(s.imperialHistory||[]).filter(h=>h.entries.includes(0)).length)+(s.caca?.abates?.gigante||0)+(s.caca?.abates?.rei||0),texto:n=>'Participar de '+n+' disputas da capital ou quedas de chefe'},
  evento:{valor:()=>0,texto:()=>'Recompensa de evento'},
  temporada:{valor:()=>0,texto:()=>'Recompensa de temporada'},
}
// Cosméticos do catálogo da loja viram itens do perfil: nome, raridade e arte têm uma fonte só.
const perfilDaLoja=(grupo:string)=>LOJA_COSMETICOS.filter(c=>c.grupo===grupo).map(c=>{
  const k=LOJA.pacotes.findIndex(p=>[p.cosmetico,p.extra].some(x=>x&&x[0]===grupo&&x[1]===c.id))
  return PERFIL_ITEM(c.id,c.nome,{raridade:c.raridade,arte:c.arte,texto:c.descricao,...(grupo==='retratos'?{personagem:'x'}:{})},k<0?{tipo:'loja',n:1}:{tipo:'pacote',n:k+1})
})
const PERFIL_ITEM=(id:string,nome:string,extra:any={},req:any=null)=>({id,nome,req,...extra})
const PERFIL={
  retratos:[
    PERFIL_ITEM('alda','Dama do manto azul',{personagem:'f',arte:'portrait_alda'}),
    PERFIL_ITEM('iara','Senhora do manto verde',{personagem:'f',arte:'portrait_iara'}),
    PERFIL_ITEM('maura','Castelã ruiva',{personagem:'f',arte:'portrait_maura'}),
    PERFIL_ITEM('cora','Regente do capuz ocre',{personagem:'f',arte:'portrait_cora'}),
    PERFIL_ITEM('nara','Soberana das tranças',{personagem:'f',arte:'portrait_nara'}),
    PERFIL_ITEM('elisa','Herdeira de veludo',{personagem:'f',arte:'portrait_elisa'}),
    PERFIL_ITEM('governador','Senhor da coroa',{personagem:'m',arte:'hero_governor'}),
    PERFIL_ITEM('rui','Cavaleiro de malha',{personagem:'m',arte:'portrait_rui'}),
    PERFIL_ITEM('raul','Veterano da cicatriz',{personagem:'m',arte:'portrait_raul'}),
    PERFIL_ITEM('enzo','Lorde da armadura negra',{personagem:'m',arte:'portrait_enzo'}),
    PERFIL_ITEM('gil','Mestre encapuzado',{personagem:'m',arte:'portrait_gil'}),
    PERFIL_ITEM('bento','Barão do manto rubro',{personagem:'m',arte:'portrait_bento'}),
    PERFIL_ITEM('rainha','Rainha das estrelas',{personagem:'f',arte:'governante_f1'}),
    PERFIL_ITEM('matriarca','Matriarca do Norte',{personagem:'f',arte:'governante_f2'}),
    PERFIL_ITEM('maritima','Senhora das marés',{personagem:'f',arte:'governante_f3'}),
    PERFIL_ITEM('princesa','Princesa do véu dourado',{personagem:'f',arte:'governante_f4'}),
    PERFIL_ITEM('loba','Loba da serra',{personagem:'f',arte:'governante_f5'}),
    PERFIL_ITEM('capita','Capitã de aço',{personagem:'f',arte:'governante_f6'}),
    PERFIL_ITEM('guardiao','Guardião do manto ocre',{personagem:'m',arte:'governante_m1'}),
    PERFIL_ITEM('velhorei','Velho rei coroado',{personagem:'m',arte:'governante_m2'}),
    PERFIL_ITEM('mestre','Mestre das lâminas',{personagem:'m',arte:'governante_m3'}),
    PERFIL_ITEM('emir','Emir do turbante rubro',{personagem:'m',arte:'governante_m4'}),
    PERFIL_ITEM('jarl','Jarl das neves',{personagem:'m',arte:'governante_m5'}),
    PERFIL_ITEM('campeao','Campeão do torneio',{personagem:'m',arte:'governante_m6'}),
    ...perfilDaLoja('retratos'),
  ],
  formas:[PERFIL_ITEM('gotico','Gótico'),PERFIL_ITEM('iberico','Ibérico'),PERFIL_ITEM('torneio','Torneio'),PERFIL_ITEM('redondo','Broquel')],
  divisoes:[PERFIL_ITEM('pleno','Pleno'),PERFIL_ITEM('partido','Partido'),PERFIL_ITEM('cortado','Cortado'),PERFIL_ITEM('esquartelado','Esquartelado'),PERFIL_ITEM('banda','Banda'),PERFIL_ITEM('chevron','Asna')],
  simbolos:[
    PERFIL_ITEM('leao','Leão'),PERFIL_ITEM('aguia','Águia'),PERFIL_ITEM('lobo','Lobo'),PERFIL_ITEM('cervo','Cervo'),
    PERFIL_ITEM('espada','Espada'),PERFIL_ITEM('torre','Torre'),PERFIL_ITEM('coroa','Coroa'),PERFIL_ITEM('arvore','Árvore'),
    PERFIL_ITEM('lis','Flor-de-lis',{},{tipo:'castelo',n:6}),PERFIL_ITEM('sol','Sol',{},{tipo:'estudos',n:10}),
    ...perfilDaLoja('simbolos'),
  ],
  // hex = tom do campo; claro = metal heráldico (pede símbolo escuro ou cor por cima).
  cores:[
    PERFIL_ITEM('goles','Vermelho',{hex:'#8c1f22',claro:false}),PERFIL_ITEM('blau','Azul',{hex:'#1f4a86',claro:false}),
    PERFIL_ITEM('sinople','Verde',{hex:'#23603b',claro:false}),PERFIL_ITEM('purpura','Púrpura',{hex:'#5a2a6e',claro:false}),
    PERFIL_ITEM('sable','Negro',{hex:'#24262b',claro:false}),PERFIL_ITEM('vinho','Vinho',{hex:'#54182a',claro:false}),
    PERFIL_ITEM('petroleo','Petróleo',{hex:'#155a63',claro:false}),PERFIL_ITEM('ouro','Ouro',{hex:'#d6a63c',claro:true}),
    PERFIL_ITEM('prata','Prata',{hex:'#cfd3d6',claro:true}),PERFIL_ITEM('marfim','Marfim',{hex:'#e4d3ad',claro:true}),
    PERFIL_ITEM('cobre','Cobre',{hex:'#b86a35',claro:true}),
  ],
  ornamentos:[PERFIL_ITEM('nenhum','Nenhum'),PERFIL_ITEM('faixa','Faixa'),PERFIL_ITEM('espadas','Espadas cruzadas',{},{tipo:'vitoria',n:1}),PERFIL_ITEM('louros','Louros',{},{tipo:'soldados',n:100}),PERFIL_ITEM('coroa','Coroa',{},{tipo:'castelo',n:10})],
  estandartes:[PERFIL_ITEM('reto','Reto'),PERFIL_ITEM('cauda','Cauda de andorinha'),PERFIL_ITEM('ponta','Flâmula')],
  molduras:[
    PERFIL_ITEM('ferro','Ferro forjado'),PERFIL_ITEM('bronze','Bronze'),
    PERFIL_ITEM('prata','Prata lavrada',{},{tipo:'castelo',n:5}),PERFIL_ITEM('louros','Louros da vitória',{},{tipo:'vitoria',n:1}),
    PERFIL_ITEM('ouro','Ouro senhorial',{},{tipo:'senhor',n:10}),PERFIL_ITEM('imperial','Imperial',{},{tipo:'capital',n:1}),
    PERFIL_ITEM('muralha','Pedra e torre',{},{tipo:'muralha',n:15}),PERFIL_ITEM('colheita','Sol da colheita',{},{tipo:'colheita',n:500000}),
    PERFIL_ITEM('erudito','Lápis-lazúli',{},{tipo:'estudos',n:100}),PERFIL_ITEM('cacador','Lobo de bronze',{},{tipo:'cacadas',n:50}),
    // Mérito: nunca à venda.
    PERFIL_ITEM('cidadela','Senhor da cidadela',{raridade:'lendaria',merito:true},{tipo:'castelo',n:30}),PERFIL_ITEM('campeao','Campeão das batalhas',{raridade:'epica',merito:true},{tipo:'batalhas',n:100}),
    PERFIL_ITEM('marcos','Marcos conquistados',{raridade:'epica',merito:true},{tipo:'territorios',n:20}),PERFIL_ITEM('auroras','Cem auroras',{raridade:'epica',merito:true},{tipo:'dias',n:100}),
    PERFIL_ITEM('arena','Veterano dos eventos',{raridade:'epica',merito:true},{tipo:'eventos',n:25}),PERFIL_ITEM('lider','Voz da aliança',{raridade:'epica',merito:true},{tipo:'lideranca',n:30}),
    PERFIL_ITEM('presas','Mestre das presas',{raridade:'epica',merito:true},{tipo:'cacadas',n:500}),PERFIL_ITEM('caravana','Roda de ouro',{raridade:'epica',merito:true},{tipo:'comercio',n:5000000}),
    PERFIL_ITEM('prosperidade','Terra farta',{raridade:'epica',merito:true},{tipo:'producao',n:150000}),PERFIL_ITEM('trono','Trono de ferro',{raridade:'imperial',merito:true},{tipo:'capital',n:3}),
    ...perfilDaLoja('molduras'),
  ],
  // Espaços visuais: vazios por padrão. Só aparência, em `perfil.visual`.
  cores_titulo:perfilDaLoja('cores_titulo'),fundos:perfilDaLoja('fundos'),marchas:perfilDaLoja('marchas'),chegadas:perfilDaLoja('chegadas'),
  luzes:perfilDaLoja('luzes'),portoes:perfilDaLoja('portoes'),pracas:perfilDaLoja('pracas'),estandartes_vivos:perfilDaLoja('estandartes_vivos'),
  // Título honorífico: aparência. Não é cargo da corte nem nível de governante.
  titulos:[
    PERFIL_ITEM('nenhum','Sem título'),
    PERFIL_ITEM('restaurador','{Restaurador|Restauradora} do vale',{arte:'titulo_restaurador'},{tipo:'castelo',n:3}),
    PERFIL_ITEM('castelao','{Castelão|Castelã}',{arte:'titulo_castelao'},{tipo:'castelo',n:5}),
    PERFIL_ITEM('desbravador','{Desbravador|Desbravadora} das estradas',{arte:'titulo_desbravador'},{tipo:'marchas',n:25}),
    PERFIL_ITEM('patrono','{Patrono|Patrona} dos sábios',{arte:'titulo_patrono'},{tipo:'estudos',n:10}),
    PERFIL_ITEM('marechal','{Marechal|Marechala} de campo',{arte:'titulo_marechal'},{tipo:'soldados',n:1000}),
    PERFIL_ITEM('conde','{Conde|Condessa} do vale',{arte:'titulo_conde'},{tipo:'castelo',n:10}),
    PERFIL_ITEM('duque','{Duque|Duquesa} da fronteira',{arte:'titulo_duque'},{tipo:'castelo',n:20}),
    PERFIL_ITEM('cacador','{Caçador|Caçadora} dos ermos',{arte:'medal_caca'},{tipo:'cacadas',n:100}),
    PERFIL_ITEM('quebramontanhas','{Quebrador|Quebradora} de montanhas',{arte:'gigante'},{tipo:'gigante',n:1}),
    PERFIL_ITEM('muralhas','{Mestre|Mestra} das Muralhas',{arte:'conquista_baluarte'},{tipo:'muralha',n:20}),
    PERFIL_ITEM('colheitas','{Senhor|Senhora} das Colheitas',{arte:'item_food2500'},{tipo:'colheita',n:1000000}),
    PERFIL_ITEM('gigantes','{Caçador|Caçadora} de Gigantes',{arte:'item_runa'},{tipo:'gigante',n:5}),
    PERFIL_ITEM('estrategista','Estrategista do Reino',{arte:'pesquisa_2'},{tipo:'batalhas',n:50}),
    PERFIL_ITEM('guardiaocoroa','{Guardião|Guardiã} da Coroa',{arte:'gear_defensiva_5'},{tipo:'disputas',n:5}),
    PERFIL_ITEM('erudito','{Erudito|Erudita} Imperial',{arte:'pesquisa_6'},{tipo:'estudos',n:150}),
    PERFIL_ITEM('coroado','{Portador|Portadora} da Coroa de Ferro',{arte:'titulo_coroado'},{tipo:'capital',n:1}),
  ],
  // Conquistas: comprovadas pelo estado real; o jogador escolhe até três para exibir.
  conquistas:[
    PERFIL_ITEM('fundacao','Primeira pedra',{arte:'conquista_fundacao'},{tipo:'castelo',n:2}),
    PERFIL_ITEM('estrada','Primeira marcha',{arte:'conquista_estrada'},{tipo:'marchas',n:1}),
    PERFIL_ITEM('vitoria','Primeira vitória',{arte:'conquista_vitoria'},{tipo:'vitoria',n:1}),
    PERFIL_ITEM('juramento','Juramento de aliança',{arte:'conquista_juramento'},{tipo:'alianca',n:1}),
    PERFIL_ITEM('hoste','Cem espadas',{arte:'conquista_hoste'},{tipo:'soldados',n:100}),
    PERFIL_ITEM('misericordia','Cuidar dos feridos',{arte:'conquista_misericordia'},{tipo:'curados',n:25}),
    PERFIL_ITEM('saber','Portas da Academia',{arte:'conquista_saber'},{tipo:'estudos',n:5}),
    PERFIL_ITEM('baluarte','Muralha firme',{arte:'conquista_baluarte'},{tipo:'muralha',n:8}),
    PERFIL_ITEM('burgo','Era do burgo',{arte:'conquista_burgo'},{tipo:'castelo',n:10}),
    PERFIL_ITEM('rastro','Primeiro rastro',{arte:'medal_caca'},{tipo:'cacadas',n:1}),
    PERFIL_ITEM('batida','Cinquenta rastros',{arte:'medal_ataque'},{tipo:'cacadas',n:50}),
    PERFIL_ITEM('naturalista','Livro das criaturas',{arte:'fera_lobo'},{tipo:'bestiario',n:6}),
    PERFIL_ITEM('granito','Pele de granito',{arte:'gigante'},{tipo:'gigante',n:1}),
    PERFIL_ITEM('cinzas','Queda do Rei das Cinzas',{arte:'rei_orc'},{tipo:'reicinzas',n:1}),
    PERFIL_ITEM('capital','A Coroa de Ferro',{arte:'conquista_capital'},{tipo:'capital',n:1}),
    PERFIL_ITEM('celeiro','Celeiro do vale',{arte:'item_food2500'},{tipo:'colheita',n:100000}),
    PERFIL_ITEM('escudo','Portão que não cede',{arte:'medal_defesa'},{tipo:'defesas',n:10}),
    PERFIL_ITEM('campeao','Dez campos vencidos',{arte:'pesquisa_10'},{tipo:'batalhas',n:10}),
    PERFIL_ITEM('biblioteca','Cinquenta estudos',{arte:'pesquisa_6'},{tipo:'estudos',n:50}),
    PERFIL_ITEM('sabedoria','Cem estudos',{arte:'pesquisa_26'},{tipo:'estudos',n:100}),
    PERFIL_ITEM('cidadela','Era da cidadela',{arte:'capitulo_8'},{tipo:'castelo',n:20}),
    PERFIL_ITEM('sede','Sede da coroa',{arte:'capitulo_9'},{tipo:'castelo',n:30}),
    PERFIL_ITEM('grandecacada','Duzentos rastros',{arte:'medal_caca'},{tipo:'cacadas',n:200}),
  ],
  // Estilo de governo: apresentação e sugestões. Não dá bônus, não bloqueia nada e pode ser trocado quando quiser.
  estilos:[
    PERFIL_ITEM('conquistador','Conquistador',{lema:'O vale pertence a quem o defende de pé.',texto:'Prefere tropas prontas e campo aberto.',ordens:[
      {texto:'Exército com 150 soldados',alvo:150,valor:s=>sum(s.army),ir:'treinar'},{texto:'Acampamentos e marchas: 10 saídas',alvo:10,valor:s=>s.region.dispatches,ir:'mapa'},{texto:'Quartel no nível 5',alvo:5,valor:s=>s.levels[2],ir:'lote:2'}]}),
    PERFIL_ITEM('guardiao','Guardião',{lema:'Nenhum portão cai enquanto alguém vigia.',texto:'Prefere muralha alta e povo seguro.',ordens:[
      {texto:'Muralha no nível 5',alvo:5,valor:s=>s.levels[12],ir:'lote:12'},{texto:'Hospital no nível 3',alvo:3,valor:s=>s.levels[3],ir:'lote:3'},{texto:'20 armadilhas prontas',alvo:20,valor:s=>s.traps,ir:'lote:12'}]}),
    PERFIL_ITEM('mercador','Mercador',{lema:'Celeiro cheio vence inverno e cerco.',texto:'Prefere produção forte e estoque folgado.',ordens:[
      {texto:'Serraria no nível 5',alvo:5,valor:s=>s.levels[1],ir:'lote:1'},{texto:'Fazenda no nível 5',alvo:5,valor:s=>s.levels[5],ir:'lote:5'},{texto:'5 mil de madeira em estoque',alvo:5000,valor:s=>s.r[0],ir:'recursos'}]}),
    PERFIL_ITEM('diplomata','Diplomata',{lema:'Uma palavra cumprida vale dez lanças.',texto:'Prefere alianças e acordos.',ordens:[
      {texto:'Participar de uma aliança',alvo:1,valor:s=>+(s.region.clan>=0),ir:'alianca'},{texto:'Embaixada construída',alvo:1,valor:s=>s.levels[14],ir:'lote:14'},{texto:'Castelo no nível 8',alvo:8,valor:s=>s.levels[0],ir:'lote:0'}]}),
    PERFIL_ITEM('estrategista','Estrategista',{lema:'A batalha se ganha na mesa de mapas.',texto:'Prefere pesquisa e tropas variadas.',ordens:[
      {texto:'Academia construída',alvo:1,valor:s=>s.levels[8],ir:'lote:8'},{texto:'3 níveis de pesquisa',alvo:3,valor:s=>sum(s.tech),ir:'pesquisa'},{texto:'Dois tipos de tropa',alvo:2,valor:s=>s.army.filter(n=>n>0).length,ir:'treinar'}]}),
    PERFIL_ITEM('explorador','Explorador',{lema:'Mapa em branco é convite.',texto:'Prefere colunas na estrada e novas terras.',ordens:[
      {texto:'5 marchas enviadas',alvo:5,valor:s=>s.region.dispatches,ir:'mapa'},{texto:'Primeiro acampamento vencido',alvo:1,valor:s=>+!!s.won,ir:'mapa'},{texto:'3 lugares favoritos no mapa',alvo:3,valor:s=>s.fav.length,ir:'mapa'}]}),
    PERFIL_ITEM('construtor','Construtor',{lema:'Pedra bem assentada dura mais que reis.',texto:'Prefere ver a cidade crescer.',ordens:[
      {texto:'Soma de 25 níveis de construção',alvo:25,valor:s=>sum(s.levels),ir:'construir'},{texto:'Castelo no nível 5',alvo:5,valor:s=>s.levels[0],ir:'lote:0'},{texto:'Dez construções de pé',alvo:10,valor:s=>s.levels.filter(n=>n>0).length,ir:'construir'}]}),
  ],
}
// O padrão é o que os panos da cidade sempre mostraram: coroa dourada em campo vermelho.
const BRASAO_PADRAO={forma:'gotico',divisao:'pleno',simbolo:'coroa',cor1:'goles',cor2:'ouro',ornamento:'nenhum',estandarte:'cauda'}
const BRASAO_CAMPOS:Record<string,string>={forma:'formas',divisao:'divisoes',simbolo:'simbolos',cor1:'cores',cor2:'cores',ornamento:'ornamentos',estandarte:'estandartes'}
// Campo de `perfil.visual` e o grupo do catálogo que ele aceita.
const VISUAL_CAMPOS:Record<string,string>={marcha:'marchas',chegada:'chegadas',luz:'luzes',portao:'portoes',praca:'pracas',corTitulo:'cores_titulo',fundo:'fundos',estandarte:'estandartes_vivos'}
const validVisual=(v:any)=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.entries(v).every(([k,id])=>Object.hasOwn(VISUAL_CAMPOS,k)&&!!perfilItem(VISUAL_CAMPOS[k],id))
// O que este reino está usando. Rival do jogo não tem cosmético; outra pessoa chega pelo registro público do servidor.
const visualDe=(b:any):any=>b?.perfil?.visual||b?.publico?.visual||{}
const PERFIL_FAIXAS=['nd','menor13','13a17','adulto']
const perfilItem=(grupo:string,id:any)=>(PERFIL as any)[grupo].find(x=>x.id===id)
const perfilChave=(grupo:string,id:string)=>grupo+':'+id
function perfilLiberado(s:any,grupo:string,item:any){
  return !item.req||(s.perfil?.desbloqueios||[]).includes(perfilChave(grupo,item.id))||PERFIL_REQ[item.req.tipo].valor(s)>=item.req.n
}
const perfilTextoReq=(item:any)=>item.req?PERFIL_REQ[item.req.tipo].texto(item.req.n):'Disponível desde o início'

// ---------- validação de nomes e idade ----------
// Filtro mínimo do aparelho: palavras reservadas e ofensivas guardadas como resumo numérico (o repositório é público).
// Não substitui moderação: com jogadores reais, a decisão é do servidor.
const perfilResumo=(t:string)=>{let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619)>>>0;return h}
const NOMES_BARRADOS=new Set<number>([68726703,448852510,464706525,530301816,562353425,641486548,819805123,825071621,943661769,1007568896,1047407909,1242455562,1277788517,1418208120,1535979800,1613951685,1633526216,1698156692,1702699262,1750095183,1784027501,1825958011,2090526271,2119365752,2123226675,2154276371,2204273493,2206182249,2228707569,2279489446,2283036957,2356900980,2361741486,2389163037,2430874549,2444789715,2523928442,2562532229,2571441072,2618999422,2645720917,2679453010,2776528240,2824268595,2844969038,2884191896,3104104341,3104482549,3113704797,3114006918,3168946342,3330427572,3370398128,3421054578,3510611045,3642782465,3657011761,3739672974,3743212698,3758695880,3765703602,3779569730,3866578250,3873811249,3881725479,3974777505,4195943655,4292307151])
const NOMES_RESERVADOS=['admin','administrador','administradora','moderador','moderadora','suporte','sistema','oficial','coroasdeferro','aldric','siraldric','equipe']
const TROCAS:Record<string,string>={'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t'}
const nomeSimples=(t:string)=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[013457]/g,c=>TROCAS[c]).replace(/(.)\1+/g,'$1')
// Teclados de celular trocam o apóstrofo reto pelo curvo: os dois viram o mesmo.
const nomeLimpo=(t:any)=>String(t??'').normalize('NFC').replace(/[\u2018\u2019\u00b4`]/g,"'").replace(/[\s\u00a0]+/g,' ').trim()
// Devolve o motivo da recusa, ou null quando o nome serve. As telas traduzem o motivo.
function nomeRecusado(valor:any,campo:'nome'|'reino'){
  const t=nomeLimpo(valor),[min,max]=PERFIL_LIMITES[campo],n=[...t].length
  if(!n)return 'vazio'
  if(n<min)return 'curto'
  if(n>max)return 'longo'
  if(!/^[\p{L}][\p{L}\p{M}0-9' -]*$/u.test(t)||/[' -]{2}/.test(t)||/[' -]$/.test(t))return 'caracteres'
  if((t.match(/[0-9]/g)||[]).length>3)return 'numeros'
  if(/(.)\1{3}/iu.test(t))return 'repetido'
  const partes=t.split(/[' -]/).map(nomeSimples),junto=nomeSimples(t.replace(/[' -]/g,''))
  if([junto,...partes].some(p=>NOMES_RESERVADOS.some(r=>nomeSimples(r)===p)))return 'reservado'
  if([junto,...partes].some(p=>NOMES_BARRADOS.has(perfilResumo(p))))return 'improprio'
  return null
}
const NOME_MOTIVO:Record<string,string>={
  vazio:'Escreva um nome.',curto:'Use pelo menos '+PERFIL_LIMITES.nome[0]+' letras.',longo:'Nome longo demais.',
  caracteres:'Use letras, números, espaço, hífen ou apóstrofo, começando por letra.',numeros:'Use no máximo três números.',
  repetido:'Evite repetir a mesma letra.',reservado:'Esse nome é reservado.',improprio:'Escolha outro nome.',
}
function descricaoRecusada(valor:any){
  const t=nomeLimpo(valor)
  if([...t].length>PERFIL_LIMITES.descricao)return 'longo'
  if(/[<>{}\\]|https?:|www\.|@/i.test(t)||/\d{5}/.test(t.replace(/[\s.-]/g,'')))return 'caracteres'
  return t.split(/[^\p{L}0-9]+/u).some(p=>NOMES_BARRADOS.has(perfilResumo(nomeSimples(p))))?'improprio':null
}
// Só a faixa sai daqui: a data digitada nunca entra em comando, save, evento ou relatório.
function idadeFaixa(dia:any,mes:any,ano:any,hoje:{dia:number,mes:number,ano:number}){
  if([dia,mes,ano].every(v=>v===''||v===null||v===undefined))return {faixa:'nd'}
  const [d,m,a]=[dia,mes,ano].map(Number)
  if(![d,m,a].every(Number.isInteger)||m<1||m>12||d<1||a<1000)return {erro:'invalida'}
  const bissexto=a%4===0&&a%100!==0||a%400===0
  if(d>[31,bissexto?29:28,31,30,31,30,31,31,30,31,30,31][m-1])return {erro:'invalida'}
  const antes=hoje.mes<m||hoje.mes===m&&hoje.dia<d,anos=hoje.ano-a-+antes
  if(anos<0)return {erro:'futura'}
  if(anos>PERFIL_LIMITES.idadeMaxima)return {erro:'invalida'}
  return {faixa:anos<PERFIL_LIMITES.idadeSocial?'menor13':anos<PERFIL_LIMITES.idadeAdulta?'13a17':'adulto'}
}

// ---------- privacidade ----------
// Cada item diz quem vê. Fica em `perfil.social`, opcional no save: sem ele valem os padrões abaixo.
const PRIVACIDADE:{id:string,nome:string,padrao:string,niveis?:string[]}[]=[
  {id:'descricao',nome:'Biografia',padrao:'todos'},{id:'foto',nome:'Foto própria',padrao:'todos'},
  {id:'militar',nome:'Vitórias, derrotas, caçadas e chefes',padrao:'todos'},{id:'trofeus',nome:'Troféus de caçada',padrao:'todos'},
  {id:'conquistas',nome:'Conquistas e vitrine',padrao:'todos'},{id:'numeros',nome:'Estatísticas e recordes',padrao:'todos'},{id:'marcos',nome:'Histórico de marcos',padrao:'todos'},{id:'eventos',nome:'Participação em eventos',padrao:'todos'},
  {id:'ingresso',nome:'Data de ingresso',padrao:'todos'},{id:'provincia',nome:'Província',padrao:'todos'},
  {id:'atividade',nome:'Estado de atividade',padrao:'amigos'},{id:'mensagens',nome:'Quem pode mandar mensagem privada',padrao:'amigos'},
  {id:'pedidos',nome:'Quem pode pedir amizade',padrao:'todos',niveis:['todos','ninguem']},
]
const PRIVACIDADE_NIVEIS:Record<string,string>={todos:'Todos',amigos:'Só amigos',ninguem:'Ninguém'}
const privacidadeItem=(id:any)=>PRIVACIDADE.find(x=>x.id===id)
const privacidadeNiveis=(x:any):string[]=>x.niveis||Object.keys(PRIVACIDADE_NIVEIS)
const privacidadeDe=(p:any,id:string):string=>p?.social?.privacidade?.[id]||privacidadeItem(id)!.padrao
// `relacao` é a de quem olha com o dono do perfil: 'eu', 'amigo' ou outra.
const podeVer=(p:any,id:string,relacao:string)=>relacao==='eu'||privacidadeDe(p,id)==='todos'||privacidadeDe(p,id)==='amigos'&&relacao==='amigo'
function validPerfilSocial(x:any){
  return !!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>k==='foto'||k==='privacidade')&&(x.foto===undefined||x.foto===true)&&
    (x.privacidade===undefined||!!x.privacidade&&typeof x.privacidade==='object'&&!Array.isArray(x.privacidade)&&
      Object.entries(x.privacidade).every(([k,v])=>!!privacidadeItem(k)&&privacidadeNiveis(privacidadeItem(k)).includes(v as string)))
}

// ---------- estado ----------
function perfilNew(){
  return {versao:PERFIL_VERSAO,registrado:false,convite:true,nome:'',personagem:'m',tratamento:'',retrato:'governador',brasao:{...BRASAO_PADRAO},
    moldura:'ferro',titulo:'nenhum',estilo:'',descricao:'',destaques:[] as string[],desbloqueios:[] as string[],privado:{faixa:'nd'},marcos:{} as Record<string,number>}
}
// Marcos: quando cada conquista foi alcançada. Zero quer dizer "antes de o reino passar a anotar datas": numa partida antiga o feito é
// comprovado pelo estado, mas o dia só aparece quando o próprio registro do jogo o guarda (primeiras caçadas e disputas da capital).
const validMarcos=(m:any)=>!!m&&typeof m==='object'&&!Array.isArray(m)&&Object.entries(m).every(([k,t])=>!!perfilItem('conquistas',k)&&Number.isSafeInteger(t)&&(t as number)>=0)
function marcosProvados(s:any,id:string){
  const c=s.caca?.primeiras||{},datas=Object.values(c).filter((t:any)=>t>0) as number[]
  if(id==='granito')return c.gigante||0
  if(id==='cinzas')return c.rei||0
  if(id==='rastro')return datas.length?Math.min(...datas):0
  if(id==='capital'){const h=(s.imperialHistory||[]).filter((h:any)=>h.winner===0).map((h:any)=>h.start);return h.length?Math.min(...h):0}
  return 0
}
function perfilMarcos(s:any){
  const p=s.perfil;if(!p)return
  const antigo=!p.marcos;if(antigo)p.marcos={}
  for(const c of PERFIL.conquistas)if(p.marcos[c.id]===undefined&&perfilLiberado(s,'conquistas',c))p.marcos[c.id]=antigo?marcosProvados(s,c.id):s.t
  // Cada conquista vale pontos VIP uma única vez; a marca da concessão impede repetir, inclusive nas partidas antigas.
  if(s.vip?.concessoes)for(const id in p.marcos)if(s.vip.concessoes['conquista:'+id]===undefined)vipPontos(s,'conquista',id)
}
function validPerfil(p:any){
  const textos=a=>Array.isArray(a)&&a.every(v=>typeof v==='string')&&new Set(a).size===a.length
  return !!p&&p.versao===PERFIL_VERSAO&&typeof p.registrado==='boolean'&&typeof p.convite==='boolean'&&
    typeof p.nome==='string'&&[...p.nome].length<=PERFIL_LIMITES.nome[1]&&(!p.registrado||!!p.nome)&&
    ['f','m'].includes(p.personagem)&&['','f','m'].includes(p.tratamento)&&!!perfilItem('retratos',p.retrato)&&!!p.brasao&&
    Object.keys(p.brasao).length===Object.keys(BRASAO_CAMPOS).length&&Object.entries(BRASAO_CAMPOS).every(([k,g])=>!!perfilItem(g,p.brasao[k]))&&
    !!perfilItem('molduras',p.moldura)&&!!perfilItem('titulos',p.titulo)&&(p.estilo===''||!!perfilItem('estilos',p.estilo))&&
    typeof p.descricao==='string'&&[...p.descricao].length<=PERFIL_LIMITES.descricao&&
    textos(p.destaques)&&p.destaques.length<=PERFIL_LIMITES.destaques&&p.destaques.every(id=>!!perfilItem('conquistas',id))&&
    (p.marcos===undefined||validMarcos(p.marcos))&&textos(p.desbloqueios)&&!!p.privado&&PERFIL_FAIXAS.includes(p.privado.faixa)&&Object.keys(p.privado).length===1&&
    (p.social===undefined||validPerfilSocial(p.social))&&(p.visual===undefined||validVisual(p.visual))
}
// Registro ilegível: aproveita campo a campo o que ainda faz sentido; o resto volta ao padrão.
function perfilRepair(p:any,spare:any){
  if(validPerfil(spare)&&(!p||typeof p!=='object'))return structuredClone(spare)
  const b:any=perfilNew(),x=p&&typeof p==='object'?p:{}
  for(const k of Object.keys(b)){
    const t:any=structuredClone(b)
    if(k==='brasao'){for(const c of Object.keys(BRASAO_CAMPOS))if(perfilItem(BRASAO_CAMPOS[c],x.brasao?.[c]))b.brasao[c]=x.brasao[c];continue}
    if(k==='registrado'||k==='marcos'&&x.marcos===undefined)continue
    t[k]=x[k];if(validPerfil(t))b[k]=x[k]
  }
  b.registrado=x.registrado===true&&!!b.nome
  if(x.visual&&typeof x.visual==='object'){const v=Object.fromEntries(Object.entries(x.visual).filter(([k,id])=>validVisual({[k]:id})));if(Object.keys(v).length)b.visual=v}
  // Escolha de privacidade sobrevive ao reparo item a item; o ilegível volta ao padrão.
  if(x.social&&typeof x.social==='object'){
    const social:any={}
    if(x.social.foto===true)social.foto=true
    const escolhas=Object.entries(x.social.privacidade||{}).filter(([k,v])=>validPerfilSocial({privacidade:{[k]:v}}))
    if(escolhas.length)social.privacidade=Object.fromEntries(escolhas)
    if(Object.keys(social).length)b.social=social
  }
  return b
}
const perfilNome=(s:any)=>s.perfil?.nome||'Governante'
const reinoNome=(s:any)=>s.cityName||'Valedouro'
// Texto com tratamento: '{meu senhor|minha senhora}' segue o personagem escolhido; antes da escolha, vale a terceira forma, se houver.
function tratar(s:any,texto:string){
  const t=s.perfil?.tratamento||''
  return texto.replace(/\{nome\}/g,perfilNome(s)).replace(/\{reino\}/g,reinoNome(s))
    .replace(/\{([^{}|]*)\|([^{}|]*)(?:\|([^{}|]*))?\}/g,(_,m,f,n)=>t==='f'?f:t==='m'||n===undefined?m:n)
}
const perfilTitulo=(s:any)=>{const t=perfilItem('titulos',s.perfil?.titulo);return !t||t.id==='nenhum'?'':tratar(s,t.nome)}
// Contato social (texto livre visível a outros) só para quem informou ter 13 anos ou mais.
const perfilSocial=(p:any)=>['13a17','adulto'].includes(p?.privado?.faixa)
function perfilCatalogo(s:any,grupo:string){
  return (PERFIL as any)[grupo].map(x=>({...x,liberado:perfilLiberado(s,grupo,x),requisito:perfilTextoReq(x)}))
}
// Entrega de cosmético: loja, pacote, evento ou temporada. Idempotente pela chave.
function perfilConceder(s:any,grupo:string,id:string){
  check(s.perfil&&perfilItem(grupo,id),'INVALID')
  const k=perfilChave(grupo,id)
  if(!s.perfil.desbloqueios.includes(k))s.perfil.desbloqueios.push(k)
}
// Estorno: o cosmético sai do guarda-roupa e, se estava em uso, o espaço volta ao padrão.
function perfilRevogar(s:any,grupo:string,id:string){
  const p=s.perfil,k=perfilChave(grupo,id);if(!p||!p.desbloqueios.includes(k))return
  p.desbloqueios=p.desbloqueios.filter((x:string)=>x!==k)
  const x=perfilItem(grupo,id);if(perfilLiberado(s,grupo,x))return
  if(grupo==='molduras'&&p.moldura===id)p.moldura='ferro'
  if(grupo==='retratos'&&p.retrato===id)p.retrato=p.personagem==='f'?'alda':'governador'
  if(grupo==='simbolos'&&p.brasao.simbolo===id)p.brasao={...BRASAO_PADRAO}
  for(const [campo,g] of Object.entries(VISUAL_CAMPOS))if(g===grupo&&p.visual?.[campo]===id)visualTroca(p,campo,'')
}
function visualTroca(p:any,campo:string,id:string){
  const v={...p.visual};if(id)v[campo]=id;else delete v[campo]
  if(Object.keys(v).length)p.visual=v;else delete p.visual
}
// Legibilidade: metal sobre metal ou cor sobre cor some de longe. Devolve a cor do símbolo que contrasta com o campo.
const corLuz=(hex:string)=>{const v=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(c=>c<=.03928?c/12.92:((c+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]}
const corContraste=(a:string,b:string)=>{const [x,y]=[corLuz(a),corLuz(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)}
function brasaoLeitura(b:any){
  const c1=perfilItem('cores',b.cor1).hex,c2=perfilItem('cores',b.cor2).hex,razao=corContraste(c1,c2)
  return {razao,boa:b.cor1!==b.cor2&&razao>=2}
}

// ---------- comandos ----------
function perfilAplicar(s:any,d:any){
  const p=s.perfil,campos=Object.keys(d)
  check(campos.length>0&&campos.every(k=>['nome','reino','personagem','retrato','brasao','moldura','titulo','estilo','descricao','destaques','foto','visual'].includes(k)),'INVALID')
  if('nome' in d){check(!nomeRecusado(d.nome,'nome'),'NAME');p.nome=nomeLimpo(d.nome)}
  if('reino' in d){check(!nomeRecusado(d.reino,'reino'),'NAME');s.cityName=nomeLimpo(d.reino)}
  // O tratamento segue o personagem: não é uma escolha à parte. Perfil antigo com tratamento diferente só muda quando a identidade é salva de novo.
  if('personagem' in d){check(['f','m'].includes(d.personagem),'INVALID');p.personagem=p.tratamento=d.personagem}
  const usar=(grupo,id)=>{const x=perfilItem(grupo,id);check(x,'INVALID');check(perfilLiberado(s,grupo,x),'LOCKED_ITEM');return id}
  if('retrato' in d)p.retrato=usar('retratos',d.retrato)
  if('moldura' in d)p.moldura=usar('molduras',d.moldura)
  if('titulo' in d)p.titulo=usar('titulos',d.titulo)
  if('estilo' in d)p.estilo=d.estilo===''?'':usar('estilos',d.estilo)
  if('brasao' in d){
    check(d.brasao&&Object.keys(d.brasao).every(k=>Object.hasOwn(BRASAO_CAMPOS,k)),'INVALID')
    const b={...p.brasao}
    for(const [k,id] of Object.entries(d.brasao))b[k]=usar(BRASAO_CAMPOS[k],id)
    check(brasaoLeitura(b).boa,'CONTRAST')
    p.brasao=b
  }
  if('descricao' in d){check(perfilSocial(p)||!d.descricao,'SOCIAL');check(!descricaoRecusada(d.descricao),'NAME');p.descricao=nomeLimpo(d.descricao)}
  if('destaques' in d){
    check(Array.isArray(d.destaques)&&d.destaques.length<=PERFIL_LIMITES.destaques&&new Set(d.destaques).size===d.destaques.length,'INVALID')
    p.destaques=d.destaques.map(id=>usar('conquistas',id))
  }
  // Vazio desequipa.
  if('visual' in d){
    check(d.visual&&typeof d.visual==='object'&&Object.keys(d.visual).length>0&&Object.keys(d.visual).every(k=>Object.hasOwn(VISUAL_CAMPOS,k)),'INVALID')
    for(const [k,id] of Object.entries(d.visual) as any)visualTroca(p,k,id===''?'':usar(VISUAL_CAMPOS[k],id))
  }
  // Aqui só a escolha de usar a foto; a imagem fica fora da partida (IndexedDB e rota própria do servidor).
  if('foto' in d){
    check(typeof d.foto==='boolean','INVALID')
    if(d.foto){check(perfilSocial(p),'SOCIAL');p.social={...p.social,foto:true}}
    else perfilSemFoto(p)
  }
}
function perfilSemFoto(p:any){
  if(!p.social)return
  delete p.social.foto
  if(!Object.keys(p.social).length)delete p.social
}
function perfilOrder(s:any,{op,faixa,grupo,...d}:any){
  const p=s.perfil
  check(p,'REQUIREMENT')
  if(op==='registrar'){
    check(!p.registrado,'REQUIREMENT')
    check('nome' in d&&'reino' in d&&'personagem' in d&&'retrato' in d&&PERFIL_FAIXAS.includes(faixa),'INVALID')
    perfilAplicar(s,d)
    p.privado={faixa};p.registrado=true;p.convite=false
  }
  else if(op==='editar'){
    if(faixa!==undefined){check(PERFIL_FAIXAS.includes(faixa),'INVALID');p.privado={faixa};if(!perfilSocial(p)){p.descricao='';perfilSemFoto(p)}}
    if(faixa===undefined||Object.keys(d).length)perfilAplicar(s,d)
    // Partida antiga que ganha nome pela tela de perfil passa a contar como registrada.
    if(p.nome&&!p.registrado){p.registrado=true;p.convite=false;if(!p.tratamento)p.tratamento=p.personagem}
  }
  else if(op==='padrao'){
    const base:any=perfilNew()
    if(grupo==='brasao')p.brasao=base.brasao
    else if(grupo==='aparencia'){p.brasao=base.brasao;p.moldura=base.moldura;p.titulo=base.titulo;p.estilo='';p.destaques=[];delete p.visual}
    else check(false,'INVALID')
  }
  else if(op==='convite')p.convite=false
  else if(op==='privacidade'){
    const {campo,valor}=d,x=privacidadeItem(campo)
    check(Object.keys(d).length===2&&!!x&&privacidadeNiveis(x).includes(valor),'INVALID')
    p.social={...p.social,privacidade:{...p.social?.privacidade,[campo]:valor}}
  }
  else check(false,'INVALID')
}

// ---------- perfil público ----------
// Brasões dos reinos do jogo, por posição: fixos e distintos, para reconhecer cada um no mapa e nos rankings.
const BRASOES_RIVAIS=[
  ['gotico','partido','cervo','sinople','marfim'],['iberico','pleno','torre','petroleo','prata'],['torneio','chevron','aguia','goles','ouro'],['redondo','banda','lobo','sable','cobre'],
  ['iberico','esquartelado','arvore','purpura','marfim'],['gotico','cortado','espada','vinho','prata'],['torneio','pleno','leao','cobre','sable'],['redondo','partido','aguia','blau','marfim'],
  ['gotico','banda','cervo','petroleo','ouro'],['iberico','cortado','torre','sable','marfim'],['torneio','esquartelado','coroa','sinople','ouro'],['redondo','chevron','leao','vinho','ouro'],
]
const ESTILO_RIVAL:Record<string,string>={mercador:'mercador',guardiao:'guardiao',conquistador:'conquistador',saqueador:'estrategista'}
function brasaoDe(w:any,b:any){
  if(b===w||b.perfil)return (b.perfil||w.perfil)?.brasao||BRASAO_PADRAO
  if(b.publico)return b.publico.brasao
  const i=Number.isInteger(b.seat)&&b.seat>=0?b.seat:w.bots.indexOf(b),[forma,divisao,simbolo,cor1,cor2]=BRASOES_RIVAIS[(i<0?0:i)%BRASOES_RIVAIS.length]
  return {forma,divisao,simbolo,cor1,cor2,ornamento:'nenhum',estandarte:['reto','cauda','ponta'][Math.max(0,i)%3]}
}
// O que outros podem ver: a ÚNICA fonte do que sai de um governador. Nunca inclui faixa etária, desbloqueios,
// dado de registro, tropas, recursos ou defesas. `ver` traz o que só quem pergunta sabe (relação com o dono, curtidas,
// atividade, versão da foto); no servidor é ele quem preenche.
const influenciaDe=(curtidas:number,capitulos:number,conquistas:number,titulos:number)=>{
  const r=RULES.social.influencia
  return curtidas*r.curtida+capitulos*r.capitulo+conquistas*r.conquista+titulos*r.titulo
}
// As parcelas somam exatamente o poder do governador.
function perfilPoder(b:any){const cidade=sum(b.levels)*100,saber=sum(b.tech)*70;return {militar:Math.max(0,power(b)-cidade-saber),tecnologico:saber,cidade}}
function perfilRecordes(b:any){
  const l:any[]=[],m=Object.entries(b.caca?.melhor||{}).filter(([e]:any)=>cacaEspecie(e)&&!cacaEspecie(e).encontro).sort((x:any,y:any)=>y[1]-x[1])[0]
  if(m)l.push({texto:'Maior criatura vencida',valor:cacaNome(m[0])+' nível '+m[1]})
  const chefe=Object.entries(b.caca?.dano||{}).sort((x:any,y:any)=>y[1]-x[1])[0]
  if(chefe&&(chefe[1] as number)>0&&cacaEspecie(chefe[0]))l.push({texto:'Dano somado a um chefe',valor:cacaNome(chefe[0])+' · '+(chefe[1] as number).toLocaleString('pt-BR')})
  if(b.strategy?.best)l.push({texto:'Maior desafio de campanha',valor:'Nível '+b.strategy.best})
  return l
}
// Árvore da Academia em que o reino mais investiu, na proporção do que cada uma comporta. Só aparece com estudo de verdade.
function perfilEspecializacao(b:any){
  if(sum(b.tech)<10)return null
  const l=RESEARCH_BRANCHES.map(([nome,ids],i)=>({i,nome,parte:ids.reduce((n,k)=>n+b.tech[k],0)/ids.reduce((n,k)=>n+ACADEMIA[k].maximo,0)})).sort((x,y)=>y.parte-x.parte)
  return l[0].parte-l[1].parte<.04?{nome:'Equilibrada',arvore:-1}:{nome:l[0].nome,arvore:l[0].i}
}
// Relatórios de derrota do próprio correio (só os recentes ficam guardados).
const RELATOS_DERROTA=['Derrota','Ataque repelido','Ataque conjunto repelido','Ataque ao ponto repelido','Investida repelida','Cidade saqueada','Cidade vencida']
const derrotasDe=(b:any)=>b.mail.filter((m:any)=>RELATOS_DERROTA.includes(m.title)&&(m.title!=='Cidade vencida'||m.defending)).length
// Só o que aparece ao lado de um nome. Separada da ficha porque é pedida para o reino inteiro a cada sincronização.
function perfilApresentacao(w:any,b:any,ver:any={}){
  const p=b.perfil,foto=ver.fotoV??1
  return {brasao:{...brasaoDe(w,b)},nome:p?.nome||ver.nomeReserva||'Governante',reino:b.cityName||ver.reinoReserva||'Valedouro',
    retrato:perfilItem('retratos',p?.retrato||'governador').arte,moldura:p?.moldura||'ferro',titulo:perfilTitulo(b),visual:{...p?.visual},estilo:p?.estilo||'',
    // Versão da foto que pode ser mostrada; 0 = retrato pintado.
    foto:foto&&perfilSocial(p)&&p.social?.foto&&podeVer(p,'foto',ver.relacao||(b===w?'eu':'outro'))?foto:0}
}
function perfilPublico(w:any,b:any,ver:any={}){
  const p=b.perfil,i=lugarDe(w,b),eu=b===w
  const base={castelo:b.levels[0],nivel:lordLevel(b),brasao:{...brasaoDe(w,b)}}
  // Pessoa de outra conta vista pelo aparelho: o servidor já mandou a apresentação pronta.
  if(!eu&&!p&&b.publico)return {...base,estilo:'',descricao:'',destaques:[],humano:true,...b.publico}
  if(!eu&&!p)return {...base,nome:lordOf(b).split(' ·')[0],reino:b.cityName||'Reino de '+(b.ia?.nome||rivals[i]||'fronteira'),retrato:'',moldura:'bronze',titulo:'',
    estilo:b.human?'':ESTILO_RIVAL[personalityAt(i).id],descricao:'',destaques:[],humano:!!b.human}
  const relacao=ver.relacao||(eu?'eu':'outro'),ve=(id:string)=>podeVer(p,id,relacao),social=perfilSocial(p)
  const todos=governors(w),indice=todos.indexOf(b),curtidas=ver.curtidas||0
  const conquistas=p?PERFIL.conquistas.filter(x=>perfilLiberado(b,'conquistas',x)).map(x=>x.id):[]
  const titulos=p?PERFIL.titulos.filter(x=>x.id!=='nenhum'&&perfilLiberado(b,'titulos',x)).length:0
  const clan=b.region.clan,alianca=clan>=0?{tinta:!!b.region.tinta,nome:allianceName(w,clan),sigla:allianceOf(w,clan)?.tag||''}:null
  const abates=b.caca?.abates||{},chefes=(abates.gigante||0)+(abates.rei||0),temporadas=b.imperialHistory&&eu?b.imperialHistory:w.imperialHistory
  return {...base,...perfilApresentacao(w,b,{...ver,relacao}),
    descricao:p&&social&&ve('descricao')?p.descricao:'',destaques:ve('conquistas')?(p?.destaques||[]).slice():[],humano:true,
    codigo:ver.codigo||codigoGovernador(w.start,indice),
    poder:power(b),posicao:rankTable(w,'poder').findIndex((r:any)=>r.i===indice)+1,curtidas,
    influencia:influenciaDe(curtidas,b.story?.capitulos.length||0,conquistas.length,titulos),
    vip:b.vip?vipView(b).nivel:0,alianca,
    especializacao:p?perfilEspecializacao(b):null,
    provincia:ve('provincia')?PROVINCIAS[provinciaDe(b.base)].nome:null,
    ingresso:ve('ingresso')?ver.ingresso||w.start:null,
    presenca:ve('atividade')?ver.atividade||null:null,
    conquistas:ve('conquistas')?conquistas:null,
    // Só contadores e recordes que o motor guarda de verdade; o que nunca foi contado não aparece como zero inventado.
    numeros:ve('numeros')?{...perfilPoder(b),pesquisas:sum(b.tech),coletado:b.stats?.coleta||0,treinados:b.stats?.treino||0,curados:b.stats?.cura||0,obras:b.stats?.obras||0,batalhas:b.stats?.vitorias||0,defesas:b.stats?.defesas||0,recordes:perfilRecordes(b)}:null,
    marcos:ve('marcos')&&p?Object.entries(p.marcos||{}).map(([id,t]:any)=>({id,t})).sort((x,y)=>y.t-x.t).slice(0,12):null,
    militar:ve('militar')?{vitorias:b.region.wins,derrotas:derrotasDe(b),cacadas:cacaTotal(b),chefes}:null,
    trofeus:ve('trofeus')?Object.entries(abates).filter(([e,n]:any)=>n>0&&cacaEspecie(e)).map(([e,n]:any)=>({e,n,nivel:b.caca.melhor?.[e]||0})):null,
    eventos:ve('eventos')?{coroas:temporadas.filter((h:any)=>h.winner===indice).length,participacoes:temporadas.filter((h:any)=>h.entries.includes(indice)).length}:null}
}
