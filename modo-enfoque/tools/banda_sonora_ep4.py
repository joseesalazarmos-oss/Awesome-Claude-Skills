#!/usr/bin/env python3
"""Banda sonora de "Modo Enfoque — Ep. 4: Deja de compararte": música sintetizada + efectos + voz, sincronizado con el timeline.

Uso (desde modo-enfoque/):  python3 tools/banda_sonora_ep4.py
Requiere build/ep4_voz.wav (tools/voces.py) y build/sfx_ep4/*.mp3 (efectos de Epidemic Sound vía Higgsfield).
Salida: build/ep4_mix.wav
"""
import json, os, subprocess
import numpy as np

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
B = os.path.join(BASE, 'build')
SR = 44100
TL = json.load(open(os.path.join(BASE, 'remotion', 'src', 'ep4_timeline.json')))
LN = {l['id']: l for l in TL['lines']}
D = TL['duration'] + 1.6
N = int(D * SR)
rng = np.random.default_rng(3)
mus = np.zeros((N, 2)); sfx = np.zeros((N, 2))


def W(lid, i):  # tiempo absoluto de la palabra i de la frase lid
    return LN[lid]['words'][i]['t']


def cut(lid):  # inicio de plano (como en Ep4.tsx)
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
section(0.0, cut('l04'), ['Am', 'F', 'C', 'G'], 0.15, 0.09)
section(cut('l04'), cut('l06'), ['Dm', 'Em', 'Dm', 'Am'], 0.11, 0.14, bass=0.10)        # bajo el iceberg
section(cut('l06'), cut('l08'), ['Am', 'F', 'C', 'G'], 0.14, 0.10, bass=0.10)
t = np.arange(int(1.3 * SR)) / SR
add(mus, cut('l08') - 1.3, noise(1.3, 300, 9000) * (t / 1.3) ** 2, 0.10)
g = np.ones(N); g[int((cut('l08') - 0.05) * SR): int(cut('l09') * SR)] = 0.0
mus *= g[:, None]
section(cut('l09'), cut('l11'), ['Am', 'Em', 'F', 'G'], 0.14, 0.11, drums=0.22, bass=0.13)    # el ring
section(cut('l11'), cut('l13'), ['C', 'G', 'Am', 'F'], 0.17, 0.12, drums=0.32, hats=True, bass=0.15)
section(cut('l13'), cut('l14'), ['F', 'G', 'Am', 'G'], 0.16, 0.12, drums=0.34, hats=True, bass=0.15)
section(cut('l14'), D - 1.6, ['C', 'G', 'Fmaj7', 'C'], 0.18, 0.14, drums=0.34, hats=True, bass=0.15)
for k, n in enumerate([48, 55, 60, 64, 67, 72]):
    add(mus, D - 1.8 + k * 0.04, piano(NOTE(n), 3.0), 0.16)

# ---------- efectos ----------
fx = {k: load(os.path.join(B, 'sfx_ep4', f'{k}.mp3')) for k in ('bell', 'shutter', 'crickets', 'coin', 'stamp', 'swipe', 'whoosh', 'boom')}
def seg(x, d, fi=0.3, fo=0.5):
    x = x[: int(d * SR)].copy(); n = len(x)
    e = np.minimum(1, np.minimum(np.arange(n) / (fi * SR), (n - np.arange(n)) / (fo * SR)))
    return x * e[:, None]


for lid in ['l02', 'l03', 'l04', 'l05', 'l05b', 'l06', 'l07', 'l07b', 'l09', 'l10', 'l11', 'l12', 'l12b', 'l13', 'l13b', 'l14', 'l15', 'l16']:
    add(sfx, cut(lid) - 0.12, fx['whoosh'], 0.28)
# G1: scroll infinito
for k in range(6):
    add(sfx, 0.25 + k * 0.6, fx['swipe'], 0.22, (k % 2) * 0.4 - 0.2)
# G2: publicaciones
for j, i in enumerate((3, 8, 11)):
    add(sfx, W('l02', i) - 0.1, pop(520 + j * 90), 0.35, (-0.4, 0.4, 0)[j])
add(sfx, W('l03', 4) - 0.05, pop(260), 0.35)
# G4: el iceberg
add(sfx, W('l04', 6) - 0.05, fx['coin'], 0.35)
add(sfx, W('l04', 10) - 0.1, fx['boom'][: int(2 * SR)] * np.linspace(1, 0, int(2 * SR))[:, None], 0.45)
# G5: lo que no ves (+ grillos en "nadie aplaudió")
for i in (3, 7, 10):
    add(sfx, W('l05', i) - 0.1, pop(420), 0.3)
add(sfx, W('l05', 10), seg(fx['crickets'], cut('l05b') - W('l05', 10) + 0.3, 0.3, 0.5), 0.5)
# G5b: una foto y cien días
add(sfx, W('l05b', 3) - 0.1, fx['shutter'][: int(0.6 * SR)], 0.8)
for k in range(9):
    add(sfx, W('l05b', 5) + k * 0.12, fx['swipe'][: int(0.3 * SR)], 0.12)
# G6 / G7 / G7b
add(sfx, W('l06', 3) - 0.05, fx['stamp'], 0.8)
add(sfx, W('l06', 7) - 0.05, fx['stamp'], 1.0)
add(sfx, W('l06', 7) - 0.05, kick(), 0.4)
add(sfx, cut('l07') + 0.05, pop(240), 0.4)
for i in (1, 5, 9):
    add(sfx, W('l07b', i) - 0.05, pop(330 - i * 10), 0.3)
# G8: ESCUCHA ESTO
add(sfx, W('l08', 0) - 0.05, fx['boom'], 0.75)
# G9 / G10: el ring
add(sfx, W('l09', 3) - 0.1, seg(fx['bell'], 2.2, 0.01, 0.8), 0.6)
add(sfx, W('l10', 1) - 0.1, fx['coin'], 0.45)
# G11 / G12: ¡GANASTE!
for lid, i in (('l11', 8), ('l12', 7)):
    add(sfx, W(lid, i) - 0.1, fx['stamp'], 1.0)
    add(sfx, W(lid, i) - 0.05, fx['coin'], 0.5)
add(sfx, W('l12', 4) - 0.1, pop(700), 0.3)
# G12b: estrellas que caen en el frasco
a = cut('l12b')
for k in range(24):
    at = a + 0.2 + (k + 1) * 0.22
    if at < cut('l13') - 0.1:
        add(sfx, at, fx['coin'], 0.10, (k % 3 - 1) * 0.3)
# G13 / G13b / G14
add(sfx, W('l13', 4) - 0.05, pop(560), 0.3)
add(sfx, W('l13', 11) - 0.05, pop(680), 0.3)
add(sfx, W('l13b', 1) - 0.05, pop(480), 0.25)
add(sfx, W('l13b', 5) - 0.05, pop(480), 0.25)
add(sfx, W('l13b', 7) - 0.1, fx['boom'][: int(1.5 * SR)] * np.linspace(1, 0, int(1.5 * SR))[:, None], 0.4)
add(sfx, W('l14', 4) - 0.1, fx['swipe'], 0.3)
add(sfx, W('l14', 6) - 0.05, fx['stamp'], 1.0)
# G15: pasos
x = W('l15', 3)
while x < cut('l16') - 0.2:
    t_ = np.arange(int(.06 * SR)) / SR
    add(sfx, x, noise(.06, 200, 2500) * np.exp(-t_ * 60), 0.16); x += 0.45
add(sfx, W('l15', 6) - 0.05, fx['coin'], 0.4)
# G16: choque de manos, comentario y logo
t_ = np.arange(int(.12 * SR)) / SR
add(sfx, cut('l16') + 1.0, noise(.12, 800, 8000) * np.exp(-t_ * 40), 0.5)
add(sfx, W('l16', 10) - 0.05, pop(620), 0.3)
add(sfx, LN['l16']['end'] + 0.62, pop(700), 0.35)

# ---------- voz + mezcla ----------
voz = load(os.path.join(B, 'ep4_voz.wav'))
vz = np.zeros((N, 2)); vz[:min(N, len(voz))] = voz[:N]
env = np.abs(vz[:, 0]); k = int(0.12 * SR)
env = np.minimum(1, np.convolve(env, np.ones(k) / k, 'same') / 0.08)
mix = mus * (1 - 0.5 * env)[:, None] * 0.9 + sfx * 0.8 + vz * 1.0
mix /= np.abs(mix).max() / 0.95
raw = os.path.join(B, 'ep4_mix_raw.wav')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '2', '-i', '-', raw], input=mix.astype(np.float64).tobytes(), check=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), os.path.join(B, 'ep4_mix.wav')], check=True)
print('ok', round(D, 2), 's')
