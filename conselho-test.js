const garantir=require('node:assert/strict')
const mundoTeste=pioneerWorld(Date.UTC(2027,0,1))
function ensaioConselho(w){
  const b=w.bots[0],r=w.bots[1],cmd=(x,t,d)=>act(x,t,d,w)
  for(const x of [w,b,r]){
    x.r=[50000,50000,50000,50000];x.region.joined=0
    if(x.region.clan>=0)exitAlliance(w,memberIndex(w,x),'saiu')
    x.region.joined=0
    x.levels[0]=10;x.levels[14]=1;delete x.layout;delete x.cityLayoutRevision;ensureLayout(x)
  }
  const dados={name:'Casa do Vale',tag:'VA',cor:1,lema:'Avante!',idioma:0,acesso:2,emblema:1}
  w.levels[0]=7
  garantir.throws(()=>cmd(w,'allyCreate',dados),/REQUIREMENT/)
  w.levels[0]=10
  cmd(w,'allyCreate',dados)
  const cla=w.region.clan,a=allianceOf(w,cla),ord=(op,d={},x=w)=>cmd(x,'allyCouncil',{op,cla,...d})
  garantir.throws(()=>cmd(b,'allyRequest',{n:cla}))
  cmd(w,'allyInvite',{i:1});cmd(b,'allyAnswer',{n:cla,accept:1})
  garantir.throws(()=>ord('estudo',{i:0},b),/FORBIDDEN/)
  cmd(w,'allyRole',{i:1});ord('direito',{i:4,permitir:false})
  garantir.throws(()=>ord('estudo',{i:0},b),/FORBIDDEN/)
  const saldo=w.r[0],ordem={commandId:'abc',worldId:'vale-01',expectedVersion:w.v,type:'allyCouncil',payload:{cla,op:'doar',n:3}}
  const recibo=decide(w,ordem,null)
  garantir.ok(!recibo.error,recibo.error);garantir.equal(decide(w,ordem,recibo),recibo)
  garantir.equal(w.r[0],saldo-3*donationCost(w)[0])
  garantir.throws(()=>ord('doar',{n:1}))
  garantir.throws(()=>ord('chat',{prova:true}))
  ord('estudo',{i:0});garantir.throws(()=>ord('estudo',{i:3}))
  const atual=()=>allianceOf(w,cla)
  const recarga=JSON.parse(JSON.stringify(w))
  garantir.equal(nivelCasa(allianceOf(recarga,cla),0,w.t+900000),1)
  garantir.equal(nivelCasa(atual(),0,w.t),0)
  const pontos=[]
  for(let x=-4;x<=4;x++)for(let y=-4;y<=4;y++){
    const p=[w.base[0]+x,w.base[1]+y]
    if(!planoTorre(w,atual(),p))pontos.push(p)
  }
  const p=pontos[0];garantir.ok(p)
  ord('obra',{p});garantir.throws(()=>ord('obra',{p}))
  garantir.equal(defesaCasa(w),0);ord('erguer',{p});garantir.throws(()=>ord('erguer',{p}))
  garantir.ok(valid(w))
  const restaurado=migrate(fromEntities(JSON.parse(JSON.stringify(toEntities(w)))))
  garantir.ok(valid(restaurado));garantir.deepEqual(restaurado.alliances,w.alliances)
  garantir.equal(defesaCasa(restaurado,w.t+1800000),.05)
  garantir.equal(defesaCasa(restaurado,w.t+1800000,false),0)
  const inicio=atual().estudo.inicio
  ord('apoiar',{inicio});garantir.throws(()=>ord('apoiar',{inicio}))
  garantir.equal(atual().estudo.fim,inicio+840000)
  const avanca=ms=>{for(const b of governors(w))b.t+=ms}
  avanca(1800000)
  garantir.equal(defesaCasa(w),.05)
  garantir.equal(modifierTime(w,'tech',1000),980)
  const aliado=w.bots[0],rival=w.bots[1]
  garantir.throws(()=>cmd(rival,'allyCreate',dados),/NAME_TAKEN/)
  garantir.throws(()=>cmd(rival,'allyCreate',{...dados,name:'Casa do Lago'}),/NAME_TAKEN/)
  garantir.throws(()=>cmd(rival,'allyCreate',{...dados,name:'<script>',tag:'LA'}),/INVALID/)
  garantir.throws(()=>cmd(rival,'allyCreate',{...dados,name:'Casa do Lago',tag:'la'}),/INVALID/)
  cmd(rival,'allyCreate',{...dados,name:'Casa do Lago',tag:'LA'})
  const outro=rival.region.clan
  garantir.throws(()=>ord('editar',{...dados,tag:'LA'}),/NAME_TAKEN/)
  ord('editar',{...dados,name:'Casa de Jade',tag:'JA',cor:2})
  garantir.equal(corDaCasa(atual()),'#89e6be')
  garantir.throws(()=>ord('editar',dados))
  ord('cor',{usar:true})
  garantir.equal(w.region.tinta,true)
  garantir.throws(()=>ord('direito',{i:6,permitir:true},aliado))
  garantir.throws(()=>ord('direito',{i:'__proto__',permitir:true}))
  garantir.throws(()=>ord('estudo',{i:'1'}))
  garantir.throws(()=>cmd(rival,'allyCouncil',{op:'obra',cla:outro,p}))
  ord('meta',{i:0});garantir.throws(()=>ord('meta',{i:0}))
  const antiga=aliado.jobs,aj={kind:'tech',id:99,end:w.t+300000}
  aliado.jobs=[aj]
  const ajudar=()=>cmd(w,'allyAid',{cla,op:'ajudar',i:1,fila:99})
  let creditos=w.strategy.merit
  ajudar();garantir.equal(aj.end,w.t+240000);garantir.throws(ajudar)
  garantir.equal(w.strategy.merit,creditos+2)
  aliado.jobs=antiga
  ord('doar',{n:3});avanca(900000);garantir.throws(()=>ord('doar',{n:1}))
  garantir.throws(()=>ord('meta',{i:1}))
  rival.army=[100,0,0,0];rival.base=[p[0]+5,p[1]];rival.region.shield=rival.region.peace=0
  const ataque=()=>cmd(rival,'allyCouncil',{op:'cercar',cla:outro,p,alvo:cla})
  garantir.throws(ataque)
  cmd(rival,'allyDiplomacy',{n:cla,stance:2})
  ord('vigiar',{p},aliado);garantir.throws(()=>ord('vigiar',{p}))
  ataque();garantir.equal(atual().torres[0].vida,3);avanca(3600000)
  ataque();garantir.equal(atual().torres[0].vida,2);garantir.throws(ataque)
  ord('reparar',{p});garantir.equal(atual().torres[0].vida,3)
  cmd(w,'allyDiplomacy',{n:outro,stance:1})
  cmd(rival,'allyDiplomacy',{n:cla,stance:1})
  avanca(3600000);garantir.throws(ataque)
  cmd(rival,'allyDiplomacy',{n:cla,stance:2})
  for(let i=0;i<3;i++){ataque();avanca(3600000)}
  garantir.equal(defesaCasa(w),0);garantir.ok(!torreEm(w,p))
  ord('obra',{p});garantir.equal(atual().torres.length,1)
  avanca(86400000)
  ord('doar',{n:3});avanca(900000);ord('doar',{n:1})
  ord('meta',{i:1});garantir.throws(()=>ord('meta',{i:1}))
  cmd(w,'allyTransfer',{i:1})
  garantir.equal(atual().leader,1);garantir.throws(()=>cmd(w,'allyKick',{i:1}))
  const antes=w.strategy.merit
  cmd(aliado,'allyKick',{i:0})
  garantir.equal(w.region.clan,-1);garantir.equal(w.strategy.merit,antes)
  garantir.equal(w.region.conselho,undefined);garantir.equal(w.region.tinta,true)
  console.log('Conselho · identidade, economia, persistência, ajuda, metas, diplomacia, cerco e sucessão OK')
}
ensaioConselho(mundoTeste)
