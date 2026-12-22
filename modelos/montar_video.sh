#!/usr/bin/env bash
# Monta um video da CH: renderiza o HTML, junta o som em -14 LUFS e gera a capa.
# Uso: bash montar_video.sh <arquivo.html na mesma pasta> <som.wav> <saida sem extensao> <duracao em s> <tempo da capa em s>
set -euo pipefail
[ $# -eq 5 ] || { sed -n '2,3p' "$0"; exit 1; }
AQUI="$(cd "$(dirname "$0")" && pwd)"; HTML="$1"; SOM="$(realpath "$2")"; mkdir -p "$(dirname "$3")"; SAIDA="$(realpath "$(dirname "$3")")/$(basename "$3")"; DUR="$4"; CAPA="$5"
TMP="$(mktemp -d)"; mkdir "$TMP/capa"; export NODE_PATH="${NODE_PATH:-$(npm root -g)}"; cd "$AQUI"
node render_simples.js "$HTML" "$TMP/mudo.mp4" "$DUR"
node render_simples.js "$HTML" "$TMP/capa" 0 "$CAPA"; cp "$TMP/capa/00.jpg" "${SAIDA}_capa.jpg"
I=$(ffmpeg -hide_banner -i "$SOM" -af ebur128 -f null - 2>&1 | awk '/^ +I:/{v=$2} END{print v}')
G=$(python3 -c "print(-14-($I))")
ffmpeg -v error -y -i "$TMP/mudo.mp4" -i "$SOM" -filter_complex "[1:a]aformat=channel_layouts=stereo,volume=${G}dB,aresample=48000,alimiter=limit=0.60:level=false[o]" -map 0:v -map "[o]" -c:v libx264 -preset medium -crf 18 -profile:v high -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t "$DUR" "$SAIDA.mp4"
ffprobe -v error -show_entries stream=codec_name,width,height,duration -of csv=p=0 "$SAIDA.mp4"
ffmpeg -hide_banner -i "$SAIDA.mp4" -af ebur128=peak=true -f null - 2>&1 | grep -E '^ +(I|Peak):'
