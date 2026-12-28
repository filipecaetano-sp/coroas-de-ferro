"""Mundo vivo da 0.68 no navegador: folhas de animação, marchas, coleta, províncias, prestígio e transições.
Uso: python3 mundo-vivo-test.py [folhas|marchas|provincias|prestigio|todos]. CAPTURAS=pasta guarda as telas."""
import os,subprocess,sys
from playwright.sync_api import sync_playwright
os.environ.setdefault('PYTHONDONTWRITEBYTECODE','1')
import importlib.util,pathlib
_e=importlib.util.spec_from_file_location('cacadas_ui',pathlib.Path(__file__).with_name('cacadas-ui-test.py'));_m=importlib.util.module_from_spec(_e);_e.loader.exec_module(_m)
Jogo,ok,FORTE,falhas=_m.Jogo,_m.ok,_m.FORTE,_m.falhas

# Quadros vizinhos de uma ação precisam mudar de verdade na metade de baixo (pernas, patas, rodas): imagem deslizando não passa.
FOLHAS='''async()=>{
  const f=[],img=async id=>{const i=textures.get(id);if(!i)return null;await i.decode?.().catch(()=>{});return i},c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true})
  const pega=(im,sx,sy,w,h,W_,H_)=>{c.width=W_;c.height=H_;x.clearRect(0,0,W_,H_);x.drawImage(im,sx,sy,w,h,0,0,W_,H_);return x.getImageData(0,Math.floor(H_*.5),W_,Math.ceil(H_*.5)).data}
  const muda=(a,b)=>{let n=0,t=0;for(let i=3;i<a.length;i+=4){if(a[i]>60||b[i]>60){t++;if(Math.abs(a[i]-b[i])>70||Math.abs(a[i-1]-b[i-1])+Math.abs(a[i-2]-b[i-2])+Math.abs(a[i-3]-b[i-3])>54)n++}}return t?n/t:0}
  let unid=0,quadros=0
  for(const [u,acoes] of Object.entries(animaDados.unidades))for(const [ac,d] of Object.entries(acoes)){
    const id='uni_'+u+'_'+ac,im=await img(id);if(!im){f.push(id+' sem imagem');continue}
    const [w,h]=d.celula;unid++;quadros+=d.quadros*d.direcoes.length
    if(im.naturalWidth<w*d.quadros||im.naturalHeight<h*d.direcoes.length)f.push(id+' menor que a grade')
    if(d.ancora[0]<0||d.ancora[0]>w||d.ancora[1]<0||d.ancora[1]>h)f.push(id+' âncora fora')
    for(let l=0;l<d.direcoes.length;l++){let s_=0,cheio=0;for(let q=0;q<d.quadros;q++){const a=pega(im,q*w,l*h,w,h,w,h),b=pega(im,((q+1)%d.quadros)*w,l*h,w,h,w,h);s_+=muda(a,b);let n=0;for(let i=3;i<a.length;i+=4)if(a[i]>60)n++;if(n>12)cheio++}
      if(cheio<d.quadros)f.push(id+' '+d.direcoes[l]+' quadro vazio');if(['andar','galope','trabalhar','carregar'].includes(ac)&&s_/d.quadros<.05)f.push(id+' '+d.direcoes[l]+' parado: '+(s_/d.quadros).toFixed(3))}
  }
  let bichos=0
  for(const [k,d] of Object.entries(animaDados.criaturas)){
    const im=await img('bicho_'+k);if(!im){f.push(k+' sem folha');continue}
    for(const a of ['parado','especial','andar','atacar','ferido','morrer']){const v=d.anima[a];if(!v){f.push(k+' sem '+a);continue}
      const [ini,n]=v;bichos++;let s_=0;for(let q=0;q<n-1;q++){const A=d.quadros[ini+q],B=d.quadros[ini+q+1],w=Math.max(A[2],B[2]),h=Math.max(A[3],B[3]);if(A[0]+A[2]>im.naturalWidth||A[1]+A[3]>im.naturalHeight)f.push(k+' '+a+' fora da folha')
        const le=Q=>{c.width=w;c.height=h;x.clearRect(0,0,w,h);x.drawImage(im,Q[0],Q[1],Q[2],Q[3],0,h-Q[3],Q[2],Q[3]);return x.getImageData(0,0,w,h).data};s_+=muda(le(A),le(B))}
      if(s_/(n-1)<(a==='parado'?.008:.03))f.push(k+' '+a+' quase sem movimento: '+(s_/(n-1)).toFixed(3))}
  }
  return {f,unid,quadros,bichos}}'''

def folhas(pl):
    j=Jogo(pl);ok('as folhas entram depois da primeira tela, sem segurar a abertura',j.ate('artCompleta',15000));r=j.ev(FOLHAS);ok('folhas inteiras e com movimento no corpo ('+str(r['unid'])+' ações de tropa, '+str(r['quadros'])+' quadros, '+str(r['bichos'])+' ações de criatura)',not r['f'],r['f'])
    r=j.ev('''()=>{const f=[],tem=(u,a)=>!!animaDados.unidades[u]?.[a]
      for(const u of TROPA_FOLHAS)if(!tem(u,TROPA_ACOES[u]||'andar'))f.push(u)
      for(const c of CARGA_FOLHAS)if(!tem('carroca_'+c,'andar'))f.push('carroca_'+c)
      for(const o of OFICIO)for(const a of ['andar','trabalhar','carregar'])if(!tem(o,a))f.push(o+' '+a)
      for(const [u,a] of [['carroca_vazia','andar'],['carroca_quebrada','andar'],['ferido','andar'],['maca','andar'],['cavalo_cansado','andar'],['batedor','parado'],['batedor','partir'],['batedor','passo'],['batedor','galope'],['infantaria','atacar'],['infantaria','cair'],['arqueiro','atirar'],['cavalaria','atacar'],['catapulta','disparar']])if(!tem(u,a))f.push(u+' '+a)
      return f}''');ok('toda tropa, carroça e ofício tem folha própria',not r,r)
    # Movimento reduzido e qualidade baixa: nada de laço de criaturas, e as criaturas continuam no mapa.
    j.ev("()=>{const t=graphicMode;window.__t=t;graphicMode='eco'}");ok('qualidade baixa desliga as criaturas animadas',j.ev('()=>animaNivel()')==0);j.ev('()=>{graphicMode=__t}')
    ok('níveis de animação crescem com a qualidade',j.ev('()=>ANIMA_NIVEIS.every((n,i)=>!i||n.bichos>ANIMA_NIVEIS[i-1].bichos&&n.tropas>ANIMA_NIVEIS[i-1].tropas)'));j.fim()

def marchas(pl):
    j=Jogo(pl);j.estado(FORTE);j.ev('()=>switchMap(1)');j.dorme(900)
    r=j.ev('''async()=>{const w=s,q=[];for(let r=3;r<30&&q.length<3;r++)for(let a=-r;a<=r&&q.length<3;a++){const p=[w.base[0]+a,w.base[1]-r];if(inRealm(p)&&tile(p).k>=0&&tile(p).k<4&&!q.some(o=>distance(o,p)<6))q.push(p)}
      for(let i=0;i<Math.min(q.length,marchLimit(w));i++)await cmd('march',{p:q[i],a:[60,20,0,0],action:'gather',formation:0,officer:officers[i]});return q}''')
    j.dorme(700);n=j.ev("()=>s.jobs.filter(x=>x.p&&x.action==='gather').length");ok('expedições de coleta na estrada',n>=1,(n,r))
    # A linha desenhada e a posição da coluna ficam exatamente sobre a reta entre a cidade e o destino.
    d=j.ev('''()=>{const o=[];const antes=marchaLinha;window.__l=[];const f=(a,b,p)=>window.__l.push([a,b,p]);
      for(const m of marchasDoQuadro){const [x0,y0]=project(m.j.route.stops[0]),[x1,y1]=project(m.j.route.stops.at(-1)),n=Math.hypot(x1-x0,y1-y0);o.push([m.j.route.stops.length,Math.abs((x1-x0)*(m.y-y0)-(y1-y0)*(m.x-x0))/n,Math.hypot(m.de[0]-x0,m.de[1]-y0),Math.hypot(m.ate[0]-x1,m.ate[1]-y1)])}return o}''')
    ok('trajeto é a reta perfeita entre origem e destino',d and all(p[0]==2 and p[1]<.01 and p[2]<.01 and p[3]<.01 for p in d),d)
    ok('distância e tempo seguem a reta',j.ev('()=>s.jobs.filter(x=>x.p).every(x=>Math.abs(x.route.len-distance(s.base,x.p))<1e-6)'))
    j.foto('marchas')
    # Castelo vencido: o estrago aparece na cidade e no mapa, e some com o reparo. Defesa sem dano não deixa marca.
    r=j.ev('''()=>{const w=structuredClone(s),g=()=>casteloGrau(casteloEstado(w));w.levels[12]=10;w.region.breach=0;w.region.queda=0;w.region.golpe=w.t;const limpo=g();w.region.queda=w.t;w.region.breach=100;const leve=g();w.region.breach=950;const forte=g();w.region.breach=0;w.region.queda=w.t-RULES.cerco.fogoMs-1;return [limpo,leve,forte,g()]}''')
    ok('estrago do castelo segue o dano real e some com o reparo',r[0]==0 and 0<r[1]<=r[2] and r[2]==3 and r[3]==0,r)
    # Gravado, o estrago volta depois de reabrir o jogo.
    j.estado(FORTE[:-1]+';w.region.breach=600;w.region.golpe=w.region.queda=w.t-9000}');j.ev('()=>switchMap(0)');ok('depois de reiniciar, o castelo ferido segue ferido dentro da cidade',j.ate('casteloGrau(casteloEstado(s))>0&&!!castFerido',5000),j.ev('()=>[s.region.breach,s.region.queda,casteloGrau(casteloEstado(s)),world]'));j.dorme(600);j.foto('ferido')
    # Uma coluna de cada desfecho: a composição desenhada corresponde ao que a marcha guarda.
    r=j.ev('''()=>{const J={id:9,kind:'back',action:'attack',a:[200,80,0,0],original:[400,200,0,0],loot:[0,0,0,0],wounds:[0,0,0,0],p:home,start:0,end:1},t=o=>{const m=marchaFiguras({...J,...o});return [m.est,m.rasgado,m.l.map(f=>f.folha)]}
      return {vitoria:t({a:[380,190,0,0],battle:{win:true},loot:[9000,0,0,0],wounds:[60,0,0,0]}),derrota:t({battle:{win:false},wounds:[50,0,0,0]}),destrocada:t({battle:{win:false},a:[60,0,0,0],wounds:[50,0,0,0]}),aniquilada:t({battle:{win:false},a:[0,0,0,0]}),recuo:t({frac:.5}),ida:t({kind:'out',action:'gather',a:[100,0,0,0]}),espia:t({kind:'out',action:'scout',a:[1,0,0,0]})}}''')
    ok('volta vitoriosa traz carroça cheia e maca',r['vitoria'][0]=='vitoria' and 'carroca_madeira' in r['vitoria'][2] and 'maca' in r['vitoria'][2],r['vitoria'])
    ok('derrota volta com estandarte rasgado, feridos e carroça quebrada',r['derrota'][0]=='derrota' and r['derrota'][1] and {'ferido','maca','carroca_quebrada','cavalo_cansado'}<=set(r['derrota'][2]),r['derrota'])
    ok('exército destroçado, aniquilado e recuo são distintos',[r['destrocada'][0],r['aniquilada'][0],r['recuo'][0]]==['destrocada','aniquilada','recuo'] and not r['recuo'][1],r)
    ok('coleta sai com lenhador e carroça vazia; espião vai só',any(o in r['ida'][2] for o in('lenhador','colhedor','minerador')) and 'carroca_vazia' in r['ida'][2] and r['espia'][2]==['batedor'],(r['ida'],r['espia']))
    j.ev("()=>{switchMap(0);fxChegada({id:4,kind:'back',action:'attack',a:[200,80,0,0],original:[400,200,0,0],loot:[4000,0,0,0],wounds:[30,0,0,0],battle:{win:true},p:home,start:0,end:1},false)}")
    ok('chegada mostra a coluna, a carga e o hospital',j.ate("document.querySelector('.anuncio canvas.desfile')&&/madeira/.test(document.querySelector('.anuncio').textContent)&&/hospital/.test(document.querySelector('.anuncio').textContent)",6000));j.dorme(500);j.foto('chegada');j.fim()

def profundidade(pl):
    # Quem está atrás de uma parede some; quem está na frente aparece inteiro; ninguém pisa na base de uma construção.
    j=Jogo(pl);j.estado(FORTE);j.ev('()=>switchMap(1)');j.dorme(700)
    r=j.ev('''async()=>{const d=n=>new Promise(r=>setTimeout(r,n)),alvos=realmCache.solidos.length;let base=0,cri=0,ronda=0,ruins=[],vistas=0
      const pontos=[];for(let r=6;r<150&&pontos.length<5;r+=2)for(let a=-r;a<=r&&pontos.length<5;a+=2)for(const p of [[s.base[0]+a,s.base[1]+r],[s.base[0]+r,s.base[1]+a]])if(inRealm(p)&&tile(p).k===4&&!pontos.some(q=>distance(q,p)<20))pontos.push(p)
      for(const p of pontos){const [x,y]=project(p);cams[1]=[x,y,.7];await d(900);vistas++;base+=realmCache.solidos.filter(o=>!o.agua).length
        for(const c of realmCache.criaturas){if(c.resto)continue
          if(c.m&&!c.covil&&c.folga>0){cri++;for(const q of [-1,-.5,0,.5,1])if(mapaPisa(c.x+q*c.folga,c.y,c.w*.25,c,realmCache.solidos)){ruins.push([c.m.e,c.m.n,c.folga]);break}}
          const v=c.lar&&(c.covil||c.acampa)&&COVIL_VIDA[c.lar]?.ronda;if(v)v.forEach(([,a,b],k)=>{if(c.ronda[k]===null)return;ronda++;if(mapaPisa(c.cx+a*c.cw,c.cy+b*c.cw/126,c.cw*.12,c,realmCache.solidos))ruins.push([c.lar,k])})}}
      return {vistas,base,cri,ronda,ruins}}''')
    ok('criaturas e guardas fora da base das construções',r['vistas']==5 and r['base']>8 and r['cri']+r['ronda']>4 and not r['ruins'],r)
    r=j.ev('''()=>{const o=realmCache.solidos.filter(o=>!o.agua&&o.img&&o.h>50).sort((a,b)=>b.w-a.w)[0];if(!o)return null
      const g0=g,z0=z,tela=(y)=>{const c=document.createElement('canvas');c.width=c.height=400;g=c.getContext('2d');z=1;mapaRecortes=0;g.translate(200-o.x,300-o.y);mapaAtras(o.x,y,40,50,()=>{g.fillStyle='#f00';g.fillRect(o.x-20,y-50,40,50)});const d=g.getImageData(0,0,400,400).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>200)n++;return n}
      try{return {id:o.id,atras:tela(o.y-o.h*.35),frente:tela(o.y+6)}}finally{g=g0;z=z0}}''')
    ok('atrás da construção some, na frente aparece inteiro',r and r['atras']<1500 and r['frente']>=1950,r)
    # Mapa afastado: há mais criaturas do que o limite do quadro, e nenhuma pode virar só uma placa de nível.
    r=j.ev('''async()=>{setGraphicMode('medium');const o={};for(const k of [.2,.3]){const [x,y]=project(s.base);cams[1]=[x,y,k];await new Promise(r=>setTimeout(r,1500));const f=bichoCena,l=[];bichoCena=(a,c,X,Y,w)=>{l.push([a,X,Y]);return f(a,c,X,Y,w)};try{await new Promise(r=>setTimeout(r,500))}finally{bichoCena=f}
      const q=realmCache.criaturas.filter(c=>c.m&&!c.resto&&!c.covil&&!c.chefe&&Math.abs(c.x-x)<W/2/k&&Math.abs(c.y-y)<H/2/k);o[k]=[q.length,q.filter(c=>l.some(([a,X,Y])=>a===c.arte&&Math.abs(X-c.x)<=60&&Math.abs(Y-c.y)<30)).length]}setGraphicMode('auto');return o}''')
    ok('de longe toda criatura aparece, não só a placa',r['0.2'][0]>12 and all(a==b for a,b in r.values()),r)
    j.fim()

def passos(pl):
    # O pé acompanha o chão: na velocidade real das marchas, a diferença entre o passo desenhado e o caminho andado é pequena.
    j=Jogo(pl);j.estado(FORTE)
    r=j.ev('''()=>{const l=[];for(const [nome,a] of [['infantaria',[200,0,0,0]],['arqueiro',[0,200,0,0]],['cavalaria',[0,0,200,0]],['mista',[900,700,300,0]],['cerco',[300,200,0,40]]])
      for(const [dx,dy] of [[12,0],[0,12],[9,9],[9,-9]]){const p=[s.base[0]+dx,s.base[1]+dy],[u,v]=project(s.base),[x,y]=project(p),vel=Math.hypot(x-u,(y-v)*2)/travel(p,a,s.base)
        for(const f of new Set(marchaFiguras({id:1,kind:'out',action:'attack',p,a}).l.map(f=>f.folha))){const q=tropaAndar(f,TROPA_ACOES[f]||'andar',vel),d=tropaDados(q.folha,q.acao),natural=d.passo*q.k*TROPA_K/(d.quadros*d.ms/1000),anda=natural*tropaRitmo(q.folha,q.acao,vel,q.k);l.push([nome,f,q.acao,+vel.toFixed(1),+(anda/vel).toFixed(2)])}}
      return l}''')
    ruins=[x for x in r if not .8<=x[4]<=1.25];ok('passo sem escorregar em todas as composições e direções',len(r)>20 and not ruins,(len(r),ruins[:8]))
    ok('cavalaria vai a passo na marcha comum e galopa na rápida',j.ev("()=>[tropaAndar('cavalaria','galope',45).acao,tropaAndar('cavalaria','galope',90).acao,tropaAndar('infantaria','andar',20).folha].join()")=='andar,galope,infantaria')
    ok('oito rumos: a figura olha para onde anda',j.ev("()=>[[1,0],[1,.5],[0,1],[-1,.5],[-1,0],[-1,-.5],[0,-1],[1,-.5]].every(([x,y],k)=>tropaDir(x,y)===k)"))
    j.fim()

def provincias(pl):
    j=Jogo(pl);j.estado(FORTE);j.ev('()=>switchMap(1)');j.dorme(700)
    r=j.ev('''()=>PROVINCIAS.map((p,i)=>{provinciasUI(i);return [p.nome,aside.textContent.includes(p.nome),!!aside.querySelector('.pv-mapa img')]})''');ok('dez províncias com ficha e mapa',len(r)==10 and all(x[1] and x[2] for x in r),r)
    r=j.ev('''()=>{const f=[];for(let i=0;i<10;i++){provinciaIr(i);const p=inverse(cams[1][0],cams[1][1]);if(provinciaDe(p.map(v=>Math.max(0,Math.min(size-1,v))))!==i)f.push(PROVINCIAS[i].nome)}closeAll();return f}''');ok('navegar leva à província escolhida',not r,r)
    j.dorme(500);r=j.ev('()=>{focusRealm();return provinciaCaixas(cams[1][0],cams[1][1],cams[1][2]).length}');ok('reino inteiro mostra os dez nomes',r==10,r);j.dorme(900);j.foto('reino')
    ok('nenhuma textura de rio no reino',j.ev("()=>![...textures.keys()].some(k=>/^(map_bridge|terrain_bank_|realm_water)/.test(k))"));j.fim()

def prestigio(pl):
    j=Jogo(pl);j.estado(FORTE);j.dorme(300)
    # Painel: fecha com movimento, mas reabrir no meio não o esconde; com movimento reduzido some na hora.
    j.ev('()=>{localStorage.fxr="";syncFx?.();vipTela()}');j.dorme(350);j.ev('()=>{closeAll();vipTela()}');j.dorme(500);ok('reabrir durante a saída mantém o painel',j.ev('()=>!shade.hidden&&!!panel'))
    r=j.ev('''async()=>{const b=aside.querySelector('button'),d=n=>new Promise(r=>setTimeout(r,n));aside.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));renderSuave();const segura=aside.querySelector('button')===b;
      window.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));await d(140);return [segura,aside.querySelector('button')!==b]}''');ok('com o dedo no painel o redesenho espera e vem depois',r==[True,True],r)
    j.ev('()=>closeAll()');ok('fechar libera o toque na hora',j.ev("()=>!panel&&(shade.hidden||getComputedStyle(shade).pointerEvents==='none')"));ok('painel some ao fim do movimento',j.ate('shade.hidden',1500))
    ok('nuvens cobrem a passagem e vão embora',j.ev("()=>{switchMap(1);return document.querySelectorAll('#passagem i').length>4}") and j.ate("!document.querySelector('#passagem')",6000));j.ev('()=>switchMap(0)');j.dorme(1200)
    r=j.ev('''()=>[1,2,3,4,5,6,7,8,9,10].map(n=>{const g=BRILHO_GRAU[BRILHO_ARTE['vip_'+n]];return [n,!!textures.get('vip_'+n),g.per,g.metal+(g.aura||0)*10+(g.ouro||0)+(g.pedra||0)+(g.coroa||0)]})''')
    ok('dez emblemas VIP, cada faixa mais rica que a anterior',all(x[1] and x[2] for x in r) and all(r[a][2]>=r[a+1][2] and r[a][3]<=r[a+1][3] for a in range(9)) and r[0][2]>r[9][2] and r[0][3]<r[9][3],r)
    ok('VIP, poder e castelo são indicadores separados',j.ev("()=>!!document.querySelector('.power-plate[class*=pg-]')&&!!document.querySelector('.vip-hud')&&poderGrau(0)===0&&poderGrau(1e9)>poderGrau(1e4)"))
    j.ev("()=>{localStorage['coroasVip_'+s.start]=1;window.__v=s.vip.pontos;s.vip.pontos=VIP.niveis.find(x=>x.n===4).pontos;vipConferir()}")
    ok('subida de VIP tem cena própria',j.ate("!!document.querySelector('#vipsubiu canvas.vip-forja')",3000),j.ev("()=>document.querySelector('#vipsubiu')?.innerHTML.slice(0,200)"))
    j.ev("()=>document.querySelector('#vipsubiu').click()");ok('tocar pula a cena e mostra os benefícios',j.ate("document.querySelector('#vipsubiu')&&!document.querySelector('#vipsubiu').classList.contains('forjando')",900));j.foto('vip');j.ev("()=>{document.querySelector('#vipsubiu .go').click()}")
    j.ev('()=>{localStorage.fxr="1";fxResumo({itens:{supplies:2,royal:1}},"Teste")}');ok('efeitos reduzidos: prêmio aparece inteiro, sem espera',j.ev("()=>document.querySelectorAll('.premio-grade .peca').length>=2&&[...document.querySelectorAll('.premio-grade .peca')].every(p=>!p.getAnimations().length)"))
    j.fim()

if __name__=='__main__':
    PARTES=dict(folhas=folhas,marchas=marchas,profundidade=profundidade,passos=passos,provincias=provincias,prestigio=prestigio);alvo=sys.argv[1] if len(sys.argv)>1 else 'todos'
    if alvo=='todos':
        ps=[(n,subprocess.Popen([sys.executable,__file__,n],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)) for n in PARTES];ruim=0
        for n,p in ps:out=p.communicate()[0];print('==',n);print(out,end='');ruim|=p.returncode
        print('mundo vivo OK' if not ruim else 'mundo vivo com FALHA');sys.exit(ruim)
    with sync_playwright() as pl:PARTES[alvo](pl)
    if falhas:print('FALHAS:',falhas);sys.exit(1)
