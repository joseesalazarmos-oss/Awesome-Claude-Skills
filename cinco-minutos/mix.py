"""Partitura sintetizada + foley + voces de "Cinco minutitos" (Toño y NORA, ep. 2) → mix.wav (48 kHz estéreo) + stems/.
Uso (desde la raíz de la biblioteca Lemo-Opuscar): .venv/bin/python <proyecto>/mix.py
Todos los tiempos vienen de events.json (window.EV de film.js). 120 BPM: cada cue empieza en su corte.
Música: tic-tac, theremin menor, polka de tuba, tres stingers, pánico con corte en seco, rebobinado y amanecer en mayor."""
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

# ———————————————————— cues ————————————————————
def drums_bar(t0, beats, v=1., four=True, hats=True, snare_on=(1, 3)):
    for b in range(beats):
        t = t0 + b * BEAT
        if four or b % 2 == 0: MUS.add(kick(.8 * v), t)
        if b % 4 in snare_on: MUS.add(snare(.45 * v), t, pan=.1)
        if hats:
            MUS.add(hat(.25 * v), t, pan=-.3); MUS.add(hat(.18 * v), t + BEAT / 2, pan=-.3)

# 1 · tema (Mi menor, theremin perezoso) — +5 MIN
c = CUE['theme'][0]; t0, t1 = c['t0'], c['t1']
mel = [(0, 1, 'E5'), (1, .5, 'D5'), (1.5, 1.5, 'B4'), (3, .5, 'G4'), (3.5, 1, 'A4'), (4.5, 1.5, 'B4')]
st, x = theremin([(t0 + .1 + b * BEAT, d * BEAT, M(n)) for b, d, n in mel], vib=.28, v=.34); MUS.add(spring(x), st, pan=-.15)
for i, n in enumerate(['E2', 'E2', 'C2', 'C2', 'A1', 'B1']): MUS.add(bass(0, .45, M(n), .42), t0 + i * BEAT)
for i, ch in enumerate([['E3', 'G3', 'B3'], ['C3', 'E3', 'G3'], ['A2', 'C3', 'E3']]):
    for n in ch: MUS.add(rhodes(1.0, M(n), .07), t0 + i * 1.0, pan=.3)
MUS.cut(t1 - .01, t1 + .02)

# 2 · polka desganada de tuba (Fa mayor) — +5 DÍAS
c = CUE['polka'][0]; t0, t1 = c['t0'], c['t1']; nb = int((t1 - t0) / BEAT) + 1
PB = {'F': ['F2', 'C2'], 'C': ['C2', 'G1']}; PC = {'F': ['A3', 'C4', 'F4'], 'C': ['G3', 'Bb3', 'E4']}
for b in range(nb):
    ch = 'F' if (b // 4) % 2 == 0 else 'C'; t = t0 + b * BEAT
    MUS.add(tuba(0, .3, M(PB[ch][b % 2]), .55), t)
    for n in PC[ch]: MUS.add(pluck(0, .09, M(n), .05, w=.4, cut=2200), t + BEAT / 2, pan=.35)
    if b % 2 == 0: MUS.add(kick(.3), t)
    else: MUS.add(snare(.12), t + BEAT / 2, pan=.1)
pm = [(1, 'C5'), (1.5, 'A4'), (2, 'F4'), (3, 'G4'), (4, 'A4'), (5, 'G4'), (6, 'E4'), (7, 'C4')]
for b, n in pm: MUS.add(kazoo(.28, M(n), .13), t0 + b * BEAT, pan=-.2)
MUS.cut(t1 - .01, t1 + .05)

# 3 · ametralladora: el mismo stinger, cada vez más corto, en el color de cada era
STING = ['F4', 'A4', 'C5', 'F5']
for e in CUE['sting']:
    t0, t1, k = e['t0'], e['t1'], e['k']; sc = [1, .66, .4][k]; up = [0, 3, 6][k]
    for i, n in enumerate(STING): MUS.add(brass(.14 * sc, [M(n) + up, M(n) + up - 12], .45), t0 + .03 + i * .14 * sc)
    MUS.add(tom(40 - 2 * k, .35), t0 + .03)
    if k == 0:   # selva: marimba
        for i, n in enumerate(['C5', 'E5', 'G5', 'E5', 'C6']): MUS.add(xylo(M(n), .1), t0 + .7 + i * .09, pan=-.3)
    elif k == 1: MUS.add(pad(.9, [M('D4'), M('A4')], .1, 1200, .05), t0 + .1)
    else: MUS.add(pad(.9, [M('E3'), M('B3')], .1, 700, .05), t0 + .1)
    MUS.cut(t1 - .01, t1 + .02)

# 4 · pánico de cangrejo → CORTE A SILENCIO (sin colas)
c = CUE['panic'][0]; t0, t1 = c['t0'], c['t1']
MUS.add(strings_trem(t1 - t0, [M('C4'), M('F#4'), M('C5'), M('F#5')], .28, rise=3), t0)
for b in range(int((t1 - t0) / (BEAT / 4))): MUS.add(snare(.08 + .2 * b / 26), t0 + b * BEAT / 4, pan=.1)
MUS.cut(t1, t1 + 5.2)

# 5 · rebobinado: barrido descendente + tic-tac al revés
c = CUE['rewind'][0]; t0, t1 = c['t0'], c['t1']
MUS.add(noise_riser(t1 - t0, .3)[::-1], t0)
for i in range(12): MUS.add(blip(2400 - i * 140, .25), t0 + i * (t1 - t0) / 12, pan=.4 * (-1) ** i)

# 6 · amanecer (Do mayor, el tema en mayor) — se corta cuando Toño se vuelve a acostar
c = CUE['dawn'][0]; t0, t1 = c['t0'], c['t1']
mel = [(1, 1, 'E5'), (2, .5, 'D5'), (2.5, 1.5, 'C5'), (4, .5, 'G4'), (4.5, 1, 'A4'), (5.5, 1.5, 'C5'), (7.5, 1, 'E5'), (8.5, 2, 'G5')]
st, x = theremin([(t0 + b * BEAT, d * BEAT, M(n)) for b, d, n in mel], vib=.22, v=.26); MUS.add(spring(x, .3), st, pan=-.1)
for i, ch in enumerate([['C3', 'E4', 'G4'], ['F2', 'A3', 'C4'], ['A2', 'C4', 'E4'], ['G2', 'B3', 'D4']]):
    for n in ch: MUS.add(rhodes(1.9, M(n), .08), t0 + .5 + i * 1.0, pan=(M(n) - 60) / 30)
fall0 = ev('fall')[0]['t']
MUS.cut(fall0 - .3, t1)
# descenso triste de trombón mientras cae a la cama
for i, n in enumerate(['G3', 'F#3', 'F3', 'E3']): MUS.add(brass(.28 if i < 3 else .7, [M(n)], .2), fall0 + i * .26)

# 7 · final: golpe por letra + tema en mayor + kazoo
c = CUE['finale'][0]; t0 = c['t0']
for e in ev('letter'): MUS.add(tom(45 + (e['k'] % 7) * 2, .4), e['t']); MUS.add(hat(.25, True), e['t'], pan=.3)
fin = [(0, .5, 'E5'), (.5, .5, 'G5'), (1, .5, 'F#5'), (1.5, .5, 'A5'), (2, 1.5, 'G5'), (4, 1, 'E5'), (5, 2, 'C6')]
st, x = theremin([(t0 + 1.4 + b * BEAT, d * BEAT, M(n)) for b, d, n in fin], v=.3); MUS.add(spring(x), st, pan=-.15)
for i, n in enumerate(['C2', 'C2', 'A1', 'A1', 'F1', 'F1', 'G1', 'G1']): MUS.add(bass(0, .42, M(n), .4), t0 + 1.4 + i * BEAT)
drums_bar(t0 + 1.4, 6, .4)
MUS.add(kazoo(.18, M('G4'), .4), t0 + 4.4); MUS.add(kazoo(.45, M('C5'), .45), t0 + 4.6)
for n in ['C3', 'E4', 'G4', 'C5']: MUS.add(rhodes(.6, M(n), .12), t0 + 4.6)
MUS.add(crash(.3, 1.0), t0 + 4.6)

def snore(d, v=1.):
    n = int(d * SR); tn = np.arange(n) / SR; ph = np.clip(tn / d, 0, 1)
    x = bp(rs.standard_normal(n), 90, 500) * (1 + .6 * sq(np.cumsum(28 + 10 * ph) / SR, .5))
    return x * np.sin(np.pi * ph) ** 1.5 * .12 * v
def tick(v=1.):
    n = int(.03 * SR); return hp(rs.standard_normal(n), 2500) * np.exp(-np.arange(n) / SR / .006) * .25 * v
def bubble1(f=500, v=1.):
    n = int(.09 * SR); tn = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(f * (1 + 3 * tn / .09)) / SR) * np.exp(-tn / .03) * .25 * v
def chirp(v=1.):
    m = int(.11 * SR); a = np.arange(m); f = 3000 + rs.random() * 1500
    return np.sin(2 * np.pi * np.cumsum(f + 900 * np.sin(np.pi * a / m)) / SR) * np.sin(np.pi * a / m) * .08 * v

for e in EV:
    ty, t, v = e['type'], e['t'], e.get('v', 1.)
    if ty == 'alarm': FX.add(alarm_bell(e['d'], 2100, .12), t, pan=-.35); FX.add(alarm_bell(e['d'], 2240, .08), t + .01, pan=-.3)
    elif ty == 'tick':
        for i in range(int(e['d'] * 2)):
            if 0 < t + i * .5 < 3.9 or t + i * .5 > 6.6: FX.add(tick(.7 if i % 2 else 1.), t + i * .5, pan=-.35)
    elif ty == 'snore': FX.add(snore(e['d'], v), t, pan=-.2)
    elif ty == 'blip': FX.add(blip(1300 + rs.random() * 300, .5 * v), t, pan=.3)
    elif ty == 'servo': FX.add(servo(e['d'], .7), t, pan=.25)
    elif ty == 'click': FX.add(X.click(1., .7), t, pan=.3)
    elif ty == 'clockWhoosh':
        FX.add(swirl(.34, .55), t)
        for i in range(6): FX.add(tick(.5), t + i * .045, pan=.2)
    elif ty == 'whooshRev': FX.add(swirl(.4, .6)[::-1], t)
    elif ty == 'chew':
        for i in range(int(e['d'] / .32)): FX.add(X.clack(.25, .4), t + i * .32 + rs.random() * .04, pan=-.25)
    elif ty == 'yawn':
        n = int(.6 * SR); tn = np.arange(n) / SR
        FX.add(bp(rs.standard_normal(n), 300, 1200) * np.sin(np.pi * tn / .6) * .05, t, pan=-.2)
    elif ty == 'tic': FX.add(blip(900, .5 * v), t, pan=-.2)
    elif ty == 'creak':
        n = int(.5 * SR); tn = np.arange(n) / SR
        FX.add(bp(saw(np.cumsum(60 + 30 * np.sin(2 * np.pi * 3 * tn)) / SR), 300, 1500) * np.sin(np.pi * tn / .5) * .12, t, pan=-.3)
    elif ty == 'birds':
        for k in range(int(e['d'] * 4)): FX.add(chirp(1.), t + rs.random() * (e['d'] - .2), pan=rs.uniform(-.8, .8))
    elif ty == 'wind':
        n = int(e['d'] * SR); FX.add(bp(rs.standard_normal(n), 400, 1400) * env_lin(n, .2, .3) * .06, t, pan=.4)
    elif ty == 'shutter': FX.add(X.click(1., .8), t, pan=.2); FX.add(X.click(1., .6), t + .06, pan=.2)
    elif ty == 'bubbles':
        for k in range(int(e['d'] * 2.2)): FX.add(bubble1(300 + rs.random() * 500, .35), t + rs.random() * (e['d'] - .1), pan=rs.uniform(-.7, .7))
    elif ty == 'snap':
        for k in range(int(e['d'] / .16)): FX.add(X.clack(.4, .6), t + k * .16, pan=.2 * (-1) ** k)
    elif ty == 'bubble': FX.add(bubble1(420, 1.6 * v), t, pan=.1)
    elif ty == 'rewind': FX.add(motor(e['d'], .4, 400, 80), t)
    elif ty == 'boing':
        n = int(.35 * SR); tn = np.arange(n) / SR; FX.add(np.sin(2 * np.pi * np.cumsum(180 + 260 * np.abs(np.sin(2 * np.pi * 8 * tn)) * np.exp(-tn / .15)) / SR) * np.exp(-tn / .12) * .45 * v, t)
    elif ty == 'jump': FX.add(fwip(1.), t)
    elif ty == 'thud': FX.add(X.thump(.55), t)
    elif ty == 'fall': FX.add(swirl(e['d'], .2)[::-1], t)
    elif ty == 'flop': FX.add(X.thump(.35), t); FX.add(lp(rs.standard_normal(int(.25 * SR)), 600) * np.exp(-np.arange(int(.25 * SR)) / SR / .06) * .2, t)

# ambientes por era
for e in ev('amb'):
    w, t, d = e['w'], e['t'], e['d']; n = int(d * SR)
    if w in ('night', 'min', 'dawn'): AMB.add(lp(rs.standard_normal(n), 300) * .012 * env_lin(n, .05, .05), t)
    elif w == 'days': AMB.add(lp(rs.standard_normal(n), 250) * .018 * env_lin(n, .05, .05), t)
    elif w == 'years': AMB.add(bp(rs.standard_normal(n), 800, 3000) * .01 * env_lin(n, .05, .05), t)
    elif w == 'cent': AMB.add(bp(rs.standard_normal(n), 300, 900) * .02 * env_lin(n, .05, .05), t)
    elif w == 'myr':   # olas sordas de fondo marino (el silencio: solo esto y una burbuja)
        tn = np.arange(n) / SR
        AMB.add(lp(rs.standard_normal(n), 220) * (.6 + .4 * np.sin(2 * np.pi * tn / 3.2)) * .05 * env_lin(n, .05, .3), t)
    if w == 'dawn':
        x = np.zeros(n)
        for k in range(int(d * 1.0)):
            a = int(rs.random() * (n - int(.2 * SR))); c = chirp(.5); x[a:a + len(c)] += c
        AMB.add(x, t, pan=.3)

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
