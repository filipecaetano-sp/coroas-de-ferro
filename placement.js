// Escolha de lote para construir ou mudar: os lotes livres acendem; tocar num deles seleciona.
let placement=null,placementBusy=false
function drawPreview(){
  if(!placement)return
  const {i,lot}=placement,p=low?.5:.5+.5*Math.sin(time/360)
  for(const l of CITY_LOTS){
    if(!placeFit(s,i,l.id)||!onCamera(...lotCenter(l.id),120))continue
    traceShape(lotShape(l.id,1.03));const eu=l.id===lot
    g.fillStyle=eu?'rgba(255,214,120,.26)':'rgba(120,214,132,'+(.12+.10*p)+')';g.fill();g.lineWidth=(eu?3:2)/Math.max(.6,z);g.strokeStyle=eu?'#ffe09a':'rgba(176,240,176,.8)';g.stroke()
  }
  if(!cityLot(lot))return
  const art=cityBuildingArt(i,s.levels[i]||1),[x,y,w]=artBox(art,i,lot)
  g.save();g.globalAlpha=.86;stamp(art,x,y,w);g.restore()
}
function buildAction(i){
  if(s.levels[i])return cmd('build',{i})
  if(i===12)return cmd('build',{i,lot:FIXED_LOT})
  // Lote já tocado na cidade: a obra começa direto nele.
  if(chosenLot&&placeFit(s,i,chosenLot)&&!plan(s,i).req.length){const lot=chosenLot;chosenLot=null;lotPick=null;return cmd('build',{i,lot}).then(ok=>{if(ok){closeAll();const [x,y]=lotCenter(lot);glideTo(x,y)}return ok})}
  startPlacement(i,false)
}
function startPlacement(i,move=false){
  if(placementBusy)return
  if(move&&(i===0||i===12))return toast('Esta estrutura tem posição fixa na fortaleza.')
  if(i===12&&!move)return buildAction(i)
  const d=plan(s,i),ocupada=!freeBuildQueue(s)||s.jobs.some(j=>j.kind==='build'&&j.i===i)
  if(!move&&(d.req.length||ocupada||d.cost.some((v,k)=>v>s.r[k])))return toast(d.req.length?errors.REQUIREMENT:ocupada?errors.QUEUE_BUSY:errors.INSUFFICIENT_RESOURCES)
  if(move&&(!s.levels[i]||s.jobs.some(j=>j.kind==='build'&&j.i===i)))return toast(errors.REQUIREMENT)
  const lot=move?(CITY_LOTS.find(l=>l.id!==s.layout[i]&&placeFit(s,i,l.id))?.id??null):suggestParcel(s,i)
  if(lot===null)return toast(move?'Não há outro lote livre para esta construção. O Castelo libera mais lotes ao evoluir.':lotMessage(i)||'Não há lote livre para esta construção.')
  closeAll();closeRing();world=0;lotPick=null
  placement={i,lot:move?(s.layout[i]>0?s.layout[i]:lot):lot,move}
  const [x,y]=lotCenter(placement.lot);glideTo(x,y+40,Math.min(cams[0][2],1))
  cityKey='';lastHud='';hud();refreshPlacement()
}
function refreshPlacement(){
  const bar=$('#placementBar');bar.hidden=!placement
  document.body.classList.toggle('placing',!!placement)
  if(!placement){bar.innerHTML='';return}
  const {i,lot,move}=placement,ok=placeFit(s,i,lot)&&!(move&&lot===s.layout[i])
  if(!bar.firstChild)bar.innerHTML='<div class="placement-top"><div class="placement-copy"><strong id="placementName"></strong><small id="placementStatus" aria-live="polite"></small></div></div><div class="placement-actions"><button id="cancelPlace" onclick="cancelPlacement()">✕ Cancelar</button><button id="confirmPlace" onclick="confirmPlacement()">✓ Confirmar</button></div>'
  $('#placementName').textContent=(move?'Mover ':'')+names[i]+' · '+lotName(lot)
  const nivel=requiredCityLevel(lot)
  $('#placementStatus').textContent=ok?'Lote livre · toque em outro para trocar':move&&lot===s.layout[i]?'Toque em um lote livre':cityLot(lot)?.uso!==lotUse(i)?(lotUse(i)==='produtivo'?'Este lote é das estruturas principais':'Este lote é de produção e tendas'):nivel>s.levels[0]?'Lote bloqueado · requer Castelo nível '+nivel:'Lote ocupado · escolha outro'
  $('#placementStatus').className=ok?'place-ok':'place-bad'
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
  if(result){cancelPlacement();saveCam();toast(move?'Construção reposicionada':'Obra iniciada')}
  else refreshPlacement()
}
