"""Create the deliverable package with ten PNG atlases and 200 individual PNGs."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import json, subprocess, zipfile, tempfile, shutil
from PIL import Image
import numpy as np
base=Path(__file__).resolve().parent
src=base/'assets/evolucao'
target=base.parent/'Coroas-de-Ferro-Evolucao-Assets.zip'
atlases=sorted(src.glob('*.json'))
assert len(atlases)==10
with tempfile.TemporaryDirectory() as tmp:
 out=Path(tmp); (out/'Pranchas').mkdir(); (out/'Sprites').mkdir()
 shutil.copyfile(src/'LEIA-ME.md',out/'LEIA-ME.md')
 jobs=[];manifest=[]
 for j in atlases:
  a=json.loads(j.read_text());era=a['meta']['era'];im=src/a['meta']['image']
  assert Image.open(im).mode=='RGBA';assert len(a['frames'])==20
  shutil.copyfile(im,out/'Pranchas'/im.name);shutil.copyfile(j,out/'Pranchas'/j.name)
  dest=out/'Sprites'/f'Era-{era:02d}'
  dest.mkdir()
  for k,v in a['frames'].items():
   x,y,w,h=[v['frame'][i] for i in ['x','y','w','h']]
   path=dest/(k+'.png')
   jobs.append((im,path,x,y,w,h))
   manifest.append({'id':k,'building':v['building'],'levels':v['levels'],'file':path.relative_to(out).as_posix(),'anchor':v['anchor'],'size':[w,h]})
 def crop(job):
  im,path,x,y,w,h=job
  subprocess.run(['convert',str(im),'-crop',f'{w}x{h}+{x}+{y}','+repage','PNG32:'+str(path)],check=True,stdout=subprocess.DEVNULL)
  with Image.open(path) as img:
   assert img.mode=='RGBA' and img.size==(w,h)
   alpha=np.asarray(img.getchannel('A'));assert (alpha>200).sum()>1000 and alpha.min()==0
 with ThreadPoolExecutor(max_workers=4) as pool: list(pool.map(crop,jobs))
 assert len(manifest)==200 and len(set(a['id'] for a in manifest))==200
 (out/'manifest.json').write_text(json.dumps({'version':1,'asset_count':200,'level_count':20,'sprites':manifest},indent=2))
 with zipfile.ZipFile(target,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=4) as z:
  for p in sorted(out.rglob('*')):
   if p.is_file():z.write(p,p.relative_to(out).as_posix())
 with zipfile.ZipFile(target) as z:
  assert z.testzip() is None
  assert len([p for p in z.namelist() if p.startswith('Sprites/') and p.endswith('.png')])==200
 print(target,target.stat().st_size,'bytes; 10 atlases, 200 individual PNGs, 200 metadata entries')
