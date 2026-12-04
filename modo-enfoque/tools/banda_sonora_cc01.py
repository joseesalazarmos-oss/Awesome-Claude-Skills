#!/usr/bin/env python3
"""Banda sonora de «Campeones en la quiebra» (Colo-Colo, historia 1): música épica sintetizada + efectos + hinchada.

Uso (desde modo-enfoque/):  python3 tools/banda_sonora_cc01.py
Requiere build/cc01_voz.wav (tools/voces.py cc01) y build/sfx_cc01/*.mp3.
Salida: build/cc01_mix.wav (−14 LUFS, picos −1,5 dB)
"""
import json, os, subprocess
import numpy as np

EP = 'cc01'
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
B = os.path.join(BASE, 'build')
SR = 44100
TL = json.load(open(os.path.join(BASE, 'remotion', 'src', f'{EP}_timeline.json')))
LN = {l['id']: l for l in TL['lines']}
D = TL['duration']
N = int(D * SR)
rng = np.random.default_rng(11)
mus = np.zeros((N, 2)); sfx = np.zeros((N, 2)); amb = np.zeros((N, 2))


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
    if a < 0:
        x = x[-a:]; a = 0
    if b > a:
        buf[a:b] += v * x[:b - a]


NOTE = lambda n: 440 * 2 ** ((n - 69) / 12)


def noise(d, lo, hi):
    x = rng.standard_normal(int(d * SR)); F = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    F[(fr < lo) | (fr > hi)] = 0; y = np.fft.irfft(F, len(x)); return y / (np.abs(y).max() + 1e-9)


def piano(f, d=2.5, v=1.0):
    t = np.arange(int(d * SR)) / SR
    x = sum(h * np.sin(2 * np.pi * f * k * t * (1 + 0.0004 * k)) * np.exp(-t * (1.6 + 1.2 * k))
            for k, h in zip(range(1, 6), (1, .45, .22, .1, .05)))
    return v * x * np.minimum(1, t / 0.004)


def strings(notes, d, v=1.0, att=0.6):
    t = np.arange(int(d * SR)) / SR
    x = np.zeros_like(t)
    for n in notes:
        for det in (-0.1, 0.0, 0.09):
            f = NOTE(n + det)
            ph = 2 * np.pi * f * t + 0.004 * np.sin(2 * np.pi * 5.2 * t)
            x += sum(np.sin(k * ph) / k ** 1.3 for k in range(1, 7))
    env = np.minimum(1, t / att) * np.minimum(1, (d - t) / 0.5)
    return v * x * env / (len(notes) * 3)


def brass(notes, d, v=1.0):
    t = np.arange(int(d * SR)) / SR
    x = np.zeros_like(t)
    for n in notes:
        f = NOTE(n)
        bright = 1 - np.exp(-t * 8)
        x += sum((bright ** (k / 3)) * np.sin(2 * np.pi * f * k * t) / k for k in range(1, 9))
    env = np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.3)
    return v * x * env / len(notes)


def timpani(f=55, v=1.0):
    t = np.arange(int(1.2 * SR)) / SR
    return v * (np.sin(2 * np.pi * f * t * (1 + 0.1 * np.exp(-t * 20))) * np.exp(-t * 3.5) + 0.25 * noise(1.2, 40, 400) * np.exp(-t * 12))


def kick():
    t = np.arange(int(.35 * SR)) / SR
    return np.sin(2 * np.pi * np.cumsum(50 + 90 * np.exp(-t * 30)) / SR) * np.exp(-t * 9)


def snare():
    t = np.arange(int(.25 * SR)) / SR
    return (0.7 * noise(.25, 1200, 8000) + 0.4 * np.sin(2 * np.pi * 190 * t)) * np.exp(-t * 18)


def hat():
    t = np.arange(int(.06 * SR)) / SR
    return noise(.06, 6000, 14000) * np.exp(-t * 70)


def whistle(d=0.9):
    """pitazo de árbitro"""
    t = np.arange(int(d * SR)) / SR
    f = 2900 + 120 * np.sign(np.sin(2 * np.pi * 34 * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * noise(d, 2500, 4500)
    return x * np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.08)


def crowd(d, swell=0.0, cheer=False):
    """hinchada: ruido de voces con oleaje; cheer = explosión de gol"""
    t = np.arange(int(d * SR)) / SR
    x = 0.6 * noise(d, 250, 2500) + 0.3 * noise(d, 2500, 6000)
    mod = 0.75 + 0.25 * np.sin(2 * np.pi * 0.35 * t) + 0.08 * np.sin(2 * np.pi * 3.1 * t)
    env = np.minimum(1, t / (0.15 if cheer else 0.8)) * np.minimum(1, (d - t) / 0.8)
    if cheer:
        env *= 0.55 + 0.45 * np.exp(-t * 0.8)
    if swell:
        env *= 1 + swell * t / d
    y = x * mod * env
    return np.stack([y, np.roll(y, 900)], 1)


BEAT = 60 / 92; BAR = 4 * BEAT
# progresiones (Re menor → Re mayor épico)
MIN = [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 49, 52]]   # Dm Bb C A
MAJ = [[50, 54, 57], [43, 47, 50], [45, 49, 52], [47, 50, 54]]   # D G A Bm


def section(a, b, prog, sv, pv=0.0, drums=0.0, hats=False, tim=0.0, arp=0.0):
    x, k = a, 0
    while x < b - 0.1:
        ch = prog[k % len(prog)]; dur = min(BAR, b - x)
        add(mus, x, strings([n + 12 for n in ch], dur + 0.5), sv)
        add(mus, x, strings([ch[0] - 12], dur + 0.5, att=0.2), sv * 0.8)
        if pv:
            add(mus, x, piano(NOTE(ch[0]), dur), pv)
        if arp:
            for i in range(8):
                at = x + i * BEAT / 2
                if at >= b: break
                add(mus, at, piano(NOTE(ch[[0, 1, 2, 1][i % 4]] + 24), 1.5), arp * (1 if i % 4 == 0 else 0.7), (-0.3, 0.3)[i % 2])
        for i in range(4):
            at = x + i * BEAT
            if at >= b: break
            if tim and i in (0, 2): add(mus, at, timpani(NOTE(ch[0] - 12)), tim)
            if drums:
                if i in (0, 2): add(mus, at, kick(), drums)
                if i in (1, 3): add(mus, at, snare(), drums * 0.5)
                if hats:
                    add(mus, at + BEAT / 2, hat(), drums * 0.25, 0.4); add(mus, at, hat(), drums * 0.15, -0.4)
        x += BAR; k += 1


T05, T08, T09, T10 = cut('l05'), cut('l08'), cut('l09'), cut('l10')
TC = W('l09', 2)  # «¡campeón!»
# 1) gancho: golpe + acorde
add(mus, 0.0, strings([50, 57, 62], 2.6), 0.22)
add(mus, W('l01', 2) - 0.05, timpani(41), 0.7)
add(mus, W('l01', 5) - 0.05, brass([50, 54, 57, 62], 1.6), 0.22)
# 2) la crisis: cuerdas graves en menor y timbales
section(cut('l02'), T05, MIN, 0.14, pv=0.10, tim=0.35)
# 3) el renacer: arpegio que crece
section(T05, T08, MIN[2:] + MIN[:2], 0.15, arp=0.12, drums=0.18, tim=0.2)
# 4) la final: tensión (redoble que crece hasta el corte)
section(T08, T09 - 0.05, [[45, 49, 52]], 0.16, tim=0.45)
roll_d = T09 - 0.05 - (T08 + 0.8)
for i in range(int(roll_d / 0.06)):
    add(mus, T08 + 0.8 + i * 0.06, snare(), 0.08 + 0.25 * i * 0.06 / roll_d)
# 5) ¡campeón!: mayor, metales y batería
add(mus, TC - 0.05, timpani(37), 0.9)
add(mus, TC - 0.05, brass([50, 54, 57, 62, 66], 2.4), 0.3)
section(TC, D - 1.0, MAJ, 0.16, arp=0.13, drums=0.32, hats=True)
for k, n in enumerate([62, 66, 69, 74]):
    add(mus, D - 1.3 + k * 0.05, piano(NOTE(n), 1.6), 0.15)

# ---------- efectos ----------
SFXD = os.path.join(B, f'sfx_{EP}')
fx = {f[:-4]: load(os.path.join(SFXD, f)) for f in os.listdir(SFXD) if f.endswith('.mp3')}


def first(x, d):
    nz = np.where(np.abs(x[:, 0]) > 0.02)[0]
    s0 = max(0, (nz[0] if len(nz) else 0) - int(0.005 * SR))
    y = x[s0: s0 + int(d * SR)].copy()
    n = min(len(y), int(0.04 * SR)); y[-n:] *= np.linspace(1, 0, n)[:, None]
    return y


P = lambda: first(fx['pop'], 0.3)
for lid in ['l02', 'l03', 'l04', 'l05', 'l06', 'l07', 'l08', 'l09', 'l10']:
    add(sfx, cut(lid) - 0.12, fx['whoosh'], 0.25)
# l01
add(sfx, W('l01', 2) - 0.02, fx['stamp'], 0.8)
add(sfx, W('l01', 5) - 0.05, fx['chime'], 0.4)
add(sfx, W('l01', 5) - 0.05, P(), 0.3)
# l02
add(sfx, W('l02', 0), P(), 0.25)
add(sfx, W('l02', 8) - 0.1, P(), 0.2)
add(sfx, W('l02', 12) - 0.3, fx['whoosh'], 0.35)
add(sfx, W('l02', 15) - 0.05, fx['boom'], 0.5)
# l03
add(sfx, W('l03', 1) - 0.1, P(), 0.25)
for i in range(10):
    add(sfx, W('l03', 3) + i * 0.12, first(fx['clink'], 0.2), 0.12, (-0.3, 0.3)[i % 2])
add(sfx, W('l03', 8), fx['sting'], 0.35)
add(sfx, W('l03', 11) - 0.1, P(), 0.3)
add(sfx, W('l03', 12) - 0.05, P(), 0.2)
# l04
add(sfx, W('l04', 1) + 0.05, fx['stamp'], 0.7)
add(sfx, W('l04', 4) - 0.2, fx['horn'], 0.35)
# l05
add(sfx, W('l05', 3) - 0.05, P(), 0.25)
add(sfx, W('l05', 5) - 0.05, fx['chime'], 0.3)
for i in range(3):
    add(sfx, W('l05', 12) + i * 0.15, P(), 0.2, (-0.3, 0, 0.3)[i])
# l06: la moneda cae y rebota
c0 = cut('l06') + (W('l06', 2) - cut('l06')) + 0.6
for i, v in enumerate([0.5, 0.3, 0.18, 0.1]):
    add(sfx, c0 + i * 0.2, first(fx['clink'], 0.3), v)
# l07: un check por escalón
for i in range(3):
    add(sfx, W('l07', 1) + 0.12 + i * 0.32, P(), 0.22)
add(sfx, W('l07', 7) - 0.05, fx['chime'], 0.35)
# l08
add(sfx, W('l08', 0) - 0.05, P(), 0.25)
add(sfx, W('l08', 3) - 0.05, fx['boom'], 0.4)
# l09
add(sfx, TC - 0.35, whistle(1.0), 0.18)
add(sfx, TC - 0.05, fx['boom'], 0.6)
add(sfx, TC, fx['chime'], 0.35)
# l10
add(sfx, W('l10', -1) - 0.05, P(), 0.3)
add(sfx, LN['l10']['end'] + 0.45, P(), 0.35)

# ---------- hinchada ----------
add(amb, cut('l02'), crowd(W('l02', 12) - cut('l02')), 0.10)            # estadio lleno hasta la noticia
add(amb, T08, crowd(T09 - T08, swell=1.5), 0.10)                     # la final
add(amb, TC - 0.05, crowd(D - TC + 0.05, cheer=True), 0.34)         # ¡campeón!

# ---------- voz + mezcla ----------
voz = load(os.path.join(B, f'{EP}_voz.wav'))
vz = np.zeros((N, 2)); vz[:min(N, len(voz))] = voz[:N]
env = np.abs(vz[:, 0]); k = int(0.12 * SR)
env = np.minimum(1, np.convolve(env, np.ones(k) / k, 'same') / 0.08)
duck = (1 - 0.5 * env)[:, None]
mix = mus * duck * 0.34 + amb * (1 - 0.4 * env)[:, None] * 0.8 + sfx * 0.5 + vz * 1.0
bed = mix - vz
on = env > 0.5
r = lambda x: 20 * np.log10(np.sqrt((x[on] ** 2).mean()) + 1e-9)
print(f'voz {r(vz):.1f} dB  fondo {r(bed):.1f} dB  (música {r(mus*duck*0.34):.1f}, hinchada {r(amb):.1f}, efectos {r(sfx*0.5):.1f})')
mix /= np.abs(mix).max() / 0.95
raw = os.path.join(B, f'{EP}_mix_raw.wav')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '2', '-i', '-', raw], input=mix.tobytes(), check=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), os.path.join(B, f'{EP}_mix.wav')], check=True)
print('ok', EP, round(D, 2), 's')
