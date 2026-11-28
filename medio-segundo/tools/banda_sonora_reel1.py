#!/usr/bin/env python3
"""Banda sonora sintetizada del reel 1 de "Medio segundo" + voz del narrador (ElevenLabs, acento latino).
Salida: remotion/public/reel1.wav"""
import os, subprocess, wave
import numpy as np

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SR = 44100; D = 37; N = SR * D
t = np.arange(N) / SR; rng = np.random.default_rng(21)
out = np.zeros(N)
def seg(a, b): return slice(int(a * SR), min(N, int(b * SR)))
def env(a, b, fi=.3, fo=.3):
    e = np.zeros(N); s = seg(a, b); tt = t[s]
    e[s] = np.clip((tt - a) / fi, 0, 1) * np.clip((b - tt) / fo, 0, 1); return e
def band(x, lo, hi):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); F[(f < lo) | (f > hi)] = 0; return np.fft.irfft(F, len(x))
def norm(x): return x / (np.abs(x).max() + 1e-9)
def boom(at, v=.8, f=40, d=1.6):
    s = seg(at, at + 3); tt = t[s] - at; out[s] += v * np.sin(2 * np.pi * f * tt) * np.exp(-tt * d)
def beat(at, v=.5):
    for dt, vv in ((0, v), (.17, v * .7)):
        s = seg(at + dt, at + dt + .22); tt = t[s] - at - dt; out[s] += vv * np.sin(2 * np.pi * 50 * tt) * np.exp(-tt * 16)

white = rng.standard_normal(N)
stat = norm(band(white, 900, 9000)); room = norm(band(white, 60, 380))
# 0-9.7 gancho: estática suave, drone y latidos lentos
out += .12 * stat * env(0, 9.8, .3, .1) * (.7 + .3 * np.sin(2 * np.pi * .7 * t))
out += .1 * (np.sin(2 * np.pi * 46 * t) + np.sin(2 * np.pi * 48.5 * t)) * env(0, 9.8, 1, .2)
for a in np.arange(1.0, 9.5, 1.15): beat(a, .32)
out += .3 * norm(band(white, 300, 6000)) * env(9.2, 9.75, .5, .05) * np.linspace(0, 1, N)  # whoosh de entrada
out += .45 * stat * env(9.25, 9.8, .02, .05)
# baño: tono de sala y zumbido del aplique
out += .05 * room * env(9.7, 28.4, .3, .02)
out += .03 * np.sign(np.sin(2 * np.pi * 120 * t)) * env(9.7, 28.4, .3, .02)
out += .12 * stat * env(13.0, 13.35, .01, .05)
# cepillado: roce rítmico
brush = norm(band(white, 2500, 9000)) * np.abs(np.sin(13 * t)) ** 2
out += .16 * brush * env(9.7, 16.6, .4, .1)
s = seg(16.6, 16.75); tt = t[s] - 16.6; out[s] += .25 * white[s] * np.exp(-tt * 60)  # deja el cepillo
# el reflejo baja el cepillo tarde: swell inverso + golpe grave
out += .25 * norm(band(white, 200, 4000)) * env(16.3, 17.15, .8, .02) * np.clip((t - 16.3) / .85, 0, 1) ** 2
boom(17.15, .9, 38, 1.4)
out += .07 * (np.sin(2 * np.pi * 55 * t) + np.sin(2 * np.pi * 58.2 * t)) * env(17.2, 28.4, 2, .02)
# contraplano: tono agudo inquietante + latidos que aceleran
out += .05 * (np.sin(2 * np.pi * 1180 * t) + np.sin(2 * np.pi * 1186 * t)) * env(22.2, 28.4, 1.5, .02)
for a in np.arange(22.4, 28.2, .78): beat(a, .38)
# parpadeos: clic suave del de Dani, latigazo del reflejo
s = seg(25.3, 25.36); tt = t[s] - 25.3; out[s] += .2 * white[s] * np.exp(-tt * 120)
s = seg(26.9, 28.4); tt = t[s] - 26.9
out[s] += .35 * np.sin(2 * np.pi * (900 + 600 * tt) * tt) * np.exp(-tt * 2.5) * (np.sin(2 * np.pi * 31 * tt) > 0)
boom(26.9, .7, 42, 2)
# apagón
s = seg(28.4, 28.45); tt = t[s] - 28.4; out[s] += .6 * white[s] * np.exp(-tt * 90)
boom(28.42, .9, 36, 1.2)
# CTA
out += .06 * (np.sin(2 * np.pi * 41 * t) + np.sin(2 * np.pi * 43.4 * t)) * env(29, 37, 1, 1)
out += .05 * norm(band(white, 2500, 6500)) * (0.5 + 0.5 * np.sin(2 * np.pi * 2.1 * t)) * env(29.2, 36, 1, 1)
out += .2 * norm(band(white, 400, 5000)) * env(33.5, 33.85, .3, .05)

# ---- voz del narrador ----
VOCES = [('r1_l1.mp3', .4), ('r1_l2.mp3', 10.1), ('r1_l3.mp3', 15.7), ('r1_l4.mp3', 22.3), ('r1_l5.mp3', 29.6)]
voice = np.zeros(N); duck = np.ones(N)
for fn, at in VOCES:
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', os.path.join(BASE, 'voces', fn), '-af', 'highpass=f=70,acompressor=threshold=-20dB:ratio=3,aecho=0.8:0.35:40|75:0.12|0.07', '-ar', str(SR), '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    v = np.frombuffer(raw, np.int16).astype(np.float64) / 32768
    a = int(at * SR); b = min(N, a + len(v)); voice[a:b] += v[:b - a] * 1.5
    r = int(.12 * SR); duck[max(0, a - r):b + r] = np.minimum(duck[max(0, a - r):b + r], .5)
duck = np.convolve(duck, np.ones(int(.1 * SR)) / int(.1 * SR), 'same')
mix = np.tanh(out * 1.2) * duck + voice
mix /= np.abs(mix).max() * 1.06
st = np.stack([mix, np.roll(mix, 90)], 1)
dst = os.path.join(BASE, 'remotion', 'public', 'reel1.wav')
with wave.open(dst, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
print('ok', dst)
