// Motor central de modificadores. Todo bônus permanente ou temporário é declarado aqui, uma única vez,
// com um identificador por fonte. As regras pedem o resultado; a tela lista as mesmas fontes.
// Somas ('producao','ataque','defesa') partem de zero; fatores ('carga', 'tempo_*') multiplicam a base.
const SOMAS={
  producao:[
    {id:'vip',nome:'Benefício VIP',valor:s=>vipProducao(s)},
    {id:'pesquisa_economia',nome:'Pesquisa de economia',valor:s=>economyBonus(s.tech[1])},
    {id:'pesquisa_producao',nome:'Produção avançada',valor:s=>estudo(s,'producao')},
    {id:'pesquisa_recurso',nome:'Estudo do recurso',valor:(s,c)=>c?.k===undefined?0:estudo(s,'recurso'+c.k)},
    {id:'alianca_colheita',nome:'Aliança: colheita comum',valor:s=>.02*(s.ally?.[1]||0)},
    {id:'equipamento',nome:'Equipamento',valor:s=>gearBonus(s,2)},
    {id:'bonus_producao',nome:'Bênção da Colheita (temporário)',valor:s=>buffBonus(s,'producao')},
  ],
  ataque:[
    {id:'cargo_real',nome:'Cargo na corte',valor:s=>royalAttack(s)},
    {id:'pesquisa_doutrina',nome:'Pesquisa de doutrina',valor:s=>doctrineBonus(s.tech[2])},
    {id:'alianca_guerra',nome:'Aliança: doutrina de guerra',valor:s=>.01*(s.ally?.[0]||0)},
    {id:'equipamento',nome:'Equipamento',valor:s=>gearBonus(s,0)},
    {id:'bonus_ataque',nome:'Estandarte de Guerra (temporário)',valor:s=>buffBonus(s,'ataque')},
    {id:'comandante_lia',nome:'Lia no comando da marcha',valor:(s,j)=>j?.q==='Lia'?skill(s,0):0},
  ],
  defesa:[
    {id:'conselho',nome:'Fortificação e domínio',valor:(s,c)=>defesaCasa(s,c?.at??s.t,c?.cidade??!c)},
    {id:'cargo_real',nome:'Cargo na corte',valor:s=>royalDefense(s)},
    {id:'pesquisa_doutrina',nome:'Pesquisa de doutrina',valor:s=>doctrineBonus(s.tech[2])},
    {id:'alianca_guerra',nome:'Aliança: doutrina de guerra',valor:s=>.01*(s.ally?.[0]||0)},
    {id:'equipamento',nome:'Equipamento',valor:s=>gearBonus(s,1)},
    {id:'bonus_defesa',nome:'Juramento da Guarda (temporário)',valor:(s,c)=>buffBonus(s,'defesa',c?.at)},
    {id:'pesquisa_guarnicao',nome:'Guarnição (só na própria cidade)',valor:(s,c)=>c?.cidade?estudo(s,'guarnicao'):0},
    {id:'comandante_iris',nome:'Iris na defesa (quando em casa)',valor:s=>s.jobs.some(j=>j.q===officers[2])?0:skill(s,2)},
  ],
}
// Um bônus vale enquanto o instante avaliado for anterior ao fim registrado em s.buffs.
function buffBonus(s,k,at=s.t){return (s.buffs?.[k]||0)>at?RULES.bonus[k].pct:0}
function validBuffs(s){
  const b=s.buffs
  return b===undefined||!!b&&typeof b==='object'&&!Array.isArray(b)&&Object.entries(b).every(([k,v])=>
    Object.hasOwn(RULES.bonus,k)&&Number.isSafeInteger(v)&&Number(v)>=0&&Number(v)<=s.t+RULES.bonus[k].tetoHoras*3600000)
}
const royalTimeFactor=(s,kind)=>royalActive(s)&&s.royalRole===({march:1,train:2,build:3,tech:4})[kind]?.9:1
const FATORES={
  carga:[
    {id:'legado_carga',nome:'Estrada dos mercadores',fator:s=>1+legadoBonus(s,'carga')},
    {id:'cargo_real',nome:'Cargo na corte',fator:s=>royalCargo(s)},
    {id:'pesquisa_logistica',nome:'Pesquisa de logística',fator:s=>1+.05*logisticsExtra(s.tech[0])},
    {id:'pesquisa_carrocas',nome:'Carroças reforçadas',fator:s=>1+estudo(s,'carga')},
    {id:'equipamento',nome:'Equipamento',fator:s=>1+gearBonus(s,3)},
    {id:'comandante_breno',nome:'Breno no comando da marcha',fator:(s,j)=>j?.q==='Breno'?1+skill(s,1)*3:1},
  ],
}
// Tempos: estudo e cargo real arredondam em duas etapas (regra mantida das versões anteriores).
const TEMPOS={build:'Obra',tech:'Pesquisa',train:'Treino',march:'Marcha',heal:'Cura'}
// Laço simples: a simulação de uma ausência longa passa aqui centenas de milhares de vezes.
function modifierSum(s,chave,ctx?){const l=SOMAS[chave];let a=0;for(let i=0;i<l.length;i++)a+=l[i].valor(s,ctx);return a}
function modifierApply(s,chave,base,ctx?){return FATORES[chave].reduce((v,m)=>v*m.fator(s,ctx),base)}
function modifierTime(s,kind,sec){
  if(!(sec>0))return sec
  sec=Math.max(1,Math.ceil(sec*studyFactor(s,kind)))
  const ramo=['tech','build','train'].indexOf(kind)
  if(ramo>=0&&s.region?.conselho)sec=Math.ceil(sec*(1-nivelCasa(s.region.conselho,ramo,s.t)*conselhoCfg.taxa/100))
  const legado=legadoBonus(s,kind)
  if(legado)sec=Math.max(1,Math.ceil(sec*(1-legado)))
  const real=royalTimeFactor(s,kind)
  return real<1?Math.max(1,Math.ceil(sec*real)):sec
}
// Lista para a tela: só o que está valendo agora (sem bônus de comandante de uma marcha específica).
function activeModifiers(s){
  const out:{alvo:string,id:string,nome:string,pct:number}[]=[]
  const add=(alvo,id,nome,v)=>{if(Math.abs(v)>1e-9)out.push({alvo,id,nome,pct:Math.round(v*1000)/10})}
  for(const [chave,alvo] of [['producao','Produção'],['ataque','Ataque'],['defesa','Defesa']])for(const m of SOMAS[chave])add(alvo,m.id,m.nome,m.valor(s))
  for(const m of FATORES.carga)add('Carga das marchas',m.id,m.nome,m.fator(s)-1)
  // Estudos com efeito próprio que não passam pelas listas acima.
  for(const k in ESTUDO_EFEITOS)if(!['producao','carga'].includes(k)){const f=ESTUDO_EFEITOS[k],n=estudo(s,k);if(n&&f.unidade!=='nivel')add(f.texto[0].toUpperCase()+f.texto.slice(1),'estudo_'+k,ACADEMIA[ESTUDO_FONTES[k][0][0]].nome,f.sinal*n)}
  for(const kind in TEMPOS){
    const ramo=['tech','build','train'].indexOf(kind)
    if(ramo>=0)add('Tempo de '+TEMPOS[kind].toLowerCase(),'conselho_'+kind,conselhoCfg.estudos[ramo],-nivelCasa(s.region?.conselho,ramo,s.t)*conselhoCfg.taxa/100)
    add('Tempo de '+TEMPOS[kind].toLowerCase(),'legado_'+kind,'Obra do reino',-legadoBonus(s,kind))
    add('Tempo de '+TEMPOS[kind].toLowerCase(),'pesquisa_'+kind,'Estudos da Academia',studyFactor(s,kind)-1)
    add('Tempo de '+TEMPOS[kind].toLowerCase(),'cargo_real','Cargo na corte',royalTimeFactor(s,kind)-1)
  }
  return out
}
