// Personalidades, especialização dos rivais e estados de marcha.
const ok=(c,m)=>{if(!c)throw Error('FALHA '+m)}
const w=pioneerWorld(0)
ok(new Set(w.bots.map(b=>personalityOf(w,b).id)).size===4&&personalityOf(w,w)===null,'quatro perfis; o jogador não tem')
for(const p of PERSONALITIES)p.ramos.forEach((r,u)=>ok(!r||BRANCHES[u][r],'ramo válido '+p.id))
const j=(kind,extra={})=>({kind,start:0,...extra}),t={t:10}
ok(marchState(t,j('out'))==='indo'&&marchState(t,j('out',{start:20}))==='reuniao'&&marchState(t,j('back'))==='voltando','ida e volta')
ok(marchState(t,j('hold',{action:'gather'}))==='coletando'&&marchState(t,j('hold',{action:'assist'}))==='posicao'&&marchState(t,j('build'))===null,'permanência')
// rivais com escola 7 e tropas adotam a especialização do próprio perfil
for(const b of w.bots){b.levels[0]=10;for(const k of schools)b.levels[k]=7;for(const k of slotsOf(5))b.levels[k]=10;b.layout=undefined;ensureLayout(b);b.army=[60,60,60,0];b.r=[1e8,1e8,1e8,1e8]}
for(let k=1;k<=30;k++)simulate(w,k*600000)
ok(w.bots.some(b=>b.branch.some(Boolean)),'rivais se especializam')
w.bots.forEach((b,i)=>b.branch.forEach((r,u)=>ok(!r||r===personalityAt(i).ramos[u],'ramo do perfil')))
ok(valid(w),'save válido após rivais');console.log('Perfis e marchas OK')
