// Escolha de lote para construir ou mudar: os lotes livres acendem; tocar num deles seleciona.
let placement=null,placementBusy=false
// Situação de um lote para a construção em posicionamento: é o que a grade pinta e o que o texto explica.
function loteSituacao(i,id){
  const l=cityLot(id),dono=lotOwner(s,id)
  if(placement?.move&&id===s.layout[i])return 'atual'
  if(placeFit(s,i,id))return 'livre'
  if(dono>=0)return 'ocupado'
  return s.levels[0]<l.nivel?'bloqueado':'outro'
}
// [preenchimento, borda, opacidade do preenchimento, opacidade da borda]
const LOTE_COR={livre:['96,220,120','196,255,196',.24,1],atual:['255,214,120','255,224,154',.22,.9],ocupado:['176,58,32','255,148,112',.34,.9],bloqueado:['16,13,10','196,170,126',.50,.7],outro:['52,58,68','190,190,180',.34,.6]}
function drawPreview(){
  if(!placement)return
  const {i,lot,arrasto}=placement,p=low?.5:.5+.5*Math.sin(time/360),fino=1/Math.max(.6,z)
  if(arrasto)arrastoBorda(arrasto)
  for(const l of CITY_LOTS){
    if(!onCamera(...lotCenter(l.id),120))continue
    const q=loteSituacao(i,l.id),eu=l.id===lot,[f,b,cheio,borda]=LOTE_COR[q],serve=q==='livre'||q==='atual'
    traceShape(lotShape(l.id,eu?1.05:1.01))
    g.fillStyle=eu?serve?'rgba(255,214,120,.34)':'rgba(196,60,36,.40)':'rgba('+f+','+(cheio+(q==='livre'?.12*p:0))+')';g.fill()
    g.lineWidth=(eu?3.4:q==='livre'?2.6:1.6)*fino;g.strokeStyle=eu?serve?'#ffe6a8':'#ff9a7c':'rgba('+b+','+borda+')'
    if(q==='atual'&&!eu)g.setLineDash([8*fino,6*fino])
    g.stroke();g.setLineDash([])
    // De perto, o cadeado diz o que ainda não abriu.
    if(q==='bloqueado'&&z>=.34){const im=cadeado(),[cx,cy]=lotCenter(l.id);if(im)g.drawImage(im,cx-10,cy-13,20,24)}
  }
  const art=cityBuildingArt(i,s.levels[i]||1)
  if(arrasto){
    // O prédio acompanha o dedo; o lote de baixo mostra onde ele cairia.
    const base=cityLot(s.layout?.[i])||cityLot(lot);if(!base)return
    const [bx,by,w]=artBox(art,i,base.id),[cx,cy]=lotCenter(base.id),[x,y]=arrastoPonto(arrasto)
    g.save();g.globalAlpha=.3;oval('#1a1208',x,y+4,w*.40,w*.18);g.globalAlpha=.93;stamp(art,x+bx-cx,y+by-cy-10,w);g.restore();return
  }
  if(!cityLot(lot))return
  const [x,y,w]=artBox(art,i,lot)
  g.save();g.globalAlpha=.86;stamp(art,x,y,w);g.restore()
}
// ---------- arrastar com o dedo ou o mouse ----------
// Segurar uma construção entra na mudança com ela já presa ao dedo. Soltar não confirma nada: o botão Confirmar grava, Cancelar
// devolve tudo ao que era. Nenhuma outra construção sai do lugar.
const arrastoPonto=a=>{const [x,y]=worldPoint(a.x,a.y);return [x+a.dx,y+a.dy]}
function arrastoLote(){
  const a=placement?.arrasto;if(!a)return
  const id=lotAt(...arrastoPonto(a),1.5)
  if(id&&id!==placement.lot){placement.lot=id;if(placeFit(s,placement.i,id))vibrar(8);refreshPlacement()}
}
// Dedo perto da margem: a cidade anda devagar para alcançar lotes fora da tela.
function arrastoBorda(a){
  const m=54,vx=a.x<m?a.x-m:a.x>W-m?a.x-(W-m):0,vy=a.y<m+56?a.y-(m+56):a.y>H-m-120?a.y-(H-m-120):0
  if(!vx&&!vy||!a.andou)return
  const k=.16/z;cams[0][0]+=Math.max(-m,Math.min(m,vx))*k;cams[0][1]+=Math.max(-m,Math.min(m,vy))*k;clampTownCamera();arrastoLote()
}
function arrastoPegar(e){
  if(!placement||placementBusy)return false
  const l=cityLot(placement.lot);if(!l)return false
  const [x,y]=worldPoint(e.x,e.y),[cx,cy]=lotCenter(l.id),art=cityBuildingArt(placement.i,s.levels[placement.i]||1),[bx,by,w]=artBox(art,placement.i,l.id)
  if(Math.abs(x-bx)>w*.5||y>by+20||y<by-artHeight(art,w)*.95)return false
  placement.arrasto={id:e.pointerId,x:e.x,y:e.y,dx:cx-x,dy:cy-y,andou:false,antes:placement.lot};return true
}
function arrastoMover(e){const a=placement?.arrasto;if(!a||a.id!==e.pointerId)return false;if(Math.hypot(e.x-a.x,e.y-a.y)>0)a.andou=true;a.x=e.x;a.y=e.y;arrastoLote();return true}
// Fim do gesto. Lugar que não serve não prende o prédio: ele volta para o último lote válido.
function arrastoSoltar(cancelado=false){
  const a=placement?.arrasto;if(!a)return false
  placement.arrasto=null
  const serve=id=>placeFit(s,placement.i,id)||placement.move&&id===s.layout[placement.i]
  if(cancelado||!serve(placement.lot)){if(!cancelado&&a.andou)toast('Esse lugar não serve: '+loteMotivo(placement.i,placement.lot).toLowerCase());placement.lot=a.antes}
  refreshPlacement();return true
}
// Toque longo numa construção. Estrutura fixa ou em obra explica por que não sai do lugar.
function arrastoIniciar(i,e){
  if(i===0||i===12){vibrar(20);toast(names[i]+' tem posição fixa na fortaleza e não pode ser movid'+(i?'a.':'o.'));return}
  if(s.jobs.some(j=>j.kind==='build'&&j.i===i)){vibrar(20);toast('Espere a obra terminar para mover '+names[i]+'.');return}
  if(!s.layout||!s.levels[i])return
  startPlacement(i,true,true);if(!placement)return
  vibrar(30);tocar('pegar');if(cityLot(placement.lot)&&!arrastoPegar(e)){const [x,y]=worldPoint(e.x,e.y),[cx,cy]=lotCenter(placement.lot);placement.arrasto={id:e.pointerId,x:e.x,y:e.y,dx:cx-x,dy:cy-y,andou:false,antes:placement.lot}}
}
function loteMotivo(i,lot){
  const l=cityLot(lot);if(!l)return 'Toque em um lote livre'
  const q=loteSituacao(i,lot)
  return q==='bloqueado'?'Lote bloqueado, requer castelo nível '+l.nivel:l.uso!==lotUse(i)?(lotUse(i)==='produtivo'?'Este lote é das estruturas principais':'Este lote é de produção e tendas'):q==='ocupado'?'Lote ocupado por '+names[lotOwner(s,lot)]:'Lote indisponível'
}
function buildAction(i){
  if(s.levels[i])return cmd('build',{i})
  if(i===12)return cmd('build',{i,lot:FIXED_LOT})
  // Lote já tocado na cidade: a obra começa direto nele. Sem escolha, vai para o melhor terreno livre (suggestParcel); quem quiser
  // outro usa "Escolher outro local" ou segura o prédio pronto para movê-lo.
  const tocado=chosenLot&&placeFit(s,i,chosenLot)?chosenLot:null,lot=tocado??suggestParcel(s,i)
  if(lot===null)return semLote(i)
  if(plan(s,i).req.length)return cmd('build',{i,lot})
  chosenLot=null;lotPick=null
  return cmd('build',{i,lot}).then(ok=>{if(ok){world=0;closeAll();const [x,y]=lotCenter(lot);glideTo(x,y);if(!tocado)toast(names[i]+': obra iniciada '+loteVizinhanca(i,lot))}return ok})
}
// Por que o terreno foi esse, em poucas palavras.
function loteVizinhanca(i,lot){
  const perto=lotUse(i)==='produtivo'&&slotsOf(typeOf(i)).some(k=>k!==i&&s.layout[k]>0&&parcelActive(s,k)&&lotGeo().viz[lot-1].includes(s.layout[k]))
  return perto?'junto de outra do mesmo tipo':'no '+lotName(lot).replace(' · ',', ')
}
// Não há terreno: diz por quê e oferece o que dá para fazer agora.
function semLote(i){
  const irma=slotsOf(typeOf(i)).filter(k=>s.levels[k]>0&&s.levels[k]<MAX_LEVEL&&!s.jobs.some(j=>j.kind==='build'&&j.i===k)).sort((a,b)=>s.levels[a]-s.levels[b])[0]
  show(()=>[names[i],'<p>'+(lotMessage(i)||'Não há terreno livre para esta construção.')+'</p>'+
    (irma===undefined?'':go('Melhorar '+names[irma]+' · nível '+(s.levels[irma]+1),'buildingUI('+irma+')'))+
    (s.levels[0]<MAX_LEVEL?btn('Evoluir o castelo','buildingUI(0)'):'')+btn('Ver construções','construction()')])
}
function startPlacement(i,move=false,segurando=false){
  if(placementBusy)return
  if(move&&(i===0||i===12))return toast(names[i]+' tem posição fixa na fortaleza.')
  if(i===12&&!move)return buildAction(i)
  const d=plan(s,i),ocupada=!freeBuildQueue(s)||s.jobs.some(j=>j.kind==='build'&&j.i===i)
  if(!move&&(d.req.length||ocupada||d.cost.some((v,k)=>v>s.r[k])))return toast(d.req.length?errors.REQUIREMENT:ocupada?errors.QUEUE_BUSY:errors.INSUFFICIENT_RESOURCES)
  if(move&&(!s.levels[i]||s.jobs.some(j=>j.kind==='build'&&j.i===i)))return toast(errors.REQUIREMENT)
  const lot=move?(CITY_LOTS.find(l=>l.id!==s.layout[i]&&placeFit(s,i,l.id))?.id??null):suggestParcel(s,i)
  if(lot===null&&!(move&&segurando))return toast(move?'Não há outro lote livre para esta construção. O Castelo libera mais lotes ao evoluir.':lotMessage(i)||'Não há lote livre para esta construção.')
  closeAll();closeRing();world=0;lotPick=null
  placement={i,lot:move?(s.layout[i]>0?s.layout[i]:lot):lot,move}
  // Com o dedo segurando o prédio, a câmera fica onde está.
  if(!segurando){const [x,y]=lotCenter(placement.lot);glideTo(x,y+40,Math.min(cams[0][2],1))}
  cityKey='';lastHud='';hud();refreshPlacement()
}
function refreshPlacement(){
  const bar=$('#placementBar');bar.hidden=!placement
  document.body.classList.toggle('placing',!!placement)
  if(!placement){bar.innerHTML='';return}
  const {i,lot,move}=placement,ok=placeFit(s,i,lot)&&!(move&&lot===s.layout[i])
  if(!bar.firstChild)bar.innerHTML='<div class="placement-top"><div class="placement-copy"><strong id="placementName"></strong><small id="placementStatus" aria-live="polite"></small></div></div><div class="placement-legenda" aria-hidden="true"><span class="livre">Livre</span><span class="ocupado">Ocupado</span><span class="bloqueado">Bloqueado</span><span class="outro">Outro uso</span></div><div class="placement-actions"><button id="cancelPlace" onclick="cancelPlacement()">Cancelar</button><button id="confirmPlace" onclick="confirmPlacement()">Confirmar</button></div>'
  $('#placementName').textContent=(move?'Mover ':'')+names[i]+' · '+lotName(lot)
    const saida=move&&lot===s.layout[i],haOutro=CITY_LOTS.some(l=>l.id!==s.layout[i]&&placeFit(s,i,l.id))
  $('#placementStatus').textContent=ok?move?'Lote livre · solte e confirme':'Lote livre · arraste ou toque em outro para trocar':saida?haOutro?'Arraste para um lote verde ou toque nele':'Nenhum outro lote livre agora. O castelo libera mais ao evoluir.':loteMotivo(i,lot)
  $('#placementStatus').className=ok?'place-ok':saida?'':'place-bad'
  $('#confirmPlace').disabled=!ok||placementBusy
  $('#cancelPlace').disabled=placementBusy
}
function updatePlacement(px,py){
  if(!placement||placementBusy)return
  const id=lotAt(...worldPoint(px,py),1.35);if(!id||id===placement.lot)return
  placement.lot=id;refreshPlacement()
}
function cancelPlacement(){
  if(placementBusy)return
  placement=null;refreshPlacement();cityKey='';lastHud='';hud()
}
async function confirmPlacement(){
  if(!placement||placementBusy||!placeFit(s,placement.i,placement.lot))return
  placementBusy=true;refreshPlacement()
  const {i,lot,move}=placement;let result=false
  // Uma falha aqui nunca pode deixar os botões travados no modo de escolha.
  try{result=await cmd(move?'relocate':'build',{i,lot})}
  catch(erro){console.error(erro);toast('Não foi possível concluir. Tente novamente.')}
  finally{placementBusy=false}
  if(result){cancelPlacement();saveCam();toast(move?names[i]+' em novo lugar':'Obra iniciada')}
  else refreshPlacement()
}
