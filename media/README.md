# media/

Put your project files here, then reference them in `js/projects.js`.

For each project:

- **Video** — a short, **muted** `.mp4` (e.g. `sample-2017.mp4`).
  Autoplay only works when muted, which the site handles for you.
- **Poster** — a still image (e.g. `sample-2017.jpg`) shown before the
  video loads. Optional but recommended for fast first paint.

Tips for small, smooth autoplay clips:

```bash
# Re-encode to web-friendly H.264, no audio, ~1080p:
ffmpeg -i input.mov -an -vf "scale='min(1920,iw)':-2" \
  -c:v libx264 -crf 24 -preset slow -movflags +faststart output.mp4

# Grab a poster frame at 1 second:
ffmpeg -i output.mp4 -ss 00:00:01 -frames:v 1 output.jpg
```
