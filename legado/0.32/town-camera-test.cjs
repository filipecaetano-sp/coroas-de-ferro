const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')

const art = fs.readFileSync('art.js', 'utf8')
const ui = fs.readFileSync('ui.js', 'utf8')
const core = fs.readFileSync('core.js', 'utf8')

const fnSlice = (src, start, end) => {
  const a = src.indexOf(start)
  const b = src.indexOf(end, a + start.length)
  if (a < 0 || b < 0) throw new Error(`Missing slice marker: ${start} .. ${end}`)
  return src.slice(a, b)
}

const harness = `
${core}
const localStorage = {}
let W = 393, H = 851, world = 0, low = true
let cams = [[-55, -35, 0.88], [0, 0, 1]]
let s = pioneerWorld(1000)
ensureLayout(s)
const curtainPoints = cityOutline.map(p => parcelPoint(...p))
let fortressBoundsCache = null
function fortressBounds() {
  if (!fortressBoundsCache) {
    const xs = curtainPoints.map(p => p[0]), ys = curtainPoints.map(p => p[1])
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys)
    fortressBoundsCache = { minX, maxX, minY, maxY, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, w: maxX - minX, h: maxY - minY }
  }
  return fortressBoundsCache
}
let camAnim = null
${fnSlice(art, 'function animateTownCamera(', 'requestAnimationFrame(draw)')}
let lastHud = ''
function hud() {}
function saveCam() {}
function queueRealmCoordinates() {}
function realmFitZoom() { return 0.003 }
function clampRealmPoint(x, y) { return [x, y] }
${fnSlice(ui, 'function zoom(', 'cv.onwheel =')}
`

const ctx = vm.createContext({ console, Math, Number, Array, Object, Set, Map, JSON, performance: { now: () => 0 } })
vm.runInContext(harness, ctx)

const viewports = [
  { name: 'Android Portrait 393x851', w: 393, h: 851, portrait: true },
  { name: 'Android Portrait 412x915', w: 412, h: 915, portrait: true },
  { name: 'Android Landscape 851x393', w: 851, h: 393, portrait: false },
  { name: 'Desktop 1440x900', w: 1440, h: 900, portrait: false },
]

for (const vp of viewports) {
  vm.runInContext(`W = ${vp.w}; H = ${vp.h}; world = 0; cams[0] = [-55, -35, 0.001]; clampTownCamera();`, ctx)
  const info = vm.runInContext(`({
    minZ: townMinZoom(),
    z: cams[0][2],
    scale: townBaseScale() * cams[0][2],
    fb: fortressBounds(),
    cx: cams[0][0],
    cy: cams[0][1]
  })`, ctx)

  assert.ok(info.minZ >= 0.08 && info.minZ <= 1.0, `${vp.name}: minZ out of bounds (${info.minZ})`)
  assert.equal(info.z, info.minZ, `${vp.name}: clampTownCamera must enforce townMinZoom`)

  const visibleW = info.fb.w * info.scale
  const visibleH = info.fb.h * info.scale
  if (vp.portrait) {
    assert.ok(visibleW >= vp.w * 0.90, `${vp.name}: fortress must span >=90% width (${visibleW} vs ${vp.w})`)
    assert.ok(visibleH >= (vp.h - 150) * 0.50, `${vp.name}: fortress must fill >=50% useful height (${visibleH} vs ${vp.h - 150})`)
  } else {
    assert.ok(visibleW >= vp.w * 0.65 || visibleH >= (vp.h - 150) * 0.55, `${vp.name}: fortress too tiny (${visibleW}x${visibleH})`)
  }

  // Test zoom() cannot go below townMinZoom() or above 4.5
  vm.runInContext(`zoom(W/2, H/2, 0.01)`, ctx)
  assert.equal(vm.runInContext('cams[0][2]', ctx), info.minZ, `${vp.name}: zoom() bypassed townMinZoom`)
  vm.runInContext(`zoom(W/2, H/2, 1000)`, ctx)
  assert.equal(vm.runInContext('cams[0][2]', ctx), 4.5, `${vp.name}: zoom() bypassed max 4.5`)

  // At close zoom, verify player can pan to interior edges of the fortress
  vm.runInContext(`cams[0] = [fortressBounds().minX, fortressBounds().minY, 1.0]; clampTownCamera()`, ctx)
  const panMin = vm.runInContext('cams[0].slice(0,2)', ctx)
  assert.ok(panMin[0] <= info.fb.cx && panMin[1] <= info.fb.cy, `${vp.name}: cannot pan toward top-left`)
  vm.runInContext(`cams[0] = [fortressBounds().maxX, fortressBounds().maxY, 1.0]; clampTownCamera()`, ctx)
  const panMax = vm.runInContext('cams[0].slice(0,2)', ctx)
  assert.ok(panMax[0] >= info.fb.cx && panMax[1] >= info.fb.cy, `${vp.name}: cannot pan toward bottom-right`)

  // Verify camera clamp prevents extreme empty exterior panning
  vm.runInContext(`cams[0] = [99999, 99999, townMinZoom()]; clampTownCamera()`, ctx)
  const clamped = vm.runInContext('cams[0].slice(0,2)', ctx)
  assert.ok(Math.abs(clamped[0] - info.fb.cx) <= info.fb.w / 2 + 161, `${vp.name}: exterior pan X too large`)
  assert.ok(Math.abs(clamped[1] - info.fb.cy) <= info.fb.h / 2 + 141, `${vp.name}: exterior pan Y too large`)
  console.log(`PASS ${vp.name}: minZ=${info.minZ.toFixed(3)} scale=${info.scale.toFixed(3)} fortress=${Math.round(visibleW)}x${Math.round(visibleH)}px`)
}
console.log('Town camera limits OK')
