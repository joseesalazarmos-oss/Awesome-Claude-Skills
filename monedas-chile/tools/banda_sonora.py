#!/usr/bin/env python3
"""Banda sonora sintetizada (cuerdas + guitarra + efectos) mezclada con la narración. Uso: banda_sonora.py 1|2
Salida: remotion/public/mix.wav"""
import os, subprocess, wave
import numpy as np
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SR = 44100; D = 57.2; N = int(SR * D)
t = np.arange(N) / SR; rng = np.random.default_rng(7)
mus = np.zeros(N); sfx = np.zeros(N)
def seg(a, b): return slice(max(0, int(a * SR)), min(N, int(b * SR)))
def band(x, lo, hi):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); F[(f < lo) | (f > hi)] = 0; return np.fft.irfft(F, len(x))
def norm(x): return x / (np.abs(x).max() + 1e-9)
white = rng.standard_normal(N)
hiss = norm(band(white, 2500, 12000)); mid = norm(band(white, 400, 4000)); low = norm(band(white, 40, 300))
midi = lambda m: 440 * 2 ** ((m - 69) / 12)

# --- música ---
def strings(a, b, ch, v=.022):
    s = seg(a, b + 1.8); x = t[s] - a; L = b - a
    e = np.clip(x / 1.2, 0, 1) * np.clip((L + 1.8 - x) / 1.8, 0, 1)
    for m in ch:
        for det in (1, 1.003, .997):
            f = midi(m) * det
            mus[s] += v * e * (np.sin(2 * np.pi * f * x) + .4 * np.sin(4 * np.pi * f * x))
    mus[s] += v * 3.5 * e * np.sin(2 * np.pi * midi(ch[0] - 12) * x)
def guitar(a, b, ch, beat, v=.05):  # arpegio tipo guitarra (cuerda pulsada)
    i = 0; pa = a
    while pa < b:
        m = ch[[0, 1, 2, 1][i % 4]] + (12 if i % 8 >= 4 else 0)
        ps = seg(pa, pa + .9); px = t[ps] - pa; f = midi(m)
        mus[ps] += v * (np.sin(2 * np.pi * f * px) + .5 * np.sin(4 * np.pi * f * px) + .25 * np.sin(6 * np.pi * f * px)) * np.exp(-px * 4.5)
        pa += beat / 2; i += 1
def timp(at, v=.12):
    ks = seg(at, at + .8); kx = t[ks] - at
    mus[ks] += v * np.sin(2 * np.pi * (60 + 25 * np.exp(-kx * 20)) * kx) * np.exp(-kx * 5)

# ligera y curiosa en Sol mayor: cuerdas suaves + guitarra; pasaje tenso en menor para la inflación (18.9-26.9)
BPM = 92; beat = 60 / BPM; bar = 4 * beat
k = 0; a = 0.0
while a < D:
    tense = 18.9 <= a < 34.5
    ch = [(52, 55, 59), (48, 52, 55), (45, 48, 52), (47, 51, 54)][k % 4] if tense else [(55, 59, 62), (52, 55, 59), (48, 52, 55), (50, 54, 57)][k % 4]
    strings(a, a + bar, ch, .016)
    guitar(a, a + bar, ch, beat, .04)
    if tense: timp(a, .08)
    a += bar; k += 1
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
def horn(at, v=.1, d=1.2, f=(110, 138.6)):
    s_ = seg(at, at + d); x = t[s_] - at; e = np.clip(x / .1, 0, 1) * np.clip((d - x) / .3, 0, 1)
    for ff in f: sfx[s_] += v * e * (np.sin(2 * np.pi * ff * x) + .5 * np.sin(4 * np.pi * ff * x))
def whistle(at, v=.08, d=.9):
    s_ = seg(at, at + d); x = t[s_] - at; e = np.clip(x / .05, 0, 1) * np.clip((d - x) / .2, 0, 1)
    for ff in (880, 1108): sfx[s_] += v * e * np.sin(2 * np.pi * ff * x)
def chug(a, b, v=.06):
    c = a
    while c < b:
        s_ = seg(c, c + .1); x = t[s_] - c; sfx[s_] += v * mid[s_] * np.exp(-x * 30); c += .21
def cannon(at, v=.35):
    s_ = seg(at, at + 2.5); x = t[s_] - at
    sfx[s_] += v * (low[s_] * np.exp(-x * 2.2) + .6 * np.sin(2 * np.pi * (38 + 40 * np.exp(-x * 8)) * x) * np.exp(-x * 3))
def clink(at, v=.16):
    s_ = seg(at, at + .5); x = t[s_] - at
    for f in (2350, 3120, 4410): sfx[s_] += v * np.sin(2 * np.pi * f * x) * np.exp(-x * 14)
    sfx[s_] += v * .4 * hiss[s_] * np.exp(-x * 80)
for j in range(7): clink(.3 + j * .12, .12)   # cascada de ceros/monedas
ding(2.9, .16, 86)
for at in (4.4, 9.1, 18.9, 26.9, 35.5, 42.1, 49.9): whoosh(at, .13)
for j in range(8): clink(6.8 + j * .1, .08)
clink(10.8); ding(12.2, .14, 81); clink(13.8)
for j in range(6): pop(17.3 + j * .08, .1, 900)
for j in range(4): pop(19.9 + j * .35, .2, 260)   # mordiscos
boom(21.8, .3)
for j in range(3): whoosh(24.0 + j * .25, .08, .3)
boom(29.0, .3)
for j in range(3): whoosh(33.3 + j * .25, .08, .3)
ding(34.4, .14, 79)
shimmer(37.9, 40.5, .05); ding(38.9, .14, 84)
clink(43.5); clink(43.9); pop(45.3, .2, 400)
for j in range(4): tick(47.5 + j * .15)
ding(48.5, .14, 86)
clink(51.6); clink(51.9, .1); ding(53.5, .16, 88)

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
