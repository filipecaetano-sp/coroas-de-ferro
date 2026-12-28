'use strict'
// Balde de fichas por chave. `porSegundo` repõe, `rajada` é o teto. Sem dependência e com memória limitada.
module.exports = function limites(porSegundo, rajada, agora = Date.now) {
  const baldes = new Map()
  return (chave) => {
    const t = agora(), b = baldes.get(chave) || { n: rajada, t }
    b.n = Math.min(rajada, b.n + (t - b.t) / 1000 * porSegundo); b.t = t
    if (baldes.size > 20000) for (const [k, x] of baldes) if (t - x.t > rajada / porSegundo * 1000) baldes.delete(k)
    baldes.set(chave, b)
    if (b.n < 1) return false
    b.n--
    return true
  }
}
