"""Cena viva no navegador: cores iguais do primeiro quadro em diante, chama só sobre braseiro e portão que abre antes de deixar passar.
Uso: python3 cena-viva-test.py [cores|fogo|portao] (sem parte: as três)"""
import importlib.util,io,pathlib,sys,os
from playwright.sync_api import sync_playwright
from PIL import Image,ImageStat
R=pathlib.Path(__file__).resolve().parent;_e=importlib.util.spec_from_file_location('c',R/'cacadas-ui-test.py');m=importlib.util.module_from_spec(_e);_e.loader.exec_module(m)
ok=m.ok;NIVEL=lambda n:m.FORTE.replace('w.r=[','w.levels=w.levels.map((l,i)=>i?Math.min(l,%d):%d);w.r=['%(n,n))

def media(j,caixa=(60,250,330,660)):
    im=Image.open(io.BytesIO(j.p.screenshot())).convert('RGB').crop(caixa);h=im.convert('HSV');return ImageStat.Stat(im).mean+[ImageStat.Stat(h).mean[1]]
def perto(a,b,t=5):return max(abs(x-y) for x,y in zip(a,b))<t

def cores(pl):
    j=m.Jogo(pl);j.estado(NIVEL(16));j.ate('typeof s!=="undefined"&&!!s&&sceneFrames>1&&!document.querySelector("#loading")',30000)
    j.ev("localStorage.vozes='nao'");a=media(j);print('primeiro quadro',[round(x,1) for x in a])
    ok('cidade com cor viva desde o começo',a[3]>70,a)
    j.dorme(2500);ok('igual depois de carregar',perto(a,media(j)),media(j))
    c=j.ev('structuredClone(cams)');j.ev('zoomStep(1.3)');j.dorme(500);j.ev('zoomStep(1/1.3)');j.dorme(700);j.ev('c=>{cams[0]=c[0];cams[1]=c[1]}',c);j.dorme(500)
    ok('igual depois do zoom',perto(a,media(j)),media(j))
    j.ev('switchMap(1)');j.dorme(1200);mapa=media(j);j.ev('zoomStep(1.4)');j.dorme(500);j.ev('zoomStep(1/1.4)');j.dorme(500);j.ev('c=>{cams[1]=c}',j.ev('cams[1]'));ok('mapa igual depois do zoom',perto(mapa,media(j),7),(mapa,media(j)));ok('mapa com cor viva',mapa[3]>70,mapa)
    j.ev('c=>{cams[0]=c[0];switchMap(0)}',c);j.dorme(900);ok('igual ao voltar do mapa',perto(a,media(j)),media(j))
    j.ev('buildingUI(2)');j.dorme(400);j.ev('closeAll()');j.dorme(600);j.ev('c=>{cams[0]=c}',c[0]);j.dorme(300);ok('igual ao fechar um menu',perto(a,media(j)),media(j))
    j.ev("()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}");j.dorme(500)
    j.ev("()=>{Object.defineProperty(document,'hidden',{value:false,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}");j.dorme(800);ok('igual ao retomar o aplicativo',perto(a,media(j)),media(j))
    ok('nenhuma camada usa filtro',j.ev("[...document.querySelectorAll('canvas,#luz-mundo,header,footer,aside')].every(e=>getComputedStyle(e).filter==='none')"));j.fim()

# A pintura pronta tem todos os braseiros. Numa etapa anterior, ou a pintura no pé da chama é a mesma, ou o braseiro entra como peça.
FOGO='''async()=>{const r=[],c=document.createElement('canvas');c.width=c.height=30;const q=c.getContext('2d',{willReadFrequently:true})
  const trecho=async(etapa,x,y)=>{q.clearRect(0,0,30,30);for(const l of cityTiles)if(l.x<x+15&&l.x+TILE_W>x-15&&l.y<y+15&&l.y+TILE_H>y-15){const t=cityFundo(l.r,l.c,etapa);await t.decode?.();q.drawImage(t,l.x-x+15,l.y-y+15,TILE_W,TILE_H)}return q.getImageData(0,0,30,30).data}
  for(let k=1;k<ETAPAS_CIDADE.length;k++)for(let n=0;n<CITY_LIVE.fogos.length;n++){const e=ETAPAS_CIDADE[k],[u,v,h]=CITY_LIVE.fogos[n];if(e.fogos&&!e.fogos.includes(n))continue
    const [x,y]=parcelPoint(u,v,h),A=await trecho(k,x,y+6),B=await trecho(3,x,y+6);let d=0;for(let i=0;i<A.length;i++)d+=Math.abs(A[i]-B[i]);r.push([k,n,+(d/A.length).toFixed(2),!!e.pecas?.includes(n)])}
  return r}'''
def fogo(pl):
    j=m.Jogo(pl);j.estado(NIVEL(16));j.ate('sceneFrames>2',30000)
    r=j.ev(FOGO);sem=[q for q in r if q[2]>9 and not q[3]];print(len(r),'chamas conferidas; maior diferença com braseiro pintado',max(q[2] for q in r if not q[3]))
    ok('toda chama tem braseiro pintado ou peça',not sem,sem);ok('peça só onde a pintura não tem',all(q[2]>3 for q in r if q[3]),[q for q in r if q[3]])
    ok('fortaleza abandonada só tem a fogueira do acampamento',j.ev('ETAPAS_CIDADE[0].fogos.length===0&&!!ETAPAS_CIDADE[0].fogueira'))
    ok('peça do braseiro na folha',j.ev("(textures.get('cidade_braseiro')?.width||0)>0"));j.fim()

def portao(pl):
    for nivel in [3,16]:
        j=m.Jogo(pl);j.p.set_viewport_size({'width':430,'height':700});j.estado(NIVEL(nivel));j.dorme(500)
        j.ev("()=>{closeAll();cams[0]=[690,400,(NIVEL_Z)/townBaseScale()];localStorage.vozes='nao'}".replace('NIVEL_Z','.8' if nivel==3 else '1.4'))
        j.ev('''()=>{window.PT={quadros:0,passou:0,abriu:0,fechou:0,erros:[],vira:[]};let a=0,ult=0;const o=portaoVivo;portaoVivo=function(l){
          const ps=l.filter(k=>k.x!==undefined).map(k=>[k,...portaoChao(k.x,k.d??k.s)]).filter(([k,u,v])=>Math.abs(v-PORTAO.v)<PORTAO.meia&&u>PORTAO.livre[0]+PORTAO.u&&u<PORTAO.u+PORTAO.livre[1]-.08);o(l);PT.quadros++
          if(ps.length){PT.passou++;if(portao.f<.6)PT.erros.push([+portao.f.toFixed(2),+ps[0][1].toFixed(2)])}
          if(portao.f>0&&a===0){PT.abriu++;PT.vira.push(time-ult)}if(portao.f===0&&a>0){PT.fechou++;ult=time}a=portao.f}}''')
        j.dorme(27000);q=j.ev('PT');print('castelo',nivel,{k:v for k,v in q.items() if k!='erros'})
        ok(f'castelo {nivel}: ninguém atravessa folha fechada',not q['erros'],q['erros'][:4]);ok(f'castelo {nivel}: houve travessia, abriu e fechou',q['passou']>0 and q['abriu']>0 and q['fechou']>0,q);ok(f'castelo {nivel}: não bate em seguida',all(v>300 for v in q['vira'][1:]),q['vira']);j.fim()
if __name__=='__main__':
    with sync_playwright() as pl:
        for f in ([dict(cores=cores,fogo=fogo,portao=portao)[sys.argv[1]]] if len(sys.argv)>1 else [cores,fogo,portao]):f(pl)
    print('CENA VIVA',('FALHOU: '+', '.join(map(str,m.falhas))) if m.falhas else 'OK');sys.exit(bool(m.falhas))
