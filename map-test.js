{
const ok=(c,m)=>{if(!c)throw Error(m)}
const w=pioneerWorld(0);w.bots.forEach(b=>b.next=1e15);w.levels=names.map((_,i)=>[0,13].includes(i)?1:0);w.levels[0]=10;w.levels[12]=1;w.levels[16]=5;w.army=[400,0,0,0];delete w.layout;delete w.cityLayoutRevision;ensureLayout(w);ok(valid(w),'preparo')
const alvo=findTargets(w,0,0)[0];ok(alvo&&tile(alvo.p).k===0&&!nodeStock(w,[0,0],0)===!nodeCapacity([0,0]),'busca')
const cap=nodeCapacity(alvo.p);ok(alvo.stock===cap,'estoque cheio')
const go=()=>{delete w.used[String(alvo.p)];act(w,'march',{p:alvo.p,a:[100,0,0,0],action:'gather'},w);const j=w.jobs.at(-1);simulate(w,j.end);return w.jobs.find(x=>x.id===j.id)}
let j=go();ok(j.kind==='hold','coletando');const levou=sum(j.loot);ok(levou>0&&nodeStock(w,alvo.p,w.t)<cap,'retirou do ponto')
const antes=nodeStock(w,alvo.p,w.t);simulate(w,j.start+Math.floor((j.end-j.start)/2));const s0=nodeStock(w,alvo.p,w.t)
act(w,'recall',{i:j.id},w);const trouxe=sum(w.jobs.find(x=>x.id===j.id).loot);ok(trouxe<levou&&nodeStock(w,alvo.p,w.t)===Math.min(cap,s0+levou-trouxe),'devolve o que não coletou');ok(valid(w),'válido')
simulate(w,w.t+7200000);ok(nodeStock(w,alvo.p,w.t)===cap&&!w.veins[String(alvo.p)],'regenera e limpa')
drawNode(w,alvo.p,cap,w.t);ok(!findTargets(w,0,0).some(o=>same(o.p,alvo.p)),'esgotado some da busca')
delete w.used[String(alvo.p)];act(w,'march',{p:alvo.p,a:[100,0,0,0],action:'gather'},w);const m=w.jobs.at(-1);drawNode(w,alvo.p,cap,m.end);simulate(w,m.end);j=w.jobs.find(x=>x.id===m.id);ok(j.kind==='back'&&!sum(j.loot)&&w.mail[0].title.includes('esgotado'),'esgotado não entrega')
ok(findTargets(w,6).length===6&&findTargets(w,4,1).every(o=>o.level===1),'rivais e níveis')
console.log('Mapa vivo OK')
}
