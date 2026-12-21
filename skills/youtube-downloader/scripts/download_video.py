#!/usr/bin/env python3
"""Download one YouTube video with an existing yt-dlp installation."""

import argparse
import json
from pathlib import Path
import subprocess
import sys


def require_yt_dlp() -> None:
    try:
        subprocess.run(["yt-dlp", "--version"], capture_output=True, check=True)
    except (subprocess.CalledProcessError, FileNotFoundError) as error:
        raise RuntimeError("yt-dlp is required but is not installed") from error


def get_video_info(url: str) -> dict:
    result = subprocess.run(
        ["yt-dlp", "--dump-json", "--no-playlist", url],
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(result.stdout)


def download_video(url: str, output_path: Path, quality: str, format_type: str, audio_only: bool) -> None:
    require_yt_dlp()
    output_path.mkdir(parents=True, exist_ok=True)
    command = ["yt-dlp"]
    if audio_only:
        command.extend(["-x", "--audio-format", "mp3", "--audio-quality", "0"])
    else:
        if quality == "best":
            selection = "bestvideo+bestaudio/best"
        elif quality == "worst":
            selection = "worstvideo+worstaudio/worst"
        else:
            height = quality.removesuffix("p")
            selection = f"bestvideo[height<={height}]+bestaudio/best[height<={height}]"
        command.extend(["-f", selection, "--merge-output-format", format_type])
    command.extend(["-o", str(output_path / "%(title)s.%(ext)s"), "--no-playlist", url])

    info = get_video_info(url)
    print(f"Title: {info.get('title', 'Unknown')}")
    subprocess.run(command, check=True)
    print(f"Download complete: {output_path.resolve()}")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    parser.add_argument("-o", "--output", type=Path, required=True)
    parser.add_argument("-q", "--quality", default="best", choices=["best", "1080p", "720p", "480p", "360p", "worst"])
    parser.add_argument("-f", "--format", default="mp4", choices=["mp4", "webm", "mkv"])
    parser.add_argument("-a", "--audio-only", action="store_true")
    args = parser.parse_args()
    try:
        download_video(args.url, args.output, args.quality, args.format, args.audio_only)
    except (RuntimeError, subprocess.CalledProcessError, json.JSONDecodeError) as error:
        print(f"Error: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
