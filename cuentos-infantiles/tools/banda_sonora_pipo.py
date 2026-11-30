#!/usr/bin/env python3
"""Música alegre sintetizada (ukelele, glockenspiel, bajo) + efectos + voces para "Pipo y la manzana más grande".
Salida: remotion/public/pipo.wav"""
import os, subprocess, wave
import numpy as np

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SR = 44100; D = 60; N = SR * D
t = np.arange(N) / SR; rng = np.random.default_rng(7)
mus = np.zeros(N); sfx = np.zeros(N)
def seg(a, b): return slice(int(a * SR), min(N, int(b * SR)))
def add(buf, at, x, v=1.0):
    a = int(at * SR); b = min(N, a + len(x));
    if b > a: buf[a:b] += v * x[:b - a]
def tone(f, d, dec=4, harm=(1, .3, .1)):
    tt = np.arange(int(d * SR)) / SR
    return sum(h * np.sin(2 * np.pi * f * (k + 1) * tt) for k, h in enumerate(harm)) * np.exp(-tt * dec)
def pluck(f, d=1.2):   # Karplus-Strong (ukelele)
    n = int(d * SR); L = max(2, int(SR / f)); buf = rng.uniform(-1, 1, L); out = np.zeros(n)
    for i in range(n): out[i] = buf[i % L]; buf[i % L] = .5 * (buf[i % L] + buf[(i + 1) % L]) * .996
    return out
def noise(d, lo, hi):
    x = rng.standard_normal(int(d * SR)); F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); F[(f < lo) | (f > hi)] = 0; y = np.fft.irfft(F, len(x)); return y / (np.abs(y).max() + 1e-9)
NOTE = lambda n: 440 * 2 ** ((n - 69) / 12)
CH = {'C': [60, 64, 67], 'G': [55, 59, 62], 'Am': [57, 60, 64], 'F': [53, 57, 60], 'Em': [52, 55, 59], 'Dm': [50, 53, 57]}
BPM = 112; BEAT = 60 / BPM; BAR = 4 * BEAT
pl_cache = {}
def strum(at, chord, v):
    for k, n in enumerate(CH[chord]):
        f = NOTE(n + 12)
        if f not in pl_cache: pl_cache[f] = pluck(f, 1.1)
        add(mus, at + k * .012, pl_cache[f], v)

def section(a, b, prog, mood):
    bar = 0; x = a
    while x < b - .05:
        ch = prog[bar % len(prog)]
        add(mus, x, tone(NOTE(CH[ch][0] - 12), BAR * .9, 2.2, (1, .4, .15)), .32 if mood != 'sad' else .22)   # bajo
        for bt in range(4):
            at = x + bt * BEAT
            if at >= b: break
            if mood == 'happy':
                strum(at, ch, .16 if bt % 2 == 0 else .11); strum(at + BEAT / 2, ch, .07)
                s = seg(at + BEAT / 2, at + BEAT / 2 + .05); sfx[s] += .02 * rng.standard_normal(s.stop - s.start)   # shaker
            elif mood == 'sad':
                if bt % 2 == 0: strum(at, ch, .09)
            else:   # warm
                strum(at, ch, .12)
        if mood != 'sad':   # glockenspiel: arpegio pentatónico sobre el acorde
            for i, step in enumerate([0, 2, 1, 2] if mood == 'happy' else [0, 1, 2, 1]):
                add(mus, x + i * BEAT, tone(NOTE(CH[ch][step] + 24), .8, 6, (1, .0, .25)), .07)
        bar += 1; x += BAR

section(0, 19.7, ['C', 'G', 'Am', 'F'], 'happy')
section(19.7, 31.4, ['Am', 'F', 'Dm', 'Em'], 'sad')
section(31.4, 49.0, ['C', 'G', 'Am', 'F'], 'happy')
section(49.0, 56.6, ['F', 'C', 'G', 'C'], 'warm')
section(56.6, 59.2, ['C', 'G'], 'happy')
add(mus, 59.1, sum(tone(NOTE(n + 12), 1.6, 2.5) for n in CH['C']), .25)
for k, n in enumerate([72, 76, 79, 84]): add(mus, 58.6 + k * .1, tone(NOTE(n + 12), .6, 5, (1, 0, .2)), .12)

# ---- efectos ----
def chime_gliss(at, notes, v=.12, dt=.06):
    for k, n in enumerate(notes): add(sfx, at + k * dt, tone(NOTE(n), .9, 5, (1, 0, .3)), v)
chime_gliss(.15, [84, 88, 91, 96, 100, 103], .1)                     # brillo de la manzana
def boing(at, v=.18):
    tt = np.arange(int(.35 * SR)) / SR; f = 220 + 180 * np.sin(tt * 30) * np.exp(-tt * 8)
    add(sfx, at, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9), v)
boing(.2); boing(4.65)
add(sfx, 4.3, noise(.5, 600, 6000) * np.hanning(int(.5 * SR)), .12)      # whoosh del título
for k in range(6): boing(11.4 + k * .5, .1)                               # vueltas
tt = np.arange(int(2.6 * SR)) / SR; add(sfx, 11.5, np.sin(2 * np.pi * np.cumsum(500 + 500 * tt / 2.6 + 60 * np.sin(tt * 40)) / SR) * .5 * np.hanning(len(tt)), .07)
add(sfx, 16.3, noise(2.3, 1500, 7000) * (.5 + .5 * np.abs(np.sin(np.arange(int(2.3 * SR)) / SR * 38))) * np.hanning(int(2.3 * SR)), .14)   # arbusto
tt = np.arange(int(.18 * SR)) / SR; add(sfx, 18.6, np.sin(2 * np.pi * np.cumsum(300 + 1500 * tt / .18) / SR) * np.exp(-tt * 12), .3)   # ¡pop!
tt = np.arange(int(.9 * SR)) / SR; add(sfx, 18.65, np.sin(2 * np.pi * (60 + 8 * np.sin(tt * 50)) * tt) * np.exp(-tt * 3), .25)          # pancita: grrr
tt = np.arange(int(1.2 * SR)) / SR; add(sfx, 24.15, np.sign(np.sin(2 * np.pi * np.cumsum(330 - 120 * tt / 1.2) / SR)) * np.exp(-tt * 2.5) * .3, .08)   # "wah" triste
for k in range(8): add(sfx, 29.5 + k * .24, tone(1800 if k % 2 else 1400, .05, 60), .1)                    # tic-tac pensando
chime_gliss(31.45, [79, 84, 88], .14, .07)                                                                # ¡idea!
add(sfx, 35.6, noise(.25, 800, 6000) * np.exp(-np.arange(int(.25 * SR)) / SR * 18), .35)                   # crack de la manzana
chime_gliss(37.0, [72, 76], .16); chime_gliss(39.22, [76, 79, 84], .16)                                    # 1… 2
chime_gliss(41.3, [84, 88, 91, 96], .1, .08)                                                              # corazones
for k in range(4):
    for at in (44.8 + k * 1.3, 45.4 + k * 1.3):
        if at < 49: add(sfx, at + .12, noise(.12, 1000, 5000) * np.exp(-np.arange(int(.12 * SR)) / SR * 30), .14)   # ñam
chime_gliss(49.2, [72, 76, 79, 84, 88], .12, .09)                                                         # moraleja
boing(56.7, .12)

# ---- voces ----
V = [(1, .3), (2, 4.3), (3, 11.4), (4, 14.8), (5, 19.9), (6, 24.7), (7, 31.6), (8, 34.2), (9, 41.4), (10, 45.0), (11, 49.3), (12, 57.0)]
voice = np.zeros(N); duck = np.ones(N)
for i, at in V:
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', os.path.join(BASE, 'voces', f'p_l{i}.mp3'), '-af', 'highpass=f=80,acompressor=threshold=-18dB:ratio=2.5,loudnorm=I=-16:TP=-2', '-ar', str(SR), '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    v = np.frombuffer(raw, np.int16).astype(np.float64) / 32768
    a = int(at * SR); b = min(N, a + len(v)); voice[a:b] += v[:b - a]
    r = int(.15 * SR); duck[max(0, a - r):b + r] = np.minimum(duck[max(0, a - r):b + r], .38)
duck = np.convolve(duck, np.ones(int(.12 * SR)) / int(.12 * SR), 'same')
mus = mus / (np.abs(mus).max() + 1e-9) * .5
mix = mus * duck + sfx * (.6 + .4 * duck) + voice * 1.25
fade = np.clip((D - t) / .6, 0, 1); mix *= fade
mix /= np.abs(mix).max() * 1.05
st = np.stack([mix, np.roll(mix, 60)], 1)
dst = os.path.join(BASE, 'remotion', 'public', 'pipo.wav')
with wave.open(dst, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
print('ok', dst)
