# Estandartes ao vento: 12 quadros por tipo, com a luz da cidade. Uso: python3 panos.py
# tipo 0 pendão de travessa · 1 flâmula no mastro · 2 pendão de parede (face u) · 3 pendão de parede (face v)
import sys,os,json,math
DIR=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(DIR,'..','arquitetura','blender'))
from base3d import *
import numpy as np,cv2
N=12;ESC=3
def tecido(tipo):
    W,H=256,(384 if tipo!=1 else 128);S=4;im=np.zeros((H*S//2,W*S//2,3),np.float32);h,w=im.shape[:2];yy,xx=np.mgrid[0:h,0:w].astype(np.float32);xx/=w;yy/=h;rg=np.random.default_rng(tipo)
    ver=np.array([126,13,18],np.float32);our=np.array([222,168,74],np.float32);im[:]=ver;b=np.minimum(xx,1-xx)*w if tipo!=1 else np.minimum(yy,1-yy)*h
    m=((b>10)&(b<30)|(b>38)&(b<43));im[m]=our
    if tipo!=1:im[(yy>.012)&(yy<.035)|(yy>.05)&(yy<.058)]=our
    # coroa bordada, com contorno e relevo
    cm=np.zeros((h,w),np.uint8);c=(.5,.40,.30) if tipo!=1 else (.30,.5,.13);P=lambda x,y:(int((c[0]+x*c[2])*w),int((c[1]+y*c[2]*w/h)*h));pol=[(-1,.62),(1,.62),(1,.36),(1.12,-.42),(.52,.08),(0,-.72),(-.52,.08),(-1.12,-.42),(-1,.36)]
    cv2.fillPoly(cm,[np.array([P(*q) for q in pol],np.int32)],255,cv2.LINE_AA);[cv2.circle(cm,P(*q),int(.13*c[2]*w),255,-1,cv2.LINE_AA) for q in((-1.12,-.5),(0,-.82),(1.12,-.5))];cv2.rectangle(cm,P(-1,.40),P(1,.46),0,-1);[cv2.circle(cm,P(q,.52),max(1,int(.05*c[2]*w)),0,-1,cv2.LINE_AA) for q in(-.6,0,.6)]
    a=(cm.astype(np.float32)/255)[...,None];rel=cv2.GaussianBlur(cm,(0,0),3).astype(np.float32);rel=np.clip(1+(np.roll(rel,2,0)-np.roll(rel,-2,0))/255*-1.2,.6,1.35)[...,None];som=cv2.GaussianBlur(cm,(0,0),5).astype(np.float32)[...,None]/255;im*=1-.35*som*(1-a);im=im*(1-a)+our*rel*a
    im*=(1+.05*np.sin(xx*w*1.1)*np.sin(yy*h*1.1)+.03*rg.standard_normal((h,w)))[...,None];f=os.path.join(DIR,'render',f'tecido_{tipo}.png');cv2.imwrite(f,np.clip(im[...,::-1],0,255).astype(np.uint8));return f
def material(tipo):
    m=bpy.data.materials.new('p');nt=m.node_tree;n,L=nt.nodes,nt.links;b=n['Principled BSDF'];b.inputs['Roughness'].default_value=.9;b.inputs['Sheen Weight'].default_value=.06;uv=n.new('ShaderNodeUVMap');uv.uv_map='uv';t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(tecido(tipo));L.new(uv.outputs[0],t.inputs[0]);L.new(t.outputs[0],b.inputs['Base Color']);b.inputs['Emission Strength'].default_value=.10;L.new(t.outputs[0],b.inputs['Emission Color']);return m
info={}
for tipo,(fw,x0,y0,x1,y1) in enumerate(((44,-22,-8,22,64),(60,-6,-10,54,34),(40,-20,-14,20,72),(40,-20,-14,20,72))):
    limpar();sc=bpy.context.scene;mt=material(tipo);d=Vector((-1,1,0)).normalized();pas=fw/PX
    if tipo in(0,2,3):
        larg,comp=(.66,1.42) if tipo==0 else (.58,1.62);ax=d if tipo==0 else Vector((-1,0,0)) if tipo==2 else Vector((0,1,0));nr=Vector((.7071,.7071,0)) if tipo==0 else Vector((0,1,0)) if tipo==2 else Vector((1,0,0))
    a,b=14,30
    for k in range(N):
        f=2*math.pi*k/N;o0=d*(pas*k);V=[];U=[]
        for i in range(b+1):
            t=i/b
            for j in range(a+1):
                s=j/a*2-1
                if tipo==1:
                    # comprimento cresce para a direita; a onda corre do mastro para a ponta
                    L_=1.16*t;alt=.66*(1-.46*t);onda=.115*t**.8*math.sin(5.6*t-f)+.035*t*math.sin(11*t-2*f+1);rab=(abs(s)-1)*.30*max(0,t-.72)/.28 if t>.72 else 0
                    p=o0+d*(L_*(1-.05*t)+rab*1.0)+Vector((.7071,.7071,0))*onda+Vector((0,0,-.30+s*alt/2-.13*t*t+.05*t*math.sin(5.6*t-f+.9)));V.append(p);U.append((t,(s+1)/2))
                else:
                    am=(.085 if tipo==0 else .050)*t**1.15;onda=am*math.sin(4.2*t-f+s*.7)+am*.45*math.sin(8.3*t-2*f+s*1.9+.6)+.018*math.sin(s*7+1)*(.3+t);lat=.030*t*math.sin(3.1*t-f+1.2)
                    corte=-.27*(1-abs(s))*max(0,(t-.80)/.20);p=o0+ax*(s*larg/2*(1-.03*math.sin(3*t))+lat)+nr*(onda+(.05 if tipo else .03))+Vector((0,0,-comp*t-corte*1.0));V.append(p);U.append(((s+1)/2,1-t))
        F=[(i*(a+1)+j,i*(a+1)+j+1,(i+1)*(a+1)+j+1,(i+1)*(a+1)+j) for i in range(b) for j in range(a)];me=bpy.data.meshes.new('p');me.from_pydata(V,[],F);uv=me.uv_layers.new(name='uv')
        for l in me.loops:uv.data[l.index].uv=U[l.vertex_index]
        me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.materials.append(mt);o=bpy.data.objects.new('p',me);sc.collection.objects.link(o)
        if tipo==0:
            bm=bmesh.new();q=o0;g_=[]
            c0,c1=q+d*(-larg/2-.07),q+d*(larg/2+.07);w=.022
            A4=[bm.verts.new(c0+Vector((x*.5*w*2,x*.5*w*2,y*w))) for x,y in((-1,-1),(1,-1),(1,1),(-1,1))];B4=[bm.verts.new(c1+Vector((x*w,x*w,y*w))) for x,y in((-1,-1),(1,-1),(1,1),(-1,1))];[bm.faces.new((A4[e],A4[(e+1)%4],B4[(e+1)%4],B4[e])) for e in range(4)];bm.faces.new(A4);bm.faces.new(B4);me=bpy.data.meshes.new('v');bm.to_mesh(me);me.materials.append(mat('our',(.75,.47,.13),None,varia=.05,relevo=.1,sujo=.2,metal=.6,rug=.4));sc.collection.objects.link(bpy.data.objects.new('v',me))
    quadro(f'../../cidade/render/pano_{tipo}',x0,y0,x0+fw*N,y1,escala=ESC,amostras=32);info[tipo]=[fw,x0,y0,y1-y0]
json.dump(dict(escala=ESC,quadros=N,tipos=info),open(os.path.join(DIR,'render','panos.json'),'w'))
