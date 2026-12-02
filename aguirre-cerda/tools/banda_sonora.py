#!/usr/bin/env python3
"""Banda sonora sintetizada (cuerdas + guitarra + efectos) mezclada con la narración. Uso: banda_sonora.py 1|2
Salida: remotion/public/mix.wav"""
import os, subprocess, wave
import numpy as np
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
import sys
PARTE = sys.argv[1] if len(sys.argv) > 1 else "1"
SR = 44100; D = {"1": 55.8, "2": 55.4}[PARTE]; N = int(SR * D)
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

if PARTE == "1":   # cálida y esperanzadora, Sol mayor
    BPM = 84; beat = 60 / BPM; bar = 4 * beat
    chords = [(55, 59, 62), (52, 55, 59), (48, 52, 55), (50, 54, 57)]  # G Em C D
    k = 0; a = 0.0
    while a < D:
        ch = chords[k % 4]; strings(a, a + 2 * bar, ch, .018); guitar(a, a + 2 * bar, ch, beat, .045)
        if a > 36: timp(a, .1); timp(a + bar, .08)
        a += 2 * bar; k += 1
else:              # drama (terremoto) -> esperanza (obras) -> duelo (muerte)
    BPM = 76; beat = 60 / BPM; bar = 4 * beat
    k = 0; a = 0.0
    while a < D:
        if a < 12.5 or a > 39: ch = [(50, 53, 57), (46, 50, 53), (43, 46, 50), (45, 49, 52)][k % 4]
        else: ch = [(50, 54, 57), (47, 50, 54), (43, 47, 50), (45, 49, 52)][k % 4]
        strings(a, a + 2 * bar, ch, .02)
        if 12.5 <= a <= 38: guitar(a, a + 2 * bar, ch, beat, .04)
        if a < 12.5: timp(a, .12); timp(a + bar, .1)
        a += 2 * bar; k += 1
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
if PARTE == "1":
    boom(.05, .45); ding(.7, .14, 79)
    for at in (5.1, 15.0, 23.4, 32.7, 36.6, 46.4): whoosh(at, .13)
    for j in range(6): tick(16.2 + j * .09, .08)
    for j in range(5): tick(19.4 + j * .1, .08)
    ding(27.3, .14, 81); bell(31.1, .12, 523)
    pop(35.4, .2, 500); pop(35.6, .2, 650)
    for j, at in enumerate((41.4, 41.8, 42.2)): pop(at, .22, 600 + j * 120)
    for j in range(18): tick(43.6 + j * .08, .07)
    boom(45.1, .35); ding(45.2, .18, 86)
    ding(52.0, .16, 84)
else:
    rumble(1.9, 5.2, .6); boom(2.4, .55); boom(3.6, .4)
    for at in (5.5, 13.0, 20.3, 28.1, 33.2, 39.4, 49.1): whoosh(at, .13)
    bell(9.8, .18, 147)
    for j, at in enumerate((15.7, 18.0, 18.7, 19.2)): ding(at, .13, 74 + j * 3)
    horn(21.6, .1, 1.6)
    ding(29.7, .14, 88); shimmer(30.0, 32.3, .05)
    ding(34.6, .16, 81)
    for j in range(16): pop(36.5 + j * .12, .12, 500 + (j % 5) * 90)
    bell(41.9, .2, 131); bell(46.0, .16, 147)
    ding(52.2, .16, 84)

# --- voz ---
wav = '/tmp/claude-0/voz.wav'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', os.path.join(BASE, f'voces/narracion{PARTE}.mp3'), '-ac', '1', '-ar', str(SR), wav], check=True)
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
with wave.open(os.path.join(BASE, f'remotion/public/mix{PARTE}.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
print('ok', D)
