// Mapeia cada textura realmente embarcada, inclusive as carregadas sob demanda.
// Uso: node ferramentas/auditar-pacote.cjs > docs/0.75.0/ARTE.md
const fs=require('node:fs'),{createCanvas,loadImage}=require('@napi-rs/canvas')
const grupos=[
  [/^arq_/,'Construções'],[/^(cidade_|decor_|portao_|work|beacon_)/,'Cidade e obras'],
  [/^(castp?_|castelo)/,'Castelos'],[/^(uni_|march_)/,'Tropas, moradores e marchas'],
  [/^(covil|bicho_|orc_|gigante|fera_)/,'Criaturas e covis'],[/^(realm_|map_|marco_|terrain_|imperial_|forest_|mountain_|hill_|lake_|wetland_)/,'Reino e terreno'],
  [/^(item_|gear_|medal_|pesquisa_|conquista_|vip_)/,'Itens, medalhas e estudos'],
  [/^(portrait_|governante_|aldric_|escudo_|estandarte_|moldura_|titulo_|simbolo_)/,'Identidade'],
  [/.*/,'Demais artes e interface']]
async function gerar(){
  const a=JSON.parse(fs.readFileSync('out/textures.js','utf8').trim().slice('const sources='.length,-1))
  const dados=[],cv=createCanvas(1,1)
  for(const [id,url] of Object.entries(a)){
    const bytes=Buffer.from(url.split(',')[1],'base64'),img=await loadImage(bytes),w=img.width,h=img.height
    if(!w||!h)throw Error(id)
    const grupo=grupos.find(([re])=>re.test(id))[1]
    const r={id,grupo,w,h,px:w*h,bytes:bytes.length,borda:'—'}
    if(/^map_(wood|food|iron|stone)_4$/.test(id)){
      cv.width=w;cv.height=h
      const c=cv.getContext('2d');c.drawImage(img,0,0)
      const v=c.getImageData(0,0,w,h).data
      let n=0
      for(let y=0;y<h;y++)for(let x=0;x<w;x++)if((!x||!y||x===w-1||y===h-1)&&v[4*(y*w+x)+3]>128)n++
      r.borda=n
    }
    dados.push(r)
  }
  const soma=(a,k)=>a.reduce((s,d)=>s+d[k],0)
  const mb=n=>(n/1048576).toFixed(2).replace('.',',')
  console.log('# Inventário visual · 0.75.0\n')
  console.log('A leitura decodificou as '+dados.length+' texturas embarcadas. A soma dos WebP dá '+mb(soma(dados,'bytes'))+' MiB. Abrir todas em RGBA ao mesmo tempo exigiria '+mb(soma(dados,'px')*4)+' MiB, sem contar superfícies auxiliares. O navegador escolhe o que decodificar. Esse cálculo não mede a memória de um celular.\n')
  console.log('| Família | Texturas | WebP em MiB | RGBA em MiB | Maior em pixels |\n|---|---:|---:|---:|---|')
  for(const [,nome] of grupos){
    const l=dados.filter(d=>d.grupo===nome).sort((a,b)=>b.px-a.px)
    const m=l[0]
    console.log('| '+[nome,l.length,mb(soma(l,'bytes')),mb(soma(l,'px')*4),m.id+' · '+m.w+'×'+m.h].join(' | ')+' |')
  }
  console.log('\n## Recorte e aparência\n\nOs quatro entrepostos têm silhueta própria, orientação isométrica, sombras de contato e margem de vegetação ou rocha. A contagem de pixels com alfa acima de 50% na extremidade detecta riscos de recorte. Zero é o resultado esperado nas quatro peças. A conferência visual inclui o mapa em escala de jogo. A auditoria de dimensões cobre o pacote inteiro. Perspectiva, nitidez, saturação e luz de cada quadro de cada animação ainda precisam de revisão artística no dispositivo.\n')
  console.log('| Entreposto | Dimensões | Pixels na borda |\n|---|---:|---:|')
  for(const r of dados.filter(d=>d.borda!=='—'))console.log('| '+[r.id,r.w+'×'+r.h,r.borda].join(' | ')+' |')
  console.log('\n[Comparar o mapa, o investimento e o login](../TESTES_0.75.0.md)\n\n<details><summary>Dimensões e tamanho de todas as texturas</summary>\n\n| Arte | Dimensões | Bytes |\n|---|---:|---:|')
  for(const r of dados.sort((a,b)=>b.bytes-a.bytes))console.log('| '+[r.id,r.w+'×'+r.h,r.bytes].join(' | ')+' |')
  console.log('\n</details>')
}
gerar().catch(e=>{console.error(e);process.exitCode=1})
