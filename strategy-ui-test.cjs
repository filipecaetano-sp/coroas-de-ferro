const fs=require('node:fs'),vm=require('node:vm'),A=require('node:assert/strict')
const c=vm.createContext({console,structuredClone,window:{},assert:A})
c.sources=vm.runInNewContext(fs.readFileSync('out/textures.js','utf8')+'\nsources')
const helpers='const hudIcons='+fs.readFileSync('sprites.js','utf8').split('const hudIcons=')[1].split('function portrait(')[0]
vm.runInContext(fs.readFileSync('core.js','utf8')+`
var errors={},localStorage={},materials=['hud_wood','hud_food','hud_stone','hud_iron']
let s=newWorld(100000),panel,html='',title='',selected,sent=null,el={'#estimate':{innerHTML:''},'#formationDescription':{}},world=0
let soldiers=['infantaria','arqueiro','cavalaria','catapulta']
const $=id=>el[id],esc=String,fmt=x=>x.join(', '),portrait=(id,cls='')=>{assert.ok(sources[id],id);return '<img data-art="'+id+'">'}
const btn=(t,a,cls='')=>'<button data-action="'+a+'">'+t+'</button>',go=btn,row=(...a)=>a.join(''),menuBanner=(id,t,d)=>portrait(id)+t+d,listAction=(id,t,d,a)=>btn(portrait(id)+t+d,a),clock=String,secs=String,horaMarcada=String
const show=fn=>{panel=fn;render()},render=()=>{[title,html]=panel()},toast=()=>{},cmd=async(type,p)=>{sent={type,p};return true}
const brasaoImg=()=>'',estiloImg=()=>'',retratoMoldura=()=>'',avatarHtml=()=>'',avatarDe=b=>b,perfilCartao=(p,arte)=>portrait(arte)+p.nome
`+helpers+'\n'+fs.readFileSync('inventory-ui.js','utf8')+'\n'+fs.readFileSync('region.js','utf8')+'\n'+fs.readFileSync('alliance-ui.js','utf8'),c)
const run=x=>vm.runInContext(x,c)
;(async()=>{
  run("s.levels[0]=10;s.army=[200,100,50,50];s.region.clan=0;s.strategy.merit=120;strategyUI()")
  A.match(run('html'),/Muralha de escudos/);A.match(run('html'),/Bônus de campanha hoje/)
  run('campaignFinder()');A.match(run('html'),/Desafio até nível 10/)
  run('alliance();allianceStoreUI()');A.match(run('html'),/120 créditos disponíveis/);A.match(run('html'),/Baú de campanha/);A.match(run('html'),/Castelo nível 20 necessário/)
  run("let p;for(let x=home[0]-6;x<=home[0]+6&&!p;x++)for(let y=home[1]-6;y<=home[1]+6;y++)if(tile([x,y]).k===4&&!same([x,y],first)){p=[x,y];break};dispatchUI('attack',p)")
  A.match(run('html'),/Dificuldade do acampamento/);A.match(run('html'),/Formação de combate/)
  run("window.changeFormation('1');window.changeChallenge('10');window.marchPreset(1)")
  A.match(run("el['#estimate'].innerHTML"),/Desafio nível 10/);A.match(run("el['#estimate'].innerHTML"),/Muralha de escudos/)
  await run('window.sendMarch()')
  A.equal(run('sent.p.challenge'),10);A.equal(run('sent.p.formation'),1)
  run("s.inventory.campaignChest=1;itemDetails('campaignChest')")
  A.match(run('html'),/Madeira · 2.500/)
  console.log('UI: campanhas, loja, todos os assets dos itens novos, seleção de formação e dificuldade, envio de marcha e baú OK')
})().catch(e=>{console.error(e);process.exitCode=1})
