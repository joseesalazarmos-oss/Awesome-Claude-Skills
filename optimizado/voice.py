"""Procesado de voces: out/raw/<id>.wav (edge-tts) → voces/<id>.wav (48 kHz) + voces/dur.json + voces/lips.json
NORA: grave y plana — saturación ligera + realce en 180 Hz (grava) + un pelín de "parlante" (paso banda suave).
TOÑO: nervioso — realce de presencia en 3.2 kHz.
"cut": truncar en ese segundo (interrupción con el post-it), fundido de 40 ms.
Lip-sync: RMS (apertura) y centroide espectral (ancha/redonda) a 24 Hz."""
import json, os, numpy as np, soundfile as sf, librosa
from scipy.signal import lfilter
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
L = json.load(open(os.path.join(HERE, 'lines.json')))
OUT = os.path.join(HERE, 'voces'); os.makedirs(OUT, exist_ok=True)
def peq(x, f, gdb, q=1.0):
    A = 10 ** (gdb / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q)
    b = np.array([1 + al * A, -2 * np.cos(w), 1 - al * A]); a = np.array([1 + al / A, -2 * np.cos(w), 1 - al / A])
    return lfilter(b / a[0], a / a[0], x)
def comp(x, thr=.35, ratio=3.0):
    env = np.abs(x); k = int(.008 * SR); env = np.convolve(env, np.ones(k) / k, 'same')
    gain = np.where(env > thr, (thr + (env - thr) / ratio) / (env + 1e-9), 1.0); return x * gain
dur, lips, f0s = {}, {}, {}
for l in L:
    y, sr = sf.read(os.path.join(HERE, 'out/raw', l['id'] + '.wav'))
    if y.ndim > 1: y = y.mean(1)
    y = librosa.resample(y, orig_sr=sr, target_sr=SR)
    # recorta silencio inicial/final del TTS
    yt, (i0, i1) = librosa.effects.trim(y, top_db=38); y = y[max(0, i0 - int(.02 * SR)):i1 + int(.06 * SR)]
    st = l.get('pitch_st', 0.0)
    if st: y = librosa.effects.pitch_shift(y, sr=SR, n_steps=st)
    if l.get('cut'):
        n = int(l['cut'] * SR); y = y[:n].copy(); f = int(.04 * SR); y[-f:] *= np.linspace(1, 0, f)
    y = y / (np.abs(y).max() + 1e-9) * .9
    if l['who'] == 'NORA':
        sat = np.tanh(y * 2.4) / np.tanh(2.4); y = .72 * y + .28 * sat
        y = peq(y, 180, 3.0, .8); y = peq(y, 2600, -1.5); y = peq(y, 1100, 1.5, 1.4)
    else:
        y = peq(y, 3200, 2.5, .9); y = peq(y, 220, -1.5)
    y = comp(y / (np.abs(y).max() + 1e-9) * .9)
    # primeras reflexiones cortas (cuarto pequeño)
    r = np.zeros_like(y)
    for d, gn in [(.011, .16), (.019, .11), (.031, .07)]:
        k = int(d * SR); r[k:] += y[:-k] * gn
    y = y + r; y = y / (np.abs(y).max() + 1e-9) * .9
    sf.write(os.path.join(OUT, l['id'] + '.wav'), y.astype(np.float32), SR)
    dur[l['id']] = round(len(y) / SR, 3)
    hop = SR // 24; win = int(.05 * SR)
    S = np.abs(librosa.stft(y, n_fft=4096, hop_length=hop, win_length=win, center=True))
    fr = librosa.fft_frequencies(sr=SR, n_fft=4096)
    rms = np.sqrt((S ** 2).mean(0)); p = np.percentile(rms, 95) + 1e-9
    cen = (S * fr[:, None]).sum(0) / (S.sum(0) + 1e-9)
    lips[l['id']] = {'o': [round(float(np.clip((v / p - .1) / .8, 0, 1)), 2) for v in rms],
                     'b': [round(float(np.clip((c - 1200) / 2600, 0, 1)), 2) for c in cen]}
    f0, vf, _ = librosa.pyin(librosa.resample(y, orig_sr=SR, target_sr=16000), fmin=60, fmax=500, sr=16000)
    f0s.setdefault(l['who'], []).extend([v for v in f0[vf] if v == v])
    print(l['id'], l['who'], dur[l['id']])
json.dump(dur, open(os.path.join(OUT, 'dur.json'), 'w'), indent=0)
json.dump(lips, open(os.path.join(OUT, 'lips.json'), 'w'))
for w, v in f0s.items(): v = np.array(v); print(w, 'f0 mediana %.0f Hz · desviación %.1f st' % (np.median(v), np.std(12 * np.log2(v / np.median(v)))))
