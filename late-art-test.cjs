const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const sources=vm.runInNewContext(fs.readFileSync('out/textures.js','utf8')+'\nsources')
const file=fs.readFileSync('sprites.js','utf8')
const ctx=vm.createContext({typeOf:i=>i,textures:new Map(Object.entries(sources)),console})
vm.runInContext(file.slice(file.indexOf('const sites ='),file.indexOf('// Contextual assets.')).replace(/const civic = \[[\s\S]*?\n\]/,'const civic=[]'),ctx)
const run=s=>vm.runInContext(s,ctx)
for(let i=0;i<16;i++){
 let prev
 for(let l=1;l<=40;l++){
  const id=run('site('+i+','+l+')')
  assert.ok(sources[id],id)
  if(![0,12,13].includes(i) && l<=20 && l%2===1 && l>1)assert.notEqual(id,prev)
  prev=id
 }
}
assert.equal(Object.keys(sources).filter(id=>/^era\d\d_/.test(id)).length,160)
console.log('All 16 buildings across 40 levels have valid art; 160 original progression sprites, 10 distinct eras (castelo, muro e farol usam a fortaleza).')
