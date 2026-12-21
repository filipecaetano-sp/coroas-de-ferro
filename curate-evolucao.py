"""Repack visually sorted future tower variants without modifying original art.
Run only once, after the initial atlas compilation.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
import json, subprocess
from PIL import Image
import numpy as np
root=Path(__file__).resolve().parent/'assets/evolucao'
def run(*cmd): subprocess.run(list(map(str,cmd)),check=True,stdout=subprocess.DEVNULL)
files={int(f.name[:2]):f for f in root.glob('*.json')}
# In the generated variations the level 11–12 watchtower was solid masonry,
# while the level 19–20 example had a wooden elevated observation platform.
# Move the masonry tower to endgame and the platform to the earlier borough.
with TemporaryDirectory() as td:
 tmp=Path(td)
 metas={e:json.loads(files[e].read_text()) for e in [6,10]}
 for e,a in metas.items():
  src=root/a['meta']['image']
  for k,v in a['frames'].items():
   x,y,w,h=[v['frame'][k] for k in ['x','y','w','h']]
   run('convert',src,'-crop',f'{w}x{h}+{x}+{y}','+repage',tmp/(k+'.png'))
 for e,a in metas.items():
  chosen=[]
  for k,v in a['frames'].items():
   chosen.append((k,tmp/((f'era{16-e:02d}_torre_vigia' if v['building']=='torre_vigia' else k)+'.png')))
  dims=[Image.open(p).size for k,p in chosen]
  cw=max(w for w,h in dims)+48;ch=max(h for w,h in dims)+48
  padded=[]
  for i,((k,p),(w,h)) in enumerate(zip(chosen,dims)):
   v=a['frames'][k]
   v['frame']={'x':i%5*cw+(cw-w)//2,'y':i//5*ch+(ch-h)//2,'w':w,'h':h}
   q=tmp/(f'pad{e}_{i}.png')
   run('convert',p,'-background','none','-gravity','center','-extent',f'{cw}x{ch}',q);padded.append(q)
  dest=root/a['meta']['image'];run('montage',*padded,'-background','none','-gravity','center','-tile','5x4','-geometry','+0+0','PNG32:'+str(dest))
  a['meta']['size']={'w':cw*5,'h':ch*4}
  alpha=np.array(Image.open(dest).getchannel('A'))
  assert alpha.shape==(ch*4,cw*5)
  assert all(alpha[:,i*cw-20:i*cw+20].max()==0 for i in range(1,5))
  assert all(alpha[i*ch-20:i*ch+20,:].max()==0 for i in range(1,4))
  files[e].write_text(json.dumps(a,indent=2))
 print('Future tower visual stages curated: late stone tower, earlier wooden observation structure.')
