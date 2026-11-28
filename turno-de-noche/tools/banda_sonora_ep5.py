#!/usr/bin/env python3
"""Banda sonora sintetizada del episodio 5 + mezcla de las voces de ElevenLabs (carpeta voces/).
Salida: remotion-ep2/public/ep5.wav"""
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
out += .06 * room * env(5, 40, 1, .5)
out += .05 * (np.sin(2 * np.pi * 41 * t) + np.sin(2 * np.pi * 43.4 * t)) * env(5, 30, 1, 2)
# 5-14 melancolía grave
out += .05 * sum(np.sin(2 * np.pi * f * t) for f in (110, 130.8, 164.8)) * env(5, 14, 2, .6)
out += .08 * (np.sin(2 * np.pi * 880 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 2.5 * t))) * env(11.5, 14, .5, .4) * .4
# 14-22 reloj de fichar
x = 14.2
while x < 16.2: thump(x, .15); x += .6
s = seg(17.25, 19.5); tt = t[s] - 17.25
out[s] += .9 * (np.sin(2 * np.pi * 70 * tt) * np.exp(-tt * 9) + .5 * white[s] * np.exp(-tt * 45) + .4 * np.sin(2 * np.pi * 2400 * tt) * np.exp(-tt * 60))
s = seg(18.3, 19.5); tt = t[s] - 18.3; out[s] += .5 * (np.sin(2 * np.pi * 60 * tt) * np.exp(-tt * 20) + .3 * white[s] * np.exp(-tt * 70))
# 22-30 pluma
scratch = norm(band(white, 2500, 8000)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 7 * t)))
out += .16 * scratch * env(23.5, 27.2, .1, .2)
# 22-40 música cálida que resuelve (do mayor)
def chord(fs, a, b, v): return v * sum(np.sin(2 * np.pi * f * t) * (1 + .3 * np.sin(2 * np.pi * .2 * t)) for f in fs) * env(a, b, 1.2, 1.2)
out += chord((130.8, 196, 261.6), 22.5, 30.5, .03) + chord((110, 164.8, 220, 261.6), 30, 35, .035) + chord((130.8, 196, 261.6, 329.6, 392), 34.5, 46.5, .035)
box = sum(np.sin(2 * np.pi * f * t) * np.exp(-np.clip(t - a, 0, None) * 2.2) * (t > a) for f, a in ((523, 31.0), (659, 31.6), (784, 32.2), (1046, 32.8), (784, 35.0), (659, 35.6), (523, 36.2)))
out += .05 * box
ding = np.zeros(N); s = seg(33.4, 36); tt = t[s] - 33.4; ding[s] = (np.sin(2 * np.pi * 988 * tt) + .6 * np.sin(2 * np.pi * 1976 * tt)) * np.exp(-tt * 2.2); out += .2 * ding
out += .08 * norm(band(white, 2000, 9000)) * env(37, 39.5, .5, .8) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t))
for k in range(4):
    a = 38.5 + k; s = seg(a, a + .05); tt = t[s] - a; out[s] += .35 * np.sin(2 * np.pi * 2600 * tt) * np.exp(-tt * 140)
# 40-46 ascensor bajando
out += .08 * (np.sin(2 * np.pi * 85 * t) + .4 * np.sin(2 * np.pi * 170 * t)) * env(40, 46, .5, .5)
for k in range(12):
    a = 40.4 + k * .42; s = seg(a, a + .06); tt = t[s] - a; out[s] += .06 * np.sin(2 * np.pi * 880 * tt) * np.exp(-tt * 40)
# 46-52 amanecer: pájaros
for k in range(10):
    a = 46.3 + k * .55 + (k % 3) * .13; s = seg(a, a + .18); tt = t[s] - a
    f = 2800 + 900 * np.sin(2 * np.pi * 12 * tt) + 400 * (k % 2); out[s] += .06 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 14)
out += .04 * room * env(46, 52.5, .5, .3)
# 52-58 epílogo inquietante
out += .06 * (np.sin(2 * np.pi * 41 * t) + np.sin(2 * np.pi * 43.4 * t)) * env(52.5, 58, .5, .3)
out += .05 * (np.sin(2 * np.pi * 85 * t)) * env(53.8, 58, .5, .3)
out += .12 * np.sin(2 * np.pi * 1200 * t) * env(54.9, 54.98, .005, .02)
out += .25 * stat * env(55.9, 56.3, .02, .2)
s = seg(56.0, 59); tt = t[s] - 56.0; out[s] += .8 * np.sin(2 * np.pi * 40 * tt) * np.exp(-tt * 1.3)
out += .07 * (np.sin(2 * np.pi * 1180 * t) + np.sin(2 * np.pi * 1187 * t)) * env(56, 58.2, .4, .3)

# ---- voces (ElevenLabs) ----
VOCES = [('ep5_l1_tomas.mp3', 9.6), ('ep5_l2_tomas.mp3', 19.6), ('ep5_l3_inquilina.mp3', 33.6), ('ep5_l4_tomas.mp3', 49.6)]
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
dst = os.path.join(BASE, 'remotion', 'public', 'ep5.wav')
with wave.open(dst, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
print('ok', dst)
