// Arte das caçadas: poses de cada inimigo e a cena do combate no mapa. Só apresentação: nada aqui altera o resultado da batalha.
// Por pose: [largura em relação ao repouso, centro dos pés na imagem]. Gerado por ferramentas/arte-cacadas.py.
const INIMIGO_POSES=/*POSES*/{"orc_batedor":[[1.0,0.454],[1.1,0.456],[1.12,0.532]],"orc_guerreiro":[[1.0,0.574],[1.02,0.479],[1.419,0.616]],"orc_arqueiro":[[1.0,0.632],[0.98,0.535],[1.179,0.575]],"orc_ogro":[[1.0,0.603],[1.08,0.449],[1.339,0.499]],"orc_chefe":[[1.0,0.437],[1.0,0.489],[1.419,0.544]],"fera_lobo":[[1.0,0.513],[1.1,0.479],[1.259,0.114]],"gigante":[[1.0,0.49],[1.08,0.493],[1.239,0.582]],"rei_orc":[[1.0,0.514],[1.199,0.482],[1.299,0.615]]}/*FIM*/
const INIMIGO_LARGURA={lobo:74,batedor:60,guerreiro:70,arqueiro:64,ogro:98,chefe:80,posto:126,toca:118,acampamento:146,fortaleza:166,gigante:196,rei:160}
const COVIL_FUNDO={gigante:['covil_pico',262],rei:['covil_trono',250]}
// Quem está lutando agora (à vista de todos): sai da pintura parada e passa para a camada viva até o fim da luta.
let cacaAgora=()=>s.t+Math.max(0,time-confirmedAt)
let cacaLutando=(j,t=cacaAgora())=>!!j.alvo&&!!j.battle&&(j.kind==='back'?t<j.start&&t>=j.start-CACA.combateMs:j.kind==='hold'&&t<j.end&&t>=j.end-CACA.combateMs)
const cacaLutas=(t=s.t)=>[s,...s.bots].flatMap(b=>b.jobs.filter(j=>j.kind==='back'&&cacaLutando(j,t)).map(j=>[b,j]))
// Só muda quando o que está pintado precisa mudar: criatura vencida, ferida, trocada de turno ou em combate.
function cacaAssina(){
  if(typeof CACA==='undefined')return ''
  const c=s.cacadas||{}
  return (cacaViva()?'v':'p')+Math.floor(s.t/300000)+'~'+Object.entries(c.vagas||{}).map(([k,r])=>k+':'+r.g+(r.ate>s.t?'x':'')+(r.v?'f'+r.v.join('.'):'')).join(',')+'~'+(c.chefes||[]).map(x=>x.id+':'+Math.ceil(x.vida/x.total*20)).join(',')+'~'+cacaLutas().map(([,j])=>j.alvo.id).join(',')
}
// Criaturas na área que está sendo pintada. Guarda a lista para a camada viva dar respiração às que estão paradas.
let cacaPintadas=[]
function cacaParaPintar(x0,y0,x1,y1){
  cacaPintadas=[]
  if(typeof CACA==='undefined')return []
  const luta=new Set(cacaLutas().map(([,j])=>j.alvo.id))
  return monstrosEntre(s,x0,y0,x1,y1,s.t).filter(m=>!luta.has(m.id))
}
const cacaArte=(e,pose=0)=>{const a=cacaEspecie(e).arte;return pose&&INIMIGO_POSES[a]?a+'_'+pose:a}
// Desenha uma pose com os pés sempre no mesmo ponto; vira=true olha para a direita.
function cacaPose(e,pose,x,y,w,vira=false,alto=1){
  const [larg,pe]=INIMIGO_POSES[cacaEspecie(e).arte]?.[pose]||[1,.5],l=w*larg
  return stamp(cacaArte(e,pose),x+(vira?-1:1)*(.5-pe)*l,y,l,vira,alto)
}
// Tamanho pelo nível, suave entre os marcos. Só o corpo cresce: coordenada, toque e chão são os mesmos. Chefes e covis têm porte próprio.
const PORTE_NIVEL=[[1,1],[5,1],[10,1.06],[20,1.15],[30,1.25],[40,1.35]]
function porteNivel(n){let k=1;while(k<PORTE_NIVEL.length-1&&n>PORTE_NIVEL[k][0])k++;const [a,x]=PORTE_NIVEL[k-1],[b,y]=PORTE_NIVEL[k];return x+(y-x)*Math.max(0,Math.min(1,(n-a)/(b-a)))}
const criaturaLargura=(e,n)=>INIMIGO_LARGURA[e]*(COVIL_ARTE[e]?1:porteNivel(n||1))
const cacaPe=m=>{const [x,y]=project(m.p);return [x,y+17]}
// Com efeitos ligados, a pintura do mapa guarda só o chão e o covil: quem respira fica na camada viva.
const cacaViva=()=>animaNivel()>0&&!!animaDados.criaturas.fera_lobo
const ACAMPA_ARTE={acampamento:'tenda',map_bandit:'bandoleiros',fortaleza_inimiga:'baluarte'}
const COVIL_ARTE={posto:'posto',toca:'toca',acampamento:'acampamento',fortaleza:'fortaleza',gigante:'pico',rei:'trono'}
function cacaPinta(m,x,y){
  const w=criaturaLargura(m.e,m.n),f=cacaEspecie(m.e),fundo=COVIL_FUNDO[m.e],vira=!f.covil&&!f.encontro&&(terrainHash(...m.p)&1)===1,viva=cacaViva(),lar=COVIL_ARTE[m.e]
  let h=0
  if(fundo)stamp(viva?'covilv_'+lar:fundo[0],x+w*.3,y-26,fundo[1])
  if(viva&&f.covil){ground(x,y,w);h=stamp('covilv_'+lar,x,y,w)}
  else if(!viva){ground(x,y,w*(f.covil?1:.86));h=cacaPose(m.e,0,x,y,w,vira);if(z>=.2)cacaPlaca(m,x,y,h)}
  else h=w*(animaDados.criaturas[f.arte]?.corpo[1]||1)/(animaDados.criaturas[f.arte]?.corpo[0]||1)
  if(viva)cacaPintadas.push({m,x,y,w,vira,h,arte:f.arte,covil:f.covil?lar:null,chefe:!!f.encontro,cx:fundo?x+w*.3:x,cy:fundo?y-26:y,cw:fundo?fundo[1]:w,lar,sem:terrainHash(...m.p)%9973+m.n})
  hitSprites.push([...screen(x,y+6),w*1.12*z,(h+10)*z,'',()=>cacaAlvoUI(m.p),(a,b)=>{const [u,v]=screen(x,y+8);return Math.abs(a-u)<=Math.max(18,w*.56*z)&&b<=v&&b>=v-Math.max(34,(h+12)*z)}])
  return h
}
// Acampamento ou forte comum: mesma camada, com guarda menor. Devolve a altura.
function acampamentoPinta(id,x,y,w,p){
  const lar=ACAMPA_ARTE[id];if(!cacaViva()||z<.24||!lar||!animaDados.covis[lar])return place(id,x,y,w)
  ground(x,y,w);const h=stamp('covilv_'+lar,x,y,w);cacaPintadas.push({acampa:true,x,y,w,h,cx:x,cy:y,cw:w,lar,id,p,sem:terrainHash(...p)%9973});return h
}
// Lugar vencido: restos queimados até o covil se reerguer. Vem do registro de vagas que o motor já guarda.
function covisVencidos(x0,y0,x1,y1){
  const l=[],v=s.cacadas?.vagas||{}
  for(const chave in v){
    const r=v[chave];if(!(r.ate>s.t)||!(r.g>0))continue
    // Mesma conta do motor: a espécie depende de quando a criatura nasceu (começo do ciclo, ou a reabertura da vaga).
    const [cx,cy,vaga]=chave.split('.').map(Number),nasce=r.g>1?r.ate-CACA.renasceMs:vaga===CACA.vagas?invasaoInfo(s.t).inicio+(r.e%100)*CACA.invasao.cicloMs:r.e*CACA.cicloMs-cacaDesloc(cx,cy),b=cacaNasce(s,cx,cy,vaga,r.e,r.g-1,nasce);if(!b||!COVIL_ARTE[b.e]||b.p[0]<x0||b.p[0]>x1||b.p[1]<y0||b.p[1]>y1)continue
    l.push({p:b.p,e:b.e,n:b.n,ate:r.ate,falta:(r.ate-s.t)/CACA.renasceMs})
  }
  return l
}
function covilVencidoPinta(c,x,y){
  const w=INIMIGO_LARGURA[c.e],lar=COVIL_ARTE[c.e];ground(x,y,w*.9);const h=stamp('covilr_'+lar,x,y,w)
  if(cacaViva())cacaPintadas.push({resto:true,x,y,w,h,falta:c.falta,sem:terrainHash(...c.p)%9973,cx:x,cy:y,cw:w,lar,e:c.e})
  hitSprites.push([...screen(x,y+6),w*z,(h+10)*z,'',()=>toast(cacaNome(c.e)+' destruído. O lugar se reergue em '+clock(c.ate-s.t)+'.')])
}

// ---------- vida dos covis ----------
// Fogos, fumaça e ronda de cada covil, em décimos da pintura: [x, y, tamanho].
const COVIL_VIDA={
  posto:{fogo:[[5.3,7.65,.30]],brasa:[[6.1,6.3,26]],fumaca:[[5.35,.9,.55]],ronda:[['orc_guerreiro',-.50,16,34],['orc_batedor',.56,20,30]]},
  toca:{brasa:[],olhos:[[5.0,5.9],[6.1,6.2]],ronda:[['fera_lobo',-.46,18,44],['fera_lobo',.44,24,38]]},
  acampamento:{brasa:[[5.3,4.4,24]],fumaca:[[5.4,1.6,.5]],fogo:[[3.72,8.86,.20]],ronda:[['orc_guerreiro',-.54,12,34],['orc_arqueiro',.50,24,34],['orc_batedor',.12,32,40]]},
  fortaleza:{chama:[[3.42,6.5,.20],[6.86,6.37,.20]],fumaca:[[6.0,1.3,.7],[2.0,3.0,.45]],ronda:[['orc_guerreiro',-.34,26,46],['orc_arqueiro',.42,24,34],['orc_ogro',.06,40,40]]},
  pico:{runas:[[5.05,1.6],[3.7,1.9],[6.85,1.7],[3.45,4.6],[6.4,4.7],[5.05,4.0]],nevoa:[[1.2,7.4],[8.4,7.0],[6.0,8.6]]},
  tenda:{fogo:[[5.4,7.7,.20]],brasa:[[5.6,5.6,20]],fumaca:[[5.35,2.2,.36]],ronda:[['orc_guerreiro',-.56,10,26]]},
  bandoleiros:{fogo:[[5.35,7.2,.22]],fumaca:[[5.35,5.6,.36]],ronda:[['orc_batedor',.50,12,28]]},
  baluarte:{chama:[[5.72,8.15,.24],[7.42,7.6,.24]],fumaca:[[2.0,5.0,.4]],ronda:[['orc_guerreiro',-.42,14,34],['orc_arqueiro',.46,14,26]]},
  trono:{fogo:[[2.55,8.5,.20],[8.45,7.6,.20]],brasa:[[5.0,7.9,54],[5.9,3.6,30],[4.2,4.0,20]],fumaca:[[5.5,.6,1.1],[3.0,2.6,.6]],escura:1}
}
function covilRemendos(c,t){
  const d=animaDados.covis[c.lar],b=d&&animaFolha('covilp_'+c.lar);if(!b)return false
  const k=c.cw/d.w,q=Math.floor(t/125+c.sem)%d.quadros,x0=c.cx-c.cw/2,y0=c.cy-d.h*k
  for(const [x,y,w,h,u] of d.caixas)g.drawImage(b,u,q*d.alto,w,h,x0+x*k,y0+y*k,w*k,h*k)
  return true
}
function covilVida(c,t,vista){
  const v=COVIL_VIDA[c.lar],d=animaDados.covis[c.lar];if(!v||!d)return
  if(!covilRemendos(c,t))stamp(c.id||'covil_'+c.lar,c.cx,c.cy,c.cw)
  const h=d.h*c.cw/d.w,px=q=>c.cx+(q/10-.5)*c.cw,py=q=>c.cy-h+q/10*h,k=c.cw/126,s_=c.sem%17
  if(z<.24)return
  for(const [x,y,r] of v.brasa||[])if(vista.fx-->0)fxLuz(px(x),py(y),r*k,'255,122,40',.62*fxTreme(t,s_+x))
  for(const [x,y,e] of v.fogo||[])if(vista.fx-->0){fxLuz(px(x),py(y),62*k,'255,148,58',.46*fxTreme(t,s_));fxPinta('fogo',t+s_*311+x*170,px(x),py(y),e*k)}
  for(const [x,y,e] of v.chama||[])if(vista.fx-->0){fxLuz(px(x),py(y)-6,38*k,'255,160,70',.5*fxTreme(t,s_+x));fxPinta('chama',t+x*431,px(x),py(y),e*k)}
  for(const [x,y,e] of v.fumaca||[])if(vista.fx-->0)fxFumaca(t,s_+x,px(x),py(y),e*k,v.escura?1:0,v.escura?.85:.7,5)
  for(const [x,y] of v.olhos||[]){const a=Math.sin(t/1700+x*3+s_);if(a>-.2&&(t/140+s_*3|0)%23){oval('rgba(255,206,84,.9)',px(x)-2.1*k,py(y),1.1*k,1.3*k);oval('rgba(255,206,84,.9)',px(x)+2.1*k,py(y),1.1*k,1.3*k)}}
  for(const [x,y] of v.runas||[])fxLuz(px(x),py(y),24*k,'255,206,98',.34+.30*Math.sin(t/900+x*2))
  for(const [x,y] of v.nevoa||[])if(vista.fx-->0){const u=(t/9000+x*.13)%1,a=g.globalAlpha;g.globalAlpha=a*.42*Math.sin(u*Math.PI);g.drawImage(tufo((x|0)&3),px(x)-40*k+u*50*k,py(y)-26*k,96*k,46*k);g.globalAlpha=a}
}
// Sentinelas e feras que circulam pelo covil. A ameaça à vista tira todos da rotina.
function covilRonda(c,t,alerta,vista){
  const v=COVIL_VIDA[c.lar]?.ronda;if(!v||z<.3)return
  const n=ANIMA_NIVEIS[animaNivel()].bando>1?v.length:1
  v.slice(0,n).forEach(([arte,x,y,alc],i)=>{
    // Vaga tomada por outro objeto do mapa: esse guarda não sai para a ronda.
    const folga=c.ronda?c.ronda[i]:alc*c.cw/126;if(folga===null||vista.n--<=0)return
    const w=c.cw*(arte==='orc_ogro'?.40:arte==='fera_lobo'?.36:c.acampa?.34:.29),cena=alerta?{nome:'especial',quadro:animaQuadro(animaDados.criaturas[arte].anima.especial,t*1.25+i*300),idade:999,vira:alerta>0,dx:0,dy:0}:bichoVida(c.sem+i*61,arte,t,w,folga)
    const X=c.cx+x*c.cw+cena.dx,Y=c.cy+y*c.cw/126+cena.dy;mapaAtras(X,Y,w*1.7,w*1.5,()=>{tropaSombra(X,Y,w*.62);bichoCena(arte,cena,X,Y,w)})
  })
}
// Quem anda em bando: companheiros menores em volta do principal.
const BANDO={lobo:[[-.72,-12,.80],[.66,14,.72]],batedor:[[1.12,-16,.86]],guerreiro:[[-1.12,-20,.86]],arqueiro:[[1.12,-18,.86]],chefe:[[-1.10,-12,.74,'orc_guerreiro'],[1.08,10,.72,'orc_guerreiro']]}
const cacaAlertas=new Map()
// Marchas a caminho de uma criatura: quanto mais perto, mais ela percebe. Devolve de que lado vem a tropa.
function cacaVigia(){
  cacaAlertas.clear()
  for(const b of [s,...s.bots])for(const j of b.jobs)if(j.alvo&&j.kind!=='back'&&j.kind!=='hold'&&j.p&&j.end-s.t<14000&&s.t>=j.start)cacaAlertas.set(j.alvo.id,project(b.base)[0]<project(j.p)[0]?-1:1)
}
function criaturasVivas(t,lista,vista){
  if(!lista?.length)return
  const [cx,cy]=cams[1],rx=W/2/z+110,ry=H/2/z+70,perto=lista.filter(c=>Math.abs(c.x-cx)<rx+c.cw*.4&&c.y>cy-ry&&c.y<cy+ry+c.h+60).sort((a,b)=>a.y-b.y)
  if(!perto.length)return
  // A criatura principal sempre aparece (a placa do nível também está lá); o limite do quadro corta só companheiros e guardas.
  vista.n=Math.max(0,vista.n-perto.filter(c=>c.m&&!c.resto&&!c.covil).length)
  cacaVigia();const lutando=new Set(cacaLutas(cacaAgora()).map(([,j])=>j.alvo.id)),bando=ANIMA_NIVEIS[animaNivel()].bando
  for(const c of perto){
    if(c.resto){if(z>=.24&&vista.fx>0){const f=c.falta;if(f>.35){fxFumaca(t,c.sem%17,c.x-c.w*.14,c.y-c.h*.62,.62*c.w/126,1,.75*f+.2,5);fxLuz(c.x,c.y-c.h*.3,c.w*.34,'255,96,30',.30*fxTreme(t,c.sem));vista.fx-=2}if(f>.7)fxPinta('chama',t+c.sem*97,c.x+c.w*.17,c.y-c.h*.42,.34*c.w/126)
      if(f<.3&&vista.n-->0){const w=c.w*.28,v=bichoVida(c.sem,'orc_batedor',t,w,44);bichoCena('orc_batedor',v,c.x+v.dx,c.y+16+v.dy,w)}}continue}
    const {m,x,y,w}=c,alerta=m?cacaAlertas.get(m.id)||0:0,morto=m&&lutando.has(m.id)
    if(c.lar)covilVida(c,t,vista)
    if(morto)continue
    if(c.acampa){if(z>=.5)covilRonda(c,t,0,vista);continue}
    if(c.covil){covilRonda(c,t,alerta,vista);continue}
    const cena=alerta?{nome:'especial',quadro:animaQuadro(animaDados.criaturas[c.arte].anima.especial,t),idade:999,vira:alerta>0,dx:0,dy:0}:bichoVida(c.sem,c.arte,t,w,c.folga??(c.chefe?26:46))
    const amigos=(z>=.34&&bando?BANDO[m.e]||[]:[]).slice(0,bando).map(([dx,dy,e,arte],i)=>c.bando&&!c.bando[i]?null:({dx:(c.bando?c.bando[i].dx:dx)*w,folga:c.bando?.[i].folga??30,dy,w:w*e*(arte?INIMIGO_LARGURA.guerreiro/INIMIGO_LARGURA[m.e]:1),arte:arte||c.arte,i})).filter(Boolean)
    const amigo=a=>{if(vista.n--<=0)return;const v=alerta?{nome:'especial',quadro:animaQuadro(animaDados.criaturas[a.arte].anima.especial,t+a.i*420),idade:999,vira:alerta>0,dx:0,dy:0}:bichoVida(c.sem+a.i*37+11,a.arte,t,a.w,a.folga),X=x+a.dx+v.dx,Y=y+a.dy+v.dy;mapaAtras(X,Y,a.w*1.7,a.w*1.5,()=>{tropaSombra(X,Y,a.w*.62);bichoCena(a.arte,v,X,Y,a.w)})}
    amigos.filter(a=>a.dy<0).forEach(amigo)
    {
      const X=x+cena.dx,Y=y+cena.dy
      if(m.e==='rei')reiAura(c,X,Y,t,0,vista)
      mapaAtras(X,Y,w*1.7,w*1.5,()=>{tropaSombra(X,Y,w*(c.chefe?.78:.66));if(!bichoCena(c.arte,cena,X,Y,w))cacaPose(m.e,0,x,y,w,c.vira)})
      if(m.e==='rei')reiAura(c,X,Y,t,1,vista)
      bichoPisada(c.arte,cena,X,Y,w,vista)
    }
    amigos.filter(a=>a.dy>=0).forEach(amigo)
  }
}
// Nível e vida das criaturas ficam na camada dos rótulos: seguem a câmera em todo quadro e não são repintados com a cena parada.
function criaturasPlacas(lista,cx,cy,k){
  if(!lista?.length||k<.2)return
  const rx=W/2/k+60,ry=H/2/k+90,lutando=new Set(cacaLutas(cacaAgora()).map(([,j])=>j.alvo.id));g.save();g.translate(W/2-cx*k,H/2-cy*k);g.scale(k,k)
  for(const c of lista)if(c.m&&!c.resto&&!c.acampa&&!lutando.has(c.m.id)&&Math.abs(c.x-cx)<rx&&Math.abs(c.y-cy)<ry+c.h)cacaPlaca(c.m,c.x,c.y,c.h)
  g.restore()
}
// Peso no chão: o gesto do ogro e do gigante levanta pó e pedra no quadro em que o corpo desce.
function bichoPisada(arte,cena,x,y,w,vista){
  if(z<.3||vista.fx<=0||!(arte==='orc_ogro'||arte==='gigante'))return
  if(cena.nome==='especial'){const ini=animaAte(animaDados.criaturas[arte].anima.especial,arte==='gigante'?8:7),q=cena.idade>=999?-1:cena.idade-ini;if(q>=0){fxPinta('poeira',q,x-w*.12,y+3,w/150,.95);if(arte==='gigante')fxPinta('pedras',q,x-w*.05,y+2,w/170);vista.fx-=2}}
  else if(cena.nome==='andar'){const q=cena.idade%510;fxPinta('poeira',q,x+(cena.quadro<6?-1:1)*w*.18,y+3,w/330,.6);vista.fx--}
}
// Rei das Cinzas: brasas sempre; anel de fogo a partir de dois terços da vida; no último terço o corpo inteiro arde.
function reiFase(id){const c=(s.cacadas?.chefes||[]).find(c=>c.id===id);if(!c)return 0;const v=c.vida/Math.max(1,c.total);return v>2/3?0:v>1/3?1:2}
function reiAura(c,x,y,t,frente,vista,fase=reiFase(c.m?.id)){
  const w=c.w
  if(!frente){fxLuz(x,y-w*.3,w*(.62+.16*fase),'255,112,36',(.34+.16*fase)*fxTreme(t,3));if(fase>0&&vista.fx-->0)fxPinta('anel',t,x,y+2,w/(fase>1?150:178),.92);return}
  if(vista.fx<=0)return
  const d=fxDura('brasas');fxPinta('brasas',t%d,x,y+4,w/(fase>1?96:124));fxPinta('brasas',(t+d*.5)%d,x+w*.12,y-w*.18,w/140,.9,true)
  if(fase>1){fxPinta('chama',t,x-w*.30,y-w*.62,w/300,.9);fxPinta('chama',t+300,x+w*.26,y-w*.52,w/330,.85,true);fxFumaca(t,5,x+w*.1,y-w*.9,w/170,1,.6,4)}
  vista.fx-=2
}
// Fim da luta: até a pintura do mapa se refazer, quem continua de pé é desenhado aqui, na mesma pose e no mesmo lugar.
function cacaEspera(j){
  const f=cacaEspecie(j.alvo.e);if(cacaViva()||j.battle.win&&!f.encontro||f.encontro&&!chefeDe(s,j.alvo.id))return
  const [x,y]=cacaPe({p:j.p}),w=criaturaLargura(j.alvo.e,j.alvo.n),fundo=COVIL_FUNDO[j.alvo.e];if(fundo)stamp(fundo[0],x+w*.3,y-26,fundo[1])
  ground(x,y,w*(f.covil?1:.86));cacaPose(j.alvo.e,0,x,y,w,!f.covil&&!f.encontro&&(terrainHash(...j.p)&1)===1)
}
// Nível no pé e vida sobre a cabeça (só quando ferida ou chefe).
function cacaPlaca(m,x,y,h,vida=null){
  const f=cacaEspecie(m.e),k=Math.min(1.7,Math.max(1,.62/z)),chefe=!!f.encontro,texto=String(m.n)
  g.save();g.translate(x,y+9*k);g.scale(k,k)
  g.font='700 '+(chefe?14:12)+'px "Coroas Serifa",Georgia,serif';g.textAlign='center'
  const l=(chefe?19:15)+(texto.length>1?5:0)
  g.beginPath();g.moveTo(-l/2,-7);g.lineTo(l/2,-7);g.lineTo(l/2,3);g.quadraticCurveTo(l/2,9,0,12);g.quadraticCurveTo(-l/2,9,-l/2,3);g.closePath()
  g.fillStyle=chefe?'#4a120c':f.faccao==='feras'?'#3a2b18':'#3c1a12';g.fill();g.lineWidth=1.3;g.strokeStyle=chefe?'#f0b64e':'#b98a4b';g.stroke()
  g.fillStyle='#ffe9c2';g.fillText(texto,0,5);g.restore()
  const v=vida||cacaVida(s,m)
  if(chefe||v.vida<v.total)cacaBarra(x,y-h-8,(chefe?84:46)*k,v.vida/Math.max(1,v.total),chefe)
}
function cacaBarra(x,y,w,p,chefe=false){
  const h=chefe?8:5.5
  g.fillStyle='#0c0806d9';g.fillRect(x-w/2-1.5,y-h/2-1.5,w+3,h+3)
  g.fillStyle='#3b120d';g.fillRect(x-w/2,y-h/2,w,h)
  const q=Math.max(0,Math.min(1,p));g.fillStyle=q>.5?'#b8402c':q>.25?'#cf6a2a':'#e29a35';g.fillRect(x-w/2,y-h/2,w*q,h)
  g.fillStyle='#ffffff30';g.fillRect(x-w/2,y-h/2,w*q,h*.38)
  if(chefe){g.fillStyle='#e8c983';for(const f of [1/3,2/3])g.fillRect(x-w/2+w*f-.7,y-h/2,1.4,h)}
}
// ---------- combate ----------
// A conta já foi feita pelo motor e está em j.battle. A cena só distribui no tempo o que as rodadas registraram.
const cenaRuido=(a,b)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)}
function cenaDados(j){
  if(j.cena)return j.cena
  const b=j.battle,gu=sum(j.guard),or=sum(j.original),log=(b.log||[]).map(r=>[Number(r[0]),Number(r[1])])
  // Em ataque conjunto a batalha é uma só: a conta parte da tropa somada de todos.
  const linhas=[[Math.max(or,log[0]?.[0]||0),gu],...log];if(!log.length||log.at(-1)[1]!==sum(b.enemy))linhas.push([sum(b.left),sum(b.enemy)])
  // De três a cinco trocas de golpes: as rodadas são repartidas por igual, sem inventar nem perder ninguém.
  const n=Math.min(5,Math.max(3,linhas.length-1)),pega=i=>{const x=i/n*(linhas.length-1),k=Math.min(linhas.length-2,Math.floor(x)),f=x-k;return [0,1].map(q=>Math.round(linhas[k][q]+(linhas[k+1][q]-linhas[k][q])*f))}
  const golpes=[];for(let i=0;i<n;i++)golpes.push({a0:pega(i)[0],a1:pega(i+1)[0],d0:pega(i)[1],d1:pega(i+1)[1]})
  const c={golpes,gu,or:linhas[0][0]};Object.defineProperty(j,'cena',{value:c,enumerable:false,configurable:true})
  return c
}
function cenaCombate(b,j,agora){
  const fim=j.kind==='back'?j.start:j.end,t=Math.max(0,agora-(fim-CACA.combateMs)),e=j.alvo.e,f=cacaEspecie(e),[x,y]=cacaPe({p:j.p})
  const {golpes,gu,or}=cenaDados(j),w=criaturaLargura(e,j.alvo.n),meu=b===s,venceu=j.battle.win,chefe=!!f.encontro
  // A tropa fica do lado de onde veio; a criatura olha para ela.
  const rota=(j.route?.stops||[b.base,j.p]).map(p=>project(p)),antes=rota.at(-2)||rota[0],lado=antes[0]<=x?-1:1,dist=w*.5+(chefe?50:36)
  const abre=500,fecha=1900,passo=(CACA.combateMs-abre-fecha)/golpes.length,k=Math.floor((t-abre)/passo),i=Math.max(0,Math.min(golpes.length-1,k)),u=t<abre?0:Math.min(1,(t-abre-i*passo)/passo),fechando=t>CACA.combateMs-fecha,p=fechando?Math.min(1,(t-(CACA.combateMs-fecha))/fecha):0,gp=golpes[i]
  // Troca: a tropa golpeia na primeira metade, a criatura responde na segunda.
  const batida=u>.3?Math.min(1,(u-.3)/.2):0,resposta=u>.80?Math.min(1,(u-.80)/.14):0
  const vidaD=(fechando?gp.d1:gp.d0+(gp.d1-gp.d0)*batida)/Math.max(1,gu),vidaA=(fechando?gp.a1:gp.a0+(gp.a1-gp.a0)*resposta)/Math.max(1,or)
  const cai=venceu&&!chefe?p:0,viva=cacaViva(),ta=fechando?1e9:t-abre-i*passo,lar=COVIL_ARTE[e],vista={n:40,fx:30}
  const classes=[0,1,2,3].filter(c=>j.original[c]>0).sort((c,d)=>j.original[d]-j.original[c]).slice(0,3)
  if(!viva){const fundo=COVIL_FUNDO[e];if(fundo)stamp(fundo[0],x+w*.3,y-26,fundo[1])}
  // Tropa: gente de verdade em volta do alvo, cada um no seu tempo; quem tomba fica no chão.
  const linha=tropaReparte(j.original,ANIMA_NIVEIS[animaNivel()].tropas>40?9:6),cor=tropaCor(b),total=linha.length,soldados=linha.map((c,n)=>{
    const corpo=c===0||c===2,fila=corpo?Math.floor(n/3):2+Math.floor(n/4),col=n%3-1,sr=animaSorte(j.id||1,n)
    return {c,n,corpo,sr,x:x+lado*(dist+fila*24+(corpo?0:14)+sr*6),y:y+col*17+fila*5+(sr-.5)*5}
  })
  const soldado=q=>{
    const olha=tropaDir(-lado,q.y>y?-.12:.12),fora=t<abre?(1-t/abre)*34:0,X=q.x+lado*fora,morto=(q.n+.7)/total>vidaA&&!(q.n===0&&vidaA>0),folha=TROPA_FOLHAS[q.c],bate=q.corpo?'atacar':q.c===3?'disparar':'atirar',d=tropaDados(folha,bate)
    if(!d){ground(X,q.y,30);stamp(['march_infantry','march_archers','march_cavalry','march_siege'][q.c],X,q.y+2,44,lado>0);return}
    let acao='parado',ms=t+q.sr*900,repete=true
    if(t<abre){acao=TROPA_ACOES[folha]||'andar'}
    else if(morto){acao='cair';ms=q.caiu??=0;ms=Math.max(0,(u-.80)*passo);if(fechando||(q.n+.7)/total>gp.a0/Math.max(1,or))ms=1e6;repete=false}
    else if(!fechando&&u<.62){const ini=.30*passo-d.quadros*d.ms*.55+q.sr*150-75;if(ta>=ini&&ta<ini+d.quadros*d.ms){acao=bate;ms=ta-ini;repete=false}}
    if(!tropaDados(folha,acao))acao=q.c===3?'andar':'parado'
    const passoFrente=acao===bate&&q.corpo?Math.sin(Math.min(1,ms/(d.quadros*d.ms))*Math.PI)*15:0
    if(!morto)tropaSombra(X-lado*passoFrente,q.y+1,q.c===2?26:q.c===3?34:15)
    tropaPinta(folha,acao,olha,q.c===3&&acao==='andar'&&t>=abre?0:ms,X-lado*passoFrente,q.y,1.12,cor,repete,morto&&fechando?Math.max(.25,1-p*.75):1)
  }
  soldados.sort((a,b)=>a.y-b.y);soldados.filter(q=>q.y<y).forEach(soldado)
  // Criatura: antecipa, golpeia no quadro do impacto, sente cada pancada e cai do próprio jeito.
  const an=animaDados.criaturas[f.arte];let h=0
  if(f.covil){
    ground(x,y,w*(1-cai*.2));if(viva&&!cai){const c={x,y,w,cx:x,cy:y,cw:w,lar,sem:7};stamp('covilv_'+lar,x,y,w);covilVida(c,t,vista)}
    const cai2=cai>.30?Math.min(1,(cai-.30)/.25):0;h=w*.8
    if(!viva||cai){g.save();g.globalAlpha=1-cai2;h=stamp('covil_'+lar,x+(cai?Math.sin(t/18)*2.4*(1-cai2):0),y+cai*w*.10,w);g.restore();if(cai2){g.save();g.globalAlpha=cai2;stamp('covilr_'+lar,x,y,w);g.restore()}}
    if(!fechando&&u>.28)fxPinta(classes.includes(3)?'explosao':'poeira',(u-.30)*passo,x+lado*w*.24,y-w*.30,.62)
    if(cai>.18){fxPinta('desabe',(cai-.18)*fecha,x,y+6,w/150);fxPinta('explosao',(cai-.10)*fecha,x-lado*w*.16,y-w*.12,w/210);fxPinta('explosao',(cai-.20)*fecha,x+lado*w*.2,y-w*.26,w/260,1,true)}
    if(!cai)covilDefesa(f,x,y,w,lado,t,u,passo,ta,fechando,vista)
  }else if(an&&animaFolha('bicho_'+f.arte)){
    const at=an.anima.atacar,imp=animaAte(at,9),dur=animaDura(at),iniAt=.80*passo-imp,fe=an.anima.ferido,iniFe=.31*passo,especial=chefe&&i%2===1,es=an.anima.especial,durE=animaDura(es),iniE=.80*passo-animaAte(es,8)
    let nome='parado',ms=t
    if(cai){nome='morrer';ms=p*fecha}
    else if(!fechando&&t>=abre){if(ta>=iniFe&&ta<iniFe+320&&ta<(especial?iniE:iniAt)){nome='ferido';ms=ta-iniFe}else if(especial&&ta>=iniE&&ta<iniE+durE){nome='especial';ms=ta-iniE}else if(!especial&&ta>=iniAt&&ta<iniAt+dur){nome='atacar';ms=ta-iniAt}}
    else if(fechando&&!venceu||t<abre){nome='especial';ms=fechando?p*fecha*1.1:t*1.6}
    const q=nome==='morrer'?(ms>=animaDura(an.anima.morrer)?9:animaQuadro(an.anima.morrer,ms,false)):Math.max(0,animaQuadro(an.anima[nome],ms,nome==='parado')),fim=cai?Math.max(0,(cai-.62)/.38):0,c={w,m:{id:j.alvo.id}}
    if(chefe&&viva){const F=COVIL_FUNDO[e];stamp('covilv_'+lar,x+w*.3,y-26,F[1]);covilVida({x,y,w,cx:x+w*.3,cy:y-26,cw:F[1],lar,sem:5},t,vista)}
    if(e==='rei')reiAura(c,x,y,t,0,vista,Math.max(reiFase(j.alvo.id),vidaD<.34?2:vidaD<.67?1:0))
    tropaSombra(x,y,w*(cai?.9:.7)*(1-fim*.6));h=w*an.corpo[1]/an.corpo[0]
    bichoPinta(f.arte,nome,q,x+(nome==='ferido'?-lado*4:0),y,w,lado>0,1-fim)
    // Clarão curto no aço que acerta, sem filtro.
    if(!fechando&&u>.31&&u<.36&&!low){g.save();g.globalCompositeOperation='lighter';bichoPinta(f.arte,nome,q,x-lado*4,y,w,lado>0,.30);g.restore()}
    if(e==='rei')reiAura(c,x,y,t,1,vista,Math.max(reiFase(j.alvo.id),vidaD<.34?2:vidaD<.67?1:0))
    if(cai){const tomba=animaAte(an.anima.morrer,6);fxPinta('poeira',ms-tomba,x-lado*w*.2,y+5,w/130);if(fim>0){fxPinta('cinzas',fim*.38*fecha*2,x-lado*w*.15,y+4,w/130);fxPinta('brasas',fim*.38*fecha*1.8,x-lado*w*.15,y+2,w/150,.8)}if(f.arte==='gigante')fxPinta('pedras',ms-tomba,x,y+4,w/130)}
    // Impacto da criatura: poeira, pedra ou fogo exatamente no quadro do golpe.
    if(!fechando&&u>.80){const q2=(u-.80)*passo,ix=x+lado*(especial?0:dist*.8),forte=w>=90;if(f.arte==='orc_arqueiro'||f.arte==='orc_batedor'){}else{fxPinta('poeira',q2,ix,y+6,(especial?1.5:1)*w/150);if(f.arte==='gigante')fxPinta('pedras',q2,ix,y+4,(especial?1.5:1.1)*w/170);if(e==='rei'){fxPinta('explosao',q2,ix,y-6,w/170);if(especial)for(const o of [-1,1])fxPinta('explosao',q2-90,x+o*w*.55,y+4,w/220)}if(forte)fxPinta('faiscas',q2,ix,y-8,.8)}}
  }else{const pose=f.covil||t<abre||fechando?0:u<.5?0:u<.74?1:u<.9?2:0;ground(x,y,w);g.save();if(cai)g.globalAlpha=1-cai;h=cacaPose(e,pose,x,y,w,lado>0);g.restore()}
  soldados.filter(q=>q.y>=y).forEach(soldado)
  if(meu&&z>=.24)cenaSom(j,t,i,u,classes,fechando,cai,abre)
  if(z>=.16)cenaEfeitos({j,t,u,i,x,y,w,h,lado,dist,f,classes,fechando,p,cai,abre})
  // Espólio: baú e moedas sobem do lugar da queda quando a vitória rende.
  if(cai>.6&&meu&&z>=.24&&sum(j.loot||zero())){const q=Math.min(1,(cai-.6)/.4),m=1-(1-q)**3;g.save();g.globalAlpha=Math.min(1,q*3);fxLuz(x,y-12-m*20,46,'255,214,110',.7*Math.sin(q*Math.PI)+.15);stamp('bau_3',x,y-m*16+Math.sin(q*Math.PI*2)*-3,38);g.restore();fxPinta('faiscas',(cai-.62)*fecha,x,y-24,.8)}
  // Estandarte, barras e números
  const topo=y-(h||w)-14
  if(cai<.5)cacaBarra(x,topo,chefe?92:Math.max(52,w*.8),chefe?cenaVidaChefe(j,vidaD):vidaD,chefe)
  cacaBarraTropa(x+lado*(dist+22),y-58,56,vidaA,meu)
  mapaEstandarte(b,x+lado*(dist+58),y-14,50)
  if(z>=.24){
    const num=(texto,nx,ny,cor,q)=>{if(q<=0||q>=1)return;g.save();g.globalAlpha=q<.15?q/.15:1-Math.max(0,(q-.6)/.4);g.font='700 '+Math.round(15/Math.max(.62,Math.min(1,z)))+'px "Coroas Serifa",Georgia,serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#160b06cc';g.strokeText(texto,nx,ny-q*26);g.fillStyle=cor;g.fillText(texto,nx,ny-q*26);g.restore()}
    const dD=gp.d0-gp.d1,dA=gp.a0-gp.a1
    if(!fechando&&dD>0)num('−'+compactNumber(dD),x+(cenaRuido(j.id,i)-.5)*w*.4,topo+22,'#ffdf8e',(u-.32)/.5)
    if(!fechando&&dA>0)num('−'+compactNumber(dA),x+lado*(dist+16),y-44,'#ff9a7c',(u-.8)/.2)
    if(fechando)num(chefe?'Dano '+compactNumber(j.dano||0):venceu?(f.covil?'Covil destruído':'Vitória'):'Retirada',x,topo-2,venceu||chefe?'#ffe39a':'#ffb59c',Math.min(.98,p*.95+.02))
  }
}
// Sons da luta: cada marca toca uma vez, e só na luta do jogador que está à vista.
let cenaOuvida='',cenaMarcas=new Set()
function cenaSom(j,t,i,u,classes,fechando,cai,abre){
  const id=j.id+'/'+j.end;if(cenaOuvida!==id){cenaOuvida=id;cenaMarcas=new Set()}
  const em=project(j.p),e=j.alvo.e,uma=(k,f)=>{if(!cenaMarcas.has(k)){cenaMarcas.add(k);f()}},porte=tropaPorte(sum(j.original||j.a)),forca=porte==='g'?1:porte==='m'?.85:.7
  if(t<abre)return uma('voz',()=>criaturaSom(e,'ameaca',{em}))
  if(fechando){if(cai>.25)uma('queda',()=>j.battle?.win?criaturaSom(e,'derrota',{em}):criaturaSom(e,'perseguicao',{em}));return}
  if(classes.includes(1)&&u>.10)uma('f'+i,()=>tocar('flechas',{vol:forca,em}))
  if(classes.includes(3)&&u>.30)uma('c'+i,()=>tocar('pedra2',{vol:forca,em}))
  if(u>.30)uma('g'+i,()=>somCombate(porte==='g'&&i%2?SOM_PORTE[1]:sum(j.original||j.a),{vol:forca,em}))
  if(u>.46&&i%2===0)uma('d'+i,()=>criaturaSom(e,'ferido',{em,vol:.8}))
  if(u>.76)uma('r'+i,()=>criaturaSom(e,'ataque',{em}))
}
// O jogador está com a luta deste relatório na tela?
const cacaVista=m=>world&&!panel&&z>=.24&&!!m.p&&cacaNaTela(m)
function cenaVidaChefe(j,vidaD){
  const c=(s.cacadas?.chefes||[]).find(c=>c.id===j.alvo.id);if(!c)return vidaD*.02
  const {golpes,gu}=cenaDados(j),fim=golpes.at(-1).d1/Math.max(1,gu),ini=1,total=Math.max(.0001,ini-fim),falta=Math.max(0,(vidaD-fim)/total)
  return (c.vida+(j.dano||0)*falta)/Math.max(1,c.total)
}
function cacaBarraTropa(x,y,w,p,meu){
  g.fillStyle='#0c0806d9';g.fillRect(x-w/2-1.5,y-4,w+3,8);g.fillStyle='#16251a';g.fillRect(x-w/2,y-2.5,w,5)
  g.fillStyle=meu?'#6fae58':'#8d97a3';g.fillRect(x-w/2,y-2.5,w*Math.max(0,Math.min(1,p)),5)
}
// Flecha em voo: haste escura, penas claras e ponta de aço.
function flechaPinta(px,py,dx,dy){const m=Math.hypot(dx,dy)||1;dx/=m;dy/=m;path('#4a2f1a',2.2,px-dx*12,py-dy*12,px,py);path('#d9c49a',1,px-dx*12,py-dy*12,px-dx*3,py-dy*3);path('#f1f3f2',1.8,px-dx*3,py-dy*3,px,py)}
// Poeira, flechas, faíscas e lascas. Tudo é função do tempo: nada guardado, nada acumulado.
function cenaEfeitos({j,t,u,i,x,y,w,h,lado,dist,f,classes,fechando,p,cai,abre}){
  const alvo=y-(h||w)*.45,flecha=flechaPinta
  if(t<abre&&!low)for(let n=0;n<3;n++)fxPinta('poeira',t+n*170-120,x+lado*(dist+n*20),y+10+n*5,.20,.7,n%2>0)
  if(fechando||t<abre)return
  // Flechas e pedras: partem da retaguarda e caem no momento da batida.
  const atira=classes.includes(1),cerco=classes.includes(3)
  if((atira||cerco)&&u<.34){
    const q=u/.34
    for(let n=0;n<(atira?low?3:6:0);n++){
      const o=Math.max(0,Math.min(1,q*1.25-n*.05)),r=cenaRuido(j.id+n,i),ax=x+lado*(dist+44+n*5),ay=y-26+n*4,bx=x+(r-.5)*w*.5,by=alvo+(r-.4)*24,px=ax+(bx-ax)*o,py=ay+(by-ay)*o-Math.sin(o*Math.PI)*44
      if(o<=0||o>=1)continue
      flecha(px,py,bx-ax,by-ay-Math.cos(o*Math.PI)*Math.PI*44)
    }
    if(cerco){const ax=x+lado*(dist+60),px=ax+(x-ax)*q,py=y-30+(alvo-y+30)*q-Math.sin(q*Math.PI)*62;oval('#6f675c',px,py,5,4.5);oval('#a59b8b',px-1.4,py-1.6,2,1.6)}
  }
  // Aço contra couro ou pedra.
  if(u>.3){const q=(u-.3)*2200;fxPinta('faiscas',q,x+lado*w*.24,alvo,f.arte==='gigante'?.9:.62);if(f.arte==='gigante')fxPinta('pedras',q,x+lado*w*.2,alvo+20,.5)}
  // Flechas da criatura: saem do arco no quadro do disparo e chegam à linha.
  if((f.arte==='orc_arqueiro'||f.arte==='orc_batedor')&&u>.76&&u<.95){const q=(u-.76)/.12,ax=x+lado*(w*.44),ay=y-(h||w)*.62;for(let n=0;n<3;n++){const o=Math.min(1,q*1.2-n*.13);if(o>0&&o<1){const bx=ax+lado*(dist+n*12),by=y-12+n*7,px=ax+(bx-ax)*o,py=ay+(by-ay)*o-Math.sin(o*Math.PI)*10,dx=bx-ax,dy=by-ay-Math.cos(o*Math.PI)*Math.PI*10;flecha(px,py,dx,dy)}}}
}
// Covil sob ataque: os que moram nele saem para lutar.
function covilDefesa(f,x,y,w,lado,t,u,passo,ta,fechando,vista){
  const v=COVIL_VIDA[COVIL_ARTE[f.id||Object.keys(COVIL_ARTE).find(k=>cacaEspecie(k)===f)]]?.ronda||[]
  v.slice(0,3).forEach(([arte],n)=>{const an=animaDados.criaturas[arte];if(!an||vista.n--<=0)return;const W_=w*(arte==='orc_ogro'?.42:.34),X=x+lado*(w*.30+n*10),Y=y+(n-1)*17+8,ini=.80*passo-animaAte(an.anima.atacar,9)-n*90;let nome='parado',ms=t+n*300,rep=true;if(!fechando&&ta>=ini&&ta<ini+animaDura(an.anima.atacar)){nome='atacar';ms=ta-ini;rep=false}else if(!fechando&&u>.31&&u<.45){nome='ferido';ms=(u-.31)*passo;rep=false}const q=animaQuadro(an.anima[nome],ms,rep);tropaSombra(X,Y,W_*.6);bichoPinta(arte,nome,q<0?0:q,X,Y,W_,lado>0)})
}
// Tudo o que as caçadas acrescentam à camada viva. Devolve verdadeiro se há luta à vista.
function cacaNaTela(j){const [x,y]=project(j.p),[cx,cy]=cams[1];return Math.abs(x-cx)<W/2/z+220&&Math.abs(y-cy)<H/2/z+260}
// Visão distante: só os chefes, com medalhão e vida.
function chefesNoPanorama(markers,cx,cy,r,b){
  cacaPintadas=[]
  for(const c of s.cacadas?.chefes||[]){
    const [x,y]=cacaPe({p:c.p});if(Math.abs(x-cx)>r+200||Math.abs(y-cy)>b+200)continue
    const open=()=>cacaAlvoUI(c.p)
    if(z>=.055&&!cacaLutas().some(([,j])=>j.alvo.id===c.id))cacaPinta(chefeAlvo(c),x,y)
    const [u,v]=screen(x,y+Math.max(30,10/z));markers.push({u,v,open,style:'enemy',title:cacaNome(c.e),priority:5,badgeArt:'medal_caca',level:c.n})
  }
}
