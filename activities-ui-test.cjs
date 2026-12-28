const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const c=vm.createContext({structuredClone,console,window:{}})
vm.runInContext(fs.readFileSync('core.js','utf8')+`
let s=pioneerWorld(100000), panel, html
const esc=String, portrait=(id,cls)=>'<img data-sprite="'+id+'" class="'+cls+'">',btn=(title,a,cls='')=>'<button class="'+cls+'" data-command="'+a+'">'+title+'</button>',go=(title,a)=>btn(title,a,'go'),secs=n=>Math.ceil(n/1000)+' s',render=()=>{html=panel()[1]},show=fn=>{panel=fn;render()},animateCards=()=>{}
`+fs.readFileSync('cacada-ui.js','utf8').match(/^const cacaLiberada=.*$/m)[0]+`
const premioLista=p=>[...Object.entries(p.itens||{}).map(([id,n])=>({id,art:'item_'+id,nome:id,n,desc:''})),...(p.vip?[{art:'medal_crown',nome:'VIP',n:p.vip,desc:''}]:[])],compactNumber=String,listAction=btn
`+fs.readFileSync('activities-ui.js','utf8'),c)
const run=x=>vm.runInContext(x,c)
run('activityUI()')
assert.match(run('html'),/Tarefas diárias/)
assert.match(run('html'),/Recolher produção/)
assert.doesNotMatch(run('html'),/cmd\('claimDaily'/)
assert.equal((run('html').match(/class="tr-etapa /g)||[]).length,3);assert.match(run('html'),/tr-etapa proximo/);assert.match(run('html'),/tr-etapa trancado/)
// O presente diário saiu do inventário e mora aqui.
run('s.dailyNext=s.t+5000;render()');assert.match(run('html'),/Presente diário/);assert.doesNotMatch(run('html'),/cmd\('dailyItem'\)/);run('s.dailyNext=s.t;render()');assert.match(run('html'),/cmd\('dailyItem'\)/)
run('recordActivity(s,0,250);render()')
assert.match(run('html'),/cmd\('claimDaily',\{i:0\}\)/)
run("act(s,'claimDaily',{i:0});render()")
assert.match(run('html'),/tr-etapa recebido/);assert.match(run('html'),/Recebido/)
run("window.eventTab('weekly')")
assert.ok(run('html').includes(run('weeklyEvent(s).title')));assert.match(run('html'),/Renova em/)
run('recordActivity(s,weeklyEvent(s).task,weeklyEvent(s).goals[0]);render()')
assert.match(run('html'),/cmd\('claimWeekly',\{i:0\}\)/)
console.log('Events panel templates: tabs, objectives, progress, locked/ready/claimed rewards and actions OK')
