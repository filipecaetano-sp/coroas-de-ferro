// Alianças: fundação, pedidos, convites, cargos, permissões, liderança, diplomacia e consistência.
const A=require('node:assert/strict')
const T0=Date.UTC(2027,0,1)
const w=pioneerWorld(T0);ensureLayout(w)
for(const b of [w,...w.bots]){b.next=1e15;b.levels[0]=10;b.levels[14]=1;b.r=[1e6,1e6,1e6,1e6];b.region.shield=0;delete b.layout;delete b.cityLayoutRevision;ensureLayout(b)}
let n=0;const cmd=(who,type,payload={})=>act(who,type,payload,w)
const [b1,b2,b3]=[w.bots[0],w.bots[1],w.bots[2]]
A.equal(Object.keys(w.alliances.list).length,2);A.ok(valid(w))
// Fundar exige sair da aliança, nome e sigla únicos
A.throws(()=>cmd(w,'allyCreate',{name:'ab',tag:'X'}),/INVALID/)
A.throws(()=>cmd(w,'allyCreate',{name:'Lobos do Norte',tag:'AAA'}),/NAME_TAKEN/)
const madeira=w.r[0];cmd(w,'allyCreate',{name:'Coroa de Prata',tag:'CPR'})
A.equal(w.region.clan,2);A.equal(w.r[0],madeira-20000);A.equal(w.alliances.list[2].leader,0);A.equal(w.alliances.list[2].open,false)
A.throws(()=>cmd(w,'allyCreate',{name:'Outra',tag:'OUT'}),/REQUIREMENT/)
// Pedido: só o líder ou oficial aceita
b1.region.joined=0;cmd(b1,'allyRequest',{n:2});A.deepEqual(w.alliances.list[2].requests,[1])
A.throws(()=>cmd(b2,'allyAccept',{i:1}),/REQUIREMENT/,'de fora não aceita')
A.throws(()=>cmd(b1,'allyAccept',{i:1}),/INVALID/)
cmd(w,'allyAccept',{i:1});A.equal(b1.region.clan,2);A.ok(!w.alliances.list[2].requests.length);A.ok(valid(w))
// Membro sem cargo não convida, não expulsa, não faz diplomacia
A.throws(()=>cmd(b1,'allyInvite',{i:3}),/REQUIREMENT/)
A.throws(()=>cmd(b1,'allyKick',{i:0}),/REQUIREMENT/)
A.throws(()=>cmd(b1,'allyDiplomacy',{n:0,stance:1}),/REQUIREMENT/)
cmd(w,'allyRole',{i:1});cmd(b1,'allyInvite',{i:3});A.ok(w.alliances.list[2].invites.includes(3))
b3.region.joined=0;cmd(b3,'allyAnswer',{n:2,accept:1});A.equal(b3.region.clan,2)
A.throws(()=>cmd(b1,'allyKick',{i:0}),/REQUIREMENT/,'oficial não expulsa o líder')
A.throws(()=>cmd(b1,'allyRole',{i:3}),/REQUIREMENT/,'oficial não promove')
cmd(b1,'allyKick',{i:3});A.equal(b3.region.clan,-1)
// Troca respeita a espera
A.throws(()=>cmd(b3,'join',{n:0}),/REQUIREMENT/);b3.region.joined=0;cmd(b3,'join',{n:0});A.equal(b3.region.clan,0)
// Diplomacia: pacto impede ataque nos dois sentidos; guerra desfaz o pacto
cmd(w,'allyDiplomacy',{n:0,stance:1});A.ok(!pact(w,b3,w.t),'proposta sozinha não protege');A.ok(valid(w))
A.throws(()=>cmd(w,'allyDiplomacy',{n:0,stance:1}),/REQUIREMENT/,'proposta repetida')
{const lider=governors(w)[w.alliances.list[0].leader];cmd(lider,'allyDiplomacy',{n:2,stance:1})}
A.ok(pact(w,b3,w.t)&&pact(b3,w,w.t));A.ok(valid(w));A.ok(!w.alliances.list[0].pactOffers&&!w.alliances.list[2].pactOffers)
cmd(w,'allyDiplomacy',{n:0,stance:2});A.ok(!pact(w,b3,w.t));A.ok(w.wars.includes(0))
cmd(w,'allyDiplomacy',{n:0,stance:0});A.ok(!w.wars&&!w.naps)
// Liderança passa ao oficial quando o líder sai; aliança vazia some
w.region.joined=0;cmd(w,'allyLeave');A.equal(w.region.clan,-1);A.equal(w.alliances.list[2].leader,1);A.ok(valid(w))
b1.region.joined=0;cmd(b1,'allyLeave');A.equal(w.alliances.list[2],undefined);A.ok(valid(w))
A.throws(()=>cmd(w,'allyRequest',{n:2}),/INVALID/)
// Contribuição conta para a aliança certa
w.region.joined=0;cmd(w,'allyCreate',{name:'Segunda Coroa',tag:'SEG'});const id=w.region.clan
w.region.gift=0;w.strategy.donations=0;cmd(w,'give');A.equal(allyPoints(w,id,0),1);A.ok(allyPoints(w,0,0)>=0)
// Rival líder responde pedido; rival convidado decide pelo perfil
w.region.joined=0;cmd(w,'allyLeave');w.region.joined=0
w.alliances.list[0].open=false;cmd(w,'allyRequest',{n:0});botAlliance(w,memberCity(w,w.alliances.list[0].leader),w.alliances.list[0].leader-1);A.equal(w.region.clan,0)
A.ok(w.alliances.list[0].history.length>0&&w.alliances.list[0].history.length<=RULES.alianca.historico)
// Ranking e save antigo sem registro de alianças
const rank=allianceRanking(w,power);A.ok(rank[0].power>=rank.at(-1).power)
const old=JSON.parse(JSON.stringify(pioneerWorld(T0)));delete old.alliances;old.region.points=[7,3]
const m=migrate(old);A.ok(valid(m));A.equal(allyPoints(m,0,0),7);A.equal(allyPoints(m,1,0),3)
// Vários dias de jogo com os rivais decidindo: registro sempre consistente
const s=pioneerWorld(T0);ensureLayout(s);for(let h=1;h<=10*96;h++){simulate(s,T0+h*900000);if(h%96===0)A.ok(valid(s),'dia '+h/96)}
console.log('alianças OK')
