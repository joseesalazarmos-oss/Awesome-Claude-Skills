import sys, os, time, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib3d import *
sc = reset()
floor_and_wall('#2a2f45', '#1f2436')
n = Nico('n')
n.place(0)
cam = camera((0, -4.2, 1.05), (0, 0, 0.95), lens=50, fstop=5.6)
three_point(target=(0, 0, 1.2))
out = sys.argv[-1]
sets = [
  dict(p=dict(), e=dict(eyes='open', mouth='smile')),
  dict(p=dict(la=(-60, 40), ra=(60, -40)), e=dict(eyes='tired', mouth='smirk', brows='up')),
  dict(p=dict(la=(-150, -170), ra=(150, 170)), e=dict(eyes='wide', mouth='open', brows='up', sweat=True)),
  dict(p=dict(la=(-30, -20), ra=(140, 170)), e=dict(eyes='happy', mouth='bigsmile', blush=True)),
  dict(p=dict(la=(-14, 40), ra=(14, -40), headTilt=6), e=dict(eyes='sad', mouth='frown', brows='sad', tear=0.5)),
  dict(p=dict(), e=dict(eyes='determined', mouth='flat', brows='angry', look=(1, 0))),
]
for i, s in enumerate(sets):
    n.pose(**s['p']); n.expr(**s['e'])
    sc.render.filepath = f'{out}_{i}.png'
    t = time.time(); bpy.ops.render.render(write_still=True); print('TIME', i, round(time.time() - t, 1))
