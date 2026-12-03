#!/usr/bin/env python3
"""Banda sonora de "Modo Enfoque — Ep. 5: Deja de compararte": música sintetizada + efectos + voz, sincronizado con el timeline.

Uso (desde modo-enfoque/):  python3 tools/banda_sonora_ep5.py
Requiere build/ep5_voz.wav (tools/voces.py) y build/sfx_ep5/*.mp3 (efectos de Epidemic Sound vía Higgsfield).
Salida: build/ep5_mix.wav
"""
import json, os, subprocess
import numpy as np

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
B = os.path.join(BASE, 'build')
SR = 44100
TL = json.load(open(os.path.join(BASE, 'remotion', 'src', 'ep5_timeline.json')))
LN = {l['id']: l for l in TL['lines']}
D = TL['duration'] + 1.6
N = int(D * SR)
rng = np.random.default_rng(3)
mus = np.zeros((N, 2)); sfx = np.zeros((N, 2))


def W(lid, i):  # tiempo absoluto de la palabra i de la frase lid
    return LN[lid]['words'][i]['t']


def cut(lid):  # inicio de plano (como en Ep5.tsx)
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
section(cut('l04'), cut('l07'), ['Dm', 'Am', 'Em', 'Am'], 0.12, 0.13, bass=0.10)
section(cut('l07'), cut('l08'), ['Dm', 'Em', 'F', 'E'], 0.13, 0.12, drums=0.16, bass=0.12)
t = np.arange(int(1.3 * SR)) / SR
add(mus, cut('l08') - 1.3, noise(1.3, 300, 9000) * (t / 1.3) ** 2, 0.10)
g = np.ones(N); g[int((cut('l08') - 0.05) * SR): int(cut('l09') * SR)] = 0.0
mus *= g[:, None]
section(cut('l09'), cut('l11'), ['C', 'G', 'Am', 'F'], 0.15, 0.11, drums=0.24, bass=0.13)
section(cut('l11'), cut('l13'), ['F', 'C', 'G', 'Am'], 0.17, 0.12, drums=0.32, hats=True, bass=0.15)
section(cut('l13'), cut('l15'), ['Am', 'F', 'C', 'G'], 0.16, 0.12, drums=0.34, hats=True, bass=0.15)
section(cut('l15'), D - 1.6, ['C', 'G', 'Fmaj7', 'C'], 0.18, 0.14, drums=0.34, hats=True, bass=0.15)
for k, n in enumerate([48, 55, 60, 64, 67, 72]):
    add(mus, D - 1.8 + k * 0.04, piano(NOTE(n), 3.0), 0.16)

# ---------- efectos ----------
fx = {k: load(os.path.join(B, 'sfx_ep5', f'{k}.mp3')) for k in ('whoosh', 'pop', 'drawer', 'ting', 'notif', 'rope', 'stamp', 'boom', 'chime', 'snap')}
def seg(x, d, fi=0.3, fo=0.5):
    x = x[: int(d * SR)].copy(); n = len(x)
    e = np.minimum(1, np.minimum(np.arange(n) / (fi * SR), (n - np.arange(n)) / (fo * SR)))
    return x * e[:, None]
P = lambda: fx['pop'][: int(0.35 * SR)]

for lid in ['l02', 'l03', 'l04', 'l05', 'l06', 'l07', 'l09', 'l10', 'l11', 'l12', 'l13', 'l14', 'l15', 'l16', 'l17']:
    add(sfx, cut(lid) - 0.12, fx['whoosh'], 0.25)
add(sfx, W('l01', 2) - 0.05, P(), 0.3)
add(sfx, W('l01', 4) - 0.05, fx['stamp'], 0.6)
# H3: el celular, las galletas, las zapatillas
add(sfx, W('l03', 1) - 0.05, fx['notif'], 0.45)
add(sfx, W('l03', 7) - 0.05, P(), 0.35)
add(sfx, W('l03', 12) - 0.05, P(), 0.35)
add(sfx, W('l04', 3) - 0.05, fx['stamp'], 0.9)
add(sfx, W('l04', 3) - 0.1, fx['boom'][: int(1.5 * SR)] * np.linspace(1, 0, int(1.5 * SR))[:, None], 0.35)
# H5: invitaciones
for j, i in enumerate((0, 1, 3, 4)):
    add(sfx, W('l05', i) - 0.05, P(), 0.3, (-0.4, 0.4, -0.4, 0.4)[j])
for j in range(4):
    add(sfx, W('l05', 7) + j * 0.08, fx['notif'], 0.15, (-0.3, 0.3, -0.3, 0.3)[j])
# H6: batería
add(sfx, W('l06', 7) - 0.05, P(), 0.3)
# H7: tira y afloja
add(sfx, cut('l07'), seg(fx['rope'], cut('l08') - cut('l07'), 0.2, 0.6), 0.5)
add(sfx, W('l07', 9) - 0.05, fx['stamp'], 0.7)
# H8: el truco
add(sfx, W('l08', 3) - 0.1, fx['ting'], 0.6)
add(sfx, W('l08', 3) - 0.1, fx['chime'], 0.4)
add(sfx, W('l08', 0) - 0.05, fx['boom'], 0.6)
# H9: escóndelas
w5 = W('l09', 5)
add(sfx, W('l09', 3), fx['drawer'], 0.35)
add(sfx, w5 - 0.35, fx['whoosh'], 0.35)
add(sfx, w5 + 0.8, fx['drawer'], 0.9)
add(sfx, w5 + 1.0, fx['chime'], 0.35)
# H10: en tu camino
add(sfx, W('l10', 3) - 0.05, P(), 0.3, -0.3)
add(sfx, W('l10', 4) - 0.05, P(), 0.3, 0.3)
add(sfx, W('l10', 5) - 0.05, fx['chime'], 0.3)
# H11: el cuarto rediseñado
for i in (1, 6, 15):
    add(sfx, W('l11', i) - 0.05, P(), 0.35)
    add(sfx, W('l11', i) + 0.3, fx['ting'], 0.25)
# H12: el celular en otra habitación
add(sfx, W('l12', 2) - 0.05, P(), 0.3, 0.4)
add(sfx, W('l12', 3), fx['ting'], 0.25, 0.4)
add(sfx, W('l12', 4) - 0.05, fx['stamp'], 0.6)
# H13: fácil / difícil
add(sfx, W('l13', 3) - 0.05, P(), 0.3, -0.4)
add(sfx, W('l13', 5) - 0.3, fx['whoosh'], 0.35, -0.4)
add(sfx, W('l13', 7) - 0.05, fx['stamp'], 0.8, 0.4)
# H14: barreras
for i, pn in ((1, -0.2), (5, 0.1), (8, 0.4)):
    add(sfx, W('l14', i) - 0.05, fx['stamp'], 0.7, pn)
add(sfx, W('l14', 10) - 0.05, fx['chime'], 0.4)
# H15: tarjetas
add(sfx, W('l15', 2) - 0.05, P(), 0.3)
add(sfx, W('l15', 5), fx['snap'], 0.8)
add(sfx, W('l15', 8) - 0.05, P(), 0.3)
add(sfx, W('l15', 9), fx['ting'], 0.35)
# H16: cortar los hilos
add(sfx, W('l16', 7) - 0.15, fx['snap'], 0.9)
add(sfx, W('l16', 7) - 0.1, fx['boom'][: int(1.5 * SR)] * np.linspace(1, 0, int(1.5 * SR))[:, None], 0.4)
add(sfx, W('l16', 7) + 0.2, fx['chime'], 0.35)
# H17: comentario y logo
add(sfx, W('l17', 8) - 0.05, P(), 0.3)
add(sfx, LN['l17']['end'] + 0.62, P(), 0.35)

# ---------- voz + mezcla ----------
voz = load(os.path.join(B, 'ep5_voz.wav'))
vz = np.zeros((N, 2)); vz[:min(N, len(voz))] = voz[:N]
env = np.abs(vz[:, 0]); k = int(0.12 * SR)
env = np.minimum(1, np.convolve(env, np.ones(k) / k, 'same') / 0.08)
mix = mus * (1 - 0.5 * env)[:, None] * 0.9 + sfx * 0.8 + vz * 1.0
mix /= np.abs(mix).max() / 0.95
raw = os.path.join(B, 'ep5_mix_raw.wav')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '2', '-i', '-', raw], input=mix.astype(np.float64).tobytes(), check=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), os.path.join(B, 'ep5_mix.wav')], check=True)
print('ok', round(D, 2), 's')
