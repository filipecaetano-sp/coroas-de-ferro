// Academia: árvore de pesquisas. Fonte única de nomes, árvores, exigências, custos, tempos e efeitos.
// O índice de cada estudo é a identidade dele na partida salva (`s.tech[i]`): os 16 primeiros são os da 0.68 e nunca mudam de lugar;
// estudo novo entra sempre no fim. Números próprios (estimativas ajustadas com ferramentas/progressao.js).
//
// Quando vale: produção, acúmulo, proteção, leitos, muralha, guarnição e combate contam no instante em que a pesquisa termina.
// Obra, treino, cura, pesquisa e marcha que já começaram mantêm o custo e o prazo com que saíram; só as próximas ordens aproveitam.
type Estudo={
  id:string,nome:string,arvore:number,lugar:[number,number],  // coluna e linha na tela
  texto:string,arte:string,
  exige?:[number,number][],                                    // estudos anteriores: [índice, nível]
  academia:number,castelo?:number,maximo:number,passo?:number, // Academia do 1º nível e quantos níveis dela para cada nível seguinte
  faixa?:'base'|'media'|'alta',peso?:[number,number,number,number], // custo e tempo; `peso` inclina o custo para um recurso
  efeito?:string,porNivel?:number,                             // chave de ESTUDO_EFEITOS e valor por nível
}
const ARVORES=[
  {id:'economia',nome:'Economia',texto:'O que a terra dá, quanto se guarda e quanto chega do mapa.'},
  {id:'desenvolvimento',nome:'Desenvolvimento',texto:'Obras, estudos e medicina: a cidade cresce mais depressa.'},
  {id:'militar',nome:'Militar',texto:'Ataque e resistência de cada classe, treino e cerco.'},
  {id:'defesa',nome:'Defesa',texto:'Muralha, guarnição, armadilhas e vigilância.'},
  {id:'logistica',nome:'Logística',texto:'Marchas maiores, mais rápidas e mais carregadas.'},
  {id:'maestrias',nome:'Maestrias',texto:'Especializações de fim de jogo. Poucos reinos completam todas.'},
]
// Onde cada efeito entra na conta. `teto` limita a soma de todos os estudos daquele efeito; sinal -1 é redução.
const ESTUDO_EFEITOS:Record<string,{texto:string,sinal:1|-1,teto:number,unidade?:'pct'|'nivel'|'pontos'}>={
  recurso0:{texto:'produção de madeira',sinal:1,teto:.2},recurso1:{texto:'produção de comida',sinal:1,teto:.2},
  recurso2:{texto:'produção de pedra',sinal:1,teto:.25},recurso3:{texto:'produção de ferro',sinal:1,teto:.25},
  producao:{texto:'produção de todos os recursos',sinal:1,teto:.1},
  acumulo:{texto:'tempo de produção acumulada na cidade',sinal:1,teto:.5},
  coleta:{texto:'velocidade de coleta no mapa',sinal:1,teto:.3},
  custoObra:{texto:'custo das obras',sinal:-1,teto:.1},custoPesquisa:{texto:'custo das pesquisas',sinal:-1,teto:.15},
  custoCura:{texto:'custo da cura',sinal:-1,teto:.3},custoTreino:{texto:'custo do treinamento',sinal:-1,teto:.15},
  leitos:{texto:'leitos nos hospitais',sinal:1,teto:.2},tributos:{texto:'tributos dos fortes',sinal:1,teto:.5},
  ataque0:{texto:'ataque da infantaria',sinal:1,teto:.12},ataque1:{texto:'ataque dos arqueiros',sinal:1,teto:.12},ataque2:{texto:'ataque da cavalaria',sinal:1,teto:.12},ataque3:{texto:'ataque do cerco',sinal:1,teto:.2},
  resistencia0:{texto:'defesa e vida da infantaria',sinal:1,teto:.1},resistencia1:{texto:'defesa e vida dos arqueiros',sinal:1,teto:.1},resistencia2:{texto:'defesa e vida da cavalaria',sinal:1,teto:.1},
  muralha:{texto:'integridade da muralha',sinal:1,teto:.3},guarnicao:{texto:'defesa das tropas na cidade',sinal:1,teto:.15},
  armadilhas:{texto:'dano das armadilhas',sinal:1,teto:.4},reparo:{texto:'custo do reparo da muralha',sinal:-1,teto:.4},
  vigia:{texto:'de alcance da Torre de vigia contra ataques',sinal:1,teto:5,unidade:'nivel'},
  contraespionagem:{texto:'da Torre de vigia contra espiões',sinal:1,teto:5,unidade:'nivel'},
  espionagem:{texto:'da Torre de vigia ao espionar',sinal:1,teto:5,unidade:'nivel'},
  carga:{texto:'carga das marchas',sinal:1,teto:.2},marcha:{texto:'tropas por marcha',sinal:1,teto:.15},
  despojo:{texto:'recursos trazidos de caçadas',sinal:1,teto:.3},
  taxa:{texto:'na taxa do Mercado',sinal:-1,teto:.05,unidade:'pontos'},
  convocacao:{texto:'tropas em ataque conjunto',sinal:1,teto:.3},criatura:{texto:'ataque contra criaturas e chefes',sinal:1,teto:.15},
}
const ACADEMIA:Estudo[]=[
  // ---------- estudos da 0.68: índices, limites, custos e tempos preservados ----------
  {id:'logistica',nome:'Logística',arvore:4,lugar:[1,0],arte:'pesquisa_0',texto:'Mais marchas ao mesmo tempo; depois disso, carga e velocidade.',academia:1,maximo:8},
  {id:'economia',nome:'Economia',arvore:0,lugar:[1,0],arte:'pesquisa_1',texto:'Tudo o que a cidade produz rende mais.',academia:1,maximo:40},
  {id:'taticas',nome:'Táticas militares',arvore:2,lugar:[1,0],arte:'pesquisa_2',texto:'Doutrina geral: ataque e defesa de todas as tropas.',academia:1,maximo:40},
  {id:'arquitetura',nome:'Arquitetura',arvore:1,lugar:[1,0],arte:'pesquisa_3',texto:'Obras terminam mais cedo.',exige:[[1,1]],academia:2,maximo:10},
  {id:'instrucao',nome:'Instrução',arvore:2,lugar:[0,1],arte:'pesquisa_4',texto:'Recrutas ficam prontos mais cedo.',exige:[[2,1]],academia:2,maximo:10},
  {id:'medicina',nome:'Medicina',arvore:1,lugar:[2,1],arte:'pesquisa_5',texto:'Feridos voltam mais cedo ao quartel.',exige:[[4,1]],academia:3,maximo:10},
  {id:'erudicao',nome:'Erudição',arvore:1,lugar:[0,1],arte:'pesquisa_6',texto:'A própria Academia trabalha mais depressa.',exige:[[3,2]],academia:2,maximo:10},
  {id:'estradas',nome:'Estradas militares',arvore:4,lugar:[0,1],arte:'pesquisa_7',texto:'Marchas chegam mais cedo.',exige:[[0,1]],academia:2,maximo:10},
  {id:'cofres',nome:'Cofres',arvore:0,lugar:[2,1],arte:'pesquisa_8',texto:'O armazém esconde mais do que um saque alcança.',exige:[[1,3]],academia:2,maximo:10},
  {id:'armadilhas',nome:'Engenharia de armadilhas',arvore:3,lugar:[2,0],arte:'pesquisa_9',texto:'Cabem mais armadilhas no fosso.',exige:[[2,3]],academia:2,maximo:10},
  {id:'maestria_infantaria',nome:'Maestria de infantaria',arvore:5,lugar:[0,0],arte:'pesquisa_10',texto:'Ataque e vida da infantaria.',exige:[[2,10]],academia:21,maximo:10},
  {id:'maestria_arqueiros',nome:'Maestria de arqueiros',arvore:5,lugar:[1,0],arte:'pesquisa_11',texto:'Ataque e vida dos arqueiros.',exige:[[2,10]],academia:23,maximo:10},
  {id:'maestria_cavalaria',nome:'Maestria de cavalaria',arvore:5,lugar:[2,0],arte:'pesquisa_12',texto:'Ataque e vida da cavalaria.',exige:[[2,10]],academia:25,maximo:10},
  {id:'maestria_cerco',nome:'Maestria de cerco',arvore:5,lugar:[2,1],arte:'pesquisa_13',texto:'Ataque e vida das máquinas de cerco.',exige:[[2,15]],academia:28,maximo:10},
  {id:'medicina_campanha',nome:'Medicina de campanha',arvore:5,lugar:[0,1],arte:'pesquisa_14',texto:'Hospitais de guerra: mais leitos.',exige:[[5,5]],academia:26,maximo:10},
  {id:'logistica_imperial',nome:'Logística imperial',arvore:5,lugar:[1,1],arte:'pesquisa_15',texto:'Colunas maiores em cada marcha.',exige:[[7,3]],academia:29,maximo:10},
  // ---------- 0.69: Economia ----------
  {id:'agricultura',nome:'Agricultura',arvore:0,lugar:[0,1],arte:'pesquisa_16',texto:'Rodízio de campos e moinhos: as fazendas rendem mais.',exige:[[1,1]],academia:1,maximo:10,faixa:'base',peso:[1.2,.6,1,1],efeito:'recurso1',porNivel:.02},
  {id:'silvicultura',nome:'Silvicultura',arvore:0,lugar:[1,1],arte:'pesquisa_17',texto:'Corte planejado e replantio: as serrarias rendem mais.',exige:[[1,1]],academia:1,maximo:10,faixa:'base',peso:[.6,1.2,1,1],efeito:'recurso0',porNivel:.02},
  {id:'cantaria',nome:'Cantaria',arvore:0,lugar:[1,2],arte:'pesquisa_18',texto:'Cunhas e guinchos: as pedreiras rendem mais.',exige:[[17,3]],academia:6,castelo:7,maximo:10,faixa:'media',peso:[1,1,.6,1],efeito:'recurso2',porNivel:.025},
  {id:'metalurgia',nome:'Metalurgia',arvore:0,lugar:[1,3],arte:'pesquisa_19',texto:'Fornos altos e foles: as minas rendem mais.',exige:[[18,3]],academia:9,castelo:10,maximo:10,faixa:'media',peso:[1,1,1.4,.5],efeito:'recurso3',porNivel:.025},
  {id:'producao_avancada',nome:'Produção avançada',arvore:0,lugar:[1,4],arte:'pesquisa_20',texto:'Oficinas, guildas e medidas do reino: tudo rende mais.',exige:[[16,6],[17,6],[19,4]],academia:16,castelo:17,maximo:10,faixa:'alta',efeito:'producao',porNivel:.01},
  {id:'celeiros',nome:'Celeiros e silos',arvore:0,lugar:[2,3],arte:'pesquisa_21',texto:'A produção espera mais tempo por quem demora a voltar.',exige:[[8,3],[16,3]],academia:7,castelo:8,maximo:10,faixa:'media',peso:[1.3,.8,1.2,.6],efeito:'acumulo',porNivel:.05},
  {id:'colheita',nome:'Colheita organizada',arvore:0,lugar:[0,2],arte:'pesquisa_22',texto:'Turnos e ferramentas: a tropa enche a carga mais cedo.',exige:[[16,3]],academia:5,castelo:6,maximo:10,faixa:'media',efeito:'coleta',porNivel:.03},
  // ---------- Desenvolvimento ----------
  {id:'engenharia_civil',nome:'Engenharia civil',arvore:1,lugar:[1,2],arte:'pesquisa_23',texto:'Projetos melhores gastam menos material.',exige:[[3,5]],academia:10,castelo:11,maximo:10,faixa:'media',peso:[1.4,1,1.4,1],efeito:'custoObra',porNivel:.01},
  {id:'enfermarias',nome:'Enfermarias',arvore:1,lugar:[2,2],arte:'pesquisa_24',texto:'Mais leitos em cada hospital.',exige:[[5,2]],academia:7,castelo:8,maximo:10,faixa:'media',peso:[1.2,1.2,1,.6],efeito:'leitos',porNivel:.02},
  {id:'administracao',nome:'Administração do reino',arvore:1,lugar:[1,3],arte:'pesquisa_25',texto:'Cobradores e contas em ordem: os fortes pagam mais tributo.',exige:[[23,3],[26,3]],academia:14,castelo:15,maximo:10,faixa:'alta',efeito:'tributos',porNivel:.05},
  {id:'arquivos',nome:'Arquivos reais',arvore:1,lugar:[0,2],arte:'pesquisa_26',texto:'Nada se estuda duas vezes: as pesquisas custam menos.',exige:[[6,3]],academia:8,castelo:9,maximo:10,faixa:'media',peso:[1.3,1.3,.6,.6],efeito:'custoPesquisa',porNivel:.015},
  {id:'boticarios',nome:'Boticários',arvore:1,lugar:[2,3],arte:'pesquisa_27',texto:'Ervas e unguentos: curar custa menos.',exige:[[24,3]],academia:9,castelo:10,maximo:10,faixa:'media',peso:[.7,1.6,.6,.4],efeito:'custoCura',porNivel:.03},
  // ---------- Militar ----------
  {id:'laminas',nome:'Lâminas temperadas',arvore:2,lugar:[0,2],arte:'pesquisa_28',texto:'Aço melhor na mão da infantaria.',exige:[[2,2]],academia:3,castelo:4,maximo:10,faixa:'base',peso:[1,1,.6,2],efeito:'ataque0',porNivel:.012},
  {id:'escudos',nome:'Escudos reforçados',arvore:2,lugar:[0,3],arte:'pesquisa_29',texto:'A linha de frente aguenta mais.',exige:[[28,3]],academia:7,castelo:8,maximo:10,faixa:'media',peso:[1.2,1,.6,1.4],efeito:'resistencia0',porNivel:.01},
  {id:'arcos',nome:'Arcos longos',arvore:2,lugar:[1,2],arte:'pesquisa_30',texto:'Teixo e corda nova: flechas que atravessam mais.',exige:[[2,3]],academia:5,castelo:6,maximo:10,faixa:'base',peso:[1.6,1,.4,1],efeito:'ataque1',porNivel:.012},
  {id:'giboes',nome:'Gibões acolchoados',arvore:2,lugar:[1,3],arte:'pesquisa_31',texto:'Couro e linho em camadas para os arqueiros.',exige:[[30,3]],academia:9,castelo:10,maximo:10,faixa:'media',peso:[1,1.4,.4,1],efeito:'resistencia1',porNivel:.01},
  {id:'lancas',nome:'Lanças de choque',arvore:2,lugar:[2,2],arte:'pesquisa_32',texto:'A carga da cavalaria derruba mais.',exige:[[2,4]],academia:7,castelo:8,maximo:10,faixa:'media',peso:[1.4,1,.4,1.4],efeito:'ataque2',porNivel:.012},
  {id:'bardas',nome:'Bardas de ferro',arvore:2,lugar:[2,3],arte:'pesquisa_33',texto:'Armadura para os cavalos.',exige:[[32,3]],academia:11,castelo:12,maximo:10,faixa:'media',peso:[.8,1,.4,2],efeito:'resistencia2',porNivel:.01},
  {id:'engenharia_cerco',nome:'Engenharia de cerco',arvore:2,lugar:[1,4],arte:'pesquisa_34',texto:'Contrapesos e virotes: as máquinas batem mais forte.',exige:[[4,4],[28,4]],academia:14,castelo:15,maximo:10,faixa:'alta',peso:[1.3,.7,1.3,1.6],efeito:'ataque3',porNivel:.02},
  {id:'intendencia',nome:'Intendência militar',arvore:2,lugar:[2,1],arte:'pesquisa_35',texto:'Compras em conjunto: cada recruta custa menos.',exige:[[4,2]],academia:6,castelo:7,maximo:10,faixa:'media',peso:[1,1.4,.6,1],efeito:'custoTreino',porNivel:.015},
  // ---------- Defesa ----------
  {id:'muralhas',nome:'Muralhas reforçadas',arvore:3,lugar:[1,0],arte:'pesquisa_36',texto:'Alvenaria dupla: a muralha aguenta mais e protege mais.',exige:[[3,2]],academia:5,castelo:6,maximo:10,faixa:'media',peso:[1,.6,2.2,.8],efeito:'muralha',porNivel:.03},
  {id:'guarnicao',nome:'Guarnição',arvore:3,lugar:[1,2],arte:'pesquisa_37',texto:'Quem defende a própria cidade luta melhor.',exige:[[36,3],[2,5]],academia:10,castelo:11,maximo:10,faixa:'media',efeito:'guarnicao',porNivel:.015},
  {id:'armadilhas_letais',nome:'Armadilhas letais',arvore:3,lugar:[2,1],arte:'pesquisa_38',texto:'Cada armadilha derruba mais gente.',exige:[[9,3]],academia:9,castelo:10,maximo:10,faixa:'media',peso:[1,.4,1,1.8],efeito:'armadilhas',porNivel:.04},
  {id:'pedreiros',nome:'Mestres pedreiros',arvore:3,lugar:[1,1],arte:'pesquisa_39',texto:'Reparar a muralha gasta menos material.',exige:[[36,2]],academia:6,castelo:7,maximo:10,faixa:'base',peso:[1,.6,2,.6],efeito:'reparo',porNivel:.04},
  {id:'vigias',nome:'Vigias',arvore:3,lugar:[0,1],arte:'pesquisa_40',texto:'A torre distingue os atacantes como se fosse mais alta.',exige:[[36,1]],academia:6,castelo:7,maximo:5,passo:3,faixa:'media',efeito:'vigia',porNivel:1},
  {id:'contraespionagem',nome:'Contraespionagem',arvore:3,lugar:[0,2],arte:'pesquisa_41',texto:'Espiões inimigos voltam sabendo menos.',exige:[[40,2]],academia:11,castelo:12,maximo:5,passo:3,faixa:'alta',efeito:'contraespionagem',porNivel:1},
  // ---------- Logística ----------
  {id:'carrocas',nome:'Carroças reforçadas',arvore:4,lugar:[2,1],arte:'pesquisa_42',texto:'Eixos de ferro: cada marcha volta mais cheia.',exige:[[0,1]],academia:4,castelo:5,maximo:10,faixa:'base',peso:[1.6,1,.4,1],efeito:'carga',porNivel:.02},
  {id:'batedores',nome:'Batedores',arvore:4,lugar:[0,2],arte:'pesquisa_43',texto:'Espiões treinados enxergam como numa torre maior.',exige:[[7,2]],academia:7,castelo:8,maximo:5,passo:3,faixa:'media',efeito:'espionagem',porNivel:1},
  {id:'estado_maior',nome:'Estado-maior',arvore:4,lugar:[1,2],arte:'pesquisa_44',texto:'Oficiais e ordens claras: cabem mais soldados na marcha.',exige:[[0,2],[7,3]],academia:12,castelo:13,maximo:10,faixa:'alta',efeito:'marcha',porNivel:.015},
  {id:'trilhas',nome:'Trilhas de caça',arvore:4,lugar:[2,2],arte:'pesquisa_45',texto:'Quem conhece o caminho da toca traz mais de volta.',exige:[[42,2]],academia:6,castelo:7,maximo:10,faixa:'media',efeito:'despojo',porNivel:.03},
  // ---------- Maestrias ----------
  {id:'tesouro',nome:'Tesouro imperial',arvore:5,lugar:[0,2],arte:'pesquisa_46',texto:'Especialização econômica: os mercadores cobram menos do reino.',exige:[[20,4],[25,3]],academia:22,castelo:22,maximo:10,faixa:'alta',efeito:'taxa',porNivel:.005},
  {id:'estrategia',nome:'Estratégia avançada',arvore:5,lugar:[1,2],arte:'pesquisa_47',texto:'Ataques conjuntos levam mais tropas.',exige:[[44,4],[2,10]],academia:22,castelo:22,maximo:10,faixa:'alta',efeito:'convocacao',porNivel:.03},
  {id:'caca_imperial',nome:'Caçada imperial',arvore:5,lugar:[2,2],arte:'pesquisa_48',texto:'Especialização contra criaturas e chefes do mapa.',exige:[[45,5],[34,3]],academia:20,castelo:20,maximo:10,faixa:'alta',efeito:'criatura',porNivel:.015},
]
// Custo (madeira, comida, pedra, ferro) e tempo do 1º nível, e quanto crescem a cada nível.
const ESTUDO_FAIXAS={
  base:{custo:[400,400,60,10],cresce:1.6,segundos:900,cresceTempo:1.55},
  media:{custo:[4000,4000,500,60],cresce:1.5,segundos:3600,cresceTempo:1.42},
  alta:{custo:[40000,40000,4000,500],cresce:1.4,segundos:14400,cresceTempo:1.32},
}
const research=ACADEMIA.map(e=>e.nome)
const RESEARCH_NEEDS:Record<number,[number,number][]>=Object.fromEntries(ACADEMIA.map((e,i)=>[i,e.exige]).filter(([,x])=>x) as any)
const RESEARCH_BRANCHES:[string,number[]][]=ARVORES.map((a,k)=>[a.nome,ACADEMIA.map((e,i)=>e.arvore===k?i:-1).filter(i=>i>=0)])
// Efeito → estudos que somam nele. Montado uma vez: a simulação consulta isto a cada passo.
const ESTUDO_FONTES:Record<string,[number,number][]>=Object.fromEntries(Object.keys(ESTUDO_EFEITOS).map(k=>[k,ACADEMIA.map((e,i)=>[i,e.efeito===k?e.porNivel!:0] as [number,number]).filter(([,v])=>v)]))
// Cada efeito tem um estudo só (academiaErros confere): guarda índice, valor e teto prontos para a conta.
const ESTUDO_UNICO:Record<string,{i:number,v:number,teto:number}>=Object.fromEntries(Object.entries(ESTUDO_FONTES).map(([k,[f]])=>[k,{i:f[0],v:f[1],teto:ESTUDO_EFEITOS[k].teto}]))
// Quanto este reino já tem de um efeito, com o teto. É por aqui que toda regra lê a Academia.
function estudo(s:any,k:string){
  const f=ESTUDO_UNICO[k],n=((s.tech&&s.tech[f.i])||0)*f.v
  return n>f.teto?f.teto:n
}
const ESTUDO_RECURSO=[0,1,2,3].map(k=>ESTUDO_UNICO['recurso'+k])
const estudoReduz=(s:any,k:string,c:number[])=>{const n=estudo(s,k);return n?c.map(v=>Math.ceil(v*(1-n)-1e-9)):c}
// Estudos que pedem este (para a tela e para a conferência).
const estudoAbre=(i:number)=>ACADEMIA.map((e,k)=>(e.exige||[]).some(([n])=>n===i)?k:-1).filter(k=>k>=0)
const estudoTexto=(i:number,n:number)=>{
  const e=ACADEMIA[i],f=e.efeito&&ESTUDO_EFEITOS[e.efeito];if(!f)return ''
  const v=n*e.porNivel!,x=f.unidade==='nivel'?Math.round(v):Math.round(v*1000)/10,num=x.toLocaleString('pt-BR')
  return (f.sinal>0?'+':'−')+(f.unidade==='nivel'?num+(x===1?' nível ':' níveis '):f.unidade==='pontos'?num+(x===1?' ponto ':' pontos '):num+'% ')+f.texto
}
// Conferência da árvore: devolve a lista de problemas (vazia quando está tudo certo). Roda em academia-test.js.
function academiaErros(){
  const l:string[]=[],diz=(i:number,t:string)=>l.push(ACADEMIA[i].id+': '+t),ids=new Set<string>(),lugares=new Set<string>(),cidade=(n:number)=>({levels:names.map(()=>n)})
  ACADEMIA.forEach((e,i)=>{
    if(ids.has(e.id))diz(i,'identificador repetido');ids.add(e.id)
    const lugar=e.arvore+':'+e.lugar;if(lugares.has(lugar))diz(i,'mesmo lugar na tela');lugares.add(lugar)
    if(!ARVORES[e.arvore]||!e.nome||!e.texto||!e.arte)diz(i,'ficha incompleta')
    if(!(e.academia>=1&&e.academia<=MAX_LEVEL)||(e.castelo||1)>MAX_LEVEL)diz(i,'Academia ou castelo impossível')
    const teto=researchLimit(cidade(MAX_LEVEL),i);if(teto!==e.maximo)diz(i,'o nível máximo ('+e.maximo+') não é alcançado: '+teto)
    if(researchLimit(cidade(e.academia-1),i)>0)diz(i,'abre antes da Academia '+e.academia)
    for(const [k,n] of e.exige||[]){
      if(!ACADEMIA[k])diz(i,'exige estudo que não existe');else if(!(n>=1&&n<=ACADEMIA[k].maximo))diz(i,'exige nível impossível de '+ACADEMIA[k].id)
    }
    if(e.efeito&&!ESTUDO_EFEITOS[e.efeito])diz(i,'efeito desconhecido')
    if(i>=16&&!e.efeito)diz(i,'sem efeito')
    if(e.efeito&&ESTUDO_EFEITOS[e.efeito]&&e.maximo*e.porNivel!>ESTUDO_EFEITOS[e.efeito].teto+1e-9)diz(i,'passa do teto do efeito')
    // Custos e tempos: positivos, inteiros e sempre crescentes.
    let antes:any=null
    for(let n=0;n<e.maximo;n++){
      const p=techPlan({levels:names.map(()=>MAX_LEVEL),tech:ACADEMIA.map((_,k)=>k===i?n:0),pioneer:true},i)
      if(!p.cost.every((v:number)=>Number.isSafeInteger(v)&&v>=0)||sum(p.cost)<=0)diz(i,'custo inválido no nível '+(n+1))
      if(!(Number.isSafeInteger(p.sec)&&p.sec>0&&p.sec<=60*86400))diz(i,'tempo inválido no nível '+(n+1))
      if(antes&&(p.sec<antes.sec||sum(p.cost)<=sum(antes.cost)))diz(i,'nível '+(n+1)+' não é maior que o anterior')
      antes=p
    }
  })
  // Dois estudos não podem dar o mesmo efeito, nem um efeito ficar sem estudo.
  for(const [k,f] of Object.entries(ESTUDO_FONTES))if(f.length!==1)l.push('efeito '+k+' em '+f.length+' estudos')
  // Alcance: subindo sempre o que está liberado, tudo chega ao máximo. Ciclo ou exigência impossível deixa estudo parado.
  const s:any={levels:names.map(()=>MAX_LEVEL),tech:ACADEMIA.map(()=>0)};let mudou=true
  while(mudou){mudou=false;ACADEMIA.forEach((e,i)=>{if(s.tech[i]<e.maximo&&!researchMissing(s,i).length){s.tech[i]=e.maximo;mudou=true}})}
  ACADEMIA.forEach((e,i)=>{if(s.tech[i]<e.maximo)diz(i,'inalcançável ou em ciclo')})
  return l
}
