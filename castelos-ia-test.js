// Castelos de IA do reino online: retirada dos rivais da campanha e ordens da Central. Pessoas e campanha local não mudam.
{
let n=0;const ok=(c,m)=>{n++;if(!c)throw Error('castelos-ia: '+m)},erro=(f,e)=>{try{f()}catch(x){return ok(x.message===e,'esperava '+e+', veio '+x.message)}ok(0,'esperava '+e)}
const D=86400000,copia=v=>structuredClone(v),G=(w,i)=>governors(w)[i],ordem=(w,d)=>{const v=iaOrdem(w,d);ok(valid(w),d.acao+' deixou o mundo inválido');return v}
const w=newWorld(1.8e12);simulate(w,w.t+3*D)
const h=ingressa(w),h2=ingressa(w),P=G(w,h),Q=G(w,h2);P.army=[500,200,100,0];P.trained=800;P.region.shield=0;delete P.layout;P.levels[3]=1;ensureLayout(P);ok(valid(w),'mundo de partida')
const rival=w.bots[0]
// Tudo o que uma pessoa pode ter ligado a um rival: batedor na estrada, tropa parada como reforço, pacto, rancor, relatório e aliança.
act(P,'march',{p:rival.base,a:[1,0,0,0],action:'scout'},w)
const amigo=w.bots.find(b=>b.region.clan>=0&&b!==rival);P.region.clan=amigo.region.clan;P.region.joined=0;P.levels[0]=8;P.levels[14]=8;P.levels[8]=8;P.tech[0]=2;delete P.layout;ensureLayout(P)
// O avanço da IA varia com as curvas de obra. O destino precisa ter uma embaixada.
if(!amigo.levels[14]){
  erro(()=>act(P,'march',{p:amigo.base,a:[20,0,0,0],action:'assist'},w),'REQUIREMENT')
  amigo.levels[14]=1;delete amigo.layout;ensureLayout(amigo)
}
const clan=P.region.clan;act(P,'march',{p:amigo.base,a:[20,0,0,0],action:'assist'},w);ok(P.jobs.filter(j=>j.p).length===2,'duas marchas na estrada')
P.estates.treaty={p:rival.base.slice(),until:w.t+D};ok(valid(w),'laços')
syncAlliance(w);const antes=copia({l:P.levels,b:P.base,x:P.lordXP,i:P.inventory,p:P.perfil,s:P.story,q:Q})
ok(iaAposenta(w)===13,'saem as treze cidades da campanha');ok(valid(w),'mundo depois da retirada');ok(iaAposenta(w)===0,'uma vez só')
ok(governors(w).every((b,i)=>b.human?noMapa(b):b.fora==='removido'),'só ficam as pessoas')
ok(JSON.stringify(antes)===JSON.stringify({l:P.levels,b:P.base,x:P.lordXP,i:P.inventory,p:P.perfil,s:P.story,q:Q}),'cidade, prêmios, perfil e tutorial das pessoas intactos')
ok(P.jobs.length===2&&P.jobs.every(j=>j.kind==='back'),'as tropas voltam');ok(!P.estates.treaty,'acordo e relatório sem dono somem')
ok(P.region.clan===clan&&allianceOf(w,clan).leader===h,'a aliança com pessoa continua, e a pessoa assume');ok(Object.keys(w.alliances.list).length===1,'aliança só de IA acaba')
simulate(w,w.t+D);ok(valid(w),'um dia depois');ok(sum(P.army)+sum(P.hurt)===800,'nenhum soldado perdido: '+P.army)
ok(rankTable(w,'power').length===2,'ranking só com pessoas');ok(!w.bots.some(b=>b.fora&&b.jobs.length),'quem saiu não age')
// Criação em quantidade: níveis na faixa, longe uns dos outros, com cidade completa e coerente.
const l=ordem(w,{acao:'criar',quantidade:20,nivel:1,nivelAte:20});ok(l.length===20&&new Set(l).size===20&&!l.includes(h)&&!l.includes(h2),'vinte lugares, nenhum de pessoa')
ok(l.every(i=>G(w,i).levels[0]>=1&&G(w,i).levels[0]<=20)&&new Set(l.map(i=>G(w,i).levels[0])).size>5,'níveis variados na faixa')
ok(new Set(l.map(i=>G(w,i).ia.nome)).size===20&&l.every(i=>lordOf(G(w,i))===G(w,i).ia.nome+' · IA'),'nomes próprios e únicos')
const vivos=governors(w).filter(noMapa);ok(vivos.every(a=>vivos.every(b=>a===b||cityGap(a.base,b.base)>=RULES.teleporte.distanciaMinima)),'distância entre cidades')
for(const perfil of [0,1,2,3]){const [i]=ordem(w,{acao:'criar',quantidade:1,nivel:10,perfil});ok(personalityOf(w,G(w,i)).nome===PERSONALITIES[perfil].nome,'personalidade pedida');ordem(w,{acao:'remover',alvos:[i]})}
// Reino gravado e lido de volta, e a mesma ordem sobre o mesmo estado dá o mesmo resultado.
const lido=migrate(fromEntities(JSON.parse(JSON.stringify(toEntities(w,false)))));ok(valid(lido)&&lido.bots[l[0]-1].ia.nome===G(w,l[0]).ia.nome,'gravação guarda a marca')
{const a=copia(w),b=copia(w),d={acao:'criar',quantidade:3,nivel:4,nivelAte:9};ordem(a,d);ordem(b,d);ok(JSON.stringify(a)===JSON.stringify(b),'determinístico')}
// Eles jogam pelas mesmas regras.
const t0=l.map(i=>power(G(w,i)));for(let k=0;k<6;k++){simulate(w,w.t+D);ok(valid(w),'dia '+k)}ok(l.filter((i,k)=>power(G(w,i))>t0[k]).length>12,'a maioria cresce')
// Desativar guarda; ativar devolve ao mesmo lugar; ocupado, vai para outro na mesma província.
const [a,b,c]=l,casa=G(w,a).base.slice(),fic=copia([G(w,a).levels,G(w,a).tech]),tropa=sum(G(w,a).army)+G(w,a).jobs.reduce((s,j)=>s+(j.p?sum(j.a):0),0)
ordem(w,{acao:'desativar',alvos:[a,b]});ok(!town(w,casa)&&G(w,a).fora==='desativado'&&iaFicha(w,a).p.join()===casa.join(),'fora do mapa, com endereço guardado')
simulate(w,w.t+D);ok(JSON.stringify(fic)===JSON.stringify([G(w,a).levels,G(w,a).tech])&&sum(G(w,a).army)===tropa,'parado, nada muda');ok(valid(w),'um dia desativado')
ordem(w,{acao:'ativar',alvos:[a]});ok(same(G(w,a).base,casa),'volta ao mesmo lugar')
{const p=G(w,b).casa,q=G(w,c);const v=copia(w);G(v,c).base=p.slice();G(v,c).jobs=[];iaOrdem(v,{acao:'ativar',alvos:[b]});ok(!same(G(v,b).base,p)&&provinciaDe(G(v,b).base)===provinciaDe(p),'lugar ocupado: outro na mesma província')}
// Mover e configurar.
ordem(w,{acao:'mover',alvos:[a,c],provincia:9});ok([a,c].every(i=>provinciaDe(G(w,i).base)===9),'província escolhida')
erro(()=>iaOrdem(copia(w),{acao:'mover',alvos:[a],p:P.base}),'OCCUPIED');erro(()=>iaOrdem(copia(w),{acao:'mover',alvos:[a],p:capital}),'TERRAIN')
ordem(w,{acao:'configurar',alvos:[c],nivel:18,perfil:2,nome:'Barão do Norte'});ok(G(w,c).levels[0]===18&&lordOf(G(w,c))==='Barão do Norte · IA','nível e nome');erro(()=>iaOrdem(copia(w),{acao:'configurar',alvos:[a],nome:'barão do norte'}),'NOME')
ordem(w,{acao:'desativar',alvos:[a]});for(const nivel of [30,1,12]){ordem(w,{acao:'configurar',alvos:[a,b,c],nivel});ok([a,b,c].every(i=>G(w,i).levels[0]===nivel)&&G(w,a).fora==='desativado','porte refeito no nível '+nivel);simulate(w,w.t+D);ok(valid(w),'um dia no nível '+nivel)}ordem(w,{acao:'ativar',alvos:[a]})
{const v=copia(w);for(let k=0;k<40;k++){simulate(v,v.t+60000);ordem(v,{acao:'mover',alvos:[a],provincia:1+k%9})}}
// Pessoa e cidade abandonada nunca são alcançadas.
for(const acao of ['remover','desativar','mover','configurar','ativar'])erro(()=>iaOrdem(copia(w),{acao,alvos:[h],nivel:3}),'INVALID')
desocupa(w,h2);ok(valid(w)&&iaAposenta(w)===0,'cidade abandonada fica como está');erro(()=>iaOrdem(copia(w),{acao:'remover',alvos:[h2]}),'INVALID')
// Remover libera a posição para outro castelo de IA, nunca para uma pessoa.
ordem(w,{acao:'remover',alvos:l});const tam=w.bots.length,novo=ingressa(w);ok(novo===tam+1&&valid(w),'pessoa nova sempre em posição nova')
const de=ordem(w,{acao:'criar',quantidade:5,nivel:2});ok(w.bots.length===tam+1&&!de.includes(h)&&!de.includes(h2)&&!de.includes(novo),'posições reaproveitadas')
for(let k=0;k<8;k++){simulate(w,w.t+D);ok(valid(w),'semana, dia '+k)}
erro(()=>{const v=copia(w);for(let k=0;k<8;k++)iaOrdem(v,{acao:'criar',quantidade:20,nivel:1})},'CHEIO')
// A campanha do aparelho nasce e segue com os doze rivais.
const local=newWorld(1.8e12);simulate(local,local.t+D);ok(local.bots.length===12&&local.bots.every(b=>noMapa(b)&&!b.ia&&b.jobs!==undefined)&&valid(local),'campanha local inalterada')
console.log('castelos-ia: '+n+' conferências')
}
