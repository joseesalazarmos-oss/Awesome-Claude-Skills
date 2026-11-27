#!/usr/bin/env python3
"""Banda sonora sintetizada del episodio 3 + mezcla de las voces de ElevenLabs (carpeta voces/).
Salida: remotion-ep2/public/ep3.wav"""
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
# ambiente grave continuo
out += .06 * (np.sin(2 * np.pi * 41 * t) + np.sin(2 * np.pi * 43.4 * t)) * env(5, 55, 1, .2)
# 5-14 archivo
out += .07 * room * env(5, 14, .4, .3)
x = 5.3
while x < 9.6: thump(x); x += .6
out += .08 * np.sin(2 * np.pi * (300 + 80 * np.sin(2 * np.pi * 1.5 * t)) * t) * env(10.8, 11.6, .1, .3)
out += .18 * norm(band(white, 400, 3000)) * env(12, 13.6, .1, .3)
# 14-22 expediente
out += .25 * norm(band(white, 1500, 7000)) * env(14.1, 14.5, .02, .2)
boom(17.6, .8, 50, 2.5); out += .35 * white * env(17.6, 17.7, .005, .08)
out += .05 * (np.sin(2 * np.pi * 220 * t) + np.sin(2 * np.pi * 233 * t)) * env(18, 22, 1, .4)
# 22-30 cabina
out += .05 * (np.sin(2 * np.pi * 60 * t) + .5 * np.sin(2 * np.pi * 120 * t)) * env(22, 30, .4, .4)
box = sum(np.sin(2 * np.pi * f * t) * np.exp(-np.clip(t - a, 0, None) * 2.5) * (t > a) for f, a in ((1046, 22.6), (1318, 23.2), (1174, 23.8), (988, 24.4)))
out += .06 * box * env(22, 30, .1, .5)
# 30-38 pasillo
x = 30.3
while x < 34.3: thump(x, .18); x += .6
for a in (31.2, 31.9, 32.6, 33.3, 34.0, 34.7):
    s = seg(a, a + .1); tt = t[s] - a; out[s] += .45 * white[s] * np.exp(-tt * 70)
out += .04 * np.sign(np.sin(2 * np.pi * 120 * t)) * env(31.2, 37.6, .3, .02)
out += .1 * (np.sin(2 * np.pi * 55 * t) + np.sin(2 * np.pi * 58 * t)) * env(34.3, 37.6, 1, .05)
boom(37.6, .8, 40, 2)
# 38-42 cabina, monitores
out += .05 * (np.sin(2 * np.pi * 60 * t) + .5 * np.sin(2 * np.pi * 120 * t)) * env(38, 42, .3, .1)
out += .3 * stat * env(38.6, 39.4, .02, .1)
# 42-50 CAM 13
out += .12 * stat * env(42, 50, .1, .1) * .5
for k in range(14):
    a = 44.1 + k * .24 + (hash := (np.sin(k * 12.9898) * 43758.5453) % 1) * .1
    s = seg(a, a + .05); tt = t[s] - a; out[s] += .35 * white[s] * np.exp(-tt * 120)
out += .08 * (np.sin(2 * np.pi * 1180 * t) + np.sin(2 * np.pi * 1187 * t)) * env(46.5, 50, .8, .1)
out += .4 * stat * (env(41.9, 42.15, .01, .05) + env(47.3, 47.45, .01, .05) + env(49.4, 50, .01, .1))
# 50-55 primer plano
for k in range(8):
    a = 50.2 + k * .62
    for dt, v in ((0, .5), (.16, .35)):
        s = seg(a + dt, a + dt + .2); tt = t[s] - a - dt; out[s] += v * np.sin(2 * np.pi * 48 * tt) * np.exp(-tt * 18)
boom(54.95, .9, 38, 1.4)
out += .1 * np.sin(2 * np.pi * 48 * t) * env(55.5, 60, .6, 1.4)

# ---- voces (ElevenLabs) ----
VOCES = [('ep3_l1_tomas.mp3', 16.0), ('ep3_l2_tomas.mp3', 25.4), ('ep3_l3_tomas.mp3', 34.6), ('ep3_l4_inquilina.mp3', 36.2), ('ep3_l5_tomas.mp3', 51.4)]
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
dst = os.path.join(BASE, 'remotion', 'public', 'ep3.wav')
with wave.open(dst, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
print('ok', dst)
