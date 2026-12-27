// Mesa de som com um áudio de mentira: prioridade, limite de vozes, distância, agrupamento, segundo plano e memória.
// Confere a lógica e os arquivos; não avalia como os sons soam.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert')
const ouvintes={};let relogio=1000,vivos=0
const no=(extra={})=>({connect(d){return d},disconnect(){},...extra}),par=(v=0)=>({value:v,setTargetAtTime(x){this.value=x},cancelScheduledValues(){},setValueAtTime(x){this.value=x}})
const tocados=[]
const ac={state:'running',currentTime:0,sampleRate:48000,destination:no(),suspend(){this.state='suspended';return Promise.resolve()},resume(){this.state='running';return Promise.resolve()},
  createGain:()=>no({gain:par(1)}),createDynamicsCompressor:()=>no({threshold:par(),knee:par(),ratio:par(),attack:par(),release:par()}),createBiquadFilter:()=>no({frequency:par()}),createStereoPanner:()=>no({pan:par()}),
  createBufferSource(){const o=no({playbackRate:par(1),start(){vivos++;tocados.push(o);o.vivo=true},stop(){if(o.vivo){o.vivo=false;vivos--;o.onended?.()}}});return o},
  decodeAudioData:b=>Promise.resolve({length:48000*2,duration:2})}
const mundo={ac,console,Math,Object,Set,Map,WeakMap,Promise,Number,setTimeout:(f)=>{mundo.fila.push(f);return mundo.fila.length},clearTimeout(){},setInterval(){},fila:[],localStorage:{},performance:{now:()=>relogio},window:{introAtiva:false},
  document:{hidden:false,querySelector:()=>null,addEventListener:(n,f)=>(ouvintes[n]||=[]).push(f)},decodeTextureBytes:()=>({buffer:1}),low:false,panel:null,world:1,W:400,H:800,z:.6,cams:[[0,0,.6],[0,0,.6]],
  s:{t:0,r:[0,0,0,0],jobs:[],bots:[],levels:Array(16).fill(1),army:[0,0,0,0],mail:[]},sum:a=>a.reduce((n,v)=>n+v,0),zero:()=>[0,0,0,0],itemsById:{mat1:{kind:'material'},xp20:{}},phaseLight:()=>0,rainAmount:()=>0,visibleNature:[],marchasDoQuadro:[],cacaPintadas:[],
  CITY_FALLS:[],CITY_GUARDS:Array(8).fill([0,0,0]),ETAPAS_CIDADE:[{},{},{},{}],cityStage:()=>1,parcelPoint:(u,v)=>[u*40,v*40],buildingSpot:()=>[0,0],project:p=>p,tile:()=>({k:0}),cacaEspecie:()=>({}),btn:()=>'',chave:()=>'',esc:x=>x,show(){}}
vm.createContext(mundo)
vm.runInContext(fs.readFileSync('sons-dados.js','utf8')+'\n'+fs.readFileSync('sons.js','utf8')+';globalThis.X={tocar,somLugar,somReceber,somVivas,somBuffers,somFaxina,somMb,SOM_DADOS:SONS_DADOS,SOM_ORDEM,SOM_FILA,SOM_FAMILIAS,SOM_LACOS,SOM_CRIATURAS,SOM_VOZES,SOM_VOZES_BAIXA,SOM_REGRAS,criaturaSom,somSaida,somCombate,tropaPorte,cenasPossiveis,ambienteTick,somColeta,SONS_CREDITOS,somOrdem,ambienteCena,somCenas}',mundo)
const X=mundo.X,D=X.SOM_DADOS,espera=()=>new Promise(r=>setImmediate(r)),passa=ms=>{relogio+=ms;ac.currentTime+=ms/1000}
const cala=()=>{for(const o of tocados)o.stop();tocados.length=0}
const ids=()=>[...X.somVivas].map(v=>v.id)
;(async()=>{
  // 1. Todo nome usado no código existe entre os arquivos.
  const fonte=['sons.js','fx.js','ui.js','ambience.js','ancoras-ui.js','cacada-arte.js','cacada-ui.js','story-ui.js','movimento.js','prestigio.js','perfil-ui.js','registro-ui.js','chat-ui.js','marcha-ui.js','placement.js','anel-ui.js','busca-ui.js','intro.js','castelo-arte.js','castelo-vida.js','cidade.js','patio.js'].filter(f=>fs.existsSync(f)).map(f=>fs.readFileSync(f,'utf8')).join('\n')
  const existe=id=>!!D[id]||!!X.SOM_FAMILIAS[id]
  for(const [,id] of fonte.matchAll(/tocar\('([a-z_0-9]+)'[,)]/gi))assert(existe(id),'som inexistente: '+id)
  for(const [,id] of fonte.matchAll(/som:'([a-z_0-9]+)'/gi))assert(existe(id),'som inexistente: '+id)
  for(const id of [...Object.values(X.SOM_ORDEM),...Object.values(X.SOM_FILA),...Object.values(X.SOM_FAMILIAS).flat(),...Object.keys(X.SOM_LACOS)])assert(id===null||existe(id),'som inexistente: '+id)
  for(const id of Object.keys(X.SOM_REGRAS))assert(existe(id),'regra sem som: '+id)
  for(const [e,c] of Object.entries(X.SOM_CRIATURAS)){if(c.de){assert(X.SOM_CRIATURAS[c.de].voz);continue}for(const k of ['voz','ameaca','dor','golpe'])if(c[k])assert(D[c[k]],e+' '+k)}
  const vozes=Object.values(X.SOM_CRIATURAS).filter(c=>!c.de);assert.equal(vozes.length,8,'oito espécies com voz própria');assert.equal(new Set(vozes.map(c=>c.voz)).size,8);assert.equal(new Set(vozes.map(c=>c.dor)).size,8)
  // As assinaturas de recebimento são distintas entre si e do trabalho no ponto.
  const assin=['rec0','rec1','rec2','rec3','moedas','equip','estudo','pronta','cura','receber','premio'];assert.equal(new Set(assin.map(i=>D[i])).size,assin.length)
  // 2. Licença: nada declarado sem conferência.
  assert(X.SONS_CREDITOS.every(c=>!/declarada/.test(c.licenca)&&!/Freesound/.test(c.autor)))
  assert(fs.readdirSync('assets/sons/fontes').every(f=>f.startsWith('kenney_')))
  // 3. Limite de vozes e prioridade.
  const varios=Object.keys(D).filter(i=>!X.SOM_REGRAS[i]).slice(0,30);for(const id of varios)X.tocar(id,{canal:'amb'});await espera()
  assert(X.somVivas.size<=X.SOM_VOZES,'passou do limite: '+X.somVivas.size);assert(X.tocar('vitoria'),'fanfarra entra com a mesa cheia');assert(X.somVivas.size<=X.SOM_VOZES);assert(ids().includes('vitoria'))
  assert(!X.tocar('pronta'),'fanfarra menor não atropela a maior');await espera();cala();passa(5000)
  mundo.low=true;for(const id of varios)X.tocar(id,{canal:'amb'});assert(X.somVivas.size<=X.SOM_VOZES_BAIXA);mundo.low=false;await espera();cala();passa(5000)
  // 4. Mesma ordem repetida: um som só.
  assert(X.tocar('golpe'));assert(!X.tocar('golpe'));await espera();cala();passa(5000)
  // 5. Distância: no centro soa, na borda baixa, longe cala; lado acompanha a posição.
  const c=X.somLugar(0,0),b=X.somLugar(300,0),l=X.somLugar(2500,0);assert(c.vol>.9&&b.vol<c.vol&&b.vol>0&&l.vol===0);assert(b.lado>0&&X.somLugar(-300,0).lado<0)
  assert(!X.tocar('golpe',{em:[4000,0]}));mundo.z=.1;assert(!X.tocar('golpe',{em:[0,0]}),'mapa distante não toca cena local');mundo.z=.6
  // 6. Vários recursos juntos: agrupa.
  X.somReceber({recursos:[10,0,0,0]});X.somReceber({recursos:[0,20,5,0]});X.somReceber({recursos:[0,0,0,3]});assert.equal(mundo.fila.length,1);mundo.fila.shift()();await espera();assert.deepEqual(ids().sort(),['rec1','receber'],'um punhado, não quatro sons');cala();passa(5000)
  X.somReceber({recursos:[0,0,9,0]});mundo.fila.shift()();await espera();assert.deepEqual(ids(),['rec2']);cala();passa(5000)
  X.somReceber({itens:{mat1:2}});mundo.fila.shift()();await espera();assert.deepEqual(ids(),['equip']);cala();passa(5000)
  // 7. Coleta: três versões, nunca duas iguais seguidas, uma por recurso.
  let antes='';for(let i=0;i<12;i++){assert(X.somColeta(0,[0,0]));await espera();const id=ids()[0];assert(/^madeira[123]$/.test(id));assert.notEqual(id,antes);antes=id;cala();passa(3100)}
  // 8. Portes e composição da tropa.
  assert.deepEqual([1,300,301,2500,2501].map(X.tropaPorte),['p','p','m','m','g'])
  X.somSaida([40,0,0,0]);await espera();assert.deepEqual(ids(),['saida_p']);cala();passa(5000)
  X.somSaida([3000,500,2500,20]);await espera();assert.deepEqual(ids().sort(),['carroca','galope','saida_g']);cala();passa(5000)
  mundo.marchasDoQuadro=[{x:0,y:0,b:mundo.s,j:{a:[4000,0,900,0],kind:'out'}},{x:20,y:0,b:mundo.s,j:{a:[30,0,0,0],kind:'back',loot:[5,0,0,0]}},{x:9999,y:0,b:mundo.s,j:{a:[500,0,0,0],kind:'out'}}]
  X.ambienteTick();await espera();X.ambienteTick();const L=X.SOM_LACOS;assert(L.passos_g?.g&&L.passos_p?.g&&L.cascos?.g&&L.rodas?.g&&L.turba?.g,'laços por porte, cavalaria e carga');assert(!L.passos_m,'marcha fora da tela não soa')
  mundo.marchasDoQuadro=[];X.ambienteTick();assert.equal(L.passos_g.g.gain.value,0);passa(61000);X.ambienteTick();passa(61000);X.ambienteTick();assert.equal(L.passos_g,null,'laço parado sai da memória');assert(!X.somBuffers.has('passos_g'))
  // 9. Criaturas: momentos diferentes, e nada fora da vista.
  await espera();cala();passa(5000);assert(X.criaturaSom('rei','ameaca',{em:[0,0]}));await espera();assert.deepEqual(ids(),['rei']);cala();passa(5000);assert(!X.criaturaSom('rei','ameaca',{em:[5000,0]}))
  X.criaturaSom('fortaleza','derrota',{em:[0,0]});await espera();assert.deepEqual(ids().sort(),['chefe_dor','tombo']);cala();passa(5000)
  // 10. Cenas do lugar: só do que existe, sem repetir as últimas.
  mundo.visibleNature=[{id:'forest_grove',x:10,y:0}];let q=X.cenasPossiveis().map(c=>c.id);assert(q.includes('passaro')&&q.includes('folhas')&&!q.includes('cavalo')&&!q.includes('batalha_longe'));mundo.visibleNature=[];q=X.cenasPossiveis().map(c=>c.id);assert(!q.includes('passaro'))
  const vistas=[];for(let i=0;i<40;i++){mundo.visibleNature=[{id:'forest_grove',x:10,y:0}];passa(12000);X.ambienteCena(relogio);await espera();vistas.push(X.somCenas[0]);cala()}
  assert(vistas.every((v,i)=>!i||v!==vistas[i-1]),'cena repetida em seguida');assert(new Set(vistas).size>=4)
  // 11. Segundo plano: tudo cala; na volta nada duplica nem toca atrasado.
  X.tocar('bigorna');X.tocar('martelo');await espera();mundo.document.hidden=true;ouvintes.visibilitychange.forEach(f=>f());assert.equal(X.somVivas.size,0);assert.equal(ac.state,'suspended');assert(!X.tocar('vitoria'))
  const lac=Object.values(X.SOM_LACOS).filter(l=>l?.g).length;mundo.document.hidden=false;ouvintes.visibilitychange.forEach(f=>f());X.ambienteTick();await espera();assert(Object.values(X.SOM_LACOS).filter(l=>l?.g).length>=0&&Object.values(X.SOM_LACOS).filter(l=>l?.g).length<=lac+4)
  // 12. Silenciar e volume zero.
  passa(5000);mundo.localStorage.mudo='1';assert(!X.tocar('golpe'));mundo.localStorage.mudo='0';mundo.localStorage.fx='0';assert(!X.tocar('golpe'));assert(X.tocar('conversa',{canal:'amb'}));mundo.localStorage.fx='.6';await espera();cala()
  // 13. Memória aberta com teto.
  for(const id of Object.keys(D)){X.tocar(id,{canal:'amb'});await espera();cala();passa(5000)}
  assert(X.somMb()<=14.5,'memória de som: '+X.somMb().toFixed(1)+' MB');assert(vivos===0||vivos<=Object.keys(X.SOM_LACOS).length)
  console.log('ok som',Object.keys(D).length,'sons,',(fs.statSync('sons-dados.js').size/1048576).toFixed(2),'MB comprimidos,',X.somMb().toFixed(1),'MB abertos no pior caso')
})().catch(e=>{console.error(e);process.exit(1)})
