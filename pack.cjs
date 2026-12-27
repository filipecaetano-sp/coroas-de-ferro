// Compile the artist's source atlases to self-contained browser textures.
const fs = require('node:fs'),
  { execFileSync } = require('node:child_process')
fs.mkdirSync('out/textures', { recursive: true })
const frames = {}
for (const json of fs
  .readdirSync('assets')
  .filter((x) => x.endsWith('.json'))
  .sort()) {
  const atlas = JSON.parse(fs.readFileSync('assets/' + json)),
    source = 'assets/' + atlas.meta.image
  for (let [
    key,
    {
      frame: { x, y, w, h },
    },
  ] of Object.entries(atlas.frames)) {
    const dst = 'out/textures/' + key + '.webp'
    const bound = key.startsWith('castelo')
      ? 576
      : key === 'capital'
        ? 500
        : /^(madeira|alimento|ferro_pedra|bau_ouro)$/.test(key)
          ? 240
          : 410
    if (
      !fs.existsSync(dst) ||
      [source, 'assets/' + json, __filename].some(
        (f) => fs.statSync(f).mtimeMs > fs.statSync(dst).mtimeMs,
      )
    )
      execFileSync('convert', [
        source,
        '-crop',
        w + 'x' + h + '+' + x + '+' + y,
        '+repage',
        '-resize',
        bound + 'x' + bound + '>',
        '-strip',
        '-quality',
        '92',
        '-define',
        'webp:alpha-quality=100',
        dst,
      ])
    frames[key] = 'data:image/webp;base64,' + fs.readFileSync(dst).toString('base64')
  }
}
if (Object.keys(frames).length !== 40) throw Error('Atlas incompleto')
for (const id of ['Vale', 'Pioneiro'])
  frames[id] =
    'data:image/webp;base64,' +
    execFileSync(
      'convert',
      [
        'assets/' + id + '.png',
        ...(id === 'Pioneiro' ? ['-trim', '+repage', '-resize', '560x560'] : []),
        '-quality',
        '93',
        'webp:-',
      ],
      { maxBuffer: 4000000 },
    ).toString('base64')
// Medidas das folhas de animação, lidas por animacao.js. Arte sem folha fica de fora e o jogo usa a pintura parada.
const lerAnima=(f,k)=>{if(!fs.existsSync(f))return {};const j=JSON.parse(fs.readFileSync(f));return k?j[k]||{}:j}
fs.writeFileSync('out/animacoes.js','const ANIMA_DADOS='+JSON.stringify({criaturas:lerAnima('assets/criaturas/criaturas.json'),unidades:lerAnima('assets/unidades/unidades.json','folhas'),efeitos:lerAnima('assets/efeitos/efeitos.json'),covis:lerAnima('assets/covis/covis.json'),panos:lerAnima('assets/castelo/panos.json')})+';')
fs.writeFileSync('out/textures.js', 'const sources=' + JSON.stringify(frames) + ';')
// Dedicated population art. Source portions contain complete, isolated figures.
const people = [
  ['lenhador', '620x625+0+0'],
  ['operario', '634x625+620+0'],
  ['agricultor', '510x629+0+625'],
  ['carroca', '744x629+510+625'],
]
for (const [id, area] of people) {
  const file = execFileSync(
    'convert',
    [
      'assets/Aldeoes.png',
      '-crop',
      area,
      '+repage',
      '-trim',
      '+repage',
      '-resize',
      '256x256>',
      '-strip',
      '-quality',
      '93',
      'webp:-',
    ],
    { maxBuffer: 1500000 },
  )
  frames[id] = 'data:image/webp;base64,' + file.toString('base64')
}

// Ten original architecture eras. Late sprites are resized for mobile;
// progression past level 20 reuses the final architectural style.
const playableLevel = 20
const eraDir = 'assets/evolucao'
let count = 0
for (const f of fs.readdirSync(eraDir).filter(x => x.endsWith('.json')).sort()) {
  const a = JSON.parse(fs.readFileSync(eraDir + '/' + f))
  if (a.meta.levels[0] > playableLevel) continue
  const src = eraDir + '/' + a.meta.image
  for (const [key, entry] of Object.entries(a.frames)) {
    const {x,y,w,h} = entry.frame
    const dst = 'out/textures/' + key + '.webp'
    if (!fs.existsSync(dst) || [src, eraDir+'/'+f, __filename].some(p=>fs.statSync(p).mtimeMs>fs.statSync(dst).mtimeMs)) {
      execFileSync('convert',[src,'-crop',w+'x'+h+'+'+x+'+'+y,'+repage',...(a.meta.levels[0]>10?['-resize',key.endsWith('_castelo')?'448x448>':'256x256>']:[]),'-strip','-quality','94','-define','webp:alpha-quality=100',dst])
    }
    frames[key] = 'data:image/webp;base64,'+fs.readFileSync(dst).toString('base64')
    count++
  }
}
if(count !== Math.ceil(playableLevel/2)*20) throw Error('Pranchas de evolução jogáveis incompletas')
fs.writeFileSync('out/textures.js', 'const sources=' + JSON.stringify(frames) + ';')
// Inventory icons are original RGBA assets packed for mobile display.
let inventoryCount=0
for (const f of fs.readdirSync('assets/inventario').filter(x=>x.endsWith('.json')).sort()){
  const atlas=JSON.parse(fs.readFileSync('assets/inventario/'+f))
  const src='assets/inventario/'+atlas.meta.image
  for(const [key,entry] of Object.entries(atlas.frames)){
    const {x,y,w,h}=entry.frame
    const dst='out/textures/'+key+'.webp'
    if(!fs.existsSync(dst)||[src,'assets/inventario/'+f,__filename].some(p=>fs.statSync(p).mtimeMs>fs.statSync(dst).mtimeMs))
      execFileSync('convert',[src,'-crop',w+'x'+h+'+'+x+'+'+y,'+repage','-resize','256x256>','-quality','94','-define','webp:alpha-quality=100',dst])
    frames[key]='data:image/webp;base64,'+fs.readFileSync(dst).toString('base64');inventoryCount++
  }
}
if(inventoryCount!==32)throw Error('Inventário incompleto')
fs.writeFileSync('out/textures.js','const sources='+JSON.stringify(frames)+';')
// Arquitetura modelada (assets/arquitetura/frames, gerada por acabamento.py): já no tamanho final.
for(const f of fs.readdirSync('assets/arquitetura/frames').filter(x=>x.endsWith('.png')).sort()){
  const key=f.slice(0,-4),src='assets/arquitetura/frames/'+f,dst='out/textures/'+key+'.webp'
  if(!fs.existsSync(dst)||fs.statSync(src).mtimeMs>fs.statSync(dst).mtimeMs)execFileSync('convert',[src,'-quality',/piso|terra|relva/.test(key)?'86':'91','-define','webp:alpha-quality=100',dst])
  frames[key]='data:image/webp;base64,'+fs.readFileSync(dst).toString('base64')
}
// Auxiliary game art: original RGBA sheets, independently sliced and optimized.
// UI and character images are at least as large as their largest mobile card.
let expansionCount=0
for(const f of fs.readdirSync('assets/expansao').filter(x=>x.endsWith('.json')).sort()){
  const atlas=JSON.parse(fs.readFileSync('assets/expansao/'+f))
  const src='assets/expansao/'+atlas.meta.image
  for(const [key,entry] of Object.entries(atlas.frames)){
    if(Object.hasOwn(frames,key))throw Error('Textura duplicada: '+key)
    const {x,y,w,h}=entry.frame,dst='out/textures/'+key+'.webp'
    const bound=/^(hud_|crest_)/.test(key)?192:/^(hero_|portrait_)/.test(key)?256:320
    if(!fs.existsSync(dst)||[src,'assets/expansao/'+f,__filename].some(p=>fs.statSync(p).mtimeMs>fs.statSync(dst).mtimeMs))
      execFileSync('convert',[src,'-crop',w+'x'+h+'+'+x+'+'+y,'+repage','-resize',bound+'x'+bound+'>','-strip','-quality','92','-define','webp:alpha-quality=100',dst])
    frames[key]='data:image/webp;base64,'+fs.readFileSync(dst).toString('base64')
    expansionCount++
  }
}
if(expansionCount!==64)throw Error('Pranchas complementares incompletas')
fs.writeFileSync('out/textures.js','const sources='+JSON.stringify(frames)+';')
// Standalone high-detail imperial capital, not a tile-sized atlas icon.
const imperialSource='assets/CapitalImperial.png',imperialDst='out/textures/imperial_capital.webp'
if(!fs.existsSync(imperialDst)||[imperialSource,__filename].some(p=>fs.statSync(p).mtimeMs>fs.statSync(imperialDst).mtimeMs))
  execFileSync('convert',[imperialSource,'-trim','+repage','-resize','1440x1440>','-strip','-quality','94','-define','webp:alpha-quality=100',imperialDst])
frames.imperial_capital='data:image/webp;base64,'+fs.readFileSync(imperialDst).toString('base64')
fs.writeFileSync('out/textures.js','const sources='+JSON.stringify(frames)+';')
// Original landscape atlas: preserve transparent feathering and larger map art.
const geoDir='assets/geografia',geoAtlas=JSON.parse(fs.readFileSync(geoDir+'/01-Paisagens.json'))
for(const [key,entry] of Object.entries(geoAtlas.frames)){
  if(Object.hasOwn(frames,key))throw Error('Textura duplicada: '+key)
  const {x,y,w,h}=entry.frame,src=geoDir+'/'+geoAtlas.meta.image,dst='out/textures/'+key+'.webp'
  if(!fs.existsSync(dst)||[src,geoDir+'/01-Paisagens.json',__filename].some(p=>fs.statSync(p).mtimeMs>fs.statSync(dst).mtimeMs))
    execFileSync('convert',[src,'-crop',w+'x'+h+'+'+x+'+'+y,'+repage','-strip','-quality','94','-define','webp:alpha-quality=100',dst])
  frames[key]='data:image/webp;base64,'+fs.readFileSync(dst).toString('base64')
}
fs.writeFileSync('out/textures.js','const sources='+JSON.stringify(frames)+';')
// Relevo sem emenda já pronto; o minimapa é desenhado pelas próprias divisas (provincias-ui.js).
for(const [id,file] of [['realm_relief','02-Relevo.png']]){
  const src=geoDir+'/'+file,dst='out/textures/'+id+'.webp'
  if(!fs.existsSync(dst)||[src,__filename].some(p=>fs.statSync(p).mtimeMs>fs.statSync(dst).mtimeMs))
    execFileSync('convert',[src,'-modulate','98,60,95','-strip','-quality','96','-define','webp:alpha-quality=100',dst])
  frames[id]='data:image/webp;base64,'+fs.readFileSync(dst).toString('base64')
}
fs.writeFileSync('out/textures.js','const sources='+JSON.stringify(frames)+';')
// Original material compilation and 16 ground decals; former procedural grass
// stays in the project for legacy tooling, but no longer ships in the game.
Object.assign(frames,require('./ground-pack.cjs'))
fs.writeFileSync('out/textures.js','const sources='+JSON.stringify(frames)+';')
// Dedicated construction plates; leave larger architecture untouched and
// encode all cutout stages/props as compact independent WebP textures.
const workDir='assets/construcao',worksManifest=JSON.parse(fs.readFileSync(workDir+'/manifest.json'))
if(Object.keys(worksManifest).length!==62)throw Error('Assets de construção incompletos')
for(const [id,{file}] of Object.entries(worksManifest)){
  if(Object.hasOwn(frames,id))throw Error('Textura duplicada: '+id)
  const src=workDir+'/'+file,dst='out/textures/'+id+'.webp'
  const bound=id.startsWith('work_')?352:id.includes('_up')||id.includes('_down')?144:224
  if(!fs.existsSync(dst)||[src,__filename].some(p=>fs.statSync(p).mtimeMs>fs.statSync(dst).mtimeMs))
    execFileSync('convert',[src,'-resize',bound+'x'+bound+'>','-strip','-quality','92','-define','webp:alpha-quality=100',dst])
  frames[id]='data:image/webp;base64,'+fs.readFileSync(dst).toString('base64')
}
fs.writeFileSync('out/textures.js','const sources='+JSON.stringify(frames)+';')
// New original demolition plates and four-frame tool/haul sequences.
const demoDir='assets/demolicao',demoManifest=JSON.parse(fs.readFileSync(demoDir+'/manifest.json'))
if(Object.keys(demoManifest).length!==48)throw Error('Assets de demolição incompletos')
for(const [id,{file}] of Object.entries(demoManifest)){
  if(Object.hasOwn(frames,id))throw Error('Textura duplicada: '+id)
  const src=demoDir+'/'+file,dst='out/textures/'+id+'.webp',bound=id.startsWith('demo_')?340:224
  if(!fs.existsSync(dst)||[src,__filename].some(p=>fs.statSync(p).mtimeMs>fs.statSync(dst).mtimeMs))
    execFileSync('convert',[src,'-resize',bound+'x'+bound+'>','-strip','-quality','92','-define','webp:alpha-quality=100',dst])
  frames[id]='data:image/webp;base64,'+fs.readFileSync(dst).toString('base64')
}
fs.writeFileSync('out/textures.js','const sources='+JSON.stringify(frames)+';')

// Three padded sprite atlases: worker frames remain anatomically registered.
const motionDir='assets/movimento'
for(const id of ['motion_hammer','motion_pickcarry','motion_dust']){
 const src=motionDir+'/'+id+'.png',dst='out/textures/'+id+'.webp'
 if(!fs.existsSync(dst)||fs.statSync(src).mtimeMs>fs.statSync(dst).mtimeMs)
   execFileSync('convert',[src,'-strip','-quality','90','-define','webp:alpha-quality=100',dst])
 frames[id]='data:image/webp;base64,'+fs.readFileSync(dst).toString('base64')
}
fs.writeFileSync('out/textures.js','const sources='+JSON.stringify(frames)+';')

// Five original population atlases with four rows of registered poses.
for(const id of ['pop_cidadao','pop_camponesa','pop_mercador','pop_artesao']){
 const src='assets/populacao/'+id+'.png',dst='out/textures/'+id+'.webp'
 if(!fs.existsSync(dst)||fs.statSync(src).mtimeMs>fs.statSync(dst).mtimeMs)
   execFileSync('convert',[src,'-strip','-quality','90','-define','webp:alpha-quality=100',dst])
 frames[id]='data:image/webp;base64,'+fs.readFileSync(dst).toString('base64')
}
fs.writeFileSync('out/textures.js','const sources='+JSON.stringify(frames)+';')

// Original crownwork medallions, six player castles, and four material plates.
const crownManifest=JSON.parse(fs.readFileSync('assets/coroa/manifest.json'))
if(Object.keys(crownManifest).length!==26)throw Error('Assets da cidadela incompletos')
for(const [id,{file}] of Object.entries(crownManifest)){
 const src='assets/coroa/'+file,dst='out/textures/'+id+'.webp'
 if(!fs.existsSync(dst)||fs.statSync(src).mtimeMs>fs.statSync(dst).mtimeMs)
   execFileSync('convert',[src,'-strip','-quality',id.startsWith('citadel_')?'94':'92','-define','webp:alpha-quality=100',dst])
 frames[id]='data:image/webp;base64,'+fs.readFileSync(dst).toString('base64')
}
fs.writeFileSync('out/textures.js','const sources='+JSON.stringify(frames)+';')

// Original fortress expansion: 48 modular palace/wall/tower/gate pieces,
// six fog banks and 32 late-game buildings. Converted once, packed locally.
const fortressManifest=JSON.parse(fs.readFileSync('assets/fortaleza/manifest.json'))
if(Object.keys(fortressManifest).length!==44)throw Error('Atlas da fortaleza incompleto')
for(const [id,{file}] of Object.entries(fortressManifest)){
 const src='assets/fortaleza/'+file,dst='out/textures/'+id+'.webp'
 if(!fs.existsSync(dst)||fs.statSync(src).mtimeMs>fs.statSync(dst).mtimeMs)
   execFileSync('convert',[src,'-strip','-quality',id.startsWith('fog_')?'84':'91','-define','webp:alpha-quality=100',dst])
 frames[id]='data:image/webp;base64,'+fs.readFileSync(dst).toString('base64')
}
fs.writeFileSync('out/textures.js','const sources='+JSON.stringify(frames)+';')
// Portões de pedra usados como ilustração da Muralha nos painéis (assets/muralhas guarda a coleção completa).
for(let n=4;n<=10;n++){
 const id='portao_'+n,src='assets/muralhas/portao-'+n+'.png',dst='out/textures/'+id+'.webp'
 if(!fs.existsSync(dst)||fs.statSync(src).mtimeMs>fs.statSync(dst).mtimeMs)
   execFileSync('convert',[src,'-resize','340x340>','-strip','-quality','92','-define','webp:alpha-quality=100',dst])
 frames[id]='data:image/webp;base64,'+fs.readFileSync(dst).toString('base64')
}
// Cidade pintada: ladrilhos prontos de assets/cidade/acabamento.py e uma visão geral pequena.
for(const f of fs.readdirSync('assets/cidade/frames').sort()){
 const id=f.slice(0,-5);fs.copyFileSync('assets/cidade/frames/'+f,'out/textures/'+f)
 frames[id]='data:image/webp;base64,'+fs.readFileSync('assets/cidade/frames/'+f).toString('base64')
}
// Identidade do governante: retratos, expressões de Sir Aldric, heráldica, emblemas, molduras, baú e medalhão GRÁTIS,
// prontos de ferramentas/arte-identidade.py. Substituem os retratos antigos de mesmo nome.
for(const f of fs.readdirSync('assets/identidade/frames').sort()){
 const id=f.slice(0,-5);fs.copyFileSync('assets/identidade/frames/'+f,'out/textures/'+f)
 frames[id]='data:image/webp;base64,'+fs.readFileSync('assets/identidade/frames/'+f).toString('base64')
}
// Castelo por peças (castelo-arte.js monta os 40 níveis) e ilustrações das caçadas, itens, equipamentos, pesquisas e tropas
// (ferramentas/arte-cacadas.py). Já vêm prontas; as de mesmo nome substituem as antigas.
// Folhas de animação da 0.68: criaturas (assets/criaturas), unidades em 3D (assets/unidades), marcos das províncias e efeitos.
for(const pasta of ['assets/castelo/frames/','assets/cacadas/frames/','assets/criaturas/frames/','assets/unidades/frames/','assets/marcos/frames/','assets/efeitos/frames/','assets/covis/frames/','assets/loja/frames/'].filter(fs.existsSync))for(const f of fs.readdirSync(pasta).sort()){
 const id=f.slice(0,-5);fs.copyFileSync(pasta+f,'out/textures/'+f)
 frames[id]='data:image/webp;base64,'+fs.readFileSync(pasta+f).toString('base64')
}
const valleyManifest=JSON.parse(fs.readFileSync('assets/vale-interno/manifest.json'))
if(Object.keys(valleyManifest).length!==24)throw Error('Atlas Vale interno incompleto')
for(const [id,{file}] of Object.entries(valleyManifest)){
 const src='assets/vale-interno/'+file,dst='out/textures/'+id+'.webp'
 if(!fs.existsSync(dst)||fs.statSync(src).mtimeMs>fs.statSync(dst).mtimeMs)
   execFileSync('convert',[src,'-strip','-quality','91','-define','webp:alpha-quality=100',dst])
 frames[id]='data:image/webp;base64,'+fs.readFileSync(dst).toString('base64')
}
// Arte que só serve de matéria-prima para a pintura da cidade, ou que ficou sem uso, não vai para o jogo.
const FORA=require('./arte-fora.cjs')
for(const id of Object.keys(frames))if(FORA.test(id))delete frames[id]
// Seis pinturas congeladas: usam o arquivo já codificado para o pacote sair idêntico em qualquer ImageMagick.
for(const f of fs.readdirSync('assets/imagens-fixas').sort()){
 const id=f.slice(0,-5);if(Object.hasOwn(frames,id))frames[id]='data:image/webp;base64,'+fs.readFileSync('assets/imagens-fixas/'+f).toString('base64')
}
fs.writeFileSync('out/textures.js','const sources='+JSON.stringify(frames)+';')
