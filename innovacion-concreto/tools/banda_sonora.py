#!/usr/bin/env python3
"""Banda sonora sintetizada (pad + pulso suave + efectos) mezclada con la narración.
Salida: remotion/public/mix.wav"""
import os, subprocess, wave
import numpy as np
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SR = 44100; D = 59.4; N = int(SR * D)
t = np.arange(N) / SR; rng = np.random.default_rng(7)
mus = np.zeros(N); sfx = np.zeros(N)
def seg(a, b): return slice(max(0, int(a * SR)), min(N, int(b * SR)))
def band(x, lo, hi):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); F[(f < lo) | (f > hi)] = 0; return np.fft.irfft(F, len(x))
def norm(x): return x / (np.abs(x).max() + 1e-9)
white = rng.standard_normal(N)
hiss = norm(band(white, 2500, 12000)); mid = norm(band(white, 400, 4000)); low = norm(band(white, 40, 300))
midi = lambda m: 440 * 2 ** ((m - 69) / 12)

# --- música: progresión Am F C G (95 bpm, 2 compases por acorde) ---
BPM = 95; beat = 60 / BPM; bar = 4 * beat
chords = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62)]
start_mus = 4.6  # el gancho va casi en seco: drone + efectos
k = 0; tt0 = start_mus
while tt0 < D:
    ch = chords[k % 4]; a, b = tt0, tt0 + 2 * bar; s = seg(a, b + 1.2); x = t[s] - a; L = b - a
    e = np.clip(x / .8, 0, 1) * np.clip((L + 1.2 - x) / 1.2, 0, 1)
    for m in ch:
        f = midi(m)
        mus[s] += .05 * e * (np.sin(2 * np.pi * f * x) + .4 * np.sin(2 * np.pi * f * 1.004 * x) + .2 * np.sin(2 * np.pi * 2 * f * x))
    mus[s] += .07 * e * np.sin(2 * np.pi * midi(ch[0] - 24) * x)  # bajo
    # pulso tipo pluck en corcheas (arpegio)
    for i in range(16):
        pa = a + i * beat / 2; m = ch[i % 3] + 12 * (i % 4 == 3)
        ps = seg(pa, pa + .5); px = t[ps] - pa
        mus[ps] += .045 * np.sin(2 * np.pi * midi(m + 12) * px) * np.exp(-px * 9)
    # percusión suave: kick en 1 y 3, hat en contratiempos
    for i in range(8):
        ka = a + i * 2 * beat; ks = seg(ka, ka + .35); kx = t[ks] - ka
        mus[ks] += .16 * np.sin(2 * np.pi * (45 + 70 * np.exp(-kx * 30)) * kx) * np.exp(-kx * 9)
        ha = a + (i * 2 + 1) * beat; hs = seg(ha, ha + .08); hx = t[hs] - ha
        mus[hs] += .025 * hiss[hs] * np.exp(-hx * 60)
    tt0 = b; k += 1
mus *= np.clip((t - start_mus) / 1.5, 0, 1) * np.clip((D - t) / 2.0, 0, 1)

# --- gancho: drone tenso ---
dr = seg(0, 5.2); x = t[dr]
sfx[dr] += .06 * (np.sin(2 * np.pi * 55 * x) + np.sin(2 * np.pi * 82.4 * x)) * np.clip(x / .3, 0, 1) * np.clip((5.2 - x) / .6, 0, 1)

def crack(at, v=.7):
    for j in range(7):
        a = at + j * rng.uniform(.012, .04); s = seg(a, a + .25); x = t[s] - a
        sfx[s] += v * (.7 ** j) * (mid[s] * np.exp(-x * 45) + .6 * np.sin(2 * np.pi * 90 * x) * np.exp(-x * 25))
    s = seg(at, at + 1.2); x = t[s] - at; sfx[s] += v * .5 * low[s] * np.exp(-x * 4)
def whoosh(at, v=.18, L=.55):
    s = seg(at - L, at + .15); x = t[s] - (at - L)
    sh = np.sin(np.pi * np.clip(x / (L + .15), 0, 1)) ** 2
    sfx[s] += v * norm(band(white[s], 600, 6000)) * sh
def drip(at, v=.3):
    s = seg(at, at + .3); x = t[s] - at
    sfx[s] += v * np.sin(2 * np.pi * (900 + 1400 * np.exp(-x * 25)) * x) * np.exp(-x * 18)
def pop(at, v=.3, f=600):
    s = seg(at, at + .2); x = t[s] - at
    sfx[s] += v * np.sin(2 * np.pi * f * (1 + 1.5 * x) * x) * np.exp(-x * 30)
def ding(at, v=.18, m=81):
    s = seg(at, at + 1.6); x = t[s] - at
    for h, g in ((1, 1), (2.76, .4), (5.4, .15)): sfx[s] += v * g * np.sin(2 * np.pi * midi(m) * h * x) * np.exp(-x * (4 + h))
def shimmer(a, b, v=.07):
    s = seg(a, b); x = t[s] - a; L = b - a
    e = np.clip(x / .4, 0, 1) * np.clip((L - x) / .5, 0, 1)
    for m in (88, 91, 95, 100):
        sfx[s] += v * e * np.sin(2 * np.pi * midi(m) * x) * (.5 + .5 * np.sin(2 * np.pi * (5 + m % 3) * x))
def impact(at, v=.5):
    s = seg(at, at + 1.5); x = t[s] - at
    sfx[s] += v * np.sin(2 * np.pi * (40 + 60 * np.exp(-x * 12)) * x) * np.exp(-x * 3.5)
def tick(at, v=.12):
    s = seg(at, at + .04); x = t[s] - at; sfx[s] += v * hiss[s] * np.exp(-x * 120)

crack(.12, .8)
shimmer(2.0, 4.6, .08)
for at in (4.8, 15.1, 23.3, 31.3, 39.2, 42.2, 51.3): whoosh(at)
crack(10.45, .35)
drip(12.3); drip(12.75, .22)
pop(21.5, .3, 700); pop(21.7, .25, 850); pop(21.9, .25, 1000)
pop(26.95, .2, 500)
crack(31.6, .3)
drip(32.85); drip(33.2, .2)
for j, at in enumerate((33.7, 33.85, 34.0)): pop(at, .25, 900 + 200 * j)
for j in range(10): pop(35.1 + j * .09, .12, 300 + 40 * j)
shimmer(35.8, 38.8, .06)
for j in range(14): tick(39.5 + j * .1)
ding(41.0, .2, 84)
ding(43.4, .16, 76); ding(44.65, .16, 79); ding(46.25, .16, 83)
impact(48.6, .45)
ding(54.3, .2, 88); shimmer(51.4, 53.6, .05)

# --- voz ---
wav = '/tmp/claude-0/voz.wav'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', os.path.join(BASE, 'voces/narracion.mp3'), '-ac', '1', '-ar', str(SR), wav], check=True)
with wave.open(wav) as w: v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]
voice = voice / (np.abs(voice).max() + 1e-9) * .9
# ducking de la música bajo la voz
envv = np.convolve(np.abs(voice), np.ones(int(SR * .05)) / (SR * .05), 'same')
duck = 1 - .55 * np.clip(envv / .08, 0, 1)
duck = np.convolve(duck, np.ones(int(SR * .15)) / (SR * .15), 'same')
mix = voice + mus * duck * 1.0 + sfx * .9
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix = mix / np.abs(mix).max() * .95
st = np.stack([mix, mix], 1)
with wave.open(os.path.join(BASE, 'remotion/public/mix.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
print('ok', D)
