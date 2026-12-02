#!/usr/bin/env python3
"""Banda sonora de "Modo Enfoque — Ep. 1": música sintetizada + efectos + voz, sincronizado con el timeline.

Uso (desde modo-enfoque/):  python3 tools/banda_sonora_ep1.py
Requiere build/ep1_voz.wav (tools/voces.py) y build/sfx/*.mp3 (efectos de Epidemic Sound vía Higgsfield).
Salida: build/ep1_mix.wav
"""
import json, os, subprocess
import numpy as np

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
B = os.path.join(BASE, 'build')
SR = 44100
TL = json.load(open(os.path.join(BASE, 'remotion', 'src', 'ep1_timeline.json')))
LN = {l['id']: l for l in TL['lines']}
D = TL['duration'] + 0.4
N = int(D * SR)
rng = np.random.default_rng(3)
mus = np.zeros((N, 2)); sfx = np.zeros((N, 2))


def W(lid, i):  # tiempo absoluto de la palabra i de la frase lid
    return LN[lid]['words'][i]['t']


def cut(lid):  # inicio de plano (como en Ep1.tsx)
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


# ---------- música ----------
T_PERO = cut('l09')
section(0.0, cut('l07'), ['Am', 'F', 'C', 'G'], 0.16, 0.10)                       # melancólico
section(cut('l07'), T_PERO, ['Am', 'F', 'Dm', 'Em'], 0.12, 0.13, bass=0.10)       # el yo futuro, más oscuro
# vinilo/crackle suave en el acto 1
cr = np.zeros(int(T_PERO * SR))
idx = rng.integers(0, len(cr), 900); cr[idx] = rng.uniform(-1, 1, 900)
add(mus, 0, np.convolve(cr, np.exp(-np.arange(60) / 8), 'same'), 0.05)
T2 = cut('l10')
section(T2, cut('l11'), ['C', 'G', 'Am', 'F'], 0.15, 0.10, bass=0.12)            # se levanta
section(cut('l11'), cut('l13'), ['C', 'G', 'Am', 'F'], 0.15, 0.10, drums=0.30, bass=0.14)
section(cut('l13'), cut('l14'), ['F', 'G', 'Am', 'G'], 0.17, 0.12, drums=0.38, hats=True, bass=0.15)
section(cut('l14'), D - 1.6, ['C', 'G', 'Fmaj7', 'C'], 0.18, 0.14, drums=0.30, hats=True, bass=0.15)
for k, n in enumerate([48, 55, 60, 64, 67, 72]):                                   # acorde final
    add(mus, D - 1.8 + k * 0.04, piano(NOTE(n), 3.0), 0.16)
# riser hacia el golpe y hacia el día 30
for at, d in ((T_PERO - 1.4, 1.4), (cut('l14') - 1.2, 1.2)):
    t = np.arange(int(d * SR)) / SR
    add(mus, at, noise(d, 300, 9000) * (t / d) ** 2, 0.10)

# fundido de salida de la música antes del golpe (silencio dramático)
g = np.ones(N); a = int((T_PERO - 0.05) * SR); b = int(T2 * SR)
g[a:b] = 0.0
mus *= g[:, None]

# ---------- efectos ----------
fx = {k: load(os.path.join(B, 'sfx', f'{k}.mp3')) for k in ('whoosh', 'tear', 'alarm', 'gameover', 'boom', 'shimmer', 'stamp', 'cash')}
woosh = fx['whoosh']
for lid in ['l02', 'l05', 'l06', 'l06b', 'l06c', 'l07', 'l10', 'l11', 'l12', 'l12b', 'l13', 'l13b', 'l13c', 'l14', 'l15']:
    add(sfx, cut(lid) - 0.12, woosh, 0.35)


def scribble(d=0.4):
    t = np.arange(int(d * SR)) / SR
    return noise(d, 1500, 7000) * (0.5 + 0.5 * np.abs(np.sin(t * 55))) * np.hanning(len(t))


add(sfx, W('l02', 3), scribble(), 0.22)
add(sfx, cut('l03'), fx['tear'], 0.8)
add(sfx, W('l03', 3), scribble(), 0.22)
# hojas arrancadas cada vez más rápido (igual que en S4)
tA = W('l04', 5)
for k in range(26):
    st = cut('l04') + (tA - cut('l04')) * np.sqrt(k / 26)
    add(sfx, st, fx['tear'], 0.35 * (0.6 + 0.4 * (k % 3) / 2), (k % 2) * 0.6 - 0.3)
add(sfx, tA, fx['stamp'], 1.6)
add(sfx, tA, kick(), 0.5)
# celular / juego / alarma
b1, b2 = W('l06', 3), W('l06', 6)
for k in range(5):
    add(sfx, W('l06', 0) + k * 0.28, noise(.05, 2000, 6000) * np.hanning(int(.05 * SR)), 0.08)   # swipes
add(sfx, b1 - 0.02, fx['gameover'], 0.6)
al = fx['alarm'][: int(0.62 * SR)].copy(); al[-int(.02 * SR):] *= np.linspace(1, 0, int(.02 * SR))[:, None]
add(sfx, b2 - 0.05, al, 0.45)
add(sfx, b2 + 0.6, fx['stamp'], 1.4)
add(sfx, b2 + 0.6, kick(), 0.4)
# PERO ESCUCHA ESTO
add(sfx, W('l09', 0), fx['boom'], 0.9)
# lanza el celular
add(sfx, W('l10', 3) - 0.15, woosh, 0.5)


def pop(f0=500):
    t = np.arange(int(.12 * SR)) / SR
    return np.sin(2 * np.pi * np.cumsum(f0 + 900 * t / .12) / SR) * np.exp(-t * 25)


for i in (0, 2, 4):
    add(sfx, W('l11', i) - 0.05, pop(450 + i * 60), 0.35)
add(sfx, cut('l12') + 2.4, fx['shimmer'][: int(1.6 * SR)] * np.linspace(1, 0, int(1.6 * SR))[:, None], 0.5)
for k, i in enumerate((0, 2, 4)):
    add(sfx, W('l13', i) - 0.05, piano(NOTE(72 + [0, 4, 7][k]), 1.5), 0.35)
add(sfx, W('l14', 5) - 0.6, fx['shimmer'], 0.6)
add(sfx, LN['l15']['end'] + 0.62, pop(600), 0.35)

# --- escenas añadidas (versión ~1:30) ---
# 2:47 AM: tic-tac y lluvia de la nube de culpa
a, b = cut('l06b'), cut('l06c')
x = a + 0.2
while x < b - 0.2:
    t_ = np.arange(int(.03 * SR)) / SR
    add(sfx, x, noise(.03, 2500, 7000) * np.exp(-t_ * 120), 0.10 if int((x - a) * 2) % 2 else 0.07)
    x += 0.5
rs = W('l06b', 12)
add(sfx, rs, noise(b - rs, 800, 9000) * np.minimum(1, np.arange(int((b - rs) * SR)) / SR / 0.6) * np.minimum(1, (b - rs - np.arange(int((b - rs) * SR)) / SR) / 0.3), 0.05)
add(sfx, W('l06b', 7) - 0.05, pop(380), 0.25)
# no eres flojo / balanza / te cobra después
add(sfx, W('l06c', 4) + 0.1, scribble(), 0.25)
t_ = np.arange(int(.5 * SR)) / SR
add(sfx, W('l06c', 12) - 0.15, np.sin(2 * np.pi * np.cumsum(120 + 60 * t_) / SR) * np.exp(-t_ * 5), 0.25)   # clonc de la balanza
add(sfx, W('l06c', 16) - 0.08, fx['cash'], 0.7)
# escalera: un salto por escalón
for i in (0, 7, 10):
    at = W('l12b', i) - 0.15 if i else cut('l12b') - 0.1
    add(sfx, max(at, cut('l12b')), pop(300), 0.3)
    add(sfx, max(at, cut('l12b')) + 0.38, kick(), 0.35)
# calendario de 30 ✓
tEnd = W('l13b', 12); a = cut('l13b')
for k in range(1, 31):
    at = a + 0.1 + (tEnd - a - 0.1) * np.sqrt(k / 30)
    add(sfx, at, pop(700 + k * 15), 0.12)
add(sfx, tEnd, fx['shimmer'][: int(2 * SR)] * np.linspace(1, 0, int(2 * SR))[:, None], 0.5)
# arranca el LUNES, aparece HOY
add(sfx, W('l13c', 6) - 0.05, fx['tear'], 1.0)
add(sfx, W('l13c', 6) + 0.15, pop(520), 0.35)

# ---------- voz + mezcla ----------
voz = load(os.path.join(B, 'ep1_voz.wav'))
vz = np.zeros((N, 2)); vz[:min(N, len(voz))] = voz[:N]
# ducking: la música baja bajo la voz
env = np.abs(vz[:, 0])
k = int(0.12 * SR)
env = np.convolve(env, np.ones(k) / k, 'same')
env = np.minimum(1, env / 0.08)
duck = 1 - 0.5 * env
mix = mus * duck[:, None] * 0.9 + sfx * 0.8 + vz * 1.0
# eco breve de "mañana" en el pasillo
mw = LN['l08']['words'][4]
seg = vz[int(mw['t'] * SR): int(mw['e'] * SR)].copy()
for j, (dl, g) in enumerate(((0.35, 0.28), (0.7, 0.15), (1.05, 0.08))):
    add(mix, mw['t'] + dl, seg, g, (-0.5, 0.5, 0)[j])
mix /= np.abs(mix).max() / 0.95
raw = os.path.join(B, 'ep1_mix_raw.wav')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '2', '-i', '-', raw], input=mix.astype(np.float64).tobytes(), check=True)
# normaliza a -14 LUFS (estándar de redes)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), os.path.join(B, 'ep1_mix.wav')], check=True)
print('ok', round(D, 2), 's')
