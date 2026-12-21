"""Slice original transparent construction atlases for runtime packing.
No art is synthesized here: this is technical crop/alpha cleanup only.
"""
from PIL import Image
from pathlib import Path
import numpy as np, json
from scipy import ndimage
root=Path('assets/construcao')
sets=[
 ['castelo','serraria','quartel','hospital'],
 ['deposito','fazenda','pedreira','mina'],
 ['academia','campo_tiro','estabulo','oficina'],
 ['muralha','torre_vigia','embaixada','praca_reuniao'],
 ['scaffold','trestle','crane','stone','wood','barrow','trusses','sacks','mason_up','mason_down','carpenter_up','carpenter_down']
]
manifest={}
def cuts(a,n,axis):
    sums=(a>48).sum(axis=axis);dim=len(sums)
    res=[0]
    for i in range(1,n):
        p=round(dim*i/n)
        # Shortest low-alpha aisle nearest the nominal cell boundary.
        rad=round(dim/n*.10)
        res.append(min(range(p-rad,p+rad+1),key=lambda j:(int(sums[j]),abs(j-p))))
    return res+[dim]

for sheet,keys in enumerate(sets):
    src=root/'pranchas'/f'{sheet+1:02d}.png'
    if not src.exists(): continue
    im=Image.open(src).convert('RGBA')
    if sheet==3:
        # This plate carries a pale, low-opacity matte. Remap its existing
        # alpha, without touching the artwork's RGB, to eliminate the matte.
        rgba=np.array(im)
        rgba[:,:,3]=np.clip((rgba[:,:,3].astype(float)-115)*255/135,0,255).astype(np.uint8)
        im=Image.fromarray(rgba,'RGBA')
    a=np.array(im)[:,:,3]
    rows,cols=(3,4) if sheet==4 else (4,3)
    xs,ys=cuts(a,cols,0),cuts(a,rows,1)
    print(src,im.size,'cuts',xs,ys)
    for r in range(rows):
        for c in range(cols):
            cy=[0,375,[672,676,664,676][c],im.height] if sheet==4 else ys
            img=im.crop((xs[c],cy[r],xs[c+1],cy[r+1]))
            rgba=np.array(img); alpha=rgba[:,:,3]
            # Remove near-transparent matte noise and residual specks, retain
            # soft edge pixels and detached props that are part of the sprite.
            alpha[alpha<8]=0
            labels,n=ndimage.label(alpha>24)
            counts=np.bincount(labels.ravel()); counts[0]=0
            keep=np.where(counts>=max(16,counts.max()*.001))[0]
            good=ndimage.binary_dilation(np.isin(labels,keep),iterations=2)
            rgba[:,:,3]=np.where(good,alpha,0)
            img=Image.fromarray(rgba,'RGBA'); bbox=img.getchannel('A').getbbox()
            if bbox is None: raise ValueError((sheet,r,c))
            img=img.crop(bbox)
            if min(img.size)<60: raise ValueError((sheet,r,c,img.size))
            padded=Image.new('RGBA',(img.width+4,img.height+4))
            padded.paste(img,(2,2))
            key='works_'+keys[r*cols+c] if sheet==4 else 'work_'+keys[r]+'_'+str(c+1)
            dst=root/'sprites'/(key+'.png'); padded.save(dst,optimize=True)
            manifest[key]={'file':str(dst.relative_to(root)),'width':padded.width,'height':padded.height,'sheet':sheet+1,'row':r+1,'column':c+1}
            print(key,padded.size)
# Split the original crane into static rig and suspended stone carrier.
if 'works_crane' in manifest:
    crane=Image.open(root/'sprites/works_crane.png').convert('RGBA')
    W,H=crane.size
    x0,y0,x1,y1=round(W*.716),round(H*.46),W,round(H*.744)
    load=crane.crop((x0,y0,x1,y1))
    rig=crane.copy(); rig.paste((0,0,0,0),(round(W*.725),round(H*.25),W,round(H*.76)))
    for key,img in [('works_crane_empty',rig),('works_crane_load',load)]:
        dst=root/'sprites'/(key+'.png');img.save(dst,optimize=True)
        manifest[key]={'file':str(dst.relative_to(root)),'width':img.width,'height':img.height,'sheet':5,'derived_from':'works_crane'}
(root/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print('Assets:',len(manifest))
