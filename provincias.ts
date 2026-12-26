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
const PROVINCIA_RAIO=104,PROVINCIA_PORTA=[45,2,40,35],PROVINCIA_ENTORTA=26
// Direções das nove divisas, em sentido horário a partir de Valedouro, calculadas para áreas parecidas (ferramentas/provincias.cjs).
const PROVINCIA_DIVISAS=[[-0.92397,0.38246],[-0.92397,-0.38246],[-0.59102,-0.80666],[0.18024,-0.98362],[0.72116,-0.69277],[0.99718,-0.07505],[0.76324,0.64612],[0.24778,0.96882],[-0.5685,0.82268]]
// Ruído de valor com a dispersão inteira do reino: só somas, produtos e arredondamento, igual em qualquer aparelho.
function provinciaRuido(x:number,y:number,passo:number,sal:number){
  const a=x/passo,b=y/passo,i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,t=u*u*(3-2*u),r=v*v*(3-2*v),h=(m:number,n:number)=>hash(m,n,sal)/4294967295*2-1
  return (h(i,j)*(1-t)+h(i+1,j)*t)*(1-r)+(h(i,j+1)*(1-t)+h(i+1,j+1)*t)*r
}
function provinciaCrua(x:number,y:number){
  const dx=x-capital[0],dy=y-capital[1],r2=dx*dx+dy*dy
  // Perto da capital a divisa não entorta: as cidades fundadoras ficam todas do mesmo lado.
  const k=Math.min(1,r2/6400),e=PROVINCIA_ENTORTA*k
  const u=dx+e*(provinciaRuido(x,y,84,3301)*.72+provinciaRuido(x,y,27,3307)*.28),v=dy+e*(provinciaRuido(x,y,84,3313)*.72+provinciaRuido(x,y,27,3319)*.28)
  const d2=u*u+v*v,n=PROVINCIA_DIVISAS.length
  let setor=0
  for(let i=0;i<n;i++){const a=PROVINCIA_DIVISAS[i],b=PROVINCIA_DIVISAS[(i+1)%n];if(a[0]*v-a[1]*u>=0&&u*b[1]-v*b[0]>0){setor=i;break}}
  // Dentro do anel imperial só fica com Valedouro o vale dos reinos fundadores e o corredor que o liga ao resto da província.
  if(d2<PROVINCIA_RAIO*PROVINCIA_RAIO){
    if(capitalDistrict([x,y]))return 0
    const a=(dx+PROVINCIA_PORTA[0]+provinciaRuido(x,y,13,3323)*3)/PROVINCIA_PORTA[2],b=(dy-PROVINCIA_PORTA[1]+provinciaRuido(x,y,13,3331)*3)/PROVINCIA_PORTA[3]
    return a*a+b*b<1||setor===0&&r2>3000?1:0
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
const MARCOS_LUGARES=[[0,1,298,335],[0,2,302,422],[0,3,353,486],[1,0,322,388],[1,1,14,403],[1,2,151,468],[1,3,16,260],[2,0,132,182],[2,1,15,42],[2,2,232,298],[2,3,20,208],[3,0,309,123],[3,1,141,15],[3,2,325,277],[3,3,421,21],[4,0,534,127],[4,1,425,245],[4,2,652,31],[4,3,490,19],[5,0,645,250],[5,1,487,324],[5,2,718,95],[5,3,745,337],[6,0,651,484],[6,1,507,442],[6,2,710,626],[6,3,742,379],[7,0,565,643],[7,1,429,517],[7,2,686,738],[7,3,515,748],[8,0,323,654],[8,1,156,740],[8,2,454,735],[8,3,351,516],[9,0,138,598],[9,1,14,727],[9,2,223,474],[9,3,16,585]]
const PROVINCIA_SEDES=[[384,384],[322,388],[132,182],[309,123],[534,127],[645,250],[651,484],[565,643],[323,654],[138,598]]
type Marco={nome:string,p:number[],provincia:number,sede:boolean,arte:string}
const MARCOS:Marco[]=MARCOS_LUGARES.map(([i,k,u,v]:number[])=>({nome:MARCOS_NOMES[i][k],p:[u,v],provincia:i,sede:k===0,arte:k===0?'marco_'+i:'paragem_'+marcoTipo(MARCOS_NOMES[i][k])}))
function marcoTipo(n:string){return /Torre|Posto|Farol/.test(n)?'torre':/Arco|Portão|Passo|Garganta/.test(n)?'arco':/Obelisco|Relógio|Poço|Encruzilhada/.test(n)?'obelisco':/Círculo|Clareira|Jardim|Charneca|Campo/.test(n)?'pedras':'ruina'}
let marcoIndice:Map<number,Marco>|null=null
function marcoEm(x:number,y:number){
  marcoIndice??=new Map(MARCOS.map(m=>[m.p[0]*size+m.p[1],m]))
  return marcoIndice.get(x*size+y)||null
}
