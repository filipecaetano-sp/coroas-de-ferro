// As dez províncias do reino: divisão do mesmo mundo, nunca servidores separados.
// Tudo aqui é função pura da casa (sem sorteio, relógio ou arquivo): jogador, rivais e servidor leem a mesma fronteira.
// Nove setores saem do Domínio Imperial, que cerca a capital; as divisas são entortadas por ruído para parecerem naturais.
const PROVINCIAS=[
  {nome:'Domínio Imperial',lema:'Aqui se decide quem usa a coroa.',terra:'colinas claras e estradas largas em volta da capital',cor:'#d9b45b',tinta:'214,186,120',relevo:0,mata:0},
  {nome:'Valedouro',lema:'O vale onde tudo recomeçou.',terra:'vales férteis às portas da capital',cor:'#e0c068',tinta:'196,190,96',relevo:0,mata:0},
  {nome:'Terras de Ferro',lema:'Quem tem a mina escolhe a guerra.',terra:'serras de minério e forjas antigas',cor:'#8fa3b8',tinta:'124,132,140',relevo:.09,mata:-.05},
  {nome:'Montanhas de Cinzabruma',lema:'A neblina guarda o que o fogo deixou.',terra:'picos escuros cobertos de cinza e bruma',cor:'#a79fb6',tinta:'112,110,124',relevo:.17,mata:-.08},
  {nome:'Fronteira Rubra',lema:'A terra bebeu guerra demais para ser verde.',terra:'terra avermelhada, torres de vigia e ruínas',cor:'#cf6b4f',tinta:'186,104,66',relevo:.03,mata:-.14},
  {nome:'Planícies de Arvendal',lema:'O trigo não acaba onde a vista alcança.',terra:'planícies abertas e moinhos',cor:'#e3c25a',tinta:'214,190,92',relevo:-.17,mata:-.02},
  {nome:'Vale dos Reis',lema:'Os antigos ainda olham para quem passa.',terra:'colinas suaves com estátuas dos primeiros reis',cor:'#c9a6d8',tinta:'158,164,112',relevo:-.03,mata:.02},
  {nome:'Floresta de Eldra',lema:'Entre com respeito ou não saia.',terra:'mata fechada, lagos e pedras antigas',cor:'#6fbf73',tinta:'62,110,62',relevo:-.10,mata:.17},
  {nome:'Campos de Aurelion',lema:'Primeiro o sol, depois os homens.',terra:'campos dourados e santuários do sol',cor:'#f0cf6a',tinta:'226,198,104',relevo:-.13,mata:-.06},
  {nome:'Terras de Corvália',lema:'Onde há corvos, houve batalha.',terra:'charnecas, brejos e torres abandonadas',cor:'#7d9aa6',tinta:'96,116,104',relevo:.01,mata:.09},
]
// Raio do Domínio Imperial em volta da capital; no lado de Valedouro a divisa chega às portas da cidade (os reinos fundadores já moravam ali).
const PROVINCIA_RAIO=REINO.raioImperial,PROVINCIA_PORTA=REINO.porta,PROVINCIA_ENTORTA=REINO.divisa.torcao
// Direções das nove divisas, em sentido horário a partir de Valedouro, calculadas para áreas parecidas (ferramentas/provincias.cjs).
const PROVINCIA_DIVISAS=[[-0.92946,0.36893],[-0.92946,-0.36893],[-0.59903,-0.80073],[0.16245,-0.98672],[0.71325,-0.70091],[0.99808,-0.06195],[0.76254,0.64694],[0.22322,0.97477],[-0.59215,0.80583]]
// Ruído de valor com a dispersão inteira do reino: só somas, produtos e arredondamento, igual em qualquer aparelho.
function provinciaRuido(x:number,y:number,passo:number,sal:number){
  const a=x/passo,b=y/passo,i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,t=u*u*(3-2*u),r=v*v*(3-2*v),h=(m:number,n:number)=>hash(m,n,sal)/4294967295*2-1
  return (h(i,j)*(1-t)+h(i+1,j)*t)*(1-r)+(h(i,j+1)*(1-t)+h(i+1,j+1)*t)*r
}
function provinciaCrua(x:number,y:number){
  const dx=x-capital[0],dy=y-capital[1],r2=dx*dx+dy*dy
  // Perto da capital a divisa não entorta: as cidades fundadoras ficam todas do mesmo lado.
  const {larga,fina,capital:reta}=REINO.divisa,k=Math.min(1,r2/(reta*reta)),e=PROVINCIA_ENTORTA*k
  const u=dx+e*(provinciaRuido(x,y,larga,3301)*.72+provinciaRuido(x,y,fina,3307)*.28),v=dy+e*(provinciaRuido(x,y,larga,3313)*.72+provinciaRuido(x,y,fina,3319)*.28)
  const d2=u*u+v*v,n=PROVINCIA_DIVISAS.length
  let setor=0
  for(let i=0;i<n;i++){const a=PROVINCIA_DIVISAS[i],b=PROVINCIA_DIVISAS[(i+1)%n];if(a[0]*v-a[1]*u>=0&&u*b[1]-v*b[0]>0){setor=i;break}}
  // Dentro do anel imperial só fica com Valedouro o vale dos reinos fundadores e o corredor que o liga ao resto da província.
  if(d2<PROVINCIA_RAIO*PROVINCIA_RAIO){
    if(capitalDistrict([x,y]))return 0
    const a=(dx+PROVINCIA_PORTA[0]+provinciaRuido(x,y,13,3323)*3)/PROVINCIA_PORTA[2],b=(dy-PROVINCIA_PORTA[1]+provinciaRuido(x,y,13,3331)*3)/PROVINCIA_PORTA[3]
    return a*a+b*b<1||setor===0&&r2>(PROVINCIA_RAIO*.55)**2?1:0
  }
  return setor+1
}
// Uma casa por byte, calculada quando alguém pergunta: nada é varrido na abertura nem ocupa a página.
let provinciaMemo:Uint8Array|null=null
function provinciaDe(p:number[]){
  if(!inRealm(p))return 0
  provinciaMemo??=new Uint8Array(size*size)
  const i=p[0]*size+p[1],m=provinciaMemo[i]
  if(m)return m-1
  const v=provinciaCrua(p[0],p[1]);provinciaMemo[i]=v+1
  return v
}
const provinciaNome=(p:number[])=>PROVINCIAS[provinciaDe(p)].nome
// Lugares com nome: o marco (sede) e três paragens por província. Posições calculadas por ferramentas/provincias.cjs em terreno livre.
// A capital é o marco do Domínio Imperial. São pontos de referência e de navegação: não rendem nada nem podem ser ocupados.
const MARCOS_NOMES=[
  ['','Arco dos Juramentos','Pátio das Legiões','Obelisco da Coroa'],
  ['Moinho Dourado','Capela de Santa Alva','Encruzilhada do Viajante','Torre do Vale'],
  ['Grande Forja','Mina Funda','Passo do Martelo','Torre do Minério'],
  ['Farol das Cinzas','Garganta Negra','Eremitério da Bruma','Arco Partido'],
  ['Muralha Rubra','Campo dos Caídos','Posto do Sangue','Portão Vermelho'],
  ['Moinho dos Ventos','Celeiro Grande','Poço do Meio-Dia','Arco da Colheita'],
  ['Os Três Reis','Tumba de Aldemar','Escadaria dos Reis','Obelisco Partido'],
  ['Carvalho de Eldra','Círculo de Pedras','Clareira da Lua','Torre Coberta'],
  ['Santuário do Sol','Relógio de Pedra','Jardim de Aurelion','Arco da Aurora'],
  ['Torre dos Corvos','Charneca Funda','Ruínas de Corvália','Obelisco das Penas'],
]
const MARCOS_LUGARES=[[0,1,159,153],[0,2,182,231],[0,3,201,149],[1,0,130,196],[1,1,9,130],[1,2,9,207],[1,3,68,179],[2,0,63,89],[2,1,11,18],[2,2,118,149],[2,3,9,75],[3,0,152,63],[3,1,79,15],[3,2,207,10],[3,3,182,131],[4,0,264,63],[4,1,215,124],[4,2,328,20],[4,3,244,14],[5,0,318,119],[5,1,264,179],[5,2,362,49],[5,3,371,164],[6,0,325,244],[6,1,374,297],[6,2,373,194],[6,3,269,207],[7,0,278,322],[7,1,344,373],[7,2,236,260],[7,3,247,374],[8,0,158,323],[8,1,80,374],[8,2,210,367],[8,3,190,268],[9,0,67,295],[9,1,12,349],[9,2,128,242],[9,3,13,289]]
const PROVINCIA_SEDES=[[192,192],[130,196],[63,89],[152,63],[264,63],[318,119],[325,244],[278,322],[158,323],[67,295]]
type Marco={nome:string,p:number[],provincia:number,sede:boolean,arte:string}
const MARCOS:Marco[]=MARCOS_LUGARES.map(([i,k,u,v]:number[])=>({nome:MARCOS_NOMES[i][k],p:[u,v],provincia:i,sede:k===0,arte:k===0?'marco_'+i:'paragem_'+marcoTipo(MARCOS_NOMES[i][k])}))
function marcoTipo(n:string){return /Torre|Posto|Farol/.test(n)?'torre':/Arco|Portão|Passo|Garganta/.test(n)?'arco':/Obelisco|Relógio|Poço|Encruzilhada/.test(n)?'obelisco':/Círculo|Clareira|Jardim|Charneca|Campo/.test(n)?'pedras':'ruina'}
let marcoIndice:Map<number,Marco>|null=null
function marcoEm(x:number,y:number){
  marcoIndice??=new Map(MARCOS.map(m=>[m.p[0]*size+m.p[1],m]))
  return marcoIndice.get(x*size+y)||null
}
