'use strict'
// O que cada conta pode saber do mundo. Usado pelo laboratório e pelo servidor online: uma regra de privacidade só.
// Cada cliente se vê como o governador 0. A numeração do servidor nunca chega crua a ele.
module.exports = function criarVisao({ core, mundo, social, nome, alheias }) {
  const { governors, power, cercoGrau, same, allied, beaconIntel, sum, tratoCom, holdsGrudge, rankValue, emFaixa, privacidadeDe, RULES } = core
  // Posição, na tela de `eu`, do governador `i` do servidor; e o caminho de volta.
  const posicao = (eu, i) => i < 0 ? i : i === eu ? 0 : i < eu ? i + 1 : i
  const naPosicao = (eu, k) => k === 0 ? eu : k <= eu ? k - 1 : k
  const ordem = (eu) => governors(mundo()).map((_, k) => naPosicao(eu, k))
  // O aplicativo 0.77.0 (82) fazia contas com estas listas e quebrava o painel da cidade alheia e a classificação sem elas. Vão vazias,
  // só para ele, e não dizem nada sobre ninguém. Sai quando a versão mínima subir.
  const VAZIO = { army: [0, 0, 0, 0], hurt: [0, 0, 0, 0], tech: [] }
  // Pontos de classificação de cada governador: iguais para quem olha, calculados uma vez por versão do mundo.
  let doMundo = null, pontos = new Map()
  function classificacao(w, b) {
    if (doMundo !== w) { doMundo = w; pontos = new Map() }
    let p = pontos.get(b)
    if (!p) pontos.set(b, p = b.human && privacidadeDe(b.perfil, 'numeros') !== 'todos' ? { reservado: true } : {
      stats: { honra: rankValue(w, b, 'abates'), coleta: rankValue(w, b, 'coleta'), conquistas: rankValue(w, b, 'conquistas') },
      aprox: { forca: emFaixa(rankValue(w, b, 'forca')), desenvolvimento: emFaixa(rankValue(w, b, 'desenvolvimento')) },
    })
    return p
  }
  function retrato(id, regiao, antigo = false) {
    const w = mundo(), all = governors(w), me = all[id], order = ordem(id), perm = (n) => posicao(id, n), byView = (list) => order.map((i) => list[i])
    const cup = {
      ...w.cup,
      entries: w.cup.entries.map(perm),
      attempts: w.cup.attempts.map(perm),
      owner: perm(w.cup.owner),
      winner: perm(w.cup.winner),
      ...(w.cup.towers ? { towers: w.cup.towers.map((t) => ({ ...t, owner: perm(t.owner) })) } : {}),
      totals: byView(w.cup.totals),
      lastDispatch: byView(w.cup.lastDispatch),
      events: w.cup.events.map((e) => ({ ...e, actor: perm(e.actor), other: perm(e.other) })),
    }
    // Criaturas e chefes são do reino inteiro; na partilha do dano, cada casa é numerada pela ordem de quem está olhando.
    const casas = (o) => Object.fromEntries(Object.entries(o || {}).map(([i, n]) => [perm(+i), n])), encontro = (c) => ({ ...c, dano: casas(c.dano), golpes: casas(c.golpes) })
    const cacadas = w.cacadas && { ...w.cacadas, chefes: (w.cacadas.chefes || []).map(encontro), historico: (w.cacadas.historico || []).map(encontro) }
    const alliances = w.alliances && {
      next: w.alliances.next,
      list: Object.fromEntries(Object.entries(w.alliances.list).map(([k, a]) => {
        const member = me.region.clan === a.id
        return [k, { ...a, fundo:member?a.fundo:undefined, metas:member?a.metas:undefined,
          estudo:a.estudo&&{...a.estudo,ajudas:member?(a.estudo.ajudas||[]).map(perm):[]},
          torres:a.torres?.map(o=>({...o,ajudas:member?o.ajudas.map(perm):[]})), leader: perm(a.leader), officers: a.officers.map(perm),
          ...(a.pactOffers ? { pactOffers: member ? a.pactOffers : a.pactOffers.filter((x) => x === me.region.clan) } : {}),
          requests: member ? a.requests.map(perm) : a.requests.filter((i) => i === id).map(perm),
          invites: member ? a.invites.map(perm) : a.invites.filter((i) => i === id).map(perm),
          history: member ? a.history : [] }]
      })),
    }
    const colhendo = (j) => j.kind === 'hold' && j.action === 'gather', meus = me.jobs.filter(colhendo)
    const disputaMinha = (j) => j.kind === 'out' && j.action === 'attack' && meus.some((m) => same(m.p, j.p))
    const minhas = (b, j) => j.p && (same(j.p, me.base) || (j.rallyHost && allied(me, b)) || colhendo(j) || disputaMinha(j))
    const bots = order.slice(1).map((i) => {
      const b = all[i], { clan, wins, shield, peace, golpe, queda, reparo } = b.region
      return {
        base: b.base,
        seat: b.seat,
        publicPower: power(b),
        lordXP: b.lordXP,
        royalRole: b.royalRole,
        human: b.human,
        // Castelo de IA posto pela Central (nome e jeito) e quem está fora do mapa: telas e listas não o mostram.
        ...(b.ia && !b.fora ? { ia: { nome: b.ia.nome, perfil: b.ia.perfil } } : {}), ...(b.fora ? { fora: b.fora } : {}),
        // Outra pessoa: só a apresentação pública (nome, retrato, brasão e título).
        ...(b.human ? { publico: social.apresentacao(id, i) } : {}),
        // Reino do jogo: o que se percebe dele, calculado aqui porque os dados de origem são segredo.
        ...(!b.human && !b.fora && i > 0 && !allied(me, b) ? { trato: tratoCom(w, me, b), ...(holdsGrudge(b, me, w.t) ? { grudge: b.grudge } : {}) } : {}),
        ...classificacao(w, b), ...(antigo ? VAZIO : {}),
        // Marcas do cerco para todos verem o mesmo castelo ferido: a gravidade vai em quatro graus, nunca o dano exato do muro.
        region: { clan, tinta:!!b.region.tinta,
          ...(clan>=0&&me.region.clan===clan?{ultimaAjuda:b.region.ultimaAjuda,participou:b.region.participou,
            filas:b.jobs.filter(j=>['build','tech','train','heal'].includes(j.kind)&&!j.helped).map(({kind,id,end})=>({kind,id,end}))}:{}), wins, shield, peace, golpe, queda, reparo,
          // Quem atacou há pouco perde a proteção de iniciante, e a tela precisa saber para oferecer o ataque.
          ...(b.region.hostil > w.t - RULES.protecao.agressaoMs ? { hostil: b.region.hostil } : {}),
          ...(clan >= 0 && me.region.clan === clan && b.region.mutirao?.cla === clan ? { mutirao: b.region.mutirao } : {}), marca: cercoGrau(b) },
        levels: [b.levels[0]],
        estates: {
          lands: b.estates.lands,
          treaty: b.estates.treaty?.until > w.t ? { until: b.estates.treaty.until } : null,
          requests: clan >= 0 && me.region.clan === clan ? b.estates.requests : [],
        },
        // Marchas alheias visíveis: as que vêm à minha cidade, a mobilização aliada, quem ocupa um ponto de coleta e quem
        // vem disputar um ponto onde há tropa minha. Tropas e carga só pelo que a Torre de vigia ou o batedor revelam.
        jobs: b.jobs
          .filter((j) => minhas(b, j) || alheias?.(j, b, regiao))
          .map((j) => !same(j.p, me.base) && (colhendo(j) || !minhas(b, j)) ? { id: j.id, kind: j.kind, action: j.action, p: j.p, start: j.start, end: j.end, a: [0, 0, 0, 0], loot: [0, 0, 0, 0], q: '' } : ({
            id: j.id,
            kind: j.kind,
            action: j.action,
            p: j.p,
            start: j.start,
            end: j.end,
            route: j.route,
            ...(j.rallyHost ? { rallyHost: true, rally: j.rally } : {}),
            frac: j.frac,
            ...((j.action === 'raid' || disputaMinha(j)) && j.kind === 'out' ? { beaconIntel: beaconIntel(me, b, j) } : {}),
            a: j.action === 'assist' || me.levels[13] >= 8 ? j.a : me.levels[13] >= 6 ? [sum(j.a), 0, 0, 0] : [0, 0, 0, 0],
          })),
      }
    })
    return {
      ...me,
      audit: [],
      bots,
      cup,
      imperialHistory: w.imperialHistory.map((h) => ({ ...h, winner: perm(h.winner), entries: h.entries.map(perm), totals: byView(h.totals) })),
      court: { ...w.court, holders: w.court.holders.map(perm), influence: byView(w.court.influence) },
      alliances,
      veins: w.veins,
      ...(cacadas ? { cacadas } : {}),
      cityName: nome(id),
      region: { ...me.region, points: w.region.points },
      used: w.used,
    }
  }
  return { posicao, naPosicao, ordem, retrato }
}
// Só o que mudou desde a última resposta. `partes` guarda, por sessão, o texto de cada campo e de cada cidade já enviados.
// Partida: {inteiro:true, s}. Depois: {muda:{campo:valor}, sai:[campo], cidades:{posição:valor}, total}.
module.exports.diferenca = function diferenca(partes, s) {
  const novas = new Map(), muda = {}, cidades = {}
  let mudou = 0
  for (const k of Object.keys(s)) {
    if (k === 'bots' || s[k] === undefined) continue
    const texto = JSON.stringify(s[k])
    novas.set(k, texto)
    if (partes?.get(k) !== texto) { muda[k] = s[k]; mudou++ }
  }
  s.bots.forEach((b, i) => {
    const texto = JSON.stringify(b)
    novas.set('#' + i, texto)
    if (partes?.get('#' + i) !== texto) { cidades[i] = b; mudou++ }
  })
  return { novas, mudou, corpo: partes ? { muda, sai: [...partes.keys()].filter((k) => !novas.has(k) && k[0] !== '#'), cidades, total: s.bots.length } : { inteiro: true, s } }
}
