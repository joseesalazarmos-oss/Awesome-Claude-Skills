"""Piezas comunes de los cortos 3D: tiempos, utilería y planos compartidos."""
import json, os, sys, math, time
from lib3d import *
from lib3d import _darker, _mats
import bmesh
import numpy as np

ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'remotion', 'public', '3d')


# ------------------------------------------------------------------ tiempos (igual que Shell en Remotion)
class SP:
    def __init__(self, line, f0, f1):
        self.L, self.f0, self.f1 = line, f0, f1
        self.s0 = f0 / 30
        self.n = f1 - f0
        self.end = line['end'] - self.s0

    def wt(self, i):
        w = self.L['words']
        return w[min(i, len(w) - 1)]['t'] - self.s0


def scenes_of(code):
    tl = json.load(open(os.path.join(ROOT, 'remotion', 'src', f'{code}_timeline.json')))
    lines = tl['lines']
    dur = math.ceil(tl['duration'] * 30)
    starts = [0 if i == 0 else round((l['start'] - 0.12) * 30) for i, l in enumerate(lines)]
    return [SP(l, starts[i], starts[i + 1] if i + 1 < len(starts) else dur) for i, l in enumerate(lines)]


def run(code, builders):
    """python cXX_3d.py K1 K2 ... [--res 540] [--step 2] [--only 0,10,20] [--spp 10]"""
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    opts = dict(res=540, step=2, spp=10, only=None, out=None)
    ids = []
    i = 0
    while i < len(args):
        a = args[i]
        if a.startswith('--'):
            k = a[2:]; v = args[i + 1]; i += 2
            opts[k] = [int(x) for x in v.split(',')] if k == 'only' else v if k == 'out' else int(v)
        else:
            ids.append(a); i += 1
    sps = scenes_of(code)
    names = list(builders.keys())
    ids = ids or names
    for sid in ids:
        k = names.index(sid)
        sp = sps[k]
        sc = reset()
        sc.cycles.samples = opts['spp']
        w = opts['res']
        sc.render.resolution_x, sc.render.resolution_y = w, round(w * 16 / 9)
        sc.render.image_settings.file_format = 'JPEG'
        sc.render.image_settings.quality = 92
        upd = builders[sid](sp)
        out = os.path.join(opts['out'] or OUT, code, sid)
        t0 = time.time()
        render_frames(upd, sp.n, out, step=opts['step'], only=opts['only'])
        print(f'[{code} {sid}] {sp.n} frames  {time.time() - t0:.0f}s', flush=True)


# ------------------------------------------------------------------ utilidades
def P(a, b, k):
    """interpola dos poses (tuplas o números)"""
    if isinstance(a, (int, float)):
        return a + (b - a) * k
    return tuple(x + (y - x) * k for x, y in zip(a, b))


def poseP(n, a, b, k):
    keys = set(a) | set(b)
    dflt = dict(la=(-12, -4), ra=(12, 4), ll=(-4, 0), rl=(4, 0), headTilt=0.0, headY=0.0, headTurn=0.0, lean=0.0, bob=0.0, depth=(0, 0))
    n.pose(**{key: P(a.get(key, dflt[key]), b.get(key, dflt[key]), k) for key in keys})


def tile_mat(name, col, mortar='#141824', scale=7.0, rough=0.35, floor=False):
    if name in _mats:
        return _mats[name]
    m = mat(name, col, rough, coat=0.4)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    br = nt.nodes.new('ShaderNodeTexBrick')
    br.offset = 0.0
    br.inputs['Color1'].default_value = hexcol(col)
    br.inputs['Color2'].default_value = hexcol(_darker(col, 0.92))
    br.inputs['Mortar'].default_value = hexcol(mortar)
    br.inputs['Scale'].default_value = scale
    br.inputs['Mortar Size'].default_value = 0.03
    br.inputs['Brick Width'].default_value = 0.5
    br.inputs['Row Height'].default_value = 0.5
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Rotation'].default_value = (0 if floor else math.radians(90), 0, 0)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    nt.links.new(mp.outputs['Vector'], br.inputs['Vector'])
    nt.links.new(br.outputs['Color'], b.inputs['Base Color'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.4; bp.inputs['Distance'].default_value = 0.01
    nt.links.new(br.outputs['Fac'], bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def fog_box(name, size, loc, density=0.03, col='#ffffff'):
    o = rounded_box(name, size, 0, None, loc)
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.remove(nt.nodes['Principled BSDF'])
    v = nt.nodes.new('ShaderNodeVolumePrincipled')
    v.inputs['Density'].default_value = density
    v.inputs['Color'].default_value = hexcol(col)
    nt.links.new(v.outputs['Volume'], nt.nodes['Material Output'].inputs['Volume'])
    o.data.materials.append(m)
    return o


RIMS = ['#4FC3F7', '#F0A35E', '#9FD86B', '#E57AA8']


def plate(name, i=0, dirty=True, parent=None, r=0.19):
    root = empty(name, (0, 0, 0), parent)
    prof = [(0.0, 0.0), (r * 0.62, 0.0), (r * 0.72, 0.012), (r * 0.97, 0.034), (r, 0.04), (r * 0.97, 0.044), (r * 0.7, 0.02), (r * 0.6, 0.016), (0.0, 0.016)]
    lathe(name + '_p', prof, mat('porcelana', '#FBF6EC', 0.18, coat=0.6, sss=0.05), 48, root)
    curve_tube(name + '_rim', [(r * 0.82 * math.cos(a), r * 0.82 * math.sin(a), 0.03) for a in np.linspace(0, 2 * math.pi, 24, endpoint=False)],
               0.006, mat('rim' + str(i % 4), RIMS[i % 4], 0.3, coat=0.5), root, res=8, cyclic=True)
    d = []
    if dirty:
        dm = mat('mugre', '#7a4a22', 0.65, bump=0.6, bump_scale=60)
        for k, (dx, dy, sx, sy) in enumerate([(-0.04 + (i % 3) * 0.02, 0.02, 0.05, 0.035), (0.05 - (i % 2) * 0.08, -0.04, 0.02, 0.02), (0.0, -0.06 + (i % 2) * 0.1, 0.03, 0.02)]):
            d.append(sphere(f'{name}_d{k}', 1, (dx, dy, 0.02), (sx, sy, 0.012), dm, root, 16, 8))
    root['dirt'] = [o.name for o in d]
    return root


def set_dirty(root, v):
    for nm in root.get('dirt', []):
        show(bpy.data.objects[nm], v)


class Fly:
    def __init__(self, name):
        self.root = empty(name)
        sphere(name + '_b', 1, (0, 0, 0), (0.028, 0.034, 0.026), mat('mosca', '#16161c', 0.3, coat=0.8), self.root, 16, 8)
        sphere(name + '_h', 0.016, (0, -0.03, 0.006), (1, 1, 1), mat('ojomosca', '#7a1414', 0.2, coat=1), self.root, 12, 6)
        wm = mat('ala', '#dfe8ff', 0.1, transmission=0.6, alpha=0.7)
        self.w = [sphere(name + f'_w{k}', 1, (sx * 0.028, 0.01, 0.03), (0.03, 0.018, 0.004), wm, self.root, 12, 6) for k, sx in enumerate((-1, 1))]

    def at(self, t, c, r=0.18, seed=0):
        a = t * (3 + seed % 3) + seed * 2.1
        self.root.location = (c[0] + math.cos(a) * r, c[1] + math.sin(a * 0.7) * r * 0.5, c[2] + math.sin(a * 1.3) * r * 0.6)
        self.root.rotation_euler = (0, 0, a + math.pi / 2)
        fl = 1 if int(t * 30 + seed) % 2 else 0.4
        for w in self.w:
            w.scale = (0.03, 0.018 * fl, 0.004)


class Stink:
    """volutas verdes que suben"""
    def __init__(self, name, n=3):
        self.items = []
        m = mat('peste', '#8fd16a', 0.6, emit=0.6)
        for k in range(n):
            pts = [(0.03 * math.sin(j * 1.6), 0, j * 0.045) for j in range(7)]
            self.items.append(curve_tube(f'{name}{k}', pts, 0.011, m, None, res=10))
        self.n = n

    def at(self, t, c, spread=0.14, h=0.4, on=True):
        for k, o in enumerate(self.items):
            u = (t * 0.55 + k / self.n) % 1
            o.location = (c[0] + (k - (self.n - 1) / 2) * spread, c[1], c[2] + u * h)
            s = math.sin(u * math.pi) * 1.1
            o.scale = (s, s, s)
            show(o, on and s > 0.05)


def tower(name, n=16, parent=None):
    """platos apilados (se muestran los primeros k)"""
    root = empty(name, (0, 0, 0), parent)
    ps = []
    for i in range(n):
        p = plate(f'{name}{i}', i, True, root)
        ps.append(p)
    return root, ps


def tower_at(ps, k, t, base, wob=0.0, drop_h=0.8, step=0.052):
    """muestra k platos (k real: el último cae desde arriba)"""
    kk = int(math.floor(k)); frac = k - kk
    for i, p in enumerate(ps):
        vis = i < kk or (i == kk and frac > 0)
        show(p, vis)
        if not vis:
            continue
        drop = (1 - frac) ** 2 * drop_h if i == kk else 0
        sway = math.sin(t * 3.2) * wob * (i / 15)
        p.location = (base[0] + math.sin(i * 2.3) * 0.025 + sway * i * 0.004, base[1] + math.cos(i * 1.3) * 0.012, base[2] + i * step + drop)
        p.rotation_euler = (math.radians(math.sin(i * 1.7) * 3), math.radians(math.sin(i * 0.9) * 3 + sway), i * 0.7)


def star(name, s=0.06, m=None, parent=None):
    bm = bmesh.new()
    pts = []
    for k in range(8):
        r = s if k % 2 == 0 else s * 0.38
        a = k * math.pi / 4
        pts.append(bm.verts.new((r * math.sin(a), 0, r * math.cos(a))))
    f = bm.faces.new(pts)
    ex = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [e for e in ex['geom'] if isinstance(e, bmesh.types.BMVert)]:
        v.co.y += s * 0.3
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = mesh_obj(name, bm, m or mat('estrella', '#FFD23F', 0.3, emit=1.5), smooth=False, parent=parent)
    md = o.modifiers.new('bev', 'BEVEL'); md.width = s * 0.08; md.segments = 2
    return o


# ------------------------------------------------------------------ planos compartidos
def _lighter(h, k):
    h = h.lstrip('#')
    return '#%02x%02x%02x' % tuple(min(255, int(int(h[i:i + 2], 16) * k)) for i in (0, 2, 4))


def stage_floor(bg, floor=None, wall_y=1.6):
    world(bg, 0.4)
    f = rounded_box('suelo', (30, 30, 0.2), 0, mat('suelo', floor or _darker(bg, 0.7), 0.35, coat=0.3), loc=(0, 10, -0.1))
    w = rounded_box('fondo', (30, 0.2, 20), 0, mat('fondo', _lighter(bg, 2.2), 0.9, bump=0.1, bump_scale=6), loc=(0, wall_y + 0.1, 10))
    wall_wash(bg, wall_y)
    return f, w


def wall_wash(bg, wall_y, x=0.2, e=260):
    """charco de luz suave sobre el fondo (degradado tipo estudio)"""
    area('wash', (x, wall_y - 1.6, 3.2), (x, wall_y, 1.3), e, _lighter(bg, 4.0), 2.5)


def std_cam(cx=0.0, dist=6.0, h=1.3, tz=0.98, lens=35, fstop=2.8, focus=None):
    return camera((cx, -dist, h), (cx, 0, tz), lens=lens, fstop=fstop, focus=focus)


def build_escucha(sp, uid='esc'):
    """«Escucha esto»: escenario negro, un foco volumétrico sobre Nico"""
    world('#05060c', 0.05)
    rounded_box('suelo', (30, 30, 0.2), 0, mat('suelo_neg', '#0d0e16', 0.25, coat=0.6), loc=(0, 10, -0.1))
    rounded_box('fondo', (30, 0.2, 20), 0, mat('fondo_neg', '#0b0c14', 0.9), loc=(0, 3.1, 10))
    spot('foco', (0, -0.4, 4.6), (0, 0, 0.6), 2600, '#fff2dc', angle=26, blend=0.35, size=0.15)
    area('fillE', (2.5, -3, 1.6), (0, 0, 1.2), 25, '#9fc2ff', 2.0)
    area('rimE', (0, 2.0, 2.6), (0, 0, 1.4), 160, '#ffc38a', 1.0)
    fog_box('niebla', (4, 4, 5), (0, 0.4, 2.4), 0.05)
    n = Nico(uid); n.place(0)
    std_cam(0, 6.0, 1.25, 1.0, fstop=2.2)

    def upd(t):
        br = math.sin(t * 2.2) * 0.006
        n.pose(la=(-14, -6), ra=(24, 4), bob=br, headTilt=math.sin(t * 1.3) * 2)
        n.expr(eyes='determined', mouth='flat', look=(0, 0.1), blink=1.0 if 0.9 < t % 3.1 < 1.0 else 0.0)
    return upd


def build_cta(sp, uid='cta', bg='#2b2433', accent='#4FC3F7', extra=None):
    """llamado a la acción: Nico saluda feliz"""
    stage_floor(bg)
    spot('focoY', (0, -1.2, 4.2), (0, 0, 0.5), 1400, '#ffe08a', angle=30, blend=0.5, size=0.3)
    three_point(k=120, f=40, r=260)
    n = Nico(uid); n.place(0)
    std_cam(0.15, 6.2, 1.3, 1.0, fstop=2.8)
    ex = extra() if extra else None

    def upd(t):
        wave = math.sin(t * 7) * 14
        n.pose(la=(-30, -20), ra=(140 + wave, 170 + wave), bob=abs(math.sin(t * 3.5)) * 0.02, headTilt=math.sin(t * 3.5) * 4)
        n.expr(eyes='happy', mouth='bigsmile', blush=True)
        if ex:
            ex(t)
    return upd


def phone(name, glow=True, parent=None):
    root = empty(name, (0, 0, 0), parent)
    rounded_box(name + '_b', (0.085, 0.012, 0.16), 0.01, mat('carcasa', '#23252e', 0.3, coat=0.8), (0, 0, 0), root)
    scr = rounded_box(name + '_s', (0.074, 0.004, 0.146), 0.006, mat('pantalla_on' if glow else 'pantalla_off', '#9fd0ff' if glow else '#101218', 0.1, emit=3.0 if glow else 0.0, coat=1.0), (0, -0.007, 0), root)
    lt = None
    if glow:
        lt = point(name + '_luz', (0, -0.12, 0.02), 6, '#9fd0ff', 0.05)
        lt.parent = root
    return root, scr, lt


def hold_between(n, obj, dz=0.0, dy=-0.03, rot=(math.radians(-60), 0, 0)):
    hl, hr = n.hand_world('l'), n.hand_world('r')
    obj.location = ((hl.x + hr.x) / 2, min(hl.y, hr.y) + dy, (hl.z + hr.z) / 2 + dz)
    obj.rotation_euler = rot


def in_hand(n, side, obj, off=(0, -0.02, 0.0), rot=(0, 0, 0)):
    h = n.hand_world(side)
    obj.location = (h.x + off[0], h.y + off[1], h.z + off[2])
    obj.rotation_euler = rot


def room_night(bg='#171a2c', window=True, sofa=True, moon=True):
    """sala de noche: ventana con luna, sofá, lámpara"""
    world('#141830', 0.35)
    rounded_box('suelo', (30, 30, 0.2), 0, mat('madera', '#3a2c2a', 0.45, coat=0.25, bump=0.08, bump_scale=4), loc=(0, 10, -0.1))
    rounded_box('pared', (30, 0.2, 20), 0, mat('pared_' + bg, _lighter(bg, 1.9), 0.9, bump=0.1, bump_scale=6), loc=(0, 1.3, 10))
    rounded_box('zocalo', (30, 0.04, 0.12), 0, mat('zoc', '#2a2d40', 0.6), loc=(0, 1.2, 0.06))
    if window:
        win = empty('ventana', (-0.9, 1.18, 1.75))
        rounded_box('marco', (0.8, 0.06, 0.95), 0.02, mat('marco', '#2e3350', 0.5), (0, 0, 0), win)
        rounded_box('cielo', (0.7, 0.02, 0.85), 0, mat('cielo', '#0d1838', 0.8, emit=0.6, emit_col='#1c2c66'), (0, -0.03, 0), win)
        rounded_box('cruzv', (0.04, 0.04, 0.86), 0, mat('marco', '#2e3350'), (0, -0.04, 0), win)
        rounded_box('cruzh', (0.71, 0.04, 0.04), 0, mat('marco', '#2e3350'), (0, -0.04, 0), win)
        if moon:
            sphere('luna', 0.09, (0.16, -0.045, 0.22), (1, 0.3, 1), mat('luna', '#f3efd9', 0.5, emit=4.0), win, 24, 12)
            for k, (x, z) in enumerate([(-0.25, 0.3), (-0.12, 0.05), (0.22, -0.2), (-0.2, -0.3), (0.05, 0.33)]):
                sphere(f'estr{k}', 0.01, (x, -0.045, z), (1, 1, 1), mat('estrella_c', '#cfd6ff', 0.5, emit=6.0), win, 8, 4)
        area('luna_luz', (-0.9, 0.9, 1.9), (0, -0.5, 0.8), 40, '#8fb0ff', 0.7)
    wall_wash(bg, 1.2, 0.3, 200)
    if sofa:
        s = empty('sofa', (0.75, 0.75, 0))
        sm = mat('sofa', '#5b4a7a', 0.8, sheen=0.6)
        rounded_box('sofa_base', (1.3, 0.6, 0.42), 0.08, sm, (0, 0, 0.21), s)
        rounded_box('sofa_resp', (1.3, 0.22, 0.5), 0.09, sm, (0, 0.22, 0.6), s)
        for k, dx in enumerate((-0.68, 0.68)):
            rounded_box(f'sofa_brazo{k}', (0.18, 0.62, 0.6), 0.08, sm, (dx, 0, 0.3), s)
        rounded_box('cojin', (0.3, 0.12, 0.28), 0.06, mat('cojin', '#FFD23F', 0.8, sheen=0.5), (0.35, 0.05, 0.6), s).rotation_euler = (0.2, 0, 0.2)
