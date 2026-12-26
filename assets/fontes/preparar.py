# Recorta e prepara as fontes da interface (SIL OFL 1.1, ver LICENCAS.txt): latim, algarismos alinhados e de largura fixa por padrão.
# Uso: python3 assets/fontes/preparar.py <pasta com os pacotes npm @fontsource/{cinzel,alegreya,alegreya-sans} extraídos em cinzel/, alegreya/ e alegreya-sans/>
# Exige fonttools e brotli. Grava assets/fontes/*.woff2 e fontes.css, que o build embute no HTML.
import sys,os,base64
from fontTools.ttLib import TTFont
from fontTools import subset
A=os.path.dirname(os.path.abspath(__file__));S=sys.argv[1] if len(sys.argv)>1 else None;out=A
U=list(range(0x20,0x7f))+list(range(0xa0,0x180))+[0x2013,0x2014,0x2018,0x2019,0x201c,0x201d,0x2022,0x2026,0x2039,0x203a,0x2212,0x00d7,0x20ac]
def congela(f,feats):
    g=f['GSUB'].table if 'GSUB' in f else None
    if not g:return
    m={}
    for tag in feats:
        for r in g.FeatureList.FeatureRecord:
            if r.FeatureTag!=tag:continue
            for li in r.Feature.LookupListIndex:
                for st in g.LookupList.Lookup[li].SubTable:
                    st=getattr(st,'ExtSubTable',st)
                    if hasattr(st,'mapping') and all(isinstance(v,str) for v in st.mapping.values()):
                        for a,b in st.mapping.items():m.setdefault(a,b)
    def seg(n):
        v=set()
        while n in m and n not in v:v.add(n);n=m[n]
        return n
    for t in f['cmap'].tables:
        for c in list(t.cmap):
            if 0x30<=c<=0x39:t.cmap[c]=seg(t.cmap[c])
if S:
    for src,nome,arq,feats in ((str(S)+'/cinzel/package/files/cinzel-latin-700-normal.woff2','Coroas Titulo','titulo',()),(str(S)+'/alegreya/package/files/alegreya-latin-700-normal.woff2','Coroas Serifa','serifa',('lnum','tnum')),(str(S)+'/alegreya-sans/package/files/alegreya-sans-latin-500-normal.woff2','Coroas Texto','texto-500',('lnum','tnum')),(str(S)+'/alegreya-sans/package/files/alegreya-sans-latin-700-normal.woff2','Coroas Texto','texto-700',('lnum','tnum'))):
        f=TTFont(src);tags=sorted({r.FeatureTag for r in f['GSUB'].table.FeatureList.FeatureRecord}) if 'GSUB' in f else [];congela(f,feats)
        o=subset.Options();o.layout_features=['kern','mark','mkmk','ccmp','locl'];o.flavor='woff2';o.name_IDs=['*'];o.notdef_outline=True;o.hinting=False;o.desubroutinize=True
        s=subset.Subsetter(o);s.populate(unicodes=U);s.subset(f)
        for r in f['name'].names:
            if r.nameID in(1,3,4,6,16):r.string=(nome if r.nameID!=6 else nome.replace(' ',''))
        f.flavor='woff2';p=out+'/'+arq+'.woff2';f.save(p);print(arq,os.path.getsize(p),tags)
css='/* Gerado por assets/fontes/preparar.py: fontes da interface embutidas (SIL OFL 1.1, assets/fontes/LICENCAS.txt). */\n'
for arq,nome,peso,ajuste in (('titulo','Coroas Titulo','400 900','94%'),('serifa','Coroas Serifa','400 900','106%'),('texto-500','Coroas Texto','100 599','110%'),('texto-700','Coroas Texto','600 900','110%')):
    css+='@font-face{font-family:"%s";font-weight:%s;font-display:block;size-adjust:%s;src:url(data:font/woff2;base64,%s) format("woff2")}\n'%(nome,peso,ajuste,base64.b64encode(open(out+'/'+arq+'.woff2','rb').read()).decode())
open(os.path.join(A,'..','..','fontes.css'),'w').write(css)
