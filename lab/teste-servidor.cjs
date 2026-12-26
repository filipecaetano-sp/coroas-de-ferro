// Testes do servidor local com clientes concorrentes reais (HTTP). Uso: node lab/teste-servidor.cjs
// Sobe o próprio servidor em uma base temporária, mata o processo no meio e confere a recuperação.
'use strict'
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const root=path.join(__dirname,'..')
const core=Function(fs.readFileSync(path.join(root,'core.js'),'utf8')+';return{tile,seats,home,capital,nodeCapacity,fromEntities,valid,migrate,sum,same,governors,cycle,registration,monstrosEntre,cacaBloqueio,cacaEspecie,vigorTotal,vigorLivre,distance,RULES,MARKET:CIVIC_TYPES[0],HALL:CIVIC_TYPES[1]}')()
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'coroas-srv-')),port=18300+Math.floor(Math.random()*500),base='http://127.0.0.1:'+port,N=4
const env={...process.env,PORT:String(port),REALM_DB:path.join(dir,'reino.sqlite'),COROAS_PLAYERS:String(N),COROAS_DEV_ADMIN:'1'}
let server,tokens,admin=''
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
function boot(extra={}){
  return new Promise((ok,no)=>{
    server=spawn('node',[path.join(root,'lab/server.cjs')],{env:{...env,...extra},stdio:['ignore','pipe','pipe']})
    let out='',err=''
    server.stderr.on('data',d=>{err+=d})
    server.stdout.on('data',d=>{out+=d;const l=out.trim().split('\n');if(l.length>=N&&l[N-1].includes('#'))ok(l.map(x=>x.split('#').at(-1)))})
    server.on('exit',c=>no(Error('servidor saiu '+c+' '+err)))
  })
}
const stop=(sig='SIGTERM')=>new Promise(r=>{server.removeAllListeners('exit');server.once('exit',r);server.kill(sig)})
async function call(actor,url,data,extra={}){
  for(;;){
    const r=await fetch(base+url,{method:data?'POST':'GET',headers:{Authorization:'Bearer '+(tokens[actor]??actor),...extra},body:data&&JSON.stringify(data)})
    if(r.status===429){await sleep(300);continue}
    return {status:r.status,body:await r.json().catch(()=>({}))}
  }
}
const state=async a=>(await call(a,'/state')).body.s
const order=async(a,type,payload,id=crypto.randomUUID())=>({worldId:'vale-01',commandId:id,expectedVersion:(await state(a)).v,type,payload})
const post=async(a,c)=>(await call(a,'/command',c,a===0&&admin?{'X-Owner-Session':admin}:{})).body.r
const cmd=async(a,type,payload)=>post(a,await order(a,type,payload))
const must=async(a,type,payload)=>{const r=await cmd(a,type,payload);assert.equal(r.error,undefined,a+' '+type+' '+JSON.stringify(payload)+' → '+r.error);return r}
const adm=(target,action,extra={})=>must(0,'admin',{target,action,...extra})
const avancar=min=>adm(0,'advanceTime',{n:min})
// Visão completa e autoritativa, montada a partir do que cada jogador pode ver de si mesmo.
const own=async a=>{const f=(await call(a,'/sync?since=-1')).body;const o={}
  for(const e of f.changed)if(e.owner===a)o[e.id]=e.data;return {seq:f.seq,o,all:f.changed}}
const troops=async a=>{const s=await state(a);return core.sum(s.army)+core.sum(s.hurt)+s.jobs.reduce((n,j)=>n+(j.p?core.sum(j.a||[0])+core.sum(j.wounds||[0]):j.kind==='heal'?core.sum(j.a||[0]):0),0)}
const ok=[]
const passo=nome=>{ok.push(nome);console.log('ok ·',nome)}

;(async()=>{
  tokens=await boot()
  try{
    assert.equal((await call('token-falso','/state')).status,401)
    assert.equal((await call(1,'/admin/login',{})).status,403)
    admin=(await call(0,'/admin/login',{})).body.token;assert.ok(admin)
    for(let i=0;i<N;i++){
      await adm(i,'building',{i:0,n:15});for(const b of [14,core.MARKET,core.HALL])await adm(i,'building',{i:b,n:5})
      await adm(i,'troops',{i:0,n:300});for(let k=0;k<4;k++)await adm(i,'resource',{i:k,n:50000})
      await adm(i,'shield',{n:0})
    }
    passo('quatro jogadores preparados pela área administrativa de desenvolvimento')

    assert.ok((await cmd(1,'march',{p:core.home,a:[1e9,0,0,0],action:'raid',confirm:true})).error)
    assert.equal((await cmd(1,'admin',{target:1,action:'resource',i:0,n:999})).error,'FORBIDDEN')
    assert.equal((await cmd(1,'give me everything',{})).error,'INVALID')
    const antesForja=(await state(1)).r.slice()
    await cmd(1,'fav',{p:[10,10],r:[9e9,9e9,9e9,9e9],army:[9e9,0,0,0]})
    assert.deepEqual((await state(1)).army[0]<1e6,true);assert.ok((await state(1)).r[0]<=antesForja[0]+1000)
    passo('o cliente não define recursos, tropas nem privilégio')

    // Comando repetido, atrasado, fora de ordem e identificador reaproveitado
    const um=await order(1,'fav',{p:[11,11]}),atrasado=await order(1,'fav',{p:[12,12]})
    const [r1,r2]=await Promise.all([post(1,um),post(1,um)])
    assert.deepEqual(r1,r2);assert.equal((await state(1)).fav.filter(p=>String(p)==='11,11').length,1)
    assert.equal((await post(1,{...um,payload:{p:[13,13]}})).error,'REUSED_ID')
    assert.equal((await post(1,atrasado)).error,'STALE_VERSION')
    passo('repetição tem um só efeito; identificador reutilizado e versão antiga são recusados')

    // Item usado duas vezes ao mesmo tempo
    await adm(1,'item',{item:'royal',n:1})
    const v=(await state(1)).v,usar=()=>({worldId:'vale-01',commandId:crypto.randomUUID(),expectedVersion:v,type:'useItem',payload:{item:'royal',n:1}})
    const usos=await Promise.all([post(1,usar()),post(1,usar()),post(1,usar())])
    assert.equal(usos.filter(r=>!r.error).length,1);assert.equal((await state(1)).inventory.royal||0,0)
    assert.ok((await cmd(1,'useItem',{item:'royal',n:1})).error)
    passo('uso duplicado de item consome uma vez')

    // Toda conta tem tutorial, identidade, VIP e correio próprios
    for(const c of [1,2,3]){
      const s=await state(c);assert.ok(s.story&&s.perfil&&s.vip,'ficha pessoal da conta '+c)
      assert.ok(!s.bots.some(b=>b.story||b.vip||b.post||b.perfil?.faixa),'nada pessoal de outra conta')
    }
    for(let k=0;k<4;k++)await adm(1,'resource',{i:k,n:100000})
    const vAg=await state(1),predios=vAg.levels.map((l,i)=>l>0&&i>0&&l<14?i:-1).filter(i=>i>=0)
    for(const i of predios)if(!(await cmd(1,'build',{i})).error&&(await state(1)).jobs.filter(j=>j.kind==='build').length>=2)break
    let marcou=false;for(const i of predios)if(!(await cmd(1,'agenda',{i})).error){marcou=true;break}
    assert.ok(marcou,'agenda aceita pelo servidor');const comAgenda=await state(1);assert.equal(comAgenda.agenda.length,1)
    const [canA,canB]=await Promise.all([0,1].map(()=>order(1,'agendaCancelar',{i:comAgenda.agenda[0].id}))).then(cs=>Promise.all(cs.map(c=>post(1,c))))
    assert.equal([canA,canB].filter(r=>!r.error).length,1,'cancelar duas vezes devolve uma só')
    assert.equal((await state(1)).agenda,undefined)
    const tr=(await state(1)).r.slice();await must(1,'troca',{i:0,para:1,n:1000});const td=(await state(1)).r
    assert.ok(tr[0]-td[0]>900&&td[1]-tr[1]>500&&td[1]-tr[1]<1000,'troca com taxa '+tr+' → '+td)
    assert.equal((await cmd(1,'troca',{i:0,para:0,n:10})).error,'INVALID');assert.ok((await cmd(1,'troca',{i:0,para:1,n:1e15})).error)
    passo('contas com ficha própria, agenda de obras e troca no Mercado validadas pelo servidor')

    // Vários jogadores coletando o mesmo ponto
    let ponto
    for(let d=2;d<40&&!ponto;d++)for(let x=core.home[0]-d;x<=core.home[0]+d;x++){const p=[x,core.home[1]+d];if(core.tile(p).k===0){ponto=p;break}}
    const antes=[];for(let i=0;i<N;i++)antes.push((await state(i)).r[0])
    const coletas=await Promise.all([0,1,2,3].map(a=>cmd(a,'march',{p:ponto,a:[300,0,0,0],action:'gather'})))
    assert.ok(coletas.every(r=>!r.error),JSON.stringify(coletas.map(r=>r.error)))
    // Enquanto as tropas trabalham, os outros veem quem ocupa o ponto, sem tropas nem carga.
    let ocupantes=0
    for(let m=0;m<12&&!ocupantes;m++){
      await avancar(1)
      for(let i=0;i<N;i++){const s=await state(i);if(s.jobs.some(j=>j.kind==='hold'&&j.action==='gather'))continue
        for(const b of s.bots)for(const j of b.jobs)if(j.kind==='hold'&&j.action==='gather'&&String(j.p)===String(ponto)){ocupantes++;assert.equal(core.sum(j.a)+core.sum(j.loot),0,'tropa e carga alheias ficam ocultas');assert.equal(j.workers,undefined)}}
    }
    assert.ok(ocupantes>0,'o ponto ocupado aparece para os outros jogadores')
    passo('ponto de coleta ocupado é visível aos outros, sem revelar tropas nem carga')
    await avancar(60)
    let trazido=0
    for(let i=0;i<N;i++){const s=await state(i);assert.equal(s.jobs.filter(j=>j.p).length,0);trazido+=s.mail.filter(m=>m.action==='gather'&&m.title==='Retorno à cidade').reduce((n,m)=>n+(m.loot?.[0]||0),0)}
    assert.ok(trazido>0&&trazido<=core.nodeCapacity(ponto),'coletado '+trazido+' de '+core.nodeCapacity(ponto))
    passo('coleta simultânea não cria recurso além do estoque do ponto ('+trazido+'/'+core.nodeCapacity(ponto)+')')

    // Dois jogadores atacando o mesmo acampamento
    let campo
    for(let d=3;d<40&&!campo;d++)for(let x=core.home[0]-d;x<=core.home[0]+d;x++){const p=[x,core.home[1]-d];if(core.tile(p).k===4){campo=p;break}}
    const antesT=[await troops(1),await troops(2)]
    const ataques=await Promise.all([1,2].map(a=>cmd(a,'march',{p:campo,a:[200,0,0,0],action:'attack'})))
    assert.ok(ataques.every(r=>!r.error),JSON.stringify(ataques.map(r=>r.error)))
    await avancar(60)
    const titulos=[]
    for(const a of [1,2]){const s=await state(a);titulos.push(s.mail.find(m=>String(m.p)===String(campo)&&m.action==='attack'&&m.title!=='Retorno à cidade').title);assert.ok(await troops(a)<=antesT[a-1],'tropas não surgem')}
    assert.ok(titulos.filter(t=>t==='Vitória').length<=1,titulos.join(' | '))
    passo('dois ataques ao mesmo alvo: '+titulos.join(' | '))

    // Aliança e transferência de recursos
    await must(1,'join',{n:0});await must(2,'join',{n:0})
    await avancar(60*24*4)
    const total=async()=>(await state(1)).r[0]+(await state(2)).r[0]
    const [antesR,cidade2]=[await total(),(await state(2)).base]
    await must(1,'send',{p:cidade2,a:[1000,0,0,0]})
    await avancar(60)
    const depoisR=await total()
    assert.ok(depoisR<=antesR+2000&&depoisR>antesR-1001,'saldo '+antesR+' → '+depoisR)
    passo('transferência entre aliados não cria recurso')

    // Caçada: alvo, vigor, tropa e prêmio são conta do servidor; dois jogadores chegam à mesma criatura no mesmo avanço
    {
      for(const i of [1,2]){await adm(i,'troops',{i:0,n:300});await adm(i,'troops',{i:1,n:150})}
      const a1=await state(1),a2=await state(2),meio=[0,1].map(k=>Math.round((a1.base[k]+a2.base[k])/2))
      const m=core.monstrosEntre(a1,meio[0]-90,meio[1]-90,meio[0]+90,meio[1]+90).filter(m=>!core.cacaBloqueio(a1,m)&&!core.cacaBloqueio(a2,m)&&!core.cacaEspecie(m.e).covil&&m.n<=9&&m.fim-a1.t>6*3600000).sort((x,y)=>x.n-y.n||core.distance(x.p,meio)-core.distance(y.p,meio))[0]
      assert.ok(m,'criatura ao alcance dos dois')
      const custo=core.cacaEspecie(m.e).vigor,ir={p:m.p,a:[200,80,0,0],action:'cacar',formation:0,alvo:m.id}
      assert.ok((await cmd(1,'march',{...ir,alvo:'9.9.9:9:9'})).error,'alvo inventado é recusado')
      assert.ok((await cmd(1,'march',{...ir,a:[1e7,0,0,0]})).error,'tropa inventada é recusada')
      await must(1,'march',{...ir,vigor:0,premio:{mat5:99},dano:1e9});await must(2,'march',ir)
      const s1=await state(1),j1=s1.jobs.find(j=>j.alvo);assert.equal(j1.vigor,custo,'o custo é o da regra, não o do cliente');assert.equal(core.vigorLivre(s1),core.vigorTotal(s1)-custo,'reservado na partida')
      const v0=[await state(1),await state(2)].map(s=>core.vigorTotal(s));assert.deepEqual(v0,[100,100])
      await avancar(240)
      const f=[await state(1),await state(2)];assert.ok(f.every(s=>!s.jobs.some(j=>j.alvo&&j.kind==='out')))
      const venceu=f.filter(s=>Object.values(s.caca?.abates||{}).some(n=>n>0)).length;assert.ok(venceu<=1,'a mesma criatura não rende duas vitórias')
      const gastos=f.map(s=>s.caca?.dia?.vigor||0).sort((a,b)=>a-b)
      assert.ok(gastos.every(g=>g===0||g===custo)&&gastos[1]===custo,'cobrado uma vez de quem lutou: '+gastos)
      assert.ok(!core.monstrosEntre(f[0],m.p[0],m.p[1],m.p[0],m.p[1]).some(x=>x.id===m.id)||venceu===0)
      // O chefe do reino é um só para todos; a parte de cada um aparece na numeração de quem olha.
      assert.deepEqual((f[0].cacadas.chefes||[]).map(c=>[c.id,c.vida]),(f[1].cacadas.chefes||[]).map(c=>[c.id,c.vida]))
      const n1=(await state(1)).v,loja=()=>({worldId:'vale-01',commandId:crypto.randomUUID(),expectedVersion:n1,type:'caca',payload:{op:'contrato',i:0}})
      const pagos=await Promise.all([post(1,loja()),post(1,loja()),post(1,loja())]);assert.ok(pagos.filter(r=>!r.error).length<=1,'contrato pago uma vez')
      passo('caçada: alvo, vigor e prêmio decididos pelo servidor; '+venceu+' vitória para dois ataques simultâneos')
    }

    // Dois jogadores tentando ocupar o mesmo terreno no mesmo instante
    await adm(1,'item',{item:'tpTarget',n:2});await adm(2,'item',{item:'tpTarget',n:2})
    const cidades=(await own(0)).all.filter(e=>e.type==='city').map(e=>e.data.base)
    let lote
    for(let x=core.home[0]-30;x<core.home[0]&&!lote;x++)for(let y=core.home[1]+8;y<core.home[1]+30&&!lote;y++){
      const t=core.tile([x,y]);if(t.name==='Terreno livre'&&cidades.every(c=>Math.max(Math.abs(c[0]-x),Math.abs(c[1]-y))>4))lote=[x,y]}
    const disputa=await Promise.all([1,2].map(a=>cmd(a,'useItem',{item:'tpTarget',n:1,p:lote})))
    assert.deepEqual(disputa.map(r=>r.error||'OK').sort(),['OCCUPIED','OK'],JSON.stringify(disputa.map(r=>r.error)))
    const vencedor=disputa[0].error?2:1,perdedor=3-vencedor
    assert.deepEqual((await state(vencedor)).base,lote);assert.equal((await state(vencedor)).inventory.tpTarget,1)
    assert.equal((await state(perdedor)).inventory.tpTarget,2,'quem perdeu não gasta o item')
    const lugares=(await own(0)).all.filter(e=>e.type==='city').map(e=>String(e.data.base))
    assert.equal(new Set(lugares).size,lugares.length,'nenhum endereço repetido')
    assert.equal((await cmd(vencedor,'useItem',{item:'tpTarget',n:1,p:[lote[0]+4,lote[1]]})).error,'COOLDOWN')
    passo('teleportes simultâneos para o mesmo lote: um só ocupa e o outro mantém o item')

    // Capital: reforços simultâneos de aliados
    const rei=async()=>(await call(0,'/sync?since=-1')).body.changed.find(e=>e.id==='kingdom').data
    let k=await rei()
    await avancar(Math.ceil((k.cup.start+core.cycle-k.t)/60000)+1)
    for(const a of [1,2,3])await must(a,'signup',{})
    for(const a of [1,2])await adm(a,'troops',{i:0,n:600}) // os rivais levam força proporcional ao castelo
    k=await rei();await avancar(Math.ceil((k.cup.start+core.registration-k.t)/60000)+1)
    const antesC=[await troops(1),await troops(2)]
    const idas=await Promise.all([1,2].map(a=>cmd(a,'march',{p:core.capital,a:[600,0,0,0],action:'capital',post:0})))
    assert.ok(idas.every(r=>!r.error),JSON.stringify(idas.map(r=>r.error)))
    await avancar(10)
    k=await rei()
    const guardas=[]
    for(const a of [1,2]){const s=await state(a);guardas.push(!!s.jobs.find(j=>j.kind==='hold'&&j.action==='capital'));assert.ok(await troops(a)<=antesC[a-1])}
    assert.deepEqual(guardas,[true,true],'os dois aliados ficam na guarnição');assert.ok(k.cup.owner===1||k.cup.owner===2)
    passo('reforços simultâneos ao trono com eventos concluídos no mesmo avanço')

    // Alianças com quatro clientes reais: cargos, permissões, convites, pactos, reunião e dissolução
    {
      const vi=(eu,outro)=>[eu,...Array.from({length:13},(_,i)=>i).filter(i=>i!==eu)].indexOf(outro)
      const livres=async lista=>{for(const a of lista)if((await state(a)).jobs.some(j=>j.kind==='hold'&&j.action==='capital'))await must(a,'capitalWithdraw',{});await avancar(180)
        for(const a of lista)assert.equal((await state(a)).jobs.filter(j=>j.p).length,0,'marchas de '+a)}
      const ali=async(a,id)=>(await state(a)).alliances.list[id]
      const nega=async(a,type,payload,por)=>assert.equal((await cmd(a,type,payload)).error,'REQUIREMENT',por)
      await livres([0,1,2,3])
      for(const j of [0,1,2,3]){for(let k=0;k<4;k++)await adm(j,'resource',{i:k,n:100000});await adm(j,'shield',{n:0})}
      await must(3,'allyCreate',{name:'Guarda do Rio',tag:'RIO'});const A=(await state(3)).region.clan
      await must(0,'allyCreate',{name:'Torre Alta',tag:'TOR'});const B=(await state(0)).region.clan
      assert.ok((await cmd(2,'allyCreate',{name:'Guarda do Rio',tag:'ZZZ'})).error,'nome repetido')
      await must(1,'allyRequest',{n:A});assert.notEqual((await state(1)).region.clan,A,'aliança fechada exige aceite')
      await nega(2,'allyAccept',{i:vi(2,1)},'quem não é da aliança não aceita pedido')
      await must(3,'allyAccept',{i:vi(3,1)});assert.equal((await state(1)).region.clan,A)
      for(const [t,d] of [['allyKick',{i:vi(1,3)}],['allyDiplomacy',{n:B,stance:2}],['allyInvite',{i:vi(1,2)}],['allyRole',{i:vi(1,3)}],['allyTransfer',{i:vi(1,3)}]])await nega(1,t,d,'membro sem cargo: '+t)
      await must(3,'allyRole',{i:vi(3,1)})
      await must(1,'allyInvite',{i:vi(1,2)});await must(2,'allyAnswer',{n:A,accept:1});assert.equal((await state(2)).region.clan,A)
      await nega(1,'allyKick',{i:vi(1,3)},'oficial não expulsa o líder');await nega(1,'allyTransfer',{i:vi(1,2)},'oficial não transfere a liderança')
      // Pacto só vale com o aceite do outro lado
      const cidade0=(await state(0)).base
      await must(3,'allyDiplomacy',{n:B,stance:1})
      assert.equal((await ali(0,A)).diplomacy[B],undefined,'proposta não é pacto');assert.deepEqual((await ali(0,B)).pactOffers,[A])
      await must(0,'allyDiplomacy',{n:A,stance:1});assert.equal((await ali(3,A)).diplomacy[B],1)
      const ataque=await cmd(3,'march',{p:cidade0,a:[50,0,0,0],action:'raid',confirm:true});assert.ok(ataque.error,'pacto impede o ataque')
      // Doação tem espera; ajuda vale uma vez por obra
      await must(1,'give',{});assert.ok((await cmd(1,'give',{})).error,'doação repetida')
      await must(2,'build',{i:4});const obra=(await state(2)).jobs.find(j=>j.kind==='build')
      if(obra){await must(2,'help',{i:obra.id});if((await state(2)).jobs.some(j=>j.id===obra.id))assert.ok((await cmd(2,'help',{i:obra.id})).error,'ajuda repetida')}
      // Reforço entre jogadores: chega, aparece para quem recebe e volta ao ser recolhido
      const antesR=await troops(1),sede3=(await state(3)).base
      await must(1,'march',{p:sede3,a:[100,0,0,0],action:'assist'});await avancar(20)
      const posto=(await state(1)).jobs.find(j=>j.action==='assist');assert.equal(posto?.kind,'hold')
      assert.ok((await state(3)).bots.some(b=>b.jobs.some(j=>j.action==='assist'&&core.sum(j.a)===100)),'o anfitrião vê o reforço')
      await nega(3,'allyKick',{i:vi(3,1)},'não expulsa quem está reforçando')
      await must(1,'recall',{i:posto.id});await avancar(60)
      assert.equal(await troops(1),antesR,'reforço devolvido sem perdas nem cópias')

      // Ataque conjunto contra uma cidade desprotegida
      await adm(5,'building',{i:0,n:15});await adm(5,'shield',{n:0})
      const alvo=(await own(0)).all.find(e=>e.id==='city:5').data.base,sede=(await state(3)).base,juntos=await troops(3)+await troops(2)
      await must(3,'rallyStart',{p:alvo,a:[100,0,0,0],n:5})
      if(!(await state(2)).jobs.some(j=>j.rally))await must(2,'rallyJoin',{p:sede,a:[100,0,0,0]})
      assert.ok((await cmd(2,'rallyJoin',{p:sede,a:[1,0,0,0]})).error,'não entra duas vezes')
      await nega(3,'allyKick',{i:vi(3,2)},'não expulsa quem está em marcha')
      await avancar(240);await livres([2,3]);assert.ok(await troops(3)+await troops(2)<=juntos,'reunião não cria tropas')
      // Dois comandos de liderança ao mesmo tempo: só um passa
      const v=(await state(3)).v,c=(type,i)=>({worldId:'vale-01',commandId:crypto.randomUUID(),expectedVersion:v,type,payload:{i}})
      const duplo=await Promise.all([post(3,c('allyTransfer',vi(3,2))),post(3,c('allyKick',vi(3,2)))])
      assert.equal(duplo.filter(r=>!r.error).length,1,JSON.stringify(duplo.map(r=>r.error)))
      // Liderança passa adiante na saída; aliança vazia some junto com os pactos
      const membros=[];for(const a of [1,2,3])if((await state(a)).region.clan===A)membros.push(a)
      const lider=async()=>{const x=await ali(membros[0],A);return membros.find(a=>vi(membros[0],a)===x.leader)}
      await avancar(120)
      while(membros.length){
        const quem=await lider();assert.notEqual(quem,undefined,'sempre há um líder membro')
        await must(quem,'allyLeave',{});membros.splice(membros.indexOf(quem),1)
        // Pode pedir, mas ninguém o coloca em outra aliança antes da espera terminar.
        await must(quem,'allyRequest',{n:B});await nega(0,'allyAccept',{i:vi(0,quem)},'troca imediata é recusada');await must(quem,'allyWithdraw',{n:B})
      }
      assert.equal(await ali(0,A),undefined);assert.equal((await ali(0,B)).diplomacy[A],undefined);assert.equal((await ali(0,B)).pactOffers,undefined)
    }
    passo('alianças: cargos, permissões, pacto consentido, reunião, liderança e dissolução com quatro clientes')

    // Cliente que desconecta no meio e repete depois
    const perdido=await order(3,'fav',{p:[14,14]}),corte=new AbortController()
    const envio=fetch(base+'/command',{method:'POST',headers:{Authorization:'Bearer '+tokens[3]},body:JSON.stringify(perdido),signal:corte.signal}).catch(()=>null)
    setTimeout(()=>corte.abort(),2);await envio;await sleep(200)
    const repetido=await post(3,perdido);assert.equal(repetido.error,undefined)
    assert.equal((await state(3)).fav.filter(p=>String(p)==='14,14').length,1)
    passo('desconexão e reenvio do mesmo comando têm um só efeito')

    // Sincronização: só mudanças e sem dados privados alheios
    const s0=await own(1);assert.ok(s0.all.some(e=>e.id==='army:1'))
    assert.ok(!s0.all.some(e=>e.owner!==1&&e.owner>=0&&!['city','player'].includes(e.type)),'vazou entidade privada')
    assert.ok(s0.all.filter(e=>e.owner===2&&e.type==='city').every(e=>e.data.stock===undefined&&e.data.base))
    await must(1,'fav',{p:[15,15]})
    const delta=(await call(1,'/sync?since='+s0.seq)).body
    assert.ok(delta.changed.some(e=>e.id==='player:1'))
    // Produção e rivais seguem andando; o que não mudou (pesquisa, equipamento) não é reenviado.
    assert.ok(!delta.changed.some(e=>['research:1','equipment:1','inventory:1'].includes(e.id)));assert.ok(delta.changed.length<s0.all.length,delta.changed.length+' de '+s0.all.length)
    passo('sincronização incremental ('+delta.changed.length+' de '+s0.all.length+' entidades) sem dados alheios')

    // Todos contra a mesma cidade, reuniões simultâneas e o mesmo forte: ninguém duplica tropas
    {
      const gente=[0,1,2,3],casa=async a=>(await state(a)).jobs.filter(j=>j.p).length
      for(const a of gente){if((await state(a)).jobs.some(j=>j.kind==='hold'&&j.action==='capital'))await must(a,'capitalWithdraw',{})}
      await avancar(720)
      for(const a of gente){assert.equal(await casa(a),0,'marchas de '+a);await adm(a,'troops',{i:0,n:300});await adm(a,'shield',{n:0})}
      for(const k of [4,5])await adm(k,'shield',{n:0})
      await adm(4,'building',{i:0,n:15})
      const cidades=(await own(0)).all,c4=cidades.find(e=>e.id==='city:4').data.base
      const antes=[];for(const a of gente)antes.push(await troops(a))
      const mesma=await Promise.all(gente.map(a=>cmd(a,'march',{p:c4,a:[100,0,0,0],action:'raid',confirm:true})))
      const foram=mesma.filter(r=>!r.error).length;assert.ok(foram>=2,JSON.stringify(mesma.map(r=>r.error)))
      // Queda no meio da batalha: nada se perde nem se repete
      const marchas=async()=>{const o=[];for(const a of gente)o.push((await state(a)).jobs.filter(j=>j.p).length);return o}
      const emCurso=await marchas();await stop('SIGKILL');await boot();admin=(await call(0,'/admin/login',{})).body.token
      assert.deepEqual(await marchas(),emCurso,'marchas após a queda')
      await avancar(720)
      // Cada marcha enviada deixa exatamente um resultado; o resto são avisos de ataques recebidos e o retorno.
      const recebidos=['Retorno à cidade','Cidade saqueada','Defesa vitoriosa']
      for(const a of gente){assert.ok(await troops(a)<=antes[a],'tropas não surgem '+a);assert.equal(await casa(a),0)
        const meus=(await state(a)).mail.filter(m=>String(m.p)===String(c4)&&m.action==='raid'&&!recebidos.includes(m.title))
        assert.equal(meus.length,mesma[a].error?0:1,'resultado da marcha '+a+': '+meus.map(m=>m.title))}
      passo(foram+' saques simultâneos à mesma cidade, com queda do servidor no meio')

      const reunioes=await Promise.all(gente.map(a=>cmd(a,'rallyStart',{p:c4,a:[50,0,0,0],n:5})))
      const criadas=reunioes.filter(r=>!r.error).length
      await avancar(720);for(const a of gente)await adm(a,'troops',{i:0,n:400}) // reuniões encerradas e tropas repostas
      let ordens=[],forte;const antesF=[];for(const a of gente)antesF.push(await troops(a))
      // Primeiro forte que o servidor aceitar (os protegidos e imperiais são recusados)
      for(let d=1;d<80&&!forte;d++)for(let x=core.home[0]-d;x<=core.home[0]+d&&!forte;x++){const p=[x,core.home[1]+d];if(core.tile(p).k!==5)continue
        const r=await Promise.all(gente.map(a=>cmd(a,'march',{p,a:[150,0,0,0],action:'attack'})));if(r.some(v=>!v.error)){forte=p;ordens=r}}
      assert.ok(forte&&ordens.filter(r=>!r.error).length>=2,'ordens simultâneas sobre um forte: '+ordens.map(r=>r.error))
      await avancar(1440)
      let donos=0
      for(const a of gente){assert.ok(await troops(a)<=antesF[a],'tropas não surgem no forte '+a);const s=await state(a);donos+=s.estates.lands.filter(f=>String(f.p)===String(forte)).length}
      assert.ok(donos<=1,'um território tem um só dono: '+donos)
      passo(criadas+' reuniões simultâneas e '+ordens.filter(r=>!r.error).length+' ordens sobre o mesmo forte')

      // Reconexão depois de 30 dias: visão completa, comando antigo recusado, recibo antigo igual
      const velho=await order(2,'fav',{p:[21,21]}),resp=await post(2,velho),atras=await order(2,'fav',{p:[22,22]}),marco=(await own(2)).seq
      for(let d=0;d<30;d++)await avancar(1440)
      assert.deepEqual(await post(2,velho),resp)
      assert.equal((await post(2,atras)).error,'STALE_VERSION')
      const volta=(await call(2,'/sync?since='+marco)).body;assert.ok(volta.changed.length>0&&volta.seq>marco)
      assert.ok((await state(2)).army.every(n=>n>=0&&Number.isInteger(n)))
      passo('reconexão após 30 dias')
    }

    // Queda forçada com marcha em andamento, reinício e recuperação
    await adm(3,'troops',{i:0,n:50}) // as baixas dos cenários anteriores são reais (ataque conjunto e saque)
    await must(3,'march',{p:ponto,a:[50,0,0,0],action:'gather'})
    const recibo=await order(1,'fav',{p:[16,16]}),resposta=await post(1,recibo)
    const fotos=[];for(let i=0;i<N;i++)fotos.push((await own(i)).o)
    await stop('SIGKILL')
    const novos=await boot();assert.deepEqual(novos,tokens)
    for(let i=0;i<N;i++){const d=(await own(i)).o
      for(const id of ['army:'+i,'inventory:'+i,'research:'+i,'equipment:'+i])assert.deepEqual(d[id],fotos[i][id],id)
      assert.deepEqual(d['player:'+i].fav,fotos[i]['player:'+i].fav)
      assert.deepEqual(d['city:'+i].base,fotos[i]['city:'+i].base,'posição após a queda')
      assert.deepEqual(Object.keys(d).filter(x=>x.startsWith('march:')).sort(),Object.keys(fotos[i]).filter(x=>x.startsWith('march:')).sort())}
    admin=(await call(0,'/admin/login',{})).body.token
    assert.deepEqual(await post(1,recibo),resposta,'recibo sobrevive à queda')
    await avancar(90);for(let i=0;i<N;i++)assert.ok(await state(i))
    passo('queda forçada: entidades, marchas e recibos recuperados')

    // Recibos: tamanho fixo por conta, só o resumo do pedido, e o mais recente continua valendo
    {
      for(let n=0;n<700;n+=20)await Promise.all(Array.from({length:20},()=>post(3,{worldId:'vale-01',commandId:crypto.randomUUID(),expectedVersion:-1,type:'fav',payload:{p:[1,1]}})))
      const ultimo=await order(3,'fav',{p:[17,17]}),rr=await post(3,ultimo);assert.deepEqual(await post(3,ultimo),rr)
      const {DatabaseSync}=require('node:sqlite'),base=new DatabaseSync(env.REALM_DB,{readOnly:true})
      const n=base.prepare('SELECT COUNT(*) n FROM receipts WHERE actor=3').get().n,maior=base.prepare('SELECT MAX(LENGTH(body)) n FROM receipts').get().n;base.close()
      assert.ok(n<=512+64,'recibos guardados: '+n);assert.ok(maior<=60,'resumo do pedido: '+maior)
      passo('recibos limitados ('+n+' guardados após mais de 700 comandos)')
    }

    // Telemetria: lida do banco, sem interface e sem nomes de jogadores
    const met=JSON.parse(require('node:child_process').execFileSync('node',[path.join(root,'lab/metricas.cjs'),env.REALM_DB],{encoding:'utf8'}))
    assert.equal(met.jogadores.n,N);assert.ok(met.jogadores.tropas.disponiveis.every(n=>n>=0))
    assert.ok(met.comandos.some(c=>c.type==='march'&&c.result==='OK'));assert.ok(met.fluxoPorMotivo.length>=3,JSON.stringify(met.fluxoPorMotivo))
    assert.ok(!JSON.stringify(met.fluxoPorMotivo).match(/Valedouro|Altamar|Jogador \d/),'fluxo sem nomes')
    passo('telemetria local: '+met.fluxoPorMotivo.length+' motivos de fluxo ('+met.fluxoPorMotivo.map(f=>f.causa).join(', ')+')')

    await stop();await boot({COROAS_DEV_ADMIN:''})
    assert.equal((await call(0,'/admin/login',{})).status,403)
    admin='';assert.equal((await cmd(0,'admin',{target:0,action:'resource',i:0,n:1})).error,'FORBIDDEN')
    passo('sem o contexto de desenvolvimento não existe área administrativa')
    console.log('\nservidor local OK ·',ok.length,'cenários · concorrência real via HTTP num único processo (não é teste de capacidade)')
  }finally{await stop('SIGKILL').catch(()=>{});fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error('FALHOU após:',ok.at(-1),'\n',e.message);process.exit(1)})
