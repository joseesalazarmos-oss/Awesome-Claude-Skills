#!/usr/bin/env python3
"""Banda sonora sintetizada (cuerdas épicas + timbal + efectos) mezclada con la narración.
Salida: remotion/public/mix.wav"""
import os, subprocess, wave
import numpy as np
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SR = 44100; D = 59.6; N = int(SR * D)
t = np.arange(N) / SR; rng = np.random.default_rng(7)
mus = np.zeros(N); sfx = np.zeros(N)
def seg(a, b): return slice(max(0, int(a * SR)), min(N, int(b * SR)))
def band(x, lo, hi):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); F[(f < lo) | (f > hi)] = 0; return np.fft.irfft(F, len(x))
def norm(x): return x / (np.abs(x).max() + 1e-9)
white = rng.standard_normal(N)
hiss = norm(band(white, 2500, 12000)); mid = norm(band(white, 400, 4000)); low = norm(band(white, 40, 300))
midi = lambda m: 440 * 2 ** ((m - 69) / 12)

# --- música: épica/histórica en Re menor (cuerdas sintéticas + timbal), 84 bpm ---
BPM = 84; beat = 60 / BPM; bar = 4 * beat
chords = [(50, 53, 57), (46, 50, 53), (48, 52, 55), (45, 49, 52)]  # Dm Bb C A
start_mus = 0.0
k = 0; tt0 = start_mus
while tt0 < D:
    ch = chords[k % 4]; a, b = tt0, tt0 + 2 * bar; s = seg(a, b + 1.5); x = t[s] - a; L = b - a
    e = np.clip(x / 1.2, 0, 1) * np.clip((L + 1.5 - x) / 1.5, 0, 1)
    for m in ch:
        for det in (1, 1.003, .997):  # cuerdas: sierra suavizada con detune
            f = midi(m) * det
            mus[s] += .022 * e * (np.sin(2 * np.pi * f * x) + .45 * np.sin(4 * np.pi * f * x) + .2 * np.sin(6 * np.pi * f * x))
    mus[s] += .08 * e * np.sin(2 * np.pi * midi(ch[0] - 12) * x)
    # ostinato en semicorcheas tipo cello (marcato)
    for i in range(32):
        pa = a + i * beat / 4; m = ch[0] - 12 + (7 if i % 4 == 2 else 0)
        ps = seg(pa, pa + .2); px = t[ps] - pa
        mus[ps] += .05 * np.sign(np.sin(2 * np.pi * midi(m) * px)) * np.exp(-px * 14) * .6
    for i in range(2):  # timbal suave al inicio de cada compás
        ka = a + i * bar; ks = seg(ka, ka + .8); kx = t[ks] - ka
        mus[ks] += .12 * np.sin(2 * np.pi * (65 + 25 * np.exp(-kx * 20)) * kx) * np.exp(-kx * 5)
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
boom(.05, .7); boom(3.4, .5)
for at in (5.0, 11.1, 16.3, 32.6, 45.1, 51.3): whoosh(at); boom(at + .05, .35)
for j, at in enumerate((5.6, 6.6, 7.4, 8.2)): ding(at, .13, 76 + (j % 2) * 5)
pop(11.3, .3, 600); pop(13.4, .3, 400)
ding(20.0, .15, 74)
for j in range(6): tick(22.4 + j * .12)
ding(26.8, .16, 81); boom(29.9, .35); ding(31.5, .16, 86)
rumble(36.6, 37.6, .3)
for j in range(4): whoosh(42.5 + j * .35, .1, .3)
for j in range(4): ding(46.8 + j * .4, .12, 74 + j * 3)
ding(55.9, .2, 86)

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
