// Evolução dos rivais: não estagnam, voltam a sair em saque e o começo do jogo continua acessível.
{
const ok=(c,m)=>{if(!c)throw Error(m)}
// Controle de uma variável. Os prazos originais permanecem exigidos com a tabela
// histórica de obras. A Safra é verificada primeiro, com preços e tempos reais.
function campanha(historica){
const w=pioneerWorld(0);ensureLayout(w)
let saques=0;const agir=act;act=function(s,type,d,wr){const r=agir(s,type,d,wr);if(s!==w&&type==='march'&&d.action==='raid')saques++;return r}
for(let h=1;h<=20*96;h++){simulate(w,h*900000);if(h%192===0)ok(valid(w),'inválido')}
act=agir
const castelos=w.bots.map(b=>b.levels[0])
// Cada grupo de ritmo (muito ativo, regular, casual) tem um piso próprio e ninguém para de evoluir.
const pisos=[15,12,10]
const dia20=historica?pisos:[12,10,8]
ok(castelos.every((l,i)=>l>=dia20[Math.floor(i/4)]),'rivais estagnados no dia 20: '+castelos)
ok(Math.min(...castelos.slice(0,4))>Math.max(...castelos.slice(8)),'ritmos sem identidade: '+castelos)
{const c=structuredClone(w),antes=c.bots.map(b=>sum(b.levels));for(let h=20*96+1;h<=40*96;h++){
   simulate(c,h*900000)
   if(h%192===0)ok(valid(c),'inválido na segunda metade')
 }
 ok(c.bots.every((b,i)=>b.levels[0]>=pisos[Math.floor(i/4)]),'piso de longo prazo: '+c.bots.map(b=>b.levels[0]))
 if(!historica)ok(c.bots.every((b,i)=>b.levels[0]>=castelos[i]+3),'ritmo da Safra caiu entre os dias 20 e 40')
 ok(c.bots.every((b,i)=>sum(b.levels)>antes[i]&&b.levels[0]>=castelos[i]+1),'rival parou entre os dias 20 e 40: '+c.bots.map(b=>b.levels[0]))}
ok(saques>0,'nenhum saque entre rivais')
// Até o Castelo 8 o efetivo dos rivais é o de sempre.
const b=structuredClone(w.bots[1]);b.levels=b.levels.map(()=>0);b.levels[0]=8;b.levels[5]=8
ok(armyGoal(b,1)===Math.max(120,8*25),'começo ficou mais difícil')
// A marcha do rival acompanha a Praça de reunião, como a do jogador.
b.army=[3000,0,0,0];b.levels[15]=10;ok(sum(botMarchArmy(b,.85))===Math.min(marchSize(b),2550),'marcha do rival ignora a Praça')
// Alvo reprovado fica de lado por um dia.
spurn(b,[3,4],1000);ok(spurned(b,{base:[3,4]},2000)&&!spurned(b,{base:[3,4]},1000+86400000),'memória de alvo')
// O estoque por construção fecha exatamente com o total (sem ajuste repetido a cada passo).
const p=w.bots[0];for(const k of [0,1,2,3]){const u=producers(p,k);if(!u.length)continue;p.stock[k]=u.reduce((n,i)=>n+p.held[i],0)+1;balanceHeld(p);const soma=u.reduce((n,i)=>n+p.held[i],0);ok(soma===p.stock[k]||u.every(i=>p.held[i]>=unitCap(p,i)),'sobra de arredondamento '+k)}
ok(same([1,2],[1,2])&&!same([1,2],[2,1])&&same('1,2',[1,2])&&!same(null,[1,2]),'comparação de coordenadas')
console.log(historica?'Controle histórico':'Safra',castelos.join(','),saques,'saques')
}
const vigente=levelCost
try{
  campanha(false)
  levelCost=custoHistorico
  campanha(true)
}finally{levelCost=vigente}
console.log('Evolução dos rivais OK')
}
