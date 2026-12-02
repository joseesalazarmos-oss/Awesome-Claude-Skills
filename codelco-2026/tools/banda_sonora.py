#!/usr/bin/env python3
"""Banda sonora sintetizada (pad + pulso suave + efectos) mezclada con la narración.
Salida: remotion/public/mix.wav"""
import os, subprocess, wave
import numpy as np
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SR = 44100; D = 119.0; N = int(SR * D)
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
chords = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62)]  # Am F C G
start_mus = 0.0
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

ding(.1, .16, 79); impact(.15, .3)
for at in (9.1, 20.1, 34.9, 54.5, 66.9, 76.1, 93.6, 103.2, 112.5): whoosh(at, .14)
for j in range(7): pop(11.0 + j * .15, .12, 500 + j * 60)
impact(27.7, .2); ding(33.4, .12, 72)
impact(38.6, .3); ding(44.2, .13, 79); ding(45.6, .13, 83); impact(48.6, .22); impact(51.9, .2)
s_ = seg(62.4, 63.8); x = t[s_] - 62.4; sfx[s_] += .25 * low[s_] * np.clip(x / .2, 0, 1) * np.clip((1.4 - x) / .6, 0, 1)
ding(71.7, .14, 81)
impact(78.6, .2)
for j in range(5): tick(81.7 + j * .1); 
ding(86.9, .12, 74); ding(90.9, .12, 76)
for j in range(3): pop(96.3 + j * .4, .15, 700)
ding(100.7, .13, 79)
shimmer(104.7, 107.5, .05); ding(108.0, .16, 86)
ding(115.4, .16, 88)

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
