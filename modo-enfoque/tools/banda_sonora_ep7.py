#!/usr/bin/env python3
"""Banda sonora de "Modo Enfoque — Ep. 7: Deja de compararte": música sintetizada + efectos + voz, sincronizado con el timeline.

Uso (desde modo-enfoque/):  python3 tools/banda_sonora_ep7.py
Requiere build/ep7_voz.wav (tools/voces.py) y build/sfx_ep7/*.mp3 (efectos de Epidemic Sound vía Higgsfield).
Salida: build/ep7_mix.wav
"""
import json, os, subprocess
import numpy as np

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
B = os.path.join(BASE, 'build')
SR = 44100
TL = json.load(open(os.path.join(BASE, 'remotion', 'src', 'ep7_timeline.json')))
LN = {l['id']: l for l in TL['lines']}
D = TL['duration'] + 1.6
N = int(D * SR)
rng = np.random.default_rng(3)
mus = np.zeros((N, 2)); sfx = np.zeros((N, 2))


def W(lid, i):  # tiempo absoluto de la palabra i de la frase lid
    return LN[lid]['words'][i]['t']


def cut(lid):  # inicio de plano (como en Ep7.tsx)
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
section(0.0, cut('l04'), ['Am', 'F', 'C', 'G'], 0.14, 0.09)
section(cut('l04'), cut('l07'), ['Dm', 'Am', 'Em', 'Am'], 0.12, 0.12, drums=0.2, bass=0.12)
t = np.arange(int(1.3 * SR)) / SR
add(mus, cut('l07') - 1.3, noise(1.3, 300, 9000) * (t / 1.3) ** 2, 0.10)
g = np.ones(N); g[int((cut('l07') - 0.05) * SR): int(cut('l08') * SR)] = 0.0
mus *= g[:, None]
section(cut('l08'), cut('l10'), ['C', 'G', 'Am', 'F'], 0.15, 0.12, bass=0.12)
section(cut('l10'), cut('l14'), ['F', 'C', 'G', 'Am'], 0.17, 0.12, drums=0.3, hats=True, bass=0.15)
section(cut('l14'), D - 1.6, ['C', 'G', 'Fmaj7', 'C'], 0.18, 0.14, drums=0.34, hats=True, bass=0.15)
for k, n in enumerate([48, 55, 60, 64, 67, 72]):
    add(mus, D - 1.8 + k * 0.04, piano(NOTE(n), 3.0), 0.16)

# ---------- efectos ----------
fx = {k: load(os.path.join(B, 'sfx_ep7', f'{k}.mp3')) for k in ('whoosh', 'pop', 'alarm', 'notif', 'spray', 'tick', 'domino', 'water', 'pencil', 'birds', 'chime', 'boom')}
def seg(x, d, fi=0.3, fo=0.5, off=0.0):
    x = x[int(off * SR): int((off + d) * SR)].copy()
    while len(x) < int(d * SR) - 10:
        x = np.concatenate([x, x[: int(d * SR) - len(x)]])
    n = len(x)
    e = np.minimum(1, np.minimum(np.arange(n) / (fi * SR), (n - np.arange(n)) / (fo * SR)))
    return x * e[:, None]
P = lambda: fx['pop'][: int(0.4 * SR)]

for lid in ['l02', 'l03', 'l04', 'l05', 'l06', 'l08', 'l09', 'l09b', 'l10', 'l11', 'l12', 'l13', 'l14', 'l15', 'l16', 'l17']:
    add(sfx, cut(lid) - 0.12, fx['whoosh'], 0.3)
# F1: alarma y celular
add(sfx, 0.1, seg(fx['alarm'], W('l01', 10) - 0.3, 0.02, 0.15), 0.35)
add(sfx, W('l01', 13) - 0.05, fx['notif'], 0.4)
# F2: notificaciones
for i in range(4):
    add(sfx, W('l02', i) - 0.05, fx['notif'], 0.35, (-0.3, 0.3, -0.2, 0.2)[i])
# F3: reloj de fondo
add(sfx, cut('l03'), seg(fx['tick'], cut('l04') - cut('l03'), 0.2, 0.3), 0.25)
# F4: el regalo
add(sfx, W('l04', 1), fx['whoosh'], 0.35)
add(sfx, W('l04', 7) - 0.05, P(), 0.3)
# F5: incendios
for d in (-0.2, 0.3):
    add(sfx, W('l05', 5) + d, P(), 0.2)
add(sfx, W('l05', 5) + 0.1, seg(fx['spray'], cut('l06') - W('l05', 5), 0.1, 0.3, 1.0), 0.3)
# F6: corriendo tras el reloj
add(sfx, cut('l06'), seg(fx['tick'], cut('l07') - cut('l06'), 0.1, 0.3), 0.35)
# F7: ESCUCHA ESTO
add(sfx, W('l07', 0) - 0.05, fx['boom'], 0.6)
# F8: dominó
add(sfx, W('l08', 5) - 0.05, fx['domino'], 0.7)
# F9: amanecer
add(sfx, cut('l09'), seg(fx['birds'], cut('l09b') - cut('l09') + 0.5, 0.8, 0.6, 10.0), 0.35)
add(sfx, W('l09', 3) - 0.05, fx['chime'], 0.4)
# F9b
add(sfx, W('l09b', 0), seg(fx['alarm'], 1.0, 0.02, 0.2), 0.2)
add(sfx, W('l09b', 5), P(), 0.35)
add(sfx, W('l09b', 13) - 0.05, fx['chime'], 0.35)
# F10
add(sfx, W('l10', 5) - 0.05, fx['boom'][: int(1.2 * SR)] * np.linspace(1, 0, int(1.2 * SR))[:, None], 0.35)
add(sfx, W('l10', 5) - 0.05, P(), 0.35)
# F11
add(sfx, W('l11', 2) + 0.1, P(), 0.3)
add(sfx, W('l11', 3), fx['water'], 0.6)
add(sfx, W('l11', 7) + 0.3, P(), 0.3)
add(sfx, W('l11', 8) - 0.05, P(), 0.3)
# F12: lápiz
for i in (2, 4, 6):
    add(sfx, W('l12', i), fx['pencil'][: int(0.8 * SR)], 0.6)
# F13
add(sfx, cut('l13'), seg(fx['birds'], cut('l14') - cut('l13'), 0.5, 0.5, 40.0), 0.2)
add(sfx, W('l13', 3), fx['chime'], 0.35)
# F14
add(sfx, W('l14', 2), P(), 0.3)
add(sfx, W('l14', 3) + 0.3, fx['chime'], 0.35)
# F16 / F17
add(sfx, cut('l16'), seg(fx['birds'], D - cut('l16'), 0.8, 1.0, 70.0), 0.25)
add(sfx, W('l16', 3) - 0.05, fx['chime'], 0.4)
add(sfx, W('l17', 8) - 0.05, P(), 0.3)
add(sfx, LN['l17']['end'] + 0.62, P(), 0.35)

# ---------- voz + mezcla ----------
voz = load(os.path.join(B, 'ep7_voz.wav'))
vz = np.zeros((N, 2)); vz[:min(N, len(voz))] = voz[:N]
env = np.abs(vz[:, 0]); k = int(0.12 * SR)
env = np.minimum(1, np.convolve(env, np.ones(k) / k, 'same') / 0.08)
mix = mus * (1 - 0.5 * env)[:, None] * 0.9 + sfx * 0.8 + vz * 1.0
mix /= np.abs(mix).max() / 0.95
raw = os.path.join(B, 'ep7_mix_raw.wav')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '2', '-i', '-', raw], input=mix.astype(np.float64).tobytes(), check=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), os.path.join(B, 'ep7_mix.wav')], check=True)
print('ok', round(D, 2), 's')
