#!/bin/sh
# Reconstruye "La torre" desde cero. Requiere la biblioteca Lemo-Opuscar (LIB) con `setup.sh deps` y edge-tts + faster-whisper en su .venv,
# y ffmpeg 7+ en el PATH para mux.sh.
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
P=$(cd "$(dirname "$0")" && pwd)
cd "$LIB"
.venv/bin/python core/tts/tts_zh.py "$P/lines.json" "$P/voces" --voice es-MX-JorgeNeural --rate=-8% --pitch=-6Hz   # 1. voz (acento latino)
.venv/bin/python core/tts/asr_check.py "$P/lines.json" "$P/voces" --lang es                                       # 2. comprobación de voz
node core/render/events.mjs "$P" --size 1080x1920                                                               # 3. tiempos de imagen → events.json
.venv/bin/python "$P/mix.py"                                                                                     # 4. partitura + foley + voz → mix.wav
node core/render/video.mjs "$P" --size 1080x1920 --fps 24 --workers 4 --out "$P/out/video24.mp4"                # 5. render
sh core/render/mux.sh "$P/out/video24.mp4" "$P/mix.wav" "$P/la-torre.mp4" 24 2                                   # 6. −14 LUFS + grano
node core/render/still.mjs "$P" 29.6 --size 1080x1920 --out "$P/out" --prefix p_ && cp "$P/out/p_29.6.jpg" "$P/poster.jpg"
