#!/bin/sh
# Run with the output folder of either Blender scene. The microphone also
# takes an independent, high resolution still of the final camera position.
# sh artwork/encode-film.sh microphone FRAMES STILL.png
# sh artwork/encode-film.sh beacon FRAMES
set -eu
name=$1
frames=$2
case "$name" in
  microphone) stem=mic; count=126; size=1200:800; h264=25; vp9=42; still=$3; test -f "$still";;
  beacon) stem=beacon; count=90; size=864:864; h264=20; vp9=32;;
  *) exit 2;;
esac
dest=$(CDPATH='' cd -- "$(dirname -- "$0")/../assets-overrides" && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
n=0
while [ "$n" -lt "$count" ]; do
  test -s "$frames/$(printf '%s-%04d.png' "$stem" "$n")"
  n=$((n+1))
done
encode() {
  ffmpeg -hide_banner -loglevel error -xerror -y -threads 2 -framerate 30 -i "$frames/$stem-%04d.png" \
   -frames:v "$count" -vf "scale=$size:flags=lanczos+accurate_rnd:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p" \
   -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -map_metadata -1 -an -threads 2 "$@"
}
encode -c:v libx264 -profile:v high -level:v 4.0 -preset slow -crf "$h264" -movflags +faststart "$tmp/story-$name.mp4"
encode -c:v libvpx-vp9 -b:v 0 -crf "$vp9" -row-mt 1 -cpu-used 2 "$tmp/story-$name.webm"
for movie in "$tmp/story-$name.mp4" "$tmp/story-$name.webm"; do
  test "$(wc -c < "$movie")" -le 2200000
  test "$(ffprobe -v error -select_streams v -count_frames -show_entries stream=nb_read_frames -of csv=p=0 "$movie")" = "$count"
  test "$(ffprobe -v error -select_streams v -show_entries stream=width,height -of csv=p=0:s=x "$movie" | tr x :)" = "$size"
done
if [ "$name" = microphone ]; then
  ffmpeg -hide_banner -loglevel error -xerror -y -i "$still" -frames:v 1 -an -c:v libwebp \
   -compression_level 6 -quality 93 -map_metadata -1 "$tmp/story-microphone.webp"
else
  ffmpeg -hide_banner -loglevel error -xerror -y -i "$frames/beacon-0000.png" -vf scale=640:640:flags=lanczos -frames:v 1 -an -c:v libwebp -compression_level 6 -quality 86 -map_metadata -1 "$tmp/story-beacon-start.webp"
fi
mv "$tmp"/story-* "$dest/"
