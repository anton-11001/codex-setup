---
name: youtube-downloader
description: Download a user-supplied YouTube URL with yt-dlp when the user explicitly asks to save video or audio and has the right to do so.
metadata:
  source_repo: ComposioHQ/awesome-claude-skills
  source_revision: be2a406907dbc61b73e6827ded415c96139d13a2
  license: MIT
---

# YouTube Downloader

Use this skill only for an explicit download request. Confirm the URL and output directory, and remind the user to respect copyright and the service's terms when ownership or permission is unclear.

Before running anything, check `yt-dlp --version`. If it is unavailable, stop and tell the user how to install it; do not install packages automatically.

Run the bundled script with an explicit output directory:

```bash
python scripts/download_video.py "https://www.youtube.com/watch?v=VIDEO_ID" --output "./downloads"
```

Options:

- `--quality`: `best`, `1080p`, `720p`, `480p`, `360p`, or `worst`.
- `--format`: `mp4`, `webm`, or `mkv`.
- `--audio-only`: extract MP3 audio (requires an ffmpeg installation supported by yt-dlp).

The script downloads one video, never playlists. Report the resulting path or the exact failure; do not claim success from a zero-information or missing output.
