#!/usr/bin/env python3
"""Genera las voces de "Turno de Noche — Ep. 1" con ElevenLabs y las mezcla en el video.

Uso (desde la carpeta turno-de-noche/):
    python3 tools/voces.py --listar          # muestra las voces disponibles en tu cuenta
    python3 tools/voces.py                   # genera voces + mezcla + video final

La clave de API se toma, en este orden:
  1. del secreto de red guardado en el entorno para api.elevenlabs.io (el proxy la añade solo), o
  2. de la variable de entorno ELEVENLABS_API_KEY.
Voces: por defecto usa voces prediseñadas de ElevenLabs; cámbialas con VOZ_TOMAS y VOZ_INQUILINA
(IDs de voz, los ves con --listar).

Requiere: ffmpeg, numpy, build/ep1.wav (tools/banda_sonora.py) y build/video3d_noaudio.mp4 (tools/render3d.js).
"""
import json, os, subprocess, sys, urllib.request, urllib.error, wave
import numpy as np

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
BUILD = os.path.join(BASE, 'build')
API = 'https://api.elevenlabs.io/v1'
MODEL = os.environ.get('ELEVEN_MODEL', 'eleven_multilingual_v2')
SR = 44100

VOCES = {
    'tomas': os.environ.get('VOZ_TOMAS', 'pNInz6obpgDQGcFmaJgB'),       # "Adam": voz masculina grave
    'inquilina': os.environ.get('VOZ_INQUILINA', 'EXAVITQu4vr4xnSDxMaL'),  # "Sarah": voz femenina suave
}

# (id, personaje, texto, inicio_s, fin_ventana_s, ajustes, efecto)
LINEAS = [
    ('l1_tomas', 'tomas', 'Aquí nunca pasa nada...', 9.8, 12.6,
     {'stability': .45, 'similarity_boost': .8, 'style': .35, 'use_speaker_boost': True}, None),
    ('l2_tomas', 'tomas', '¿Cámara... trece?', 21.9, 24.0,
     {'stability': .3, 'similarity_boost': .8, 'style': .55, 'use_speaker_boost': True}, None),
    ('l3_radio', 'inquilina', 'Tomás... tu turno... acaba de empezar.', 54.8, 59.0,
     {'stability': .25, 'similarity_boost': .75, 'style': .7, 'use_speaker_boost': True}, 'radio'),
]

EFECTOS = {
    # Radio: banda estrecha, algo de saturación y eco corto
    'radio': 'highpass=f=380,lowpass=f=3300,acompressor=threshold=-20dB:ratio=6,aecho=0.7:0.5:45|90:0.35|0.2,volume=1.6',
}


def headers():
    h = {'Content-Type': 'application/json', 'Accept': 'audio/mpeg'}
    key = os.environ.get('ELEVENLABS_API_KEY')
    if key:
        h['xi-api-key'] = key
    return h


def call(path, body=None):
    req = urllib.request.Request(API + path, data=json.dumps(body).encode() if body else None,
                                 headers=headers(), method='POST' if body else 'GET')
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return r.read()
    except urllib.error.HTTPError as e:
        msg = e.read().decode(errors='replace')[:400]
        if e.code in (401, 403):
            sys.exit(f'ElevenLabs rechazó la petición ({e.code}). Falta la clave de API o no es válida.\n{msg}')
        sys.exit(f'Error de ElevenLabs {e.code}: {msg}')


def listar():
    data = json.loads(call('/voices'))
    for v in data.get('voices', []):
        print(f"{v['voice_id']}  {v['name']:<24} {v.get('labels', {})}")


def decode(src, dst, filt=None):
    cmd = ['ffmpeg', '-loglevel', 'error', '-y', '-i', src]
    if filt:
        cmd += ['-af', filt]
    cmd += ['-ar', str(SR), '-ac', '2', '-f', 'wav', dst]
    subprocess.run(cmd, check=True)


def read_wav(p):
    with wave.open(p) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    return x.reshape(-1, 2)


def main():
    os.makedirs(BUILD, exist_ok=True)
    bed = read_wav(os.path.join(BUILD, 'ep1.wav'))
    duck = np.ones(len(bed), np.float32)
    voice = np.zeros_like(bed)
    for lid, who, text, start, end, settings, fx in LINEAS:
        mp3 = os.path.join(BUILD, f'{lid}.mp3')
        if not os.path.exists(mp3):
            print(f'Generando {lid} ({who}): {text}')
            audio = call(f"/text-to-speech/{VOCES[who]}?output_format=mp3_44100_128",
                         {'text': text, 'model_id': MODEL, 'voice_settings': settings})
            open(mp3, 'wb').write(audio)
        wav = os.path.join(BUILD, f'{lid}.wav')
        decode(mp3, wav, EFECTOS.get(fx))
        v = read_wav(wav)
        dur = len(v) / SR
        if start + dur > end:
            print(f'  aviso: {lid} dura {dur:.1f}s y se pasa de su ventana ({end - start:.1f}s)')
        a = int(start * SR); b = min(len(bed), a + len(v))
        voice[a:b] += v[:b - a]
        # baja la música 7 dB mientras habla, con rampas de 150 ms
        r = int(.15 * SR); lo = 10 ** (-7 / 20)
        duck[max(0, a - r):b + r] = np.minimum(duck[max(0, a - r):b + r], lo)
    k = np.ones(int(.15 * SR)) / int(.15 * SR)
    duck = np.convolve(duck, k, 'same').astype(np.float32)
    mix = bed * duck[:, None] + voice
    mix /= max(1.0, np.abs(mix).max() / .95)
    out = os.path.join(BUILD, 'ep1_con_voces.wav')
    with wave.open(out, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mix * 32767).astype(np.int16).tobytes())
    final = os.path.join(BASE, 'turno-de-noche-ep1-3d-voces.mp4')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', os.path.join(BUILD, 'video3d_noaudio.mp4'), '-i', out,
                    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', final], check=True)
    print('Listo:', os.path.relpath(final, BASE))


if __name__ == '__main__':
    listar() if '--listar' in sys.argv else main()
