// Vigor, caçadas, chefes, invasão, contratos e troca: as regras de RULES.vigor e RULES.cacadas no motor real.
// Uso: cat core.js cacadas-test.js | node
const assert=require('node:assert/strict')
const T0=Date.UTC(2027,0,4,11),MIN=60000,H=3600000,D=86400000
const quieto=w=>{for(const b of w.bots)b.next=w.t+400*D;return w}
const nivela=(b,n)=>{for(const i in n)b.levels[i]=n[i];if(b.story){delete b.layout;delete b.cityLayoutRevision;ensureLayout(b)}return b}
// Reino do nível pedido, com tropa, hospital e praça. Só o que a caçada usa; o resto fica como nasce.
function reino(c=8,tropa=[600,0,0,0],t=T0){
  const w=pioneerWorld(t);w.army=tropa.slice();w.tech[0]=c>=8?2:0;w.story.tutorial='pulado'
  nivela(quieto(w),{0:c,2:c,3:c,8:c>=8?c:0});w.cacadas={};retratoReino(w);return w
}
const erro=(w,tipo,dados={})=>{const c=structuredClone(w);try{act(c,tipo,dados,c);return ''}catch(e){return e.message}}
const faz=(w,tipo,dados={},s=w)=>{act(s,tipo,dados,w);assert.ok(valid(w),tipo+' deixou a partida inválida')}
// 0.69: a força da cidade é lida em retratos; quem monta um reino de teste lê de novo depois de mudar castelo e tropa.
const perto=(w,f=()=>true)=>monstrosPerto(w,w.base,60).filter(m=>!cacaEspecie(m.e).encontro&&!cacaEspecie(m.e).covil&&f(m)).sort((a,b)=>distance(a.p,w.base)-distance(b.p,w.base))
const anda=(w,ms)=>{const t=w.t+ms;for(const b of w.bots)b.next=t+D;simulate(w,t);assert.ok(valid(w),'partida inválida depois do tempo')}

// ---------- vigor ----------
{
  const w=reino();assert.equal(vigorTotal(w),VIGOR.maximo);assert.equal(vigorInfo(w).cheioMs,0)
  w.vigor={n:0,t:w.t}
  assert.equal(vigorInfo(w).cheioMs,500*MIN,'de vazio a cheio em 8 h 20 min')
  anda(w,14*MIN);assert.equal(vigorTotal(w),2);assert.equal(vigorInfo(w).proximoMs,MIN)
  // Somar não perde a fração do ponto que vinha.
  vigorSoma(w,3);assert.equal(vigorTotal(w),5);anda(w,MIN);assert.equal(vigorTotal(w),6)
  anda(w,30*H);assert.equal(vigorTotal(w),VIGOR.maximo,'o tempo nunca passa do máximo')
  w.inventory.vigor50=9
  const beber={item:'vigor50',n:1}
  for(const n of [100,200]){
    w.vigor.n=n;assert.equal(erro(w,'useItem',beber),'VIGOR_FULL')
    anda(w,3*H);assert.equal(vigorTotal(w),n);assert.equal(w.inventory.vigor50,9)
  }
  w.vigor.n=90;w.vigor.t=w.t
  assert.equal(erro(w,'useItem',beber),'VIGOR_REVIEW')
  assert.equal(erro(w,'useItem',{...beber,perdaConfirmada:39}),'VIGOR_REVIEW')
  assert.equal(erro(w,'useItem',{...beber,n:2}),'ITEM_TARGET')
  faz(w,'useItem',{...beber,perdaConfirmada:40})
  assert.equal(vigorTotal(w),100);assert.equal(w.inventory.vigor50,8)
  assert.equal(erro(w,'useItem',{...beber,perdaConfirmada:40}),'VIGOR_FULL')
  w.vigor.n=0;faz(w,'useItem',{...beber,n:2});w.vigor.n=0
  assert.equal(vigorCabe(w),40)
  faz(w,'useItem',{...beber,perdaConfirmada:10});assert.equal(vigorTotal(w),40)
  assert.equal(vigorCabe(w),0);anda(w,D);w.vigor.n=0;w.vigor.t=w.t;assert.equal(vigorCabe(w),100)
  // Só caçada gasta vigor: coleta e acampamento não.
  const x=reino(12,[600,0,0,0]),v=vigorTotal(x),mato=findTargets(x,0,0,1)[0].p,campo=findTargets(x,4,1,1)[0].p
  faz(x,'march',{p:mato,a:[100,0,0,0],action:'gather'});faz(x,'march',{p:campo,a:[100,0,0,0],action:'attack'});anda(x,H);assert.equal(vigorTotal(x),v)
}
// ---------- criaturas no mapa ----------
{
  const w=reino(),todos=monstrosEntre(w,0,0,size-1,size-1),casas=new Set()
  assert.ok(todos.length>2000&&todos.length<=Math.ceil(size/CACA.celula)**2*CACA.vagas,'população dentro do controle')
  for(const m of todos){
    const f=cacaEspecie(m.e),t=tile(m.p)
    assert.ok(t.k===7&&t.name==='Terreno livre'&&!capitalDistrict(m.p),'terreno livre')
    assert.ok(m.n>=f.niveis[0]&&m.n<=f.niveis[1]);assert.ok(!casas.has(String(m.p)),'uma criatura por casa');casas.add(String(m.p))
    assert.ok(governors(w).every(b=>Math.max(Math.abs(b.base[0]-m.p[0]),Math.abs(b.base[1]-m.p[1]))>CACA.folgaCidade),'longe das cidades')
  }
  assert.deepEqual(new Set(todos.map(m=>m.e)),new Set(CACA_COMUNS),'todas as espécies comuns, e nenhum covil fora da invasão')
  // 0.69: o nível segue a força das cidades, não a distância da capital. As dez províncias usam a mesma regra e a mesma densidade.
  const terra=PROVINCIAS.map((_,i)=>todos.filter(m=>provinciaDe(m.p)===i)),fora=terra.slice(1),dens=fora.map(l=>l.length).sort((a,b)=>a-b);assert.ok(dens[0]>dens.at(-1)*.8,'criaturas espalhadas por igual: '+dens)
  const longeDeTodos=todos.filter(m=>governors(w).every(b=>distance(b.base,m.p)>LOCAL.raio[1])),media=l=>l.reduce((n,m)=>n+m.n,0)/l.length
  assert.ok(longeDeTodos.length>1000);const medias=fora.map(l=>l.filter(m=>longeDeTodos.includes(m))).filter(l=>l.length>60).map(media);assert.ok(Math.max(...medias)-Math.min(...medias)<5,'nenhuma província é mais dura por regra: '+medias.map(n=>n.toFixed(1)))
  assert.ok(perto(w,m=>{const e=cacaEscala(w,w,m);return e?.r.win}).length>=12,'há alvo para quem começa')
  // O mesmo instante dá as mesmas criaturas em qualquer máquina.
  cacaMemo.clear();assert.deepEqual(monstrosEntre(w,0,0,size-1,size-1),todos)
  // Uma cidade que se muda para cima de um bando o espanta.
  const m=perto(w)[0],antes=w.bots[0].base;w.bots[0].base=m.p.slice();assert.equal(monstroEm(w,m.p),null);w.bots[0].base=antes
  assert.ok(buscaReino(w,w,{especie:'lobo',limite:5}).lista.every(m=>m.e==='lobo'));assert.ok(buscaReino(w,w,{de:8,ate:9}).lista.every(m=>m.n>=8&&m.n<=9))
  assert.ok(buscaReino(w,w,{dificuldade:0}).lista.every(m=>m.dificuldade===0))
}
// ---------- 0.69: nível pela força militar local ----------
{
  // Quem cresce não muda o que já está no mapa: só os próximos nascimentos.
  const w=reino(8,[250,70,0,0]),nivel=l=>{l=l.map(m=>m.n).sort((a,b)=>a-b);return l[l.length>>1]},volta=()=>perto(w,m=>distance(m.p,w.base)<=20),antes=new Map(perto(w).map(m=>[m.id,m])),base=nivel(volta())
  nivela(w,{0:16,2:16,3:16,15:16});w.army=[2500,1400,600,0];assert.ok(patamarDe(w)>w.cacadas.retratos[0].l[0][2]*2)
  anda(w,LOCAL.retratoMs);assert.ok(w.cacadas.retratos.length>=2);let iguais=0
  for(const m of perto(w)){const v=antes.get(m.id);if(v){iguais++;assert.deepEqual([m.n,m.e,m.p],[v.n,v.e,v.p],'criatura viva não muda de nível')}}
  assert.ok(iguais>40,'a maioria ainda está lá: '+iguais)
  anda(w,CACA.cicloMs+LOCAL.retratoMs);assert.ok(nivel(volta())>=base+8,'os novos acompanham a força: '+base+' → '+nivel(volta()))
  assert.ok(w.cacadas.retratos.length<=Math.ceil(CACA.cicloMs/LOCAL.retratoMs)+2,'retratos velhos saem')
  // Esconder ou perder tropa baixa um patamar a cada 12 h, nunca de uma vez.
  const cheio=w.cacadas.retratos.at(-1).l[0][2];w.army=[0,0,0,0];w.hurt=[0,0,0,0];w.jobs=[];anda(w,LOCAL.retratoMs);assert.equal(w.cacadas.retratos.at(-1).l[0][2],cheio-(w.cacadas.retratos.at(-1).l[0][4]===w.cacadas.retratos.at(-1).t?1:0))
  anda(w,2*D);const agora=w.cacadas.retratos.at(-1).l[0][2];assert.ok(agora<cheio&&agora>=cheio-6,'desce devagar: '+cheio+' → '+agora);assert.ok(agora>=16*LOCAL.pisoCastelo)
  // Tropa em marcha ou no hospital conta: mandar o exército embora não facilita o vizinho.
  const x=reino(12,[1000,500,0,0]),p=patamarDe(x);faz(x,'march',{p:findTargets(x,0,0,1)[0].p,a:[200,100,0,0],action:'gather'});assert.equal(patamarDe(x),p);x.hurt=x.army;x.army=[0,0,0,0];assert.equal(patamarDe(x),p)
}
{
  // Em volta da cidade: perto de 25/45/20/10, medido com a mesma prévia que a tela mostra, somando seis reinos.
  const d=[0,0,0,0,0];for(let k=0;k<6;k++){const w=reino(22,[3000,1500,900,200],T0+k*3*D);for(const m of perto(w))if(distance(m.p,w.base)<=LOCAL.raio[0]){const e=cacaBloqueio(w,m)?null:cacaEscala(w,w,m);d[e?e.dificuldade:4]++}}
  const t=sum(d),pct=d.map(n=>n/t*100);assert.ok(pct[0]>=15&&pct[0]<=38&&pct[1]>=33&&pct[1]<=55&&pct[2]>=10&&pct[2]<=32&&pct[3]+pct[4]>=4&&pct[3]+pct[4]<=18,'partes em volta da cidade: '+pct.map(n=>n.toFixed(0)))
  // Quem começa sempre acha o que vencer, em qualquer data e com a menor tropa.
  for(let k=0;k<6;k++){const w=reino(4,[45,0,0,0],T0+k*5*D+k*H);w.levels[3]=2;const l=perto(w,m=>distance(m.p,w.base)<=20&&!cacaBloqueio(w,m)).filter(m=>{const e=cacaEscala(w,w,m);return e?.r.win});assert.ok(l.length>=5,'iniciante: '+l.length)}
  // Todos veem a mesma criatura: nada do que se calcula depende de quem olha.
  const w=reino(15,[2000,800,0,0]),a=monstrosEntre(w,100,120,220,240);cacaMemo.clear();assert.deepEqual(monstrosEntre(structuredClone(w),100,120,220,240),a)
}
// ---------- caçada completa ----------
{
  const w=reino(8,[700,0,0,0]),m=perto(w,m=>m.n<=8&&cacaEspecie(m.e).castelo<=8)[0],f=cacaEspecie(m.e),e=cacaEscala(w,w,m)
  assert.ok(e.r.win&&sum(e.a)<=marchSize(w));const premio=cacaPremio(w,m)
  assert.equal(erro(w,'march',{p:m.p,a:e.a,action:'cacar',alvo:'0.0.0:0:0'}),'SEM_ALVO')
  assert.equal(erro(w,'march',{p:w.base,a:e.a,action:'cacar'}),'SEM_ALVO')
  assert.equal(erro(w,'march',{p:m.p,a:[0,5,0,0],action:'cacar'}),'INVALID','tropa que não existe')
  assert.equal(erro(w,'march',{p:m.p,a:[-1,0,0,0],action:'cacar'}),'INVALID');assert.equal(erro(w,'march',{p:m.p,a:[1.5,0,0,0],action:'cacar'}),'INVALID')
  assert.equal(erro({...w,vigor:{n:f.vigor-1,t:w.t}},'march',{p:m.p,a:e.a,action:'cacar'}),'VIGOR')
  const novo=reino(3,[300,0,0,0]);assert.equal(erro(novo,'march',{p:perto(novo)[0].p,a:[50,0,0,0],action:'cacar'}),'REQUIREMENT')
  const forte=perto(w,x=>x.n>8+CACA.nivelAcima&&cacaEspecie(x.e).castelo<=8)[0];assert.equal(erro(w,'march',{p:forte.p,a:[50,0,0,0],action:'cacar'}),'NIVEL_ALTO')
  faz(w,'march',{p:m.p,a:e.a,action:'cacar',formation:e.formation,alvo:m.id})
  // A caminho: reservado, ainda não gasto.
  assert.equal(vigorTotal(w),100);assert.equal(vigorLivre(w),100-f.vigor);assert.equal(vigorInfo(w).reserva,f.vigor)
  const j=w.jobs.find(j=>j.action==='cacar'),chega=j.end-w.t,casa=sum(w.army)
  anda(w,chega);assert.equal(vigorTotal(w),100-f.vigor,'cobrado uma vez, no combate');assert.equal(vigorReserva(w),0)
  assert.equal(monstroEm(w,m.p),null,'vencido sai do mapa');assert.equal(w.mail[0].title,'Caçada vitoriosa')
  const b=w.jobs.find(j=>j.action==='cacar');assert.equal(b.kind,'back');assert.equal(b.start,w.t+CACA.combateMs,'a volta espera o combate')
  assert.deepEqual(b.battle.left,e.r.left,'a prévia mostra o resultado exato')
  for(const [k,n] of Object.entries(premio.itens))assert.ok(itemCount(w,k)>=n,'prêmio '+k)
  assert.ok(itemCount(w,'vigor10')>=1,'primeira vitória');assert.equal(w.caca.abates[m.e],1);assert.equal(cacaGrau(w,m.e),1)
  assert.ok(sum(b.wounds)>=sum(b.loss)*5,'na caçada quase todos voltam feridos, com leito')
  const r=w.r.slice(),xp=w.region.xp.slice();anda(w,b.end-w.t)
  assert.equal(sum(w.army),casa+sum(e.r.left));assert.equal(sum(w.hurt),sum(b.wounds));assert.ok(w.r[0]>=r[0]+Math.min(b.loot[0],1));assert.ok(sum(w.region.xp)>sum(xp))
  assert.equal(w.mail.filter(x=>x.alvo).length,1,'um relatório por caçada')
  // Outra vaga abre depois do prazo, com outra criatura; a mesma vitória não paga duas vezes.
  const chave=Object.keys(w.cacadas.vagas)[0];assert.equal(w.cacadas.vagas[chave].g,1)
  anda(w,CACA.cicloMs);assert.equal(Object.keys(w.cacadas.vagas).length,0,'ciclo novo limpa as marcas')
}
// ---------- alvo que some, retirada e ataques simultâneos ----------
{
  const w=reino(12,[1500,0,0,0]),m=perto(w,m=>m.n<=8)[0],a=cacaEscala(w,w,m).a
  faz(w,'march',{p:m.p,a,action:'cacar',officer:'Lia'});faz(w,'march',{p:m.p,a,action:'cacar',officer:'Breno'})
  const custo=cacaEspecie(m.e).vigor;assert.equal(vigorReserva(w),custo*2)
  anda(w,w.jobs[0].end-w.t)
  assert.equal(vigorTotal(w),100-custo,'só quem lutou pagou');assert.equal(w.mail.filter(x=>x.title==='Caçada vitoriosa').length,1);assert.equal(w.mail.filter(x=>x.title.startsWith('Rastro perdido')).length,1)
  const volta=w.jobs.filter(j=>j.action==='cacar');assert.ok(volta.every(j=>j.kind==='back'));assert.equal(sum(volta.find(j=>!j.battle).a),sum(a),'quem não lutou volta inteiro')
  // Retirada no caminho: a reserva acaba e nada é cobrado nem somado.
  anda(w,2*H);const n=perto(w,m=>m.n<=8)[0],v=vigorTotal(w);faz(w,'march',{p:n.p,a:[100,0,0,0],action:'cacar'});anda(w,1000)
  faz(w,'recall',{i:w.jobs.find(j=>j.action==='cacar').id});assert.equal(vigorReserva(w),0);assert.equal(vigorTotal(w),v);assert.ok(monstroEm(w,n.p))
}
// ---------- derrota: feridas ficam, nada se ganha ----------
{
  const w=reino(12,[900,0,0,0]),m=perto(w,m=>m.n>=12&&m.n<=16&&cacaEspecie(m.e).castelo<=12)[0],r=w.r.slice(),inv=JSON.stringify(w.inventory),xp=w.lordXP
  faz(w,'march',{p:m.p,a:[120,0,0,0],action:'cacar'});anda(w,w.jobs.find(j=>j.action==='cacar').end-w.t)
  assert.equal(w.mail[0].title,'Caçada malsucedida');assert.equal(sum(w.jobs.find(j=>j.alvo).loot),0);assert.equal(JSON.stringify(w.inventory),inv);assert.equal(w.lordXP,xp)
  anda(w,LOCAL.retratoMs);const x=monstroEm(w,m.p),v=cacaVida(w,x);assert.equal(x.id,m.id);assert.equal(x.n,m.n);assert.equal(x.e,m.e);assert.ok(v.vida<v.total&&v.vida>0,'a criatura guarda as feridas')
  const tropa=[2000,0,0,0],ferida=cacaPrevia(w,w,x,tropa),inteira=cacaPrevia(w,w,m.v?m:{...m,v:undefined},tropa);assert.ok(ferida.r.win&&inteira.r.win&&ferida.perdas<inteira.perdas,'ferida, é mais fácil')
}
// ---------- encontro com chefe ----------
{
  const w=reino(20,[5000,0,0,0]);for(const b of w.bots.slice(0,4))b.levels[0]=20
  let g;for(let i=0;i<5&&!g;i++){anda(w,12*H);g=w.cacadas.chefes.find(c=>c.e==='gigante')}
  assert.ok(g,'o gigante aparece quando há reino à altura');assert.equal(g.n,20);assert.equal(cacaTerreno(g.p),true)
  const f=cacaEspecie('gigante'),baixo=reino(10);assert.equal(cacaBloqueio(baixo,chefeAlvo(g)),'CASTELO')
  nivela(w,{15:20});const a=cacaEscala(w,w,chefeAlvo(g)).a,total=g.total
  faz(w,'march',{p:g.p,a,action:'cacar',alvo:g.id});anda(w,w.jobs.find(j=>j.alvo).end-w.t)
  let c=w.cacadas.chefes[0];assert.equal(w.mail[0].title,'Assalto ao chefe');assert.ok(c.vida<total&&c.dano[0]===total-c.vida,'dano registrado');assert.equal(c.golpes[0],1);assert.ok(sum(w.jobs.find(j=>j.alvo).loot)>0)
  // A vida não volta entre um assalto e outro, e um rival também contribui.
  const vida=c.vida;anda(w,H);c=w.cacadas.chefes[0];assert.equal(c.vida,vida)
  const b=w.bots[1];b.army=[5000,0,0,0];b.levels[3]=20;b.levels[15]=20;act(b,'march',{p:g.p,a:[4000,0,0,0],action:'cacar'},w);anda(w,b.jobs.find(j=>j.alvo).end-w.t)
  c=w.cacadas.chefes[0];assert.ok(c.dano[2]>0);assert.equal(c.dano[0]+c.dano[2],c.total-c.vida);assert.ok(valid(w))
  // Últimos golpes no mesmo instante: o dano total é exatamente a vida, e a partilha acontece uma vez.
  c.vida=Math.round(c.total*.05);c.dano[0]=c.total-c.vida-c.dano[2];const posto=chefeRank(c);assert.equal(posto[0][0],0)
  w.army=[9000,0,0,0];w.hurt=[0,0,0,0]
  faz(w,'march',{p:g.p,a:[3000,0,0,0],action:'cacar',officer:'Lia'});faz(w,'march',{p:g.p,a:[3000,0,0,0],action:'cacar',officer:'Breno'})
  const vig=vigorTotal(w),passou=Math.floor((w.jobs.find(j=>j.alvo&&j.kind==='out').end-w.t)/VIGOR.regeneraMs);anda(w,w.jobs.find(j=>j.alvo&&j.kind==='out').end-w.t)
  // 0.68: as outras oito províncias têm os próprios gigantes; o de Valedouro é o que caiu.
  assert.equal(chefeDe(w,g.id),undefined);assert.deepEqual(w.cacadas.chefes.map(c=>c.prov),[2,3,4,5,6,7,8,9]);const h=w.cacadas.historico[0];assert.ok(h.venceu);assert.equal(h.dano[0]+h.dano[2],h.total);assert.ok([passou,passou+1].includes(vigorTotal(w)-vig+f.vigor),'o segundo golpe achou o lugar vazio e não pagou')
  const cartas=w.post.filter(m=>m.id==='chefe-'+g.id);assert.equal(cartas.length,1);assert.ok(cartas[0].itens.runa>0&&cartas[0].itens.vigor50===1&&cartas[0].itens.mat4===1)
  assert.equal(w.caca.primeiras.gigante!==undefined,true);assert.ok(itemCount(b,'runa')>=1,'o rival recebe a parte dele')
  assert.ok(cartas[0].itens.runa>itemCount(b,'runa'),'quem feriu mais recebe mais')
  chefesAtualiza(w,w.t);assert.equal(w.post.filter(m=>m.id==='chefe-'+g.id).length,1,'não paga de novo');assert.equal(chefeDe(w,g.id),undefined,'não reaparece no mesmo ciclo')
  assert.equal(h.dano[1],undefined)
}
// Prazo vencido: ele vai embora e quem o feriu recebe na medida do dano, sem o extra da vitória.
{
  const w=reino(20,[5000,0,0,0]);nivela(w,{15:20});for(const b of w.bots.slice(0,4))b.levels[0]=20
  for(let i=0;i<5&&!w.cacadas?.chefes?.length;i++)anda(w,12*H)
  const g=w.cacadas.chefes[0];faz(w,'march',{p:g.p,a:[4000,0,0,0],action:'cacar'});anda(w,g.vai-w.t+1000)
  assert.ok(!w.cacadas.chefes.some(c=>c.id===g.id));assert.equal(w.cacadas.historico[0].venceu,false)
  const m=w.post.find(m=>m.id==='chefe-'+g.id);assert.ok(m&&m.itens.runa>=1&&!m.itens.mat4);assert.equal(w.caca.primeiras.gigante,undefined)
}
// ---------- ataque conjunto ----------
{
  const w=reino(20,[5000,0,0,0]);nivela(w,{15:20,[SALAO]:10})
  for(const b of w.bots.slice(0,6)){b.levels[0]=20;b.levels[3]=20;b.levels[15]=20;b.army=[4000,0,0,0]}
  for(let i=0;i<5&&!w.cacadas?.chefes?.length;i++)anda(w,12*H)
  const al=Object.values(ensureAlliances(w).alliances.list)[0];w.region.clan=al.id;syncAlliance(w);assert.ok(valid(w),'cenário do ataque conjunto')
  const g=w.cacadas.chefes[0],escudo=w.region.shield=w.t+9*H,v=vigorTotal(w)
  faz(w,'rallyStart',{p:g.p,a:[2500,0,0,0],n:30});assert.equal(w.region.shield,escudo,'caçada conjunta não declara guerra')
  assert.equal(vigorReserva(w),20);const l=rallyOf(w),n=rallyMembers(w,w,l.rally).length
  for(const b of w.bots.filter(b=>allied(b,w)).slice(0,2))if(!b.jobs.some(j=>j.rally===l.rally))act(b,'rallyJoin',{p:w.base,a:[1500,0,0,0]},w)
  assert.ok(valid(w));const membros=rallyMembers(w,w,l.rally);assert.ok(membros.length>=2&&membros.every(x=>x.j.vigor===20))
  const vb=membros.map(x=>vigorTotal(x.b));anda(w,l.end-w.t);anda(w,w.jobs.find(j=>j.action==='wrally').end-w.t)
  const h=w.cacadas.chefes.find(c=>c.id===g.id);assert.equal(vigorTotal(w)<=v-20+3,true);membros.forEach((x,i)=>assert.ok(x.b.vigor.n<=vb[i]-20+3))
  assert.equal(Object.keys(h.dano).length,membros.length+1);assert.equal(sum(Object.values(h.dano)),h.total-h.vida)
  assert.ok(w.mail.some(m=>m.title==='Assalto conjunto ao chefe'));anda(w,3*H);assert.ok(membros.every(x=>!x.b.jobs.some(j=>j.alvo)),'todos voltaram')
  // Preparo cancelado devolve a tropa e solta a reserva de todos.
  if(w.cacadas.chefes.length){w.hurt=[0,0,0,0];w.army=[3000,0,0,0];w.vigor={n:100,t:w.t};faz(w,'rallyStart',{p:g.p,a:[1000,0,0,0],n:30});faz(w,'rallyCancel');anda(w,H);assert.equal(vigorTotal(w),100)}
}
// ---------- invasão ----------
{
  const sexta=T0+4*D+2*H,w=reino(16,[4000,0,0,0],T0);nivela(w,{15:16})
  assert.equal(invasaoInfo(w.t).ativa,false);anda(w,sexta-w.t);assert.equal(invasaoInfo(w.t).ativa,true)
  const naInvasao=monstrosEntre(w,0,0,size-1,size-1);assert.equal(new Set(naInvasao.map(m=>String(m.p))).size,naInvasao.length,'covil e criatura nunca na mesma casa')
  const covis=monstrosPerto(w,w.base,50).filter(m=>cacaEspecie(m.e).covil);assert.ok(covis.length>=10);assert.ok(new Set(covis.map(m=>m.e)).size>=3)
  const c=covis.filter(m=>m.n<=14).sort((a,b)=>distance(a.p,w.base)-distance(b.p,w.base))[0],e=cacaEscala(w,w,c);faz(w,'march',{p:c.p,a:e.a,action:'cacar',formation:e.formation});anda(w,w.jobs.find(j=>j.alvo).end-w.t)
  assert.equal(w.mail[0].title,'Covil destruído');assert.ok(cacaDe(w).semana.covis>=1)
  assert.equal(erro(w,'caca',{op:'invasao',i:0}),'REQUIREMENT');w.caca.semana.covis=6;const p=itemCount(w,'vigor10');faz(w,'caca',{op:'invasao',i:0});assert.equal(itemCount(w,'vigor10'),p+1);assert.equal(erro(w,'caca',{op:'invasao',i:0}),'REQUIREMENT')
  anda(w,3*D);assert.equal(monstrosPerto(w,w.base,50).filter(m=>cacaEspecie(m.e).covil).length,0);assert.equal(cacaDe(w).semana.covis,0,'semana nova')
}
// ---------- contratos, semana e troca ----------
{
  const w=reino(8,[700,0,0,0]);assert.equal(cacaContratos(w).length,3);assert.equal(cacaProntas(w),0);assert.equal(erro(w,'caca',{op:'contrato',i:0}),'REQUIREMENT');assert.equal(erro(w,'caca',{op:'tudo'}),'EMPTY')
  assert.equal(cacaContratos(reino(3)).length,0)
  const c=cacaAbre(w),k=cacaContratos(w);c.dia.vigor=k[0].meta;c.dia.especies[k[1].especie]=k[1].meta;c.dia.nivel=k[2].nivel
  assert.equal(cacaProntas(w),3);faz(w,'caca',{op:'tudo'});assert.equal(cacaProntas(w),0);assert.deepEqual(w.caca.dia.pagos.slice().sort(),[0,1,2,3]);assert.equal(erro(w,'caca',{op:'contrato',i:3}),'REQUIREMENT')
  // Subir o castelo no meio do dia não muda a meta de hoje.
  const meta=cacaContratos(w)[0].meta;w.levels[0]=12;assert.equal(cacaContratos(w)[0].meta,meta);anda(w,D);assert.ok(cacaContratos(w)[0].meta>meta);assert.ok(cacaContratos(w).every(x=>!x.pago))
  const s=cacaAbre(w).semana;s.vigor=300;s.vitorias=20;s.especies={lobo:1,batedor:1,guerreiro:1,arqueiro:1};const vip=w.vip.pontos,marcos=()=>Object.keys(w.vip.concessoes).filter(k=>k.startsWith('conquista:')).length,antes=marcos();faz(w,'caca',{op:'tudo'})
  // O castelo 12 do cenário também abre uma conquista do reino, que tem os seus próprios pontos VIP desde a 0.70.
  assert.equal(w.vip.pontos,vip+VIP.fontes.cacada.pontos+(marcos()-antes)*VIP.fontes.conquista.pontos)
  assert.equal(erro(w,'caca',{op:'semana',i:3}),'REQUIREMENT')
  w.inventory.presa=100;w.inventory.insignia=100;for(let i=0;i<4;i++)faz(w,'caca',{op:'troca',id:'mat2'});assert.equal(erro(w,'caca',{op:'troca',id:'mat2'}),'LIMIT');assert.equal(w.inventory.presa,60)
  assert.equal(erro(w,'caca',{op:'troca',id:'mat5'}),'ITEM_EMPTY');assert.equal(erro(w,'caca',{op:'troca',id:'toString'}),'INVALID');assert.equal(erro(w,'caca',{op:'nada'}),'INVALID')
}
// ---------- baixas, leitos e fartura do dia (0.68) ----------
{
  // Com leito para todos, criatura comum não mata ninguém; a prévia e a batalha dão o mesmo número.
  const w=reino(12,[2000,0,0,0]);w.levels[3]=12;const m=perto(w,m=>m.n<=10&&!cacaEspecie(m.e).encontro)[0],plano=cacaEscala(w,w,m)
  assert.equal(plano.mortos,0);const caem=sum(plano.a)-sum(plano.r.left);assert.ok(caem>=0)
  const cheio=cacaDestino(w,m,[100,0,0,0],[40,0,0,0]);assert.deepEqual([sum(cheio.w),sum(cheio.loss)],[60,0])
  // Sem leito, o excedente morre: o hospital continua importando.
  const lotado=structuredClone(w);lotado.hurt[0]+=freeBeds(lotado);const sem=cacaDestino(lotado,m,[100,0,0,0],[40,0,0,0]);assert.deepEqual([sum(sem.w),sum(sem.loss)],[0,60])
  // Contra chefe morrem três em cada cem, mesmo com leito.
  const gig={...m,e:'gigante'},c=cacaDestino(w,gig,[1000,0,0,0],[0,0,0,0]);assert.ok(sum(c.loss)>0&&sum(c.loss)<=30)
  // As duas primeiras vitórias do dia rendem mais; da terceira em diante, o normal.
  const d=cacaAbre(w).dia,base=cacaRecursos(m.n,cacaEspecie(m.e).vigor,1);assert.ok(cacaPremio(w,m).farta);assert.ok(sum(cacaPremio(w,m).recursos)>=sum(base)*CACA.fartura.fator*.98)
  d.vitorias=CACA.fartura.vitorias;assert.ok(!cacaPremio(w,m).farta);assert.deepEqual(cacaPremio(w,m).recursos,base)
}
// ---------- teto diário de achados ----------
{
  const w=reino(14,[3000,0,0,0]);cacaAbre(w).dia.achados=CACA.achadosPorDia
  for(const m of perto(w).slice(0,40)){const p=cacaPremio(w,m);assert.deepEqual(Object.keys(p.itens),[cacaEspecie(m.e).trofeu])}
}
// ---------- save antigo, reparo, entidades e recibo repetido ----------
{
  const w=reino(12,[2000,0,0,0]);delete w.vigor;delete w.caca;delete w.cacadas
  const m0=migrate(structuredClone(w));assert.ok(valid(m0));assert.equal(vigorTotal(m0),100);assert.equal(itemCount(m0,'runa'),0)
  const m=perto(w,m=>m.n<=10)[0],e=cacaEscala(w,w,m),cmd={commandId:'c1',worldId:'vale-01',expectedVersion:0,type:'march',payload:{p:m.p,a:e.a,action:'cacar',formation:e.formation}}
  anda(w,1000);cmd.expectedVersion=w.v;const r1=decide(w,cmd);assert.ok(!r1.error,r1.error);const antes=JSON.stringify(w);decide(w,cmd,r1);assert.equal(JSON.stringify(w),antes,'o mesmo pedido repetido não sai duas vezes');assert.equal(w.jobs.filter(j=>j.alvo).length,1)
  assert.deepEqual(fromEntities(toEntities(w)),w,'entidades sem perda')
  // Fechar o jogo no meio da marcha e voltar horas depois dá o mesmo resultado de ficar olhando.
  const a=structuredClone(w),b=structuredClone(w);simulate(a,w.t+2*H);for(let i=1;i<=24;i++)simulate(b,w.t+i*5*MIN);assert.deepEqual(a.caca,b.caca);assert.deepEqual(a.army,b.army);assert.equal(vigorTotal(a),vigorTotal(b))
  // Registro estragado: conserta sem abrir prêmio nem encher a barra.
  a.vigor={n:9999,t:-1};a.caca.dia.pagos=['x'];a.cacadas.chefes=[{id:1}];assert.equal(valid(a),false)
  const x=repairSave(a);assert.ok(x&&valid(x.world));assert.ok(vigorTotal(x.world)<=VIGOR.teto);assert.equal(cacaProntas(x.world),0);assert.equal(x.world.cacadas,undefined)
  const y=structuredClone(w);y.jobs.find(j=>j.alvo).vigor=-3;assert.equal(valid(y),false);assert.ok(valid(repairSave(y).world))
}
// ---------- rivais pelas mesmas regras ----------
{
  const w=pioneerWorld(T0);ensureLayout(w);for(const b of w.bots){b.levels[0]=14;b.levels[3]=10;b.levels[2]=12;b.levels[15]=10;b.army=[2500,300,200,0]}
  let g=0;for(let i=0;i<8;i++){simulate(w,w.t+3*H);assert.ok(valid(w));for(const b of w.bots)assert.ok(vigorTotal(b)>=0&&vigorReserva(b)<=vigorTotal(b))}
  for(const b of w.bots)g+=cacaTotal(b)
  assert.ok(g>=5&&g<=200,'rivais caçam com moderação: '+g);assert.ok(w.bots.every(b=>!b.caca||!b.caca.hist.length))
}
console.log('ok caçadas')
