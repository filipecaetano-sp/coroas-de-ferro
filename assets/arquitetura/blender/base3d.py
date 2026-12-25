# Base 3D dos cenários de Coroas de Ferro (Blender como módulo Python: pip install bpy).
# Projeção idêntica à do jogo: 1 célula = 1 unidade; na tela, u desce à direita (32,20) e v desce à esquerda (-32,20).
# Aqui u = eixo Y e v = eixo X. Os materiais usam as pedras pintadas originais do projeto.
import bpy,bmesh,math,random,os,sys
from mathutils import Vector,Matrix,noise
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.join(AQUI,'..','..','..')
SAIDA=os.path.join(AQUI,'..','render');os.makedirs(SAIDA,exist_ok=True)
E=math.asin(.625);PX=64/math.sqrt(2)          # px do jogo por unidade no plano da imagem
ALT=math.cos(E)*PX                            # px do jogo por unidade de altura (~35,3)
H=48/ALT                                      # altura de um patamar (48 px)
_m={}
def limpar():
    _m.clear()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU'
    sc.cycles.use_denoising=True;sc.cycles.max_bounces=5;sc.render.film_transparent=True
    sc.view_settings.view_transform='Standard';sc.render.image_settings.color_mode='RGBA';sc.render.threads_mode='AUTO'
    w=bpy.data.worlds.new('ceu');sc.world=w
    w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.72,.86,1);w.node_tree.nodes['Background'].inputs[1].default_value=.95
    # Sol à esquerda e um pouco atrás: face esquerda clara, face direita na sombra, como nas artes do jogo.
    l=bpy.data.lights.new('sol','SUN');l.energy=3.9;l.angle=.05;l.color=(1,.93,.80)
    o=bpy.data.objects.new('sol',l);sc.collection.objects.link(o)
    o.rotation_euler=Vector((.85,-.42,1.5)).to_track_quat('Z','Y').to_euler()
def img(nome):
    p=os.path.join(RAIZ,'out','textures',nome+'.webp');i=bpy.data.images.get(nome)
    if not i:i=bpy.data.images.load(p);i.name=nome
    return i

def mat(nome,cor=(1,1,1),tex=None,esc=.35,varia=.22,musgo=0,rug=.9,relevo=.35,sujo=.55,metal=0,emit=0,sat=1,liso=0):
    """Pedra/madeira pintada: textura do jogo em projeção de caixa, variação por bloco, sujeira no encontro e musgo."""
    ch=(nome,)
    if ch in _m and _m[ch].name in bpy.data.materials:return _m[ch]
    m=bpy.data.materials.new(nome);nt=m.node_tree;n=nt.nodes;L=nt.links
    b=n['Principled BSDF'];b.inputs['Roughness'].default_value=rug;b.inputs['Metallic'].default_value=metal
    def no(t,**k):
        x=n.new(t)
        for a,v in k.items():setattr(x,a,v)
        return x
    geo=no('ShaderNodeNewGeometry')
    def mix(f,a,bb,modo='MIX'):
        x=no('ShaderNodeMix',data_type='RGBA',blend_type=modo)
        for i,v in ((0,f),(6,a),(7,bb)):
            if hasattr(v,'links') or hasattr(v,'is_output'):L.new(v,x.inputs[i])
            else:x.inputs[i].default_value=v
        return x.outputs[2]
    c=(*cor,1)
    tc=no('ShaderNodeTexCoord')
    if tex:
        mp=no('ShaderNodeMapping');mp.inputs['Scale'].default_value=(esc,)*3;L.new(tc.outputs['Object'],mp.inputs['Vector'])
        # Cada bloco pega um pedaço diferente da pintura.
        ad=no('ShaderNodeVectorMath',operation='ADD');sc=no('ShaderNodeVectorMath',operation='SCALE');sc.inputs[0].default_value=(7.3,3.1,5.7)
        L.new(geo.outputs['Random Per Island'],sc.inputs['Scale']);L.new(mp.outputs[0],ad.inputs[0]);L.new(sc.outputs[0],ad.inputs[1])
        t=no('ShaderNodeTexImage',projection='BOX',projection_blend=.2);t.image=img(tex);L.new(ad.outputs[0],t.inputs[0])
        hs=no('ShaderNodeHueSaturation');hs.inputs['Saturation'].default_value=sat;L.new(t.outputs[0],hs.inputs['Color'])
        if liso:hs_=mix(liso,hs.outputs[0],(.30,.285,.25,1))   # atenua o desenho da pintura em lajes grandes
        else:hs_=hs.outputs[0]
        col=mix(1.0,hs_,c,'MULTIPLY');alt=t.outputs[0]
    else:
        col=None;alt=None
    rn=no('ShaderNodeMapRange');rn.inputs[3].default_value=1-varia;rn.inputs[4].default_value=1+varia*.7;L.new(geo.outputs['Random Per Island'],rn.inputs[0])
    cb=no('ShaderNodeCombineColor');[L.new(rn.outputs[0],cb.inputs[i]) for i in range(3)]
    col=mix(1.0,col if col is not None else c,cb.outputs[0],'MULTIPLY')
    ns=no('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=2.3;ns.inputs['Detail'].default_value=8;L.new(tc.outputs['Object'],ns.inputs['Vector'])
    rp=no('ShaderNodeMapRange');rp.inputs[1].default_value=.3;rp.inputs[2].default_value=.7;rp.inputs[3].default_value=.72;rp.inputs[4].default_value=1.14;L.new(ns.outputs[0],rp.inputs[0])
    cc=no('ShaderNodeCombineColor');[L.new(rp.outputs[0],cc.inputs[i]) for i in range(3)]
    col=mix(1.0,col,cc.outputs[0],'MULTIPLY')
    if sujo:
        ao=no('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.35;ao.samples=6
        r2=no('ShaderNodeMapRange');r2.inputs[1].default_value=.25;r2.inputs[2].default_value=.85;r2.inputs[3].default_value=sujo;r2.inputs[4].default_value=0;L.new(ao.outputs['AO'],r2.inputs[0])
        col=mix(r2.outputs[0],col,(.055,.045,.03,1))
    if musgo:
        n2=no('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=1.15;n2.inputs['Detail'].default_value=10;L.new(tc.outputs['Object'],n2.inputs['Vector'])
        r3=no('ShaderNodeMapRange');r3.inputs[1].default_value=.62-musgo*.22;r3.inputs[2].default_value=.74-musgo*.15;r3.inputs[4].default_value=.85;L.new(n2.outputs[0],r3.inputs[0])
        n3=no('ShaderNodeTexNoise');n3.inputs['Scale'].default_value=26;L.new(tc.outputs['Object'],n3.inputs['Vector'])
        mc=mix(n3.outputs[0],(.055,.085,.018,1),(.17,.215,.055,1))
        col=mix(r3.outputs[0],col,mc)
    L.new(col,b.inputs['Base Color'])
    if emit:L.new(col,b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=emit
    if relevo:
        bp=no('ShaderNodeBump');bp.inputs['Strength'].default_value=relevo;bp.inputs['Distance'].default_value=.05
        n4=no('ShaderNodeTexNoise');n4.inputs['Scale'].default_value=13;n4.inputs['Detail'].default_value=9;L.new(tc.outputs['Object'],n4.inputs['Vector'])
        L.new(n4.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal'])
    _m[ch]=m;return m
def malha(nome,m):
    me=bpy.data.meshes.new(nome);o=bpy.data.objects.new(nome,me);bpy.context.scene.collection.objects.link(o)
    if m:me.materials.append(m)
    o['bm']=1;return o,bmesh.new()
def fim(o,bm,chanfro=.018,suave=False,seg=1):
    bm.to_mesh(o.data);bm.free()
    if suave:
        for p in o.data.polygons:p.use_smooth=True
    if chanfro:
        b=o.modifiers.new('c','BEVEL');b.width=chanfro;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=.6
    return o
def caixa(bm,x0,x1,y0,y1,z0,z1,jit=0,topo=0):
    """Bloco com cantos levemente irregulares; topo afunila."""
    vs=[]
    for z in (z0,z1):
        for x,y in ((x0,y0),(x1,y0),(x1,y1),(x0,y1)):
            if z==z1 and topo:
                cx,cy=(x0+x1)/2,(y0+y1)/2;x=cx+(x-cx)*(1-topo);y=cy+(y-cy)*(1-topo)
            vs.append(bm.verts.new((x+random.uniform(-jit,jit),y+random.uniform(-jit,jit),z+random.uniform(-jit,jit))))
    a=vs[:4];b=vs[4:]
    bm.faces.new(a[::-1]);bm.faces.new(b)
    for i in range(4):bm.faces.new((a[i],a[(i+1)%4],b[(i+1)%4],b[i]))
    return vs
def bloco_muro(bm,eixo,face,a0,a1,z0,z1,fiada=.26,comp=.62,esp=.22,periodico=False,jit=.012,sal=.03,furo=None):
    """Alvenaria de blocos soltos. eixo='x' => muro ao longo de X (face para +Y em y=face); 'y' => ao longo de Y (face para +X)."""
    n=max(1,round((z1-z0)/fiada));hh=(z1-z0)/n
    for k in range(n):
        L_=a1-a0;q=max(1,round(L_/comp));cortes=[a0+(i+(k%2)*.5)*L_/q+random.uniform(-.09,.09)*L_/q*1.6 for i in range(q+(0 if k%2 else 1))]
        if not k%2:cortes[0]=a0;cortes[-1]=a1
        else:cortes=[a0]+cortes+[a1]
        for i in range(len(cortes)-1):
            p,r=cortes[i],cortes[i+1]
            if r-p<.02:continue
            za,zb=z0+k*hh,z0+(k+1)*hh
            if furo and furo((p+r)/2,(za+zb)/2):continue
            s=random.uniform(0,sal);g=.011
            if eixo=='x':caixa(bm,p+g,r-g,face-esp,face+s,za+g,zb-g*.4,jit)
            else:caixa(bm,face-esp,face+s,p+g,r-g,za+g,zb-g*.4,jit)
def cil(bm,x,y,z0,z1,r0,r1=None,n=16):
    r1=r0 if r1 is None else r1
    a=[bm.verts.new((x+r0*math.cos(2*math.pi*i/n),y+r0*math.sin(2*math.pi*i/n),z0)) for i in range(n)]
    b=[bm.verts.new((x+max(r1,.001)*math.cos(2*math.pi*i/n),y+max(r1,.001)*math.sin(2*math.pi*i/n),z1)) for i in range(n)]
    for i in range(n):bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    bm.faces.new(b);bm.faces.new(a[::-1])
def anel(bm,x,y,z0,z1,ri,re,n=24,ang0=0,ang1=2*math.pi,jit=.006,g=.012):
    """Anel de aduelas (bordas de poço, fonte)."""
    for i in range(n):
        a=ang0+(ang1-ang0)*i/n+g/re;b=ang0+(ang1-ang0)*(i+1)/n-g/re
        vs=[]
        for z in (z0,z1):
            for r,t in ((ri,a),(re,a),(re,b),(ri,b)):vs.append(bm.verts.new((x+r*math.cos(t)+random.uniform(-jit,jit),y+r*math.sin(t)+random.uniform(-jit,jit),z+random.uniform(-jit,jit))))
        p,q=vs[:4],vs[4:];bm.faces.new(p[::-1]);bm.faces.new(q)
        for k in range(4):bm.faces.new((p[k],p[(k+1)%4],q[(k+1)%4],q[k]))
def sombra(z=0,t=30):
    """Chão invisível que só recebe sombra."""
    me=bpy.data.meshes.new('chao');me.from_pydata([(-t,-t,z),(t,-t,z),(t,t,z),(-t,t,z)],[],[(0,1,2,3)]);o=bpy.data.objects.new('chao',me)
    bpy.context.scene.collection.objects.link(o);o.is_shadow_catcher=True;return o
def quadro(nome,x0,y0,x1,y1,escala=2,amostras=56):
    """Renderiza o retângulo (px do jogo, y para baixo, origem = célula (0,0,0)) em PNG."""
    sc=bpy.context.scene;cx,cy=(x0+x1)/2,(y0+y1)/2;w,h=x1-x0,y1-y0
    r=Vector((-1,1,0)).normalized();d=-Vector((math.cos(E)/math.sqrt(2),math.cos(E)/math.sqrt(2),math.sin(E)));up=Vector((-math.sin(E)/math.sqrt(2),-math.sin(E)/math.sqrt(2),math.cos(E)))
    c=bpy.data.cameras.new('cam');c.type='ORTHO';c.ortho_scale=max(w,h)/PX;c.clip_end=400
    o=bpy.data.objects.new('cam',c);sc.collection.objects.link(o);sc.camera=o
    o.matrix_world=Matrix.Translation(r*cx/PX-up*cy/PX-d*120)@Matrix((r,up,-d)).transposed().to_4x4()
    sc.render.resolution_x=round(w*escala);sc.render.resolution_y=round(h*escala);sc.render.resolution_percentage=100
    sc.cycles.samples=amostras;sc.render.filepath=os.path.join(SAIDA,nome+'.png');bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(o)
def planta(nome,n,px,amostras=56):
    """Vista de cima, n×n células, para texturas repetíveis (a iluminação é a mesma)."""
    sc=bpy.context.scene;c=bpy.data.cameras.new('cam');c.type='ORTHO';c.ortho_scale=n;c.clip_end=100;o=bpy.data.objects.new('cam',c);sc.collection.objects.link(o);sc.camera=o
    # imagem: x cresce com u (Y do mundo), y para baixo cresce com v (X do mundo)
    o.matrix_world=Matrix.Translation((n/2,n/2,40))@Matrix(((0,1,0),(-1,0,0),(0,0,1))).transposed().to_4x4()
    sc.render.resolution_x=sc.render.resolution_y=px;sc.cycles.samples=amostras;sc.render.filepath=os.path.join(SAIDA,nome+'.png');bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(o)
# Paleta
def pedra(musgo=.35,nome='pedra',cor=(1.02,1.0,.95),**k):return mat(nome,cor,'plaza_stone',k.pop('esc',.28),musgo=musgo,sat=k.pop('sat',.75),**k)
def clara(nome='clara',**k):return mat(nome,(1.5,1.42,1.26),'plaza_stone',.25,varia=.12,musgo=k.pop('musgo',.12),sat=.55,**k)
def escura(nome='escura',**k):return mat(nome,(.62,.62,.62),'plaza_stone',.28,varia=.25,musgo=k.pop('musgo',.5),sat=.6,**k)
def madeira(nome='madeira',cor=(.20,.115,.055),**k):return mat(nome,cor,None,varia=.35,rug=.8,relevo=.6,**k)
