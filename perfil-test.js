// Identidade do governante: validação, desbloqueios, privacidade e migração. Uso: cat core.js perfil-test.js | node
{
const A=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib')
const T0=1800000000000
let seq=0
const cmd=(w,type,payload={})=>decide(w,{commandId:'pf'+(++seq),worldId:'vale-01',expectedVersion:w.v,type,payload},null)
const ok=(w,payload)=>{const r=cmd(w,'perfil',payload);A.equal(r.error,undefined,JSON.stringify(payload)+': '+r.error);A.ok(valid(w));return r}
const erro=(w,payload,e)=>{const antes=JSON.stringify(w);A.equal(cmd(w,'perfil',payload).error,e,JSON.stringify(payload));A.equal(JSON.stringify(w),antes,'recusa não altera a partida')}

// Catálogo
for(const [g,l] of Object.entries(PERFIL)){
  A.equal(new Set(l.map(x=>x.id)).size,l.length,g+' com id repetido')
  for(const x of l)A.ok(/^[a-z]+$/.test(x.id)&&x.nome&&(!x.req||PERFIL_REQ[x.req.tipo]&&x.req.n>0),g+' '+x.id)
}
for(const p of ['f','m'])A.ok(PERFIL.retratos.filter(r=>r.personagem===p).length>=6)
A.equal(new Set(PERFIL.retratos.map(r=>r.arte)).size,PERFIL.retratos.length,'cada retrato é uma arte própria')
A.ok(!PERFIL.retratos.some(r=>r.arte==='portrait_dinis'),'o rosto do conselheiro é só dele')
A.deepEqual(PERFIL.estilos.map(e=>e.nome),['Conquistador','Guardião','Mercador','Diplomata','Estrategista','Explorador','Construtor'])
A.ok(['leao','aguia','lobo','cervo','espada','torre','coroa','arvore'].every(id=>perfilItem('simbolos',id)&&!perfilItem('simbolos',id).req))
for(const [f,d,s,a,b] of BRASOES_RIVAIS){A.ok(perfilItem('formas',f)&&perfilItem('divisoes',d)&&perfilItem('simbolos',s));A.ok(brasaoLeitura({cor1:a,cor2:b}).boa,'contraste do rival '+[f,s,a,b])}
A.equal(new Set(BRASOES_RIVAIS.map(String)).size,12)
A.ok(brasaoLeitura(BRASAO_PADRAO).boa)

// Nomes
const caso={'':'vazio','  ':'vazio',Jo:'curto','Nome muito comprido demais':'longo','<b>oi</b>':'caracteres','9Rei':'caracteres','Ana--Lia':'caracteres','Rei1234':'numeros',Aaaaana:'repetido',Admin:'reservado','Sir Aldric':'reservado','Adm1n':'reservado','Merda':'improprio','M3rda':'improprio'}
for(const [n,m] of Object.entries(caso))A.equal(nomeRecusado(n,'nome'),m,n)
for(const n of ['Isaura','João da Serra',"D'Ávila",'Ana-Lia','Zé 2','Ítalo','Cássia Bastos'])A.equal(nomeRecusado(n,'nome'),null,n)
A.ok(Object.values(caso).every(m=>NOME_MOTIVO[m]))
A.equal(nomeLimpo('  Ana   Lia '),'Ana Lia')

// Idade: só a faixa sai da função
const hoje={dia:25,mes:12,ano:2026}
A.deepEqual(idadeFaixa('','','',hoje),{faixa:'nd'})
for(const d of [[31,2,2000],[29,2,2001],[0,5,1990],[12,13,1990],[1,1,1800],['x',1,1990],[1.5,1,1990],[1,1,'']])A.equal(idadeFaixa(...d,hoje).erro,'invalida',String(d))
A.equal(idadeFaixa(26,12,2026,hoje).erro,'futura')
A.deepEqual(idadeFaixa(29,2,2000,hoje),{faixa:'adulto'})
A.deepEqual([idadeFaixa(26,12,2013,hoje),idadeFaixa(25,12,2013,hoje),idadeFaixa(26,12,2008,hoje),idadeFaixa(25,12,2008,hoje)].map(x=>x.faixa),['menor13','13a17','13a17','adulto'])

// Registro
const w=pioneerWorld(T0)
A.equal(w.perfil.registrado,false)
const base={op:'registrar',nome:'Isaura',reino:'Pedra Alta',personagem:'f',retrato:'nara',faixa:'13a17'}
erro(w,{...base,nome:'x'},'NAME');erro(w,{...base,reino:'<i>'},'NAME');erro(w,{...base,retrato:'dinis'},'INVALID');erro(w,{...base,faixa:'2001-02-03'},'INVALID');erro(w,{...base,nascimento:'2001-02-03'},'INVALID');erro(w,{...base,personagem:'x'},'INVALID');erro(w,{...base,moldura:'imperial'},'LOCKED_ITEM')
ok(w,base)
A.deepEqual([w.perfil.nome,w.cityName,w.perfil.tratamento,w.perfil.registrado,w.perfil.estilo],['Isaura','Pedra Alta','f',true,''])
erro(w,base,'REQUIREMENT')
A.equal(tratar(w,'{Bem-vindo|Bem-vinda}, {nome} de {reino}'),'Bem-vinda, Isaura de Pedra Alta')
// 0.65: o tratamento segue o personagem, inclusive nas mudanças posteriores; não existe mais como escolha à parte
erro(w,{op:'editar',tratamento:'m'},'INVALID');ok(w,{op:'editar',personagem:'m'});A.equal(tratar(w,'{meu senhor|minha senhora}'),'meu senhor');ok(w,{op:'editar',personagem:'f'});A.equal(tratar(w,'{meu senhor|minha senhora}'),'minha senhora')
// Perfil antigo com tratamento diferente do personagem: preservado até a identidade ser salva outra vez
{const x=structuredClone(w);x.perfil.tratamento='m';A.ok(valid(x));ok(x,{op:'editar',estilo:PERFIL.estilos[0].id});A.equal(x.perfil.tratamento,'m');ok(x,{op:'editar',personagem:'f',nome:'Isaura'});A.equal(x.perfil.tratamento,'f')}
A.equal(tratar(pioneerWorld(T0),'{senhor|senhora|soberania}'),'soberania')

// Todos os estilos, retratos e brasões livres; nada muda na economia ou no combate
const numeros=x=>JSON.stringify([x.r,x.army,x.levels,[0,1,2,3].map(k=>rate(x,k)),power(x),marchSize(x),plan(x,1),x.boost,x.inventory])
const n0=numeros(w)
for(const e of PERFIL.estilos){ok(w,{op:'editar',estilo:e.id});A.ok(jornadaView(w).find(c=>c.id==='opcionais').itens.some(i=>i.detalhe.includes(e.nome)))}
for(const r of PERFIL.retratos)ok(w,{op:'editar',retrato:r.id})
for(const s of PERFIL.simbolos.filter(x=>!x.req))ok(w,{op:'editar',brasao:{simbolo:s.id}})
for(const [k,g] of Object.entries({forma:'formas',divisao:'divisoes',estandarte:'estandartes'}))for(const x of PERFIL[g])ok(w,{op:'editar',brasao:{[k]:x.id}})
A.equal(numeros(w),n0,'aparência não altera números')
erro(w,{op:'editar',brasao:{cor1:'ouro',cor2:'ouro'}},'CONTRAST');erro(w,{op:'editar',brasao:{cor1:'sable',cor2:'vinho'}},'CONTRAST');erro(w,{op:'editar',brasao:{simbolo:'dragao'}},'INVALID');erro(w,{op:'editar',brasao:{brilho:1}},'INVALID')
erro(w,{op:'editar',brasao:{simbolo:'sol'}},'LOCKED_ITEM');erro(w,{op:'editar',titulo:'conde'},'LOCKED_ITEM');erro(w,{op:'editar',destaques:['capital']},'LOCKED_ITEM');erro(w,{op:'editar'},'INVALID');erro(w,{op:'editar',poder:9},'INVALID');erro(w,{op:'x'},'INVALID')
A.throws(()=>act(w.bots[0],'perfil',{op:'editar',nome:'Outra'},w),/FORBIDDEN/)

// Desbloqueio por progresso real e por concessão
const c=structuredClone(w);c.levels[0]=10;c.won=true;c.trained=100;ok(c,{op:'editar',titulo:'conde',moldura:'louros',brasao:{ornamento:'coroa'},destaques:['fundacao','burgo','vitoria']})
A.equal(perfilTitulo(c),'Condessa do vale');erro(c,{op:'editar',destaques:['fundacao','burgo','vitoria','hoste']},'INVALID')
perfilConceder(c,'simbolos','sol');perfilConceder(c,'simbolos','sol');A.equal(c.perfil.desbloqueios.length,1);ok(c,{op:'editar',brasao:{simbolo:'sol'}})
ok(c,{op:'padrao',grupo:'brasao'});A.deepEqual(c.perfil.brasao,BRASAO_PADRAO);A.equal(c.perfil.titulo,'conde')
ok(c,{op:'padrao',grupo:'aparencia'});A.deepEqual([c.perfil.titulo,c.perfil.moldura,c.perfil.nome],['nenhum','ferro','Isaura'],'restaurar não apaga o nome')

// Descrição pública: só com idade informada; faixa e registro nunca aparecem
ok(w,{op:'editar',descricao:'Guardo a ponte do norte.'});erro(w,{op:'editar',descricao:'fale comigo em www.x.com'},'NAME');erro(w,{op:'editar',descricao:'x'.repeat(91)},'NAME')
A.equal(perfilPublico(w,w).descricao,'Guardo a ponte do norte.')
ok(w,{op:'editar',faixa:'menor13'});A.equal(w.perfil.descricao,'');erro(w,{op:'editar',descricao:'oi'},'SOCIAL')
for(const b of governors(w)){const p=perfilPublico(w,b);A.ok(p.nome&&p.reino&&p.brasao);A.ok(!/faixa|menor13|13a17|adulto|privado|desbloqueios|nascimento/.test(JSON.stringify(p)))}
A.ok(!perfilPublico(w,w.bots[0]).humano,'reino do jogo não se passa por pessoa')
A.equal(new Set(governors(w).map(b=>perfilPublico(w,b).nome)).size,13)
A.ok(!JSON.stringify(cmd(w,'perfil',{op:'editar',estilo:''})).includes('nascimento'))

// Persistência: entidades e volta, migração do save anterior e reparo
A.deepEqual(fromEntities(toEntities(w)).perfil,w.perfil)
const bruto=JSON.parse(zlib.gunzipSync(fs.readFileSync('ferramentas/fixtures/save-061.json.gz')).toString())
A.equal(bruto.perfil,undefined);const m=migrate(structuredClone(bruto));A.ok(valid(m))
A.deepEqual(m.perfil,perfilNew());A.deepEqual([m.levels,m.r,m.army,m.trained,m.reward],[bruto.levels,bruto.r,bruto.army,bruto.trained,bruto.reward])
A.equal(perfilNome(m),'Governante');A.equal(reinoNome(m),'Valedouro');A.equal(storyView(m).tutorial,'pulado','quem já joga não passa pelo registro')
ok(m,{op:'editar',nome:'Tomé'});A.ok(m.perfil.registrado&&!m.perfil.convite)
for(const p of [null,{},{versao:9},{...w.perfil,brasao:{...w.perfil.brasao,cor1:'rosa'}},{...w.perfil,nome:5}]){
  const s=structuredClone(w);s.perfil=p;A.equal(valid(s),false);const f=repairSave(s);A.ok(f&&valid(f.world),JSON.stringify(p));A.ok(f.notes.includes('perfil'))
}
{const s=structuredClone(w);s.perfil.brasao.cor1='rosa';A.equal(repairSave(s).world.perfil.nome,'Isaura','defeito num campo não apaga os outros')}

// Jornada: receber tudo paga cada prêmio uma vez, igual a receber um por um
{
  const a=pioneerWorld(T0);Object.assign(a,{levels:a.levels.map((l,i)=>[1,2,5,12,16].includes(i)?1:i===0?2:l),taken:true,trained:30});storySync(a)
  const b=structuredClone(a),n=storyMissoes(a);A.ok(n>=6)
  const previsto=jornadaView(a).find(c=>c.id==='desenvolvimento').itens.find(i=>i.id==='campanha'),antes=a.r.slice()
  A.equal(cmd(a,'reward',{todas:true}).error,undefined);for(let k=0;k<n;k++)A.equal(cmd(b,'reward').error,undefined)
  A.deepEqual([a.r,a.boost,a.inventory,a.reward,a.lordXP,a.vip],[b.r,b.boost,b.inventory,b.reward,b.lordXP,b.vip])
  A.deepEqual(a.r.map((v,k)=>v-antes[k]),previsto.recursos,'a tela promete o que é pago');for(const [id,q] of Object.entries(previsto.itens))A.ok(itemCount(a,id)>=q,id)
  A.equal(cmd(a,'reward',{todas:true}).error,'EMPTY');A.equal(cmd(a,'reward').error,'EMPTY')
  for(const c of jornadaView(a))for(const i of c.itens)A.ok(i.titulo&&i.detalhe&&(i.ir||i.pronta)&&i.atual<=i.alvo,JSON.stringify(i))
  A.ok(proximoCastelo(a).libera.length>=0&&proximoCastelo(a).nivel===3)
}

// Proteção: a tela diz a verdade e o ataque pede confirmação
{
  const s=pioneerWorld(T0),p=protecaoView(s);A.ok(p.ativa&&p.iniciante&&p.escudo===3*day)
  A.deepEqual(protecaoPerdas(s),['Escudo da Paz','Proteção de iniciante, por 24 horas'])
  const alvo=s.bots[0];alvo.levels[0]=9;alvo.region.shield=alvo.region.peace=0;s.army=[20,0,0,0]
  const saque={p:alvo.base,a:[10,0,0,0],action:'raid'}
  A.equal(cmd(s,'march',saque).error,'SHIELD');s.region.shield=0;A.equal(cmd(s,'march',saque).error,'SHIELD','iniciante sem escudo também confirma')
  A.equal(cmd(s,'march',{...saque,confirm:true}).error,undefined)
  const d=protecaoView(s);A.equal(d.ativa,false);A.equal(d.volta,s.t+PVP.agressaoMs);A.equal(d.foraDosMuros,10);A.deepEqual(protecaoPerdas(s),[])
}
// Central de ajuda completa e com os números das regras
for(const id of ['recursos','construcoes','aceleracao','tropas','marchas','pesquisa','protecao','aliancas','inventario','missoes','identidade'])A.ok(ajudaTema(id).texto().every(t=>t.length>10&&!/undefined|NaN/.test(t)),id)
A.ok(ajudaTema('protecao').texto().join(' ').includes('castelo '+RULES.protecao.casteloMinimo))
console.log('ok perfil')
}
