const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const sources=vm.runInNewContext(fs.readFileSync('out/textures.js','utf8')+'\nsources'),ui=fs.readFileSync('ui.js','utf8'),sprites=fs.readFileSync('sprites.js','utf8')
const cut=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b))
const context=vm.createContext({console,structuredClone,assert,sources,errors:{},localStorage:{},window:{},document:{querySelector:()=>null,body:{classList:{toggle(){}}}}})
vm.runInContext(fs.readFileSync('core.js','utf8')+`
let chosenLot=null,s=pioneerWorld(100000),world=0,fold=false,showGrid=false,lastHud='',focusId=0,realmMiniImage=null,panel,html
let cams=[[0,0,1],[...project(home),1]]
const padlock=()=>'<i class="padlock"></i>'
const textures=new Map(Object.keys(sources).map(k=>[k,{src:k}]))
const mapElements={},$=id=>mapElements[id]||(mapElements[id]={innerHTML:'',classList:{toggle(){}}})
const fmt=a=>a.join(','),esc=String,portrait=(id,cls='')=>{assert.ok(textures.has(id),"arte ausente: "+id);return '<img data-art="'+id+'" class="'+cls+'">'},btn=(t,o,c='')=>'<button class="'+c+'" onclick="'+o+'">'+t+'</button>'
const setHud=(el,h)=>{el.innerHTML=h},warning=()=>'',invasionList=()=>[],unreadMail=()=>0,updateRealmCoordinates=()=>{},miniAtualiza=()=>{},updateJobMeters=()=>{},secs=n=>String(Math.ceil(n/1000)),jobMeter=()=>'',jobName=j=>names[j.i]
const go=(t,o)=>btn(t,o,'go'),show=fn=>{panel=fn;html=fn()[1]},render=()=>{html=panel()[1]},animateCards=()=>{}
ensureLayout(s)
`+fs.readFileSync('provincias-ui.js','utf8').match(/^const reinoMiniNo=.*$/m)[0]+`
const estiloImg=id=>'<img data-art="estilo_'+id+'">'
const avatarHtml=(a,cls)=>retratoMoldura(a.retrato,a.moldura,cls),avatarDe=b=>({retrato:governorArt(b),moldura:b.perfil?.moldura||'ferro'})
`+cut(fs.readFileSync('heraldica.js','utf8'),'function retratoMoldura','// ---------- panos')+`
const sat=x=>Math.max(0,Math.min(1,x)),TOWN_ZOOM=1
`+fs.readFileSync('cacada-ui.js','utf8').match(/^const cacaLiberada=.*$|^function vigorHud[\s\S]*?^}$/gm).join('\n')+'\n'+cut(ui,'function duration(','// Hora marcada')+cut(ui,'function shortTime','function jobMeter(')+cut(sprites,'const soldiers','// Desenho de cada construção')+fs.readFileSync('catalogo-arte.js','utf8')+fs.readFileSync('castelo-arte.js','utf8')+cut(sprites,'const beaconNames','// Contextual assets')+cut(sprites,'function governorArt','function worldArt')+cut(ui,'function compactNumber','function researchBenefit')+cut(ui,'function iconControl','function padlock(')+cut(ui,'// Situação dos lotes, em palavras','function recenterTown()')+cut(fs.readFileSync('inventory-ui.js','utf8'),'let inventoryCategory','function itemDetails(')+`
// A rotina do Conselho roda antes da verificação de cache do HUD.
let agoraHud=0
const performance={now:()=>agoraHud}
`+fs.readFileSync('alliance-ui.js','utf8')+`
`+cut(fs.readFileSync('menu-ui.js','utf8'),'function glifoReal(','function faixaRecursos(')+`
const gateway={}
`+fs.readFileSync('feedback-ui.js','utf8').match(/^const reino(Ligado)?=.*$|^function hudPessoas[\s\S]*?^}$|^const hud(Feedback|ReinoChave)=.*$/gm).join('\n')+`
const navCount=n=>n?'<b>'+n+'</b>':''
hud();assert.equal(($('header').innerHTML.match(/class="icon-control /g)||[]).length,5);assert.equal(($('header').innerHTML.match(/class="governor-hud"/g)||[]).length,1)
assert.match($('#settlement').innerHTML,/powerAmount/)
assert.equal(avisoCasa.convite,0)
const primeiraLeitura=avisoCasa
agoraHud=1799;hud();assert.equal(avisoCasa,primeiraLeitura)
agoraHud=1800;hud();assert.notEqual(avisoCasa,primeiraLeitura)
assert.match($('#tasks').innerHTML,/aria-label="Construir"[^>]+onclick="construction[(]/)
function confereBarra(destino){
  const rodape=$('footer').innerHTML
  assert.equal((rodape.match(/navMedal/g)||[]).length,3)
  assert.equal((rodape.match(/class="destino-real"/g)||[]).length,4)
  assert.equal((rodape.match(/id="switch"/g)||[]).length,1)
  assert.ok(rodape.includes('id="switch" aria-label="'+destino+'"'))
  for(const [rotulo,acao,arte] of [
    ['Missões','missionList()','medal_book'],['Itens','bag()','medal_bag'],['Correio','mail()','medal_mail'],
    ['Cidade','switchMap(0)','glifo-cidade'],['Exército','army()','glifo-exercito'],
    ['Aliança','alliance()','glifo-alianca'],['Mapa','switchMap(1)','glifo-mapa']
  ]){
    const botoes=rodape.split('</button>').filter(x=>x.includes('aria-label="'+rotulo+'"'))
    assert.equal(botoes.length,1,rotulo)
    assert.ok(botoes[0].includes('onclick="'+acao+'"')&&botoes[0].includes(arte),rotulo)
  }
}
confereBarra('Mapa')
assert.match($('header').innerHTML,/hero_governor/)
// O cabeçalho acompanha o retrato, a moldura e o estilo do perfil; o nível do castelo fica junto do estilo
s.perfil={...perfilNew(),registrado:true,nome:'Helena',retrato:'cora',moldura:'bronze',estilo:'guardiao'};lastHud='';hud()
assert.match($('header').innerHTML,/portrait_cora/);assert.match($('header').innerHTML,/moldura_bronze/);assert.match($('#settlement').innerHTML,/estilo_guardiao/);assert.ok($('#settlement').innerHTML.includes('<b>1</b>'))
delete s.perfil;lastHud='';hud()
assert.match($('header').innerHTML,/hero_governor/);confereBarra('Mapa')
assert.match($('footer').innerHTML,/aria-label="Itens"/)
construction();assert.equal((html.match(/class="constructionCard /g)||[]).length,22);assert.match(html,/Muro/);assert.match(html,/castelo_1/)
// Com um lote tocado, só aparece o que cabe nele
construction(CITY_LOTS.find(l=>l.uso==='produtivo'&&l.nivel===1).id);assert.equal((html.match(/class="constructionCard /g)||[]).length,6);assert.match(html,/Lotes produtivos: /);construction()
window.setBuildFilter('ready');assert.ok((html.match(/class="constructionCard /g)||[]).length<22)
bag();assert.match(html,/item_supplies/)
// Obra em andamento: o selo mostra o tempo restante
s.jobs=[{id:7,kind:'build',i:1,start:s.t,end:s.t+3600000}];lastHud='';hud();assert.match($('#tasks').innerHTML,/data-job-time="7"/);s.jobs=[]
s.levels[0]=40;s.r=[999999,1000000,8000000,100000];lastHud='';world=1
hud();assert.match($('#region').innerHTML,/focusRealm/);assert.match($('#region').innerHTML,/focusCapital/);confereBarra('Cidade');assert.match($('header').innerHTML,/1 mi/)
console.log('HUD cidade/reino, sete atalhos no rodapé, avisos do Conselho, zoom/mapa, nomes acessíveis, catálogo de 22 construções, filtros e inventário com arte válida.')
`,context)
