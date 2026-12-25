// Fixed, irregular curtain wall, surrounding both surveyed and unsurveyed
// districts. Buildable, traversable and revealed ground share this geometry.
const gridCount=104, cellX=32, cellY=20, terrainW=7800, terrainH=4900
const cityMid=gridCount/2, CITY_LAYOUT_REVISION=4, oldGridCount=26, oldShift=(gridCount-oldGridCount)/2
const parcelSizes=[5,2,3,2,2,2,2,1,3,2,2,3,2,2,2,1]
const parcelName=i=>i===0?'Salão do trono':i===12?'Perímetro defensivo':(['','Pequena','Média','Grande'][parcelSizes[i]]||'Grande')
const cityOutline=[[18,7],[42,7],[42,10],[60,10],[60,16],[70,16],[70,30],[76,30],[76,50],[69,50],[69,67],[57,67],[57,74],[34,74],[34,70],[17,70],[17,61],[7,61],[7,45],[11,45],[11,27],[18,27]].map(p=>p.map(v=>Math.round(cityMid+(v-40)*1.34)))
const gateCorner=[69,67].map(v=>Math.round(cityMid+(v-40)*1.34)),cityBridges=[20,37,54,70,88],cityPond=[cityMid+15.5,cityMid-11.5]
function cityDistrict(level){return Math.max(0,Math.min(15,Math.floor((Math.max(1,Number(level)||1)-10)/2)))}
function cityRadius(level){return 17+Math.floor(34*cityDistrict(level)/15)}
function cityBounds(level){const r=cityRadius(level)+5;return {lo:Math.max(3,cityMid-r),hi:Math.min(gridCount-3,cityMid+r),r}}
function nextCityUnlock(level){return level>=40?null:Math.max(12,2*(Math.floor(level/2)+1))}
function parcelPoint(u,v){return [(u-v)*cellX-55,(u+v-gridCount)*cellY]}
function parcelInverse(x,y){const a=(x+55)/cellX,b=y/cellY+gridCount;return [(a+b)/2,(b-a)/2]}
function pointInCity(u,v){
 let inside=false
 for(let i=0,j=cityOutline.length-1;i<cityOutline.length;j=i++){
  const [a,b]=cityOutline[i],[c,d]=cityOutline[j]
  if((b>v)!==(d>v)&&u<(c-a)*(v-b)/(d-b)+a)inside=!inside
 }
 return inside
}
function cityInside(u,v){return [[-.75,-.75],[.75,-.75],[-.75,.75],[.75,.75]].every(([a,b])=>pointInCity(u+a,v+b))}
function cityStreamU(v){return cityMid-17.6+2.6*Math.sin((v-8)*.14)+1.25*Math.sin(v*.31)}
function cityStreamHalf(v){return .68+.18*(1+Math.sin(v*.21+.2))}
function cityWater(u,v){return Math.abs(u-cityStreamU(v))<cityStreamHalf(v)+.7||((u-cityPond[0])/3.1)**2+((v-cityPond[1])/2.5)**2<1}
function cityCrossing(u,v){return cityBridges.some(b=>Math.abs(v-b)<=.5)&&Math.abs(u-cityStreamU(v))<cityStreamHalf(v)+1.4}
function cityMeasure(u,v){
 const a=u-cityMid,b=v-(cityMid-1),t=Math.atan2(b,a)
 return Math.hypot(a,b)/(1+.11*Math.sin(3*t+.65)+.065*Math.cos(5*t-1)+.045*Math.sin(8*t+.3))
}
const cityGroundCells=[],cityRevealThresholds=[]
for(let u=0;u<gridCount;u++)for(let v=0;v<gridCount;v++){
 if(cityInside(u+.5,v+.5)&&!cityWater(u+.5,v+.5))cityGroundCells.push({u,v,d:cityMeasure(u+.5,v+.5)})
}
const cityDistances=cityGroundCells.map(p=>p.d).sort((a,b)=>a-b)
// Initial settlement and fifteen equal-ish area increments. The field expands
// organically by distance, not by moving the wall. Last stage opens all ground.
const initialGround=Math.min(cityDistances.length-16,Math.max(1050,Math.floor(cityDistances.length*.17)))
for(let d=0;d<=15;d++)cityRevealThresholds.push(d===15?Math.max(...cityDistances)+2:cityDistances[Math.min(cityDistances.length-1,Math.floor(initialGround+(cityDistances.length-1-initialGround)*d/15))]+.00001)
function cityRevealRadius(level){return cityRevealThresholds[cityDistrict(level)]}
function cityVisible(u,v,level){return level>=40||cityMeasure(u,v)<=cityRevealRadius(level)}
const cityBuildMask=new Uint8Array(gridCount*gridCount).fill(255),cityWalkMask=new Uint8Array(gridCount*gridCount).fill(255),cityLotsByDistrict=Array(16).fill(0)
function unlockDistrict(d){const i=cityRevealThresholds.findIndex(r=>d<=r);return i<0?15:i}
for(let u=0;u<gridCount;u++)for(let v=0;v<gridCount;v++){
 const a=u+.5,b=v+.5,key=u*gridCount+v
 if(!cityInside(a,b))continue
 const dist=unlockDistrict(cityMeasure(a,b)),water=cityWater(a,b)
 if(!water){cityBuildMask[key]=dist;for(let l=dist;l<16;l++)cityLotsByDistrict[l]++}
 if(!water||cityCrossing(a,b))cityWalkMask[key]=dist
}
function cityCell(u,v,level=40,walk=false){
 if(!Number.isInteger(u)||!Number.isInteger(v)||u<0||v<0||u>=gridCount||v>=gridCount)return false
 return (walk?cityWalkMask:cityBuildMask)[u*gridCount+v]<=cityDistrict(level)
}
function parcelGround(u,v,level=40){return cityCell(u,v,level)}
function cityWalkable(u,v,level=40){return cityCell(u,v,level,true)}
function cityUnlockedLots(level){return cityLotsByDistrict[cityDistrict(level)]}
function requiredCityLevel(u,v){if(!parcelGround(u,v,40))return null;if(parcelGround(u,v,1))return 1;for(let l=12;l<=40;l+=2)if(parcelGround(u,v,l))return l;return null}
function parcelCells(i,p){const out=[],n=parcelSizes[i];for(let a=0;a<n;a++)for(let b=0;b<n;b++)out.push([p[0]+a,p[1]+b]);return out}
function parcelActive(s,i){return s.levels[i]>0||s.jobs.some(j=>j.kind==='build'&&j.i===i)}
const desiredSites=[[-55,-128],[-330,100],[250,-128],[-330,-175],[290,-285],[-245,335],[255,335],[430,110],[-55,-340],[-515,35],[-370,230],[390,240],[-55,325],[-360,-350],[-440,-190],[110,160]]
const parcelDefaults=desiredSites.map(([x,y],i)=>parcelInverse(x,y).map(v=>Math.round(v-parcelSizes[i]/2)))
const throneLot=parcelDefaults[0]
function parcelFit(s,i,p){
 if(!Array.isArray(p)||p.length!==2||!p.every(Number.isInteger)||!Number.isInteger(i)||i<0||i>=parcelSizes.length)return false
 if(i===0&&(p[0]!==throneLot[0]||p[1]!==throneLot[1]))return false
 const cells=parcelCells(i,p)
 if(!cells.every(([u,v])=>parcelGround(u,v,s.levels[0])))return false
 return !s.layout.some((q,k)=>k!==i&&q&&parcelActive(s,k)&&cells.some(([u,v])=>u>=q[0]&&v>=q[1]&&u<q[0]+parcelSizes[k]&&v<q[1]+parcelSizes[k]))
}
function suggestParcel(s,i,preferred=parcelDefaults[i]){
 if(i===0)return parcelFit(s,0,throneLot)?throneLot.slice():null
 const n=parcelSizes[i],p=preferred.map(v=>Math.max(0,Math.min(gridCount-n,Math.round(v))))
 if(parcelFit(s,i,p))return p
 let best=null,dist=Infinity
 for(let u=0;u<=gridCount-n;u++)for(let v=0;v<=gridCount-n;v++){
  const d=(u-p[0])**2+(v-p[1])**2
  if(d<dist&&parcelFit(s,i,[u,v])){dist=d;best=[u,v]}
 }
 return best
}
function legacyGround(u,v){
 if(!Number.isInteger(u)||!Number.isInteger(v)||u<0||v<0||u>=26||v>=26)return false
 return [[u,v],[u+1,v],[u,v+1],[u+1,v+1]].every(([a,b])=>{
  const x=(a-b)*cellX-55,y=(a+b-26)*cellY
  return x>=-385&&x<=280&&Math.abs(y)<=490&&(Math.abs(y)<380||(x>=-235&&x<=155))
 })
}
function legacyWardGround(u,v,level){
 const r=14+Math.floor(24*cityDistrict(level)/15),lo=40-r,hi=40+r
 return u>=lo+1&&v>=lo+1&&u<hi-1&&v<hi-1
}
function migrateCityLayout(s){
 if(s.layout===undefined||s.cityLayoutRevision===CITY_LAYOUT_REVISION)return false
 const rev=s.cityLayoutRevision
 if(![undefined,2,3].includes(rev)||!Array.isArray(s.layout)||s.layout.length!==names.length)throw Error('SAVE')
 const oldSizes=[rev===2||rev===3?5:3,...parcelSizes.slice(1)],old=s.layout.map(p=>Array.isArray(p)?p.slice():p),seen=new Set()
 oldSizes[13]=1
 for(let i=0;i<old.length;i++){
  const p=old[i]
  if(!parcelActive(s,i)){if(p!==null)throw Error('SAVE');continue}
  if(!Array.isArray(p)||p.length!==2||!p.every(Number.isInteger))throw Error('SAVE')
  for(let a=0;a<oldSizes[i];a++)for(let b=0;b<oldSizes[i];b++){
   const u=p[0]+a,v=p[1]+b,key=u+','+v
   if(!(rev===3?legacyWardGround(u,v,s.levels[0]):legacyGround(u,v))||seen.has(key))throw Error('SAVE')
   seen.add(key)
  }
 }
 const next=Array(names.length).fill(null),copy={...s,layout:next}
 next[0]=suggestParcel(copy,0);if(!next[0])throw Error('SAVE')
 const moved=[]
 for(let i=1;i<old.length;i++)if(old[i]){
  const p=old[i].map(v=>v+(rev===3?cityMid-40:oldShift))
  if(parcelFit(copy,i,p))next[i]=p;else moved.push([i,p])
 }
 for(const [i,p] of moved){next[i]=suggestParcel(copy,i,p);if(!next[i])throw Error('SAVE')}
 if(!validLayout(copy))throw Error('SAVE')
 s.layout=next;s.cityLayoutRevision=CITY_LAYOUT_REVISION;return true
}
function ensureLayout(s){
 if(s.layout!==undefined)return migrateCityLayout(s)
 s.layout=Array(names.length).fill(null)
 for(let i=0;i<names.length;i++)if(parcelActive(s,i)){
  s.layout[i]=suggestParcel(s,i);if(!s.layout[i])throw Error('SAVE')
 }
 s.cityLayoutRevision=CITY_LAYOUT_REVISION;return true
}
function validLayout(s){if(s.layout===undefined)return true;return Array.isArray(s.layout)&&s.layout.length===names.length&&s.layout.every((p,i)=>parcelActive(s,i)?parcelFit(s,i,p):p===null)}
function cityGatePoint(level){return parcelPoint(...gateCorner)}
function buildingPosition(s,i){
 if(!s.layout||!s.layout[i])return i===0&&s.levels[0]===1?[0,-25]:plots[i]
 if(i===12)return cityGatePoint(s.levels[0])
 const [u,v]=s.layout[i],n=parcelSizes[i]
 return parcelPoint(u+n*.82,v+n*.82)
}
