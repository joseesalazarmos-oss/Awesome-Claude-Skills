#!/usr/bin/env python3
"""Banda sonora de «El Riñihuazo» (Historias de Chile 3): estruendo, sirena, lluvia, maquinaria y cuerdas épicas.

Uso (desde modo-enfoque/):  python3 tools/banda_sonora_hc03.py
Requiere build/hc03_voz.wav (tools/voces.py hc03) y build/sfx_hc03/*.mp3.
Salida: build/hc03_mix.wav (−14 LUFS, picos −1,5 dB)
"""
import json, os, subprocess
import numpy as np

EP = 'hc03'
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


C = {l: cut(l) for l in LN}
# ---------- música: cuerdas en Re menor que pasan a Re mayor; dron grave de tensión ----------
add(mus, C['l02'], drone(NOTE(38), C['l09'] - C['l02'] + 0.8), 0.45)
add(mus, C['l09'], drone(NOTE(38), C['l14'] - C['l09'] + 0.8), 0.35)
SEC = [
    ('l01', [38, 45, 50]), ('l02', [38, 45, 53]), ('l03', [38, 46, 53]), ('l04', [36, 43, 52]),
    ('l05', [34, 41, 50]), ('l06', [33, 40, 49]), ('l07', [34, 46, 53]), ('l08', [33, 45, 52, 55]),
    ('l09', [38, 45, 53]), ('l10', [41, 48, 57]), ('l11', [36, 43, 52]), ('l12', [34, 41, 50]),
    ('l13', [33, 45, 49, 52]), ('l14', [38, 45, 50, 54]), ('l15', [43, 50, 55, 59]), ('l16', [38, 45, 50, 54, 57]),
    ('l17', [43, 50, 55, 59]),
]
ids = [s[0] for s in SEC]
for i, (lid, ch) in enumerate(SEC):
    a = C[lid]; b = C[ids[i + 1]] if i + 1 < len(ids) else D
    add(mus, a, strings(ch, b - a + 0.6, att=0.8), 0.55 if i >= 13 else 0.42)
# pulso grave (sin batería): cuerdas en ostinato durante el trabajo
for k in range(int((C['l14'] - C['l10']) / 0.36)):
    add(mus, C['l10'] + k * 0.36, strings([26 if (k // 8) % 2 == 0 else 24], 0.3, att=0.02), 0.35)
for k, n in enumerate([62, 66, 69, 74]):
    add(mus, W('l15', 4) + k * 0.12, piano(NOTE(n), 2.2), 0.12)
for k, n in enumerate([62, 66, 69]):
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
for lid in ['l02', 'l04', 'l05', 'l06', 'l08', 'l09', 'l11', 'l12', 'l13', 'l15', 'l16', 'l17']:
    add(sfx, C[lid] - 0.12, fx['whoosh'], 0.15)
add(sfx, 0, rumble(C['l02'] + 0.5), 0.9)
add(sfx, 0.3, fx['boom'], 0.5)
add(sfx, W('l01', 8) - 0.1, fx['boom'], 0.4)
add(sfx, W('l02', 3), tick(), 0.3)
for k in range(int((C['l03'] - W('l02', 3)) / 0.5)):
    add(sfx, W('l02', 3) + k * 0.5, tick(), 0.25)
add(sfx, W('l03', 4) - 0.1, rumble(C['l04'] - W('l03', 4) + 1.5), 1.0)
add(sfx, W('l03', 7) - 0.1, P(), 0.2)
add(sfx, W('l04', 1) - 0.1, fx['boom'], 0.3)
add(sfx, W('l04', 11) - 0.1, gush(2.5), 0.35)
add(sfx, W('l04', 16) - 0.05, P(), 0.15)
add(sfx, W('l04', 18) - 0.05, P(), 0.15)
for i in range(3):
    add(sfx, W('l05', 5) + i * 0.3, rumble(0.9), 0.6)
    add(sfx, W('l05', 5) + i * 0.3, fx['boom'], 0.2)
add(sfx, W('l06', 10) - 0.2, P(), 0.2)
add(sfx, W('l08', 4), fx['sting'], 0.25)
add(sfx, W('l08', 16) - 0.1, fx['boom'], 0.25)
add(sfx, W('l09', 1) - 0.05, P(), 0.2)
add(sfx, W('l10', 16) - 0.05, rumble(1.6), 0.6)
for i in range(4):
    add(sfx, C['l11'] + 0.3 + i * 0.9, fx['clink'] if 'clink' in fx else P(), 0.1)
add(sfx, W('l12', 8) - 0.05, fx['stamp'], 0.4)
add(sfx, W('l12', 10) - 0.05, fx['stamp'], 0.4)
for i in range(3):
    add(sfx, C['l13'] + 0.1 + i * 0.47, P(), 0.15)
add(sfx, W('l14', 8) - 0.1, fx['boom'], 0.35)
add(sfx, W('l15', 4) - 0.1, fx['chime'], 0.3)
add(sfx, W('l16', 10) - 0.05, fx['chime'], 0.2)
add(sfx, W('l17', -1) - 0.05, P(), 0.3)
add(sfx, LN['l17']['end'] + 0.45, P(), 0.35)

# ---------- ambiente ----------
add(amb, 0.2, siren(C['l03'] - 0.2), 0.10)
add(amb, C['l02'], rain(C['l03'] - C['l02']), 0.10)
add(amb, C['l06'], rain(C['l08'] - C['l06']), 0.14)
add(amb, C['l09'], rain(C['l13'] - C['l09']), 0.16)
add(amb, C['l10'], engine(C['l12'] - C['l10']), 0.18)
add(amb, C['l13'], rain(C['l14'] - C['l13']), 0.10)
add(amb, W('l14', 7), gush(C['l15'] - W('l14', 7) + 1.0), 0.30)
add(amb, C['l17'], gush(D - C['l17']), 0.08)

# ---------- voz + mezcla ----------
voz = load(os.path.join(B, f'{EP}_voz.wav'))
vz = np.zeros((N, 2)); vz[:min(N, len(voz))] = voz[:N]
env = np.abs(vz[:, 0]); k = int(0.12 * SR)
env = np.minimum(1, np.convolve(env, np.ones(k) / k, 'same') / 0.08)
duck = (1 - 0.5 * env)[:, None]
mix = mus * duck * 0.22 + amb * (1 - 0.4 * env)[:, None] * 0.55 + sfx * 0.35 + vz * 1.0
bed = mix - vz
on = env > 0.5
r = lambda x: 20 * np.log10(np.sqrt((x[on] ** 2).mean()) + 1e-9)
print(f'voz {r(vz):.1f} dB  fondo {r(bed):.1f} dB  (música {r(mus*duck*0.22):.1f}, ambiente {r(amb):.1f}, efectos {r(sfx*0.35):.1f})')
mix /= np.abs(mix).max() / 0.95
raw = os.path.join(B, f'{EP}_mix_raw.wav')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '2', '-i', '-', raw], input=mix.tobytes(), check=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), os.path.join(B, f'{EP}_mix.wav')], check=True)
print('ok', EP, round(D, 2), 's')
