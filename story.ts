// Narrativa "A Coroa Fragmentada": prólogo, tutorial e capítulos. Só dados e regras, sem tela.
// O avanço vem do estado real da partida; s.story guarda apenas o que o estado não conta (cenas
// vistas, passos já cumpridos e prêmios recebidos). Rivais não têm s.story e não participam.
// Os números dos prêmios ficam em RULES.historia.
const STORY_LINHAS=(id:string,quem:string,texto:string,objetivo:string,tipo:string,extra:any={})=>({id,quem,texto,objetivo,tipo,...extra})
const storyObra=(i:number,n:number)=>(s:any)=>Math.min(n,s.levels[i])
const storyCastelo=(n:number,texto='Castelo no nível '+n)=>({texto,alvo:n,lote:0,valor:storyObra(0,n)})
const storyPremio=(i:number)=>({recursos:RULES.historia.capitulos[i].recursos,acelerador:RULES.historia.capitulos[i].acelerador})
const STORY={
  personagens:{
    helena:{nome:'Lady Helena',cargo:'Conselheira Real',arte:'hero_iris'},
    aldric:{nome:'Sir Aldric',cargo:'Comandante da Guarda',arte:'portrait_dinis'},
    edmund:{nome:'Mestre Edmund',cargo:'Arquiteto Real',arte:'portrait_gil'},
    varrick:{nome:'Lord Varrick',cargo:'Governante rival',arte:'portrait_raul'},
  },
  prologo:[
    {arte:'prologo_1',titulo:'A queda da Coroa de Ferro',texto:'O último soberano morreu sem herdeiro. Na mesma noite de inverno, a Coroa de Ferro se partiu.'},
    {arte:'prologo_2',titulo:'Os reinos partidos',texto:'Cada casa tomou um fragmento e reclamou o trono. Irmãos marcharam contra irmãos, e as fronteiras ficaram sem guarda.'},
    {arte:'prologo_3',titulo:'Os tambores da montanha',texto:'Além do vale, as tribos orcs se uniram. Fortalezas abandonadas têm fogo outra vez, caravanas somem e povoados ardem.'},
    {arte:'prologo_4',titulo:'O novo senhor',texto:'Você chega a uma fortaleza em ruínas, no coração do vale. Do que erguer aqui depende o destino dos reinos.'},
  ],
  passos:[
    STORY_LINHAS('castelo','helena','Bem-vindo, meu senhor. Este castelo é o que nos resta, e é por ele que vamos recomeçar.','Conheça o seu castelo','ver',{lote:0,alvo:'castelo'}),
    STORY_LINHAS('recursos','helena','Madeira, comida, pedra e ferro. Sem eles não há obra nem exército.','Conheça os recursos','ver',{alvo:'recursos'}),
    STORY_LINHAS('serraria','edmund','Comecemos pela madeira. Erga uma serraria.','Construa a serraria','construir',{lote:1}),
    STORY_LINHAS('fazenda','edmund','O povo precisa comer. Uma fazenda, logo ali.','Construa a fazenda','construir',{lote:5}),
    STORY_LINHAS('coletar','helena','As primeiras remessas chegaram. Recolha a madeira e a comida.','Recolha madeira e comida','coletar',{lote:5,alvo:'recursos'}),
    STORY_LINHAS('missoes','helena','O povo vê o seu esforço. Receba as recompensas das missões.','Receba 3 recompensas de missão','recompensa',{alvo:'missao',minimo:3}),
    STORY_LINHAS('tenda','aldric','Soldados precisam de abrigo. Monte a tenda militar.','Construa a tenda militar','construir',{lote:16}),
    STORY_LINHAS('muralha','aldric','Batedores orcs foram vistos na estrada. Levante a muralha.','Construa a muralha','construir',{lote:12,alvo:'muralha'}),
    STORY_LINHAS('suprimentos','helena','Mais recompensas esperam. Vamos precisar delas para o castelo.','Receba 5 recompensas de missão','recompensa',{alvo:'missao',minimo:5}),
    STORY_LINHAS('acelerar','edmund','Comece a ampliar o castelo e use uma aceleração para apressar os pedreiros.','Acelere uma obra','acelerar',{lote:0,alvo:'castelo'}),
    STORY_LINHAS('nivel2','edmund','Um castelo maior abre novas obras. Leve-o ao nível 2.','Castelo no nível 2','melhorar',{lote:0,alvo:'castelo'}),
    STORY_LINHAS('gratis','edmund','Obra curta não precisa esperar. Amplie a fazenda e conclua na hora, sem custo.','Fazenda no nível 2, sem custo','gratis',{lote:5}),
    STORY_LINHAS('soldo','helena','Antes de erguer o quartel, receba o que a coroa lhe deve.','Receba 6 recompensas de missão','recompensa',{alvo:'missao',minimo:6}),
    STORY_LINHAS('quartel','aldric','Agora, um quartel de verdade.','Construa o quartel','construir',{lote:2}),
    STORY_LINHAS('treinar','aldric','Há homens dispostos a lutar. Treine ao menos 10 soldados.','Treine 10 soldados de infantaria','treinar',{lote:2,unidade:0}),
    STORY_LINHAS('mapa','varrick','Então alguém ocupou o velho vale. Aproveite, antes que eu ou os orcs o tomemos.','Abra o mapa do reino','mapa',{alvo:'mapa'}),
    STORY_LINHAS('marcha','aldric','Deixe Varrick falar. Envie uma tropa para explorar e coletar.','Envie a primeira marcha','marcha',{alvo:'mapa'}),
  ],
  // Orientações pós-tutorial, uma por vez, quando o jogador já tem a funcionalidade.
  dicas:[
    {id:'dica_correio',quem:'helena',texto:'Chegaram cartas com presentes. Abra o correio e recolha o que é seu.',alvo:'correio'},
    {id:'dica_mochila',quem:'helena',texto:'O que recebe fica guardado na mochila. Use quando for mais útil.',alvo:'mochila'},
    {id:'dica_vip',quem:'helena',texto:'O seu prestígio cresce com missões e feitos. O VIP traz um presente por dia.',alvo:'vip'},
    {id:'dica_gratis',quem:'edmund',texto:'Há uma obra quase pronta. Pode concluí-la agora, sem custo.',alvo:'gratis'},
    {id:'dica_escudo',quem:'aldric',texto:'O Escudo da Paz impede saques. Atacar outro senhor o desfaz.',alvo:'escudo'},
    {id:'dica_mapa',quem:'aldric',texto:'Há madeira e caça além dos muros. Envie colunas pelo mapa.',alvo:'mapa'},
  ],
  capitulos:[
    {id:'cap1',titulo:'I. O nascimento de um reino',castelo:1,
      abertura:{quem:'helena',texto:'Todo reino começa com um teto, um campo e um muro. O nosso não será diferente.'},
      conclusao:{quem:'helena',texto:'O vale voltou a ter um senhor. As famílias estão retornando.'},
      objetivos:[storyCastelo(2),
        {texto:'Serraria construída',alvo:1,lote:1,valor:storyObra(1,1)},
        {texto:'Fazenda construída',alvo:1,lote:5,valor:storyObra(5,1)},
        {texto:'Muralha erguida',alvo:1,lote:12,valor:storyObra(12,1)}],
      premio:storyPremio(0)},
    {id:'cap2',titulo:'II. As muralhas da esperança',castelo:2,
      abertura:{quem:'edmund',texto:'Os tambores soam mais perto à noite. Pedra sobre pedra, que o povo durma sem medo.'},
      conclusao:{quem:'edmund',texto:'Estas muralhas já contam uma história. A nossa.'},
      objetivos:[storyCastelo(4),
        {texto:'Muralha no nível 3',alvo:3,lote:12,valor:storyObra(12,3)},
        {texto:'Hospital construído',alvo:1,lote:3,valor:storyObra(3,1)}],
      premio:storyPremio(1)},
    {id:'cap3',titulo:'III. O despertar do exército',castelo:4,
      abertura:{quem:'aldric',texto:'Muros não detêm orcs para sempre. Dê-me homens e eu lhe darei um exército.'},
      conclusao:{quem:'aldric',texto:'Os estandartes estão de pé. Ninguém nos chamará de presa fácil.'},
      objetivos:[storyCastelo(5),
        {texto:'Quartel no nível 4',alvo:4,lote:2,valor:storyObra(2,4)},
        {texto:'Campo de arqueiros construído',alvo:1,lote:9,valor:storyObra(9,1)},
        {texto:'Soldados de infantaria treinados',alvo:100,lote:2,valor:(s:any)=>s.trained}],
      premio:storyPremio(2)},
    {id:'cap4',titulo:'IV. Além das fronteiras',castelo:5,
      abertura:{quem:'varrick',texto:'O vale é pequeno para nós dois. Saia dos seus muros, se os orcs deixarem.'},
      conclusao:{quem:'helena',texto:'Nossas colunas cruzaram a fronteira e voltaram. Varrick agora nos leva a sério.'},
      objetivos:[storyCastelo(6),
        {texto:'Acampamento próximo vencido',alvo:1,valor:(s:any)=>+!!s.won},
        {texto:'Marchas enviadas',alvo:5,valor:(s:any)=>s.region.dispatches}],
      premio:storyPremio(3)},
    {id:'cap5',titulo:'V. A disputa pela coroa',castelo:6,
      abertura:{quem:'helena',texto:'As grandes casas voltaram os olhos para cá. Os fragmentos da coroa estão em jogo.'},
      conclusao:{quem:'varrick',texto:'Muito bem. A coroa ainda não tem dono, e eu não esquecerei o seu nome.'},
      objetivos:[storyCastelo(8),
        {texto:'Embaixada construída',alvo:1,lote:14,valor:storyObra(14,1)},
        {texto:'Soldados de infantaria treinados',alvo:500,lote:2,valor:(s:any)=>s.trained}],
      premio:storyPremio(4)},
  ],
}
const STORY_ESTADOS=['ativo','pulado','concluido']
// O que o estado real já comprova. Passos de "ver" e "mapa" só valem depois de registrados.
const STORY_FEITO:Record<string,(s:any,m:string[])=>any>={
  serraria:s=>s.levels[1]>0,
  fazenda:s=>s.levels[5]>0,
  coletar:(s,m)=>s.taken&&m.includes('comida')||s.levels[0]>=2,
  missoes:s=>s.reward>=3,
  tenda:s=>s.levels[16]>0,
  muralha:s=>s.levels[12]>0,
  suprimentos:s=>s.reward>=5,
  acelerar:s=>s.levels[0]>=2,
  nivel2:s=>s.levels[0]>=2,
  quartel:s=>s.levels[2]>0,
  soldo:s=>s.reward>=6,
  treinar:s=>s.trained>=10,
  marcha:s=>s.region.dispatches>0,
  gratis:s=>s.levels[5]>=2||s.levels[2]>0,
}
const STORY_DICA:Record<string,(s:any)=>any>={
  dica_correio:s=>(s.post||[]).some(postPendente),
  dica_mochila:s=>Object.keys(s.inventory||{}).length>0,
  dica_vip:s=>s.vip,
  dica_gratis:s=>s.jobs.some(j=>freeFinish(s,j)),
  dica_escudo:s=>itemCount(s,'shield24')+itemCount(s,'shield8')+itemCount(s,'shield1')>0,
  dica_mapa:s=>s.levels[0]>=2&&!s.region.dispatches,
}
function storyNew(){return {prologo:false,tutorial:'ativo',feitos:[] as string[],premio:false,capitulos:[] as string[]}}
// Partida sem s.story: quem já jogou (ou está na campanha clássica) não é obrigado a nada.
function storyFrom(s:any){
  const jogou=!s.pioneer||s.reward>0||s.trained>0||s.id>0||s.jobs.length>0||s.ledger.length>0||s.levels.some((l,i)=>l>(i===0||i===13?1:0))
  return jogou?{...storyNew(),prologo:true,tutorial:'pulado',premio:true}:storyNew()
}
function validStory(x:any){
  const textos=a=>Array.isArray(a)&&a.every(v=>typeof v==='string')&&new Set(a).size===a.length
  return !!x&&typeof x.prologo==='boolean'&&STORY_ESTADOS.includes(x.tutorial)&&typeof x.premio==='boolean'&&textos(x.feitos)&&textos(x.capitulos)&&(x.pacote===undefined||typeof x.pacote==='boolean')
}
const storyDone=(s:any,feitos:string[],id:string)=>feitos.includes(id)||!!STORY_FEITO[id]?.(s,feitos)
function storyMark(s:any,id:string){if(s.story&&!s.story.feitos.includes(id))s.story.feitos.push(id)}
// Grava o que já foi cumprido: demolir ou agir fora de ordem depois não desfaz o passo.
function storySync(s:any){
  if(!s.story)return
  for(const p of STORY.passos)if(storyDone(s,s.story.feitos,p.id))storyMark(s,p.id)
  // Retomou depois de pular (pacote já enviado): ao terminar os passos, o tutorial se encerra sozinho.
  const x=s.story
  if(x.tutorial==='ativo'&&x.premio&&STORY.passos.every(p=>x.feitos.includes(p.id)))x.tutorial='concluido'
}
function storyView(s:any){
  const x=s.story||storyFrom(s)
  // Quem já concluiu não volta ao tutorial por causa de passo novo.
  const passo=x.tutorial==='concluido'?-1:STORY.passos.findIndex(p=>!storyDone(s,x.feitos,p.id))
  const dica=x.tutorial==='ativo'?null:STORY.dicas.find(d=>!x.feitos.includes(d.id)&&STORY_DICA[d.id](s))?.id||null
  return {
    dica,
    prologo:x.prologo,tutorial:x.tutorial,passo,
    premioDisponivel:passo<0&&!x.premio,
    premio:{itens:{...RULES.boasVindas} as Record<string,number>},
    capitulos:STORY.capitulos.map((c,i)=>{
      const resgatado=x.capitulos.includes(c.id)
      const objetivos=c.objetivos.map((o:any)=>({texto:o.texto,atual:resgatado?o.alvo:Math.min(o.alvo,o.valor(s)),alvo:o.alvo,...(o.lote===undefined?{}:{lote:o.lote})}))
      return {
        id:c.id,
        liberado:resgatado||s.levels[0]>=c.castelo&&(!i||x.capitulos.includes(STORY.capitulos[i-1].id)),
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
function storyOrder(s:any,{op,id}:any){
  const x=s.story
  check(x,'REQUIREMENT')
  if(op==='prologo')x.prologo=true
  else if(op==='visto'){
    check(STORY.passos.some(p=>p.id===id&&(p.tipo==='ver'||p.tipo==='mapa'))||STORY.dicas.some(d=>d.id===id),'INVALID')
    storyMark(s,id)
  }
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
    const dados=STORY.capitulos.find(k=>k.id===c.id),n=STORY.capitulos.indexOf(dados)
    storyGrant(s,dados.premio,'Capítulo')
    postAdd(s,{id:'capitulo-'+c.id,cat:'sistema',de:STORY.personagens[dados.conclusao.quem].nome,titulo:'Capítulo concluído · '+dados.titulo,texto:dados.conclusao.texto})
    vipPontos(s,VIP.pontos.capitulo[n],'Capítulo')
  }
  else check(false,'INVALID')
}
// Registro ilegível: usa a cópia anterior; sem ela, nenhum prêmio volta a ficar disponível.
function storyRepair(backup:any){
  return validStory(backup)?structuredClone(backup):{...storyNew(),prologo:true,tutorial:'pulado',premio:true,pacote:true,capitulos:STORY.capitulos.map(c=>c.id)}
}

// Ameaças PvE futuras: só dados, sem jogabilidade. Atributos = [ataque, defesa, vida, velocidade, carga];
// recompensas = itens do inventário. Números são estimativas próprias a calibrar quando houver combate PvE.
const BESTIARIO={
  versao:1,
  faccoes:{
    orcs:{nome:'Tribos Orcs',origem:'As montanhas além do vale'},
    feras:{nome:'Feras dos Ermos',origem:'Florestas sem guarda'},
  },
  tipos:[
    {id:'batedor',faccao:'orcs',nome:'Batedor orc',nivel:1,atributos:[9,5,24,1.6,6],comportamento:'ronda'},
    {id:'guerreiro',faccao:'orcs',nome:'Guerreiro orc',nivel:2,atributos:[15,9,40,1,10],comportamento:'guarda'},
    {id:'arqueiro',faccao:'orcs',nome:'Atirador orc',nivel:2,atributos:[18,5,30,1,8],comportamento:'guarda'},
    {id:'ogro',faccao:'orcs',nome:'Ogro de cerco',nivel:4,atributos:[34,12,160,0.6,30],comportamento:'cerco'},
    {id:'chefe',faccao:'orcs',nome:'Chefe de clã',nivel:5,atributos:[42,20,220,1,40],comportamento:'comando'},
    {id:'lobo',faccao:'feras',nome:'Lobo cinzento',nivel:1,atributos:[11,4,22,1.8,4],comportamento:'caça'},
  ],
  // regiao: índice de RULES.mapa.regioes; desbloqueio: nível de castelo.
  acampamentos:[
    {id:'posto',nome:'Posto de batedores',faccao:'orcs',dificuldade:1,tropas:{batedor:20},regiao:0,desbloqueio:4,comportamento:'foge quando cercado',recompensas:{wood100:2,xp20:1}},
    {id:'toca',nome:'Toca de lobos',faccao:'feras',dificuldade:1,tropas:{lobo:25},regiao:0,desbloqueio:4,comportamento:'ataca quem se aproxima',recompensas:{food100:3}},
    {id:'acampamento',nome:'Acampamento de guerra',faccao:'orcs',dificuldade:2,tropas:{guerreiro:60,arqueiro:30},regiao:1,desbloqueio:8,comportamento:'saqueia caravanas',recompensas:{wood500:1,stone250:1,speed300:2}},
    {id:'fortaleza',nome:'Fortaleza ocupada',faccao:'orcs',dificuldade:4,tropas:{guerreiro:200,arqueiro:120,ogro:6,chefe:1},regiao:2,desbloqueio:15,comportamento:'exige ataque conjunto',recompensas:{wood2500:1,iron625:1,speed3600:1,mat3:2}},
  ],
}
