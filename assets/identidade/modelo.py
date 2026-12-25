"""Arte da identidade do governante, modelada e renderizada no Blender (pip install bpy).
Uso: python assets/identidade/modelo.py [saida] [filtro]   (grava PNG 512x512 com transparência)
Depois: python ferramentas/arte-identidade.py monta os WebP de assets/identidade/frames.
Tudo é geometria própria: símbolos, escudos, emblemas, baú, elmos e o medalhão GRÁTIS."""
import bpy, sys, math, os, random
from math import sin, cos, pi, radians
SAIDA = sys.argv[1] if len(sys.argv) > 1 else 'out/identidade'
FILTRO = sys.argv[2] if len(sys.argv) > 2 else ''
os.makedirs(SAIDA, exist_ok=True)

# ---------- cena ----------
def limpar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    c = bpy.context.scene
    c.render.engine = 'CYCLES'; c.cycles.device = 'CPU'; c.cycles.samples = 56; c.cycles.use_denoising = True
    c.render.film_transparent = True; c.render.resolution_x = c.render.resolution_y = 512
    c.view_settings.view_transform = 'Standard'; c.render.image_settings.file_format = 'PNG'; c.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w'); c.world = w; w.use_nodes = True; n = w.node_tree.nodes; l = w.node_tree.links
    # Céu próprio: claro no alto à esquerda, faixa escura no horizonte. É o que o metal reflete.
    co = n.new('ShaderNodeTexCoord'); g = n.new('ShaderNodeTexNoise'); g.inputs['Scale'].default_value = 1.7; g.inputs['Detail'].default_value = 2
    r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .36; r.color_ramp.elements[0].color = (.012, .01, .009, 1)
    r.color_ramp.elements[1].position = .7; r.color_ramp.elements[1].color = (.95, .86, .7, 1)
    l.new(co.outputs['Generated'], g.inputs['Vector']); l.new(g.outputs['Fac'] if 'Fac' in g.outputs else g.outputs[0], r.inputs['Fac']); l.new(r.outputs['Color'], n['Background'].inputs['Color'])
    n['Background'].inputs['Strength'].default_value = .75
    for nome, pos, forca, tam, cor in [('chave', (-3.2, 3.6, 5), 420, 2.2, (1, .93, .8)), ('contra', (4, -1.5, 3), 70, 3, (.62, .75, 1)), ('baixo', (0, -4, 2), 40, 3, (1, .7, .45))]:
        d = bpy.data.lights.new(nome, 'AREA'); d.energy = forca; d.size = tam; d.color = cor
        o = bpy.data.objects.new(nome, d); c.collection.objects.link(o); o.location = pos; mirar(o, (0, 0, 0))
    camera((0, 0, 10), (0, 0, 0), 2.3)
def mirar(o, alvo):
    from mathutils import Vector
    o.rotation_euler = (Vector(alvo) - Vector(o.location)).to_track_quat('-Z', 'Y').to_euler()
def camera(pos, alvo, escala=None, lente=50):
    c = bpy.context.scene; d = bpy.data.cameras.new('cam'); o = bpy.data.objects.new('cam', d); c.collection.objects.link(o); o.location = pos
    if escala: d.type = 'ORTHO'; d.ortho_scale = escala
    else: d.lens = lente
    mirar(o, alvo); c.camera = o; return o
def render(nome):
    bpy.context.scene.render.filepath = os.path.abspath(os.path.join(SAIDA, nome + '.png')); bpy.ops.render.render(write_still=True); print('ok', nome, flush=True)

# ---------- materiais ----------
def mat(nome, cor, metal=0., rug=.4, relevo=.0, escala=14, sujeira=0., emissao=None, vidro=False, cor2=None, manchas=5.):
    m = bpy.data.materials.new(nome); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; p = n['Principled BSDF']
    p.inputs['Metallic'].default_value = metal; p.inputs['Roughness'].default_value = rug; p.inputs['Base Color'].default_value = (*cor, 1)
    if sujeira or cor2:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = manchas; t.inputs['Detail'].default_value = 8; r = n.new('ShaderNodeValToRGB')
        r.color_ramp.elements[0].position = .38; r.color_ramp.elements[1].position = .62
        r.color_ramp.elements[0].color = (*(cor2 or [v * (1 - sujeira) for v in cor]), 1); r.color_ramp.elements[1].color = (*cor, 1)
        l.new(t.outputs[0], r.inputs['Fac']); l.new(r.outputs['Color'], p.inputs['Base Color'])
        k = n.new('ShaderNodeMapRange'); k.inputs['To Min'].default_value = min(1, rug + .22); k.inputs['To Max'].default_value = rug; l.new(t.outputs[0], k.inputs['Value']); l.new(k.outputs[0], p.inputs['Roughness'])
    if relevo:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = escala; t.inputs['Detail'].default_value = 6; b = n.new('ShaderNodeBump'); b.inputs['Strength'].default_value = relevo; b.inputs['Distance'].default_value = .02
        l.new(t.outputs[0], b.inputs['Height']); l.new(b.outputs['Normal'], p.inputs['Normal'])
    if emissao: p.inputs['Emission Color'].default_value = (*cor, 1); p.inputs['Emission Strength'].default_value = emissao
    if vidro: p.inputs['Transmission Weight'].default_value = 1; p.inputs['IOR'].default_value = 1.2
    return m
def madeira(nome='madeira', a=(.12, .052, .024), b=(.035, .015, .008), eixo='X'):
    m = bpy.data.materials.new(nome); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; p = n['Principled BSDF']; p.inputs['Roughness'].default_value = .58
    c = n.new('ShaderNodeTexCoord'); s = n.new('ShaderNodeMapping'); s.inputs['Scale'].default_value = (1.2, 14, 14) if eixo == 'X' else (14, 14, 1.2)
    t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 3.4; t.inputs['Detail'].default_value = 9; r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .68
    r.color_ramp.elements[0].color = (*b, 1); r.color_ramp.elements[1].color = (*a, 1); bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .6; bp.inputs['Distance'].default_value = .02
    l.new(c.outputs['Object'], s.inputs['Vector']); l.new(s.outputs[0], t.inputs['Vector']); l.new(t.outputs[0], r.inputs['Fac']); l.new(r.outputs['Color'], p.inputs['Base Color']); l.new(t.outputs[0], bp.inputs['Height']); l.new(bp.outputs['Normal'], p.inputs['Normal'])
    return m
OURO = lambda: mat('ouro', (.78, .47, .13), 1, .3, .22, 16, cor2=(.3, .145, .035), manchas=7)
PRATA = lambda: mat('prata', (.72, .73, .75), 1, .3, .2, 16, cor2=(.2, .2, .21), manchas=7)
FERRO = lambda: mat('ferro', (.27, .26, .25), 1, .42, .5, 11, cor2=(.1, .07, .055), manchas=5)
BRONZE = lambda: mat('bronze', (.42, .22, .095), 1, .38, .35, 13, cor2=(.13, .07, .035), manchas=6)
NEUTRO = lambda: mat('neutro', (.8, .8, .8), .0, .42, .16, 26)
METALN = lambda: mat('metaln', (.75, .75, .75), 1, .3, .22, 16, cor2=(.33, .33, .33), manchas=7)
def esmalte(cor): return mat('esmalte', cor, .15, .3, .25, 9, sujeira=.55)

# ---------- geometria ----------
def link(o, m=None):
    bpy.context.scene.collection.objects.link(o)
    if m: o.data.materials.append(m)
    return o
def forma(pts, m, z=0., alt=.05, chanfro=.03, furos=(), res=3, suave=False):
    """Chapa a partir de contornos 2D, com espessura e chanfro."""
    c = bpy.data.curves.new('f', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = alt / 2; c.bevel_depth = chanfro; c.bevel_resolution = res; c.offset = -chanfro
    for ps in [pts, *furos]:
        s = c.splines.new('NURBS' if suave else 'POLY'); s.points.add(len(ps) - 1); s.use_cyclic_u = True
        if suave: s.order_u = 3
        for i, (x, y) in enumerate(ps): s.points[i].co = (x, y, 0, 1)
    o = bpy.data.objects.new('f', c); o.location.z = z; return link(o, m)
def traco(ps, larguras, m, z=0., achata=.6):
    """Haste orgânica de largura variável (galhada, raiz, garra)."""
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = 4; c.use_fill_caps = True
    s = c.splines.new('NURBS'); s.points.add(len(ps) - 1); s.order_u = 3; s.use_endpoint_u = True; s.resolution_u = 10
    for i, (p, w) in enumerate(zip(ps, larguras)): s.points[i].co = (*p[:2], p[2] if len(p) > 2 else 0, 1); s.points[i].radius = w
    o = bpy.data.objects.new('t', c); o.location.z = z; o.scale.z = achata; return link(o, m)
def malha(v, f, m, suave=True):
    d = bpy.data.meshes.new('m'); d.from_pydata(v, [], f); d.update()
    if suave: d.polygons.foreach_set('use_smooth', [True] * len(d.polygons))
    return link(bpy.data.objects.new('m', d), m)
def prim(tipo, m, chanfro=0., suave=True, **k):
    getattr(bpy.ops.mesh, 'primitive_' + tipo + '_add')(**k); o = bpy.context.object; o.data.materials.append(m)
    if chanfro: b = o.modifiers.new('b', 'BEVEL'); b.width = chanfro; b.segments = 3; b.limit_method = 'ANGLE'
    if suave: o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); 
    if chanfro and suave:
        e = o.modifiers.new('n', 'WEIGHTED_NORMAL')
    return o
def caixa(m, loc, dim, ch=.02, rot=(0, 0, 0)):
    o = prim('cube', m, 0, False, size=1, location=loc, rotation=rot); o.scale = dim; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new('b', 'BEVEL'); b.width = ch; b.segments = 3; return o
def bola(m, loc, r): return prim('uv_sphere', m, radius=r, location=loc, segments=32, ring_count=16)
def anel(m, r, fio, z=0., achata=1.): 
    o = prim('torus', m, major_radius=r, minor_radius=fio, major_segments=128, minor_segments=20, location=(0, 0, z)); o.scale.z = achata; return o
def girar(ps, a, c=(0, 0)): return [(c[0] + (x - c[0]) * cos(a) - (y - c[1]) * sin(a), c[1] + (x - c[0]) * sin(a) + (y - c[1]) * cos(a)) for x, y in ps]
def mover(ps, dx, dy, k=1.): return [(x * k + dx, y * k + dy) for x, y in ps]
def folha(x, y, comp, larg, ang, n=9, ponta=1.35):
    """Folha ou pena: base em (x, y), aponta para `ang`."""
    e = [(comp * i / n, larg * sin(pi * (i / n) ** (1 / ponta))) for i in range(n + 1)]
    return mover(girar(e + [(a, -b) for a, b in e[-2:0:-1]], ang), x, y)
def bez(*segs, n=10):
    """Contorno por curvas cúbicas: [(p0, c1, c2, p1), ...]."""
    r = []
    for a, b, c, d in segs:
        for i in range(n):
            t = i / n; u = 1 - t; r.append(tuple(u**3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t**3 * d[k] for k in (0, 1)))
    return r
def espelho(ps): return [(-x, y) for x, y in ps][::-1]

# ---------- símbolos heráldicos ----------
def s_espada(m, esc=1., ang=0., cx=0., cy=0.):
    antes = set(bpy.data.objects)
    v = [(-.105, .62, 0), (0, .62, .075), (.105, .62, 0), (-.085, -.62, 0), (0, -.72, .07), (.085, -.62, 0), (0, -.95, 0), (0, .62, -.05), (0, -.72, -.05)]
    lam = malha([(x, -y + .02, z) for x, y, z in v], [(0, 3, 4, 1), (1, 4, 5, 2), (3, 6, 4), (4, 6, 5), (0, 1, 2, 7), (3, 0, 7, 8), (2, 5, 8, 7), (6, 3, 8), (5, 6, 8)], m, False)
    forma(bez(((-.4, -.56), (-.2, -.5), (.2, -.5), (.4, -.56)), ((.4, -.56), (.44, -.62), (.42, -.7), (.36, -.68)), ((.36, -.68), (.2, -.63), (-.2, -.63), (-.36, -.68)), ((-.36, -.68), (-.42, -.7), (-.44, -.62), (-.4, -.56))), m, .03, .07, .035)
    traco([(0, -.62, 0), (0, -.72, 0), (0, -.86, 0)], [.05, .062, .05], m, .04, 1)
    for k in range(4): 
        o = prim('torus', m, major_radius=.055, minor_radius=.013, location=(0, -.67 - k * .05, .04), rotation=(pi / 2, 0, 0))
    bola(m, (0, -.92, .04), .085)
    grupo(antes, esc, ang, cx, cy)
def grupo(antes, esc=1., ang=0., cx=0., cy=0., z=0., rot=None):
    pai = bpy.data.objects.new('g', None); bpy.context.scene.collection.objects.link(pai)
    for o in set(bpy.data.objects) - antes - {pai}:
        if o.parent is None: o.parent = pai
    pai.scale = (esc,) * 3; pai.rotation_euler = rot or (0, 0, ang); pai.location = (cx, cy, z); return pai
def s_torre(m):
    # Alvenaria: cada pedra é um bloco chanfrado.
    random.seed(4); y = -.78
    larg = lambda y: .46 if y < .3 else .56
    while y < .56:
        h = .125; w = larg(y); x = -w; par = round((y + .78) / .13) % 2
        while x < w - .01:
            vao = .2 if y < -.32 else .1 if -.06 < y < .22 else 0
            if vao and -vao - .03 < x < vao: x = vao
            c = min(w - x, (.14 if par and x == -w else .235) + random.uniform(-.015, .015))
            if vao and x < -vao < x + c + .07: c = -vao - x
            if w - x - c < .07: c = w - x
            caixa(m, (x + c / 2, y + h / 2, 0), (c - .012, h - .012, .16 + random.uniform(-.012, .02)), .018)
            x += c
        y += .13
    forma([(-.45, -.78), (.45, -.78), (.45, .3), (.55, .3), (.55, .58), (-.55, .58), (-.55, .3), (-.45, .3)], m, -.09, .06, .01, [[(-.19, -.76), (.19, -.76), (.19, -.42), (.1, -.3), (-.1, -.3), (-.19, -.42)], [(-.1, -.05), (.1, -.05), (.1, .2), (-.1, .2)]])
    caixa(m, (0, .3, .05), (1.2, .07, .2), .02)
    for i in range(4): caixa(m, (-.48 + i * .32, .7, .02), (.2, .24, .2), .025)
    f = mat('vao', (.02, .015, .01), 0, .9); caixa(f, (0, -.2, -.07), (.9, 1.1, .04), .0)
    # Aro da porta e da seteira
    a = [(-.2, -.78)] + [(.2 * cos(pi - pi * i / 14), -.42 + .2 * sin(pi - pi * i / 14)) for i in range(15)] + [(.2, -.78)]
    traco([(x, y, 0) for x, y in a], [.032] * len(a), m, .1, 1); traco([(0, -.03, 0), (0, .1, 0), (0, .24, 0)], [.03, .045, .03], f, -.02, .5)
    caixa(m, (0, -.82, .03), (1.08, .09, .22), .02)
def s_coroa(m, esc=1., cx=0., cy=0., gema=(.35, .015, .02)):
    antes = set(bpy.data.objects); n = 60
    # Aro curvo: banda em perspectiva leve
    def faixa(y0, y1, r, z=0.): 
        c = [(-r + 2 * r * i / n, 0) for i in range(n + 1)]; k = lambda x: -.09 * (1 - (x / r) ** 2)
        return [(x, y0 + k(x)) for x, _ in c] + [(x, y1 + k(x)) for x, _ in c[::-1]]
    forma(faixa(-.52, -.3, .74), m, 0, .1, .03); forma(faixa(-.55, -.49, .77), m, .05, .1, .025); forma(faixa(-.33, -.27, .77), m, .05, .1, .025)
    for i, (x, alt) in enumerate([(-.66, .28), (-.35, .42), (0, .58), (.35, .42), (.66, .28)]):
        b = -.33 - .09 * (1 - (x / .74) ** 2); w = .15
        forma(bez(((x - w, b), (x - .04, b + .2), (x - .09, alt - .2), (x, alt)), ((x, alt), (x + .09, alt - .2), (x + .04, b + .2), (x + w, b))), m, .0, .08, .03)
        bola(m, (x, alt + .05, .03), .07 if i != 2 else .085); 
    for i in range(4):
        a, bb = [(-.66, .28), (-.35, .42), (0, .58), (.35, .42), (.66, .28)][i:i + 2]
        xm = (a[0] + bb[0]) / 2; bola(m, (xm, -.2, .05), .045)
    g = mat('gema', gema, .1, .08)
    for x in (-.5, -.25, 0, .25, .5):
        y = -.41 - .09 * (1 - (x / .74) ** 2); o = bola(g if abs(x) < .3 and x != 0 or x == 0 else m, (x, y, .09), .062); o.scale = (1.15, .9, .6)
    grupo(antes, esc, 0, cx, cy)
def s_arvore(m):
    random.seed(9)
    traco([(0, -.6, 0), (.03, -.3, .02), (-.02, .0, .03), (0, .3, 0)], [.13, .1, .085, .04], m, 0)
    for s in (-1, 1):
        for (a, b, c, w) in [((.02, -.55), (.18, -.72), (.42, -.8), .06), ((0, -.6), (.08, -.8), (.2, -.92), .05), ((.0, -.1), (.2, .05), (.45, .1), .05), ((0, .05), (.15, .3), (.35, .5), .045)]:
            traco([(s * a[0], a[1], 0), (s * b[0], b[1], .03), (s * c[0], c[1], 0)], [w, w * .7, .012], m, .0)
    # Copa: folhas de carvalho em anéis, das de fora para as de dentro
    for r, n, k in [(.62, 19, .27), (.44, 14, .27), (.25, 9, .26), (.05, 5, .24)]:
        for i in range(n):
            a = 2 * pi * i / n + r * 7; x, y = r * cos(a) * 1.02, .34 + r * sin(a) * .84
            if y < -.06 and abs(x) < .3: continue
            forma(folha(x - .06 * cos(a), y - .06 * sin(a), k, .075, a + random.uniform(-.35, .35)), m, .06 + (.62 - r) * .22, .02, .022)
    for a in (.4, 1.35, 2.2, 2.9, 5.9, 3.6): bola(m, (.4 * cos(a), .36 + .32 * sin(a), .22), .05)
def s_aguia(m):
    for s in (-1, 1):
        # Rêmiges longas, depois coberteiras menores por cima
        for i in range(8):
            a = radians(-78 + i * 21); x, y = .16 + i * .034, .17 + i * .05; c = .56 + .1 * sin(i / 7 * pi) + (.06 if i > 4 else 0)
            forma([(s * u, v) for u, v in folha(x, y, c, .066, a, ponta=1.7)][::s], m, .02 + i * .008, .03, .02)
        for i in range(7):
            a = radians(-62 + i * 20); x, y = .13 + i * .035, .2 + i * .055
            forma([(s * u, v) for u, v in folha(x, y, .3, .055, a, ponta=1.5)][::s], m, .1 + i * .006, .02, .018)
        traco([(s * .1, .3, 0), (s * .3, .46, .02), (s * .42, .7, 0), (s * .35, .84, 0)], [.08, .075, .055, .015], m, .14)
        traco([(s * .1, -.3, 0), (s * .22, -.42, .03), (s * .3, -.55, 0)], [.085, .06, .035], m, .08)
        for d in (-.5, 0, .5): traco([(s * .3, -.54, 0), (s * (.33 + d * .12), -.63, .04), (s * (.34 + d * .2), -.7, 0)], [.028, .026, .006], m, .1, 1)
    for i in range(5):
        a = radians(-90 + (i - 2) * 17); forma(folha(.03 * (i - 2), -.34, .56 - abs(i - 2) * .05, .07, a, ponta=1.9), m, .04 - abs(i - 2) * .012, .03, .02)
    forma(bez(((0, .52), (.2, .45), (.22, -.1), (0, -.46)), ((0, -.46), (-.22, -.1), (-.2, .45), (0, .52))), m, .1, .06, .055)
    for r in range(5):
        for k in range(-2 + r % 2, 3 - 0):
            x = k * .085 - (r % 2) * .042; y = .3 - r * .12
            if abs(x) < .15 - r * .018: forma(folha(x, y, .13, .04, -pi / 2), m, .19 - r * .004, .01, .012)
    # Cabeça de perfil
    forma(bez(((-.07, .44), (-.13, .62), (-.12, .8), (.02, .82)), ((.02, .82), (.1, .82), (.14, .77), (.15, .74)), ((.15, .74), (.24, .74), (.29, .68), (.275, .58)), ((.275, .58), (.23, .65), (.16, .65), (.12, .64)), ((.12, .64), (.1, .56), (.12, .5), (.09, .44))), m, .14, .06, .035)
    bola(mat('olho', (.03, .02, .01), 0, .3), (.06, .725, .21), .024)
    for i in range(3): forma(folha(-.07 + i * .02, .77 - i * .09, .14, .03, radians(200 + i * 12)), m, .16, .02, .012)
def s_cervo(m):
    esc = mat('olho', (.03, .02, .01), 0, .35)
    for s in (-1, 1):
        traco([(s * .1, .02, 0), (s * .22, .2, .02), (s * .46, .34, .03), (s * .6, .6, .02), (s * .52, .9, 0)], [.05, .052, .046, .034, .008], m, .04)
        for a, b, c in [((.2, .17), (.17, .33), (.22, .48)), ((.36, .28), (.34, .48), (.38, .68)), ((.52, .42), (.66, .5), (.8, .66)), ((.6, .62), (.7, .72), (.76, .88))]:
            traco([(s * a[0], a[1], 0), (s * b[0], b[1], .02), (s * c[0], c[1], 0)], [.036, .03, .007], m, .05)
        forma([(s * u, v) for u, v in folha(.14, -.05, .4, .085, radians(8), ponta=1.1)][::s], m, .02, .04, .03)
        forma([(s * u, v) for u, v in folha(.2, -.045, .27, .04, radians(8), ponta=1.1)][::s], esc, .075, .01, .005)
        bola(esc, (s * .125, -.2, .15), .032); traco([(s * .05, -.14, 0), (s * .13, -.145, .02), (s * .2, -.21, 0)], [.012, .024, .01], m, .16)
    forma(bez(((0, .1), (.14, .1), (.23, -.02), (.2, -.18)), ((.2, -.18), (.17, -.38), (.13, -.5), (.12, -.62)), ((.12, -.62), (.13, -.74), (.06, -.8), (0, -.8)), ((0, -.8), (-.06, -.8), (-.13, -.74), (-.12, -.62)), ((-.12, -.62), (-.13, -.5), (-.17, -.38), (-.2, -.18)), ((-.2, -.18), (-.23, -.02), (-.14, .1), (0, .1))), m, .05, .09, .055)
    forma(bez(((0, .06), (.06, -.1), (.045, -.4), (.05, -.6)), ((.05, -.6), (.02, -.64), (-.02, -.64), (-.05, -.6)), ((-.05, -.6), (-.045, -.4), (-.06, -.1), (0, .06))), m, .13, .05, .035)
    forma(bez(((-.075, -.62), (-.04, -.59), (.04, -.59), (.075, -.62)), ((.075, -.62), (.06, -.7), (.02, -.72), (0, -.72)), ((0, -.72), (-.02, -.72), (-.06, -.7), (-.075, -.62))), esc, .16, .02, .015)
def s_lis(m, esc=1., cx=0., cy=0.):
    antes = set(bpy.data.objects)
    forma(bez(((0, .92), (.1, .66), (.28, .5), (.24, .18)), ((.24, .18), (.21, .0), (.1, -.1), (.09, -.2)), ((.09, -.2), (.03, -.2), (-.03, -.2), (-.09, -.2)), ((-.09, -.2), (-.1, -.1), (-.21, 0), (-.24, .18)), ((-.24, .18), (-.28, .5), (-.1, .66), (0, .92))), m, .05, .07, .05)
    for s in (-1, 1):
        p = bez(((.12, -.2), (.16, .1), (.3, .46), (.56, .46)), ((.56, .46), (.8, .46), (.88, .16), (.68, .02)), ((.68, .02), (.72, .16), (.66, .24), (.56, .22)), ((.56, .22), (.4, .2), (.34, -.02), (.28, -.2)))
        forma([(s * u, v) for u, v in p][::s], m, .02, .07, .045)
        p = bez(((.1, -.3), (.16, -.46), (.24, -.6), (.42, -.58)), ((.42, -.58), (.38, -.68), (.2, -.74), (.1, -.62)), ((.1, -.62), (.06, -.5), (.05, -.4), (.04, -.3)))
        forma([(s * u, v) for u, v in p][::s], m, .02, .06, .03)
    forma(bez(((-.06, -.28), (-.08, -.5), (-.1, -.7), (0, -.92)), ((0, -.92), (.1, -.7), (.08, -.5), (.06, -.28))), m, .05, .06, .035)
    caixa(m, (0, -.25, .06), (.66, .12, .16), .035); grupo(antes, esc, 0, cx, cy)
def s_sol(m):
    for i in range(16):
        a = 2 * pi * i / 16; c = .5 if i % 2 else .62
        if i % 2: p = [(u, v + .03 * sin(u * 16)) for u, v in folha(0, 0, c, .075, 0, 14, 1)]
        else: p = [(0, -.11), (c, 0), (0, .11)]
        forma(mover(girar(p, a), .36 * cos(a), .36 * sin(a)), m, .03 if i % 2 else .06, .04, .03)
    o = bola(m, (0, 0, .02), .36); o.scale.z = .5; anel(m, .38, .035, .08)
def s_ramo(m, x0, y0, a0, passos, comp, s=1, k=.16, gira=.13):
    """Ramo de louro com folhas aos pares."""
    x, y, a = x0, y0, a0; ps = [(x, y, 0)]
    for i in range(passos):
        x += comp * cos(a); y += comp * sin(a); a += gira * s; ps.append((x, y, 0))
        for d in (-1, 1): forma(folha(x, y, k * (1 - .25 * i / passos), k * .27, a + d * .62), m, .03 + (d > 0) * .02, .015, .016)
    forma(folha(x, y, k, k * .27, a), m, .05, .015, .016); traco(ps, [.022] * len(ps), m, .02)

# ---------- escudos ----------
def contorno(tipo):
    p = contorno_bruto(tipo); r = []
    for q in p:
        if not r or math.hypot(q[0] - r[-1][0], q[1] - r[-1][1]) > 1e-4: r.append(q)
    return r[:-1] if math.hypot(r[0][0] - r[-1][0], r[0][1] - r[-1][1]) < 1e-4 else r
def contorno_bruto(tipo):
    if tipo == 'gotico': p = bez(((0, .92), (.3, .84), (.6, .84), (.8, .9)), ((.8, .9), (.84, .2), (.72, -.5), (0, -.98)))
    elif tipo == 'iberico': p = [(0, .88), (.76, .88)] + bez(((.76, .88), (.76, .4), (.76, 0), (.76, -.2)), ((.76, -.2), (.76, -.68), (.42, -.92), (0, -.92)))
    elif tipo == 'torneio': p = bez(((0, .8), (.2, .92), (.44, .96), (.62, .84)), ((.62, .84), (.7, .78), (.8, .78), (.86, .82)), ((.86, .82), (.74, .4), (.86, .1), (.76, -.26)), ((.76, -.26), (.66, -.62), (.3, -.74), (0, -.96)))
    else: p = [(.86 * sin(pi * i / 40), .9 * cos(pi * i / 40)) for i in range(40)]
    return p + [(0, p[0][1] * 0 + (-.98 if tipo == 'gotico' else -.92 if tipo == 'iberico' else -.96 if tipo == 'torneio' else -.9))] + espelho(p)[:-1]
def encolher(p, k):
    """Contorno interno paralelo, sem dobrar nos cantos (shapely); k > 0 encolhe no sentido anti-horário."""
    from shapely.geometry import Polygon
    g = Polygon(p).buffer(0).buffer(-abs(k), join_style=2, mitre_limit=1.6)
    if g.geom_type != 'Polygon': g = max(g.geoms, key=lambda x: x.area)
    r = list(g.exterior.coords)[:-1]
    return r if (area(r) > 0) == (area(p) > 0) else r[::-1]
def area(p): return sum(p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1] for i in range(len(p))) / 2
def escudo_campo(tipo):
    p = contorno(tipo); q = encolher(p, .06 if area(p) > 0 else -.06); m = NEUTRO()
    # Superfície abaulada: malha em anéis concêntricos.
    n = len(q); v = []; f = []; K = 14
    for k in range(K + 1):
        t = k / K
        for x, y in q: v.append((x * (1 - t), y * (1 - t), .2 * (1 - (1 - t) ** 2.2)))
    for k in range(K):
        for i in range(n): a, b = k * n + i, k * n + (i + 1) % n; f.append((a, b, b + n, a + n))
    malha(v, f, m)
def escudo_aro(tipo):
    p = contorno(tipo); d = 1 if area(p) > 0 else -1; m = METALN()
    forma(p, m, .06, .1, .035, [encolher(p, .11 * d)]); q = encolher(p, .055 * d); L = 0; alvo = .19
    for i in range(len(q)):
        a, b = q[i - 1], q[i]; s = math.hypot(b[0] - a[0], b[1] - a[1]); L += s
        if L >= alvo: bola(m, (*b, .15), .026); L = 0

# ---------- medalhões ----------
def medalhao(aro, cor, raio=.9):
    m = aro(); prim('cylinder', esmalte(cor), .01, radius=raio * .86, depth=.08, location=(0, 0, -.08), vertices=128)
    anel(m, raio * .94, .075, 0, .9); anel(m, raio * .81, .028, .0); 
    for i in range(24): a = 2 * pi * i / 24; bola(m, (raio * .94 * cos(a), raio * .94 * sin(a), .07), .022)
    return m
def pontas(m, n, raio=.96, comp=.16, larg=.09, fase=0):
    raio = .9; comp += .05
    for i in range(n):
        a = 2 * pi * i / n + fase; forma(mover(girar([(0, -larg), (comp, 0), (0, larg)], a), raio * cos(a), raio * sin(a)), m, -.02, .08, .03)

# ---------- símbolos dos estilos ----------
def e_conquistador():
    m = medalhao(OURO, (.2, .012, .012)); pontas(m, 8, .98, .1, .08, pi / 8); a = PRATA()
    s_espada(a, .74, radians(40), .0, .0); s_espada(a, .74, radians(-40), 0, 0)
    s_coroa(m, .34, 0, .34)
def e_guardiao():
    m = medalhao(PRATA, (.012, .045, .16)); pontas(m, 4, .97, .14, .13, 0); antes = set(bpy.data.objects); f = FERRO(); p = contorno('gotico')
    forma(p, f, .02, .1, .05); forma(p, OURO(), .07, .06, .03, [encolher(p, .13 if area(p) > 0 else -.13)]); grupo(antes, .62)
    antes = set(bpy.data.objects); s_torre(PRATA()); grupo(antes, .3, 0, 0, .02, .1)
def e_mercador():
    m = medalhao(OURO, (.012, .1, .045)); 
    traco([(0, -.5, 0), (0, 0, 0), (0, .5, 0)], [.045, .035, .04], m, .08, 1); bola(m, (0, .56, .08), .06); traco([(-.5, .36, 0), (-.2, .45, 0), (0, .42, 0), (.2, .45, 0), (.5, .36, 0)], [.02, .035, .04, .035, .02], m, .09, 1)
    forma(mover([(-.24, -.05), (.24, -.05), (.16, .06), (-.16, .06)], 0, -.52), m, .05, .1, .03)
    for s in (-1, 1):
        for d in (-1, 1): traco([(s * .5, .35, 0), (s * .5 + d * .2, -.04, 0)], [.011, .011], m, .08, 1)
        forma([(s * .5 + .24 * cos(pi + pi * i / 16), -.04 + .15 * sin(pi + pi * i / 16)) for i in range(17)], m, .08, .07, .03)
        for k in range(3): 
            o = prim('cylinder', m, .008, radius=.085, depth=.035, location=(s * .5 + (k - 1) * .11, .0 + (k == 1) * .05, .06), rotation=(1.15, 0, (k - 1) * .2), vertices=32)
def e_diplomata():
    m = medalhao(PRATA, (.09, .025, .14)); pontas(m, 6, .97, .1, .09, pi / 6); g = OURO()
    for s, z in ((-1, .05), (1, .08)): 
        o = anel(g if s < 0 else PRATA(), .24, .05, z); o.location.x = s * .15; o.location.y = .1; o.rotation_euler = (radians(8) * s, radians(14) * s, 0)
    for s in (-1, 1): s_ramo(g, s * .06, -.6, pi / 2 - s * 1.02, 8, .125, s, .17, .2)
def e_estrategista():
    m = medalhao(BRONZE, (.04, .045, .055)); pontas(m, 8, .97, .08, .07, 0); f = PRATA()
    # Cavalo de xadrez
    forma([(-.36, -.62), (.36, -.62), (.36, -.52), (.28, -.44), (-.28, -.44), (-.36, -.52)], f, .04, .12, .035)
    p = bez(((.25, -.42), (.27, -.1), (.36, .1), (.3, .3)), ((.3, .3), (.24, .5), (.08, .58), (-.04, .6)), ((-.04, .6), (-.05, .66), (-.04, .7), (-.02, .76)), ((-.02, .76), (-.12, .72), (-.16, .66), (-.17, .57)), ((-.17, .57), (-.28, .5), (-.32, .38), (-.36, .24)), ((-.36, .24), (-.4, .16), (-.46, .1), (-.43, .02)), ((-.43, .02), (-.4, -.08), (-.31, -.08), (-.26, -.01)), ((-.26, -.01), (-.2, .05), (-.12, .04), (-.04, .08)), ((-.04, .08), (-.02, -.08), (-.22, -.18), (-.25, -.42)))
    forma(p, f, .07, .12, .06); bola(mat('olho', (.02, .015, .01), 0, .3), (-.17, .36, .17), .028)
    for i in range(6): a = radians(62 - i * 17); forma(folha(.09 + .06 * sin(i), .5 - i * .13, .2, .05, a - .3 - i * .05), f, .13 + i * .004, .02, .015)
    forma([(-.3, -.46), (.3, -.46), (.3, -.4), (-.3, -.4)], f, .1, .08, .025)
def e_explorador():
    m = medalhao(OURO, (.01, .085, .1)); anel(m, .56, .02, .02)
    for i in range(16): a = 2 * pi * i / 16; caixa(m, (.64 * cos(a), .64 * sin(a), .0), (.07 if i % 2 else .1, .022, .04), .008, (0, 0, a))
    b = PRATA()
    for k, (c, w, z) in enumerate([(.42, .11, .04), (.66, .12, .1)]):
        for i in range(4):
            a = pi / 2 * i + (pi / 4 if k == 0 else 0)
            for s in (-1, 1):
                q = girar([(0, 0), (w, s * w), (c, 0)], a); ordem = q if s > 0 else q
                v = [(*q[0], z + .09), (*q[1], z - .02), (*q[2], z)]; malha(v, [(0, 1, 2) if s < 0 else (0, 2, 1)], m if (s > 0) else b, False)
    o = bola(m, (0, 0, .19), .07); o.scale.z = .6
def e_construtor():
    m = medalhao(BRONZE, (.12, .05, .012)); pontas(m, 6, .97, .1, .12, 0); a = set(bpy.data.objects); f = FERRO(); w = madeira()
    traco([(0, -.66, 0), (0, 0, 0), (0, .5, 0)], [.06, .05, .055], w, .04, 1); caixa(f, (0, .48, .05), (.62, .27, .24), .05); caixa(f, (.33, .48, .05), (.1, .33, .28), .04); caixa(OURO(), (0, .3, .05), (.16, .06, .16), .02); grupo(a, .8, radians(38), .02, .02, .06)
    a = set(bpy.data.objects); g = OURO()
    # Esquadro e compasso de pedreiro
    for s in (-1, 1): traco([(0, .55, 0), (s * .2, .0, 0), (s * .36, -.5, 0)], [.05, .045, .012], g, 0, .8)
    bola(g, (0, .57, .03), .085); traco([(-.22, -.04, 0), (0, .02, 0), (.22, -.04, 0)], [.022, .03, .022], g, .04, .8); grupo(a, .82, radians(-32), -.02, 0, .0)

# ---------- medalhão GRÁTIS ----------
def gratis():
    o = OURO(); prim('cylinder', mat('fundo', (.05, .032, .012), .1, .45, .3, 9, sujeira=.5), .01, radius=.8, depth=.06, location=(0, 0, -.1), vertices=128)
    anel(o, .9, .105, 0, .9); anel(o, .745, .022, .03)
    for i in range(8): a = pi / 4 * i + pi / 8; forma(mover(girar(folha(-.08, 0, .16, .05, 0), a), .9 * cos(a), .9 * sin(a)), o, .1, .03, .02)
    s_lis(o, .2, 0, .95); 
    for a in (0, pi, -pi / 2): forma(mover(girar([(0, -.1), (.13, 0), (0, .1), (-.06, 0)], a), .97 * cos(a), .97 * sin(a)), o, .08, .06, .03)
    # Ampulheta: tampos, colunas torneadas, bulbos e areia incandescente
    a = set(bpy.data.objects); g = OURO()
    for y in (-.6, .6): caixa(g, (0, y, 0), (.86, .13, .42), .045); caixa(g, (0, y * .86, 0), (.7, .07, .34), .025)
    for x in (-.34, .34): traco([(x, -.5, 0), (x, -.28, 0), (x, 0, 0), (x, .28, 0), (x, .5, 0)], [.03, .055, .028, .055, .03], g, .06, 1); bola(g, (x, 0, .06), .045)
    def bulbo(y0, y1, r0, r1, m, corte=None):
        n, k = 32, 14; v = []; f = []
        for j in range(k + 1):
            t = j / k; y = y0 + (y1 - y0) * t; r = r0 + (r1 - r0) * sin(min(1, t * 1.25) * pi / 2) ** 1.2 if t < .8 else r1 * math.sqrt(max(.0, 1 - ((t - .8) / .2) ** 2 * .55))
            for i in range(n): b = 2 * pi * i / n; v.append((r * cos(b), y, r * sin(b)))
        for j in range(k):
            for i in range(n): p, q = j * n + i, j * n + (i + 1) % n; f.append((p, q, q + n, p + n))
        return malha(v, f, m)
    vd = mat('vidro', (.95, .97, 1), 0, .03, vidro=True)
    ar = mat('areia', (1, .4, .05), 0, .5, .3, 40, emissao=.85)
    for s in (-1, 1): bulbo(0, s * .5, .035, .245, vd)
    prim('cone', ar, radius1=.215, radius2=.0, depth=.26, location=(0, -.34, 0), rotation=(-pi / 2, 0, 0), vertices=40)
    prim('cone', ar, radius1=.17, radius2=.015, depth=.24, location=(0, .14, 0), rotation=(pi / 2, 0, 0), vertices=40)
    prim('cylinder', ar, radius=.012, depth=.5, location=(0, -.05, 0), rotation=(pi / 2, 0, 0)); grupo(a, .93, 0, 0, .0, .12)

# ---------- molduras de retrato ----------
def moldura(aro, tipo):
    m = aro(); r = .9
    q = lambda e, c: [(x * (e - c) + c * cos(b + k * pi / 2 - pi / 2 * 0), y * (e - c) + c * sin(b + k * pi / 2)) for k, (x, y) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)]) for b in [i * pi / 16 for i in range(9)]]
    forma(q(r, .16), m, 0, .12, .045, [q(r - .17, .08)]); forma(q(r - .12, .1), m, .05, .08, .025, [q(r - .2, .07)])
    cantos = [(s * (r - .1), t * (r - .1)) for s in (-1, 1) for t in (-1, 1)]
    if tipo == 'simples':
        for x, y in cantos: o = bola(m, (x, y, .08), .06); o.scale.z = .7
        for x, y in [(0, .81), (0, -.81), (.81, 0), (-.81, 0)]: bola(m, (x, y, .08), .035)
    else:
        for x, y in cantos:
            a = math.atan2(y, x)
            for d in (-.75, 0, .75): forma(folha(x - .1 * cos(a), y - .1 * sin(a), .3 if d == 0 else .26, .06, a + d + pi * 0), m, .1 + (d == 0) * .02, .03, .025)
            bola(mat('gema', (.3, .012, .02) if tipo != 'imperial' else (.012, .05, .35), .1, .06) if tipo != 'ouro' else m, (x - .06 * cos(a), y - .06 * sin(a), .15), .055)
    if tipo == 'louros':
        a = set(bpy.data.objects)
        for s in (-1, 1): s_ramo(OURO(), s * .04, -.9, pi / 2 - s * 1.5, 9, .12, s, .13, .15)
        grupo(a, 1, 0, 0, 0, .2)
    if tipo in ('imperial', 'ouro'): a = set(bpy.data.objects); s_coroa(m, .4 if tipo == 'imperial' else .3, 0, .0); grupo(a, 1, 0, 0, .82, .3)

# ---------- ornamentos do brasão ----------
def orn_louros():
    m = METALN()
    for s in (-1, 1): s_ramo(m, s * .05, -.98, pi / 2 - s * 1.3, 12, .165, s, .2, .165)
def orn_coroa(): s_coroa(METALN(), .74, 0, .0)
def orn_espadas(): m = METALN(); s_espada(m, 1.18, radians(43)); s_espada(m, 1.18, radians(-43))
def orn_faixa():
    m = NEUTRO(); f = lambda x: -.05 * cos(x * 2.2)
    forma([(x / 20, .15 + f(x / 20)) for x in range(-15, 16)] + [(x / 20, -.15 + f(x / 20)) for x in range(15, -16, -1)], m, .08, .04, .02)
    for s in (-1, 1): p = [(.55, .02), (.98, .06), (.86, -.1), (.98, -.27), (.55, -.28)]; forma([(s * x, y) for x, y in p][::s], m, .0, .04, .02)

# ---------- estandartes ----------
def pano(tipo):
    m = NEUTRO(); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .85; n, k = 40, 64; v = []; f = []; W = .52
    def fim(u):
        if tipo == 'cauda': return -.95 + .3 * (1 - abs(u))
        if tipo == 'ponta': return -.62 - .33 * (1 - abs(u))
        return -.9
    for j in range(k + 1):
        for i in range(n + 1):
            u = -1 + 2 * i / n; t = j / k; y = .74 + (fim(u) - .74) * t
            v.append((u * W * (1 - .03 * sin(t * pi)), y, .05 * sin(u * 7.5 + 1.2 * t) * (.3 + t) + .025 * sin(u * 15 + 4 * t)))
    for j in range(k):
        for i in range(n): a = j * (n + 1) + i; f.append((a, a + n + 1, a + n + 2, a + 1))
    return malha(v, f, m), fim, W
def estandarte_pano(tipo): pano(tipo)
def estandarte_aro(tipo):
    _, fim, W = pano(tipo); 
    for o in list(bpy.data.objects):
        if o.type == 'MESH': o.is_holdout = True
    m = METALN(); traco([(-.66, .78, 0), (0, .79, 0), (.66, .78, 0)], [.035] * 3, m, .02, 1)
    for s in (-1, 1): bola(m, (s * .7, .78, .02), .065)
    ps = [(-1 + 2 * i / 24) for i in range(25)]
    traco([(u * W, fim(u) + .02, .08) for u in ps], [.022] * 25, m, .03, 1)
    for s in (-1, 1): traco([(s * W * .985, .74, .06), (s * W * .96, 0, .06), (s * W * .985, fim(1) + .02, .08)], [.02] * 3, m, .03, 1)
    for i in range(27): u = -1 + 2 * i / 26; traco([(u * W, fim(u), 0), (u * W * 1.01, fim(u) - .05, .02), (u * W, fim(u) - .085, 0)], [.014, .016, .01], m, .06, 1)

# ---------- seta do tutorial ----------
def seta():
    m = OURO(); forma([(0, -.86), (.5, -.12), (.2, -.2), (.13, .1), (-.13, .1), (-.2, -.2), (-.5, -.12)], m, 0, .16, .07)
    forma(folha(0, .06, .36, .08, pi / 2), m, .06, .06, .04)
    for s in (-1, 1): forma([(s * x, y) for x, y in folha(.05, .08, .34, .07, radians(58))][::s], m, .03, .05, .035)
    caixa(m, (0, .09, .06), (.36, .09, .16), .03); o = bola(mat('gema', (.32, .012, .02), .1, .06), (0, -.24, .14), .1); o.scale = (.8, 1.25, .6)

# ---------- baú da cerimônia ----------
def bau(aberto):
    m = OURO(); w = madeira('w', (.17, .07, .03), (.045, .018, .008)); ve = mat('veludo', (.16, .01, .014), 0, .9, .3, 30)
    L, P, A = 1.5, .96, .62   # largura, profundidade, altura da caixa
    esc = mat('dentro', (.03, .014, .008), 0, .9)
    for i in range(4): caixa(w, (0, -P / 2, .08 + i * A / 4 + .005), (L, .07, A / 4 - .012), .012); caixa(w, (0, P / 2, .08 + i * A / 4), (L, .07, A / 4 - .012), .012)
    for s in (-1, 1):
        for i in range(4): o = caixa(w, (s * L / 2, 0, .08 + i * A / 4 + .005), (.07, P, A / 4 - .012), .012)
        for y in (-P / 2, P / 2): caixa(m, (s * L / 2, y, .28), (.15, .15, A + .1), .025); caixa(m, (s * L / 2, y, -.03), (.2, .2, .09), .03)
        caixa(m, (s * .36, -P / 2 - .04, .3), (.1, .03, A), .012)
        for z in (.06, .3, .54): bola(m, (s * .36, -P / 2 - .06, z), .022)
        for z in (.02, .14, .42, .54): bola(m, (s * L / 2, -P / 2 - .08, z), .02)
    caixa(esc, (0, 0, .02), (L - .08, P - .08, .05), 0)
    for y in (-P / 2, P / 2): caixa(m, (0, y, .585), (L + .04, .1, .06), .015)
    for s in (-1, 1): caixa(m, (s * L / 2, 0, .585), (.1, P + .04, .06), .015)
    # Fecho
    forma([(-.12, .1), (.12, .1), (.12, -.06), (0, -.17), (-.12, -.06)], m, 0, .05, .02).matrix_world = __import__('mathutils').Matrix.Translation((0, -P / 2 - .06, .47)) @ __import__('mathutils').Matrix.Rotation(pi / 2, 4, 'X')
    bola(esc, (0, -P / 2 - .1, .47), .026)
    # Tampa abobadada: gira na dobradiça de trás
    antes = set(bpy.data.objects); n = 11; R = P / 2
    for i in range(n):
        a = pi * (i + .5) / n; caixa(w, (0, R * cos(a), R * .78 * sin(a)), (L, R * pi / n - .012, .06), .01, (math.atan2(.78 * cos(a), -sin(a)) + pi, 0, 0))
    for x in (-L / 2, -.36, .36, L / 2):
        ps = [(x, (R + .035) * cos(pi * i / 24), (R * .78 + .035) * sin(pi * i / 24)) for i in range(25)]; v = []; f = []; k = .075 if abs(x) > .5 else .05
        for (_, y, z) in ps:
            v += [(x - k, y, z), (x + k, y, z), (x + k, y * .9, z * .9), (x - k, y * .9, z * .9)]
        for i in range(24):
            b = i * 4
            for e in range(4): f.append((b + e, b + (e + 1) % 4, b + 4 + (e + 1) % 4, b + 4 + e))
        o = malha(v, f, m, False); b = o.modifiers.new('b', 'BEVEL'); b.width = .01; b.segments = 2
        for i in range(2, 24, 4): _, y, z = ps[i]; bola(m, (x, y * 1.02, z * 1.02), .02)
    for s in (-1, 1):
        o = forma([(R * cos(pi * i / 24), R * .78 * sin(pi * i / 24)) for i in range(25)], w, 0, .04, .01); o.rotation_euler = (pi / 2, 0, pi / 2); o.location = (s * (L / 2 - .02), 0, 0)
    for y in (-R, R): caixa(m, (0, y, .02), (L + .04, .1, .06), .015)
    e = set(bpy.data.objects); s_lis(m, .2); l = [o for o in set(bpy.data.objects) - e if o.type == 'EMPTY'][0]; l.location = (0, -R * .8, R * .56); l.rotation_euler = (radians(52), 0, 0)
    caixa(m, (0, -R - .05, -.02), (.12, .05, .2), .02)
    caixa(ve, (0, 0, .02), (L - .1, P - .1, .02), 0)
    pai = grupo(antes); 
    for o in pai.children: o.location.y -= R; 
    pai.location = (0, R, .61); pai.rotation_euler = (radians(-aberto), 0, 0)
    if aberto > 8:
        random.seed(2); g = mat('moeda', (.95, .6, .16), 1, .22, .1, 20, cor2=(.5, .26, .05)); forro = bola(ve, (0, 0, .34), .5); forro.scale = (1.3, .8, .42)
        for i in range(230):
            x, y = random.uniform(-.64, .64), random.uniform(-.36, .36); h = .5 + .17 * (1 - (x / .72) ** 2) * (1 - (y / .5) ** 2) + random.uniform(-.03, .04)
            prim('cylinder', g, .006, radius=.075, depth=.018, location=(x, y, h), rotation=(random.uniform(-.7, .7), random.uniform(-.6, .6), 0), vertices=24)
        for x, y, c in [(-.32, -.2, (.4, .01, .02)), (.28, -.12, (.01, .22, .08)), (.02, .05, (.01, .05, .4)), (.46, -.24, (.4, .01, .02)), (-.1, -.28, (.01, .05, .4))]:
            o = prim('ico_sphere', mat('gema', c, .1, .05), radius=.075, location=(x, y, .7), subdivisions=1, suave=False)
        d = bpy.data.lights.new('brilho', 'POINT'); d.energy = 26 * min(1, aberto / 60); d.color = (1, .72, .3); d.shadow_soft_size = .25; o = bpy.data.objects.new('b', d); bpy.context.scene.collection.objects.link(o); o.location = (0, .1, 1.05)
def cena_bau(aberto):
    c = bpy.context.scene; bpy.data.objects.remove(c.camera); camera((2.7, -5.6, 3.6), (0, .06, .53), lente=88)
    for o in [o for o in c.collection.objects if o.type == 'LIGHT']: o.location = (o.location.x, -o.location.y * 0 - 3.4 if o.name.startswith('chave') else o.location.y, o.location.z); mirar(o, (0, 0, .4))
    bau(aberto)

# ---------- elmos (rivais de rosto coberto) ----------
def elmo(tipo):
    c = bpy.context.scene; bpy.data.objects.remove(c.camera); camera((1.5, -5.4, -.5), (0, 0, .02), lente=92)
    for o in [o for o in c.collection.objects if o.type == 'LIGHT']:
        if o.name.startswith('chave'): o.location = (-3.4, -3.6, 3.6); o.data.energy = 330
        elif o.name.startswith('contra'): o.location = (3.6, 1.5, 2)
        else: o.location = (0, -4, -2); o.data.energy = 25
        mirar(o, (0, 0, 0))
    f = FERRO(); m = BRONZE() if tipo == 1 else OURO(); esc = mat('vao', (.004, .003, .003), 0, 1)
    perfil = [(.46, -.62), (.47, -.3), (.5, .0), (.47, .3), (.4, .52), (.22, .68), (.0, .73)] if tipo == 1 else [(.48, -.6), (.47, -.3), (.48, 0), (.47, .3), (.45, .46), (.43, .5), (.0, .53)]
    from mathutils import Vector
    def raio(z):
        for (r0, z0), (r1, z1) in zip(perfil, perfil[1:]):
            if z0 <= z <= z1: t = (z - z0) / ((z1 - z0) or 1); return r0 + (r1 - r0) * t
        return perfil[0][0]
    def pt(a, z, d=0.): r = raio(z) + d; q = 1 + .16 * max(0, cos(a)) ** 6; return (r * q * sin(a) * .92, -r * q * cos(a), z)
    n, K = 96, 60; v = [pt(2 * pi * i / n, -.62 + 1.34 * j / K if tipo == 1 else -.6 + 1.13 * j / K) for j in range(K + 1) for i in range(n)]
    o = malha(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(K) for i in range(n)], f)
    def fita(a0, z0, a1, z1, larg, mm, d=.03):
        ps = [pt(a0 + (a1 - a0) * t / 24, z0 + (z1 - z0) * t / 24, d) for t in range(25)]; v = []; fa = []
        for i, p in enumerate(ps):
            p = Vector(p); t = (Vector(ps[min(24, i + 1)]) - Vector(ps[max(0, i - 1)])).normalized(); nn = Vector((p.x, p.y, 0)).normalized(); l = t.cross(nn) * larg; v += [p - l, p + l, p + l - nn * .06, p - l - nn * .06]
        for i in range(24):
            for e in range(4): b = i * 4; fa.append((b + e, b + (e + 1) % 4, b + 4 + (e + 1) % 4, b + 4 + e))
        fa += [(0, 1, 2, 3), (96, 97, 98, 99)]; o = malha(v, fa, mm, False); b = o.modifiers.new('b', 'BEVEL'); b.width = .012; b.segments = 3
    for s in (-1, 1): fita(s * .13, .12, s * 1.05, .15, .034, esc, .012); fita(s * .1, .19, s * 1.15, .225, .026, m, .03); fita(s * .1, .05, s * 1.15, .075, .02, m, .03)
    fita(0, -.58, 0, .5, .05, m, .035); fita(-pi, .33 if tipo == 2 else .36, pi, .33 if tipo == 2 else .36, .035, m, .02); fita(-pi, -.57, pi, -.57, .04, m, .025)
    for s in (-1, 1):
        for i in range(4):
            for j in range(4 - (i > 2)): a = s * (.28 + i * .15); z = -.12 - j * .1 - (i % 2) * .05; x = pt(a, z, .004); o = bola(esc, x, .02); 
        for i in range(9): x = pt(s * (i * .32 + .1), .33 if tipo == 2 else .36, .035); bola(m, x, .017)
    # Gorjal de malha e manto
    a = mat('malha', (.3, .3, .31), 1, .4)
    for j in range(9):
        r = .5 + j * .075; z = -.6 - j * .05
        for i in range(int(46 + j * 6)):
            b = 2 * pi * (i + (j % 2) / 2) / int(46 + j * 6)
            if cos(b) < -.35: continue
            o = prim('torus', a, major_radius=.034, minor_radius=.011, location=(r * sin(b) * 1.06, -r * cos(b) * .8, z), rotation=(radians(62), 0, b), major_segments=14, minor_segments=6)
    tec = mat('manto', (.028, .06, .035) if tipo == 1 else (.02, .032, .1), 0, .92, .5, 34, cor2=(.012, .025, .015) if tipo == 1 else (.008, .012, .04))
    n, K = 90, 26; v = []
    for j in range(K + 1):
        t = j / K
        for i in range(n):
            b = 2 * pi * i / n; r = .66 + t * 1.1; d = 1 + .045 * sin(b * 9 + t * 5) * t + .03 * sin(b * 17); v.append((r * d * sin(b) * 1.15, -r * d * cos(b) * .72, -.78 - t * .95 - .16 * cos(b) * (1 - t) + .05 * sin(b * 6)))
    malha(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(K) for i in range(n)], tec)
    for j in range(2): traco([(.66 * 1.17 * sin(b / 12 * pi * 2) * (1 + .03 * sin(b / 12 * pi * 34)), -.66 * .74 * cos(b / 12 * pi * 2), -.76 - .16 * cos(b / 12 * pi * 2)) for b in range(13)], [.05] * 13, tec, 0, 1) if j == 0 else None
    o = bola(m, (-.42, -.62, -1.0), .13); o.scale = (1, .45, 1)

SIMBOLOS = {'leao': None, 'lobo': None, 'aguia': s_aguia, 'cervo': s_cervo, 'espada': lambda m: s_espada(m, 1, pi), 'torre': s_torre, 'coroa': lambda m: s_coroa(m, 1.05, 0, 0, (.3, .3, .3)), 'arvore': s_arvore, 'lis': s_lis, 'sol': s_sol}
PECAS = {}
for k, f in SIMBOLOS.items():
    if f: PECAS['simbolo_' + k] = lambda f=f: f(METALN())
for t in ['gotico', 'iberico', 'torneio', 'redondo']: PECAS['escudo_' + t + '_campo'] = lambda t=t: escudo_campo(t); PECAS['escudo_' + t + '_aro'] = lambda t=t: escudo_aro(t)
for t in ['reto', 'cauda', 'ponta']: PECAS['estandarte_' + t + '_pano'] = lambda t=t: estandarte_pano(t); PECAS['estandarte_' + t + '_aro'] = lambda t=t: estandarte_aro(t)
for n, f in [('louros', orn_louros), ('coroa', orn_coroa), ('espadas', orn_espadas), ('faixa', orn_faixa)]: PECAS['ornamento_' + n] = f
for n, f in [('conquistador', e_conquistador), ('guardiao', e_guardiao), ('mercador', e_mercador), ('diplomata', e_diplomata), ('estrategista', e_estrategista), ('explorador', e_explorador), ('construtor', e_construtor)]: PECAS['estilo_' + n] = f
for n, a, t in [('ferro', FERRO, 'simples'), ('bronze', BRONZE, 'simples'), ('prata', PRATA, 'cantos'), ('louros', OURO, 'louros'), ('ouro', OURO, 'ouro'), ('imperial', OURO, 'imperial')]: PECAS['moldura_' + n] = lambda a=a, t=t: moldura(a, t)
PECAS['gratis'] = gratis; PECAS['seta'] = seta
for i, a in enumerate([0, 10, 28, 52, 78, 98]): PECAS['bau_' + str(i)] = lambda a=a: cena_bau(a)
PECAS['elmo_1'] = lambda: elmo(1); PECAS['elmo_2'] = lambda: elmo(2)
if __name__ == '__main__':
    for nome, f in PECAS.items():
        if FILTRO and not any(nome.startswith(p) for p in FILTRO.split(',')): continue
        limpar(); f(); render(nome)
