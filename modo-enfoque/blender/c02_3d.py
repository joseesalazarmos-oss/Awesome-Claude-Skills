"""Corto 2 · «Visto» en 3D"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sets3d import *
from sets3d import _darker, _lighter

GRAY = '#8a90a2'
PHONE_POSE = dict(la=(-22, 128), ra=(22, -128), depth=(48, 48))


def lights(k=180, tint='#ffd9b0'):
    three_point(warm=tint, k=k * 1.6, f=80, r=360)


# l01 Le escribiste... y te dejó en visto.
def V1(sp):
    room_night()
    lights(140)
    n = Nico('v1'); n.place(-0.45, -0.2)
    std_cam(0.05, 5.8, 1.3, 1.0, fstop=2.8)
    ph, scr, lt = phone('ph')
    w6 = sp.wt(6)

    def upd(t):
        shock = t > w6 - 0.05
        k = tw(t, w6 - 0.05, w6 + 0.12, 0, 1)
        n.pose(la=(-14, -6), ra=(70, 120), depth=(0, 35), bob=math.sin(t * 3) * 0.005 + k * 0.03 * math.exp(-(t - w6) * 6) if shock else math.sin(t * 3) * 0.005)
        in_hand(n, 'r', ph, (0.0, -0.06, 0.08), (math.radians(-70), 0, math.radians(-20)))
        if shock:
            n.expr(eyes='wide', mouth='o', brows='up', look=(1, -0.3), sweat=True)
        else:
            n.expr(eyes='happy', mouth='smile', blush=True)
    return upd


# l02 Y tu cabeza empieza: ¿está enojado? ¿Dije algo malo?
def V2(sp):
    room_night('#1d1a30', sofa=False)
    lights(70, '#d9c2ff')
    n = Nico('v2'); n.place(0, -0.2)
    std_cam(0.0, 7.0, 1.45, 1.35, fstop=2.8)
    ph, scr, lt = phone('ph')
    lt.data.energy = 14
    w4, w6 = sp.wt(4), sp.wt(6)

    def upd(t):
        n.pose(**PHONE_POSE, headTilt=math.sin(t * 1.2) * 2, headY=6, bob=math.sin(t * 2) * 0.004)
        hold_between(n, ph, 0.03, -0.05, (math.radians(-55), 0, 0))
        n.expr(eyes='wide' if t > w6 else 'open', mouth='wobble' if t > w6 else 'flat', brows='sad', look=(0, 1), sweat=t > w4,
               blink=1.0 if 1.0 < t < 1.1 else 0.0)
    return upd


# l03 Dos horas después, ya armaste una película entera.
def V3(sp):
    w5, w7 = sp.wt(5), sp.wt(7)
    # fase A: sala con reloj; fase B: cine
    room = empty('A')
    room_night(sofa=True)
    clock = empty('reloj', (-0.15, 1.17, 2.1))
    cylinder('reloj_c', 0.36, 0.06, mat('reloj', '#ffffff', 0.4, coat=0.5), (0, 0, 0), clock).rotation_euler = (math.radians(90), 0, 0)
    curve_tube('reloj_aro', [(0.36 * math.cos(a), -0.03, 0.36 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 32, endpoint=False)], 0.025, mat('tinta', '#15151a', 0.5), clock, res=6, cyclic=True)
    hm = empty('minutero', (0, -0.04, 0), clock)
    rounded_box('min_b', (0.024, 0.01, 0.28), 0.008, mat('tinta', '#15151a'), (0, 0, 0.12), hm)
    hh = empty('horario', (0, -0.05, 0), clock)
    rounded_box('hor_b', (0.035, 0.01, 0.18), 0.01, mat('rojo', '#F0473E', 0.4), (0, 0, 0.07), hh)
    sphere('reloj_eje', 0.025, (0, -0.06, 0), (1, 1, 1), mat('tinta', '#15151a'), clock)
    n = Nico('v3'); n.place(0.45, -0.1)
    ph, scr, lt = phone('ph')
    lights(110)
    A = [o for o in bpy.data.objects]
    # cine (lejos, en otra zona del mundo)
    CX = 30.0
    cin = []
    def C(o):
        cin.append(o); return o
    C(rounded_box('c_suelo', (8, 8, 0.2), 0, mat('alfombra', '#2a1420', 0.9, bump=0.1), loc=(CX, 2, -0.1)))
    C(rounded_box('c_pared', (8, 0.2, 6), 0, mat('c_pared', '#120f1c', 0.9), loc=(CX, 3.3, 3)))
    C(rounded_box('c_marco', (2.3, 0.08, 1.45), 0.02, mat('c_marco', '#2b2f45', 0.5), loc=(CX, 3.15, 2.85)))
    pant = C(rounded_box('c_pant', (2.18, 0.02, 1.33), 0, mat('c_pant', '#3a3550', 0.6, emit=1.6, emit_col='#5a5578'), loc=(CX, 3.1, 2.85)))
    seat = mat('butaca', '#5b2236', 0.75, sheen=0.5)
    for row, (yy, zz) in enumerate(((-0.55, 0.0), (0.6, 0.0))):
        for k in (-1, 0, 1):
            C(rounded_box(f'c_but{row}{k}', (0.95, 0.35, 0.55), 0.09, seat, (CX + k * 1.0, yy + 0.3, 0.3)))
            C(rounded_box(f'c_resp{row}{k}', (0.95, 0.18, 0.95), 0.09, seat, (CX + k * 1.0, yy + 0.5, 0.5)))
    nc = Nico('v3c'); nc.place(CX, 0.55, 0.35)
    for o in nc.root.children_recursive + [nc.root]:
        cin.append(o)
    # palomitas
    pop_ = C(empty('pop'))
    lathe('pop_v', [(0.0, 0.0), (0.09, 0.0), (0.12, 0.22), (0.0, 0.22)], mat('popbox', '#ffffff', 0.5), 32, pop_)
    for k in range(3):
        a = k * 2 * math.pi / 3
        rounded_box(f'pop_r{k}', (0.03, 0.005, 0.2), 0, mat('rojo', '#F0473E'), (0.105 * math.cos(a), 0.105 * math.sin(a), 0.11), pop_).rotation_euler = (0, 0, a + math.pi / 2)
    for k in range(9):
        sphere(f'pop_k{k}', 0.035, (0.07 * math.cos(k * 2.3), 0.07 * math.sin(k * 2.3), 0.23 + 0.02 * (k % 3)), (1, 1, 0.9), mat('pop', '#fff6cf', 0.7, sss=0.2), pop_, 12, 6)
    cin += pop_.children_recursive
    proj = C(spot('proyector', (CX, -2.5, 3.0), (CX, 3.1, 2.85), 900, '#d8d0ff', angle=34, blend=0.2, size=0.05))
    C(area('c_fill', (CX - 2, -2, 1.5), (CX, 0.5, 1.0), 40, '#9fc2ff', 2))
    C(area('c_rim', (CX + 1, 2.5, 2.2), (CX, 0.5, 1.3), 140, '#c9b8ff', 1.0))
    C(fog_box('c_niebla', (3, 5.5, 3.5), (CX, 0.5, 1.75), 0.025))
    cam = std_cam(0.3, 5.8, 1.3, 1.0, fstop=2.8)
    if os.environ.get('PROJ'):
        from bpy_extras.object_utils import world_to_camera_view
        sc = bpy.context.scene
        cam.location = (CX, -4.4, 1.5); aim(cam, (CX, 0, 1.95)); bpy.context.view_layer.update()
        for c in [(-1.09, 1.0 - 0.335 + 2.85 - 2.85 + 0.665), (1.09, 0.665), (-1.09, -0.665), (1.09, -0.665)]:
            v = world_to_camera_view(sc, cam, Vector((CX + c[0], 3.09, 2.85 + c[1])))
            print('PROJ', round(v.x * 1080), round((1 - v.y) * 1920))

    def upd(t):
        isfilm = t > w5 - 0.1
        flick = 0.85 + 0.15 * math.sin(t * 40) * math.sin(t * 13)
        if not isfilm:
            cam.location = (0.3, -5.8, 1.3); aim(cam, (0.3, 0, 1.0)); cam.data.dof.focus_distance = 5.8
            hm.rotation_euler = (0, t * 9, 0)
            hh.rotation_euler = (0, t * 0.8, 0)
            n.pose(**PHONE_POSE, headY=8, bob=-0.02)
            hold_between(n, ph, 0.03, -0.05, (math.radians(-55), 0, 0))
            n.expr(eyes='tired', mouth='wobble', brows='sad', look=(0, 1), blink=1.0 if 0.6 < t < 0.7 else 0.0)
            pop_.location = (CX, 0, -5)
        else:
            cam.location = (CX, -4.4, 1.5); aim(cam, (CX, 0, 1.95)); cam.data.dof.focus_distance = 4.9
            proj.data.energy = 900 * flick
            pant.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 1.6 * flick
            tear = tw(t, w7, w7 + 0.8, 0, 1) if t > w7 else 0
            nc.pose(la=(-30, 60), ra=(30, -60), depth=(50, 50), headY=4)
            hold_between(nc, pop_, -0.06, -0.06, (0, 0, 0))
            nc.expr(eyes='wide', mouth='wobble', brows='sad', look=(0, -0.7), tear=tear)
    return upd


# l04 Escucha esto.
def V4(sp):
    return build_escucha(sp, 'v4')


class Cloud:
    def __init__(self, name, col, emit=0.0):
        self.root = empty(name)
        m = mat('nube_' + name, col, 0.9, sss=0.15 if col == '#ffffff' else 0.0)
        for k, (x, z, r) in enumerate([(-0.42, 0.0, 0.22), (-0.2, 0.12, 0.3), (0.08, 0.18, 0.34), (0.36, 0.06, 0.26), (0.55, -0.04, 0.18), (0.0, -0.06, 0.26), (-0.55, -0.06, 0.15)]):
            sphere(f'{name}{k}', r, (x, 0, z), (1, 0.8, 0.85), m, self.root, 32, 16)


# l05 Sufres más por lo que imaginas... que por lo que pasa.
def V5(sp):
    stage_floor('#15222f', '#0f1822', 1.6)
    three_point(k=120, f=40, r=280)
    std_cam(0.05, 6.0, 1.3, 1.0, fstop=4)
    big = Cloud('big', '#24223a')
    small = Cloud('small', '#ffffff')
    rain = [curve_tube(f'lluvia{i}', [(0, 0, 0), (-0.01, 0, -0.09)], 0.008, mat('lluvia', '#8fd3ff', 0.1, emit=1.0), res=0) for i in range(14)]
    bolt = curve_tube('rayo', [(0, 0, 0), (-0.12, 0, -0.35), (0.02, 0, -0.3), (-0.08, 0, -0.65)], 0.03, mat('rayo', '#FFD23F', 0.3, emit=8.0), res=0)
    flash = point('flash', (-0.55, -0.6, 1.6), 0, '#fff3b0', 0.3)
    n = Nico('v5'); n.place(0.25, 0, 0, 0.82)
    w5, w10 = sp.wt(5), sp.wt(10)
    BC = Vector((-0.55, 0.3, 1.95))

    def upd(t):
        s = tw(t, 0.2, w5 + 0.5, 0.25, 1.2)
        big.root.location = BC + Vector((math.sin(t * 1.5) * 0.02, 0, math.sin(t * 2) * 0.02))
        big.root.scale = (s, s, s)
        for i, r in enumerate(rain):
            u = (t * 1.4 + i / 14) % 1
            r.location = (BC.x + (-0.6 + i * 0.09) * s, BC.y - 0.1, BC.z - 0.2 * s - u * 1.0 * s)
            show(r, s > 0.5)
        lit = math.sin(t * 7) > 0.6 and s > 0.6
        show(bolt, lit)
        bolt.location = (BC.x - 0.05, BC.y - 0.15, BC.z - 0.25 * s)
        bolt.scale = (s, s, s)
        flash.data.energy = 110 if lit else 0
        k = pop(t, w10 - 0.05) * 0.32
        show(small.root, k > 0.01)
        small.root.location = (0.95, 0.2, 0.75)
        small.root.scale = (k, k, k)
        after = t > w10
        n.pose(la=(-14, -6), ra=(14, 6), bob=math.sin(t * 9) * 0.004 if not after else 0)
        if after:
            n.expr(eyes='open', mouth='smirk', brows='up', look=(1, -0.3))
        else:
            n.expr(eyes='wide', mouth='wobble', brows='sad', look=(-1, -0.8), sweat=True)
    return upd


# l06 Si te importa, pregunta. Si no, suelta el celular.
def V6(sp):
    room_night('#1d2236', sofa=False)
    lights(150)
    w3, w4, w6 = sp.wt(3), sp.wt(4), sp.wt(6)
    n = Nico('v6'); n.place(-0.55, -0.2)
    ph, scr, lt = phone('ph')
    # mesita
    tb = empty('mesita', (0.85, 0.0, 0))
    wood = mat('mesa', '#8a6a4a', 0.5, coat=0.3)
    cylinder('mesa_t', 0.3, 0.04, wood, (0, 0, 0.62), tb, bevel=0.01)
    cylinder('mesa_p', 0.035, 0.6, wood, (0, 0, 0.31), tb)
    cylinder('mesa_b', 0.18, 0.03, wood, (0, 0, 0.015), tb)
    lathe('lampara', [(0.0, 0.0), (0.06, 0.0), (0.05, 0.25), (0.0, 0.25)], mat('lampie', '#3FE6C8', 0.3, coat=0.5), 24, tb, (0.1, 0.1, 0.64))
    lathe('lampshade', [(0.06, 0.0), (0.14, -0.16), (0.15, -0.17)], mat('pantalla', '#F0A35E', 0.4), 32, tb, (0.1, 0.1, 1.05))
    lamp = point('lamp6', (0.95, 0.1, 0.95), 0, '#ffcf8f', 0.08)
    std_cam(0.05, 5.8, 1.3, 1.0, fstop=2.8)

    def upd(t):
        ph1 = t >= w4 - 0.1
        if not ph1:
            n.place(-0.55, -0.2)
            n.pose(**PHONE_POSE, bob=math.sin(t * 3) * 0.004)
            hold_between(n, ph, 0.03, -0.05, (math.radians(-55), 0, 0))
            n.expr(eyes='determined', mouth='smile', look=(0, 1))
            lamp.data.energy = 0
        else:
            n.place(0.1, -0.2)
            drop = tw(t, w6 - 0.1, w6 + 0.35, 0, 1)
            st = tw(t, w6 + 0.3, w6 + 0.8, 0, 1)
            lamp.data.energy = 40
            if drop < 1:
                poseP(n, PHONE_POSE, dict(la=(-22, -10), ra=(70, 60), depth=(0, 30)), drop)
            else:
                poseP(n, dict(la=(-40, 40), ra=(40, -40)), dict(la=(-160, -175), ra=(160, 175)), st)
            if drop <= 0:
                hold_between(n, ph, 0.03, -0.05, (math.radians(-55), 0, 0))
            else:
                h = n.hand_world('r')
                p0 = Vector((h.x, h.y - 0.05, h.z)) if drop < 1 else Vector((0.8, -0.05, 0.655))
                p1 = Vector((0.8, -0.05, 0.655))
                p = p0.lerp(p1, drop) + Vector((0, 0, math.sin(drop * math.pi) * 0.25))
                ph.location = p
                ph.rotation_euler = (math.radians(lerp(-55, -90, drop)), 0, drop * 1.2)
            lt.data.energy = 6 * (1 - drop)
            scr.data.materials[0] = mat('pantalla_on', '#9fd0ff') if drop < 0.9 else mat('pantalla_off', '#101218', 0.1, coat=1.0)
            if st > 0.5:
                n.expr(eyes='happy', mouth='bigsmile', blush=True)
            else:
                n.expr(eyes='open', mouth='smile', look=(1, 0.3))
    return upd


def car(name):
    root = empty(name)
    body = mat('auto', '#F0473E', 0.25, coat=1.0)
    rounded_box(name + '_c', (0.62, 0.3, 0.2), 0.08, body, (0, 0, 0.17), root)
    rounded_box(name + '_cab', (0.36, 0.27, 0.18), 0.08, mat('vidrio', '#9fd0ff', 0.05, coat=1.0, transmission=0.3), (-0.02, 0, 0.33), root)
    wheels = []
    for k, (x, y) in enumerate([(-0.19, -0.15), (0.19, -0.15), (-0.19, 0.15), (0.19, 0.15)]):
        w = empty(f'{name}_w{k}', (x, y, 0.09), root)
        cylinder(f'{name}_wt{k}', 0.09, 0.06, mat('llanta', '#15151a', 0.6), (0, 0, 0), w).rotation_euler = (math.radians(90), 0, 0)
        cylinder(f'{name}_wh{k}', 0.04, 0.065, mat('cromo', '#e8ecf4', 0.12, metal=1.0), (0, 0, 0), w).rotation_euler = (math.radians(90), 0, 0)
        wheels.append(w)
    for k, z in enumerate((-0.09, 0.09)):
        sphere(f'{name}_faro{k}', 0.03, (0.31, z, 0.19), (0.5, 1, 1), mat('faro', '#fff6cf', 0.2, emit=4.0), root, 12, 6)
    return root, wheels


# l07 Spoiler: estaba manejando.
def V7(sp):
    stage_floor('#2c2438', '#1e1828', 1.6)
    three_point(k=170, f=50, r=320)
    std_cam(0.05, 5.8, 1.3, 1.0, fstop=2.8)
    n = Nico('v7'); n.place(-0.62, -0.15)
    cr, wheels = car('auto')
    w1 = sp.wt(1)

    def upd(t):
        rel = t > w1 + 0.2
        u = tw(t, w1, w1 + 0.8, 0, 1)
        x = lerp(-2.0, -0.05, u)
        cr.location = (x, -0.75, 0)
        cr.rotation_euler = (0, 0, 0)
        for w in wheels:
            w.rotation_euler = (0, x * 6, 0)
        cr.location.z = abs(math.sin(t * 20)) * 0.01 * (1 if 0 < u < 1 else 0)
        if rel:
            k = tw(t, w1 + 0.2, w1 + 0.4, 0, 1)
            poseP(n, dict(la=(-14, -6), ra=(60, 100)), dict(la=(-150, -175), ra=(40, -60)), k)
            n.expr(eyes='happy', mouth='bigsmile', blush=True)
        else:
            n.pose(la=(-14, -6), ra=(60, 100), bob=math.sin(t * 30) * 0.004)
            n.expr(eyes='wide', mouth='o', look=(1, -0.4))
    return upd


# l08 ¿Cuántas películas te has armado? Comenta.
def V8(sp):
    return build_cta(sp, 'v8', '#251f35', '#B48CFF')


if __name__ == '__main__':
    run('c02', dict(V1=V1, V2=V2, V3=V3, V4=V4, V5=V5, V6=V6, V7=V7, V8=V8))
