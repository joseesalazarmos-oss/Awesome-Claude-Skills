"""Partitura sintetizada + foley + voces de "Optimizado" → mix.wav (48 kHz estéreo) + stems/.
Uso (desde la raíz de la biblioteca Lemo-Opuscar): .venv/bin/python <proyecto>/mix.py
Todos los tiempos vienen de events.json (window.EV de film.js). 120 BPM: cada cue empieza en su corte.
Música: theremin + bajo analógico + arpegio cuadrado + caja de ritmos; un cue por mundo; el silencio es el remate."""
import sys, os, json
sys.path.insert(0, os.getcwd())
import numpy as np, soundfile as sf
from core.audio import sfx as X
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from synth import *   # theremin, bass, pluck, pad, rhodes, strings_trem, kick, snare, hat, clap, crash, tom, noise_riser, adsr, saw, sq, M, mf, lp, hp, bp

EVJ = json.load(open(os.path.join(HERE, 'events.json'))); DUR = EVJ['dur']; EV = EVJ['ev']
N = int(DUR * SR); BEAT = .5
ev = lambda ty: [e for e in EV if e['type'] == ty]
CUE = {}
for e in ev('cue'): CUE.setdefault(e['name'], []).append(e)
rs = np.random.default_rng(5)

class Bus:
    def __init__(s): s.b = np.zeros((N, 2))
    def add(s, x, at, g=1., pan=0.):
        st = int(round(at * SR))
        if x.ndim == 1: l, r = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414; x = np.stack([x * l, x * r], 1)
        if st < 0: x = x[-st:]; st = 0
        e = min(N, st + len(x))
        if e > st: s.b[st:e] += x[:e - st] * g
    def cut(s, t0, t1, fade=.006):
        a, b = int(t0 * SR), min(N, int(t1 * SR)); f = int(fade * SR)
        s.b[a:b] = 0
        if a - f > 0: s.b[a - f:a] *= np.linspace(1, 0, f)[:, None]
MUS, FX, VOX, AMB = Bus(), Bus(), Bus(), Bus()

def spring(x, mix=.22):   # reverb de resorte barata: peine con dispersión
    y = np.zeros(len(x) + int(1.2 * SR))
    for d, g in [(.031, .5), (.047, .42), (.071, .35), (.103, .28), (.149, .2), (.21, .14), (.29, .09)]:
        k = int(d * SR); y[k:k + len(x)] += x * g
    y = lp(hp(y, 300), 4500); y[:len(x)] += x * (1 - mix); return y * 1 + 0
def kazoo(d, m, v=1.):
    n = int(d * SR); tn = np.arange(n) / SR; f = mf(m) * (1 + .012 * np.sin(2 * np.pi * 6 * tn))
    x = saw(np.cumsum(f) / SR) + .3 * rs.standard_normal(n) * .2
    return (bp(x, 500, 900) * 1.4 + bp(x, 1100, 1600) + bp(x, 2400, 3000) * .6) * adsr(n, .02, .05, .9, .06, hold=d - .06) * v

# ———————————————————— cues ————————————————————
def drums_bar(t0, beats, v=1., four=True, hats=True, snare_on=(1, 3)):
    for b in range(beats):
        t = t0 + b * BEAT
        if four or b % 2 == 0: MUS.add(kick(.8 * v), t)
        if b % 4 in snare_on: MUS.add(snare(.45 * v), t, pan=.1)
        if hats:
            MUS.add(hat(.25 * v), t, pan=-.3); MUS.add(hat(.18 * v), t + BEAT / 2, pan=-.3)

# 1 · tema (Mi menor, theremin) — entra cuando NORA apaga las alarmas
c = CUE['theme'][0]; t0 = c['t0']
mel = [(0, .5, 'E5'), (.5, .5, 'G5'), (1, .5, 'F#5'), (1.5, 1, 'D#5'), (2.5, .5, 'E5'), (3, .5, 'B4'), (3.5, 1, 'C5'),
       (4.5, .5, 'B4'), (5, .5, 'A4'), (5.5, .5, 'G4'), (6, 1.5, 'F#4'), (7.5, .5, 'B4'), (8, 1.5, 'E5')]
st, x = theremin([(t0 + b * BEAT, d * BEAT, M(n)) for b, d, n in mel], v=.42); MUS.add(spring(x), st, pan=-.15)
for i, n in enumerate(['E2', 'E2', 'C2', 'C2', 'A1', 'A1', 'B1', 'B1', 'E2', 'E2']):
    MUS.add(bass(0, .45, M(n), .5), t0 + i * BEAT)
ARP = {'Em': ['E4', 'G4', 'B4', 'G4'], 'C': ['C4', 'E4', 'G4', 'E4'], 'Am': ['A3', 'C4', 'E4', 'C4'], 'B': ['B3', 'D#4', 'F#4', 'D#4']}
for bar, ch in enumerate(['Em', 'C', 'Am', 'B', 'Em']):
    for k in range(8): MUS.add(pluck(0, .11, M(ARP[ch][k % 4]) + 12, .11), t0 + bar * 2 * BEAT + k * BEAT / 4, pan=.35)
drums_bar(t0, 10, .55, four=False)
MUS.add(noise_riser(1.1, .35), 5.45)
MUS.cut(8.0 - .01, 8.02)

# 2 · oficina (Do mayor, marcha burocrática con arpegio rápido)
c = CUE['office'][0]; t0, t1 = c['t0'], c['t1']; nb = int((t1 - t0) / BEAT)
prog = ['C', 'C', 'F', 'G']; AR2 = {'C': ['C5', 'E5', 'G5', 'E5'], 'F': ['F4', 'A4', 'C5', 'A4'], 'G': ['G4', 'B4', 'D5', 'B4']}
BS = {'C': ['C2', 'G2'], 'F': ['F2', 'C3'], 'G': ['G2', 'D3']}
for b in range(nb):
    ch = prog[(b // 4) % 4]; t = t0 + b * BEAT
    MUS.add(bass(0, .22, M(BS[ch][b % 2]), .5, 700), t)
    for k in range(4): MUS.add(pluck(0, .06, M(AR2[ch][k]), .09, w=.25), t + k * BEAT / 4, pan=.4)
drums_bar(t0, nb, .6)
# sello de oficina: xilófono en cada compás
for b in range(0, nb, 4): MUS.add(xylo(M('G5'), .18), t0 + b * BEAT, pan=-.4)
MUS.cut(t1 - .01, t1 + .3)

# 3 · ametralladora: el mismo stinger, cada vez más corto, sobre el color de cada mundo
STING = ['C5', 'Eb5', 'G5', 'C6']
for e in CUE['sting']:
    t0, t1, k = e['t0'], e['t1'], e['k']; sc = [1, .66, .4][k]
    for i, n in enumerate(STING): MUS.add(brass(.16 * sc, [M(n), M(n) - 12], .5), t0 + i * .16 * sc)
    if k == 0: MUS.add(crash(.3, 1.0), t0 + 4 * .16 * sc)
    if k == 0:   # gimnasio: surf veloz
        for b in range(int((t1 - t0) / (BEAT / 2))): MUS.add(snare(.2) if b % 2 else kick(.6), t0 + b * BEAT / 2)
        for i, n in enumerate(['E3', 'G3', 'A3', 'B3', 'D4', 'E4', 'G4', 'A4']): MUS.add(pluck(0, .08, M(n), .14, w=.45, cut=2500), t0 + .7 + i * .07, pan=-.3)
    elif k == 1:   # meditación agresiva: cuenco + tambor de guerra
        MUS.add(pad(1.0, [M('D4'), M('A4')], .18, 1200, .05), t0)
        MUS.add(tom(40, .6), t0 + .02); MUS.add(tom(38, .5), t0 + .2)
    else:   # bandeja: trémolo de pánico
        MUS.add(strings_trem(1.15, [M('C4'), M('F#4'), M('C5')], .14, rise=1), t0)
    MUS.cut(t1 - .01, t1 + .02)

# 4 · pánico → CORTE A SILENCIO (sin colas)
c = CUE['panic'][0]; t0, t1 = c['t0'], c['t1']
MUS.add(strings_trem(t1 - t0, [M('C4'), M('F#4'), M('C5'), M('F#5')], .35, rise=3), t0)
for b in range(int((t1 - t0) / (BEAT / 4))): MUS.add(snare(.1 + .25 * b / 16), t0 + b * BEAT / 4, pan=.1)
MUS.cut(t1, t1 + 6.0)

# 5 · un solo acorde de Rhodes cuando aparece el bloque vacío
c = CUE['chord'][0]
for n in ['C3', 'G3', 'B3', 'D4', 'E4']: MUS.add(rhodes(2.6, M(n), .16), c['t0'], pan=(M(n) - 60) / 30)

# 6 · tierno (Do mayor, theremin suave sin batería) — se corta en seco con el post-it
c = CUE['tender'][0]; t0 = c['t0']
mel = [(0, 1, 'E5'), (1, 1, 'G5'), (2, 2, 'A5'), (4, 1, 'G5'), (5, 1, 'E5'), (6, 2, 'D5')]
st, x = theremin([(t0 + b * BEAT, d * BEAT, M(n)) for b, d, n in mel], vib=.22, v=.3); MUS.add(spring(x, .3), st, pan=-.1)
for i, ch in enumerate([['C3', 'E4', 'G4', 'B4'], ['A2', 'E4', 'G4', 'C5']]):
    for n in ch: MUS.add(rhodes(1.9, M(n), .1), t0 + i * 2.0)
slap = ev('slap')[0]['t']
MUS.cut(slap, slap + 1.2)
mel2 = [(0, 1, 'D5'), (1, 1, 'E5'), (2, 3, 'C5')]
st, x = theremin([(slap + 1.25 + b * BEAT, d * BEAT, M(n)) for b, d, n in mel2], vib=.22, v=.22); MUS.add(spring(x, .3), st, pan=-.1)

# 7 · final: golpe por letra + tema en mayor + kazoo
c = CUE['finale'][0]; t0 = c['t0']
for e in ev('letter'): MUS.add(tom(45 + e['k'] * 2, .5), e['t']); MUS.add(hat(.3, True), e['t'], pan=.3)
fin = [(0, .5, 'E5'), (.5, .5, 'G5'), (1, .5, 'F#5'), (1.5, .5, 'A5'), (2, 1.5, 'G5'), (4, 1, 'E5'), (5, 2, 'C6')]
st, x = theremin([(t0 + 1.0 + b * BEAT, d * BEAT, M(n)) for b, d, n in fin], v=.34); MUS.add(spring(x), st, pan=-.15)
for i, n in enumerate(['C2', 'C2', 'A1', 'A1', 'F1', 'F1', 'G1', 'G1', 'C2']): MUS.add(bass(0, .42, M(n), .42), t0 + 1.0 + i * BEAT)
drums_bar(t0 + 1.0, 8, .45)
close = ev('portalClose')[0]['t']
MUS.add(kazoo(.18, M('G4'), .4), close + .3); MUS.add(kazoo(.5, M('C5'), .45), close + .5)
for n in ['C3', 'E4', 'G4', 'C5']: MUS.add(rhodes(.6, M(n), .14), close + .5)
MUS.add(crash(.35, 1.2), close + .5)

# ———————————————————— foley ————————————————————
def env_lin(n, a, r): e = np.ones(n); A, R = int(a * SR), int(r * SR); e[:A] = np.linspace(0, 1, A) if A else 1; e[n - R:] *= np.linspace(1, 0, R) if R else 1; return e
def alarm_bell(d, f, v):
    n = int(d * SR); tn = np.arange(n) / SR; strike = (np.sin(2 * np.pi * 24 * tn) > 0).astype(float)
    x = (np.sin(2 * np.pi * f * tn) + .5 * np.sin(2 * np.pi * f * 2.76 * tn) + .2 * np.sin(2 * np.pi * f * 5.4 * tn)) * (.6 + .4 * strike)
    return x * env_lin(n, .005, .03) * v
def portal_open(v=1.):
    n = int(1.2 * SR); tn = np.arange(n) / SR
    boom = np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-tn / .08)) / SR) * np.exp(-tn / .35)
    sweep = noise_riser(1.2, 1)[::-1] * .5
    swirl = np.sin(2 * np.pi * np.cumsum(300 + 900 * tn) / SR) * np.exp(-tn / .5) * .25
    return (boom + sweep + swirl) * v
def portal_hum(d, v=1.):
    n = int(d * SR); tn = np.arange(n) / SR
    return (np.sin(2 * np.pi * 110 * tn) + np.sin(2 * np.pi * 111.7 * tn) + .4 * np.sin(2 * np.pi * 330 * tn)) * (.7 + .3 * np.sin(2 * np.pi * 3 * tn)) * env_lin(n, .2, .2) * .12 * v
def swirl(d=.4, v=1.):
    n = int(d * SR); x = rs.standard_normal(n); y = np.zeros(n)
    for i in range(0, n, 512): f = 400 * (6000 / 400) ** (i / n); y[i:i + 512] = bp(x[max(0, i - 4096):i + 512], f * .7, min(f * 1.5, 20000))[-len(x[i:i + 512]):]
    return y * np.sin(np.pi * np.arange(n) / n) * v
def blip(f=1400, v=1.):
    n = int(.07 * SR); tn = np.arange(n) / SR; return sq(f * tn, .5) * np.exp(-tn / .02) * .25 * v
def motor(d, v=1., f0=90, f1=160):
    n = int(d * SR); tn = np.arange(n) / SR; f = f0 + (f1 - f0) * tn / d
    return lp(saw(np.cumsum(f) / SR), 900) * env_lin(n, .05, .08) * .3 * v
def servo(d, v=1.):
    n = int(d * SR); tn = np.arange(n) / SR; f = 420 + 300 * np.sin(np.pi * tn / d)
    return bp(sq(np.cumsum(f) / SR, .3), 300, 3000) * env_lin(n, .02, .04) * .14 * v
def gurgle(v=1.):
    n = int(.6 * SR); tn = np.arange(n) / SR; f = 90 + 60 * np.sin(2 * np.pi * 7 * tn) + 40 * tn
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * (np.sin(np.pi * tn / .6)) * (.6 + .4 * (np.sin(2 * np.pi * 13 * tn) > 0)) * .6 * v
def glorp(v=1.):
    n = int(.35 * SR); tn = np.arange(n) / SR; f = 500 * np.exp(-tn / .1) + 120
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tn / .12) * .6 * v + lp(rs.standard_normal(n), 800) * np.exp(-tn / .05) * .3 * v
def coo(v=1.):
    n = int(.55 * SR); tn = np.arange(n) / SR; f = np.where(tn < .25, 380 + 120 * np.sin(np.pi * tn / .25), 360 + 90 * np.sin(np.pi * (tn - .25) / .3))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.abs(np.sin(np.pi * tn / .275)) * .35 * v
def fwip(v=1.): return swirl(.15, .5 * v)
def slap(v=1.):
    n = int(.12 * SR); tn = np.arange(n) / SR; return (bp(rs.standard_normal(n), 800, 5000) * np.exp(-tn / .02) + np.sin(2 * np.pi * 160 * tn) * np.exp(-tn / .03) * .5) * v
def sip(d, v=1.):
    n = int(d * SR); tn = np.arange(n) / SR; return bp(rs.standard_normal(n), 1500, 6000) * (.4 + .6 * (np.sin(2 * np.pi * 9 * tn) > .3)) * env_lin(n, .05, .1) * .2 * v
def typing(d, v=1.):
    out = np.zeros(int(d * SR)); t = 0
    while t < d - .08:
        c = X.click(1.3 + rs.random() * .6, .5); a = int(t * SR); out[a:a + len(c)] += c[:len(out) - a]; t += .045 + rs.random() * .05
    return out * v
def beep(v=1.): n = int(.15 * SR); tn = np.arange(n) / SR; return sq(2000 * tn) * env_lin(n, .002, .01) * .15 * v
def ding(v=1.): return X.ding(v)

for e in EV:
    ty, t, v = e['type'], e['t'], e.get('v', 1.)
    if ty == 'alarms':
        for i in range(14): FX.add(alarm_bell(e['d'] - rs.random() * .1, 1500 + rs.random() * 1600, .06), rs.random() * .05, pan=rs.uniform(-.8, .8))
    elif ty == 'boing':
        n = int(.35 * SR); tn = np.arange(n) / SR; FX.add(np.sin(2 * np.pi * np.cumsum(180 + 260 * np.abs(np.sin(2 * np.pi * 8 * tn)) * np.exp(-tn / .15)) / SR) * np.exp(-tn / .12) * .5 * v, t)
    elif ty == 'sheet': FX.add(swirl(.25, .25), t)
    elif ty == 'motor': FX.add(motor(e['d'], v), t, pan=.4)
    elif ty == 'thud': FX.add(X.thump(.6 * v), t)
    elif ty == 'click': FX.add(X.click(1., .7 * v), t, pan=.3)
    elif ty == 'tic': FX.add(blip(900, .6), t, pan=-.2)
    elif ty == 'servo': FX.add(servo(e['d'], v), t, pan=.2)
    elif ty == 'portalOpen': FX.add(portal_open(.8 * v), t)
    elif ty == 'portalSoft': FX.add(swirl(.8, .25), t); FX.add(portal_hum(1.1, .5), t + .1)
    elif ty == 'portalHum': FX.add(portal_hum(e['d'], v), t)
    elif ty == 'portalClose': FX.add(swirl(.3, .4)[::-1], t)
    elif ty == 'suck': FX.add(swirl(.45, .5 * v)[::-1], t)
    elif ty == 'whooshBig': FX.add(swirl(.32, .8), t)
    elif ty == 'portalWhoosh': FX.add(swirl(.36, .55), t)
    elif ty == 'softWhoosh': FX.add(swirl(.6, .25), t)
    elif ty == 'typing': FX.add(typing(e['d'], .5), t, pan=-.2)
    elif ty == 'thump': FX.add(X.thump(.35 * v), t, pan=rs.uniform(-.5, .5))
    elif ty == 'gurgle': FX.add(gurgle(.8), t)
    elif ty == 'treadmill': FX.add(motor(e['d'], .7, 140, 320), t)
    elif ty == 'ding': FX.add(ding(.5), t)
    elif ty == 'beep': FX.add(beep(1.), t, pan=.4)
    elif ty == 'glorp': FX.add(glorp(.8), t, pan=.2)
    elif ty == 'chomp': FX.add(X.clack(.6, v), t, pan=.2)
    elif ty == 'pop': FX.add(X.pop(.4 * v), t, pan=rs.uniform(-.6, .6))
    elif ty == 'blip': FX.add(blip(1300, v), t, pan=.25)
    elif ty == 'coo': FX.add(coo(.8), t, pan=-.5)
    elif ty == 'fwip': FX.add(fwip(1.), t)
    elif ty == 'slap': FX.add(slap(1.), t, pan=.2)
    elif ty == 'sip': FX.add(sip(e['d'], 1.), t, pan=-.1)
    elif ty == 'hum':   # el silencio: solo zumbido de fluorescente
        n = int(e['d'] * SR); tn = np.arange(n) / SR
        AMB.add((np.sin(2 * np.pi * 120 * tn) * .5 + np.sin(2 * np.pi * 240 * tn) * .25 + lp(rs.standard_normal(n), 400) * .1) * env_lin(n, .01, .3) * .02, t)

# ambientes por mundo
for e in ev('amb'):
    w, t, d = e['w'], e['t'], e['d']; n = int(d * SR); tn = np.arange(n) / SR
    if w == 'park':
        x = lp(rs.standard_normal(n), 500) * .02
        for k in range(int(d * 1.2)):
            tb = rs.random() * (d - .4); a = int(tb * SR); m = int(.12 * SR); f = 3000 + rs.random() * 1500
            x[a:a + m] += np.sin(2 * np.pi * np.cumsum(f + 800 * np.sin(np.pi * np.arange(m) / m)) / SR) * np.sin(np.pi * np.arange(m) / m) * .03
        AMB.add(x * env_lin(n, .3, .3), t, pan=-.2)
    elif w in ('home', 'prod', 'inbox'):
        AMB.add(lp(rs.standard_normal(n), 300) * .015 * env_lin(n, .05, .05), t)
    elif w == 'zen':
        AMB.add(bp(rs.standard_normal(n), 300, 900) * .02 * env_lin(n, .05, .05), t)

# ———————————————————— voces ————————————————————
for e in ev('vo'):
    y, sr = sf.read(os.path.join(HERE, 'voces', e['id'] + '.wav'))
    if y.ndim > 1: y = y.mean(1)
    VOX.add(y * (.95 if e['who'] == 'NORA' else 1.0), e['t'], pan=-.08 if e['who'] == 'TOÑO' else .08)

# ducking de música y foley bajo la voz
venv = np.abs(VOX.b).mean(1); k = int(.12 * SR); venv = np.convolve(venv, np.ones(k) / k, 'same')
on = np.clip(venv / (np.percentile(venv[venv > 1e-4], 50) + 1e-9), 0, 1)
k2 = int(.25 * SR); on = np.convolve(on, np.ones(k2) / k2, 'same')
duck = 10 ** (-7 * np.clip(on * 1.4, 0, 1) / 20)
fxduck = 10 ** (-4 * np.clip(on * 1.4, 0, 1) / 20)
mus = MUS.b * duck[:, None] * .55; fx = FX.b * fxduck[:, None] * .8; vox = VOX.b * 1.0; amb = AMB.b
mix = mus + fx + vox + amb
f = int(.45 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
mix = mix / (np.abs(mix).max() + 1e-9) * .89
os.makedirs(os.path.join(HERE, 'stems'), exist_ok=True)
for nm, b in [('musica', mus), ('foley', fx), ('voces', vox), ('ambiente', amb)]: sf.write(os.path.join(HERE, 'stems', nm + '.wav'), b.astype(np.float32), SR)
sf.write(os.path.join(HERE, 'mix.wav'), mix.astype(np.float32), SR)
print('mix.wav', round(len(mix) / SR, 2), 's')
