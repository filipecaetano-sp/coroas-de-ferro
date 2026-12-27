# Modelos das unidades do mapa do reino (Blender como módulo: bpy).
# Tudo é montado quadro a quadro a partir de juntas calculadas por script (cinemática direta + IK de duas barras).
# Espaço local de cada unidade: +X para a frente, +Y para a esquerda dela, +Z para cima; metros; origem no chão.
# A cor de equipe é o vermelho puro 'time' (o jogo recolore por matiz): nenhum outro material chega perto dele.
import bpy,bmesh,math,random
from mathutils import Vector,Matrix,noise

PI=math.pi;TAU=2*math.pi
V=lambda x,y,z:Vector((x,y,z))
def lerp(a,b,t):return a+(b-a)*t
def suave(t):t=max(0,min(1,t));return t*t*(3-2*t)
def Rx(a):return Matrix.Rotation(a,4,'X')
def Ry(a):return Matrix.Rotation(a,4,'Y')
def Rz(a):return Matrix.Rotation(a,4,'Z')
def T(*v):return Matrix.Translation(Vector(v[0] if len(v)==1 else v))
def chaves(k,t):
    """Interpola uma lista de poses-chave [(t,dict)] (valores numéricos ou Vector)."""
    if t<=k[0][0]:return k[0][1]
    for (a,p),(b,q) in zip(k,k[1:]):
        if t<=b:
            f=suave((t-a)/(b-a));return {n:(p[n].lerp(q[n],f) if isinstance(p[n],Vector) else lerp(p[n],q[n],f)) for n in p}
    return k[-1][1]

# ------------------------------------------------------------------ materiais
# cor linear, rugosidade, metal, variação, escala do ruído, relevo
MATS={
 'time':((.40,.005,.005),.95,0,.34,9,.6),          # tecido da equipe
 'time2':((.30,.003,.003),.95,0,.25,9,.5),         # dobra/forro do tecido da equipe
 'pele':((.56,.30,.17),.7,0,.08,20,0),
 'barba':((.055,.030,.012),.9,0,.5,40,.8),
 'aco':((.29,.28,.27),.40,.85,.28,9,.2),
 'malha':((.150,.145,.140),.52,.65,.42,48,.8),
 'ouro':((.78,.50,.11),.34,.85,.15,12,.2),
 'couro':((.130,.068,.022),.65,0,.35,14,.5),
 'couro2':((.058,.032,.012),.7,0,.35,14,.5),
 'calca':((.060,.048,.032),.95,0,.3,12,.4),
 'madeira':((.235,.132,.050),.78,0,.45,0,.8),
 'madeira2':((.115,.062,.024),.8,0,.45,0,.8),
 'corte':((.60,.40,.17),.8,0,.35,30,.3),
 'casca':((.085,.052,.026),.95,0,.55,22,1.0),
 'ferro':((.085,.085,.090),.45,.8,.3,18,.3),
 'linho':((.55,.47,.30),.95,0,.22,14,.5),
 'bandagem':((.80,.76,.64),.95,0,.15,25,.4),
 'saco':((.36,.255,.115),.95,0,.3,30,.9),
 'palha':((.66,.47,.10),.9,0,.55,45,1.0),
 'folha':((.085,.145,.025),.9,0,.6,30,.8),
 'fruta':((.55,.26,.015),.6,0,.3,20,0),
 'pedra':((.265,.245,.21),.92,0,.35,7,1.0),
 'minerio':((.070,.075,.090),.5,.55,.55,11,1.0),
 'ferrugem':((.23,.105,.028),.75,.25,.5,16,.8),
 'verde':((.075,.105,.040),.95,0,.3,11,.5),
 'ocre':((.270,.170,.055),.95,0,.3,11,.5),
 'terra':((.150,.092,.045),.95,0,.3,11,.5),
 'capuz':((.052,.062,.048),.97,0,.35,10,.6),
 'azulado':((.085,.110,.130),.95,0,.3,11,.5),
 'corda':((.34,.24,.10),.95,0,.35,60,.8),
 'baio':((.150,.072,.022),.62,0,.28,5,.25),
 'tordilho':((.30,.28,.245),.65,0,.35,7,.25),
 'tracao':((.085,.048,.022),.65,0,.3,5,.25),
 'crina':((.022,.014,.008),.6,0,.5,35,.8),
 'casco':((.035,.028,.020),.45,0,.2,20,0),
 'branco':((.62,.58,.50),.8,0,.2,20,0),
 'olho':((.012,.008,.005),.3,0,0,1,0),
}
_mats={}
def material(nome):
    m=_mats.get(nome)
    if m:return m
    cor,rug,metal,var,esc,rel=MATS[nome]
    m=bpy.data.materials.new(nome);nt=m.node_tree;n=nt.nodes;L=nt.links
    b=n['Principled BSDF'];b.inputs['Roughness'].default_value=rug;b.inputs['Metallic'].default_value=metal
    b.inputs['Specular IOR Level'].default_value=.12 if nome.startswith('time') else .35
    at=n.new('ShaderNodeAttribute');at.attribute_name='p'
    mp=n.new('ShaderNodeMapping');L.new(at.outputs['Vector'],mp.inputs['Vector'])
    if nome.startswith('madeira'):mp.inputs['Scale'].default_value=(2,38,38);esc=1       # veios
    ns=n.new('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=esc or 1;ns.inputs['Detail'].default_value=4;L.new(mp.outputs[0],ns.inputs['Vector'])
    rp=n.new('ShaderNodeMapRange');rp.inputs[1].default_value=.32;rp.inputs[2].default_value=.68;rp.inputs[3].default_value=1-var;rp.inputs[4].default_value=1+var*.8
    L.new(ns.outputs['Fac'],rp.inputs[0])
    def mult(a,bb):
        x=n.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1
        for i,v in ((6,a),(7,bb)):
            if isinstance(v,tuple):x.inputs[i].default_value=v
            else:L.new(v,x.inputs[i])
        return x.outputs[2]
    col=mult((*cor,1),rp.outputs[0])
    ao=n.new('ShaderNodeAmbientOcclusion');ao.samples=4;ao.inputs['Distance'].default_value=.16
    r2=n.new('ShaderNodeMapRange');r2.inputs[1].default_value=.3;r2.inputs[2].default_value=.95;r2.inputs[3].default_value=.42;r2.inputs[4].default_value=1
    L.new(ao.outputs['AO'],r2.inputs[0]);col=mult(col,r2.outputs[0])
    L.new(col,b.inputs['Base Color'])
    if rel:
        bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=rel;bp.inputs['Distance'].default_value=.018
        L.new(ns.outputs['Fac'],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal'])
    _mats[nome]=m;return m

# ------------------------------------------------------------------ construtor de malhas
class Obra:
    """Acumula geometria por material; no fim vira um objeto por material (cena leve)."""
    def __init__(self):
        self.g={};self.org={};self.M=Matrix.Identity(4);self.pilha=[];self.ilha=0;self.gordo=1.0
    def push(self,M):self.pilha.append(self.M.copy());self.M=self.M@M
    def pop(self):self.M=self.pilha.pop()
    def add(self,mat,verts,faces,rest=None,liso=True,org=None):
        d=self.org.setdefault((org,mat),[[],[],[],[]]) if org else self.g.setdefault(mat,[[],[],[],[]])
        n=len(d[0]);M=self.M
        d[0].extend([M@v for v in verts])
        d[1].extend([[n+i for i in f] for f in faces])
        self.ilha+=1;o=V(self.ilha*.731%5,self.ilha*.377%3,self.ilha*.519%4)
        d[2].extend([Vector(r)+o for r in (rest or verts)])
        d[3].extend([liso]*len(faces))
    def tubo(self,mat,pts,raios,n=10,ref=None,tampas=True,org=None,liso=True):
        """pts: caminho; raios: número ou (a,b) por ponto (seção elíptica: a ao longo de 'lado', b do outro)."""
        pts=[Vector(p) for p in pts];m=len(pts);vs=[];rs=[];comp=0;u=None
        for i,p in enumerate(pts):
            t=(pts[min(i+1,m-1)]-pts[max(i-1,0)])
            t=t.normalized() if t.length>1e-6 else V(0,0,1)
            base=Vector(ref) if ref else (u if u else (V(0,1,0) if abs(t.y)<.9 else V(1,0,0)))
            u=base-t*base.dot(t)
            if u.length<1e-4:u=t.orthogonal()
            u.normalize();v=t.cross(u)
            r=raios[i] if isinstance(raios,(list,tuple)) else raios
            a,b=r if isinstance(r,(list,tuple)) else (r,r)
            a*=self.gordo;b*=self.gordo
            if i:comp+=(p-pts[i-1]).length
            for k in range(n):
                c,s=math.cos(TAU*k/n),math.sin(TAU*k/n)
                vs.append(p+u*c*a+v*s*b);rs.append((comp,c*a,s*b))
        fs=[[i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k] for i in range(m-1) for k in range(n)]
        if tampas:fs+=[list(range(n))[::-1],[(m-1)*n+k for k in range(n)]]
        self.add(mat,vs,fs,rs,liso,org)
    def bola(self,mat,c,r,rot=None,n=12,m=8,org=None,liso=True,rugoso=0,semente=0):
        r=(r,r,r) if not isinstance(r,(list,tuple)) else r;r=[x*self.gordo for x in r];c=Vector(c);R=rot.to_3x3() if rot else Matrix.Identity(3)
        vs=[];rs=[]
        for j in range(m+1):
            ph=-PI/2+PI*j/m
            for k in range(n):
                th=TAU*k/n;p=V(math.cos(ph)*math.cos(th)*r[0],math.cos(ph)*math.sin(th)*r[1],math.sin(ph)*r[2])
                if rugoso:p*=1+rugoso*noise.noise(p.normalized()*2.1+V(semente,semente*1.7,0))
                vs.append(c+R@p);rs.append(p)
        fs=[[j*n+k,j*n+(k+1)%n,(j+1)*n+(k+1)%n,(j+1)*n+k] for j in range(m) for k in range(n)]
        self.add(mat,vs,fs,rs,liso,org)
    def caixa(self,mat,c,tam,rot=None,liso=False,chanfro=.15):
        c=Vector(c);R=rot.to_3x3() if rot else Matrix.Identity(3);h=Vector(tam)/2
        bm=bmesh.new();bmesh.ops.create_cube(bm,size=1)
        for v in bm.verts:v.co=V(v.co.x*tam[0],v.co.y*tam[1],v.co.z*tam[2])
        if chanfro:bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(tam)*chanfro,segments=1,affect='EDGES')
        bm.verts.index_update()
        rs=[v.co.copy() for v in bm.verts];vs=[c+R@p for p in rs];fs=[[v.index for v in f.verts] for f in bm.faces];bm.free()
        self.add(mat,vs,fs,rs,liso)
    def grade(self,mat,linhas,liso=True):
        """Folha (pano, xairel, flâmula): lista de linhas de pontos."""
        m,n=len(linhas),len(linhas[0]);vs=[Vector(p) for l in linhas for p in l]
        fs=[[i*n+k,i*n+k+1,(i+1)*n+k+1,(i+1)*n+k] for i in range(m-1) for k in range(n-1)]
        self.add(mat,vs,fs,[(i*.08,k*.08,0) for i in range(m) for k in range(n)],liso)
    def disco(self,mat,c,normal,r,esp,n=16,raio2=None):
        c=Vector(c);d=Vector(normal).normalized()
        self.tubo(mat,[c-d*esp/2,c+d*esp/2],[r,raio2 or r],n=n,liso=False)
    def aro(self,mat,c,eixo,R,r,n=24,ang=0,ns=8):
        c=Vector(c);e=Vector(eixo).normalized();u=e.orthogonal().normalized();v=e.cross(u)
        pts=[c+(u*math.cos(ang+TAU*i/n)+v*math.sin(ang+TAU*i/n))*R for i in range(n+1)]
        self.tubo(mat,pts,r,n=ns,tampas=False,ref=e)
    def estrela(self,mat,c,normal,up,r,esp=.014):
        c=Vector(c);d=Vector(normal).normalized();u=Vector(up);u=(u-d*u.dot(d)).normalized();s=d.cross(u)
        vs=[c+d*esp]
        for i in range(16):
            a=TAU*i/16;q=r if i%4==0 else (r*.55 if i%2==0 else r*.22)
            vs.append(c+(u*math.cos(a)+s*math.sin(a))*q+d*.003)
        self.add(mat,vs,[[0,1+i,1+(i+1)%16] for i in range(16)],None,False)

    def criar(self,cena):
        def obj(nome,mat,d,org):
            me=bpy.data.meshes.new(nome);me.from_pydata(d[0],[],d[1]);me.update()
            a=me.attributes.new('p','FLOAT_VECTOR','POINT')
            a.data.foreach_set('vector',[x for v in d[2] for x in v])
            me.polygons.foreach_set('use_smooth',d[3])
            me.materials.append(material(mat));o=bpy.data.objects.new(nome,me);cena.collection.objects.link(o)
            return o
        for mat,d in self.g.items():obj(mat,mat,d,False)
        for (org,mat),d in self.org.items():
            o=obj('o',mat,d,True)
            r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=.028;r.use_smooth_shade=True
            s=o.modifiers.new('s','SMOOTH');s.factor=.6;s.iterations=4
            # o remesh perde o atributo de repouso: o ruído usa a posição (amplitude baixa na pelagem)
        self.g={};self.org={}

# ------------------------------------------------------------------ cinemática
def ik2(a,b,l1,l2,polo):
    """Junta intermediária de uma cadeia de dois ossos de a até b, dobrando para 'polo'."""
    a=Vector(a);b=Vector(b);d=b-a;L=max(1e-4,min(d.length,(l1+l2)*.999));u=d.normalized()
    b=a+u*L
    x=(l1*l1-l2*l2+L*L)/(2*L);h=math.sqrt(max(0,l1*l1-x*x))
    p=Vector(polo);p=p-u*p.dot(u)
    if p.length<1e-4:p=u.orthogonal()
    p.normalize()
    return a+u*x+p*h,b

def passada(fase,passo,apoio,alto,base=0.0):
    """Pé no ciclo: no apoio recua exatamente à velocidade do corpo (não desliza); no balanço avança no ar."""
    f=fase%1.0;amp=passo*apoio
    if f<apoio:
        t=f/apoio;return base+amp/2-amp*t,0.0,(-.35*(t-.75)*4 if t>.75 else (.25*(1-t/.15) if t<.15 else 0))
    t=(f-apoio)/(1-apoio)
    # Hermite: sai e chega com a velocidade do chão, sem tranco
    v=-passo*(1-apoio);p0=-amp/2;p1=amp/2;t2,t3=t*t,t*t*t
    x=(2*t3-3*t2+1)*p0+(t3-2*t2+t)*v+(-2*t3+3*t2)*p1+(t3-t2)*v
    return base+x,alto*math.sin(PI*t)**1.0*(1.15-.3*t),lerp(-.6,.3,suave(t))

# ------------------------------------------------------------------ gente
COXA=.45;CANELA=.44;BRACO=.31;ANTE=.29;TORNO=.085
ANDAR_P=1.30;APOIO=.60

def pose_base():
    return dict(pelvis=V(0,0,.93),lean=.04,roll=0.,giroQ=0.,giroO=0.,cab=0.,cabp=0.,
        peE=V(.03,.14,TORNO),peD=V(-.03,-.14,TORNO),pitE=0.,pitD=0.,
        maoE=V(.06,.31,.90),maoD=V(.06,-.31,.90),cotE=V(-1,.7,-.2),cotD=V(-1,-.7,-.2),
        joeE=V(1,.12,0),joeD=V(1,-.12,0),vento=0.,onda=0.)

def pose_andar(f,passo=ANDAR_P,arma_fixa=False):
    p=pose_base()
    for lado,s,des,pe,pit in (('E',1,0,'peE','pitE'),('D',-1,.5,'peD','pitD')):
        x,z,pt=passada(f+des,passo,APOIO,.14)
        p[pe]=V(x,s*.105,TORNO+z);p[pit]=pt
    c=math.cos(TAU*f);sn=math.sin(TAU*f)
    p['pelvis']=V(0,.022*math.sin(TAU*(f-.05)),.905+.028*math.cos(TAU*2*(f-.30)))
    p['giroQ']=-.14*c;p['giroO']=.15*c;p['lean']=.09;p['roll']=.02*sn
    p['maoE']=V(.03-.21*c,.31,.91+.05*max(0,-c));p['maoD']=V(.03+.21*c,-.31,.91+.05*max(0,c))
    p['vento']=.55;p['onda']=f*TAU
    return p

def esqueleto(p):
    """Juntas do corpo a partir da pose."""
    j={};pel=p['pelvis']
    MQ=T(pel)@Rz(p['giroQ'])@Rx(p['roll'])
    MT=T(pel)@Rz(p['giroO'])@Ry(p['lean'])@Rx(-p['roll']*.5)
    j['MQ']=MQ;j['MT']=MT
    for s,k in ((1,'E'),(-1,'D')):
        q=MQ@V(0,s*.10,-.01);j['quadril'+k]=q
        joe,tor=ik2(q,p['pe'+k],COXA,CANELA,p['joe'+k]);j['joelho'+k]=joe;j['tornozelo'+k]=tor
        o=MT@V(-.01,s*.205,.475);j['ombro'+k]=o
        cot,mao=ik2(o,p['mao'+k],BRACO,ANTE,p['cot'+k]);j['cot'+k]=cot;j['mao'+k]=mao
    j['pescoco']=MT@V(0,0,.52)
    j['MH']=T(MT@V(.015,0,.665))@Rz(p['giroO']+p['cab'])@Ry(p['lean']*.4+p['cabp'])
    return j

def anel_torso(ob,mat,M,niveis,n=14,giro=None,tampa=True):
    """niveis: (z, meia-profundidade x, meia-largura y, dx)."""
    vs=[];rs=[];m=len(niveis)
    for i,(z,a,b,dx) in enumerate(niveis):
        g=giro(i/(m-1)) if giro else Matrix.Identity(4)
        for k in range(n):
            t=TAU*k/n;c,s=math.cos(t),math.sin(t)
            vs.append(M@g@V(dx+c*a,s*b,z));rs.append((c*a,s*b,z))
    fs=[[i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k] for i in range(m-1) for k in range(n)]
    if tampa:fs+=[[(m-1)*n+k for k in range(n)]]
    ob.add(mat,vs,fs,rs,True)

def humano(ob,p,r):
    """r = roupa: dicionário com 'tunica','manga','calca','chapeu' etc."""
    ob.gordo=1.12
    try:return _humano(ob,p,r)
    finally:ob.gordo=1.0
def _humano(ob,p,r):
    j=esqueleto(p);MT=j['MT'];MQ=j['MQ'];MH=j['MH']
    tun=r.get('tunica','time');manga=r.get('manga','malha');calca=r.get('calca','calca')
    # pernas e botas
    for s,k in ((1,'E'),(-1,'D')):
        q,jo,to=j['quadril'+k],j['joelho'+k],j['tornozelo'+k]
        ob.tubo(calca,[q,q.lerp(jo,.45),jo],[.100,.082,.060],n=10)
        ob.tubo(calca,[jo,jo.lerp(to,.3)],[.060,.064],n=10)
        cano=jo.lerp(to,.30)
        ob.tubo('couro2',[cano,jo.lerp(to,.6),to],[.070,.060,.050],n=10)
        ob.tubo('couro',[cano,jo.lerp(to,.38)],[.080,.078],n=10)
        if r.get('joelheira'):ob.bola(r['joelheira'],jo+V(.02,0,0),.062,n=8,m=6)
        # pé
        rot=Rz(p['giroQ']*.3+s*.10)@Ry(-p['pit'+k])
        base=T(to)@rot
        ob.tubo('couro2',[base@V(-.055,0,-.035),base@V(.05,0,-.035),base@V(.15,0,-.050)],[(.058,.052),(.062,.045),(.042,.030)],n=10,ref=base.to_3x3()@V(0,1,0))
    # quadril e torso
    ob.bola(calca,MQ@V(0,0,-.02),(.115,.155,.11),rot=MQ)
    giro=lambda t:Rz((p['giroQ']-p['giroO'])*(1-t))
    anel_torso(ob,tun,MT,[(.00,.115,.150,0),(.10,.105,.140,0),(.24,.125,.165,.008),(.36,.142,.195,.012),(.45,.125,.215,.0),(.51,.085,.150,-.008),(.55,.055,.065,-.008)],giro=giro)
    # ombros
    for s,k in ((1,'E'),(-1,'D')):
        o=j['ombro'+k];cot=j['cot'+k];mao=j['mao'+k]
        ob.bola(manga,o,(.088,.088,.085),n=10,m=7)
        ob.tubo(manga,[o,o.lerp(cot,.5),cot],[.078,.068,.056],n=10)
        ob.tubo(manga if r.get('manga_longa',True) else r.get('pele','pele'),[cot,cot.lerp(mao,.55)],[.058,.052],n=10)
        d=(mao-cot).normalized()
        ob.tubo('couro' if not r.get('bracal') else r['bracal'],[cot.lerp(mao,.42),mao-d*.04],[.060,.047],n=10)
        ob.bola(r.get('luva','couro2'),mao,.050,n=8,m=6)
        if r.get('ombreira'):
            ob.bola(r['ombreira'],o+MT.to_3x3()@V(0,s*.02,.025),(.11,.105,.078),rot=MT,n=10,m=7)
    # saia da túnica: acompanha os joelhos
    if r.get('saia',True):
        inv=(MQ).inverted();comp=r.get('saia_comp',.31)
        kn=[inv@j['joelhoE'],inv@j['joelhoD']]
        def empurra(ang,t):
            c,s=math.cos(ang),math.sin(ang);dobra=1+.11*t*math.sin(ang*8+p['onda']*.5);x=c*lerp(.125,.188,t)*dobra;y=s*lerp(.163,.228,t)*dobra
            for q in kn:
                lado=1 if q.y>0 else -1
                w=max(0,s*lado+.35)/1.35
                if c>0 and q.x>0:x+=max(0,q.x*(t*.95)+.06*t-x*.3)*w*c
                if c<0 and q.x<0:x+=min(0,q.x*(t*.8))*w*(-c)
            x-=p['vento']*.035*t*(1 if c<0 else .2)
            return V(x,y,.06-comp*t+.012*t*math.sin(ang*7+p['onda']))
        linhas=[[MQ@empurra(TAU*k/32,t) for k in range(33)] for t in (0,.34,.67,1)]
        ob.grade(tun,linhas)
        ob.grade(r.get('barra','ouro'),[[MQ@(empurra(TAU*k/32,1)*1.0) for k in range(33)],[MQ@(empurra(TAU*k/32,1)+V(0,0,-.022)) for k in range(33)]])
    # cinto e correia
    anel_torso(ob,'couro2',MT,[(.035,.130,.163,0),(.095,.122,.156,0)],giro=lambda t:Rz(p['giroQ']-p['giroO']),tampa=False)
    ob.bola('ouro',MT@Rz(p['giroQ']-p['giroO'])@V(.130,0,.065),(.018,.030,.028),rot=MT,n=8,m=6)
    if r.get('correia',True):
        ob.tubo('couro',[MT@V(.075,.165,.44),MT@V(.150,.04,.30),MT@V(.130,-.09,.15),MT@V(.05,-.160,.09)],.022,n=6)
    if r.get('gola'):
        anel_torso(ob,r['gola'],MT,[(.43,.150,.205,0),(.50,.115,.170,-.005),(.565,.072,.080,-.005)],tampa=False)
    if r.get('emblema'):
        ob.estrela('ouro',MT@V(.152,0,.30),MT.to_3x3()@V(1,0,.05),MT.to_3x3()@V(0,0,1),.075)
    # pescoço e cabeça (quem tem rosto próprio traz pele e cabeça na roupa: ver patio.py)
    ob.tubo(r.get('pele','pele'),[j['pescoco']+V(0,0,-.02),MH@V(0,0,-.05)],[.056,.052],n=8)
    r.get('cabeca',cabeca)(ob,MH,r)
    if r.get('capa'):capa(ob,MT,p,r['capa'],r.get('capa_comp',.86))
    return j

def cabeca(ob,MH,r):
    ob.bola('pele',MH@V(.0,0,0),(.100,.092,.118),rot=MH)
    ob.bola('pele',MH@V(.095,0,-.005),(.028,.018,.030),rot=MH,n=8,m=6)
    for s in (1,-1):
        ob.bola('olho',MH@V(.090,s*.033,.022),(.008,.014,.009),rot=MH,n=6,m=4)
        ob.bola('pele',MH@V(-.005,s*.094,0),(.022,.014,.030),rot=MH,n=8,m=6)
    b=r.get('barba',True)
    if b:
        ob.bola('barba',MH@V(.050,0,-.072),(.064,.074,.058),rot=MH,rugoso=.2)
        ob.tubo('barba',[MH@V(.092,.040,-.038),MH@V(.108,0,-.028),MH@V(.092,-.040,-.038)],.013,n=6)
    h=r.get('chapeu','elmo')
    if h=='elmo':        # capacete de aba larga sobre coifa de malha
        ob.bola('malha',MH@V(-.028,0,-.012),(.102,.106,.122),rot=MH)
        ob.bola('aco',MH@V(-.004,0,.062),(.118,.110,.098),rot=MH,n=14,m=10)
        ob.tubo('aco',[MH@V(-.004,0,.047),MH@V(-.004,0,.068)],[(.168,.156),(.122,.114)],n=18,ref=MH.to_3x3()@V(1,0,0),tampas=False)
        ob.tubo('ouro',[MH@V(-.004,0,.068),MH@V(-.004,0,.083)],[(.123,.115),(.119,.111)],n=18,ref=MH.to_3x3()@V(1,0,0),tampas=False)
        ob.bola('ouro',MH@V(-.004,0,.163),.022,n=8,m=6)
    elif h=='capuz':
        m=r.get('capuz_mat','time')
        ob.bola(m,MH@V(-.035,0,.030),(.125,.122,.128),rot=MH,n=14,m=10)
        ob.tubo(m,[MH@V(-.09,0,.07),MH@V(-.165,0,.00),MH@V(-.19,0,-.09)],[.085,.045,.008],n=10)
        ob.aro(m,MH@V(.050,0,.005),MH.to_3x3()@V(1,0,-.1),.105,.026,n=18)
        anel_torso(ob,m,MH,[(-.20,.135,.175,-.015),(-.115,.105,.125,-.015),(-.06,.085,.095,-.02)],tampa=False)
    elif h=='cabelo':
        ob.bola('barba',MH@V(-.022,0,.030),(.108,.104,.108),rot=MH,rugoso=.18)
    elif h=='gorro':
        m=r.get('chapeu_mat','time')
        ob.bola('barba',MH@V(-.030,0,.000),(.100,.100,.100),rot=MH,rugoso=.2)
        ob.bola(m,MH@V(-.012,0,.075),(.112,.110,.078),rot=MH)
        ob.tubo('couro',[MH@V(-.008,0,.045),MH@V(-.008,0,.072)],[(.114,.108),(.110,.105)],n=16,tampas=False,ref=MH.to_3x3()@V(1,0,0))
    elif h=='couro':
        ob.bola('couro',MH@V(-.010,0,.055),(.115,.108,.092),rot=MH)
        ob.tubo('couro2',[MH@V(.0,0,.045),MH@V(.0,0,.062)],[(.140,.132),(.112,.104)],n=16,tampas=False,ref=MH.to_3x3()@V(1,0,0))
    elif h=='palha':
        ob.bola('barba',MH@V(-.030,0,.000),(.100,.100,.100),rot=MH,rugoso=.2)
        ob.tubo('palha',[MH@V(0,0,.060),MH@V(0,0,.085)],[(.215,.205),(.11,.10)],n=20,ref=MH.to_3x3()@V(1,0,0))
        ob.bola('palha',MH@V(0,0,.082),(.105,.098,.082),rot=MH)
        ob.tubo(r.get('fita','time'),[MH@V(0,0,.084),MH@V(0,0,.116)],[(.110,.103),(.103,.096)],n=18,tampas=False,ref=MH.to_3x3()@V(1,0,0))
    elif h=='faixa':     # ferido
        ob.bola('barba',MH@V(-.022,0,.035),(.108,.104,.105),rot=MH,rugoso=.2)
        ob.tubo('bandagem',[MH@V(.0,0,.030),MH@V(-.004,0,.078)],[(.116,.108),(.108,.102)],n=16,tampas=False,ref=MH.to_3x3()@V(1,0,0))

def capa(ob,MT,p,mat,comp):
    """Capa presa nos ombros; a barra atrasa e ondula."""
    v=p['vento'];on=p['onda'];linhas=[]
    for i in range(8):
        t=i/7;lin=[]
        for k in range(9):
            s=k/4-1
            larg=lerp(.19,.40,t)
            x=-.115-.055*(1-s*s)-v*.34*t**1.5+.075*v*t*math.sin(on*2-t*3.4+s*1.6)-.03*t
            z=.50-comp*t+v*.14*t*t+.03*v*t*math.sin(on*2-t*3+1)-.02*s*s*(1-t)
            y=s*larg+.02*t*math.sin(s*9+on)
            q=MT@V(x+(.07*s*s if t<.3 else .02*s*s),y,z);q.z=max(q.z,.04+.005*k)
            lin.append(q)
        linhas.append(lin)
    ob.grade(mat,linhas)
    ob.tubo('ouro',linhas[-1],.012,n=6)
    ob.tubo(mat,[linhas[0][0],MT@V(-.02,0,.545),linhas[0][-1]],.035,n=8)

# ------------------------------------------------------------------ armas e ferramentas (origem na mão)
def haste(ob,mao,dire,antes,depois,r=.019,mat='madeira'):
    d=Vector(dire).normalized();a=mao-d*antes;b=mao+d*depois
    ob.tubo(mat,[a,b],r,n=7);return a,b,d
def lanca(ob,mao,dire,antes=.75,depois=1.05,flamula=None,onda=0,vento=.4):
    a,b,d=haste(ob,mao,dire,antes,depois)
    ob.tubo('ferro',[b-d*.02,b+d*.05],.028,n=8)
    ob.tubo('aco',[b+d*.04,b+d*.12,b+d*.27],[(.018,.010),(.058,.014),(.003,.003)],n=8)
    if flamula:
        lin=[]
        for i in range(2):
            l=[]
            for k in range(6):
                t=k/5;q=b-d*(.05+i*.19*(1-.55*t))+V(-.45*t*(.35+vento),.05*t*math.sin(onda*2-t*5),-.10*t*(1-vento))
                l.append(q)
            lin.append(l)
        ob.grade(flamula,lin)
def espada(ob,mao,dire,comp=.72):
    d=Vector(dire).normalized();l=d.orthogonal().normalized()
    lado=d.cross(V(0,1,0))
    if lado.length<.2:lado=d.cross(V(1,0,0))
    lado.normalize()
    ob.tubo('couro2',[mao-d*.10,mao+d*.04],.022,n=7);ob.bola('ouro',mao-d*.12,.033,n=8,m=6)
    ob.tubo('ouro',[mao+d*.05-lado*.11,mao+d*.05+lado*.11],.019,n=7)
    ob.tubo('aco',[mao+d*.06,mao+d*(comp*.8),mao+d*comp],[(.038,.011),(.030,.009),(.003,.003)],n=8,ref=lado)
def escudo(ob,centro,normal,cima=(0,0,1),esc=1.0):
    """Escudo de amêndoa curto: campo da equipe, aro e estrela dourados."""
    d=Vector(normal).normalized();u=Vector(cima);u=(u-d*u.dot(d)).normalized();s=d.cross(u)
    contorno=[(0,.30),(.13,.29),(.215,.24),(.215,.08),(.18,-.10),(.11,-.26),(0,-.38),(-.11,-.26),(-.18,-.10),(-.215,.08),(-.215,.24),(-.13,.29)]
    P=lambda x,z,f:Vector(centro)+(s*x+u*z)*esc+d*(f-1.1*x*x*esc)
    fr=[P(x,z,.02) for x,z in contorno];tr=[P(x,z,-.012) for x,z in contorno];n=len(contorno)
    meio=P(0,0,.052)
    ob.add('time',fr+[meio],[[i,(i+1)%n,n] for i in range(n)],None,False)
    ob.add('madeira2',tr,[list(range(n))],None,False)
    ob.add('aco',fr+tr,[[i,(i+1)%n,n+(i+1)%n,n+i] for i in range(n)],None,False)
    ob.tubo('ouro',fr+[fr[0]],.017,n=6,tampas=False)
    ob.estrela('ouro',P(0,.04,.052),d,u,.135*esc,esp=.02)
def machado(ob,mao,dire,fio=(1,0,0),antes=.12,depois=.62,grande=1.0):
    a,b,d=haste(ob,mao,dire,antes,depois,.022)
    f=Vector(fio);f=(f-d*f.dot(d)).normalized()
    ob.tubo('ferro',[b-d*.09-f*.05,b-d*.09+f*.05],(.04),n=8)
    ob.tubo('aco',[b-d*.09+f*.03,b-d*.09+f*.11,b-d*.09+f*.20*grande],[(.040,.018),(.070,.014),(.115*grande,.004)],n=8,ref=d)
def picareta(ob,mao,dire,fio=(1,0,0),antes=.14,depois=.62):
    a,b,d=haste(ob,mao,dire,antes,depois,.022)
    f=Vector(fio);f=(f-d*f.dot(d)).normalized()
    ob.tubo('ferro',[b-f*.30-d*.09,b-f*.17-d*.01,b,b+f*.17-d*.01,b+f*.30-d*.09],[.006,.026,.042,.026,.006],n=8)
def foice(ob,mao,dire,curva=(1,0,0),antes=.08,depois=.30):
    a,b,d=haste(ob,mao,dire,antes,depois,.022)
    f=Vector(curva);f=(f-d*f.dot(d)).normalized()
    pts=[b+d*(.24*math.sin(t))+f*(.22*(1-math.cos(t))) for t in [i*.33 for i in range(9)]]
    ob.tubo('aco',pts,[(.030,.008)]*7+[(.018,.006),(.003,.003)],n=7,ref=d.cross(f))
def martelo(ob,mao,dire,fio=(1,0,0)):
    a,b,d=haste(ob,mao,dire,.08,.30,.020)
    f=Vector(fio);f=(f-d*f.dot(d)).normalized()
    ob.tubo('ferro',[b-f*.085,b+f*.10],[.050,.056],n=8,liso=False)
def alabarda(ob,mao,dire,onda=0):
    a,b,d=haste(ob,mao,dire,.95,.95,.022)
    f=V(1,0,0);f=(f-d*f.dot(d)).normalized()
    ob.tubo('aco',[b+d*.02,b+d*.14,b+d*.34],[(.018,.012),(.040,.012),(.003,.003)],n=8)
    ob.tubo('aco',[b-d*.02+f*.02,b-d*.02+f*.10,b-d*.02+f*.17],[(.045,.014),(.085,.010),(.130,.003)],n=8,ref=d)
    ob.tubo('aco',[b-f*.02,b-f*.15-d*.04],[.025,.003],n=7)
    lin=[[b-d*.16-f*(.02+.22*k/4)+V(0,.03*math.sin(onda-k),-d.z*0) for k in range(5)],[b-d*.34-f*(.02+.16*k/4)+V(0,.03*math.sin(onda-k-.6),-.03*k/4) for k in range(5)]]
    ob.grade('time',lin)
def arco(ob,mao,frente,cima,puxa=0.0,corda=None,flecha=False,solta=False):
    f=Vector(frente).normalized();u=Vector(cima);u=(u-f*u.dot(f)).normalized()
    pts=[mao+u*z+f*(.05-(.17+.09*puxa)*(z/.66)**2+(.05 if abs(z)>.62 else 0)) for z in (-.66,-.58,-.42,-.2,0,.2,.42,.58,.66)]
    ob.tubo('madeira',pts,[.010,.016,.020,.024,.028,.024,.020,.016,.010],n=7)
    ob.tubo('couro2',[mao-u*.07,mao+u*.07],.030,n=7)
    meio=corda if corda is not None else mao-f*.14
    ob.tubo('bandagem',[pts[0],meio,pts[-1]],.0055,n=4)
    if flecha:
        d=(mao-meio).normalized();ponta=meio+d*.78
        ob.tubo('corte',[meio,ponta],.009,n=5);ob.tubo('aco',[ponta,ponta+d*.08],[.025,.002],n=6)
        for k in (V(0,0,1),V(0,1,0)):
            s=k-d*k.dot(d);ob.grade('bandagem',[[meio+d*.02,meio+d*.13],[meio+d*.02+s*.045,meio+d*.09+s*.035]])
            ob.grade('bandagem',[[meio+d*.02,meio+d*.13],[meio+d*.02-s*.045,meio+d*.09-s*.035]])
def aljava(ob,MT):
    a=MT@V(-.19,-.13,.08);b=MT@V(-.17,.09,.48)
    ob.tubo('couro',[a,b],[.055,.075],n=10);ob.aro('couro2',b,(b-a),.072,.014,n=12)
    d=(b-a).normalized()
    for i,(x,y) in enumerate(((-.03,0),(.02,.025),(.03,-.02),(-.01,.03),(0,-.035))):
        q=b+MT.to_3x3()@V(x,y,0)
        ob.tubo('corte',[q-d*.05,q+d*.14],.008,n=4)
        ob.tubo('bandagem' if i%2 else 'time',[q+d*.07,q+d*.16],[(.028,.006),(.012,.004)],n=6)

# ------------------------------------------------------------------ cavalo
def cavalo(ob,f,modo,o):
    """modo: 'galope','passo','parado','cansado'. Devolve pontos de apoio (sela, focinho, coleira)."""
    pel=o.get('pelo','baio');chave=o.get('chave','c');k=(chave,pel);grosso=o.get('grosso',1.0)
    crina=o.get('crina','crina')
    s2=math.sin(TAU*f);c2=math.cos(TAU*f)
    passo={'galope':3.0,'passo':1.30,'cansado':1.10,'parado':0}[modo]
    dz=0;pitch=0;pesc=.0;cabp=0;caud=0
    if modo=='galope':
        dz=.05+.09*math.sin(TAU*(f-.62));pitch=.09*math.sin(TAU*(f-.05));pesc=.22+.12*math.sin(TAU*(f+.2));caud=1.0
    elif modo=='passo':
        dz=.018*math.cos(TAU*2*f);pesc=.05+.07*math.sin(TAU*2*f);caud=.15
    elif modo=='cansado':
        dz=-.04+.020*math.cos(TAU*2*f);pesc=1.05+.08*math.sin(TAU*2*f);cabp=-.25;caud=0
    else:
        dz=.008*s2;pesc=o.get('pesc',[0,.10,.22,.08][int(f*4)%4]);caud=0
    base=T(0,0,dz)@T(0,0,1.15)@Ry(pitch+o.get('empina',0))@T(0,0,-1.15)
    W=lambda p:base@Vector(p)
    org=k
    def tubo(pts,rs,n=14,mat=pel,org_=org,ref=(0,1,0)):ob.tubo(mat,[W(p) for p in pts],rs,n=n,org=org_,ref=ref)
    def bola(c,r,mat=pel,org_=org):ob.bola(mat,W(c),r,rot=base,org=org_,n=16,m=11)
    g=grosso
    bola((0,0,1.20),(.56,.29*g,.34*g))
    bola((.42,0,1.22),(.34,.27*g,.38*g))
    bola((-.47,0,1.28),(.37,.31*g,.35*g))
    bola((-.62,0,1.22),(.24,.24*g,.30*g))
    bola((.28,0,1.40),(.30,.17*g,.18))
    # pescoço articulado na cernelha
    cern=V(.48,0,1.36)
    def P(p):   # gira o pescoço e a cabeça
        q=Vector(p)-cern;return cern+Ry(pesc*.75)@q
    tubo([P((.42,0,1.26)),P((.66,0,1.52)),P((.83,0,1.74)),P((.97,0,1.86))],[(.20*g,.30*g),(.135*g,.23*g),(.105*g,.165*g),(.085*g,.115*g)],n=16)
    cab=P((.99,0,1.86));ang=pesc*.75+cabp-(.30 if modo=='cansado' else 0)
    MC=T(cab)@Ry(ang)
    pc=lambda p:MC@Vector(p)
    tubo([pc((-.06,0,.04)),pc((.05,0,-.01)),pc((.17,0,-.14)),pc((.28,0,-.26)),pc((.34,0,-.33))],[(.095,.105),(.115,.130),(.078,.095),(.062,.065),(.060,.055)],n=14)
    bola(pc((.07,0,-.09)),(.10,.085,.11))
    mz=pc((.33,0,-.32))
    ob.bola('couro2',W(mz+MC.to_3x3()@V(.015,0,-.01)),(.050,.062,.050),rot=base@MC,n=10,m=7)
    for s in (1,-1):
        orelha=.0 if modo!='cansado' else .5
        a=pc((-.02,s*.065,.07));b=pc((-.05-orelha*.08,s*.105,.21-orelha*.08))
        ob.tubo(pel,[W(a),W(a.lerp(b,.5)),W(b)],[(.038,.026),(.032,.022),(.003,.003)],n=8)
        ob.bola('olho',W(pc((.075,s*.104,-.035))),.019,n=8,m=6)
    if o.get('estrela'):ob.tubo('branco',[W(pc((.09,0,.10))),W(pc((.17,0,-.0))),W(pc((.28,0,-.17)))],[(.030,.010),(.038,.012),(.015,.008)],n=8)
    # crina e topete
    topo=[P((.98,0,1.98)),P((.86,0,1.91)),P((.72,0,1.79)),P((.58,0,1.66)),P((.45,0,1.55)),P((.33,0,1.50))]
    ob.tubo(crina,[W(p) for p in topo],[(.030,.030),(.045,.050),(.050,.060),(.050,.060),(.040,.045),(.015,.015)],n=10,ref=(0,1,0))
    vento={'galope':1.0,'passo':.2,'cansado':0,'parado':.1}[modo]
    for i,p in enumerate(topo[:-1]):
        for s,esp in ((1,1.0),(-1,.55)):
            a=p+V(0,s*.035,0)
            b=a+V(-.20*vento-.06,s*(.13+.025*math.sin(TAU*f*2-i))*esp,-.29*esp+.20*vento+.06*vento*math.sin(TAU*f*2-i*.9))
            ob.tubo(crina,[W(a),W(a.lerp(b,.5)+V(0,s*.035,.01)),W(b)],[(.072,.028),(.060,.022),(.004,.004)],n=6)
    ob.tubo(crina,[W(pc((-.01,0,.09))),W(pc((.09,0,.04))),W(pc((.15,0,-.04)))],[.035,.028,.004],n=8)
    # cauda com atraso
    raiz=V(-.80,0,1.42)
    for i,(dy,dl) in enumerate(((0,1.0),(.05,.86),(-.05,.9),(.025,.72),(-.025,.78))):
        on=TAU*f*(1 if modo!='parado' else 1)-i*.5
        sway=(.10*math.sin(on) if modo!='parado' else .12*math.sin(TAU*f+i*.2))
        p1=raiz+V(-.20,dy*1.0,-.02+caud*.06)
        p2=raiz+V(-.30-caud*.32,dy*2+sway*.6,-.34*dl+caud*.24+.07*caud*math.sin(on-1))
        p3=raiz+V(-.30-caud*.68,dy*2.6+sway,-.80*dl+caud*.55+.12*caud*math.sin(on-2))
        ob.tubo(crina,[W(raiz),W(p1),W(p2),W(p3)],[(.052,.052),(.095,.080),(.092,.072),(.008,.008)],n=10)
    # pernas: (âncora, l1, l2, dobra, fase no ciclo, frente?)
    fases={'galope':{'te':0.0,'td':.13,'fe':.36,'fd':.50},'passo':{'te':0.0,'fe':.25,'td':.5,'fd':.75},
           'cansado':{'te':0.0,'fe':.25,'td':.5,'fd':.75},'parado':{'te':0,'fe':0,'td':0,'fd':0}}[modo]
    for nome,s in (('fe',1),('fd',-1),('te',1),('td',-1)):
        frente=nome[0]=='f'
        anc=V(.47,s*.165*g,1.04) if frente else V(-.48,s*.185*g,1.10)
        if modo=='parado':x,z=0,0
        else:
            apo={'galope':.27,'passo':.64,'cansado':.70}[modo]
            alto={'galope':.42 if frente else .34,'passo':.15,'cansado':.07}[modo]
            x,z,_=passada(f-fases[nome],passo,apo,alto)
        casco=V((.52 if frente else -.62)+x,s*.15*g,.075+z)
        a=W(anc)
        fet=casco+V(-.055+(-.07*min(1,z/.2)),0,.10+(.02 if z else 0))
        if o.get('empina') and frente:
            casco=W(V(.80,s*.14,.62+(.14 if s>0 else 0)));fet=casco+V(-.06,0,.08)
        l1,l2=(.40,.43) if frente else (.47,.50)
        if frente:
            junta,fet=ik2(a,fet,l1,l2,V(1,0,0))
        else:
            junta,fet=ik2(a,fet,l1,l2,V(-1,0,0))
        topo_=W(anc+V(-.02 if frente else .06,-s*.04,.18))
        ob.tubo(pel,[topo_,a.lerp(topo_,.2),a.lerp(junta,.45),junta],
                [(.10*g,.16*g),(.095*g,.14*g),(.070*g,.090*g),(.052*g,.060*g)] if frente else [(.13*g,.22*g),(.12*g,.18*g),(.085*g,.11*g),(.058*g,.072*g)],n=12,org=org,ref=(0,1,0))
        ob.bola(pel,junta,.056*g,n=10,m=7)
        canela='crina' if o.get('meias',True) else pel
        ob.tubo(pel,[junta,junta.lerp(fet,.35)],[.052*g,.041*g],n=9)
        ob.tubo(canela,[junta.lerp(fet,.35),fet],[.042*g,.038*g],n=9)
        ob.bola(canela,fet,.047*g,n=8,m=6)
        pe=casco+V(0,0,-.01)
        ob.tubo('branco' if o.get('calcado') else canela,[fet,pe+V(-.015,0,.03)],[.040*g,.050*g],n=9)
        ob.tubo('casco',[pe+V(-.015,0,.045),pe+V(.01,0,-.07)],[.052*g,.072*g],n=10)
    pontos=dict(W=W,sela=W(V(-.02,0,1.54)),focinho=W(mz),cabeca=(base,MC),peito=W(V(.62,0,1.18)),dz=dz,pitch=pitch,passo=passo,P=P,pc=pc)
    # cabeçada
    if o.get('arreio',True):
        for t,rr in ((.20,.090),(.30,.070)):
            ob.aro('couro2',W(pc((t,0,-t*.93))),base.to_3x3()@MC.to_3x3()@V(.7,0,-.72),rr,.012,n=16)
        for s in (1,-1):
            ob.tubo('couro2',[W(pc((.30,s*.064,-.27))),W(pc((.07,s*.115,-.05))),W(pc((-.04,s*.085,.07)))],.011,n=5)
    return pontos

def xairel(ob,pt,o):
    """Manta da equipe sobre o lombo, caindo nos flancos."""
    W=pt['W'];on=TAU*o.get('f',0);lin=[]
    for i in range(7):
        x=-.55+i*.165;l=[]
        for k in range(13):
            a=-2.25+4.5*k/12
            r=.385;z=1.21+math.cos(a)*(.38 if i not in (0,6) else .36);y=math.sin(a)*.33
            if abs(a)>1.6:
                t=(abs(a)-1.6)/.65;y=math.copysign(.33+.03*t,a);z=1.18-.34*t+.02*math.sin(i*2+on)
            l.append(W(V(x,y,z)))
        lin.append(l)
    ob.grade('time',lin)
    for k in (0,12):ob.tubo('ouro',[l[k] for l in lin],.017,n=6)
    ob.tubo('ouro',lin[0],.012,n=5);ob.tubo('ouro',lin[-1],.012,n=5)
    for s in (1,-1):ob.estrela('ouro',W(V(-.38,s*.385,1.10)),(0,s,0),(0,0,1),.09)
    ob.bola('couro',W(V(-.02,0,1.58)),(.25,.15,.065),rot=Matrix.Identity(4))
    ob.tubo('couro2',[W(V(.20,0,1.62)),W(V(.22,0,1.72))],[.05,.03],n=8)
    ob.tubo('couro2',[W(V(-.26,0,1.62)),W(V(-.30,0,1.74))],[(.04,.13),(.03,.10)],n=10)
    ob.tubo('couro2',[W(V(.02,.30,1.45)),W(V(.04,.34,1.0)),W(V(.02,0,.86)),W(V(.04,-.34,1.0)),W(V(.02,-.30,1.45))],(.02),n=6)

# ------------------------------------------------------------------ rodas e veículos
def roda(ob,c,ang,R=.55,esp=.085,raios=8,torta=0,fase_torta=0,quebrada=False):
    c=Vector(c);M=T(c)
    if torta:M=M@Rx(torta*math.sin(fase_torta))@Rz(torta*.8*math.cos(fase_torta))
    ob.push(M)
    n=24
    pts=lambda rr:[V(rr*math.cos(ang+TAU*i/n),0,rr*math.sin(ang+TAU*i/n)) for i in range(n+1)]
    corte=(5,n+1) if quebrada else (0,n+1)
    ob.tubo('madeira2',pts(R-.055)[corte[0]:corte[1]],(.055,esp/2),n=6,ref=(0,1,0),liso=False) if False else None
    ob.tubo('madeira2',pts(R-.06)[corte[0]:corte[1]],[(esp/2,.050)]*(corte[1]-corte[0]),n=8,ref=(0,1,0))
    ob.tubo('ferro',pts(R-.012)[corte[0]:corte[1]],[(esp/2+.006,.018)]*(corte[1]-corte[0]),n=6,ref=(0,1,0))
    for i in range(raios):
        if quebrada and i in (0,1):continue
        a=ang+TAU*i/raios
        ob.tubo('madeira',[V(0,0,0),V((R-.08)*math.cos(a),0,(R-.08)*math.sin(a))],[.042,.030],n=6)
    ob.tubo('madeira2',[V(0,-.09,0),V(0,.09,0)],.105,n=12)
    ob.tubo('ferro',[V(0,-.115,0),V(0,.115,0)],.045,n=8)
    ob.pop()

def tora(ob,a,b,r):
    a=Vector(a);b=Vector(b);d=(b-a).normalized()
    ob.tubo('casca',[a,b],[r,r*.92],n=10,liso=True)
    for p,s in ((a,-1),(b,1)):
        ob.tubo('corte',[p,p+d*s*.008],r*.80 if s<0 else r*.74,n=10,liso=False)
        ob.tubo('madeira',[p+d*s*.008,p+d*s*.011],r*.3,n=8,liso=False)
def saco(ob,c,r=.17,mat='saco',rot=0,deitado=False,sem=0):
    c=Vector(c)
    if deitado:
        M=T(c)@Rz(rot)
        ob.bola(mat,M@V(0,0,0),(r*1.45,r*.95,r*.72),rot=M,rugoso=.22,semente=sem)
        ob.tubo(mat,[M@V(r*1.3,0,0),M@V(r*1.75,0,.04)],[r*.3,r*.38],n=8)
        ob.aro('corda',M@V(r*1.45,0,.01),M.to_3x3()@V(1,0,.2),r*.30,.018,n=10)
    else:
        ob.bola(mat,c,(r,r*.95,r*1.15),rugoso=.22,semente=sem)
        ob.tubo(mat,[c+V(0,0,r*1.0),c+V(.02,0,r*1.45)],[r*.30,r*.42],n=8)
        ob.aro('corda',c+V(0,0,r*1.12),(0,0,1),r*.32,.018,n=10)
def cesto(ob,c,r=.17,cheio=True,sem=0):
    c=Vector(c)
    ob.tubo('corda',[c+V(0,0,-.13),c+V(0,0,.10)],[r*.78,r],n=14,liso=False)
    for z in (-.08,0,.10):ob.aro('madeira',c+V(0,0,z),(0,0,1),r*(.80+.95*(z+.13))if z<.1 else r,.014,n=14)
    if cheio:
        rnd=random.Random(sem+5)
        for i in range(12):
            a=rnd.uniform(0,TAU);d=rnd.uniform(0,r*.72)
            ob.bola(rnd.choice(['fruta','fruta','folha','palha']),c+V(d*math.cos(a),d*math.sin(a),.11+rnd.uniform(0,.05)),r*.24,n=8,m=6)
def pedregulho(ob,c,r,mat='pedra',sem=0,liso=False):
    ob.bola(mat,c,(r,r*.85,r*.72),rot=Rz(sem*1.3)@Rx(sem*.4),n=9,m=6,rugoso=.55,semente=sem,liso=liso)
def bloco(ob,c,tam,giro=0,sem=0):
    ob.caixa('pedra',c,tam,rot=Rz(giro)@Rx((sem%3-1)*.02),chanfro=.12)

def roupa_soldado(**k):
    r=dict(tunica='time',manga='malha',calca='malha',chapeu='elmo',gola='malha',emblema=True,joelheira='aco',ombreira=None,bracal='couro')
    r.update(k);return r
