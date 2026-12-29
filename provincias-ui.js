// Províncias na tela: tinta do chão, divisas, nomes, marcos, minimapa e o painel que leva de uma a outra.
// O traçado das divisas vem pronto da montagem (realmSetores.contornos); aqui só se desenha o que está à vista.
const provinciaCaminhos=[]
function provinciaCaminho(i){
  return provinciaCaminhos[i]??=(()=>{
    const p=new Path2D(),caixa=[Infinity,Infinity,-Infinity,-Infinity]
    for(const l of realmSetores.contornos[i]){for(let k=0;k<l.length;k+=2){k?p.lineTo(l[k],l[k+1]):p.moveTo(l[k],l[k+1]);caixa[0]=Math.min(caixa[0],l[k]);caixa[1]=Math.min(caixa[1],l[k+1]);caixa[2]=Math.max(caixa[2],l[k]);caixa[3]=Math.max(caixa[3],l[k+1])}p.closePath()}
    return {p,caixa}
  })()
}
const temContornos=()=>typeof realmSetores!=='undefined'&&!!realmSetores.contornos&&typeof Path2D==='function'
const provinciasVista=(cx,cy,r,b)=>PROVINCIAS.map((_,i)=>i).filter(i=>{const c=provinciaCaminho(i).caixa;return c[0]<cx+r&&c[2]>cx-r&&c[1]<cy+b&&c[3]>cy-b})
// Identidade do chão: cada terra tem o seu tom, aplicado sobre o capim antes de estradas e construções.
function provinciaChao(cx,cy,r,b){
  if(!temContornos())return
  const longe=z<.13
  g.save()
  for(const i of provinciasVista(cx,cy,r,b)){
    g.fillStyle='rgba('+PROVINCIAS[i].tinta+','+(longe?.34:.24)+')';g.globalCompositeOperation='source-over';g.fill(provinciaCaminho(i).p,'evenodd')
  }
  g.restore()
}
// Divisa discreta: um brilho da cor de cada terra para dentro e uma linha fina tracejada no limite.
function provinciaDivisas(cx,cy,r,b){
  if(!temContornos())return
  const l=provinciasVista(cx,cy,r,b);if(l.length<2)return
  g.save();g.lineJoin='round'
  for(const i of l){
    const c=provinciaCaminho(i)
    g.save();g.clip(c.p,'evenodd');g.strokeStyle=PROVINCIAS[i].cor;g.globalAlpha=z<.13?.42:.2;g.lineWidth=Math.max(26,9/z);g.stroke(c.p)
    g.globalAlpha=z<.13?.5:.16;g.lineWidth=Math.max(9,3.4/z);g.stroke(c.p);g.restore()
  }
  g.globalAlpha=z<.13?.75:.5;g.strokeStyle='#241c10';g.lineWidth=Math.max(2.4,1.3/z);g.setLineDash([Math.max(16,7/z),Math.max(12,5/z)])
  for(const i of l)g.stroke(provinciaCaminho(i).p)
  g.restore()
}
// Nome da terra sobre o mapa: grande e espaçado de longe; some quando a câmera desce até as cidades.
const provinciaLetra=escala=>Math.max(10.5,Math.min(21,8.5+escala*150))
// Duas linhas de longe: o último nome embaixo.
const provinciaPartes=(nome,escala)=>{const i=nome.lastIndexOf(' ');return escala<.03&&i>0&&nome.length>11?[nome.slice(0,i),nome.slice(i+1)]:[nome]}
const provinciaRotulada=escala=>temContornos()&&escala<=.2&&(size*160+400)*escala>=W*.5
// Área de cada nome na tela: selos do mapa descem para baixo dela em vez de tapar a leitura.
function provinciaCaixas(cx,cy,escala){
  if(!provinciaRotulada(escala))return []
  const px=provinciaLetra(escala)
  let r=PROVINCIAS.map((p,i)=>{const [x,y]=project(provinciaMeio(i)),l=provinciaPartes(p.nome,escala);return provinciaDesvia([W/2+(x-cx)*escala,H/2+(y-cy)*escala,Math.max(...l.map(t=>t.length))*px*.68,l.length*px*1.12])})
  // Botões empurram para dentro e vizinhos empurram de volta: algumas voltas bastam para os dois se acertarem.
  for(let v=0;v<7;v++)r=provinciaAfasta(r).map(provinciaDesvia)
  return r
}
// Nomes que se encontram depois do desvio se afastam um do outro, mais no sentido em que falta menos. Peso contínuo: nunca salta.
function provinciaAfasta(l){
  for(let i=1;i<l.length;i++)for(let k=0;k<i;k++){
    const a=l[k],b=l[i],x=(a[2]+b[2])/2+4-Math.abs(a[0]-b[0]),y=(a[3]+b[3])/2+3-Math.abs(a[1]-b[1]);if(x<=0||y<=0)continue
    const w=y*y/(x*x+y*y),dx=x*w*(b[0]<a[0]?-1:1),dy=y*(1-w)*(b[1]<a[1]?-1:1)
    a[0]-=dx/2;b[0]+=dx/2;a[1]-=dy/2;b[1]+=dy/2
  }
  return l
}
// Nome sob botão, minimapa ou borda desliza de lado até caber. O empurrão cresce aos poucos com a sobreposição, sem salto ao arrastar.
function provinciaDesvia([u,v,w,h]){
  if(u<-w||u>W+w||v<0||v>H)return [u,v,w,h]
  let esq=0,dir=0
  for(const r of typeof realmBlockers==='undefined'?[]:realmBlockers){
    if(r.width>W*.6||r.height>H*.6)continue
    const k=Math.max(0,Math.min(1,(Math.min(v+h/2,r.bottom+5)-Math.max(v-h/2,r.top-5))/(h*.55)));if(!k)continue
    if((r.left+r.right)/2>W/2)esq=Math.max(esq,(u+w/2-r.left+7)*k);else dir=Math.max(dir,(r.right+7-u+w/2)*k)
  }
  if(esq>0&&u-esq-w/2>4)u-=esq;else if(dir>0&&u+dir+w/2<W-4)u+=dir
  const meio=w/2+6;if(u<meio)u+=(meio-u)*Math.max(0,Math.min(1,u*2/w));else if(u>W-meio)u-=(u-W+meio)*Math.max(0,Math.min(1,(W-u)*2/w))
  return [u,v,w,h]
}
function provinciaRotulos(cx,cy,escala){
  if(!provinciaRotulada(escala))return
  const k=Math.min(1,(.2-escala)/.05),px=provinciaLetra(escala),perto=provinciaDe(inverse(cx,cy).map(v=>Math.max(0,Math.min(size-1,v)))),lugares=provinciaCaixas(cx,cy,escala)
  g.save();g.textAlign='center';g.textBaseline='middle';g.lineJoin='round'
  PROVINCIAS.forEach((p,i)=>{
    const [u,v]=lugares[i]
    if(u<-90||u>W+90||v<40||v>H-60)return
    const partes=provinciaPartes(p.nome,escala)
    g.font='700 '+px+'px "Coroas Serifa",Georgia,serif';if('letterSpacing' in g)g.letterSpacing=(px*.08).toFixed(1)+'px'
    g.globalAlpha=k*(i===perto?1:.86)
    partes.forEach((t,n)=>{const yy=v+(n-(partes.length-1)/2)*px*1.12;g.lineWidth=px*.3;g.strokeStyle='#1a130ad0';g.strokeText(t,u,yy);g.fillStyle=i===perto?'#ffe9b0':p.cor;g.fillText(t,u,yy)})
  })
  if('letterSpacing' in g)g.letterSpacing='0px'
  g.restore()
}
// Meio visual da província (para nome e enquadramento): média das casas, calculada uma vez pelo contorno.
const provinciaMeios=[]
function provinciaMeio(i){
  return provinciaMeios[i]??=(()=>{
    if(!i||!temContornos())return i?PROVINCIA_SEDES[i]:[capital[0]+34,capital[1]+30]
    let a=0,x=0,y=0;const l=realmSetores.contornos[i][0]
    for(let k=0;k<l.length;k+=2){const n=(k+2)%l.length,c=l[k]*l[n+1]-l[n]*l[k+1];a+=c;x+=(l[k]+l[n])*c;y+=(l[k+1]+l[n+1])*c}
    return inverse(x/(3*a),y/(3*a))
  })()
}
// Marco no mapa: construção própria de cada província; paragens menores usam o seu tipo.
const MARCO_LARGURA={sede:250,torre:112,arco:132,obelisco:92,pedras:136,ruina:128}
function marcoPinta(m,x,y){
  const id=typeof textures!=='undefined'&&textures.has?.(m.arte)?m.arte:m.sede?'map_ruins':'map_ruins',w=m.sede?MARCO_LARGURA.sede:MARCO_LARGURA[m.arte.slice(8)]||120
  const h=place(id,x,y+22,id===m.arte?w:w*.62)
  hitSprites.push([...screen(x,y+22),w*z,(h||w*.7)*z,id,()=>marcoUI(m)])
  return h
}

// ---------- minimapa ----------
const reinoMiniaturas=new Map()
function reinoMiniatura(w,sel=-1,nomes=false){
  const chave=w+'|'+sel+'|'+nomes+'|'+(s?s.base:'')+'|'+(s?governors(s).map(b=>b.base).join(';'):'');if(reinoMiniaturas.has(chave))return reinoMiniaturas.get(chave)
  const c=document.createElement('canvas'),k=w/(size*160),h=Math.round(w/2);c.width=w;c.height=h
  const q=c.getContext('2d');q.save();q.scale(k,k);q.translate(size*80,0)
  if(temContornos())for(let i=0;i<PROVINCIAS.length;i++){
    const p=provinciaCaminho(i).p;q.fillStyle='#55643a';q.fill(p,'evenodd');q.fillStyle='rgba('+PROVINCIAS[i].tinta+',.72)';q.fill(p,'evenodd')
    if(i===sel){q.fillStyle='rgba(255,236,170,.42)';q.fill(p,'evenodd')}
    q.lineWidth=1.1/k;q.strokeStyle='#241c10c8';q.stroke(p)
  }
  if(temContornos()&&sel>=0){q.lineWidth=2.6/k;q.strokeStyle='#ffe39a';q.lineJoin='round';q.stroke(provinciaCaminho(sel).p)}
  q.restore()
  const ponto=(p,cor,r,forma)=>{const [x,y]=project(p),u=(x+size*80)*k,v=y*k;q.beginPath();if(forma)for(const [a,b] of [[0,-1.5],[1.3,0],[0,1.5],[-1.3,0]])q.lineTo(u+a*r,v+b*r);else q.arc(u,v,r,0,7);q.closePath();q.fillStyle=cor;q.fill();q.lineWidth=Math.max(.6,r*.35);q.strokeStyle='#1b140c';q.stroke()}
  const r=Math.max(1.3,w/150)
  if(nomes)for(const m of MARCOS)if(m.sede)ponto(m.p,'#e9ddbd',r*.8,true)
  if(s)for(const b of governors(s))if(b!==s)ponto(b.base,allied(s,b)?'#7ce0d4':'#e07a5c',r*.8)
  ponto(capital,'#a9e8c6',r*1.5,true);if(s)ponto(s.base,'#ffcf4f',r*1.3)
  if(nomes){
    q.textAlign='center';q.textBaseline='middle';q.font='700 '+Math.round(w/44)+'px "Coroas Serifa",Georgia,serif';q.lineJoin='round'
    PROVINCIAS.forEach((p,i)=>{const [x,y]=project(provinciaMeio(i)),l=provinciaPartes(p.nome,0),a=w/40;l.forEach((t,n)=>{const u=(x+size*80)*k,v=y*k+(n-(l.length-1)/2)*a+(i?0:a*1.2);q.lineWidth=w/150;q.strokeStyle='#160f08d8';q.strokeText(t,u,v);q.fillStyle=i===sel?'#fff2c4':'#f0e2bd';q.fillText(t,u,v)})})
  }
  if(reinoMiniaturas.size>16)reinoMiniaturas.clear()
  reinoMiniaturas.set(chave,c);return c
}
const reinoMiniNo=p=>{const [x,y]=project(p);return [(x+size*80)/(size*160)*100,y/(size*80)*100]}
let miniChave=''
function miniAtualiza(){
  const b=document.querySelector('#mini');if(!b||!s)return
  let c=b.querySelector('canvas');const k=s.base+'|'+governors(s).map(b=>b.base).join(';')
  if(!c||miniChave!==k){const n=reinoMiniatura(204);const q=document.createElement('canvas');q.width=n.width;q.height=n.height;q.getContext('2d').drawImage(n,0,0);c?c.replaceWith(q):b.prepend(q);miniChave=k}
}

// ---------- painel ----------
let provinciaVista=0
function provinciasUI(i=provinciaDe(world?inverse(cams[1][0],cams[1][1]).map(v=>Math.max(0,Math.min(size-1,v))):s.base)){
  provinciaVista=i
  show(()=>{
    const p=PROVINCIAS[provinciaVista],i=provinciaVista,n=realmSetores.censo[i],meu=provinciaDe(s.base)===i,gente=governors(s).filter(b=>provinciaDe(b.base)===i),chefes=(s.cacadas?.chefes||[]).filter(c=>c.vida>0&&(c.prov?c.prov===i:provinciaDe(c.p)===i)),sede=PROVINCIA_SEDES[i],lugares=MARCOS.filter(m=>m.provincia===i)
    const por=v=>(v/n.casas*1000).toFixed(0)
    return ['Províncias do reino',
      '<div class="pv-mapa" onclick="provinciaToque(event)" role="img" aria-label="Mapa das dez províncias; toque para escolher"><img alt="" src="'+reinoMiniatura(680,i,true).toDataURL('image/webp',.9)+'"></div>'+
      '<div class="pv-lista">'+PROVINCIAS.map((q,k)=>'<button class="pv-aba'+(k===i?' ativo':'')+'" style="--pv:'+q.cor+'" onclick="provinciasUI('+k+')">'+esc(q.nome)+'</button>').join('')+'</div>'+
      '<section class="pv-ficha" style="--pv:'+p.cor+'"><h3>'+esc(p.nome)+(meu?' <em>sua terra</em>':'')+'</h3><p class="pv-lema">'+esc(p.lema)+'</p><p>'+esc(p.terra[0].toUpperCase()+p.terra.slice(1))+'.</p>'+
      '<div class="pv-dados">'+[[worldArt(0,5),'Florestas',n.pontos[0]],[worldArt(1,5),'Trigais',n.pontos[1]],[worldArt(2,5),'Pedreiras',n.pontos[2]],[worldArt(3,5),'Minas',n.pontos[3]]].map(([a,t,v])=>'<div>'+portrait(a,'pv-arte')+'<b>'+v.toLocaleString('pt-BR')+'</b><small>'+t+'</small></div>').join('')+'</div>'+
      '<small>'+n.casas.toLocaleString('pt-BR')+' casas · '+n.acampamentos.toLocaleString('pt-BR')+' acampamentos · '+n.fortes.toLocaleString('pt-BR')+' fortes · recursos em '+por(n.pontos.reduce((a,b)=>a+b,0))+' de cada mil casas · cidades: '+(gente.length?gente.map(b=>esc(b===s?reinoNome(s):b.cityName||lordOf(b))).slice(0,6).join(', ')+(gente.length>6?' e mais '+(gente.length-6):''):'nenhuma ainda, há espaço para fundar')+'</small></section>'+
      (chefes.length?chefes.map(c=>btn(cacaNome(c.e)+' · nível '+c.n+'<small>Desperto em '+esc(p.nome)+' · '+Math.ceil(distance(c.p,s.base))+' casas da sua cidade</small>','center(['+c.p+'])')).join(''):'')+
      '<div class="pv-lugares">'+(i?'':btn('Capital Imperial<small>Centro do reino, protegido fora da disputa</small>','focusCapital()'))+lugares.map(m=>btn(esc(m.nome)+'<small>'+(m.sede?'Marco da província':'Paragem')+' · '+m.p.join(', ')+' · '+Math.ceil(distance(m.p,s.base))+' casas</small>','center(['+m.p+'])')).join('')+'</div>'+
      row(go('Ver a província','provinciaIr('+i+')'),btn('Reino inteiro','focusRealm()'))+btn('Buscar alvos nesta província','buscaUI({provincia:'+i+'})')+btn('Coordenadas e favoritos',"buscaAba='lugares';show(buscaPainel)")]
  },true,'provinciasUI')
}
function provinciaToque(e){
  const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*size*160-size*80,y=(e.clientY-r.top)/r.height*size*80,p=inverse(x,y)
  if(inRealm(p))provinciasUI(provinciaDe(p))
}
function provinciaIr(i){
  const c=temContornos()?provinciaCaminho(i).caixa:null,[x,y]=project(provinciaMeio(i))
  cams[1]=[x,y,c?Math.max(.02,Math.min(.12,Math.min((W-20)/(c[2]-c[0]),(H-220)/(c[3]-c[1])))):.06];switchMap(1);saveCam()
}
function marcoUI(m){
  const p=PROVINCIAS[m.provincia],arte=typeof textures!=='undefined'&&textures.has?.(m.arte)?m.arte:'map_ruins'
  show(()=>[m.nome,'<section class="pv-ficha" style="--pv:'+p.cor+'"><div class="pv-marco">'+portrait(arte,'pv-marco-arte')+'</div><h3>'+esc(p.nome)+'</h3><p class="pv-lema">'+esc(p.lema)+'</p><p>'+(m.sede?'Marco da província. ':'Paragem conhecida dos viajantes. ')+esc(p.terra[0].toUpperCase()+p.terra.slice(1))+'.</p><small>'+m.p.join(', ')+' · '+Math.ceil(distance(m.p,s.base))+' casas da sua cidade · terreno preservado: não recebe cidade nem forte</small></section>'+
    row(go('Conhecer a província','provinciasUI('+m.provincia+')'),btn('Centralizar aqui','center(['+m.p+'])'))+(cacaLiberada()?btn('Procurar criaturas perto daqui',"buscaUI({categoria:'monstros',provincia:"+m.provincia+"})"):'')],true,'marcoUI')
}
// Aviso de travessia: quando a câmera passa para outra terra, o nome dela aparece por um instante.
let provinciaAtual=-1,provinciaAvisoEm=0
function provinciaTravessia(p){
  if(!world||cams[1][2]<.13)return
  const i=provinciaDe(p.map(v=>Math.max(0,Math.min(size-1,v))));if(i===provinciaAtual)return
  const antes=provinciaAtual;provinciaAtual=i;if(antes<0||document.querySelector('dialog[open],.sobretela'))return
  let el=document.querySelector('#provincia-aviso');if(!el){el=document.createElement('div');el.id='provincia-aviso';el.setAttribute('role','status');document.body.append(el)}
  el.innerHTML='<b>'+esc(PROVINCIAS[i].nome)+'</b><span>'+esc(PROVINCIAS[i].lema)+'</span>';el.style.setProperty('--pv',PROVINCIAS[i].cor)
  el.classList.remove('mostra');void el.offsetWidth;el.classList.add('mostra');clearTimeout(provinciaAvisoEm);provinciaAvisoEm=setTimeout(()=>el.classList.remove('mostra'),2600)
}
