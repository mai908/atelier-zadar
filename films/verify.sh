#!/bin/bash
# Contrôle des fichiers livrés : pistes, durée, sonie, crête réelle, silences, erreurs de décodage.
cd "$(dirname "$0")/.." || exit 1
check() {
  local f=$1 r="npx --no-install remotion"
  local streams loud silent errors
  streams=$($r ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,channels,sample_rate,duration -of csv=p=0 "$f" | tr '\n' ' ')
  loud=$($r ffmpeg -hide_banner -i "$f" -vn -af loudnorm=print_format=json -f null - 2>&1 | grep -E 'input_(i|tp)"' | tr -d '\n\t"')
  silent=$($r ffmpeg -hide_banner -i "$f" -vn -af silencedetect=n=-55dB:d=1 -f null - 2>&1 | grep -c silence_start)
  errors=$($r ffmpeg -v error -i "$f" -c:v rawvideo -c:a pcm_s16le -f null - 2>&1 | grep -c .)
  echo "$f | $(($(stat -f %z "$f" 2>/dev/null || stat -c %s "$f") / 1048576)) Mo | $streams| $loud | silences > 1 s : $silent | erreurs : $errors"
}
for f in films/masters/*.mp4 public/films/*.mp4; do check "$f" & done
wait
