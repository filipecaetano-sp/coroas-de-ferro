"""Slice original 4x3 asset sheets and remove the intentionally uniform key."""
from PIL import Image
import numpy as np
from scipy import ndimage
from pathlib import Path
import json
root=Path('assets/vale-interno');manifest={}
for filename,prefix in [('farol','beacon_'),('natureza','ward_nature_')]:
 im=Image.open(root/'pranchas'/f'{filename}.png').convert('RGB')
 for i in range(12):
  x,y=i%4,i//4
  box=(round(im.width*x/4),round(im.height*y/3),round(im.width*(x+1)/4),round(im.height*(y+1)/3))
  a=np.array(im.crop(box)).astype(np.int16);r,g,b=a[:,:,0],a[:,:,1],a[:,:,2]
  pink=np.minimum(r,b)-g
  # Recover subpixel edges, suppress chroma spill from the pink studio
  # backdrop, and trim stray islands without cutting holes in roofs.
  spill=np.clip(pink-5,0,255)
  alpha=np.clip(1-spill/145,0,1)
  alpha[(r>180)&(b>160)&(pink>95)]=0
  labels,_=ndimage.label(alpha>.18,structure=np.ones((3,3)))
  counts=np.bincount(labels.ravel());counts[0]=0
  keep=labels==counts.argmax();assert keep.sum()>1500,(filename,i)
  mask=ndimage.binary_dilation(keep,iterations=2)&(alpha>.015)
  alpha=np.where(mask,alpha,0)
  # Remove residual red/blue reflected by the studio background.
  clean=a.copy();clean[:,:,0]=np.maximum(0,r-spill);clean[:,:,2]=np.maximum(0,b-spill)
  rgba=np.dstack([np.clip(clean,0,255).astype(np.uint8),np.round(alpha*255).astype(np.uint8)])
  out=Image.fromarray(rgba,'RGBA')
  out=out.crop(out.getchannel('A').getbbox());out.thumbnail((384,384),Image.Resampling.LANCZOS)
  pad=Image.new('RGBA',(out.width+4,out.height+4));pad.paste(out,(2,2));out=pad
  key=prefix+str(i+1);path='frames/'+key+'.png';out.save(root/path,optimize=True)
  manifest[key]={'file':path,'atlas':filename+'.png','rect':box,'width':out.width,'height':out.height,'alpha':True}
assert len(manifest)==24
(root/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print('24 original isolated nature/beacon sprites')
