// Curva, travas compartilhadas e compatibilidade de edifícios anteriores.
{
  const assert=require('node:assert/strict')
  for(let n=1;n<=MAX_LEVEL;n++){
    const ganhos=marcosCastelo(n)
    assert(ganhos.every(Boolean))
    const c=levelCost(0,n)
    assert(c.cost.every(v=>Number.isSafeInteger(v)&&v>=0)&&c.sec>0)
    for(const [i,l] of castleNeeds(n))assert(l<n&&UNLOCKS[i].nivel<n,n+' exige '+names[i])
    for(let i=1;i<names.length;i++){
      const s={levels:[n],jobs:[]}
      assert.equal(castleLock(s,i),UNLOCKS[i].nivel>n?UNLOCKS[i].nivel:0)
      s.levels[i]=1
      assert.equal(castleLock(s,i),0)
    }
  }
  assert.equal(UNLOCKS[8].nivel,5)
  assert.equal(UNLOCKS[FERRARIA].nivel,6)
  assert.equal(UNLOCKS[SALAO].nivel,12)
  console.log('40 níveis OK')
}
