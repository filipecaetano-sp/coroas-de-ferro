const fs=require('fs'),vm=require('vm'),assert=require('assert')
const core=fs.readFileSync('core.js','utf8'),sprites=fs.readFileSync('sprites.js','utf8'),art=fs.readFileSync('art.js','utf8')
const fort=sprites.slice(sprites.indexOf('const fortEnds'),sprites.indexOf('function fortRange'))
const fn=art.slice(art.indexOf('function fortressParts()'),art.indexOf('function drawFortressLayer'))
const ctx={console}
vm.createContext(ctx)
vm.runInContext(core+'\n'+fort+'\nlet s=pioneerWorld(100000);const constructionPhase=()=>0;let fortressCache={key:""};\n'+fn+'\nthis.getParts=()=>fortressParts();this.setLevel=l=>{s.levels[12]=l;s.jobs=[];fortressCache={key:""}};',ctx)
for(const lv of [1,6,12,20,27,33,40]){
  ctx.setLevel(lv);const c=ctx.getParts(),p=[...c.back,...c.front]
  const tw=p.filter(x=>!x.wall&&!x.gate),ws=p.filter(x=>x.wall),g=p.find(x=>x.gate)
  assert(tw.length>=21&&tw.length<=34,'torres lv'+lv+': '+tw.length)
  assert(ws.length>=10,'muralhas lv'+lv+': '+ws.length)
  assert(tw.every(x=>x.w===132&&x.stretch===1.18),'dimensao torre constante lv'+lv)
  assert(g.w===270&&g.stretch===1.28&&g.front,'portao constante lv'+lv)
  assert(ws.every(x=>x.stretch===1.72&&x.w>=55&&x.w<=130),'muralha constante lv'+lv)
  assert(new Set(tw.map(x=>x.x+','+x.y)).size===tw.length,'torre duplicada lv'+lv)
  assert(p.every(x=>/^((tower|wall|gate)_(1[0-2]|[1-9]))$/.test(x.id)),'id invalido lv'+lv)
  console.log('lv',lv,'torres',tw.length,'muralhas',ws.length,'front',c.front.length,'back',c.back.length)
}
console.log('FORTRESS_PARTS_OK')
