// Motor central de modificadores. Todo bônus permanente ou temporário é declarado aqui, uma única vez,
// com um identificador por fonte. As regras pedem o resultado; a tela lista as mesmas fontes.
// Somas ('producao','ataque','defesa') partem de zero; fatores ('carga', 'tempo_*') multiplicam a base.
const SOMAS={
  producao:[
    {id:'vip',nome:'Benefício VIP',valor:s=>vipProducao(s)},
    {id:'pesquisa_economia',nome:'Pesquisa de economia',valor:s=>economyBonus(s.tech[1])},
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
    {id:'cargo_real',nome:'Cargo na corte',valor:s=>royalDefense(s)},
    {id:'pesquisa_doutrina',nome:'Pesquisa de doutrina',valor:s=>doctrineBonus(s.tech[2])},
    {id:'alianca_guerra',nome:'Aliança: doutrina de guerra',valor:s=>.01*(s.ally?.[0]||0)},
    {id:'equipamento',nome:'Equipamento',valor:s=>gearBonus(s,1)},
    {id:'bonus_defesa',nome:'Juramento da Guarda (temporário)',valor:(s,c)=>buffBonus(s,'defesa',c?.at)},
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
    {id:'cargo_real',nome:'Cargo na corte',fator:s=>royalCargo(s)},
    {id:'pesquisa_logistica',nome:'Pesquisa de logística',fator:s=>1+.05*logisticsExtra(s.tech[0])},
    {id:'equipamento',nome:'Equipamento',fator:s=>1+gearBonus(s,3)},
    {id:'comandante_breno',nome:'Breno no comando da marcha',fator:(s,j)=>j?.q==='Breno'?1+skill(s,1)*3:1},
  ],
}
// Tempos: estudo e cargo real arredondam em duas etapas (regra mantida das versões anteriores).
const TEMPOS={build:'Obra',tech:'Pesquisa',train:'Treino',march:'Marcha',heal:'Cura'}
function modifierSum(s,chave,ctx?){return SOMAS[chave].reduce((a,m)=>a+m.valor(s,ctx),0)}
function modifierApply(s,chave,base,ctx?){return FATORES[chave].reduce((v,m)=>v*m.fator(s,ctx),base)}
function modifierTime(s,kind,sec){
  if(!(sec>0))return sec
  sec=Math.max(1,Math.ceil(sec*studyFactor(s,kind)))
  const real=royalTimeFactor(s,kind)
  return real<1?Math.max(1,Math.ceil(sec*real)):sec
}
// Lista para a tela: só o que está valendo agora (sem bônus de comandante de uma marcha específica).
function activeModifiers(s){
  const out:{alvo:string,id:string,nome:string,pct:number}[]=[]
  const add=(alvo,id,nome,v)=>{if(Math.abs(v)>1e-9)out.push({alvo,id,nome,pct:Math.round(v*1000)/10})}
  for(const [chave,alvo] of [['producao','Produção'],['ataque','Ataque'],['defesa','Defesa']])for(const m of SOMAS[chave])add(alvo,m.id,m.nome,m.valor(s))
  for(const m of FATORES.carga)add('Carga das marchas',m.id,m.nome,m.fator(s)-1)
  for(const kind in TEMPOS){
    add('Tempo de '+TEMPOS[kind].toLowerCase(),'pesquisa_'+kind,'Estudos da Academia',studyFactor(s,kind)-1)
    add('Tempo de '+TEMPOS[kind].toLowerCase(),'cargo_real','Cargo na corte',royalTimeFactor(s,kind)-1)
  }
  return out
}
