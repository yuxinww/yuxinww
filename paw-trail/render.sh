#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
node frames.js | ffmpeg -nostdin -v error -f rawvideo -pix_fmt rgba -s 1001x393 -framerate 20 -i pipe:0 \
  -filter_complex_threads 2 -filter_complex '[0]split[a][b];[a]palettegen=stats_mode=full:reserve_transparent=1[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle[v]' \
  -map '[v]' -gifflags +offsetting+transdiff -loop 0 -y output/new.gif
frames=$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 output/new.gif)
test "$frames" = 320
mv output/new.gif output/paw-trail.gif
