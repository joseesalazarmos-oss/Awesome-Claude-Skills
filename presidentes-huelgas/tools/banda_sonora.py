#!/usr/bin/env python3
"""Banda sonora sintetizada (cuerdas épicas + timbal + efectos) mezclada con la narración.
Salida: remotion/public/mix.wav"""
import os, subprocess, wave
import numpy as np
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SR = 44100; D = 59.5; N = int(SR * D)
t = np.arange(N) / SR; rng = np.random.default_rng(7)
mus = np.zeros(N); sfx = np.zeros(N)
def seg(a, b): return slice(max(0, int(a * SR)), min(N, int(b * SR)))
def band(x, lo, hi):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); F[(f < lo) | (f > hi)] = 0; return np.fft.irfft(F, len(x))
def norm(x): return x / (np.abs(x).max() + 1e-9)
white = rng.standard_normal(N)
hiss = norm(band(white, 2500, 12000)); mid = norm(band(white, 400, 4000)); low = norm(band(white, 40, 300))
midi = lambda m: 440 * 2 ** ((m - 69) / 12)

# --- música: sobria, en La menor (cuerdas lentas + pulso grave), 70 bpm ---
BPM = 70; beat = 60 / BPM; bar = 4 * beat
chords = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (52, 56, 59)]  # Am F C E
start_mus = 0.0
k = 0; tt0 = start_mus
while tt0 < D:
    ch = chords[k % 4]; a, b = tt0, tt0 + 2 * bar; s = seg(a, b + 2); x = t[s] - a; L = b - a
    e = np.clip(x / 1.8, 0, 1) * np.clip((L + 2 - x) / 2, 0, 1)
    for m in ch:
        for det in (1, 1.003, .997):
            f = midi(m - 12) * det
            mus[s] += .024 * e * (np.sin(2 * np.pi * f * x) + .35 * np.sin(4 * np.pi * f * x))
    mus[s] += .07 * e * np.sin(2 * np.pi * midi(ch[0] - 24) * x)
    for i in range(8):  # latido grave en negras
        ka = a + i * beat; ks = seg(ka, ka + .5); kx = t[ks] - ka
        mus[ks] += (.09 if i % 2 == 0 else .05) * np.sin(2 * np.pi * (48 + 20 * np.exp(-kx * 25)) * kx) * np.exp(-kx * 7)
    tt0 = b; k += 1
mus *= np.clip(t / .4, 0, 1) * np.clip((D - t) / 2.0, 0, 1)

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

def boom(at, v=.6):
    s = seg(at, at + 2.2); x = t[s] - at
    sfx[s] += v * np.sin(2 * np.pi * (42 + 50 * np.exp(-x * 10)) * x) * np.exp(-x * 2.5) + v * .3 * low[s] * np.exp(-x * 5)
def rumble(a, b, v=.35):
    s = seg(a, b); x = t[s] - a; L = b - a
    sfx[s] += v * low[s] * np.clip(x / .3, 0, 1) * np.clip((L - x) / .6, 0, 1) * (.6 + .4 * np.sin(2 * np.pi * 7 * x))
def bell(at, v=.25, f=196):
    s_ = seg(at, at + 5); x = t[s_] - at
    for h, g in ((1, 1), (2.0, .5), (2.76, .35), (5.4, .12)): sfx[s_] += v * g * np.sin(2 * np.pi * f * h * x) * np.exp(-x * (0.8 + h * .4))
def horn(at, v=.12, d=.7):
    s_ = seg(at, at + d); x = t[s_] - at; e = np.clip(x / .03, 0, 1) * np.clip((d - x) / .1, 0, 1)
    for f in (233, 294): sfx[s_] += v * e * np.sign(np.sin(2 * np.pi * f * x)) * .5
def clank(at, v=.16):
    s_ = seg(at, at + .35); x = t[s_] - at
    for f in (1830, 2470, 3150): sfx[s_] += v * np.sin(2 * np.pi * f * x) * np.exp(-x * 18)
    sfx[s_] += v * .5 * hiss[s_] * np.exp(-x * 40)
boom(.05, .6); bell(1.5, .22)
for at in (3.9, 19.9, 29.6, 40.1, 52.9): whoosh(at, .14); boom(at + .05, .3)
bell(17.6, .25, 147); boom(17.6, .45)
horn(24.1); horn(24.9, .1, .5)
rumble(33.1, 36.0, .12)
for j in range(14): clank(44.0 + j * .26 + (j % 2) * .05, .12)
ding(50.0, .15, 81); shimmer(50.1, 52.3, .04)
ding(55.5, .18, 84)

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
mix = voice + mus * duck * 0.8 + sfx * .9
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix = mix / np.abs(mix).max() * .95
st = np.stack([mix, mix], 1)
with wave.open(os.path.join(BASE, 'remotion/public/mix.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
print('ok', D)
