# bash mux_oi.sh <scratch>: renderiza, junta o som e gera a capa
SP=$1; O=../2026-12; cd "$(dirname "$0")"; mkdir -p $SP/o; rm -f $SP/o/*
node render_simples.js reels_oi_agendado.html $SP/oi.mp4 28
ffmpeg -v error -y -i $SP/oi.mp4 -i $SP/somoi.wav -filter_complex "[1:a]loudnorm=I=-14:TP=-1.5:LRA=8,aresample=48000[o]" -map 0:v -map "[o]" -c:v libx264 -preset veryfast -crf 18 -profile:v high -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest $O/reels_do_oi_ao_agendado.mp4
node render_simples.js reels_oi_agendado.html $SP/o 0 23.7; cp $SP/o/00.jpg $O/reels_do_oi_ao_agendado_capa.jpg
