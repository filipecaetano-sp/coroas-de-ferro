const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const context=vm.createContext({console,structuredClone,window:{}})
const ui=fs.readFileSync('ui.js','utf8'),helper=ui.slice(ui.indexOf('function duration('),ui.indexOf('// Situação dos lotes, em palavras'))
const panels=ui.slice(ui.indexOf('function padlock('),ui.indexOf('function mission(force')),fim=(f,re)=>fs.readFileSync(f,'utf8').match(re)[0],hud=ui.slice(ui.indexOf('function shortTime'),ui.indexOf('function iconControl'))
const controles=fim('menu-ui.js',/const vistaPredio=[^]*?(?=const vistasMenu)/)+fim('menu-ui.js',/function abasReais[^]*?(?=function faixaRecursos)/)
vm.runInContext(fs.readFileSync('core.js','utf8')+'\n'+controles+`
let s=pioneerWorld(100000),panel,title='',html='',selected
const soldiers=['infantaria','arqueiro','cavalaria','catapulta'], materials=['madeira','comida','pedra','ferro']
const esc=String,portrait=(id,cls='')=>'<img class="'+cls+'" data-art="'+id+'">',btn=(name,action,cls='')=>'<button class="'+cls+'" onclick="'+action+'">'+name+'</button>',go=(name,action)=>btn(name,action,'go'),row=(...a)=>a.join('')
const secs=ms=>duration(ms),fmt=(a,labels=goods)=>a.map((v,i)=>v+' '+labels[i]).join(' · '),clock=String
const menuBanner=(id,t,d)=>portrait(id)+t+d,statStrip=a=>a.map(x=>x.join(':')).join(' '),listAction=(id,t,d,a)=>btn(portrait(id)+t+' '+d,a)
const architectureRange=()=>'',architectureName=(i,l)=>names[i],demoArt=(i)=>'site'+i,site=(i,l)=>'site'+i,visual=(id,t,d)=>portrait(id)+t+d,shieldText=()=>'Protegido',eraNames=Array(20).fill('Era'),eraIndex=l=>Math.floor(l/2),jobName=j=>j.kind,animateCards=()=>{}
const premioLista=p=>[...Object.entries(p.itens||{}).map(([id,n])=>({id,art:'item_'+id,nome:id,n,desc:''})),...(p.vip?[{art:'medal_crown',nome:'VIP',n:p.vip,desc:''}]:[])]
const numero=n=>Math.round(n).toLocaleString('pt-BR')
const show=fn=>{panel=fn;render()},render=()=>{[title,html]=panel()},$=()=>null,toast=String
`+fs.readFileSync('fx.js','utf8').match(/^const fmtNumero=.*$/m)[0]+'\n'+fs.readFileSync('cacada-ui.js','utf8').match(/^const cacaLiberada=.*$/m)[0]+'\n'+helper+'\n'+hud+'\n'+panels+'\n'+fs.readFileSync('predio-ui.js','utf8')+'\n'+fs.readFileSync('operations-ui.js','utf8')+'\n'+fs.readFileSync('requisitos-ui.js','utf8')+'\n'+fs.readFileSync('inventory-ui.js','utf8')+'\n'+fs.readFileSync('activities-ui.js','utf8'),context)
const run=x=>vm.runInContext(x,context)
run('resources()')
assert.match(run('html'),/Planejamento econômico/)
assert.match(run('html'),/glifo-bau/)
assert.match(run('html'),/aria-pressed="true"[^>]*>Estoque</)
run('economyUI()')
assert.match(run('html'),/Produção e capacidade/)
assert.match(run('html'),/Sem produção/)
assert.match(run('html'),/Recolha antes/)
assert.ok((run('html').match(/class="economy-row"/g)||[]).length>=4)
run('s.levels[2]=1;s.army[0]=armyCapacity(s);army()')
assert.match(run('html'),/0 vagas/)
run('buildingUI(2)')
assert.match(run('html'),/id="trainSubmit"[^>]*disabled/)
run("modifyItem(s,'recruit0',1);itemDetails('recruit0')")
assert.match(run('html'),/vagas/)
assert.equal(run("itemUseLimit(itemsById.recruit0,0)"),0)
run('s.levels[3]=1;s.hurt[0]=12;s.r[1]=20;buildingUI(3)')
// O botão mostra o custo que o comando cobra (até a 0.69 mostrava uma conta antiga, só de comida).
assert.match(run('html'),/>Curar 6 de 12</);assert.match(run('html').split('Curar 6 de 12<')[0],/data-custo="9"[\s\S]*data-custo="18"/);assert.deepEqual([...run('healPlan(6,s).cost')],[9,18,0,0])
run('s.levels[0]=40;s.t+=day*8;syncActivity(s);activityUI()')
assert.match(run('html'),/Trazer recursos do mapa/)
run('s.levels[4]=40;economyUI()')
assert.match(run('html'),/Castelo concluído/)
// Os três blocos que saíram do inventário continuam ao alcance: reserva e ajuda em Recursos, presente diário em Eventos.
run('s.pending=[5,0,0,0];resources()');assert.match(run('html'),/Reserva de recursos/);assert.match(run('html'),/socorroUI\(\)/)
run('bag()');assert.doesNotMatch(run('html'),/Presente diário|Reserva de recursos|Ajuda do reino/)
console.log('Economy UI templates: navigation, funding, storage, capacity, training and recruits, partial healing, scaled tasks and maximum level OK')
