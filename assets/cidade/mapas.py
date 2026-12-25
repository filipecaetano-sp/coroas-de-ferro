# Mapa de profundidade e de água da pintura: lê render/prof.exr (cenario.py prof) e gera
#  frames/cidade_prof.webp  profundidade (u+v) do que se ergue acima do chão: esconde gente, panos e chamas atrás de muros, torres e árvores
#  ../../plano.ts recebe, por plano.py, os pontos de ondulação da água, os panos e as chamas visíveis (animados.json)
import json,os,sys
import numpy as np,cv2,OpenEXR
AQUI=os.path.dirname(os.path.abspath(__file__));P=json.load(open(os.path.join(AQUI,'plano.json')));x0,y0,w,h=P['quadro'];A=P['alturas'];ALT=35.3286
f=OpenEXR.File(os.path.join(AQUI,'render','prof.exr'));p=f.parts[1].channels;c={k[-1]:np.array(v.pixels,np.float32) for k,v in p.items()}
V,U,Zp=c['X'],c['Y'],c['Z']*ALT;H,W=U.shape;E=W/w;S=U+V
def poli(ps,u,v):
    i=np.zeros(u.shape,bool);j=len(ps)-1
    for k in range(len(ps)):
        (a,b),(cc,d)=ps[k],ps[j]
        with np.errstate(divide='ignore',invalid='ignore'):i^=((b>v)!=(d>v))&(u<(cc-a)*(v-b)/((d-b) or 1e-9)+a)
        j=k
    return i
chao=np.zeros(U.shape,np.float32);MU,MV=P['muro']['u'],P['muro']['v'];chao[(U>MU+.1)|(V>MV+.1)]=A['rio'];chao[(U>MU-.2)&(np.abs(V-P['portao']['v'])<1.4)]=-6
for q in P['lagos']:chao[poli(q,U,V)]=A['lago']
chao[poli([(-20.5,-19),(-5.9,-19),(-5.9,-5),(-20.5,-5)],U,V)]=A['fosso']
for n,q in P['patamares'].items():chao[poli(q,U,V)]=A[n]
esc=np.zeros(U.shape,bool)
for e in P['escadas']:
    a=(U-e['u'])*e['du']+(V-e['v'])*e['dv'];b=-(U-e['u'])*e['dv']+(V-e['v'])*e['du'];m=(a>-.02)&(a<e['corr']+.02)&(np.abs(b)<e['larg']/2-.3);chao[m]=(e['de']+(e['ate']-e['de'])*np.clip(a/e['corr'],0,1))[m];esc|=m
alto=(Zp-chao>np.where(esc,9,6))&np.isfinite(S)&(np.abs(S)<150)
Q=np.where(alto,np.clip((S+32)*4,1,255),0).astype(np.uint8);Q=cv2.morphologyEx(Q,cv2.MORPH_OPEN,np.ones((2,2),np.uint8))
def tela(u,v,z):return ((32*(u-v)-x0)*E,(20*(u+v)-z-y0)*E)
def coberto(u,v,z,larg,alt,folga=.35):
    """Fração de uma figura (px do mundo) escondida pela pintura."""
    X,Y=tela(u,v,z);r=Q[max(0,int(Y-alt*E)):int(Y),max(0,int(X-larg/2*E)):int(X+larg/2*E)+1];s=(u+v+folga+32)*4;return float((r>s).mean()) if r.size else 1.
np.save(os.path.join(AQUI,'render','S.npy'),np.where(np.isfinite(S),S,-99).astype(np.float32))
if __name__=='__main__':
    for l in P['lotes']:
        r=l['n']/2;q=coberto(l['u']-r*.0,l['v'],l['h']-r*20*.9,l['n']*44,l['n']*20*.9+70,folga=r*.9)
        if q>.02:print('pintura na frente do lote',l['id'],round(q,3))
    J=json.load(open(os.path.join(AQUI,'fogos.json')));rg=np.random.default_rng(3)
    fogos=[]
    for u,v,z,e,d in J['fogos']:
        q=coberto(u,v,z,14*e,26*e);print('chama',u,v,round(q,2)) if q>.1 else fogos.append([u,v,z,e])
    panos=[]
    for u,v,z,t,e,m,d in J['panos']:
        q=coberto(u,v,z-52*e,20*e,46*e) if t!=1 else coberto(u,v,z-26*e,20*e,24*e);print('pano',u,v,t,round(q,2)) if q>.12 else panos.append([u,v,z,t,e])
    # água: pontos folgados dentro de cada espelho d'água
    ag=np.zeros(U.shape,np.uint8)
    for nivel,reg in ((A['rio'],(U>MU+.1)|(V>MV+.1)),(A['lago'],poli([(4.6,-7.5),(11.6,-7.5),(11.6,8.2),(4.6,8.2)],U,V)),(A['fosso'],poli([(-20.5,-19),(-5.9,-19),(-5.9,-5),(-20.5,-5)],U,V)),(A['praca']-13,poli([(-9.9,-24.4),(5.4,-24.4),(5.4,-18.4),(-9.9,-18.3)],U,V))):ag[(np.abs(Zp-nivel)<2.2)&reg]=255
    cv2.imwrite(__import__('tempfile').gettempdir()+'/agua.png',ag);d=cv2.distanceTransform(ag,cv2.DIST_L2,5)/E;ondas=[];ys,xs=np.where(d>10);o=rg.permutation(len(ys))
    for k in o:
        X,Y=xs[k]/E+x0,ys[k]/E+y0;r=d[ys[k],xs[k]]
        if any(abs(X-a)<42 and abs(Y-b)<21 for a,b,*_ in ondas):continue
        # largura livre horizontal
        L_=0
        while L_<46 and xs[k]-int(L_*E)>0 and xs[k]+int(L_*E)<W and ag[ys[k],xs[k]-int(L_*E)] and ag[ys[k],xs[k]+int(L_*E)]:L_+=3
        if L_>=12:ondas.append([round(X),round(Y),min(46,L_)])
        if len(ondas)>=100:break
    # margens: linha d'água, com a direção da borda na tela
    cn,_=cv2.findContours(ag,cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE);marg=[]
    for q in cn:
        q=q[:,0,:]
        if len(q)<60:continue
        for i in range(0,len(q)-24,18):
            a,b=q[i],q[i+24];X,Y=(a+b)/2/E+(x0,y0);dx,dy=(b-a);l=np.hypot(dx,dy)
            if l<18 or abs(dx)<8:continue
            m=q[i:i+24].mean(0);ang=np.degrees(np.arctan2(dy,dx))%180;ang=ang-180 if ang>90 else ang
            if abs(abs(ang)-32)>13:continue
            # lado da água
            n=(-np.sin(np.radians(ang)),np.cos(np.radians(ang)));c1=ag[min(H-1,int(m[1]+n[1]*5)),min(W-1,max(0,int(m[0]+n[0]*5)))];marg.append([round(float(X)),round(float(Y)),1 if ang>0 else -1,1 if c1 else -1])
    rg.shuffle(marg);marg=marg[:56]
    json.dump(dict(fogos=fogos,panos=panos,ondas=ondas,margens=marg),open(os.path.join(AQUI,'animados.json'),'w'))
    cv2.imwrite(os.path.join(AQUI,'frames','cidade_prof.webp'),Q,[cv2.IMWRITE_WEBP_QUALITY,101]);print(Q.shape,os.path.getsize(os.path.join(AQUI,'frames','cidade_prof.webp'))//1024,'KB',len(fogos),'chamas',len(panos),'panos',len(ondas),'ondas',len(marg),'margens')
    cv2.imwrite(__import__('tempfile').gettempdir()+'/prof.png',Q)
