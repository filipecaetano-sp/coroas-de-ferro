// Shared textures for the map, contextual actions, inventory and army.
const textures = new Map(),
  masks = new Map(),
  renderedArt = new Set()
let artReady = false
function decodeTextureBytes(src){
  const raw=atob(src.slice(src.indexOf(',')+1)),bytes=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
  return bytes
}
const artwork = Promise.all(
  Object.entries(sources).map(async ([id, src]) => {
    const img = new Image()
    img.src = URL.createObjectURL(
      new Blob([typeof Uint8Array.fromBase64==='function'?Uint8Array.fromBase64(src.slice(src.indexOf(',')+1)):decodeTextureBytes(src)], {
        type: 'image/webp',
      }),
    )
    textures.set(id, img)
    await img.decode()
    if(/^(realm_|terrain_|hud_|item_|hero_|crest_|portrait_|motion_|pop_|medal_|plaza_|fog_|wall_|tower_|ward_nature_)/.test(id))return
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const context = c.getContext('2d', { willReadFrequently: true })
    context.drawImage(img, 0, 0, 64, 64)
    masks.set(id, context.getImageData(0, 0, 64, 64).data)
  }),
)
  .then(() => {
    artReady = true
    for(const [id,key] of [['hud_metal','--hud-metal'],['hud_leather','--hud-leather']]){
      if(textures.has(id))document.documentElement.style.setProperty(key,'url("'+textures.get(id).src+'")')
    }
    document.querySelector('#loading').remove()
  })
  .catch(() => {
    document.querySelector('#loading').innerHTML =
      '<button onclick="location.reload()">Falha ao abrir a arte · Tentar novamente</button>'
  })
const soldiers = ['infantaria', 'arqueiro', 'cavalaria', 'catapulta']
const materials = ['hud_wood','hud_food','hud_stone','hud_iron']
const sites = [
  'castelo_madeira',
  'serraria',
  'quartel',
  'hospital',
  'deposito',
  'fazenda_moinho',
  'pedreira',
  'mina_ferro',
  'academia',
  'campo_tiro',
  'estabulo',
  'oficina_cerco',
  'portao',
  'torre_vigia',
  'embaixada',
  'praca_reuniao',
]
const civic = [
  ['mercado', -91, 161, 74, resources],
  ['taverna', 92, 161, 73, bag],
  ['ferraria', 218, 393, 100, officersUI],
]
// Every two building levels share an architectural era. A castle upgrade does
// not silently remodel lower-level structures elsewhere in the settlement.
const eraKeys = ['castelo','serraria','quartel','hospital','deposito','fazenda','pedreira','mina','academia','campo_tiro','estabulo','oficina','muralha','torre_vigia','embaixada','praca_reuniao','mercado','ferraria','taverna','capela']
const eraNames = ['Madeira','Fundações de pedra','Enxaimel','Vila de pedra','Burgo','Burgo fortificado','Condado','Cidade nobre','Cidadela real','Capital imperial']
function eraIndex(level) {
  return Math.max(0, Math.min(9, Math.floor((Math.max(1, Number(level) || 1) - 1) / 2)))
}
function eraSprite(key, level, fallback) {
  const id = 'era' + String(eraIndex(level) + 1).padStart(2, '0') + '_' + key
  return textures.has(id) ? id : fallback
}
const citadelNames=['Fortaleza de madeira','Castelo de pedra','Cidadela fortificada','Castelo nobre','Fortaleza real','Cidadela imperial']
const citadelRanges=['1–2','3–6','7–12','13–20','21–30','31–40']
function citadelTier(l){return l<=2?1:l<=6?2:l<=12?3:l<=20?4:l<=30?5:6}
const fortNames=['Salão de madeira','Grande salão de madeira','Solar de madeira e pedra','Salão de pedra','Residência senhorial','Paço fortificado','Palácio nobre','Palácio real','Palácio de torres','Palácio soberano','Palácio imperial','Palácio da coroa']
const beaconNames=['Farol de madeira','Farol de vigia de madeira','Farol de enxaimel','Farol de pedra bruta','Farol ameado','Farol de sinalização','Farol fortificado','Farol senhorial','Farol do condado','Farol real','Farol imperial','Farol da coroa']
const fortEnds=[2,4,6,9,12,16,20,24,28,32,36,40]
function fortTier(l){return Math.max(1,fortEnds.findIndex(v=>v>=Math.max(1,Math.min(40,l)))+1)}
function fortRange(l){let t=fortTier(l);return (t===1?1:fortEnds[t-2]+1)+'–'+fortEnds[t-1]}
function architectureName(i,l){return i===0?fortNames[fortTier(l)-1]:i===13?beaconNames[fortTier(l)-1]:i===12?['Muro de madeira','Muro de madeira','Muro reforçado','Muro de alvenaria','Muro de arenito','Muro de pedra','Muro de calcário','Muro reforçado','Muro real','Muro de granito','Muro imperial','Muro da coroa'][fortTier(l)-1]:l>=31?'Arquitetura imperial':l>=21?'Arquitetura real':eraNames[eraIndex(l)]}
function architectureRange(i,l){return i===0||i===12||i===13?fortRange(l):l>=31?'31–40':l>=21?'21–30':(eraIndex(l)*2+1)+'–'+(eraIndex(l)*2+2)}
function castle(l) {
  const id='citadel_'+citadelTier(l)
  if(textures.has(id))return id
  return eraSprite('castelo', l, ['Pioneiro','Pioneiro','Pioneiro','castelo_madeira','castelo_madeira','castelo_pedra'][Math.min(5,Math.max(0,l))])
}
function site(i, l) {
  const id=i===0?'throne_'+fortTier(l):i===12?'gate_'+fortTier(l):i===13?'beacon_'+fortTier(l):l>=31?'imperial_'+eraKeys[i]:l>=21?'royal_'+eraKeys[i]:null
  return id&&textures.has(id)?id:i===0?castle(l):eraSprite(eraKeys[i],Math.min(l,20),sites[i])
}
// Contextual assets. These are presentation-only and never change game rules.
const hudIcons=['medal_crown','hud_wood','hud_food','hud_stone','hud_iron','medal_mail','medal_army','medal_map','medal_bag','medal_alliance']
const officerArt=['hero_lia','hero_breno','hero_iris']
function crestArt(c){return c===0?'crest_wolf':c===1?'crest_sun':'crest_neutral'}
function governorArt(p){
  if(same(p,s.base))return 'hero_governor'
  const i=seats.findIndex(k=>same(k,p))
  return i<0?'hero_governor':'portrait_'+rivals[i].toLowerCase()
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
const constructionKeys=['castelo','serraria','quartel','hospital','deposito','fazenda','pedreira','mina','academia','campo_tiro','estabulo','oficina','muralha','torre_vigia','embaixada','praca_reuniao']
const constructionPlans=[
  ['stone','crane','mason',3], ['wood','trestle','carpenter',2],
  ['wood','scaffold','carpenter',2], ['sacks','trestle','carpenter',2],
  ['wood','trestle','carpenter',2], ['sacks','trusses','carpenter',2],
  ['stone','crane','mason',2], ['stone','crane','mason',2],
  ['stone','scaffold','mason',2], ['wood','trestle','carpenter',2],
  ['wood','trusses','carpenter',2], ['wood','crane','carpenter',3],
  ['stone','scaffold','mason',3], ['stone','scaffold','mason',2],
  ['stone','scaffold','mason',2], ['stone','trestle','mason',2],
]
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
  return phase===3?site(j.i,Math.min(MAX_LEVEL,s.levels[j.i]+1)):'work_'+constructionKeys[j.i]+'_'+(phase+1)
}
function cityBuildingArt(i,l){
  if(i===12&&l>=3&&l<=10&&s.region.breach>=100*l*.65)return 'demo_muralha_1'
  return site(i,l)
}
function constructionStage(j,l){
  const phase=constructionPhase(j)
  if(j.demolition){
    if(phase===0)return site(j.i,l)
    if(phase===1)return l>2?site(j.i,l):'demo_'+constructionKeys[j.i]+'_1'
    if(l>1&&phase>=2)return site(j.i,l-1)
    return phase===2?'demo_'+constructionKeys[j.i]+'_2':'workfx_ground'
  }
  if(l)return site(j.i,Math.min(MAX_LEVEL,l+(phase>=2?1:0)))
  return phase===3?site(j.i,1):'work_'+constructionKeys[j.i]+'_'+(phase+1)
}
// Draw additional staging equipment only when upgrading an existing building,
// or removing the remaining equipment at the end of a new one.
function constructionEquipment(j,l,x,y,w){
  const phase=constructionPhase(j)
  const [material,machine]=constructionPlans[j.i]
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
function worldMip(id,img,w){
  if(!world||typeof z!=='number'||typeof dpr!=='number')return img
  const need=w*z*dpr
  if(need>=img.width*.55||need<1)return img
  const target=need<=24?24:need<=48?48:need<=96?96:need<=192?192:384
  if(target>=img.width*.8)return img
  const key=id+':'+target
  if(worldMipCache.has(key))return worldMipCache.get(key)
  const h=Math.max(1,Math.round(img.height*target/img.width))
  if(worldMipPixels+target*h>1800000){worldMipCache.clear();worldMipPixels=0}
  const c=document.createElement('canvas');c.width=target;c.height=h
  const c2=c.getContext('2d');c2.imageSmoothingQuality='high';c2.drawImage(img,0,0,target,h)
  worldMipCache.set(key,c);worldMipPixels+=target*h;return c
}
function stamp(id, x, y, w, mirror = false, stretch = 1) {
  const img = textures.get(id),
    h = ((w * img.height) / img.width) * stretch
  if (mirror) {
    g.save()
    g.translate(2 * x, 0)
    g.scale(-1, 1)
  }
  g.drawImage(worldMip(id,img,w), x - w / 2, y - h, w, h)
  if (mirror) g.restore()
  renderedArt.add(id)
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
  g.font = 'bold ' + size + 'px system-ui'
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
  for (let k = hitSprites.length - 1; k >= 0; k--) {
    let [a, b, w, h, id, open] = hitSprites[k],
      u = Math.floor(((x - a) / w + 0.5) * 64),
      v = Math.floor((1 + (y - b) / h) * 64)
    if (u >= 0 && v >= 0 && u < 64 && v < 64 && (masks.get(id)?.[(u + v * 64) * 4 + 3]??255) > 44) return open
  }
  let best = hitLabels
    .map(([a, b, w, open]) => [Math.hypot(Math.max(0, Math.abs(a - x) - w / 2), b - y), open])
    .sort((a, b) => a[0] - b[0])[0]
  if (best && best[0] <= 24) return best[1]
}
