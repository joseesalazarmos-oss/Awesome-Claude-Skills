#!/usr/bin/env python3
"""Banda sonora sintetizada del reel 2 de "Medio segundo" + voz del narrador (ElevenLabs, acento latino).
Salida: remotion/public/reel1.wav"""
import os, subprocess, wave
import numpy as np

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SR = 44100; D = 30; N = SR * D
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
# gancho: golpe de estática + tono agudo sobre el primer plano del reflejo
out += .5 * stat * env(0, .25, .005, .1)
boom(.05, .8, 40, 1.6)
out += .05 * (np.sin(2 * np.pi * 1180 * t) + np.sin(2 * np.pi * 1186 * t)) * env(0, 3.0, .3, .2)
out += .4 * stat * env(2.88, 3.1, .01, .05)
# baño: sala, zumbido del aplique
out += .05 * room * env(3, 23.4, .2, .3)
out += .03 * np.sign(np.sin(2 * np.pi * 120 * t)) * env(3, 23.4, .2, .3)
# mano que se levanta: cuerda grave tensa que sube
out += .06 * np.sin(2 * np.pi * (55 + 8 * np.clip((t - 5.8) / 3, 0, 1)) * t) * env(5.8, 9.4, .8, .3)
s_ = seg(6.35, 6.5); tt = t[s_] - 6.35; out[s_] += .15 * white[s_] * np.exp(-tt * 40)   # el reflejo empieza tarde
# pantalla partida: whoosh de entrada y drone disonante creciente
out += .3 * norm(band(white, 300, 6000)) * env(9.2, 9.6, .3, .05) * np.clip((t - 9.2) / .4, 0, 1)
out += .07 * (np.sin(2 * np.pi * 220 * t) + np.sin(2 * np.pi * 233 * t)) * env(9.5, 19.3, 2, .05) * np.clip((t - 9.5) / 9, .3, 1)
for a in np.arange(10.0, 19.2, .9): beat(a, .3)
boom(17.0, .5, 46, 2)
# ojos: corte seco, parpadeo del reflejo = latigazo, luego silencio con latidos
out += .35 * stat * env(19.22, 19.36, .005, .05)
s_ = seg(20.8, 22.2); tt = t[s_] - 20.8
out[s_] += .32 * np.sin(2 * np.pi * (900 + 600 * tt) * tt) * np.exp(-tt * 2.5) * (np.sin(2 * np.pi * 31 * tt) > 0)
boom(20.8, .8, 40, 2)
for a in np.arange(21.9, 23.4, .45): beat(a, .42)
# CTA
out += .06 * (np.sin(2 * np.pi * 41 * t) + np.sin(2 * np.pi * 43.4 * t)) * env(23.4, 30, 1, 1)
out += .05 * norm(band(white, 2500, 6500)) * (0.5 + 0.5 * np.sin(2 * np.pi * 2.1 * t)) * env(23.6, 29.5, 1, 1)
out += .2 * norm(band(white, 400, 5000)) * env(25.9, 26.25, .3, .05)

# ---- voz del narrador ----
VOCES = [('r2_l1.mp3', .4), ('r2_l2.mp3', 3.4), ('r2_l3.mp3', 9.6), ('r2_l4.mp3', 19.5), ('r2_l5.mp3', 24.0)]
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
dst = os.path.join(BASE, 'remotion', 'public', 'reel2.wav')
with wave.open(dst, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
print('ok', dst)
