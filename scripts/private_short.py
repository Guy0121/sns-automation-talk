#!/usr/bin/env python3
"""Assemble and verify the three-chapter science Short in a local directory."""

import argparse
import json
import math
import re
import subprocess
import wave
from pathlib import Path

import numpy as np

CHAPTERS = (0, 14, 28, 47)


def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-y", *map(str, args)], check=True)


def probe(path):
    output = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", str(path)
    ])
    return json.loads(output)


def divide_voice(path, lines):
    """Find the two pauses between narrated chapters, favoring long pauses near the text boundaries."""
    with wave.open(str(path), "rb") as audio:
        rate = audio.getframerate()
        if audio.getsampwidth() != 2 or audio.getnchannels() != 1:
            raise ValueError("Expected a mono PCM16 narration")
        pcm = np.frombuffer(audio.readframes(audio.getnframes()), dtype="<i2")
    window = rate // 50
    pcm_windows = pcm[: (len(pcm) // window) * window].astype(np.float32).reshape(-1, window)
    if len(pcm_windows) < 500:
        raise ValueError("Narration is too short")
    rms = np.sqrt(np.mean(pcm_windows ** 2, axis=1))
    quiet = rms <= max(98, min(285, .033 * np.percentile(rms, 85)))
    edges = np.flatnonzero(np.diff(np.r_[False, quiet, False].astype(np.int8)))
    spans = [(a / 50, b / 50) for a, b in edges.reshape(-1, 2)]
    audible = np.flatnonzero(~quiet)
    if len(audible) < 420:
        raise ValueError("Narration has insufficient audible material")
    start, end = max(0, audible[0] / 50 - .08), min(len(pcm) / rate, (audible[-1] + 1) / 50 + .17)
    weights = [len(re.sub(r"[\s、。！？?]", "", item["text"])) for item in lines]
    expected = [start + (end - start) * sum(weights[:i]) / sum(weights) for i in (1, 2)]
    candidates = [(a, b) for a, b in spans if start + 5 < a < end - 5 and b - a >= .19]
    choices = []
    for a, b in candidates:
        for c, d in candidates:
            first, second = (a + b) / 2, (c + d) / 2
            if not 5 < second - first or abs(first - expected[0]) > 5 or abs(second - expected[1]) > 5:
                continue
            score = ((first - expected[0]) / 2.4) ** 2 + ((second - expected[1]) / 2.5) ** 2
            score -= 1.5 * (min(.9, b - a) + min(.9, d - c))
            choices.append((score, [(start, min(b, a + .14)), (max(a, b - .11), min(d, c + .14)), (max(c, d - .11), end)]))
    if not choices:
        raise ValueError("Could not safely locate the two chapter pauses in the voice track")
    return min(choices)[1]


def assemble(directory):
    source = directory / "base.mp4"
    narration = directory / "narration" / "narration.wav"
    request = json.loads((directory / "request.json").read_text())
    chunks = divide_voice(narration, request["lines"])
    files = []
    for i, ((v_start, v_end), (a_start, a_end)) in enumerate(zip(zip(CHAPTERS, CHAPTERS[1:]), chunks)):
        visual = v_end - v_start
        speech = a_end - a_start
        tempo = max(1, speech / (visual - .55))
        tempo = min(1.09, tempo)
        seconds = math.ceil(30 * max(visual, speech / tempo + .55)) / 30
        stretch = seconds / visual
        print(f"Chapter {i + 1}: speech {speech:.2f}s, picture {seconds:.2f}s, voice tempo {tempo:.3f}", flush=True)
        part = directory / f"part-{i + 1}.mov"
        filters = (
            f"[0:v]setpts={stretch:.8f}*PTS,fps=30[v];"
            f"[0:a]atempo={1 / stretch:.8f},volume=-14dB,apad[bed];"
            f"[1:a]highpass=f=75,atempo={tempo:.8f},"
            "acompressor=threshold=-19dB:ratio=2.3:attack=8:release=110:makeup=1.5,"
            "pan=stereo|c0=c0|c1=c0,adelay=230:all=1,apad[voice];"
            "[bed][voice]amix=inputs=2:duration=first:normalize=0[a]"
        )
        ffmpeg("-ss", v_start, "-t", visual, "-i", source, "-ss", f"{a_start:.3f}", "-t",
               f"{speech:.3f}", "-i", narration, "-filter_complex", filters, "-map", "[v]", "-map", "[a]",
               "-t", f"{seconds:.6f}", "-threads", "2", "-filter_complex_threads", "2", "-c:v", "libx264",
               "-crf", "16", "-preset", "fast", "-pix_fmt", "yuv420p", "-c:a", "pcm_s16le",
               "-ar", "48000", part)
        files.append(part)
    concat = directory / "timeline.txt"
    concat.write_text("".join(f"file '{part.name}'\n" for part in files))
    final = directory / "video.mp4"
    ffmpeg("-f", "concat", "-safe", "1", "-i", concat, "-map", "0:v", "-map", "0:a",
           "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.6:LRA=7", "-ar", "48000",
           "-c:a", "aac", "-b:a", "224k", "-movflags", "+faststart", final)
    video_data = probe(final)
    length = float(video_data["format"]["duration"])
    if not 46.9 <= length <= 60:
        raise ValueError(f"Unexpected Short duration {length:.2f}s")
    if [s["codec_name"] for s in video_data["streams"]] != ["h264", "aac"]:
        raise ValueError("Unexpected output streams")
    ffmpeg("-xerror", "-i", final, "-map", "0:v", "-map", "0:a", "-f", "null", "-")
    print(f"Short passed decode QA: {length:.2f}s, {final.stat().st_size} bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    args = parser.parse_args()
    assemble(args.directory)
