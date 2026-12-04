"""Librería 3D de Modo Enfoque: Nico estilo Pixar, materiales, luces, cámara y render (Blender 5.3, Cycles).

Convención: X = derecha de la pantalla, Z = arriba, la cámara mira hacia +Y (los objetos miran a −Y).
Escala: 1 unidad = 400 px del Nico 2D a s=1, así las poses de la versión 2D se traducen directo.
Ángulos de brazos y piernas como en 2D: 0 = abajo, 90 = derecha de la pantalla, 180 = arriba.
"""
import math, os
import bpy, bmesh
import numpy as np
from mathutils import Vector, Euler

HERE = os.path.dirname(os.path.abspath(__file__))
FONT_PATH = os.path.join(HERE, 'fonts', 'LilitaOne-Regular.ttf')


def hexcol(h, a=1.0):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return (*lin, a)


COL = dict(ink='#15151a', skin='#F4E7D1', hood='#EBA83A', hoodD='#C98527', pants='#3B4252', shoe='#F2F2F2',
           turq='#3FE6C8', red='#F0473E', yellow='#FFD23F', paper='#FBF6EC', gray='#8a90a2')

# ------------------------------------------------------------------ escena

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = 12
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.03
    sc.cycles.use_denoising = True
    sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    sc.cycles.max_bounces = 6
    sc.cycles.diffuse_bounces = 3
    sc.cycles.glossy_bounces = 3
    sc.cycles.transmission_bounces = 6
    sc.cycles.volume_bounces = 1
    sc.cycles.caustics_reflective = False
    sc.cycles.caustics_refractive = False
    sc.cycles.blur_glossy = 1.0
    sc.render.use_persistent_data = True
    sc.render.resolution_x, sc.render.resolution_y = 720, 1280
    sc.render.resolution_percentage = 100
    sc.render.film_transparent = False
    sc.view_settings.view_transform = 'AgX'
    try:
        sc.view_settings.look = 'AgX - Punchy'
    except TypeError:
        sc.view_settings.look = 'Punchy'
    sc.render.image_settings.file_format = 'PNG'
    w = bpy.data.worlds.new('mundo'); sc.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = hexcol('#0b0d16')
    w.node_tree.nodes['Background'].inputs[1].default_value = 0.4
    return sc


def world(col, strength=0.4):
    w = bpy.context.scene.world
    w.node_tree.nodes['Background'].inputs[0].default_value = hexcol(col)
    w.node_tree.nodes['Background'].inputs[1].default_value = strength


_mats = {}


def mat(name, col, rough=0.5, sss=0.0, spec=0.5, coat=0.0, emit=0.0, emit_col=None, metal=0.0, sheen=0.0, alpha=1.0,
        transmission=0.0, ior=1.45, bump=0.0, bump_scale=40.0):
    key = name
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexcol(col) if isinstance(col, str) else col
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Specular IOR Level'].default_value = spec
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss
        b.inputs['Subsurface Radius'].default_value = (1.0, 0.45, 0.3)
        b.inputs['Subsurface Scale'].default_value = 0.05
    if coat:
        b.inputs['Coat Weight'].default_value = coat
        b.inputs['Coat Roughness'].default_value = 0.08
    if sheen:
        b.inputs['Sheen Weight'].default_value = sheen
        b.inputs['Sheen Roughness'].default_value = 0.4
    if emit:
        b.inputs['Emission Color'].default_value = hexcol(emit_col or col)
        b.inputs['Emission Strength'].default_value = emit
    if transmission:
        b.inputs['Transmission Weight'].default_value = transmission
        b.inputs['IOR'].default_value = ior
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha
    if bump:
        tex = nt.nodes.new('ShaderNodeTexNoise'); tex.inputs['Scale'].default_value = bump_scale
        tex.inputs['Detail'].default_value = 6
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = 0.002
        nt.links.new(tex.outputs['Fac'], bp.inputs['Height'])
        nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    _mats[key] = m
    return m


def clear_mat_cache():
    _mats.clear()


def link(o, coll=None):
    (coll or bpy.context.scene.collection).objects.link(o)
    return o


def mesh_obj(name, bm, m=None, smooth=True, parent=None):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    if smooth:
        me.shade_smooth()
    o = bpy.data.objects.new(name, me)
    link(o)
    if m:
        o.data.materials.append(m)
    if parent:
        o.parent = parent
    return o


def empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None)
    link(o)
    o.location = loc
    if parent:
        o.parent = parent
    return o


def sphere(name, r=1.0, loc=(0, 0, 0), scale=(1, 1, 1), m=None, parent=None, seg=48, rings=24):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r)
    o = mesh_obj(name, bm, m, parent=parent)
    o.location = loc; o.scale = scale
    return o


def capsule(name, r, L, m=None, parent=None, seg=32, axis_down=True):
    """cápsula a lo largo de −Z desde el origen (0) hasta −L (como un miembro que cuelga)"""
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=20, radius=r)
    for v in bm.verts:
        if v.co.z < -1e-6:
            v.co.z -= L
    o = mesh_obj(name, bm, m, parent=parent)
    return o


def rounded_box(name, size, bevel=0.05, m=None, loc=(0, 0, 0), parent=None, seg=4):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    o = mesh_obj(name, bm, m, smooth=False, parent=parent)
    o.location = loc
    if bevel > 0:
        md = o.modifiers.new('bev', 'BEVEL'); md.width = bevel; md.segments = seg; md.limit_method = 'NONE'
        o.data.shade_smooth()
        md.harden_normals = False
    return o


def cylinder(name, r, h, m=None, loc=(0, 0, 0), parent=None, seg=48, bevel=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=h)
    o = mesh_obj(name, bm, m, smooth=False, parent=parent)
    o.location = loc
    if bevel:
        md = o.modifiers.new('bev', 'BEVEL'); md.width = bevel; md.segments = 3
        md.limit_method = 'ANGLE'
    me = o.data
    for p in me.polygons:
        p.use_smooth = abs(p.normal.z) < 0.5
    return o


def lathe(name, prof, m=None, seg=64, parent=None, loc=(0, 0, 0)):
    """superficie de revolución alrededor de Z a partir de (r, z)"""
    bm = bmesh.new()
    rings = []
    for k in range(seg):
        a = 2 * math.pi * k / seg
        rings.append([bm.verts.new((r * math.cos(a), r * math.sin(a), z)) for r, z in prof])
    for k in range(seg):
        A, Bv = rings[k], rings[(k + 1) % seg]
        for i in range(len(prof) - 1):
            bm.faces.new((A[i], Bv[i], Bv[i + 1], A[i + 1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = mesh_obj(name, bm, m, parent=parent)
    o.location = loc
    return o


def curve_tube(name, pts, r, m=None, parent=None, res=12, taper=None, cyclic=False):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = r
    cu.bevel_resolution = 6
    cu.use_fill_caps = True
    sp = cu.splines.new('POLY' if res == 0 else 'NURBS')
    sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts):
        p.co = (*q, 1)
    if res:
        sp.order_u = min(4, len(pts)); sp.use_endpoint_u = True; sp.resolution_u = res
    sp.use_cyclic_u = cyclic
    o = bpy.data.objects.new(name, cu)
    link(o)
    if m:
        o.data.materials.append(m)
    if parent:
        o.parent = parent
    return o


def text(name, body, size=0.2, m=None, loc=(0, 0, 0), parent=None, extrude=0.01, align='CENTER', bevel=0.004, rot=(90, 0, 0)):
    cu = bpy.data.curves.new(name, 'FONT')
    cu.font = bpy.data.fonts.load(FONT_PATH, check_existing=True)
    cu.body = body
    cu.size = size
    cu.extrude = extrude
    cu.bevel_depth = bevel
    cu.align_x = align
    cu.align_y = 'CENTER'
    o = bpy.data.objects.new(name, cu)
    link(o)
    o.location = loc
    o.rotation_euler = [math.radians(a) for a in rot]
    if m:
        o.data.materials.append(m)
    if parent:
        o.parent = parent
    return o


def show(o, v):
    """oculta o muestra un objeto y sus hijos (para render)"""
    if o.hide_render == (not v):
        return
    o.hide_render = not v
    o.hide_viewport = not v
    for c in o.children:
        show(c, v)


# ------------------------------------------------------------------ luces y cámara

def area(name, loc, target, energy, col='#ffffff', size=1.0, disk=True):
    d = bpy.data.lights.new(name, 'AREA'); d.energy = energy; d.color = hexcol(col)[:3]
    d.shape = 'DISK' if disk else 'SQUARE'; d.size = size
    o = bpy.data.objects.new(name, d); link(o); o.location = loc
    o.visible_camera = False; o.visible_glossy = False
    aim(o, target)
    return o


def spot(name, loc, target, energy, col='#ffffff', angle=40, blend=0.4, size=0.2):
    d = bpy.data.lights.new(name, 'SPOT'); d.energy = energy; d.color = hexcol(col)[:3]
    d.spot_size = math.radians(angle); d.spot_blend = blend; d.shadow_soft_size = size
    o = bpy.data.objects.new(name, d); link(o); o.location = loc
    aim(o, target)
    return o


def point(name, loc, energy, col='#ffffff', r=0.1):
    d = bpy.data.lights.new(name, 'POINT'); d.energy = energy; d.color = hexcol(col)[:3]; d.shadow_soft_size = r
    o = bpy.data.objects.new(name, d); link(o); o.location = loc
    return o


def aim(o, target):
    v = Vector(target) - Vector(o.location)
    o.rotation_euler = v.to_track_quat('-Z', 'Y').to_euler()


def camera(loc=(0, -6, 1.4), target=(0, 0, 1.2), lens=50, fstop=4.0, focus=None):
    d = bpy.data.cameras.new('cam'); d.lens = lens; d.sensor_fit = 'VERTICAL'; d.sensor_height = 24 * 16 / 9 * 0.6
    d.dof.use_dof = True; d.dof.aperture_fstop = fstop
    d.dof.focus_distance = focus or (Vector(target) - Vector(loc)).length
    o = bpy.data.objects.new('cam', d); link(o); o.location = loc
    aim(o, target)
    bpy.context.scene.camera = o
    return o


def three_point(key=(-2.5, -3.5, 3.6), warm='#ffd9b0', cool='#9fc2ff', k=260, f=80, r=420, target=(0, 0, 1.1)):
    """luz principal cálida arriba-izquierda, relleno frío derecha, contraluz cálido detrás"""
    a = area('key', key, target, k, warm, size=2.0)
    b = area('fill', (3.0, -3.0, 1.8), target, f, cool, size=3.0)
    c = area('rim', (1.6, 2.8, 3.0), target, r, '#ffc38a', size=1.5)
    return a, b, c


# ------------------------------------------------------------------ suelo y fondo

def floor_and_wall(col_floor, col_wall, wall_y=2.2, floor_rough=0.6):
    f = rounded_box('suelo', (30, 30, 0.2), 0, mat('suelo_' + col_floor, col_floor, floor_rough), loc=(0, 10, -0.1))
    w = rounded_box('pared', (30, 0.2, 20), 0, mat('pared_' + col_wall, col_wall, 0.9, bump=0.15, bump_scale=8), loc=(0, wall_y + 0.1, 10))
    return f, w


# ------------------------------------------------------------------ NICO

def _surf(R, x, z, off=0.0, sy=1.0):
    """punto en la superficie frontal de una esfera de radio R (con aplanado sy en Y)"""
    y2 = max(R * R - x * x - z * z, 1e-6)
    return Vector((x, -math.sqrt(y2) * sy - off, z))


class Nico:
    """Personaje con articulaciones (objetos vacíos) y expresiones intercambiables."""
    R = 0.325          # radio de la cabeza
    L1, L2 = 0.24, 0.225
    LEG1, LEG2 = 0.28, 0.26

    def __init__(self, uid='n', body='#EBA83A', faceless=False):
        self.uid = uid
        self.faceless = faceless
        hood = mat('hood_' + body, body, 0.75, sheen=0.6, bump=0.35, bump_scale=120)
        hoodD = mat('hoodD_' + body, _darker(body, 0.82), 0.8, sheen=0.5, bump=0.3, bump_scale=120)
        skin = mat('skin', '#F7D9B8', 0.45, sss=0.35, spec=0.35)
        pants = mat('pants', COL['pants'], 0.8, sheen=0.3, bump=0.2, bump_scale=150)
        shoe = mat('shoe', COL['shoe'], 0.45, coat=0.2)
        sole = mat('sole', '#c9ccd6', 0.6)
        lace = mat('lace', '#9aa0ad', 0.6)
        self.mats = dict(hood=hood, skin=skin)
        R = self.R
        self.root = empty(f'{uid}_root')
        self.hip = empty(f'{uid}_hip', (0, 0, self.LEG1 + self.LEG2 + 0.05), self.root)
        # torso (polerón): perfil de revolución aplanado en Y
        prof = [(0.0, -0.02), (0.20, -0.02), (0.235, 0.0), (0.245, 0.06), (0.25, 0.2), (0.245, 0.33), (0.235, 0.42),
                (0.215, 0.48), (0.17, 0.53), (0.10, 0.56), (0.0, 0.57)]
        self.torso = lathe(f'{uid}_torso', prof, hood, parent=self.hip)
        self.torso.scale = (1.0, 0.72, 1.0)
        md = self.torso.modifiers.new('sub', 'SUBSURF'); md.levels = 1; md.render_levels = 2
        # dobladillo y puños
        hem = lathe(f'{uid}_hem', [(0.0, 0), (0.238, -0.035), (0.248, -0.005), (0.245, 0.04), (0.0, 0.04)], hoodD, parent=self.hip)
        hem.scale = (1.0, 0.73, 1.0)
        # bolsillo canguro
        bm = bmesh.new()
        pts = [(-0.15, 0.06), (0.15, 0.06), (0.12, 0.22), (-0.12, 0.22)]
        vs = [bm.verts.new((x, 0, z)) for x, z in pts]
        bm.faces.new(vs)
        ext = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:])
        for v in [e for e in ext['geom'] if isinstance(e, bmesh.types.BMVert)]:
            v.co.y -= 0.018
        pk = mesh_obj(f'{uid}_pocket', bm, hoodD, smooth=False, parent=self.hip)
        pk.location = (0, -0.245 * 0.72 - 0.004, 0)
        m2 = pk.modifiers.new('bev', 'BEVEL'); m2.width = 0.012; m2.segments = 3
        # capucha detrás del cuello
        hd = bpy.data.objects.new(f'{uid}_hoodie', None)
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=20, radius=1)
        hood_o = mesh_obj(f'{uid}_capucha', bm, hoodD, parent=self.hip)
        hood_o.location = (0, 0.07, 0.56); hood_o.scale = (0.26, 0.15, 0.09)
        # cordones
        for sx in (-1, 1):
            curve_tube(f'{uid}_cord{sx}', [(sx * 0.05, -0.17, 0.53), (sx * 0.055, -0.185, 0.45), (sx * 0.06, -0.19, 0.37)], 0.009, mat('cord', '#f4efe2', 0.6), self.hip, res=8)
            sphere(f'{uid}_agl{sx}', 0.014, (sx * 0.06, -0.19, 0.355), (1, 1, 1.6), mat('agl', '#c9ccd6', 0.3, metal=0.6), self.hip, 16, 8)
        # cabeza
        self.neck = empty(f'{uid}_neck', (0, 0, 0.56), self.hip)
        self.head = empty(f'{uid}_head', (0, 0, 0.32), self.neck)
        self._build_head(skin)
        # brazos
        self.arm = {}
        for side, sx in (('l', -1), ('r', 1)):
            sh = empty(f'{uid}_sh{side}', (sx * 0.215, -0.01, 0.47), self.hip)
            up = capsule(f'{uid}_up{side}', 0.075, self.L1, hood, sh)
            el = empty(f'{uid}_el{side}', (0, 0, -self.L1), sh)
            lo = capsule(f'{uid}_lo{side}', 0.068, self.L2 - 0.03, hood, el)
            cuff = cylinder(f'{uid}_cuff{side}', 0.07, 0.045, hoodD, (0, 0, -self.L2 + 0.02), el, 32)
            hand = empty(f'{uid}_hand{side}', (0, 0, -self.L2 - 0.02), el)
            self._build_hand(hand, skin, sx)
            self.arm[side] = (sh, el, hand)
        # piernas
        self.leg = {}
        for side, sx in (('l', -1), ('r', 1)):
            hp = empty(f'{uid}_hp{side}', (sx * 0.115, 0, 0.02), self.hip)
            th = capsule(f'{uid}_th{side}', 0.085, self.LEG1, pants, hp)
            kn = empty(f'{uid}_kn{side}', (0, 0, -self.LEG1), hp)
            sh_ = capsule(f'{uid}_shin{side}', 0.08, self.LEG2 - 0.04, pants, kn)
            ft = empty(f'{uid}_ft{side}', (0, 0, -self.LEG2 - 0.02), kn)
            shoe_o = sphere(f'{uid}_shoe{side}', 1, (sx * 0.02, -0.06, -0.02), (0.095, 0.15, 0.07), shoe, ft, 32, 16)
            sole_o = sphere(f'{uid}_sole{side}', 1, (sx * 0.02, -0.06, -0.065), (0.1, 0.16, 0.03), sole, ft, 32, 12)
            for k in range(3):
                curve_tube(f'{uid}_lace{side}{k}', [(sx * 0.02 - 0.04, -0.12 - k * 0.03, 0.035 - k * 0.006), (sx * 0.02 + 0.04, -0.12 - k * 0.03, 0.035 - k * 0.006)], 0.008, lace, ft, res=0)
            self.leg[side] = (hp, kn, ft)
        self.state = {}
        self.pose()
        self.expr()

    # ----- cabeza
    def _build_head(self, skin):
        R = self.R
        uid = self.uid
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=5, radius=R)
        for v in bm.verts:
            x, y, z = v.co
            # mandíbula y mejillas: un poco más ancha abajo-adelante, cráneo grande
            if z < 0:
                f = 1 + 0.06 * (-z / R) * max(0, -y / R)
                v.co.x *= f
            # aplanar levemente la cara
            if y < 0:
                v.co.y *= 0.95
            # mofletes
            for cx in (-0.6, 0.6):
                d2 = (x / R - cx) ** 2 + (z / R + 0.3) ** 2 + (y / R + 0.75) ** 2
                v.co += v.normal * 0.018 * math.exp(-d2 / 0.05)
            # naricita
            d2 = (x / R) ** 2 + (z / R + 0.12) ** 2 + (y / R + 1) ** 2
            v.co += v.normal * 0.03 * math.exp(-d2 / 0.012)
        ho = mesh_obj(f'{uid}_skull', bm, skin, parent=self.head)
        md = ho.modifiers.new('sub', 'SUBSURF'); md.levels = 0; md.render_levels = 1
        self.skull = ho
        # mechón de pelo (curva gruesa con forma de llama, del color de la piel)
        pts = [(-0.02, -0.02, R - 0.03), (-0.045, -0.03, R + 0.06), (0.0, -0.03, R + 0.13), (0.05, -0.025, R + 0.11)]
        curve_tube(f'{uid}_tuft', pts, 0.04, skin, self.head, res=16)
        curve_tube(f'{uid}_tuft2', [(0.03, 0.0, R - 0.02), (0.08, 0.0, R + 0.06), (0.11, 0.0, R + 0.04)], 0.026, skin, self.head, res=16)
        # orejas
        for sx in (-1, 1):
            e = sphere(f'{uid}_ear{sx}', 1, (sx * R * 0.97, 0.02, -0.02), (0.035, 0.06, 0.08), skin, self.head, 24, 12)
        if self.faceless:
            return
        # ojos
        white = mat('sclera', '#fbfbf8', 0.3, sss=0.1, coat=1.0)
        iris = mat('iris', '#4a2e1a', 0.3)
        pupil = mat('pupil', '#050506', 0.2)
        cornea = mat('cornea', '#ffffff', 0.0, transmission=1.0, ior=1.376, spec=0.8)
        lid = skin
        self.eye = {}
        for side, sx in (('l', -1), ('r', 1)):
            ex, ez = sx * 0.115, 0.0
            c = _surf(R, ex, ez, -0.035)
            root = empty(f'{uid}_eye{side}', tuple(c), self.head)
            er = 0.085
            ball = empty(f'{uid}_ball{side}', (0, 0, 0), root)
            sphere(f'{uid}_scl{side}', er, (0, 0, 0), (1, 1, 1.18), white, ball, 40, 20)
            ir = sphere(f'{uid}_iris{side}', 1, (0, -er * 0.905, 0), (0.046, 0.008, 0.054), iris, ball, 32, 12)
            pu = sphere(f'{uid}_pup{side}', 1, (0, -er * 0.96, 0), (0.028, 0.006, 0.033), pupil, ball, 32, 12)
            sphere(f'{uid}_hl{side}', 1, (0.018, -er * 1.0, 0.022), (0.011, 0.004, 0.011), mat('hl', '#ffffff', 0.3, emit=3.0), ball, 16, 8)
            # párpados: casquetes de piel que giran sobre X
            lids = {}
            for k, sign in (('up', 1), ('lo', -1)):
                bm = bmesh.new()
                bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=er * 1.08)
                # deja solo media esfera (z>0 para el superior)
                bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z * sign < -0.002], context='VERTS')
                piv = empty(f'{uid}_lid{k}{side}', (0, 0, 0), root)
                lo_ = mesh_obj(f'{uid}_lidm{k}{side}', bm, lid, parent=piv)
                lo_.scale = (1.02, 1.02, 1.18)
                s = lo_.modifiers.new('sol', 'SOLIDIFY'); s.thickness = 0.008
                lids[k] = piv
                # línea de pestañas en el borde del párpado superior
                if k == 'up':
                    ang = np.linspace(math.radians(200), math.radians(340), 14)
                    pts = [(er * 1.1 * math.cos(a), er * 1.1 * math.sin(a), 0.0) for a in ang]
                    lash = curve_tube(f'{uid}_lash{side}', pts, 0.0075, mat('lash', '#1b1513', 0.5), piv, res=12)
            self.eye[side] = dict(root=root, ball=ball, up=lids['up'], lo=lids['lo'], iris=ir, pup=pu)
        # cejas
        brow = mat('brow', '#5a3a26', 0.7)
        self.brow = {}
        for side, sx in (('l', -1), ('r', 1)):
            c = _surf(R, sx * 0.12, 0.155, -0.005)
            piv = empty(f'{uid}_brow{side}', tuple(c), self.head)
            curve_tube(f'{uid}_browm{side}', [(-0.055, 0, -0.008), (0, -0.004, 0.008), (0.055, 0, -0.004)], 0.014, brow, piv, res=12)
            self.brow[side] = piv
        # bocas
        lipm = mat('lip', '#5a2020', 0.5)
        inner = mat('mouthin', '#5e1d22', 0.6)
        tongue = mat('tongue', '#e07a7a', 0.5, sss=0.2)
        teeth = mat('teeth', '#fbf8f0', 0.3)
        self.mouths = {}
        mz = -0.155

        def mline(name, pts2):
            pts = [tuple(_surf(R, x, mz + z, -0.004)) for x, z in pts2]
            return curve_tube(f'{uid}_m_{name}', pts, 0.011, lipm, self.head, res=16)

        self.mouths['flat'] = mline('flat', [(-0.055, 0), (0, -0.002), (0.055, 0)])
        self.mouths['smile'] = mline('smile', [(-0.075, 0.02), (-0.04, -0.015), (0, -0.025), (0.04, -0.015), (0.075, 0.02)])
        self.mouths['frown'] = mline('frown', [(-0.065, -0.02), (-0.03, 0.005), (0, 0.012), (0.03, 0.005), (0.065, -0.02)])
        self.mouths['wobble'] = mline('wobble', [(-0.07, -0.005), (-0.035, 0.012), (0, -0.004), (0.035, -0.016), (0.07, 0.004)])
        self.mouths['smirk'] = mline('smirk', [(-0.06, -0.002), (-0.02, -0.01), (0.03, -0.006), (0.07, 0.03)])

        def mfill(name, w, h, dz=0.0, kind='ell'):
            piv = empty(f'{uid}_mf_{name}', tuple(_surf(R, 0, mz + dz, -0.01)), self.head)
            n = Vector(_surf(R, 0, mz + dz)).normalized()
            piv.rotation_euler = Vector((0, -1, 0)).rotation_difference(n).to_euler()
            sphere(f'{uid}_mfi_{name}', 1, (0, 0, 0), (w, 0.02, h), inner, piv, 32, 16)
            if kind == 'big':
                sphere(f'{uid}_mft_{name}', 1, (0, -0.008, -h * 0.45), (w * 0.6, 0.02, h * 0.45), tongue, piv, 24, 12)
                sphere(f'{uid}_mfte_{name}', 1, (0, -0.012, h * 0.72), (w * 0.8, 0.012, h * 0.22), teeth, piv, 24, 12)
            if kind == 'open':
                sphere(f'{uid}_mft_{name}', 1, (0, -0.008, -h * 0.5), (w * 0.6, 0.02, h * 0.4), tongue, piv, 24, 12)
            return piv

        self.mouths['open'] = mfill('open', 0.05, 0.065, -0.01, 'open')
        self.mouths['o'] = mfill('o', 0.03, 0.036, 0.0)
        bs = mfill('bigsmile', 0.085, 0.05, -0.012, 'big')
        self.mouths['bigsmile'] = bs
        self.mouths['grit'] = mfill('grit', 0.075, 0.03, 0.0, 'big')
        # rubor, sudor y lágrima
        blushm = mat('blush', '#f08f8f', 0.6, alpha=0.55)
        self.blush = empty(f'{uid}_blush', (0, 0, 0), self.head)
        for sx in (-1, 1):
            c = _surf(R, sx * 0.19, -0.09, -0.002)
            b = sphere(f'{uid}_blush{sx}', 1, tuple(c), (0.05, 0.01, 0.025), blushm, self.blush, 24, 10)
            b.rotation_euler = Vector((0, -1, 0)).rotation_difference(c.normalized()).to_euler()
        water = mat('agua', '#8fd3ff', 0.05, transmission=0.85, ior=1.33)
        self.sweat = empty(f'{uid}_sweat', tuple(_surf(R, 0.24, 0.17, -0.01)), self.head)
        sphere(f'{uid}_sw', 1, (0, 0, 0), (0.028, 0.022, 0.04), water, self.sweat, 24, 12)
        sphere(f'{uid}_swt', 1, (0, 0, 0.035), (0.012, 0.01, 0.025), water, self.sweat, 16, 8)
        self.tear = empty(f'{uid}_tear', (0, 0, 0), self.head)
        sphere(f'{uid}_tr', 1, (0, 0, 0), (0.022, 0.016, 0.03), water, self.tear, 20, 10)

    def _build_hand(self, hand, skin, sx):
        uid = self.uid
        sphere(f'{hand.name}_palm', 1, (0, 0, -0.03), (0.07, 0.05, 0.075), skin, hand, 32, 16)
        sphere(f'{hand.name}_thumb', 1, (sx * -0.0 + 0.0, -0.045, -0.0), (0.025, 0.035, 0.03), skin, hand, 16, 8)
        # dedos juntitos como mitón (tres bultos)
        for k, dx in enumerate((-0.035, 0, 0.035)):
            sphere(f'{hand.name}_f{k}', 1, (dx, 0, -0.095), (0.024, 0.04, 0.04), skin, hand, 16, 8)

    # ----- control
    def place(self, x, y=0.0, z=0.0, s=1.0, rz=0.0):
        self.root.location = (x, y, z)
        self.root.scale = (s, s, s)
        self.root.rotation_euler = (0, 0, math.radians(rz))

    def pose(self, la=(-12, -4), ra=(12, 4), ll=(-4, 0), rl=(4, 0), headTilt=0.0, headY=0.0, headTurn=0.0, lean=0.0, bob=0.0, depth=(0, 0)):
        """ángulos como en 2D. depth = (brazo izq, brazo der) hacia la cámara en grados (rotación en X)"""
        for side, (a1, a2), dp in (('l', la, depth[0]), ('r', ra, depth[1])):
            sh, el, hand = self.arm[side]
            sh.rotation_euler = (math.radians(-dp), -math.radians(a1), 0)
            el.rotation_euler = (0, -math.radians(a2 - a1), 0)
            hand.rotation_euler = (0, 0, 0)
        for side, (a1, a2) in (('l', ll), ('r', rl)):
            hp, kn, ft = self.leg[side]
            hp.rotation_euler = (0, -math.radians(a1), 0)
            kn.rotation_euler = (0, -math.radians(a2 - a1), 0)
            ft.rotation_euler = (0, math.radians(a2), 0)
        self.neck.location = (0, 0, 0.56 - headY / 400)
        self.neck.rotation_euler = (0, -math.radians(headTilt), math.radians(headTurn))
        self.hip.rotation_euler = (0, -math.radians(lean), 0)
        self.hip.location.z = self.LEG1 + self.LEG2 + 0.05 + bob

    def hand_world(self, side):
        bpy.context.view_layer.update()
        return self.arm[side][2].matrix_world.translation.copy()

    def expr(self, eyes='open', mouth='flat', brows='neutral', look=(0, 0), blink=0.0, sweat=False, tear=0.0, blush=False):
        if self.faceless:
            return
        lid_open = {'open': 0.0, 'tired': 0.5, 'closed': 1.0, 'wide': -0.15, 'determined': 0.34, 'happy': 0.0, 'sad': 0.3}[eyes]
        lid_open = max(lid_open, blink)
        slope = {'determined': 14, 'sad': -14}.get(eyes, 0)
        for side, sx in (('l', -1), ('r', 1)):
            e = self.eye[side]
            # mirada: girar el globo (look x: derecha pantalla, y: abajo)
            e['ball'].rotation_euler = (math.radians(-look[1] * 18), 0, math.radians(look[0] * 22))
            # párpado superior: 0 → abierto (girado hacia atrás), 1 → cerrado (borde un poco bajo el centro)
            up_ang = -95 if eyes == 'wide' else lerp(-72, 20, lid_open)
            e['up'].rotation_euler = (math.radians(up_ang), math.radians(slope * sx * (1 if lid_open < 0.99 else 0)), 0)
            lo_ang = 62
            if eyes == 'happy':
                up_ang = -58
                e['up'].rotation_euler = (math.radians(up_ang), 0, 0)
                lo_ang = -2
            elif lid_open > 0.6:
                lo_ang = lerp(62, 20, (lid_open - 0.6) / 0.4)
            e['lo'].rotation_euler = (math.radians(lo_ang), 0, 0)
            ps = 0.75 if eyes == 'wide' else 1.0
            e['pup'].scale = (0.028 * ps, 0.006, 0.033 * ps)
        bmap = {'neutral': (0, 0, 0), 'sad': (0.012, -0.004, 18), 'angry': (-0.014, 0, -20), 'up': (0.03, 0.03, 0), 'none': (0, 0, 0)}
        dz_in, dz_out, rot = bmap[brows]
        for side, sx in (('l', -1), ('r', 1)):
            p = self.brow[side]
            base = _surf(self.R, sx * 0.12, 0.155, -0.005)
            p.location = (base.x, base.y, base.z + (dz_in + dz_out) / 2 + (0.02 if eyes == 'wide' else 0))
            p.rotation_euler = (0, math.radians(rot * -sx), 0)
            show(p, brows != 'none')
        for k, o in self.mouths.items():
            show(o, k == mouth)
        show(self.sweat, sweat)
        show(self.blush, blush)
        show(self.tear, tear > 0)
        if tear > 0:
            c = _surf(self.R, -0.12, -0.06 - tear * 0.12, -0.01)
            self.tear.location = tuple(c)


def _darker(h, k):
    h = h.lstrip('#')
    c = [int(int(h[i:i + 2], 16) * k) for i in (0, 2, 4)]
    return '#%02x%02x%02x' % tuple(c)


# ------------------------------------------------------------------ utilidades de tiempo

def clamp01(x):
    return max(0.0, min(1.0, x))


def ease(x):
    x = clamp01(x)
    return 1 - (1 - x) ** 3


def tw(t, a, b, v0, v1, e=ease):
    if b <= a:
        return v1 if t >= b else v0
    return v0 + (v1 - v0) * e((t - a) / (b - a))


def lerp(a, b, k):
    return a + (b - a) * k


def pop(t, at, damping=9.0):
    """pop elástico 0→1 (con rebote) que arranca en `at`"""
    x = t - at
    if x <= 0:
        return 0.0
    return min(1.08, 1 - math.exp(-x * damping) * math.cos(x * 14))


def render_frames(update, n_frames, out_dir, fps=30, step=1, start=0, only=None):
    """llama a update(t) y renderiza cada fotograma (t en segundos locales del plano)"""
    os.makedirs(out_dir, exist_ok=True)
    sc = bpy.context.scene
    frames = only if only is not None else range(start, n_frames, step)
    for f in frames:
        ext = 'jpg' if sc.render.image_settings.file_format == 'JPEG' else 'png'
        path = os.path.join(out_dir, f'{f:04d}.{ext}')
        if only is None and os.path.exists(path):
            continue
        update(f / fps)
        bpy.context.view_layer.update()
        sc.render.filepath = path
        bpy.ops.render.render(write_still=True)
