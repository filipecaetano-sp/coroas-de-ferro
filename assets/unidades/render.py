# Renderiza uma folha inteira (direções x quadros) em uma única imagem ortográfica.
# Uso: python render.py SAIDA_DIR folha_acao [folha_acao ...]
# Projeção 2:1 (elevação de 30 graus), sol quente da esquerda como em assets/arquitetura/blender/base3d.py.
import bpy,math,json,os,sys,time
from mathutils import Vector,Matrix
AQUI=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,AQUI)
import modelos as md
from cenas import FOLHAS
import patio                      # figuras da cidade: mesma gente, folha maior

S=36.4            # px da folha por metro (humano de 1,84 m = 58 px do pé ao topo do elmo)
SUPER=3
EL=math.radians(30)
R=Vector((-1,1,0)).normalized()                                  # direita da tela
N=Vector((1,1,0)).normalized()                                   # chão em direção à câmera
D=-Vector((math.cos(EL)*N.x,math.cos(EL)*N.y,math.sin(EL)))      # olhar da câmera
UP=R.cross(D)
DIRS=[(1,0),(2,1),(0,1),(-2,1),(-1,0),(-2,-1),(0,-1),(2,-1)]     # d0..d7 na tela (y para baixo)
def rumo(d):
    sx,sy=DIRS[d];g=R*sx+N*(sy/math.sin(EL))
    return math.atan2(g.y,g.x)

def cena():
    md._mats.clear()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU'
    sc.cycles.samples=14;sc.cycles.use_denoising=True;sc.cycles.max_bounces=3;sc.cycles.use_adaptive_sampling=True;sc.cycles.adaptive_threshold=.03
    sc.cycles.filter_width=1.2
    sc.render.film_transparent=True;sc.view_settings.view_transform='Standard'
    sc.render.image_settings.color_mode='RGBA';sc.render.threads_mode='FIXED';sc.render.threads=2
    w=bpy.data.worlds.new('ceu');sc.world=w
    bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.55,.66,.95,1);bg.inputs[1].default_value=.70
    def sol(vec,forca,cor,ang):
        l=bpy.data.lights.new('sol','SUN');l.energy=forca;l.angle=ang;l.color=cor
        o=bpy.data.objects.new('sol',l);sc.collection.objects.link(o)
        o.rotation_euler=Vector(vec).to_track_quat('Z','Y').to_euler();return l
    sol((.85,-.42,1.15),4.8,(1,.87,.66),.12)
    # contraluz frio pela direita/atrás: recorta a silhueta sobre a grama
    l=sol((-.9,.25,.55),1.3,(.72,.82,1),.3);l.use_shadow=False
    return sc

def render(nome,saida):
    # `escala`: folha da cidade, onde a câmera chega mais perto; a janela vem em pixels da escala 1.
    global S;f=FOLHAS[nome];esc=f.get('escala',1);S0=S;S=S0*esc
    try:return _render(nome,saida,esc)
    finally:S=S0
def _render(nome,saida,esc):
    """Folhas grandes são renderizadas em partes (uma ou mais direções por vez) para caber na memória."""
    f=dict(FOLHAS[nome]);f['janela']=[round(v*esc) for v in f['janela']];cw,ch,ax,ay=f['janela']
    dirs=f.get('dirs',list(range(8)));nq=f['quadros']
    sup=2 if cw>=170 or esc>1 else SUPER          # peças grandes: 2x basta e rende o dobro
    por=max(1,int(6.5e6//(cw*nq*ch*sup*sup)))
    partes=[dirs[i:i+por] for i in range(0,len(dirs),por)]
    for i,p in enumerate(partes):parte(f,p,os.path.join(saida,'%s.p%d.png'%(nome,i)),sup)
    json.dump(dict(cw=cw,ch=ch,ax=ax,ay=ay,dirs=dirs,quadros=nq,sup=sup,ms=f['ms'],passo=round(f.get('passo',0)*S,1),escala=esc,partes=len(partes)),
              open(os.path.join(saida,nome+'.json'),'w'))

def parte(f,dirs,arquivo,sup):
    cw,ch,ax,ay=f['janela'];nq=f['quadros']
    sc=cena();ob=md.Obra()
    W,Hh=cw*nq,ch*len(dirs)
    for lin,d in enumerate(dirs):
        for q in range(nq):
            # âncora (chão) da célula, no plano da imagem; a profundidade separa linhas para o sol não cruzar
            px=q*cw+ax-W/2;py=lin*ch+ay-Hh/2
            pos=R*(px/S)-UP*(py/S)+D*(((lin*3+q*5)%11)*14.0)
            ob.M=Matrix.Translation(pos)@md.Rz(rumo(d));ob.pilha=[]
            f['cena'](ob,q,nq,d)
    ob.criar(sc)
    c=bpy.data.cameras.new('cam');c.type='ORTHO';c.ortho_scale=max(W,Hh)/S;c.clip_start=1;c.clip_end=900
    cam=bpy.data.objects.new('cam',c);sc.collection.objects.link(cam);sc.camera=cam
    cam.matrix_world=Matrix.Translation(-D*300)@Matrix((R,UP,-D)).transposed().to_4x4()
    sc.render.resolution_x=W*sup;sc.render.resolution_y=Hh*sup;sc.render.resolution_percentage=100
    sc.render.filepath=arquivo
    bpy.ops.render.render(write_still=True)

if __name__=='__main__':
    saida=sys.argv[1];os.makedirs(saida,exist_ok=True)
    for n in sys.argv[2:]:
        t=time.time();render(n,saida);print('FEITO',n,round(time.time()-t,1),flush=True)
