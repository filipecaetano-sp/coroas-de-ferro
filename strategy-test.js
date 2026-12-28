const A=require('node:assert/strict')
let w=newWorld(100000), seq=0
const run=(type,payload={})=>decide(w,{worldId:'vale-01',expectedVersion:w.v,commandId:'strategy-'+(++seq),type,payload},null)
const success=(type,payload={})=>{const r=run(type,payload);A.equal(r.error,undefined,type+': '+r.error);return r}
const fail=(type,payload,error)=>{let snapshot=structuredClone(w);A.equal(run(type,payload).error,error);A.deepEqual(w,snapshot)}
A.equal(activeFormation([35,65,0,0],1),1)
A.equal(activeFormation([34,66,0,0],1),0)
A.equal(activeFormation([50,25,25,0],2),2)
A.equal(activeFormation([85,0,0,15],3),3)
const normal=fight([60,40,0,0],[70,20,0,0]),shield=fight([60,40,0,0],[70,20,0,0],0,0,0,1)
A.ok(sum(shield.left)>=sum(normal.left));A.equal(shield.formation,1)
A.equal(fight([0,30,0,0],[30,0,0,0],0,0,0,1).formation,0)
success('formation',{i:1});A.equal(w.strategy.formation,1)
success('formation',{i:4});A.equal(w.strategy.formation,4)
fail('formation',{i:5},'INVALID')
fail('allianceBuy',{i:0,n:1},'STORE_LIMIT')
success('join',{i:0})
w.region.points[0]=20
success('give');A.equal(w.strategy.merit,12);A.equal(w.region.points[0],20)
fail('give',{},'REQUIREMENT')
success('allianceBuy',{i:0,n:1});A.equal(w.strategy.merit,0);A.equal(itemCount(w,'supplies'),1)
fail('allianceBuy',{i:0,n:1},'STORE_LIMIT')
w.strategy.merit=500
success('allianceBuy',{i:0,n:3})
fail('allianceBuy',{i:0,n:1},'STORE_LIMIT')
fail('allianceBuy',{i:10,n:1},'STORE_LIMIT')
w.strategy.donations=6;w.region.gift=0
fail('give',{},'REQUIREMENT')
advance(w,day+100000);A.equal(w.strategy.donations,0);A.ok(w.strategy.bought.every(x=>x===0))
w=newWorld(100000)
w.levels[0]=10;w.levels[3]=10;w.levels[2]=10;w.army=[200,100,60,40];w.region.clan=0
let p
for(let x=home[0]-5;x<=home[0]+5&&!p;x++)for(let y=home[1]-5;y<=home[1]+5;y++)if(tile([x,y]).k===4&&!same([x,y],first)){p=[x,y];break}
A.ok(p);A.equal(challengeMax(w,p),10)
const a=[200,100,60,40]
fail('march',{a,p,action:'attack',challenge:11},'INVALID')
fail('march',{a,p:first,action:'attack',challenge:5},'INVALID')
fail('march',{a,p,action:'scout'},'REQUIREMENT')
success('march',{p,a,action:'attack',challenge:10,formation:1})
const j=w.jobs[0];A.equal(j.challenge,10)
simulate(w,j.end);A.equal(w.jobs[0].kind,'back')
A.equal(w.jobs[0].battle.win,true)
A.deepEqual(w.jobs[0].guard,challengeGuard(p,10));A.ok(w.used[p]>w.t)
const earned=w.jobs[0].loot.slice(), before=w.strategy.merit
simulate(w,w.jobs[0].end)
A.equal(w.strategy.victories,1);A.equal(w.strategy.best,10);A.equal(w.strategy.campaignRewards,1);A.ok(w.strategy.merit>before);A.ok(itemCount(w,'military')>0);A.ok(sum(earned)>0);A.ok(valid(w))
let old=structuredClone(w);for(const b of governors(old))delete b.strategy
A.ok(valid(migrate(old)));A.equal(old.strategy.merit,0)
w.strategy.campaignRewards=8;const xp=w.lordXP,merit=w.strategy.merit;challengeReward(w,{challenge:40,battle:{win:true}});A.equal(w.lordXP,xp);A.equal(w.strategy.merit,merit)
w.strategy.bought[0]=999;A.equal(valid(w),false)
console.log('Formações, créditos, loja diária, requisitos, desafios nível 10, desbloqueio, saque, recompensa limitada e migração OK')
w=newWorld(100000);w.levels[0]=5;w.army=[100,0,0,0]
let site
for(let x=home[0]-3;x<=home[0]+3&&!site;x++)for(let y=home[1]-3;y<=home[1]+3;y++)if(tile([x,y]).k===0){site=[x,y];break}
success('march',{a:[100,0,0,0],p:site,action:'gather'})
simulate(w,w.jobs[0].end);A.equal(w.jobs[0].kind,'hold');A.equal(w.jobs[0].action,'gather')
const full=w.jobs[0].loot[0],harvest=w.jobs[0]
simulate(w,harvest.start+Math.floor((harvest.end-harvest.start)/2))
const partial=gatheredSoFar(w.jobs[0],w.t)[0];A.ok(partial>0&&partial<full)
success('recall',{i:w.jobs[0].id});A.equal(w.jobs[0].kind,'back');A.equal(w.jobs[0].loot[0],partial)
simulate(w,w.jobs[0].end);A.equal(w.army[0],100);A.equal(w.r[0],1500+partial);A.ok(valid(w))
console.log('Coleta em fases, retirada parcial e conservação do exército OK')
