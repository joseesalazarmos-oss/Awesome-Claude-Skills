"""Partitura + foley + voz de "La torre" → mix.wav (48 kHz).
Uso (desde la raíz de la biblioteca Lemo-Opuscar): .venv/bin/python <proyecto>/mix.py
Foxtrot sinfónico de los años 30 en Si♭ a 120 BPM. Los tiempos de imagen vienen de events.json (window.EV)."""
import sys, os, json
sys.path.insert(0, os.getcwd())
import numpy as np, soundfile as sf, soxr
from core.audio import sampler as S
from core.audio import sfx as X
from core.audio.sfx import SR, add

HERE = os.path.dirname(os.path.abspath(__file__))
EVJ = json.load(open(os.path.join(HERE, 'events.json')))
DUR = EVJ['dur']; EV = EVJ['ev']
def ev(type_): return [e for e in EV if e['type'] == type_]
S.seed(38)

B = .5  # un tiempo
CH = {  # acordes: (bajo raíz, bajo quinta, voicing medio)
    'Bb6': ('Bb1', 'F2', ['D4', 'F4', 'G4']), 'G7': ('G1', 'D2', ['B3', 'D4', 'F4']), 'Cm7': ('C2', 'G2', ['Bb3', 'Eb4', 'G4']),
    'F7': ('F1', 'C2', ['A3', 'C4', 'Eb4']), 'Eb6': ('Eb2', 'Bb2', ['C4', 'Eb4', 'G4']), 'Dm7': ('D2', 'A2', ['C4', 'F4', 'A4']),
}
WALK = {'Bb6': ['Bb1', 'D2', 'F2', 'G2'], 'G7': ['G1', 'B1', 'D2', 'F2'], 'Cm7': ['C2', 'Eb2', 'G2', 'Bb2'], 'F7': ['F1', 'A1', 'C2', 'Eb2'],
        'Eb6': ['Eb2', 'G2', 'Bb2', 'C3'], 'Dm7': ['D2', 'F2', 'A2', 'C3']}
E = []  # (t, inst, pitch, dur, vel, pan[, gain])

def stride(t0, chord, vel=.5, beats=4):
    lo, fi, mid = CH[chord]
    for k in range(beats):
        t = t0 + k * B
        if k % 2 == 0: E.append((t, 'piano', (lo if k == 0 else fi).replace('1', '2'), .45, vel * .95, -.15))
        else:
            for p in mid: E.append((t, 'piano', p, .32, vel * .7, -.05))
def walk(t0, chord, vel=.55, beats=4):
    for k in range(beats): E.append((t0 + k * B, 'contrabass_pizz', WALK[chord][k % 4], .45, vel, .1))
def brushes(t0, beats=4, vel=.22, hat=.12):
    for k in range(beats):
        t = t0 + k * B
        if k % 2: E.append((t, 'snare', 'on', None, vel, .2))
        E.append((t, 'hihat', 'closed', None, hat, .3)); E.append((t + B * .66, 'hihat', 'closed', None, hat * .6, .3))  # ligera síncopa
def melody(inst, t0, notes, vel=.45, pan=-.25, gain=1.0):
    t = t0
    for p, beats in notes:
        if p: E.append((t, inst, p, beats * B * .92, vel, pan, gain))
        t += beats * B

IGN = ev('ignite')[0]['t']; FLOORS = [e['t'] for e in ev('floor')]; TICKS = [e['t'] for e in ev('tick')]
LET = [e['t'] for e in ev('letter')]; SPIRE = ev('spire')[0]['t']; SHUT = ev('doorshut')[0]['t']; OPENS = [e['t'] for e in ev('dooropen')]

# A · 0–4 s: misterio. Trémolo suave, arpa al encenderse, clarinete que sube con la línea dorada y cae en el corte
E.append(dict(t=.3, inst='violins_trem', pitch='F4', dur=3.9, vel=.22, pan=-.3, attack=.8))
E.append(dict(t=.3, inst='violins_trem', pitch='Bb3', dur=3.9, vel=.2, pan=.3, attack=.8))
for i, p in enumerate(['Bb4', 'D5', 'F5', 'Bb5']): E.append((IGN + i * .09, 'harp', p, 1.5, .4, .2))
E.append((IGN, 'contrabass_pizz', 'Bb1', 1, .5, 0)); E.append((2.5, 'contrabass_pizz', 'F1', 1, .4, 0))
for i, p in enumerate(['F4', 'G4', 'A4', 'Bb4', 'C5', 'D5', 'Eb5', 'E5', 'F5']): E.append((2.4 + i * .135, 'clarinet', p, .16, .3 + i * .03, -.2))
# B · 4–10 s: entra el piano stride con escobillas; el clarinete planta el tema
for p in ['Bb2', 'Bb3', 'D4', 'F4']: E.append((4.0, 'piano', p, 1.2, .62, 0))
E.append((4.0, 'trombone', 'Bb2', .8, .45, .25))
stride(4.0 + 2 * B, 'Bb6', .42, beats=2); stride(6.0, 'G7', .45); stride(8.0, 'Cm7', .45, 2); stride(9.0, 'F7', .48, 2)
for t in np.arange(4.0, 10.0, 2.0): brushes(t, vel=.12, hat=.08)
melody('clarinet', 5.0, [('F4', 1), ('G4', 1), ('Bb4', 1), ('D5', 1), ('C5', 2), ('Bb4', 1), ('G4', 1), ('F4', 2)], vel=.42)
# C · 10–22 s: foxtrot completo; una campana tubular por piso (sube con la torre)
prog = ['Bb6', 'Eb6', 'Bb6', 'G7', 'Cm7', 'F7']
for b, c in enumerate(prog):
    t0 = 10.0 + 2 * b; stride(t0, c, .45); walk(t0, c, .55); brushes(t0, vel=.22, hat=.12)
for i, t in enumerate(FLOORS): E.append((t, 'tubular_bells', ['F4', 'G4', 'A4', 'Bb4', 'C5', 'D5'][i], 3.0, .55, -.1 + .04 * i))
melody('trumpet_mute', 14.0, [('D5', 1), ('C5', 1), ('Bb4', 2)], vel=.4, pan=.3)
melody('trumpet_mute', 18.0, [('Eb5', 1), ('D5', 1), ('C5', 1), ('A4', 1)], vel=.4, pan=.3)
# 22: último piso → acorde, el plano se abre; 23.0–23.5 ráfaga de cuerdas mientras cierran las puertas; luego silencio
for p in ['Bb1', 'Bb2', 'F3', 'D4', 'F4', 'Bb4']: E.append((22.0, 'piano', p, 1.0, .6, 0))
E.append((22.0, 'trombone', 'Bb2', .9, .5, .25)); E.append((22.0, 'contrabass_pizz', 'Bb1', 1, .6, 0))
for i, p in enumerate(['F4', 'G4', 'A4', 'Bb4', 'C5', 'D5', 'Eb5', 'F5']): E.append((23.0 + i * .055, 'violins', p, .09, .5, 0))
E.append((SHUT, 'contrabass_pizz', 'Bb1', .5, .55, 0))
# D · 26.5–34 s: tutti. Una nota de glockenspiel por letra; tema completo en trompeta con sordina + saxo
LETN = ['Bb5', 'C6', 'D6', 'Eb6', 'F6', 'G6', 'Bb6']
for t, p in zip(LET, LETN): E.append((t, 'glockenspiel', p, 1.2, .55, .15))
T0 = LET[0]
for p in ['Bb1', 'Bb2', 'F3', 'D4', 'F4', 'Bb4']: E.append((T0, 'piano', p, .9, .66, 0))
E.append((T0, 'trombone', 'Bb2', 1.2, .55, .25)); E.append((T0, 'alto_sax', 'D4', 1.2, .45, -.3))
for bar, c in enumerate(['Bb6', 'Eb6', 'Cm7']):
    t0 = T0 + 2 * bar
    stride(t0, c, .5) if bar else stride(t0 + B, c, .5, beats=3)
    walk(t0, c, .6); brushes(t0, vel=.28, hat=.15)
melody('trumpet_mute', T0 + 2 * B, [('F4', 1), ('G4', 1), ('Bb4', 1), ('D5', 1), ('C5', 2), ('Bb4', 1), ('G4', 1), ('Bb4', 1), ('C5', 1), ('D5', 1), ('F5', 1), ('D5', 3)], vel=.5, pan=.25)
melody('alto_sax', T0 + 2 * B, [('D4', 2), ('Eb4', 2), ('C4', 2), ('Bb3', 2), ('D4', 4)], vel=.32, pan=-.3)
for i, p in enumerate(['Bb4', 'C5', 'D5', 'F5', 'G5', 'Bb5', 'C6', 'D6', 'F6', 'G6', 'Bb6']): E.append((SPIRE + i * .055, 'harp', p, 1.6, .45, -.2 + .04 * i))
# acorde final Si♭6/9 que suena hasta el fundido
TF = T0 + 6.0
for p in ['Bb1', 'Bb2', 'F3', 'C4', 'D4', 'G4']: E.append((TF, 'piano', p, 2.6, .55, 0))
E.append(dict(t=TF, inst='violins', pitch='D5', dur=1.8, vel=.35, pan=-.2, attack=.3)); E.append(dict(t=TF, inst='violins', pitch='F5', dur=1.8, vel=.3, pan=.2, attack=.3))
E.append((TF, 'trombone', 'Bb2', 1.6, .42, .25)); E.append((TF, 'tubular_bells', 'Bb4', 3, .45, 0)); E.append((TF, 'contrabass_pizz', 'Bb1', 1.5, .6, 0))

music = S.render(E, dur=DUR)
music = S.room(music, size=.4, mix=.16)

# ---------------- foley ----------------
fx = np.zeros((int(DUR * SR), 2), np.float32)
def hum(d, f=100, v=.05):
    t = X.t_(d); x = (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * 2 * f * t)) * v + X.lp(X.noise(d), 400) * v * .3
    fade = np.minimum(1, np.minimum(t / .2, (d - t) / .4)); return (x * fade).astype(np.float32)
def hiss(d, lo=3000, hi=9000, v=.08, rise=True):
    t = X.t_(d); x = X.bp(X.noise(d), lo, hi) * v * ((t / d) if rise else 1) * np.minimum(1, (d - t) / .05); return x.astype(np.float32)
add(fx, X.ignite(.9), IGN, .8); add(fx, X.click(.8, .7), IGN - .02, .6)
add(fx, hum(3.5, 100, .035), IGN, 1.0)
add(fx, hiss(1.2, 2500, 8000, .06), 2.3, 1.0)                        # la línea dorada se graba
add(fx, hiss(3.0, 4000, 11000, .035, rise=False), 4.0, 1.0)          # la torre se dibuja
wind = X.lp(X.brown(DUR - 4), 900).astype(np.float32) * .05
tw = 4.0 + np.arange(len(wind)) / SR; wind *= np.interp(tw, [23.4, 23.9, 26.2, 26.6], [1, .25, .25, 1])
add(fx, wind, 4.0, 1.0)  # viento / ciudad lejana (casi se apaga en el silencio)
for i, t in enumerate(FLOORS):
    add(fx, X.whoosh(1.3, .35), t - 1.4, .5, 0)                         # la luz sube
    add(fx, X.clack(.8 + .05 * i, .5), t - 1.4, .45, -.2)               # relé al empezar el piso
    add(fx, X.ignite(.5), t, .45, .2)                                    # el piso queda encendido
add(fx, X.whoosh(.5, .6), SHUT - .5, .7); add(fx, X.thump(.9, 60), SHUT, .9); add(fx, X.clack(.6, .8), SHUT, .7)
add(fx, X.whoosh(.4, .5), OPENS[0], .5)
add(fx, hum(2.6, 100, .03), 23.9, 1.0)                                # silencio: solo zumbido y tic
for t in TICKS: add(fx, X.click(1.6, .8), t, .75, .1)
add(fx, X.ding(.45), TICKS[-1] + .05, .35)
add(fx, X.whoosh(.5, .55), OPENS[1], .55)
for i, t in enumerate(LET): add(fx, X.ignite(.7), t, .55, -.3 + .1 * i); add(fx, X.clack(1.1, .5), t - .01, .4, -.3 + .1 * i)
add(fx, X.whoosh(.7, .4), SPIRE, .4)

# ---------------- voz ----------------
def vo(name):
    x, sr = sf.read(os.path.join(HERE, 'voces', name + '.wav'), dtype='float32')
    if x.ndim > 1: x = x.mean(1)
    return soxr.resample(x, sr, SR).astype(np.float32)
voice = np.zeros_like(fx)
v3 = vo('vo3')
cut = lambda a, b: v3[int(a * SR):int(b * SR) if b else None]
PLACE = [('vo1', .8, None), ('vo2', 4.7, None), (None, 11.55, cut(0, .95)), (None, 13.25, cut(.95, 2.45)), (None, 15.0, cut(2.45, None)), ('vo4', 18.2, None), ('vo5', 29.9, None)]
for name, t, x in PLACE:
    x = vo(name) if name else x
    n = int(.012 * SR); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
    add(voice, X.compress(x, .3, 3), t, 1.3 if t > 29 else 1.05)
# ducking: música −9 dB bajo la voz
env = np.abs(voice).max(1); k = int(.12 * SR); env = np.convolve(env, np.ones(k) / k, 'same'); env = np.clip(env / (env.max() * .25 + 1e-9), 0, 1)
dB = np.where(np.arange(len(env)) / SR > 29, -16, -9)  # más bajo en el tutti final
duck = 1 - (1 - 10 ** (dB / 20)) * env
music = music[:len(fx)] * duck[:, None]
# fundido final
fade = np.ones(len(fx)); n0 = int((DUR - .8) * SR); fade[n0:] = np.linspace(1, 0, len(fx) - n0)
mix = (music * .9 + fx * .8 * 10 ** (-6 / 20) * 2 + voice) * fade[:, None]
mix = X.limit(mix, .95)
sf.write(os.path.join(HERE, 'mix.wav'), mix, SR)
print('mix.wav', round(len(mix) / SR, 2), 's · peak', round(float(np.abs(mix).max()), 3))
print('créditos:', end=' '); print('\n'.join(S.credits(sorted({e[1] if isinstance(e, tuple) else e['inst'] for e in E}))) + '\n')
