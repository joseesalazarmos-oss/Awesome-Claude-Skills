"""Corto 3 · «Sí a todo» en 3D"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sets3d import *
from sets3d import _darker, _lighter

GRAY = '#8a90a2'
BG = '#1b1f30'
GREEN = '#59D27A'
STAND_SAD = dict(la=(-14, 40), ra=(14, -40))


def base(bg=BG, k=200):
    stage_floor(bg, None, 1.6)
    three_point(k=k, f=70, r=340)


def box(name, parent=None):
    root = empty(name, (0, 0, 0), parent)
    rounded_box(name + '_b', (0.34, 0.3, 0.24), 0.015, mat('carton', '#c8935a', 0.75, bump=0.2, bump_scale=30), (0, 0, 0.12), root)
    rounded_box(name + '_t', (0.07, 0.305, 0.245), 0.004, mat('cinta', '#e8d3a8', 0.4, coat=0.3), (0, 0, 0.12), root)
    return root


# l01 Te piden un favor. Y dices que sí... otra vez.
def S1(sp):
    base()
    std_cam(0.1, 5.8, 1.3, 1.0, fstop=2.8)
    fr = Nico('s1o', body=GRAY); fr.place(0.9, 0.3, 0, 0.92, -15)
    n = Nico('s1'); n.place(-0.55, -0.1)
    stack = empty('pila')
    boxes = [box(f'caja{i}', stack) for i in range(5)]
    w7 = sp.wt(7)

    def upd(t):
        drop = tw(t, w7 + 0.05, w7 + 0.4, 0, 1, lambda x: x * x)
        k = 5 if drop >= 1 else 4
        sway = math.sin(t * 4) * (1 + k * 0.4)
        n.pose(la=(-14, -6), ra=(38, 95), lean=sway * 0.4, bob=math.sin(t * 4) * 0.005)
        h = n.hand_world('r')
        stack.location = (h.x + 0.05, h.y - 0.02, h.z + 0.04)
        stack.rotation_euler = (0, math.radians(sway * 1.5), 0)
        for i, b in enumerate(boxes):
            b.location = (math.sin(i * 2.1) * 0.02, 0, i * 0.245)
            b.rotation_euler = (0, 0, math.radians(math.sin(i * 1.3) * 6))
        b = boxes[4]
        show(b, drop > 0)
        b.location = (0, 0, 4 * 0.245 + (1 - drop) * 1.2)
        b.rotation_euler = (0, math.radians((1 - drop) * 20), 0)
        if t > w7 - 0.1:
            n.expr(eyes='happy', mouth='bigsmile', sweat=True)
        else:
            n.expr(eyes='tired', mouth='wobble', brows='sad', sweat=True, look=(1, -0.3))
        fr.pose(la=(-14, -6), ra=(130, 160), bob=math.sin(t * 3) * 0.006)
        fr.expr(eyes='happy', mouth='smile')
    return upd


def agenda_scene(sp, bg, fn):
    base(bg)
    std_cam(0.45, 6.0, 1.3, 1.0, fstop=2.8)
    # escritorio con lámpara a la izquierda, detrás de Nico
    n = Nico('ag'); n.place(-0.15, 0)
    return n


# l02 Sí al jefe. Sí al amigo. Sí al grupo.
def S2(sp):
    n = agenda_scene(sp, BG, None)
    w3, w6 = sp.wt(3), sp.wt(6)

    def upd(t):
        st = 0 if t < w3 - 0.05 else 1 if t < w6 - 0.05 else 2
        if st == 2:
            k = tw(t, w6 - 0.05, w6 + 0.2, 0, 1)
            poseP(n, dict(la=(-14, -6), ra=(100, 150)), STAND_SAD, k)
        else:
            n.pose(la=(-14, -6), ra=(100, 150), bob=math.sin(t * 3) * 0.005)
        if st == 0:
            n.expr(eyes='open', mouth='smile', look=(1, -0.3))
        elif st == 1:
            n.expr(eyes='tired', mouth='flat', sweat=True, look=(1, -0.3))
        else:
            n.expr(eyes='tired', mouth='wobble', brows='sad', sweat=True)
    return upd


# l03 Y el tiempo para ti... desaparece.
def S3(sp):
    n = agenda_scene(sp, '#14172a', None)
    w5 = sp.wt(5)

    def upd(t):
        n.pose(**STAND_SAD, headY=6, bob=math.sin(t * 2) * 0.004)
        n.expr(eyes='sad', mouth='frown', brows='sad', tear=tw(t, w5, w5 + 0.8, 0, 1) if t > w5 else 0, look=(1, 0.2))
    return upd


# l04 Escucha esto.
def S4(sp):
    return build_escucha(sp, 's4')


# l05 Cada vez que le dices sí a todo, te dices que no a ti.
def S5(sp):
    bg = '#15222f'
    world(bg, 0.4)
    rounded_box('suelo', (30, 30, 0.2), 0, mat('suelo', _darker(bg, 0.7), 0.35, coat=0.3), loc=(0, 10, -0.1))
    wall = rounded_box('fondo', (30, 0.2, 20), 0, mat('fondo', _lighter(bg, 1.6), 0.9, bump=0.1, bump_scale=6), loc=(0, 1.7, 10))
    MX, MZ = -0.62, 1.45
    cut = sphere('hueco', 1, (MX, 1.7, MZ), (0.42, 0.5, 0.6), None, None, 48, 24)
    cut.hide_render = True
    bo = wall.modifiers.new('espejo', 'BOOLEAN'); bo.object = cut; bo.operation = 'DIFFERENCE'
    curve_tube('marco', [(MX + 0.43 * math.cos(a), 1.58, MZ + 0.61 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 40, endpoint=False)], 0.04,
               mat('oro', '#d9a441', 0.25, metal=1.0), res=6, cyclic=True)
    gl = sphere('vidrio', 1, (MX, 1.6, MZ), (0.42, 0.004, 0.6), mat('cristal', '#dfefff', 0.0, transmission=1.0, ior=1.45), None, 48, 24)
    # el «mundo del espejo»
    rounded_box('espejo_fondo', (2.0, 0.2, 3.0), 0, mat('esp_f', '#4a6a8f', 0.9), loc=(MX, 3.6, 1.5))
    area('esp_luz', (MX + 0.3, 1.9, 2.4), (MX, 2.8, 1.3), 220, '#cfe3ff', 0.8)
    mn = Nico('s5m'); mn.place(MX + 0.05, 2.8, 0, 1, 0)
    three_point(k=220, f=70, r=340)
    wall_wash(bg, 1.7, 0.4)
    std_cam(0.15, 6.0, 1.3, 1.0, fstop=3.5)
    crowd = []
    for i, x in enumerate((0.78, 1.03, 1.28)):
        g = Nico(f's5g{i}', body=GRAY); g.place(x, 0.5 + 0.1 * i, 0, 0.66, -20)
        crowd.append(g)
    n = Nico('s5'); n.place(0.3, -0.1)
    sign = empty('cartel')
    rounded_box('palo', (0.035, 0.035, 0.6), 0.01, mat('madera_c', '#8a6a4a', 0.6), (0, 0, -0.3), sign)
    rounded_box('tabla', (0.42, 0.04, 0.26), 0.03, mat('verde', GREEN, 0.4, coat=0.4), (0, 0, 0.1), sign)
    text('si', 'SÍ', 0.17, mat('blanco', '#ffffff', 0.4), (0, -0.03, 0.1), sign, 0.01)
    w8 = sp.wt(8)

    def upd(t):
        turn = t > w8 - 0.1
        k = tw(t, w8 - 0.1, w8 + 0.3, 0, 1)
        n.place(0.3, -0.1, 0, 1, lerp(0, -35, k))
        n.pose(la=(-14, -6), ra=(lerp(120, 60, k), lerp(150, 80, k)), headTurn=lerp(0, -25, k), bob=math.sin(t * 5) * 0.006 * (1 - k))
        h = n.hand_world('r')
        sign.location = (h.x, h.y - 0.04, h.z + 0.25)
        sign.rotation_euler = (0, math.radians(math.sin(t * 5) * 6 * (1 - k) - 10 * k), 0)
        mn.pose(la=(-14, -6), ra=(14, 6), headTurn=lerp(0, 25, k))
        if turn:
            n.expr(eyes='sad', mouth='wobble', brows='sad', look=(-1, -0.3))
            mn.expr(eyes='sad', mouth='frown', brows='sad', look=(1, -0.3))
        else:
            n.expr(eyes='happy', mouth='bigsmile')
            mn.expr(eyes='open', mouth='flat')
        for i, g in enumerate(crowd):
            g.pose(la=(-14, -6), ra=(140 + math.sin(t * 6 + i) * 10, 170 + math.sin(t * 6 + i) * 10))
            g.expr(eyes='happy', mouth='smile')
    return upd


# l06 Antes de responder, di: déjame ver y te aviso.
def S6(sp):
    base()
    std_cam(0.1, 5.8, 1.3, 1.0, fstop=2.8)
    fr = Nico('s6o', body=GRAY); fr.place(0.9, 0.3, 0, 0.92, -15)
    n = Nico('s6'); n.place(-0.4, -0.1)
    w3, w4 = sp.wt(3), sp.wt(4)

    def upd(t):
        k = tw(t, w3 - 0.15, w3 + 0.1, 0, 1)
        poseP(n, dict(la=(-14, -6), ra=(14, 6)), dict(la=(-14, -6), ra=(95, 170), depth=(0, 25)), k)
        if t < w4:
            n.expr(eyes='determined', mouth='flat', look=(1, 0))
        else:
            n.expr(eyes='open', mouth='smile', look=(1, 0))
        fr.pose(la=(-14, -6), ra=(130, 160), bob=math.sin(t * 3) * 0.006)
        fr.expr(eyes='open', mouth='smile', look=(-1, 0))
    return upd


# l07 Un no a tiempo es un sí para ti.
def S7(sp):
    bg = '#3a2c2a'
    stage_floor(bg, None, 1.6)
    three_point(k=200, f=60, r=340)
    spot('focoS7', (-0.4, -1.4, 4.0), (-0.4, 0, 0.6), 1300, '#ffe08a', angle=32, blend=0.5)
    std_cam(0.45, 6.0, 1.3, 1.0, fstop=2.8)
    n = Nico('s7'); n.place(-0.15, 0)
    book = empty('libro')
    rounded_box('tapa', (0.3, 0.07, 0.4), 0.012, mat('tapa', '#3FE6C8', 0.35, coat=0.6), (0, 0, 0), book)
    rounded_box('hojas', (0.28, 0.072, 0.38), 0.004, mat('hojas', '#FBF6EC', 0.7), (0.012, -0.002, 0), book)
    rounded_box('cinta_l', (0.3, 0.075, 0.04), 0.004, mat('rojo', '#F0473E', 0.4), (0, 0, 0.1), book)

    def upd(t):
        n.pose(la=(-40, 120), ra=(40, -120), depth=(45, 45), bob=abs(math.sin(t * 4)) * 0.012, headTilt=math.sin(t * 2) * 3)
        hold_between(n, book, 0.08, -0.16, (math.radians(-8), 0, math.radians(8)))
        n.expr(eyes='happy', mouth='bigsmile', blush=True)
    return upd


# l08 ¿A qué deberías decirle que no? Comenta.
def S8(sp):
    return build_cta(sp, 's8', '#2b2433', '#FF9F43')


if __name__ == '__main__':
    run('c03', dict(S1=S1, S2=S2, S3=S3, S4=S4, S5=S5, S6=S6, S7=S7, S8=S8))
