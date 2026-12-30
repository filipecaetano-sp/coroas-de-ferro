// Pontos de coleta: quem está no ponto, andamento ao vivo, disputa e relatórios. As contas vêm do motor (coleta.ts).
const COLETA_LIMITE={carga:'Volta quando a carga encher.',ponto:'O ponto esgota antes de a carga encher.'}
const coletaCartao=(rotulo,valor,extra='')=>'<div'+extra+'><small>'+rotulo+'</small><b>'+valor+'</b></div>'
const numero=n=>Math.round(n).toLocaleString('pt-BR')
// Medidor da estadia de uma marcha minha; os campos com data-cl mudam sem redesenhar a tela.
function coletaMedidor(j){
  const e=coletaEstado(s,j)
  return '<div class="cl-painel" data-coleta="'+j.id+'"><div class="cl-topo">'+portrait(materials[e.recurso],'cl-recurso')+'<span><b data-cl="colhido">'+numero(e.colhido)+'</b><small>de '+numero(e.meta)+' '+goods[e.recurso].toLowerCase()+'</small></span><em data-cl="falta">'+secs(e.falta)+'</em></div>'+
    '<progress data-cl="barra" max="'+Math.max(1,e.meta)+'" value="'+e.colhido+'"></progress><div class="cl-dados">'+coletaCartao('Tropas no ponto',numero(e.tropas))+coletaCartao('Ritmo','<span data-cl="ritmo">'+numero(e.porHora)+'</span>/h')+coletaCartao('Carga das tropas',numero(e.capacidade))+(e.saque?coletaCartao('Tomado no ataque',numero(e.saque)):coletaCartao('Termina às',clock(e.fim)))+'</div>'+
    '<small class="cl-nota">'+COLETA_LIMITE[e.limite]+' Enquanto estiver ali, a tropa não defende a cidade e o ponto pode ser atacado.</small></div>'
}
function coletaAtualizar(){
  for(const el of aside.querySelectorAll('[data-coleta]')){
    const j=s.jobs.find(x=>x.id===Number(el.dataset.coleta));if(j?.kind!=='hold')continue
    const e=coletaEstado(s,j),por=(k,v)=>{const x=el.querySelector('[data-cl="'+k+'"]');if(x&&x.textContent!==v)x.textContent=v}
    por('colhido',numero(e.colhido));por('falta',secs(e.falta));por('ritmo',numero(e.porHora));el.querySelector('[data-cl="barra"]').value=e.colhido
  }
}
const coletaMotivo={ALLIED:'Reino aliado: vocês não disputam pontos.',TREATY:'Há um pacto entre os reinos.',NEWCOMER:'Reino novo, ainda sob proteção de iniciante.',PROTECTED:'Reino sob proteção: o ponto não pode ser atacado agora.'}
// Batida recente sobre quem está no ponto agora (uma estadia nova invalida a anterior).
function coletaBatida(p,h){return s.mail.find(m=>m.ponto&&m.action==='scout'&&m.intel&&same(m.p,p)&&m.t>=h.start)}
function coletaPonto(p){
  const minha=s.jobs.find(j=>j.kind==='hold'&&j.action==='gather'&&same(j.p,p)),x=!minha&&pontoOcupado(s,p),indo=s.jobs.find(j=>j.kind==='out'&&same(j.p,p)),pct=nodeStock(s,p,s.t),k=tile(p).k
  const estoque='<div class="cl-estoque">'+portrait(materials[k],'')+'<span><small>Estoque do ponto</small><b>'+numero(pct)+' de '+numero(nodeCapacity(p))+'</b></span><progress max="'+nodeCapacity(p)+'" value="'+pct+'"></progress></div>'
  if(minha)return coletaMedidor(minha)+btn('Chamar de volta com o que já colheu',"confirmOrder('recall',"+minha.id+")")+estoque
  if(x){
    const nome=lordOf(x.b),motivo=disputaBloqueio(s,s,x.b),b=coletaBatida(p,x.j)
    return '<div class="cl-dono">'+brasaoImg(brasaoDe(s,x.b),'cl-brasao',96,true)+'<div><small>Ponto ocupado por</small><b>'+esc(x.b.cityName||nome)+'</b><small>'+esc(nome)+' · castelo '+x.b.levels[0]+'</small></div></div>'+
      (b?'<div class="cl-dados">'+coletaCartao('Tropas vistas',b.intel.nivel>1?numero(sum(b.guard)):b.intel.faixa.map(numero).join(' a '))+coletaCartao('Carga vista',b.intel.nivel>1?numero(sum(b.intel.loot)):'Não identificada')+'</div>':'<p class="nota">Um batedor revela a tropa no ponto. O detalhe depende da sua Torre de vigia.</p>')+
      (motivo?'<div class="alert">'+coletaMotivo[motivo]+'</div>':go('Atacar o ponto',"dispatchUI('attack',["+p+"])")+btn('Enviar batedor',"dispatchUI('scout',["+p+"])"))+estoque
  }
  return estoque+(pct<1?'<p class="nota">Esgotado. O ponto se recupera aos poucos, por completo em '+secs(WORLD.regenMs)+'.</p>':'')+(indo?btn('Sua marcha chega em '+secs(indo.end-s.t),'job('+indo.id+')'):pct<1?'':go('Preparar coleta',"dispatchUI('gather',["+p+"])"))+
    '<p class="nota">A tropa marcha, fica no ponto trabalhando e volta com a carga. Um ponto ocupado pode ser atacado por outro reino.</p>'
}
// Previsão da expedição de coleta, ao escolher tropa e comandante.
function coletaPrevisao(p,a,q){
  if(tile(p).k>3)return ''
  const v=coletaPrevia(s,s,p,a,q);if(!sum(a))return '<small>Escolha ao menos um soldado.</small>'
  return '<div class="cl-dados">'+coletaCartao('Vai colher',numero(v.quantidade)+' '+goods[v.recurso].toLowerCase())+coletaCartao('Tempo no ponto',secs(v.segundos*1000))+coletaCartao('Ritmo no ponto',numero(v.porHora)+'/h')+coletaCartao('Com ida e volta',numero(v.horaCiclo)+'/h')+coletaCartao('Carga das tropas',numero(v.capacidade))+'</div>'+
    '<small>'+(v.limite==='ponto'?'O ponto tem menos do que a carga: volta quando esgotar.':v.lotado?'O ponto já está com todas as frentes de trabalho: mais gente só aumenta a carga.':'Mais soldados aumentam o ritmo e a carga.')+(territoryBonus(s,s,p)>1?' Território aliado: +'+Math.round(RULES.mapa.bonusColeta*100)+'%.':'')+'</small>'+
    '<details class="cl-tropas"><summary>Quem colhe melhor</summary>'+units.map((n,i)=>'<small>'+n+': trabalho '+numero(RULES.coleta.porTropa[i]*3600)+'/h · carga '+stats[i][4]+' por soldado</small>').join('')+'</details>'
}
// No relatório da coleta: mandar outra coluna ao mesmo ponto sem procurar no mapa de novo.
function coletaDeNovo(m){
  if(m.action!=='gather'||m.defending||tile(m.p).k>3||s.jobs.some(j=>j.p&&same(j.p,m.p))||pontoOcupado(s,m.p)||nodeStock(s,m.p,s.t)<nodeCapacity(m.p)*.25)return ''
  return go('Coletar aqui de novo',"dispatchUI('gather',["+m.p+"])")
}
// ---------- relatórios de ponto ----------
function pontoRelatorio(m){
  const local=tile(m.p).name+' · '+m.p.join(', '),rival=governors(s).find(b=>b!==s&&lordOf(b)===m.who),lado=m.defending
  const selo=(b,nome,papel)=>'<div>'+(b?brasaoImg(brasaoDe(s,b),'',96,true):portrait('map_bandit',''))+'<b>'+esc(nome)+'</b><small>'+papel+'</small></div>'
  const data='<p class="cl-data">'+dataHora(m.t)+'<br><b>'+esc(local)+'</b></p>',ver=btn('Ver local','center(['+m.p+'])')
  if(m.sighted)return ['Espião no ponto de coleta',data+'<p>A tropa no ponto viu um batedor'+(m.who?' de '+esc(m.who):'')+'. Um ataque pode vir em seguida.</p>'+ver]
  if(m.action==='scout'&&m.intel){
    const i=m.intel
    return [m.title,'<div class="rl-partes">'+selo(s,reinoNome(s),'Batedor')+'<i>›</i>'+selo(rival,m.who||'Desconhecido','No ponto')+'</div>'+data+'<div class="cl-dados">'+coletaCartao('Tropas no ponto',i.nivel>1?numero(sum(m.guard)):i.faixa.map(numero).join(' a '))+coletaCartao('Carga já colhida',i.nivel>1?numero(sum(i.loot)):'Não identificada')+coletaCartao('Castelo',i.castle)+coletaCartao('Formação',i.nivel>1?formations[i.formation].name:'Não identificada')+'</div>'+
      (i.nivel>1?'<p>'+fmt(m.guard,units)+'</p>':'')+(i.nivel>2&&i.tiers?'<p class="nota">Níveis e bônus das tropas incluídos na previsão de combate.</p>':'<p class="nota">'+spyText(i)+'</p>')+ver]
  }
  if(!m.battle)return [m.title,data+'<p>'+(m.title.startsWith('Ponto protegido')?'O reino que estava no ponto passou a ter proteção antes da chegada. A coluna voltou sem combate.':'Não havia mais ninguém no ponto. A coluna voltou sem combate.')+'</p>'+ver]
  const b=m.battle,vazio=m.title==='Ponto sem sobreviventes',ganhei=!vazio&&(lado?!b.win:b.win),c=m.carga,t=m.intelTorre,k=tile(m.p).k,q=n=>numero(n)+' '+goods[k].toLowerCase()
  const vista=t?[t.origin&&'Origem: '+t.origin.join(', '),t.castle!==undefined&&'Castelo do atacante: '+t.castle,t.formation&&'Formação: '+t.formation,t.commander&&'Comandante: '+t.commander,t.bonus!==undefined&&'Bônus de ataque: +'+t.bonus+'%'].filter(Boolean):[]
  return [m.title,'<div class="rl-partes">'+selo(s,reinoNome(s),lado?'Defesa':'Ataque')+'<i>×</i>'+selo(rival,m.who||'Desconhecido',lado?'Ataque':'Defesa')+'</div><div class="cl-resultado '+(ganhei?'vitoria':'derrota')+'">'+(vazio?'Ninguém restou':ganhei?'Vitória':'Derrota')+'</div>'+data+
    '<div class="cl-dados">'+coletaCartao('Sobreviventes',numero(sum(m.a)))+coletaCartao('Feridos',numero(sum(m.wounds)))+coletaCartao('Mortos',numero(sum(m.loss)))+coletaCartao('Tropa inimiga',numero(sum(m.guard)))+'</div>'+
    leituraTatica(m)+'<p>Sua tropa · '+fmt(m.original||m.a,units)+'<br>Inimigo · '+fmt(m.guard,units)+'</p>'+
    (lado?'<div class="cl-carga">'+(c.continua?'<b>A tropa continua no ponto.</b><small>Colhido até o ataque: '+q(c.colhido)+'. Preservado: '+q(c.preservado)+'.'+(c.preservado<c.colhido?' O que não coube em quem sobrou voltou ao ponto.':'')+'</small>':'<b>'+(sum(m.a)?'Os sobreviventes voltam com '+q(c.preservado)+'.':'Ninguém voltou de pé do ponto.')+'</b><small>Colhido até o ataque: '+q(c.colhido)+'. Levado pelo inimigo: '+q(c.tomado||0)+'.'+(c.preservado+(c.tomado||0)<c.colhido?' O resto ficou no ponto.':'')+'</small>')+'</div>':
      '<div class="cl-carga">'+(b.win?'<b>'+(m.ocupou?'Sua tropa ocupou o ponto e continua a coleta.':'Sua tropa está voltando.')+'</b><small>Tomado do defensor: '+q(sum(m.loot))+'.</small>':'<b>O defensor manteve o ponto.</b><small>Seus sobreviventes estão voltando.</small>')+'</div>')+
    (vista.length?'<div class="cl-carga"><b>O que o farol identificou</b>'+vista.map(v=>'<small>'+esc(v)+'</small>').join('')+'</div>':lado&&t?'<p class="nota">Um farol mais alto identifica origem, formação e comandante de quem ataca.</p>':'')+
    '<details class="battle-log"><summary>Rodada a rodada</summary>'+b.log.map((r,n)=>'<small>Rodada '+(n+1)+': atacantes '+Number(r[0])+' · defensores '+Number(r[1])+'</small>').join('')+'</details>'+
    (sum(m.wounds)?go('Hospital','buildingUI(3)'):'')+ver]
}
// ---------- mapa ----------
// Tropa acampada no ponto: carroça, estandarte de quem ocupa e, só para as minhas, o andamento.
function coletaNaTela(p){const [u,v]=project(p),[cx,cy]=cams[1];return z>=.16&&Math.abs(u-cx)<W/2/z+60&&Math.abs(v-cy)<H/2/z+60}
function coletaNoMapa(b,j){
  const [u,v]=project(j.p);if(!coletaNaTela(j.p))return
  const minha=b===s,cor=minha?'#ffdc74':allied(s,b)?'#7cdbdb':'#ff8a6a'
  g.save();g.strokeStyle=cor;g.lineWidth=2.4;g.globalAlpha=.9;g.beginPath();g.ellipse(u,v+22,46,21,0,0,7);g.stroke();g.restore()
  if(z>=.24&&!coletaVida(b,j,minha?coletaEstado(s,j):null)){ground(u+30,v+32,34);stamp('march_supply',u+30,v+34,40,false)}
  mapaEstandarte(b,u-34,v+36,64)
  if(!minha)return
  const e=coletaEstado(s,j),f=Math.max(0,Math.min(1,e.colhido/Math.max(1,e.meta)))
  rect('#160f08d9',u-27,v+44,54,8);rect('#dfbe6a',u-25,v+46,50*f,4)
}
