#!/usr/bin/env python3
"""Generate a calm, continuous 90-second instrumental bed without transition cues."""

from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
from scipy.io import wavfile


SAMPLE_RATE = 48_000
DEFAULT_DURATION = 90.0


def midi_to_hz(note: float) -> float:
    return 440.0 * 2.0 ** ((note - 69.0) / 12.0)


def smoothstep(values: np.ndarray) -> np.ndarray:
    values = np.clip(values, 0.0, 1.0)
    return values * values * (3.0 - 2.0 * values)


def add_pad(track: np.ndarray, start: float, duration: float, notes: tuple[int, ...]) -> None:
    offset = int(start * SAMPLE_RATE)
    count = min(int(duration * SAMPLE_RATE), len(track) - offset)
    if count <= 0:
        return
    time = np.arange(count, dtype=np.float64) / SAMPLE_RATE
    envelope = smoothstep(time / 1.8) * smoothstep((duration - time) / 2.0)
    chord = np.zeros(count, dtype=np.float64)
    for index, note in enumerate(notes):
        frequency = midi_to_hz(note)
        detune = 1.0 + (-1 if index % 2 else 1) * 0.0018
        chord += np.sin(2.0 * np.pi * frequency * detune * time + index * 0.7)
        chord += 0.16 * np.sin(2.0 * np.pi * frequency * 2.0 * time + index)
    chord /= max(1, len(notes))
    track[offset : offset + count] += chord * envelope * 0.105


def add_piano(track: np.ndarray, start: float, note: int, amplitude: float = 0.055) -> None:
    duration = 2.8
    offset = int(start * SAMPLE_RATE)
    count = min(int(duration * SAMPLE_RATE), len(track) - offset)
    if count <= 0:
        return
    time = np.arange(count, dtype=np.float64) / SAMPLE_RATE
    frequency = midi_to_hz(note)
    envelope = (1.0 - np.exp(-time * 22.0)) * np.exp(-time * 1.55)
    tone = (
        np.sin(2.0 * np.pi * frequency * time)
        + 0.24 * np.sin(2.0 * np.pi * frequency * 2.0 * time)
        + 0.08 * np.sin(2.0 * np.pi * frequency * 3.0 * time)
    )
    track[offset : offset + count] += tone * envelope * amplitude


def generate(duration: float) -> np.ndarray:
    track = np.zeros(int(duration * SAMPLE_RATE), dtype=np.float64)

    # Cmaj7 -> Am7 -> Fmaj7 -> G6. Chords overlap to avoid audible cuts.
    progression = (
        (0.0, 8.2, (48, 55, 59, 64)),
        (7.3, 8.2, (45, 52, 55, 60)),
        (14.6, 8.2, (41, 48, 52, 57)),
        (21.9, 8.1, (43, 50, 55, 59)),
    )
    # Continue the harmonic bed for the full requested duration. Overlap each
    # cycle so the 90-second track never goes silent after the original 30s.
    for cycle_start in np.arange(0.0, duration, 29.2):
        for start, chord_duration, notes in progression:
            add_pad(track, float(cycle_start + start), chord_duration, notes)

    # Sparse notes deliberately avoid scene-change timing.
    for cycle_start in np.arange(0.0, duration, 29.2):
        for start, note in (
            (1.4, 64), (4.8, 67), (8.6, 64), (11.9, 60),
            (15.8, 64), (19.2, 69), (23.1, 67), (26.4, 64),
        ):
            add_piano(track, float(cycle_start + start), note)

    time = np.arange(len(track), dtype=np.float64) / SAMPLE_RATE
    track += 0.018 * np.sin(2.0 * np.pi * midi_to_hz(36) * time)
    track *= smoothstep(time / 1.8) * smoothstep((duration - time) / 2.2)

    peak = float(np.max(np.abs(track))) or 1.0
    return track / peak * 0.25


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--output-dir", required=True, type=Path)
    parser.add_argument("--duration", type=float, default=DEFAULT_DURATION)
    args = parser.parse_args()
    args.output_dir.mkdir(parents=True, exist_ok=True)
    wavfile.write(
        args.output_dir / "bgm.wav",
        SAMPLE_RATE,
        np.int16(generate(args.duration) * 32767),
    )


if __name__ == "__main__":
    main()
