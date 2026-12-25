// Matriz de confrontos com o motor real (fight). Uso, na raiz do projeto:
//   node compile-core.cjs && cat core.js ferramentas/matriz-combate.js | node > docs/MATRIZ_COMBATE.md
{
const w=pioneerWorld(0);w.levels=w.levels.map(()=>15)
const custo=[0,1,2,3].map(u=>sum(train(w,u,100).cost)/100),tempo=[0,1,2,3].map(u=>train(w,u,100).sec/100)
const nomes=['Infantaria','Arqueiros','Cavalaria','Cerco'],curto=['inf','arq','cav','cer']
const B=15000,n=(f,base=custo)=>f.map((v,i)=>Math.round(v*B/base[i])),puro=i=>[0,1,2,3].map(k=>+(k===i))
const poder=a=>sum(a.map((v,i)=>v*custo[i]))
const res=(a,d,o={})=>{const r=fight(a,d,o.bonus||0,o.muro||0,o.def||0,o.fa||0,o.fd||0,o.ta||BASE_TIERS,o.td||BASE_TIERS,o.arm||0)
  const q=x=>Math.round(100*sum(x.map((v,i)=>v*custo[i])))/100
  return (r.win?'V':sum(r.left)?'empate/defesa':'D')+' · atacante perde '+Math.round(100*(1-q(r.left)/q(a)))+'% · defensor perde '+Math.round(100*(1-q(r.enemy)/q(d)))+'% · '+r.rounds+' r'}
const linha=(...c)=>'| '+c.join(' | ')+' |'
const out=['# Matriz de combate (regras '+RULES_VERSION+')','','Gerada por `ferramentas/matriz-combate.js` com o motor real. Custo por soldado (recursos, degrau 1): '+nomes.map((x,i)=>x+' '+custo[i]).join(', ')+'.','Cada lado gasta '+B+' recursos, salvo indicação. Simulação local: não substitui telemetria de jogadores.','']
const bloco=(titulo,linhas)=>{out.push('## '+titulo,'',linha('Atacante','Defensor','Resultado'),linha('---','---','---'),...linhas,'')}
bloco('Custo igual, campo aberto',[0,1,2,3].flatMap(a=>[0,1,2,3].map(d=>linha(nomes[a],nomes[d],res(n(puro(a)),n(puro(d)))))))
bloco('Efetivo igual (600 contra 600)',[[0,2],[2,1],[1,0],[3,0],[2,3]].map(([a,d])=>linha(nomes[a],nomes[d],res(puro(a).map(v=>v*600),puro(d).map(v=>v*600)))))
bloco('Poder militar igual por tempo de treino',[[0,2],[2,1],[1,0],[3,0]].map(([a,d])=>linha(nomes[a],nomes[d],res(n(puro(a),tempo).map(v=>Math.round(v/8)),n(puro(d),tempo).map(v=>Math.round(v/8))))))
const misto=n([.4,.2,.2,.2]),campo=n([.4,.3,.3,0])
bloco('Castelo fortificado (muro 10, 300 armadilhas)',[['Misto com cerco',misto],['Sem cerco',campo],['1,5× sem cerco',campo.map(v=>Math.round(v*1.5))],['2× sem cerco',campo.map(v=>v*2)],['1,5× misto com cerco',misto.map(v=>Math.round(v*1.5))],['2× misto com cerco',misto.map(v=>v*2)]]
  .map(([t,a])=>linha(t,'40/30/30 murado',res(a,campo,{muro:25,arm:300}))))
bloco('Reforços, comício e superioridade',[
  linha('Misto','Misto + 50% de reforço',res(misto,misto.map(v=>Math.round(v*1.5)))),
  linha('Comício (2 exércitos)','Misto',res(misto.map(v=>v*2),misto)),
  linha('Efetivo 1,25×','Misto',res(misto.map(v=>Math.round(v*1.25)),misto)),
  linha('Degrau 4 (mesmo efetivo)','Degrau 1',res(misto,misto,{ta:[4,4,4,4]})),
  linha('Degrau 7 (mesmo efetivo)','Degrau 4',res(misto,misto,{ta:[7,7,7,7],td:[4,4,4,4]})),
  linha('Bônus de ataque +15% (pesquisa/cargo)','Sem bônus',res(misto,misto,{bonus:.15})),
  linha('Sem bônus','Bônus de defesa +15%',res(misto,misto,{def:.15})),
])
// Torneio: todas as composições em quartos (35), custo igual. Cada par luta nos dois sentidos;
// "troca" = parcela do custo adversário destruída menos a própria perdida.
{
  const comps=[];for(let a=0;a<=4;a++)for(let b=0;a+b<=4;b++)for(let c=0;a+b+c<=4;c++)comps.push([a,b,c,4-a-b-c])
  const nome=c=>c.map((v,i)=>v?v*25+'% '+curto[i]:'').filter(Boolean).join(' + ')
  const exercitos=comps.map(c=>n(c.map(v=>v/4)))
  const vivo=(left,a)=>sum(left.map((v,i)=>v*custo[i]))/poder(a)
  const torneio=(bonus,def)=>comps.map((c,i)=>{let v=0,troca=0,piores=0
    comps.forEach((d,j)=>{if(i===j)return
      const atk=fight(exercitos[i],exercitos[j],bonus,0,0),dfs=fight(exercitos[j],exercitos[i],0,0,def)
      const t1=(1-vivo(atk.enemy,exercitos[j]))-(1-vivo(atk.left,exercitos[i])),t2=(1-vivo(dfs.left,exercitos[j]))-(1-vivo(dfs.enemy,exercitos[i]))
      troca+=(t1+t2)/2;if(t1+t2>0)v++;else piores++
    })
    return {c,v,piores,troca:troca/(comps.length-1)}}).sort((a,b)=>b.v-a.v||b.troca-a.troca)
  for(const [titulo,bonus,def] of [['sem bônus',0,0],['com o bônus temporário máximo num lado (+10% ataque e defesa)',RULES.bonus.ataque.pct,RULES.bonus.defesa.pct]]){
    const r=torneio(bonus,def)
    out.push('## Torneio de composições, '+titulo,'','35 composições em passos de 25%, custo igual. Composições que vencem todas as outras: **'+r.filter(x=>!x.piores).length+'**.','',linha('Composição','Vence','Perde para','Saldo médio'),linha('---','---','---','---'),
      ...[...r.slice(0,5),...r.slice(-2)].map(x=>linha(nome(x.c),x.v,x.piores,(x.troca*100).toFixed(0)+'%')),'')
  }
}
bloco('Formações (mesmo exército)',formations.map((f,i)=>linha(f.name,'Equilibrada',res(misto,misto,{fa:i}))))
const kit={tier:BASE_TIERS,branch:[0,0,0,0],mast:[10,10,10,10]},TETO=RULES.equipamento.teto
const contra=[['Arqueiros','Cavalaria',1,2],['Infantaria','Arqueiros',0,1],['Cavalaria','Infantaria',2,0]]
bloco('Equipamento e maestria contra o ciclo (custo igual; atacante está na desvantagem)',contra.flatMap(([na,nd,a,d])=>[
  linha(na+' com equipamento máximo (+'+Math.round(TETO[0]*100)+'% ataque)',nd,res(n(puro(a)),n(puro(d)),{bonus:TETO[0]})),
  linha(na+' com maestria 10',nd,res(n(puro(a)),n(puro(d)),{ta:kit})),
  linha(na+' com equipamento e maestria máximos',nd,res(n(puro(a)),n(puro(d)),{bonus:TETO[0],ta:kit}))]))
bloco('Ataque conjunto, reforços e equipamento contra castelo murado',[
  linha('Comício de 3 misto com cerco','Murado + 50% de reforço',res(misto.map(v=>v*3),campo.map(v=>Math.round(v*1.5)),{muro:25,arm:300})),
  linha('Comício de 3 sem cerco','Murado + 50% de reforço',res(campo.map(v=>v*3),campo.map(v=>Math.round(v*1.5)),{muro:25,arm:300})),
  linha('1,5× com equipamento máximo','Murado com equipamento máximo',res(misto.map(v=>Math.round(v*1.5)),campo,{muro:25,arm:300,bonus:TETO[0],def:TETO[1]})),
  linha('1,5× sem equipamento','Murado com equipamento máximo',res(misto.map(v=>Math.round(v*1.5)),campo,{muro:25,arm:300,def:TETO[1]})),
])
const comps=[];for(let a=0;a<=10;a+=1)for(let b=0;a+b<=10;b+=1)for(let c=0;a+b+c<=10;c+=1)comps.push([a/10,b/10,c/10,(10-a-b-c)/10])
const ex=comps.map(f=>n(f)),W=comps.map(()=>0),L=comps.map(()=>0)
for(let i=0;i<comps.length;i++)for(let j=0;j<comps.length;j++)if(i!==j){const r=fight(ex[i],ex[j]);const pi=1-poder(r.left)/poder(ex[i]),pj=1-poder(r.enemy)/poder(ex[j]);if(r.win)W[i]++;else W[j]++;L[i]+=pi;L[j]+=pj}
const taxa=comps.map((c,i)=>({c,v:W[i]/(2*(comps.length-1)),perda:L[i]/(2*(comps.length-1))})).sort((a,b)=>b.v-a.v)
const fmt=c=>c.map((v,i)=>Math.round(v*100)+' '+curto[i]).join(' / ')
out.push('## Torneio de '+comps.length+' composições (passos de 10%, custo igual, ataque e defesa)','',linha('Composição','Vitórias','Perda média'),linha('---','---','---'))
for(const t of taxa.slice(0,8))out.push(linha(fmt(t.c),Math.round(100*t.v)+'%',Math.round(100*t.perda)+'%'))
out.push(linha('…','',''))
for(let i=0;i<4;i++){const t=taxa.find(x=>x.c[i]===1);out.push(linha('Só '+nomes[i],Math.round(100*t.v)+'%',Math.round(100*t.perda)+'%'))}
console.log(out.join('\n'))
}
