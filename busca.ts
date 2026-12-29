// Central de busca do reino. Só lê: nada aqui envia tropa nem muda a partida, e só aparece o que o mapa já mostra a todos.
// Pontos fixos (recursos, acampamentos e fortes) vêm de um índice por células de 12×12 montado sob demanda; criaturas vêm do mesmo
// cálculo por célula que o mapa usa. A busca anda em anéis a partir da cidade e para quando os próximos anéis já não podem ganhar.
const BUSCA_CELULA=RULES.cacadas.celula
type Achado={cat:string,p:number[],n:number,d:number,nome:string,id?:string,e?:string,k?:number,estoque?:number,ocupado?:any,livre:boolean,motivo:string,seg:number,dificuldade?:number,poder?:number,nota?:number,melhor?:boolean,alvo?:any,marco?:any,cidade?:any}
const BUSCA_CATEGORIAS=[
  {id:'monstros',nome:'Monstros',arte:'busca_monstros'},{id:'chefes',nome:'Chefes',arte:'busca_chefes'},{id:'covis',nome:'Covis',arte:'busca_covis'},
  {id:'acampamentos',nome:'Acampamentos',arte:'busca_acampamentos'},{id:'fortes',nome:'Fortes',arte:'busca_fortes'},
  {id:'madeira',nome:'Madeira',arte:'hud_wood',k:0},{id:'comida',nome:'Comida',arte:'hud_food',k:1},{id:'pedra',nome:'Pedra',arte:'hud_stone',k:2},{id:'ferro',nome:'Ferro',arte:'hud_iron',k:3},
  {id:'castelos',nome:'Castelos',arte:'busca_reinos'},{id:'marcos',nome:'Marcos',arte:'busca_marcos'},
]
// Grupos da tela: cinco portas, cada uma com as suas categorias. Toda categoria está em exatamente um grupo.
const BUSCA_GRUPOS=[
  {id:'criaturas',nome:'Criaturas',arte:'busca_monstros',cats:['monstros','covis','chefes']},
  {id:'postos',nome:'Postos',arte:'busca_acampamentos',cats:['acampamentos','fortes']},
  {id:'recursos',nome:'Recursos',arte:'busca_recursos',cats:['madeira','comida','pedra','ferro']},
  {id:'reinos',nome:'Reinos',arte:'busca_reinos',cats:['castelos']},
  {id:'marcos',nome:'Marcos',arte:'busca_marcos',cats:['marcos']},
]
const buscaGrupo=(c:string)=>BUSCA_GRUPOS.find(g=>g.cats.includes(c))!
// Dito para o alvo, não para a caçada. As faixas são as mesmas de CACA_DIFICULDADE.
const BUSCA_PERIGO=['Fácil','Equilibrado','Difícil','Perigo extremo','Fora de alcance']
const buscaCat=(id:string)=>BUSCA_CATEGORIAS.find(c=>c.id===id)
// O terreno não muda durante a partida: cada célula é lida uma vez.
const buscaIndice=new Map<number,{p:number[],k:number,l:number}[]>()
function pontosDaCelula(cx:number,cy:number){
  const chave=cx*1000+cy;let l=buscaIndice.get(chave);if(l)return l
  l=[];for(let x=cx*BUSCA_CELULA;x<Math.min(size,(cx+1)*BUSCA_CELULA);x++)for(let y=cy*BUSCA_CELULA;y<Math.min(size,(cy+1)*BUSCA_CELULA);y++){const t=tile([x,y]);if(t.k>=0&&t.k<=5)l.push({p:[x,y],k:t.k,l:t.l})}
  buscaIndice.set(chave,l);return l
}
function pontosEntre(x0:number,y0:number,x1:number,y1:number){
  const c=BUSCA_CELULA,lim=Math.ceil(size/c)-1,out:{p:number[],k:number,l:number}[]=[]
  for(let cx=Math.max(0,Math.floor(x0/c));cx<=Math.min(lim,Math.floor(x1/c));cx++)for(let cy=Math.max(0,Math.floor(y0/c));cy<=Math.min(lim,Math.floor(y1/c));cy++)
    for(const q of pontosDaCelula(cx,cy))if(q.p[0]>=x0&&q.p[0]<=x1&&q.p[1]>=y0&&q.p[1]<=y1)out.push(q)
  return out
}
const BUSCA_PADRAO={categoria:'monstros',especie:'',de:1,ate:MAX_LEVEL,dificuldade:-1,provincia:-1,raio:0,livres:true,recomendado:false,ordem:'proximidade',limite:12,nome:''}
const BUSCA_ORDENS=[['proximidade','Mais perto'],['nivel','Maior nível'],['dificuldade','Mais fácil'],['recomendacao','Recomendação']]
// Quem está com o filtro inválido (partida antiga, versão nova) volta ao padrão em vez de quebrar a tela.
function buscaFiltro(f:any={}){
  const b:any={...BUSCA_PADRAO},num=(v:any,a:number,z:number,d:number)=>Number.isFinite(+v)&&v!==null&&v!==''?Math.max(a,Math.min(z,Math.floor(+v))):d
  if(!f||typeof f!=='object')return b
  if(buscaCat(f.categoria))b.categoria=f.categoria
  if(cacaEspecie(f.especie||''))b.especie=f.especie
  b.de=num(f.de,1,MAX_LEVEL,1);b.ate=Math.max(b.de,num(f.ate,1,MAX_LEVEL,MAX_LEVEL));b.dificuldade=num(f.dificuldade,-1,3,-1);b.provincia=num(f.provincia,-1,PROVINCIAS.length-1,-1);b.raio=num(f.raio,0,size,0);b.limite=num(f.limite,1,60,12)
  b.livres=f.livres!==false;b.recomendado=f.recomendado===true;if(BUSCA_ORDENS.some(o=>o[0]===f.ordem))b.ordem=f.ordem
  if(typeof f.nome==='string')b.nome=[...f.nome].slice(0,24).join('')
  return b
}
const buscaSimples=(t:any)=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
// Risco de um acampamento ou forte com a melhor tropa que cabe na marcha: a mesma luta do envio, com as mesmas faixas das caçadas.
function buscaTropa(s:any){const teto=Math.min(sum(s.army),marchSize(s)),t=sum(s.army);return t?s.army.map((v:number)=>Math.min(v,Math.floor(teto*v/t))):zero()}
const postoLuta=(w:any,s:any,p:number[],k:number,a:number[])=>fight(a,k===5?fortGuard(w,p):guard(p),attackSkill(s),k===5?5:0,0,activeFormation(a,s.strategy?.formation||0),0,combatKit(s))
const postoRecomendado=(w:any,s:any,p:number[],k:number)=>forcaPedida(s,a=>{const r=postoLuta(w,s,p,k,a);return {win:r.win,perdas:1-sum(r.left)/Math.max(1,sum(a))}})
function buscaRisco(w:any,s:any,p:number[],k:number,a:number[]){
  if(!sum(a))return 4
  const r=postoLuta(w,s,p,k,a),perdas=1-sum(r.left)/sum(a)
  return !r.win?3:perdas<=.08?0:perdas<=.2?1:2
}
const BUSCA_FATOR=[.8,1,.55,0,0]   // fácil rende menos do que o exército pode; difícil custa gente
function buscaReino(w:any,s:any,filtro:any={}){
  const f=buscaFiltro(filtro),cat:any=buscaCat(f.categoria),a=buscaTropa(s),passo=sum(a)?a:[1,0,0,0],l:Achado[]=[],ruins=new Set<string>()
  const raioMax=f.raio||(f.ordem==='proximidade'?size*2:60),carga=cargo(s,{a})
  const naProvincia=(p:number[])=>f.provincia<0||provinciaDe(p)===f.provincia,noNivel=(n:number)=>n>=f.de&&n<=f.ate
  const poe=(x:any)=>{x.d=distance(x.p,s.base);if(x.d<=raioMax&&naProvincia(x.p)&&(!f.livres||x.livre))l.push(x)}
  const criatura=(m:Alvo)=>{
    const e=cacaEspecie(m.e),b=cacaBloqueio(s,m),grupo=e.encontro?'chefes':e.covil?'covis':'monstros'
    if(grupo!==f.categoria||f.especie&&m.e!==f.especie||!noNivel(m.n))return
    poe({cat:f.categoria,id:m.id,e:m.e,n:m.n,p:m.p,nome:cacaNome(m.e),alvo:m,livre:!b,motivo:b==='CASTELO'?'Exige castelo '+e.castelo:b?'Nível alto demais para o seu castelo':''})
  }
  const fixo=(q:{p:number[],k:number,l:number})=>{
    if(cat.k!==undefined){
      if(q.k!==cat.k||!noNivel(q.l))return
      const o=pontoOcupado(w,q.p),estoque=nodeStock(w,q.p,s.t),meu=o&&o.b===s
      poe({cat:f.categoria,k:q.k,n:q.l,p:q.p,nome:tile(q.p).name,estoque,ocupado:o?{nome:meu?'você':lordOf(o.b),aliado:!meu&&allied(s,o.b),meu}:null,livre:!o&&estoque>0,motivo:o?(meu?'Sua tropa está aqui':'Ocupado por '+lordOf(o.b)):estoque>0?'':'Esgotado, em recuperação'})
    }else{
      if(q.k!==(f.categoria==='fortes'?5:4)||!noNivel(q.l))return
      const ate=w.used?.[String(q.p)]||0,dono=q.k===5?owner(w,q.p):null,meu=dono===s,protegido=q.k===5&&protectedFort(w,s,q.p)
      poe({cat:f.categoria,k:q.k,n:q.l,p:q.p,nome:tile(q.p).name,livre:ate<=s.t&&!protegido&&!meu,motivo:meu?'Já é seu':protegido?'Protegido no momento':ate>s.t?'Volta em '+Math.ceil((ate-s.t)/60000)+' min':''})
    }
  }
  // Anéis de células: anel n fica a pelo menos (n-1)×12 casas da cidade.
  if(['monstros','covis','acampamentos','fortes'].includes(f.categoria)||cat.k!==undefined){
    const c=BUSCA_CELULA,lim=Math.ceil(size/c)-1,x0=Math.floor(s.base[0]/c),y0=Math.floor(s.base[1]/c),bicho=['monstros','covis'].includes(f.categoria)
    const custoso=f.dificuldade>=0||f.recomendado,quer=custoso?f.limite*4:f.limite
    for(let n=0;n<=lim&&(n-1)*c<=raioMax;n++){
      if(f.ordem==='proximidade'&&l.length>=quer){const corte=l.map(x=>x.d).sort((p,q)=>p-q)[quer-1];if(corte<=(n-1)*c)break}
      for(let cx=x0-n;cx<=x0+n;cx++)for(let cy=y0-n;cy<=y0+n;cy++){
        if(cx<0||cy<0||cx>lim||cy>lim||Math.max(Math.abs(cx-x0),Math.abs(cy-y0))!==n)continue
        if(bicho)for(let v=0;v<=CACA.vagas;v++){const m=cacaVaga(w,cx,cy,v,s.t);if(m)criatura(m)}
        else for(const q of pontosDaCelula(cx,cy))fixo(q)
      }
    }
  }else if(f.categoria==='chefes')for(const c of w.cacadas?.chefes||[]){if(c.vida>0&&s.t<c.vai)criatura(chefeAlvo(c))}
  else if(f.categoria==='castelos'){
    const pede=buscaSimples(f.nome)
    for(const b of governors(w))if(b!==s&&noMapa(b)&&noNivel(b.levels[0])&&(!pede||buscaSimples(lordOf(b)+' '+(b.cityName||'')).includes(pede)))poe({cat:'castelos',n:b.levels[0],p:b.base.slice(),nome:b.cityName||lordOf(b),cidade:{senhor:lordOf(b),aliado:allied(s,b),clan:b.region?.clan},livre:true,motivo:allied(s,b)?'Aliado':safeUntil(b)>s.t?'Sob proteção':newcomer(b,s.t)?'Reino iniciante':''})
  }else for(const m of [...MARCOS,{nome:'Capital Imperial',p:capital,provincia:9,sede:true,arte:'marco_9'}])poe({cat:'marcos',n:0,p:m.p,nome:m.nome,marco:m,livre:true,motivo:''})
  const perto=(x:Achado,y:Achado)=>x.d-y.d||x.p[0]-y.p[0]||x.p[1]-y.p[1]
  l.sort(perto)
  const total=l.length
  let r=l
  // Dificuldade e recomendação custam uma luta simulada cada: só os mais próximos são avaliados.
  const avalia=(x:Achado)=>{
    x.seg=marchSeconds(w,s,x.p,passo)
    if(x.alvo){const e=x.livre?cacaEscala(w,s,x.alvo):null;x.dificuldade=e?e.dificuldade:x.livre?3:4;x.poder=Math.round(cacaForca(x.n)*cacaEspecie(x.e!).vulto*10);x.nota=x.livre?BUSCA_FATOR[x.dificuldade!]*sum(cacaPremio(s,x.alvo).recursos)/(2*x.seg+CACA.combateMs/1000):0}
    else if(x.k!==undefined&&x.k<4){const q=Math.min(carga,x.estoque||0),c=coletaSegundos(w,s,x.p,passo,q);x.nota=x.livre?q/(2*x.seg+c+1):0}
    else if(x.k!==undefined){x.dificuldade=x.livre?buscaRisco(w,s,x.p,x.k,a):4;x.nota=x.livre?BUSCA_FATOR[x.dificuldade]*x.n/(2*x.seg+1):0}
    return x
  }
  const pesa=f.dificuldade>=0||f.recomendado||f.ordem==='dificuldade'||f.ordem==='recomendacao'
  if(f.ordem==='nivel')r=l.slice().sort((x,y)=>y.n-x.n||perto(x,y))
  if(pesa){
    r=r.slice(0,60).map(avalia)
    if(f.dificuldade>=0)r=r.filter(x=>x.dificuldade===f.dificuldade)
    if(f.recomendado)r=r.filter(x=>(x.nota||0)>0&&(x.dificuldade===undefined||x.dificuldade<=1))
    if(f.ordem==='dificuldade')r.sort((x,y)=>(x.dificuldade??0)-(y.dificuldade??0)||perto(x,y))
    if(f.ordem==='recomendacao')r.sort((x,y)=>(y.nota||0)-(x.nota||0)||perto(x,y))
  }
  r=r.slice(0,f.limite)
  if(!pesa)r.forEach(avalia)
  // O melhor da lista para a tropa de agora: vence com folga e rende mais por tempo de estrada.
  const melhor=r.reduce((m:any,x)=>x.livre&&(x.nota||0)>0&&(x.dificuldade===undefined||x.dificuldade<=1)&&(!m||x.nota!>m.nota)?x:m,null)
  if(melhor)melhor.melhor=true
  return {filtro:f,total,lista:r}
}
// O alvo escolhido ainda está lá? Criatura muda de lugar, ponto esgota ou é ocupado.
function buscaVale(w:any,s:any,x:any){
  if(x.alvo){const m=monstroEm(w,x.p,s.t);return !!m&&m.id===x.id}
  if(x.cat==='castelos')return !!town(w,x.p)
  if(x.k!==undefined&&x.k<4)return nodeStock(w,x.p,s.t)>0&&!pontoOcupado(w,x.p)
  if(x.k!==undefined)return !(w.used?.[String(x.p)]>s.t)
  return true
}
// Um substituto do mesmo tipo, com o nível mais parecido, entre os mais próximos.
function buscaParecido(w:any,s:any,x:any){
  const l=buscaReino(w,s,{categoria:x.cat,especie:x.e||'',limite:24}).lista.filter(y=>!same(y.p,x.p)).sort((a,b)=>Math.abs(a.n-x.n)-Math.abs(b.n-x.n)||a.d-b.d)
  return l[0]||null
}
