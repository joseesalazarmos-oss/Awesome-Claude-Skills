"""Corto 1 · «Lo lavo después» en 3D"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sets3d import *
from sets3d import _darker, _lighter

KIT = '#1b2335'
TOP = 0.92          # encimera
SX = 0.55           # centro del fregadero
BASE = (SX, 0.12, TOP - 0.045)


def kitchen(dark=False):
    world('#0c1020', 0.2)
    rounded_box('suelo', (30, 30, 0.2), 0, tile_mat('baldosa', '#4a3e48', '#231c22', 1.4, 0.3, floor=True), loc=(0, 10, -0.1))
    rounded_box('pared', (30, 0.2, 20), 0, tile_mat('azulejo', '#2f3d5c' if not dark else '#222a40', '#151a28', 6.0), loc=(0, 0.55, 10))
    cab = mat('mueble', '#4a556e', 0.55, coat=0.2)
    rounded_box('mueble', (2.4, 0.6, TOP - 0.05), 0.02, cab, loc=(SX + 0.55, 0.15, (TOP - 0.05) / 2))
    rounded_box('zocalo', (2.36, 0.56, 0.08), 0.0, mat('zocalo', '#1e2433', 0.8), loc=(SX + 0.55, 0.13, 0.04))
    for k, dx in enumerate((0.0, 0.55, 1.1)):
        rounded_box(f'puerta{k}', (0.5, 0.02, 0.6), 0.015, mat('puerta', '#56627e', 0.5, coat=0.3), loc=(SX - 0.3 + dx, -0.155, 0.47))
        cylinder(f'tirador{k}', 0.012, 0.12, mat('metal', '#c9d0de', 0.25, metal=1.0), loc=(SX - 0.3 + dx + 0.18, -0.175, 0.62))
    top = mat('encimera', '#d8dce6', 0.25, coat=0.5)
    rounded_box('encimera', (2.5, 0.66, 0.05), 0.012, top, loc=(SX + 0.55, 0.13, TOP - 0.025))
    # fregadero: hueco oscuro con borde de acero
    rounded_box('fregadero', (0.62, 0.42, 0.012), 0.01, mat('acero', '#9aa3b5', 0.22, metal=1.0), loc=(SX, 0.12, TOP + 0.001))
    rounded_box('hueco', (0.54, 0.34, 0.014), 0.01, mat('hueco', '#2a3040', 0.35, metal=0.6), loc=(SX, 0.12, TOP + 0.003))
    # grifo
    met = mat('cromo', '#e8ecf4', 0.12, metal=1.0)
    cylinder('grifo_base', 0.035, 0.04, met, loc=(SX, 0.38, TOP + 0.02))
    curve_tube('grifo', [(SX, 0.38, TOP), (SX, 0.38, TOP + 0.3), (SX, 0.36, TOP + 0.42), (SX, 0.26, TOP + 0.44), (SX, 0.2, TOP + 0.38), (SX, 0.2, TOP + 0.33)], 0.022, met, res=16)
    # muebles altos
    rounded_box('alto', (1.6, 0.4, 0.62), 0.02, cab, loc=(SX + 0.4, 0.33, 2.25))
    for k, dx in enumerate((-0.4, 0.4)):
        rounded_box(f'pa{k}', (0.76, 0.02, 0.56), 0.015, mat('puerta', '#56627e'), loc=(SX + 0.4 + dx, 0.125, 2.25))
    # lámpara colgante cálida
    rounded_box('cable', (0.01, 0.01, 1.2), 0, mat('cable', '#111111', 0.5), loc=(SX - 0.1, -0.1, 2.75))
    lathe('pantalla', [(0.02, 0.0), (0.06, -0.02), (0.16, -0.16), (0.17, -0.17)], mat('pantalla', '#F0A35E', 0.4, coat=0.3), 48, None, (SX - 0.1, -0.1, 2.15))
    sphere('bombilla', 0.05, (SX - 0.1, -0.1, 1.99), (1, 1, 1), mat('bombilla', '#fff3d6', 0.2, emit=12.0))
    point('lamp', (SX - 0.1, -0.1, 1.92), 60 if not dark else 18, '#ffcf8f', 0.08)
    # macetita y botella de jabón
    rounded_box('jabon', (0.08, 0.06, 0.18), 0.025, mat('jabon', '#3FE6C8', 0.15, coat=1.0, sss=0.3), loc=(SX + 0.45, 0.32, TOP + 0.09))
    lathe('maceta', [(0.0, 0.0), (0.07, 0.0), (0.09, 0.14), (0.0, 0.14)], mat('maceta', '#d0704a', 0.6), 32, None, (SX + 1.05, 0.3, TOP))
    for k in range(5):
        a = k * 1.25
        sphere(f'hoja{k}', 1, (SX + 1.05 + 0.05 * math.cos(a), 0.3 + 0.05 * math.sin(a), TOP + 0.2 + 0.02 * k), (0.035, 0.035, 0.09), mat('hoja', '#4caf50', 0.5, sss=0.2), None, 16, 8).rotation_euler = (0.3 * math.cos(a), 0.3 * math.sin(a), 0)
    key = 220 if not dark else 70
    three_point(key=(-2.5, -3.5, 3.6), k=key, f=60 if not dark else 30, r=380, target=(0, 0, 1.1))


def cam(cx=0.05):
    return std_cam(cx, 5.5, 1.3, 1.0, fstop=2.8)


# l01 Un plato sucio. «Lo lavo después».
def K1(sp):
    kitchen()
    n = Nico('k1'); n.place(-0.55)
    cam()
    pl = plate('pl', 0)
    st = Stink('st', 2)
    flies = [Fly(f'fly{i}') for i in range(2)]
    w3 = sp.wt(3)
    T0, T1 = 1.15, 1.6
    hold = dict(la=(-14, -6), ra=(78, 88))
    shrug = dict(la=(-62, 40), ra=(62, -40))

    def upd(t):
        if t < T0:
            poseP(n, hold, hold, 0); n.pose(**hold, bob=math.sin(t * 3) * 0.005)
        elif t < w3 - 0.1:
            k = tw(t, T0 - 0.1, T0 + 0.15, 0, 1)
            n.pose(la=(-14, -6), ra=(lerp(78, 120, k), 140))
        else:
            k = tw(t, w3 - 0.1, w3 + 0.15, 0, 1)
            poseP(n, dict(la=(-14, -6), ra=(120, 140)), shrug, k)
        if t < w3 - 0.1:
            n.expr(eyes='open', mouth='wobble', brows='sad', look=(1, 0.2), sweat=t < T0)
        else:
            n.expr(eyes='tired', mouth='smirk', brows='up', look=(-0.3, 0))
        h = n.hand_world('r')
        held = Vector((h.x + 0.1, h.y - 0.02, h.z + 0.02))
        u = tw(t, T0, T1, 0, 1, lambda x: x)
        if t < T0:
            p = held; rot = (0, 0, 0)
        elif t < T1:
            p = held.lerp(Vector(BASE), u) + Vector((0, 0, math.sin(u * math.pi) * 0.5))
            rot = (0, u * 2 * math.pi, 0)
        else:
            p = Vector(BASE); rot = (0, 0, 0)
        pl.location = p; pl.rotation_euler = rot
        st.at(t, (p.x, p.y, p.z + 0.03), 0.1, 0.32)
        for i, f in enumerate(flies):
            f.at(t, (p.x, p.y - 0.05, p.z + 0.18), 0.16, i * 3 + 1)
    return upd


# l02 Tres días después… es una montaña.
def K2(sp):
    kitchen()
    n = Nico('k2'); n.place(-0.5)
    cam()
    _, ps = tower('tw', 16)
    # calendario en la pared
    cal = empty('cal', (-0.8, 0.42, 1.95))
    cal.rotation_euler = (0, math.radians(-4), 0)
    rounded_box('calp', (0.42, 0.03, 0.46), 0.02, mat('papel', '#FBF6EC', 0.6), (0, 0, 0), cal)
    rounded_box('calh', (0.42, 0.035, 0.12), 0.02, mat('rojo', '#F0473E', 0.4, coat=0.3), (0, -0.005, 0.18), cal)
    text('caldia', 'DÍA', 0.08, mat('blanco', '#ffffff', 0.4), (0, -0.03, 0.175), cal, 0.004)
    num = text('calnum', '1', 0.26, mat('tinta', '#15151a', 0.5), (0, -0.025, -0.06), cal, 0.008)
    shards = [rounded_box(f'sh{i}', (0.05, 0.02, 0.035), 0.004, mat('porcelana', '#FBF6EC')) for i in range(7)]
    fall = plate('fall', 15)
    st = Stink('st', 3)
    flies = [Fly(f'fly{i}') for i in range(6)]
    w5 = sp.wt(5)

    def upd(t):
        nn = 1 + tw(t, 0.15, w5, 0, 15, lambda x: x * (2 - x))
        day = 1 if t < 0.6 else 2 if t < 1.2 else 3
        num.data.body = str(day)
        shock = t > w5 - 0.1
        fk = tw(t, w5 + 0.15, w5 + 0.55, 0, 1, lambda x: x * x)
        tower_at(ps, min(nn, 15 if fk > 0 else 16), t, BASE, wob=2.5 if shock else 0.8)
        topz = BASE[2] + 15 * 0.052
        show(fall, 0 < fk < 1)
        if 0 < fk < 1:
            fall.location = (SX + fk * 0.75, -0.15 * fk, lerp(topz, 0.02, fk) + math.sin(fk * math.pi) * 0.15)
            fall.rotation_euler = (fk * 2, fk * 4, 0)
        u = tw(t, w5 + 0.55, w5 + 1.2, 0, 1)
        for i, s in enumerate(shards):
            on = fk >= 1 and t < w5 + 1.4
            show(s, on)
            if on:
                a = i * 0.9
                s.location = (SX + 0.75 + math.cos(a) * 0.5 * u, -0.15 - math.sin(a) * 0.25 * u, 0.03 + math.sin(u * math.pi) * (0.25 + 0.1 * (i % 3)))
                s.rotation_euler = (u * 6 + i, u * 4, i)
        if shock:
            k = tw(t, w5 - 0.1, w5 + 0.1, 0, 1)
            poseP(n, dict(), dict(la=(-150, -170), ra=(150, 170)), k)
            n.expr(eyes='wide', mouth='open', brows='up', look=(1, -0.6), sweat=True)
        else:
            n.pose(bob=math.sin(t * 3) * 0.005)
            n.expr(eyes='open', mouth='flat', look=(1, -0.4 - min(nn, 15) / 40), blink=1.0 if 1.4 < t < 1.5 else 0.0)
        hz = BASE[2] + min(nn, 15) * 0.052
        st.at(t, (SX, BASE[1], hz + 0.02), 0.12, 0.35)
        nf = 2 + int(min(nn, 15) / 4)
        for i, f in enumerate(flies):
            show(f.root, i < nf)
            f.at(t, (SX + (0.15 if i % 2 else -0.15), 0.0, BASE[2] + 0.2 + (i * 0.25) % max(0.3, hz - BASE[2])), 0.18, i * 5 + 2)
    return upd


# l03 Y ahora te da tanta flojera, que ni la miras.
def K3(sp):
    kitchen(dark=True)
    n = Nico('k3'); n.place(-0.45)
    cam()
    _, ps = tower('tw', 15)
    st = Stink('st', 3)
    flies = [Fly(f'fly{i}') for i in range(5)]
    w6 = sp.wt(6)

    def upd(t):
        tower_at(ps, 15, t, BASE, wob=1.2)
        st.at(t, (SX, BASE[1], BASE[2] + 15 * 0.052 + 0.02), 0.12, 0.35)
        for i, f in enumerate(flies):
            f.at(t, (SX + (0.17 if i % 2 else -0.17), 0.0, BASE[2] + 0.25 + i * 0.15), 0.18, i * 7 + 3)
        away = t > w6 - 0.1
        if away:
            k = tw(t, w6 - 0.1, w6 + 0.25, 0, 1)
            walk = math.sin((t - w6) * 9)
            n.place(-0.45 - max(0, t - w6) * 0.35, 0, 0, 1, lerp(0, -75, k))
            n.pose(la=(-12 - walk * 15, -4), ra=(12 + walk * 15, 4), ll=(-4 + walk * 22, 0), rl=(4 - walk * 22, 0), headTilt=-8,
                   headY=10, bob=abs(walk) * 0.025)
            n.expr(eyes='closed', mouth='frown', brows='sad')
        else:
            n.place(-0.45, 0, 0, 1, 0)
            n.pose(la=(-10, 10), ra=(10, -10), headTilt=6, headY=14, lean=math.sin(t * 1.5) * 1.5, bob=-0.01)
            n.expr(eyes='tired', mouth='wobble', brows='sad', look=(1, -0.5))
    return upd


# l04 Escucha esto.
def K4(sp):
    return build_escucha(sp, 'k4')


# l05 Lo que tardaba dos minutos, si lo dejas, se convierte en una montaña.
def K5(sp):
    stage_floor('#15222f', '#0f1822', 1.4)
    three_point(k=160, f=50, r=300, target=(0, 0, 0.6))
    std_cam(0.0, 6.0, 1.3, 0.98, fstop=4)
    # peana izquierda con un plato, peana derecha con la torre
    ped = mat('peana', '#22344a', 0.4, coat=0.4)
    cylinder('pedL', 0.32, 0.12, ped, loc=(-0.62, 0, 0.06), bevel=0.02)
    cylinder('pedR', 0.32, 0.12, ped, loc=(0.62, 0, 0.06), bevel=0.02)
    one = plate('one', 0)
    one.location = (-0.62, 0, 0.125)
    _, ps = tower('tw', 15)
    _, ghost = tower('gh', 1)
    gm = mat('fantasma', '#9fb3d6', 0.3, alpha=0.3)
    for o in bpy.data.objects:
        if o.name.startswith('gh') and o.type in ('MESH', 'CURVE'):
            o.data.materials.clear(); o.data.materials.append(gm)
    st = Stink('st', 2)
    w8 = sp.wt(8)

    def upd(t):
        one.rotation_euler = (0, 0, t * 0.6)
        if t > w8 - 0.1:
            g = tw(t, w8, w8 + 1.0, 1, 15, lambda x: x * (2 - x))
            tower_at(ps, g, t, (0.62, 0, 0.125), wob=1.5, drop_h=0.3)
            for p in ghost:
                show(p, False)
            st.at(t, (0.62, 0, 0.125 + g * 0.052 + 0.02), 0.1, 0.3, on=t > w8 + 0.6)
        else:
            tower_at(ps, 0, t, (0.62, 0, 0.125))
            tower_at(ghost, 1, t, (0.62, 0, 0.125))
            st.at(t, (0, 0, 0), on=False)
    return upd


# l06 Si toma menos de dos minutos… hazlo ahora.
def K6(sp):
    kitchen()
    n = Nico('k6'); n.place(-0.2, -0.42)
    cam()
    pl = plate('pl', 0)
    water = curve_tube('agua', [(SX, 0.2, TOP + 0.33), (SX, 0.2, TOP + 0.15), (SX, 0.2, TOP)], 0.016,
                       mat('agua', '#8fd3ff', 0.05, transmission=0.9, ior=1.33), res=4)
    bub = [sphere(f'bub{i}', 0.03 + (i % 3) * 0.012, (0, 0, 0), (1, 1, 1), mat('burbuja', '#ffffff', 0.02, transmission=1.0, ior=1.1, coat=1.0), None, 16, 8) for i in range(7)]
    stars = [star(f'star{i}', 0.07) for i in range(3)]
    w7 = sp.wt(7)

    def upd(t):
        done = t > w7
        scrub = 0 if done else math.sin(t * 16) * 9
        show(water, not done)
        if done:
            k = tw(t, w7, w7 + 0.25, 0, 1)
            poseP(n, dict(la=(62, 96), ra=(72, 100)), dict(la=(-30, -20), ra=(140, 168)), k)
            n.expr(eyes='happy', mouth='bigsmile', blush=True)
            h = n.hand_world('r')
            pl.location = (h.x + 0.12, h.y - 0.08, h.z + 0.12)
            pl.rotation_euler = (math.radians(70), 0, math.radians(10))
            set_dirty(pl, False)
            for i, s in enumerate(stars):
                k2 = pop(t, w7 + i * 0.1)
                show(s, k2 > 0.01)
                s.location = (h.x - 0.25 + i * 0.25, h.y - 0.2, h.z + 0.35 + (i % 2) * 0.12)
                s.scale = (k2, k2, k2)
                s.rotation_euler = (0, t * 2 + i, 0)
        else:
            n.pose(la=(62, 96 + scrub), ra=(72, 100 - scrub), lean=4, depth=(25, 25), bob=math.sin(t * 16) * 0.004)
            n.expr(eyes='determined', mouth='smile', look=(1, 0.4))
            hl, hr = n.hand_world('l'), n.hand_world('r')
            pl.location = ((hl.x + hr.x) / 2 + 0.05, min(hl.y, hr.y) - 0.04, (hl.z + hr.z) / 2 + 0.02)
            pl.rotation_euler = (math.radians(-35), 0, 0)
            set_dirty(pl, t < 1.2)
            for s in stars:
                show(s, False)
        for i, b in enumerate(bub):
            u = (t * 0.9 + i / 7) % 1
            show(b, not done)
            b.location = (SX - 0.1 + math.sin(i * 3 + t * 2) * 0.18, 0.0, TOP + 0.05 + u * 0.45)
            s = math.sin(u * math.pi) * 1.0
            b.scale = (s, s, s)
    return upd


# l07 No esperes la montaña. Lava el plato.
def K7(sp):
    stage_floor('#1e2233', '#141724', 1.6)
    three_point(k=160, f=50, r=320)
    std_cam(0.1, 6.0, 1.3, 0.98, fstop=3.2)
    _, ghost = tower('gh', 15)
    gm = mat('fantasma', '#9fb3d6', 0.3, alpha=0.3)
    for o in bpy.data.objects:
        if o.name.startswith('gh') and o.type in ('MESH', 'CURVE'):
            o.data.materials.clear(); o.data.materials.append(gm)
    n = Nico('k7'); n.place(-0.4)
    # escurridor con platos limpios
    rack = empty('rack', (0.75, 0.05, 0))
    rounded_box('rackb', (0.75, 0.3, 0.06), 0.02, mat('rackm', '#b9c2d6', 0.3, metal=0.6), (0, 0, 0.35), rack)
    for k, dx in enumerate((-0.33, 0.33)):
        cylinder(f'rackleg{k}', 0.02, 0.35, mat('rackm', '#b9c2d6'), (dx, 0, 0.175), rack)
    clean = []
    for i, dx in enumerate((-0.24, -0.08, 0.08, 0.24)):
        p = plate(f'cl{i}', i, False, rack)
        p.location = (dx, 0, 0.56); p.rotation_euler = (math.radians(90), 0, math.radians(90))
        clean.append(p)
    key2 = spot('focoK7', (-0.4, -1.4, 4.0), (-0.4, 0, 0.6), 0, '#ffe08a', angle=32, blend=0.5)
    w3, w4 = sp.wt(3), sp.wt(4)

    def upd(t):
        ph = 0 if t < w4 - 0.1 else 1
        world('#1e2233' if ph == 0 else '#3a2c2a', 0.25)
        bpy.data.materials['fondo'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = hexcol('#1e2233' if ph == 0 else '#3a2c2a')
        tower_at(ghost, 15 if ph == 0 else 0, t, (0.1, 0, 0.0), wob=0.5)
        show(n.root, ph == 1)
        show(rack, ph == 1)
        key2.data.energy = 0 if ph == 0 else 1300
        if ph == 1:
            for i, p in enumerate(clean):
                k = pop(t, w4 + 0.1 + i * 0.12)
                show(p, k > 0.01)
                p.scale = (k, k, k)
            n.pose(la=(-45, 40), ra=(122, 165), bob=abs(math.sin(t * 4)) * 0.01)
            n.expr(eyes='happy', mouth='bigsmile', blush=True)
    return upd


# l08 ¿Qué tienes pendiente hace días? Comenta.
def K8(sp):
    return build_cta(sp, 'k8', '#2b2433', '#4FC3F7')


if __name__ == '__main__':
    run('c01', dict(K1=K1, K2=K2, K3=K3, K4=K4, K5=K5, K6=K6, K7=K7, K8=K8))
