// cat core.js retomada-safra-test.js | node
{
  const assert = require('node:assert/strict')
  const salvar = w => migrate(JSON.parse(JSON.stringify(w)))
  const saldos = w => [w.t,w.r,w.stock,w.held,w.levels,w.jobs,w.inventory,w.foodCarry||0]
  // Lotes isolados sem tropas, estudo ou VIP. A referência por hora vem da série 0.83.0.
  const s = pioneerWorld(123456789)
  s.vip.ativoAte = 0
  s.levels[0] = s.levels[1] = s.levels[5] = 30
  const inicio = s.t
  for (const horas of [1,12,24]) {
    accrueStock(s,inicio+horas*HOURU)
    for (const [k,i,porHora] of [[0,1,9959],[1,5,12072]]) {
      assert.equal(s.held[i],porHora*Math.min(horas,12)*HOURU)
      assert.equal(s.stock[k],s.held[i])
    }
  }
  // Partida nova com obra paga. Restaurar antes e depois do evento, inclusive no mesmo ms.
  const a = pioneerWorld(inicio)
  ensureLayout(a)
  act(a,'build',{i:1,lot:suggestParcel(a,1)})
  assert.equal(a.jobs.length,1)
  const fim = a.jobs[0].end
  let b = salvar(a)
  simulate(a,fim+HOURU*12)
  for (const t of [fim-1,fim,fim,fim+1,fim+13337,a.t,a.t]) {
    simulate(b,t)
    const anterior = structuredClone(saldos(b))
    b = salvar(b)
    assert.ok(valid(b))
    assert.deepEqual(saldos(b),anterior)
  }
  assert.equal(b.levels[1],1)
  assert.ok(b.stock[0]>0)
  assert.deepEqual(saldos(a),saldos(b))
  console.log('Safra · duas taxas, tetos de 12 h e sete retomadas após iniciar obra OK')
}
{
  const assert = require('node:assert/strict')
  const rival = {base:[0,0]}
  const w = pioneerWorld(0)
  let jazidas = 0
  // Varredura exaustiva como oráculo, incluindo empates e mudança de posição do mesmo rival.
  for (const [x,y] of [...seats,[0,0],[size-1,size-1],first,home]) {
    rival.base[0]=x
    rival.base[1]=y
    const esperado=[]
    for(let i=x-7;i<=x+7;i++)for(let j=y-7;j<=y+7;j++){
      const p=[i,j], {k,l}=tile(p)
      if(k>=0&&k<=5)esperado.push({p,k,l,chave:String(p),dist:Math.hypot(i-x,j-y)})
    }
    const obtido=pontosRival(rival)
    assert.deepEqual(obtido,esperado)
    assert.equal(pontosRival(rival),obtido)
    for(const q of obtido)if(q.k<4){
      drawNode(w,q.p,nodeCapacity(q.p),0)
      assert.equal(estoqueJazida(w,q.chave,0,capacidadeTerreno(q)),0)
      assert.equal(estoqueJazida(w,q.chave,WORLD.regenMs,capacidadeTerreno(q)),nodeCapacity(q.p))
      jazidas++
    }
  }
  assert.ok(jazidas>0)
  console.log('Busca de rivais OK · posições',seats.length+4,'jazidas visitadas',jazidas)
}
