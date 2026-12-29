// Shared textures for the map, contextual actions, inventory and army.
const textures = new Map(),
  masks = new Map(),
  renderedArt = new Set()
let artReady = false
// Andamento real da decodificação, lido pela tela de carregamento (intro.js).
let artDone = 0, artTotal = 0, artFailed = false
function decodeTextureBytes(src){
  const raw=atob(src.slice(src.indexOf(',')+1)),bytes=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
  return bytes
}
const ARTE_ESSENCIAL=/^(hud_|ui_|cidade_geral)/
// Folhas de animação não seguram a abertura: entram uma a uma depois da primeira tela. Até lá, a camada viva simplesmente
// não as desenha (animaFolha devolve nulo) e o mapa mostra a figura parada.
const ARTE_ADIADA=/^(uni_|bicho_|castp_|covilp_|fx_reino$)/
const SEM_MASCARA=/^(ui_|gear_|arq_(?:estandarte|obra_)|realm_|terrain_|hud_|item_|hero_|crest_|portrait_|aldric_|simbolo_|escudo_|estandarte_|ornamento_|estilo_|moldura_|bau_|seta$|elmo_|motion_|pop_|medal_|plaza_|moeda_|pacote_|busca_|luz_|marcha_|chegada_|praca_|titulo_cor_|fundo_|oferta_|loja_|cidade_|decor_|portao_|ward_nature_|cast_)/
// Máscara de toque 64×64, calculada na primeira vez que o desenho é consultado.
function maskOf(id){
  let m=masks.get(id)
  if(m||SEM_MASCARA.test(id))return m
  const img=textures.get(id)
  if(!img||!img.complete)return
  const c=document.createElement('canvas');c.width=c.height=64
  const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,64,64)
  m=x.getImageData(0,0,64,64).data;masks.set(id,m);return m
}
function arteImagem(src,folha=false){
  const img = new Image(),blob=new Blob([typeof Uint8Array.fromBase64==='function'?Uint8Array.fromBase64(src.slice(src.indexOf(',')+1)):decodeTextureBytes(src)], {
      type: 'image/webp',
    })
  img.src = URL.createObjectURL(blob)
  if(folha)img.folha=blob                       // folha de animação: abrir pelo arquivo decodifica fora do quadro (animaFolha)
  return img
}
const artAdiada=Object.keys(sources).filter(id=>ARTE_ADIADA.test(id))
let artCompleta=false
// Uma folha por intervalo de folga do navegador: não rouba quadro da cidade nem do gesto.
const arteFolga=f=>typeof requestIdleCallback==='function'?setTimeout(()=>requestIdleCallback(f,{timeout:120}),16):setTimeout(f,points.size?90:40)
// O que a tela pede agora passa à frente da fila.
function artePrimeiro(id){const n=artAdiada.indexOf(id);if(n>0){artAdiada.splice(n,1);artAdiada.unshift(id)}}
function arteResto(){
  const id=artAdiada.shift();if(!id){artCompleta=true;return}
  textures.set(id,arteImagem(sources[id],true));sources[id]=''
  arteFolga(arteResto)
}
artTotal = Object.keys(sources).length - artAdiada.length
const artwork = Promise.all(
  Object.entries(sources).filter(([id])=>!ARTE_ADIADA.test(id)).map(async ([id, src]) => {
    const img = arteImagem(src)
    textures.set(id, img)
    // O texto base64 já virou Blob: soltá-lo poupa ~26 MB de memória 
    sources[id]=''
    // Só o cabeçalho precisa estar lido (medidas). A decodificação completa fica para quando a arte for
    // usada; o essencial da primeira tela é decodificado já, para não engasgar no primeiro quadro.
    await new Promise((ok,no)=>{if(img.complete&&img.naturalWidth)return ok(0);img.onload=ok;img.onerror=no})
    if(ARTE_ESSENCIAL.test(id))await img.decode()
    artDone++
  }),
)
  .then(() => {
    artReady = true
    setTimeout(arteResto,350)
    for(const [id,key] of [['hud_metal','--hud-metal'],['hud_leather','--hud-leather'],...['retrato','placa','painel','cartao','botao_ferro','botao_ouro','botao_rubro','slot_comum','slot_incomum','slot_raro','slot_epico','slot_lendario'].map(n=>['ui_'+n,'--ui-'+n.replace('_','-')])]){
      if(textures.has(id))document.documentElement.style.setProperty(key,'url("'+textures.get(id).src+'")')
    }
    if(/sem-intro/.test(location.search+location.hash)||window.COROAS_SEM_INTRO)document.querySelector('#loading')?.remove()
  })
  .catch(() => { artFailed = true })
const soldiers = ['infantaria', 'arqueiro', 'cavalaria', 'catapulta']
const materials = ['hud_wood','hud_food','hud_stone','hud_iron']
// Desenho de cada construção: o catálogo (catalogo-arte.js) responde pelos prédios; aqui ficam castelo, muralha e farol.
const beaconNames=['Farol de madeira','Farol de vigia de madeira','Farol de enxaimel','Farol de pedra bruta','Farol ameado','Farol de sinalização','Farol fortificado','Farol senhorial','Farol do condado','Farol real','Farol imperial','Farol da coroa']
const fortEnds=[2,4,6,9,12,16,20,24,28,32,36,40]
// Aparência do castelo: uma por nível (receita em castelo-arte.js). largura = tamanho no mundo; pe = quanto o desenho avança
// além do ponto de apoio.
function castleSkin(l){const n=casteloNivel(l);return {id:'castelo_'+n,nome:casteloNome(n),largura:Math.round(casteloMoldura(n).w*CASTELO_MUNDO),pe:18}}
function fortTier(l){return Math.max(1,fortEnds.findIndex(v=>v>=Math.max(1,Math.min(40,l)))+1)}
function fortRange(l){let t=fortTier(l);return (t===1?1:fortEnds[t-2]+1)+'–'+fortEnds[t-1]}
// Muralha: sempre de pedra. O estágio muda o nome e a ilustração do portão nos painéis.
const FORT_STAGES=[
  {ate:6, arte:4,nome:'Muralha de pedra bruta'},
  {ate:12,arte:4,nome:'Muralha de alvenaria'},
  {ate:15,arte:5,nome:'Fortaleza de pedra reforçada'},
  {ate:18,arte:6,nome:'Cidadela militar'},
  {ate:21,arte:7,nome:'Muralha senhorial'},
  {ate:24,arte:8,nome:'Muralha real'},
  {ate:27,arte:9,nome:'Cidadela imperial'},
  {ate:40,faixa:30,arte:10,nome:'Bastião da coroa de ferro'},
]
function wallStage(l){const i=FORT_STAGES.findIndex(e=>l<=e.ate);return i<0?FORT_STAGES.length:i+1}
function wallStageRange(l){const t=wallStage(l);return (t===1?1:FORT_STAGES[t-2].ate+1)+'–'+(FORT_STAGES[t-1].faixa?FORT_STAGES[t-1].faixa+'+':FORT_STAGES[t-1].ate)}
function architectureName(i,l){i=typeOf(i);if(i===12)return FORT_STAGES[wallStage(l)-1].nome;return i===0?castleSkin(l).nome:i===13?beaconNames[fortTier(l)-1]:arteNome(i,l)}
function architectureRange(i,l){i=typeOf(i);if(i===12)return wallStageRange(l);if(i===0)return String(casteloNivel(l));return i===13?fortRange(l):arteFaixa(i,l)}
// Castelo no mapa do reino: a mesma aparência da cidade, em miniatura.
const castle=l=>'castelo_m'+casteloNivel(l)
function site(i,l){
  i=typeOf(i);return i===0?castleSkin(l).id:i===12?'portao_'+FORT_STAGES[wallStage(l)-1].arte:i===13?'beacon_'+fortTier(l):arteDoNivel(i,l)
}
// Contextual assets. These are presentation-only and never change game rules.
const hudIcons=['medal_crown','hud_wood','hud_food','hud_stone','hud_iron','medal_mail','medal_army','medal_map','medal_bag','medal_alliance']
const officerArt=['hero_lia','hero_breno','hero_iris']
function crestArt(c){return c===0?'crest_wolf':c===1?'crest_sun':'crest_neutral'}
// Retrato do governador (objeto ou coordenada): acompanha a pessoa quando a cidade muda de lugar.
// O rosto escolhido pelo jogador é só dele: o reino do jogo que o usava passa a aparecer de elmo fechado.
// Dinis tem rosto próprio desde a 0.67.0 (antes o retrato dele era o de Sir Aldric).
function governorArt(x){
  const b=Array.isArray(x)?town(s,x):x,meu=perfilItem('retratos',s.perfil?.retrato||'governador').arte
  if(b===s)return meu
  const i=b?seatOf(b):seats.findIndex(k=>same(k,x))
  const rosto=b?.ia?rivals[i%rivals.length]:rivals[i]
  if(i<0||!rosto)return meu==='hero_governor'?'elmo_2':'hero_governor'
  const id='portrait_'+rosto.toLowerCase()
  return id===meu?'elmo_2':id
}
function worldArt(k,l){
  if(k>=0&&k<4)return 'map_'+['wood','food','stone','iron'][k]+'_'+Math.max(1,Math.min(3,Math.ceil(l/2)))
  if(k===4)return l<=2?'acampamento':'map_bandit'
  return {5:'fortaleza_inimiga',6:'imperial_capital'}[k]||'map_rock'
}
function marchArt(j){
  if(j.action==='gather')return 'march_supply'
  if(j.action==='scout')return 'march_scout'
  if(j.action==='raid')return 'march_raid'
  if(j.action==='assist')return 'march_ally'
  return ['march_infantry','march_archers','march_cavalry','march_siege'][j.a?Math.max(0,j.a.indexOf(Math.max(...j.a))):0]
}
// Every building has a distinct three-phase construction illustration. Work
// on an existing building preserves its architectural era until the new one
// is ready to be revealed. These selectors never affect simulation/economy.
// Castelo, muralha e farol têm as próprias ilustrações de obra; os demais tipos usam as etapas do catálogo.
const constructionKeys={0:'castelo',12:'muralha',13:'torre_vigia'}
const constructionPlans=[
  ['stone','crane','mason',3], ['wood','trestle','carpenter',2],
  ['wood','scaffold','carpenter',2], ['sacks','trestle','carpenter',2],
  ['wood','trestle','carpenter',2], ['sacks','trusses','carpenter',2],
  ['stone','crane','mason',2], ['stone','crane','mason',2],
  ['stone','scaffold','mason',2], ['wood','trestle','carpenter',2],
  ['wood','trusses','carpenter',2], ['wood','crane','carpenter',3],
  ['stone','scaffold','mason',3], ['stone','scaffold','mason',2],
  ['stone','scaffold','mason',2], ['stone','trestle','mason',2],
  ['wood','trestle','carpenter',2],
]
Object.assign(constructionPlans,{61:['wood','trestle','carpenter',2],62:['stone','crane','mason',3],63:['stone','scaffold','mason',2],64:['wood','scaffold','carpenter',2],65:['stone','trestle','mason',2]})
// Obra e demolição por tipo: as etapas saem do próprio modelo (alicerce, estrutura, acabamento); desmontar percorre o caminho inverso.
function workArt(i,n){const t=typeOf(i);return CATALOGO_ARTE[t]?CATALOGO_ARTE[t].obra+n:'work_'+constructionKeys[t]+'_'+n}
function demoArt(i,n){const t=typeOf(i);return CATALOGO_ARTE[t]?CATALOGO_ARTE[t].obra+(n===1?2:1):'demo_'+constructionKeys[t]+'_'+n}
const constructionLabels=['Preparando terreno','Erguendo estrutura','Acabamentos','Finalizando']
const demolitionLabels=['Preparando desmontagem','Desmontando estrutura','Retirando materiais','Limpando o terreno']
function workLabel(j){return (j.demolition?demolitionLabels:constructionLabels)[constructionPhase(j)]}
function constructionPhase(j){
  const f=workFraction(j)
  return f<.24?0:f<.57?1:f<.88?2:3
}
function constructionIllustration(j){
  const phase=constructionPhase(j)
  if(j.demolition)return constructionStage(j,s.levels[j.i])
  return phase===3?site(j.i,Math.min(MAX_LEVEL,s.levels[j.i]+1)):workArt(j.i,phase+1)
}
function cityBuildingArt(i,l){
  return site(i,l)
}
function constructionStage(j,l){
  const phase=constructionPhase(j)
  if(j.demolition){
    if(phase===0)return site(j.i,l)
    if(phase===1)return l>2?site(j.i,l):demoArt(j.i,1)
    if(l>1&&phase>=2)return site(j.i,l-1)
    return phase===2?demoArt(j.i,2):'workfx_ground'
  }
  if(l)return site(j.i,Math.min(MAX_LEVEL,l+(phase>=2?1:0)))
  return phase===3?site(j.i,1):workArt(j.i,phase+1)
}
// Draw additional staging equipment only when upgrading an existing building,
// or removing the remaining equipment at the end of a new one.
function constructionEquipment(j,l,x,y,w){
  const phase=constructionPhase(j)
  const [material,machine]=constructionPlans[typeOf(j.i)]
  if(CATALOGO_ARTE[typeOf(j.i)]){canteiro(j,l,phase,material);return}
  if(j.demolition){
    if(phase<2)stamp('works_'+(machine==='crane'?'crane_empty':machine),x-w*.32,y-2,w*.30)
    if(phase<3)stamp(material==='stone'?'workfx_rubble_stone':'workfx_rubble_wood',x+w*.31,y+3,w*.24)
    if(phase===1&&l>2)stamp('workfx_rubble_tiles',x-w*.19,y+3,w*.20)
    return
  }
  if(!l&&phase<3)return
  if(phase!==3){
    const structure=phase===0?'trestle':machine
    const wide=structure==='crane'||structure==='scaffold'
    stamp('works_'+(structure==='crane'?'crane_empty':structure),x-w*.31,y-w*.025,w*(wide?.35:.30))
  }
  stamp('works_'+material,x+w*.30,y+w*.025,w*(phase===3?.17:.25))
  if(l&&phase===1&&(j.i===0||j.i===12||j.i===13))
    stamp('works_trestle',x+w*.29,y-w*.07,w*.25,true)
}
// Prédios modelados: andaime e material no mesmo lote, na mesma projeção e com a mesma sombra do prédio.
function canteiro(j,l,phase,material){
  const poe=id=>{const [x,y,w]=artBox(id,j.i);stamp(id,x,y,w)}
  if(j.demolition){if(phase<2)poe(ARTE_CANTEIRO.andaime);if(phase<3)poe(ARTE_CANTEIRO.entulho);return}
  if(!l)return
  if(phase===1||phase===2)poe(ARTE_CANTEIRO.andaime)
  poe(phase===3?ARTE_CANTEIRO.entulho:material==='stone'?ARTE_CANTEIRO.pedra:ARTE_CANTEIRO.madeira)
}
function portrait(id, cls = 'thumb') {
  renderedArt.add(id)
  return '<img draggable="false" alt="" class="' + cls + '" src="' + textures.get(id).src + '">'
}
function visual(id, label, sub = '') {
  return (
    '<div class="illustration">' +
    portrait(id, 'heroArt') +
    '<div><strong>' +
    label +
    '</strong><small>' +
    sub +
    '</small></div></div>'
  )
}
const worldMipCache=new Map()
let worldMipPixels=0
// Mantém as miniaturas mais consultadas durante o gesto. A troca de mundo
// devolve as superfícies ao navegador depois da mesma espera das outras camadas.
function worldMipTrim(max){
  while(worldMipPixels>max&&worldMipCache.size){
    const id=worldMipCache.keys().next().value,c=worldMipCache.get(id)
    worldMipPixels-=c.width*c.height
    worldMipCache.delete(id)
    c.width=c.height=0
  }
}
function worldMip(id,img,w){
  if(!world||typeof z!=='number'||typeof dpr!=='number')return img
  const need=w*z*dpr
  if(need>=img.width*.55||need<1)return img
  const target=need<=24?24:need<=48?48:need<=96?96:need<=192?192:384
  if(target>=img.width*.8)return img
  const key=id+':'+target
  const pronta=worldMipCache.get(key)
  if(pronta){worldMipCache.delete(key);worldMipCache.set(key,pronta);return pronta}
  const h=Math.max(1,Math.round(img.height*target/img.width))
  const max=typeof graphicMode!=='undefined'&&graphicMode==='eco'?900000:1800000
  if(target*h>max)return img
  worldMipTrim(max-target*h)
  const c=document.createElement('canvas');c.width=target;c.height=h
  const c2=c.getContext('2d');c2.imageSmoothingQuality='high';c2.drawImage(img,0,0,target,h)
  worldMipCache.set(key,c);worldMipPixels+=target*h;return c
}
function stamp(id, x, y, w, mirror = false, stretch = 1) {
  const img = textures.get(id)
  if(!img){const vistos=stamp.ausentes||(stamp.ausentes=new Set());if(!vistos.has(id)){vistos.add(id);console.error('Arte ausente: '+id)}return 0}
  const h = ((w * img.height) / img.width) * stretch
  if (mirror) {
    g.save()
    g.translate(2 * x, 0)
    g.scale(-1, 1)
  }
  g.drawImage(worldMip(id,img,w), x - w / 2, y - h, w, h)
  if (mirror) g.restore()
  renderedArt.add(id)
  // O que o mapa pinta de pé vira obstáculo para a camada viva (profundidade em realm-render.js).
  if(typeof realmBaking!=='undefined'&&realmBaking&&typeof mapaSolido==='function')mapaSolido(id,img,x,y,w,h,mirror)
  return h
}
function ground(x, y, w) {
  if(world){oval('#273b2028',x+w*.06,y-w*.07,w*.49,w*.13);return}
  oval('#2c381c19', x + w * 0.17, y - w * 0.055, w * 0.58, w * 0.17)
  oval('#25291129', x + w * 0.1, y - w * 0.08, w * 0.5, w * 0.15)
  oval('#181b103e', x + w * 0.035, y - w * 0.095, w * 0.42, w * 0.115)
}
function place(id, x, y, w, flip = false) {
  ground(x, y, w)
  return stamp(id, x, y, w, flip)
}
function banner(x, y, str, style = 'plain', size = 12) {
  g.font = 'bold ' + size + 'px "Coroas Texto",system-ui'
  let w = Math.ceil(g.measureText(str).width) + 18,
    h = size + 9
  g.beginPath()
  g.roundRect(Math.round(x - w / 2) + 0.5, Math.round(y - h / 2) + 0.5, w, h, 5)
  g.fillStyle =
    { hot: '#883321', enemy: '#5e2022', ally: '#11434a', mine: '#573b1e', empty: '#202921dd' }[style] ||
    '#132328eb'
  g.fill()
  g.lineWidth = style === 'hot' ? 2 : 1
  g.strokeStyle =
    { hot: '#ffda7e', enemy: '#dc8c71', ally: '#81cdca', empty: '#a8996f' }[style] || '#c7aa6a'
  g.stroke()
  g.textAlign = 'center'
  g.fillStyle = style === 'empty' ? '#efe8ca' : '#fff3d0'
  g.fillText(str, Math.round(x), Math.round(y + size * 0.35))
  return w
}
let hitLabels = [],
  hitSprites = []
function pickSprite(x, y) {
  for (let k = hitLabels.length - 1; k >= 0; k--) {
    let [a, b, w, open] = hitLabels[k]
    if (Math.abs(a - x) <= w / 2 && Math.abs(y - b) < 13) return open
  }
  // Prédio e lote têm a vez; o pátio só responde no chão livre dele ou no comandante.
  if(!world){const alvo=pickCity(x,y)||patioToque(x,y);if(alvo)return alvo;return nearLabel(x,y)}
  for (let k = hitSprites.length - 1; k >= 0; k--) {
    const [, , , , , alvo, teste] = hitSprites[k]
    if (teste) { if (teste(x, y)) return alvo; continue }
    let [a, b, w, h, id, open] = hitSprites[k],
      u = Math.floor(((x - a) / w + 0.5) * 64),
      v = Math.floor((1 + (y - b) / h) * 64)
    if (u >= 0 && v >= 0 && u < 64 && v < 64 && (maskOf(id)?.[(u + v * 64) * 4 + 3]??255) > 44) return open
  }
  return nearLabel(x,y)
}
function nearLabel(x,y){
  let best = hitLabels
    .map(([a, b, w, open]) => [Math.hypot(Math.max(0, Math.abs(a - x) - w / 2), b - y), open])
    .sort((a, b) => a[0] - b[0])[0]
  if (best && best[0] <= 24) return best[1]
}
