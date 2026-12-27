// Central de busca (0.69): filtros, ordem, índice por células, privacidade e nenhuma alteração na partida.
// Uso: cat core.js busca-test.js | node
const assert=require('node:assert/strict')
const T0=Date.UTC(2027,0,4,11)   // segunda-feira: sem invasão
const w=pioneerWorld(T0);w.levels[0]=14;w.levels[2]=w.levels[9]=w.levels[10]=14;w.army=[3000,1500,500,50];w.tech[0]=2
const nada=JSON.stringify(w),lista=f=>buscaReino(w,w,f).lista
// Índice por células igual à varredura casa a casa.
{
  const [x0,y0,x1,y1]=[w.base[0]-30,w.base[1]-30,w.base[0]+30,w.base[1]+30],b=new Set()
  for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){const t=tile([x,y]);if(t.k>=0&&t.k<=5)b.add([x,y,t.k,t.l].join())}
  const a=new Set(pontosEntre(x0,y0,x1,y1).map(q=>[...q.p,q.k,q.l].join()));assert.deepEqual([...a].sort(),[...b].sort());assert.ok(a.size>200)
}
// Mais perto primeiro, e é mesmo o mais perto: confere com todos os pontos do reino.
for(const c of BUSCA_CATEGORIAS.filter(c=>c.k!==undefined)){
  const l=lista({categoria:c.id,limite:20}),todos=pontosEntre(0,0,size-1,size-1).filter(q=>q.k===c.k&&nodeStock(w,q.p,w.t)>0).map(q=>distance(q.p,w.base)).sort((a,b)=>a-b)
  assert.equal(l.length,20);l.forEach((x,i)=>{assert.ok(Math.abs(x.d-todos[i])<1e-9,c.id+' '+i);assert.equal(x.estoque,nodeStock(w,x.p,w.t));assert.ok(x.seg>0)})
}
{
  const m=lista({categoria:'monstros',limite:20}),todos=monstrosEntre(w,0,0,size-1,size-1).filter(x=>!cacaBloqueio(w,x)&&!cacaEspecie(x.e).covil&&!cacaEspecie(x.e).encontro).map(x=>distance(x.p,w.base)).sort((a,b)=>a-b)
  m.forEach((x,i)=>{assert.ok(Math.abs(x.d-todos[i])<1e-9);assert.equal(monstroEm(w,x.p).id,x.id);assert.ok(x.poder>0&&x.dificuldade>=0&&x.dificuldade<=4)})
}
// Filtros: nível exato, faixa, espécie, província, distância, dificuldade e recomendado.
assert.ok(lista({categoria:'ferro',de:3,ate:3}).every(x=>x.n===3));assert.ok(lista({categoria:'monstros',de:8,ate:10}).every(x=>x.n>=8&&x.n<=10));assert.ok(lista({categoria:'monstros',de:8,ate:10}).length)
assert.ok(lista({especie:'lobo'}).every(x=>x.e==='lobo'));for(const p of [0,4,9])assert.ok(lista({categoria:'madeira',provincia:p}).every(x=>provinciaDe(x.p)===p)&&lista({categoria:'madeira',provincia:p}).length===12)
assert.ok(lista({categoria:'pedra',raio:15,limite:60}).every(x=>x.d<=15));for(const d of [0,1])assert.ok(lista({dificuldade:d,raio:80}).every(x=>x.dificuldade===d))
assert.ok(lista({recomendado:true}).length&&lista({recomendado:true}).every(x=>x.dificuldade<=1&&x.nota>0))
{const n=lista({ordem:'nivel',raio:40}).map(x=>x.n);assert.deepEqual(n,n.slice().sort((a,b)=>b-a));const r=lista({categoria:'madeira',ordem:'recomendacao'}).map(x=>x.nota);assert.deepEqual(r,r.slice().sort((a,b)=>b-a));const f=lista({ordem:'dificuldade'}).map(x=>x.dificuldade);assert.deepEqual(f,f.slice().sort((a,b)=>a-b))}
for(const c of BUSCA_CATEGORIAS)for(const o of BUSCA_ORDENS)assert.ok(buscaReino(w,w,{categoria:c.id,ordem:o[0]}).lista.length<=12)
assert.equal(lista({categoria:'castelos'}).length,12);assert.ok(lista({categoria:'marcos',provincia:3}).every(x=>x.marco.provincia===3))
// Filtro estragado volta ao padrão.
for(const f of [null,7,{categoria:'x',de:'a',ate:-4,ordem:9,limite:1e9,provincia:77}]){const b=buscaFiltro(f);assert.ok(buscaCat(b.categoria)&&b.de>=1&&b.ate>=b.de&&b.limite<=60&&b.provincia<10)}
// Só o que já é público: nenhum resultado de castelo traz tropa, recurso ou carga.
{const t=JSON.stringify(lista({categoria:'castelos'}));for(const k of ['army','"r"','jobs','tech','levels','stock'])assert.ok(!t.includes(k),k)}
assert.equal(JSON.stringify(w),nada,'buscar não muda a partida')
// Ponto ocupado e alvo que sumiu: avisa e oferece um parecido.
{
  const c=structuredClone(w),x=lista({categoria:'madeira'})[4],b=c.bots[0];b.jobs.push({kind:'hold',action:'gather',p:x.p,a:[5,0,0,0],loot:[9,0,0,0],start:c.t,end:c.t+1e7,id:9e5,q:'Lia'})
  assert.ok(!buscaVale(c,c,x));assert.ok(!buscaReino(c,c,{categoria:'madeira',limite:60}).lista.some(y=>same(y.p,x.p)));const todos=buscaReino(c,c,{categoria:'madeira',livres:false,limite:60}).lista.find(y=>same(y.p,x.p));assert.ok(!todos.livre&&/Ocupado por/.test(todos.motivo))
  const y=buscaParecido(c,c,x);assert.ok(y&&y.cat==='madeira'&&!same(y.p,x.p)&&Math.abs(y.n-x.n)<=1)
  const m=lista({categoria:'monstros'})[0],longe=structuredClone(w);assert.ok(buscaVale(w,w,m));longe.t+=CACA.cicloMs*2;assert.ok(!buscaVale(longe,longe,m));const z=buscaParecido(w,w,m);assert.ok(z.e===m.e)
}
// Poder recomendado: a tropa indicada vence perdendo até um quinto; bem menos que isso não serve. Vale para quem ainda não tem tropa.
for(const base of [w,(()=>{const v=structuredClone(w);v.army=zero();return v})()]){
  const t=sum(base.army),mistura=n=>{const f=t?base.army.map(v=>v/t):[.6,.4,0,0],a=f.map(x=>Math.floor(n*x));a[f.indexOf(Math.max(...f))]+=n-sum(a);return a}
  for(const m of lista({categoria:'monstros',limite:6}).concat(lista({categoria:'monstros',de:20,limite:3}))){
    const n=cacaRecomendado(base,base,m.alvo);assert.ok(n>0,m.id);const x=cacaPrevia(base,base,m.alvo,mistura(n));assert.ok(x.r.win&&x.perdas<=.2,m.id)
    if(n>20){const y=cacaPrevia(base,base,m.alvo,mistura(Math.floor(n*.8)));assert.ok(!y.r.win||y.perdas>.2,'recomendação folgada demais: '+m.id+' '+n)}
  }
  const c=lista({categoria:'acampamentos'})[0];assert.ok(postoRecomendado(base,base,c.p,4)>0)
}
{const m=lista({categoria:'monstros',de:30,limite:1})[0]||lista({categoria:'monstros'})[0],t=performance.now();for(let i=0;i<20;i++)cacaRecomendado(w,w,m.alvo);assert.ok((performance.now()-t)/20<25,'recomendação lenta')}
// Grupos da tela cobrem toda categoria uma vez só; nome acha sem acento; o melhor é possível, fácil e único.
assert.deepEqual(BUSCA_GRUPOS.flatMap(g=>g.cats).sort(),BUSCA_CATEGORIAS.map(c=>c.id).sort());assert.equal(BUSCA_PERIGO.length,CACA_DIFICULDADE.length)
{const n=lordOf(w.bots[3]),l=lista({categoria:'castelos',nome:' '+n.slice(0,3).toUpperCase()});assert.ok(l.some(x=>x.cidade.senhor===n));assert.equal(lista({categoria:'castelos',nome:'zzzz'}).length,0);assert.equal([...buscaFiltro({nome:'x'.repeat(90)}).nome].length,24)}
for(const c of ['monstros','madeira','acampamentos']){const m=lista({categoria:c}).filter(x=>x.melhor);assert.ok(m.length<=1);for(const x of m)assert.ok(x.livre&&(x.dificuldade??0)<=1&&x.nota===Math.max(...lista({categoria:c}).filter(y=>(y.dificuldade??0)<=1).map(y=>y.nota)))}
// Rapidez: a busca mais larga cabe folgada entre dois toques.
{const t=performance.now();for(let i=0;i<20;i++)buscaReino(w,w,{categoria:'monstros',de:40});const ms=(performance.now()-t)/20;assert.ok(ms<120,'busca lenta: '+ms)}
console.log('Busca do reino: '+BUSCA_CATEGORIAS.length+' categorias, filtros, ordens, índice por células e privacidade OK')
