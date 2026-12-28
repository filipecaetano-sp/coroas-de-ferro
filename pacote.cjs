// Catálogos de arte gerados. O checkout abre em file:// sem servidor.
// A distribuição e o WebView recebem o mesmo HTML autônomo, verificado byte a byte.
'use strict'
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto')
const nome = 'Coroas-de-Ferro.html', saida = path.join('out', nome)
const prefixo = 'const sources=', inicio = 'Object.assign(sources,', fim = ');'
const arte = i => 'pacote/arte-' + String(i).padStart(2,'0') + '.js'
const hash = texto => crypto.createHash('sha256').update(texto).digest('hex')
function tags(n,sha){
  return '/*PACOTE:' + n + ':' + sha + '*/const sources={};</script>\n' +
    Array.from({length:n},(_,i)=>'<script src="'+arte(i+1)+'"></script>\n').join('') +
    '<script>/*FIM_PACOTE*/'
}
function unir(html, raiz=__dirname){
  if(!html.includes('/*PACOTE:')) return html
  const m = html.match(/\/\*PACOTE:(\d{1,2}):([0-9a-f]{64})\*\//)
  if(!m || !+m[1] || !html.includes(tags(+m[1],m[2]))) throw Error('Catálogo de arte incompleto')
  const blocos=[]
  for(let i=1;i<=+m[1];i++){
    const parte=fs.readFileSync(path.join(raiz,arte(i)), 'utf8')
    if(!parte.startsWith(inicio+'{') || !parte.endsWith('}'+fim)) throw Error('Formato inválido em '+arte(i))
    blocos.push(parte.slice(inicio.length+1,-fim.length-1))
  }
  const texto=prefixo+'{'+blocos.join(',')+'};'
  if(hash(texto)!==m[2]) throw Error('Texturas divergentes. Restaure o pacote da mesma versão do HTML.')
  return html.replace(tags(+m[1],m[2]),()=>texto)
}
function publicar(html){
  const a=html.indexOf(prefixo), b=html.indexOf('\n// Gerado por assets/sons/',a)
  if(a<0 || b<=a) throw Error('Texturas ausentes')
  const texto=html.slice(a,b), itens=JSON.parse(texto.slice(prefixo.length,-1))
  fs.mkdirSync('pacote',{recursive:true})
  fs.mkdirSync('out',{recursive:true})
  let n=0, bytes=0, bloco=[]
  function gravar(){
    fs.writeFileSync(arte(++n),inicio+'{'+bloco.join(',')+'}'+fim)
    bloco=[]
    bytes=0
  }
  for(const [k,v] of Object.entries(itens)){
    const item=JSON.stringify(k)+':'+JSON.stringify(v), tam=Buffer.byteLength(item)+1
    if(tam>10000000) throw Error('Textura individual grande demais para o catálogo: '+k)
    if(bytes+tam>10000000) gravar()
    bytes+=tam
    bloco.push(item)
  }
  if(bloco.length) gravar()
  const pagina=html.slice(0,a)+tags(n,hash(texto))+html.slice(b)
  if(unir(pagina)!==html) throw Error('A distribuição diverge do HTML original')
  fs.writeFileSync(nome,pagina)
  fs.writeFileSync(saida,html)
  for(const f of fs.readdirSync('pacote')){
    const m=f.match(/^arte-(\d{2})\.js$/)
    if(m && +m[1]>n && fs.readFileSync(path.join('pacote',f),'utf8').startsWith(inicio))
      fs.unlinkSync(path.join('pacote',f))
  }
}
module.exports={publicar,unir}
if(require.main===module){
  const op=process.argv[2]
  if(op==='--dividir') publicar(fs.readFileSync(saida,'utf8'))
  else if(op==='--unico' || op==='--stdout'){
    const arquivo=path.resolve(process.argv[3]||nome)
    const html=unir(fs.readFileSync(arquivo,'utf8'),path.dirname(arquivo))
    if(op==='--stdout') process.stdout.write(html)
    else {fs.mkdirSync('out',{recursive:true});fs.writeFileSync(saida,html)}
  } else throw Error('Use --unico, --stdout ou --dividir')
}
