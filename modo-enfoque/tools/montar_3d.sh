#!/bin/bash
# Monta la versión 3D de un corto: fotogramas de Blender + gráficos de Remotion + el audio original intacto.
# uso: tools/montar_3d.sh 01 lo-lavo-despues
set -e
N=$1; SLUG=$2
cd "$(dirname "$0")/.."
OUT=modo-enfoque-corto$N-$SLUG.mp4
# el audio se copia tal cual (sin recodificar) del corto ya terminado
[ -f build/c${N}_audio_original.m4a ] || ffmpeg -v error -y -i "$OUT" -vn -c:a copy build/c${N}_audio_original.m4a
(cd remotion && npx remotion render C$N-3D ../build/c${N}_3d_video.mp4 --codec h264 --crf 18 --muted --log=error)
ffmpeg -v error -y -i build/c${N}_3d_video.mp4 -i build/c${N}_audio_original.m4a -map 0:v -map 1:a -c:v copy -c:a copy -movflags +faststart "$OUT"
echo "listo: $OUT"
