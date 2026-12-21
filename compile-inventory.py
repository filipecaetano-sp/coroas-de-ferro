"""Crop the original transparent art into normalized 4×4 sprite atlases with gutters."""
from pathlib import Path
from PIL import Image
import numpy as np
from scipy.ndimage import label,find_objects
import subprocess,json,sys,tempfile
base=Path(__file__).resolve().parent;out=base/'assets/inventario'
keys=['wood100','wood500','food100','food500','stone50','stone250','iron25','iron125','speed30','speed300','speed3600','build900','research900','train900','heal900','march25','shield1','shield8','repair','medkit','xp20','xp100','sword','bow','armor','recruit0','recruit1','recruit2','recruit3','supplies','military','royal']
def run(*cmd):
 subprocess.run(list(map(str,cmd)),check=True,stdout=subprocess.DEVNULL)
def build(era,source):
 im=Image.open(source);assert im.mode=='RGBA'
 a=np.asarray(im.getchannel('A'));h,w=a.shape
 c,n=label(a>85);count=np.bincount(c.ravel());count[0]=0
 b=find_objects(c);ids=np.argsort(count)[-16:];assert min(count[ids])>5000
 ids=sorted(ids,key=lambda i:(b[i-1][0].start+b[i-1][0].stop)/2)
 ids=sum([sorted(ids[r*4:r*4+4],key=lambda i:(b[i-1][1].start+b[i-1][1].stop)/2) for r in range(4)],[])
 rect=[]
 for i in ids:
  y,x=b[i-1];rect.append((max(0,x.start-5),max(0,y.start-5),min(w,x.stop+5),min(h,y.stop+5)))
 cw=max(x1-x0 for x0,y0,x1,y1 in rect)+48;ch=max(y1-y0 for x0,y0,x1,y1 in rect)+48
 name=f'{era:02d}-'+('Recursos-e-Aceleradores' if era==1 else 'Protecao-e-Estrategia')
 atlas={'meta':{'image':name+'.png','size':{'w':cw*4,'h':ch*4},'format':'RGBA8888'},'frames':{}}
 with tempfile.TemporaryDirectory() as temp:
  files=[]
  for j,(x,y,x1,y1) in enumerate(rect):
   ww=x1-x;hh=y1-y;key='item_'+keys[(era-1)*16+j]
   img=Path(temp)/(key+'.png')
   run('convert',source,'-crop',f'{ww}x{hh}+{x}+{y}','+repage','-background','none','-gravity','center','-extent',f'{cw}x{ch}',img);files.append(img)
   atlas['frames'][key]={'frame':{'x':j%4*cw+(cw-ww)//2,'y':j//4*ch+(ch-hh)//2,'w':ww,'h':hh}}
  dest=out/(name+'.png')
  run('montage',*files,'-background','none','-tile','4x4','-gravity','center','-geometry','+0+0','PNG32:'+str(dest))
  result=np.asarray(Image.open(dest).getchannel('A'))
  assert result.shape==(ch*4,cw*4)
  assert all(result[:,i*cw-20:i*cw+20].max()==0 for i in range(1,4))
  assert all(result[i*ch-20:i*ch+20,:].max()==0 for i in range(1,4))
 (out/(name+'.json')).write_text(json.dumps(atlas,indent=2));print(name,len(atlas['frames']),dest.stat().st_size)
if __name__=='__main__':build(int(sys.argv[1]),sys.argv[2])
