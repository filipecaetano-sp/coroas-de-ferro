// O teto local não confisca mercadorias. Uma expedição sempre pode voltar com sua carga.
// Estoque de giro por material, com espaço para as obras grandes mesmo sem maximizar o Armazém.
const giroPorCastelo=Array.from({length:MAX_LEVEL+1},(_,nivel)=>{
  const a=RULES.abastecimento,obra=levelCost(0,Math.min(MAX_LEVEL,nivel+1)).cost
  return a.minimo.map((v,k)=>v+Math.ceil(obra[k]*a.obras[k]))
})
function limiteLocal(s,k){
  return giroPorCastelo[s.levels[0]][k]+protectedAt(s.levels[4]||0)*RULES.abastecimento.protecao[k]
}
function espacoLocal(s,k){return Math.max(0,limiteLocal(s,k)-s.r[k]-(s.pending?.[k]||0))}
function remessasLivres(s){
  return RULES.abastecimento.cargaDiaria-(s.remessas?.dia===periodDay(s.t)?s.remessas.horas:0)
}
// Campos opcionais. A ausência significa nenhuma compra e nenhum carregamento usado hoje.
// Cada nova contratação paga uma semana inteira. Abrir o jogo ou mudar de semana não renova nada.
function legadoBonus(s,alvo){
  const l=s.legado,m=RULES.legado
  return l&&s.t<l.ate&&m.projetos[l.i]?.alvo===alvo?m.desconto:0
}
function legadoPlano(s,i){
  const m=RULES.legado,p=m.projetos[i],obras=s.legado?.obras||[0,0,0],custo=p.custo.slice()
  const falta=custo.map((v,k)=>Math.max(0,v-s.r[k]))
  const espera=Math.max(0,(s.legado?.ate||0)-s.t)
  return {custo,falta,espera,etapa:obras[i],disponivel:s.levels[0]>=m.castelo&&!espera&&!sum(falta)}
}
function legadoInveste(s,i){
  const m=RULES.legado
  check(Number.isInteger(i)&&i>=0&&i<m.projetos.length,'INVALID')
  const p=legadoPlano(s,i)
  check(s.levels[0]>=m.castelo,'REQUIREMENT')
  check(!p.espera,'QUEUE_BUSY')
  check(!sum(p.falta),'INSUFFICIENT_RESOURCES')
  const obras=s.legado?.obras.slice()||m.projetos.map(()=>0)
  obras[i]=Math.min(m.etapas,obras[i]+1)
  book(s,p.custo.map(v=>-v),'Legado · '+m.projetos[i].nome)
  s.legado={versao:1,i,ate:s.t+m.dias*86400000,obras}
}
function validaLegado(s){
  const l=s?.legado,m=RULES.legado,r=s?.remessas
  if(r!==undefined&&(!r||!Number.isSafeInteger(r.dia)||r.dia<0||r.dia>periodDay(s.t)||
    !Number.isSafeInteger(r.horas)||r.horas<1||r.horas>RULES.abastecimento.cargaDiaria))return false
  return l===undefined||!!l&&l.versao===1&&s.levels?.[0]===m.castelo&&Number.isInteger(l.i)&&l.i>=0&&l.i<m.projetos.length&&
    Number.isSafeInteger(l.ate)&&l.ate>=0&&l.ate<=s.t+m.dias*86400000&&Array.isArray(l.obras)&&l.obras.length===m.projetos.length&&
    m.projetos.every((_,i)=>Number.isInteger(l.obras[i])&&l.obras[i]>=0&&l.obras[i]<=m.etapas)&&l.obras[l.i]>0
}
