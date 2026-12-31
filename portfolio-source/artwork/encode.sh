#!/usr/bin/env bash
# Package the 72 renders from commerce.py as six WebP sheets plus one poster.
# Sheets fit within a 2560 x 1920 texture. No animation or codecs at build time.
set -euo pipefail
export MAGICK_THREAD_LIMIT=2
inputs=$(realpath "$1")
out=$(realpath "$(dirname "$0")/../assets-overrides")
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
for sheet in {0..5}; do
  sources=()
  for frame in $(seq $((12*sheet)) $((12*sheet+11))); do
    printf -v path '%s/image%03d.png' "$inputs" "$frame"
    sources+=("$path")
  done
  montage -background '#ffffff' "${sources[@]}" -alpha remove -alpha off -tile 4x3 -geometry 640x640+0+0 -depth 8 -strip -quality 81 -define webp:method=5 "$work/story-lesson-$sheet.webp"
done
convert "$inputs/image071.png" -background white -alpha remove -alpha off -strip -quality 87 -define webp:method=5 "$work/story-lesson.webp"
mv "$work"/*.webp "$out"/
