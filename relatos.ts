// Relatos dos jogadores, avisos do reino e registro de falhas: listas, limites e limpeza de texto. Só dados e funções puras, usados
// igualmente pela tela e pelo servidor. Nada aqui toca a partida.
const RELATO={
  categorias:[
    {id:'bug',nome:'Bugs e erros',arte:'medal_build'},{id:'conexao',nome:'Multiplayer e conexão',arte:'medal_map'},{id:'desempenho',nome:'Desempenho e travamentos',arte:'medal_queue'},
    {id:'visual',nome:'Problemas visuais',arte:'medal_city'},{id:'tutorial',nome:'Tutorial e dificuldade',arte:'medal_book'},{id:'economia',nome:'Economia e balanceamento',arte:'medal_collect'},
    {id:'sugestao',nome:'Sugestões',arte:'medal_crown'},{id:'outro',nome:'Outros',arte:'medal_event'},
  ],
  estados:{novo:'Novo',analise:'Em análise',confirmado:'Confirmado',corrigido:'Corrigido',duplicado:'Duplicado',arquivado:'Arquivado'} as Record<string,string>,
  prioridades:['Sem prioridade','Baixa','Média','Alta'],
  texto:{min:5,max:2000},resposta:1000,nota:2000,
  imagem:{bytes:122880,lado:1280},
  // Contra enxurrada: intervalo entre dois relatos e tetos por hora e por dia, contados no banco.
  esperaMs:15000,porHora:5,porDia:15,
}
const AVISO_TIPOS={manutencao:'Manutenção',problema:'Problema conhecido',correcao:'Correção',novidade:'Novidade',evento:'Evento',atualizacao:'Atualização obrigatória'} as Record<string,string>
// Recursos que a administração liga e desliga sem aplicativo novo. A posição é o bit enviado ao aparelho: só acrescentar no fim.
const AJUSTES=[
  {id:'feedback',nome:'Botão de feedback',nota:'Medalha na cidade e no mapa'},{id:'convite',nome:'Convite após o tutorial',nota:'Sir Aldric convida uma única vez'},
  {id:'pesquisa',nome:'Pesquisa de satisfação',nota:'Uma nota por conta a cada versão'},{id:'presenca',nome:'Contador de jogadores online',nota:'Quantas pessoas estão no reino'},
  {id:'avisos',nome:'Avisos administrativos',nota:'Manutenções, correções e novidades'},
]
const ajusteLigado=(bits:number,id:string)=>!!(bits>>AJUSTES.findIndex(a=>a.id===id)&1)
const FALHA_TIPOS={tela:'Erro de interface',sincronia:'Falha de sincronização',comando:'Ordem com defeito técnico',conexao:'Desconexão e reconexão',travamento:'Travamento',lentidao:'Carregamento demorado',servidor:'Erro no servidor'} as Record<string,string>
const RELATO_SISTEMA=/^(Android|iOS|Windows|macOS|Linux|Outro)( \d{1,3})?$/
// Recusas que não são regra do jogo: a ordem quebrou, não foi negada.
const FALHA_COMANDO=['SAVE','REUSED_ID']
// Texto técnico sem nada que identifique alguém: endereços, credenciais, e-mails, identificadores, textos entre aspas e números.
function falhaLimpar(v:any,max=240){
  return String(v??'').normalize('NFKC').replace(/eyJ[\w-]+(\.[\w-]*)*|sb_\w+|Bearer\s+\S+/gi,'[credencial]').replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g,'[email]')
    .replace(/\b(?:https?|wss?|data|blob|file|postgres(?:ql)?|coroasdeferro):\S+/gi,'[endereço]').replace(/\b[0-9a-f]{8}-[0-9a-f-]{20,}\b|\b[\w-]{32,}\b/gi,'[id]')
    .replace(/"[^"]*"|“[^”]*”|'[^']{25,}'/g,'[texto]').replace(/\d+/g,'#').replace(/[\u0000-\u001f\u007f-\u009f<>]+/g,' ').replace(/\s+/g,' ').trim().slice(0,max)
}
// Mesma falha, mesma marca: o texto já limpo, sem depender de número nem de conta.
function falhaMarca(tipo:string,resumo:string){let a=2166136261,b=5381;for(const c of tipo+'|'+resumo){const n=c.codePointAt(0)!;a=Math.imul(a^n,16777619);b=Math.imul(b,33)^n}return (a>>>0).toString(36)+(b>>>0).toString(36)}
// Palavras que dizem do que o relato trata; as comuns não contam.
const RELATO_COMUNS=new Set('para como mais quando onde esse essa este esta isso aqui muito está estão pode poderia fazer tem tenho não nao sim uma uns umas dos das com sem por que quem qual meu minha seus suas jogo depois antes sempre ainda também tambem fica ficou'.split(' '))
function relatoPalavras(t:string){return [...new Set(String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^a-z0-9]+/).filter(p=>p.length>3&&!RELATO_COMUNS.has(p)).map(p=>p.slice(0,6)))].slice(0,60)}
function relatoSemelhanca(a:string[],b:string[]){if(!a.length||!b.length)return 0;const m=new Set(b);let n=0;for(const p of a)if(m.has(p))n++;return n/Math.min(a.length,b.length)*Math.min(1,n/3)}
// Junta relatos parecidos da mesma categoria. O mais antigo de cada grupo é a referência; quem já foi ligado a outro segue com ele.
function relatoAgrupar(l:{id:number,categoria:string,texto:string,principal?:number|null}[],corte=.6){
  const grupos:{chave:number,categoria:string,palavras:string[],ids:number[]}[]=[],de=new Map<number,any>()
  for(const r of l.slice().sort((a,b)=>a.id-b.id)){
    const p=relatoPalavras(r.texto),dono=r.principal?de.get(r.principal):null
    const g=dono||grupos.find(g=>g.categoria===r.categoria&&relatoSemelhanca(p,g.palavras)>=corte)
    if(g){g.ids.push(r.id);de.set(r.id,g)}else{const n={chave:r.id,categoria:r.categoria,palavras:p,ids:[r.id]};grupos.push(n);de.set(r.id,n)}
  }
  return grupos.filter(g=>g.ids.length>1).sort((a,b)=>b.ids.length-a.ids.length||b.chave-a.chave).map(({chave,categoria,ids})=>({chave,categoria,ids}))
}
// Tabela em CSV para planilha ou análise. Texto que começaria como fórmula ganha um apóstrofo: a planilha o mostra, não o executa.
function tabelaCsv(colunas:string[],linhas:any[]){
  const celula=(v:any)=>{let t=v===null||v===undefined?'':String(v);if(typeof v==='string'&&/^[\s]*[=+\-@]|^[\t\r]/.test(t))t="'"+t;return /[",;\n\r]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t}
  return '\ufeff'+[colunas,...linhas.map(l=>colunas.map(c=>l[c]))].map(l=>l.map(celula).join(',')).join('\r\n')+'\r\n'
}
