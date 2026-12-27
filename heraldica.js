// Heráldica: monta escudo e estandarte a partir das peças neutras (assets/identidade) e do brasão gravado no perfil.
// Cada combinação é desenhada uma vez e guardada; mapa, cidade e telas só carimbam a imagem pronta.
const HERALDICA_MAX=96
const heraldicaTelas=new Map(),heraldicaUrls=new Map()
const brasaoChave=b=>[b.forma,b.divisao,b.simbolo,b.cor1,b.cor2,b.ornamento,b.estandarte].join('.')
const corHex=id=>perfilItem('cores',id).hex
const corRgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
function heraldicaGuardar(mapa,chave,valor){
  if(mapa.size>=HERALDICA_MAX)mapa.delete(mapa.keys().next().value)
  mapa.set(chave,valor);return valor
}
function heraldicaTela(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
// Metal neutro vira a cor escolhida pela luminosidade: sombra funda, tom cheio no meio, brilho claro no alto.
function heraldicaTingir(id,cor,t){
  const chave='t.'+id+'.'+cor+'.'+t,pronta=heraldicaTelas.get(chave);if(pronta)return pronta
  const im=textures.get(id);if(!im?.naturalWidth)return null
  const c=heraldicaTela(t),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,t,t)
  const d=x.getImageData(0,0,t,t),p=d.data,[r,g,b]=corRgb(cor)
  for(let i=0;i<p.length;i+=4){
    if(!p[i+3])continue
    const l=(p[i]*.3+p[i+1]*.59+p[i+2]*.11)/255,a=Math.min(1,l/.62),k=.16+.84*a*a*(3-2*a),n=Math.max(0,l-.62)/.38*.62
    p[i]=r*k+(255-r*k)*n;p[i+1]=g*k+(255-g*k)*n;p[i+2]=b*k+(255-b*k)*n
  }
  x.putImageData(d,0,0);return heraldicaGuardar(heraldicaTelas,chave,c)
}
// Partições do campo; c2 cobre a segunda metade. Devolve também o caminho, para inverter a cor do símbolo sobre ela.
function heraldicaCaminho(x,divisao,[l,t,w,h]){
  x.beginPath()
  if(divisao==='partido')x.rect(l+w/2,t,w/2,h)
  else if(divisao==='cortado')x.rect(l,t+h*.46,w,h)
  else if(divisao==='esquartelado'){x.rect(l+w/2,t,w/2,h*.46);x.rect(l,t+h*.46,w/2,h)}
  else if(divisao==='banda'){x.moveTo(l,t);x.lineTo(l+w*.26,t);x.lineTo(l+w,t+h*.66);x.lineTo(l+w,t+h*.94);x.lineTo(l+w*.9,t+h*.94);x.lineTo(l,t+h*.2);x.closePath()}
  else if(divisao==='chevron'){x.moveTo(l+w/2,t+h*.3);x.lineTo(l+w,t+h*.72);x.lineTo(l+w,t+h);x.lineTo(l+w/2,t+h*.58);x.lineTo(l,t+h);x.lineTo(l,t+h*.72);x.closePath()}
}
const ESCUDO_CAIXA={gotico:[.175,.125,.647,.766],iberico:[.194,.141,.609,.731],torneio:[.162,.128,.672,.756],redondo:[.15,.134,.697,.728]}
const PANO_CAIXA=[.272,.178,.453,.73]
// Campo pintado (escudo ou pano), com o símbolo em cor trocada onde cruza a partição: legível sobre as duas cores.
function heraldicaCampo(b,peca,caixa,simbolo,t){
  const base=textures.get(peca);if(!base?.naturalWidth)return null
  const [l,h0,w,h]=caixa.map(v=>v*t),c1=corHex(b.cor1),c2=corHex(b.cor2),c=heraldicaTela(t),x=c.getContext('2d')
  x.fillStyle=c1;x.fillRect(0,0,t,t)
  if(b.divisao!=='pleno'){heraldicaCaminho(x,b.divisao,[l,h0,w,h]);x.fillStyle=c2;x.fill()}
  x.globalCompositeOperation='multiply';x.drawImage(base,0,0,t,t)
  x.globalCompositeOperation='source-over'
  const [sx,sy,lado]=simbolo.map(v=>v*t),carimbo=cor=>{
    const im=heraldicaTingir('simbolo_'+b.simbolo,cor,Math.max(32,Math.round(lado*1.5)));if(!im)return
    x.save();x.shadowColor='rgba(10,7,4,.72)';x.shadowBlur=t*.018;x.shadowOffsetY=t*.006;x.drawImage(im,sx-lado/2,sy-lado/2,lado,lado);x.restore()
  }
  carimbo(c2)
  if(b.divisao!=='pleno'){x.save();heraldicaCaminho(x,b.divisao,[l,h0,w,h]);x.clip();x.fillStyle=c2;x.fillRect(0,0,t,t);x.globalCompositeOperation='multiply';x.drawImage(base,0,0,t,t);x.globalCompositeOperation='source-over';carimbo(c1);x.restore()}
  x.globalCompositeOperation='destination-in';x.drawImage(base,0,0,t,t)
  return c
}
// Escudo completo num quadrado de t pontos.
function brasaoTela(b,t=160){
  const chave='b.'+t+'.'+brasaoChave(b),pronta=heraldicaTelas.get(chave);if(pronta)return pronta
  if(!textures.get('escudo_'+b.forma+'_aro')?.naturalWidth)return null
  const campo=heraldicaCampo(b,'escudo_'+b.forma+'_campo',ESCUDO_CAIXA[b.forma],[.5,b.forma==='redondo'?.5:.455,.5],t);if(!campo)return null
  const c=heraldicaTela(t),x=c.getContext('2d'),orn=b.ornamento,im=id=>textures.get(id)
  // [escala do escudo, deslocamento vertical] conforme o ornamento, para tudo caber no mesmo quadrado.
  const [e,dy]={nenhum:[1.18,-.005],faixa:[1.04,-.06],espadas:[.98,-.02],louros:[.94,-.05],coroa:[1,.09]}[orn],lado=t*e,ex=(t-lado)/2,ey=ex+dy*t
  if(orn==='espadas')x.drawImage(im('ornamento_espadas'),-t*.1,-t*.1,t*1.2,t*1.2)
  if(orn==='louros')x.drawImage(im('ornamento_louros'),-t*.06,-t*.03,t*1.12,t*1.12)
  x.save();x.shadowColor='rgba(8,5,3,.55)';x.shadowBlur=t*.03;x.shadowOffsetY=t*.015;x.drawImage(campo,ex,ey,lado,lado);x.restore()
  x.drawImage(im('escudo_'+b.forma+'_aro'),ex,ey,lado,lado)
  if(orn==='coroa')x.drawImage(heraldicaTingir('ornamento_coroa','#d9ac4a',t)||im('ornamento_coroa'),t*.17,-t*.2,t*.66,t*.66)
  if(orn==='faixa')x.drawImage(heraldicaTingir('ornamento_faixa',corHex(b.cor2),t)||im('ornamento_faixa'),0,t*.3,t,t)
  return heraldicaGuardar(heraldicaTelas,chave,c)
}
function estandarteTela(b,t=128){
  const chave='e.'+t+'.'+brasaoChave(b),pronta=heraldicaTelas.get(chave);if(pronta)return pronta
  const aro=textures.get('estandarte_'+b.estandarte+'_aro');if(!aro?.naturalWidth)return null
  const campo=heraldicaCampo(b,'estandarte_'+b.estandarte+'_pano',PANO_CAIXA,[.5,.46,.4],t);if(!campo)return null
  const c=heraldicaTela(t),x=c.getContext('2d');x.drawImage(campo,0,0);x.drawImage(aro,0,0,t,t)
  return heraldicaGuardar(heraldicaTelas,chave,c)
}
function heraldicaUrl(tipo,b,t){
  const chave=tipo+t+'.'+brasaoChave(b),pronta=heraldicaUrls.get(chave);if(pronta)return pronta
  const c=(tipo==='e'?estandarteTela:brasaoTela)(b,t)
  return c?heraldicaGuardar(heraldicaUrls,chave,c.toDataURL('image/png')):''
}
const brasaoTexto=b=>'Brasão: '+perfilItem('simbolos',b.simbolo).nome+', '+perfilItem('cores',b.cor1).nome.toLowerCase()+' e '+perfilItem('cores',b.cor2).nome.toLowerCase()
function brasaoImg(b,cls='',t=160,mudo=false){return '<img class="brasao-img '+cls+'" draggable="false" alt="'+(mudo?'':esc(brasaoTexto(b)))+'" src="'+heraldicaUrl('b',b,t)+'">'}
function estandarteImg(b,cls=''){return '<img class="estandarte-img '+cls+'" draggable="false" alt="" src="'+heraldicaUrl('e',b,200)+'">'}
const estiloImg=(id,cls='')=>id&&perfilItem('estilos',id)?'<img class="estilo-img '+cls+'" draggable="false" alt="Estilo '+esc(perfilItem('estilos',id).nome)+'" src="'+(textures.get('estilo_'+id)?.src||'')+'">':''
// Retrato dentro da moldura: a mesma peça em perfil, cabeçalho, ranking e cerimônia.
function retratoMoldura(arte,moldura='ferro',cls='',foto=''){
  return '<span class="retrato aro-'+moldura+' '+cls+'">'+(foto?'<img class="retrato-rosto pf-foto" alt="" draggable="false" src="'+foto+'">':portrait(arte,'retrato-rosto'))+'<img class="retrato-moldura" draggable="false" alt="" src="'+(textures.get('moldura_'+moldura)?.src||'')+'"></span>'
}

// ---------- panos da cidade nas cores do jogador ----------
// A folha de efeitos traz panos vermelhos com coroa dourada, que é o brasão padrão. Outro brasão tinge uma cópia só dos
// panos, uma vez, e troca a coroa pelo símbolo escolhido. Medidas da coroa em cada tipo: caixa, centro e tamanho.
const PANO_MARCA={pano0:[24,45,78,88,52,67,46,1],pano1:[32,35,70,62,51,49,25,1],pano2:[33,64,69,115,51,93,42,.66],pano3:[25,71,61,116,44,94,42,.66]}
const PANO_INCLINA={pano0:[.03,0,.01,.08,.05,.06,.01,-.05,-.06,-.04,.05,.02],pano1:[.1,.09,.13,.14,.14,.05,-.03,-.1,-.08,-.02,.1,.11],pano2:[-.72,-.66,-.64,-.58,-.53,-.5,-.66,-.81,-.91,-.82,-.81,-.74],pano3:[.63,.63,.66,.73,.79,.78,.71,.6,.6,.61,.67,.55]}
let panosKey='',panosTela=null
function panosDaCidade(){
  const b=s.perfil?.brasao||BRASAO_PADRAO,key=[b.simbolo,b.cor1,b.cor2].join()
  if(key===panosKey)return panosTela
  const folha=liveArt('cidade_fx');if(!folha||!textures.get('simbolo_'+b.simbolo)?.naturalWidth)return null
  panosKey=key
  if(key===[BRASAO_PADRAO.simbolo,BRASAO_PADRAO.cor1,BRASAO_PADRAO.cor2].join())return panosTela=null
  const c1=corRgb(corHex(b.cor1)),c2=corRgb(corHex(b.cor2)),simbolo=heraldicaTingir('simbolo_'+b.simbolo,corHex(b.cor2),96),telas={}
  for(const id of Object.keys(PANO_MARCA)){
    const [sx,sy,fw,fh,n,col]=CITY_FX[id],w=fw*col,h=fh*Math.ceil(n/col),c=heraldicaTela(w,h),x=c.getContext('2d',{willReadFrequently:true})
    const [bx0,by0,bx1,by1,mx,my,lado,ex]=PANO_MARCA[id]
    x.drawImage(folha,sx,sy,w,h,0,0,w,h)
    const d=x.getImageData(0,0,w,h),p=d.data
    for(let y=0,i=0;y<h;y++)for(let q=0;q<w;q++,i+=4){
      if(p[i+3]<8)continue
      const r=p[i],g=p[i+1],a=p[i+2],ouro=g-a>.24*r&&g>.55*r,fx=q%fw,fy=y%fh
      if(!ouro&&r<g*1.22)continue
      const coroa=fx>=bx0&&fx<=bx1&&fy>=by0&&fy<=by1,[m,v]=ouro&&!coroa?[c2,r/205]:[c1,ouro?.98:r/138],k=Math.min(1.45,v)
      for(let e=0;e<3;e++)p[i+e]=Math.min(255,m[e]*k+(k>1?(k-1)*50:0))
    }
    x.putImageData(d,0,0)
    for(let q=0;q<n;q++){
      const ox=(q%col)*fw,oy=Math.floor(q/col)*fh
      x.save();x.beginPath();x.rect(ox,oy,fw,fh);x.clip();x.globalCompositeOperation='source-atop'
      x.transform(ex,PANO_INCLINA[id][q]*ex,0,1,ox+mx,oy+my);x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=2
      if(simbolo)x.drawImage(simbolo,-lado/2,-lado/2,lado,lado);x.restore()
    }
    telas[id]=c
  }
  return panosTela=telas
}
