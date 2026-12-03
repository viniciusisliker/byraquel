#!/usr/bin/env bash
# Gera as versões web de um vídeo do Dalí (9:16) para public/media/.
# uso: scripts/dali-video.sh assets/dali/byraquel-bolsa-perolada.mp4 bolsa-perolada
# Saída: <nome>.av1.mp4, <nome>.webm (VP9), <nome>.h264.mp4, <nome>-poster.{avif,webp}
# - sem áudio (-an)
# - loop emendado: o fim faz um crossfade de 0,8 s para o começo, então o loop não "pula"
# - 720x1280, 24 fps, faststart
set -euo pipefail
IN="$1"; NOME="$2"; OUT="${3:-public/media}"
D=0.8
mkdir -p "$OUT"
T=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
OFF=$(python3 -c "print(round($T-2*$D,3))")
LOOP="[0:v]fps=24,scale=720:1280,setsar=1,split[a][b];[a]trim=start=$D,setpts=PTS-STARTPTS[a2];[b]trim=0:$D,setpts=PTS-STARTPTS[b2];[a2][b2]xfade=transition=fade:duration=$D:offset=$OFF,format=yuv420p[v]"
TMP=$(mktemp -d)
# mestre quase sem perda, para não recomprimir três vezes do original
ffmpeg -v error -y -i "$IN" -filter_complex "$LOOP" -map "[v]" -an -c:v libx264 -crf 10 -preset veryfast "$TMP/mestre.mp4"
ffmpeg -v error -y -i "$TMP/mestre.mp4" -an -c:v libx264 -preset slow -crf 24 -profile:v high -pix_fmt yuv420p -movflags +faststart "$OUT/$NOME.h264.mp4"
ffmpeg -v error -y -i "$TMP/mestre.mp4" -an -c:v libvpx-vp9 -crf 34 -b:v 0 -row-mt 1 -deadline good -cpu-used 2 "$OUT/$NOME.webm"
ffmpeg -v error -y -i "$TMP/mestre.mp4" -an -c:v libsvtav1 -preset 6 -crf 36 -pix_fmt yuv420p -movflags +faststart "$OUT/$NOME.av1.mp4"
# poster = primeiro quadro do vídeo final (é o que aparece antes de tocar, sem pulo)
ffmpeg -v error -y -i "$OUT/$NOME.h264.mp4" -frames:v 1 "$TMP/poster.png"
python3 - "$TMP/poster.png" "$OUT/$NOME-poster" <<'PY'
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert("RGB")
im.save(sys.argv[2] + ".webp", quality=72, method=6)
im.save(sys.argv[2] + ".avif", quality=55)
PY
rm -rf "$TMP"
ls -l "$OUT/$NOME"*
