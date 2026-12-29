// Os dois montadores usam o mesmo catálogo. Cada arte tem uma única cópia
// no CSS e só é solicitada pelo navegador quando a tela correspondente abre.
const fs = require('node:fs')
const dados = arquivo => fs.readFileSync(arquivo).toString('base64')
function cenarios(){
  const fonte = dados('assets/fontes/source-serif-4.woff2')
  const regras = ['@font-face{font-family:"Source Serif 4";font-weight:700;font-display:swap;src:url(data:font/woff2;base64,'+fonte+') format("woff2")}']
  for (const arquivo of fs.readdirSync('cenarios').sort()){
    if (!/^[a-z]+\.webp$/.test(arquivo)) continue
    const nome=arquivo.slice(0,-5)
    const seletores=['[data-cenario="'+nome+'"]']
    if(nome==='conselho')seletores.push('#chatGaveta','#central')
    if(nome==='tesouro')seletores.push('.celebracao')
    regras.push(seletores.join(',')+'{--vista:url(data:image/webp;base64,'+dados('cenarios/'+arquivo)+')}')
  }
  for(const arquivo of fs.readdirSync('cenarios/icones').sort()){
    if(!/^[a-z]+\.webp$/.test(arquivo))continue
    regras.push('.glifo-'+arquivo.slice(0,-5)+'{background-image:url(data:image/webp;base64,'+dados('cenarios/icones/'+arquivo)+')}')
  }
  return regras.join('\n')
}
module.exports=cenarios
if(require.main===module)process.stdout.write(cenarios())
