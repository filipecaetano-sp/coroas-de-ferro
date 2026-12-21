// Verifies the operations panel templates and input logic without a browser.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const files=['core.js','operations-ui.js']
const context=vm.createContext({console,structuredClone})
vm.runInContext(fs.readFileSync(files[0],'utf8')+`
let s=pioneerWorld(100000);s.levels[0]=2;s.levels[2]=1;s.r=[1000,1000,0,0]
const soldiers=['infantaria','arqueiro','cavalaria','catapulta'];
let panel=true, testHtml='', dom={}
const $=q=>dom[q]||null, aside={querySelectorAll:()=>[]}
const portrait=(id,cls)=>'<img class="'+cls+'" data-art="'+id+'">'
const esc=x=>String(x), btn=(title,action,css='')=>'<button class="'+css+'" onclick="'+action+'">'+title+'</button>',go=(title,action)=>btn(title,action,'go')
const secs=ms=>Math.ceil(ms/1000)+' s',jobName=j=>j.kind,jobMeter=j=>'<progress data-job-meter="'+j.id+'"></progress>'
const menuBanner=(id,title,desc)=>title+' '+desc,statStrip=a=>a.map(x=>x.join(':')).join(' ')
const cost=d=>'<span>'+d.cost.join(',')+'</span>',show=fn=>testHtml=fn()[1],toast=x=>x,render=()=>{},cmd=(type,payload)=>({type,payload})
`+fs.readFileSync(files[1],'utf8'),context)
const run=s=>vm.runInContext(s,context)
assert.match(run('trainingControls(0,30)'),/id="trainQty"[^>]*value="30"/)
assert.equal(run('trainMax(0)'),100)
run('dom={"#trainQty":{value:"9"},"#trainSlider":{},"#trainCost":{},"#trainSubmit":{},".training-box":{dataset:{unit:"0"}}};trainQuantity(9)')
assert.equal(run("dom['#trainSubmit'].textContent"),'Treinar 9 soldados')
assert.equal(run("dom['#trainSubmit'].disabled"),false)
run("trainQuantity('1.5',true)")
assert.equal(run("dom['#trainSubmit'].disabled"),true)
run("s.r=[0,0,0,0];trainQuantity(15)")
assert.equal(run("dom['#trainSubmit'].disabled"),true)
assert.match(run('collectButton(0)'),/disabled/)
run('s.stock[0]=3600000;queueCenter()')
assert.match(run('collectButton(0)'),/Recolher · 1/)
assert.match(run('testHtml'),/Nenhuma atividade/)
run("s.jobs=[{id:1,kind:'train',q:'train0',i:0,start:s.t,end:s.t+9000,a:[9,0,0,0]}];queueCenter()")
assert.match(run('testHtml'),/data-job-time="1"/)
assert.match(run('testHtml'),/job\(1\)/)
console.log('UI templates: quantidades, recursos, botões desabilitados, fila vazia/ativa e coleta OK')
