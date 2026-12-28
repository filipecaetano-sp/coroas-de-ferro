// Tom do mundo: cor, contraste e luz aplicados na própria arte, uma única vez, na montagem do pacote.
// O filtro de tela que fazia isso dependia do aparelho, só alcançava duas camadas e mudava com o zoom. Aqui a cor já nasce pronta: é a
// mesma no primeiro quadro, em qualquer zoom, na cidade e no mapa, e não custa nada por quadro. Interface, retratos, ícones, emblemas,
// chamas (cidade_fx) e a carta de profundidade (cidade_prof) nunca passam por aqui.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),{execFile}=require('node:child_process')
const MUNDO=/^(acampamento$|arq_|beacon_|bicho_|capital$|carvalho$|castp?_|cidade_(?!fx$|prof$)|covil[prv]?_|decor_|demo_|fera_lobo|forest_grove|fortaleza_inimiga|gigante|hill_|imperial_capital$|lake_|map_|marco_|motion_|mountain_|orc_|paragem_|pinheiros$|pop_|praca_|prop_|realm_|rei_orc|terrain_|uni_|wetland_|workfx_|works?_)/
const lim=v=>v<0?0:v>1?1:v,suave=(a,b,x)=>{const t=lim((x-a)/(b-a));return t*t*(3-2*t)}
// Uma cor de 0 a 1 entra, a cor tratada sai.
function tom([r,g,b]){
  const y=.2126*r+.7152*g+.0722*b,M=Math.max(r,g,b),m=Math.min(r,g,b),c=M-m,s=M?c/M:0
  let h=0;if(c)h=M===r?((g-b)/c+6)%6:M===g?(b-r)/c+2:(r-g)/c+4;h*=60
  // Curva de luz: firma os meios-tons e abre um pouco o conjunto; preto e branco ficam onde estavam.
  const luz=y+.62*y*(1-y)*(y-.36)+.095*y*(1-y)
  // Vibração: ganha cor quem tem pouca; o que já é vivo (copas de outono, telhados) quase não muda. Verde e água recebem um pouco mais.
  const verde=suave(58,85,h)*(1-suave(150,172,h)),agua=suave(165,185,h)*(1-suave(222,240,h)),quente=suave(18,32,h)*(1-suave(50,62,h))
  // Pedra clara fica pedra: o quase cinza de tom quente não amarela.
  const pedra=quente*(1-suave(.18,.38,s))
  const k=1+(.20-.13*pedra+.09*verde+.12*agua+.05*quente)*Math.pow(1-s,.55)*suave(.02,.12,s)
  let q=[r,g,b].map(v=>luz+(v-y)*k*(y>.004?Math.min(1.35,luz/y):1))
  // Fora da faixa: aproxima do cinza da mesma luz em vez de cortar o canal, para não estourar detalhe claro nem fechar o escuro.
  const topo=Math.max(...q),pe=Math.min(...q);let f=1;if(topo>1)f=Math.min(f,(1-luz)/(topo-luz));if(pe<0)f=Math.min(f,luz/(luz-pe))
  return q.map(v=>lim(luz+(v-luz)*f))
}
const NIVEL=8,LADO=NIVEL**3,QUALIDADE=/^cidade_/.test.bind(/^cidade_/),VERSAO=crypto.createHash('sha1').update(tom.toString()+NIVEL+'q3').digest('hex').slice(0,10)
function tabela(dst){
  const n=NIVEL*NIVEL,p=Buffer.alloc(LADO*LADO*3);let i=0
  for(let b=0;b<n;b++)for(let g=0;g<n;g++)for(let r=0;r<n;r++)for(const v of tom([r/(n-1),g/(n-1),b/(n-1)]))p[i++]=Math.round(v*255)
  fs.writeFileSync(dst,Buffer.concat([Buffer.from('P6\n'+LADO+' '+LADO+'\n255\n'),p]))
}
// frames: id -> data URI. Troca a arte do mundo pela tratada; o que já foi tratado antes vem de out/tom.
async function aplicaTom(frames,pasta='out/tom'){
  fs.mkdirSync(pasta,{recursive:true});const lut=path.join(pasta,'tabela-'+VERSAO+'.ppm');if(!fs.existsSync(lut))tabela(lut)
  const fila=Object.keys(frames).filter(id=>MUNDO.test(id)),usados=new Set([path.basename(lut)]);let feitos=0
  const uma=async id=>{
    const bruto=Buffer.from(frames[id].split(',')[1],'base64'),nome=id+'-'+crypto.createHash('sha1').update(bruto).update(VERSAO).digest('hex').slice(0,14)+'.webp',dst=path.join(pasta,nome);usados.add(nome)
    if(!fs.existsSync(dst)){
      const src=dst+'.src.webp',tmp=dst+'.novo.webp';fs.writeFileSync(src,bruto)
      await new Promise((ok,erro)=>execFile('convert',[src,lut,'-channel','RGB','-hald-clut','-strip','-quality',QUALIDADE(id)?'86':'90','-define','webp:alpha-quality=100','-define','webp:method=5',tmp],e=>e?erro(e):ok()))
      fs.renameSync(tmp,dst);fs.unlinkSync(src);feitos++
    }
    frames[id]='data:image/webp;base64,'+fs.readFileSync(dst).toString('base64')
  }
  await Promise.all(Array.from({length:Math.max(1,os.cpus().length)},async()=>{while(fila.length)await uma(fila.shift())}))
  for(const f of fs.readdirSync(pasta))if(!usados.has(f))fs.unlinkSync(path.join(pasta,f))
  return feitos
}
module.exports={MUNDO,tom,aplicaTom,VERSAO}
