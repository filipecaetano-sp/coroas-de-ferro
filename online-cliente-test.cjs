// Cliente online sem navegador: sessão, PKCE, diferença de estado e reenvio de ordens, com rede falsa. Uso: node online-cliente-test.cjs
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const carrega=()=>{const guarda={};return Function('localStorage','location','document','performance','cams','inverse','WebSocket',fs.readFileSync(path.join(__dirname,'online.js'),'utf8')+';return{criarSessao,OnlineGateway,onlineAplica,onlineEndereco,ONLINE}')(guarda,{origin:'https://jogo.exemplo',pathname:'/'},{hidden:false},performance,[],null,class{constructor(){this.readyState=0}close(){}send(){}})}
const J=carrega(),caixa=(v={})=>({v,ler(){return structuredClone(this.v)},gravar(d){this.v=structuredClone(d)}})
const resp=(status,d)=>({ok:status<300,status,json:async()=>d,headers:{get:()=>null}})
const sessaoDe=(n,ex=3600)=>({access_token:'a'+n,refresh_token:'r'+n,expires_in:ex,user:{id:'conta-1',email:'a@exemplo.invalid',app_metadata:{provider:'google'}}})
;(async()=>{
  let agora=1e12,pedidos=[]
  const nova=(responde,cofre=caixa())=>({cofre,s:J.criarSessao({cofre,agora:()=>agora,buscar:async(u,o={})=>{pedidos.push([u,o]);return responde(u,o)}})})
  // PKCE: desafio no endereço, segredo só no cofre
  let n=0
  const {s,cofre}=nova(async()=>resp(200,sessaoDe(++n)))
  const u=new URL(await s.google());assert.equal(u.searchParams.get('code_challenge_method'),'s256');assert.equal(u.searchParams.get('redirect_to'),'https://jogo.exemplo/')
  const segredo=cofre.v.pedido.segredo;assert(segredo.length>=60);assert(!u.href.includes(segredo))
  assert.equal(u.searchParams.get('code_challenge'),require('node:crypto').createHash('sha256').update(segredo).digest('base64url'))
  for(const [ruim,erro] of [['nada','retorno'],['https://mal.exemplo/?code=abcdefgh1','retorno'],['https://jogo.exemplo/outro?code=abcdefgh1','retorno'],['https://x@jogo.exemplo/?code=abcdefgh1','retorno'],['https://jogo.exemplo/?code=a','retorno'],['https://jogo.exemplo/?code=<script>','retorno']])
    await assert.rejects(s.retorno(ruim),e=>e.codigo===erro,ruim)
  assert.equal(pedidos.length,0,'endereço ruim não gera pedido')
  assert.equal(await s.retorno('https://jogo.exemplo/?code=abcdefgh1'),'google');assert.equal(JSON.parse(pedidos[0][1].body).code_verifier,segredo);assert.equal(cofre.v.pedido,undefined)
  await assert.rejects(s.retorno('https://jogo.exemplo/?code=abcdefgh1'),e=>e.codigo==='pedido_vencido','código não serve duas vezes')
  await s.google();agora+=700000;await assert.rejects(s.retorno('https://jogo.exemplo/?code=abcdefgh1'),e=>e.codigo==='pedido_vencido');agora-=700000
  await s.google();await assert.rejects(s.retorno('https://jogo.exemplo/?error=access_denied&error_description=<b>x'),e=>e.codigo==='access_denied')
  // renovação: uma só, e a sessão recusada some do cofre
  pedidos=[];agora+=3590000;assert.deepEqual(await Promise.all([1,2,3].map(()=>s.token())),['a2','a2','a2']);assert.equal(pedidos.length,1);assert.equal(cofre.v.sessao.renova,'r2')
  const cai=nova(async()=>{throw Error('rede')},caixa({sessao:{conta:'c',acesso:'x',renova:'y',vence:0}}));await assert.rejects(cai.s.token(),e=>e.codigo==='SEM_REDE');assert(cai.s.atual(),'sem rede a sessão fica')
  const fora=nova(async()=>resp(400,{error_code:'refresh_token_not_found'}),caixa({sessao:{conta:'c',acesso:'x',renova:'y',vence:0}}));await assert.rejects(fora.s.token(),e=>e.codigo==='SEM_SESSAO');assert.equal(fora.s.atual(),null);assert.equal(fora.cofre.v.sessao,undefined)
  const cheio=nova(async()=>resp(429,{}),caixa({sessao:{conta:'c',acesso:'x',renova:'y',vence:0}}));await assert.rejects(cheio.s.token());assert(cheio.s.atual(),'limite de pedidos não derruba a sessão')
  // lista de reinos: só https
  const r=nova(async()=>resp(200,[{id:'reino-1',nome:'Um',url:'https://um.exemplo',estado:'aberto',ambiente:'oficial'},{id:'reino-2',nome:'X',url:'http://dois.exemplo'},{id:'reino-3',nome:'X',url:'javascript:alert(1)'},{id:'reino-4',nome:'X',url:'https://a@mal.exemplo/x'}]));assert.deepEqual((await r.s.reinos()).map(x=>x.id),['reino-1'])
  // diferença
  const b0={t:1,a:{x:1},fora:1,bots:[{n:0},{n:1},{n:2}]},b1=J.onlineAplica(b0,{muda:{t:2},sai:['fora'],cidades:{1:{n:9},3:{n:3}},total:4});assert.deepEqual(b1,{t:2,a:{x:1},bots:[{n:0},{n:9},{n:2},{n:3}]});assert.equal(b0.bots.length,3);assert.equal(b0.t,1);assert.equal(b1.bots[0],b0.bots[0])
  // ordem: rede perdida reenvia o mesmo identificador; diferença sobre outra vista é descartada
  const conta={atual:()=>({conta:'c1'}),aoMudar(){},token:async()=>'t',renovar:async()=>{}},vistos=[];let falha=2,respostas=[]
  const g=new J.OnlineGateway(conta,{id:'reino-1',url:'https://um.exemplo'},async(rota,o)=>{
    if(rota.endsWith('/entrar'))return resp(200,{ok:true})
    if(rota.endsWith('/state'))return resp(200,respostas.shift()||{inteiro:true,s:{t:5,v:1,jobs:[],bots:[]},vista:7,seq:3,papeis:[]})
    vistos.push(JSON.parse(o.body).commandId);if(falha-->0)throw Error('rede');return resp(200,{r:{version:2},muda:{v:2},sai:[],cidades:{},total:0,de:7,vista:8,seq:4,papeis:[]})
  })
  await g.obterEstado();assert.equal(g.ready,true);const x=await g.enviarComando({commandId:'k1',type:'fav',payload:{}});assert.deepEqual(vistos,['k1','k1','k1']);assert.equal(x.s.v,2);assert.equal(g.vista,8)
  g.apply({muda:{v:99},sai:[],cidades:{},total:0,de:7,vista:9,seq:9,papeis:[]});assert.equal(g.base.v,2,'diferença de outra vista não entra');assert.equal(g.sujo,true)
  g.apply({inteiro:true,s:{t:1,v:0,jobs:[],bots:[]},vista:3,seq:1,papeis:[]});assert.equal(g.base.v,2,'estado velho não entra')
  // cofre com sessão pela metade ou ilegível: vale como sessão nenhuma, sem derrubar a abertura
  for(const v of [{sessao:{conta:'1',acesso:''}},{sessao:{acesso:'x',renova:'y'}},{sessao:'lixo'},{sessao:null},[],'lixo']){const q=nova(async()=>resp(200,{}),caixa(v));assert.equal(q.s.atual(),null,JSON.stringify(v));await assert.rejects(q.s.token(),e=>e.codigo==='SEM_SESSAO')}
  // endereço guardado que não responde: depois de algumas falhas consulta a lista e segue para o novo
  {
    const avisos=[],chamadas=[],c2={...conta,reinos:async()=>[{id:'reino-1',nome:'Um',url:'https://novo.exemplo'}]}
    const h=new J.OnlineGateway(c2,{id:'reino-1',nome:'Um',url:'https://velho.exemplo'},async rota=>{chamadas.push(rota);if(rota.startsWith('https://velho'))throw Error('rede');return resp(200,rota.endsWith('/state')?{inteiro:true,s:{t:1,v:1,jobs:[],bots:[]},vista:1,seq:1,papeis:[]}:{ok:true})})
    h.aoSituacao=x=>avisos.push(x)
    for(let n=0;n<4&&!h.ready;n++){h.cedo=0;h.sujo=true;await h.obterEstado()}
    assert(h.ready,'chegou ao endereço novo');assert.equal(h.reino.url,'https://novo.exemplo');assert(avisos.includes('AUTENTICANDO')&&avisos.includes('CONECTANDO')&&avisos.includes('CARREGANDO'),avisos.join());assert.equal(avisos.at(-1),'ligado')
  }
  // pedido preso: tentar agora solta o antigo; quem saiu não recebe mais aviso nenhum
  {
    const avisos=[];let preso=0
    const h=new J.OnlineGateway({...conta,reinos:async()=>[]},{id:'reino-1',url:'https://um.exemplo'},(rota,o)=>new Promise((_,nao)=>{preso++;o.signal.addEventListener('abort',()=>nao(Error('cortado')))}));h.aoSituacao=x=>avisos.push(x)
    const p=h.obterEstado();while(!preso)await new Promise(r=>setImmediate(r));h.tentarAgora();await p;assert(!h.ready&&preso===1,'o pedido preso terminou')
    h.cedo=0;const q=h.obterEstado();while(preso<2)await new Promise(r=>setImmediate(r));const antes=avisos.length;h.desligar();h.corte.abort();await q;assert.equal(avisos.length,antes,'nenhum aviso depois de sair')
  }
  // conexão viva: só conta depois da primeira resposta, que também pede o que o chat perdeu
  {const h=new J.OnlineGateway(conta,{id:'reino-1',url:'https://um.exemplo'},async()=>resp(200,{}));assert.equal(h.avisado(),false);h.ws={readyState:1,ouviu:true};assert.equal(h.avisado(),true);h.ws.readyState=3;assert.equal(h.avisado(),false)}
  const fonte=fs.readFileSync(path.join(__dirname,'online.js'),'utf8')+fs.readFileSync(path.join(__dirname,'entrada-ui.js'),'utf8');assert(!/service_role|sb_secret_|client_secret/i.test(fonte),'nenhum segredo no cliente')
  console.log('cliente online OK')
})().catch(e=>{console.error(e);process.exit(1)})
