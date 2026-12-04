#!/bin/sh
# Reconstruye "Cinco minutitos" desde cero. Requiere la biblioteca Lemo-Opuscar (LIB) con `setup.sh deps voice music`,
# edge-tts + faster-whisper + librosa en su .venv, y ffmpeg 7+ en el PATH para mux.sh.
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
P=$(cd "$(dirname "$0")" && pwd)
cd "$LIB"
.venv/bin/python core/tts/tts_zh.py "$P/lines.json" "$P/out/raw"                         # 1. voces (edge-tts, acentos latinos; voz por línea en lines.json)
.venv/bin/python "$P/voice.py"                                                          # 2. procesado por personaje + corte de la interrupción + lip-sync
.venv/bin/python core/tts/asr_check.py "$P/lines.json" "$P/voces" --lang es              # 3. comprobación con Whisper
node core/render/events.mjs "$P" --size 1080x1920                                       # 4. línea de tiempo → events.json
.venv/bin/python "$P/mix.py"                                                            # 5. partitura + foley + voces con ducking → mix.wav
node core/render/video.mjs "$P" --size 1080x1920 --fps 24 --workers 4 --out "$P/out/video24.mp4"   # 6. render (~45 s)
sh core/render/mux.sh "$P/out/video24.mp4" "$P/mix.wav" "$P/cinco-minutos.mp4" 24 2       # 7. mux a −14 LUFS
ffmpeg -v error -ss 22.9 -i "$P/cinco-minutos.mp4" -frames:v 1 -q:v 2 -y "$P/poster.jpg"    # 8. póster
