#!/usr/bin/env python3
"""Banda sonora sintetizada (pad + pulso suave + efectos) mezclada con la narración.
Salida: remotion/public/mix.wav"""
import os, subprocess, wave
import numpy as np
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SR = 44100; D = 66.5; N = int(SR * D)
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
BPM = 100; beat = 60 / BPM; bar = 4 * beat
chords = [(50, 53, 57), (46, 50, 53), (53, 57, 60), (48, 52, 55)]  # Dm Bb F C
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

def horn(at, v=.12, L=.55):
    s = seg(at, at + L); x = t[s] - at; e = np.clip(x / .03, 0, 1) * np.clip((L - x) / .08, 0, 1)
    for f in (233, 293):
        sfx[s] += v * e * np.tanh(3 * np.sin(2 * np.pi * f * x))
impact(.15, .32); horn(2.25, .10); horn(2.95, .08, .35)
for at in (7.3, 13.5, 31.2, 37.4, 57.7): whoosh(at, .14)
pop(7.4, .15, 600); horn(10.0, .08, .4); ding(11.2, .12, 74)
pop(15.45, .14, 550); ding(15.9, .1, 81); pop(16.4, .14, 650); pop(17.25, .14, 700)
for at in (19.03, 21.22, 24.41, 28.09): ding(at, .13, 79)
pop(23.1, .12, 800)
for j, at in enumerate((31.3, 31.9, 32.6)): tick(at, .14); pop(at, .1, 600 + 120 * j)
impact(34.1, .25); ding(34.2, .1, 86)
for at in (39.5, 44.0, 47.15, 52.2): impact(at, .16); tick(at, .12)
ding(56.65, .15, 86); shimmer(56.7, 57.6, .05)
pop(57.85, .14, 600); pop(58.3, .14, 750); impact(60.0, .25); ding(61.2, .14, 81); ding(63.05, .14, 88)

# --- voz ---
wav = '/tmp/claude-0/-home-user-Awesome-Claude-Skills/c032b9e5-58d6-5532-b8da-d0b1e41c236a/scratchpad/voz.wav'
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
