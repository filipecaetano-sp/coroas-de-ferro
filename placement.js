let placement = null,
  showGrid = false,
  placementBusy = false,
  placementPan = false
function parcelPolygon(u, v, n = 1) {
  return [
    ...parcelPoint(u, v),
    ...parcelPoint(u + n, v),
    ...parcelPoint(u + n, v + n),
    ...parcelPoint(u, v + n),
  ]
}
function occupiedCell(u, v) {
  return s.layout?.some(
    (p, i) =>
      p &&
      i !== placement?.i &&
      u >= p[0] &&
      v >= p[1] &&
      u < p[0] + parcelSizes[i] &&
      v < p[1] + parcelSizes[i],
  )
}
function drawParcel(u, v, n, fill, stroke, width = 1) {
  const coords = parcelPolygon(u, v, n)
  poly(fill, ...coords)
  path(stroke, width / z, ...coords, ...coords.slice(0, 2))
}
function drawGrid() {
  if (!s.layout || (!showGrid && !placement)) return
  g.save()
  for (let u = 0; u < gridCount; u++)
    for (let v = 0; v < gridCount; v++) {
      if (!parcelGround(u, v,s.levels[0])||!onCamera(...parcelPoint(u+.5,v+.5),80)) continue
      const used = occupiedCell(u, v)
      drawParcel(u, v, 1, used ? '#642d2558' : '#dcf6a012', used ? '#ed837eaa' : '#f1e7b183', 0.7)
    }
  g.restore()
}
function drawPreview() {
  if (!placement) return
  const { i, lot } = placement,
    n = parcelSizes[i]
  const [x, y] = parcelPoint(lot[0] + n * 0.82, lot[1] + n * 0.82)
  const valid = parcelFit(s, i, lot)
  drawParcel(lot[0], lot[1], n, valid ? '#27c86670' : '#d92d3270', valid ? '#a1ffb0' : '#ffa29d', 2.5)
  g.save()
  g.globalAlpha = 0.75
  place(site(i, s.levels[i] || 1), x, y, parcelWidth(i))
  g.restore()
  const ok = parcelFit(s, i, lot)
  // Draw the outline after the preview so blocked areas stay visible over existing buildings.
  const coords = parcelPolygon(lot[0], lot[1], n)
  poly(ok ? '#47de6a18' : '#f0323b3d', ...coords)
  path(ok ? '#a2ffb5' : '#ff6067', 3.1 / z, ...coords, ...coords.slice(0, 2))
}
function parcelWidth(i) {
  return [305, 126, 174, 132, 124, 142, 132, 70, 168, 122, 132, 174, 135, 104, 126, 72][i]
}
function buildAction(i) {
  if(s.layout&&!s.levels[i]&&i===12){const lot=suggestParcel(s,12);return lot?cmd('build',{i,lot}):toast('Sem espaço para a guarita do muro.')}
  if (s.layout && !s.levels[i]) startPlacement(i, false)
  else return cmd('build', { i })
}
function startPlacement(i, move = false) {
  if (placementBusy) return
  if(move&&(i===0||i===12))return toast('Esta estrutura tem posição fixa na fortaleza.')
  if(i===12&&!move)return buildAction(i)
  const d = plan(s, i)
  if (
    !move &&
    (d.req.length || !freeBuildQueue(s) || s.jobs.some(j=>j.kind==='build'&&j.i===i) || d.cost.some((v, k) => v > s.r[k]))
  )
    return toast(
      d.req.length
        ? errors.REQUIREMENT
        : (!freeBuildQueue(s)||s.jobs.some(j=>j.kind==='build'&&j.i===i))
          ? errors.QUEUE_BUSY
          : errors.INSUFFICIENT_RESOURCES,
    )
  if (move && (!s.levels[i] || s.jobs.some((j) => j.kind === 'build' && j.i === i)))
    return toast(errors.REQUIREMENT)
  const lot = move ? s.layout[i] : suggestParcel(s, i)
  if (!lot) return toast('Não há espaço para esta construção.')
  closeAll()
  world = 0
  placementPan = false
  placement = { i, lot: [...lot], move }
  const [x, y] = parcelPoint(lot[0] + parcelSizes[i] / 2, lot[1] + parcelSizes[i] / 2)
  cams[0] = [x, y - 55, Math.max(1, cams[0][2])]
  clampTownCamera()
  lastHud = ''
  hud()
  refreshPlacement()
}
function refreshPlacement() {
  const bar = $('#placementBar')
  bar.hidden = !placement
  document.body.classList.toggle('placing', !!placement)
  if (!placement) {
    bar.innerHTML = ''
    return
  }
  const { i, lot, move } = placement,
    ok = parcelFit(s, i, lot)
  if (!bar.firstChild)
    bar.innerHTML =
      '<div class="placement-top"><div class="placement-copy"><strong id="placementName"></strong><small id="placementStatus" aria-live="polite"></small></div></div><div class="placement-tools"><button id="panPlace" onclick="togglePlacementPan()">↔ Mover mapa</button><button onclick="adjustPlaceZoom(0.82)" aria-label="Diminuir zoom">−</button><button onclick="adjustPlaceZoom(1.22)" aria-label="Aumentar zoom">＋</button></div><div class="placement-actions"><button id="cancelPlace" onclick="cancelPlacement()">✕ Cancelar</button><button id="confirmPlace" onclick="confirmPlacement()">✓ Confirmar</button></div>'
  $('#placementName').textContent =
    (move ? 'Mover ' : '') +
    names[i] +
    ' · ' +
    parcelName(i) +
    ' ' +
    parcelSizes[i] +
    '×' +
    parcelSizes[i]
  $('#panPlace').classList.toggle('active', placementPan)
  $('#panPlace').textContent = placementPan ? '✓ Posicionar edifício' : '↔ Mover mapa'
  const required=parcelCells(i,lot).map(([u,v])=>requiredCityLevel(u,v)),unlocks=required.every(v=>v!==null)?Math.max(...required):null
  $('#placementStatus').textContent = placementPan
    ? 'Arraste o mapa, depois volte a posicionar'
    : ok
      ? 'Local disponível · arraste para ajustar'
      : unlocks&&unlocks>s.levels[0]?'Área bloqueada · Castelo nível '+unlocks:'Local bloqueado · escolha outra área'
  $('#placementStatus').className = ok ? 'place-ok' : 'place-bad'
  $('#confirmPlace').disabled = !ok || placementBusy
  $('#cancelPlace').disabled = placementBusy
}
function updatePlacement(px, py) {
  if (!placement || placementBusy || placementPan) return
  const [cx, cy] = cams[0],
    n = parcelSizes[placement.i]
  const [u, v] = parcelInverse(cx + (px - W / 2) / z, cy + (py - H / 2) / z)
  const lot = [Math.round(u - n / 2), Math.round(v - n / 2)]
  if (lot[0] === placement.lot[0] && lot[1] === placement.lot[1]) return
  placement.lot = lot
  refreshPlacement()
}
function cancelPlacement() {
  if (placementBusy) return
  placement = null
  placementPan = false
  refreshPlacement()
  cacheKey = ''
  lastHud = ''
  hud()
}
async function confirmPlacement() {
  if (!placement || placementBusy || !parcelFit(s, placement.i, placement.lot)) return
  placementBusy = true
  refreshPlacement()
  const { i, lot, move } = placement
  const result = await cmd(move ? 'relocate' : 'build', { i, lot })
  placementBusy = false
  if (result) {
    cancelPlacement()
    saveCam()
    toast(move ? 'Construção reposicionada' : 'Obra iniciada')
  } else refreshPlacement()
}

function togglePlacementPan() {
  placementPan = !placementPan
  refreshPlacement()
}
function adjustPlaceZoom(f) {
  if (!placement) return
  zoom(W / 2, H / 2, f)
  refreshPlacement()
}
