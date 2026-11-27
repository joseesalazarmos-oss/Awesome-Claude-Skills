#!/usr/bin/env python3
"""Banda sonora sintetizada del episodio 4 + mezcla de las voces de ElevenLabs (carpeta voces/).
Salida: remotion-ep2/public/ep4.wav"""
import os, subprocess, wave
import numpy as np

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SR = 44100; D = 60; N = SR * D
t = np.arange(N) / SR; rng = np.random.default_rng(13)
out = np.zeros(N)

def seg(a, b): return slice(int(a * SR), int(b * SR))
def env(a, b, fi=.3, fo=.3):
    e = np.zeros(N); s = seg(a, b); tt = t[s]
    e[s] = np.clip((tt - a) / fi, 0, 1) * np.clip((b - tt) / fo, 0, 1); return e
def band(x, lo, hi):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); F[(f < lo) | (f > hi)] = 0; return np.fft.irfft(F, len(x))
def norm(x): return x / (np.abs(x).max() + 1e-9)

white = rng.standard_normal(N)
stat = norm(band(white, 800, 9000))
room = norm(band(white, 60, 400))
def thump(x, v=.2):
    s = seg(x, x + .2); tt = t[s] - x; out[s] += v * (np.sin(2 * np.pi * 60 * tt) * np.exp(-tt * 30) + .2 * white[s] * np.exp(-tt * 80))
def boom(x, v=.7, f=42, d=1.6):
    s = seg(x, min(D, x + 3)); tt = t[s] - x; out[s] += v * np.sin(2 * np.pi * f * tt) * np.exp(-tt * d)
# 0-5 estática + drone
out += .35 * stat * env(0, 5.1, .05, .3) * (0.6 + 0.4 * (rng.random(N) > .5))
out += .15 * (np.sin(2 * np.pi * 49 * t) + np.sin(2 * np.pi * 51.5 * t)) * env(0, 5.3, .5, .5)
out += .06 * (np.sin(2 * np.pi * 41 * t) + np.sin(2 * np.pi * 43.4 * t)) * env(5, 56, 1, .2)
out += .06 * room * env(5, 56, 1, .2)
# 5-14 pasos, lámpara, libro
x = 5.1
while x < 9.6: thump(x, .2); x += .6
out += .4 * white * env(9.2, 9.24, .002, .03); out += .04 * np.sin(2 * np.pi * 120 * t) * env(9.2, 14, .1, .3)
out += .2 * norm(band(white, 300, 2500)) * env(11.4, 12.8, .1, .4)
# 14-24 libro: pluma escribiendo
scratch = norm(band(white, 2500, 8000)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 7 * t)))
out += .18 * scratch * env(21.4, 24, .1, .2)
out += .06 * (np.sin(2 * np.pi * 196 * t) + np.sin(2 * np.pi * 207.6 * t)) * env(18, 24, 1.5, .3)
# 24-34 Elena
boom(24.3, .6, 46, 1.8)
out += .07 * sum(np.sin(2 * np.pi * f * t) for f in (220, 261.6, 311.1)) * env(25, 33.8, 1.5, .4)
out += .08 * norm(band(white, 2500, 6500)) * (0.5 + 0.5 * np.sin(2 * np.pi * 2.3 * t)) * env(25, 33.5, 1, 1)
# 34-44 huida: golpes, pomo
for k in range(8):
    a = 34.35 + k * .7; s = seg(a, a + .3); tt = t[s] - a
    out[s] += .7 * (np.sin(2 * np.pi * 65 * tt) * np.exp(-tt * 18) + .4 * white[s] * np.exp(-tt * 50))
for k in range(26):
    a = 38.25 + k * .165; s = seg(a, a + .08); tt = t[s] - a
    out[s] += .35 * (np.sin(2 * np.pi * 900 * tt) * np.exp(-tt * 60) + .5 * white[s] * np.exp(-tt * 90))
out += .1 * (np.sin(2 * np.pi * 55 * t) + np.sin(2 * np.pi * 58.3 * t)) * env(34, 44, .5, .3)
# 44-52 relojes atascados
for k in range(12):
    a = 44.1 + k * .5; s = seg(a, a + .05); tt = t[s] - a
    out[s] += .35 * np.sin(2 * np.pi * 2600 * tt) * np.exp(-tt * 140)
out += .06 * (np.sin(2 * np.pi * 1180 * t) + np.sin(2 * np.pi * 1186 * t)) * env(46, 52, .8, .3)
# 52-56 monitores
out += .12 * np.sign(np.sin(2 * np.pi * 60 * t)) * env(52.6, 55.9, .2, .05) * .6
out += .1 * norm(band(white, 4000, 12000)) * env(52.6, 55.9, .2, .05)
out += .08 * (np.sin(2 * np.pi * 110 * t) * np.sin(2 * np.pi * .7 * t)) * env(52.6, 56, .5, .1)
boom(55.95, .9, 38, 1.4)
out += .1 * np.sin(2 * np.pi * 48 * t) * env(56.5, 60, .6, 1.4)

# ---- voces (ElevenLabs) ----
VOCES = [('ep4_l1_tomas.mp3', 16.0), ('ep4_l2_inquilina.mp3', 19.8), ('ep4_l3_inquilina.mp3', 28.6), ('ep4_l4_tomas.mp3', 39.2), ('ep4_l5_tomas.mp3', 49.4)]
voice = np.zeros(N); duck = np.ones(N)
for fn, at in VOCES:
    p = os.path.join(BASE, 'voces', fn)
    if not os.path.exists(p): print('falta', fn); continue
    fx = 'highpass=f=150,lowpass=f=5000,aecho=0.8:0.7:120|260:0.45|0.3,volume=1.4' if 'inquilina' in fn else 'highpass=f=80,acompressor=threshold=-18dB:ratio=3,aecho=0.8:0.4:35:0.12'
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', p, '-af', fx, '-ar', str(SR), '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    v = np.frombuffer(raw, np.int16).astype(np.float64) / 32768
    a = int(at * SR); b = min(N, a + len(v)); voice[a:b] += v[:b - a] * 1.4
    r = int(.15 * SR); duck[max(0, a - r):b + r] = np.minimum(duck[max(0, a - r):b + r], .45)
    print('voz', fn, f'{len(v) / SR:.2f}s en {at}s')
duck = np.convolve(duck, np.ones(int(.12 * SR)) / int(.12 * SR), 'same')
mix = np.tanh(out * 1.2) * duck + voice
mix /= np.abs(mix).max() * 1.08
st = np.stack([mix, np.roll(mix, 80)], 1)
dst = os.path.join(BASE, 'remotion', 'public', 'ep4.wav')
with wave.open(dst, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
print('ok', dst)
