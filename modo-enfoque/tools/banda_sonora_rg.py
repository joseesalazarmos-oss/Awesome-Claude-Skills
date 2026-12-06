#!/usr/bin/env python3
"""Banda sonora de «Chile Contado · Las regiones de Chile» (partes 1 y 2): documental alegre.

Arpegio de piano en Re mayor (I–V–vi–IV) a 100 bpm, cuerdas de fondo, pulso suave de bombo,
pops y campanitas en cada región, timbre en las leyes (1974, 2007, 2018), olas en las islas
y viento blanco en la Antártica (Parte 2).
Uso (desde modo-enfoque/):  python3 tools/banda_sonora_rg.py hc10|hc11
Requiere build/<ep>_voz.wav (tools/voces.py) y build/sfx_<ep>/*.mp3.
Salida: build/<ep>_mix.wav (−14 LUFS, picos −1,5 dB)
"""
import json, os, subprocess, sys
import numpy as np

EP = sys.argv[1] if len(sys.argv) > 1 else 'hc10'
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



def snare(d, bpm=96, v=1.0, roll_every=4):
    """redoblante militar: golpes + redobles cada compás"""
    out = np.zeros(int(d * SR)); per = 60 / bpm
    hd = 0.18; tt = np.arange(int(hd * SR)) / SR
    hit = noise(hd, 1500, 8000) * np.exp(-tt * 30) + 0.4 * np.sin(2 * np.pi * 190 * tt) * np.exp(-tt * 40)
    pat = [(0, 1.0), (0.5, 0.45), (0.75, 0.55), (1, 0.8), (1.5, 0.45), (2, 0.9), (2.5, 0.45), (2.75, 0.55), (3, 0.7)]
    for bar in range(int(d / (4 * per)) + 1):
        for off, g in pat:
            s = (bar * 4 + off) * per
            a = int(s * SR); b = min(len(out), a + len(hit))
            if b > a: out[a:b] += g * hit[:b - a]
        if bar % roll_every == roll_every - 1:
            for k in range(12):
                s = (bar * 4 + 3.25) * per + k * per * 0.06
                a = int(s * SR); b = min(len(out), a + len(hit))
                if b > a: out[a:b] += (0.25 + 0.05 * k) * hit[:b - a]
    out *= np.minimum(1, np.arange(len(out)) / SR / 1.0) * np.minimum(1, (d - np.arange(len(out)) / SR) / 0.8)
    return v * out


def kick(d, bpm=96, v=1.0, every=2):
    out = np.zeros(int(d * SR)); per = 60 / bpm
    h = thud(1.0)[:int(0.7 * SR)]
    for k in range(int(d / (per * every)) + 1):
        a = int(k * per * every * SR); b = min(len(out), a + len(h))
        if b > a: out[a:b] += h[:b - a]
    return v * out * np.minimum(1, np.arange(len(out)) / SR / 0.5)


def brass(n, d, v=1.0):
    """clarín (corneta) lejano"""
    t = np.arange(int(d * SR)) / SR; f = NOTE(n)
    x = sum(np.sin(2 * np.pi * f * k * t + 0.003 * np.sin(2 * np.pi * 5.5 * t)) * (0.9 ** k) for k in range(1, 9))
    env = np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.12)
    y = x * env / 4
    F = np.fft.rfft(y); fr = np.fft.rfftfreq(len(y), 1 / SR); F[fr > 3000] *= 0.3; y = np.fft.irfft(F, len(y))
    return v * y


def clocktick(d, v=1.0):
    """tic-tac de reloj de bolsillo"""
    out = np.zeros(int(d * SR)); hd = 0.03; tt = np.arange(int(hd * SR)) / SR
    for k in range(int(d * 2)):
        f0 = 3800 if k % 2 == 0 else 3000
        h = np.sin(2 * np.pi * f0 * tt) * np.exp(-tt * 300) + 0.4 * noise(hd, 3000, 9000) * np.exp(-tt * 250)
        a = int(k * 0.5 * SR); b = min(len(out), a + len(h))
        if b > a: out[a:b] += h[:b - a]
    return v * out


def sea(d, v=1.0):
    """olas rompiendo"""
    t = np.arange(int(d * SR)) / SR
    sw = 0.35 + 0.65 * (0.5 + 0.5 * np.sin(2 * np.pi * t / 7.5)) ** 3
    x = noise(d, 120, 2500) * sw * np.minimum(1, t / 1.5) * np.minimum(1, (d - t) / 1.5)
    return v * np.stack([x, np.roll(x, 4000)], 1)


def boom(v=1.0):
    """cañonazo lejano (grave, sin estridencia)"""
    d = 3.0; t = np.arange(int(d * SR)) / SR
    x = np.sin(2 * np.pi * 38 * t * (1 + 0.8 * np.exp(-t * 12))) * np.exp(-t * 1.6) + 0.5 * noise(d, 30, 600) * np.exp(-t * 2.5)
    return v * x


C = {l: cut(l) for l in LN}
ids = list(LN)
P1 = EP == 'hc10'
# ---------- música: Re mayor, arpegio + cuerdas ----------
PROG = [[50, 57, 62, 66], [45, 52, 57, 61], [47, 54, 59, 62], [43, 50, 55, 59]]
BPM = 100; E8 = 30 / BPM; BAR = 8 * E8
nbar = int(D / BAR) + 1
quiet = []  # tramos sin arpegio (más íntimos)
if not P1:
    quiet = [(C['l24'], C['l28'])]
def is_quiet(s):
    return any(a <= s < b for a, b in quiet)
for bi in range(nbar):
    ch = PROG[bi % 4]; s0 = bi * BAR
    add(mus, s0, strings([n - 12 for n in ch[:3]], BAR + 0.5, att=0.4), 0.22)
    if s0 < 0.6 or is_quiet(s0):
        continue
    pat = [0, 1, 2, 3, 2, 1, 2, 3]
    for k, j in enumerate(pat):
        s = s0 + k * E8
        if s > D - 2.5: break
        add(mus, s, piano(NOTE(ch[j] + 12), 0.9, 0.55 if k % 2 else 0.8), 0.20, pan=0.25 if k % 2 else -0.25)
    if not is_quiet(s0):
        for q in range(4):
            add(mus, s0 + q * 2 * E8, thud(0.5)[:int(0.5 * SR)], 0.10)
if not P1:
    a, b = quiet[0]
    add(mus, a, drone(NOTE(38), b - a + 1), 0.30)
    for k, n in enumerate([62, 66, 69, 74, 69, 66] * 6):
        if a + k * 0.9 < b: add(mus, a + k * 0.9, bell(NOTE(n), 3.0, 0.5), 0.06)
for k, n in enumerate([50, 57, 62, 66]):
    add(mus, D - 2.4 + k * 0.12, piano(NOTE(n + 12), 2.4), 0.16)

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
    add(sfx, C[lid] - 0.12, fx['whoosh'], 0.08)
add(sfx, W('l01', -1) - 0.05, fx['sting'], 0.3)
if P1:
    add(sfx, W('l01', 3) - 0.05, P(), 0.25)
    add(sfx, W('l04', 11) - 0.05, P(), 0.25)
    add(sfx, C['l06'] + 0.4, fx['stamp'], 0.4)
    add(sfx, C['l07'] + 0.5, fx['chime'], 0.18)
    for lid in ['l%02d' % i for i in range(10, 23)]:
        add(sfx, C[lid] + 0.25, fx['chime'], 0.15)
        add(sfx, C[lid] + 0.6, P(), 0.2)
    add(sfx, W('l23', -2) - 0.05, fx['stamp'], 0.4)
    for i in range(3):
        add(sfx, C['l25'] + 0.5 + i * 0.9, P(), 0.25)
    add(sfx, C['l28'] + 0.3, fx['sting'], 0.2)
    add(sfx, W('l30', 13) - 0.05, P(), 0.3)
    add(amb, 0, sea(D), 0.035)
else:
    add(sfx, W('l01', 3) - 0.05, P(), 0.25)
    add(sfx, C['l05'] + 0.3, fx['stamp'], 0.35)
    for lid in ('l06', 'l08', 'l11'):
        add(sfx, C[lid] + 0.3, fx['chime'], 0.2)
    for lid in ('l07', 'l09'):
        add(sfx, C[lid] + 0.4, P(), 0.25)
    for w in (9, 14, 17, 20, 23):
        add(sfx, W('l10', w) - 0.05, P(), 0.18)
    add(sfx, C['l12'] + 0.4, fx['stamp'], 0.45)
    add(sfx, C['l13'] + 0.5, fx['stamp'], 0.35)
    for lid, ws in (('l14', [7, 10, 11, 12, 13, 14, 15, 16]), ('l15', [0, 1, 2, 3, 5, 7, 9, 11])):
        for w in ws:
            add(sfx, W(lid, w) - 0.03, P(), 0.12)
    for lid in ('l17', 'l18', 'l19', 'l21'):
        add(sfx, C[lid] + 0.35, fx['chime'], 0.16)
    add(sfx, C['l23'] + 0.4, fx['stamp'], 0.35)
    add(sfx, C['l26'] + 0.3, fx['stamp'], 0.35)
    add(sfx, C['l27'] + 2.0, fx['stamp'], 0.45)
    add(sfx, C['l28'] + 0.2, fx['sting'], 0.25)
    add(sfx, W('l30', 7) - 0.05, P(), 0.3)
    add(amb, C['l16'], sea(C['l23'] - C['l16'] + 1.5), 0.10)
    add(amb, C['l24'], blizzard(C['l28'] - C['l24'] + 1.0), 0.06)
add(sfx, LN[ids[-1]]['end'] + 0.3, P(), 0.35)

# ---------- voz + mezcla ----------
voz = load(os.path.join(B, f'{EP}_voz.wav'))
vz = np.zeros((N, 2)); vz[:min(N, len(voz))] = voz[:N]
env = np.abs(vz[:, 0]); k = int(0.12 * SR)
env = np.minimum(1, np.convolve(env, np.ones(k) / k, 'same') / 0.08)
duck = (1 - 0.5 * env)[:, None]
mix = mus * duck * 0.52 + amb * (1 - 0.4 * env)[:, None] * 0.8 + sfx * 0.5 + vz * 1.0
bed = mix - vz
on = env > 0.5
r = lambda x: 20 * np.log10(np.sqrt((x[on] ** 2).mean()) + 1e-9)
print(f'voz {r(vz):.1f} dB  fondo {r(bed):.1f} dB  (música {r(mus*duck*0.52):.1f}, ambiente {r(amb):.1f}, efectos {r(sfx*0.5):.1f})')
mix /= np.abs(mix).max() / 0.95
raw = os.path.join(B, f'{EP}_mix_raw.wav')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '2', '-i', '-', raw], input=mix.tobytes(), check=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), os.path.join(B, f'{EP}_mix.wav')], check=True)
print('ok', EP, round(D, 2), 's')
