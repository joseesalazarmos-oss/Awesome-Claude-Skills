#!/usr/bin/env python3
"""Banda sonora sintetizada del reel 3 de "Medio segundo" + voz del narrador (ElevenLabs, acento latino).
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
stat = norm(band(white, 900, 9000)); room = norm(band(white, 60, 380)); air = norm(band(white, 300, 2500))
def thud(at, v=.4, f=70, d=22):
    s = seg(at, at + .5); tt = t[s] - at; out[s] += v * np.sin(2 * np.pi * f * tt) * np.exp(-tt * d) + v * .4 * white[s] * np.exp(-tt * 60)
def knock(at, v=.55):
    for k in range(3):  # cristal: golpe seco + ecos
        a = at + k * .09; vv = v * (.55 ** k)
        s = seg(a, a + .4); tt = t[s] - a
        out[s] += vv * (norm(band(white, 900, 3200))[s] * np.exp(-tt * 55) + .8 * np.sin(2 * np.pi * 180 * tt) * np.exp(-tt * 30))
# 0-2.9 gancho: estática, drone, respiración contra el cristal
out += .1 * stat * env(0, 2.95, .2, .1)
out += .1 * (np.sin(2 * np.pi * 46 * t) + np.sin(2 * np.pi * 48.5 * t)) * env(0, 17.6, .5, .4)
out += .22 * air * env(0, 2.9, .2, .2) * np.clip(np.sin(t * 2.6), 0, 1) ** 2
out += .3 * norm(band(white, 300, 6000)) * env(2.5, 2.92, .4, .03) * np.clip((t - 2.5) / .42, 0, 1)
out += .4 * stat * env(2.8, 2.98, .02, .05)
# sala + zumbido del aplique (hasta el apagón)
out += .05 * room * env(2.9, 18.45, .3, .02)
out += .028 * np.sign(np.sin(2 * np.pi * 120 * t)) * env(2.9, 18.45, .3, .02)
# frío en la nuca: viento helado y brillo agudo
out += .16 * norm(band(white, 1500, 7000)) * env(3.2, 7.4, .9, .8) * (.6 + .4 * np.sin(2 * np.pi * .9 * t))
out += .04 * (np.sin(2 * np.pi * 2350 * t) + np.sin(2 * np.pi * 2363 * t)) * env(3.3, 7.3, 1, 1)
for a in np.arange(3.5, 7.0, .12): s = seg(a, a + .04); out[s] += .05 * white[s]   # castañeteo
# pasos: Dani retrocede (suaves), el reflejo avanza (graves, con eco)
for a in (7.85, 8.75): thud(a, .3, 90, 26)
for a in (11.3, 12.45):
    thud(a, .55, 55, 12); thud(a + .16, .2, 55, 14)
out += .09 * (np.sin(2 * np.pi * 55 * t) + np.sin(2 * np.pi * 58.3 * t)) * env(10.8, 18.45, 1.5, .02)
# la nariz toca el vidrio: chirrido + golpe grave
s = seg(13.45, 14.1); tt = t[s] - 13.45; out[s] += .22 * np.sin(2 * np.pi * (1400 - 500 * tt) * tt) * np.exp(-tt * 4)
boom(13.5, .95, 38, 1.4)
for a in np.arange(13.9, 17.6, 1 / (2.6 / (2 * np.pi)) / 1):  # respiración contra el cristal
    s = seg(a, a + 1.0); tt = t[s] - a; out[s] += .18 * air[s] * np.sin(np.pi * np.clip(tt, 0, 1)) ** 2
for a in np.arange(14.0, 18.3, .7): beat(a, .36)
# apagón: interruptor + golpe
s = seg(18.45, 18.5); tt = t[s] - 18.45; out[s] += .7 * white[s] * np.exp(-tt * 120)
boom(18.47, .85, 36, 1.3)
# la puerta se cierra: barrido + portazo + cerrojo
out += .3 * norm(band(white, 200, 3000)) * env(19.3, 19.95, .6, .02) * np.clip((t - 19.3) / .65, 0, 1) ** 2
thud(19.95, .9, 60, 10); boom(19.96, .6, 44, 2.2)
for a in (20.2, 20.32): s = seg(a, a + .05); tt = t[s] - a; out[s] += .45 * norm(band(white, 2000, 8000))[s] * np.exp(-tt * 140)
# toc… toc… en el cristal, a oscuras
knock(20.9); knock(21.8)
out += .06 * (np.sin(2 * np.pi * 41 * t) + np.sin(2 * np.pi * 43.4 * t)) * env(20.3, 30, 1, 1)
# CTA: sigue ahí
out += .35 * stat * env(22.7, 22.95, .02, .05)
out += .05 * norm(band(white, 2500, 6500)) * (0.5 + 0.5 * np.sin(2 * np.pi * 2.1 * t)) * env(23, 29.5, 1, 1)
out += .2 * norm(band(white, 400, 5000)) * env(26.0, 26.4, .3, .05)
knock(27.62, .7); boom(27.65, .5, 40, 2)

# ---- voz del narrador ----
VOCES = [('r3_l1.mp3', .4), ('r3_l2.mp3', 3.2), ('r3_l3.mp3', 7.2), ('r3_l4.mp3', 17.6), ('r3_l5.mp3', 23.4)]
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
dst = os.path.join(BASE, 'remotion', 'public', 'reel3.wav')
with wave.open(dst, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
print('ok', dst)
