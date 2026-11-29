#!/usr/bin/env python3
"""Banda sonora sintetizada del reel 5 de "Medio segundo" + voz del narrador (ElevenLabs, acento latino).
Salida: remotion/public/reel1.wav"""
import os, subprocess, wave
import numpy as np

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SR = 44100; D = 36; N = SR * D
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
def stinger(at, v=.6):
    s = seg(at, at + 2.5); tt = t[s] - at
    for f in (1180, 1250, 1663, 2210): out[s] += v * .25 * np.sin(2 * np.pi * f * tt) * np.exp(-tt * 1.6)
    out[s] += v * .5 * norm(band(white, 2000, 8000))[s] * np.exp(-tt * 6)
# 0-3.6 gancho: pantalla negra, zumbido eléctrico, drone
out += .1 * stat * env(0, .3, .01, .2)
out += .1 * (np.sin(2 * np.pi * 46 * t) + np.sin(2 * np.pi * 48.5 * t)) * env(0, 3.8, .4, .3)
out += .025 * np.sin(2 * np.pi * 15000 * t) * env(0, 3.6, .5, .2) + .02 * np.sign(np.sin(2 * np.pi * 100 * t)) * env(0, 3.6, .5, .2)
out += .3 * norm(band(white, 300, 6000)) * env(3.2, 3.62, .4, .03) * np.clip((t - 3.2) / .42, 0, 1)
out += .4 * stat * env(3.5, 3.68, .02, .05)
# baño: sala, aplique, la sábana
out += .05 * room * env(3.6, 9.8, .3, .1)
out += .028 * np.sign(np.sin(2 * np.pi * 120 * t)) * env(3.6, 9.8, .3, .1)
rust = norm(band(white, 400, 3500)) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 3.1 * t)))
out += .22 * rust * env(4.0, 6.0, .2, .4) + .26 * rust * env(9.0, 9.7, .1, .1)
out += .07 * (np.sin(2 * np.pi * 55 * t) + np.sin(2 * np.pi * 58.3 * t)) * env(6.0, 9.8, 1, .1)
out += .05 * (np.sin(2 * np.pi * 1180 * t) + np.sin(2 * np.pi * 1188 * t)) * env(7.0, 9.6, 1.2, .2)
boom(7.8, .7, 40, 1.8)
out += .35 * norm(band(white, 300, 6000)) * env(9.2, 9.8, .5, .02) * np.clip((t - 9.2) / .6, 0, 1)
out += .4 * stat * env(9.7, 9.9, .02, .05)
# dormitorio: noche, reloj, latidos
out += .04 * norm(band(white, 60, 250)) * env(9.8, 23.2, .5, .02)
for a in np.arange(10.2, 16.0, 1.0): s = seg(a, a + .03); tt = t[s] - a; out[s] += .12 * norm(band(white, 2500, 7000))[s] * np.exp(-tt * 200)
out += .045 * (np.sin(2 * np.pi * 880 * t) + np.sin(2 * np.pi * 884 * t)) * env(12.1, 16.0, 1.2, .1)
for a in np.arange(12.4, 16.0, .85): beat(a, .34)
# la cámara frontal se abre sola: pitido + estática
for a, f in ((16.0, 1500), (16.12, 2000)):
    s = seg(a, a + .1); tt = t[s] - a; out[s] += .25 * np.sin(2 * np.pi * f * tt) * np.exp(-tt * 18)
out += .5 * stat * env(15.85, 16.2, .02, .05)
out += .09 * (np.sin(2 * np.pi * 61 * t) + np.sin(2 * np.pi * 64.5 * t)) * env(16.0, 23.2, 1.5, .01) * np.clip((t - 16) / 7, .3, 1)
for a in np.arange(16.4, 19.0, .6): beat(a, .38)
for a in np.arange(19.2, 23.1, .42): beat(a, .44)
# aparece en la puerta
stinger(19.0, .9); boom(19.0, 1.0, 36, 1.2)
sh = np.sin(2 * np.pi * (300 + 900 * np.clip((t - 19.6) / 3.6, 0, 1)) * t)
out += .06 * sh * env(19.6, 23.2, 1, .01)
out += .2 * norm(band(white, 800, 8000)) * env(21.5, 23.2, 1.6, .01) * np.clip((t - 21.5) / 1.7, 0, 1) ** 2
# 23.2: corte seco a negro (silencio), susurro
# cuarta pared
out += .07 * (np.sin(2 * np.pi * 38 * t) + np.sin(2 * np.pi * 40.3 * t)) * env(27.6, 36, 2.5, 1)
out += .03 * stat * env(27.6, 35.5, 2, 1)
for a in np.arange(28.4, 33.5, 1.1): beat(a, .22)
boom(34.0, .8, 34, 1.3)

# ---- voz del narrador ----
VOCES = [('r5_l1.mp3', .4), ('r5_l2.mp3', 4.2), ('r5_l3.mp3', 10.6), ('r5_l4.mp3', 17.6), ('r5_w.mp3', 24.4), ('r5_l5.mp3', 28.0)]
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
dst = os.path.join(BASE, 'remotion', 'public', 'reel5.wav')
with wave.open(dst, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
print('ok', dst)
