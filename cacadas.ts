// Caçadas: criaturas do mapa, covis de invasão e encontros com chefes. Só regras; a tela apenas mostra.
// Quem está onde é função pura do relógio e do quadro do mapa: o aparelho e o servidor chegam à mesma criatura sem
// combinar nada. O estado guarda só o que os jogadores mudaram (feridas, vagas abertas e os chefes em curso).
// Não há sorteio: nascimento, composição, achados e batalha saem de contas fixas sobre posição e ciclo.
const CACA=RULES.cacadas
type Alvo={id:string,e:string,n:number,p:number[],chave?:string,epoca?:number,g?:number,v?:number[],fim?:number}
const cacaEspecie=(e:string):any=>Object.hasOwn(CACA.especies,e)?(CACA.especies as any)[e]:null
const CACA_IDS=Object.keys(CACA.especies)
const CACA_COMUNS=CACA_IDS.filter(e=>!cacaEspecie(e).covil&&!cacaEspecie(e).encontro)
const CACA_COVIS=CACA_IDS.filter(e=>cacaEspecie(e).covil)
const CACA_CHEFES=CACA_IDS.filter(e=>cacaEspecie(e).encontro)
const CACA_TROFEUS=['presa','insignia','runa','cinza']
const cacaHp=(a:number[])=>a.reduce((n,v,i)=>n+v*stats[i][2],0)

// ---------- quem mora onde ----------
// Terreno em que uma criatura pode ficar: campo aberto, fora de estrada, água, recurso, forte e distrito imperial.
function cacaTerreno(p:number[]){
  return inRealm(p)&&cacaCabe(p)
}
// Vizinhança ocupada por recurso, acampamento, forte ou cidade: a criatura não pode ficar por cima de outra coisa.
// Só o tipo do terreno é imutável. Torres e cidades são consultadas no mundo atual.
let cacaOcupacao:Uint8Array
function cacaAperto(p:number[],raio:number,limite=0){
  let n=0
  const cache=cacaOcupacao??=new Uint8Array(size*size)
  for(let x=-raio;x<=raio;x++)for(let y=-raio;y<=raio;y++){
    const u=p[0]+x,v=p[1]+y
    if(!(x||y)||u<0||v<0||u>=size||v>=size)continue
    const i=u*size+v
    if(!cache[i])cache[i]=tile([u,v]).k===7?1:2
    if(cache[i]===2&&++n>limite)return true
  }
  return false
}
const cacaPertoDeCidade=(w:any,p:number[],folga=CACA.folgaCidade)=>governors(w).some((b:any)=>Math.abs(b.base[0]-p[0])<=folga&&Math.abs(b.base[1]-p[1])<=folga)
const cacaDesloc=(cx:number,cy:number)=>mix(cx,cy,9)%CACA.cicloMs
// ---------- que nível nasce onde ----------
const LOCAL=CACA.local
// Efetivo de referência de um nível, em soldados de infantaria.
const cacaForca=(n:number)=>Math.max(3+2*n,CACA.forca[0]*n**CACA.forca[1])*(1+CACA.cauda[1]*Math.max(0,n-CACA.cauda[0]))
const CACA_FORCAS=Array.from({length:MAX_LEVEL},(_,i)=>cacaForca(i+1))
// Nível cuja tropa chega mais perto da força pedida.
function cacaNivelDe(forca:number){
  let n=1
  while(n<MAX_LEVEL&&CACA_FORCAS[n]*CACA_FORCAS[n-1]<forca*forca)n++
  return n
}
// Força da maior marcha que este governante consegue pôr na estrada: quantidade, classe, degrau, especialização, maestria e ataque.
// Conta a tropa em casa, fora e ferida: esvaziar o quartel não muda o vizinho.
function forcaDeMarcha(b:any){
  const kit=combatKit(b),tropa=militaryLedger(b).map((x:any)=>x.home+x.away+x.hurt),total=sum(tropa);if(!total)return 0
  const ataque=1+attackSkill(b),cabe=Math.min(total,marchSize(b))
  return tropa.reduce((n:number,v:number,u:number)=>v?n+v*CACA.pesoClasse[u]*Math.sqrt(kitPower(kit,u,0)*ataque*kitPower(kit,u,2)*(10+stats[u][1]*kitPower(kit,u,1))/(10+stats[u][1])):n,0)/total*cabe
}
// Patamar militar: um número inteiro por cidade, que é o que o reino inteiro percebe dela. Nunca abaixo do que o castelo sugere.
const patamarForca=(n:number)=>CACA.forca[0]*n**CACA.forca[1]
const patamarDe=(b:any)=>Math.min(LOCAL.patamarMaximo,Math.max(1,Math.round((forcaDeMarcha(b)/CACA.forca[0])**(1/CACA.forca[1])),Math.round(b.levels[0]*LOCAL.pisoCastelo)))
// Retrato do reino num instante: posição, patamar, castelo, desde quando vale e se é gente (1) ou IA (0), na ordem dos governantes. Quem encolhe desce devagar.
function retratoReino(w:any,t=w.t){
  const c=w.cacadas??={},l=c.retratos??=[],antes=l.at(-1)?.l
  const atual=governors(w).map((b:any,i:number)=>{
    // A força na hora do retrato: trocar a hora e devolver custa muito menos que copiar o governador inteiro.
    const hora=b.t;b.t=t;const n=patamarDe(b),v=antes?.[i];b.t=hora
    const gente=+(i===0||!!b.human),fica=(patamar:number,desde:number)=>[b.base[0],b.base[1],patamar,b.levels[0],desde,gente]
    return !v||n>=v[2]?fica(n,t):t-v[4]>=LOCAL.memoriaMs?fica(v[2]-1,t):fica(v[2],v[4])
  })
  if(l.length&&l.at(-1).t===t)l[l.length-1]={t,l:atual};else l.push({t,l:atual})
  // Fica o que ainda explica criatura viva: a mais velha nasceu há um ciclo inteiro.
  while(l.length>1&&l[1].t<=t-CACA.cicloMs)l.shift()
}
// Numa ausência longa os retratos espaçam como os turnos dos rivais (RULES.mundo.recuperacao).
const retratoProximo=(w:any)=>{const u=w.cacadas?.retratos?.at(-1);if(!u)return w.t;const passo=Math.max(LOCAL.retratoMs,catchUpStep(u.t-(presentAt||u.t)));return (Math.floor(u.t/passo)+1)*passo}
// O retrato que valia quando a criatura nasceu.
function retratoEm(w:any,t:number){
  const l=w.cacadas?.retratos;if(!l?.length)return null
  let r=l[0];for(const x of l)if(x.t<=t)r=x
  return r
}
const cacaQual=(partes:number[],h:number)=>{let x=h%100;for(let i=0;i<partes.length;i++){x-=partes[i];if(x<0)return i}return partes.length-1}
// Nível e espécie de quem nasce em `p`: o peso de cada cidade cai com a distância e uma parte dos bandos não segue ninguém.
function cacaPorte(p:number[],vaga:number,x:number,retrato:any){
  const invasao=vaga===CACA.vagas,ids=invasao?CACA_COVIS:CACA_COMUNS,[perto,alcance]=LOCAL.raio,h=(n:number)=>mix(x,n)
  let viz:number[][]=[],menor=Infinity
  for(const c of retrato?.l||[]){const d=Math.hypot(c[0]-p[0],c[1]-p[1]);if(d<alcance){viz.push([d,c[2],c[3],c[5]]);if(d<menor)menor=d}}
  if(viz.length&&h(1)%1000>=1000*LOCAL.soltas*(menor/alcance)**2){
    const gente=viz.filter(v=>v[3]),ia=viz.filter(v=>!v[3])
    if(gente.length&&ia.length)viz=h(8)%100<LOCAL.parteIA?ia:gente
    const pesos=viz.map(([d])=>Math.max(1,Math.round(1000*(1-d/alcance)**2)));let s=h(2)%sum(pesos),i=0
    while(s>=pesos[i])s-=pesos[i++]
    const [,patamar,castelo]=viz[i],faixa=cacaQual(vaga===0&&menor<=perto?LOCAL.partes.garantida:LOCAL.partes.comum,h(3)),[lo,hi]=LOCAL.dificuldade[faixa]
    // Só as perigosas passam do nível que o castelo pode atacar.
    const teto=faixa>2?Infinity:cacaForca(Math.max(CACA.castelo,castelo)+CACA.nivelAcima),alvo=Math.min(teto,patamarForca(patamar)*(lo+(hi-lo)*(h(4)%1000)/1000))
    // Espécies cujo nível, com o porte de cada uma, dá essa força. As fáceis e adequadas respeitam o castelo que a espécie pede.
    const l=ids.map(e=>{const f=cacaEspecie(e),n=cacaNivelDe(alvo/f.vulto);return {e,n,f,fora:Math.max(0,f.niveis[0]-n,n-f.niveis[1])}}),cabe=(y:any)=>faixa>1||y.f.castelo<=Math.max(CACA.castelo,castelo)
    const bons=l.filter(y=>!y.fora&&cabe(y)),escolha=bons.length?bons:[l.filter(cabe).sort((a,b)=>a.fora-b.fora)[0]||l[0]]
    let k=h(5)%escolha.reduce((t,y)=>t+y.f.peso,0),j=0
    while(k>=escolha[j].f.peso)k-=escolha[j++].f.peso
    const y=escolha[j];return {e:y.e,n:Math.max(y.f.niveis[0],Math.min(y.f.niveis[1],y.n))}
  }
  const [lo,hi,curva]=LOCAL.livre,n=lo+Math.min(hi-lo,Math.floor((hi-lo+1)*((h(6)%1000)/1000)**curva))
  return {e:cacaSorte(ids,n,h(7))!,n}
}
// Espécie que pode ter esse nível, pelo peso de cada uma.
function cacaSorte(ids:string[],n:number,h:number){
  const l=ids.filter(e=>{const f=cacaEspecie(e);return n>=f.niveis[0]&&n<=f.niveis[1]})
  if(!l.length)return null
  let x=h%l.reduce((t,e)=>t+cacaEspecie(e).peso,0)
  for(const e of l){x-=cacaEspecie(e).peso;if(x<0)return e}
  return l[0]
}
// Casa de uma vaga: conta pura, lembrada para não refazer a mesma busca a cada quadro da tela.
const cacaMemo=new Map<string,any>()
const cacaPortes=new WeakMap<object,Map<string,any>>()
function cacaCasa(cx:number,cy:number,vaga:number,epoca:number,g:number){
  const k=cx+'.'+cy+'.'+vaga+'.'+epoca+'.'+g
  let r=cacaMemo.get(k)
  if(r!==undefined)return r
  r=null
  // Cada vaga usa uma faixa própria do quadro: duas criaturas nunca disputam a mesma casa.
  const faixa=(vaga+mix(cx,cy))%4,lado=CACA.celula
  for(let t=0;t<36&&!r;t++){
    const h=mix(cx,cy,vaga,epoca,g,t),p=[cx*lado+faixa*(lado/4)+h%(lado/4),cy*lado+(h>>>7)%lado]
    if(cacaTerreno(p))r={k,p,x:mix(h,p[0],p[1])}
  }
  if(cacaMemo.size>24000)cacaMemo.clear()
  cacaMemo.set(k,r)
  return r
}
const RETRATO_VAZIO={t:0,l:[] as number[][]}
function cacaNasce(w:any,cx:number,cy:number,vaga:number,epoca:number,g:number,quando:number){
  const c=cacaCasa(cx,cy,vaga,epoca,g);if(!c)return null
  const retrato=retratoEm(w,quando)||RETRATO_VAZIO
  let m=cacaPortes.get(retrato.l);if(!m)cacaPortes.set(retrato.l,m=new Map())
  let r=m.get(c.k);if(!r)m.set(c.k,r={p:c.p,...cacaPorte(c.p,vaga,c.x,retrato)})
  return r
}
// Invasão orc: janela semanal. Fora dela não há covis no mapa.
function invasaoInfo(t:number){
  const v=CACA.invasao,semana=periodWeek(t),ini=(semana*7-3+v.dia)*day,fim=ini+v.duracaoMs
  return {semana,inicio:ini,fim,ativa:t>=ini&&t<fim,proxima:t<ini?ini:ini+7*day}
}
function cacaVaga(w:any,cx:number,cy:number,vaga:number,t:number):Alvo|null{
  let epoca:number,fim:number,nasce:number
  if(vaga===CACA.vagas){
    const v=invasaoInfo(t);if(!v.ativa)return null
    const c=Math.floor((t-v.inicio)/CACA.invasao.cicloMs);epoca=v.semana*100+c;nasce=v.inicio+c*CACA.invasao.cicloMs;fim=Math.min(v.fim,nasce+CACA.invasao.cicloMs)
  }else{const d=cacaDesloc(cx,cy);epoca=Math.floor((t+d)/CACA.cicloMs);nasce=epoca*CACA.cicloMs-d;fim=nasce+CACA.cicloMs}
  const chave=cx+'.'+cy+'.'+vaga,rec=w.cacadas?.vagas?.[chave],vale=rec&&rec.e===epoca
  if(vale&&rec.ate>t)return null
  // Quem ocupa uma vaga reaberta nasceu quando ela reabriu.
  const g=vale?rec.g:0,b=cacaNasce(w,cx,cy,vaga,epoca,g,vale?Math.max(nasce,rec.ate):nasce)
  if(!b||cacaPertoDeCidade(w,b.p)||torreEm(w,b.p)||(w.cacadas?.chefes||[]).some((c:any)=>Math.abs(c.p[0]-b.p[0])<=2&&Math.abs(c.p[1]-b.p[1])<=2))return null
  return {id:chave+':'+epoca+':'+g,e:b.e,n:b.n,p:b.p,chave,epoca,g,fim,...(vale&&rec.v?{v:rec.v}:{})}
}
// Criatura comum, covil ou chefe nesta casa, agora.
function monstroEm(w:any,p:number[],t=w.t):Alvo|null{
  const c=chefeEm(w,p,t);if(c)return c
  if(!inRealm(p))return null
  const cx=Math.floor(p[0]/CACA.celula),cy=Math.floor(p[1]/CACA.celula)
  for(let v=0;v<=CACA.vagas;v++){const m=cacaVaga(w,cx,cy,v,t);if(m&&same(m.p,p))return m}
  return null
}
// Todas as criaturas num retângulo de casas (o mapa desenha com isto; a busca e os rivais também).
function monstrosEntre(w:any,x0:number,y0:number,x1:number,y1:number,t=w.t):Alvo[]{
  const out:Alvo[]=[],l=CACA.celula,lim=Math.ceil(size/l)-1,dentro=(p:number[])=>p[0]>=x0&&p[0]<=x1&&p[1]>=y0&&p[1]<=y1
  for(let cx=Math.max(0,Math.floor(x0/l));cx<=Math.min(lim,Math.floor(x1/l));cx++)for(let cy=Math.max(0,Math.floor(y0/l));cy<=Math.min(lim,Math.floor(y1/l));cy++)
    for(let v=0;v<=CACA.vagas;v++){const m=cacaVaga(w,cx,cy,v,t);if(m&&dentro(m.p))out.push(m)}
  for(const c of w.cacadas?.chefes||[])if(dentro(c.p))out.push(chefeAlvo(c))
  return out
}
const monstrosPerto=(w:any,p:number[],raio:number,t=w.t)=>monstrosEntre(w,p[0]-raio,p[1]-raio,p[0]+raio,p[1]+raio,t).filter(m=>distance(m.p,p)<=raio)
// ---------- força, vida e batalha ----------
const cacaMonta=(tropa:readonly number[],total:number)=>tropa.map((f,i)=>f?Math.max(1,Math.round(total*f/CACA.pesoClasse[i])):0)
const cacaTropa=(e:string,n:number)=>{const f=cacaEspecie(e);return cacaMonta(f.fases?f.fases[0].tropa:f.tropa,cacaForca(n)*f.vulto)}
// Postura do bando: cavalaria investe, infantaria fecha escudos.
const cacaPostura=(g:number[])=>activeFormation(g,2)||activeFormation(g,1)
function chefeFase(c:{e:string,vida:number,total:number}){
  const f=cacaEspecie(c.e).fases,x=c.vida/Math.max(1,c.total);let k=0
  for(let i=1;i<f.length;i++)if(x<=f[i].ate)k=i
  return k
}
// O que a tropa enfrenta de fato. Chefe mostra uma frente por participante, nunca maior que a vida que lhe resta.
function cacaFrente(w:any,m:Alvo,grupos=1){
  const f=cacaEspecie(m.e)
  if(!f.encontro){const cheia=cacaTropa(m.e,m.n);return {guarda:m.v?m.v.slice():cheia,cheia,muro:0,ataque:f.ataque,fase:-1}}
  const c=(w.cacadas?.chefes||[]).find((c:any)=>c.id===m.id),fase=c?chefeFase(c):0,x=f.fases[fase]
  let guarda=cacaMonta(x.tropa,cacaForca(m.n)*f.vulto*grupos)
  const cheia=guarda.slice(),hp=cacaHp(guarda),resta=c?c.vida:hp
  if(resta<hp)guarda=guarda.map(v=>v?Math.ceil(v*resta/hp):0)
  return {guarda,cheia,muro:x.muro,ataque:f.ataque+x.ataque,fase}
}
const cacaVida=(w:any,m:Alvo)=>{
  const c=cacaEspecie(m.e).encontro&&(w.cacadas?.chefes||[]).find((c:any)=>c.id===m.id)
  if(c)return {vida:c.vida,total:c.total}
  const total=cacaHp(cacaTropa(m.e,m.n));return {vida:m.v?cacaHp(m.v):total,total}
}
// Grau de saber contra a espécie: cresce com as vitórias, vale 1% de ataque cada.
const cacaGrau=(s:any,e:string)=>CACA.saber.graus.filter(n=>(s.caca?.abates?.[e]||0)>=n).length
function cacaLuta(w:any,s:any,m:Alvo,a:number[],formation=0,j?:any,extra:any={}){
  const x=cacaFrente(w,m,extra.grupos||1),bonus=attackSkill(s,j)+cacaGrau(s,m.e)*CACA.saber.ataque+(extra.bonus||0)+estudo(s,'criatura')
  const r=fight(a,x.guarda,bonus,x.muro,x.ataque,formation,cacaPostura(x.guarda),extra.kit||combatKit(s))
  // Ferimento leve não tira ninguém da coluna: só o resto das baixas fica pelo caminho.
  const caem=cacaEspecie(m.e).encontro?CACA.chefe.baixas:1-CACA.leves
  r.left=r.left.map((v:number,i:number)=>a[i]-Math.ceil((a[i]-v)*caem))
  return {...x,bonus,r}
}
// 0 fácil, 1 equilibrada, 2 difícil, 3 perigosa (derrota prevista). Em chefe conta quanto da frente cai.
const CACA_DIFICULDADE=['Fácil','Equilibrada','Difícil','Perigosa','Fora de alcance']
// Quem comanda muda o ataque: a prévia usa o comandante escolhido ou, sem escolha, o mesmo que a marcha usaria.
const cacaComandante=(s:any)=>officers.find((x:string)=>!s.jobs.some((j:any)=>j.q===x))
function cacaPrevia(w:any,s:any,m:Alvo,a:number[],formation=0,q:any=cacaComandante(s)){
  const l=cacaLuta(w,s,m,a,formation,q?{q}:undefined),tropa=sum(a),perdas=tropa?1-sum(l.r.left)/tropa:1,dano=Math.min(cacaHp(l.guarda),cacaHp(l.guarda)-cacaHp(l.r.enemy)),parte=dano/Math.max(1,cacaHp(l.guarda))
  const chefe=!!cacaEspecie(m.e).encontro,dificuldade=!l.r.win?(chefe&&parte>=.6?2:3):perdas<=.08?0:perdas<=(chefe?.35:.2)?1:2
  return {...l,perdas,dano,parte,dificuldade,mortos:sum(cacaDestino(s,m,a,l.r.left).loss)}
}
// Quanta tropa um combate pede: a menor quantidade, na proporção do exército de quem pergunta, que vence perdendo até um quinto.
// `prova` é a luta de verdade; o resultado vale também para quem ainda não tem essa tropa.
function forcaPedida(s:any,prova:(a:number[])=>{win:boolean,perdas:number}){
  const t=sum(s.army),mistura=t?s.army.map((v:number)=>v/t):[.6,.4,0,0],tropa=(n:number)=>{const a=mistura.map((f:number)=>Math.floor(n*f));a[mistura.indexOf(Math.max(...mistura))]+=n-sum(a);return a}
  const serve=(n:number)=>{const r=prova(tropa(n));return r.win&&r.perdas<=.2}
  let alto=8;while(!serve(alto)){alto*=2;if(alto>4e6)return 0}
  let baixo=Math.floor(alto/2);if(alto===8)baixo=0
  while(alto-baixo>Math.max(1,alto*.01)){const m=Math.floor((alto+baixo)/2);serve(m)?alto=m:baixo=m}
  return alto
}
const cacaRecomendado=(w:any,s:any,m:Alvo)=>forcaPedida(s,a=>{const x=cacaPrevia(w,s,m,a);return {win:x.r.win,perdas:x.perdas}})
// Escolha automática: a menor tropa que vence com folga; sem vitória possível, a que mais fere.
function cacaEscala(w:any,s:any,m:Alvo,q:any=cacaComandante(s)){
  const casa=s.army,teto=Math.min(sum(casa),marchSize(s))
  if(teto<1)return null
  const chefe=!!cacaEspecie(m.e).encontro,g=cacaFrente(w,m).guarda,alvo=[0,1,2,3].reduce((k,i)=>g[i]*CACA.pesoClasse[i]>g[k]*CACA.pesoClasse[k]?i:k,0)
  const contra=COMBATE.contra.indexOf(alvo)   // a classe que leva vantagem sobre o grosso do bando
  const enche=(n:number,ordem:number[]|null)=>{
    if(ordem){const a=zero();let r=n;for(const i of ordem){a[i]=Math.min(casa[i],r);r-=a[i]}return a}
    const t=sum(casa),a=casa.map((v:number)=>Math.min(v,Math.floor(n*v/t)));let r=n-sum(a)
    for(let i=0;i<4&&r>0;i++){const x=Math.min(r,casa[i]-a[i]);a[i]+=x;r-=x}
    return a
  }
  const ordem=contra<0?null:[contra,...[0,2,1,3].filter(i=>i!==contra)]
  let melhor:any=null
  for(const f of chefe?[1]:[.15,.25,.4,.55,.7,.85,1]){
    const n=Math.max(1,Math.ceil(teto*f))
    for(const a of [enche(n,null),...(ordem?[enche(n,ordem)]:[])])for(let k=0;k<formations.length;k++){
      if(k&&activeFormation(a,k)!==k)continue
      const x=cacaPrevia(w,s,m,a,k,q),nota=x.r.win?1000-x.perdas*400:x.parte*500-x.perdas*20
      if(!melhor||nota>melhor.nota+1e-9)melhor={a,formation:k,nota,...x}
    }
    if(melhor?.r.win&&melhor.perdas<=.06)break
  }
  return melhor
}
// Por que este governante não pode atacar agora ('' = pode). O vigor é conferido à parte: falta de vigor tem saída.
function cacaBloqueio(s:any,m:Alvo){
  const f=cacaEspecie(m.e)
  return s.levels[0]<f.castelo?'CASTELO':!f.encontro&&m.n>s.levels[0]+CACA.nivelAcima?'NIVEL':''
}

// ---------- registro do caçador ----------
const cacaVazio=(s:any):any=>({abates:{},melhor:{},primeiras:{},dano:{},dia:null,semana:null,hist:[]})
const cacaDiaNovo=(s:any)=>({d:periodDay(s.t),c:s.levels[0],f:patamarDe(s),vigor:0,vitorias:0,especies:{},nivel:0,achados:0,pagos:[]})
const cacaSemanaNova=(s:any)=>({w:periodWeek(s.t),c:s.levels[0],vigor:0,vitorias:0,dano:0,especies:{},pagos:[],loja:{},covis:0,invasao:[]})
// Leitura sem mudar nada: dia e semana virados aparecem zerados.
function cacaDe(s:any):any{
  const c=s.caca||cacaVazio(s)
  return {...c,dia:c.dia?.d===periodDay(s.t)?c.dia:cacaDiaNovo(s),semana:c.semana?.w===periodWeek(s.t)?c.semana:cacaSemanaNova(s)}
}
function cacaAbre(s:any){return s.caca=cacaDe(s)}
const cacaTotal=(s:any)=>Object.values(s.caca?.abates||{}).reduce((n:number,v:any)=>n+v,0) as number
// Entrega itens respeitando o limite da mochila; o que não couber é informado, nunca some em silêncio.
function cacaItens(s:any,itens:Record<string,number>,conta?:Record<string,number>){
  for(const [id,n] of Object.entries(itens)){
    const v=Math.min(n,itemLimit-itemCount(s,id));if(v<=0)continue
    modifyItem(s,id,v);if(conta)conta[id]=(conta[id]||0)+v
  }
}
const cacaRecursos=(n:number,vigor:number,fator=1)=>{const v=CACA.recursos[0]*n**CACA.recursos[1]*vigor*fator;return CACA.partilha.map(x=>Math.round(x*v))}
const cacaTrofeus=(m:{e:string,n:number})=>{const f=cacaEspecie(m.e);return Math.max(1,Math.round(f.vigor*CACA.trofeuPorVigor*(1+m.n/40)))}
// Achado que o bando carrega: decidido no nascimento, por isso a prévia mostra exatamente o que será ganho.
function cacaAchado(m:Alvo){
  const h=mix(...m.id.split(/[.:]/).map(Number),m.n),f=cacaEspecie(m.e)
  if(h%100>=f.vigor*CACA.achadoPorVigor)return ''
  const l=CACA.achados.find(x=>m.n<=x.ate)!.itens;return l[(h>>>9)%l.length]
}
// O que uma vitória paga a este governante agora (a prévia e a entrega usam a mesma conta).
function cacaPremio(s:any,m:Alvo){
  const f=cacaEspecie(m.e),c=cacaDe(s),itens:Record<string,number>={[f.trofeu]:cacaTrofeus(m)},achado=f.encontro?'':cacaAchado(m)
  if(achado&&c.dia.achados<CACA.achadosPorDia)itens[achado]=(itens[achado]||0)+1
  const primeira=c.primeiras[m.e]===undefined?(CACA.primeira as any)[f.encontro?'encontro':f.covil?'covil':'comum']:null
  const farta=!f.encontro&&c.dia.vitorias<CACA.fartura.vitorias
  return {recursos:cacaRecursos(m.n,f.vigor,(f.encontro?CACA.chefe.recursos:farta?CACA.fartura.fator:1)*(1+estudo(s,'despojo'))),itens,achado,primeira,farta}
}

// ---------- marcha, batalha e volta ----------
// Valida e envia a caçada. Chamado pelo comando 'march' com action 'cacar', para qualquer governante.
function cacadaParte(w:any,s:any,{p,a,formation=0,officer,alvo}:any,add:any,busy:any){
  const m=monstroEm(w,p,s.t)
  check(m&&(alvo===undefined||alvo===m.id),'SEM_ALVO')
  check(Array.isArray(a)&&a.length===4&&a.every((v:any,k:number)=>Number.isSafeInteger(v)&&v>=0&&v<=s.army[k])&&sum(a)>0&&sum(a)<=marchSize(s),'INVALID')
  const b=cacaBloqueio(s,m!);check(!b,b==='NIVEL'?'NIVEL_ALTO':'REQUIREMENT')
  const f=cacaEspecie(m!.e);check(vigorLivre(s)>=f.vigor,'VIGOR')
  const q=officer??officers.find((x:string)=>!busy(x))
  check(officers.includes(q)&&!busy(q)&&s.jobs.filter((j:any)=>j.p).length<marchLimit(s),'QUEUE_BUSY')
  vigorAcerta(s)
  add('out',q,{cost:zero(),sec:marchSeconds(w,s,p,a)},{a:a.slice(),p:p.slice(),action:'cacar',formation,challenge:0,route:route(p,s.base),vigor:f.vigor,alvo:{id:m!.id,e:m!.e,n:m!.n}})
  a.forEach((v:number,k:number)=>s.army[k]-=v)
  s.region.dispatches++
}
// A volta só começa depois do combate no local: é o tempo que a tela usa para mostrar a luta.
function cacaVolta(s:any,j:any,ms:number,lutou=true){back(s,j,ms);if(lutou){j.start+=CACA.combateMs;j.end+=CACA.combateMs}}
// Destino de quem caiu, com os leitos livres neste momento: a prévia e a batalha usam a mesma conta.
function cacaDestino(s:any,m:any,a:number[],left:number[]){
  let livre=freeBeds(s);const w=zero(),loss=zero(),fr=cacaEspecie(m.e).encontro?CACA.ferir.encontro:CACA.ferir.comum
  for(let i=0;i<4;i++){const n=a[i]-left[i];w[i]=Math.min(livre,Math.ceil(fr*n));livre-=w[i];loss[i]=n-w[i]}
  return {w,loss}
}
function cacaBaixas(s:any,j:any,left:number[]){
  const {w,loss}=cacaDestino(s,j.alvo,j.a,left)
  for(let i=0;i<4;i++)s.dead[i]+=loss[i]
  j.wounds=w;j.loss=loss;j.a=left.slice()
}
// Sobe os contadores do dia, da semana e do bestiário. Um registro por batalha, no instante em que ela acontece.
function cacaConta(s:any,j:any,win:boolean,dano=0){
  const c=cacaAbre(s),{e,n}=j.alvo,f=cacaEspecie(e)
  c.dia.vigor+=j.gasto||0;c.semana.vigor+=j.gasto||0
  if(f.encontro){c.semana.dano+=dano;c.dano[e]=(c.dano[e]||0)+dano}
  if(win&&!f.encontro){
    c.dia.vitorias++;c.semana.vitorias++;c.dia.nivel=Math.max(c.dia.nivel,n)
    c.dia.especies[e]=(c.dia.especies[e]||0)+1;c.semana.especies[e]=(c.semana.especies[e]||0)+1
    c.abates[e]=(c.abates[e]||0)+1;c.melhor[e]=Math.max(c.melhor[e]||0,n)
    if(f.covil)c.semana.covis+=e==='fortaleza'?3:e==='acampamento'?2:1
  }
  if(s.story||s.human){c.hist.unshift({t:s.t,e,n,v:win?1:0,b:sum(j.original)-sum(j.a),d:dano});c.hist.length=Math.min(c.hist.length,CACA.historico)}
  return c
}
function cacadaChega(w:any,s:any,j:any){
  const ms=voltaDe(j),f=cacaEspecie(j.alvo.e)
  j.original=j.a.slice();j.loot=zero();j.wounds=zero();j.loss=zero()
  if(f.encontro){chefeAssalto(w,s,j,ms,[{b:s,j}]);return}
  const m=monstroEm(w,j.p,s.t)
  // Alvo vencido por outro, que mudou de lugar ou que uma cidade espantou: nada é cobrado.
  if(!m||m.id!==j.alvo.id){cacaVolta(s,j,ms,false);report(s,j,'Rastro perdido · vigor devolvido');return}
  vigorCobra(s,j)
  const l=cacaLuta(w,s,m,j.a,j.formation||0,j),premio=cacaPremio(s,m)
  j.guard=l.guarda.slice();j.battle={...l.r,bonus:l.bonus,wall:l.muro,rules:3,versao:RULES_VERSION}
  cacaBaixas(s,j,l.r.left)
  const wc=w.cacadas??={},vagas=wc.vagas??={}
  if(l.r.win){
    vagas[m.chave!]={e:m.epoca,g:m.g!+1,ate:s.t+CACA.renasceMs}
    // O despojo farto volta inteiro, na carroça que acompanha a caçada.
    let vaga=premio.farta?Infinity:cargo(s,j);j.loot=premio.recursos.map(v=>{const n=Math.min(v,vaga);vaga-=n;return n})
    const c=cacaConta(s,j,true)
    j.premio={};cacaItens(s,premio.itens,j.premio)
    if(premio.achado&&premio.itens[premio.achado])c.dia.achados++
    if(premio.primeira){c.primeiras[m.e]=s.t;j.primeira=true;cacaItens(s,premio.primeira,j.premio)}
    addLordXP(s,Math.round(j.gasto*CACA.xpSenhorPorVigor));bump(s,'cacadas',1)
  }else{
    // Sobreviventes continuam no lugar, com as feridas, até alguém terminar o serviço ou o bando ir embora.
    if(sum(l.r.enemy)<sum(l.guarda))vagas[m.chave!]={e:m.epoca,g:m.g,ate:vagas[m.chave!]?.e===m.epoca?vagas[m.chave!].ate:0,v:l.r.enemy.slice()}
    cacaConta(s,j,false)
  }
  cacaVolta(s,j,ms);report(s,j,l.r.win?(f.covil?'Covil destruído':'Caçada vitoriosa'):'Caçada malsucedida')
}
// Vagas de ciclos passados não dizem mais nada.
function cacaLimpa(w:any){
  // Depois de uma ausência longa, com retratos espaçados, fecha com o do período em curso.
  const ultimo=w.cacadas?.retratos?.at(-1),agora=Math.floor(w.t/LOCAL.retratoMs)*LOCAL.retratoMs;if(ultimo&&ultimo.t<agora)retratoReino(w,agora)
  const v=w.cacadas?.vagas;if(!v)return
  const semana=periodWeek(w.t)
  for(const k in v){const [cx,cy,n]=k.split('.').map(Number);if(n===CACA.vagas?Math.floor(v[k].e/100)<semana||!invasaoInfo(w.t).ativa:v[k].e<Math.floor((w.t+cacaDesloc(cx,cy))/CACA.cicloMs))delete v[k]}
}

// ---------- chefes: encontros com vida persistente ----------
const chefeAlvo=(c:any):Alvo=>({id:c.id,e:c.e,n:c.n,p:c.p,fim:c.vai})
const chefeEm=(w:any,p:number[],t=w.t):Alvo|null=>{const c=(w.cacadas?.chefes||[]).find((c:any)=>same(c.p,p)&&c.vida>0&&t<c.vai);return c?chefeAlvo(c):null}
const chefeDe=(w:any,id:string)=>(w.cacadas?.chefes||[]).find((c:any)=>c.id===id)
const chefeCiclo=(e:string,t:number)=>{const f=cacaEspecie(e);return Math.floor((t-f.inicioMs)/f.cicloMs)}
const chefeInicio=(e:string,c:number)=>{const f=cacaEspecie(e);return c*f.cicloMs+f.inicioMs}
// Próximo instante em que um chefe chega ou vai embora, ou em que a força das cidades é lida de novo. O laço do mundo para nele, como
// nos sinos da capital.
function chefeSino(w:any,limite:number,reabrir=0){
  let n=retratoProximo(w)
  for(const c of w.cacadas?.chefes||[])n=Math.min(n,c.vai)
  if(w.t<reabrir)return Math.max(w.t,Math.min(n,reabrir))
  for(const e of CACA_CHEFES){
    const agora=chefeCiclo(e,w.t),marca=w.cacadas?.marca?.[e]
    n=Math.min(n,marca===undefined||marca<agora?w.t:chefeInicio(e,agora+1))
  }
  return n<=limite?Math.max(n,w.t):Infinity
}
function chefesAtualiza(w:any,t:number,reabrir=0){
  const c=w.cacadas??={};c.chefes??=[];c.marca??={};c.historico??=[]
  if(retratoProximo(w)<=t)retratoReino(w,t)
  for(const x of c.chefes.filter((x:any)=>x.vai<=t))chefeEncerra(w,x,false,t)
  if(t<reabrir)return
  for(const e of CACA_CHEFES){
    const ciclo=chefeCiclo(e,t);if(c.marca[e]!==undefined&&c.marca[e]>=ciclo)continue
    c.marca[e]=ciclo
    const f=cacaEspecie(e),vai=chefeInicio(e,ciclo)+f.permanenciaMs
    if(t>=vai)continue
    // O nível acompanha as três cidades mais fortes do reino. Sem ninguém à altura, ele não aparece.
    const fortes=governors(w).filter(noMapa).map((b:any)=>b.levels[0]).sort((a:number,b:number)=>b-a).slice(0,3),n=Math.min(f.niveis[1],Math.round(sum(fortes)/fortes.length))
    if(!(fortes[0]>=f.castelo))continue
    const nivel=Math.max(f.niveis[0],n),p=chefeLugar(w,e,ciclo);if(!p)continue
    const total=Math.round(cacaHp(cacaTropa(e,nivel))*f.assaltos)
    c.chefes.push({id:e+':'+ciclo,e,n:nivel,p,nasce:t,vai,total,vida:total,dano:{},golpes:{}});w.v++
    // Cada província de fora tem o seu gigante, no mesmo calendário, em volta da própria sede: nenhuma terra fica sem o seu chefe.
    if(e==='gigante')for(let i=2;i<PROVINCIAS.length;i++){
      const q=chefeLugar(w,e,ciclo,i);if(!q)continue
      const m=Math.max(f.niveis[0],Math.min(f.niveis[1],nivel-3+mix(ciclo,i,41)%6)),vida=Math.round(cacaHp(cacaTropa(e,m))*f.assaltos)
      c.chefes.push({id:e+':'+ciclo+':p'+i,e,n:m,p:q,prov:i,nasce:t,vai,total:vida,vida,dano:{},golpes:{}})
    }
  }
}
function chefeLugar(w:any,e:string,ciclo:number,prov=0){
  const [lo,hi]=prov?CACA.chefe.anelProvincia:cacaEspecie(e).anel,k=CACA_CHEFES.indexOf(e)+prov*10,centro=PROVINCIA_SEDES[prov]
  // Um chefe é mais largo que uma criatura: as casas da frente também precisam de chão livre (só cede nas últimas tentativas).
  const largo=(p:number[])=>cacaTerreno([p[0]+1,p[1]])&&cacaTerreno([p[0],p[1]+1])
  for(let t=0;t<260;t++){
    const h=mix(ciclo,k,t),r=lo+(h>>>9)%(hi-lo+1),ang=(h%360)*Math.PI/180,p=[Math.round(centro[0]+Math.cos(ang)*r),Math.round(centro[1]+Math.sin(ang)*r)]
    if(cacaTerreno(p)&&(t>=200||largo(p))&&!cacaPertoDeCidade(w,p,4)&&!torreEm(w,p)&&!cacaAperto(p,2,t<20?1:t<60?3:24)&&!(w.cacadas.chefes||[]).some((c:any)=>distance(c.p,p)<8))return p
  }
  return null
}
// Assalto de um ou de vários. O dano nunca passa da vida que restava e é repartido pela tropa que cada um levou.
function chefeAssalto(w:any,s:any,j:any,ms:number,todos:any[]){
  const c=chefeDe(w,j.alvo.id),solta=()=>{for(const x of todos)if(x.j!==j)x.j.end=Math.max(x.b.t,s.t)}
  if(!c||c.vida<=0||c.vai<=s.t){solta();cacaVolta(s,j,ms,false);report(s,j,'Rastro perdido · vigor devolvido');return}
  const m=chefeAlvo(c),f=cacaEspecie(c.e),total=[0,1,2,3].map(u=>todos.reduce((n,x)=>n+x.j.a[u],0)),junto=todos.length>1
  const l=cacaLuta(w,s,m,total,j.formation||0,j,junto?{grupos:todos.length,bonus:CACA.chefe.conjunto,kit:rallyKit(todos)}:{})
  const dano=Math.max(0,Math.min(c.vida,cacaHp(l.guarda)-cacaHp(l.r.enemy))),frente=Math.max(1,cacaHp(l.cheia)),sobra=junto?shareLosses(todos.map(x=>x.j.a),l.r.left):[l.r.left]
  const enviados=sum(total);let dado=0
  c.vida-=dano
  todos.forEach((x,i)=>{
    const quem=governors(w).indexOf(x.b),parte=i===todos.length-1?dano-dado:Math.floor(dano*sum(x.j.a)/Math.max(1,enviados));dado+=parte
    x.j.original=x.j.a.slice();x.j.loot=zero();x.j.alvo={...j.alvo}
    vigorCobra(x.b,x.j);cacaBaixas(x.b,x.j,sobra[i])
    x.j.guard=l.guarda.slice();x.j.battle={...l.r,bonus:l.bonus,wall:l.muro,rules:3,versao:RULES_VERSION};x.j.dano=parte;x.j.fase=l.fase
    c.dano[quem]=(c.dano[quem]||0)+parte;c.golpes[quem]=(c.golpes[quem]||0)+1
    // Recursos na hora, na medida do dano; troféus e itens saem da partilha final.
    let vaga=cargo(x.b,x.j)
    x.j.loot=cacaRecursos(c.n,f.vigor,CACA.chefe.recursos*parte*todos.length/frente*(1+estudo(x.b,'despojo'))).map(v=>{const n=Math.min(v,vaga);vaga-=n;return n})
    cacaConta(x.b,x.j,l.r.win,parte);addLordXP(x.b,Math.round((x.j.gasto||0)*CACA.xpSenhorPorVigor))
    if(x.j===j)cacaVolta(x.b,x.j,ms)
    else x.j.end=Math.max(x.b.t,s.t)+CACA.combateMs
    report(x.b,x.j,junto?'Assalto conjunto ao chefe':'Assalto ao chefe')
  })
  if(c.vida<=0)chefeEncerra(w,c,true,s.t)
}
// Partilha única: o encontro sai da lista no mesmo passo em que paga, então não há como receber duas vezes.
function chefeEncerra(w:any,c:any,venceu:boolean,t:number){
  const lista=w.cacadas,f=cacaEspecie(c.e)
  lista.chefes=lista.chefes.filter((x:any)=>x!==c)
  const rank=chefeRank(c)
  rank.forEach(([i,dano]:any,pos:number)=>{
    const b=governors(w)[i],frac=dano/c.total;if(!b||frac<CACA.chefe.danoMinimo)return
    const itens=chefePremio(c,frac,venceu),reg=cacaAbre(b)
    if(venceu){
      reg.abates[c.e]=(reg.abates[c.e]||0)+1;reg.melhor[c.e]=Math.max(reg.melhor[c.e]||0,c.n);bump(b,'cacadas',1)
      if(reg.primeiras[c.e]===undefined){reg.primeiras[c.e]=t;for(const [k,n] of Object.entries(CACA.primeira.encontro))itens[k]=(itens[k]||0)+(n as number);if(b.vip)vipPontos(b,'encontro',c.e,CACA_CHEFES.indexOf(c.e))}
    }
    if(b===w||b.human)postAdd(b,{id:'chefe-'+c.id,cat:'militar',de:'Sir Aldric',t:Math.max(b.t,t),importante:true,titulo:venceu?cacaNome(c.e)+' caiu':cacaNome(c.e)+' foi embora',
      texto:tratar(b,'Nossa parte foi '+(frac*100).toFixed(1).replace('.',',')+'% do dano, '+(pos+1)+'º lugar entre '+rank.length+(rank.length>1?' casas':' casa')+'. '+(venceu?'O vale dorme melhor hoje, {meu senhor|minha senhora}.':'Ele voltou ferido para a montanha. O que arrancamos dele é nosso.')),itens})
    else cacaItens(b,itens)
  })
  // Encontro que ninguém tocou não vira história (o da capital, sempre).
  if(!c.prov||rank.length)lista.historico.unshift({id:c.id,e:c.e,n:c.n,p:c.p,t,venceu,total:c.total,dano:c.dano,golpes:c.golpes,...(c.prov?{prov:c.prov}:{})});lista.historico.length=Math.min(lista.historico.length,CACA.chefe.historico)
  w.v++
}
const chefeRank=(c:any)=>Object.entries(c.dano).filter(([,n]:any)=>n>0).map(([i,n]:any)=>[+i,n]).sort((a,b)=>b[1]-a[1]||a[0]-b[0])
function chefePremio(c:any,frac:number,venceu:boolean){
  const r:Record<string,number>={},f=cacaEspecie(c.e)
  for(const x of CACA.chefe.faixas)if(frac>=x.de)for(const [k,n] of Object.entries(x.itens))r[k]=(r[k]||0)+(n as number)
  r[f.trofeu]=Math.max(1,Math.round(CACA.chefe.trofeus*f.assaltos/12*frac*(venceu?CACA.chefe.vitoria:1)))
  return r
}
// Ataque conjunto a chefe, pelo Salão de Guerra: mesma convocação, sem declarar guerra a ninguém.
function chefeConvoca(w:any,s:any,m:Alvo,a:number[],minutes:number,formation:number){
  const f=cacaEspecie(m.e),sec=marchSeconds(w,s,m.p,a),c=chefeDe(w,m.id)
  check(!cacaBloqueio(s,m),'REQUIREMENT');check(vigorLivre(s)>=f.vigor,'VIGOR')
  check(c&&s.t+minutes*60000+sec*1000<c.vai,'SEM_ALVO')
  vigorAcerta(s)
  const j=rallyJob(s,a,{p:m.p.slice(),end:s.t+minutes*60000,duration:1000*sec,rallyHost:true,formation,route:route(m.p,s.base),vigor:f.vigor,alvo:{id:m.id,e:m.e,n:m.n}})
  j.rally=j.id
  chamarAliados(w,s,null)
}
function chefeResolveConjunto(w:any,s:any,j:any){
  const ms=travelDuration(j);j.original=j.a.slice();j.loot=zero();j.wounds=zero();j.loss=zero()
  chefeAssalto(w,s,j,ms,[{b:s,j},...rallyMembers(w,s,j.rally)])
}

// ---------- contratos, semana, invasão e troca ----------
// Nível pedido no contrato de façanha: o de uma criatura adequada à força do começo do dia, sem passar muito do castelo.
const cacaDesafio=(d:any)=>Math.max(1,Math.min(d.c+4,d.f?cacaNivelDe(patamarForca(d.f)*LOCAL.dificuldade[1][0]):d.c-2))
function cacaContratos(s:any){
  if(s.levels[0]<CACA.castelo)return []
  const d=cacaDe(s).dia,v=CACA.contratos,h=mix(d.d,Math.floor(s.start/1000),governorSeed(s)),l=CACA_COMUNS.filter(e=>cacaEspecie(e).castelo<=d.c&&cacaEspecie(e).niveis[1]>=d.c-6),e=l[h%l.length],q=Math.max(2,Math.round(24/cacaEspecie(e).vigor)),nivel=cacaDesafio(d)
  const r=[{texto:'Gastar vigor em caçadas',meta:Math.round(v.vigor[0]+v.vigor[1]*d.c),atual:d.vigor},{texto:'Vencer: '+cacaNome(e),meta:q,atual:d.especies[e]||0,especie:e},{texto:'Vencer uma criatura de nível '+nivel+' ou mais',meta:1,atual:+(d.nivel>=nivel),nivel}]
  return r.map((x,i)=>({...x,i,atual:Math.min(x.meta,x.atual),premio:v.recompensas[i],pago:d.pagos.includes(i),pronto:x.atual>=x.meta&&!d.pagos.includes(i)}))
}
const governorSeed=(s:any)=>s.seat===undefined?-1>>>0:s.seat>>>0
const cacaTodos=(pagos:number[],premio:any)=>({i:3,premio,pago:pagos.includes(3),pronto:[0,1,2].every(i=>pagos.includes(i))&&!pagos.includes(3)})
function cacaSemana(s:any){
  if(s.levels[0]<CACA.castelo)return []
  const w=cacaDe(s).semana,v=CACA.semana,especies=Math.min(4,CACA_COMUNS.filter(e=>cacaEspecie(e).castelo<=w.c).length),chefe=w.c>=cacaEspecie('gigante').castelo
  const r=[{texto:'Gastar vigor em caçadas',meta:v.vigor,atual:w.vigor},{texto:'Vencer criaturas ou covis',meta:v.vitorias,atual:w.vitorias},
    chefe?{texto:'Ferir um chefe do reino',meta:1,atual:+(w.dano>0)}:{texto:'Vencer espécies diferentes',meta:especies,atual:Object.keys(w.especies).length}]
  return r.map((x,i)=>({...x,i,atual:Math.min(x.meta,x.atual),premio:v.recompensas[i],pago:w.pagos.includes(i),pronto:x.atual>=x.meta&&!w.pagos.includes(i)}))
}
function cacaInvasao(s:any){
  const w=cacaDe(s).semana
  return CACA.invasao.metas.map((meta,i)=>({i,meta,atual:Math.min(meta,w.covis),premio:CACA.invasao.recompensas[i],pago:w.invasao.includes(i),pronto:w.covis>=meta&&!w.invasao.includes(i)}))
}
const cacaLoja=(s:any)=>{const w=cacaDe(s).semana;return CACA.loja.map(x=>({...x,feitas:w.loja[x.id]||0,restam:Math.max(0,x.semana-(w.loja[x.id]||0)),falta:Object.entries(x.custo).filter(([k,n])=>itemCount(s,k)<(n as number)).map(([k])=>k)}))}
function cacaFechos(s:any){const c=cacaDe(s);return {dia:cacaTodos(c.dia.pagos,CACA.contratos.todos),semana:cacaTodos(c.semana.pagos,CACA.semana.todos)}}
const cacaProntas=(s:any)=>s.levels[0]<CACA.castelo?0:[...cacaContratos(s),...cacaSemana(s),...cacaInvasao(s)].filter(x=>x.pronto).length+[cacaFechos(s).dia,cacaFechos(s).semana].filter(x=>x.pronto).length
function cacaPaga(s:any,itens:any,marca:()=>void){
  for(const [id,n] of Object.entries(itens))check(itemCount(s,id)+(n as number)<=itemLimit,'ITEM_LIMIT')
  marca();for(const [id,n] of Object.entries(itens))modifyItem(s,id,n as number)
}
function cacaOrder(s:any,{op,i,id}:any){
  check(s.levels[0]>=CACA.castelo,'REQUIREMENT')
  const c=cacaAbre(s)
  const um=(lista:string,i:number)=>{
    const l=lista==='contrato'?cacaContratos(s):lista==='semana'?cacaSemana(s):cacaInvasao(s),x=i===3&&lista!=='invasao'?(cacaFechos(s) as any)[lista==='contrato'?'dia':'semana']:l[i]
    check(x&&x.pronto,'REQUIREMENT')
    cacaPaga(s,x.premio,()=>(lista==='contrato'?c.dia.pagos:lista==='semana'?c.semana.pagos:c.semana.invasao).push(i))
    if(lista==='semana'&&i===3&&s.vip)vipPontos(s,'cacada')
    if(lista==='invasao'&&i===CACA.invasao.metas.length-1&&s.vip)vipPontos(s,'evento')
  }
  if(op==='contrato'||op==='semana'||op==='invasao'){check(Number.isInteger(i)&&i>=0&&i<=3,'INVALID');um(op,i)}
  else if(op==='tudo'){
    let n=0
    for(const l of ['contrato','semana','invasao'])for(let i=0;i<4;i++){const x=i===3?l==='invasao'?null:(cacaFechos(s) as any)[l==='contrato'?'dia':'semana']:(l==='contrato'?cacaContratos(s):l==='semana'?cacaSemana(s):cacaInvasao(s))[i];if(x?.pronto){um(l,i);n++}}
    check(n>0,'EMPTY')
  }
  else if(op==='troca'){
    const x=cacaLoja(s).find(x=>x.id===id);check(x,'INVALID');check(x!.restam>0,'LIMIT');check(!x!.falta.length,'ITEM_EMPTY')
    check(itemCount(s,x!.id)+x!.n<=itemLimit,'ITEM_LIMIT')
    for(const [k,n] of Object.entries(x!.custo))modifyItem(s,k,-(n as number))
    modifyItem(s,x!.id,x!.n);c.semana.loja[x!.id]=(c.semana.loja[x!.id]||0)+1
  }
  else check(false,'INVALID')
}

// ---------- rivais ----------
// Os rivais usam o mesmo comando, o mesmo vigor e as mesmas batalhas. Caçam pouco e feriem chefes com moderação,
// para o encontro continuar de pé quando quem joga duas vezes por dia voltar.
function botChefe(w:any,b:any,i:number){
  const c=(w.cacadas?.chefes||[]).find((c:any)=>b.levels[0]>=cacaEspecie(c.e).castelo&&(c.golpes[i+1]||0)<CACA.chefe.rivalAssaltos&&vigorLivre(b)>=cacaEspecie(c.e).vigor&&b.t>c.nasce+3600000*(2+i)&&distance(c.p,b.base)<=CACA.raioBusca)
  if(!c||!b.levels[3]||recovering(b))return false
  const a=botMarchArmy(b,.8),formation=activeFormation(a,1);if(!sum(a))return false
  const e=cacaPrevia(w,b,chefeAlvo(c),a,formation);if(e.parte<.35||e.perdas>.6)return false
  act(b,'march',{p:c.p.slice(),a,action:'cacar',formation,alvo:c.id},w);return true
}
function botCaca(w:any,b:any,i:number){
  if(!b.levels[3]||b.levels[0]<CACA.castelo||vigorLivre(b)<40||mix(Math.floor(b.t/RULES.mundo.turnoMs),i)%4||recovering(b))return false
  const a=botMarchArmy(b,.6),postura=activeFormation(a,1)
  if(!sum(a))return false
  const l=monstrosPerto(w,b.base,12,b.t).filter(m=>!cacaEspecie(m.e).encontro&&!cacaBloqueio(b,m)&&m.n<=b.levels[0]).sort((x,y)=>y.n-x.n||distance(x.p,b.base)-distance(y.p,b.base)).slice(0,2)
  for(const m of l){const e=cacaPrevia(w,b,m,a,postura);if(!e.r.win||e.perdas>.2)continue
    act(b,'march',{p:m.p.slice(),a,action:'cacar',formation:postura,alvo:m.id},w);return true}
  return false
}

// ---------- textos e validação ----------
const cacaFicha=(e:string):any=>BESTIARIO.tipos.find((x:any)=>x.id===e)||BESTIARIO.acampamentos.find((x:any)=>x.id===e)
const cacaNome=(e:string)=>cacaFicha(e)?.nome||e
function validCacaJob(j:any){
  const nat=(n:any)=>Number.isSafeInteger(n)&&n>=0
  if(j.vigor!==undefined&&!(nat(j.vigor)&&j.vigor<=VIGOR.maximo&&j.alvo))return false
  if(j.alvo!==undefined&&!(j.alvo&&typeof j.alvo.id==='string'&&cacaEspecie(j.alvo.e)&&nat(j.alvo.n)&&j.alvo.n>=1&&j.alvo.n<=MAX_LEVEL))return false
  if(j.action==='cacar'&&!j.alvo)return false
  if([j.gasto,j.dano].some(n=>n!==undefined&&!nat(n)))return false
  return j.premio===undefined||!!j.premio&&typeof j.premio==='object'&&Object.entries(j.premio).every(([k,n])=>Object.hasOwn(itemsById,k)&&nat(n))
}
function validCaca(s:any){
  const c=s.caca,nat=(n:any)=>Number.isSafeInteger(n)&&n>=0,rec=(o:any,f=nat)=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.entries(o).every(([k,n])=>cacaEspecie(k)&&f(n)),marcas=(l:any,n:number)=>Array.isArray(l)&&l.length<=n&&new Set(l).size===l.length&&l.every((i:any)=>nat(i)&&i<n)
  if(c===undefined)return true
  if(!c||typeof c!=='object'||![c.abates,c.melhor,c.primeiras,c.dano].every(o=>rec(o))||!Array.isArray(c.hist)||c.hist.length>CACA.historico||!c.hist.every((h:any)=>h&&nat(h.t)&&cacaEspecie(h.e)&&nat(h.n)&&nat(h.b)))return false
  const d=c.dia,w=c.semana
  return !!d&&nat(d.d)&&d.d<=periodDay(s.t)&&[d.c,d.vigor,d.vitorias,d.nivel,d.achados,d.f??0].every(nat)&&rec(d.especies)&&marcas(d.pagos,4)&&
    !!w&&nat(w.w)&&w.w<=periodWeek(s.t)&&[w.c,w.vigor,w.vitorias,w.dano,w.covis].every(nat)&&rec(w.especies)&&marcas(w.pagos,4)&&marcas(w.invasao,3)&&
    !!w.loja&&Object.entries(w.loja).every(([k,n]:any)=>CACA.loja.some(x=>x.id===k&&nat(n)&&n<=x.semana))
}
function validCacadas(w:any){
  const c=w.cacadas,nat=(n:any)=>Number.isSafeInteger(n)&&n>=0,mapa=(o:any)=>!!o&&typeof o==='object'&&Object.entries(o).every(([k,n])=>+k>=0&&+k<RULES.reino.vagas&&nat(n))
  if(c===undefined)return true
  if(!c||typeof c!=='object')return false
  if(c.vagas!==undefined&&!(c.vagas&&Object.entries(c.vagas).every(([k,r]:any)=>/^\d+\.\d+\.[0-3]$/.test(k)&&r&&nat(r.e)&&nat(r.g)&&nat(r.ate)&&(r.v===undefined||isWholeList(r.v,4)))))return false
  if(c.retratos!==undefined&&!(Array.isArray(c.retratos)&&c.retratos.length<=Math.ceil(CACA.cicloMs/LOCAL.retratoMs)+3&&c.retratos.every((r:any,i:number)=>r&&nat(r.t)&&(!i||r.t>c.retratos[i-1].t)&&Array.isArray(r.l)&&r.l.length<=RULES.reino.vagas&&
    r.l.every((x:any)=>isWholeList(x,6)&&x[2]>=1&&x[2]<=LOCAL.patamarMaximo))))return false
  if(c.marca!==undefined&&!(c.marca&&Object.entries(c.marca).every(([k,n])=>CACA_CHEFES.includes(k)&&Number.isSafeInteger(n)&&(n as number)>=-1)))return false
  return (c.chefes===undefined||Array.isArray(c.chefes)&&new Set(c.chefes.map((x:any)=>x?.id)).size===c.chefes.length&&c.chefes.every((x:any)=>x&&CACA_CHEFES.includes(x.e)&&nat(x.n)&&x.n>=1&&x.n<=MAX_LEVEL&&point(x.p)&&(x.prov===undefined||nat(x.prov)&&x.prov>0&&x.prov<PROVINCIAS.length)&&nat(x.nasce)&&nat(x.vai)&&nat(x.total)&&nat(x.vida)&&x.vida<=x.total&&mapa(x.dano)&&mapa(x.golpes)&&sum(Object.values(x.dano) as number[])===x.total-x.vida))&&
    (c.historico===undefined||Array.isArray(c.historico)&&c.historico.length<=CACA.chefe.historico&&c.historico.every((x:any)=>x&&cacaEspecie(x.e)&&nat(x.t)&&nat(x.total)&&mapa(x.dano)))
}
// Registro ilegível: conserta sem devolver nada que já pudesse ter sido recebido hoje ou nesta semana.
function cacaRepara(s:any,bk:any,note:(k:string)=>void){
  let ok=false;try{ok=validVigor(s)}catch{}
  if(!ok){s.vigor={n:Math.max(0,Math.min(VIGOR.teto,whole(s.vigor?.n))),t:s.t};if(vigorReserva(s)>s.vigor.n)for(const j of s.jobs)delete j.vigor;note('vigor')}
  ok=false;try{ok=validCaca(s)}catch{}
  if(!ok){
    const velho={t:s.t,levels:s.levels,caca:bk?.caca};let bom=false;try{bom=!!bk?.caca&&validCaca(velho)}catch{}
    s.caca=bom?structuredClone(bk.caca):{...cacaVazio(s),primeiras:Object.fromEntries(CACA_IDS.map(e=>[e,0]))}
    s.caca.dia={...cacaDiaNovo(s),pagos:[0,1,2,3],achados:CACA.achadosPorDia};s.caca.semana={...cacaSemanaNova(s),pagos:[0,1,2,3],invasao:[0,1,2],loja:Object.fromEntries(CACA.loja.map(x=>[x.id,x.semana]))}
    note('caçadas')
  }
}
