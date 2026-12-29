const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const c=vm.createContext({console,structuredClone})
const code=fs.readFileSync('ui.js','utf8')
const fx=fs.readFileSync('fx.js','utf8'),premios=fx.slice(fx.indexOf('function itensLista('),fx.indexOf('const premioFita='))
const amb=fs.readFileSync('ambience.js','utf8'),pop=amb.slice(amb.indexOf('function residentCount('),amb.indexOf('function rebuildRoutes('))
const panel=code.slice(code.indexOf('function compactNumber('),code.indexOf('function hud()'))
vm.runInContext(fs.readFileSync('core.js','utf8')+`
let s=pioneerWorld(100000),title='',html=''
const esc=x=>String(x),btn=(name,op)=>'<button>'+name+'</button>',go=btn
const menuBanner=(id,title,desc)=>title+' '+desc,statStrip=a=>a.map(x=>x.join(':')).join(' '),secs=x=>x/1000+' s'
const soldiers=['infantaria','arqueiro','cavalaria','catapulta'];const site=(i,l)=>'site'+i,portrait=(id,cls)=>'<img data-id="'+id+'">',listAction=(id,title,desc)=>title+' '+desc
const governorArt=()=>'hero_governor',avatarDe=()=>({retrato:governorArt()})
const show=fn=>{[title,html]=fn()}
`+pop+premios+panel,c)
const run=cmd=>vm.runInContext(cmd,c)
run('progressionUI()')
assert.match(run('html'),/Nível 1 \/ 100/)
assert.match(run('html'),/Soberania/)
assert.match(run('html'),/Castelo 2/)
run('s.lordXP=lordXPFor(10);progressionUI()')
assert.match(run('html'),/Receber recompensa/)
assert.match(run('html'),/data-item-id=/)
run('act(s,"claimLord",{});progressionUI()')
assert.match(run('html'),/Nível 10/)
run('act(s,"claimLord",{});progressionUI()')
assert.match(run('html'),/Disponível ao chegar ao nível 15/)
run('s.levels=names.map(()=>40);s.lordXP=lordXPFor(100);s.lordClaimed=20;progressionUI()')
assert.match(run('html'),/Nível máximo alcançado/)
assert.match(run('html'),/3[.]200 habitantes/)
assert.match(run('html'),/Todas as recompensas/)
assert.equal(run('researchBenefit(0,8)'),'3 marchas · +30% carga · +18% velocidade')
assert.match(run('researchBenefit(2,40)'),/125%/)
// 0.69: vírgula decimal e textos dos estudos novos, que vêm de academia.ts.
assert.equal(run('researchBenefit(1,11)'),'+103,5% produção')
for(let i=16;i<49;i++)assert.match(run('researchBenefit('+i+',1)'),/^[+−]\d/)
assert.equal(run('compactNumber(5000000)'),'5 mi')
console.log('Progression UI, membership, account levels, milestones, research benefits and compact numbers validated')
