"""Loja Real, carteira, guarda-roupa e vozes da cidade no navegador. Uso: python3 loja-ui-test.py [compra|roupa|telas|cena|vozes|todos]"""
import importlib.util,pathlib,subprocess,sys
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent
_e=importlib.util.spec_from_file_location('cacadas_ui',R/'cacadas-ui-test.py');m=importlib.util.module_from_spec(_e);_e.loader.exec_module(m);ok=m.ok
def rico(q):return m.FORTE if not q else m.FORTE.replace('w.r=[',"carteiraIniciar(w);carteiraLanca(w,{q:%d,tipo:'ganho',origem:'feito:guerra',destino:'carteira'});w.r=["%q)
def abrir(pl,q=3000,**k):
    j=m.Jogo(pl,**k);j.estado(rico(q));j.ev("()=>{localStorage.vozes='nao'}");return j
def toca(j,sel):j.p.locator(sel).first.click();j.dorme(250)

def compra(pl):
    j=abrir(pl);toca(j,'.loja-medal');ok('botão da cidade abre a loja',j.ev("()=>$('aside').innerText.includes('3.000')&&document.querySelectorAll('.lj-cat').length===12"))
    j.p.locator('.lj-cat',has_text='Pacotes Reais').click();j.dorme(300)
    ok('seis pacotes com preço e sem botão de compra na partida local',j.ev("()=>{const t=$('aside').innerText;return document.querySelectorAll('.lj-pacote').length===6&&['2,60','7,90','14,90','29,90','59,90','119,90'].every(v=>t.includes(v))&&/Vendas ainda não abertas/i.test(t)}"))
    toca(j,'.lj-pacote >> nth=5');ok('pacote mostra conteúdo e nenhuma compra',j.ev("()=>{const a=$('aside');return a.querySelectorAll('.premio-grade .anexo').length>=8&&!a.querySelector('button.go')}"))
    ok('chamar a compra à força não faz nada fora do servidor',j.ev("async()=>{const q=s.carteira.saldo;await lojaPagar('diamante');return s.carteira.saldo===q&&!s.carteira.hist.length}"))
    # Avulso: quantidade, confirmação, cancelar e comprar.
    j.ev("()=>{closeAll();lojaProduto('item:build3600')}");j.dorme(250);j.p.get_by_label('Mais').click();j.dorme(120);j.p.get_by_label('Mais').click();j.dorme(120)
    preco=j.ev("()=>LOJA_POR_ID['item:build3600'].preco*3");ok('quantidade muda o total',j.ev("p=>$('.lj-total').innerText.includes(p)",str(preco)))
    antes=j.ev("()=>[s.carteira.saldo,itemCount(s,'build3600')]")
    j.p.locator('aside button.go',has_text='Comprar').click();j.dorme(200);ok('pede confirmação com preço e saldo final',j.ev("p=>{const t=$('.pergunta').innerText;return t.includes(p)&&/Saldo depois/.test(t)}",str(preco)))
    j.p.locator('.pergunta [data-nao]').click();j.dorme(250);ok('cancelar não gasta',j.ev("()=>s.carteira.saldo")==antes[0])
    j.p.locator('aside button.go',has_text='Comprar').click();j.dorme(150);j.p.locator('.pergunta [data-sim]').click();j.ate("()=>s.carteira.seq===2");dep=j.ev("()=>[s.carteira.saldo,itemCount(s,'build3600')]")
    ok('compra entrega e desconta uma vez',dep==[antes[0]-preco,antes[1]+3],[antes,dep]);j.foto('loja-compra')
    # Dez toques seguidos no mesmo botão: uma compra só.
    r=j.ev("async()=>{lojaProduto('molduras:rubis');const id=Object.keys(LOJA_POR_ID).find(k=>k.startsWith('molduras:'));lojaProduto(id);const q=s.carteira.saldo,p=LOJA_POR_ID[id].preco,l=[];for(let i=0;i<10;i++)l.push(lojaComprar(id));await new Promise(r=>setTimeout(r,200));for(const b of document.querySelectorAll('.pergunta [data-sim]'))b.click();await Promise.all(l);return [q-s.carteira.saldo,p,s.carteira.hist.filter(h=>h.produto===id).length]}")
    ok('toques repetidos compram uma vez',r[0]==r[1] and r[2]==1,r)
    ok('repetir a compra de peça única é recusada',j.ev("async()=>{const id=Object.keys(LOJA_POR_ID).find(k=>k.startsWith('molduras:')),q=s.carteira.saldo;const r=await cmd('loja',{op:'comprar',produto:id,n:1,preco:LOJA_POR_ID[id].preco});return !r&&s.carteira.saldo===q}"))
    ok('preço adulterado é recusado',j.ev("async()=>{const q=s.carteira.saldo;const r=await cmd('loja',{op:'comprar',produto:'item:build3600',n:1,preco:1});return !r&&s.carteira.saldo===q}"))
    # Cesta da semana: recebe uma vez.
    j.ev("()=>{closeAll();lojaCategoria('recompensas')}");j.dorme(250);n=j.ev("()=>itemCount(s,'build900')");j.p.locator('.lj-ganho.pronto button',has_text='Receber').first.click();j.dorme(500)
    ok('cesta entrega e some da lista de prontos',j.ev("n=>itemCount(s,'build900')===n+2&&!lojaGanhos(s).find(g=>g.cesta).pronto",n))
    # Reinício: tudo que foi comprado continua.
    q=j.ev("()=>JSON.stringify(s.carteira)");j.dorme(700);j.abrir();ok('reabrir o jogo preserva carteira e compras',j.ev("()=>JSON.stringify(s.carteira)")==q)
    j.ev("()=>lojaLivroUI()");j.dorme(200);ok('extrato lista os movimentos com número único',j.ev("()=>{const l=s.carteira.livro.map(x=>x.id);return new Set(l).size===l.length&&document.querySelectorAll('.lj-livro li').length>=l.length&&$('aside').innerText.includes(l[0])}"));j.fim()

def roupa(pl):
    j=abrir(pl,60000)
    r=j.ev("""async()=>{const quer=['molduras:coroareal','retratos:elmogelo','cores_titulo:aurora','fundos:aurora','marchas:brasas','chegadas:coroa','luzes:azul','portoes:real','pracas:fonte','estandartes_vivos:geada','simbolos:chama'],f=[];
      for(const id of quer){const p=LOJA_POR_ID[id];if(!await cmd('loja',{op:'comprar',produto:id,n:1,preco:lojaPreco(s,p).preco}))f.push('compra '+id);const [g,i]=id.split(':');await cosmeticoUsar(g,i);if(!cosmeticoEmUso(g,i))f.push('uso '+id)}return f}""")
    ok('onze tipos de aparência: comprar e equipar',r==[],r)
    ok('nada disso muda o poder',j.ev("()=>{const w=structuredClone(s);w.perfil.visual={};w.perfil.moldura='ferro';return power(w)===power(s)&&armyCapacity(w)===armyCapacity(s)}"))
    j.ev("()=>perfilUI()");j.dorme(700);ok('perfil mostra moldura, fundo, cor do título e estandarte vivo',j.ev("()=>{const a=$('aside');return !!a.querySelector('.pf-cartao.com-fundo')&&!!a.querySelector('.es-vivo canvas')&&!!a.querySelector('img[src=\"'+textures.get('moldura_coroareal').src+'\"]')}"));j.foto('loja-perfil')
    j.ev("()=>{closeAll();ranks('poder')}");j.dorme(400);ok('classificação mostra a moldura',j.ev("()=>!!$('aside').querySelector('.ranking-entry img[src=\"'+textures.get('moldura_coroareal').src+'\"]')"))
    j.ev("()=>{closeAll();const h=$('header');return 1}");ok('cabeçalho mostra a moldura',j.ev("()=>!!$('header').querySelector('img[src=\"'+textures.get('moldura_coroareal').src+'\"]')"))
    ok('cidade desenha monumento, portão e fogo tingido',j.ev("()=>{cityKey='';cityState=null;return new Promise(r=>setTimeout(()=>r(cityItems.some(d=>d.decor==='praca'||d.art==='praca_fonte')&&!!luzFolha('chama')),700))}"))
    j.ev("()=>guardaRoupaUI('luzes')");j.dorme(250);j.p.locator('aside button',has_text='Desequipar').click();j.dorme(500);ok('desequipar volta ao fogo comum',j.ev("()=>!visualDe(s).luz&&!luzFolha('chama')"))
    ok('moldura de mérito não está à venda',j.ev("()=>{const l=PERFIL.molduras.filter(x=>x.merito);return l.length>=6&&l.every(x=>!LOJA_POR_ID['molduras:'+x.id])}"))
    j.dorme(700);j.abrir();ok('aparência sobrevive ao reinício',j.ev("()=>s.perfil.moldura==='coroareal'&&visualDe(s).portao==='real'"));j.fim()

def telas(pl):
    # Tela pequena, comum e larga: sem rolagem lateral, texto cortado ou botão baixo.
    for w,h in ((320,640),(393,851),(1280,800)):
        j=abrir(pl,900,w=w,h=h,toque=w<900);ruins=[]
        for ex in ["lojaUI()","lojaPacoteUI('bronze')","lojaProduto('of_cavaleiro')","lojaProduto('fundos:luar')","lojaLivroUI()"]+["lojaCategoria('%s')"%c for c in j.ev("()=>LOJA_CATEGORIAS.map(c=>c.id)")]+["guardaRoupaUI('%s')"%g for g in ('molduras','estandartes_vivos','simbolos')]:
            j.ev("()=>{closeAll();"+ex+"}");j.dorme(120)
            q=j.ev("""()=>{const a=$('aside'),f=[];if(a.scrollWidth>a.clientWidth+1)f.push('rola '+a.scrollWidth);for(const e of a.querySelectorAll('[class*=lj-],[class*=lj-] *,.mr')){if(!e.offsetParent||e.closest('.pf-cartao,.retrato'))continue;const c=getComputedStyle(e);if(c.display!=='inline'&&e.clientWidth&&e.scrollWidth>e.clientWidth+1)f.push('corta '+e.className+' '+e.textContent.slice(0,20));if(e.tagName==='BUTTON'&&e.offsetHeight<36)f.push('baixo '+e.textContent.slice(0,20))}return f.slice(0,3)}""")
            if q:ruins.append((ex,q))
        ok(f'telas da loja inteiras em {w}x{h}',not ruins,ruins);j.fim()

def cena(pl):
    j=abrir(pl,0)
    for g,i in (('portoes','real'),('pracas','obelisco'),('luzes','verde'),('marchas','ouro'),('chegadas','relampago')):
        j.ev("([g,i])=>visualTesta(g,i)",[g,i]);j.dorme(900);r=j.ev("()=>[!!$('#prova'),!!visualProva,world,JSON.stringify(s.perfil.visual||{})]");ok('prévia de '+g+' em cena, sem equipar',r[0] and r[1] and r[2]==(1 if g in('marchas','chegadas') else 0) and r[3]=='{}',r)
        j.p.locator('#prova button').click();j.dorme(150);ok('encerrar limpa a prévia',j.ev("()=>!visualProva&&!$('#prova')"))
    # Chegada de verdade: marcha que termina toca o efeito uma vez, mesmo sendo a última.
    j.ev("()=>{closeAll();chegadas.clear();if(!world)switchMap(1);center(s.base)}");j.dorme(500)
    r=j.ev("()=>{const antes=visualDe;const p=project(s.base);visualChegada({seat:0,perfil:{visual:{chegada:'coroa'}}},{id:77,kind:'out'},p,300);const n=chegadas.size;visualChegada({seat:0,perfil:{visual:{chegada:'coroa'}}},{id:77,kind:'out'},p,100);return [n,chegadas.size]}")
    ok('chegada registra uma vez',r==[1,1],r);j.dorme(700);ok('e toca mesmo sem marcha na estrada',j.ev("()=>visualAtivo()"));j.dorme(2300);ok('depois para de pedir quadros',not j.ev("()=>visualAtivo()"));j.fim()

def vozes(pl):
    j=m.Jogo(pl);j.estado(m.FORTE);j.ev("()=>{localStorage.vozes='normal';closeAll();cams[0]=[-60,-250,1]}")
    # Encurta só a pausa entre as cenas; escolha, escrita e desenho são os do jogo.
    j.ev("""()=>{VOZ_RITMO.normal.pausa=[200,500];window.__v={max:0,junto:0,fora:0,falas:[]};const pinta=vozPinta;let quadro=-1,caixas=[];
      vozPinta=(b,l,a,sobe)=>{if(time!==quadro){quadro=time;caixas=[]}for(const c of caixas)if(l.x<c.x+c.w&&l.x+b.w>c.x&&l.y<c.y+c.h&&l.y+b.h>c.y)__v.junto++;caixas.push({x:l.x,y:l.y,w:b.w,h:b.h});__v.max=Math.max(__v.max,caixas.length);
        if(l.x<0||l.x+b.w>W||l.y<0||l.y+b.h>H)__v.fora++;const c=[vozes.cena,vozes.solo].find(c=>c&&vozBalao(c.falas[c.i]?.texto||'',c.tipo)===b),f=c&&c.falas[c.i].texto;if(f&&__v.falas.at(-1)!==f&&!__v.falas.slice(-3).includes(f))__v.falas.push(f);return pinta(b,l,a,sobe)}}""")
    j.dorme(26000);r=j.ev("()=>[__v.max,__v.junto,__v.fora,__v.falas,vozes.stats]");f=r[3]
    ok('moradores falam e pensam',len(f)>=4,r);ok('sem repetir fala',len(set(f))==len(f),f);ok('balões não se cobrem nem saem da tela',r[1]==0 and r[2]==0,r[:3]);ok('no máximo dois balões por vez',1<=r[0]<=2,r[0])
    ok('custo por quadro abaixo de meio milissegundo',r[4]['ms']/max(1,r[4]['quadros'])<.5,r[4])
    q=lambda:j.ev("()=>vozes.stats.quadros")
    j.ev("()=>settings()");j.dorme(500);a=q();j.dorme(2500);ok('painel aberto silencia a cidade',q()==a)
    j.ev("()=>{closeAll();switchMap(1)}");j.dorme(500);a=q();j.dorme(2500);ok('no reino não há falas da cidade',q()==a)
    j.ev("()=>{switchMap(0);localStorage.vozes='nao'}");j.dorme(500);a=q();j.dorme(5000);ok('desligar nas configurações silencia de vez',q()==a);j.fim()

PARTES={'compra':compra,'roupa':roupa,'telas':telas,'cena':cena,'vozes':vozes}
if __name__=='__main__':
    alvo=sys.argv[1] if len(sys.argv)>1 else 'todos'
    if alvo=='todos':
        nomes=list(PARTES);sai=0
        for k in range(0,len(nomes),3):
            ps=[(n,subprocess.Popen([sys.executable,__file__,n],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)) for n in nomes[k:k+3]]
            for n,p in ps:t=p.communicate(timeout=240)[0];print('--',n);print(t.strip());sai|=p.returncode
        sys.exit(sai)
    with sync_playwright() as pl:PARTES[alvo](pl)
    sys.exit(1 if m.falhas else 0)
