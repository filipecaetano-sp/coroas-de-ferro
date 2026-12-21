"""Technical atlas slicing + alpha registration; all paintings generated originally."""
from PIL import Image
import numpy as np
from scipy import ndimage
from pathlib import Path
import json
root=Path('assets/fortaleza'); manifest={}
keys=['serraria','quartel','hospital','deposito','fazenda','pedreira','mina','academia','campo_tiro','estabulo','oficina','torre_vigia','embaixada','praca_reuniao','mercado','ferraria']
sets=[('trono','throne_',4,3,12),('muros','wall_',4,3,12),('torres','tower_',4,3,12),('portoes','gate_',4,3,12),('nevoa','fog_',3,2,6),('real','royal_',4,4,16),('imperial','imperial_',4,4,16)]
for file,prefix,nx,ny,n in sets:
 im=Image.open(root/'pranchas'/f'{file}.png').convert('RGBA')
 for i in range(n):
  x,y=i%nx,i//nx
  ident=prefix+(keys[i] if file in ('real','imperial') else str(i+1))
  box=(round(im.width*x/nx),round(im.height*y/ny),round(im.width*(x+1)/nx),round(im.height*(y+1)/ny))
  crop=im.crop(box)
  a=np.array(crop);alpha=a[:,:,3]
  strong=alpha>100
  labels,_=ndimage.label(strong,structure=np.ones((3,3)))
  counts=np.bincount(labels.ravel());counts[0]=0
  k=int(counts.argmax());assert counts[k]>1000,(file,i,counts[k])
  if prefix=='fog_':
   # Keep diffuse opacity and taper atlas edges so animated cards overlap invisibly.
   yy,xx=np.indices(alpha.shape)
   edge=np.minimum(np.minimum(xx,alpha.shape[1]-1-xx),np.minimum(yy,alpha.shape[0]-1-yy))
   taper=np.clip(edge/22,0,1)
   a[:,:,3]=np.round(alpha*taper).astype('uint8')
  else:
   mask=ndimage.binary_dilation(labels==k,iterations=3)
   a[:,:,3]=np.where(mask&(alpha>9),alpha,0).astype('uint8')
  out=Image.fromarray(a,'RGBA');bbox=out.getchannel('A').getbbox();assert bbox
  out=out.crop(bbox);padded=Image.new('RGBA',(out.width+4,out.height+4));padded.paste(out,(2,2));out=padded
  out.thumbnail((512 if prefix in ('fog_','throne_') else 384,512 if prefix in ('fog_','throne_') else 384),Image.Resampling.LANCZOS)
  path=f'frames/{ident}.png';out.save(root/path,optimize=True)
  manifest[ident]={'file':path,'atlas':file+'.png','rect':box,'width':out.width,'height':out.height,'alpha':True}
assert len(manifest)==86
(root/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
ends=[2,4,6,9,12,16,20,24,28,32,36,40]
tier=lambda l:next(i+1 for i,v in enumerate(ends) if l<=v)
levels={str(l):{'throne':'throne_'+str(tier(l)),'wall':'wall_'+str(tier(l)),'tower':'tower_'+str(tier(l)),'gate':'gate_'+str(tier(l)),'wall_height_scale':round(1+(l-1)*.004,3),'district':max(0,(l-10)//2),'perimeter':'fixed'} for l in range(1,41)}
(root/'levels.json').write_text(json.dumps(levels,indent=2)+'\n')
print('Compiled',len(manifest),'original sprites and 40 wall/territory level recipes')
