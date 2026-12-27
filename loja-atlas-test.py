"""Conferência dos ícones efetivos após o empacotamento, incluindo os itens compartilhados."""
import runpy
from playwright.sync_api import sync_playwright
with sync_playwright() as pl:
    j=runpy.run_path('loja-ui-test.py')['abrir'](pl)
    resultado=j.ev("""async()=>{
      const linhas=[...LOJA_CATEGORIAS.map(c=>['categoria',c.id,c.arte]),
        ...LOJA_PRODUTOS.map(p=>['produto',p.id,lojaArte(p)]),
        ...LOJA_COSMETICOS.map(c=>['visual',c.grupo+':'+c.id,c.arte]),
        ...LOJA.pacotes.map(p=>['pacote',p.id,p.arte])]
      const faltas=[]
      const fontes=new Map()
      for(const [tipo,id,arte] of linhas){
        const img=textures.get(arte)
        if(!img?.src){faltas.push([tipo,id,arte]);continue}
        if(!img.naturalWidth)try{await img.decode()}catch{faltas.push([tipo,id,arte])}
        fontes.set(arte,img)
      }
      const c=document.createElement('canvas');c.width=960;c.height=Math.ceil(fontes.size/10)*96
      c.id='atlas';const x=c.getContext('2d');x.fillStyle='#211b13';x.fillRect(0,0,c.width,c.height)
      let i=0
      for(const [nome,img] of fontes){
        const k=86/Math.max(img.naturalWidth,img.naturalHeight),w=img.naturalWidth*k,h=img.naturalHeight*k
        x.drawImage(img,i%10*96+(96-w)/2,Math.floor(i/10)*96+(96-h)/2,w,h)
        i++
      }
      return [linhas.length,LOJA_PRODUTOS.length,LOJA_COSMETICOS.length,fontes.size,faltas,c.toDataURL('image/webp',.87).split(',')[1]]
    }""")
    imagem=resultado.pop()
    print(resultado)
    assert not resultado[-1]
    import os,base64,pathlib
    if os.getenv('CAPTURAS'):
        (pathlib.Path(os.environ['CAPTURAS'])/'atlas.webp').write_bytes(base64.b64decode(imagem))
    j.fim()
    assert not j.erros
