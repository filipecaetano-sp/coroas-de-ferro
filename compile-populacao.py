"""Technical slicing/registration of five original ImageGen sprite sheets.
Keeps a shared scale per character, places boots at stable pivot and packs
16 transparent cells into each original-art runtime atlas.
"""
from pathlib import Path
from PIL import Image
import numpy as np, json
from scipy import ndimage
root=Path('assets/populacao')
ids=['pop_cidadao','pop_camponesa','pop_mercador','pop_artesao','pop_guarda']
def boundaries(a,axis):
    counts=(a>72).sum(axis=axis); n=len(counts); result=[0]
    for i in range(1,4):
        p=round(n*i/4);span=round(n*.027)
        result.append(min(range(p-span,p+span+1),key=lambda j:(int(counts[j]),abs(j-p))))
    return result+[n]
manifest={}
for name in ids:
    im=Image.open(root/'pranchas'/f'{name}.png').convert('RGBA')
    alpha=np.asarray(im)[:,:,3]
    xs,ys=boundaries(alpha,0),boundaries(alpha,1)
    print(name,im.size,xs,ys)
    pieces=[]
    for r in range(4):
        for c in range(4):
            data=np.array(im.crop((xs[c],ys[r],xs[c+1],ys[r+1])))
            a=data[:,:,3].copy()
            labels,_=ndimage.label(a>46,structure=np.ones((3,3)))
            counts=np.bincount(labels.ravel());counts[0]=0
            keep=np.where(counts>=max(22,counts.max()*.014))[0]
            mask=ndimage.binary_dilation(np.isin(labels,keep),iterations=3)
            a=np.where(mask&(a>=15),a,0).astype(np.uint8)
            data[:,:,3]=a
            pic=Image.fromarray(data,'RGBA');bbox=pic.getchannel('A').getbbox();assert bbox
            pic=pic.crop(bbox);assert min(pic.size)>47,(name,r,c,pic.size)
            # Register centered stance, using the lower body rather than the
            # full silhouette (a basket/gesture may project to one side).
            ar=np.asarray(pic)[:,:,3];start=int(pic.height*.76);yy,xx=np.where(ar[start:,:]>110)
            pivot=float(np.quantile(xx,[.10,.90]).mean()) if len(xx) else pic.width*.5
            pieces.append((pic,pivot))
    size=192
    scale=min(size*.875/max(p.height for p,_ in pieces),size*.44/max(max(p.width-pivot,pivot) for p,pivot in pieces))
    atlas=Image.new('RGBA',(size*4,size*4))
    for i,(pic,pivot) in enumerate(pieces):
        new=pic.resize((round(pic.width*scale),round(pic.height*scale)),Image.Resampling.LANCZOS)
        left=round(size*.5-pivot*scale);top=round(size*.9375-new.height)
        assert 1<=left and 1<=top and left+new.width<size and top+new.height<size,(name,i,left,top,new.size)
        tile=Image.new('RGBA',(size,size));tile.paste(new,(left,top))
        tile.save(root/'frames'/f'{name}_{i:02d}.png',optimize=True)
        x,y=(i%4)*size,(i//4)*size;atlas.paste(tile,(x,y))
        manifest[f'{name}_{i:02d}']={'atlas':name,'frame':i,'rect':[x,y,size,size],'pivot':[.5,.9375],'action':'walk_front' if i<8 else 'walk_back' if i<12 else 'idle'}
    atlas.save(root/f'{name}.png',optimize=True)
(root/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
assert len(manifest)==80
