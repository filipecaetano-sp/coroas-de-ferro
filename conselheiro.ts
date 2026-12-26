// Sir Aldric depois do tutorial: conselhos curtos conforme o que o jogador pode saber agora, e lembranças do reino.
// Nada aqui muda recurso, tropa ou tempo. Cada conselho só aparece quando a condição é verdadeira no estado real; alerta de
// ataque existe apenas quando há uma coluna inimiga a caminho e o farol já a mostra ao jogador.
const CONSELHO_RITMO={entreMs:240000,lendaMs:5400000,repeteMs:72000000}
type Conselho={id:string,tema:string,rosto:string,urgente?:boolean,repeteMs?:number,quando:(w:any)=>any,texto:(w:any,x:any)=>string,alvo:(w:any,x:any)=>string,acao:string}
const conselhoLivre=(w:any)=>!!freeBuildQueue(w)
// Próximo passo do castelo que já pode ser feito: a exigência que falta ou o próprio castelo.
function conselhoObra(w:any){
  if(!conselhoLivre(w)||w.levels[0]>=MAX_LEVEL)return null
  const x=nextInvestment(w,0);if(!x||x.inProgress||x.d.req.length||!x.d.cost.every((v:number,k:number)=>v<=w.r[k]))return null
  return w.levels[x.i]>0||unlockFits(w,x.i)?x:null
}
const unlockFits=(w:any,i:number)=>{const l=suggestParcel(w,i);return l!==null&&l!==undefined}
// Ponto de coleta livre mais próximo, do recurso que mais falta. Só usa o que o mapa já mostra.
function conselhoPonto(w:any){
  if(w.jobs.some((j:any)=>j.p)||sum(w.army)<20||w.levels[0]<2)return null
  let melhor:any=null
  for(let dx=-9;dx<=9;dx++)for(let dy=-9;dy<=9;dy++){
    const p=[w.base[0]+dx,w.base[1]+dy];if(!inRealm(p))continue
    const t=tile(p);if(!(t.k>=0&&t.k<4)||nodeStock(w,p,w.t)<nodeCapacity(p)*.6||pontoOcupado(w,p))continue
    const nota=Math.hypot(dx,dy)-t.l+w.r[t.k]/Math.max(1,cap(w))*6
    if(!melhor||nota<melhor.nota)melhor={p,t,nota}
  }
  return melhor
}
// Caçada ao alcance agora: há comandante, vigor e tropa, e a prévia do motor diz que se vence com folga.
function conselhoCaca(w:any){
  if(w.levels[0]<CACA.castelo||sum(w.army)<40||w.jobs.filter((j:any)=>j.p).length>=marchLimit(w)||!cacaComandante(w))return null
  const l=monstrosPerto(w,w.base,22).filter(m=>!cacaBloqueio(w,m)&&!cacaEspecie(m.e).encontro&&!cacaEspecie(m.e).covil&&cacaEspecie(m.e).vigor<=vigorLivre(w)).sort((a,b)=>distance(a.p,w.base)-distance(b.p,w.base)||a.n-b.n).slice(0,4)
  for(const m of l){const a=w.army.map((n:number)=>Math.floor(n*Math.min(1,marchSize(w)/sum(w.army))));if(sum(a)&&cacaPrevia(w,w,m,a,activeFormation(a,1)).dificuldade<=1)return m}
  return null
}
const conselhoChefe=(w:any)=>w.levels[0]<CACA.castelo||sum(w.army)<200?null:(w.cacadas?.chefes||[]).find((c:any)=>c.vida>0&&c.vai>w.t&&cacaEspecie(c.e).castelo<=w.levels[0]&&!c.golpes?.[0])
const CONSELHOS:Conselho[]=[
  {id:'ataque',tema:'Defesa',rosto:'preocupada',urgente:true,repeteMs:1200000,quando:w=>incomingRaids(w)[0],
    texto:()=>'O farol avistou uma coluna inimiga vindo para cá. Reveja a defesa enquanto há tempo.',alvo:()=>'protecao',acao:'Ver defesa'},
  {id:'ponto',tema:'Coleta',rosto:'preocupada',urgente:true,repeteMs:1200000,quando:w=>ataquesAosPontos(w)[0],
    texto:(w,x)=>'Há uma coluna indo para o nosso ponto de '+goods[tile(x.j.p).k].toLowerCase()+'. Chame a tropa de volta ou deixe que ela resista.',alvo:()=>'marchas',acao:'Ver marchas'},
  // A caçada se apresenta uma vez, quando abre; depois só volta com vigor sobrando.
  {id:'caca_estreia',tema:'Caçadas',rosto:'solene',repeteMs:864000000,quando:w=>cacaTotal(w)?null:conselhoCaca(w),
    texto:(w,m)=>'Os batedores acharam rastro de '+cacaNome(m.e).toLowerCase()+' perto dos campos. É um bom começo: quem limpa a estrada volta a mandar nela.',alvo:(w,m)=>'caca:'+m.p,acao:'Ver a criatura'},
  {id:'invasao',tema:'Caçadas',rosto:'preocupada',repeteMs:259200000,quando:w=>w.levels[0]>=CACA.castelo&&cacaTotal(w)>0&&invasaoInfo(w.t).ativa,
    texto:()=>'Os clãs desceram a serra outra vez e fincaram covis à volta das cidades. Cada covil derrubado conta para a defesa do vale.',alvo:()=>'pavilhao:invasao',acao:'Ver invasão'},
  {id:'chefe',tema:'Caçadas',rosto:'preocupada',repeteMs:86400000,quando:conselhoChefe,
    texto:(w,c)=>cacaNome(c.e)+' foi visto no vale. Ninguém o derruba sozinho; cada golpe nosso conta na partilha.',alvo:()=>'pavilhao:chefes',acao:'Ver chefe'},
  {id:'vigor',tema:'Caçadas',rosto:'determinada',repeteMs:43200000,quando:w=>cacaTotal(w)&&vigorLivre(w)>=VIGOR.maximo*.9?conselhoCaca(w):null,
    texto:(w,m)=>'A tropa está descansada e o vigor, quase cheio. Há rastro de '+cacaNome(m.e).toLowerCase()+', nível '+m.n+', a '+Math.ceil(distance(m.p,w.base))+' casas daqui.',alvo:(w,m)=>'caca:'+m.p,acao:'Ver a criatura'},
  {id:'escudo',tema:'Defesa',rosto:'preocupada',repeteMs:36000000,quando:w=>w.levels[0]>=PVP.casteloMinimo&&safeUntil(w)>w.t&&safeUntil(w)-w.t<3600000,
    texto:()=>'A nossa proteção termina em menos de uma hora. Convém recolher a tropa e guardar o que for precioso.',alvo:()=>'protecao',acao:'Ver proteção'},
  {id:'feridos',tema:'Tropas',rosto:'preocupada',quando:w=>sum(w.hurt)>=5&&w.levels[3]>0&&!w.jobs.some((j:any)=>j.kind==='heal'),
    texto:w=>'Temos '+sum(w.hurt)+' feridos no hospital. Curar custa menos que treinar de novo.',alvo:()=>'lote:3',acao:'Curar'},
  {id:'obra',tema:'Construções',rosto:'determinada',repeteMs:14400000,quando:conselhoObra,
    texto:(w,x)=>x.i?'Os pedreiros estão livres. '+names[x.i]+' no nível '+(w.levels[x.i]+1)+' nos deixa mais perto do castelo '+(w.levels[0]+1)+'.':'Tudo pronto para ampliar o castelo ao nível '+(w.levels[0]+1)+'. Os pedreiros só esperam a sua palavra.',alvo:(w,x)=>'lote:'+x.i,acao:'Ver obra'},
  {id:'agenda',tema:'Construções',rosto:'determinada',repeteMs:43200000,quando:w=>{
      if(conselhoLivre(w)||!agendaLimite(w)||agendaDe(w).length)return null
      const c=(niveisPrevistos(w)[0]<MAX_LEVEL?[0,...castleNeeds(niveisPrevistos(w)[0]+1).map((n:any)=>n[0])]:[]).find((i:number)=>!agendaPlano(w,i).erro)
      return c===undefined?null:{i:c}},
    texto:(w,x)=>'Os pedreiros estão ocupados, mas já podemos deixar paga a próxima obra: '+(x.i?names[x.i]:'o castelo')+'. Ela começa sozinha quando houver mão livre.',alvo:(w,x)=>'construcao:'+x.i,acao:'Agendar'},
  {id:'troca',tema:'Recursos',rosto:'neutra',repeteMs:86400000,quando:w=>{
      if(!w.levels[MERCADO]||trocaInfo(w).restante<trocaInfo(w).limite)return null
      const x=nextInvestment(w,0);if(!x||x.inProgress||x.d.req.length)return null
      const falta=[0,1,2,3].find(k=>x.d.cost[k]>w.r[k]),sobra=[0,1,2,3].find(k=>w.r[k]>x.d.cost[k]*3&&w.r[k]>cap(w)*.3)
      return falta===undefined||sobra===undefined?null:{falta,sobra}},
    texto:(w,x)=>'Temos '+goods[x.sobra].toLowerCase()+' de sobra e falta '+goods[x.falta].toLowerCase()+' para a próxima obra. Os mercadores aceitam a troca, com a taxa deles.',alvo:()=>'construcao:'+MERCADO,acao:'Ver Mercado'},
  {id:'armazem',tema:'Recursos',rosto:'neutra',quando:w=>w.levels[0]>=3&&w.r.findIndex((v:number)=>v>=cap(w)*.95)+1,
    texto:(w,x)=>'O armazém não comporta mais '+goods[x-1].toLowerCase()+'. Gaste em obras ou amplie o armazém.',alvo:()=>'lote:4',acao:'Ver armazém'},
  {id:'recolher',tema:'Recursos',rosto:'neutra',repeteMs:21600000,quando:w=>{const k=[0,1,2,3].find(k=>collectable(w,k)>=Math.max(200,rate(w,k)*3));return k===undefined?null:{k}},
    texto:(w,x)=>'Há '+goods[x.k].toLowerCase()+' pronta nos depósitos faz horas. Recolha antes que o monte pare de crescer.',alvo:(w,x)=>'recolher:'+x.k,acao:'Recolher'},
  {id:'coleta',tema:'Coleta',rosto:'neutra',repeteMs:28800000,quando:conselhoPonto,
    texto:(w,x)=>'A tropa descansa e há '+goods[x.t.k].toLowerCase()+' por perto. Mande quem carrega bem; quanto mais gente, mais rápido o trabalho.',alvo:(w,x)=>'marcha:'+x.p.join(','),acao:'Ver ponto'},
  {id:'treino',tema:'Tropas',rosto:'determinada',repeteMs:28800000,quando:w=>w.levels[2]>0&&w.levels[0]>=3&&!w.jobs.some((j:any)=>j.kind==='train')&&train(w,0,10).cost.every((v:number,k:number)=>v*3<=w.r[k])&&sum(w.army)<armyCapacity(w)*.6,
    texto:()=>'O quartel está em silêncio. Um lote de soldados hoje evita aperto amanhã.',alvo:()=>'treinar',acao:'Treinar'},
  {id:'estudo',tema:'Pesquisa',rosto:'neutra',repeteMs:43200000,quando:w=>w.levels[8]>0&&sum(w.tech)>0&&!w.jobs.some((j:any)=>j.kind==='tech')&&research.some((_,i)=>w.tech[i]<researchLimit(w,i)&&!techPlan(w,i).req?.length&&techPlan(w,i).cost.every((v:number,k:number)=>v<=w.r[k])),
    texto:()=>'A Academia está sem estudo em andamento, e temos com que pagar o próximo.',alvo:()=>'pesquisa',acao:'Pesquisar'},
  {id:'muralha',tema:'Defesa',rosto:'preocupada',repeteMs:86400000,quando:w=>w.levels[0]>=6&&w.levels[12]>0&&w.levels[12]<w.levels[0]-2,
    texto:w=>'A muralha ficou no nível '+w.levels[12]+' enquanto o castelo cresceu. É ela que segura o primeiro golpe.',alvo:()=>'lote:12',acao:'Ver muralha'},
  {id:'farol',tema:'Defesa',rosto:'neutra',repeteMs:172800000,quando:w=>w.levels[0]>=5&&w.levels[13]<3,
    texto:w=>w.levels[13]?'O farol ainda vê pouco. Mais alto, ele diz quem vem e de onde.':'Sem farol, só saberemos do inimigo quando ele chegar ao portão.',alvo:()=>'lote:13',acao:'Ver farol'},
  {id:'estreia',tema:'Defesa',rosto:'solene',repeteMs:864000000,quando:w=>w.levels[0]===PVP.casteloMinimo-1,
    texto:()=>'No castelo '+PVP.casteloMinimo+' termina a proteção de reino novo. Antes disso, quero muralha firme e hospital pronto.',alvo:()=>'lote:12',acao:'Ver muralha'},
  {id:'oportunidade',tema:'Oportunidades',rosto:'determinada',repeteMs:43200000,quando:w=>w.levels[0]>=5&&w.won&&!w.jobs.some((j:any)=>j.p)&&sum(w.army)>=60&&fama(w).drops<RULES.mapa.quedasPorDia,
    texto:()=>'Os acampamentos do vale guardam material de forja. Um batedor antes, a coluna depois.',alvo:()=>'mapa',acao:'Abrir mapa'},
]
// Falas sobre o reino e a reconstrução. Aparecem quando não há o que aconselhar, uma única vez cada.
const LENDAS=[
  {id:'l_chegada',ate:3,texto:'Quando chegamos, uma raiz atravessava o salão de fora a fora. Deixei um pedaço dela na parede, para lembrar.'},
  {id:'l_poco',ate:4,texto:'O primeiro balde que tiramos do poço veio com folhas e uma ferradura. Disseram que era sorte. Preferi ferver a água.'},
  {id:'l_muro',de:2,ate:7,texto:'As pedras caídas do muro velho são boas. Os antigos cortavam bem; só lhes faltou quem o defendesse.'},
  {id:'l_andaimes',de:4,ate:8,texto:'As crianças já dão nome aos andaimes. O mais alto chama-se Aldric, porque range e não cai.'},
  {id:'l_estandarte',de:5,ate:12,texto:'Guardei o estandarte da casa numa arca por onze invernos. Falta pouco para ele ver o vento outra vez.'},
  {id:'l_torre',de:8,ate:14,texto:'O mestre pedreiro pediu para gravar o nome do pai na torre refeita. Autorizei em seu nome, {meu senhor|minha senhora}.'},
  {id:'l_tapete',de:11,texto:'Estenderam o tapete vermelho no pátio. Pisei nele com a bota suja e ninguém teve coragem de reclamar.'},
  {id:'l_clas',de:4,ate:12,texto:'Os orcs não tomaram os nossos fortes. Encontraram-nos vazios. Fomos nós que saímos primeiro, atrás de uma coroa.'},
  {id:'l_lobos',de:4,ate:14,texto:'Antes da guerra havia guardas de caça. Sem eles, os lobos aprenderam o caminho dos currais. Alguém precisa lembrá-los.'},
  {id:'l_granito',de:16,texto:'Meu avô dizia que a pedreira velha respirava. Achei que era conto, até ver a encosta se levantar e ir embora.'},
  {id:'l_cinzas',de:20,texto:'O Rei das Cinzas usa um pedaço da nossa Coroa. Servi com um capitão que tinha aquele mesmo andar. Prefiro não ter certeza.'},
  {id:'l_coroa',de:12,texto:'Os velhos contam que a Coroa se partiu num jantar, não numa guerra. Convém lembrar disso quando receber visitas.'},
  {id:'l_vale',de:6,texto:'Do alto da muralha contei fogueiras onde antes só havia mato. O vale está voltando a ser nosso, e de quem mora nele.'},
  {id:'l_capital',de:15,texto:'Já vi a Coroa de Ferro trocar de mãos três vezes. Quem a segurou por mais tempo foi quem menos falou dela.'},
]
const conselhoVisto=(w:any,id:string)=>w.story?.conselhos?.[id]
const conselhoUltimo=(w:any)=>Math.max(0,...Object.values(w.story?.conselhos||{}) as number[])
function conselhoFala(w:any,c:Conselho,x:any){return {id:c.id,tema:c.tema,rosto:c.rosto,urgente:!!c.urgente,texto:tratar(w,c.texto(w,x)),alvo:c.alvo(w,x),acao:c.acao}}
// Tudo o que vale agora, por ordem de importância: é o que a tela de detalhes mostra quando o jogador pergunta.
function conselhosAgora(w:any){
  return !w.story||w.story.tutorial==='ativo'?[]:CONSELHOS.map(c=>({c,x:c.quando(w)})).filter(o=>o.x).map(o=>conselhoFala(w,o.c,o.x))
}
const lendasAbertas=(w:any)=>LENDAS.filter(l=>w.levels[0]>=(l.de||1)&&w.levels[0]<=(l.ate||MAX_LEVEL))
// O balão espontâneo: um por vez, com intervalo, sem repetir o mesmo assunto antes da hora. Alerta de ataque não espera intervalo.
function conselhoProximo(w:any){
  if(!w.story||w.story.tutorial==='ativo'||w.story.semDicas)return null
  const folga=w.t-conselhoUltimo(w)
  for(const c of CONSELHOS){
    const v=conselhoVisto(w,c.id);if(v!==undefined&&w.t-v<(c.repeteMs||CONSELHO_RITMO.repeteMs)||!c.urgente&&folga<CONSELHO_RITMO.entreMs)continue
    const x=c.quando(w);if(x)return conselhoFala(w,c,x)
  }
  if(folga<CONSELHO_RITMO.lendaMs&&conselhoUltimo(w))return null
  const l=lendasAbertas(w).find(l=>conselhoVisto(w,l.id)===undefined)
  return l?{id:l.id,tema:'Lembrança',rosto:'neutra',urgente:false,texto:tratar(w,l.texto),alvo:'',acao:''}:null
}
function validConselhos(x:any){return !!x&&typeof x==='object'&&!Array.isArray(x)&&Object.entries(x).every(([k,v]:any)=>(CONSELHOS.some(c=>c.id===k)||LENDAS.some(l=>l.id===k))&&Number.isSafeInteger(v)&&v>=0)}
// Marca que o jogador viu. Guardado na partida: fechar e reabrir o jogo não repete o conselho.
function conselhoMarcar(s:any,id:string){
  check(CONSELHOS.some(c=>c.id===id)||LENDAS.some(l=>l.id===id),'INVALID')
  s.story.conselhos={...(s.story.conselhos||{}),[id]:s.t}
}
