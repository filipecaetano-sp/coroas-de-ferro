// Território: do Castelo 1 ao máximo, toda estrutura única e a primeira unidade de cada tipo encontram terreno; as demais
// unidades param exatamente quando os lotes produtivos acabam (ou quando só restam os reservados); obras, mudanças e
// demolições aleatórias nunca deixam a partida inválida nem travam uma ação.
{
const ok=(c,m)=>{if(!c)throw Error(m)}
let rnd=7;const R=k=>(rnd=(rnd*48271)%2147483647)%k
const tentar=(s,t,d)=>{try{act(s,t,d);return 'ok'}catch(e){ok(/^[A-Z_]+$/.test(e.message)||e.message.length<120,'erro bruto '+t+' '+e.stack);return e.message}}
const s=pioneerWorld(0);ensureLayout(s)
let recusadas=0,obras=0,mudancas=0,demolidas=0,semTerreno=[]
for(let castelo=2;castelo<=MAX_LEVEL;castelo++){
  s.levels[0]=castelo;s.jobs=[];s.layout&&ensureLayout(s);s.r=s.r.map(()=>cap(s))
  ensureLayout(s);ok(valid(s),'inválido ao subir castelo '+castelo)
  for(let i=1;i<names.length;i++){
    if(s.levels[i]||castleLock(s,i))continue
    const lot=suggestParcel(s,i)
    if(lot===null){const r=lotRoom(s,i);if(lotUse(i)==='principal'||r.primeira||r.cabe||r.livres>r.reserva.length)semTerreno.push(castelo+':'+names[i]);recusadas++;continue}
    ok(lotRoom(s,i).cabe,'lote sugerido sem vaga')
    s.levels[i]=1;s.layout[i]=lot;obras++
    ok(valid(s),'inválido após erguer '+names[i]+' no castelo '+castelo)
  }
  for(let n=0;n<40;n++){ // lotes livres são poucos: sorteia mais vezes
    const i=1+R(names.length-1);if(!s.levels[i]||i===12)continue
    ensureLayout(s)
    // Metade dos pedidos mira um lote que está livre e aberto agora (há poucos); a outra, qualquer número.
    const livres=CITY_LOTS.filter(l=>l.uso===lotUse(i)&&l.nivel<=castelo&&lotOwner(s,l.id)<0),lot=n%2&&livres.length?livres[R(livres.length)].id:R(CITY_LOTS.length+3)-1
    if(tentar(s,'relocate',{i,lot})==='ok')mudancas++
    ok(valid(s),'inválido após mover '+names[i]+' no castelo '+castelo)
  }
  // Demolições de verdade: o pedido é aceito, a obra termina e a construção perde o nível.
  for(let n=0,feitas=0;n<40&&feitas<2;n++){
    const i=1+R(names.length-1),antes=s.levels[i];if(!antes)continue
    if(tentar(s,'demolish',{i,n:antes,confirm:true})!=='ok')continue
    ok(valid(s),'inválido com demolição na fila')
    const fim=s.jobs.find(j=>j.demolition).end;simulate(s,fim)
    ok(s.levels[i]<antes&&valid(s),'demolição de '+names[i]+' não concluiu no castelo '+castelo)
    feitas++;demolidas++;s.jobs=[]
  }
}
ok(!semTerreno.length,'sem terreno: '+semTerreno.slice(0,6))
ok(recusadas>0,'o limite de lotes nunca foi testado')
ok(mudancas>20,'poucas mudanças '+mudancas)
ok(demolidas>10,'poucas demolições '+demolidas)
console.log('Território e construções OK',obras,'obras',mudancas,'mudanças',demolidas,'demolições')
}
