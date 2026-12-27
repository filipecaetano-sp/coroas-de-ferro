# Cenário permanente da cidade, modelado sobre plano.json e pintado na projeção exata do jogo.
# Uso: python3 cenario.py [escala] [amostras] [x0 y0 x1 y1]   (sem recorte: o quadro inteiro, em faixas)
import sys,os,json,math,random
DIR=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(DIR,'..','arquitetura','blender'))
from base3d import *
import numpy as np
P=json.load(open(os.path.join(DIR,'plano.json')));A=P['alturas'];Z=lambda px:px/ALT
R=random.Random(20)
limpar();sc=bpy.context.scene;sc.cycles.transparent_max_bounces=24;sc.cycles.max_bounces=4;sc.render.use_persistent_data=True;sc.render.film_transparent=False
def dentro(poly,u,v):
    i=False;j=len(poly)-1
    for k in range(len(poly)):
        (a,b),(c,d)=poly[k],poly[j]
        if (b>v)!=(d>v) and u<(c-a)*(v-b)/(d-b)+a:i=not i
        j=k
    return i
def borda(poly,u,v):
    m=9e9
    for k in range(len(poly)):
        (a,b),(c,d)=poly[k],poly[(k+1)%len(poly)];t=max(0,min(1,((u-a)*(c-a)+(v-b)*(d-b))/((c-a)**2+(d-b)**2)));m=min(m,math.hypot(a+(c-a)*t-u,b+(d-b)*t-v))
    return m
PAT=P['patamares'];LOTES=P['lotes'];NOS=P['nos'];RUAS=P['ruas'];ESC=P['escadas']
def rua_dist(u,v,h):
    m=9e9
    for a,b in RUAS:
        p,q=NOS[a],NOS[b]
        if p[2]!=h or q[2]!=h:continue
        l=(q[0]-p[0])**2+(q[1]-p[1])**2;t=max(0,min(1,((u-p[0])*(q[0]-p[0])+(v-p[1])*(q[1]-p[1]))/(l or 1)));m=min(m,math.hypot(p[0]+(q[0]-p[0])*t-u,p[1]+(q[1]-p[1])*t-v))
    return m
def lote_em(u,v,h,folga=0):
    for l in LOTES:
        r=l['n']/2+folga
        if l['h']==h and abs(u-l['u'])<r and abs(v-l['v'])<r:return l
def ruido(u,v,f=1,s=0,o=5):return noise.fractal(Vector((u*f+s,v*f-s,s*.7)),1,2,o)
# ---------- materiais ----------
def m_clara():return mat('laje',(1.40,1.35,1.24),'plaza_stone',.13,varia=.10,musgo=.14,sat=.45,sujo=.55,relevo=.22,liso=.5)
def m_media():return mat('laje2',(1.22,1.19,1.10),'plaza_stone',.14,liso=.4,varia=.13,musgo=.32,sat=.55,sujo=.6,relevo=.3)
def m_rust():return mat('laje3',(1.06,1.01,.90),'plaza_stone',.2,liso=.25,varia=.2,musgo=.45,sat=.62,sujo=.55,relevo=.4)
def m_muro():return mat('muro',(1.12,1.08,.99),'plaza_stone',.28,varia=.24,musgo=.40,sat=.62,sujo=.6,relevo=.45)
def m_muralha():return mat('muralha',(.98,.95,.89),'plaza_stone',.28,varia=.22,musgo=.34,sat=.55,sujo=.6,relevo=.5)
def m_borda():return mat('borda',(1.72,1.64,1.47),'plaza_stone',.25,varia=.12,musgo=.12,sat=.5,sujo=.55)
def m_escuro():return mat('escuro',(.03,.032,.032),None,varia=0,relevo=0,sujo=0)
def m_ferro():return mat('ferro',(.05,.047,.042),None,varia=.1,metal=.6,rug=.5,relevo=.2,sujo=.2)
def m_ouro():return mat('ouro',(.75,.47,.13),None,varia=.05,relevo=.1,sujo=.3,metal=.6,rug=.4)
def m_pano(n='pano',c=(.20,.012,.014)):return mat(n,c,None,varia=.06,relevo=.12,sujo=.35)
def no_de(m):
    nt=m.node_tree;return nt,nt.nodes,nt.links,nt.nodes['Principled BSDF']
def m_chao(nome,terra=.5,seco=.0):
    """Relva e terra pintadas, misturadas por ruído e por uma máscara de vértice (canal vermelho = terra, verde = rocha)."""
    m=bpy.data.materials.new(nome);nt,n,L,b=no_de(m);b.inputs['Roughness'].default_value=.95
    def tx(i,e,rot):
        tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(e,)*3;mp.inputs['Rotation'].default_value=(0,0,rot);t=n.new('ShaderNodeTexImage');t.image=img(i);L.new(tc.outputs['Object'],mp.inputs[0]);L.new(mp.outputs[0],t.inputs[0]);return t.outputs[0]
    def mul(c,f,s=1):
        h=n.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=s;L.new(c,h.inputs['Color']);x=n.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;L.new(h.outputs[0],x.inputs[6]);x.inputs[7].default_value=(*f,1);return x.outputs[2]
    def mix(f,a,c):
        x=n.new('ShaderNodeMix');x.data_type='RGBA';L.new(f,x.inputs[0]);L.new(a,x.inputs[6]);L.new(c,x.inputs[7]);return x.outputs[2]
    def rd(e,a,c,de=8):
        tc=n.new('ShaderNodeTexCoord');q=n.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=e;q.inputs['Detail'].default_value=de;L.new(tc.outputs['Object'],q.inputs[0]);r=n.new('ShaderNodeMapRange');r.inputs[1].default_value=a;r.inputs[2].default_value=c;L.new(q.outputs[0],r.inputs[0]);return r.outputs[0]
    g1=mul(tx('realm_ground',.16,.3),(1.15,1.22,.72),.75);g2=mul(tx('realm_ground',.27,1.7),(.70,.86,.42),.8);g=mix(rd(.42,.38,.62),g1,g2)
    s=mul(tx('realm_ground',.2,2.4),(1.75,1.5,.85),.55);g=mix(rd(.23,.55,.75),g,s)
    e=mul(tx('realm_earth',.2,.8),(1.12,1.0,.82),.8);e2=mul(tx('realm_earth',.33,2),(.78,.70,.56),.8);e=mix(rd(.7,.4,.65),e,e2)
    at=n.new('ShaderNodeVertexColor');at.layer_name='Col';se=n.new('ShaderNodeSeparateColor');L.new(at.outputs[0],se.inputs[0])
    ad=n.new('ShaderNodeMath');ad.operation='ADD';q=rd(1.9,.0,1.0,10);sb=n.new('ShaderNodeMath');sb.operation='SUBTRACT';L.new(q,sb.inputs[0]);sb.inputs[1].default_value=.5;L.new(se.outputs[0],ad.inputs[0]);L.new(sb.outputs[0],ad.inputs[1]);r=n.new('ShaderNodeMapRange');r.inputs[1].default_value=.38;r.inputs[2].default_value=.62;L.new(ad.outputs[0],r.inputs[0])
    c=mix(r.outputs[0],g,e)
    # rocha em volume (sem textura esticada nas paredes): cor, estratos e fendas por ruído 3D
    def r3d(e_,de,a,c_,x0,x1,dis=0,sz=1):
        tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,1,sz);q=n.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=e_;q.inputs['Detail'].default_value=de;q.inputs['Distortion'].default_value=dis;L.new(tc.outputs['Object'],mp.inputs[0]);L.new(mp.outputs[0],q.inputs[0]);r=n.new('ShaderNodeMapRange');r.inputs[1].default_value=a;r.inputs[2].default_value=c_;r.inputs[3].default_value=x0;r.inputs[4].default_value=x1;L.new(q.outputs[0],r.inputs[0]);return r.outputs[0]
    def cs(q):x=n.new('ShaderNodeRGB');x.outputs[0].default_value=(*q,1);return x.outputs[0]
    k=mix(r3d(1.0,11,.36,.64,0,1),cs((.24,.225,.19)),cs((.50,.47,.40)));k=mix(r3d(.35,6,.42,.66,0,.6),k,cs((.38,.31,.22)));k=mix(r3d(1.3,12,.40,.50,.8,0,1.3,2.6),k,cs((.09,.083,.066)));k=mix(r3d(.9,9,.52,.66,0,.75),k,cs((.10,.125,.045)))
    r2=n.new('ShaderNodeMapRange');r2.inputs[1].default_value=.35;r2.inputs[2].default_value=.6;ad2=n.new('ShaderNodeMath');ad2.operation='ADD';L.new(se.outputs[1],ad2.inputs[0]);L.new(sb.outputs[0],ad2.inputs[1]);L.new(ad2.outputs[0],r2.inputs[0]);c=mix(r2.outputs[0],c,k)
    pe=mul(tx('plaza_cobble',.34,.0),(1.10,1.03,.92),.62);pe2=mul(tx('plaza_cobble',.34,.0),(.72,.70,.60),.6);pe=mix(rd(.8,.42,.62),pe,pe2);ad3=n.new('ShaderNodeMath');ad3.operation='ADD';L.new(se.outputs[2],ad3.inputs[0]);L.new(sb.outputs[0],ad3.inputs[1]);r4=n.new('ShaderNodeMapRange');r4.inputs[1].default_value=.42;r4.inputs[2].default_value=.60;L.new(ad3.outputs[0],r4.inputs[0]);c=mix(r4.outputs[0],c,pe)
    mc=n.new('ShaderNodeMapRange');mc.inputs[1].default_value=.3;mc.inputs[2].default_value=.7;mc.inputs[3].default_value=.72;mc.inputs[4].default_value=1.18;tc=n.new('ShaderNodeTexCoord');q=n.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=.55;q.inputs['Detail'].default_value=6;L.new(tc.outputs['Object'],q.inputs[0]);L.new(q.outputs[0],mc.inputs[0]);cb=n.new('ShaderNodeCombineColor');[L.new(mc.outputs[0],cb.inputs[i]) for i in range(3)]
    x=n.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;L.new(c,x.inputs[6]);L.new(cb.outputs[0],x.inputs[7]);c=x.outputs[2]
    ao=n.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.7;ao.samples=5;r3=n.new('ShaderNodeMapRange');r3.inputs[1].default_value=.35;r3.inputs[2].default_value=.95;r3.inputs[3].default_value=.7;r3.inputs[4].default_value=0;L.new(ao.outputs['AO'],r3.inputs[0]);x=n.new('ShaderNodeMix');x.data_type='RGBA';L.new(r3.outputs[0],x.inputs[0]);L.new(c,x.inputs[6]);x.inputs[7].default_value=(.045,.05,.022,1)
    L.new(x.outputs[2],b.inputs['Base Color'])
    bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.6;bp.inputs['Distance'].default_value=.07;q=n.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=7;q.inputs['Detail'].default_value=10;L.new(tc.outputs['Object'],q.inputs[0]);bp.inputs['Distance'].default_value=.05;b2=n.new('ShaderNodeBump');b2.inputs['Distance'].default_value=.20;L.new(se.outputs[1],b2.inputs['Strength']);L.new(r3d(2.2,13,0,1,0,1,.7,1.8),b2.inputs['Height']);L.new(q.outputs[0],bp.inputs['Height']);L.new(b2.outputs[0],bp.inputs['Normal']);L.new(bp.outputs[0],b.inputs['Normal']);return m
def m_agua(nome='agua',fundo=(.012,.045,.052),claro=(.05,.15,.15)):
    m=bpy.data.materials.new(nome);nt,n,L,b=no_de(m);b.inputs['Roughness'].default_value=.09;b.inputs['IOR'].default_value=1.33
    tc=n.new('ShaderNodeTexCoord');q=n.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=.55;q.inputs['Detail'].default_value=7;L.new(tc.outputs['Object'],q.inputs[0]);r=n.new('ShaderNodeMapRange');r.inputs[1].default_value=.35;r.inputs[2].default_value=.7;L.new(q.outputs[0],r.inputs[0]);x=n.new('ShaderNodeMix');x.data_type='RGBA';L.new(r.outputs[0],x.inputs[0]);x.inputs[6].default_value=(*fundo,1);x.inputs[7].default_value=(*claro,1)
    ao=n.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=1.7;ao.samples=6;r3=n.new('ShaderNodeMapRange');r3.inputs[1].default_value=.35;r3.inputs[2].default_value=.92;r3.inputs[3].default_value=.8;r3.inputs[4].default_value=0;L.new(ao.outputs['AO'],r3.inputs[0]);y=n.new('ShaderNodeMix');y.data_type='RGBA';L.new(r3.outputs[0],y.inputs[0]);L.new(x.outputs[2],y.inputs[6]);y.inputs[7].default_value=(fundo[0]*.55,fundo[1]*.5,fundo[2]*.5,1);L.new(y.outputs[2],b.inputs['Base Color'])
    w=n.new('ShaderNodeTexNoise');w.inputs['Scale'].default_value=5;w.inputs['Detail'].default_value=5;w.inputs['Distortion'].default_value=1.2;mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,1.9,1);L.new(tc.outputs['Object'],mp.inputs[0]);L.new(mp.outputs[0],w.inputs[0]);bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.32;bp.inputs['Distance'].default_value=.05;L.new(w.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal']);return m
# ---------- grupos de malha: um objeto por material ----------
GR={};DEC=[0]          # DEC[0]: espaço decorativo em construção; as peças altas dele viram figura própria no jogo
class decor:
    def __init__(s,k):s.k=k
    def __enter__(s):DEC[0]=s.k
    def __exit__(s,*e):DEC[0]=0
def g(chave,mt=None,ch=.02):
    if DEC[0]:
        k=f'd{DEC[0]}_{chave}'
        if k not in GR:o,bm=malha(k,mt() if callable(mt) else mt);o['decor']=DEC[0];GR[k]=(o,bm,ch)
        return GR[k][1]
    if chave not in GR:GR[chave]=(*malha(chave,mt() if callable(mt) else mt),ch)
    return GR[chave][1]
def gasta(fn):
    """Roda a versão antiga de um trecho e joga o desenho fora: o sorteio anda igual e cada pedra do resto da cidade continua a mesma."""
    velho=dict(GR);GR.clear();antes=set(bpy.data.objects);fn();[bm.free() for _,bm,_c in GR.values()];GR.clear();GR.update(velho)
    for o in set(bpy.data.objects)-antes:bpy.data.objects.remove(o)
class novo:
    """Trecho refeito com sorteio próprio, para não mexer no do resto da cidade."""
    def __init__(s,k):s.k=k
    def __enter__(s):s.e=(R.getstate(),random.getstate());R.seed(s.k);random.seed(s.k)
    def __exit__(s,*e):R.setstate(s.e[0]);random.setstate(s.e[1])
def fechar():
    for o,bm,ch in GR.values():fim(o,bm,ch)
    GR.clear()
class local:
    """Tudo o que for criado em bm dentro do bloco é levado do referencial da borda (x ao longo, y para fora) para o mundo."""
    def __init__(s,bm,u,v,du,dv,z=0):
        # fora=(du,dv); ao longo = perpendicular
        s.bm=bm;s.n=len(bm.verts);f=Vector((dv,du,0));a=Vector((f.y,-f.x,0));s.M=Matrix((( a.x,f.x,0,v),(a.y,f.y,0,u),(0,0,1,z),(0,0,0,1)))
    def __enter__(s):return s.bm
    def __exit__(s,*e):
        s.bm.verts.ensure_lookup_table()
        for q in s.bm.verts[s.n:]:q.co=s.M@q.co
def arestas(poly):
    """Bordas voltadas para a câmera: (ponto médio, normal, comprimento, a, b)."""
    out=[];area=sum(poly[i][0]*poly[(i+1)%len(poly)][1]-poly[(i+1)%len(poly)][0]*poly[i][1] for i in range(len(poly)))
    for i in range(len(poly)):
        a,b=poly[i],poly[(i+1)%len(poly)];d=(b[0]-a[0],b[1]-a[1]);l=math.hypot(*d);n=(d[1]/l,-d[0]/l) if area>0 else (-d[1]/l,d[0]/l)
        if n[0]+n[1]>.05:out.append(((a[0]+b[0])/2,(a[1]+b[1])/2,n[0],n[1],l))
    return out
def arco(bm_ad,bm_f,c,raio,zi,prof=.9,larg=.17,sal=.07):
    """Vão em arco no referencial local: aduelas, ombreiras e fundo escuro."""
    q=max(9,round(raio*15))
    for i in range(q):
        t0,t1=math.pi*i/q+.02,math.pi*(i+1)/q-.02;vs=[]
        for s in (-.25,sal):
            for r,t in ((raio,t0),(raio+larg,t0),(raio+larg,t1),(raio,t1)):vs.append(bm_ad.verts.new((c+r*math.cos(t),s,zi+r*math.sin(t))))
        p,k=vs[:4],vs[4:];bm_ad.faces.new(p);bm_ad.faces.new(k[::-1])
        for e in range(4):bm_ad.faces.new((p[e],k[e],k[(e+1)%4],p[(e+1)%4]))
def vaos(l,evita):
    out=[];x=-l/2
    for a,b in sorted(evita):
        if a>x:out.append((x,min(a,l/2)))
        x=max(x,b)
    if x<l/2:out.append((x,l/2))
    return [(a,b) for a,b in out if b-a>.12]
def muro_contencao(u,v,du,dv,l,z0,z1,arcos=(),raio=.62,zi=None,mt='muro',fiada=.27,comp=.62,contraforte=True,balaustre=True,evita=(),moldura=False):
    """Muro de um patamar: alvenaria, embasamento, cimalha, contrafortes e guarda-corpo."""
    m0=m_muro if mt=='muro' else m_muralha;zi=zi if zi is not None else z0+(z1-z0)*.45
    def vazio(a,z):return any(abs(a-c)<(raio+.12)*(1 if z<zi else math.sqrt(max(0,1-((z-zi)/(raio+.12))**2)) if z<zi+raio+.12 else 0) for c in arcos)
    with local(g(mt,m0,.022),u,v,du,dv) as bm:bloco_muro(bm,'x',0,-l/2,l/2,z0,z1-.02,fiada=.2 if arcos else fiada,comp=.34 if arcos else comp,esp=.24,furo=vazio if arcos else None)
    with local(g('base',lambda:mat('emb',(.70,.69,.66),'plaza_stone',.28,varia=.25,musgo=.6,sat=.6),.03),u,v,du,dv) as bm:bloco_muro(bm,'x',.09,-l/2,l/2,z0-.3,z0+.22,fiada=.26,comp=.8)
    with local(g('fundo',m_escuro,0),u,v,du,dv) as bm:caixa(bm,-l/2,l/2,-1.6 if arcos else -.5,-1.5 if arcos else -.3,z0-.4,z1-.1)
    with local(g('borda',m_borda,.02),u,v,du,dv) as bm:
        for a,b in vaos(l,evita):
            coroa(bm,a,b,z1-.05,.42,.15)
            if moldura:
                coroa(bm,a,b,z1-.34,.3,.07,.95,.05);q=max(1,round((b-a)/.36))
                for i in range(q):c=a+(b-a)*(i+.5)/q;caixa(bm,c-.05,c+.05,-.05,.10,z1-.27,z1-.05,.003)
        for c in arcos:
            arco(bm,None,c,raio,zi)
            for s in (-1,1):caixa(bm,c+s*(raio+.085)-.085,c+s*(raio+.085)+.085,-.25,.07,z0-.2,zi,.006);caixa(bm,c+s*(raio+.085)-.13,c+s*(raio+.085)+.13,-.25,.11,zi-.09,zi+.03,.004)
    if contraforte and l>2.4 and not arcos:
        n=max(1,round(l/3.1))
        with local(g(mt,m0,.022),u,v,du,dv) as bm:
            for i in range(n+1):
                c=-l/2+l*i/n
                if any(a<c<b for a,b in evita):continue
                hh=z1-z0
                for k,(w,s) in enumerate(((.24,.30),(.19,.22),(.15,.13))):caixa(bm,c-w,c+w,-.1,s,z0-.2+k*hh/3.3,z0+(k+1)*hh/3.3,.01)
    if arcos and moldura:
        # pilastras entre os vãos, com base e capitel, e contraforte em degraus abaixo da linha dos arcos
        ps=sorted(arcos);ms=[-l/2+.2]+[(p+q)/2 for p,q in zip(ps,ps[1:])]+[l/2-.2]
        with local(g(mt,m0,.022),u,v,du,dv) as bm:
            for c in ms:
                if any(a-.1<c<b+.1 for a,b in evita):continue
                zz=z0-.2;k=0
                while zz<z1-.42:
                    t=min(z1-.36,zz+.3);w,sa=(.24,.26) if zz<z0+(z1-z0)*.22 else (.19,.17);caixa(bm,c-w,c+w,-.1,sa+R.uniform(-.008,.008),zz+.006,t-.006,.008);zz=t
        with local(g('borda',m_borda,.02),u,v,du,dv) as bm:
            for c in ms:
                if any(a-.1<c<b+.1 for a,b in evita):continue
                zc=z0+(z1-z0)*.22+.1;caixa(bm,c-.27,c+.27,-.1,.29,zc,zc+.08,.004);caixa(bm,c-.24,c+.24,-.1,.22,z1-.44,z1-.34,.004)
    if balaustre:guarda(u,v,du,dv,l,z1,evita,nobre=moldura)
def coroa(bm,a0,a1,z,larg=.42,alt=.15,comp=.85,sal=.08):
    n=max(1,round((a1-a0)/comp))
    for i in range(n):caixa(bm,a0+(a1-a0)*i/n+.008,a0+(a1-a0)*(i+1)/n-.008,-larg,sal,z,z+alt,.007)
def guarda(u,v,du,dv,l,z,evita=(),nobre=False):
    """Mureta baixa com pilaretes, aberta nas escadas."""
    livres=[];x=-l/2
    for a,b in sorted(evita):
        if a>x:livres.append((x,min(a,l/2)))
        x=max(x,b)
    if x<l/2:livres.append((x,l/2))
    for a,b in livres:
        if b-a<.5:continue
        n=max(1,round((b-a)/1.9))
        with local(g('guarda',m_borda,.018),u,v,du,dv) as bm:
            for i in range(n+1):
                c=a+.13+(b-a-.26)*i/n;caixa(bm,c-.12,c+.12,-.27,-.02,z+.08,z+.42,.006);caixa(bm,c-.16,c+.16,-.31,.02,z+.42,z+.50,.006,.0);caixa(bm,c-.10,c+.10,-.25,-.04,z+.50,z+.60,.004,.5)
            for i in range(n):
                p,q=a+.27+(b-a-.26)*i/n,a-.01+(b-a-.26)*(i+1)/n
                if nobre and q-p>.3:
                    caixa(bm,p,q,-.24,-.05,z+.09,z+.15,.004);caixa(bm,p,q,-.25,-.04,z+.36,z+.43,.005);w=max(2,round((q-p)/.17))
                    for j in range(w):
                        c=p+(q-p)*(j+.5)/w
                        for r0,r1,za,zb in((.032,.055,.15,.22),(.055,.028,.22,.36)):
                            A4=[bm.verts.new((c+r0*x,-.145+r0*y,z+za)) for x,y in((-1,-1),(1,-1),(1,1),(-1,1))];B4=[bm.verts.new((c+r1*x,-.145+r1*y,z+zb)) for x,y in((-1,-1),(1,-1),(1,1),(-1,1))]
                            for e in range(4):bm.faces.new((A4[e],A4[(e+1)%4],B4[(e+1)%4],B4[e]))
                else:caixa(bm,p,q,-.22,-.07,z+.10,z+.26,.008);caixa(bm,p,q,-.25,-.04,z+.26,z+.33,.008)
def inclina(vs,y,k):
    for q in vs:q.co.z-=(q.co.y-y)*k
def escada(e):
    u,v,du,dv,L_,C=e['u'],e['v'],e['du'],e['dv'],e['larg'],e['corr'];z1,z0=Z(e['de']),Z(e['ate']);n=max(3,round((z1-z0)/.142));real=e['id']=='real';gd=.36 if L_>2.5 else .24;q_=(z1-z0)/C;hs=(z1-z0)/n
    m_degrau=lambda:mat('degrau',(1.62,1.54,1.39),'plaza_stone',.22,varia=.13,musgo=.10,sat=.5,sujo=.62,relevo=.25)
    with local(g('degrau',m_degrau,.016),u,v,du,dv) as bm:
        # maciço contínuo sob os degraus: nenhum vão entre um degrau e outro
        ps=[(-.3,z1-hs*1.05),(C,z0-hs*.6),(C,z0-.6),(-.3,z0-.6)];A4=[bm.verts.new((-L_/2+.04,y,z)) for y,z in ps];B4=[bm.verts.new((L_/2-.04,y,z)) for y,z in ps]
        bm.faces.new(A4[::-1]);bm.faces.new(B4);[bm.faces.new((A4[k],A4[(k+1)%4],B4[(k+1)%4],B4[k])) for k in range(4)]
        for k in range(n):
            zt=z1-(z1-z0)*k/n;f0,f1=C*k/n-.06,C*(k+1)/n;ct=[-L_/2+gd-.03]+sorted(R.uniform(-L_/2+gd+.3,L_/2-gd-.3) for _ in range(max(1,round(L_/1.2))))+[L_/2-gd+.03]
            for a,b in zip(ct,ct[1:]):
                if b-a>.05:caixa(bm,a+.004,b-.004,f0,f1,zt-hs*1.7,zt,.003);caixa(bm,a+.004,b-.004,f1-.05,f1+.018,zt-.045,zt+.004,.002)
    ponte=real or e['id']=='avenida'
    # laterais: corrimão de pedra inclinado e contínuo, com pedestais nas pontas
    with local(g('borda',m_borda,.02),u,v,du,dv) as bm:
        q=max(2,round(C/.62))
        for s in (-1,1):
            a0,a1=sorted((s*(L_/2+.03),s*(L_/2-gd-.02)))
            for k in range(q):
                f0,f1=C*k/q,C*(k+1)/q;ym=(f0+f1)/2;za=z1-q_*ym+.34;inclina(caixa(bm,a0,a1,f0+.003,f1-.003,za-.10,za,.003),ym,q_)
            for f,zz in ((-.12,z1),(C+.1,z0)):
                w=.29 if L_>2.5 else .2;c=(a0+a1)/2;caixa(bm,c-w-.05,c+w+.05,f-w-.05,f+w+.05,zz-.1,zz+.10,.005);caixa(bm,c-w,c+w,f-w,f+w,zz+.1,zz+.62,.005);caixa(bm,c-w-.06,c+w+.06,f-w-.06,f+w+.06,zz+.62,zz+.73,.005)
    with local(g('muro',m_muro,.022),u,v,du,dv) as bm:
        q=max(3,round(C/.5))
        for s in (-1,1):
            a0,a1=sorted((s*L_/2,s*(L_/2-gd)));piso=(z0-.3 if not ponte else (Z(A['fosso']) if real else Z(A['lago']))-.3)
            for k in range(q):
                f0,f1=C*k/q+.004,C*(k+1)/q-.004;ym=(f0+f1)/2;za=z1-q_*ym+.24;j=piso
                while j<za-.03:
                    t=min(za,j+.27);vs=caixa(bm,a0+(.01 if s>0 else 0),a1-(0 if s>0 else .01),f0,f1,j+.006,t-.006,.008)
                    if t==za:inclina(vs[4:],ym,q_)
                    j=t
    if real:tapete(e)
def m_tapete():
    """Tecido próprio: vermelho profundo adamascado, galão dourado e trama fina."""
    f=os.path.join(DIR,'render','tapete.png')
    if not os.path.exists(f):
        import cv2
        W,H=512,512;yy,xx=np.mgrid[0:H,0:W].astype(np.float32);rg=np.random.default_rng(4);t=np.zeros((H,W,3),np.float32);base=np.array([150,26,30],np.float32)
        def losango(cx,cy,a,b):return np.abs(xx-cx)/a+np.abs(yy-cy)/b
        d=np.zeros((H,W),np.float32)
        for cy in(-128,0,128,256,384,512,640):
            for cx,o in((172,0),(256,64),(340,0)):
                l=losango(cx,cy+o,40,60);d=np.maximum(d,(np.abs(l-.82)<.07)*1.0);l=losango(cx,cy+o,16,26);d=np.maximum(d,(l<1)*.8)
                ang=np.arctan2(yy-cy-o,xx-cx);rr=np.hypot(xx-cx,(yy-cy-o)*.75);d=np.maximum(d,(np.abs(rr-24-6*np.cos(4*ang))<2.2)*.8)
        d=cv2.GaussianBlur(d,(0,0),1.1);t[:]=base;t*=(1-.30*d[...,None])
        ou=np.array([214,158,62],np.float32);b=np.minimum(xx,W-1-xx)
        for a0,a1,k in((10,17,1),(24,54,.92),(61,67,1)):
            m=((b>=a0)&(b<a1))[...,None];p=ou*k*(.86+.14*np.sin(yy*.9)[...,None])
            if a0==24:zz_=np.abs((yy%64)-32)/32*22+28;p=np.where((np.abs(b-zz_)<4)[...,None],base*.75,p)
            t=np.where(m,p,t)
        tr=(1+.07*np.sin(xx*1.57)*np.sin(yy*1.57)+.05*rg.standard_normal((H,W)).astype(np.float32));t*=tr[...,None]
        cv2.imwrite(f,np.clip(t[...,::-1],0,255).astype(np.uint8))
    m=bpy.data.materials.new('tapete');nt,n,L,b=no_de(m);b.inputs['Roughness'].default_value=.95;b.inputs['Sheen Weight'].default_value=.35
    uv=n.new('ShaderNodeUVMap');uv.uv_map='uv';t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f);L.new(uv.outputs[0],t.inputs[0])
    ao=n.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.16;ao.samples=8;r=n.new('ShaderNodeMapRange');r.inputs[1].default_value=.3;r.inputs[2].default_value=.95;r.inputs[3].default_value=.38;r.inputs[4].default_value=1;L.new(ao.outputs['AO'],r.inputs[0]);cb=n.new('ShaderNodeCombineColor');[L.new(r.outputs[0],cb.inputs[i]) for i in range(3)]
    x=n.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;L.new(t.outputs[0],x.inputs[6]);L.new(cb.outputs[0],x.inputs[7]);L.new(x.outputs[2],b.inputs['Base Color'])
    q=n.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=5;q.inputs['Detail'].default_value=4;tc=n.new('ShaderNodeTexCoord');L.new(tc.outputs['Object'],q.inputs[0]);bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.35;bp.inputs['Distance'].default_value=.05;L.new(q.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal']);return m
ESTRADO=dict(r=3.0,c=1.25,passo=.32,alt=.13)
ADRO=dict(ini=-3.05,centro=-1.42,r=1.34,meia=1.16)   # sobre o eixo da escadaria real, em células a partir do primeiro degrau
def tapete(e,larg=.86,folga=.03,esp=.05):
    """Uma só peça de tecido: sai da porta do castelo, atravessa o adro, cobre cada degrau e termina na praça."""
    u,v,du,dv,C=e['u'],e['v'],e['du'],e['dv'],e['corr'];z1,z0=Z(e['de']),Z(e['ate']);n=max(3,round((z1-z0)/.142));cs=P['castelo'];D=ESTRADO
    # começa debaixo da escadinha do salão e corre pelo adro até a escadaria
    pf=[(ADRO['ini'],z1+.02)]
    pf.append((0,z1+.02));hs=(z1-z0)/n
    for k in range(n):
        y=C*(k+1)/n+.02;pf+=[(y,z1-hs*k),(y,z1-hs*(k+1))]
    pf+=[(C+1.75,z0+.02)]
    # caminho com dobras arredondadas
    pts=[];ac=0
    for a,b in zip(pf,pf[1:]):
        l=math.hypot(b[0]-a[0],b[1]-a[1]);q=max(2,int(l/.045))
        for i in range(q):t=i/q;pts.append((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,ac+l*t))
        ac+=l
    pts.append((*pf[-1],ac));dens=pts
    for _ in range(2):dens=[dens[0]]+[((a[0]+b[0]*2+c[0])/4,(a[1]+b[1]*2+c[1])/4,b[2]) for a,b,c in zip(dens,dens[1:],dens[2:])]+[dens[-1]]
    m=16;V=[];U=[];f=Vector((dv,du,0));al=Vector((f.y,-f.x,0))
    for i,(y,z,ss) in enumerate(dens):
        a,b=dens[max(0,i-1)],dens[min(len(dens)-1,i+1)];ty,tz=b[0]-a[0],b[1]-a[1];l=math.hypot(ty,tz) or 1;ny,nz=-tz/l,ty/l
        if nz<0 or (nz<.02 and ny<0):ny,nz=-ny,-nz
        for j in range(m+1):
            x=(j/m-.5)*2;o=folga+esp*.6+.014*ruido(x*1.4,ss*1.1,1,9,3)+.012*max(0,abs(x)-.93)*-14;xx_=x*larg+.012*math.sin(ss*2.1+x)
            p=Vector((v,u,0))+al*xx_+f*(y+ny*o);V.append((p.x,p.y,z+nz*o));U.append((j/m,ss/(2*larg)))
    k=m+1;F=[(i*k+j,i*k+j+1,(i+1)*k+j+1,(i+1)*k+j) for i in range(len(dens)-1) for j in range(m)]
    # espessura nas bordas e na ponta
    for i in range(len(dens)):
        y,z,ss=dens[i]
        for j,s_ in((0,-1),(m,1)):q=V[i*k+j];V.append((q[0],q[1],q[2]-esp));U.append((.03 if s_<0 else .97,ss/(2*larg)))
    b0=len(dens)*k
    for i in range(len(dens)-1):F+=[(i*k,b0+2*i,b0+2*i+2,(i+1)*k),(i*k+m,(i+1)*k+m,b0+2*i+3,b0+2*i+1)]
    me=bpy.data.meshes.new('tapete');me.from_pydata(V,[],F);uv=me.uv_layers.new(name='uv')
    for l in me.loops:uv.data[l.index].uv=U[l.vertex_index]
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.materials.append(m_tapete());o=bpy.data.objects.new('tapete',me);sc.collection.objects.link(o)
    # franja dourada na ponta de baixo
    with local(g('ouro',m_ouro,.004),u,v,du,dv) as bm:
        for i in range(44):c=-larg+2*larg*(i+.5)/44;caixa(bm,c-.012,c+.012,C+1.75,C+1.90+R.uniform(-.02,.02),z0+.03,z0+.05,.002)
FOGOS=[]
def braseiro(u,v,z,e=1):
    """Pira de ferro com tripé, cesto e lenha; a chama é animada no jogo."""
    FOGOS.append([round(u,2),round(v,2),round((z+.50*e)*ALT,1),e,DEC[0]]);bm=g('ferro',m_ferro,.01);x,y=v,u
    cil(bm,x,y,z,z+.05*e,.2*e,.18*e,12)
    for t in range(3):
        a=2*math.pi*t/3+.4;p,q=(x+.17*e*math.cos(a),y+.17*e*math.sin(a)),(x+.10*e*math.cos(a),y+.10*e*math.sin(a));w=.02*e
        A4=[bm.verts.new((p[0]+w*i,p[1]+w*j,z+.05*e)) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))];B4=[bm.verts.new((q[0]+w*i,q[1]+w*j,z+.32*e)) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))];[bm.faces.new((A4[k],A4[(k+1)%4],B4[(k+1)%4],B4[k])) for k in range(4)]
    cil(bm,x,y,z+.30*e,z+.50*e,.11*e,.25*e,14);anel(g('ouro',m_ouro,.004),x,y,z+.47*e,z+.52*e,.235*e,.27*e,14,jit=.001,g=.0)
    b2=g('brasa',lambda:mat('brasa',(.60,.13,.02),None,varia=.7,emit=1.1,sujo=0,relevo=0),0)
    for t in range(7):a=t*2.4;rr=.13*e*math.sqrt(t/7);cil(b2,x+rr*math.cos(a),y+rr*math.sin(a),z+.45*e,z+.54*e,.055*e,.03*e,6)
PANOS=[]
def estandarte(u,v,z,alt=2.6,tipo=0,esc=1,espelho=0):
    """Só o mastro e a base ficam na pintura. tipo 0 = pendão de travessa, 1 = flâmula ao vento."""
    x,y=v,u;bm=g('ferro',m_ferro,.01);bo=g('borda',m_borda,.02);caixa(bo,x-.21,x+.21,y-.21,y+.21,z-.05,z+.12,.005);caixa(bo,x-.15,x+.15,y-.15,y+.15,z+.12,z+.26,.005)
    cil(bm,x,y,z+.2,z+alt,.042,.032,8);cil(g('ouro',m_ouro,.004),x,y,z+alt,z+alt+.07,.06,.06,10);cil(g('ouro'),x,y,z+alt+.07,z+alt+.24,.055,.008,8)
    PANOS.append([round(u,2),round(v,2),round((z+alt-.10)*ALT,1),tipo,esc,espelho,DEC[0]])
def pendente(u,v,z,face,esc=1):
    """Pendão preso à parede; face 'u' ou 'v'. O suporte é pintado."""
    f=(1,0) if face=='u' else (0,1)
    with local(g('ferro',m_ferro,.01),u,v,*f) as bm:caixa(bm,-.36*esc,.36*esc,.02,.07,z-.02,z+.03,.001);[caixa(bm,s*.30*esc-.02,s*.30*esc+.02,-.1,.05,z-.01,z+.02,.001) for s in(-1,1)]
    PANOS.append([round(u+f[0]*.07,2),round(v+f[1]*.07,2),round(z*ALT,1),2 if face=='u' else 3,esc,0,DEC[0]])
def lajes(nome,poly,h,m,pas=(.75,1.05),comp=(.8,1.5),margem=.32,falta=None,z=0,filtro=None,giro=0):
    """Piso de lajes soltas; cada fiada tem largura própria. falta(u,v) devolve True onde o chão aparece."""
    bm=g(nome,m,.022);zz=Z(h)+z;us=[p[0] for p in poly];vs=[p[1] for p in poly];u=min(us)
    while u<max(us):
        w=R.uniform(*pas);v=min(vs)+R.uniform(-1,0)
        while v<max(vs):
            c=R.uniform(*comp);a,b=u+w/2,v+c/2
            ok=all(dentro(poly,a+p*(w/2-.02),b+q*(c/2-.02)) for p in (-1,1) for q in (-1,1))
            # aparas junto da borda
            if not ok:
                cc=c
                for f in (.6,.35):
                    if all(dentro(poly,a+p*(w/2-.02),v+(.5+q*.5)*c*f) for p in (-1,1) for q in (0,1)):c=c*f;b=v+c/2;ok=True;break
                    if all(dentro(poly,a+p*(w/2-.02),v+cc-(.5+q*.5)*cc*f) for p in (-1,1) for q in (0,1)):v0=v+cc*(1-f);b=v0+cc*f/2;ok=True;cx=cc*f;break
                else:cx=c
                if ok and b!=v+c/2:
                    if not(filtro and not filtro(a,b)) and not(falta and falta(a,b)):t=caixa(bm,b-cx/2+.012,b+cx/2-.012,u+.012,u+w-.012,zz-.1,zz+R.uniform(0,.025),.01)
                    v+=cc;continue
            if ok and not(filtro and not filtro(a,b)) and not(falta and falta(a,b)):
                t=caixa(bm,v+.012,v+c-.012,u+.012,u+w-.012,zz-.1,zz+R.uniform(0,.028),.012);k=R.uniform(-.012,.012)
                for q in t[4:]:q.co.z+=(q.co.y-a)*k*2
            v+=c
        u+=w
def chapa(nome,poly,z,m,cor=None,passo=None):
    """Chão contínuo; com passo, vira malha fina com máscara de cor por vértice."""
    if passo:
        us=[p[0] for p in poly];vs=[p[1] for p in poly];nu=int((max(us)-min(us))/passo)+1;nv=int((max(vs)-min(vs))/passo)+1;P_=[(min(us)+i*passo,min(vs)+j*passo) for i in range(nu+1) for j in range(nv+1)];F=[]
        for i in range(nu):
            for j in range(nv):
                if dentro(poly,min(us)+(i+.5)*passo,min(vs)+(j+.5)*passo):k=i*(nv+1)+j;F.append((k,k+1,k+nv+2,k+nv+1))
        me=bpy.data.meshes.new(nome);me.from_pydata([(v,u,z(u,v) if callable(z) else z) for u,v in P_],[],F)
        at=me.color_attributes.new('Col','FLOAT_COLOR','POINT');at.data.foreach_set('color',np.array([((*cor(u,v),0,0)[:3]+(1,)) for u,v in P_],dtype=np.float32).ravel())
        me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    else:
        me=bpy.data.meshes.new(nome);me.from_pydata([(v,u,z) for u,v in poly],[],[tuple(range(len(poly)))])
    o=bpy.data.objects.new(nome,me);me.materials.append(m);sc.collection.objects.link(o);return o
def m_rocha():
    m=bpy.data.materials.new('rocha');nt,n,L,b=no_de(m);b.inputs['Roughness'].default_value=.93;tc=n.new('ShaderNodeTexCoord');geo=n.new('ShaderNodeNewGeometry')
    def rd(e,de,a,c,x0,x1,dis=0,vec=None):
        q=n.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=e;q.inputs['Detail'].default_value=de;q.inputs['Distortion'].default_value=dis;L.new(vec or tc.outputs['Object'],q.inputs[0]);r=n.new('ShaderNodeMapRange');r.inputs[1].default_value=a;r.inputs[2].default_value=c;r.inputs[3].default_value=x0;r.inputs[4].default_value=x1;L.new(q.outputs[0],r.inputs[0]);return r.outputs[0]
    def mix(f,a,c,mo='MIX'):
        x=n.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type=mo
        for i,w in((0,f),(6,a),(7,c)):
            if hasattr(w,'is_output'):L.new(w,x.inputs[i])
            else:x.inputs[i].default_value=w
        return x.outputs[2]
    c=mix(rd(1.1,10,.35,.65,0,1),(.30,.285,.245,1),(.56,.53,.455,1));c=mix(rd(.35,6,.4,.65,0,.6),c,(.44,.37,.265,1))
    mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,1,3.2);L.new(tc.outputs['Object'],mp.inputs[0]);c=mix(rd(1.5,12,.40,.50,.75,0,1.2,mp.outputs[0]),c,(.13,.12,.095,1))
    sp=n.new('ShaderNodeSeparateXYZ');L.new(geo.outputs['Normal'],sp.inputs[0]);ad=n.new('ShaderNodeMath');ad.operation='ADD';L.new(sp.outputs[2],ad.inputs[0]);L.new(rd(1.7,8,0,1,-.45,.45),ad.inputs[1]);r=n.new('ShaderNodeMapRange');r.inputs[1].default_value=.62;r.inputs[2].default_value=.86;r.inputs[4].default_value=.92;L.new(ad.outputs[0],r.inputs[0])
    c=mix(r.outputs[0],c,mix(rd(9,8,.4,.6,0,1),(.045,.062,.018,1),(.125,.155,.045,1)))
    ao=n.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.6;ao.samples=6;r3=n.new('ShaderNodeMapRange');r3.inputs[1].default_value=.3;r3.inputs[2].default_value=.9;r3.inputs[3].default_value=.6;r3.inputs[4].default_value=0;L.new(ao.outputs['AO'],r3.inputs[0]);c=mix(r3.outputs[0],c,(.06,.06,.042,1));L.new(c,b.inputs['Base Color'])
    bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.9;bp.inputs['Distance'].default_value=.12;L.new(rd(3.2,14,0,1,0,1,.8),bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal']);return m
_ro=[]
def rochedo(u,v,z,tam,alto=1.0,semente=None,lado=None):
    """Bloco de rocha natural facetado, com estratos; z é o pé (já enterrado)."""
    if not _ro:
        for k in range(9):
            bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=4,radius=1);q=random.Random(k*31+5);pl=[(Vector((q.gauss(0,1),q.gauss(0,1),q.gauss(0,.7))).normalized(),q.uniform(.46,.80)) for _ in range(12)]
            for a in bm.verts:
                d=a.co.normalized();rr=1.0
                for nn,dd in pl:
                    t=d.dot(nn)
                    if t>.05:rr=min(rr,dd/t)
                a.co=d*(rr+.045*noise.fractal(d*3.1+Vector((k*9,0,0)),1,2,5)+.03*(noise.cell(Vector((0,k,d.z*4)))-.5))
            me=bpy.data.meshes.new(f'rocha{k}');bm.to_mesh(me);bm.free()
            for p in me.polygons:p.use_smooth=True
            me.set_sharp_from_angle(angle=.42);me.materials.append(_rm());_ro.append(me)
    o=bpy.data.objects.new('rocha',R.choice(_ro));sc.collection.objects.link(o);o.location=(v,u,z+tam*alto*.45);o.scale=(tam*R.uniform(.8,1.15),tam*R.uniform(.8,1.15),tam*alto);o.rotation_euler=(R.uniform(-.16,.16),R.uniform(-.16,.16),R.uniform(0,6.28))
    if DEC[0]:o['decor']=DEC[0]
    return o
_rmm=[]
def _rm():
    if not _rmm:_rmm.append(m_rocha())
    return _rmm[0]
def m_buxo(nome='buxo',a=(.018,.040,.010),b_=(.085,.145,.030)):
    m=bpy.data.materials.get(nome)
    if m:return m
    m=bpy.data.materials.new(nome);nt,n,L,b=no_de(m);b.inputs['Roughness'].default_value=.8;tc=n.new('ShaderNodeTexCoord');q=n.new('ShaderNodeTexVoronoi');q.inputs['Scale'].default_value=17;L.new(tc.outputs['Object'],q.inputs[0]);r=n.new('ShaderNodeMapRange');r.inputs[1].default_value=.0;r.inputs[2].default_value=.75;r.inputs[3].default_value=1;r.inputs[4].default_value=0;L.new(q.outputs[0],r.inputs[0]);x=n.new('ShaderNodeMix');x.data_type='RGBA';L.new(r.outputs[0],x.inputs[0]);x.inputs[6].default_value=(*a,1);x.inputs[7].default_value=(*b_,1);L.new(x.outputs[2],b.inputs['Base Color']);bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=1;bp.inputs['Distance'].default_value=.06;L.new(r.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal']);return m
def topiaria(u,v,z,r,alt,forma='cone'):
    """Buxo podado: cone, esfera ou cilindro, com folhagem irregular."""
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=4,radius=1);s_=R.uniform(0,99)
    for a in bm.verts:
        d=a.co.normalized();t=(d.z+1)/2
        if forma=='cone':k=(1-t)**.62*1.12+.03;p=Vector((d.x/max(.05,math.hypot(d.x,d.y))*k*min(1,math.hypot(d.x,d.y)*3+.0),d.y/max(.05,math.hypot(d.x,d.y))*k*min(1,math.hypot(d.x,d.y)*3+.0),t))
        else:p=Vector((d.x,d.y,t))
        w=1+.12*noise.fractal(Vector((d.x*3+s_,d.y*3,d.z*4)),1,2,4);a.co=Vector((p.x*r*w,p.y*r*w,p.z*alt))
    me=bpy.data.meshes.new('topiaria');bm.to_mesh(me);bm.free();[setattr(p,'use_smooth',True) for p in me.polygons];me.materials.append(m_buxo());o=bpy.data.objects.new('topiaria',me);o.location=(v,u,z);sc.collection.objects.link(o)
    if DEC[0]:o['decor']=DEC[0]
    return o
def sebe3(u0,v0,u1,v1,z,larg=.28,alt=.34):
    """Cerca viva podada em linha."""
    l=math.hypot(u1-u0,v1-v0);n=max(2,int(l/.09));m_=8;V=[];F=[];dx,dy=(v1-v0)/l,(u1-u0)/l
    for i in range(n+1):
        t=i/n
        for j in range(m_+1):
            a=math.pi*j/m_;x=-math.cos(a);y=min(1,math.sin(a)*1.5);w=1+.16*noise.fractal(Vector((v0+dx*l*t*1.0+x,u0+dy*l*t,y*2))*3,1,2,4);px=v0+(v1-v0)*t-dy*x*larg/2*w;py=u0+(u1-u0)*t+dx*x*larg/2*w;V.append((px,py,z+y*alt*w))
    k=m_+1;F=[(i*k+j,i*k+j+1,(i+1)*k+j+1,(i+1)*k+j) for i in range(n) for j in range(m_)]+[tuple(range(k)),tuple(range(n*k+m_,n*k-1,-1))]
    me=bpy.data.meshes.new('sebe');me.from_pydata(V,[],F);[setattr(p,'use_smooth',True) for p in me.polygons];me.materials.append(m_buxo());o=bpy.data.objects.new('sebe',me);sc.collection.objects.link(o)
    if DEC[0]:o['decor']=DEC[0]
    return o
def esculpida(i):
    """Figura do acervo convertida em escultura: tira a cor própria e guarda só o volume."""
    import cv2
    n='escultura_'+i;f=os.path.join(DIR,'render',n+'.png');im=bpy.data.images.get(n)
    if im:return im
    q=cv2.imread(os.path.join(RAIZ,'out','textures',i+'.webp'),cv2.IMREAD_UNCHANGED);q=cv2.resize(q,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC);a=q[...,3].astype(np.float32)/255;L_=cv2.cvtColor(q[...,:3],cv2.COLOR_BGR2GRAY).astype(np.float32)/255
    k=max(q.shape[:2]);bl=lambda x,s_:cv2.GaussianBlur(x*a,(0,0),s_)/np.maximum(cv2.GaussianBlur(a,(0,0),s_),1e-3);m=bl(L_,k*.022);m2=bl(L_,k*.10);sd=np.sqrt(np.maximum(bl((L_-m)**2,k*.05),1e-5));d=(L_-m)/(sd+.035);v_=.55+.17*d+.30*(m-m2)+.20*(bl(L_,k*.004)-m)
    yy,xx=np.mgrid[0:q.shape[0],0:q.shape[1]].astype(np.float32);v_+=.10*(.5-xx/q.shape[1])-.10*(yy/q.shape[0]-.4);v_=np.clip(v_,.06,1.0);v_=np.where(v_>.62,.62+(v_-.62)*1.45,v_).clip(0,1);o=np.dstack([v_*255]*3+[q[...,3]]).astype(np.uint8);cv2.imwrite(f,o);im=bpy.data.images.load(f);im.name=n;return im
# Figuras pintadas do acervo, de frente para a câmera e com sombra própria.
_pm={}
def m_pintura(i,luz=.92,sat=1.0,cor=(1,1,1),cinza=False):
    ch=(i,cor,cinza,luz);sat=0 if cinza else sat
    if ch in _pm:return _pm[ch]
    m=bpy.data.materials.new('p_'+i);nt,n,L,b=no_de(m);n.remove(b);o=n['Material Output'];t=n.new('ShaderNodeTexImage');t.image=esculpida(i) if cinza else img(i);t.extension='CLIP'
    h=n.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=sat;L.new(t.outputs[0],h.inputs['Color']);mm=n.new('ShaderNodeMix');mm.data_type='RGBA';mm.blend_type='MULTIPLY';mm.inputs[0].default_value=1;L.new(h.outputs[0],mm.inputs[6]);mm.inputs[7].default_value=(*cor,1)
    e=n.new('ShaderNodeEmission');e.inputs[1].default_value=luz;L.new(mm.outputs[2],e.inputs[0]);tr=n.new('ShaderNodeBsdfTransparent');x=n.new('ShaderNodeMixShader');L.new(t.outputs[1],x.inputs[0]);L.new(tr.outputs[0],x.inputs[1]);L.new(e.outputs[0],x.inputs[2]);L.new(x.outputs[0],o.inputs[0]);_pm[ch]=m;return m
CR=Vector((-1,1,0)).normalized();CU=Vector((-math.sin(E)/math.sqrt(2),-math.sin(E)/math.sqrt(2),math.cos(E)));CD=Vector((math.cos(E)/math.sqrt(2),math.cos(E)/math.sqrt(2),math.sin(E)))
def pintura(i,u,v,h,w,esp=False,pe=.06,cor=(1,1,1),z=None,frente=0,cinza=False,luz=.92):
    """w em px do mundo; o pé da figura fica em (u,v,h)."""
    im=img(i);a,b=im.size;W_=w/PX;H_=W_*b/a;p=Vector((v,u,Z(h) if z is None else z))-CU*(H_*pe)+CD*frente;q=[p-CR*W_/2,p+CR*W_/2,p+CR*W_/2+CU*H_,p-CR*W_/2+CU*H_]
    me=bpy.data.meshes.new('p');me.from_pydata(q,[],[(0,1,2,3)]);uv=me.uv_layers.new()
    for k,c in enumerate(((1,0),(0,0),(0,1),(1,1)) if esp else ((0,0),(1,0),(1,1),(0,1))):uv.data[k].uv=c
    me.materials.append(m_pintura(i,cor=cor,cinza=cinza,luz=luz));o=bpy.data.objects.new('p',me);sc.collection.objects.link(o)
    if DEC[0]:o['decor']=DEC[0]
    return o
# etapa da reconstrução (etapas.py): sem a variável, a cidade pronta
ETAPA=int(os.environ['ETAPA']) if os.environ.get('ETAPA') else None
if ETAPA is not None:
    random.seed(650+ETAPA)
    def tapete(e,**k):[R.uniform(-.02,.02) for _ in range(44)]     # mesmo gasto de sorteio da franja: o resto da cena não muda
    if ETAPA<2:
        def estandarte(*a,**k):pass
        def pendente(*a,**k):pass
        def braseiro(*a,**k):pass
exec(open(os.path.join(DIR,'cenas.py')).read())
if ETAPA is None:json.dump(dict(fogos=FOGOS,panos=PANOS),open(os.path.join(DIR,'fogos.json'),'w'))   # chamas e panos animados do jogo
TALL=[o for o in sc.collection.objects if o.get('decor')]
def caixa_tela(obs):
    b=[9e9,9e9,-9e9,-9e9]
    for o in obs:
        M=o.matrix_world if o.parent else Matrix.LocRotScale(o.location,o.rotation_euler,o.scale)
        for q in o.data.vertices:
            p=M@q.co;x_,y_=32*(p.y-p.x),20*(p.x+p.y)-p.z*ALT;b=[min(b[0],x_),min(b[1],y_),max(b[2],x_),max(b[3],y_)]
    return [math.floor(b[0]-3),math.floor(b[1]-3),math.ceil(b[2]+3),math.ceil(b[3]+3)]
if __name__=='__main__':
    a=sys.argv[1:]
    if a==['fogos']:sys.exit()
    if a and a[0]=='decor':
        # cada espaço decorativo: só as peças altas, com fundo transparente e a luz da cidade inteira
        esc=float(a[1]) if len(a)>1 else 2;am=int(a[2]) if len(a)>2 else 40;so=[int(k) for k in a[3:]];f=os.path.join(DIR,'decor.json');J=json.load(open(f)) if os.path.exists(f) and so else {};sc.render.film_transparent=True
        for o in sc.collection.objects:
            if o.get('decor') or o.data.name[:1]=='p' and o.name.split('.')[0]=='p':o.visible_camera=False
            else:o.is_holdout=True      # o que está na frente recorta a peça
        for k in sorted({o['decor'] for o in TALL}):
            if so and k not in so:continue
            ob=[o for o in TALL if o['decor']==k]
            for o in ob:o.visible_camera=True
            b=caixa_tela(ob);quadro(f'../../cidade/render/decor_{k}',*b,escala=esc,amostras=am);J[str(k)]=[*b,esc];print('decor',k,b,flush=True)
            for o in ob:o.visible_camera=False
        json.dump(J,open(f,'w'));sys.exit()
    for o in TALL:o.visible_camera=False      # na pintura fica só a sombra delas
    if a and a[0]=='prof':
        # posição de cada ponto visível: serve para esconder gente, panos e chamas atrás de muros, torres e árvores
        esc=float(a[1]) if len(a)>1 else .75;sc.view_layers[0].use_pass_position=True;sc.view_layers[0].pass_alpha_threshold=.5;sc.cycles.use_denoising=False;sc.cycles.max_bounces=0
        im_=sc.render.image_settings;im_.media_type='MULTI_LAYER_IMAGE';im_.file_format='OPEN_EXR_MULTILAYER';x,y,w,h=P['quadro'];quadro('../../cidade/render/prof',x,y,x+w,y+h,escala=esc,amostras=4);sys.exit()
    esc=float(a[0]) if a else 1.5;am=int(a[1]) if len(a)>1 else 48
    if len(a)>5:
        if len(a)>6:
            for o in TALL:o.visible_camera=True
        quadro(os.environ.get('SAIDA_CIDADE','../../cidade/render/recorte'),*[float(k) for k in a[2:6]],escala=esc,amostras=am)
    else:
        x,y,w,h=P['quadro'];n=max(1,round(w*h*esc*esc/2.2e6));f=h/n;s=16
        for i in range(n):
            quadro(os.environ.get('SAIDA_CIDADE','../../cidade/render/faixa')+f'_{i:02d}',x,y+i*f-s,x+w,y+(i+1)*f+s,escala=esc,amostras=am);print('faixa',i+1,n,flush=True)
        if ETAPA is None:json.dump(dict(n=n,folga=s,escala=esc,altura=f),open(os.path.join(DIR,'render','faixas.json'),'w'))
