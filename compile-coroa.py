"""Slice the original generated production atlases into runtime textures.
No game extraction; preserve original pixels, isolate the principal cutout,
and register the transparent bounds. Pillow/NumPy/SciPy technical packing only.
"""
from pathlib import Path
from PIL import Image
from scipy import ndimage
import numpy as np,json
root=Path('assets/coroa');manifest={}
icons=['mail','army','city','bag','alliance','build','queue','event','collect','grid','target','map','search','crown','book','settings']
def cut(source,id,box,maxsize,transparent):
    pic=Image.open(root/'pranchas'/source).crop(box)
    if transparent:
        arr=np.array(pic.convert('RGBA'))
        a=arr[:,:,3]
        labels,_=ndimage.label(a>100,structure=np.ones((3,3)))
        counts=np.bincount(labels.ravel());counts[0]=0
        k=int(counts.argmax()); assert counts[k]>100
        mask=ndimage.binary_dilation(labels==k,iterations=3)
        arr[:,:,3]=np.where(mask & (a>9),a,0).astype(np.uint8)
        pic=Image.fromarray(arr,'RGBA')
        bbox=pic.getchannel('A').getbbox();assert bbox
        pic=pic.crop(bbox)
        # Leave one transparent gutter so sampling never picks up neighbors.
        pad=Image.new('RGBA',(pic.width+4,pic.height+4));pad.paste(pic,(2,2));pic=pad
    pic.thumbnail((maxsize,maxsize),Image.Resampling.LANCZOS)
    pic.save(root/'frames'/f'{id}.png',optimize=True)
    manifest[id]={'file':f'frames/{id}.png','source':source,'rect':box,'width':pic.width,'height':pic.height,'alpha':transparent}
im=Image.open(root/'pranchas/medalhoes.png')
for i,n in enumerate(icons):
    x=i%4;y=i//4
    cut('medalhoes.png','medal_'+n,(round(im.width*x/4),round(im.height*y/4),round(im.width*(x+1)/4),round(im.height*(y+1)/4)),192,True)
im=Image.open(root/'pranchas/castelos.png')
for i in range(6):
    x=i%3;y=i//3
    cut('castelos.png',f'citadel_{i+1}',(x*512,[0,463][y],(x+1)*512,[463,1024][y]),512,True)
for i,n in enumerate(['plaza_stone','hud_metal','plaza_cobble','hud_leather']):
    x=i%2;y=i//2
    cut('materiais.png',n,(x*627+5,y*627+5,(x+1)*627-5,(y+1)*627-5),512,False)
(root/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print('Compiled',len(manifest),'original cutouts and surfaces')
