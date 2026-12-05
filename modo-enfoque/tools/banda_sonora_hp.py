#!/usr/bin/env python3
"""Banda sonora de «Chile Contado · Caso Hans Pozo» (partes 1 y 2): crónica policial nocturna.

Dron grave en Re menor, pulso sordo de tensión, piano frágil, ciudad de noche y sirena lejana.
Uso (desde modo-enfoque/):  python3 tools/banda_sonora_hp.py hc06|hc07
Requiere build/<ep>_voz.wav (tools/voces.py) y build/sfx_<ep>/*.mp3.
Salida: build/<ep>_mix.wav (−14 LUFS, picos −1,5 dB)
"""
import json, os, subprocess, sys
import numpy as np

EP = sys.argv[1] if len(sys.argv) > 1 else 'hc06'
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


def blizzard(d, v=1.0):
    """viento blanco: ráfagas fuertes con silbido"""
    t = np.arange(int(d * SR)) / SR
    g = 0.55 + 0.45 * np.abs(np.sin(2 * np.pi * 0.37 * t) * np.sin(2 * np.pi * 0.13 * t + 1))
    x = noise(d, 150, 3000) * g + 0.35 * noise(d, 2500, 7000) * g ** 2
    wh = np.sin(2 * np.pi * np.cumsum(900 + 400 * np.sin(2 * np.pi * 0.21 * t)) / SR) * 0.12 * g
    y = (x + wh) * np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 1.0)
    return v * np.stack([y, np.roll(y, 2500)], 1)


def bell(f, d=4.0, v=1.0):
    t = np.arange(int(d * SR)) / SR
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * dc) for r, a, dc in ((1, 1, 0.9), (2.76, 0.4, 1.6), (5.4, 0.2, 2.5), (0.5, 0.3, 0.6)))
    return v * x




def pulse(d, bpm=56, v=1.0):
    """latido sordo de tensión"""
    out = np.zeros(int(d * SR)); per = 60 / bpm
    hit = thud(1.0)[:int(0.6 * SR)] * np.exp(-np.arange(int(0.6 * SR)) / SR * 6)
    for k in range(int(d / per)):
        for off, g in ((0, 1.0), (0.28, 0.6)):
            a = int((k * per + off) * SR); b = min(len(out), a + len(hit))
            if b > a: out[a:b] += g * hit[:b - a]
    out *= np.minimum(1, np.arange(len(out)) / SR / 1.5)
    return v * out


def siren(d, v=1.0):
    """sirena lejana (filtrada)"""
    t = np.arange(int(d * SR)) / SR
    f = 750 + 350 * np.sin(2 * np.pi * 0.45 * t)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    F = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR); F[fr > 1800] *= 0.2; x = np.fft.irfft(F, len(x))
    x *= np.minimum(1, t / 1.2) * np.minimum(1, (d - t) / 1.2)
    return v * np.stack([x * 0.6, x], 1)


def city(d, v=1.0):
    """ciudad de noche: rumor grave + autos lejanos"""
    t = np.arange(int(d * SR)) / SR
    x = 0.7 * noise(d, 40, 400) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.05 * t))
    for k in range(int(d / 6)):
        c = k * 6 + rng.uniform(0, 3); w = np.exp(-((t - c) / 1.5) ** 2)
        x += 0.5 * noise(d, 150, 1200) * w
    x *= np.minimum(1, t / 1.5) * np.minimum(1, (d - t) / 1.5)
    return v * np.stack([x, np.roll(x, 3000)], 1)


C = {l: cut(l) for l in LN}
ids = list(LN)
P1 = EP == 'hc06'
# ---------- música: Re menor, oscura ----------
PROG = [[38, 45, 53], [34, 41, 50], [36, 43, 52], [33, 40, 49], [38, 45, 50, 53], [31, 38, 46, 50]]
add(mus, 0, drone(NOTE(38), D), 0.40)
for i, lid in enumerate(ids):
    a = C[lid]; b = C[ids[i + 1]] if i + 1 < len(ids) else D
    add(mus, a, strings(PROG[(i // 2) % len(PROG)], b - a + 0.6, att=1.0), 0.30)
# tensión: pulso en la investigación
TENSE = (('l13', 'l20'), ('l26', 'l30')) if P1 else (('l06', 'l11'), ('l14', 'l17'))
for a, b in TENSE:
    add(mus, C[a], pulse(C[b] - C[a] + 0.3), 0.35)
# piano frágil (motivo descendente) en los momentos humanos
MOT = [74, 72, 69, 65, 62]
PIANO = ['l20', 'l21', 'l22', 'l24', 'l25'] if P1 else ['l04', 'l26', 'l28', 'l29']
for lid in PIANO:
    for k, n in enumerate(MOT):
        add(mus, C[lid] + 0.3 + k * 0.55, piano(NOTE(n), 2.6), 0.09)
for k, n in enumerate([50, 57, 62]):
    add(mus, D - 2.0 + k * 0.1, piano(NOTE(n), 2.0), 0.12)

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
for lid in ids[1:]:
    add(sfx, C[lid] - 0.12, fx['whoosh'], 0.12)
if P1:
    add(sfx, W('l02', 2) - 0.1, fx['sting'], 0.30)
    add(sfx, W('l03', 2) - 0.1, thud(), 0.30)
    add(sfx, W('l05', 14) - 0.1, P(), 0.2)
    add(sfx, W('l08', 13) - 0.05, fx['stamp'], 0.5)
    add(sfx, W('l09', 1) - 0.1, fx['whoosh'], 0.4)
    add(sfx, W('l09', 11) - 0.1, thud(), 0.3)
    add(sfx, W('l10', 9) - 0.05, fx['stamp'], 0.5)
    for i in range(13):
        add(sfx, W('l14', 10) - 0.1 + i * 0.04, first(fx['pop'], 0.15), 0.06)
    add(sfx, W('l14', 10) + 0.3, fx['stamp'], 0.5)
    add(sfx, W('l16', 11) - 0.1, fx['chime'], 0.2)
    add(sfx, W('l18', 14) - 0.1, P(), 0.25)
    add(sfx, W('l19', 13) - 0.05, fx['stamp'], 0.5)
    add(sfx, W('l19', 13) - 0.05, fx['chime'], 0.15)
    add(sfx, W('l20', 14) - 0.1, thud(), 0.3)
    add(sfx, W('l29', 7) - 0.15, fx['sting'], 0.35)
    for i in range(4):
        add(sfx, W('l29', 7) + i * 0.12, P(), 0.12)
else:
    add(sfx, W('l01', 12) - 0.1, fx['sting'], 0.25)
    add(sfx, W('l02', 2) - 0.1, thud(), 0.30)
    add(sfx, W('l07', 13) - 0.05, fx['stamp'], 0.45)
    add(sfx, W('l09', 9) - 0.1, P(), 0.25)
    add(sfx, W('l10', 6) - 0.1, fx['sting'], 0.35)
    add(sfx, W('l10', 6) - 0.1, thud(), 0.3)
    add(sfx, W('l15', 7), thud(0.6), 0.25)
    add(sfx, W('l21', 7) - 0.05, fx['stamp'], 0.5)
    add(sfx, W('l22', 11) - 0.05, fx['stamp'], 0.5)
    add(sfx, W('l24', 12) - 0.05, fx['stamp'], 0.55)
    add(sfx, W('l25', 0) - 0.1, thud(), 0.3)
    add(sfx, W('l28', 5) - 0.1, fx['chime'], 0.18)
    add(sfx, W('l30', 6) - 0.1, P(), 0.3)
add(sfx, LN[ids[-1]]['end'] + 0.3, P(), 0.35)

# ---------- ambiente ----------
add(amb, 0, city(D), 0.10)
if P1:
    add(amb, C['l02'], siren(C['l03'] - C['l02'] + 1.0), 0.06)
    add(amb, C['l05'] + 3.5, siren(4.0), 0.05)
else:
    add(amb, W('l14', 9) - 1.0, siren(C['l15'] - W('l14', 9) + 1.2), 0.06)

# ---------- voz + mezcla ----------
voz = load(os.path.join(B, f'{EP}_voz.wav'))
vz = np.zeros((N, 2)); vz[:min(N, len(voz))] = voz[:N]
env = np.abs(vz[:, 0]); k = int(0.12 * SR)
env = np.minimum(1, np.convolve(env, np.ones(k) / k, 'same') / 0.08)
duck = (1 - 0.5 * env)[:, None]
mix = mus * duck * 0.3 + amb * (1 - 0.4 * env)[:, None] * 0.8 + sfx * 0.5 + vz * 1.0
bed = mix - vz
on = env > 0.5
r = lambda x: 20 * np.log10(np.sqrt((x[on] ** 2).mean()) + 1e-9)
print(f'voz {r(vz):.1f} dB  fondo {r(bed):.1f} dB  (música {r(mus*duck*0.3):.1f}, ambiente {r(amb):.1f}, efectos {r(sfx*0.5):.1f})')
mix /= np.abs(mix).max() / 0.95
raw = os.path.join(B, f'{EP}_mix_raw.wav')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '2', '-i', '-', raw], input=mix.tobytes(), check=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), os.path.join(B, f'{EP}_mix.wav')], check=True)
print('ok', EP, round(D, 2), 's')
