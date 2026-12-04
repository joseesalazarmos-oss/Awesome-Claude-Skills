#!/usr/bin/env python3
"""Banda sonora de «Galvarino» (Historias de Chile 1): tambores, cuerdas graves, fuego, viento y batalla.

Uso (desde modo-enfoque/):  python3 tools/banda_sonora_hc01.py
Requiere build/cc01_voz.wav (tools/voces.py hc01) y build/sfx_hc01/*.mp3.
Salida: build/hc01_mix.wav (−14 LUFS, picos −1,5 dB)
"""
import json, os, subprocess
import numpy as np

EP = 'hc01'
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



def drum(f=70, d=0.9, v=1.0):
    """tambor grave de cuero (kultrun / tambor de guerra)"""
    t = np.arange(int(d * SR)) / SR
    x = np.sin(2 * np.pi * f * t * (1 + 0.35 * np.exp(-t * 25))) * np.exp(-t * 5) + 0.3 * noise(d, 80, 900) * np.exp(-t * 20)
    return v * x


def wind(d, v=1.0):
    t = np.arange(int(d * SR)) / SR
    x = noise(d, 200, 1400) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.2 * t + 1)) * np.minimum(1, t / 1) * np.minimum(1, (d - t) / 1)
    return v * np.stack([x, np.roll(x, 2000)], 1)


def fire(d, v=1.0):
    x = noise(d, 300, 5000) * 0.25
    cr = np.zeros(int(d * SR))
    for i in range(int(d * 18)):
        a = rng.integers(0, len(cr) - 800); cr[a:a + 800] += noise(800 / SR, 1500, 9000) * np.exp(-np.arange(800) / 120) * rng.uniform(0.3, 1)
    y = (x + cr) * np.minimum(1, np.arange(len(cr)) / SR / 0.5) * np.minimum(1, (d - np.arange(len(cr)) / SR) / 0.5)
    return v * np.stack([y, np.roll(y, 600)], 1)


def clash():
    """choque metálico"""
    t = np.arange(int(1.2 * SR)) / SR
    x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * dcy) for f, dcy in ((1830, 5), (2710, 6), (3950, 8), (5230, 9)))
    return (x / 4 + 0.6 * noise(1.2, 2000, 12000) * np.exp(-t * 40))


BPM = 84; BEAT = 60 / BPM; BAR = 4 * BEAT
DM = [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]]   # Dm Bb Gm A


def bed(a, b, prog, sv, drums=0.0, busy=False, arp=0.0):
    x, k = a, 0
    while x < b - 0.1:
        ch = prog[k % len(prog)]; dur = min(BAR, b - x)
        add(mus, x, strings([n + 12 for n in ch], dur + 0.5), sv)
        add(mus, x, strings([ch[0] - 12], dur + 0.5, att=0.3), sv * 0.9)
        if arp:
            for i in range(8):
                at = x + i * BEAT / 2
                if at >= b: break
                add(mus, at, piano(NOTE(ch[[0, 2, 1, 2][i % 4]] + 12), 1.4), arp * (1 if i % 4 == 0 else 0.6), (-0.3, 0.3)[i % 2])
        if drums:
            pat = [0, 1.5, 2, 3, 3.5] if busy else [0, 2]
            for q in pat:
                at = x + q * BEAT
                if at < b: add(mus, at, drum(62 if q in (0, 2) else 85), drums * (1 if q in (0, 2) else 0.6))
        x += BAR; k += 1


C = {l: cut(l) for l in LN}
TC1 = W('l01', 1) + 0.05          # el hachazo (como en la escena)
TC5 = W('l05', 7)                 # segundo golpe
# gancho: silencio tenso, golpe, cuerda grave
add(mus, 0.0, strings([38, 45], 3.2, att=1.0), 0.18)
add(mus, TC1 - 0.02, drum(48, 1.5), 1.0)
add(mus, TC1 - 0.02, timpani(36), 0.6)
add(mus, C['l02'] + 1.2, brass([50, 57], 1.8), 0.12)
# contexto: tambores lentos y cuerdas en Re menor
bed(C['l03'], C['l06'], DM, 0.13, drums=0.35, arp=0.0)
# nudo: no huyó → consejo → batalla (tambores de guerra)
add(mus, C['l06'], strings([50, 57, 62], 2.0), 0.16)
add(mus, W('l06', 2), drum(55, 1.2), 0.8)
bed(C['l07'], W('l07', 13), DM[1:] + DM[:1], 0.14, drums=0.4, arp=0.09)
add(mus, W('l07', 13) - 0.05, timpani(41), 0.9)
add(mus, W('l07', 13) - 0.05, brass([50, 53, 57, 62], 2.2), 0.25)
bed(W('l07', 13), C['l08'], DM, 0.15, drums=0.5, busy=True, arp=0.1)
bed(C['l08'], C['l11'], [[45, 49, 52], [46, 50, 53]], 0.16, drums=0.55, busy=True, arp=0.12)
add(mus, W('l08', 13) - 0.05, strings([62, 63], 1.8, att=0.05), 0.2)      # escalofrío disonante
add(mus, W('l09', 8) - 0.05, brass([50, 57, 62, 65], 1.8), 0.25)
# cierre: caída y luego solemne en mayor
add(mus, C['l11'], strings([38, 45, 50], 2.6, att=0.4), 0.2)
add(mus, W('l11', 5), drum(45, 1.6), 0.9)
bed(C['l12'], D - 1.0, [[50, 54, 57], [43, 47, 50], [45, 49, 52], [50, 54, 57]], 0.15, drums=0.3, arp=0.12)
add(mus, W('l13', 5) - 0.05, brass([50, 54, 57, 62], 2.5), 0.22)
for k, n in enumerate([62, 66, 69, 74]):
    add(mus, D - 1.3 + k * 0.05, piano(NOTE(n), 1.6), 0.14)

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
for lid in ['l02', 'l03', 'l04', 'l06', 'l07', 'l08', 'l09', 'l12', 'l13', 'l14']:
    add(sfx, C[lid] - 0.12, fx['whoosh'], 0.22)
add(sfx, TC1 - 0.25, fx['whoosh'], 0.5)
add(sfx, TC1, fx['stamp'], 0.9)
add(sfx, TC1, fx['boom'], 0.5)
add(sfx, W('l02', 5) - 0.05, P(), 0.2)
add(sfx, W('l03', 2) - 0.05, fx['boom'], 0.35)
add(sfx, W('l04', 4) - 0.05, P(), 0.2)
add(sfx, W('l04', 7) - 0.05, P(), 0.2)
add(sfx, W('l04', 15) - 0.05, P(), 0.25)
add(sfx, TC5 - 0.3, fx['whoosh'], 0.45)
add(sfx, TC5, fx['stamp'], 0.8)
add(sfx, W('l05', 18) - 0.05, P(), 0.2)
add(sfx, W('l06', 2) - 0.05, P(), 0.25)
add(sfx, W('l07', 4) - 0.05, P(), 0.2)
add(sfx, W('l08', 6) - 0.05, P(), 0.2)
add(sfx, W('l08', 13) - 0.1, fx['sting'], 0.35)
add(sfx, W('l09', 8), clash(), 0.18)
add(sfx, W('l10', 1) + 0.1, clash(), 0.35)
add(sfx, W('l10', 1) + 0.1, fx['boom'], 0.35)
add(sfx, W('l11', 1) - 0.05, fx['boom'], 0.3)
add(sfx, W('l12', 3) - 0.05, P(), 0.2)
add(sfx, W('l12', 9) - 0.05, fx['chime'], 0.3)
add(sfx, W('l13', 5) - 0.05, fx['chime'], 0.3)
add(sfx, W('l14', -1) - 0.05, P(), 0.3)
add(sfx, LN['l14']['end'] + 0.45, P(), 0.35)

# ---------- ambiente ----------
add(amb, C['l03'], wind(C['l07'] - C['l03']), 0.10)
add(amb, C['l07'], fire(C['l08'] - C['l07']), 0.22)
add(amb, W('l07', 13), crowd(C['l08'] - W('l07', 13), cheer=True), 0.25)   # grito de rebelión
add(amb, C['l08'], wind(C['l09'] - C['l08']), 0.12)
add(amb, C['l09'], crowd(C['l11'] - C['l09'], swell=1.0), 0.16)            # fragor de batalla
add(amb, C['l13'], wind(C['l14'] - C['l13']), 0.08)
add(amb, C['l14'], fire(D - C['l14']), 0.15)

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
