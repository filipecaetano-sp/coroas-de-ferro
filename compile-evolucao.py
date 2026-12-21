"""Prepare raw transparent era atlases for the game without changing their artwork.
Uses alpha component analysis then ImageMagick crop and montage for padding/packing.
"""
from pathlib import Path
import sys, json, subprocess
import numpy as np
from PIL import Image
from scipy.ndimage import label, find_objects
from tempfile import TemporaryDirectory
root=Path(__file__).resolve().parent
out=root/'assets/evolucao'
out.mkdir(exist_ok=True)
keys=['castelo','serraria','quartel','hospital','deposito','fazenda','pedreira','mina','academia','campo_tiro','estabulo','oficina','muralha','torre_vigia','embaixada','praca_reuniao','mercado','ferraria','taverna','capela']
eras=['Madeira','Fundacoes','Enxaimel','Vila-de-Pedra','Burgo','Burgo-Fortificado','Condado','Cidade-Nobre','Cidadela-Real','Capital-Imperial']
def run(*args):
    return subprocess.check_output(list(map(str,args)))
def build(era,src):
    im=Image.open(src)
    assert 'A' in im.getbands(), f'Sem alpha: {src}'
    a=np.asarray(im.getchannel('A'))
    h,w=a.shape
    # The 20 main islands are read in visual row/column order; not fixed cuts.
    components,n=label(a>85)
    counts=np.bincount(components.ravel()); counts[0]=0
    b=find_objects(components)
    chosen=sorted(np.argsort(counts)[-20:], key=lambda i: (b[i-1][0].start+b[i-1][0].stop)/2)
    assert len(chosen)==20 and min(counts[chosen])>1000, (era,'Ilhas ausentes',min(counts[chosen]))
    if counts[np.argsort(counts)[-21]]>min(counts[chosen])*0.35: print('ATENCAO componentes extras',era)
    rows=[]
    for r in range(4):
        ids=sorted(chosen[r*5:r*5+5],key=lambda k:(b[k-1][1].start+b[k-1][1].stop)/2)
        assert len(ids)==5
        rows.append(ids)
    ids=sum(rows,[])
    rect=[]
    for i in ids:
        y,x=b[i-1]
        rect.append((max(0,x.start-4),max(0,y.start-4),min(w,x.stop+4),min(h,y.stop+4)))
    for i,(x0,y0,x1,y1) in enumerate(rect):
        assert x1-x0>60 and y1-y0>60, (era,i,rect[i])
        j=i%5;r=i//5
        cx=(x0+x1)/2;cy=(y0+y1)/2
        assert abs(cx-(j+.5)*w/5)<w/7 and abs(cy-(r+.5)*h/4)<h/5, (era,i,rect[i])
        for j, (a0,b0,a1,b1) in enumerate(rect[:i]):
            # Slight overlap of transparent crop corners is okay; no core overlap.
            assert max(0,min(x1,a1)-max(x0,a0))*max(0,min(y1,b1)-max(y0,b0))<500,(era,i,j,'sobreposicao')
    cw=max(x1-x0 for x0,y0,x1,y1 in rect)+48
    ch=max(y1-y0 for x0,y0,x1,y1 in rect)+48
    name=f'{era:02d}-{eras[era-1]}-Niveis-{era*2-1:02d}-{era*2:02d}'
    meta={'meta':{'image':name+'.png','era':era,'levels':[era*2-1,era*2],'size':{'w':cw*5,'h':ch*4},'format':'RGBA8888'},'frames':{}}
    with TemporaryDirectory() as td:
        inputs=[]
        for j,(x0,y0,x1,y1) in enumerate(rect):
            p=Path(td)/f'{j:02d}.png'
            # Preserve original pixels and all alpha, add 24+ px transparent gutters.
            run('convert',src,'-crop',f'{x1-x0}x{y1-y0}+{x0}+{y0}','+repage','-background','none','-gravity','center','-extent',f'{cw}x{ch}',p)
            inputs.append(p)
            ox=(j%5)*cw+(cw-(x1-x0))//2
            oy=(j//5)*ch+(ch-(y1-y0))//2
            meta['frames'][f'era{era:02d}_{keys[j]}']={'frame':{'x':ox,'y':oy,'w':x1-x0,'h':y1-y0},'building':keys[j],'era':era,'levels':[era*2-1,era*2],'anchor':[0.5,1]}
        # Center each sprite in padded constant cells, then append.
        run('montage',*inputs,'-background','none','-gravity','center','-tile','5x4','-geometry',' +0+0'.strip(),'-set','colorspace','sRGB','PNG32:'+str(out/(name+'.png')))
    sheet=Image.open(out/(name+'.png'))
    assert sheet.size==(cw*5,ch*4) and sheet.mode=='RGBA',sheet.size
    # Verify the atlas crops align with original rectangles and no pixels cross the gutters.
    alpha=np.asarray(sheet.getchannel('A'))
    for k in range(1,5): assert np.max(alpha[:,k*cw-20:k*cw+20])==0, (era,'gutter x')
    for k in range(1,4): assert np.max(alpha[k*ch-20:k*ch+20,:])==0, (era,'gutter y')
    for d in meta['frames'].values():
        x,y,w,h=[d['frame'][k] for k in ['x','y','w','h']]
        assert np.max(alpha[y:y+h,x:x+w])>240
    (out/(name+'.json')).write_text(json.dumps(meta,indent=2))
    print(era, name, sheet.size, '20 assets', 'min sprite', min(x1-x0 for x0,y0,x1,y1 in rect), min(y1-y0 for x0,y0,x1,y1 in rect),flush=True)
if __name__=='__main__':
    build(int(sys.argv[1]),sys.argv[2])
