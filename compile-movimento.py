"""Slice original generated illustrations into three padded, registered sprite atlases.
No new art is painted here: only technical trimming, alignment and packing.
"""
from PIL import Image
from pathlib import Path
from scipy import ndimage
import numpy as np, json
root=Path('assets/movimento')
def boundaries(a,axis,worker):
    counts=(a>(70 if worker else 25)).sum(axis=axis)
    n=len(counts);r=[0]
    for i in range(1,4):
        p=round(i*n/4);span=round(n*.022)
        r.append(min(range(p-span,p+span+1),key=lambda j:(counts[j],abs(j-p))))
    return r+[n]

manifest={}
for name,worker in [('motion_hammer',True),('motion_pickcarry',True),('motion_dust',False)]:
    im=Image.open(root/'pranchas'/f'{name}.png').convert('RGBA')
    a=np.array(im)[:,:,3]
    xs,ys=boundaries(a,0,worker),boundaries(a,1,worker)
    if not worker: ys=[0,270,610,810,im.height] # verified row gutters of this original dust sheet
    print(name,im.size,xs,ys)
    pieces=[]
    for r in range(4):
        for c in range(4):
            arr=np.array(im.crop((xs[c],ys[r],xs[c+1],ys[r+1])))
            alpha=arr[:,:,3].copy()
            if worker:
                # Retain body and tool, discard isolated specks. Preserve AA.
                labels,n=ndimage.label(alpha>42,structure=np.ones((3,3)))
                counts=np.bincount(labels.ravel());counts[0]=0
                keep=np.where(counts>=max(20,counts.max()*.015))[0]
                mask=ndimage.binary_dilation(np.isin(labels,keep),iterations=3)
                alpha=np.where(mask&(alpha>=12),alpha,0).astype(np.uint8)
            else:
                # Remove the near-transparent matte and softly feather only
                # the cut edges, preserving volumetric details in the cloud.
                alpha=np.clip((alpha.astype(float)-8)*255/247,0,255)
                yy,xx=np.indices(alpha.shape)
                edges=np.minimum(np.minimum(xx,alpha.shape[1]-1-xx),np.minimum(yy,alpha.shape[0]-1-yy))
                alpha=(alpha*np.clip(edges/5,0,1)).astype(np.uint8)
            arr[:,:,3]=alpha
            pic=Image.fromarray(arr,'RGBA')
            bounds=pic.getchannel('A').getbbox();assert bounds
            pic=pic.crop(bounds)
            assert min(pic.size)>45
            pieces.append(pic)
    # Workers in each source sheet have nearly identical scale. Use a SINGLE
    # scale for the whole sheet, not a per-frame 'fit to box' (causes pulsing).
    size=192 if worker else 256
    scale=min(size*.88/max(p.height for p in pieces),size*.86/max(p.width for p in pieces)) if worker else None
    atlas=Image.new('RGBA',(size*4,size*4))
    for i,pic in enumerate(pieces):
        if worker:
            # Estimate the stance center from actual boot pixels in bottom 18%.
            # The tool is above that band in nearly all poses; trim outliers.
            ar=np.asarray(pic)[:,:,3];start=int(pic.height*.82)
            coords=np.where(ar[start:,:]>100)
            pivot=float(np.quantile(coords[1],[.12,.88]).mean()) if len(coords[1]) else pic.width*.5
            new=pic.resize((round(pic.width*scale),round(pic.height*scale)),Image.Resampling.LANCZOS)
            left=round(size*.5-pivot*scale)
            top=round(size*.9375-new.height)
        else:
            factor=min(size*.92/pic.width,size*.80/pic.height)
            new=pic.resize((round(pic.width*factor),round(pic.height*factor)),Image.Resampling.LANCZOS)
            left=round((size-new.width)*.5);top=round(size*.86-new.height)
        assert top>=0 and left>=0 and left+new.width<=size and top+new.height<=size,(name,i,left,top,new.size)
        tile=Image.new('RGBA',(size,size));tile.paste(new,(left,top))
        # Border stays transparent even with bilinear atlas sampling.
        tile.save(root/'frames'/f'{name}_{i:02d}.png',optimize=True)
        x,y=(i%4)*size,(i//4)*size;atlas.paste(tile,(x,y))
        manifest[f'{name}_{i:02d}']={'atlas':name,'frame':i,'rect':[x,y,size,size],'pivot':[.5,.9375] if worker else [.5,.86]}
    atlas.save(root/f'{name}.png',optimize=True)
(root/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
assert len(manifest)==48
