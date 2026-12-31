'use strict'
// Auditoria local de um intervalo fechado. Nunca publicar os titulares no painel.
// Cada chave identifica conta e unidade. Acumuladores exatos, inclusive para reservas.
const materiais=['madeira','comida','pedra','ferro']
function inteiro(v){
  if(typeof v==='number'&&Number.isSafeInteger(v))return BigInt(v)
  if(typeof v==='string'&&/^-?\d+$/.test(v))return BigInt(v)
  throw Error('Saldo inválido')
}
function somar(livro,chave,n){
  const x=inteiro(livro[chave]??0)+inteiro(n)
  if(x)livro[chave]=String(x)
  else delete livro[chave]
}
function vetor(livro,chave,d){
  if(!Array.isArray(d)||d.length!==4)throw Error('Vetor inválido')
  materiais.forEach((k,i)=>somar(livro,chave+'/'+k,d[i]))
}
function posicoes(core,w){
  const titulares={},reino={}
  function anotar(dono,saldos){
    for(const [conta,n] of Object.entries(saldos)){
      somar(titulares,dono+'/'+conta,n)
      somar(reino,conta,n)
    }
  }
  core.governors(w).forEach((b,i)=>{
    if(b.fora)return
    const s={},itens=core.posicaoItens([b]),valores=core.posicaoValores([b],[])
    vetor(s,'caixa',b.r)
    vetor(s,'estoque',b.stock)
    vetor(s,'tributo',core.taxes(b,b.t))
    vetor(s,'reserva',itens.reserva)
    for(const k of ['mochila','correio'])for(const [id,n] of Object.entries(itens[k]))somar(s,k+'/'+id,n)
    for(const k of ['carteira','divida','merito'])somar(s,k,valores[k])
    for(const [tipo,d] of Object.entries(core.posicaoMarchas([b]).cargas))vetor(s,'marcha/'+tipo,d)
    anotar('cidade/'+i,s)
  })
  for(const [i,a] of Object.entries(w.alliances?.list||{})){
    if(!a?.fundo)continue
    const s={}
    vetor(s,'fundo',a.fundo)
    anotar('alianca/'+i,s)
  }
  return {titulares,reino}
}
const estoque=causa=>['tributo','arrecadacao'].includes(causa)?'tributo':'estoque'
const carga=causa=>['taxa/caravana','devolucao/jazida','teto/jazida'].includes(causa)?null:'marcha/'+causa.split('/')[1]
// O agregado diário só permite conciliar o reino. Comparar duas leituras
// dentro da mesma janela. Não confundir movimento com diagnóstico de custo.
function movimentos(p){
  const s={}
  const ler=(k,l)=>vetor(s,k,materiais.map(x=>l[x]))
  for(const g of [p,...Object.values(p.outrasOrigens)]){
    for(const l of g.fluxos)ler('caixa',l)
    for(const l of g.estoques)ler(estoque(l.causa),l)
    for(const l of g.reservas)ler('reserva',l)
    for(const l of g.marchas)if(carga(l.causa))ler(carga(l.causa),l)
    for(const l of g.itens)somar(s,l.conta+'/'+l.id,l.quantidade)
    for(const l of g.valores){
      if(l.conta==='fundo')ler('fundo',l)
      else if(['carteira','divida','merito'].includes(l.conta))somar(s,l.conta,l.quantidade)
    }
  }
  return s
}
function residuos(inicio,fim,creditos,debitos={}){
  const chaves=new Set([inicio,fim,creditos,debitos].flatMap(Object.keys))
  const erros=[]
  for(const k of chaves){
    const delta=inteiro(fim[k]??0)-inteiro(inicio[k]??0)-inteiro(creditos[k]??0)+inteiro(debitos[k]??0)
    if(delta)erros.push({conta:k,diferenca:String(delta)})
  }
  return erros
}
module.exports={posicoes,movimentos,residuos,somar,vetor,estoque,carga}
