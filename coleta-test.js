// Coleta com permanência e disputa de pontos: ritmo, carga, esgotamento, retirada, dois resultados de ataque, relatórios e conservação.
const A=require('node:assert/strict')
const T0=Date.UTC(2026,11,26)
function mundo(){
  const w=newWorld(T0);w.bots.forEach(b=>{b.next=9e15;b.jobs=[]})
  for(const b of [w,w.bots[0],w.bots[1]]){b.levels[0]=12;b.levels[3]=10;b.levels[12]=10;b.levels[15]=8;b.levels[13]=8;b.region.shield=0;b.region.peace=0;b.region.clan=-1;b.army=[400,200,100,0];b.r=[1000,1000,1000,1000]}
  delete w.alliances;ensureAlliances(w);w.used={};return w
}
const ponto=(w,k=0,l=3)=>{for(let r=2;r<30;r++)for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){const p=[w.base[0]+dx,w.base[1]+dy];if(inRealm(p)&&tile(p).k===k&&tile(p).l>=l&&!town(w,p)&&!same(p,first))return p}}
const vivos=b=>sum(b.army)+sum(b.hurt)+sum(b.dead)+sum(b.jobs.flatMap(j=>[...(j.a||[]),...(j.wounds||[])]))
const anda=(w,t)=>{w.bots.forEach(b=>b.next=9e15);simulate(w,t);w.bots.forEach(b=>b.next=9e15)}
const chega=(w,b,q='gather')=>{const j=b.jobs.find(x=>x.p&&x.kind==='out');anda(w,j.end);return b.jobs.find(x=>x.id===j.id)}
// ---- ritmo e carga ----
{
  const w=mundo(),p=ponto(w)
  const a=coletaPrevia(w,w,p,[40,0,0,0]),b=coletaPrevia(w,w,p,[60,0,0,0]),c=coletaPrevia(w,w,p,[0,0,40,0]),d=coletaPrevia(w,w,p,[400,0,0,0])
  if(!(a.ciclo>a.segundos&&a.horaCiclo===Math.floor(a.quantidade*3600/a.ciclo)&&a.horaCiclo<=a.porHora))throw Error('rendimento da viagem')
  A.ok(b.porHora>a.porHora&&b.capacidade>a.capacidade,'mais soldados, mais ritmo e mais carga')
  A.ok(c.capacidade>a.capacidade&&c.porHora<a.porHora,'cavalaria carrega mais e trabalha menos')
  A.ok(d.lotado&&!a.lotado,'as frentes do ponto têm limite');A.ok(d.quantidade<=nodeCapacity(p))
  A.equal(a.limite,'carga')
}
// ---- ciclo completo: ida, permanência, carga cheia, volta ----
{
  const w=mundo(),p=ponto(w),antes=vivos(w),cheio=nodeStock(w,p,w.t),prev=coletaPrevia(w,w,p,[50,0,0,0],'Lia')
  act(w,'march',{p,a:[50,0,0,0],action:'gather',officer:'Lia'},w);A.equal(w.army[0],350,'a tropa sai do exército e não pode ser usada em outro lugar')
  A.throws(()=>act(structuredClone(w),'march',{p,a:[351,0,0,0],action:'gather',officer:'Breno'},w))
  let j=chega(w,w);A.equal(j.kind,'hold');A.equal(sum(j.loot),prev.quantidade);A.equal(j.end-j.start,prev.segundos*1000)
  A.equal(cheio-nodeStock(w,p,w.t),prev.quantidade)
  const meio=j.start+Math.floor((j.end-j.start)/2);anda(w,meio);j=w.jobs.find(x=>x.id===j.id);const e=coletaEstado(w,j)
  A.ok(e.colhido>0&&e.colhido<e.meta&&e.tropas===50&&e.capacidade===prev.capacidade&&e.porHora>0&&e.falta>0)
  const outro=structuredClone(w);A.throws(()=>act(outro,'march',{p,a:[10,0,0,0],action:'gather',officer:'Breno'},outro),/OCCUPIED/)
  A.throws(()=>act(outro,'march',{p,a:[10,0,0,0],action:'attack',officer:'Breno'},outro),/ALLIED/)
  const r0=w.r[0];anda(w,j.end);j=w.jobs.find(x=>x.id===j.id);A.equal(j.kind,'back');A.equal(w.mail[0].title,'Coleta realizada')
  anda(w,j.end);A.equal(w.r[0]-r0>=prev.quantidade,true);A.equal(vivos(w),antes);A.equal(w.army[0],400);A.ok(valid(w))
}
// ---- retirada no meio devolve ao ponto o que não foi colhido; repetir a ordem não devolve de novo ----
{
  const w=mundo(),p=ponto(w);w.veins={};act(w,'march',{p,a:[50,0,0,0],action:'gather'},w);let j=chega(w,w);const total=nodeStock(w,p,w.t)+sum(j.loot)
  anda(w,j.start+10000);const id=j.id,colhido=sum(gatheredSoFar(w.jobs.find(x=>x.id===id),w.t));act(w,'recall',{i:id},w)
  j=w.jobs.find(x=>x.id===id);A.equal(j.kind,'back');A.equal(sum(j.loot),colhido);A.ok(Math.abs(nodeStock(w,p,w.t)+colhido-total)<=Math.ceil(nodeCapacity(p)*10000/WORLD.regenMs)+1)
  A.throws(()=>act(w,'recall',{i:id},w));A.equal(w.mail[0].title,'Coleta parcial · retorno');A.ok(!pontoOcupado(w,p))
}
// ---- ponto esgotado encerra a estadia antes da carga ----
{
  const w=mundo(),p=ponto(w);w.veins={[String(p)]:{left:120,t:w.t}};act(w,'march',{p,a:[200,0,0,0],action:'gather'},w);const j=chega(w,w)
  A.equal(j.limite,'ponto');A.ok(sum(j.loot)>=120&&sum(j.loot)<cargo(w,j));A.equal(nodeStock(w,p,w.t),0)
}
// ---- disputa ----
function disputa(meus,deles,espera=.5){
  const w=mundo(),b=w.bots[0],p=ponto(w);w.veins={};b.base=[p[0]+2,p[1]+1];const t0=[vivos(w),vivos(b)]
  act(b,'march',{p,a:deles,action:'gather',confirm:true},w);let h=chega(w,b);const inicio=nodeStock(w,p,w.t)+sum(h.loot)
  anda(w,h.start+1000)
  act(w,'march',{p,a:meus,action:'attack',confirm:true},w);const j=w.jobs.find(x=>x.p)
  h=b.jobs.find(x=>x.id===h.id);if(j.end>=h.end)j.end=h.start+Math.floor((h.end-h.start)*espera),j.start=Math.min(j.start,j.end-1)
  const t=j.end;anda(w,t-1);const colhido=sum(gatheredSoFar(b.jobs.find(x=>x.id===h.id),t));anda(w,t)
  return {w,b,p,j:w.jobs.find(x=>x.id===j.id),h:b.jobs.find(x=>x.id===h.id),colhido,inicio,t0}
}
{ // atacante vence
  const {w,b,p,j,h,colhido,inicio,t0}=disputa([300,100,100,0],[40,0,0,0])
  A.ok(colhido>0);A.equal(w.mail[0].title,'Ponto conquistado');A.equal(b.mail[0].title,'Ponto perdido')
  A.equal(h.kind,'back','os sobreviventes do defensor voltam');A.ok(sum(h.loot)<=cargo(b,h))
  A.equal(j.kind,'hold','o vencedor ocupa o ponto');A.equal(pontoOcupado(w,p).b,w)
  const tomado=j.saque||0;A.ok(tomado<=Math.floor(colhido*RULES.coleta.disputa.saque));A.ok(Math.abs(nodeStock(w,p,w.t)+sum(j.loot)+tomado+sum(h.loot)-inicio)<=Math.ceil(nodeCapacity(p)*600000/WORLD.regenMs)+1,'nada criado nem perdido')
  A.equal(b.mail[0].defending,true);A.ok(b.mail[0].t===w.t&&same(b.mail[0].p,p)&&b.mail[0].who===lordOf(w)&&sum(b.mail[0].loss)+sum(b.mail[0].wounds)>0)
  A.equal(w.mail.filter(m=>m.title==='Ponto conquistado').length,1);A.deepEqual([vivos(w),vivos(b)],t0,'nenhum soldado some sem registro')
  // Reabrir a partida no meio não resolve o combate outra vez.
  const c=structuredClone(w);anda(w,w.t+3600000);anda(c,c.t+1800000);anda(c,w.t);A.equal(c.mail.filter(m=>m.title==='Ponto conquistado').length,1);A.deepEqual(c.r,w.r);A.deepEqual(c.army,w.army)
  A.equal(vivos(b),t0[1]);A.ok(valid(w)&&valid(c))
}
{ // defensor vence e continua colhendo
  const {w,b,p,j,h,colhido,t0}=disputa([20,0,0,0],[300,100,0,0])
  A.equal(w.mail[0].title,'Ataque ao ponto repelido');A.equal(b.mail[0].title,'Ponto defendido','o vencedor também é avisado')
  A.equal(j.kind,'back');A.equal(sum(j.loot),0);A.equal(h.kind,'hold');A.equal(pontoOcupado(w,p).b,b);A.ok(sum(h.loot)>=Math.min(colhido,sum(h.loot)));A.equal(h.colhido,colhido)
  A.ok(b.mail[0].carga.continua);A.deepEqual([vivos(w),vivos(b)],t0)
  const r0=b.r[0],meta=sum(h.loot);anda(w,h.end);anda(w,b.jobs.find(x=>x.id===h.id).end);A.ok(b.r[0]-r0>=meta||b.r[0]===cap(b));A.ok(valid(w))
}
{ // baixas grandes na defesa: a carga encolhe junto e o excedente volta ao ponto
  const {w,b,h}=disputa([170,60,0,0],[190,60,0,0],.95);if(h.kind==='hold')A.ok(sum(h.loot)<=Math.max(cargo(b,h),0)+(h.colhido||0));A.ok(valid(w))
}
// ---- proteções, aliados e ponto vazio ----
{
  const w=mundo(),b=w.bots[0],p=ponto(w);act(b,'march',{p,a:[50,0,0,0],action:'gather'},w);chega(w,b)
  const tenta=()=>act(structuredClone(w),'march',{p,a:[100,0,0,0],action:'attack',confirm:true},w)
  const com=(f)=>{const c=structuredClone(w);f(c,c.bots[0]);act(c,'march',{p,a:[100,0,0,0],action:'attack',confirm:true},c)}
  A.throws(()=>com((c,x)=>{x.levels[0]=4}),/NEWCOMER/);// escudo e trégua guardam a cidade, não a tropa fora dela
  A.equal(RULES.coleta.disputa.protegeEscudo,false);com((c,x)=>{x.region.shield=c.t+1e6});A.throws(()=>com((c,x)=>{c.region.clan=x.region.clan=0}),/ALLIED/)
  A.throws(()=>com((c,x)=>{c.estates.treaty={p:x.base,until:c.t+1e6};x.estates.treaty={p:c.base,until:c.t+1e6}}),/TREATY/)// pacto em vigor
  const e=structuredClone(w);e.region.shield=e.t+1e6;A.throws(()=>act(e,'march',{p,a:[100,0,0,0],action:'attack'},e),/SHIELD/);act(e,'march',{p,a:[100,0,0,0],action:'attack',confirm:true},e);A.equal(e.region.shield,0)
  // quem passa a ter proteção de reino novo antes da chegada é poupado
  const v=structuredClone(w);act(v,'march',{p,a:[100,0,0,0],action:'attack',confirm:true},v);{const a=v.bots[0].jobs[0];v.bots[0].levels[0]=5;v.bots[0].region.hostil=0;a.end+=0}chega(v,v);if(pontoOcupado(v,p))A.equal(v.mail[0].title,'Ponto protegido · retirada');else A.equal(v.mail[0].title,'Ponto vazio · retorno')
  // sem ocupante não há o que atacar
  const z=structuredClone(w);z.bots[0].jobs=[];A.throws(()=>act(z,'march',{p,a:[100,0,0,0],action:'attack',confirm:true},z))
}
// ---- espionagem: torre fraca vê faixa, torre forte vê classes ----
{
  for(const [torre,nivel] of [[1,1],[6,2],[12,3]]){
    const w=mundo(),b=w.bots[0],p=ponto(w);w.levels[13]=torre;b.levels[13]=8;b.base=[p[0]+2,p[1]+1];w.base=[p[0]-1,p[1]-1];act(b,'march',{p,a:[80,20,0,0],action:'gather'},w);const h=chega(w,b);h.end+=3600000;w.used[String(p)]=h.end
    act(w,'march',{p,a:[1,0,0,0],action:'scout'},w);chega(w,w);const m=w.mail[0];A.equal(m.title,'Espionagem do ponto concluída');A.equal(m.intel.nivel,nivel)
    if(nivel===1){A.deepEqual(m.guard,[0,0,0,0]);A.ok(m.intel.faixa[1]>m.intel.faixa[0]&&!m.intel.tiers)}else A.deepEqual(m.guard,[80,20,0,0])
    A.equal(b.mail[0]?.title==='Espião avistado',false,'rival da IA não recebe correio de jogador')
  }
}
// ---- rivais: colhem, disputam e o jogador iniciante não é atacado ----
{
  const w=mundo(),b=w.bots[2],p=ponto(w);b.levels=b.levels.map((_,i)=>[0,3,12,13,2].includes(i)?12:0);b.army=[900,0,0,0];b.region.shield=0;b.region.clan=-1;b.base=[p[0]+2,p[1]+2]
  act(w,'march',{p,a:[30,0,0,0],action:'gather'},w);const h=chega(w,w);h.end+=7200000;let foi=false
  for(let k=0;k<64&&!foi;k++){w.t+=RULES.mundo.turnoMs;w.bots.forEach(x=>x.t=w.t);h.end=w.t+7200000;foi=botPonto(w,b,2)}
  A.ok(foi,'rival de guerra disputa o ponto');A.equal(ataquesAosPontos(w).length,1,'o farol avisa')
  const c=structuredClone(w);c.levels[0]=5;c.bots[2].jobs=[];let atacou=false;for(let k=0;k<64;k++){c.t+=RULES.mundo.turnoMs;c.bots.forEach(x=>x.t=c.t);atacou=atacou||botPonto(c,c.bots[2],2)}
  A.equal(atacou,false,'iniciante protegido')
}
console.log('Coleta com permanência, disputa de pontos, relatórios e conservação OK')
// Segunda disputa. O ocupante já tinha saque do primeiro combate. A parte que
// não cabe volta ao ponto. Regeneração no teto não vira uma segunda carga.
for(const livre of [1000,0]){
  const {w,p,j}=disputa([50,0,0,0],[10,0,0,0])
  const outro=w.bots[1],antes=[vivos(w),vivos(outro)]
  A.ok(j.kind==='hold'&&j.saque>0)
  w.veins[String(p)].left-=livre
  outro.base=[p[0]+3,p[1]]
  act(outro,'march',{p,a:[400,200,100,0],action:'attack',confirm:true},w)
  const a=outro.jobs.find(x=>x.p),t=w.t+2000
  a.start=w.t;a.end=t
  const total=()=>nodeStock(w,p,t)+sum(j.loot)+(j.kind==='hold'?j.saque||0:0)+sum(a.loot||[])+(a.kind==='hold'?a.saque||0:0)
  const inicial=total()
  let excesso=0
  watchFlows(null,null,(b,job,evento,d)=>{if(evento==='teto/jazida')excesso+=sum(d)})
  try{anda(w,t)}finally{watchFlows(null)}
  A.equal(j.kind,'back')
  A.equal(a.kind,'hold')
  A.equal(total()+excesso,inicial)
  A.equal(excesso>0,!livre)
  A.deepEqual([vivos(w),vivos(outro)],antes)
}
// Depois de tomar o ponto, o retorno transporta duas origens. A coleta pode
// ser parcial. Mesmo após o save, o saque não deve ser somado duas vezes.
{
  const {w,j,p}=disputa([300,100,100,0],[40,0,0,0])
  const saque=j.saque
  A.ok(saque>0)
  const meio=j.start+Math.floor((j.end-j.start)/2)
  anda(w,meio)
  const colhido=sum(gatheredSoFar(j,w.t))
  A.ok(colhido>0&&colhido<sum(j.loot))
  const movimentos={}
  watchFlows(null,null,(b,h,evento,d)=>{
    if(b.base.join(',')===w.base.join(',')&&h.id===j.id){
      const linha=movimentos[evento]??=zero()
      d.forEach((v,k)=>linha[k]+=v)
    }
  })
  try{
    const saldo=w.r[0]
    act(w,'recall',{i:j.id},w)
    const retomada=migrate(JSON.parse(JSON.stringify(w)))
    const volta=retomada.jobs.find(h=>h.id===j.id)
    A.ok(valid(retomada))
    A.equal(volta.kind,'back')
    A.equal(volta.saque,saque)
    A.equal(sum(volta.loot),saque+colhido)
    const partes=posicaoMarchas([retomada]).cargas
    A.equal(sum(partes['saque-ponto']),saque)
    A.equal(sum(partes.coleta),colhido)
    const antiga=structuredClone(volta)
    delete antiga.saque
    A.deepEqual(cargasMarcha(antiga),[{tipo:'mista-antiga',d:volta.loot}])
    anda(retomada,volta.end)
    anda(retomada,volta.end)
    A.equal(retomada.r[0]-saldo,saque+colhido)
    for(const tipo of ['coleta','saque-ponto']){
      A.ok(sum(movimentos['volta/'+tipo])>0)
      A.equal(sum(movimentos['volta/'+tipo])+sum(movimentos['entrega/'+tipo]),0)
    }
    A.deepEqual(posicaoMarchas([retomada]).cargas,{})
  }finally{watchFlows(null)}
}
console.log('Duas disputas e retorno misto após migração OK')
