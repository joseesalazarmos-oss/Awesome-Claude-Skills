#!/usr/bin/env python3
"""Banda sonora de "Modo Enfoque — Ep. 8: Deja de compararte": música sintetizada + efectos + voz, sincronizado con el timeline.

Uso (desde modo-enfoque/):  python3 tools/banda_sonora_ep8.py
Requiere build/ep8_voz.wav (tools/voces.py) y build/sfx_ep8/*.mp3 (efectos de Epidemic Sound vía Higgsfield).
Salida: build/ep8_mix.wav
"""
import json, os, subprocess
import numpy as np

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
B = os.path.join(BASE, 'build')
SR = 44100
TL = json.load(open(os.path.join(BASE, 'remotion', 'src', 'ep8_timeline.json')))
LN = {l['id']: l for l in TL['lines']}
D = TL['duration'] + 1.6
N = int(D * SR)
rng = np.random.default_rng(3)
mus = np.zeros((N, 2)); sfx = np.zeros((N, 2))


def W(lid, i):  # tiempo absoluto de la palabra i de la frase lid
    return LN[lid]['words'][i]['t']


def cut(lid):  # inicio de plano (como en Ep8.tsx)
    return 0 if lid == 'l01' else round((LN[lid]['start'] - 0.12) * 30) / 30


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


def add(buf, at, x, v=1.0, pan=0.0):
    if x.ndim == 1:
        x = np.stack([x * (1 - max(0, pan)), x * (1 + min(0, pan))], 1)
    a = int(at * SR); b = min(N, a + len(x))
    if b > a > -1:
        buf[a:b] += v * x[:b - a]


NOTE = lambda n: 440 * 2 ** ((n - 69) / 12)


def piano(f, d=2.5, v=1.0):
    t = np.arange(int(d * SR)) / SR
    x = sum(h * np.sin(2 * np.pi * f * k * t * (1 + 0.0004 * k)) * np.exp(-t * (1.6 + 1.2 * k))
            for k, h in zip(range(1, 6), (1, .45, .22, .1, .05)))
    att = np.minimum(1, t / 0.004)
    return v * x * att


def pad(notes, d, v=1.0):
    t = np.arange(int(d * SR)) / SR
    x = np.zeros_like(t)
    for n in notes:
        for det in (-0.12, 0.0, 0.11):
            f = NOTE(n + det)
            x += np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) + 0.12 * np.sin(2 * np.pi * 3 * f * t)
    env = np.minimum(1, t / 1.2) * np.minimum(1, (d - t) / 1.2)
    return v * x * env / (len(notes) * 3)


def kick():
    t = np.arange(int(.35 * SR)) / SR
    return np.sin(2 * np.pi * np.cumsum(50 + 90 * np.exp(-t * 30)) / SR) * np.exp(-t * 9)


def noise(d, lo, hi):
    x = rng.standard_normal(int(d * SR)); F = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    F[(fr < lo) | (fr > hi)] = 0; y = np.fft.irfft(F, len(x)); return y / (np.abs(y).max() + 1e-9)


def snare():
    t = np.arange(int(.25 * SR)) / SR
    return (0.7 * noise(.25, 1200, 8000) + 0.4 * np.sin(2 * np.pi * 190 * t)) * np.exp(-t * 18)


def hat():
    t = np.arange(int(.06 * SR)) / SR
    return noise(.06, 6000, 14000) * np.exp(-t * 70)


CH = {'Am': [57, 60, 64], 'F': [53, 57, 60], 'C': [48, 55, 60, 64], 'G': [55, 59, 62], 'Em': [52, 55, 59],
      'Fmaj7': [53, 57, 60, 64], 'Dm': [50, 53, 57]}
BEAT = 60 / 80; BAR = 4 * BEAT


def section(a, b, prog, piano_v, pad_v, arp=True, drums=0, hats=False, bass=0.0):
    x, k = a, 0
    while x < b - 0.1:
        ch = CH[prog[k % len(prog)]]
        dur = min(BAR, b - x)
        add(mus, x, pad([n + 12 for n in ch], dur + 0.8), pad_v, 0.0)
        if bass:
            add(mus, x, piano(NOTE(ch[0] - 12), dur, 1), bass)
        if arp:
            seq = [0, 1, 2, 1, 0, 2, 1, 2]
            for i, s in enumerate(seq):
                at = x + i * BEAT / 2
                if at >= b: break
                n = ch[s % len(ch)] + 12
                add(mus, at, piano(NOTE(n), 2.2), piano_v * (1.0 if i % 4 == 0 else 0.7), (-0.3, 0.3)[i % 2])
        if drums:
            for i in range(4):
                at = x + i * BEAT
                if at >= b: break
                if i in (0, 2): add(mus, at, kick(), drums)
                if i in (1, 3): add(mus, at, snare(), drums * 0.45)
                if hats:
                    add(mus, at + BEAT / 2, hat(), drums * 0.22, 0.4)
                    add(mus, at, hat(), drums * 0.15, -0.4)
        x += BAR; k += 1


def pop(f0=500):
    t = np.arange(int(.12 * SR)) / SR
    return np.sin(2 * np.pi * np.cumsum(f0 + 900 * t / .12) / SR) * np.exp(-t * 25)


def click():
    t = np.arange(int(.03 * SR)) / SR
    return noise(.03, 2000, 9000) * np.exp(-t * 150)


def fade(x, d):
    x = x[: int(d * SR)].copy(); n = int(0.05 * SR); x[-n:] *= np.linspace(1, 0, n)[:, None]; return x


def pop(f0=500):
    t = np.arange(int(.12 * SR)) / SR
    return np.sin(2 * np.pi * np.cumsum(f0 + 900 * t / .12) / SR) * np.exp(-t * 25)


def click():
    t = np.arange(int(.03 * SR)) / SR
    return noise(.03, 2000, 9000) * np.exp(-t * 150)


def fade(x, d):
    x = x[: int(d * SR)].copy(); n = int(0.05 * SR); x[-n:] *= np.linspace(1, 0, n)[:, None]; return x


# ---------- música ----------
section(0.0, cut('l05'), ['Dm', 'Am', 'Em', 'Am'], 0.13, 0.10)
section(cut('l05'), cut('l08'), ['F', 'C', 'G', 'Am'], 0.12, 0.12, drums=0.18, bass=0.12)
t = np.arange(int(1.3 * SR)) / SR
add(mus, cut('l08') - 1.3, noise(1.3, 300, 9000) * (t / 1.3) ** 2, 0.10)
g = np.ones(N); g[int((cut('l08') - 0.05) * SR): int(cut('l09') * SR)] = 0.0
mus *= g[:, None]
section(cut('l09'), cut('l12'), ['Am', 'F', 'C', 'G'], 0.15, 0.12, bass=0.12)
section(cut('l12'), cut('l16'), ['C', 'G', 'Am', 'F'], 0.17, 0.12, drums=0.3, hats=True, bass=0.15)
section(cut('l16'), D - 1.6, ['F', 'G', 'C', 'Am'], 0.18, 0.14, drums=0.34, hats=True, bass=0.15)
for k, n in enumerate([48, 55, 60, 64, 67, 72]):
    add(mus, D - 1.8 + k * 0.04, piano(NOTE(n), 3.0), 0.16)

# ---------- efectos ----------
fx = {k: load(os.path.join(B, 'sfx_ep8', f'{k}.mp3')) for k in ('whoosh', 'pop', 'rec', 'trash', 'zipper', 'laugh', 'whisper', 'chain', 'stamp', 'applause', 'boom', 'chime', 'curtain')}
def seg(x, d, fi=0.3, fo=0.5, off=0.0):
    x = x[int(off * SR): int((off + d) * SR)].copy()
    while len(x) < int(d * SR) - 10:
        x = np.concatenate([x, x[: int(d * SR) - len(x)]])
    n = len(x)
    e = np.minimum(1, np.minimum(np.arange(n) / (fi * SR), (n - np.arange(n)) / (fo * SR)))
    return x * e[:, None]
P = lambda: fx['pop'][: int(0.4 * SR)]

for lid in ['l02', 'l03', 'l04', 'l05', 'l06', 'l07', 'l09', 'l10', 'l11', 'l12', 'l13', 'l14', 'l15', 'l16', 'l17', 'l18', 'l19']:
    add(sfx, cut(lid) - 0.12, fx['whoosh'], 0.28)
# G1
add(sfx, W('l01', 6) - 0.1, seg(fx['rec'], 0.8, 0.01, 0.2), 0.4)
add(sfx, W('l01', 9) + 0.05, fx['trash'], 0.6)
# G2
add(sfx, W('l02', 5) - 0.05, fx['chime'], 0.35)
add(sfx, W('l02', 8) + 0.15, fx['zipper'], 0.6)
# G3 / G4: murmullos y risas
add(sfx, cut('l03'), seg(fx['whisper'], cut('l05') - cut('l03'), 0.8, 0.6, 3.0), 0.22)
for i in (2, 3, 7, 9):
    add(sfx, W('l03', i) - 0.05, P(), 0.25, (-0.3, 0.3, -0.3, 0.3)[(2, 3, 7, 9).index(i)])
add(sfx, W('l04', 6) - 0.1, seg(fx['laugh'], 3.0, 0.05, 0.8), 0.4)
# G5 telón
add(sfx, cut('l05') + 0.1, seg(fx['curtain'], 2.0, 0.1, 0.6, 1.0), 0.45)
# G6 / G7
for i in range(4):
    add(sfx, W('l06', 1) + i * 0.25, P(), 0.18, (-0.4, -0.15, 0.15, 0.4)[i])
for at in (W('l07', 3) - 0.05, W('l07', 7) - 0.05, W('l07', 10) + 0.2):
    add(sfx, at, P(), 0.28)
# G8 ESCUCHA ESTO
add(sfx, W('l08', 0) - 0.05, fx['boom'], 0.6)
# G9 cadena
add(sfx, cut('l09'), seg(fx['chain'], cut('l10') - cut('l09'), 0.3, 0.4, 2.0), 0.35)
add(sfx, W('l09', 11) - 0.05, P(), 0.3)
# G10
add(sfx, W('l10', 0), P(), 0.28)
add(sfx, W('l10', 2) - 0.05, fx['chime'], 0.35)
add(sfx, W('l10', 4) - 0.05, P(), 0.28)
add(sfx, W('l10', 8) - 0.05, fx['stamp'], 0.7)
# G11
add(sfx, W('l11', 4) - 0.15, seg(fx['laugh'], W('l11', 8) - W('l11', 4) + 0.3, 0.05, 0.4, 0.5), 0.35)
# G12 / G13
add(sfx, W('l12', 5), P(), 0.3)
add(sfx, W('l12', 10) - 0.05, fx['stamp'], 0.7)
add(sfx, W('l13', 6) - 0.05, fx['chime'], 0.35)
add(sfx, W('l13', 6) - 0.05, seg(fx['applause'], 2.0, 0.1, 0.8), 0.22)
# G14 / G15
for i in range(3):
    add(sfx, cut('l14') + 0.3 + i * 0.18, P(), 0.2)
add(sfx, W('l14', 5), fx['chime'], 0.3)
add(sfx, W('l15', 3), P(), 0.28)
add(sfx, W('l15', 6) - 0.05, fx['chime'], 0.35)
# G16
add(sfx, W('l16', 3) - 0.05, P(), 0.25)
add(sfx, W('l16', 12) - 0.05, fx['chime'], 0.4)
add(sfx, W('l16', 12), seg(fx['applause'], 2.0, 0.1, 0.8), 0.2)
# G17
for i in range(3):
    add(sfx, cut('l17') + 0.2 + i * 0.3, P(), 0.2)
    add(sfx, W('l17', 6) + i * 0.1, P(), 0.2)
add(sfx, W('l17', 6) - 0.05, fx['chime'], 0.35)
# G18
add(sfx, W('l18', 0) - 0.05, fx['boom'][: int(1.2 * SR)] * np.linspace(1, 0, int(1.2 * SR))[:, None], 0.35)
add(sfx, W('l18', 1), seg(fx['applause'], 3.2, 0.2, 1.0), 0.35)
# G19
add(sfx, W('l19', 9) - 0.05, P(), 0.3)
add(sfx, LN['l19']['end'] + 0.62, P(), 0.35)

# ---------- voz + mezcla ----------
voz = load(os.path.join(B, 'ep8_voz.wav'))
vz = np.zeros((N, 2)); vz[:min(N, len(voz))] = voz[:N]
env = np.abs(vz[:, 0]); k = int(0.12 * SR)
env = np.minimum(1, np.convolve(env, np.ones(k) / k, 'same') / 0.08)
mix = mus * (1 - 0.5 * env)[:, None] * 0.9 + sfx * 0.8 + vz * 1.0
mix /= np.abs(mix).max() / 0.95
raw = os.path.join(B, 'ep8_mix_raw.wav')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '2', '-i', '-', raw], input=mix.astype(np.float64).tobytes(), check=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), os.path.join(B, 'ep8_mix.wav')], check=True)
print('ok', round(D, 2), 's')
