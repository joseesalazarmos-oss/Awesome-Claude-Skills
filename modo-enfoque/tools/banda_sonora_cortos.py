#!/usr/bin/env python3
"""Banda sonora de los cortos de 30 s de Modo Enfoque: música sintetizada + efectos + voz.

Uso (desde modo-enfoque/):  python3 tools/banda_sonora_cortos.py c01
Requiere build/<c>_voz.wav (tools/voces.py) y build/sfx_<c>/*.mp3 (Epidemic Sound vía Higgsfield, nuevos para cada corto).
Salida: build/<c>_mix.wav (−14 LUFS, picos −1,5 dB)
"""
import json, os, subprocess, sys
import numpy as np

EP = sys.argv[1] if len(sys.argv) > 1 else 'c01'
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
B = os.path.join(BASE, 'build')
SR = 44100
TL = json.load(open(os.path.join(BASE, 'remotion', 'src', f'{EP}_timeline.json')))
LN = {l['id']: l for l in TL['lines']}
D = TL['duration']
N = int(D * SR)
rng = np.random.default_rng(7)
mus = np.zeros((N, 2)); sfx = np.zeros((N, 2))


def W(lid, i):
    ws = LN[lid]['words']
    return ws[i if i >= 0 else len(ws) + i]['t']


def cut(lid):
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
    return v * x * np.minimum(1, t / 0.004)


def pad(notes, d, v=1.0):
    t = np.arange(int(d * SR)) / SR
    x = np.zeros_like(t)
    for n in notes:
        for det in (-0.12, 0.0, 0.11):
            f = NOTE(n + det)
            x += np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) + 0.12 * np.sin(2 * np.pi * 3 * f * t)
    env = np.minimum(1, t / 0.8) * np.minimum(1, (d - t) / 0.8)
    return v * x * env / (len(notes) * 3)


def noise(d, lo, hi):
    x = rng.standard_normal(int(d * SR)); F = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    F[(fr < lo) | (fr > hi)] = 0; y = np.fft.irfft(F, len(x)); return y / (np.abs(y).max() + 1e-9)


def kick():
    t = np.arange(int(.35 * SR)) / SR
    return np.sin(2 * np.pi * np.cumsum(50 + 90 * np.exp(-t * 30)) / SR) * np.exp(-t * 9)


def snare():
    t = np.arange(int(.25 * SR)) / SR
    return (0.7 * noise(.25, 1200, 8000) + 0.4 * np.sin(2 * np.pi * 190 * t)) * np.exp(-t * 18)


def hat():
    t = np.arange(int(.06 * SR)) / SR
    return noise(.06, 6000, 14000) * np.exp(-t * 70)


CH = {'Am': [57, 60, 64], 'F': [53, 57, 60], 'C': [48, 55, 60, 64], 'G': [55, 59, 62], 'Em': [52, 55, 59], 'Dm': [50, 53, 57]}
BEAT = 60 / 80; BAR = 4 * BEAT


def section(a, b, prog, piano_v, pad_v, drums=0, hats=False, bass=0.0):
    x, k = a, 0
    while x < b - 0.1:
        ch = CH[prog[k % len(prog)]]
        dur = min(BAR, b - x)
        add(mus, x, pad([n + 12 for n in ch], dur + 0.6), pad_v)
        if bass:
            add(mus, x, piano(NOTE(ch[0] - 12), dur, 1), bass)
        for i, s in enumerate([0, 1, 2, 1, 0, 2, 1, 2]):
            at = x + i * BEAT / 2
            if at >= b: break
            add(mus, at, piano(NOTE(ch[s % len(ch)] + 12), 2.2), piano_v * (1.0 if i % 4 == 0 else 0.7), (-0.3, 0.3)[i % 2])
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


# ---------- música (misma curva en los tres: menor → silencio → mayor con batería) ----------
PROG_A = {'c01': ['Dm', 'Am', 'Em', 'Am'], 'c02': ['Am', 'F', 'C', 'G'], 'c03': ['Dm', 'Am', 'Em', 'Am']}[EP]
PROG_B = {'c01': ['C', 'G', 'Am', 'F'], 'c02': ['F', 'G', 'C', 'Am'], 'c03': ['C', 'G', 'Am', 'F']}[EP]
section(0.0, cut('l03'), PROG_A, 0.13, 0.10)
section(cut('l03'), cut('l04'), PROG_A[1:] + PROG_A[:1], 0.12, 0.12, drums=0.12, bass=0.10)
t = np.arange(int(1.2 * SR)) / SR
add(mus, cut('l04') - 1.2, noise(1.2, 300, 9000) * (t / 1.2) ** 2, 0.10)
g = np.ones(N); g[int((cut('l04') - 0.05) * SR): int(cut('l05') * SR)] = 0.0
mus *= g[:, None]
section(cut('l05'), cut('l06'), PROG_B, 0.15, 0.12, bass=0.12)
section(cut('l06'), D - 1.4, PROG_B, 0.18, 0.13, drums=0.32, hats=True, bass=0.15)
for k, n in enumerate([48, 55, 60, 64, 67, 72]):
    add(mus, D - 1.6 + k * 0.04, piano(NOTE(n), 2.0), 0.16)

# ---------- efectos ----------
SFXD = os.path.join(B, f'sfx_{EP}')
fx = {f[:-4]: load(os.path.join(SFXD, f)) for f in os.listdir(SFXD) if f.endswith('.mp3')}


def first(x, d):
    """primer golpe del archivo (desde el primer sonido, d segundos, con salida suave)"""
    nz = np.where(np.abs(x[:, 0]) > 0.02)[0]
    s0 = max(0, (nz[0] if len(nz) else 0) - int(0.005 * SR))
    y = x[s0: s0 + int(d * SR)].copy()
    n = min(len(y), int(0.04 * SR)); y[-n:] *= np.linspace(1, 0, n)[:, None]
    return y


def seg(x, d, fi=0.1, fo=0.3, off=0.0):
    x = x[int(off * SR): int((off + d) * SR)].copy()
    while len(x) < int(d * SR) - 10:
        x = np.concatenate([x, x[: int(d * SR) - len(x)]])
    n = len(x)
    e = np.minimum(1, np.minimum(np.arange(n) / max(1, fi * SR), (n - np.arange(n)) / max(1, fo * SR)))
    return x * e[:, None]


P = lambda: first(fx['pop'], 0.3)
for lid in ['l02', 'l03', 'l04', 'l05', 'l06', 'l07', 'l08']:
    add(sfx, cut(lid) - 0.12, fx['whoosh'], 0.28)
add(sfx, W('l04', 0) - 0.05, fx['boom'], 0.6)
add(sfx, W('l08', -1) - 0.05, P(), 0.3)          # ¡COMENTA!
add(sfx, LN['l08']['end'] + 0.45, P(), 0.35)     # etiqueta MODO ENFOQUE

if EP == 'c01':
    add(sfx, W('l01', 0) - 0.08, P(), 0.25)
    add(sfx, 1.6, fx['clink'], 0.7)
    add(sfx, W('l01', 3) - 0.05, P(), 0.25)
    add(sfx, cut('l02') + 0.15, seg(fx['tick'], W('l02', 5) - cut('l02') - 0.15, 0.05, 0.2), 0.4)
    for i in range(8):
        add(sfx, cut('l02') + 0.2 + i * 0.2, first(fx['clink'], 0.4), 0.25, (-0.2, 0.2)[i % 2])
    add(sfx, W('l02', 5) - 0.05, P(), 0.3)
    add(sfx, W('l02', 5) + 0.5, fx['crash'], 0.6)
    add(sfx, W('l03', 4) - 0.05, P(), 0.2)
    add(sfx, W('l03', 6) - 0.05, P(), 0.25)
    add(sfx, W('l05', 3) - 0.05, fx['chime'], 0.3)
    add(sfx, W('l05', 8) - 0.05, P(), 0.3)
    add(sfx, cut('l06') + 0.1, seg(fx['water'], W('l06', 7) - cut('l06') - 0.1, 0.2, 0.3, 3.0), 0.45)
    add(sfx, W('l06', 6) - 0.05, P(), 0.25)
    add(sfx, W('l06', 7), fx['chime'], 0.4)
    add(sfx, W('l07', 3) - 0.05, P(), 0.3)
    for i in range(4):
        add(sfx, W('l07', 4) + 0.1 + i * 0.12, first(fx['clink'], 0.4), 0.3)
    add(sfx, W('l07', 6), fx['chime'], 0.35)

elif EP == 'c02':
    add(sfx, W('l01', 0), fx['sent'], 0.6)
    add(sfx, W('l01', 6) - 0.1, fx['sting'], 0.45)
    for i in range(4):
        add(sfx, cut('l02') + 0.5 + i * 0.3, P(), 0.18, (-0.4, 0.4)[i % 2])
    add(sfx, W('l02', 4) - 0.05, P(), 0.3, -0.2)
    add(sfx, W('l02', 6) - 0.05, P(), 0.3, 0.2)
    add(sfx, W('l03', 5) - 0.1, seg(fx['projector'], cut('l04') - W('l03', 5), 0.2, 0.4), 0.3)
    add(sfx, W('l03', 7), P(), 0.3)
    add(sfx, W('l05', 10) - 0.05, P(), 0.3)
    add(sfx, W('l06', 3), fx['sent'], 0.5)
    add(sfx, W('l06', 3) + 0.2, fx['chime'], 0.35)
    add(sfx, W('l06', 6) + 0.25, P(), 0.2)
    add(sfx, cut('l07'), fx['vibrate'], 0.6)
    add(sfx, cut('l07') + 0.25, fx['vibrate'], 0.6)
    add(sfx, W('l07', 1) - 0.1, P(), 0.3)
    add(sfx, W('l07', 1) + 0.5, fx['horn'], 0.4)
    add(sfx, W('l07', 2) + 0.3, fx['chime'], 0.35)

elif EP == 'c03':
    add(sfx, W('l01', 0), fx['notif'], 0.4)
    add(sfx, W('l01', 4) - 0.05, P(), 0.25)
    add(sfx, W('l01', 7) - 0.05, P(), 0.3)
    add(sfx, W('l01', 7) + 0.4, fx['stamp'], 0.5)
    add(sfx, W('l01', 8), fx['stamp'], 0.8)
    for i in (0, 3, 6):
        add(sfx, W('l02', i) - 0.05, P(), 0.25)
        add(sfx, W('l02', i) + 0.15, fx['stamp'], 0.7)
    add(sfx, W('l03', 5) - 0.15, fx['vanish'], 0.5)
    add(sfx, W('l03', 5) + 0.1, fx['flurry'], 0.35)
    add(sfx, W('l05', 5) - 0.05, P(), 0.28)
    add(sfx, W('l05', 11) - 0.05, fx['stamp'], 0.9)
    add(sfx, cut('l06') + 0.05, P(), 0.25)
    add(sfx, W('l06', 3) - 0.05, P(), 0.28)
    add(sfx, W('l06', 4) - 0.05, fx['chime'], 0.35)
    add(sfx, W('l07', 1), fx['stamp'], 0.6)
    add(sfx, W('l07', 6) - 0.05, fx['chime'], 0.4)
    add(sfx, W('l07', 6) + 0.2, P(), 0.25)

# ---------- voz + mezcla ----------
voz = load(os.path.join(B, f'{EP}_voz.wav'))
vz = np.zeros((N, 2)); vz[:min(N, len(voz))] = voz[:N]
env = np.abs(vz[:, 0]); k = int(0.12 * SR)
env = np.minimum(1, np.convolve(env, np.ones(k) / k, 'same') / 0.08)
mix = mus * (1 - 0.5 * env)[:, None] * 0.9 + sfx * 0.8 + vz * 1.0
mix /= np.abs(mix).max() / 0.95
raw = os.path.join(B, f'{EP}_mix_raw.wav')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '2', '-i', '-', raw], input=mix.tobytes(), check=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), os.path.join(B, f'{EP}_mix.wav')], check=True)
print('ok', EP, round(D, 2), 's')
