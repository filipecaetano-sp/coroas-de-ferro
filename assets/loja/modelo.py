"""Arte da Loja Real, modelada e renderizada no Blender (pip install bpy shapely): moeda, seis pacotes, molduras,
medalhões da busca, retratos de elmo e símbolos de brasão. Geometria própria, com as mesmas luzes e metais da identidade.
Uso, na raiz: python assets/loja/modelo.py SAIDA [filtro,filtro]   (PNG 512x512 com transparência)
Depois: python ferramentas/arte-loja.py SAIDA   (grava assets/loja/frames, que pack.cjs copia)."""
import sys, os, math, random
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'identidade'))
import modelo as M
from modelo import *
from modelo import bpy, mat, madeira, forma, traco, malha, prim, caixa, bola, anel, girar, mover, folha, bez, espelho, grupo, esmalte
from mathutils import Vector, Matrix
def madeira(nome='madeira', a=(.12, .052, .024), b=(.035, .015, .008), eixo='X'):
    m = M.madeira(nome, a, b, eixo)
    if eixo == 'Y': m.node_tree.nodes['Mapping'].inputs['Scale'].default_value = (14, 1.2, 14)
    return m

# ---------- metais e pedras ----------
def metal(cor, escuro=None, rug=.3, relevo=.22, esc=16, manchas=7): return mat('m', cor, 1, rug, relevo, esc, cor2=escuro or tuple(v * .32 for v in cor), manchas=manchas)
OURO, PRATA, FERRO, BRONZE = M.OURO, M.PRATA, M.FERRO, M.BRONZE
COBRE = lambda: metal((.62, .25, .12), (.2, .07, .035), .34, .5, 9)
ESTANHO = lambda: metal((.42, .43, .42), (.2, .2, .19), .5, .3, 9)
ACO = lambda: metal((.5, .53, .58), (.16, .17, .2), .24, .15)
NEGRO = lambda: metal((.05, .05, .058), (.012, .012, .016), .26, .3)
OUROB = lambda: metal((.92, .62, .2), (.42, .2, .05), .22, .14)
PLATINA = lambda: metal((.86, .87, .9), (.4, .41, .45), .16, .08)
def pedra(cor=(.32, .3, .27)): return mat('pedra', cor, 0, .85, .9, 7, sujeira=.5, manchas=6)
def gelo(cor=(.55, .8, .95), f=.18): m = mat('gelo', cor, .1, .08, .35, 5, emissao=f, cor2=tuple(v * .55 for v in cor), manchas=4); return m
RUBI, ESMERALDA, SAFIRA, AMBAR, DIAMANTE, AMETISTA = (.5, .008, .02), (.004, .3, .07), (.008, .05, .5), (.75, .26, .01), (.75, .88, 1.), (.22, .02, .42)
def lapidada(cor, loc, r, alto=.55, lados=8, giro=0, estica=1., pai=None):
    """Pedra lapidada: mesa, coroa e cinta em facetas chapadas."""
    m = mat('gema', cor, .92, .03, emissao=.03) if min(cor) > .6 else mat('gema', cor, .25, .04, emissao=.22 if max(cor) < .7 else .06); v = []; f = []
    for k, (q, z) in enumerate([(1, 0), (1, .22), (.62, alto)]):
        for i in range(lados): a = 2 * pi * (i + (.5 if k == 1 else 0)) / lados + giro; v.append((q * r * cos(a), q * r * sin(a) * estica, z * r))
    n = lados
    for k in range(2):
        for i in range(n):
            a, b, c, d = k * n + i, k * n + (i + 1) % n, k * n + n + i, k * n + n + (i + 1) % n
            f += [(a, b, c), (b, d, c)] if k == 0 else [(a, b, d), (a, d, c)]
    f.append(tuple(2 * n + i for i in range(n))); o = malha(v, f, m, False); o.location = loc; return o
def engaste(m, loc, r): o = prim('torus', m, major_radius=r, minor_radius=r * .2, location=loc, major_segments=48, minor_segments=12); return o
def joia(m, cor, x, y, r, z=.12, lados=8, estica=1.): engaste(m, (x, y, z), r * 1.06).scale = (1, estica, 1); return lapidada(cor, (x, y, z), r, lados=lados, estica=estica)
def cristal(m, x, y, ang, comp, larg, z=.08, incl=.35):
    """Prisma pontudo de seis lados, deitado para fora."""
    v = []; n = 6
    for q, d in ((1, 0), (1, .68)): v += [(larg * q * cos(2 * pi * i / n), larg * q * sin(2 * pi * i / n), d * comp) for i in range(n)]
    v.append((0, 0, comp)); f = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [(n + i, n + (i + 1) % n, 2 * n) for i in range(n)]
    o = malha(v, f, m, False); d = Vector((cos(ang), sin(ang), incl)); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); o.location = (x, y, z); return o

# ---------- aros ----------
R = .9
def quad(e, c): return [(x * (e - c) + c * cos(b + k * pi / 2), y * (e - c) + c * sin(b + k * pi / 2)) for k, (x, y) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)]) for b in [i * pi / 16 for i in range(9)]]
def volta(r, c, n):
    """n pontos igualmente espaçados pelo quadrado de cantos redondos, com o ângulo da normal para fora."""
    p = quad(r, max(c, .001)); L = [0]
    for i in range(len(p)): a, b = p[i], p[(i + 1) % len(p)]; L.append(L[-1] + math.dist(a, b))
    s = []; i = 0
    for k in range(n):
        d = L[-1] * k / n
        while L[i + 1] < d: i += 1
        a, b = p[i], p[(i + 1) % len(p)]; t = (d - L[i]) / max(1e-9, L[i + 1] - L[i]); s.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, math.atan2(-(b[0] - a[0]), b[1] - a[1])))
    return s
CANTOS = [(1, 1), (-1, 1), (-1, -1), (1, -1)]
MEIOS = [(1, 0), (0, 1), (-1, 0), (0, -1)]
def aro_liso(m, larg=.17, c=.14, alt=.12): forma(quad(R, c), m, 0, alt, .045, [quad(R - larg, c * .5)])
def aro_duplo(m, m2=None): forma(quad(R, .16), m, 0, .12, .045, [quad(R - .17, .08)]); forma(quad(R - .12, .1), m2 or m, .05, .08, .025, [quad(R - .2, .07)])
def aro_friso(m, m2, contas=72, r=.022):
    forma(quad(R, .1), m, 0, .12, .04, [quad(R - .18, .05)]); forma(quad(R - .02, .09), m, .07, .05, .018, [quad(R - .05, .08)]); forma(quad(R - .15, .06), m, .07, .05, .018, [quad(R - .185, .05)])
    for x, y, a in volta(R - .1, .08, contas): bola(m2, (x, y, .085), r)
def aro_corda(m, fios=3, raio=.075, voltas=30, r0=.83):
    n = voltas * 12; b = volta(r0, .16, n)
    for k in range(fios):
        ps = []
        for i, (x, y, a) in enumerate(b): t = 2 * pi * (i * voltas / n + k / fios); d = raio * .62 * cos(t); ps.append((x + d * cos(a), y + d * sin(a), raio * .62 * sin(t) + .06))
        c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = raio * .62; c.bevel_resolution = 4; s = c.splines.new('POLY'); s.points.add(len(ps) - 1); s.use_cyclic_u = True
        for i, p in enumerate(ps): s.points[i].co = (*p, 1)
        M.link(bpy.data.objects.new('c', c), m)
def aro_tabuas(m1, m2, larg=.2, sobra=.1):
    for i, (mm, d) in enumerate([(m1, 0), (m2, 1), (m1, 0), (m2, 1)]):
        a = i * pi / 2; o = caixa(mm, (.81 * cos(a), .81 * sin(a), .02 + d * .05), ((1.8 + sobra * 2 * d) if 0 else larg, 1.8 + sobra * d, .13), .025, (0, 0, a))
def aro_blocos(m, n=7, larg=.2, vao=.012, alt=.16, sem=3, desvio=.02):
    random.seed(sem); L = 2 * R
    for k in range(4):
        a = k * pi / 2; x = -R
        while x < R - larg - .01:
            c = min(R - larg - x, L / n * random.uniform(.82, 1.18)); c = c if R - larg - x - c > .07 else R - larg - x; px, py = x + c / 2, R - larg / 2
            o = caixa(m, (*girar([(px, py)], a)[0], random.uniform(0, desvio)), (c - vao, larg - vao, alt + random.uniform(-.02, .03)), .025, (0, 0, a)); x += c
def cantoneira(m, prego, comp=.42, larg=.23):
    for x, y in CANTOS:
        a = math.atan2(y, x) - pi / 4; p = [(0, 0), (-comp, 0), (-comp - .05, -larg / 2), (-comp, -larg), (-larg, -larg), (-larg, -comp), (-larg / 2, -comp - .05), (0, -comp)]
        forma(mover(girar(p, a), .94 * x, .94 * y), m, .1, .05, .018)
        for q in ((-.1, -.1), (-.32, -.115), (-.115, -.32)): b = girar([q], a)[0]; o = bola(prego, (b[0] + .94 * x, b[1] + .94 * y, .15), .036); o.scale.z = .7
def folhas_canto(m, k=.3, larg=.06, tres=(-.75, 0, .75), rec=.1):
    for x, y in CANTOS:
        a = math.atan2(y, x)
        for d in tres: forma(folha(.8 * x - rec * cos(a), .8 * y - rec * sin(a), k if d == 0 else k * .87, larg, a + d), m, .1 + (d == 0) * .02, .03, .025)
def em_cantos(f, r=.8):
    for x, y in CANTOS: f(x * r, y * r, math.atan2(y, x))
def em_meios(f, r=.81, quais=(0, 1, 2, 3)):
    for i in quais: x, y = MEIOS[i]; f(x * r, y * r, math.atan2(y, x))
def topo(f, esc=.3, y=.86, z=.2, ang=0): a = set(bpy.data.objects); f(); grupo(a, esc, ang, 0, y, z)
def pe(f, esc=.3, y=-.86, z=.2, ang=0): a = set(bpy.data.objects); f(); grupo(a, esc, ang, 0, y, z)
def ponto(f, x, y, esc, ang=0, z=.16): a = set(bpy.data.objects); f(); grupo(a, esc, ang, x, y, z)

# ---------- peças ----------
def p_moeda(m, m2=None): 
    prim('cylinder', m, .02, radius=.8, depth=.16, location=(0, 0, 0), vertices=96); anel(m, .74, .07, .08)
    s_coroa(m2 or m, .7, 0, .04)
def p_escudo(campo, aro, simbolo=None, tipo='gotico'):
    p = contorno(tipo); d = 1 if area(p) > 0 else -1; forma(encolher(p, .05 * d), campo, .0, .08, .03); forma(p, aro, .05, .1, .035, [encolher(p, .13 * d)])
    if simbolo: a = set(bpy.data.objects); simbolo(aro); grupo(a, .56, 0, 0, .02, .1)
def p_machado(m, cabo):
    traco([(0, -.95, 0), (0, 0, 0), (0, .85, 0)], [.05, .042, .046], cabo, 0, 1)
    p = bez(((.04, .72), (.2, .7), (.38, .84), (.5, .9)), ((.5, .9), (.66, .6), (.66, .3), (.5, 0)), ((.5, 0), (.38, .1), (.2, .24), (.04, .22)))
    forma(p, m, .02, .06, .035); forma([(-.05, .3), (-.24, .36), (-.24, .6), (-.05, .66)], m, .02, .08, .03); bola(m, (0, .88, 0), .06)
def p_picareta(m, cabo): traco([(0, -.95, 0), (0, 0, 0), (0, .8, 0)], [.05, .042, .046], cabo, 0, 1); traco([(-.62, .36, 0), (-.3, .66, .02), (0, .74, .03), (.3, .66, .02), (.62, .36, 0)], [.012, .07, .09, .07, .012], m, .04, 1)
def p_floco(m):
    for i in range(6):
        a = i * pi / 3 + pi / 6; caixa(m, (.42 * cos(a), .42 * sin(a), 0), (.86, .07, .08), .02, (0, 0, a))
        for r, c in ((.42, .24), (.64, .17)):
            for s in (-1, 1): x, y = r * cos(a), r * sin(a); b = a + s * .9; caixa(m, (x + c / 2 * cos(b), y + c / 2 * sin(b), 0), (c, .055, .07), .015, (0, 0, b))
        forma(mover(girar([(0, -.06), (.12, 0), (0, .06), (-.05, 0)], a), .86 * cos(a), .86 * sin(a)), m, 0, .05, .02)
    forma([(.17 * cos(i * pi / 3), .17 * sin(i * pi / 3)) for i in range(6)], m, .03, .06, .02)
def p_rosa(m, m2, n=8):
    for i in range(n):
        a = i * 2 * pi / n; c = .95 if i % 2 == 0 else .58; w = .15 if i % 2 == 0 else .11
        for s in (-1, 1): q = girar([(0, 0), (w, s * w), (c, 0)], a); z = .02 if i % 2 else .07; malha([(*q[0], z + .1), (*q[1], z - .02), (*q[2], z)], [(0, 1, 2) if s < 0 else (0, 2, 1)], m if s > 0 else m2, False)
    o = bola(m, (0, 0, .16), .09); o.scale.z = .6
def p_asa(m, s=1, n=7):
    for i in range(n): a = radians(78 - i * 15); c = .95 - i * .075; forma([(s * u, v) for u, v in folha(.03 + i * .02, -.02 - i * .055, c, .075, a, ponta=1.8)][::s], m, .02 + i * .012, .025, .018)
    for i in range(n - 2): a = radians(70 - i * 17); forma([(s * u, v) for u, v in folha(.02 + i * .02, -.05 - i * .05, .42, .06, a, ponta=1.5)][::s], m, .12 + i * .01, .02, .016)
    traco([(0, -.3, 0), (s * .1, .0, 0), (s * .16, .4, 0), (s * .2, .82, 0)], [.05, .08, .06, .015], m, .12)
def p_lua(m): 
    e = [(.8 * cos(t), .8 * sin(t)) for t in [radians(50) + radians(260) * i / 40 for i in range(41)]]; d = [(.28 + .66 * cos(t), .0 + .66 * sin(t)) for t in [radians(292) - radians(224) * i / 40 for i in range(41)]]; forma(e + d, m, 0, .08, .04)
def p_estrela(m, m2=None, n=8, k=.42):
    for i in range(n):
        a = 2 * pi * i / n + pi / 2; c = .95 if i % 2 == 0 or n != 8 else .7
        for s in (-1, 1): q = girar([(0, 0), (k * cos(pi / n), s * k * sin(pi / n)), (c, 0)], a); malha([(*q[0], .2), (*q[1], 0), (*q[2], .02)], [(0, 1, 2) if s < 0 else (0, 2, 1)], m if s > 0 else (m2 or m), False)
def p_chama(m, m2=None):
    forma(bez(((0, -.85), (.5, -.85), (.66, -.4), (.5, -.02)), ((.5, -.02), (.42, .2), (.36, .24), (.36, .5)), ((.36, .5), (.2, .34), (.18, .2), (.14, .12)), ((.14, .12), (.16, .5), (.04, .74), (-.1, .95)), ((-.1, .95), (-.08, .56), (-.3, .4), (-.44, .1)), ((-.44, .1), (-.66, -.36), (-.5, -.85), (0, -.85))), m, 0, .08, .05)
    if m2: forma(bez(((0, -.72), (.3, -.7), (.36, -.4), (.22, -.14)), ((.22, -.14), (.16, 0), (.1, .1), (.06, .3)), ((.06, .3), (0, .06), (-.1, .04), (-.2, -.2)), ((-.2, -.2), (-.36, -.44), (-.26, -.72), (0, -.72))), m2, .1, .05, .04)
def p_chave(m):
    anel(m, .26, .06, .02).location.y = .6; bola(m, (0, .6, .02), .09)
    for a in (0, pi / 2, pi, -pi / 2): bola(m, (.35 * cos(a), .6 + .35 * sin(a), .02), .085)
    traco([(0, .32, 0), (0, -.2, 0), (0, -.88, 0)], [.06, .05, .055], m, .02, 1); caixa(m, (0, .24, .02), (.24, .07, .14), .02)
    for y, w in ((-.52, .3), (-.68, .2), (-.82, .34)): caixa(m, (w / 2, y, .02), (w, .085, .09), .015)
def p_trigo(m, n=7):
    traco([(0, -.95, 0), (.02, -.2, 0), (0, .5, 0)], [.03, .03, .02], m, 0, 1)
    for i in range(n):
        y = -.05 + i * .13
        for s in (-1, 1): forma(folha(0, y, .3, .065, pi / 2 - s * .55), m, .04, .04, .025)
    forma(folha(0, y + .08, .32, .065, pi / 2), m, .05, .04, .025)
def p_galhada(m, s=1):
    traco([(0, 0, 0), (s * .16, .16, .02), (s * .4, .3, .03), (s * .52, .56, .02), (s * .44, .84, 0)], [.06, .062, .055, .04, .008], m, 0)
    for a, b, c in [((.14, .14), (.1, .32), (.16, .48)), ((.32, .25), (.3, .45), (.34, .66)), ((.47, .4), (.62, .48), (.76, .64))]: traco([(s * a[0], a[1], 0), (s * b[0], b[1], .02), (s * c[0], c[1], 0)], [.042, .034, .007], m, .01)
def p_caveira(m, esc):
    o = bola(m, (0, .16, 0), .62); o.scale = (.95, .92, .55); o = bola(m, (0, -.3, .05), .4); o.scale = (.95, .8, .6)
    for s in (-1, 1): o = bola(esc, (s * .25, .06, .29), .17); o.scale = (1, .9, .5); o = bola(m, (s * .4, -.16, .14), .16); o.scale = (1, .7, .7)
    forma([(-.07, -.24), (.07, -.24), (0, -.04)], esc, .32, .04, .01)
    for i in range(5): caixa(m, (-.2 + i * .1, -.5, .24), (.085, .17, .09), .02)
    for s in (-1, 1): traco([(s * .42, .4, .05), (s * .78, .5, .08), (s * .92, .82, .05), (s * .82, 1.1, 0)], [.13, .11, .075, .01], mat('chifre', (.16, .1, .06), 0, .5, .6, 9), 0, 1)
def p_tenda(lona, faixa, pau):
    forma([(-.85, -.62), (0, .62), (.85, -.62)], lona, 0, .1, .02); forma([(-.3, -.62), (0, .3), (.3, -.62)], mat('vao', (.02, .014, .01), 0, .95), .08, .02, .005)
    for s in (-1, 1): forma([(s * x, y) for x, y in [(.0, .34), (.32, -.62), (.5, -.62), (.07, .42)]][::s], faixa, .1, .03, .012); traco([(s * -.08, .74, 0), (s * .9, -.68, 0)], [.035, .035], pau, .06, 1)
    for x in (-.62, .62): caixa(faixa, (x, -.6, .1), (.38, .07, .06), .015)
    traco([(0, .55, 0), (0, 1.02, 0)], [.03, .024], pau, .06, 1); forma([(.02, 1.0), (.42, .9), (.02, .76)], faixa, .06, .03, .01)
def p_castelo(m, telha):
    f = mat('vao', (.02, .015, .01), 0, .9)
    for x, h, w in ((0, .5, .44), (-.52, .2, .34), (.52, .2, .34)):
        caixa(m, (x, (h - .75) / 2 - 0, .04 if x else .0), (w, h + .75, .2 if x else .16), .02); forma([(x - w * .66, h), (x + w * .66, h), (x, h + .46)], telha, .06, .14, .02); caixa(m, (x, h - .02, .06), (w * 1.18, .08, .24), .02); caixa(f, (x, h - .24, .15), (.07, .18, .02), .01)
    caixa(m, (0, -.5, .02), (1.5, .5, .18), .02)
    for i in range(7): caixa(m, (-.66 + i * .22, -.2, .06), (.13, .14, .2), .015)
    forma([(-.15, -.76), (.15, -.76), (.15, -.5)] + [(.15 * cos(pi * i / 10), -.5 + .15 * sin(pi * i / 10)) for i in range(1, 10)] + [(-.15, -.5)], f, .13, .02, .005)
def p_gruta(m):
    random.seed(8); esc = mat('vao', (.008, .006, .006), 0, 1); forma([(.5 * cos(pi * i / 20), -.6 + 1.0 * sin(pi * i / 20)) for i in range(21)], esc, 0, .04, .01)
    for i in range(13): a = pi * i / 12; o = prim('ico_sphere', m, radius=.25 + random.uniform(-.04, .05), location=(.66 * cos(a), -.6 + 1.1 * sin(a), .05), subdivisions=2, suave=False); o.rotation_euler = (random.random() * 3, random.random() * 3, 0); o.scale = (1, .85, .6)
    for s in (-1, 1): forma(mover(girar([(-.12, 0), (0, .06), (.12, 0), (0, -.045)], s * -.25), s * .18, -.12), mat('olhos', (1, .42, .05), 0, .4, emissao=5), .08, .01, .005)
    for i in range(5): x = -.36 + i * .18; forma([(x - .06, .28 - abs(x) * .7), (x + .06, .28 - abs(x) * .7), (x, .06 - abs(x) * .5)], m, .06, .04, .012)
def p_obelisco(m, o_):
    malha([(-.22, -.62, 0), (.22, -.62, 0), (.15, .62, 0), (-.15, .62, 0), (0, -.62, .3), (0, .62, .2), (0, .95, .06)], [(0, 4, 5, 3), (4, 1, 2, 5), (3, 5, 6), (5, 2, 6)], m, False)
    caixa(m, (0, -.68, .08), (.72, .14, .34), .025); caixa(m, (0, -.82, .1), (.96, .15, .42), .025)
    for y in (-.3, 0, .3): caixa(o_, (0, y, .22), (.3 - y * .12, .05, .12), .01)
def p_garras(m):
    for i, (x, c) in enumerate([(-.36, .85), (0, 1), (.36, .85)]): traco([(x - .2, .72 * c, 0), (x + .02, .16, .05), (x + .08, -.34, .05), (x - .04, -.86 * c, 0)], [.02, .115, .1, .008], m, .06, .7)

# ---------- molduras ----------
def imperial_base(m, cor, m2=None):
    aro_friso(m, m2 or m, 64, .024); folhas_canto(m, .36, .075)
    em_cantos(lambda x, y, a: joia(m, cor, x, y, .09, .15))
def mf_carvalho():
    aro_tabuas(madeira('a', (.2, .09, .036), (.06, .025, .011), 'Y'), madeira('b', (.17, .075, .03), (.05, .02, .01), 'Y')); cantoneira(FERRO(), FERRO(), .3)
def mf_freixo():
    w = madeira('a', (.42, .27, .13), (.22, .12, .05), 'Y'); aro_tabuas(w, w, .18, 0); m = BRONZE()
    for x, y in CANTOS: prim('cylinder', m, .015, radius=.115, depth=.08, location=(.81 * x, .81 * y, .13), vertices=40); bola(m, (.81 * x, .81 * y, .16), .055)
def mf_palicada():
    w = madeira('a', (.24, .13, .06), (.07, .035, .016), 'Y'); random.seed(5)
    for k in range(4):
        for i in range(-6, 7):
            x, y = i * .142, .83; a = k * pi / 2; h = .23 + random.uniform(-.02, .03); px, py = girar([(x, y)], a)[0]; o = prim('cylinder', w, .01, radius=.066, depth=h, location=(px, py, .03), rotation=(pi / 2, 0, a), vertices=20)
            if abs(i) < 7: c = prim('cone', w, radius1=.066, radius2=.004, depth=.11, location=(*girar([(x, y + h / 2 + .05)], a)[0], .03), rotation=(-pi / 2, 0, a), vertices=20)
    m = mat('corda', (.4, .27, .13), 0, .9, .8, 30)
    for k in range(4): a = k * pi / 2; ps = [(*girar([(x / 10, .8 + .012 * sin(x * 3))], a)[0], .09) for x in range(-9, 10)]; traco(ps, [.024] * len(ps), m, 0, 1)
def mf_rebites():
    m = FERRO(); aro_liso(m, .19, .05); forma(quad(R - .15, .05), m, .06, .05, .015, [quad(R - .19, .04)])
    for x, y, a in volta(R - .075, .05, 40): o = bola(m, (x, y, .085), .034); o.scale.z = .7
def mf_bronzeantigo():
    m = metal((.3, .2, .1), (.05, .16, .12), .48, .7, 7, 4); aro_duplo(m)
    for x, y, a in volta(R - .055, .12, 28): forma(folha(x - .05 * cos(a), y - .05 * sin(a), .1, .035, a), m, .08, .02, .012)
def mf_estanho():
    m = ESTANHO(); forma(quad(R, .36), m, 0, .12, .05, [quad(R - .17, .2)]); forma(quad(R - .055, .32), m, .08, .04, .016, [quad(R - .085, .3)]); forma(quad(R - .11, .28), m, .08, .04, .016, [quad(R - .14, .26)])
def mf_cobre():
    m = COBRE(); aro_liso(m, .18, .1); random.seed(3)
    for x, y, a in volta(R - .09, .07, 56): o = bola(m, (x + random.uniform(-.03, .03), y + random.uniform(-.03, .03), .05), .062); o.scale.z = .35
    for x, y in CANTOS: anel(m, .08, .022, .1).location = (.81 * x, .81 * y, .1)
def mf_couro():
    c = mat('couro', (.16, .07, .03), 0, .62, .8, 22, sujeira=.45); forma(quad(R, .14), c, 0, .13, .06, [quad(R - .19, .07)]); l = mat('linha', (.62, .48, .28), 0, .9)
    for r in (R - .045, R - .15):
        for x, y, a in volta(r, .1, 60): b = a + pi / 2; caixa(l, (x, y, .125), (.052, .017, .02), .006, (0, 0, b))
    m = BRONZE()
    for x, y in MEIOS: forma(mover(girar([(-.1, -.12), (.1, -.12), (.1, .12), (-.1, .12)], 0), .81 * x, .81 * y), m, .13, .04, .02, [mover([(-.05, -.07), (.05, -.07), (.05, .07), (-.05, .07)], .81 * x, .81 * y)])
def mf_corda():
    aro_corda(mat('corda', (.46, .32, .16), 0, .88, .9, 34, sujeira=.35), 3, .1, 24, .82); m = FERRO()
    em_cantos(lambda x, y, a: [caixa(m, (x, y, .08), (.09, .34, .24), .03, (0, 0, a)), bola(m, (x, y, .21), .035)], .79)
def mf_pedra(): aro_blocos(pedra((.36, .34, .3)), 5, .21, .014, .17, 6, .04)
def mf_tijolo():
    aro_blocos(pedra((.36, .13, .075)), 8, .19, .018, .14, 2); m = pedra((.42, .39, .34))
    for x, y in CANTOS: caixa(m, (.8 * x, .8 * y, .05), (.26, .26, .2), .03)
def mf_vime():
    v = mat('vime', (.42, .25, .1), 0, .7, .4, 20, sujeira=.4)
    for r0, vt in ((.87, 40), (.77, 36)): aro_corda(v, 2, .058, vt, r0)
    for x, y in MEIOS:
        a = math.atan2(y, x); g = mat('trigo', (.72, .47, .14), 0, .6, .3, 20)
        for s in (-1, 1): ponto(lambda: p_trigo(g, 5), .83 * x, .83 * y, .44, a - pi / 2 + s * 1.32, .14)
# raras
def mr_nobre():
    m = PRATA(); aro_friso(m, m, 80, .02); folhas_canto(m, .3, .07); topo(lambda: s_lis(m), .3, .88); 
    for x, y in ((.81, 0), (-.81, 0), (0, -.81)): p_ = forma(mover([(0, .12), (.08, 0), (0, -.12), (-.08, 0)], x, y), m, .12, .04, .02)
def mr_cavaleiro():
    a = ACO(); aro_duplo(a, NEGRO()); g = OURO()
    for s in (-1, 1): ponto(lambda: s_espada(a), s * .3, -.8, .6, s * -1.2, .15)
    ponto(lambda: p_escudo(esmalte((.2, .012, .015)), g, lambda m: s_espada(m, .9, pi)), 0, -.8, .28, 0, .24)
    em_cantos(lambda x, y, b: [prim('cylinder', a, .015, radius=.1, depth=.08, location=(x, y, .1), vertices=32), bola(g, (x, y, .15), .045)])
def mr_fortaleza():
    m = pedra((.42, .4, .36)); aro_blocos(m, 6, .19, .012, .15, 9)
    for k in range(4):
        for i in range(-3, 4): x, y = girar([(i * .235, .93)], k * pi / 2)[0]; caixa(m, (x, y, .03), (.13, .13, .17), .02, (0, 0, k * pi / 2))
    for x, y in CANTOS:
        prim('cylinder', m, .02, radius=.17, depth=.26, location=(.84 * x, .84 * y, .06), vertices=28)
        for i in range(7): b = 2 * pi * i / 7; caixa(m, (.84 * x + .135 * cos(b), .84 * y + .135 * sin(b), .23), (.07, .075, .1), .012, (0, 0, b))
def mr_floresta():
    w = madeira('g', (.13, .07, .035), (.04, .02, .01)); aro_corda(w, 2, .07, 9, .82); f = mat('folha', (.05, .2, .035), 0, .55, .4, 12, sujeira=.5); f2 = mat('folha2', (.12, .3, .05), 0, .55, .4, 12, sujeira=.4); random.seed(7)
    for i, (x, y, a) in enumerate(volta(.83, .16, 40)):
        for d in (-1, 1): forma(folha(x, y, random.uniform(.15, .21), .055, a + d * random.uniform(.5, 1.3) + (pi if i % 3 == 0 else 0)), f if i % 2 else f2, .1 + random.uniform(0, .05), .012, .014)
    b = mat('fruto', (.5, .03, .02), 0, .25)
    for i, (x, y, a) in enumerate(volta(.86, .16, 13)): bola(b, (x, y, .2), .036); bola(b, (x + .05, y + .03, .19), .03)
def mr_inverno():
    m = PRATA(); aro_duplo(m, metal((.5, .68, .85), None, .2)); g = gelo((.7, .88, 1), .1)
    em_cantos(lambda x, y, a: ponto(lambda: p_floco(g), x, y, .25, 0, .16)); 
    for i, (x, y, a) in enumerate(volta(.93, .12, 30)):
        if -.97 < y < -.7: forma([(x - .035, y), (x + .035, y), (x, y - .11 - .07 * (i % 3))], g, .06, .03, .015)
def mr_mercador():
    m = OURO(); w = madeira('w', (.14, .055, .022), (.045, .018, .008), 'Y'); aro_tabuas(w, w, .17, 0); forma(quad(R - .15, .06), m, .1, .05, .018, [quad(R - .19, .05)]); forma(quad(R + .01, .08), m, .1, .05, .018, [quad(R - .03, .07)]); c = OUROB()
    for i, (x, y, a) in enumerate(volta(.81, .02, 24)): o = prim('cylinder', c, .008, radius=.072, depth=.03, location=(x, y, .125), rotation=(.18 * sin(i * 2), .18 * cos(i), 0), vertices=32)
    pe(lambda: p_moeda(c), .2, -.84, .24)
def mr_explorador():
    m = BRONZE(); aro_duplo(m); p = PRATA(); topo(lambda: p_rosa(OURO(), p), .27, .85); em_cantos(lambda x, y, a: ponto(lambda: p_rosa(m, OURO(), 4), x, y, .2, pi / 4, .1))
    for x, y, a in volta(R - .055, .13, 96): caixa(p, (x, y, .068), (.05, .008, .012), .002, (0, 0, a))
def mr_guardiao():
    m = ACO(); aro_friso(m, FERRO(), 56, .026); campo = esmalte((.012, .05, .2)); em_cantos(lambda x, y, a: ponto(lambda: p_escudo(campo, m), x, y, .17, 0, .14)); topo(lambda: p_escudo(campo, OURO(), s_torre), .28, .86, .16)
def mr_galhada():
    w = madeira('w', (.16, .08, .035), (.05, .022, .01), 'Y'); aro_tabuas(w, w, .18, 0); o = mat('osso', (.62, .52, .38), 0, .5, .5, 9, sujeira=.35)
    for s in (-1, 1): ponto(lambda: p_galhada(o, s), s * .07, .8, .62, s * -.5, .16)
    joia(BRONZE(), AMBAR, 0, .83, .09, .24)
def mr_vinhedo():
    m = metal((.45, .28, .12)); aro_liso(m, .15, .14); f = mat('folha', (.16, .24, .04), 0, .55, .4, 12, sujeira=.45); u = mat('uva', (.1, .012, .12), 0, .18); w = madeira()
    for s in (-1, 1): ps = [(s * (.88 - .03 * sin(i * 1.3)), -.86 + i * .18 + .0, .02 + .04 * cos(i * 1.3)) for i in range(10)]; traco(ps, [.028] * 10, w, .08, 1)
    random.seed(4)
    for i, (x, y, a) in enumerate(volta(.84, .12, 26)):
        for d in (-.9, 0, .9): forma(folha(x, y, .13, .05, a + d + random.uniform(-.4, .4)), f, .12 + (d == 0) * .02, .012, .014)
    for x, y in [(.84, .62), (-.84, .62), (.84, -.35), (-.84, -.35), (0, .84)]:
        for r in range(4):
            for k in range(4 - r): bola(u, (x + (k - (3 - r) / 2) * .062, y + .06 - r * .054, .2 + .02 * (k % 2)), .036)
# épicas
def me_gemas(m, cor, n=5, topo_=None, lados=8):
    aro_friso(m, m, 64, .02); folhas_canto(m, .32, .07); em_cantos(lambda x, y, a: joia(m, cor, x, y, .1, .15, lados))
    for k in range(4):
        for i in range(1, n - 1): t = -.81 + 1.62 * i / (n - 1); x, y = girar([(t, .8)], k * pi / 2)[0]; joia(m, cor, x, y, .055 if i != (n - 1) // 2 else .075, .1, 6 if i % 2 else lados)
    if topo_: topo_()
def ramo(m, s, y=-.9, passos=11, dx=.05):
    """Louro deitado sobre a moldura: sai do meio da base, contorna o canto e sobe pelo lado."""
    a = set(bpy.data.objects); s_ramo(m, s * dx, y, pi / 2 - s * 1.5, passos, .125, s, .16, .16)
    for o in set(bpy.data.objects) - a: o.location.z += .2
def me_esmeraldas(): m = OURO(); me_gemas(m, ESMERALDA, 5, lambda: [s_ramo(m, s * .1, .9, pi / 2 - s * 1.35, 4, .085, s, .11, .03) for s in (-1, 1)])
def me_rubis(): m = OURO(); me_gemas(m, RUBI, 5, lambda: topo(lambda: s_lis(m), .25, .87, .3), 6)
def me_safiras(): m = PRATA(); me_gemas(m, SAFIRA, 5, lambda: topo(lambda: p_estrela(m, None), .2, .92, .3))
def me_gloria():
    m = OURO(); a = ACO(); aro_duplo(m)
    for s in (-1, 1): ramo(m, s)
    for s in (-1, 1): ponto(lambda: s_espada(a), s * .26, .84, .44, s * -1.2, .16)
    topo(lambda: p_escudo(esmalte((.22, .01, .015)), m, s_aguia), .27, .83, .24)
def me_colheita():
    m = OURO(); aro_duplo(m, BRONZE()); g = metal((.85, .56, .16), None, .35)
    for s in (-1, 1):
        for i in range(5): ponto(lambda: p_trigo(g), s * (.86 + .02 * (i % 2)), -.62 + i * .3, .3, s * -.25, .13)
    topo(lambda: s_sol(g), .27, .86); em_cantos(lambda x, y, a: joia(m, AMBAR, x, y, .085, .15))
def me_falcao():
    m = PRATA(); aro_duplo(m, ACO()); b = metal((.8, .78, .72), (.4, .36, .3), .4)
    for s in (-1, 1): ponto(lambda: p_asa(b, s), s * .55, .62, .62, s * -.42, .14)
    topo(lambda: s_aguia(OURO()), .27, .82, .28); joia(OURO(), SAFIRA, 0, -.82, .1, .12)
def me_vitral():
    n = NEGRO(); aro_liso(n, .2, .02, .08); cores = [(.4, .015, .025), (.015, .07, .36), (.55, .28, .02), (.015, .2, .08), (.2, .02, .28)]; ms = [mat('v', c, 0, .1, .2, 8, emissao=.16) for c in cores]; q = 0
    for k in range(4):
        a = k * pi / 2; x = -.88; random.seed(k)
        while x < .68:
            c = .19; q += 1; p = [(x + .012, .72), (x + c - .012, .72), (x + c - .012, .885), (x + .012, .885)]; meio = (x + c / 2, .8)
            for j in range(4): t = [p[j], p[(j + 1) % 4], meio]; cx = sum(v[0] for v in t) / 3; cy = sum(v[1] for v in t) / 3; t = [(cx + (u - cx) * .84, cy + (v - cy) * .84) for u, v in t]; forma(girar(t, a), ms[(q + j) % 5], .07, .03, .008)
            x += c
    em_cantos(lambda x, y, a: [forma(mover([(.17 * cos(i * pi / 4), .17 * sin(i * pi / 4)) for i in range(8)], x, y), n, .1, .05, .02), joia(n, AMBAR, x, y, .1, .15)])
def me_mare():
    m = PRATA(); t = metal((.05, .32, .4), (.01, .08, .14), .18); aro_duplo(m, t)
    for k in range(4):
        for i in range(-3, 4):
            p = [(x + i * .235, y) for x, y in bez(((-.13, .84), (-.08, .98), (.05, 1.06), (.1, .96)), ((.1, .96), (.12, .9), (.05, .88), (.03, .93)), ((.03, .93), (0, .92), (.02, .86), (.13, .84)))]; forma(girar(p, k * pi / 2), t if (i + k) % 2 else m, .08, .05, .02)
    p = mat('perola', (.9, .87, .82), .2, .16); em_cantos(lambda x, y, a: [engaste(m, (x, y, .13), .1), bola(p, (x, y, .17), .1)])
# lendárias
def ml_chamas():
    n = NEGRO(); aro_duplo(n, metal((.6, .2, .05))); f = metal((.95, .26, .04), (.45, .04, .01), .3); g = mat('nucleo', (1, .4, .05), .2, .4, emissao=.55)
    for i, (x, y, a) in enumerate(volta(.9, .14, 26)):
        e = .13 + .05 * (i % 3) + (.08 if y > .7 else 0); ponto(lambda: p_chama(f, g), x + .06 * cos(a), y + .06 * sin(a), e, a - pi / 2 + (.25 if i % 2 else -.25), .06 + .02 * (i % 2))
    em_cantos(lambda x, y, a: joia(OURO(), (.8, .1, .01), x, y, .1, .16))
def ml_gelo():
    m = PLATINA(); aro_duplo(m, metal((.35, .6, .85), None, .15)); random.seed(11); g = [gelo((.5, .8, 1), .25), gelo((.8, .95, 1), .15), gelo((.25, .55, .9), .3)]
    for x, y in CANTOS:
        a = math.atan2(y, x)
        for i in range(9): d = random.uniform(-1.25, 1.25); cristal(g[i % 3], .8 * x - .03 * cos(a), .8 * y - .03 * sin(a), a + d, random.uniform(.22, .42) * (1.15 - abs(d) * .35), random.uniform(.035, .06))
    for x, y in MEIOS:
        a = math.atan2(y, x)
        for i in range(5): d = (i - 2) * .5; cristal(g[(i + 1) % 3], .84 * x - .05 * d * y, .84 * y + .05 * d * x, a + d, .25 - abs(d) * .08, .04)
def ml_obsidiana():
    o = mat('obs', (.012, .01, .016), .35, .06, .1, 3); aro_liso(NEGRO(), .15, .03); random.seed(21); l = mat('lava', (1, .13, .015), 0, .5, emissao=2.2); forma(quad(R - .1, .05), l, .1, .03, .012, [quad(R - .14, .04)])
    for x, y, a in volta(.875, .03, 60):
        r = random.uniform(.06, .1); q = prim('ico_sphere', o, radius=r, location=(x + random.uniform(-.03, .06) * cos(a), y + random.uniform(-.03, .06) * sin(a), .06), subdivisions=1, suave=False); q.rotation_euler = [random.random() * 6 for _ in range(3)]; q.scale = (1.1, .7, .8)
    for x, y in CANTOS:
        a = math.atan2(y, x)
        for d in (-.55, 0, .55): cristal(o, .84 * x, .84 * y, a + d, .36 if d == 0 else .26, .06, .1)
def ml_tempestade():
    m = metal((.24, .28, .4), (.05, .06, .11), .24); aro_friso(m, PRATA(), 48, .022); r = mat('raio', (.32, .58, 1), .3, .3, emissao=1.1)
    raio = [(-.1, .9), (.26, .9), (.08, .3), (.34, .3), (-.2, -.9), (-.02, -.05), (-.3, -.05)]
    for x, y in CANTOS: a = math.atan2(y, x); ponto(lambda: forma(raio, r, 0, .07, .02), .88 * x, .88 * y, .3, a + pi / 2 + (0.35 if x * y > 0 else -.35), .16)
    nv = mat('nuvem', (.34, .38, .48), .3, .5, .5, 6, sujeira=.4)
    for cx, cy, e in ((0, .87, 1), (0, -.85, .8)):
        for i in range(7): t = (i - 3) / 3; bola(nv, (cx + t * .34 * e, cy + .05 * (1 - t * t) * e, .15), (.12 - .05 * abs(t)) * e)
    joia(PRATA(), (.1, .3, .9), 0, .87, .1, .27)
def ml_dragao():
    e = metal((.06, .24, .12), (.012, .06, .03), .28, .3); o = OURO(); aro_liso(e, .15, .16)
    for x, y, a in volta(.83, .14, 84):
        for d in (-.045, .045): forma(folha(x + d * cos(a) - .02 * sin(a), y + d * sin(a) + .02 * cos(a), .1, .042, a + pi / 2, ponta=1.2), e, .1, .015, .014)
    for i, (x, y, a) in enumerate(volta(.93, .14, 34)): forma(mover(girar([(0, -.04), (.13, .02), (0, .05)], a), x, y), o, .04, .03, .012)
    # Cabeças que se encaram no alto
    for s in (-1, 1):
        q = set(bpy.data.objects); forma([(s * u, v) for u, v in bez(((-.5, -.1), (-.3, .3), (0, .34), (.3, .2)), ((.3, .2), (.5, .16), (.62, .06), (.6, -.04)), ((.6, -.04), (.4, -.06), (.2, -.04), (.1, -.1)), ((.1, -.1), (.3, -.14), (.42, -.2), (.46, -.28)), ((.46, -.28), (.2, -.3), (-.1, -.3), (-.5, -.4)))][::s], e, 0, .1, .05)
        bola(mat('olho', (1, .55, .04), 0, .2, emissao=2), (s * .14, .13, .13), .05)
        for t in range(3): forma(folha(s * (-.12 - t * .13), .2 - t * .06, .34 - t * .05, .05, pi / 2 + s * .75), o, .06, .02, .015)
        for t in range(3): forma([(s * (.5 - t * .1) - .025, -.05), (s * (.5 - t * .1) + .025, -.05), (s * (.5 - t * .1), -.14)], mat('dente', (.8, .75, .62), 0, .4), .08, .02, .006)
        grupo(q, .4, 0, s * -.27, .86, .17)
    joia(o, RUBI, 0, .86, .085, .2); em_cantos(lambda x, y, a: joia(o, ESMERALDA, x, y, .08, .14))
def ml_ouroimperial():
    m = OUROB(); aro_friso(m, m, 88, .02); folhas_canto(m, .4, .085, (-.95, -.48, 0, .48, .95), .12); em_cantos(lambda x, y, a: joia(m, RUBI, x, y, .085, .18))
    topo(lambda: s_coroa(m), .4, .83, .26); pe(lambda: s_aguia(m), .3, -.85, .2)
    for s in (-1, 1): ramo(m, s, -.88, 5, .22); ponto(lambda: s_lis(m), s * .83, 0, .2, s * -pi / 2, .14)
# imperiais
def mi_coroareal():
    m = OUROB(); p = PLATINA(); imperial_base(m, SAFIRA, p); v = mat('veludo', (.3, .01, .03), 0, .8, .4, 30); o = bola(v, (0, .87, .1), .2); o.scale = (1.15, .72, .5)
    topo(lambda: s_coroa(m, 1, 0, 0, SAFIRA), .46, .83, .26); joia(m, DIAMANTE, 0, .92, .05, .5)
    for s in (-1, 1): ponto(lambda: s_lis(p), s * .84, .0, .24, s * -pi / 2, .16); ramo(m, s, -.9, 6, .16)
    joia(m, SAFIRA, 0, -.86, .12, .2, 8)
def mi_diamantes():
    m = PLATINA(); aro_friso(m, m, 40, .016); random.seed(2)
    for x, y, a in volta(.81, .05, 34): lapidada(DIAMANTE, (x, y, .09), .068, giro=random.random())
    folhas_canto(m, .38, .08); em_cantos(lambda x, y, a: joia(m, DIAMANTE, x, y, .14, .18))
    for x, y in MEIOS:
        a = math.atan2(y, x)
        for d in (-.5, 0, .5): cristal(gelo((.75, .92, 1), .3), .88 * x, .88 * y, a + d, .24 if d == 0 else .17, .045)
        joia(m, DIAMANTE, .84 * x, .84 * y, .11, .18)
def mi_sol():
    m = OUROB(); imperial_base(m, AMBAR); g = metal((1, .72, .25), None, .2)
    for i in range(24): a = radians(-20 + i * 220 / 23); c = (.21 if i % 2 else .15) * (1.25 - .4 * max(0, sin(a))); forma(folha(.22 * cos(a), .8 + .2 * sin(a), c, .028, a), g, .12, .03, .016)
    topo(lambda: [bola(g, (0, 0, 0), .8), anel(m, .84, .08, .2)], .24, .82, .2); topo(lambda: s_coroa(FERRO(), .8, 0, .05), .22, .81, .44)
    for s in (-1, 1): ponto(lambda: s_sol(g), s * .84, 0, .19, 0, .14)
    pe(lambda: p_escudo(esmalte((.2, .012, .015)), m, lambda q: s_coroa(q, 1, 0, .1)), .27, -.86, .2)
def mi_eclipse():
    n = metal((.09, .08, .16), (.02, .02, .05), .2); p = PLATINA(); aro_friso(n, p, 60, .018); topo(lambda: p_lua(p), .27, .86, .2, 1.57); joia(p, AMETISTA, 0, .88, .085, .24)
    em_cantos(lambda x, y, a: [ponto(lambda: p_estrela(p, n), x, y, .27, 0, .13), joia(p, AMETISTA, x, y, .07, .2)])
    fases = [.2, .5, .8, .5, .2]
    for i in range(5):
        x = -.5 + i * .25; prim('cylinder', p, .01, radius=.08, depth=.05, location=(x, -.82, .12), vertices=40)
        if i != 2: prim('cylinder', n, .01, radius=.078, depth=.06, location=(x + (.05 if i < 2 else -.05) * (1 + (i in (1, 3))), -.82, .135), vertices=40)
    for s in (-1, 1): ponto(lambda: p_lua(p), s * .84, 0, .17, 0 if s > 0 else pi, .14)
# feitos: nunca à venda
def mm_cidadela():
    m = pedra((.44, .41, .36)); aro_blocos(m, 6, .19, .012, .15, 12); o = OURO(); forma(quad(R - .16, .05), o, .1, .05, .018, [quad(R - .2, .04)]); topo(lambda: p_castelo(m, mat('telha', (.02, .05, .16), .2, .5, .5, 20)), .34, .8, .22); em_cantos(lambda x, y, a: ponto(lambda: s_torre(m), x, y, .24, 0, .14), .84)
def mm_campeao():
    a = ACO(); aro_duplo(NEGRO(), a); o = OURO()
    for x, y in CANTOS: b = math.atan2(y, x); ponto(lambda: s_espada(a), .82 * x, .82 * y, .34, b + pi / 2, .2)
    topo(lambda: p_escudo(esmalte((.3, .01, .01)), o, lambda m: p_garras(m)), .27, .83, .24); [ramo(o, s, -.88, 5) for s in (-1, 1)]
def mm_marcos():
    m = BRONZE(); aro_duplo(m, OURO()); b = [esmalte((.25, .012, .015)), esmalte((.012, .05, .2)), esmalte((.015, .13, .05)), esmalte((.3, .16, .02))]
    for i, (x, y) in enumerate([(.45, .86), (-.45, .86), (0, .9), (.86, .4), (-.86, .4), (.86, -.2), (-.86, -.2)]): ponto(lambda: [forma([(-.36, .7), (.36, .7), (.36, -.5), (0, -.8), (-.36, -.5)], b[i % 4], 0, .06, .02), traco([(-.46, .74, 0), (.46, .74, 0)], [.06, .06], OURO(), .04, 1)], x, y, .2 if i != 2 else .28, 0, .15)
    pe(lambda: s_torre(PRATA()), .28, -.82, .18)
def mm_auroras():
    m = PRATA(); aro_friso(m, OURO(), 60, .02); g = OURO(); topo(lambda: s_sol(g), .3, .87, .18)
    for i in range(8): a = pi + (i + .5) * pi / 8; x, y = .0 + .0, 0
    for i in range(7): x = -.6 + i * .2; prim('cylinder', g if i < 7 else m, .01, radius=.06, depth=.04, location=(x, -.81, .11), vertices=28)
    ponto(lambda: p_lua(m), -.82, .0, .2, 0, .14); ponto(lambda: p_lua(m), .82, .0, .2, pi, .14); em_cantos(lambda x, y, a: ponto(lambda: p_estrela(m), x, y, .2, 0, .13))
def mm_arena():
    m = BRONZE(); aro_friso(m, m, 44, .03); a = ACO(); w = madeira()
    for s in (-1, 1): ponto(lambda: p_machado(a, w), s * .16, .8, .44, s * -.8, .16)
    pe(lambda: s_ramo(OURO(), .06, 0, 0, 5, .3, 1, .5, .16), .3, -.86, .16); pe(lambda: s_ramo(OURO(), -.06, 0, pi, 5, .3, -1, .5, .16), .3, -.86, .16); em_cantos(lambda x, y, b: joia(m, RUBI, x, y, .08, .13, 6))
def mm_lider():
    m = OURO(); aro_duplo(m, esmalte((.012, .06, .2))); em_cantos(lambda x, y, a: [anel(m, .13, .028, .13).__setattr__('location', (x, y, .13)), bola(PRATA(), (x, y, .15), .06)])
    for x, y, a in volta(.845, .13, 44): o = prim('torus', m, major_radius=.045, minor_radius=.013, location=(x, y, .1), rotation=(0, 0, a), major_segments=20, minor_segments=8); o.scale = (.7, 1.2, 1)
    topo(lambda: p_escudo(esmalte((.012, .06, .22)), m, s_leao_), .29, .83, .2)
def s_leao_(m): s_coroa(m, .9, 0, .1); traco([(-.5, -.6, 0), (0, -.72, 0), (.5, -.6, 0)], [.03, .07, .03], m, .02, 1)
def mm_presas():
    w = madeira('w', (.1, .05, .025), (.03, .014, .007), 'Y'); aro_tabuas(w, w, .18, 0); o = mat('osso', (.7, .6, .45), 0, .42, .5, 9, sujeira=.35)
    for x, y in CANTOS:
        a = math.atan2(y, x)
        for d in (-.42, .42): traco([(.72 * x, .72 * y, 0), (.72 * x + .22 * cos(a + d), .72 * y + .22 * sin(a + d), .06), (.72 * x + .42 * cos(a + d * .35), .72 * y + .42 * sin(a + d * .35), 0)], [.07, .06, .006], o, .12, 1)
    topo(lambda: p_caveira(o, mat('vao', (.02, .012, .01), 0, .9)), .3, .82, .16); f = FERRO()
    for x, y in ((.81, 0), (-.81, 0), (0, -.81)): bola(f, (x, y, .12), .05)
def mm_caravana():
    m = BRONZE(); w = madeira('w', (.17, .08, .035), (.05, .022, .01), 'Y'); aro_tabuas(w, w, .17, 0); c = OUROB()
    def roda(): anel(w, .72, .13, 0); anel(m, .86, .05, .04); [caixa(w, (.36 * cos(i * pi / 4), .36 * sin(i * pi / 4), 0), (.7, .1, .12), .02, (0, 0, i * pi / 4)) for i in range(8)]; o = bola(m, (0, 0, .06), .2); o.scale.z = .7
    topo(roda, .28, .84, .16); em_cantos(lambda x, y, a: ponto(lambda: p_moeda(c), x, y, .16, 0, .15)); forma(quad(R - .14, .05), m, .1, .05, .018, [quad(R - .18, .04)])
def mm_prosperidade():
    m = OURO(); aro_duplo(m, COBRE()); g = metal((.85, .56, .16), None, .35); w = madeira(); a = ACO(); ponto(lambda: p_trigo(g), -.8, .8, .36, .8, .14); ponto(lambda: p_trigo(g), .8, .8, .36, -.8, .14)
    ponto(lambda: p_picareta(a, w), -.8, -.78, .32, -.75, .14); ponto(lambda: p_machado(a, w), .8, -.78, .32, .75, .14); topo(lambda: p_moeda(OUROB()), .27, .86, .18); joia(m, ESMERALDA, 0, -.82, .1, .12)
def mm_trono():
    f = metal((.2, .19, .19), (.05, .045, .045), .3); aro_duplo(f, OURO()); 
    for i in range(9): a = radians(150 - i * 15); ponto(lambda: s_espada(ACO()), .3 * cos(a), .7 + .12 * sin(a), .22 + .05 * sin(pi * i / 8), a - pi / 2, .1 + .01 * (i % 2))
    topo(lambda: s_coroa(f, 1, 0, 0, RUBI), .4, .78, .28); em_cantos(lambda x, y, a: joia(OURO(), RUBI, x, y, .1, .14)); [ramo(OURO(), s, -.9, 9) for s in (-1, 1)]

# ---------- moeda ----------
def letras(txt, raio, tam, m, z, a0, abre):
    for i, ch in enumerate(txt):
        if ch == ' ': continue
        a = a0 - abre * (i - (len(txt) - 1) / 2); c = bpy.data.curves.new('l', 'FONT'); c.body = ch; c.size = tam; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = .02; c.bevel_depth = .006
        o = bpy.data.objects.new('l', c); o.location = (raio * cos(a), raio * sin(a), z); o.rotation_euler = (0, 0, a - pi / 2); M.link(o, m)
def moeda_face(pequena=False):
    m = OUROB(); esc = metal((.55, .3, .07), (.2, .09, .02), .4, .3, 20); prim('cylinder', esc, .02, radius=.93, depth=.12, location=(0, 0, -.04), vertices=160); anel(m, .92, .085, .02, .9)
    n = 40 if pequena else 72
    if pequena: a = set(bpy.data.objects); s_coroa(m, 1.02, 0, .06, RUBI); grupo(a, .92, 0, 0, .02, .1); return
    for i in range(n): a = 2 * pi * i / n; bola(m, (.81 * cos(a), .81 * sin(a), .045), .02)
    anel(m, .555, .016, .035); letras('COROAS DE FERRO', .68, .175, m, .05, pi / 2, .235); 
    for s in (-1, 1): s_ramo(m, s * .05, -.7, pi / 2 - s * 1.5, 4, .1, s, .1, .22)
    # Brasão próprio: coroa sobre escudo com torre
    a = set(bpy.data.objects); p_escudo(esc, m, s_torre); grupo(a, .36, 0, 0, -.1, .06); a = set(bpy.data.objects); s_coroa(m, .5, 0, 0, RUBI); grupo(a, .56, 0, 0, .3, .1)
def moeda_real(): a = set(bpy.data.objects); moeda_face(); grupo(a, 1.02, z=0, rot=(radians(-24), radians(20), radians(-6)))
def moeda_p(): moeda_face(True)
def moeda_pilha():
    c = bpy.context.scene; bpy.data.objects.remove(c.camera); camera((1.2, -5.4, 4.2), (0, 0, .42), lente=95); m = OUROB(); random.seed(6)
    for x, y, n in ((-.42, .12, 9), (.34, .2, 6), (.0, -.42, 4)):
        for i in range(n): dx, dy = random.uniform(-.025, .025), random.uniform(-.025, .025); prim('cylinder', m, .018, radius=.36, depth=.085, location=(x + dx, y + dy, .045 + i * .092), vertices=72); o = anel(m, .3, .02, .09 + i * .092); o.location.x = x + dx; o.location.y = y + dy
        a = set(bpy.data.objects); s_coroa(m, .5, 0, .04); grupo(a, .5, .3, x, y, n * .092 + .02)
    a = set(bpy.data.objects); moeda_face(); grupo(a, .42, rot=(radians(68), 0, radians(24)), cx=.62, cy=-.5, z=.4)

# ---------- pacotes ----------
def cofre(aro, corpo, L=1.5, P=.96, A=.62, tampa='arco', faixas=(-.36, .36), prego=None, fecho=None, gemas=None, cheio=0, pe_=True, chapa=False, placas=0, aberto=0):
    m = aro; w = corpo; prego = prego or m; T = Matrix.Translation; Rx = Matrix.Rotation(pi / 2, 4, 'X')
    n = 3 if not chapa else 1
    for i in range(n):
        for y in (-P / 2, P / 2): caixa(w, (0, y, A * (i + .5) / n), (L, .08, A / n - .012), .012)
        for s in (-1, 1): caixa(w, (s * L / 2, 0, A * (i + .5) / n), (.08, P, A / n - .012), .012)
    for s in (-1, 1):
        for y in (-P / 2, P / 2): caixa(m, (s * L / 2, y, A / 2), (.16, .16, A + .06), .03); pe_ and caixa(m, (s * L / 2, y, -.04), (.22, .22, .1), .035)
    for x in faixas: caixa(m, (x, -P / 2 - .04, A / 2), (.11, .04, A), .014); [bola(prego, (x, -P / 2 - .068, z), .024) for z in (.08, A / 2, A - .08)]
    for y in (-P / 2, P / 2): caixa(m, (0, y, A - .02), (L + .06, .11, .075), .02); caixa(m, (0, y, .03), (L + .04, .1, .06), .015)
    for s in (-1, 1): caixa(m, (s * L / 2, 0, A - .02), (.11, P + .06, .075), .02)
    if placas:
        for x in (-.55, 0, .55): caixa(m, (x, -P / 2 - .035, A / 2 - .02), (.3, .03, A * .55), .02); [bola(prego, (x + i * .11, -P / 2 - .06, A / 2 - .02 + j * A * .2), .02) for i in (-1, 1) for j in (-1, 1)]
    antes = set(bpy.data.objects); R_ = P / 2; k = .78
    if tampa == 'arco':
        nn = 11
        for i in range(nn): a = pi * (i + .5) / nn; caixa(w, (0, R_ * cos(a), R_ * k * sin(a)), (L, R_ * pi / nn - (.008 if not chapa else -.02), .07), .01, (math.atan2(k * cos(a), -sin(a)) + pi, 0, 0))
        for x in (-L / 2, *faixas, L / 2):
            v = []; f = []; q = .08 if abs(x) > .6 else .055
            for i in range(25): a = pi * i / 24; y, z = (R_ + .045) * cos(a), (R_ * k + .045) * sin(a); v += [(x - q, y, z), (x + q, y, z), (x + q, y * .88, z * .88), (x - q, y * .88, z * .88)]
            for i in range(24): b = i * 4; f += [(b + e, b + (e + 1) % 4, b + 4 + (e + 1) % 4, b + 4 + e) for e in range(4)]
            o = malha(v, f, m, False); b = o.modifiers.new('b', 'BEVEL'); b.width = .012; b.segments = 2
            for i in range(2, 24, 4): a = pi * i / 24; bola(prego, (x, (R_ + .055) * cos(a), (R_ * k + .055) * sin(a)), .024)
        for s in (-1, 1): o = forma([(R_ * cos(pi * i / 24), R_ * k * sin(pi * i / 24)) for i in range(25)], w, 0, .05, .01); o.rotation_euler = (pi / 2, 0, pi / 2); o.location = (s * (L / 2 - .02), 0, 0)
    else:
        caixa(w, (0, 0, .07), (L, P, .14), .02); [caixa(m, (x, 0, .09), (.13, P + .04, .15), .02) for x in (-L / 2 + .02, *faixas, L / 2 - .02)]
        for y in (-R_, R_): caixa(m, (0, y, .09), (L + .06, .08, .16), .02)
        [bola(prego, (x, -R_ - .04, .09), .024) for x in (-L / 2 + .02, *faixas, L / 2 - .02)]
    for y in (-R_, R_): caixa(m, (0, y, .02), (L + .06, .11, .07), .018)
    pai = grupo(antes)
    for o in pai.children: o.location.y -= R_
    pai.location = (0, R_, A + .03); pai.rotation_euler = (radians(-aberto), 0, 0)
    fc = fecho or m; o = forma([(-.14, .13), (.14, .13), (.14, -.06), (0, -.2), (-.14, -.06)], fc, 0, .06, .025); o.matrix_world = T((0, -P / 2 - .08, A - .04)) @ Rx; bola(mat('dentro', (.02, .012, .008), 0, .9), (0, -P / 2 - .125, A - .04), .03)
    if gemas:
        for (x, z, r, c) in gemas: a = set(bpy.data.objects); joia(m, c, 0, 0, r, .0); g = grupo(a, 1, rot=(pi / 2, 0, 0), cx=x, cy=-P / 2 - .06, z=z)
    if cheio:
        random.seed(2); g = OUROB()
        for i in range(cheio):
            x, y = random.uniform(-L * .43, L * .43), random.uniform(-P * .38, P * .38); h = A - .1 + .2 * (1 - (x / L * 2) ** 2) * (1 - (y / P * 2) ** 2) + random.uniform(-.03, .05); prim('cylinder', g, .006, radius=.085, depth=.02, location=(x, y, h), rotation=(random.uniform(-.7, .7), random.uniform(-.6, .6), 0), vertices=24)
        o = bola(g, (0, 0, A - .28), .5); o.scale = (L * .86, P * .84, .5)
def moedas_chao(n, espalha=1.0, y0=-.95, sem=5, gemas=()):
    random.seed(sem); g = OUROB()
    for i in range(n): x = random.uniform(-espalha, espalha); prim('cylinder', g, .006, radius=.09, depth=.022, location=(x, y0 + random.uniform(-.14, .2), .0 + random.uniform(-.03, .03)), rotation=(random.uniform(-.35, .35), random.uniform(-.35, .35), 0), vertices=28)
    for x, y, r, c in gemas: lapidada(c, (x, y, .0), r)
def cena(alvo=(0, .02, .46), lente=84, pos=(2.7, -5.6, 3.4)):
    c = bpy.context.scene; bpy.data.objects.remove(c.camera); camera(pos, alvo, lente=lente)
    for o in [o for o in c.collection.objects if o.type == 'LIGHT']: o.location = (o.location.x, -3.4 if o.name.startswith('chave') else o.location.y, o.location.z); mirar(o, (0, 0, .4))
def pac_madeira():
    cena((0, 0, .3), 98); w = madeira('w', (.2, .1, .045), (.06, .028, .012)); c = mat('corda', (.42, .29, .14), 0, .9, .8, 34); cofre(madeira('t', (.12, .055, .025), (.035, .015, .007)), w, 1.2, .78, .46, 'arco', (), FERRO(), FERRO(), pe_=False)
    for x in (-.32, .32): traco([(x, -.44, 0), (x, -.44, .3), (x, -.43, .5), (x, -.3, .76), (x, 0, .84), (x, .3, .76)], [.034] * 6, c, 0, 1); 
    moedas_chao(3, .5, -.62, 3)
def pac_ferro():
    cena((0, 0, .36), 88); f = FERRO(); cofre(f, metal((.34, .34, .35), (.13, .1, .085), .48, .6, 8), 1.36, .86, .6, 'plana', (-.34, .34), ESTANHO(), ACO(), chapa=True, placas=1)
    o = anel(f, .2, .035, 0); o.rotation_euler = (pi / 2, 0, 0); o.location = (0, -.53, .32); moedas_chao(5, .7, -.72, 8)
def pac_bronze():
    cena((0, 0, .42), 84); b = BRONZE(); cofre(b, madeira('w', (.12, .04, .02), (.035, .012, .006)), 1.42, .9, .6, 'arco', (-.36, .36), OURO(), OURO())
    for x in (-.55, 0, .55):
        if x: a = set(bpy.data.objects); s_ramo(b, 0, -.5, pi / 2, 5, .17, 1, .24, .0); grupo(a, .34, rot=(pi / 2, 0, 0), cx=x, cy=-.51, z=.3)
    a = set(bpy.data.objects); p_escudo(esmalte((.16, .012, .012)), b, s_torre); grupo(a, .2, rot=(radians(35), 0, 0), cx=0, cy=-.4, z=.94); moedas_chao(9, .9, -.8, 4)
def pac_prata():
    cena((0, 0, .44), 82); p = PRATA(); cofre(p, mat('azul', (.02, .045, .14), .3, .35, .25, 9, sujeira=.4), 1.46, .92, .62, 'arco', (-.37, .37), PLATINA(), PLATINA(), [(-.6, .3, .06, SAFIRA), (.6, .3, .06, SAFIRA)])
    a = set(bpy.data.objects); s_lis(PLATINA(), 1); grupo(a, .26, rot=(radians(38), 0, 0), cx=0, cy=-.4, z=.97)
    for x in (-.18, .18): a = set(bpy.data.objects); s_ramo(p, 0, -.5, pi / 2, 5, .17, 1 if x > 0 else -1, .24, .08); grupo(a, .32, rot=(pi / 2, 0, 0), cx=x, cy=-.52, z=.28)
    moedas_chao(12, .95, -.82, 9, [(.75, -.95, .09, SAFIRA)])
def pac_ouro():
    cena((0, .1, .62), 74); o = OURO(); cofre(o, mat('rubro', (.2, .012, .014), .3, .32, .25, 9, sujeira=.4), 1.5, .96, .64, 'arco', (-.37, .37), OUROB(), OUROB(), [(-.6, .32, .065, RUBI), (.6, .32, .065, RUBI), (-.18, .3, .04, RUBI), (.18, .3, .04, RUBI)], cheio=230, aberto=62)
    for x, y, c in ((-.35, -.18, RUBI), (.3, -.1, ESMERALDA), (.02, -.24, SAFIRA)): lapidada(c, (x, y, .82), .09)
    moedas_chao(22, 1.0, -.86, 12, [(-.8, -1.0, .08, RUBI)]); luz_dentro(24)
def luz_dentro(e): d = bpy.data.lights.new('brilho', 'POINT'); d.energy = e; d.color = (1, .74, .34); d.shadow_soft_size = .25; o = bpy.data.objects.new('b', d); bpy.context.scene.collection.objects.link(o); o.location = (0, -.05, 1.1)
def pac_diamante():
    cena((0, .1, .72), 66); p = PLATINA(); o = OUROB(); cofre(o, mat('azul', (.02, .07, .2), .4, .22, .2, 9, sujeira=.35), 1.6, 1.0, .7, 'arco', (-.4, .4), p, p, [(-.64, .35, .085, DIAMANTE), (.64, .35, .085, DIAMANTE), (-.2, .34, .05, SAFIRA), (.2, .34, .05, SAFIRA), (-.4, .35, .06, DIAMANTE), (.4, .35, .06, DIAMANTE)], cheio=210, aberto=70)
    a = set(bpy.data.objects); s_coroa(o, 1, 0, 0, SAFIRA); grupo(a, .34, rot=(radians(80), 0, .1), cx=0, cy=-.1, z=1.02); random.seed(3)
    for i in range(16): x, y = random.uniform(-.6, .6), random.uniform(-.36, .3); q = lapidada([DIAMANTE, DIAMANTE, SAFIRA, ESMERALDA, RUBI][i % 5], (x, y, .84 + .08 * (1 - abs(x))), random.uniform(.06, .12)); q.rotation_euler = (random.uniform(-.6, .3), random.uniform(-.5, .5), 0)
    for s in (-1, 1): cristal(gelo((.75, .92, 1), .35), s * .62, .1, pi / 2, .5, .08, .7, 3); cristal(gelo((.6, .85, 1), .35), s * .5, .16, pi / 2 - s * .3, .38, .06, .7, 2)
    moedas_chao(30, 1.1, -.92, 14, [(-.85, -1.05, .11, DIAMANTE), (.7, -1.08, .1, DIAMANTE), (.2, -1.1, .07, RUBI)]); luz_dentro(26)

# ---------- medalhões da busca ----------
def busca(cor, f, esc=.56, y=0., aro=BRONZE): m = M.medalhao(aro, cor); a = set(bpy.data.objects); f(); grupo(a, esc, 0, 0, y, .06)
def b_recursos(): w = madeira(); a = set(bpy.data.objects); p_machado(ACO(), w); grupo(a, 1, radians(-42)); a = set(bpy.data.objects); p_picareta(ACO(), w); grupo(a, 1, radians(42), 0, 0, .1)

# ---------- retratos de elmo ----------
def elmo_de(tipo, aco, ornato, extra=None):
    f, o, b = M.FERRO, M.OURO, M.BRONZE; M.FERRO, M.OURO, M.BRONZE = aco, ornato, ornato
    try: M.elmo(tipo)
    finally: M.FERRO, M.OURO, M.BRONZE = f, o, b
    if extra: extra()
def coroa3d(m, z, r, gema, pontas=9, alto=.34):
    n = 96; v = []; f = []
    for i in range(n + 1):
        a = 2 * pi * i / n; t = (i * pontas / n) % 1; h = .12 + alto * (1 - abs(t * 2 - 1)) ** 1.6; e = 1 + h * .22
        v += [(r * sin(a), -r * cos(a), z), (r * e * sin(a), -r * e * cos(a), z + h), (r * .94 * sin(a), -r * .94 * cos(a), z), (r * e * .95 * sin(a), -r * e * .95 * cos(a), z + h)]
    for i in range(n): b = i * 4; f += [(b, b + 4, b + 5, b + 1), (b + 2, b + 3, b + 7, b + 6), (b + 1, b + 5, b + 7, b + 3), (b, b + 2, b + 6, b + 4)]
    o = malha(v, f, m, False); prim('torus', m, major_radius=r * 1.01, minor_radius=.035, location=(0, 0, z), major_segments=96, minor_segments=12)
    for i in range(pontas): a = 2 * pi * (i + .5) / pontas; e = 1.1; bola(m, (r * e * sin(a), -r * e * cos(a), z + .12 + alto + .03), .045); lapidada(gema, (0, 0, 0), .05).matrix_world = Matrix.Translation((r * 1.03 * sin(a + pi / pontas), -r * 1.03 * cos(a + pi / pontas), z + .07)) @ Matrix.Rotation(a + pi / pontas, 4, 'Z') @ Matrix.Rotation(pi / 2, 4, 'X')
def brasa_olhos(cor):
    e = mat('olhos', cor, 0, .4, emissao=9)
    for s in (-1, 1): o = bola(e, (s * .21, -.52, .135), .034); o.scale = (1.5, .5, .55)
# ---------- cosméticos ----------
AZUL, VERDE, RUBRA, VIOLETA, BRANCA = (.02, .14, .9), (.02, .55, .08), (.9, .03, .02), (.36, .04, .8), (.5, .72, .95)
def fogo(cor, n=5, esc=1., z=0.):
    f = mat('fogo', cor, 0, .6, emissao=.8); g = mat('nucleo', tuple(min(1, v * .55 + .3) for v in cor), 0, .6, emissao=.95); random.seed(4)
    for i in range(n): ponto(lambda: p_chama(f, g), (i - (n - 1) / 2) * .26 * esc, .1 * esc - abs(i - (n - 1) / 2) * .1 * esc, (.62 - abs(i - (n - 1) / 2) * .13) * esc, random.uniform(-.2, .2), z + .05 * (i % 2))
def c_luz(cor):
    f = FERRO(); o = OURO()
    fogo(cor, 5, 1); [setattr(b, 'location', (b.location.x, b.location.y + .28, b.location.z)) for b in bpy.data.objects if b.type == 'EMPTY']
    forma(bez(((-.62, .02), (-.5, -.34), (-.2, -.42), (0, -.42)), ((0, -.42), (.2, -.42), (.5, -.34), (.62, .02))), f, .2, .2, .05); caixa(o, (0, .0, .28), (1.32, .1, .24), .04)
    for i in range(5): caixa(f, (-.5 + i * .25, .08, .3), (.05, .2, .06), .02)
    traco([(0, -.4, 0), (0, -.66, 0), (0, -.9, 0)], [.09, .06, .09], f, .2, 1); caixa(o, (0, -.94, .2), (.7, .1, .3), .03); anel(o, .1, .03, .2).location = (0, -.6, .2)
def clarim(m, pano_, simbolo=None):
    traco([(-.95, 0, 0), (-.2, 0, 0), (.5, 0, 0), (.72, 0, 0)], [.035, .045, .07, .1], m, .1, 1); o = prim('cone', m, .01, radius1=.3, radius2=.09, depth=.34, location=(.86, 0, .1), rotation=(0, -pi / 2, 0), vertices=48)
    for x in (-.6, -.1, .35): o = prim('torus', m, major_radius=.075, minor_radius=.02, location=(x, 0, .1), rotation=(0, pi / 2, 0))
    forma([(-.5, -.04), (.3, -.04), (.3, -.78), (-.1, -.62), (-.5, -.78)], pano_, .04, .04, .012); forma([(-.5, -.7), (-.1, -.55), (.3, -.7), (.3, -.78), (-.1, -.62), (-.5, -.78)], m, .09, .02, .006)
    if simbolo: ponto(simbolo, -.1, -.34, .2, 0, .12)
def espalha(f, n, raio=.95, dentro=.35, sem=3, z=.2, esc=(.08, .16)):
    random.seed(sem)
    for i in range(n): a = 2 * pi * i / n + random.uniform(-.2, .2); r = random.uniform(dentro, raio); ponto(f, r * cos(a), r * sin(a), random.uniform(*esc), random.uniform(0, 6), z)
def c_marcha(cor, f, n=16, extra=None):
    m = OURO(); w = madeira(); p = mat('pano', cor, 0, .8, .4, 26, sujeira=.4); traco([(-.62, -.95, 0), (-.5, 0, 0), (-.38, .95, 0)], [.035, .032, .03], w, .1, 1); ponto(lambda: s_lis(m), -.37, .98, .14, -.12, .12)
    forma(bez(((-.4, .84), (-.05, .98), (.3, .72), (.82, .82)), ((.82, .82), (.66, .62), (.66, .5), (.76, .34)), ((.76, .34), (.3, .2), (0, .42), (-.47, .26))), p, .04, .04, .02); ponto(lambda: s_espada(PRATA(), .9), .16, .54, .27, -.8, .12)
    espalha(f, n, 1.0, .3, 5, .22); extra and extra()
def folhinha(cores): 
    ms = [mat('fl', c, 0, .6, .3, 12) for c in cores]; k = [0]
    def f(): k[0] += 1; forma(folha(-.8, 0, 1.6, .42, 0), ms[k[0] % len(ms)], 0, .1, .06)
    return f
def brasinha(cor):
    ms = [mat('br', (1, .16, .02), 0, .5, emissao=.8), mat('br2', (1, .4, .05), 0, .5, emissao=.8)]; k = [0]
    def f(): k[0] += 1; o = bola(ms[k[0] % 2], (0, 0, 0), .5); o.scale = (1, random.uniform(.6, 1.6), 1)
    return f
def c_estandarte(cor, borda, f=None, n=12, extra=None):
    w = madeira(); p = mat('pano', cor, 0, .75, .4, 24, sujeira=.35); traco([(-.8, .86, 0), (0, .88, 0), (.8, .86, 0)], [.045] * 3, w, .12, 1); [bola(borda, (s * .84, .86, .12), .075) for s in (-1, 1)]
    q = [(-.62, .82), (.62, .82), (.62, -.66), (0, -.94), (-.62, -.66)]; forma(q, p, .02, .05, .015); forma(q, borda, .06, .04, .014, [encolher(q, .08)]); ponto(lambda: s_coroa(borda), 0, .16, .42, 0, .1)
    for i in range(11): u = -1 + .2 * i; y = -.66 - .28 * (1 - abs(u)); traco([(u * .6, y, 0), (u * .6, y - .16, .01)], [.026, .03], borda, .05, 1)
    f and espalha(f, n, 1.0, .55, 8, .24, (.07, .14)); extra and extra()
def c_portao(tipo):
    pd = pedra((.42, .39, .34)); w = madeira('w', (.17, .08, .035), (.05, .022, .01), 'Y'); f = FERRO(); esc = mat('vao', (.015, .012, .01), 0, 1)
    random.seed(3)
    for s in (-1, 1):
        for j in range(9): 
            for i in range(2): caixa(pd, (s * (.62 + i * .24 + (j % 2) * .02), -.84 + j * .19, random.uniform(0, .04)), (.23, .18, .3), .025)
    for i in range(9): a = pi * i / 8; caixa(pd, (.6 * cos(a), .3 + .5 * sin(a), .1), (.2, .24, .3), .025, (0, 0, a - pi / 2))
    caixa(pd, (0, .92, .02), (1.9, .18, .3), .03); [caixa(pd, (-.82 + i * .41, 1.06, .02), (.2, .16, .28), .025) for i in range(5)]; caixa(esc, (0, -.1, -.1), (1.1, 1.6, .04), 0)
    for i in range(6): caixa(w, (-.42 + i * .168, -.3 + .1, 0), (.155, 1.44, .08), .012)
    for y in (-.62, -.1, .36): caixa(f, (0, y, .06), (1.0, .07, .04), .012); [bola(f, (-.42 + i * .168, y, .09), .024) for i in range(6)]
    if tipo == 'panos':
        p = mat('pano', (.3, .012, .016), 0, .8, .4, 24, sujeira=.35); o = OURO()
        for s in (-1, 1): q = [(s * .74 - .19, .7), (s * .74 + .19, .7), (s * .74 + .19, -.5), (s * .74, -.68), (s * .74 - .19, -.5)]; forma(q, p, .24, .03, .012); forma(q, o, .27, .02, .008, [encolher(q, .035)]); ponto(lambda: s_lis(o), s * .74, .1, .2, 0, .3); traco([(s * .74 - .25, .72, 0), (s * .74 + .25, .72, 0)], [.03, .03], o, .28, 1)
    elif tipo == 'lanternas':
        l = mat('luz', (1, .42, .08), 0, .4, emissao=.95); traco([(-.98, .62, 0), (-.5, .4, .05), (0, .34, .08), (.5, .4, .05), (.98, .62, 0)], [.014] * 5, f, .3, 1)
        for x, y in ((-.78, .46), (-.4, .3), (0, .26), (.4, .3), (.78, .46)): o = bola(l, (x, y - .06, .34), .095); o.scale.y = 1.25; [caixa(f, (x, y - .06 + d, .34), (.15, .04, .15), .012) for d in (-.13, .13)]
    else:
        o = OUROB(); forma([(-.28, -.2), (.28, -.2), (.34, .1), (0, .4), (-.34, .1)], o, .1, .05, .02); ponto(lambda: s_aguia(o), 0, .1, .4, 0, .16); [ponto(lambda: s_torre(o), s * .74, .1, .3, 0, .22) for s in (-1, 1)]
        for i in range(9): a = pi * i / 8; joia(o, [RUBI, SAFIRA, ESMERALDA][i % 3], .6 * cos(a), .3 + .5 * sin(a), .055, .27, 6)
        for y in (-.62, -.1, .36): caixa(o, (0, y, .1), (1.02, .085, .03), .012)
def selo(cor, m):
    """Cor do título: rolo de pergaminho com faixa e selo de cera na cor escolhida."""
    p = mat('perg', (.66, .53, .34), 0, .8, .3, 14, sujeira=.25); c = mat('fita', cor, .3, .35, .3, 20, sujeira=.35); forma([(-.86, .34), (.86, .34), (.82, 0), (.86, -.34), (-.86, -.34), (-.82, 0)], p, 0, .06, .02)
    for s in (-1, 1): o = prim('cylinder', p, .02, radius=.13, depth=.84, location=(s * .9, 0, .06), rotation=(pi / 2, 0, 0), vertices=36); [bola(m, (s * .9, d * .46, .06), .085) for d in (-1, 1)]
    for y, w in ((.14, 1.1), (-.02, .9)): caixa(mat('tinta', cor, .4, .3), (0, y, .05), (w, .06, .02), .008)
    for s in (-1, 1): forma([(s * .02, -.1), (s * .22, -.1), (s * .34, -.92), (s * .2, -.84), (s * .08, -.94)][::s], c, .08, .02, .01)
    prim('cylinder', c, .03, radius=.27, depth=.1, location=(0, -.26, .14), vertices=48); random.seed(2); [bola(c, (.26 * cos(a), -.26 + .26 * sin(a), .12), .055) for a in [i * 2 * pi / 13 for i in range(13)]]; ponto(lambda: s_coroa(m), 0, -.27, .22, 0, .2)
def c_clarins(): 
    m = OUROB(); [ponto(lambda: clarim(m, mat('p', (.28, .012, .016), 0, .8, .4, 24, sujeira=.3)), s * .18, .1 - .05 * s, .8, (.5 if s > 0 else pi - .5), .1 * s) for s in (1,)]
    a = set(bpy.data.objects); clarim(m, mat('p', (.012, .04, .2), 0, .8, .4, 24, sujeira=.3)); g = grupo(a, .8, 0, -.18, -.15, .3); g.scale.x = -.8; g.rotation_euler.z = -.5
    for i in range(9): a = pi / 2 + (i - 4) * .28; ponto(lambda: forma([(-.05, 0), (.05, 0), (0, .8)], mat('raio', (1, .75, .25), .2, .4, emissao=1.4), 0, .04, .01), .5 * cos(a), .35 + .4 * sin(a), .34, a - pi / 2, 0)
def c_relampago():
    raio = [(-.1, .9), (.26, .9), (.08, .3), (.34, .3), (-.2, -.9), (-.02, -.05), (-.3, -.05)]; r = mat('raio', (.55, .75, 1), .2, .3, emissao=2.6); nv = mat('nuvem', (.3, .34, .44), .2, .6, .5, 6, sujeira=.45); random.seed(2)
    for i in range(12): bola(nv, (-.72 + i * .13, .58 + .16 * sin(i * 1.7), random.uniform(-.1, .15)), .24 - .09 * abs(i - 5.5) / 5.5)
    for x, e, a in ((0, .66, 0), (-.46, .42, -.22), (.46, .42, .22)): ponto(lambda: forma(raio, r, 0, .07, .03), x, -.1, e, a, .3)
    for i in range(7): o = prim('torus', mat('anel', (.45, .65, 1), .3, .3, emissao=1), major_radius=.4 + i * .08, minor_radius=.008, location=(0, -.72, 0), rotation=(radians(72), 0, 0)) if i % 3 == 0 else None
def c_coroacao():
    m = OUROB(); r = mat('raio', (1, .74, .28), .2, .4, emissao=1.6)
    for i in range(20): a = 2 * pi * i / 20; ponto(lambda: forma([(-.07, .5), (.07, .5), (0, 1.0 if i % 2 else 1.25)], r, 0, .04, .01), 0, 0, .8, a, -.1)
    anel(m, .52, .035, 0); ponto(lambda: s_coroa(m, 1, 0, 0, RUBI), 0, 0, .62, 0, .2)
def c_petalas():
    ms = [mat('pt', c, 0, .5, .2, 10) for c in ((.72, .06, .12), (.8, .28, .34), (.86, .56, .56))]; g = metal((.85, .6, .2)); random.seed(6)
    for r, n, k in ((.5, 9, .34), (.32, 7, .3), (.15, 5, .24)):
        for i in range(n): a = 2 * pi * i / n + r * 5; forma(folha(r * .5 * cos(a), r * .5 * sin(a), k * 1.3, k * .52, a, ponta=.8), ms[int(r * 5) % 3], .3 - r * .4, .03, .03)
    bola(g, (0, 0, .34), .1); espalha(folhinha([(.72, .06, .12), (.8, .28, .34), (.86, .56, .56)]), 18, 1.0, .66, 9, .1, (.09, .15))
# Monumentos da praça: câmera da cidade (projeção 2:1), para entrarem na cena sem retoque.
def praca(escala=3.1, alvo=(0, 0, .95)):
    c = bpy.context.scene; bpy.data.objects.remove(c.camera); d = 12; e = radians(30); camera((alvo[0] + d * cos(e) * cos(radians(-45)) * 1, alvo[1] + d * cos(e) * sin(radians(-45)), alvo[2] + d * sin(e)), alvo, escala)
    for o in [o for o in c.collection.objects if o.type == 'LIGHT']:
        o.location = (-3.6, -3.2, 5.5) if o.name.startswith('chave') else (4, 2, 3) if o.name.startswith('contra') else (0, -5, 1.5); mirar(o, (0, 0, .6))
def base_praca(m, r=.62, h=.36):
    prim('cylinder', m, .03, radius=r + .22, depth=.12, location=(0, 0, .06), vertices=8, suave=False); prim('cylinder', m, .03, radius=r + .08, depth=.12, location=(0, 0, .17), vertices=8, suave=False); prim('cylinder', m, .03, radius=r - .08, depth=h, location=(0, 0, .22 + h / 2), vertices=8, suave=False); prim('cylinder', m, .03, radius=r, depth=.08, location=(0, 0, .24 + h), vertices=8, suave=False); return .28 + h
def d_estatua():
    praca(3.0, (0, 0, 1.05)); m = pedra((.55, .52, .46)); b = metal((.36, .24, .12), (.06, .15, .11), .42, .5, 7, 5); z = base_praca(m)
    # Rei de pé, espada fincada à frente: manto, tronco, ombreiras, cabeça e coroa.
    v = []; f = []; n = 28; H = [(0, .34, .3), (.2, .3, .26), (.5, .24, .2), (.78, .25, .18), (.95, .3, .17), (1.05, .2, .14), (1.12, .08, .08)]
    for h, rx, ry in H:
        for i in range(n): a = 2 * pi * i / n; q = 1 + .09 * sin(a * 7) * max(0, 1 - h); v.append((rx * q * cos(a), ry * q * sin(a), z + h))
    for k in range(len(H) - 1): f += [(k * n + i, k * n + (i + 1) % n, k * n + n + (i + 1) % n, k * n + n + i) for i in range(n)]
    malha(v, f, b); o = bola(b, (0, -.02, z + 1.22), .125); o.scale.z = 1.2
    for s in (-1, 1): o = bola(b, (s * .28, 0, z + .97), .12); traco([(s * .29, 0, z + .92), (s * .26, -.18, z + .72), (s * .05, -.3, z + .66)], [.075, .065, .05], b, 0, 1)
    caixa(b, (0, -.32, z + .34), (.075, .03, .68), .01); caixa(b, (0, -.32, z + .68), (.36, .05, .05), .015); caixa(b, (0, -.32, z + .78), (.05, .05, .16), .015); bola(b, (0, -.32, z + .88), .045)
    k = OURO(); a = set(bpy.data.objects); coroa3d(k, 0, .13, RUBI, 7, .1); g = grupo(a, 1, z=z + 1.3)
def d_fonte():
    praca(3.0, (0, 0, .72)); m = pedra((.56, .53, .48)); g = mat('agua', (.08, .3, .42), .1, .08, .4, 9, emissao=.12); e = mat('espuma', (.7, .85, .95), 0, .3, emissao=.35); o = OURO()
    prim('cylinder', m, .03, radius=1.02, depth=.12, location=(0, 0, .06), vertices=8, suave=False); prim('torus', m, major_radius=.86, minor_radius=.1, location=(0, 0, .3), major_segments=64); prim('cylinder', m, .02, radius=.88, depth=.3, location=(0, 0, .2), vertices=64); prim('cylinder', g, radius=.8, depth=.02, location=(0, 0, .36), vertices=64)
    prim('cylinder', m, .02, radius=.14, depth=.8, location=(0, 0, .7), vertices=24); prim('cone', m, .02, radius1=.14, radius2=.48, depth=.16, location=(0, 0, 1.02), vertices=48); prim('torus', m, major_radius=.47, minor_radius=.05, location=(0, 0, 1.11), major_segments=48); prim('cylinder', g, radius=.44, depth=.02, location=(0, 0, 1.12), vertices=48)
    prim('cylinder', m, .02, radius=.08, depth=.34, location=(0, 0, 1.28), vertices=20); a = set(bpy.data.objects); s_lis(o); grupo(a, .26, rot=(pi / 2, 0, pi / 4), z=1.66)
    for i in range(8): a = 2 * pi * i / 8; traco([(.44 * cos(a), .44 * sin(a), 1.12), (.6 * cos(a), .6 * sin(a), 1.02), (.68 * cos(a), .68 * sin(a), .38)], [.018, .024, .035], e, 0, 1); q = bola(e, (.68 * cos(a), .68 * sin(a), .37), .07); q.scale.z = .2
def d_obelisco():
    praca(3.2, (0, 0, 1.15)); m = pedra((.24, .23, .26)); o = OUROB(); z = base_praca(m); v = [(s * .2, t * .2, z) for s, t in CANTOS] + [(s * .13, t * .13, z + 1.45) for s, t in CANTOS] + [(0, 0, z + 1.72)]
    n = mat('obs', (.03, .028, .04), .3, .12, .1, 4); malha(v, [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)], n, False); malha([(x * 1.06, y * 1.06, h) for x, y, h in v[4:8]] + [(0, 0, z + 1.78)], [(i, (i + 1) % 4, 4) for i in range(4)], o, False)
    for h, k in ((.1, .21), (.5, .19), (.95, .165), (1.4, .145)): caixa(o, (0, 0, z + h), (k * 2, k * 2, .05), .01)
    for s, t in CANTOS: a = set(bpy.data.objects); q = lapidada(RUBI, (0, 0, 0), .08); q.location = (s * .46, t * .46, z)
# ---------- itens ----------
def ampulheta(cor, simbolo):
    o = OURO(); v = mat('vidro', (.62, .72, .74), .1, .08, vidro=False); ar = mat('areia', cor, 0, .6, .3, 40, emissao=.5); w = madeira()
    for y in (-.86, .86): caixa(w, (0, y, 0), (1.0, .14, .4), .04); caixa(o, (0, y * .93, .02), (.92, .05, .42), .02)
    for s in (-1, 1): traco([(s * .42, -.8, 0), (s * .36, 0, 0), (s * .42, .8, 0)], [.05, .04, .05], o, .1, 1)
    p = bez(((-.34, .74), (-.34, .3), (-.07, .16), (-.05, 0)), ((-.05, 0), (-.07, -.16), (-.34, -.3), (-.34, -.74))); q = p + [(-x, y) for x, y in p][::-1]; forma(q, mat('fundo', (.05, .065, .07), .2, .15), -.05, .08, .03)
    forma([(-.3, -.72), (-.24, -.46), (0, -.3), (.24, -.46), (.3, -.72)], ar, .04, .08, .03); forma([(-.2, .32), (.2, .32), (.04, .04), (-.04, .04)], ar, .04, .08, .02); caixa(ar, (0, -.12, .04), (.03, .4, .03), .005)
    a = set(bpy.data.objects); medalha = prim('cylinder', o, .02, radius=.42, depth=.1, location=(0, 0, 0), vertices=56); prim('cylinder', mat('campo', tuple(v * .35 for v in cor), .2, .4), .01, radius=.35, depth=.12, location=(0, 0, 0), vertices=56); ponto(simbolo, 0, 0, .3, 0, .08); grupo(a, 1, 0, .5, -.5, .3)
def fardo(n):
    """Carregamento real: caixotes, sacos e toras, crescendo com as horas."""
    cena((0, 0, .5 if n > 1 else .36), {1: 84, 2: 74, 3: 64}[n]); w = madeira('w', (.24, .12, .055), (.07, .032, .014)); f = FERRO(); s_ = mat('saco', (.42, .32, .19), 0, .9, .8, 26, sujeira=.35); pd = pedra((.4, .38, .35)); c = mat('trigo', (.72, .47, .14), 0, .6, .4, 26)
    def caixote(x, y, z, t=.62, g=0):
        a = set(bpy.data.objects); [caixa(w, (0, 0, -t / 2 + t * (i + .5) / 4), (t, t, t / 4 - .012), .012) for i in range(4)]; [caixa(f, (sx * t / 2, sy * t / 2, 0), (.08, .08, t + .03), .015) for sx in (-1, 1) for sy in (-1, 1)]; q = grupo(a, 1, rot=(0, 0, g), cx=x, cy=y, z=z + t / 2)
    def saco(x, y, z, e=1.): o = bola(s_, (x, y, z + .22 * e), .26 * e); o.scale = (1, .85, .95); traco([(x, y, z + .4 * e), (x, y, z + .5 * e), (x + .02, y, z + .58 * e)], [.09 * e, .045 * e, .1 * e], s_, 0, 1)
    def toras(x, y, z, k=3): [prim('cylinder', madeira('t', (.2, .1, .05), (.07, .033, .015)), .015, radius=.11, depth=1.0, location=(x + (i - (k - 1) / 2 + j * .5) * .225, y, z + .11 + j * .19), rotation=(pi / 2, 0, 0), vertices=24) for j in range(k) for i in range(k - j)]
    def pedras(x, y, z, k=6): random.seed(k); [setattr(prim('ico_sphere', pd, radius=random.uniform(.11, .16), location=(x + random.uniform(-.22, .22), y + random.uniform(-.16, .16), z + .1 + .05 * (i % 3)), subdivisions=2, suave=False), 'rotation_euler', (i, i * 2, i)) for i in range(k)]
    def lingotes(x, y, z): m = metal((.32, .34, .38), None, .32); [caixa(m, (x + (i - 1 + j * .5) * .2, y, z + .05 + j * .1), (.16, .42, .09), .02) for j in range(2) for i in range(3 - j)]
    if n == 1: caixote(-.2, .05, 0, .58, .15); saco(.42, -.2, 0); pedras(.05, -.62, 0, 4)
    elif n == 2: caixote(-.42, .2, 0, .66, .1); caixote(.36, .3, 0, .6, -.12); caixote(-.05, .28, .64, .5, .25); saco(-.55, -.5, 0); saco(.1, -.55, 0, .95); lingotes(.62, -.5, 0)
    else: caixote(-.62, .3, 0, .7, .06); caixote(.18, .36, 0, .7, -.05); caixote(-.25, .34, .7, .6, .2); toras(.95, .1, 0, 3); saco(-.8, -.52, 0); saco(-.3, -.6, 0, 1.05); saco(-.55, -.5, .36, .9); pedras(.28, -.62, 0, 8); lingotes(.8, -.72, 0); fr = OURO(); traco([(-.25, .34, 1.3), (-.25, .34, 1.62), (-.25, .34, 1.9)], [.025] * 3, w, 0, 1); a = set(bpy.data.objects); forma([(0, 0), (.42, -.06), (.36, -.2), (.42, -.36), (0, -.34)], mat('fl', (.3, .012, .016), 0, .8), 0, .03, .01); grupo(a, 1, rot=(pi / 2, 0, .3), cx=-.25, cy=.34, z=1.88)
def bau_tesouro(): cena((0, 0, .5), 80); cofre(OURO(), madeira('w', (.14, .055, .022), (.04, .016, .007)), 1.4, .9, .58, 'arco', (-.35, .35), cheio=150, aberto=48); fardo_mini()
def fardo_mini():
    s_ = mat('saco', (.42, .32, .19), 0, .9, .8, 26, sujeira=.35)
    for x, y in ((-.95, -.62), (.95, -.55)): o = bola(s_, (x, y, .2), .24); o.scale = (1, .85, .95); traco([(x, y, .36), (x, y, .46), (x, y, .54)], [.085, .04, .09], s_, 0, 1)
def cesta():
    cena((0, 0, .45), 88); v = mat('vime', (.42, .24, .1), 0, .75, .5, 20, sujeira=.45); r = mat('fita', (.4, .015, .02), .1, .45)
    for j in range(8): o = prim('torus', v, major_radius=.52 + j * .028, minor_radius=.05, location=(0, 0, .05 + j * .075), major_segments=64)
    for i in range(20): a = 2 * pi * i / 20; traco([(.53 * cos(a), .53 * sin(a), 0), (.64 * cos(a), .64 * sin(a), .3), (.74 * cos(a), .74 * sin(a), .64)], [.024] * 3, v, 0, 1)
    traco([(-.72, 0, .6), (-.6, 0, 1.2), (0, 0, 1.45), (.6, 0, 1.2), (.72, 0, .6)], [.05] * 5, v, 0, 1); forro = bola(mat('pano', (.6, .5, .36), 0, .9, .5, 20), (0, 0, .5), .6); forro.scale.z = .35; random.seed(4)
    for i in range(9): x, y = random.uniform(-.4, .4), random.uniform(-.35, .3); bola(mat('mc', (.5, .03, .02), 0, .25), (x, y, .74), .13) if i % 3 else setattr(bola(mat('pao', (.5, .26, .09), 0, .7, .6, 9), (x, y, .74), .2), 'scale', (1.3, .8, .7))
    for s in (-1, 1): a = set(bpy.data.objects); forma(folha(0, 0, .42, .16, 0 if s > 0 else pi), r, 0, .06, .03); grupo(a, 1, rot=(pi / 2, 0, 0), cx=0, cy=-.78, z=.42)
    bola(r, (0, -.8, .42), .09)
def mochila(): 
    cena((0, 0, .5), 88); c = mat('couro', (.2, .09, .04), 0, .6, .8, 20, sujeira=.4); m = BRONZE(); caixa(c, (0, 0, .5), (1.0, .55, .95), .16); caixa(c, (0, -.28, .3), (.6, .2, .42), .08); caixa(c, (0, -.14, .86), (1.02, .5, .22), .1)
    for x in (-.28, .28): caixa(c, (x, -.38, .62), (.1, .05, .5), .015); caixa(m, (x, -.42, .55), (.16, .03, .13), .015)
    o = prim('cylinder', mat('manta', (.1, .16, .08), 0, .95, .8, 26, sujeira=.35), .06, radius=.2, depth=1.15, location=(0, 0, 1.14), rotation=(0, pi / 2, 0), vertices=36); [prim('torus', c, major_radius=.205, minor_radius=.03, location=(x, 0, 1.14), rotation=(0, pi / 2, 0)) for x in (-.36, .36)]
    a = set(bpy.data.objects); s_espada(ACO()); grupo(a, .62, rot=(radians(82), radians(-24), 0), cx=.62, cy=.1, z=.72); v = mat('frasco', (.1, .5, .16), .1, .1, emissao=.4); bola(v, (-.68, -.34, .17), .17); caixa(madeira(), (-.68, -.34, .4), (.1, .1, .14), .02)
def pergaminhos():
    cena((0, 0, .42), 88); p = mat('perg', (.66, .53, .34), 0, .8, .3, 14, sujeira=.25); l = [mat('l', c, .1, .5, .4, 20, sujeira=.35) for c in ((.012, .04, .2), (.24, .012, .016), (.015, .11, .05))]; o = OURO()
    for i, (w, t) in enumerate(((1.3, .18), (1.16, .17), (1.04, .16))): z = sum((.2, .19)[:i]) + .1; a = set(bpy.data.objects); caixa(l[i], (0, 0, 0), (w, .84 - i * .06, t), .03); caixa(p, (.03, -.02, 0), (w - .02, .84 - i * .06, t - .06), .01); [caixa(o, (x * w / 2.4, 0, 0), (.06, .86 - i * .06, t + .015), .01) for x in (-1, 1)]; grupo(a, 1, rot=(0, 0, (i - 1) * .16), z=z)
    for i, y in enumerate((-.16, .16)): prim('cylinder', p, .02, radius=.12, depth=1.0, location=(.05, y, .7), rotation=(0, pi / 2, .25 * (i or -1)), vertices=32); 
    a = set(bpy.data.objects); traco([(0, 0, 0), (.1, .3, 0), (.2, .8, 0)], [.02, .02, .01], mat('pena', (.7, .68, .62), 0, .7), 0, 1); forma(folha(.05, .25, .8, .14, 1.32), mat('pena2', (.72, .7, .66), 0, .7, .4, 20), .02, .02, .015); grupo(a, 1, rot=(radians(75), 0, 0), cx=.5, cy=-.1, z=.5); prim('cylinder', mat('tinta', (.02, .02, .05), .2, .2), .03, radius=.14, depth=.22, location=(-.82, -.5, .11), vertices=28)
def carroca_mudanca():
    cena((0, 0, .62), 74); w = madeira('w', (.22, .11, .05), (.065, .03, .013)); f = FERRO(); l = mat('lona', (.6, .52, .38), 0, .85, .6, 16, sujeira=.3); caixa(w, (0, 0, .5), (1.6, .8, .1), .02)
    for y in (-.4, .4): [caixa(w, (0, y, .62 + i * .14), (1.6, .06, .12), .015) for i in range(2)]
    n = 24; v = [(x, .44 * cos(pi * i / n), .82 + .62 * sin(pi * i / n)) for x in (-.72, .72) for i in range(n + 1)]; malha(v, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], l); [traco([(x, .45 * cos(pi * i / 12), .82 + .635 * sin(pi * i / 12)) for i in range(13)], [.022] * 13, w, 0, 1) for x in (-.72, 0, .72)]
    for x in (-.5, .5):
        for y in (-.5, .5): a = set(bpy.data.objects); anel(w, .32, .055, 0); anel(f, .37, .025, 0); [caixa(w, (.16 * cos(i * pi / 4), .16 * sin(i * pi / 4), 0), (.32, .05, .06), .01, (0, 0, i * pi / 4)) for i in range(8)]; bola(f, (0, 0, 0), .08); grupo(a, 1, rot=(pi / 2, 0, 0), cx=x, cy=y, z=.36)
    a = set(bpy.data.objects); p_escudo(esmalte((.012, .05, .2)), OURO(), s_torre); grupo(a, .26, rot=(pi / 2, 0, 0), cx=0, cy=-.48, z=.72); caixa(w, (1.05, 0, .44), (.6, .07, .07), .02)
def cavaleiro_conj():
    a = ACO(); o = OURO()
    for s in (-1, 1): ponto(lambda: s_espada(a), s * .1, 0, .95, s * -.72, -.05)
    ponto(lambda: p_escudo(esmalte((.012, .05, .2)), o, s_leao_), 0, -.04, .74, 0, .16)
def fundo(tipo):
    """Fundos do perfil: paisagem em planos, 960x540."""
    c = bpy.context.scene; c.render.resolution_x, c.render.resolution_y = 960, 540; c.render.film_transparent = False; bpy.data.objects.remove(c.camera); camera((0, -9, 1.7), (0, 0, 1.95), lente=34); [bpy.data.objects.remove(o) for o in list(c.collection.objects) if o.type == 'LIGHT']
    P = {'alvorada': ((.98, .5, .2), (.16, .2, .42), (.9, .5, .3), (1, .72, .4), 5, (-14, 20, 3.2), (.09, .07, .075)), 'luar': ((.09, .15, .3), (.008, .014, .045), (.06, .09, .17), (.55, .68, 1), 1.6, (8, 16, 14), (.012, .016, .032)),
         'aurora': ((.03, .12, .13), (.006, .016, .045), (.05, .12, .14), (.4, .9, .75), 1.1, (-8, 12, 14), (.012, .024, .032)), 'tempestade': ((.17, .18, .22), (.03, .035, .055), (.13, .14, .17), (.7, .76, .9), 1.5, (-10, 6, 12), (.025, .028, .035)), 'poente': ((1, .3, .07), (.13, .035, .13), (.55, .17, .09), (1, .45, .18), 4, (15, 20, 2.6), (.05, .02, .025))}[tipo]
    w = c.world.node_tree; n = w.nodes; l = w.links; n.clear(); out = n.new('ShaderNodeOutputWorld'); bg = n.new('ShaderNodeBackground'); g = n.new('ShaderNodeTexCoord'); s = n.new('ShaderNodeSeparateXYZ'); r = n.new('ShaderNodeValToRGB'); l.new(g.outputs['Generated'], s.inputs[0])
    r.color_ramp.elements[0].position = .0; r.color_ramp.elements[0].color = (*P[0], 1); r.color_ramp.elements[1].position = .42; r.color_ramp.elements[1].color = (*P[1], 1); l.new(s.outputs['Z'], r.inputs[0]); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 3.2; t.inputs['Detail'].default_value = 9; mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, 4.6); l.new(g.outputs['Generated'], mp.inputs[0]); l.new(mp.outputs[0], t.inputs[0]); q = n.new('ShaderNodeValToRGB'); q.color_ramp.elements[0].position = .46; q.color_ramp.elements[0].color = (0, 0, 0, 1); q.color_ramp.elements[1].position = .74; q.color_ramp.elements[1].color = (*[v * .8 for v in P[2]], 1); l.new(t.outputs[0], q.inputs[0]); a = n.new('ShaderNodeMixRGB'); a.blend_type = 'ADD'; a.inputs[0].default_value = 1; l.new(r.outputs[0], a.inputs[1]); l.new(q.outputs[0], a.inputs[2]); l.new(a.outputs[0], bg.inputs[0]); l.new(bg.outputs[0], out.inputs[0])
    d = bpy.data.lights.new('sol', 'SUN'); d.energy = P[4]; d.color = P[3]; d.angle = .02; o = bpy.data.objects.new('sol', d); c.collection.objects.link(o); o.location = P[5]; mirar(o, (0, 0, 0)); random.seed(len(tipo) * 7)
    from mathutils import noise
    for k in range(5):   # serras: da mais longe (clara) à mais perto (escura)
        y = 26 - k * 5.6; m = mat('serra', tuple(P[6][i] * (k / 4) + P[2][i] * .62 * (1 - k / 4) for i in range(3)), 0, 1, .6, 3); N = 260; A = 1.9 + .55 * (4 - k); v = []; f = []
        for i in range(N + 1):
            x = -26 + 52 * i / N; h = .2 + A * (.45 + .75 * noise.fractal(Vector((x * .16 + k * 9.1, k * 3.7, len(tipo))), 1, 2.1, 7)) * (.62 + .38 * min(1, abs(x) / 7)); v += [(x, y, -3), (x, y + .02 * i % .4, max(-.6, h - k * .18)), (x, y + 3.5, -3)]
        for i in range(N): b = i * 3; f += [(b, b + 3, b + 4, b + 1), (b + 1, b + 4, b + 5, b + 2)]
        malha(v, f, m, False)
    e = mat('castelo', tuple(v * .75 for v in P[6]), 0, .95, .5, 9); j = mat('janela', (1, .6, .2), 0, .5, emissao=7); ch = prim('uv_sphere', e, radius=6, location=(4.2, 7.6, -5.2), segments=48, ring_count=24)
    for x, h, rr in ((3.0, 1.5, .26), (3.5, 2.1, .3), (4.15, 2.75, .36), (4.8, 2.0, .28), (5.35, 1.45, .24)): prim('cylinder', e, radius=rr, depth=h, location=(x, 6.4, .6 + h / 2), vertices=20); prim('cone', e, radius1=rr * 1.3, radius2=0, depth=rr * 2.7, location=(x, 6.4, .6 + h + rr * 1.3), vertices=20); [caixa(j, (x + dx, 6.4 - rr * .98, .6 + h * q), (.05, .03, .11), 0) for dx, q in ((-.06, .82), (.08, .55))]
    caixa(e, (4.2, 6.5, 1.0), (2.6, .3, 1.1), .02); [caixa(e, (3.0 + i * .3, 6.4, 1.6), (.16, .3, .18), .01) for i in range(9)]
    if tipo in ('luar',): prim('uv_sphere', mat('lua', (.85, .9, 1), 0, 1, emissao=2.2), radius=1.5, location=(-7.5, 30, 9.4))
    if tipo in ('alvorada', 'poente'): prim('uv_sphere', mat('sol', P[0], 0, 1, emissao=6), radius=1.7, location=(-5.5, 32, 4.4 if tipo == 'alvorada' else 3.6))
    if tipo in ('luar', 'aurora'): es = mat('estrela', (.9, .95, 1), 0, 1, emissao=5); [prim('ico_sphere', es, radius=random.uniform(.03, .075), location=(random.uniform(-20, 20), 33, random.uniform(6, 16)), subdivisions=1) for i in range(110)]
    if tipo == 'aurora':
        for b in range(4):
            v = []; f = []; N = 120; m = mat('veu', [(.1, 1, .55), (.1, .75, .85), (.45, .3, .95), (.15, 1, .65)][b], 0, 1, emissao=1.1); nn = m.node_tree.nodes; ll = m.node_tree.links; tc = nn.new('ShaderNodeUVMap'); 
            for i in range(N + 1): x = -20 + 40 * i / N; yy = 29 - b + 1.8 * sin(x * .35 + b * 2); z0 = 5.8 + b * .9 + sin(x * .22 + b) * 1.1; v += [(x, yy, z0), (x, yy, z0 + 3.4 + 1.6 * sin(x * .9 + b))]
            for i in range(N): f.append((i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1))
            o = malha(v, f, m); u = o.data.uv_layers.new(name='UVMap'); [setattr(u.data[li], 'uv', (0, o.data.loops[li].vertex_index % 2)) for li in range(len(o.data.loops))]; sp = nn.new('ShaderNodeSeparateXYZ'); mr = nn.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = .42; mr.inputs['To Max'].default_value = 0; ll.new(tc.outputs[0], sp.inputs[0]); ll.new(sp.outputs['Y'], mr.inputs['Value']); ll.new(mr.outputs[0], nn['Principled BSDF'].inputs['Alpha'])
    if tipo == 'tempestade': r_ = mat('raio', (.75, .85, 1), 0, 1, emissao=14); random.seed(5); x, z, ps = -6.5, 13., []; 
    if tipo == 'tempestade':
        while z > 2.2: ps.append((x, 28, z)); x += random.uniform(-.7, .8); z -= random.uniform(.5, 1.0)
        traco(ps, [.075] * len(ps), r_, 0, 1); traco([ps[4], (ps[4][0] + 1.2, 28, ps[4][2] - 1.1), (ps[4][0] + 1.7, 28, ps[4][2] - 2.7)], [.05, .035, .01], r_, 0, 1)
    c.cycles.samples = 40
PECAS_LOJA = {}
MOLDURAS = {'carvalho': mf_carvalho, 'freixo': mf_freixo, 'palicada': mf_palicada, 'rebites': mf_rebites, 'bronzeantigo': mf_bronzeantigo, 'estanho': mf_estanho, 'cobre': mf_cobre, 'couro': mf_couro, 'corda': mf_corda, 'pedra': mf_pedra, 'tijolo': mf_tijolo, 'vime': mf_vime,
    'nobre': mr_nobre, 'cavaleiro': mr_cavaleiro, 'fortaleza': mr_fortaleza, 'floresta': mr_floresta, 'inverno': mr_inverno, 'mercador': mr_mercador, 'explorador': mr_explorador, 'guardiao': mr_guardiao, 'galhada': mr_galhada, 'vinhedo': mr_vinhedo,
    'esmeraldas': me_esmeraldas, 'rubis': me_rubis, 'safiras': me_safiras, 'gloria': me_gloria, 'trigal': me_colheita, 'falcao': me_falcao, 'vitral': me_vitral, 'mare': me_mare,
    'chamas': ml_chamas, 'gelo': ml_gelo, 'obsidiana': ml_obsidiana, 'tempestade': ml_tempestade, 'dragao': ml_dragao, 'ouroimperial': ml_ouroimperial,
    'coroareal': mi_coroareal, 'diamantes': mi_diamantes, 'solimperial': mi_sol, 'eclipse': mi_eclipse,
    'cidadela': mm_cidadela, 'campeao': mm_campeao, 'marcos': mm_marcos, 'auroras': mm_auroras, 'arena': mm_arena, 'lider': mm_lider, 'presas': mm_presas, 'caravana': mm_caravana, 'prosperidade': mm_prosperidade, 'trono': mm_trono}
for k, f in MOLDURAS.items(): PECAS_LOJA['moldura_' + k] = f
PECAS_LOJA.update(moeda_real=moeda_real, moeda_real_p=moeda_p, moeda_pilha=moeda_pilha, pacote_madeira=pac_madeira, pacote_ferro=pac_ferro, pacote_bronze=pac_bronze, pacote_prata=pac_prata, pacote_ouro=pac_ouro, pacote_diamante=pac_diamante)
_osso = lambda: mat('osso', (.72, .62, .47), 0, .42, .5, 9, sujeira=.3); _vao = lambda: mat('vao', (.02, .012, .01), 0, .9)
PECAS_LOJA.update(busca_monstros=lambda: busca((.14, .02, .015), lambda: p_garras(_osso()), .6), busca_chefes=lambda: busca((.06, .012, .09), lambda: p_caveira(_osso(), _vao()), .5, -.06), busca_covis=lambda: busca((.05, .045, .04), lambda: p_gruta(pedra((.3, .27, .23))), .56, .02),
    busca_acampamentos=lambda: busca((.08, .055, .02), lambda: p_tenda(mat('lona', (.62, .5, .32), 0, .85, .5, 24, sujeira=.3), mat('faixa', (.36, .02, .02), 0, .8), madeira()), .56, -.08), busca_fortes=lambda: busca((.012, .04, .13), lambda: s_torre(pedra((.55, .52, .46))), .62),
    busca_recursos=lambda: busca((.015, .08, .035), b_recursos, .6), busca_reinos=lambda: busca((.02, .05, .16), lambda: p_castelo(pedra((.6, .56, .48)), mat('telha', (.34, .03, .025), .1, .5, .4, 20)), .6, -.02), busca_marcos=lambda: busca((.07, .05, .1), lambda: p_obelisco(pedra((.55, .52, .47)), OURO()), .62))
PECAS_LOJA.update(portrait_elmo_coroado=lambda: elmo_de(2, ACO, OUROB, lambda: coroa3d(OUROB(), .36, .47, RUBI)), portrait_elmo_gelo=lambda: elmo_de(1, lambda: metal((.55, .7, .86), (.2, .3, .45), .2, .3), PLATINA, lambda: brasa_olhos((.35, .8, 1))),
    portrait_elmo_obsidiana=lambda: elmo_de(2, NEGRO, lambda: metal((.4, .08, .04), None, .3), lambda: brasa_olhos((1, .16, .03))), portrait_elmo_solar=lambda: elmo_de(1, OUROB, lambda: metal((.85, .75, .5)), lambda: coroa3d(OUROB(), .3, .5, AMBAR, 13, .42)))
PECAS_LOJA.update(simbolo_estrela=lambda: p_estrela(M.METALN()), simbolo_machados=lambda: [ponto(lambda: p_machado(q, q), s * -.02, 0, .95, s * -.75, .05 * s) for q in [M.METALN()] for s in (-1, 1)], simbolo_chave=lambda: p_chave(M.METALN()), simbolo_chama=lambda: p_chama(M.METALN(), M.METALN()))
PECAS_LOJA.update(luz_azul=lambda: c_luz(AZUL), luz_verde=lambda: c_luz(VERDE), luz_rubra=lambda: c_luz(RUBRA), luz_violeta=lambda: c_luz(VIOLETA), luz_diamante=lambda: c_luz(BRANCA))
PECAS_LOJA.update(marcha_folhas=lambda: c_marcha((.06, .16, .05), folhinha([(.55, .2, .03), (.66, .36, .04), (.4, .09, .02)])), marcha_brasas=lambda: c_marcha((.16, .015, .012), brasinha((1, .3, .05)), 22), marcha_neve=lambda: c_marcha((.05, .13, .28), lambda: p_floco(gelo((.8, .93, 1), .5)), 13), marcha_ouro=lambda: c_marcha((.2, .09, .015), lambda: p_moeda(OUROB()), 14))
PECAS_LOJA.update(chegada_clarins=c_clarins, chegada_petalas=c_petalas, chegada_relampago=c_relampago, chegada_coroa=c_coroacao)
PECAS_LOJA.update(portao_vis_panos=lambda: c_portao('panos'), portao_vis_lanternas=lambda: c_portao('lanternas'), portao_vis_real=lambda: c_portao('real'))
PECAS_LOJA.update(praca_estatua=d_estatua, praca_fonte=d_fonte, praca_obelisco=d_obelisco)
PECAS_LOJA.update(estandarte_vis_franja=lambda: c_estandarte((.012, .04, .2), OURO()), estandarte_vis_brasas=lambda: c_estandarte((.1, .012, .012), COBRE(), brasinha((1, .3, .05)), 18), estandarte_vis_geada=lambda: c_estandarte((.03, .12, .26), PLATINA(), lambda: p_floco(gelo((.8, .93, 1), .5)), 11), estandarte_vis_real=lambda: c_estandarte((.2, .01, .02), OUROB(), lambda: p_estrela(OUROB()), 14))
PECAS_LOJA.update(titulo_cor_prata=lambda: selo((.5, .52, .56), PRATA()), titulo_cor_ouro=lambda: selo((.8, .46, .08), OUROB()), titulo_cor_esmeralda=lambda: selo((.01, .3, .1), OURO()), titulo_cor_safira=lambda: selo((.015, .09, .5), OURO()), titulo_cor_rubi=lambda: selo((.5, .012, .025), OURO()), titulo_cor_bronze=lambda: selo((.4, .17, .06), BRONZE()), titulo_cor_aurora=lambda: selo((.3, .05, .5), PLATINA()))
PECAS_LOJA.update({'fundo_' + k: (lambda k=k: fundo(k)) for k in ('alvorada', 'luar', 'aurora', 'tempestade', 'poente')})
PECAS_LOJA.update(item_build3600=lambda: ampulheta((.75, .42, .08), lambda: [ponto(lambda: p_machado(ACO(), madeira()), 0, 0, 1, s * -.7, .05 * s) for s in (-1, 1)]), item_research3600=lambda: ampulheta((.05, .3, .75), lambda: p_estrela(PRATA())), item_train3600=lambda: ampulheta((.6, .05, .04), lambda: [ponto(lambda: s_espada(ACO()), 0, 0, 1, s * -.7, .05 * s) for s in (-1, 1)]), item_heal3600=lambda: ampulheta((.06, .5, .16), lambda: [caixa(PRATA(), (0, 0, .1), (.42, 1.4, .16), .05), caixa(PRATA(), (0, 0, .1), (1.4, .42, .16), .05)]),
    item_carga1=lambda: fardo(1), item_carga4=lambda: fardo(2), item_carga12=lambda: fardo(3), item_bauTesouro=bau_tesouro, loja_cesta=cesta, oferta_obra=lambda: [cena((0, 0, .5), 80), obra_conj()], oferta_estudo=pergaminhos, oferta_campanha=mochila, oferta_mudanca=carroca_mudanca, oferta_cavaleiro=cavaleiro_conj)
def obra_conj():
    w = madeira('w', (.24, .12, .055), (.07, .032, .014)); pd = pedra((.44, .41, .36)); random.seed(3)
    for j in range(4): [caixa(pd, (-.45 + i * .3 + (j % 2) * .12, .35, .1 + j * .19), (.28, .3, .175), .025) for i in range(5 - j)]
    for i in range(4): prim('cylinder', w, .015, radius=.1, depth=1.3, location=(-.1 + (i % 2) * .1, -.42 - (i % 3) * .2 + (.1 if i == 3 else 0), .1 + (.18 if i == 3 else 0)), rotation=(0, pi / 2, 0), vertices=24)
    a = set(bpy.data.objects); p_machado(ACO(), madeira()); grupo(a, .62, rot=(radians(70), 0, radians(-32)), cx=.75, cy=-.3, z=.62); a = set(bpy.data.objects); p_picareta(ACO(), madeira()); grupo(a, .62, rot=(radians(74), 0, radians(30)), cx=-.85, cy=-.25, z=.62)
if __name__ == '__main__':
    filtro = sys.argv[2].split(',') if len(sys.argv) > 2 else []
    for nome, f in PECAS_LOJA.items():
        if filtro and nome not in filtro: continue
        try: limpar(); f(); render(nome)
        except Exception as e: print('ERRO', nome, repr(e), flush=True)
