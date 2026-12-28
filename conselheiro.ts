// Sir Aldric depois do tutorial: conselhos curtos conforme o que o jogador pode saber agora, e lembranças do reino.
// Nada aqui muda recurso, tropa ou tempo. Cada conselho só aparece quando a condição é verdadeira no estado real; alerta de
// ataque existe apenas quando há uma coluna inimiga a caminho e o farol já a mostra ao jogador.
// A tela não mostra balão: as mensagens por ler (conselhosPendentes) contam no ícone e abrem na central (aldricUI, story-ui.js).
// `essencial`: continua a aparecer quando o jogador reduz os conselhos. `texto` pode ser uma lista: a fala muda de um dia para o
// outro, para o mesmo assunto não soar decorado.
const CONSELHO_RITMO={dicaMs:600000,dicas:3,orientaMs:3000000,lendaMs:5400000,repeteMs:72000000,historico:30,eventoMs:21600000}
type Fala=(w:any,x:any)=>string
type Conselho={id:string,tema:string,rosto:string|((w:any,x:any)=>string),urgente?:boolean,essencial?:boolean,repeteMs?:number,quando:(w:any)=>any,texto:Fala|Fala[],alvo:Fala,acao:string}
// As cinco fases do reinado. Cada uma tem as suas orientações (ORIENTACOES) e a sua fala de passagem (CONSELHO_CASTELO).
const REINADO_FASES=[{de:1,ate:5,nome:'Reconstrução'},{de:6,ate:10,nome:'Expansão'},{de:11,ate:20,nome:'Estratégia'},{de:21,ate:30,nome:'Maestria'},{de:31,ate:40,nome:'Império'}]
const CONSELHO_CASTELO:Record<number,{texto:string,alvo:string,acao:string}>={
  6:{texto:'O castelo passou do sexto nível. Acabou o tempo de juntar telha; agora olhamos para fora do muro, {meu senhor|minha senhora}.',alvo:'mapa',acao:'Abrir mapa'},
  9:{texto:'Os terraços já dão pão. Olho a baixada toda manhã, {meu senhor|minha senhora}: falta um nível para a névoa soltar os lagos.',alvo:'lote:0',acao:'Ver castelo'},
  11:{texto:'Já não somos um reino pequeno. Daqui em diante, cada obra pede escolha: celeiro cheio ou lança afiada.',alvo:'pesquisa',acao:'Ver Academia'},
  13:{texto:'Um menino me perguntou onde ficava a névoa. Tive de apontar o lugar. Ele achou que eu inventava.',alvo:'mapa',acao:'Abrir mapa'},
  16:{texto:'Do alto da torre nova vi três estradas ao mesmo tempo. Quem enxerga longe escolhe por onde o inimigo virá.',alvo:'lote:13',acao:'Ver farol'},
  18:{texto:'Reerguemos casas; agora erguemos costumes. Há feira às quintas, e ninguém pediu licença. Bom sinal.',alvo:'alianca',acao:'Ver alianças'},
  21:{texto:'Os mestres da Academia pediram audiência. Dizem que há saberes que só um castelo como o nosso sustenta.',alvo:'pesquisa',acao:'Ver Academia'},
  23:{texto:'A pedra do muro novo veio da nossa pedreira, cortada por filhos daqui. O velho rei não podia dizer o mesmo.',alvo:'lote:12',acao:'Ver muralha'},
  26:{texto:'Há capitães que envelheceram ao seu lado. Dê a eles tropa melhor, não apenas mais tropa.',alvo:'treinar',acao:'Ver Quartel'},
  28:{texto:'Dormi uma noite inteira, {meu senhor|minha senhora}. Faz trinta anos que isso não acontecia. A guarda sabe o que faz.',alvo:'protecao',acao:'Ver defesa'},
  31:{texto:'Os outros senhores já não perguntam se {o senhor|a senhora} pode. Perguntam se quer. Use isso com calma.',alvo:'mapa',acao:'Abrir mapa'},
  33:{texto:'Chegam mestres de longe só para medir as nossas torres. Deixo que meçam. Copiar leva tempo; nós não paramos.',alvo:'lote:0',acao:'Ver castelo'},
  36:{texto:'Poucas casas chegaram a esta altura. O que se decide neste salão agora pesa em províncias inteiras.',alvo:'perfil',acao:'Ver perfil'},
  38:{texto:'Se me perguntarem o que {o senhor|a senhora} fez de maior, direi: ficou. O resto veio pedra por pedra.',alvo:'perfil',acao:'Ver perfil'},
  40:{texto:'Havia uma raiz no meio deste salão. Hoje, três guildas esperam à porta. Que obra deixaremos ao reino, {meu senhor|minha senhora}?',alvo:'legado',acao:'Escolher obra'},
}
// Último acontecimento do correio que o próprio jogador já recebeu, dentro da janela, e ainda não comentado.
const conselhoCarta=(w:any,id:string,serve:(m:any)=>any)=>(w.mail||[]).find((m:any)=>w.t-m.t<CONSELHO_RITMO.eventoMs&&m.t>(conselhoVisto(w,id)??-1)&&serve(m))
const cartaVenceu=(m:any)=>!m.defending&&(m.battle?.win||/vencida|vitorioso|vitoriosa|conquistad/i.test(m.title||''))
const cartaBaixas=(m:any)=>Array.isArray(m.original)?sum(m.original)-sum(m.a||[]):0
// O recurso que falta para a próxima obra e quantas horas de produção ele pede.
function conselhoFalta(w:any){
  if(!conselhoLivre(w)||w.levels[0]>=MAX_LEVEL)return null
  const x=nextInvestment(w,0);if(!x||x.inProgress||x.d.req.length)return null
  let pior:any=null
  for(let k=0;k<4;k++){const falta=x.d.cost[k]-w.r[k];if(falta<=0)continue;const horas=falta/Math.max(1,rate(w,k));if(!pior||horas>pior.horas)pior={i:x.i,k,falta,horas}}
  return pior
}
const conselhoProdutor=[1,5,6,7]
// Obras e estudos marcantes: o motor anota quando terminam (conselhoMarco) e o conselheiro comenta uma vez.
function conselhoMarco(s:any,tipo:'castelo'|'estudo',i:number){
  if(!s.story)return
  if(tipo==='castelo'&&!CONSELHO_CASTELO[s.levels[0]])return
  if(tipo==='estudo'){const n=s.tech[i];if(n!==1&&n%5&&n<(i>=16?ACADEMIA[i].maximo:10))return}
  s.story.marcos={...(s.story.marcos||{}),[tipo]:[tipo==='castelo'?s.levels[0]:i,s.t]}
}
const conselhoFeito=(w:any,tipo:string,id:string)=>{const m=w.story?.marcos?.[tipo];return m&&m[1]>(conselhoVisto(w,id)??-1)&&w.t-m[1]<864000000?m:null}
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
    const nota=Math.hypot(dx,dy)-t.l+w.r[t.k]/Math.max(1,limiteLocal(w,t.k))*6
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
  {id:'ataque',tema:'Defesa',rosto:'preocupada',urgente:true,essencial:true,repeteMs:1200000,quando:w=>incomingRaids(w)[0],
    texto:()=>'O farol avistou uma coluna inimiga vindo para cá. Reveja a defesa enquanto há tempo.',alvo:()=>'protecao',acao:'Ver defesa'},
  {id:'ponto',tema:'Coleta',rosto:'preocupada',urgente:true,essencial:true,repeteMs:1200000,quando:w=>ataquesAosPontos(w)[0],
    texto:(w,x)=>'Há uma coluna indo para o nosso ponto de '+goods[tile(x.j.p).k].toLowerCase()+'. Chame a tropa de volta ou deixe que ela resista.',alvo:()=>'marchas',acao:'Ver marchas'},
  // Acontecimentos: só o que o jogador já recebeu no correio ou viu terminar. Nada aqui antecipa informação de terceiros.
  {id:'atacados',tema:'Defesa',rosto:(w,m)=>/saqueada/.test(m.title)?'preocupada':'satisfeita',essencial:true,repeteMs:600000,quando:w=>conselhoCarta(w,'atacados',m=>m.defending),
    texto:(w,m)=>/saqueada/.test(m.title)?'Entraram no pátio, {meu senhor|minha senhora}. '+(sum(w.hurt)?'Primeiro os feridos, depois o muro. ':'Primeiro o muro. ')+'Vingança pode esperar; reparo, não.':'O muro segurou e eles voltaram com menos gente. Leia o relatório: diz de onde vieram.',alvo:()=>'correio',acao:'Ver relatório'},
  {id:'derrota',tema:'Batalha',rosto:'preocupada',essencial:true,repeteMs:600000,quando:w=>conselhoCarta(w,'derrota',m=>!m.defending&&!cartaVenceu(m)&&sum(m.original||[])>=40&&cartaBaixas(m)>=sum(m.original)*.3),
    texto:[(w,m)=>'Perdemos '+cartaBaixas(m).toLocaleString('pt-BR')+' dos que mandamos. Não repita a investida com a mesma tropa: veja o relatório e mude a formação.',
      ()=>'Já perdi batalha por pressa, {meu senhor|minha senhora}. Um batedor na frente teria custado bem menos do que isto.'],alvo:()=>'correio',acao:'Ver relatório'},
  {id:'vitoria',tema:'Batalha',rosto:'comemorativa',repeteMs:14400000,quando:w=>conselhoCarta(w,'vitoria',m=>cartaVenceu(m)&&sum(m.guard||[])>=Math.max(60,(sum(w.army)+sum(w.hurt))*.12)),
    texto:[(w,m)=>'Vitória contra '+sum(m.guard).toLocaleString('pt-BR')+' inimigos. Mandei tocar os sinos, mas deixe os homens dormirem antes da próxima.',
      ()=>'Ouvi os cantos antes de ver os estandartes. Foi uma boa vitória; confira o que trouxeram e quem precisa de leito.'],alvo:()=>'correio',acao:'Ver relatório'},
  {id:'castelo_novo',tema:'Reinado',rosto:'comemorativa',repeteMs:0,quando:w=>{const m=conselhoFeito(w,'castelo','castelo_novo');return m&&m[0]===w.levels[0]?m:null},
    texto:(w,m)=>CONSELHO_CASTELO[m[0]].texto,alvo:(w,m)=>CONSELHO_CASTELO[m[0]].alvo,acao:'Continuar'},
  {id:'estudo_feito',tema:'Pesquisa',rosto:'satisfeita',repeteMs:0,quando:w=>w.jobs.some((j:any)=>j.kind==='tech')?null:conselhoFeito(w,'estudo','estudo_feito'),
    texto:[(w,m)=>'Os estudiosos terminaram '+research[m[0]][0]+', nível '+w.tech[m[0]]+'. A mesa ficou vazia: convém escolher o próximo estudo.',
      (w,m)=>research[m[0]][0]+' chegou ao nível '+w.tech[m[0]]+'. Vi o mestre dormindo sobre os livros; acorde-o com trabalho novo.'],alvo:()=>'pesquisa',acao:'Pesquisar'},
  {id:'leitos',tema:'Tropas',rosto:'preocupada',essencial:true,repeteMs:14400000,quando:w=>{const cama=beds(w),n=sum(w.hurt)+sum(w.jobs.flatMap((j:any)=>j.kind==='heal'?j.a:[]));return w.levels[3]>0&&sum(w.hurt)>0&&n>=cama*.8?{cama,n}:null},
    texto:[(w,x)=>'O hospital tem '+x.n.toLocaleString('pt-BR')+' feridos para '+x.cama.toLocaleString('pt-BR')+' leitos. Quem cair agora pode não achar cama. Cure antes de marchar.',
      ()=>'Faltam leitos, {meu senhor|minha senhora}. Cure os que lá estão ou amplie o hospital antes da próxima batalha.'],alvo:()=>'hospital',acao:'Ver hospital'},
  // A caçada se apresenta uma vez, quando abre; depois só volta com vigor sobrando.
  {id:'caca_estreia',tema:'Caçadas',rosto:'solene',repeteMs:864000000,quando:w=>cacaTotal(w)?null:conselhoCaca(w),
    texto:(w,m)=>'Os batedores acharam rastro de '+cacaNome(m.e).toLowerCase()+' perto dos campos. É um bom começo: quem limpa a estrada volta a mandar nela.',alvo:(w,m)=>'caca:'+m.p,acao:'Ver a criatura'},
  {id:'invasao',tema:'Caçadas',rosto:'preocupada',repeteMs:259200000,quando:w=>w.levels[0]>=CACA.castelo&&cacaTotal(w)>0&&invasaoInfo(w.t).ativa,
    texto:()=>'Os clãs desceram a serra outra vez e fincaram covis à volta das cidades. Cada covil derrubado conta para a defesa do vale.',alvo:()=>'pavilhao:invasao',acao:'Ver invasão'},
  {id:'chefe',tema:'Caçadas',rosto:'preocupada',repeteMs:86400000,quando:conselhoChefe,
    texto:(w,c)=>cacaNome(c.e)+' foi visto no vale. Ninguém o derruba sozinho; cada golpe nosso conta na partilha.',alvo:()=>'pavilhao:chefes',acao:'Ver chefe'},
  {id:'vigor',tema:'Caçadas',rosto:'determinada',repeteMs:43200000,quando:w=>cacaTotal(w)&&vigorLivre(w)>=VIGOR.maximo*.9?conselhoCaca(w):null,
    texto:(w,m)=>'A tropa está descansada e o vigor, quase cheio. Há rastro de '+cacaNome(m.e).toLowerCase()+', nível '+m.n+', a '+Math.ceil(distance(m.p,w.base))+' casas daqui.',alvo:(w,m)=>'caca:'+m.p,acao:'Ver a criatura'},
  {id:'escudo',tema:'Defesa',rosto:'preocupada',essencial:true,repeteMs:36000000,quando:w=>w.levels[0]>=PVP.casteloMinimo&&safeUntil(w)>w.t&&safeUntil(w)-w.t<3600000,
    texto:()=>'A nossa proteção termina em menos de uma hora. Convém recolher a tropa e guardar o que for precioso.',alvo:()=>'protecao',acao:'Ver proteção'},
  {id:'feridos',tema:'Tropas',rosto:'preocupada',quando:w=>sum(w.hurt)>=5&&w.levels[3]>0&&!w.jobs.some((j:any)=>j.kind==='heal'),
    texto:[w=>'Temos '+sum(w.hurt).toLocaleString('pt-BR')+' feridos no hospital. Curar custa menos que treinar de novo.',
      w=>sum(w.hurt).toLocaleString('pt-BR')+' dos nossos esperam tratamento. Um soldado curado já sabe marchar; um recruta, não.',
      w=>sum(w.hurt)>=sum(w.army)*.3?'Há feridos demais para a tropa que nos resta de pé. Segure as marchas por hoje e esvazie o hospital.':'Passei pelo hospital hoje cedo. Há homens prontos para voltar; falta só a sua ordem.'],alvo:()=>'hospital',acao:'Curar'},
  // Terreno recém-aberto e ainda vazio, com obra que já pode começar nele.
  {id:'terraco',tema:'Construções',rosto:'satisfeita',repeteMs:86400000,quando:w=>{
      if(!w.layout||!conselhoLivre(w)||regioesAbertas(w.levels[0])<2||w.levels[0]>12)return null
      const i=names.map((_,i)=>i).find(i=>i&&i!==12&&!parcelActive(w,i)&&!castleLock(w,i)&&!plan(w,i).req.length&&plan(w,i).cost.every((v:number,k:number)=>v<=w.r[k])&&cityLot(suggestParcel(w,i))?.regiao>1);return i===undefined?null:{i,r:REGIOES[cityLot(suggestParcel(w,i))!.regiao-1]}},
    texto:(w,x)=>'Há terreno limpo em '+x.r.nome+' e temos com que erguer '+names[x.i]+'. Terra parada vira mato outra vez.',alvo:(w,x)=>'lote:'+x.i,acao:'Ver terreno'},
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
      const falta=[0,1,2,3].find(k=>x.d.cost[k]>w.r[k]),sobra=[0,1,2,3].find(k=>w.r[k]>x.d.cost[k]*3&&w.r[k]>limiteLocal(w,k)*.3)
      return falta===undefined||sobra===undefined?null:{falta,sobra}},
    texto:(w,x)=>'Temos '+goods[x.sobra].toLowerCase()+' de sobra e falta '+goods[x.falta].toLowerCase()+' para a próxima obra. Os mercadores aceitam a troca, com a taxa deles.',alvo:()=>'construcao:'+MERCADO,acao:'Ver Mercado'},
  {id:'obra_legado',tema:'Legado',rosto:'solene',repeteMs:604800000,quando:w=>w.levels[0]===40&&RULES.legado.projetos.some((p,i)=>legadoPlano(w,i).disponivel),
    texto:w=>sum(w.hurt)>0?'Temos feridos na cidade. Se reunirmos o custo da Casa dos cirurgiões, o próximo tratamento terminará mais cedo.':'Há reservas para uma obra da Coroa. Podemos abrir a estrada aos mercadores, acolher os cirurgiões ou chamar os mestres.',
    alvo:()=>'legado',acao:'Ver as obras'},
  {id:'armazem',tema:'Recursos',rosto:'neutra',quando:w=>w.levels[0]>=3&&w.r.findIndex((v:number,k:number)=>v>=limiteLocal(w,k)*.95)+1,
    texto:[(w,x)=>'Quase não há espaço para recolher '+goods[x-1].toLowerCase()+'. Use o estoque nas obras ou amplie o armazém.',
      (w,x)=>'Os lotes de '+goods[x-1].toLowerCase()+' vão encher. Troque o excedente no mercado antes de recolher mais.'],alvo:()=>'lote:4',acao:'Ver armazém'},
  {id:'recolher',tema:'Recursos',rosto:'neutra',repeteMs:21600000,quando:w=>{const k=[0,1,2,3].find(k=>collectable(w,k)>=Math.max(200,rate(w,k)*3));return k===undefined?null:{k}},
    texto:(w,x)=>'Há '+goods[x.k].toLowerCase()+' pronta nos depósitos faz horas. Recolha antes que o monte pare de crescer.',alvo:(w,x)=>'recolher:'+x.k,acao:'Recolher'},
  {id:'coleta',tema:'Coleta',rosto:'neutra',repeteMs:28800000,quando:conselhoPonto,
    texto:(w,x)=>'A tropa descansa e há '+goods[x.t.k].toLowerCase()+' por perto. Mande quem carrega bem; quanto mais gente, mais rápido o trabalho.',alvo:(w,x)=>'marcha:'+x.p.join(','),acao:'Ver ponto'},
  {id:'treino',tema:'Tropas',rosto:'determinada',repeteMs:28800000,quando:w=>w.levels[2]>0&&w.levels[0]>=3&&!w.jobs.some((j:any)=>j.kind==='train')&&train(w,0,10).cost.every((v:number,k:number)=>v*3<=w.r[k])&&sum(w.army)<armyCapacity(w)*.6,
    texto:[()=>'O quartel está em silêncio. Um lote de soldados hoje evita aperto amanhã.',
      ()=>'Os recrutas jogam dados porque ninguém lhes deu lança. Ponha o quartel para trabalhar.',
      w=>'Temos '+sum(w.army).toLocaleString('pt-BR')+' em armas e lugar para mais. Treinar enquanto se espera obra não atrasa nada.'],alvo:()=>'treinar',acao:'Treinar'},
  {id:'estudo',tema:'Pesquisa',rosto:'neutra',repeteMs:43200000,quando:w=>w.levels[8]>0&&sum(w.tech)>0&&!w.jobs.some((j:any)=>j.kind==='tech')&&research.some((_,i)=>w.tech[i]<researchLimit(w,i)&&!techPlan(w,i).req?.length&&techPlan(w,i).cost.every((v:number,k:number)=>v<=w.r[k])),
    texto:[()=>'A Academia está sem estudo em andamento, e temos com que pagar o próximo.',
      ()=>'Passei pela Academia e encontrei velas apagadas. Um estudo por vez, mas sempre um.'],alvo:()=>'pesquisa',acao:'Pesquisar'},
  {id:'producao',tema:'Recursos',rosto:'neutra',repeteMs:43200000,quando:w=>{
      const x=conselhoFalta(w);if(!x||x.horas<8)return null
      const i=conselhoProdutor[x.k];if(!w.levels[i])return null
      const l=slotsOf(i).filter(n=>w.levels[n]>0).sort((a,b)=>w.levels[a]-w.levels[b])[0];return w.levels[l]<w.levels[0]&&!w.jobs.some((j:any)=>j.kind==='build'&&j.i===l)?{...x,l}:null},
    texto:[(w,x)=>'Produzimos pouca '+goods[x.k].toLowerCase()+' para o que queremos erguer. Ampliar '+names[x.l]+' rende todos os dias.',
      (w,x)=>'A próxima obra espera por '+goods[x.k].toLowerCase()+'. Se continuar assim, sempre vai esperar. Comece por '+names[x.l]+'.'],alvo:(w,x)=>'construcao:'+x.l,acao:'Ver construção'},
  {id:'falta',tema:'Recursos',rosto:'neutra',repeteMs:28800000,quando:w=>{const x=conselhoFalta(w);return x&&x.horas>=1&&w.levels[0]>=2?x:null},
    texto:(w,x)=>'Faltam '+Math.ceil(x.falta).toLocaleString('pt-BR')+' de '+goods[x.k].toLowerCase()+' para '+(x.i?names[x.i]:'o castelo')+'. '+(sum(w.army)>=20?'Uma coluna de coleta encurta essa espera.':'O recolhimento de hoje já ajuda.'),alvo:w=>sum(w.army)>=20?'mapa':'recursos',acao:'Ver onde há'},
  {id:'marchas_livres',tema:'Marchas',rosto:'determinada',repeteMs:36000000,quando:w=>{const n=marchLimit(w)-w.jobs.filter((j:any)=>j.p).length;return w.levels[0]>=6&&n>=2&&n===marchLimit(w)&&sum(w.army)>=120?{n}:null},
    texto:[(w,x)=>'Podemos manter '+x.n+' marchas na estrada e não há nenhuma. Tropa parada come o mesmo que tropa que trabalha.',
      (w,x)=>'Nenhuma coluna saiu hoje, {meu senhor|minha senhora}. Duas a colher e uma de sobreaviso seria o meu arranjo.'],alvo:()=>'mapa',acao:'Abrir mapa'},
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
  {id:'l_ferreiro',de:7,ate:18,texto:'A ferreira nova assobia enquanto malha. Perguntei a música. Disse que inventa, e que o ferro gosta de novidade.'},
  {id:'l_sentinela',de:9,ate:22,texto:'Um sentinela me saudou pelo nome do meu pai. Não corrigi. Há enganos que a gente aceita de bom grado.'},
  {id:'l_escola',de:13,ate:26,texto:'Vi meninos copiando mapas na Academia. Um deles desenhou o nosso castelo maior que o reino. Guardei a folha.'},
  {id:'l_cartas',de:18,ate:32,texto:'Chegam cartas pedindo conselho ao nosso reino. Há quinze anos, éramos nós que escrevíamos, e ninguém respondia.'},
  {id:'l_joelho',de:22,texto:'O joelho avisa da chuva melhor que o farol. Se me vir sentado, {meu senhor|minha senhora}, é estratégia.'},
  {id:'l_veteranos',de:24,texto:'Os veteranos da primeira muralha se reúnem toda lua cheia. Este ano faltaram dois. Brindamos com o copo deles.'},
  {id:'l_retrato',de:28,texto:'Quiseram pintar o meu retrato para a galeria. Pedi que pintassem o poço. Foi dali que tudo recomeçou.'},
  {id:'l_silencio',de:33,texto:'Antes o silêncio da noite me fazia pegar a espada. Agora é só silêncio. Demorei a me acostumar.'},
  {id:'l_herdeiros',de:37,texto:'Os meus netos perguntam como era antes. Conto a verdade: era frio, e alguém resolveu ficar.'},
  {id:'l_capital',de:15,texto:'Já vi a Coroa de Ferro trocar de mãos três vezes. Quem a segurou por mais tempo foi quem menos falou dela.'},
]
// Orientações de cada fase do reinado: o que um conselheiro ensina com o tempo. Uma vez cada, quando não há nada mais urgente.
const ORIENTACOES:{id:string,de:number,ate:number,tema:string,texto:string,alvo:string,acao:string,se?:(w:any)=>any}[]=[
  // I. Reconstrução
  {id:'o_colheita',de:1,ate:4,tema:'Recursos',texto:'Campo cheio não ergue parede sozinho. Sempre que passar por aqui, recolha o que as construções juntaram.',alvo:'recursos',acao:'Ver recursos'},
  {id:'o_armazem',de:2,ate:6,tema:'Recursos',texto:'O armazém guarda uma parte longe das mãos de saqueador. Quanto maior ele for, mais fica conosco.',alvo:'lote:4',acao:'Ver armazém',se:w=>w.levels[4]>0},
  {id:'o_treino',de:2,ate:5,tema:'Tropas',texto:'Deixe o quartel ocupado antes de dormir. Dez lanças treinadas valem mais que cem prometidas.',alvo:'treinar',acao:'Treinar',se:w=>w.levels[2]>0},
  {id:'o_hospital',de:2,ate:7,tema:'Tropas',texto:'Quem cai e tem leito volta a lutar. Por isso o hospital cresce antes do exército, e não depois.',alvo:'hospital',acao:'Ver hospital',se:w=>w.levels[3]>0},
  {id:'o_fracos',de:4,ate:7,tema:'Caçadas',texto:'Comece pelas criaturas fracas, {meu senhor|minha senhora}. Elas ensinam a tropa a andar junta e quase não enchem o hospital.',alvo:'busca',acao:'Abrir busca'},
  // II. Expansão
  {id:'o_estudo_eco',de:5,ate:11,tema:'Pesquisa',texto:'Muro se ergue uma vez; saber rende todo dia. Eu começaria pelos estudos de economia e deixaria os de guerra para depois.',alvo:'pesquisa',acao:'Ver Academia',se:w=>slotsOf(8).some(i=>w.levels[i]>0)},
  {id:'o_batedor',de:6,ate:12,tema:'Exploração',texto:'Nunca mande a coluna antes do batedor. Um homem custa pouco e conta o que há atrás da paliçada.',alvo:'mapa',acao:'Abrir mapa'},
  {id:'o_classes',de:6,ate:12,tema:'Batalha',texto:'Infantaria segura cavalo, cavalo alcança arqueiro, arqueiro fura infantaria. Olhe o que espera do outro lado antes de escolher.',alvo:'marchas',acao:'Ver marchas'},
  {id:'o_guarda',de:7,ate:13,tema:'Defesa',texto:'Quando o exército inteiro sai, quem fica é o porteiro. Deixe sempre gente na cidade, ou um escudo no lugar dela.',alvo:'protecao',acao:'Ver proteção'},
  {id:'o_alianca',de:6,ate:14,tema:'Alianças',texto:'Um reino sozinho espera a obra. Um reino com aliados recebe ajuda dela. Orgulho não assenta pedra.',alvo:'alianca',acao:'Ver alianças',se:w=>w.region.clan<0},
  // III. Estratégia
  {id:'o_rumo',de:11,ate:18,tema:'Estratégia',texto:'As árvores da Academia são seis e o tempo é um só. Escolha encher celeiros ou afiar lanças, e vá até o fim antes de mudar.',alvo:'pesquisa',acao:'Ver Academia'},
  {id:'o_colunas',de:11,ate:19,tema:'Logística',texto:'Duas colunas médias na coleta rendem mais que uma enorme: se uma tiver de voltar, a outra continua trabalhando.',alvo:'marchas',acao:'Ver marchas'},
  {id:'o_folga',de:12,ate:20,tema:'Batalha',texto:'Vitória que enche o hospital é meia vitória. Mande tropa com folga: quem vence depressa perde menos gente.',alvo:'hospital',acao:'Ver hospital'},
  {id:'o_troca',de:12,ate:20,tema:'Recursos',texto:'Não deixe um recurso sobrar enquanto falta outro. O Mercado cobra a sua parte, mas obra parada custa mais.',alvo:'construcao:'+MERCADO,acao:'Ver Mercado',se:w=>w.levels[MERCADO]>0},
  {id:'o_conjunto',de:13,ate:22,tema:'Alianças',texto:'Muro alto não se vence de um lado só. Com aliados, as colunas chegam juntas e o golpe é um.',alvo:'alianca',acao:'Ver aliança',se:w=>w.region.clan>=0},
  {id:'o_muro_farol',de:14,ate:22,tema:'Defesa',texto:'O farol diz quem vem; o muro diz se entra. Um sem o outro é meia defesa.',alvo:'lote:12',acao:'Ver muralha'},
  // IV. Maestria
  {id:'o_mestria',de:21,ate:28,tema:'Maestria',texto:'Entre reinos do nosso tamanho, o que decide é o estudo levado ao último nível. Prefira um completo a três pela metade.',alvo:'pesquisa',acao:'Ver Academia'},
  {id:'o_elite',de:21,ate:29,tema:'Tropas',texto:'Tropa melhor carrega mais, cai menos e cansa o hospital menos. Já podemos trocar número por qualidade.',alvo:'treinar',acao:'Ver Quartel'},
  {id:'o_agenda',de:21,ate:30,tema:'Administração',texto:'Obra longa não precisa de vigília. Deixe a seguinte paga na agenda e os pedreiros emendam uma na outra.',alvo:'construcao:0',acao:'Ver castelo'},
  {id:'o_territorio',de:22,ate:30,tema:'Territórios',texto:'Fortaleza tomada rende enquanto for nossa. Escolha as que conseguimos socorrer a tempo, e não as mais bonitas.',alvo:'mapa',acao:'Abrir mapa'},
  {id:'o_chefes',de:21,ate:30,tema:'Caçadas',texto:'Os grandes chefes caem por insistência. Um golpe nosso por dia, com o vigor em dia, soma mais que uma investida desesperada.',alvo:'pavilhao:chefes',acao:'Ver chefes'},
  // V. Império
  {id:'o_capital',de:31,ate:40,tema:'Capital',texto:'Tomar a Coroa de Ferro é uma tarde de sangue. Mantê-la é uma semana de aliados acordados. Conte os aliados primeiro.',alvo:'mapa',acao:'Abrir mapa'},
  {id:'o_reserva',de:31,ate:40,tema:'Estratégia',texto:'Um império se perde quando todas as colunas estão longe ao mesmo tempo. Guarde sempre uma que ninguém espere.',alvo:'marchas',acao:'Ver marchas'},
  {id:'o_vizinhos',de:31,ate:40,tema:'Defesa do reino',texto:'Reino pequeno que confia em nós vigia a nossa fronteira de graça. Proteger vizinho também é muralha.',alvo:'alianca',acao:'Ver aliança'},
  {id:'o_inimigo',de:32,ate:40,tema:'Prestígio',texto:'Escolha com cuidado a quem dá a honra de ser seu inimigo, {meu senhor|minha senhora}. Metade deles só quer ser visto.',alvo:'perfil',acao:'Ver perfil'},
  {id:'o_legado',de:34,ate:40,tema:'Legado',texto:'Castelo qualquer um herda. O que fica é o que se conta: os feitos, os títulos, quem dormiu em paz por sua causa.',alvo:'perfil',acao:'Ver perfil'},
]
const conselhoConhecido=(id:string)=>CONSELHOS.some(c=>c.id===id)||ORIENTACOES.some(o=>o.id===id)||LENDAS.some(l=>l.id===id)
const conselhoVisto=(w:any,id:string)=>w.story?.conselhos?.[id]
const conselhoUltimo=(w:any)=>Math.max(0,...Object.values(w.story?.conselhos||{}) as number[])
function conselhoFala(w:any,c:Conselho,x:any){
  const t=Array.isArray(c.texto)?c.texto[(Math.floor(w.t/86400000)+c.id.length)%c.texto.length]:c.texto
  return {id:c.id,tema:c.tema,rosto:typeof c.rosto==='function'?c.rosto(w,x):c.rosto,urgente:!!c.urgente,texto:tratar(w,t(w,x)),alvo:c.alvo(w,x),acao:c.id==='castelo_novo'?CONSELHO_CASTELO[x[0]].acao:c.acao}
}
// Tudo o que vale agora, por ordem de importância: é o que a tela de detalhes mostra quando o jogador pergunta.
function conselhosAgora(w:any){
  return !w.story||w.story.tutorial==='ativo'?[]:CONSELHOS.map(c=>({c,x:c.quando(w)})).filter(o=>o.x).map(o=>conselhoFala(w,o.c,o.x))
}
const orientacoesAbertas=(w:any)=>ORIENTACOES.filter(o=>w.levels[0]>=o.de&&w.levels[0]<=o.ate&&(!o.se||o.se(w)))
const lendaFala=(w:any,l:any)=>({id:l.id,tema:'Lembrança',rosto:'neutra',urgente:false,texto:tratar(w,l.texto),alvo:'',acao:''})
const orientaFala=(w:any,o:any)=>({id:o.id,tema:o.tema,rosto:'determinada',urgente:false,texto:tratar(w,o.texto),alvo:o.alvo,acao:o.acao})
const lendasAbertas=(w:any)=>LENDAS.filter(l=>w.levels[0]>=(l.de||1)&&w.levels[0]<=(l.ate||MAX_LEVEL))
// Um fato do correio ou um marco do reino é notícia por si: não se cala por outra mensagem do mesmo destino ter sido lida há pouco.
const CONSELHO_FATO=new Set(['atacados','derrota','vitoria','castelo_novo','estudo_feito'])
// Assunto das dicas do roteiro, pela página de ajuda de cada uma.
const DICA_TEMA:Record<string,string>={identidade:'Reinado',inventario:'Itens',missoes:'Missões',tropas:'Tropas',recursos:'Recursos',aceleracao:'Itens',protecao:'Defesa',pesquisa:'Pesquisa',marchas:'Marchas',busca:'Exploração',aliancas:'Alianças'}
const dicaFala=(w:any,d:any)=>({id:d.id,tema:DICA_TEMA[d.ajuda]||'Reinado',rosto:d.rosto,urgente:false,texto:tratar(w,d.texto),alvo:d.alvo,acao:d.acao})
const conselhoDesde=(w:any,lista:any[])=>w.t-Math.max(-Infinity,...lista.map(o=>conselhoVisto(w,o.id)??-Infinity))
// As mensagens por ler, da mais importante para a menos: é o número no ícone de Sir Aldric. Nada aqui aparece sozinho na tela.
// Sem repetição: um assunto com o mesmo destino conta uma vez, e volta só depois do prazo. Ensino e lembrança chegam um de cada vez.
function conselhosPendentes(w:any){
  const x=w.story;if(!x||x.tutorial==='ativo'||x.semDicas)return []
  const chave=(f:any)=>f.alvo?f.tema+'|'+f.alvo:f.id,usadas=new Set<string>(),alvos=new Set<string>(),sai:any[]=[]
  for(const h of x.historico||[])if(h.a&&w.t-h.t<CONSELHO_RITMO.eventoMs){usadas.add(h.k+'|'+h.a);alvos.add(h.a)}
  const entra=(f:any,fato=false)=>{const k=chave(f);if(usadas.has(k)&&!fato)return;usadas.add(k);if(f.alvo)alvos.add(f.alvo);sai.push(f)}
  for(const c of CONSELHOS){
    if(x.soEssencial&&!c.essencial)continue
    const v=conselhoVisto(w,c.id);if(v!==undefined&&w.t-v<(c.repeteMs??CONSELHO_RITMO.repeteMs))continue
    const q=c.quando(w);if(q)entra(conselhoFala(w,c,q),c.urgente||CONSELHO_FATO.has(c.id))
  }
  if(x.soEssencial)return sai
  // As dicas de mecânica vêm em lotes pequenos: o próximo só depois de o jogador ter tempo de usar o anterior.
  const lida=(x.historico||[]).find((h:any)=>dicaConhecida(h.id));let lote=lida&&w.t-lida.t<CONSELHO_RITMO.dicaMs?0:CONSELHO_RITMO.dicas
  for(const d of STORY.dicas)if(lote>0&&!x.feitos.includes(d.id)&&!alvos.has(d.alvo)&&STORY_DICA[d.id](w)){entra(dicaFala(w,d));lote--}
  const o=conselhoDesde(w,ORIENTACOES)>=CONSELHO_RITMO.orientaMs&&orientacoesAbertas(w).find(o=>conselhoVisto(w,o.id)===undefined)
  if(o)entra(orientaFala(w,o))
  const l=conselhoUltimo(w)&&w.t-conselhoUltimo(w)>=CONSELHO_RITMO.orientaMs&&conselhoDesde(w,LENDAS)>=CONSELHO_RITMO.lendaMs&&lendasAbertas(w).find(l=>conselhoVisto(w,l.id)===undefined)
  if(l)entra(lendaFala(w,l))
  return sai
}
function validConselhos(x:any){return !!x&&typeof x==='object'&&!Array.isArray(x)&&Object.entries(x).every(([k,v]:any)=>conselhoConhecido(k)&&Number.isSafeInteger(v)&&v>=0)}
const validConselhoMarcos=(x:any)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.entries(x).every(([k,v]:any)=>['castelo','estudo'].includes(k)&&Array.isArray(v)&&v.length===2&&v.every(n=>Number.isSafeInteger(n)&&n>=0))
const dicaConhecida=(id:string)=>STORY.dicas.some(d=>d.id===id)
// `k` e `a` (assunto e destino) existem desde a 0.74; o histórico de partidas anteriores continua válido sem eles.
const validHistorico=(x:any)=>Array.isArray(x)&&x.length<=CONSELHO_RITMO.historico&&x.every(h=>h&&(conselhoConhecido(h.id)||dicaConhecida(h.id))&&Number.isSafeInteger(h.t)&&h.t>=0&&typeof h.x==='string'&&h.x.length<=220&&[h.k,h.a].every(v=>v===undefined||typeof v==='string'&&v.length<=60))
// Marca que o jogador leu. Guardado na partida: fechar e reabrir o jogo não repete a mensagem.
function conselhoMarcar(s:any,id:string){
  const d=STORY.dicas.find(d=>d.id===id);check(d||conselhoConhecido(id),'INVALID')
  // A fala entra no histórico como foi dita; quem escreve é o motor, nunca a tela.
  const c=CONSELHOS.find(c=>c.id===id),o=ORIENTACOES.find(o=>o.id===id),l=LENDAS.find(l=>l.id===id),x=c?.quando(s),f=d?dicaFala(s,d):c?x&&conselhoFala(s,c,x):o?orientaFala(s,o):l&&lendaFala(s,l)
  if(f)s.story.historico=[{id,t:s.t,x:f.texto.slice(0,220),k:f.tema,a:f.alvo},...(s.story.historico||[]).filter((h:any)=>h.id!==id)].slice(0,CONSELHO_RITMO.historico)
  if(d)storyMark(s,id);else s.story.conselhos={...(s.story.conselhos||{}),[id]:s.t}
}
