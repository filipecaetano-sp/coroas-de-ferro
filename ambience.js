// Decoration and motion stay separate from the economy and save game.
let villageRoutes = new Map(),
  populationRoutes = [],
  cartRoutes = [],
  sceneBirth = performance.now(),
  visualBursts = []
let cinematicLight = localStorage.light !== '0',
  weatherEnabled = localStorage.weather !== '0'
const motionStats = { workers: 0, smoke: 0, water: 0, birds: 0, build: 0, carts: 0, bursts: 0, rain: 0, workDust: 0, population: 0, pedestrians: 0, crowdCandidates: 0, gente: 0 }
const sat = (x) => Math.max(0, Math.min(1, x))
function onCamera(x, y, margin = 90) {
  const [cx, cy] = cams[world]
  return Math.abs(x - cx) <= W / 2 / z + margin && Math.abs(y - cy) <= H / 2 / z + margin
}
function realTime() {
  return Math.min(s.t + Math.max(0, performance.now() - confirmedAt), s.t + 1000)
}
function workFraction(j) {
  return sat((realTime() - j.start) / Math.max(1, j.end - j.start))
}
let climaTeste=null
function labClima(luz,chuva){
  if(!gateway.adminAllowed())return
  climaTeste=luz===null?null:{luz,chuva,ate:performance.now()+60000}
  closeAll()
}
function phaseLight() {
  if(climaTeste&&performance.now()<climaTeste.ate)return climaTeste.luz
  if (low || !cinematicLight) return 0
  // Visual cycle only. Starts at daylight; no impact on production.
  let t = (((time - sceneBirth) % 260000) + 260000) % 260000
  return Math.pow(Math.max(0, Math.sin((t / 260000) * Math.PI * 2 - Math.PI / 2)), 2)
}
// The population is presentation-only, independent from resource/army saves.
function residentCount(level){
  const l=Math.max(1,Math.min(40,Math.floor(Number(level)||1)))
  return 6+Math.round(3194*((l-1)/39)**2.1)
}
// Moradores, operários e carroças andam pelas ruas permanentes, do trono (ou do portão) até cada obra.
function rebuildRoutes(){
  // Quem usa o portão atravessa até a estrada de fora: ninguém para nem dá meia-volta debaixo do arco.
  const net=castleRoads(s),fora=STREET_NODES.find(n=>n[0]===26);villageRoutes=new Map();cartRoutes=[]
  for(const [i,r] of net.routes){
    villageRoutes.set(i,r.map(pathPoint))
    // Carroças não sobem escada: usam só o trecho plano entre o portão e o bairro baixo.
    // Do portão contornam o Largo do Cavaleiro e seguem pela rua do bairro.
    if([1,4,5,6,7].includes(typeOf(i))&&s.levels[i]&&r.at(-1)[2]===0){const no=(u,v)=>STREET_NODES.find(n=>n[0]===u&&n[1]===v&&n[2]===0),k=r.findIndex(p=>p[2]===0&&p[0]===15.4&&Math.abs(p[1])<3),plano=r.filter(p=>p[2]===0),rota=k>=0?[fora,STREET_NODES[CITY_PLAN.saida],no(18.2,-.25),...r.slice(k)]:plano;if(rota.length>2)cartRoutes.push(rota.map(pathPoint))}
  }
  // O povo circula da praça para os bairros; a escadaria do rei fica para a guarda e para as tropas.
  const daPraca=r=>{const k=r.findIndex(p=>p[2]<CITY_PLAN.castelo.h&&p!==r[1]);return k>0&&r.length-k>1?r.slice(k+1):r}
  populationRoutes=[...[...net.routes.values()].map(r=>daPraca(r).map(pathPoint)),[...daPraca(net.gate),fora].map(pathPoint)].map(compileCrowdRoute).filter(r=>r.length>0)
  // Pouca gente de cada vez no caminho da estrada, para o portão abrir e fechar em vez de ficar sempre aberto.
  const estrada=populationRoutes.at(-1);if(estrada)estrada.teto=2
  rotasNevoa=null
}
const night=()=>phaseLight()
const radialSprites = new Map()
function radialTexture(rgb) {
  if (radialSprites.has(rgb)) return radialSprites.get(rgb)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 96
  const ctx = canvas.getContext('2d'),
    gr = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
  gr.addColorStop(0, 'rgba(' + rgb + ',1)')
  gr.addColorStop(0.45, 'rgba(' + rgb + ',.44)')
  gr.addColorStop(1, 'rgba(' + rgb + ',0)')
  ctx.fillStyle = gr
  ctx.fillRect(0, 0, 96, 96)
  radialSprites.set(rgb, canvas)
  return canvas
}
function glow(x, y, r, color, strength) {
  if (strength <= 0) return
  g.save()
  g.globalAlpha = strength
  g.drawImage(radialTexture(color), x - r, y - r, r * 2, r * 2)
  g.restore()
}
// d é a profundidade dos pés (u+v): muros, torres, árvores, estátuas e construções à frente escondem a figura ponto a ponto.
function spriteActor(id, x, y, w, mirror, k, frame = 0, d = null) {
  if (!onCamera(x, y, 35)) return
  const h = id==='motion_hammer'||id==='motion_pickcarry'||id.startsWith('pop_') ? w : w*1.15
  if(d===null)return paintActor(id,x,y,w,mirror,k,frame)
  drawBehind(x-w*.62,y-h,w*1.24,h*1.12,d,()=>paintActor(id,x,y,w,mirror,k,frame),[x-w*.17,y-h*.80,w*.34,h*.80])
}
function paintActor(id, x, y, w, mirror, k, frame) {
  if(id==='motion_hammer'||id==='motion_pickcarry'||id.startsWith('pop_')){
    // The atlas's anatomical pivot is invariant. No whole-body rocking or
    // alpha crossfade between human poses (which would create double limbs).
    // Sombra de contato no chão, puxada para o lado oposto ao sol.
    if(z>=.5)oval('rgba(28,26,18,.26)',x+w*.07,y+w*.012,w*.17,w*.055)
    drawWorkerFrame(id,frame,x,y,w,mirror)
    if(id.startsWith('pop_'))motionStats.pedestrians++
    else motionStats.workers++
    return
  }
  const cycle = low || /^works_(mason|carpenter)_|^workfx_(pick|hammer|cart)/.test(id) ? 0 : Math.sin(time / (id === 'carroca' ? 160 : 92) + k * 2.7)
  oval('#23251745', x + 4, y, w * 0.54, w * 0.16)
  g.save()
  g.translate(x, y - Math.abs(cycle) * (id === 'carroca' ? 0.8 : 1.8))
  g.rotate(cycle * (id === 'carroca' ? 0.012 : 0.035))
  stamp(id, 0, 0, w, mirror)
  g.restore()
  if (id === 'carroca'||id.startsWith('workfx_cart')) motionStats.carts++
  else motionStats.workers++
}
// Original hand-authored sprite sequences. Frame weights encode anticipation,
// fast impact, follow-through and recovery. All clocks are milliseconds.
const hammerEnds=[.07,.14,.21,.28,.35,.42,.49,.55,.59,.63,.67,.71,.78,.85,.92,1]
const pickEnds=[.12,.25,.40,.53,.61,.69,.82,1]
const mod1=n=>((n%1)+1)%1
function motionIndex(phase,ends){
  const n=ends.findIndex(end=>phase<end)
  return n<0?ends.length-1:n
}
function workerClip(role,clock,offset,eco,finishing=false){
  const phase=mod1(clock/(role==='pick'?1420:1180)+offset)
  const id=role==='pick'?'motion_pickcarry':'motion_hammer'
  const frame=eco||finishing?0:motionIndex(phase,role==='pick'?pickEnds:hammerEnds)
  return {id,frame,phase,impact:role==='pick'?.61:.67}
}
// Figuras animadas são copiadas uma vez para um canvas: o WebView descarta imagens decodificadas
// sob pressão de memória e voltaria a decodificá-las no meio da animação.
const liveCache=new Map()
function liveArt(id){
  let c=liveCache.get(id);if(c)return c
  const im=textures.get(id);if(!im)return im
  if(typeof document==='undefined'||!im.naturalWidth)return im
  // Gente aparece com até ~100 px de tela: metade do tamanho original basta, com um quarto da memória.
  const k=/^(pop_|motion_)/.test(id)?.5:1;c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const x=c.getContext('2d');x.imageSmoothingQuality='high';if(/^(pop_|motion_(hammer|pick))/.test(id))x.filter='brightness(1.24) saturate(1.06)';x.drawImage(im,0,0,c.width,c.height);liveCache.set(id,c)
  if(/^(cidade_fx|pop_|motion_)/.test(id)){URL.revokeObjectURL(im.src);textures.set(id,c)}   // folhas de quadros ficam só na cópia
  return c
}
function drawWorkerFrame(id,frame,x,y,w,mirror=false){
  const im=liveArt(id),cw=im.width/4,ch=im.height/4
  const h=w*ch/cw
  const sx=(frame%4)*cw,sy=Math.floor(frame/4)*ch
  g.save()
  if(mirror){g.translate(2*x,0);g.scale(-1,1)}
  // The compiler registers every cell at (50%, 93.75%) by the feet.
  g.drawImage(im,sx,sy,cw,ch,x-w*.5,y-h*.9375,w,h)
  g.restore()
  renderedArt.add(id)
}
function drawDustFrame(frame,x,y,w,alpha,flip=false){
  const im=liveArt('motion_dust'),cw=im.width/4,ch=im.height/4
  const h=w*ch/cw
  if(alpha<.012||w*z<5)return
  g.save()
  g.globalAlpha*=sat(alpha)
  if(flip){g.translate(2*x,0);g.scale(-1,1)}
  g.drawImage(im,(frame%4)*cw,Math.floor(frame/4)*ch,cw,ch,x-w/2,y-h*.86,w,h)
  g.restore()
  renderedArt.add('motion_dust')
  motionStats.workDust=(motionStats.workDust||0)+1
}
// A worksite emits one short, low dust burst, then stays completely clear.
// No continuous fog, accumulated particles, or off-screen simulation.
function workDustWindow(j,phase,clock=time){
  const demolition=j.demolition&&phase===1
  const period=5300+(j.i%5)*260+(phase===3?900:0)
  const duration=phase===3?820:demolition?1500:1180
  const elapsed=((clock+j.i*857)%period+period)%period
  return {elapsed,duration,period,active:elapsed<duration}
}
function workCloud(j,x,y,w,phase,clock=time){
  if(low)return
  const window=workDustWindow(j,phase,clock)
  if(!window.active)return
  const close=z>=.65,finishing=phase===3,removing=j.demolition&&phase===1
  const count=finishing?1:close?(removing?3:2):1
  for(let k=0;k<count;k++){
    const q=(window.elapsed-k*100)/(window.duration-k*100)
    if(q<=0||q>=1)continue
    const idx=(j.i*7+k*3)%4
    // Mostly ground-hugging debris; a second compact billow on dismantling.
    const frame=finishing?12+idx:k===2?idx:8+idx
    const width=w*(.28+.51*q)*(removing?1.13:finishing?.68:1)
    const drift=(k%2?1:-1)*w*.10+w*.12*q
    const fade=Math.sin(q*Math.PI)**1.6
    drawDustFrame(frame,x+drift,y-w*(.045+.12*q),width,fade*(removing?.68:.58),idx%2===1)
  }
}
let workPhaseMotion=new Map()
function animateConstruction(j,x,y,w,actors){
  const phase=constructionPhase(j),[material,machine,trade,count]=constructionPlans[typeOf(j.i)]
  if(j.id!==undefined){
    const id=constructionStage(j,s.levels[j.i]),prev=workPhaseMotion.get(j.id)
    let state=prev
    if(!prev||prev.phase!==phase){
      state={phase,id,last:time,at:time,previous:prev&&time-prev.last<1500?prev.id:null}
      workPhaseMotion.set(j.id,state)
    } else state.last=time
    const f=sat((time-state.at)/900)
    if(!low&&state.previous&&f<1&&workDustWindow(j,phase).active){
      // Dust masks the stage swap without double-image ghosting of buildings.
      drawDustFrame(j.i%4,x,y-w*.18,w*(.36+.30*f),Math.sin(f*Math.PI)*.45)
    }
  }
  // Move the suspended load against the cached static crane rig.
  if(s.levels[j.i]&&machine==='crane'&&(j.demolition?phase===0||phase===1:phase===1||phase===2)){
    const rig=textures.get('works_crane_empty'),load=textures.get('works_crane_load'),
      cw=w*(j.demolition?.30:.35),ch=cw*rig.height/rig.width,rx=x-w*(j.demolition?.32:.31)-cw/2,ry=y-(j.demolition?2:w*.025)-ch,
      pulleyX=rx+cw*.85,pulleyY=ry+ch*.25,travel=low?.48:(.48+Math.sin(time/950+j.i)*.16),
      lw=cw*(load.width/rig.width),lh=lw*load.height/load.width,ly=ry+ch*travel
    path('#775b36',Math.max(.7,cw*.019),pulleyX,pulleyY,pulleyX,ly+1)
    g.drawImage(load,rx+cw*.716,ly,lw,lh)
    renderedArt.add('works_crane_load')
  }
  workCloud(j,x,y,w,phase)
  const n=phase===3||low?1:Math.min(count,z<.65?1:3)
  const t=low?0:time
  for(let k=0;k<n;k++){
    const role=(j.demolition||phase===0||trade==='mason')?(k===1?'hammer':'pick'):'hammer'
    const clip=workerClip(role,t,k*.37+j.i*.173,low,phase===3)
    const px=x+w*[-.29,.29,.015][k],py=y+5+k*5
    // Constant scale throughout each action; the artwork provides articulation.
    const width=Math.min(59,Math.max(35,w*.33))
    actors.push({id:clip.id,frame:clip.frame,x:px,y:py,width,mirror:k===1,offset:k+j.i});vozAlguem('b'+j.id+'_'+k,'construtor',px,py,{parado:true,grupo:n>1?'obra'+j.id:'',alto:width*.85})
    if(!low&&z>=.65&&phase<3&&workDustWindow(j,phase).active){
      const q=(clip.phase-clip.impact)/.27
      if(q>=0&&q<1){
        const strength=Math.sin(q*Math.PI)*.6
        const dx=k===1?-1:1
        drawDustFrame(8+(j.i+k)%4,px+dx*width*.23,py-width*.12,width*(.30+.35*q),strength*.75)
        // A small count of chips, not circles standing in for smoke.
        for(let m=0;m<3;m++){
          const spark=!j.demolition&&j.i===11&&material==='wood'
          oval(spark?'rgba(255,190,71,'+(.70*(1-q))+')':'rgba(172,145,97,'+(.7*(1-q))+')',
            px+dx*(width*.22+q*(5+m*4)),py-4-Math.sin(q*Math.PI)*(5+m*3),.8)
        }
      }
    }
  }
  if(!low&&phase<3&&z>=.65){
    const trip=mod1(t/6200+j.i*.113),returning=trip>=.5,v=returning?2-2*trip:2*trip
    // Short ease at turning points; continuous linear travel over the rest.
    const u=v*v*(3-2*v)
    const cx=x+w*(-.39+.78*u),cy=y+15+Math.sin(u*Math.PI)*4
    const bw=Math.min(54,w*.37)
    if(!j.demolition&&material==='wood'){
      const frame=8+Math.floor(mod1((returning?1-u:u)*w/30)*8)
      actors.push({id:'motion_pickcarry',frame,x:cx,y:cy,width:Math.min(54,Math.max(37,w*.30)),mirror:returning,offset:j.i})
    } else {
      const id=j.demolition&&returning?'workfx_cart_empty':'workfx_cart'+(Math.floor(u*w/10)%2)
      actors.push({id,x:cx,y:cy,width:Math.min(bw,33*textures.get(id).width/textures.get(id).height),mirror:returning,offset:j.i})
    }
  }
}
// A deterministic, analytical crowd. Every resident has a unique route,
// identity, pace and phase, including residents not drawn this frame.
// Bounded visible sampling avoids running thousands of pathfinders each frame.
// Só moradores: quem carrega lança na cidade é soldado de verdade, com posto ou ronda (patio.js).
const populationArt=['pop_cidadao','pop_camponesa','pop_mercador','pop_artesao']
// Ofício de cada figura civil para as vozes da cidade: a roupa decide; o resto vem da semente, sempre igual para a mesma pessoa.
function moradorOficio(arte,semente){
  if(arte==='pop_mercador')return 'mercador'
  if(arte==='pop_artesao')return 'artesao'
  const q=crowdHash(semente+59);return arte==='pop_camponesa'?q<.5?'morador':q<.8?'agricultor':'servo':q<.5?'morador':q<.78?'trabalhador':'servo'
}
// Faixa de cada um ao lado do eixo da rua. Perto da esquina o desvio passa aos poucos de um trecho para o outro (a média dos dois no canto),
// senão a figura pulava de lado a cada curva.
const CROWD_CURVA=16
function crowdDesvio(route,i,local){
  const q=route.segments[i];let nx=-q.dy,ny=q.dx
  const mistura=(o,perto,raio)=>{if(!o||perto>=raio)return;const f=.5*(1-perto/raio);nx+=(-o.dy-nx)*f;ny+=(o.dx-ny)*f}
  const a=route.segments[i-1],b=route.segments[i+1]
  mistura(a,local,Math.min(CROWD_CURVA,q.len/2));mistura(b,q.len-local,Math.min(CROWD_CURVA,q.len/2))
  return [nx,ny]
}
function compileCrowdRoute(points){
  const pts=points.filter((p,i)=>!i||p[0]!==points[i-1][0]||p[1]!==points[i-1][1])
  let length=0
  const segments=[]
  for(let i=1;i<pts.length;i++){
    const [x,y,d]=pts[i-1],[xx,yy,dd]=pts[i],len=Math.hypot(xx-x,yy-y)
    if(!len)continue
    segments.push({x,y,d,dd:(dd-d)/len,dx:(xx-x)/len,dy:(yy-y)/len,len,start:length})
    length+=len
  }
  return {points:pts,segments,length,bounds:[Math.min(...pts.map(p=>p[0])),Math.min(...pts.map(p=>p[1])),Math.max(...pts.map(p=>p[0])),Math.max(...pts.map(p=>p[1]))]}
}
function crowdHash(n){n=Math.imul(n^n>>>16,0x45d9f3b);n=Math.imul(n^n>>>16,0x45d9f3b);return ((n^n>>>16)>>>0)/4294967296}
function crowdAllocation(routes,total){
  const length=routes.reduce((n,r)=>n+r.length,0)
  let cumulative=0,used=0
  return routes.map((r,index)=>{
    cumulative+=r.length
    const boundary=index===routes.length-1?total:Math.round(total*cumulative/Math.max(1,length))
    const count=boundary-used;used=boundary
    return {route:r,index,count}
  })
}
function crowdPose(route,index,person,clock,eco){
  const seed=(index+1)*100003+person*101
  const speed=13+crowdHash(seed+4)*10,stopA=.7+crowdHash(seed+11)*1.3,stopB=.6+crowdHash(seed+7)*1.4
  const travel=route.length/speed,period=2*travel+stopA+stopB
  const t=(mod1(person*.61803398875+crowdHash(index+17)+(eco?0:clock/1000/period)))*period
  const away=t>=travel+stopB,rest=(t>=travel&&t<travel+stopB)||t>=2*travel+stopB
  const d=away?Math.max(0,route.length-(t-travel-stopB)*speed):Math.min(route.length,t*speed)
  let lo=0,hi=route.segments.length-1
  while(lo<hi){const m=(lo+hi+1)>>1;if(route.segments[m].start<=d)lo=m;else hi=m-1}
  const seg=route.segments[lo],local=Math.min(seg.len,Math.max(0,d-seg.start))
  const lane=(crowdHash(seed+13)*2-1)*9,dx=seg.dx*(away?-1:1),dy=seg.dy*(away?-1:1)
  const [nx,ny]=crowdDesvio(route,lo,local),x=seg.x+seg.dx*local+nx*lane,y=seg.y+seg.dy*local+ny*lane
  // A profundidade é a do chão onde os pés estão, igual na ida e na volta.
  const depth=seg.d+seg.dd*local+ny*lane/cellY
  const variety=crowdHash(seed+23),role=variety<.34?0:variety<.63?1:variety<.79?2:3
  const id=populationArt[role],stride=11.5+crowdHash(seed+37)*3
  const gait=mod1((away?route.length-d:d)/stride)
  const rear=dy<-.06
  // Eight forward walk poses, four rear poses, four quiet gesture poses.
  const idlePhase=mod1((eco?0:clock/850)+crowdHash(seed+47))
  const frame=eco?12:rest?12+Math.min(3,Math.floor(idlePhase*4)):rear?8+Math.floor(gait*4):Math.floor(gait*8)
  return {id,frame,x,y,d:depth,mirror:dx<0,width:30+crowdHash(seed+91)*5,offset:seed,rest,rear,person,index}
}
function crowdVisible(route){
  const [cx,cy]=cams[world],mx=W/(2*z)+40,my=H/(2*z)+40,b=route.bounds
  return b[0]<=cx+mx&&b[2]>=cx-mx&&b[1]<=cy+my&&b[3]>=cy-my
}
function crowdBudget(eco,zoom){
  // Mobile-friendly hard ceilings plus less detail in overview/reduced mode.
  const teto=zoom<.5?26:zoom<.85?38:54
  return eco||graphicMode==='eco'?16:Math.round(teto*(graphicMode==='ultra'?1.25:graphicMode==='medium'?.75:1))
}
// Com a névoa fechada, o povo só usa o trecho da rua que já está livre: ninguém entra na nuvem nem sai dela.
let rotasNevoa=null
function rotasDoPovo(){
  const fechadas=typeof nevoaRegioes==='function'?nevoaRegioes():[];if(!fechadas.length)return populationRoutes
  if(fechadas.some(r=>!nevoaAlfa(r)))return []
  const k=fechadas.join();if(rotasNevoa?.k===k)return rotasNevoa.l
  const l=populationRoutes.map(r=>{
    const pts=[r.points[0]];if(nevoaEm(pts[0][0],pts[0][1],40))return null
    for(const q of r.segments){for(let a=12;;a+=12){const f=Math.min(a,q.len),x=q.x+q.dx*f,y=q.y+q.dy*f;if(nevoaEm(x,y,40)){if(f>24)pts.push([x-q.dx*24,y-q.dy*24,q.d+q.dd*(f-24)]);const n=compileCrowdRoute(pts);return n.length>60?Object.assign(n,{teto:r.teto}):null}if(f===q.len)break}pts.push([q.x+q.dx*q.len,q.y+q.dy*q.len,q.d+q.dd*q.len])}
    return r}).filter(Boolean)
  rotasNevoa={k,l};return l
}
function populateVillage(actors,clock=time){
  const count=residentCount(s.levels[0]),routes=rotasDoPovo()
  motionStats.population=count
  motionStats.crowdCandidates=0
  if(!routes.length)return
  const all=crowdAllocation(routes,count),visible=all.filter(r=>r.count&&crowdVisible(r.route))
  const total=visible.reduce((v,r)=>v+r.count,0)
  const budget=Math.min(total,crowdBudget(low,z))
  let cumulative=0,used=0
  for(const entry of visible){
    const {route,index,count}=entry
    cumulative+=count
    const end=Math.round(budget*cumulative/Math.max(1,total)),n=Math.min(end-used,route.teto??Infinity);used=end
    // Stable low-discrepancy prefix: lowering detail does not redistribute
    // positions of retained residents or sync their walking loops.
    for(let person=0;person<n;person++){
      const a=crowdPose(route,index,person,clock,low)
      motionStats.crowdCandidates++
      if(onCamera(a.x,a.y,32)){actors.push(a);vozAlguem('c'+index+'_'+person,moradorOficio(a.id,a.offset),a.x,a.y,{sexo:a.id==='pop_camponesa'?'f':'m',parado:a.rest,alto:a.width*.95})}
    }
  }
}
function villageMotion(atores=[]) {
  motionStats.pedestrians =
    motionStats.workDust =
    motionStats.workers =
    motionStats.carts =
    motionStats.smoke =
    motionStats.water =
    motionStats.birds =
    motionStats.build =
      0
  const actorList = []
  populateVillage(actorList)
  // Guardas, rondas, carroças, colunas, pátio e serviço: patio.js.
  cidadeGente(atores)
  for(const id of workPhaseMotion.keys())if(!s.jobs.some(j=>j.id===id&&j.kind==='build'))workPhaseMotion.delete(id)
  for (const j of s.jobs) {
    if(j.kind!=='build'||(placement?.move&&placement.i===j.i))continue
    const [x,y]=buildingSpot(s,j.i)
    const w=parcelWidth(j.i),inicio=actorList.length,lote=cityLot(s.layout?.[j.i]<0?s.layout[-s.layout[j.i]]:s.layout?.[j.i]),h=j.i===0?CITY_PLAN.castelo.h:lote?lote.h:0
    if(!onCamera(x,y,Math.max(100,w*.85)))continue
    animateConstruction(j,x,y,w,actorList)
    for(const a of actorList.slice(inicio))a.d=(a.y+h)/cellY+.2
    motionStats.build++
  }
  const vida=vidaNivel();vidaPredios(atores,vida)
  for(const a of actorList){if(a.d===undefined)a.d=null;atores.push({s:a.d??a.y/cellY,x:a.x,d:a.d,rumo:a.rest?0:a.rear?-1:1,crua:()=>paintActor(a.id,a.x,a.y,a.width,a.mirror,a.offset,a.frame),pinta:()=>spriteActor(a.id,a.x,a.y,a.width,a.mirror,a.offset,a.frame,a.d)})}
  portaoVivo(atores)
  for(const a of atores.sort((a,b)=>a.s-b.s))a.pinta()
  motionStats.smoke=vidaStats.fumaca;vidaLuzes(vida)
  if (!low) {
    // Distant birds fly in a loose formation across the valley.
    for (let k = 0; k < 5; k++) {
      const t = (time / 80 + k * 21) % 900,
        x = -450 + t,
        y = -380 + Math.sin(t / 100 + k * 0.7) * 32 + k * 13
      if (!onCamera(x, y, 20)) continue
      const flap = 3 * Math.sin(time / 85 + k)
      path('#34422db0', 1.3, x - 5, y + flap, x, y, x + 5, y + flap)
      motionStats.birds++
    }
  }
}
// Entardecer e tempo fechado: um véu só. O chão recebe por uma camada própria (#luz-mundo), que não é repintada quando a câmera anda
// ou aproxima; a camada viva recebe o mesmo véu só onde há desenho (luzDaCena), antes dos letreiros. Vale do primeiro quadro em diante.
let luzMundoCor='transparent',luzMundoTela=''
function luzDoMundo(){
  const n=phaseLight(),a=n>.03?n*.23:0,b=placement?0:rainAmount()*.15,t=a+b*(1-a),q=t?a*(1-b)/t:0,m=(x,y)=>Math.round(x*q+y*(1-q))
  luzMundoCor=t<.004?'transparent':'rgba('+m(18,35)+','+m(34,55)+','+m(62,70)+','+t.toFixed(3)+')'
  if(luzMundoCor!==luzMundoTela){luzMundoTela=luzMundoCor;document.getElementById('luz-mundo')?.style.setProperty('background-color',luzMundoCor)}
}
function luzDaCena(){if(luzMundoCor==='transparent')return;g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-atop';g.fillStyle=luzMundoCor;g.fillRect(0,0,cv.width,cv.height);g.restore()}
function newVisualEvent(old, next) {
  if (!old) return
  const completed = next.levels.map((l, i) => (l > old.levels[i] ? i : -1)).filter((i) => i >= 0)
  const now=performance.now()
  const removed=next.levels.map((l,i)=>l<old.levels[i]?i:-1).filter(i=>i>=0)
  for(const i of removed)visualBursts.push({kind:'demolished',i,pos:buildingSpot(old,i),cleared:!next.levels[i],t:now})
  if(removed.length)toast(removed.length===1?names[removed[0]]+' · demolição concluída':'Demolições concluídas')
  for(const j of old.jobs.filter(j=>j.kind==='build'&&!next.jobs.some(n=>n.id===j.id))){
    if(!j.demolition&&!old.levels[j.i]&&!next.levels[j.i])visualBursts.push({kind:'cleanup',i:j.i,pos:buildingSpot(old,j.i),cleared:true,t:now})
    if(j.demolition&&j.end<=next.t&&next.levels[j.i]===old.levels[j.i])toast('Demolição interrompida · requisitos alterados')
  }
  if(next.region.breach<old.region.breach&&next.levels[12])visualBursts.push({kind:'repair',i:12,t:now})
  if(next.region.breach>old.region.breach&&next.levels[12])visualBursts.push({kind:'damage',i:12,t:now})
  if (completed.length) {
    for (let i of completed) visualBursts.push({ kind: 'complete', i, t: performance.now() })
    // Quem tocou em GRÁTIS já vê o selo sobre a obra; o aviso no alto fica para as que terminam sozinhas.
    if (completed[0]&&!(completed.length === 1 && obraFechando.size)) toast(
      completed.length === 1
        ? names[completed[0]] + ' · obra concluída'
        : completed.length + ' obras concluídas',
    )
    if(!obraFechando.size)tocar('pronta',{em:world?null:buildingSpot(next,completed[0]),alcance:2})
  }
}
function collectVisual(amounts) {
  for (let [k, n] of amounts.entries())
    if (n > 0) visualBursts.push({ kind: 'collect', i: [1, 5, 6, 7][k], value: n, t: performance.now() })
}
function drawBursts() {
  casteloAnima()
  visualBursts = visualBursts.filter((b) => time - b.t < 2100)
  motionStats.bursts = visualBursts.length
  if (world || placement) return
  for (let b of visualBursts) {
    const f = sat((time - b.t) / 2100),
      [x, y] = b.pos||buildingSpot(s, b.i)
    if (!onCamera(x, y, 70)) continue
    g.save()
    g.globalAlpha = 1 - f
    if (b.kind === 'complete') {
      // Clarão baixo, anel que corre pelo chão, poeira assentando e fagulhas que sobem: dois segundos, sem travar nada.
      const w=parcelWidth(b.i),e=Math.max(.8,w/150),q=1-Math.pow(1-f,3),rad=(18+q*62)*e
      if(f<.45&&!low){const c=radialTexture('255,214,132'),k=Math.sin(f/.45*Math.PI);g.globalAlpha=k*.55;g.drawImage(c,x-w*.62,y-w*.52,w*1.24,w*.86)}
      if(!low&&f<.6)for(let k=0;k<3;k++)drawDustFrame(Math.min(15,Math.floor(f/.6*15)),x+(k-1)*w*.32,y+4,w*(.34+f*.4),(1-f/.6)*.55,k%2!==0)
      // O prédio novo assenta no lugar e uma faixa de luz sobe do alicerce à cumeeira.
      const novo=!low&&b.i&&f<.5&&cityItems.find(q=>q.i===b.i&&q.art)
      if(novo){
        const u=f/.5,W_=novo.w*(1+.055*Math.sin(Math.min(1,u*1.6)*Math.PI)*(1-u)),H_=novo.h*1.1,molda=()=>typeof ARQ!=='undefined'&&ARQ[novo.art]?stamp(novo.art,novo.x,novo.y,W_):place(novo.art,novo.x,novo.y,W_)
        g.save();g.globalAlpha=1;molda();g.beginPath();g.rect(novo.x-novo.w,novo.y+30-(H_+30)*u*1.2,novo.w*2,H_*.24);g.clip();g.globalCompositeOperation='lighter';g.globalAlpha=.75*Math.sin(u*Math.PI);molda();g.restore()
      }
      g.globalAlpha=(1-f)*.9;g.lineWidth=2.4*(1-f*.6);g.strokeStyle='#ffe4a1';g.beginPath();g.ellipse(x,y-6,rad,rad*.46,0,0,2*Math.PI);g.stroke()
      if(!low){const c=radialTexture('255,226,150');for(let k=0;k<16;k++){const a=k*2.4,p=Math.min(1,f*1.35+crowdHash(k)*.12),r=(1.6+crowdHash(k+9)*1.9)*e*(1-p*.5);g.globalAlpha=Math.sin(Math.min(1,p)*Math.PI);g.drawImage(c,x+Math.cos(a)*rad*.8-r*2,y-8+Math.sin(a)*rad*.36-p*(46+crowdHash(k+4)*46)*e-r*2,r*4,r*4)}}
      g.globalAlpha=Math.min(1,(1-f)*2.2)
    } else if(['demolished','cleanup','repair','damage'].includes(b.kind)){
      // Cleared soil fades back to the existing terrain. Do not mask a new
      // structure if the plot was immediately reused.
      const occupied=s.levels.some((l,i)=>parcelActive(s,i)&&Math.hypot(...buildingSpot(s,i).map((v,k)=>v-[x,y][k]))<45)
      if(b.cleared&&!occupied)stamp('workfx_ground',x,y,parcelWidth(b.i)*.86)
      if(b.kind==='repair'&&!low){
        const pose=workerClip('hammer',time,.27,false)
        drawWorkerFrame(pose.id,pose.frame,x+parcelWidth(12)*.29,y+6,48)
      }
      if(!low)for(let k=0;k<3;k++){
        const w=parcelWidth(b.i)
        drawDustFrame((k*4+b.i)%16,x+(k-1)*w*.18,y-w*.10-f*w*.30,
          w*(.45+f*.60),Math.sin(f*Math.PI)*.71,k%2!==0)
      }
    } else {g.globalAlpha=Math.min(1,(1-f)*2);b.art?stamp(b.art,x-26,y-14-f*48,b.kind==='tropa'?26:24):stamp(materials[[1, 5, 6, 7].indexOf(b.i)], x - 22, y - 18 - f * 48, 19)}
    g.font = 'bold 17px "Coroas Serifa",Georgia,serif'
    g.textAlign = 'center'
    g.lineWidth = 3
    g.strokeStyle = '#203324'
    g.fillStyle = '#ffeab0'
    const title = b.kind === 'complete' ? (s.levels[b.i]>1?'Nível '+s.levels[b.i]:'Construído') : b.kind==='saber'?'Pesquisa concluída': b.kind==='demolished'?'Desmontagem concluída':b.kind==='cleanup'?'Terreno liberado':b.kind==='repair'?'Muralha reparada':b.kind==='damage'?'Muralha danificada':'+' + b.value
    g.strokeText(title, x, y - 26 - f * 48)
    g.fillText(title, x, y - 26 - f * 48)
    g.restore()
  }
}

function rainAmount() {
  if(climaTeste&&performance.now()<climaTeste.ate)return climaTeste.chuva
  if(graphicMode==='eco'||localStorage.fxr==='1')return 0
  if (low || !weatherEnabled) return 0
  const q = (((time - sceneBirth) % 210000) + 210000) % 210000
  return Math.min(sat((q - 155000) / 8000), sat((195000 - q) / 9000))
}
function drawWeather() {
  motionStats.rain = 0
  if (placement) return
  const amt = rainAmount()
  if (amt <= 0) return
  g.save()
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  const count = Math.min(graphicMode==='ultra'?180:graphicMode==='medium'?54:120, Math.round((W * H) / 3900))
  const drift=vento()*8
  g.lineWidth = 0.7
  for (let group = 0; group < 5; group++) {
    g.strokeStyle = 'rgba(196,224,233,' + amt * (0.15 + group * 0.05) + ')'
    g.beginPath()
    for (let i = group; i < count; i += 5) {
      const x = ((i * 137.5 + time * 0.072) % (W + 45)) - 20,
        y = ((i * 83.79 + time * (0.4 + (i % 3) * 0.04)) % (H + 30)) - 12
      g.moveTo(x, y)
      g.lineTo(x + drift, y + 16 + (i % 4) * 3)
      motionStats.rain++
    }
    g.stroke()
  }
  g.restore()
}
// Small ambient motions anchored to actual illustrated lakes and forests.
// Disabled by the existing reduced-motion option; never affects saved state.
function kingdomNatureMotion(){
  if(low||z<.18||!visibleNature.length)return
  const water=visibleNature.filter(f=>f.id==='lake_alpine'||f.id==='wetland_stream').slice(0,8)
  for(const f of water){
    const cy=f.y-f.w*.26
    for(let k=0;k<3;k++){
      const a=((time*.00023+k*.37+f.u*.11)%1),alpha=Math.sin(a*Math.PI)*.36
      const x=f.x-f.w*.19+k*f.w*.16+Math.sin(a*6.28)*6,y=cy+(k%2)*f.w*.07
      path('rgba(186,244,236,'+alpha+')',Math.max(1,1/z*.35),x-8,y,x+8,y)
    }
  }
  const peaks=visibleNature.filter(f=>f.level>=2||f.id==='forest_grove').slice(0,5)
  for(let i=0;i<peaks.length;i++){
    const f=peaks[i],period=(time*.000045+i*.23+f.u*.017)%1
    const x=f.x-f.w*.55+period*f.w*1.1,y=f.y-f.w*.64-Math.sin(period*Math.PI)*22
    const fold=3+Math.sin(time*.014+i)*2
    path('rgba(35,48,39,.52)',Math.max(.7,1/z*.25),x-8,y-fold,x,y,x+8,y-fold)
  }
}
