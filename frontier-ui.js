function nearby() {
  let a = []
  for (let x = Math.max(0, home[0] - 16); x <= Math.min(size - 1, home[0] + 16); x++)
    for (let y = Math.max(0, home[1] - 16); y <= Math.min(size - 1, home[1] + 16); y++)
      if (tile([x, y]).k === 5) a.push([x, y])
  return a.sort((a, b) => distance(a) - distance(b))
}
function fortInfo(p) {
  selected = p
  show(() => {
    let b = owner(s, p),
      d = b?.estates.lands.find((f) => same(p, f.p)),
      l = tile(p).l
    let name = b ? lordOf(b) : 'Guarda independente'
    let buttons =
      b === s
        ? d.rank < 3
          ? go('Fortificar · '+fmt(fortifyCost(d)), "cmd('fortify',{p:[" + p + "]})")
          : 'Defesa máxima'
        : protectedFort(s, s, p)
          ? '<p>Protegida por acordo diplomático.</p>'
          : s.used[p] > s.t
            ? '<p>Trégua até ' + clock(s.used[p]) + '</p>'
            : s.estates.lands.length>=territoryLimit(s)?'<p>Limite territorial atingido. Melhore o castelo e a embaixada.</p>'+btn('Embaixada','buildingUI(14)'):go('Preparar conquista', "dispatchUI('attack',[" + p + "])") +
              (s.region.clan >= 0 && s.levels[0] >= 2
                ? btn('Ataque conjunto', "dispatchUI('rally',[" + p + "])")
                : '')
    return [
      fiefName(p),
      crest(
        b?.region.clan ?? -1,
        name,
        'Nível ' + l + ' · ' + p.join(', ') + ' · ' + route(p).len.toFixed(1).replace('.',',') + ' unidades de distância',
      ) +
        '<p>Milícia · ' +
        fmt(fortGuard(s, p), units) +
        '</p><small>Melhoria ' +
        (d?.rank || 0) +
        ' de 3 · +6 defensores por melhoria</small><small>'+regionInfo(p).nome+' · vitória rende '+materialName(siteReward(p,false).id)+'. Coleta +'+Math.round(RULES.mapa.bonusColeta*100)+'% num raio de '+RULES.mapa.raioTerritorio+' casas das terras da aliança.</small><p><b>Renda por hora</b><br>' +
        fmt(fortYield(d || { p, rank: 0 })) +
        '</p>' +
        buttons +
        btn('Centralizar no reino', 'center([' + p + '])') +
        btn('Ver territórios', 'landUI()'),
    ]
  })
}
function miniChart(points) {
  let a =
    '<svg class="chart" viewBox="0 0 320 164" aria-label="Fortalezas e cidades próximas"><defs><pattern id="grid" width="24" height="12" patternUnits="userSpaceOnUse"><path d="M0 6L12 0 24 6 12 12Z" fill="none" stroke="#f1deac22"/></pattern></defs><rect width="320" height="164" fill="url(#grid)"/>'
  const xy = (p) => [
    160 + 6 * (p[0] - home[0] - p[1] + home[1]),
    82 + 3 * (p[0] - home[0] + p[1] - home[1]),
  ]
  let [x, y] = xy([riverX, home[1]])
  a += '<path d="M' + (x - 180) + ' ' + (y + 90) + 'l360 -180" stroke="#60b9d599" stroke-width="6"/>'
  for (let b of s.bots) {
    let [x, y] = xy(b.base)
    a +=
      '<circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="3" fill="' +
      (allied(s, b) ? '#87eee0' : '#fc8f75') +
      '"/>'
  }
  for (let p of points) {
    let [x, y] = xy(p),
      b = owner(s, p)
    a +=
      '<path transform="translate(' +
      x +
      ' ' +
      y +
      ')" d="M-6 -6h3v3h2v-3h2v3h2v-3h3v12h-12z" fill="' +
      (b === s ? '#ffcf54' : b ? (allied(s, b) ? '#7ccdda' : '#cf684d') : '#e8d5ad') +
      '"/>'
  }
  return (
    a +
    '<path d="M160 73l8 9 -8 9 -8 -9Z" fill="#ffdc76" stroke="#44301e"/><text x="8" y="16" fill="#ffe5a5" stroke="none" font-size="11">N ↗</text></svg>'
  )
}
function landUI(tab = 0) {
  show(() => {
    let points = nearby(),
      e = s.estates,
      due = taxes(s, s.t).map((n) => Math.floor(n / 3600000))
    let owned = e.lands.map((d) => d.p),
      list = tab === 1 ? owned : points
    if (!tab) list.sort((a, b) => tile(a).l - tile(b).l)
    let entries = list
      .map((p) => {
        let b = owner(s, p)
        return btn(
          fiefName(p) +
            ' · Nível ' +
            tile(p).l +
            '<small>' +
            p.join(', ') +
            ' · ' +
            (b ? lordOf(b) : 'Independente') +
            ' · ' +
            Math.ceil(route(p).len) +
            ' unidades de distância</small>',
          'fortInfo([' + p + '])',
        )
      })
      .join('')
    return [
      'Territórios',
      miniChart(points) +
        '<small>◆ Sua cidade · ▣ Fortes · ● Cidades vizinhas</small>' +
        row(
          btn('Próximos', 'landUI(0)', tab === 0 ? 'go' : ''),
          btn('Meus · ' + owned.length+'/'+territoryLimit(s), 'landUI(1)', tab === 1 ? 'go' : ''),
        ) +
        '<small>A renda acumula por até 72 horas entre coletas. Créditos anteriores são preservados.</small>'+
        (sum(due) ? go('Receber · ' + fmt(due), "cmd('tax')") : '') +
        (entries || '<p>Vença uma fortaleza para começar a receber renda.</p>') +
        btn('Classificação territorial', 'ranks(2)'),
    ]
  }, !aside.querySelector('.chart'))
}
function offersText() {
  let list = (s.offers || []).filter((o) => o.until > s.t)
  if (!list.length) return ''
  return '<b>Propostas recebidas</b>' + list.map((o) => {
    let b = s.bots.find((x) => same(x.base, o.p))
    return '<div class="strategy-panel"><b>' + lord(o.p,s) + '</b><small>' + (personalityOf(s, b)?.nome || '') + ' · não agressão por ' + 30 * b.levels[14] + ' min · sem custo para você · responder até ' + clock(o.until) + '</small>' +
      row(btn('Aceitar', "cmd('offer',{p:[" + o.p + '],n:1})'), btn('Recusar', "cmd('offer',{p:[" + o.p + '],n:0})')) + '</div>'
  }).join('')
}
function diplomacyUI() {
  show(() => {
    let e = s.estates,
      requests = s.bots
        .filter((b) => allied(s, b))
        .flatMap((b) =>
          b.estates.requests
            .filter((m) => m.end > s.t)
            .map((m) =>
              btn(
                lordOf(b) +
                  ' · até ' +
                  clock(m.end) +
                  '<small>Enviar 60 madeira e 40 comida</small>',
                "cmd('supply',{p:[" + b.base + '],i:' + m.id + '})',
              ),
            ),
        )
    let deal = e.treaty && e.treaty.until > s.t
    return [
      'Embaixada',
      crest(s.region.clan, s.region.clan<0?'Independente':allianceName(s,s.region.clan), e.honor + ' pedidos atendidos') +
        '<b>Pedidos dos aliados</b><small>Cada entrega concede um acelerador de 30 s.</small>' +
        (requests.join('') || '<p>Nenhum pedido ativo.</p>') +
        '<hr>' + offersText() +
        '<b>Pacto de não agressão</b>' +
        (deal
          ? '<p>' + lord(e.treaty.p,s) + ' · até ' + clock(e.treaty.until) + '</p>'
          : !s.levels[14]
            ? btn('Construir embaixada', 'buildingUI(14)')
            : '<p>Proteção mútua de cidades e fortes por ' +
              30 * s.levels[14] +
              ' min. O preço depende do perfil do reino.</p>' +
              s.bots
                .filter((b) => !b.human && !allied(b, s) && !(b.estates.treaty?.until > s.t))
                .map((b) => {
                  let t = pactTerms(s, s, b),
                    name = (personalityOf(s, b)?.nome || '') + ' · '
                  return t.motivo
                    ? '<p><small>' + lordOf(b) + ' · ' + t.motivo + '</small></p>'
                    : btn('Firmar com ' + lordOf(b) + '<small>' + name + t.cost[1] + ' comida e ' + t.cost[3] + ' ferro</small>', "cmd('pact',{p:[" + b.base + ']})')
                })
                .join('')),
    ]
  })
}
function newsUI() {
  show(() => [
    'Fronteiras',
    s.estates.notices
      .map((n) =>
        btn(esc(n.kind) + ' · ' + n.p + '<small>' + clock(n.t) + '</small>', 'center([' + n.p + '])'),
      )
      .join('')||'<small>Nenhum aviso de fronteira. Coletas em fortes e mudanças nos seus territórios aparecem aqui.</small>',
  ])
}
