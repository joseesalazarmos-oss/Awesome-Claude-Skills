#!/usr/bin/env python3
"""Banda sonora sintetizada del episodio 2 + mezcla de las voces de ElevenLabs (carpeta voces/).
Salida: remotion-ep2/public/ep2.wav"""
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
# 0-5 estática + drone
out += .35 * stat * env(0, 5.1, .05, .3) * (0.6 + 0.4 * (rng.random(N) > .5))
out += .15 * (np.sin(2 * np.pi * 49 * t) + np.sin(2 * np.pi * 51.5 * t)) * env(0, 5.3, .5, .5)
# 5-15 cabina: zumbido de lámpara, papel
out += .05 * (np.sin(2 * np.pi * 60 * t) + .5 * np.sin(2 * np.pi * 120 * t)) * env(5, 15, .4, .4)
out += .05 * room * env(5, 15, .4, .4)
for a in (5.4, 6.0, 6.3): out += .25 * norm(band(white, 1500, 7000)) * env(a, a + .35, .02, .2)
for k in range(8): a = 6.0 + k * .48; out += .12 * np.sin(2 * np.pi * 180 * (t - a)) * np.exp(-np.clip(t - a, 0, None) * 40) * (t > a) * (t < a + .2)
# 15-27 ascensor
out += .09 * (np.sin(2 * np.pi * 85 * t) + .4 * np.sin(2 * np.pi * 170 * t)) * env(16.8, 26.4, 1, .3)
chord = sum(np.sin(2 * np.pi * f * t) for f in (261.6, 329.6, 392.0, 466.2)) * (1 + .002 * np.sin(2 * np.pi * .3 * t))
out += .025 * chord * env(16.5, 23, 1, .8)
out += .05 * sum(np.sin(2 * np.pi * f * 1.012 * t) for f in (246.9, 311.1, 370.0)) * env(21, 26, 1, .5)  # desafina
out += .12 * np.sin(2 * np.pi * 1200 * t) * env(17.0, 17.08, .005, .02)                                   # pulsación
out += .18 * stat * env(19.6, 20.1, .02, .2)                                                            # 13 aparece
for a in (21.8, 22.6): out += .1 * np.sin(2 * np.pi * 880 * t) * env(a, a + .08, .005, .03)
ding = np.zeros(N); s = seg(26.3, 29); tt = t[s] - 26.3; ding[s] = (np.sin(2 * np.pi * 988 * tt) + .6 * np.sin(2 * np.pi * 1976 * tt)) * np.exp(-tt * 2.2)
out += .22 * ding
out += .12 * norm(band(white, 40, 300)) * env(26.4, 27.6, .1, .3)                                        # puertas
# 27-42 oficina
out += .06 * room * env(27, 46, 1, .3) + .06 * room * env(52, 56, .4, .5)
out += .06 * (np.sin(2 * np.pi * 41 * t) + np.sin(2 * np.pi * 43.3 * t)) * (env(27, 46, 2, .2) + env(52, 56, .4, .3))
x = 28.5
while x < 34.8:
    s = seg(x, x + .2); tt = t[s] - x; out[s] += .2 * (np.sin(2 * np.pi * 60 * tt) * np.exp(-tt * 30) + .2 * white[s] * np.exp(-tt * 80)); x += .6
out += .12 * (np.sin(2 * np.pi * 55 * t) + np.sin(2 * np.pi * 82.4 * t)) * env(36.1, 39, .3, .6)           # calendario
ring = (np.sin(2 * np.pi * 1350 * t) + np.sin(2 * np.pi * 1700 * t)) * (np.sin(2 * np.pi * 22 * t) > 0)
out += .2 * ring * env(39.3, 40.15, .01, .08)                                                          # teléfono
s = seg(43.1, 45); tt = t[s] - 43.1
out[s] += .9 * (np.sin(2 * np.pi * 70 * tt) * np.exp(-tt * 9) + .5 * white[s] * np.exp(-tt * 45) + .4 * np.sin(2 * np.pi * 2400 * tt) * np.exp(-tt * 60))  # KA-CHUNK
out += .07 * (np.sin(2 * np.pi * 1180 * t) + np.sin(2 * np.pi * 1186 * t)) * env(44, 46, .5, .3)
# 46-52 tarjeta
s = seg(47.6, 50); tt = t[s] - 47.6; out[s] += .5 * (np.sin(2 * np.pi * 38 * tt) * np.exp(-tt * 1.4) + .3 * band(white, 20, 300)[s] * np.exp(-tt * 3) / 3)
out += .05 * norm(band(white, 300, 3000)) * env(46, 52, .3, .3) * .4
# 52-56 silueta: susurro
wh = norm(band(white, 2500, 6500)) * (0.5 + 0.5 * np.sin(2 * np.pi * 2.7 * t)) * (0.5 + 0.5 * np.sin(2 * np.pi * .6 * t))
out += .12 * wh * env(52.6, 55.6, .8, .8)
s = seg(55.95, 58.5); tt = t[s] - 55.95; out[s] += .7 * np.sin(2 * np.pi * 44 * tt) * np.exp(-tt * 1.8)
out += .1 * np.sin(2 * np.pi * 48 * t) * env(56.5, 60, .6, 1.4)

# ---- voces (ElevenLabs) ----
VOCES = [('ep2_l1_tomas.mp3', 10.6), ('ep2_l2_tomas.mp3', 23.6), ('ep2_l3_tomas.mp3', 49.4)]
voice = np.zeros(N); duck = np.ones(N)
for fn, at in VOCES:
    p = os.path.join(BASE, 'voces', fn)
    if not os.path.exists(p): print('falta', fn); continue
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', p, '-af', 'highpass=f=80,acompressor=threshold=-18dB:ratio=3,aecho=0.8:0.4:35:0.12', '-ar', str(SR), '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    v = np.frombuffer(raw, np.int16).astype(np.float64) / 32768
    a = int(at * SR); b = min(N, a + len(v)); voice[a:b] += v[:b - a] * 1.4
    r = int(.15 * SR); duck[max(0, a - r):b + r] = np.minimum(duck[max(0, a - r):b + r], .45)
    print('voz', fn, f'{len(v) / SR:.2f}s en {at}s')
duck = np.convolve(duck, np.ones(int(.12 * SR)) / int(.12 * SR), 'same')
mix = np.tanh(out * 1.2) * duck + voice
mix /= np.abs(mix).max() * 1.08
st = np.stack([mix, np.roll(mix, 80)], 1)
dst = os.path.join(BASE, 'remotion-ep2', 'public', 'ep2.wav')
with wave.open(dst, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
print('ok', dst)
