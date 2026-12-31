// Moeda Real e Loja Real: livro-razão, compras, limites, pacotes, estornos, presentes, migração e abuso. Uso: cat core.js loja-test.js | node
{
const A=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib')
const T0=1800000000000,mes=30*day
let seq=0
const cmd=(w,type,payload={},id)=>decide(w,{commandId:id||'lj'+(++seq),worldId:'vale-01',expectedVersion:w.v,type,payload},null)
const loja=(w,p)=>{const r=cmd(w,'loja',p);A.equal(r.error,undefined,JSON.stringify(p)+': '+r.error);A.ok(valid(w));return r}
const erro=(w,p,e)=>{const antes=JSON.stringify(w);A.equal(cmd(w,'loja',p).error,e,JSON.stringify(p));A.equal(JSON.stringify(w),antes,'recusa não altera a partida')}
const novo=(castelo=12,moedas=0)=>{const w=pioneerWorld(T0);w.levels[0]=castelo;fichaPessoal(w);if(moedas){carteiraAmbiente(w,'ensaio');carteiraLanca(w,{q:moedas,tipo:'ajuste',origem:'teste',destino:'carteira'})}A.ok(valid(w));return w}
{
  const cofres=LOJA_PRODUTOS.filter(p=>p.cofre)
  A.equal(cofres.length,3)
  A.equal(new Set(cofres.map(p=>lojaPreco(novo(),p).preco)).size,3)
  // Todas as posições do ciclo de 30 dias em relação à segunda-feira.
  const alvo=cofres[2],amostra=novo(12,1000)
  for(let i=0;i<210;i++){
    const t=T0+i*day,fimMes=(Math.floor(t/mes)+1)*mes
    const fimSemana=(Math.floor(t/day)+7-(Math.floor(t/day)+3)%7)*day
    A.equal(lojaFimMes(t),fimMes)
    A.equal(lojaFimSemana(t),fimSemana)
    for(const cotas of [['semana'],['mes'],['semana','mes']]){
      amostra.t=t
      amostra.carteira.limites={}
      for(const tipo of cotas)lojaGastaLimite(amostra,'c:aceleracao',tipo,LOJA.cotas.aceleracao[tipo])
      const esperado=Math.max(...cotas.map(tipo=>tipo==='mes'?fimMes:fimSemana))
      A.equal(lojaCabe(amostra,alvo).renova,esperado)
      amostra.t=esperado-1
      A.equal(lojaCabe(amostra,alvo).code,'SHOP_LIMIT')
      amostra.t=esperado
      A.equal(lojaCabe(amostra,alvo).max,1)
    }
  }
  for(const p of cofres){
    const w=novo(12,1000),preco=lojaPreco(w,p).preco,pedido={op:'comprar',produto:p.id,n:1,preco}
    const antes=Object.keys(p.itens).map(id=>itemCount(w,id))
    erro(w,{...pedido,preco:1},'PRICE')
    loja(w,pedido)
    A.equal(w.carteira.saldo,1000-preco)
    Object.entries(p.itens).forEach(([id,n],i)=>A.equal(itemCount(w,id),antes[i]+n))
    erro(w,pedido,'SHOP_LIMIT')
    A.equal(lojaUso(w,'c:aceleracao','mes'),lojaHoras(p.itens))
    w.t+=mes
    A.equal(lojaCabe(w,p).max,1)
  }
}
for(const [id,cota,n] of [['of_obra','suprimento',4],['of_campanha','vigor',100],['of_mudanca','protecao',8]]){
  const w=novo(15,5000),p=LOJA_POR_ID[id],pedido={op:'comprar',produto:id,n:1,preco:lojaPreco(w,p).preco}
  const teto=LOJA.cotas[cota].semana
  A.equal(lojaCotas(p)[cota],n,id)
  lojaGastaLimite(w,'c:'+cota,'semana',teto-n+1)
  erro(w,pedido,'SHOP_LIMIT')
  const outro=novo(15,5000)
  lojaGastaLimite(outro,'c:'+cota,'semana',teto-n)
  loja(outro,pedido)
  A.equal(lojaUso(outro,'c:'+cota,'semana'),teto)
  const avulso=LOJA_PRODUTOS.find(x=>x.cota===cota)
  erro(outro,{op:'comprar',produto:avulso.id,n:1,preco:avulso.preco},'SHOP_LIMIT')
}
const soma=w=>w.carteira.fechado+w.carteira.livro.reduce((n,l)=>n+l.q,0)

// 1. Catálogo: categorias, preços, artes, faixas de raridade e economia dos pacotes
A.equal(LOJA_CATEGORIAS.length,12);A.equal(LOJA.pacotes.length,6)
A.deepEqual(LOJA.pacotes.map(p=>[p.id,p.centavos,p.moedas]),[['madeira',260,100],['ferro',790,320],['bronze',1490,650],['prata',2990,1400],['ouro',5990,3000],['diamante',11990,6400]])
{
  const porReal=LOJA.pacotes.map(p=>(p.moedas+lojaSoma(p.itens))/(p.centavos/100));for(let i=1;i<6;i++)A.ok(porReal[i]>porReal[i-1],'pacote maior rende mais por real')
  A.equal(new Set(LOJA.pacotes.map(p=>p.arte)).size,6)
  for(const p of LOJA.pacotes)for(const id in p.itens)A.ok(itemsById[id]&&LOJA_VALOR[id]>0,p.id+' '+id)
}
A.equal(new Set(LOJA_PRODUTOS.map(p=>p.id)).size,LOJA_PRODUTOS.length)
const faixa={comum:[30,80],rara:[100,200],epica:[250,500],lendaria:[600,1200],imperial:[1500,3000]}
const vendidas=LOJA_COSMETICOS.filter(c=>c.grupo==='molduras')
A.ok(vendidas.length>=40,'molduras comerciais: '+vendidas.length)
A.deepEqual(Object.fromEntries(Object.keys(faixa).map(r=>[r,vendidas.filter(c=>c.raridade===r).length])),{comum:12,rara:10,epica:8,lendaria:6,imperial:4})
for(const c of LOJA_COSMETICOS){if(c.preco)A.ok(c.preco>=faixa[c.raridade][0]&&c.preco<=faixa[c.raridade][1],c.grupo+' '+c.id+' '+c.preco);else A.ok(LOJA.pacotes.some(p=>[p.cosmetico,p.extra].some(x=>x&&x[0]===c.grupo&&x[1]===c.id)),c.id+' sem origem');A.ok(perfilItem(c.grupo,c.id),c.grupo+':'+c.id)}
A.ok(PERFIL.molduras.filter(m=>m.merito).length>=10);for(const m of PERFIL.molduras.filter(m=>m.merito))A.ok(!LOJA_POR_ID['molduras:'+m.id]&&!LOJA.pacotes.some(p=>[p.cosmetico,p.extra].some(x=>x&&x[1]===m.id)),'mérito não se compra')
// Nada vende tropa, força de combate, nível, pontos VIP ou moeda por moeda
for(const p of LOJA_PRODUTOS)for(const id in p.itens||{}){const d=itemsById[id];A.ok(!['recruit','xp','gear','material','trofeu','resource'].includes(d.kind),'poder à venda: '+id)}

// 2. Compra simples: cobra o preço do catálogo, entrega, registra, e o reenvio não repete
{
  const w=novo(12,1000),p=LOJA_POR_ID['item:build3600'],antes=itemCount(w,'build3600')
  const c={commandId:'unico',worldId:'vale-01',expectedVersion:w.v,type:'loja',payload:{op:'comprar',produto:p.id,n:2,preco:p.preco*2}}
  const r=decide(w,c,null);A.equal(r.error,undefined);A.equal(w.carteira.saldo,1000-p.preco*2);A.equal(itemCount(w,'build3600'),antes+2)
  const foto=JSON.stringify(w);decide(w,c,r);A.equal(JSON.stringify(w),foto,'reenvio não cobra de novo')
  const l=w.carteira.livro.at(-1);A.deepEqual([l.tipo,l.origem,l.destino,l.q,l.saldo],['gasto','carteira','loja:item:build3600 x2',-p.preco*2,w.carteira.saldo]);A.match(l.id,/^MR-[0-9A-Z]+-\d{5}$/)
  A.equal(w.carteira.hist[0].produto,p.id);A.equal(w.carteira.hist[0].ref,l.id)
  erro(w,{op:'comprar',produto:p.id,n:1,preco:1},'PRICE');erro(w,{op:'comprar',produto:p.id,n:1},'PRICE');erro(w,{op:'comprar',produto:p.id,n:-1,preco:-p.preco},'INVALID');erro(w,{op:'comprar',produto:p.id,n:1.5,preco:p.preco*1.5},'INVALID')
  erro(w,{op:'comprar',produto:'__proto__',n:1,preco:0},'INVALID');erro(w,{op:'comprar',produto:'pacote:madeira',n:1,preco:0},'INVALID');erro(w,{op:'entregar',pacote:'madeira',pedido:'x'.repeat(10)},'INVALID');erro(w,{op:'comprar',produto:p.id,n:9e15,preco:9e15*p.preco},'SHOP_LIMIT')
}
// 3. Saldo insuficiente, cosmético repetido, exigência e cotas
{
  const w=novo(12,60),m=LOJA_POR_ID['molduras:carvalho'];loja(w,{op:'comprar',produto:m.id,n:1,preco:m.preco});A.ok(perfilTemItem(w,m))
  erro(w,{op:'comprar',produto:m.id,n:1,preco:m.preco},'OWNED');const cara=LOJA_POR_ID['molduras:coroareal'];erro(w,{op:'comprar',produto:cara.id,n:1,preco:cara.preco},'NO_COINS')
  const r=cmd(w,'perfil',{op:'editar',moldura:'carvalho'});A.equal(r.error,undefined);A.equal(cmd(w,'perfil',{op:'editar',moldura:'coroareal'}).error,'LOCKED_ITEM')
}
function perfilTemItem(w,p){return lojaTem(w,p.cosmeticos[0])}
{
  // A cota de aceleração vale para avulsos e ofertas juntos, por semana e por mês
  const w=novo(20,1e6);let horas=0,compras=0
  for(let sem=0;sem<9;sem++){
    for(const id of ['item:speed28800','item:speed3600','item:build3600','item:research3600','item:train3600','item:heal3600','of_obra','of_estudo'])for(;;){const p=LOJA_POR_ID[id];if(!p)break;const c=lojaCabe(w,p);if(!c.max)break;const n=c.max;loja(w,{op:'comprar',produto:id,n,preco:lojaPreco(w,p).preco*n});horas+=(lojaHoras(p.itens)||0)*n;compras++}
    A.ok(lojaUso(w,'c:aceleracao','semana')<=LOJA.cotas.aceleracao.semana);A.ok(lojaUso(w,'c:aceleracao','mes')<=LOJA.cotas.aceleracao.mes)
    simulate(w,w.t+7*day);w.inventory={}
  }
  A.ok(compras>5&&horas<=LOJA.cotas.aceleracao.mes*3+1e-9,'horas compradas em nove semanas: '+horas)
}
{
  // Relógio para trás não renova limite
  const w=novo(20,1e6),p=LOJA_POR_ID['item:vigor50'];while(lojaCabe(w,p).max)loja(w,{op:'comprar',produto:p.id,n:1,preco:p.preco});const x=structuredClone(w);x.t-=14*day;A.equal(lojaCabe(x,p).max,0,'voltar o relógio não abre a cota')
}
// 4. Ofertas: desconto sobre a soma dos avulsos, sem preço inflado
for(const o of LOJA.ofertas){const w=novo(20,1e5),v=lojaPreco(w,LOJA_POR_ID[o.id]),real=lojaSoma(o.itens||{})+(o.cosmeticos||[]).reduce((n,[g,id])=>n+lojaCosmetico(g,id).preco,0);A.equal(v.cheio,real);A.equal(v.preco,Math.round(real*(100-o.desconto)/100));A.ok(v.preco<v.cheio)}
{
  const w=novo(20,1e5),o=LOJA_POR_ID.of_cavaleiro,cheio=lojaPreco(w,o).preco,[g,id]=o.cosmeticos[0],p=LOJA_POR_ID[g+':'+id];loja(w,{op:'comprar',produto:p.id,n:1,preco:p.preco});A.ok(lojaPreco(w,o).preco<cheio,'conjunto cobra só o que falta')
}
// 5. Pacotes: só por entrega do servidor; idempotente; ambiente isolado; limite; idade; estorno
{
  const w=novo(15);A.throws(()=>lojaEntregaPacote(w,{pedido:'pedido-0001',pacote:'ouro',ambiente:'ensaio'}),/WALLET_ENV/)
  carteiraAmbiente(w,'ensaio');A.throws(()=>lojaEntregaPacote(w,{pedido:'pedido-0001',pacote:'ouro',ambiente:'producao'}),/WALLET_ENV/)
  const p=lojaPacote('ouro'),inv=structuredClone(w.inventory)
  A.equal(lojaEntregaPacote(w,{pedido:'pedido-0001',pacote:'ouro',ambiente:'ensaio'}),true);A.equal(w.carteira.saldo,p.moedas);for(const [id,q] of Object.entries(p.itens))A.equal(itemCount(w,id),(inv[id]||0)+q)
  A.equal(lojaEntregaPacote(w,{pedido:'pedido-0001',pacote:'ouro',ambiente:'ensaio'}),false,'segunda entrega do mesmo pedido');A.equal(w.carteira.saldo,p.moedas);A.ok(valid(w))
  A.equal(lojaPacoteCabe(w,p).code,'SHOP_LIMIT');simulate(w,w.t+mes);A.ok(lojaPacoteCabe(w,p).ok)
  A.throws(()=>carteiraAmbiente(w,'producao'),/WALLET_ENV/,'saldo de teste nunca vira produção')
  // Exclusivo repetido vira o substituto declarado
  const c=lojaConteudo(w,p);A.deepEqual(c.cosmeticos,[]);A.ok(c.repetidos.length>0&&c.itens.bauTesouro===p.itens.bauTesouro+c.repetidos.length*LOJA.cosmeticoRepetido.bauTesouro)
  // Estorno com parte gasta: tira o que há, o resto vira dívida, e a próxima entrada quita primeiro
  const alvo=LOJA_POR_ID['molduras:coroareal'];loja(w,{op:'comprar',produto:alvo.id,n:1,preco:alvo.preco});modifyItem(w,'bauTesouro',-itemCount(w,'bauTesouro'))
  const e=lojaEstornaPacote(w,'pedido-0001');A.equal(e.moedas+e.divida,p.moedas);A.equal(e.divida,alvo.preco);A.equal(w.carteira.saldo,0);A.ok(e.faltou.bauTesouro>0);A.ok(!lojaTem(w,p.cosmetico),'exclusivo sai junto');A.equal(lojaEstornaPacote(w,'pedido-0001'),null,'estorno não repete');A.ok(valid(w))
  lojaEntregaPacote(w,{pedido:'pedido-0002',pacote:'diamante',ambiente:'ensaio'});A.equal(w.carteira.saldo,6400-alvo.preco);A.equal(w.carteira.divida,0);A.equal(soma(w),w.carteira.saldo);A.ok(valid(w))
  const k=novo(15);for(const f of ['menor13','13a17']){k.perfil.privado.faixa=f;A.equal(lojaPacoteCabe(k,p).code,'AGE',f)}A.equal(lojaPacoteCabe(novo(3),p).code,'REQUIREMENT')
}
// 6. Produção só com carteira nunca movimentada em teste
{const w=novo();carteiraAmbiente(w,'producao');A.throws(()=>carteiraAmbiente(w,'ensaio'),/WALLET_ENV/);A.throws(()=>adminOrder(w,{target:0,action:'moedas',n:10}),/WALLET_ENV/);const x=novo();adminOrder(x,{target:0,action:'moedas',n:500});A.equal(x.carteira.ambiente,'ensaio');A.equal(x.carteira.saldo,500);A.throws(()=>carteiraAmbiente(x,'producao'),/WALLET_ENV/);A.ok(valid(x))}
// 7. Ganhos gratuitos: feito uma vez, evento só depois da carteira e com teto, cesta uma por semana
{
  const w=novo(12);loja(w,{op:'resgatar',id:'c10'});A.equal(w.carteira.saldo,LOJA.feitos.find(f=>f.id==='c10').moedas);erro(w,{op:'resgatar',id:'c10'},'CLAIMED');erro(w,{op:'resgatar',id:'c40'},'CLAIMED');erro(w,{op:'resgatar',id:'nada'},'INVALID')
  const itens=structuredClone(w.inventory);loja(w,{op:'resgatar',id:'cesta'});for(const [id,q] of Object.entries(LOJA.cesta.itens))A.equal(itemCount(w,id),(itens[id]||0)+q);erro(w,{op:'resgatar',id:'cesta'},'CLAIMED');const v=structuredClone(w);v.t-=7*day;A.ok(!lojaGanhos(v).find(g=>g.id==='cesta').pronto,'relógio atrasado não repete a cesta');simulate(w,w.t+7*day);loja(w,{op:'resgatar',id:'cesta'})
  // Relógio adiantado por anos, sem servidor: o total de eventos para no teto da vida
  const abates=w.caca?.abates||(w.caca={...w.caca,abates:{}}).abates;let ganho=0
  for(let m=0;m<120;m++){w.t+=mes;abates.rei=(abates.rei||0)+3;for(;;){const g=lojaGanhos(w).find(g=>g.id==='ev_rei');if(!g.pronto)break;lojaResgata(w,'ev_rei');ganho+=g.moedas}}
  A.ok(ganho>0&&ganho<=LOJA.tetoEventosLocal,'eventos somaram '+ganho)
  A.equal(soma(w),w.carteira.saldo)
}
// 8. Partida antiga abre carteira zerada, sem pagar o passado como evento; repetir a abertura é igual
{
  let vistas=0
  for(const f of fs.readdirSync('ferramentas/fixtures').filter(f=>/^save-.*\.json\.gz$/.test(f))){
    const raw=JSON.parse(zlib.gunzipSync(fs.readFileSync('ferramentas/fixtures/'+f)));if(raw.carteira)continue
    const w=migrate(structuredClone(raw));fichaPessoal(w);A.ok(valid(w),f);A.equal(w.carteira.saldo,0,f+' cria moeda');A.ok(w.bots.every(b=>!b.carteira),f)
    for(const g of lojaGanhos(w))if(g.evento)A.equal(g.feitas,0,f+' paga evento passado')
    const um=JSON.stringify(w.carteira);fichaPessoal(w);A.equal(JSON.stringify(w.carteira),um,f+' abriu duas vezes');vistas++
    const pronto=lojaGanhos(w).find(g=>g.pronto&&!g.cesta);if(pronto){loja(w,{op:'resgatar',id:pronto.id});A.equal(w.carteira.saldo,pronto.moedas,f)}
  }
  A.ok(vistas>=30,'saves antigos: '+vistas)
}
// 9. Carteira adulterada: a partida recusa e o reparo nunca cria moeda
{
  const base=novo(12,500);loja(base,{op:'comprar',produto:'molduras:carvalho',n:1,preco:LOJA_POR_ID['molduras:carvalho'].preco});const certo=base.carteira.saldo
  const golpes=[c=>{c.saldo+=1000},c=>{c.livro.at(-1).q=+50},c=>{c.livro.pop()},c=>{c.livro=[]},c=>{c.saldo=1e9;c.fechado=1e9},c=>{c.ambiente='xxx'},c=>{c.livro[0].saldo='500'},c=>{c.limites={a:[1]}},c=>{c.seq=-1},c=>{c.divida=-5},c=>{delete c.hist}]
  for(const g of golpes){const x=structuredClone(base);g(x.carteira);const antes=structuredClone(x.carteira);if(validCarteira(x.carteira)){A.ok(false,'aceitou: '+g)}const r=carteiraRepara(x,x.carteira);A.ok(validCarteira(r),''+g);A.ok(r.saldo<=certo||antes.fechado===1e9&&r.saldo<=1e9+certo,'reparo criou moeda: '+g+' '+r.saldo)}
}
// 10. Livro comprido: fecha o começo sem perder a conta. Milhares de lançamentos aleatórios somam certo.
{
  const w=novo(12,1);let n=1,x=7;const rnd=k=>(x=Math.imul(x,1103515245)+12345>>>0)%k
  for(let i=0;i<3000;i++){const q=rnd(3)?rnd(50)+1:-(rnd(60)+1);if(n+q<0){A.throws(()=>carteiraLanca(w,{q,tipo:'gasto',origem:'a',destino:'b'}),/NO_COINS/);continue}carteiraLanca(w,{q,tipo:q>0?'ganho':'gasto',origem:'a',destino:'b'});n+=q}
  A.equal(w.carteira.saldo,n);A.equal(w.carteira.livro.length,LOJA.moeda.livro);A.ok(validCarteira(w.carteira));A.equal(new Set(w.carteira.livro.map(l=>l.id)).size,LOJA.moeda.livro)
}
console.log('Loja Real: '+LOJA_PRODUTOS.length+' produtos, 6 pacotes, '+vendidas.length+' molduras à venda e '+PERFIL.molduras.filter(m=>m.merito).length+' de mérito; livro-razão, cotas, idempotência, estorno, ambientes, migração e adulteração OK')
}
