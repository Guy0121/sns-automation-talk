#!/usr/bin/env python3
"""Single-narrator Gemini 3.8 Flash TTS for promotional movies (one continuous call).

Request (promos/<name>/narration-request*.json):
  {"project": "...", "request_id": "...", "artifact_name": "...", "model": "gemini-3.8-flash-tts",
   "voice": "Kore", "style": "<delivery direction>", "duration_seconds": 90,
   "lines": [{"id": "n01", "text": "..."}, {"id": "n02", "text": "...", "style": "<extra direction for this line>"}, ...]}
An optional per-line "style" is appended to the request style for that line only (same voice; e.g. a character's
line spoken in a different tone so viewers hear it is dialogue).

Every line is sent as its own annotated text item inside ONE request so the voice and prosody stay
consistent while silences between lines remain measurable. Outputs, next to the request:
  narration/narration.wav        48 kHz mono PCM16 (full measured length, no trimming)
  narration/narration-result.json  hashes, durations, accepted API request shape, attempt log
The shared monthly ledger (logs/gemini-tts-usage/YYYY-MM.json) is reserved before the paid call and
reconciled after it. The ceiling comes from gemini_38_flash_narration.MONTHLY_LIMITS/LIMIT.
Voice/style are the owner's to choose per project; the model is fixed. No fallback to other models.
"""

import argparse
import base64
import hashlib
import json
import math
import os
import re
import subprocess
import tempfile
import wave
from datetime import datetime
from pathlib import Path

import requests

import gemini_38_flash_narration as base

MODEL = base.MODEL
ENDPOINT = base.ENDPOINT
JST = base.JST
NARRATOR = "NARRATOR"


def validate(request):
    if request.get("model") != MODEL:
        raise ValueError(f"model must be {MODEL}")
    for key in ("project", "request_id", "artifact_name"):
        if not re.fullmatch(r"[A-Za-z0-9._-]+", str(request.get(key, ""))):
            raise ValueError(f"invalid {key}")
    if not re.fullmatch(r"[A-Z][a-z]+", str(request.get("voice", ""))):
        raise ValueError("voice must be a prebuilt Gemini voice name, e.g. Kore")
    if not isinstance(request.get("style"), str) or not 4 <= len(request["style"]) <= 600:
        raise ValueError("style must be a short delivery direction")
    d = request.get("duration_seconds")
    if type(d) not in (int, float) or not math.isfinite(d) or not 5 <= d <= 300:
        raise ValueError("duration_seconds must be an honest planning estimate (5..300)")
    lines = request.get("lines")
    if not isinstance(lines, list) or not 3 <= len(lines) <= 80:
        raise ValueError("expected 3..80 lines")
    ids = set()
    for ln in lines:
        if not {"id", "text"} <= set(ln) <= {"id", "text", "style"} or not re.fullmatch(r"[a-z0-9_-]+", ln["id"]) or ln["id"] in ids:
            raise ValueError("each line needs a unique id and text (and optionally a style)")
        if "style" in ln and (not isinstance(ln["style"], str) or not 4 <= len(ln["style"]) <= 300):
            raise ValueError("a line style must be a short delivery direction (4..300 characters)")
        ids.add(ln["id"])
        if not isinstance(ln["text"], str) or not 1 <= len(ln["text"].strip()) <= 500:
            raise ValueError("line text must be 1..500 characters")


def shapes(voice, language="ja-JP"):
    """Candidate generation_config shapes. `voice-list` is the shape the Interactions API accepted for a single
    narrator (banner-studio-promo-v1, 2026-10-06); the others are fallbacks. A 400/422 means 'shape rejected, no audio'."""
    return [
        ("voice-list", {"speech_config": [{"voice": voice, "language": language}]}, False),
        ("conversational-single-speaker", {"speech_config": {"mode": "conversational", "speakers": [{"speaker": NARRATOR, "voice": voice}]}}, True),
        ("single-mode-speaker", {"speech_config": {"mode": "single", "speakers": [{"speaker": NARRATOR, "voice": voice}]}}, True),
        ("voice-object", {"speech_config": {"voice": voice}}, False),
        ("conversational-unused-second-speaker", {"speech_config": {"mode": "conversational", "speakers": [
            {"speaker": NARRATOR, "voice": voice}, {"speaker": "UNUSED", "voice": "Zephyr"}]}}, True),
    ]


def body_for(request, generation_config, with_speaker):
    items = []
    for ln in request["lines"]:
        meta = {"type": "speech_metadata", "style": request["style"] + (" " + ln["style"] if ln.get("style") else "")}
        if with_speaker:
            meta["speaker"] = NARRATOR
        items.append({"type": "text", "text": ln["text"], "annotations": [meta]})
    return {"model": MODEL, "input": [{"type": "user_input", "content": items}],
            "response_format": {"type": "audio", "mime_type": "audio/wav", "sample_rate": 24000},
            "generation_config": generation_config}


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def wav_seconds(path):
    with wave.open(str(path), "rb") as w:
        if (w.getnchannels(), w.getsampwidth()) != (1, 2):
            raise RuntimeError("Gemini response must be mono PCM16 WAV")
        return w.getnframes() / w.getframerate(), w.getframerate()


def generate(request_path, output_dir, ledger_root):
    request_bytes = request_path.read_bytes()
    request = json.loads(request_bytes)
    validate(request)
    request_hash = hashlib.sha256(request_bytes).hexdigest()
    out_dir = request_path.parent / "narration"
    out_dir.mkdir(parents=True, exist_ok=True)
    output_dir.mkdir(parents=True, exist_ok=True)
    result_path = out_dir / "narration-result.json"
    wav_path = out_dir / "narration.wav"
    if result_path.exists() and wav_path.exists():
        prior = json.loads(result_path.read_text(encoding="utf-8"))
        if (prior.get("request_id") == request["request_id"] and prior.get("request_sha256") == request_hash
                and prior.get("narration_sha256") == sha(wav_path)):
            (output_dir / "narration.wav").write_bytes(wav_path.read_bytes())
            print("Verified promo narration checkpoint HIT")
            return

    month = datetime.now(JST).strftime("%Y-%m")
    cap = base.MONTHLY_LIMITS.get(month, base.LIMIT)
    ledger_path = ledger_root / f"{month}.json"
    ledger = json.loads(ledger_path.read_text(encoding="utf-8")) if ledger_path.exists() else {
        "month": month, "hard_limit_audio_seconds": cap, "reserved_audio_seconds": 0, "requests": []}
    prior_entry = next((x for x in ledger["requests"] if x.get("request_id") == request["request_id"]), None)
    if prior_entry and prior_entry.get("status") not in ("rejected_no_audio", "rejected_payment_required"):
        raise RuntimeError("Request already reserved. Check its outcome; do not rebill the same ID")
    if prior_entry:
        ledger["requests"].remove(prior_entry)
    reserved = math.ceil(request["duration_seconds"])
    projected = float(ledger.get("reserved_audio_seconds", 0)) + reserved
    if projected > cap:
        raise RuntimeError(f"Monthly Gemini TTS hard stop: {projected:g}s exceeds {cap}s")
    entry = {"request_id": request["request_id"], "run_key": f"promo:{request['project']}", "request_sha256": request_hash,
             "reserved_audio_seconds": reserved, "model": MODEL, "voice": {NARRATOR: request["voice"]}, "status": "reserved",
             "generated_at_jst": datetime.now(JST).isoformat(timespec="seconds")}
    ledger["hard_limit_audio_seconds"] = cap
    ledger["reserved_audio_seconds"] = projected
    ledger["requests"].append(entry)
    ledger_path.parent.mkdir(parents=True, exist_ok=True)
    save = lambda: ledger_path.write_text(json.dumps(ledger, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    save()

    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY secret is missing; reservation remains for review")
    attempts, response, used = [], None, None
    for name, config, with_speaker in shapes(request["voice"], request.get("language", "ja-JP")):
        r = requests.post(ENDPOINT, json=body_for(request, config, with_speaker), headers={"x-goog-api-key": api_key}, timeout=300)
        attempts.append({"shape": name, "http_status": r.status_code, "message": "" if r.ok else r.text[:400]})
        if r.ok:
            response, used = r, name
            break
        if r.status_code == 402:   # payment_required: refused (prepaid credit depleted), nothing billed; retriable after a top-up
            entry["status"] = "rejected_payment_required"
            ledger["reserved_audio_seconds"] -= reserved
            entry["reserved_audio_seconds"] = 0
            save()
            raise RuntimeError(f"Gemini API HTTP 402 (refused, not billed; top up the prepaid credit, then push the request again): {r.text[:400]}")
        if r.status_code not in (400, 422):
            raise RuntimeError(f"Gemini API HTTP {r.status_code} (outcome unknown, not retrying other shapes): {r.text[:400]}")
    if response is None:
        entry["status"] = "rejected_no_audio"
        ledger["reserved_audio_seconds"] -= reserved
        entry["reserved_audio_seconds"] = 0
        save()
        (output_dir / "attempts.json").write_text(json.dumps(attempts, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        raise RuntimeError("All request shapes rejected (no audio generated); see attempts.json")
    blocks = [c for step in response.json().get("steps", []) if step.get("type") == "model_output"
              for c in step.get("content", []) if c.get("type") == "audio"]
    if not blocks:
        raise RuntimeError("Gemini API returned no audio")
    with tempfile.TemporaryDirectory() as tmp:
        raw = Path(tmp) / "raw.wav"
        raw.write_bytes(base64.b64decode(blocks[-1]["data"], validate=True))
        raw_seconds, raw_rate = wav_seconds(raw)
        (output_dir / "candidate.wav").write_bytes(raw.read_bytes())
        if not math.isfinite(raw_seconds) or raw_seconds <= 0:
            raise RuntimeError("Invalid measured audio duration")
        actual = max(reserved, math.ceil(raw_seconds))
        ledger["reserved_audio_seconds"] += actual - reserved
        entry["reserved_audio_seconds"] = actual
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(raw), "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", str(wav_path)], check=True)
    seconds48, rate48 = wav_seconds(wav_path)
    entry.update(status="completed", generated_audio_seconds=round(raw_seconds, 3), narration_sha256=sha(wav_path))
    save()
    result = {"request_id": request["request_id"], "project": request["project"], "model": MODEL, "voice": request["voice"],
              "style": request["style"], "request_sha256": request_hash, "narration_sha256": entry["narration_sha256"],
              "generated_audio_seconds": round(raw_seconds, 3), "wav_seconds": round(seconds48, 3), "sample_rate_hz": rate48,
              "line_ids": [ln["id"] for ln in request["lines"]], "accepted_request_shape": used, "attempts": attempts,
              "reserved_audio_seconds": actual, "monthly_reserved_after_request": ledger["reserved_audio_seconds"],
              "monthly_hard_limit_seconds": cap, "generated_at_jst": entry["generated_at_jst"], "timings": [],
              "timings_source": "measure_from_wav"}
    text = json.dumps(result, ensure_ascii=False, indent=2) + "\n"
    result_path.write_text(text, encoding="utf-8")
    (output_dir / "narration-result.json").write_text(text, encoding="utf-8")
    (output_dir / "narration.wav").write_bytes(wav_path.read_bytes())
    print(text)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--request", required=True, type=Path)
    p.add_argument("--output-dir", required=True, type=Path)
    p.add_argument("--ledger-root", type=Path, default=Path("logs/gemini-tts-usage"))
    a = p.parse_args()
    generate(a.request, a.output_dir, a.ledger_root)
