#!/usr/bin/env bash
# Creates an AVIF twin (same pixel size, ~45-55% fewer bytes) for every WebP in
# public/images that does not have one yet. The site serves the AVIF through
# <picture>/<source type="image/avif">, and a missing AVIF shows as a broken
# image in AVIF-capable browsers (they do not fall back), so run this after
# adding or replacing any image:
#
#   bash scripts/make-avif.sh          # only missing AVIFs
#   bash scripts/make-avif.sh --force  # re-encode all
#
# Needs ImageMagick 7 (`magick`) built with AVIF/HEIC support.
set -euo pipefail
cd "$(dirname "$0")/../public/images"

force=0
[[ "${1:-}" == "--force" ]] && force=1

encode() {
  local src="$1" out="${1%.webp}.avif"
  magick "$src" -quality 55 -define heic:speed=4 -define heic:chroma=420 "$out"
  printf '%-48s %7d -> %7d bytes\n' "$src" "$(stat -c%s "$src")" "$(stat -c%s "$out")"
}
export -f encode

for f in *.webp; do
  if [[ $force == 1 || ! -f "${f%.webp}.avif" ]]; then echo "$f"; fi
done | xargs -r -P "$(nproc)" -I{} bash -c 'encode "$@"' _ {}
