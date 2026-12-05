#!/usr/bin/env python3
"""Banda sonora de «El milagro de la Mina San José» (Historias de Chile 5): golpe metálico, tensión grave y final luminoso.

Uso (desde modo-enfoque/):  python3 tools/banda_sonora_hc05.py
Requiere build/hc05_voz.wav (tools/voces.py hc05) y build/sfx_hc05/*.mp3.
Salida: build/hc05_mix.wav (−14 LUFS, picos −1,5 dB)
"""
import json, os, subprocess
import numpy as np

EP = 'hc05'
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


def wind(d, v=1.0):
    t = np.arange(int(d * SR)) / SR
    x = noise(d, 200, 1400) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.2 * t + 1)) * np.minimum(1, t / 1) * np.minimum(1, (d - t) / 1)
    return v * np.stack([x, np.roll(x, 2000)], 1)




def drone(f, d, v=1.0):
    """dron oscuro: fundamental + quinta, con batido lento y ruido grave"""
    t = np.arange(int(d * SR)) / SR
    x = np.zeros_like(t)
    for ff, a in ((f, 1), (f * 1.5, 0.35), (f * 2.003, 0.3), (f * 0.5, 0.5)):
        x += a * np.sin(2 * np.pi * ff * t + 0.3 * np.sin(2 * np.pi * 0.07 * t))
    x *= 0.75 + 0.25 * np.sin(2 * np.pi * 0.13 * t)
    x += 0.15 * noise(d, 40, 220)
    env = np.minimum(1, t / 2.0) * np.minimum(1, (d - t) / 1.5)
    y = v * x * env / 2
    return np.stack([y, np.roll(y, 900)], 1)


def static(d, v=1.0):
    """estática de radio antigua"""
    t = np.arange(int(d * SR)) / SR
    x = noise(d, 800, 6000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3.1 * t))) * 0.5
    x += 0.3 * np.sin(2 * np.pi * (1200 + 300 * np.sin(2 * np.pi * 0.8 * t)) * t) * np.exp(-((t % 1.3) * 4))
    return v * x * np.minimum(1, t / 0.2) * np.minimum(1, (d - t) / 0.3)


def tick():
    """tecla de máquina de escribir"""
    d = 0.06; t = np.arange(int(d * SR)) / SR
    return noise(d, 2000, 9000) * np.exp(-t * 120) + 0.5 * np.sin(2 * np.pi * 180 * t) * np.exp(-t * 60)


def thud(v=1.0):
    """golpe grave y sordo (sin disparos)"""
    d = 2.5; t = np.arange(int(d * SR)) / SR
    x = np.sin(2 * np.pi * 42 * t * (1 + 0.5 * np.exp(-t * 18))) * np.exp(-t * 2.2) + 0.25 * noise(d, 30, 300) * np.exp(-t * 6)
    return v * x


def rumble(d, v=1.0):
    """estruendo subterráneo"""
    t = np.arange(int(d * SR)) / SR
    x = noise(d, 20, 140) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)) + 0.5 * np.sin(2 * np.pi * 34 * t) * noise(d, 2, 12)
    env = np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 1.0)
    return v * x * env


def siren(d, v=1.0):
    t = np.arange(int(d * SR)) / SR
    f = 600 + 350 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.35 * t - np.pi / 2))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.3 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)
    return v * x * np.minimum(1, t / 0.8) * np.minimum(1, (d - t) / 1.0) / 1.4


def rain(d, v=1.0):
    x = noise(d, 1500, 11000) * 0.5 + noise(d, 300, 1500) * 0.25
    t = np.arange(len(x)) / SR
    y = x * np.minimum(1, t / 0.5) * np.minimum(1, (d - t) / 0.5)
    return v * np.stack([y, np.roll(y, 1500)], 1)


def engine(d, v=1.0):
    """motor diésel de tractor"""
    t = np.arange(int(d * SR)) / SR
    f0 = 38 + 3 * np.sin(2 * np.pi * 0.3 * t)
    ph = 2 * np.pi * np.cumsum(f0) / SR
    x = sum(np.sign(np.sin(k * ph)) / k ** 1.5 for k in range(1, 6)) * 0.3 + 0.2 * noise(d, 60, 600)
    return v * x * np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.6)


def gush(d, v=1.0):
    """agua que sale por el canal"""
    t = np.arange(int(d * SR)) / SR
    x = noise(d, 80, 2500) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.5 * t)) + 0.3 * noise(d, 2500, 8000)
    y = x * np.minimum(1, t / 1.2) * np.minimum(1, (d - t) / 1.2)
    return v * np.stack([y, np.roll(y, 900)], 1)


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





def clang(v=1.0):
    """golpe metálico resonando en roca profunda"""
    d = 4.0; t = np.arange(int(d * SR)) / SR
    x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * dc) for f, a, dc in ((92, 1, 1.0), (233, 0.6, 1.4), (517, 0.4, 2.0), (1180, 0.25, 3.5), (2730, 0.12, 6)))
    x += 0.6 * noise(d, 40, 400) * np.exp(-t * 6)
    y = x / 2
    return v * np.stack([y + 0.4 * np.roll(y, int(0.18 * SR)), y + 0.4 * np.roll(y, int(0.27 * SR))], 1)


def drill(d, v=1.0):
    t = np.arange(int(d * SR)) / SR
    x = 0.5 * np.sign(np.sin(2 * np.pi * 47 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)) + 0.4 * noise(d, 300, 3000)
    return v * x * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.5) * 0.5


def drips(d, v=1.0):
    y = np.zeros(int(d * SR))
    for k in range(int(d * 1.3)):
        a = rng.integers(0, len(y) - 4000); tt = np.arange(4000) / SR
        y[a:a + 4000] += np.sin(2 * np.pi * rng.uniform(1200, 2200) * tt * (1 + 0.6 * np.exp(-tt * 60))) * np.exp(-tt * 40) * rng.uniform(0.3, 1)
    return v * np.stack([y, np.roll(y, 700)], 1)


C = {l: cut(l) for l in LN}
# ---------- música: tensión grave en Do menor → final luminoso en Do mayor ----------
add(mus, 0, drone(NOTE(36), C['l08'] + 0.8), 0.45)
add(mus, C['l08'], drone(NOTE(36), C['l10'] - C['l08'] + 0.8), 0.25)
SEC = [
    ('l01', [36, 43, 51]), ('l02', [36, 43, 48, 51]), ('l03', [32, 39, 48]), ('l04', [36, 43, 51]),
    ('l05', [31, 38, 50]), ('l06', [32, 39, 48]), ('l07', [36, 43, 51]), ('l08', [31, 38, 47, 50]),
    ('l09', [36, 43, 52, 55]), ('l10', [41, 48, 57, 60]), ('l11', [38, 45, 53]), ('l12', [43, 50, 55, 59]),
    ('l13', [36, 43, 52, 55, 60]), ('l14', [41, 48, 57, 60]), ('l15', [43, 50, 55, 59, 62]), ('l16', [36, 43, 52, 55]),
]
ids = [s[0] for s in SEC]
for i, (lid, ch) in enumerate(SEC):
    a = C[lid]; b = C[ids[i + 1]] if i + 1 < len(ids) else D
    add(mus, a, strings(ch, b - a + 0.6, att=0.9), 0.5 if i >= 8 else 0.38)
for k, n in enumerate([60, 64, 67, 72]):
    add(mus, W('l09', 5) + k * 0.35, piano(NOTE(n), 2.4), 0.12)
for k, n in enumerate([60, 64, 67, 72, 76]):
    add(mus, W('l13', 14) + k * 0.12, piano(NOTE(n), 2.4), 0.12)
for k, n in enumerate([60, 64, 67]):
    add(mus, D - 1.6 + k * 0.08, piano(NOTE(n), 1.8), 0.12)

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
for lid in ['l02', 'l03', 'l04', 'l05', 'l06', 'l07', 'l09', 'l11', 'l12', 'l14', 'l15', 'l16']:
    add(sfx, C[lid] - 0.12, fx['whoosh'], 0.15)
add(sfx, 0.15, clang(), 0.55)
add(sfx, W('l01', 6) - 0.15, rumble(2.2), 0.8)
add(sfx, W('l01', 6) - 0.1, fx['boom'], 0.45)
add(sfx, W('l01', 6) - 0.1, clang(), 0.4)
for k in range(17):
    add(sfx, C['l02'] + 0.1 + k * 0.09, tick(), 0.12)
add(sfx, W('l03', 7) - 0.1, P(), 0.2)
add(sfx, W('l03', 12) - 0.1, P(), 0.15)
add(sfx, W('l04', 6) - 0.1, fx['boom'], 0.25)
for i in range(3):
    add(sfx, W('l05', [6, 7, 9][i]) - 0.1, P(), 0.15)
add(sfx, W('l07', 6) - 0.1, P(), 0.15)
add(sfx, W('l07', 12) - 0.1, P(), 0.15)
add(sfx, W('l08', 14) - 0.1, fx['chime'], 0.3)
add(sfx, W('l09', 5) - 0.1, fx['sting'], 0.2)
add(sfx, W('l10', 2) - 0.1, fx['boom'], 0.25)
add(sfx, W('l12', 9) - 0.1, P(), 0.2)
add(sfx, W('l13', 14) - 0.1, fx['chime'], 0.35)
for i in range(4):
    add(sfx, C['l14'] + 0.2 + i * 0.25, P(), 0.12)
add(sfx, W('l15', 4) - 0.1, fx['chime'], 0.2)
add(sfx, W('l16', -1) - 0.05, P(), 0.3)
add(sfx, LN['l16']['end'] + 0.45, P(), 0.35)

# ---------- ambiente ----------
add(amb, C['l02'], drips(C['l03'] - C['l02']), 0.10)
add(amb, C['l05'], drips(C['l06'] - C['l05']), 0.10)
add(amb, C['l06'], drill(C['l07'] - C['l06']), 0.16)
add(amb, C['l07'], drips(C['l08'] - C['l07']), 0.10)
add(amb, W('l08', 6), drill(1.8), 0.14)
add(amb, C['l10'], crowd(C['l11'] - C['l10'] + 0.5, cheer=True), 0.30)
add(amb, C['l12'], drill(1.6), 0.12)
add(amb, W('l13', 10), crowd(C['l14'] - W('l13', 10) + 0.6, cheer=True), 0.30)

# ---------- voz + mezcla ----------
voz = load(os.path.join(B, f'{EP}_voz.wav'))
vz = np.zeros((N, 2)); vz[:min(N, len(voz))] = voz[:N]
env = np.abs(vz[:, 0]); k = int(0.12 * SR)
env = np.minimum(1, np.convolve(env, np.ones(k) / k, 'same') / 0.08)
duck = (1 - 0.5 * env)[:, None]
mix = mus * duck * 0.3 + amb * (1 - 0.4 * env)[:, None] * 0.55 + sfx * 0.35 + vz * 1.0
bed = mix - vz
on = env > 0.5
r = lambda x: 20 * np.log10(np.sqrt((x[on] ** 2).mean()) + 1e-9)
print(f'voz {r(vz):.1f} dB  fondo {r(bed):.1f} dB  (música {r(mus*duck*0.3):.1f}, ambiente {r(amb):.1f}, efectos {r(sfx*0.35):.1f})')
mix /= np.abs(mix).max() / 0.95
raw = os.path.join(B, f'{EP}_mix_raw.wav')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '2', '-i', '-', raw], input=mix.tobytes(), check=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), os.path.join(B, f'{EP}_mix.wav')], check=True)
print('ok', EP, round(D, 2), 's')
