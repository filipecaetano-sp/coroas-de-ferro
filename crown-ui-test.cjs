const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const sources=vm.runInNewContext(fs.readFileSync('out/textures.js','utf8')+'\nsources'),ui=fs.readFileSync('ui.js','utf8'),sprites=fs.readFileSync('sprites.js','utf8')
const cut=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b))
const context=vm.createContext({console,structuredClone,assert,sources,window:{}})
vm.runInContext(fs.readFileSync('core.js','utf8')+`
let s=pioneerWorld(100000),world=0,fold=false,showGrid=false,lastHud='',focusId=0,realmMiniImage=null,panel,html
let cams=[[0,0,1],[...project(home),1]]
const textures=new Map(Object.keys(sources).map(k=>[k,{src:k}]))
const mapElements={},$=id=>mapElements[id]||(mapElements[id]={innerHTML:'',classList:{toggle(){}}})
const fmt=a=>a.join(','),esc=String,portrait=(id,cls='')=>{assert.ok(textures.has(id),id);return '<img data-art="'+id+'" class="'+cls+'">'},btn=(t,o,c='')=>'<button class="'+c+'" onclick="'+o+'">'+t+'</button>'
const setHud=(el,h)=>{el.innerHTML=h},warning=()=>'',invasionList=()=>[],unreadMail=()=>0,updateRealmCoordinates=()=>{},updateJobMeters=()=>{},secs=n=>String(Math.ceil(n/1000)),jobMeter=()=>'',jobName=j=>names[j.i]
const go=(t,o)=>btn(t,o,'go'),show=fn=>{panel=fn;html=fn()[1]},render=()=>{html=panel()[1]},animateCards=()=>{}
ensureLayout(s)
`+cut(sprites,'const soldiers','const civic')+cut(sprites,'const eraKeys','// Contextual assets')+cut(ui,'function compactNumber','function researchBenefit')+cut(ui,'function iconControl','function cost(')+cut(ui,'function construction()','function toggleGrid()')+cut(fs.readFileSync('inventory-ui.js','utf8'),'let inventoryCategory','function itemDetails(')+`
const navCount=n=>n?'<b>'+n+'</b>':''
hud();assert.equal(($('header').innerHTML.match(/class="icon-control /g)||[]).length,6)
assert.equal(($('footer').innerHTML.match(/navMedal/g)||[]).length,5)
assert.match($('header').innerHTML,/hero_governor/);assert.match($('footer').innerHTML,/medal_map/)
assert.match($('footer').innerHTML,/aria-label="Itens"/)
construction();assert.equal((html.match(/class="constructionCard /g)||[]).length,16);assert.match(html,/Muro/);assert.match(html,/throne_1/)
window.setBuildFilter('ready');assert.ok((html.match(/class="constructionCard /g)||[]).length<16)
bag();assert.match(html,/item_supplies/)
s.levels[0]=40;s.r=[999999,1000000,8000000,100000];lastHud='';world=1
hud();assert.match($('#region').innerHTML,/focusRealm/);assert.match($('#region').innerHTML,/focusCapital/);assert.match($('footer').innerHTML,/medal_city/);assert.match($('header').innerHTML,/1 mi/)
console.log('HUD cidade/reino, cinco atalhos, seis indicadores, zoom/mapa, accessible names, catálogo de 16 construções, filtros e inventário com arte válida.')
`,context)
