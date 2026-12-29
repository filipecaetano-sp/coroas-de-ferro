// Exercises the updated commander, alliance, ranking and expedition panels in
// memory, with real core state and actual asset selectors.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const c=vm.createContext({console,structuredClone,window:{}})
const helpers='const hudIcons='+fs.readFileSync('sprites.js','utf8').split('const hudIcons=')[1].split('function portrait(')[0]
const region=fs.readFileSync('region.js','utf8')
vm.runInContext(fs.readFileSync('core.js','utf8')+`
var errors={}
let s=newWorld(100000),selected,panel,html='',world=0
s.cityName='Valedouro'
let el={'#estimate':{innerHTML:''}},aside={scrollTop:0};const render=()=>{html=panel()[1]},duration=String;const soldiers=['infantaria','arqueiro','cavalaria','catapulta']
const $=id=>el[id]||null, esc=String,portrait=(id,cls='')=>'<img data-art="'+id+'" class="'+cls+'">',btn=(title,action,cls='')=>'<button class="'+cls+'" data-action="'+action+'">'+title+'</button>',go=(t,a)=>btn(t,a,'go'),row=(...a)=>a.join(''),fmt=(a)=>a?.join(',')||'',secs=n=>String(n),clock=n=>String(n),horaMarcada=n=>String(n),show=fn=>{panel=fn;html=fn()[1]},menuBanner=(id,t,d)=>portrait(id)+' '+t+' '+d,listAction=(id,t,d,a)=>btn(portrait(id)+t+d,a),toast=()=>{},prev=()=>{},textures=new Map([['hero_lia',{src:'lia'}],['hero_breno',{src:'breno'}],['hero_iris',{src:'iris'}]]),cost=()=>'',shieldTextStub=()=>'',site=()=>'',workFraction=()=>.5
const brasaoImg=()=>'',estiloImg=()=>'',retratoMoldura=()=>'',avatarDe=b=>({retrato:governorArt(b)}),avatarHtml=(a,cls)=>portrait(a.retrato,cls),perfilCartao=(p,arte)=>portrait(arte)+p.nome
`+helpers+'\n'+region+'\n'+fs.readFileSync('alliance-ui.js','utf8')+'\n'+fs.readFileSync('coleta-ui.js','utf8'),c)
const run=x=>vm.runInContext(x,c)
run('officersUI()')
for(const id of ['hero_lia','hero_breno','hero_iris'])assert.match(run('html'),new RegExp(id))
run('ranks()')
assert.match(run('html'),/hero_governor/)
assert.match(run('html'),/portrait_alda/)
assert.match(run('html'),/portrait_bento/)
run('alliance()')
assert.match(run('html'),/crest_wolf/)
assert.match(run('html'),/crest_sun/)
assert.match(run('html'),/crest_neutral/)
run('cityTarget(seats[1])')
assert.match(run('html'),/portrait_rui/)
run("dispatchUI('gather',first)")
assert.match(run('html'),/march-commander/)
assert.match(run('html'),/hero_breno/)
console.log('Commander, ranking, alliance, rival and expedition UI templates OK')

run('capitalUI()')
assert.match(run('html'),/imperial_capital/)
assert.equal((run('html').match(/class="royal-role /g)||[]).length,7)
assert.match(run('html'),/Aguardando a primeira coroação/)
run('window.capitalTab("war")')
assert.match(run('html'),/Inscrever cidade/)
run('s.cup.totals[0]=100000;crownCourt(s,0);window.capitalTab("court")')
assert.match(run('html'),/Seu cargo: Rei/)
assert.equal((run('html').match(/class="royal-controls"/g)||[]).length,6)
run('s.t=s.start+registration;render()')
assert.match(run('html'),/suspensos durante a guerra/)
assert.doesNotMatch(run('html'),/class="royal-controls"/)
console.log('Imperial capital and council UI templates, war tab and suspension states OK')
run('s=newWorld(0);capitalUI("war");act(s,"signup",{});s.bots.forEach(b=>b.next=day*3);simulate(s,registration);render()')
assert.match(run('html'),/0 \/ 3/)
assert.match(run('html'),/Disputar capital/)
run('act(s,"march",{p:capital,action:"capital",a:[2,0,0,0]});simulate(s,s.jobs.find(j=>j.p).end+500);render()')
assert.match(run('html'),/Retirar tropas de defesa/)
assert.match(run('html'),/data-cup-board/)
assert.match(run('html'),/assumiu a capital/)
run('act(s,"capitalWithdraw",{});simulate(s,finalBell);window.capitalTab("history")')
assert.match(run('html'),/Histórico de Valedouro/)
assert.match(run('html'),/Temporada 1/)
assert.match(run('html'),/Valedouro/)
console.log('Imperial phases, expedition controls, live rankings, events and season chronicles templates OK')
