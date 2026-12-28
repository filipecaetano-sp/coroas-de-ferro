'use strict'
// Acesso ao PostgreSQL. O estado inteiro é lido uma vez, na partida; depois só há gravações em lote por jogo.gravar().
const { Pool, types } = require('pg'), fs = require('node:fs')
types.setTypeParser(20, (v) => { const n = Number(v); if (!Number.isSafeInteger(n)) throw Error('BIGINT'); return n })
const TRANSITORIO = /^(08|53|57|58|40)/
module.exports = function banco({ banco: url, bancoCa, reino, nome, ambiente }) {
  const local = /@(127\.0\.0\.1|localhost)[:/]/.test(url)
  const pool = new Pool({ connectionString: url, max: 4, idleTimeoutMillis: 60000, connectionTimeoutMillis: 8000, query_timeout: 20000, keepAlive: true, application_name: 'coroas-' + reino,
    ...(local ? {} : { // Sem conferir o certificado, quem estivesse no caminho leria a senha do banco: não há opção para desligar.
      ssl: { rejectUnauthorized: true, ...(bancoCa ? { ca: fs.readFileSync(bancoCa, 'utf8') } : {}) } }) })
  pool.on('error', () => {})
  const q = (texto, valores) => pool.query(texto, valores).then((r) => r.rows)
  async function assumir(escritor, regras) { return (await q('select jogo.assumir($1,$2,$3,$4,$5) rev', [reino, nome, ambiente, escritor, regras]))[0].rev }
  async function carregar() {
    const ler = (sql) => q(sql, [reino])
    const [entidades, vagas, mensagens, envios, fotos, vinculos, denuncias, sessoes, banidos, papeis] = await Promise.all([
      ler('select id, tipo type, dono owner, rev, corpo::text body from jogo.entidades where reino=$1'),
      ler('select v.vaga, v.conta, v.encerrada_em is not null encerrada, c.exclusao_pedida_em is not null excluir from jogo.vagas v left join jogo.contas c on c.id=v.conta where v.reino=$1'),
      ler('select canal,id,autor,t,cid,pedido,texto,resposta,cartao,apagada from jogo.mensagens where reino=$1 order by canal,id'),
      // Do mais antigo ao mais novo: a poda da memória descarta os primeiros.
      ler('select e.autor,e.cid,e.pedido,e.canal,e.id from jogo.envios e left join jogo.mensagens m on m.reino=e.reino and m.canal=e.canal and m.id=e.id where e.reino=$1 order by m.t nulls first, e.id'),
      ler('select autor,v,tipo,bytes from jogo.fotos where reino=$1'),
      ler('select campo,chave,valor from jogo.vinculos where reino=$1'),
      ler('select corpo from jogo.denuncias where reino=$1 order by id'),
      q('select sessao, ate from jogo.sessoes_encerradas where ate>now()'),
      q('select conta, ate from jogo.banimentos where revogado_em is null and (ate is null or ate>now())'),
      q('select conta, papel from jogo.papeis'),
    ])
    return { entidades, vagas, mensagens, envios, fotos, vinculos, denuncias: denuncias.map((d) => d.corpo), sessoes, banidos, papeis }
  }
  return {
    q, assumir, carregar,
    // Sem código só é passageiro o que o próprio driver diz da conexão; erro de programação não pode virar repetição sem fim.
    transitorio: (e) => e.code ? TRANSITORIO.test(e.code) || /^E[A-Z]+$/.test(e.code) : /timeout|terminated|connection/i.test(e.message),
    // Verdadeiro também quando o lote já tinha entrado e só a resposta se perdeu.
    gravar: (escritor, de, lote, carga) => q('select jogo.gravar($1,$2,$3,$4,$5) ok', [reino, escritor, de, lote, JSON.stringify(carga)]),
    recibo: async (vaga, comando) => (await q('select resumo, resposta from jogo.recibos where reino=$1 and vaga=$2 and comando=$3', [reino, vaga, comando]))[0],
    abrirConta: async (conta) => (await q('select jogo.abrir_conta($1) ok', [conta]))[0].ok,
    pedirExclusao: (conta) => q('update jogo.contas set exclusao_pedida_em=coalesce(exclusao_pedida_em,now()) where id=$1', [conta]),
    apagarIdentidade: async (conta) => (await q('select jogo.apagar_identidade($1) ok', [conta]))[0].ok,
    encerrarSessao: (sessao, ate) => q('insert into jogo.sessoes_encerradas values($1,$2) on conflict do nothing', [sessao, new Date(ate)]),
    podar: () => q('select jogo.podar($1)', [reino]),
    publicar: (url, estado, versao) => q('insert into public.reinos_publicos(id,nome,url,estado,ambiente,versao_minima) values($1,$2,$3,$4,$5,$6) on conflict(id) do update set nome=excluded.nome,url=excluded.url,estado=excluded.estado,versao_minima=excluded.versao_minima,atualizado_em=now()', [reino, nome, url, estado, ambiente, versao]),
    fechar: () => pool.end(),
  }
}
