"""Technical slicing of generated original demolition and worker atlases."""
from PIL import Image
from pathlib import Path
import numpy as np,json
from scipy import ndimage
root=Path('assets/demolicao')
keys=['castelo','serraria','quartel','hospital','deposito','fazenda','pedreira','mina','academia','campo_tiro','estabulo','oficina','muralha','torre_vigia','embaixada','praca_reuniao']
props=['hammer0','hammer1','hammer2','hammer3','pick0','pick1','pick2','pick3','cart0','cart1','cart_empty','carry','rubble_tiles','rubble_stone','rubble_wood','ground']
def cuts(a,axis):
    sums=(a>80).sum(axis=axis);dim=len(sums)
    res=[0]
    for i in range(1,4):
        p=round(dim*i/4); rad=round(dim*.026)
        res.append(min(range(p-rad,p+rad+1),key=lambda j:(int(sums[j]),abs(j-p))))
    return res+[dim]
manifest={}
for si in range(3):
    im=Image.open(root/'pranchas'/f'{si+1:02d}.png').convert('RGBA')
    a=np.array(im)[:,:,3]
    print(si+1,im.size,np.quantile(a,[0,.25,.5,.75,.95,1]))
    xs,ys=cuts(a,0),cuts(a,1)
    print('cuts',xs,ys)
    for r in range(4):
        for c in range(4):
            # Per-column cut follows aligned gutters; all sprites have their own footprint.
            rgba=np.array(im.crop((xs[c],ys[r],xs[c+1],ys[r+1])))
            alpha=rgba[:,:,3];alpha[alpha<9]=0
            labels,n=ndimage.label(alpha>40)
            counts=np.bincount(labels.ravel());counts[0]=0
            keep=np.where(counts>=max(18,counts.max()*(.012 if si==2 else .0015)))[0]
            good=ndimage.binary_dilation(np.isin(labels,keep),iterations=2)
            rgba[:,:,3]=np.where(good,alpha,0)
            img=Image.fromarray(rgba,'RGBA');bbox=img.getchannel('A').getbbox()
            assert bbox
            img=img.crop(bbox)
            assert min(img.size)>50
            pad=Image.new('RGBA',(img.width+4,img.height+4));pad.paste(img,(2,2))
            key='demo_'+keys[r*4+c]+'_'+str(si+1) if si<2 else 'workfx_'+props[r*4+c]
            dst=root/'sprites'/(key+'.png');pad.save(dst,optimize=True)
            manifest[key]={'file':str(dst.relative_to(root)),'width':pad.width,'height':pad.height,'sheet':si+1,'row':r+1,'column':c+1}
(root/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
assert len(manifest)==48
