const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const art=readFileSync('art.js','utf8'),ui=readFileSync('ui.js','utf8')
const c=vm.createContext({console,structuredClone,assert,cancelLot(){},CITY_ZOOM_MAX:2.6})
vm.runInContext(readFileSync('core.js','utf8')+'\n'+
  art.slice(art.indexOf('function clampRealmPoint'),art.indexOf('const cv'))+
  '\nlet W=320,H=640,world=1,s=newWorld(0),cams=[[0,0,1],[...project(home),1]];function switchMap(k){world=k}function saveCam(){}function hud(){}function queueRealmCoordinates(){}function scaleNow(){return cams[world][2]}function clampTownCamera(){}\n'+
  ui.slice(ui.indexOf('function focusCapital'),ui.indexOf('function center('))+
  ui.slice(ui.indexOf('function zoom(x'),ui.indexOf('cv.onwheel')),c)
const run=x=>vm.runInContext(x,c)
for(const [w,h] of [[320,640],[412,915],[800,480],[1366,768]]){
 run('W='+w+';H='+h+';focusRealm()')
 assert.ok(run('cams[1][2]*size*160<=W && cams[1][2]*size*80<=H'))
 assert.ok(run('cams[1][2]>=worldZoomMin'))
 run('focusCapital()')
 assert.ok(run('cams[1][2]*imperialShield.rx*2<=W'))
 run('zoom(W/2,H/2,100000)')
 assert.equal(run('cams[1][2]'),4.5)
 run('zoom(W/2,H/2,.000001)')
 assert.equal(run('cams[1][2]'),run('realmFitZoom()'))
 run('zoom(W/2,H/2,1,10000000,-10000000)')
 assert.ok(run('inRealm(inverse(cams[1][0],cams[1][1]))'))
}
console.log('Camera fit, all kingdom visible, shield fit, zoom range and edge clamping on 320/412/800/1366 px OK')
