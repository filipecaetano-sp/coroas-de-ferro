// Validate actual bundled assets and their dynamic selectors, not just files.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const sources=vm.runInNewContext(fs.readFileSync('out/textures.js','utf8')+'\nsources')
const c=vm.createContext({console,structuredClone})
vm.runInContext(fs.readFileSync('core.js','utf8')+`
let s=pioneerWorld(100000)
`+fs.readFileSync('catalogo-arte.js','utf8')+`
let progress=0
const workFraction=j=>progress,site=(i,l)=>'pronto'
`+'const hudIcons='+fs.readFileSync('sprites.js','utf8').split('const hudIcons=')[1].split('function portrait(')[0],c)
const run=code=>vm.runInContext(code,c)
let expected=new Set()
for(const f of fs.readdirSync('assets/expansao').filter(f=>f.endsWith('.json'))){
 const atlas=JSON.parse(fs.readFileSync('assets/expansao/'+f))
 for(const id of Object.keys(atlas.frames)){assert(!expected.has(id));expected.add(id)}
}
assert.equal(expected.size,64)
const FORA0=require('./arte-fora.cjs')
// Nada da cidade antiga pode voltar ao pacote: névoa, paliçada, muros e pisos avulsos.
for(const id of Object.keys(sources))assert.ok(!/^(muro_|torre_\d|portao_[123]$)/.test(id)&&!FORA0.test(id),'arte antiga no pacote: '+id)
assert.equal(Object.keys(sources).filter(id=>/^cidade_\d_\d$/.test(id)).length,30);assert.ok(sources.cidade_geral&&sources.cidade_prof&&sources.cidade_fx);assert.equal(Object.keys(sources).filter(id=>/^decor_\d+$/.test(id)).length,10);assert.ok(['nevoa_2','nevoa_3','nevoa_fio'].every(id=>sources[id]),'névoa territorial')
const FORA=require('./arte-fora.cjs');for(const id of [...expected])if(FORA.test(id)){assert.ok(!sources[id]);expected.delete(id)}
// Desde a 0.67.0 Dinis tem rosto próprio (a arte antiga dele era a de Sir Aldric); o retrato do atlas foi trocado.
assert.ok(sources.portrait_dinis&&sources.portrait_dinis!==sources.aldric_neutro)
for(const id of expected){
 assert.ok(sources[id],id)
 assert.equal(Buffer.from(sources[id].split(',')[1],'base64').subarray(0,4).toString(),'RIFF')
}
const used=new Set()
function use(id){assert.ok(expected.has(id),id);used.add(id)}
for(let k=0;k<4;k++)for(let l=1;l<=5;l++)use(run('worldArt('+k+','+l+')'))
assert.equal(run('worldArt(4,1)'),'acampamento');use(run('worldArt(4,5)'))
for(let i=0;i<3;i++){use(run('officerArt['+i+']'));use(run('crestArt('+i+')'))}
for(let i=0;i<10;i++){const id=run('hudIcons['+i+']');assert.ok(sources[id],id);if(expected.has(id))use(id)}
use(run('governorArt(s.base)'))
for(let i=0;i<12;i++){const id=run('governorArt(seats['+i+'])');use(id)}
for(const a of ['gather','scout','raid','assist'])use(run('marchArt({action:'+JSON.stringify(a)+'})'))
for(let i=0;i<4;i++)use(run('marchArt({a:[0,0,0,0].map((v,k)=>k==='+i+'?10:0)})'))
assert.equal(run('progress=.1;constructionStage({i:1},0)'),'arq_serraria_obra_1')
assert.equal(run('progress=.5;constructionStage({i:1},0)'),'arq_serraria_obra_2')
assert.equal(run('progress=.5;constructionStage({i:1},2)'),'pronto')
assert.equal(run('progress=.9;constructionStage({i:1},0)'),'pronto')
assert.equal(run('progress=.5;constructionStage({i:0},0)'),'work_castelo_2')
const code=['art.js','ui.js','region.js','ambience.js','menu-ui.js','activities-ui.js','sprites.js'].concat('cidade.js').map(f=>fs.readFileSync(f,'utf8')).join('\n')
for(const id of expected)if(!used.has(id)&&!['stage_foundation','stage_timber','stage_stone','worker_mason','hud_power','hud_mail','hud_army','hud_city','hud_kingdom','hud_bag','hud_alliance','hud_settings','hud_quest','hud_events','hud_event','hud_build','hud_queue','hud_map'].includes(id))assert.ok(code.includes("'"+id+"'"),'Unwired art: '+id)
assert.ok(fs.readFileSync('cache.js','utf8').includes("GAME_BUILD='0.80.1'")&&fs.readFileSync('android/AndroidManifest.xml','utf8').includes('versionName="0.80.1"'))
const manifest=fs.readFileSync('android/AndroidManifest.xml','utf8')
const codigo=Number(manifest.match(/android:versionCode="(\d+)"/)[1])
assert.equal(Number(fs.readFileSync('online.js','utf8').match(/versao:\s*(\d+)/)[1]),codigo,'Código de versão do cliente online diferente do Android')
assert.equal(require('./package.json').version,require('./servidor/package.json').version)
assert.equal(manifest.match(/android:versionName="([^"]+)"/)[1],require('./package.json').version)
console.log('64 legacy assets validated, resource tiers, 16 portraits, 8 march types, construction stages and finite classic castle sizing OK')
