// Castelo de 1 a 40: nove edifícios principais e nove peças soltas (torres, casas, estandartes), montados por receita.
// Cada nível acrescenta ou troca uma peça e guarda as anteriores, então nenhum castelo maior parece menor que o de antes.
// Só as peças vão no jogo; a composição é pintada quando alguém pede "castelo_N" (cidade e telas) ou "castelo_mN" (mapa) e fica
// num cache curto. Unidades: a grade de 500 pontos do desenho original, com o pé da escada em (0,0).
const CASTELO_K=1.6                       // pixels da arte por unidade
const CASTELO_MUNDO=.9                    // unidades do mundo da cidade por unidade do desenho
const CASTELO_NOMES=[[3,'Solar abandonado'],[7,'Casa da guarda'],[10,'Mansão fortificada'],[15,'Bastião do vale'],[20,'Castelo dos estandartes'],[25,'Fortaleza da torre'],[30,'Castelo das agulhas'],[35,'Palácio murado'],[40,'Trono de Valedouro']]
// Edifício principal: até que nível vale e onde o desenho começa em relação ao centro (canto superior esquerdo).
const CASTELO_BASES=[[3,1,-182,-292],[7,4,-186,-320],[10,8,-189,-338],[15,11,-192,-387],[20,16,-195,-420],[25,21,-199,-424],[30,26,-201,-424],[35,31,-205,-414],[40,36,-199,-424]]
// Lugares das peças: [x, y do pé, na frente do edifício?]. A ordem de pintura é a do y.
// Eixo da entrada de cada base (portão, escada e pé da escada), medido no desenho a partir do centro. A cidade apoia o castelo de
// modo que esse eixo caia no meio da escadaria monumental; não é o centro da imagem, que inclui as torres. O mapa não usa isto.
const CASTELO_EIXO=[-51,-73,-78,-53,-46,-61,-57,-78,-50],ESCADARIA_X=-48
const casteloApoioX=l=>ESCADARIA_X-CASTELO_EIXO[casteloFaixa(l)]*CASTELO_MUNDO
const CASTELO_LUGAR={
  fundoE:[-112,-150,0],fundoD:[98,-160,0],            // atrás do salão
  torreE:[-172,-88,0],torreD:[168,-98,0],             // os dois flancos
  pontaE:[-226,-52,0],pontaD:[226,-66,0],             // baluartes de fora
  casaD:[158,-34,1],casaE:[-196,-22,1],casaF:[222,-26,1], // casas da guarda
  mastroE:[-160,-24,1],mastroD:[122,-34,1],mastroF:[-226,-26,1],mastroG:[196,-20,1],
}
// Receita: nível → {lugar:[peça, escala]}; null retira. O que não é citado continua como estava.
const CASTELO_RECEITA={
  2:{casaD:['abrigo',.86]},
  3:{torreE:['andaime',.9]},
  4:{},
  5:{mastroE:['bandeira',1]},
  6:{torreD:['madeira',1.02]},
  7:{casaE:['abrigo',.8]},
  8:{torreE:['madeira',1.05]},
  9:{torreE:['bastiao',1.02]},
  10:{torreD:['bastiao',1.05]},
  11:{casaD:['casa',.86]},
  12:{torreD:['bastiao',1.18]},
  13:{torreE:['bastiao',1.16]},
  14:{casaE:['casa',.8]},
  15:{fundoD:['ardosia',1]},
  16:{},
  17:{torreE:['ardosia',1.12]},
  18:{torreD:['ardosia',1.12]},
  19:{mastroD:['bandeira',1]},
  20:{pontaE:['bastiao',.8]},
  21:{pontaD:['bastiao',.8]},
  22:{torreE:['ardosia',1.26]},
  23:{torreD:['ardosia',1.26]},
  24:{mastroE:['estandarte',.9]},
  25:{mastroD:['estandarte',.9]},
  26:{torreD:['gotica',.98]},
  27:{torreE:['gotica',.98]},
  28:{pontaE:['ardosia',.8]},
  29:{pontaD:['ardosia',.8]},
  30:{casaF:['casa',.84]},
  31:{fundoE:['ardosia',1.18],fundoD:['ardosia',1.18]},
  32:{torreE:['gotica',1.14]},
  33:{torreD:['gotica',1.14]},
  34:{pontaE:['ardosia',1.02]},
  35:{pontaD:['ardosia',1.02]},
  36:{fundoE:['gotica',1],fundoD:['gotica',1]},
  37:{pontaE:['gotica',.82]},
  38:{pontaD:['gotica',.82]},
  39:{mastroF:['estandarte',.86]},
  40:{mastroG:['estandarte',.86]},
}
// Largura e altura de cada peça, em unidades.
const CASTELO_PECAS={abrigo:[128.8,130.0],andaime:[121.2,231.2],ardosia:[123.1,261.9],bandeira:[96.9,136.2],base_1:[365.0,300.0],base_11:[383.8,395.0],base_16:[390.0,428.1],base_21:[396.9,431.9],base_26:[403.1,431.9],base_31:[410.0,421.9],base_36:[398.1,431.9],base_4:[371.9,328.1],base_8:[378.1,346.2],bastiao:[120.0,193.8],casa:[140.0,166.2],estandarte:[98.1,198.8],gotica:[145.0,340.0],madeira:[128.8,206.2]}
const casteloNivel=l=>Math.max(1,Math.min(40,Math.floor(l)||1))
const casteloFaixa=l=>CASTELO_BASES.findIndex(b=>casteloNivel(l)<=b[0])
const casteloPecas=(()=>{const todas=[null];let atual={};for(let n=1;n<=40;n++){atual={...atual,...CASTELO_RECEITA[n]};for(const k in atual)if(!atual[k])delete atual[k];todas.push(atual)}return l=>todas[casteloNivel(l)]})()
// O que chegou neste nível, em palavras (prévia da evolução).
const CASTELO_FALA={abrigo:'um abrigo de carroças',andaime:'uma torre de vigia de madeira',madeira:'uma torre de carvalho',bastiao:'um bastião de pedra',ardosia:'uma torre de ardósia',gotica:'uma torre de agulha dourada',casa:'uma casa da guarda',bandeira:'um estandarte da casa',estandarte:'um estandarte real'}
function casteloNovidade(l){
  l=casteloNivel(l);const n=l>1&&casteloFaixa(l)!==casteloFaixa(l-1),a=casteloPecas(l),b=casteloPecas(l-1||1),novas=Object.keys(a).filter(k=>l>1&&String(a[k])!==String(b[k]))
  const p=novas.map(k=>b[k]?.[0]===a[k][0]?(a[k][0]==='bastiao'?'um bastião mais alto':'uma torre mais alta'):CASTELO_FALA[a[k][0]]),lista=[...new Set(p)].join(' e ')
  return n?'O edifício principal é reerguido: '+casteloNome(l)+(lista?', com '+lista:'')+'.':lista?'O castelo ganha '+lista+'.':'O salão resiste entre as ruínas.'
}
const casteloNome=l=>CASTELO_NOMES[casteloFaixa(l)][1]
// Camadas em ordem de pintura: [arte, x, y, largura, altura, lugar], em unidades, a partir do pé da escada.
function casteloCamadas(l){
  const [,b,bx,by]=CASTELO_BASES[casteloFaixa(l)],[bw,bh]=CASTELO_PECAS['base_'+b],pecas=Object.entries(casteloPecas(l)).map(([lugar,[id,e]])=>{
    const [x,y,f]=CASTELO_LUGAR[lugar],[a,c]=CASTELO_PECAS[id],w=a*e,h=c*e
    return ['cast_'+id,/^mastro/.test(lugar)?x-w*.12:x-w/2,y-h,w,h,lugar,f,y]
  }).sort((a,c)=>a[7]-c[7])
  return [...pecas.filter(p=>!p[6]),['cast_base_'+b,bx,by,bw,bh,'salao'],...pecas.filter(p=>p[6])]
}
// Moldura de cada nível: justa ao desenho e simétrica em relação ao pé da escada, para o apoio cair sempre no mesmo ponto.
function casteloMoldura(l){
  let lado=0,topo=0;for(const [,x,y,w] of casteloCamadas(l)){lado=Math.max(lado,-x,x+w);topo=Math.min(topo,y)}
  return {x:-lado-4,y:topo-4,w:2*lado+8,h:16-topo}
}
// ate(lugar) devolve quanto da peça já subiu (0 a 1): usado só na animação da evolução.
function casteloPinta(c,l,escala,m=casteloMoldura(l),ate){
  for(const [id,x,y,w,h,lugar] of casteloCamadas(l)){
    const q=ate?ate(lugar):1;if(q<=0)continue
    const px=(x-m.x)*escala,py=(y-m.y)*escala,W=w*escala,H=h*escala,mastro=/^mastro/.test(lugar)
    // Sombra de contato: prende a peça ao chão.
    if(lugar!=='salao'){c.fillStyle='rgba(22,18,10,'+.24*q+')';c.beginPath();c.ellipse(px+W*(mastro?.13:.52),py+H-3*escala,W*(mastro?.15:.44),W*(mastro?.05:.13),0,0,7);c.fill()}
    const im=textures.get(id)
    if(q<1)c.drawImage(im,0,0,im.width,im.height*q,px,py+H*(1-q),W,H*q);else c.drawImage(im,px,py,W,H)
  }
}
// "castelo_N": castelo inteiro para a cidade e as telas. "castelo_mN": o mesmo, pequeno, para o mapa. Pintados quando pedidos e
// guardados num cache curto, então os 40 nunca ficam na memória ao mesmo tempo.
const casteloProntos=new Map(),CASTELO_GUARDA={c:5,m:24},CASTELO_ID=/^castelo_(m?)(\d+)$/
function casteloTela(id){
  let c=casteloProntos.get(id);if(c){casteloProntos.delete(id);casteloProntos.set(id,c);return c}
  const [,mapa,n]=CASTELO_ID.exec(id),l=+n,m=casteloMoldura(l),k=mapa?256/m.w:CASTELO_K
  c=document.createElement('canvas');c.width=Math.round(m.w*k);c.height=Math.round(m.h*k)
  const x=c.getContext('2d');x.imageSmoothingQuality='high';casteloPinta(x,l,k,m)
  let src='';Object.defineProperties(c,{complete:{value:true},naturalWidth:{value:c.width},naturalHeight:{value:c.height},src:{get(){return src||(src=c.toDataURL('image/webp',.9))}}})
  const tipo=mapa?'m':'c',iguais=[...casteloProntos.keys()].filter(k=>(CASTELO_ID.exec(k)[1]?'m':'c')===tipo);if(iguais.length>=CASTELO_GUARDA[tipo])casteloProntos.delete(iguais[0])
  casteloProntos.set(id,c);return c
}
{const pega=textures.get.bind(textures),tem=textures.has.bind(textures)
 textures.get=id=>pega(id)||(CASTELO_ID.test(id)?casteloTela(id):undefined)
 textures.has=id=>tem(id)||CASTELO_ID.test(id)&&tem('cast_base_1')}

// ---------- transformação ----------
// O castelo que evoluiu sai da pintura da cidade, é refeito à vista de quem joga e volta para ela. Só desenho: o nível já valeu
// antes de a cena começar, e fechar o jogo no meio não muda nada. A cena espera o painel fechar.
let casteloObra=null
function casteloMudar(de,para){casteloObra={de:casteloNivel(de),para:casteloNivel(para),t:0,criada:performance.now(),dura:casteloFaixa(de)===casteloFaixa(para)?2400:3800};cityAt=0}
const casteloEntre=(f,a,b)=>{const x=Math.max(0,Math.min(1,(f-a)/(b-a)));return x*x*(3-2*x)}
function casteloAnima(){
  const o=casteloObra;if(!o||!s)return
  const larga=()=>{casteloObra=null;cityAt=0;cityKey=''}
  if(world||placement||casteloNivel(s.levels[0])!==o.para||!o.t&&time-o.criada>30000)return larga()
  if(!o.t&&!panel&&!window.introAtiva&&!document.querySelector('.sobretela,#loading'))o.t=time
  const f=!o.t?0:fxReduzido()?1:Math.min(1,(time-o.t)/o.dura)
  // Terminou: solta a pintura e segura o último quadro até os ladrilhos à vista ficarem prontos.
  if(f>=1&&!o.fim){o.fim=time;cityAt=0;casteloObra=null;cityKey='';syncCity(time);casteloObra=o}
  if(o.fim&&(cityTiles.every(q=>q.chave===q.sig||!tileVisible(q))||time-o.fim>4000)){casteloObra=null;return}
  const [x,y]=artBox('castelo_'+o.para,0),K=CASTELO_MUNDO,a=casteloPecas(o.de),b=casteloPecas(o.para),novas=Object.keys(b).filter(k=>String(a[k])!==String(b[k])),reergue=casteloFaixa(o.de)!==casteloFaixa(o.para)
  const m1=casteloMoldura(o.de),m2=casteloMoldura(o.para),alto=Math.max(m1.h,m2.h)*K,largo=Math.max(m1.w,m2.w)*K
  const pinta=(l,m,ate)=>{g.save();g.translate(x-m.w*K/2,y-m.h*K);casteloPinta(g,l,K,m,ate);g.restore()}
  const sobe=lugar=>{const n=novas.indexOf(lugar);if(n<0)return 1;const i=(reergue?.55:.28)+n/Math.max(1,novas.length)*.22;return casteloEntre(f,i,i+.24)}
  if(reergue){
    // A obra corre de baixo para cima: abaixo da linha já é o castelo novo, acima ainda é o antigo.
    const q=casteloEntre(f,.12,.62),linha=y-alto*q
    const faixa=(y0,y1,fn)=>{if(y1<=y0)return;g.save();g.beginPath();g.rect(x-largo,y0,largo*2,y1-y0);g.clip();fn();g.restore()}
    if(q<1)faixa(y-alto-60,linha,()=>pinta(o.de,m1))
    if(q>0)faixa(q<1?linha:y-alto-60,y+30,()=>pinta(o.para,m2,sobe))
    if(q>0&&q<1){const c=radialTexture('255,220,140');g.save();g.globalAlpha=.75;g.drawImage(c,x-largo*.55,linha-13,largo*1.1,26);g.restore()
      if(!low)for(let k=0;k<5;k++)drawDustFrame((Math.floor(time/60)+k*3)%16,x+(k-2)*largo*.2,linha+22,largo*.34,.55,k%2>0)}
  }else if(f<.28)pinta(o.de,m1,l=>novas.includes(l)&&a[l]?1-casteloEntre(f,.05,.27):1)
  else pinta(o.para,m2,sobe)
  if(!o.t||o.fim)return
  // Poeira no pé de cada peça que sobe e faíscas quando ela assenta.
  if(!low)for(const l of novas){
    const [px,py]=CASTELO_LUGAR[l],q=sobe(l),X=x+px*K,Y=y+(py-12)*K
    if(q>0&&q<1)for(let k=0;k<2;k++)drawDustFrame((Math.floor(time/70)+k*5)%16,X+(k-.5)*46,Y+8,86,.7*(1-q*.6),k>0)
    if(q>=1){const e=casteloEntre(f,.55,1);g.save();for(let k=0;k<8;k++){const r=radialTexture('255,226,150'),w=k*.79;g.globalAlpha=(1-e)*.8;g.drawImage(r,X+Math.cos(w)*(14+e*46)-3,Y-60-Math.abs(Math.sin(w))*(20+e*50)-3,6,6)}g.restore()}
  }
}

// ---------- prévia ----------
// Hoje e próximo na mesma escala; "Ver evoluções" folheia um nível por vez.
function casteloPrevia(l){
  const a=casteloMoldura(l),b=casteloMoldura(l+1),w=Math.max(a.w,b.w),figura=(n,m,t)=>'<figure><span>'+portrait('castelo_'+n,'').replace('<img ','<img style="width:'+Math.round(m.w/w*100)+'%" ')+'</span><figcaption>'+t+'</figcaption></figure>'
  return '<div class="ct-previa"><b>Prévia do nível '+(l+1)+' · '+casteloNome(l+1)+'</b><div class="ct-dupla">'+figura(l,a,'Hoje')+'<i aria-hidden="true">→</i>'+figura(l+1,b,'Nível '+(l+1))+'</div><p>'+esc(casteloNovidade(l+1))+'</p>'+btn('Ver evoluções','casteloEvolucoes('+(l+1)+')')+'</div>'
}
let casteloVisto=1
function casteloFolheia(n){casteloVisto=Math.max(1,Math.min(MAX_LEVEL,casteloVisto+n));tocar('toque');render()}
function casteloEvolucoes(n){
  casteloVisto=casteloNivel(n)
  show(()=>{const l=casteloVisto,hoje=Math.max(1,s.levels[0]),m=casteloMoldura(l)
    return ['Evoluções do castelo','<div class="ct-folha"><div class="ct-quadro">'+portrait('castelo_'+l,'').replace('<img ','<img style="width:'+Math.round(Math.min(1,m.w/520)*100)+'%" ')+'</div>'+
      '<div class="ct-passo"><button type="button" class="peca" aria-label="Nível anterior" '+(l<2?'disabled ':'')+'onclick="casteloFolheia(-1)">‹</button><div><b>'+casteloNome(l)+'</b><small>Nível '+l+' de '+MAX_LEVEL+' · '+(l===hoje?'castelo de hoje':l<hoje?'já erguido':(l-hoje>1?'faltam '+(l-hoje)+' níveis':'falta 1 nível'))+'</small></div><button type="button" class="peca" aria-label="Próximo nível" '+(l>=MAX_LEVEL?'disabled ':'')+'onclick="casteloFolheia(1)">›</button></div>'+
      '<p>'+esc(casteloNovidade(l))+'</p>'+(l!==hoje?btn('Voltar ao castelo de hoje','casteloVisto='+hoje+';render()'):'')+'</div>']},true,'casteloEvolucoes')
}
