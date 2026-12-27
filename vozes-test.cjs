// Vozes da cidade: quantidade, gramática das lacunas, coerência com o contexto, memória e limites. Roda sem navegador.
// Uso: node vozes-test.cjs [amostra]   (amostra: imprime conversas de cada perfil)
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f,'utf8'),a=read('ambience.js'),i=a.indexOf('function crowdHash('),c=vm.createContext({assert,console,structuredClone,performance,amostra:process.argv[2]==='amostra'})
vm.runInContext(read('core.js')+a.slice(i,a.indexOf('\n',i))+read('vozes.js')+`
;{
const perfis=Object.keys(VOZ_PERFIS);assert.equal(perfis.length,14);let seed=1;const rnd=()=>{seed=Math.imul(seed^seed>>>15,2246822519)+0x9e3779b9|0;return ((seed^seed>>>13)>>>0)/4294967296}
// 1. Forma dos bancos: humor, tema e contexto conhecidos; toda resposta de cada humor; nada de lacuna desconhecida.
const nomes=new Set([...Object.keys(VOZ_LACUNAS),'labuta','lugar','oficio','ferr','cansa','alegra','sonho','senhor','reino'])
const confere=(t,se)=>{assert(!se||VOZ_CONTEXTOS.includes(se),t+' contexto '+se);for(const m of t.matchAll(VOZ_MARCA))if(m[3]!==undefined)assert(nomes.has(m[3].toLowerCase()),t);assert(!/\\{(?!(?:de |em |a )?2?[A-Za-z]+\\}|[^{}|]*\\|[^{}|]*\\})/i.test(t),t)}
for(const p of perfis){
  const q=VOZ_PERFIS[p];assert(q.oficio.length>=8&&q.lugar.length>=5&&q.ferr.length>=5&&q.cansa.length>=5&&q.alegra.length>=6&&q.sonho.length>=7&&q.pensa.length>=8&&q.cenas.length>=2,p)
  for(const x of [q.labuta,...q.cansa])assert(/^(o|a) /.test(x),p+' '+x);for(const x of q.ferr)assert(/^(meu|minha) /.test(x),x);for(const x of [...q.oficio,...q.alegra,...q.sonho])assert(/^(não )?\\S+[aeiôo]r\\b/.test(x),'infinitivo: '+x)
  for(const m of vozPensamentos(p)){assert(VOZ_TEMAS.includes(m.tema),m.tema);assert(!m.humor||VOZ_HUMORES.includes(m.humor),m.humor+m.texto);confere(m.texto,m.se)}
  for(const m of vozConversas(p,p)){assert(VOZ_TEMAS.includes(m.tema));assert.deepEqual([...new Set(m.b.map(x=>x.humor))].sort(),VOZ_HUMORES.slice().sort(),m.a[0]);for(const t of [...m.a,...m.c,...m.b.map(x=>x.texto)])confere(t,m.se)}
}
// 2. Pelo menos 2.000 falas distintas por perfil, sem contar nome próprio, gênero ou conversa montada; todo tema presente.
let total=0,maior='',proprias=0;const conta={},geral=new Set()
for(const p of perfis){
  const s=new Set(),temas=new Set(),proprio=new Set()
  vozEnumera(p,(t,tema)=>{s.add(t);temas.add(tema);geral.add(t);if(t.length>maior.length)maior=t
    if(!/^[A-ZÀ-Ú]/.test(t)||!/[.!?]$/.test(t)||/[{}|]|  | ,|\\bde (o|a|meu|minha) |\\bem (o|a|meu|minha) |\\ba (o|meu) |undefined/.test(t))throw Error('fala mal montada: '+t)
    if(t.length>100)throw Error('comprida ('+t.length+'): '+t)})
  assert(s.size>=2000,p+': '+s.size);assert.equal(temas.size,VOZ_TEMAS.length,p+' sem '+VOZ_TEMAS.filter(t=>!temas.has(t)));conta[p]=s.size;total+=s.size
}
// 3. Contexto: choque ou fogo calam o resto; ruína não fala de fartura; sem contexto não aparece fala condicionada.
const base={senhor:'a governadora',reino:'Teste',obras:[]},de=new Map();for(const p of perfis)for(const m of vozPensamentos(p))de.set(m.texto,m)
const gera=(ctx,n,f)=>{for(const p of perfis){const mem=vozMemoria();for(let i=0;i<n;i++){const h=VOZ_HUMORES[i%5],t=vozPensa(p,i%2?'f':'m',h,ctx,rnd,mem);if(t)f(t.tema,t.texto,p);const k=perfis[i%14],q=vozConversa({perfil:p,sexo:'m',humor:h,nome:'A'},{perfil:k,sexo:'f',humor:VOZ_HUMORES[(i*3)%5],nome:'B'},ctx,rnd,mem);if(q){assert(q.falas.length>=2&&q.falas.length<=3&&q.falas[0].quem===0&&q.falas[1].quem===1);for(const x of q.falas)f(q.tema,x.texto,p)}}}}
gera({...base,cerco:true,estrago:true},30,(tema,t)=>assert(['guerra','seguranca','saudade','tristeza'].includes(tema),tema+': '+t))
gera({...base,fogo:true,estrago:true},30,(tema,t)=>assert(!['felicidade','festa','prosperidade','vitoria','comercio','rumores'].includes(tema),tema+': '+t))
gera({...base,estrago:true,medio:true,cheio:true},60,(tema,t)=>assert(!['felicidade','festa','prosperidade','vitoria'].includes(tema),tema+': '+t))
gera({...base,novo:true},60,(tema,t)=>{assert.notEqual(tema,'prosperidade');assert(!/chuva para hoje|Vencemos|Perdemos|na estrada\\. Que volte|armazém cheio/i.test(t),t)})
gera({...base},40,(tema,t)=>assert(!/[Oo] governador\\b/.test(t),t))
// 4. Memória: em duzentas falas seguidas de um morador, texto nunca se repete e o mesmo modelo não volta logo.
for(const p of perfis){const mem=vozMemoria(),vistos=[],ctx={...base,medio:true,dia:true,sol:true};let n=0;for(let i=0;i<200;i++){const t=vozPensa(p,'m',VOZ_HUMORES[i%5],ctx,rnd,mem);if(!t)continue;n++;assert(!vistos.slice(-150).includes(t.texto),p+' repetiu '+t.texto);vistos.push(t.texto)}assert(n>=190,p+' calou '+n);assert(mem.modelos.length<=26&&mem.textos.length<=160&&mem.temas.length<=4)}
// 5. Identidade estável e variada.
{const l=Array.from({length:400},(_,i)=>vozIdentidade(100003+i*101,i%2?'f':'m'));assert.deepEqual(l[7],vozIdentidade(100003+707,'f'));for(const h of VOZ_HUMORES)assert(l.filter(x=>x.humor===h).length>40,h);assert(new Set(l.map(x=>x.nome)).size>=28)}
// 6. O contexto lê só a própria cidade e não a muda; nada de outro reino aparece.
{
  const w=pioneerWorld(1.8e12),antes=JSON.stringify(w),x=vozContexto(w,{chuva:true,noite:.9,hora:23});assert.equal(JSON.stringify(w),antes);assert(x.chuva&&x.noite&&!x.sol&&!x.estrelas&&x.novo&&!x.cerco&&!x.fogo)
  for(const k of Object.keys(x))assert(['senhor','reino','obras'].includes(k)||VOZ_CONTEXTOS.includes(k),k)
  const f=structuredClone(w);f.levels[12]=8;f.region.golpe=f.region.queda=f.t-1000;f.region.breach=wallMax(f)*.7;f.hurt=[3,0,0,0];const y=vozContexto(f);assert(y.cerco&&y.fogo&&y.estrago&&y.feridos)
  const v=structuredClone(w);v.mail.unshift({title:'x',t:v.t-1000,battle:{win:true}});assert(vozContexto(v).vitoria&&!vozContexto(v).derrota);v.mail[0].defending=true;assert(vozContexto(v).derrota);v.mail[0].t-=3600000;assert(!vozContexto(v).derrota)
  const secreto=structuredClone(w);for(const b of secreto.bots){b.cityName='SEGREDO';b.army=[9e6,0,0,0]}const z=vozContexto(secreto);assert(!JSON.stringify(z).includes('SEGREDO'));assert.equal(JSON.stringify(z),JSON.stringify(vozContexto(w)))
}
// 7. Sem dica nem ordem de jogo: quem orienta é Sir Aldric.
for(const t of geral)if(/Aldric|castelo no nível|nível \\d|\\btoque (no|na|em|para)\\b|missão|recompensa|\\bVIP\\b|moeda real/i.test(t))throw Error('fala de narrador: '+t)
{const t=performance.now();const mem=vozMemoria();for(let i=0;i<2000;i++)vozConversa({perfil:'morador',sexo:'m',humor:'humor',nome:'A'},{perfil:'guarda',sexo:'m',humor:'serio',nome:'B'},{...base,medio:true},rnd,mem);assert((performance.now()-t)/2000<1,'escolha lenta')}
if(amostra)for(const p of perfis){const mem=vozMemoria(),ctx={...base,medio:true,obra:true,obras:['a Academia'],marcha:true,noite:p.length%2===0};console.log('\\n'+VOZ_PERFIS[p].nome);for(let i=0;i<4;i++)console.log('  ('+vozPensa(p,'m',VOZ_HUMORES[(i*2)%5],ctx,rnd,mem).texto+')');for(let i=0;i<4;i++)console.log('  '+vozConversa({perfil:p,sexo:'m',humor:'serio',nome:'Nuno'},{perfil:p,sexo:'m',humor:VOZ_HUMORES[i],nome:'Tomé'},ctx,rnd,mem).falas.map(f=>'— '+f.texto).join(' '))}
console.log('Vozes: 14 perfis, '+Object.entries(conta).map(([k,v])=>k+' '+v).join(', ')+'; '+geral.size+' falas distintas no jogo; a mais comprida tem '+maior.length+' letras. OK')
}`,c)
