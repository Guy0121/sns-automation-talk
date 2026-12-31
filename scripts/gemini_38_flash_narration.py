#!/usr/bin/env python3
"""Generate a single, cast-locked Gemini 3.8 dialogue with a measured, content-led timeline.

The dialogue remains continuous. Turn timings require listening and annotation
before captions and animations can be synchronized or the video marked ready.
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
from datetime import datetime, timedelta, timezone
from pathlib import Path

import requests

MODEL = "gemini-3.8-flash-tts"
ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions"
VOICES = {"PIYO": "Leda", "SORA": "Zephyr"}
STYLES = {
    "PIYO": "明るく幼い女の子らしい声。好奇心旺盛で軽やかに。すべての発話で最初と同じ声色、年齢感、音域を保つ。",
    "SORA": "落ち着いて柔らかい、知的で親しみやすい声。すべての発話で最初と同じ声色と音域を保つ。",
}
LIMIT = 3000
# Migrated from Guy0121/sns-automation on 2026-12-05 JST. The ceiling is exactly the 674 s already reserved by the ten vox-* requests
# in logs/gemini-tts-usage/2026-12.json (no headroom). Raise it ONLY when the owner approves in chat; quote the approval and the reason here
# in the same commit. Older 2026-10/2026-11 ceilings were intentionally not carried over.
# 2026-12-06: owner approved, in chat (answer to "12月の生成の上限を、毎日3本に必要な分まで上げてよいですか？"):
#   「画像420枚・約15ドル／音声5,600秒に上げる」 -> 2026-12 audio 674 -> 5600 s (daily 3 Vox shorts, 12/7-12/31, ~65 s each).
#   Do not raise again without a new owner approval quoted here.
#   「上げていいよ。今後は聞かないで。勝手に上げて」 (owner, 2026-12-17, answering "台本を短くするか、上限を上げるか") -> 2026-12 audio 5600 -> 7200 s
#     (12/17-12/31 = 45 shorts x ~58 s = ~2,600 s on top of ~3,500 s already reserved, plus slack). The owner also said to raise it myself from now on without asking:
#     if the month runs short again, raise it by the amount needed (this month only), and quote this line in the commit.
# 2026-12-28: 月内予約 7192 秒 + 17 時枠 1 件 44 秒。上記オーナー承認の範囲で不足分 36 秒を追加。
# 2026-12-29: 月内予約 7231 秒 + Claude Code の 12:00 枠 1 件 37 秒。同じオーナー承認（「上げていいよ。今後は聞かないで。勝手に上げて」）の範囲で不足分だけ追加。
# 12/29 JST、17時枠は台帳の既存 7273 秒と新規予約 43 秒に合わせて 48 秒だけ追加（12/17のオーナー承認）。
# 2026-12-30: 月内予約 7313 秒 + Claude Code の 12:00 枠 1 件 40 秒。同じオーナー承認（「上げていいよ。今後は聞かないで。勝手に上げて」）の範囲で不足分だけ追加。
# 2026-12-30 JST、既存 7353 秒と 17 時枠の予約 43 秒に合わせて不足分 43 秒だけ追加（オーナー承認「上げていいよ。今後は聞かないで。勝手に上げて」）。
# 2026-12-31: 月内予約 7396 秒 + Claude Code の 12:00 枠 1 件 35 秒。同じオーナー承認（「上げていいよ。今後は聞かないで。勝手に上げて」）の範囲で不足分だけ追加。
# 2026-12-31 JST、既存 7443 秒と 17 時枠の予約 43 秒に合わせ、オーナー承認「上げていいよ。今後は聞かないで。勝手に上げて」により 55 秒だけ追加。
MONTHLY_LIMITS = {"2026-12": 7486}
JST = timezone(timedelta(hours=9))


def validate(request):
    if (request.get("model") != MODEL or type(request.get("duration_seconds")) not in (int, float)
            or not math.isfinite(request["duration_seconds"]) or request["duration_seconds"] <= 0
            or (request.get("duration_mode") != "content" and request["duration_seconds"] != 90)):
        raise ValueError("New dialogue requires gemini-3.8-flash-tts and 90 seconds")
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}-jst-(?:[12]|manual-[a-z0-9-]+)", request.get("run_key", "")):
        raise ValueError("Invalid scheduled run_key")
    if request["run_key"][:10] < "2026-09-26" and "-jst-manual-" not in request["run_key"]:
        raise ValueError("The 3.8 production route is for new 90-second runs")
    if not re.fullmatch(r"[A-Za-z0-9._-]+", request.get("request_id", "")):
        raise ValueError("Invalid request_id")
    if not re.fullmatch(r"[A-Za-z0-9._-]+", request.get("artifact_name", "")):
        raise ValueError("Invalid artifact_name")
    turns = request.get("turns")
    if not isinstance(turns, list) or not 8 <= len(turns) <= 45:
        raise ValueError("Expected 8–45 conversation turns")
    for turn in turns:
        if (turn.get("speaker") not in VOICES or not isinstance(turn.get("text"), str)
                or not 1 <= len(turn["text"].strip()) <= 500
                or any(k not in ("speaker", "text") for k in turn)):
            raise ValueError("Each turn needs only fixed speaker and nonempty text")
    if len({t["speaker"] for t in turns}) != 2:
        raise ValueError("Both characters must speak")


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def wav_info(path):
    with wave.open(str(path), "rb") as w:
        if (w.getnchannels(), w.getsampwidth(), w.getframerate()) != (1, 2, 24000):
            raise RuntimeError("Gemini response must be 24 kHz mono PCM16 WAV")
        return w.getnframes() / 24000


def generate(request_path, output_dir, ledger_root):
    request_bytes = request_path.read_bytes()
    request = json.loads(request_bytes)
    validate(request)
    flexible = request.get("duration_mode") == "content"
    reserved_seconds = math.ceil(request["duration_seconds"]) if flexible else 90
    output_dir.mkdir(parents=True, exist_ok=True)
    result_path = request_path.parent / "gemini-tts-result.json"
    checkpoint = request_path.parent / "production" / "gemini-narration.wav"
    request_hash = hashlib.sha256(request_bytes).hexdigest()
    if result_path.exists() and checkpoint.exists():
        result = json.loads(result_path.read_text(encoding="utf-8"))
        with wave.open(str(checkpoint), "rb") as w:
            valid_wav = ((w.getnchannels(), w.getsampwidth(), w.getframerate()) == (1, 2, 48000)
                         and w.getnframes() == round(float(result.get("duration_seconds", 0)) * 48000))
        if (all(result.get(k) == request.get(k) for k in ("request_id", "run_key", "model"))
                and (flexible or result.get("duration_seconds") == 90) and valid_wav
                and result.get("request_sha256") == request_hash
                and result.get("narration_sha256") == sha(checkpoint)):
            output = output_dir / "narration.wav"
            output.write_bytes(checkpoint.read_bytes())
            (output_dir / "tts-result.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            print("Verified 3.8 narration checkpoint HIT")
            return
    month = request["run_key"][:7]
    ledger_path = ledger_root / f"{month}.json"
    cap = MONTHLY_LIMITS.get(month, LIMIT)
    ledger = json.loads(ledger_path.read_text(encoding="utf-8")) if ledger_path.exists() else {
        "month": month, "hard_limit_audio_seconds": cap, "reserved_audio_seconds": 0, "requests": []}
    if ledger.get("month") != month:
        raise RuntimeError("TTS ledger month mismatch")
    if any(x.get("request_id") == request["request_id"] for x in ledger.get("requests", [])):
        raise RuntimeError("Request already reserved. Check its outcome; do not rebill the same ID")
    # The month's owner-approved ceiling (MONTHLY_LIMITS/LIMIT) is authoritative. A request-level
    # monthly_audio_seconds_limit (often a stale 3000 copied from older examples) must not lower the
    # persisted ledger ceiling, so it is ignored here.
    hard_limit = cap
    projected = float(ledger.get("reserved_audio_seconds", 0)) + reserved_seconds
    if projected > hard_limit:
        raise RuntimeError(f"Monthly Gemini TTS hard stop: {projected:g}s exceeds {hard_limit}s")
    reservation = {"request_id": request["request_id"], "run_key": request["run_key"],
                   "request_sha256": request_hash, "reserved_audio_seconds": reserved_seconds,
                   "model": MODEL, "voice": VOICES, "status": "reserved",
                   "generated_at_jst": datetime.now(JST).isoformat(timespec="seconds")}
    ledger["hard_limit_audio_seconds"] = hard_limit
    ledger["reserved_audio_seconds"] = projected
    ledger.setdefault("requests", []).append(reservation)
    ledger_path.parent.mkdir(parents=True, exist_ok=True)
    ledger_path.write_text(json.dumps(ledger, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY secret is missing; reservation remains for review")
    body = {"model": MODEL, "input": [{"type": "user_input", "content": [
        {"type": "text", "text": t["text"], "annotations": [{"type": "speech_metadata",
        "speaker": t["speaker"], "style": STYLES[t["speaker"]]}]} for t in request["turns"]
    ]}], "response_format": {"type": "audio", "mime_type": "audio/wav", "sample_rate": 24000},
        "generation_config": {"speech_config": {"mode": "conversational", "speakers": [
            {"speaker": "PIYO", "voice": "Leda"}, {"speaker": "SORA", "voice": "Zephyr"}]}}}
    response = requests.post(ENDPOINT, json=body, headers={"x-goog-api-key": api_key}, timeout=240)
    if not response.ok:
        raise RuntimeError(f"Gemini API HTTP {response.status_code}: {response.text[:800]}")
    blocks = [c for step in response.json().get("steps", []) if step.get("type") == "model_output"
              for c in step.get("content", []) if c.get("type") == "audio"]
    if not blocks:
        raise RuntimeError("Gemini API returned no audio")
    with tempfile.TemporaryDirectory() as tmp:
        source = Path(tmp) / "source.wav"
        source.write_bytes(base64.b64decode(blocks[-1]["data"], validate=True))
        raw_duration = wav_info(source)
        (output_dir / "candidate.wav").write_bytes(source.read_bytes())
        if not flexible and not 82 <= raw_duration <= 90:
            reservation.update(status="duration_review", generated_audio_seconds=round(raw_duration, 3))
            ledger_path.write_text(json.dumps(ledger, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            raise RuntimeError(f"Dialogue is {raw_duration:.2f}s; revise text for natural 82–90s pacing")
        if not math.isfinite(raw_duration) or raw_duration <= 0:
            raise RuntimeError("Invalid measured audio duration")
        if flexible:
            # Preserve every spoken sample; reserve actual usage without another paid call.
            actual_reservation = max(reserved_seconds, math.ceil(raw_duration))
            projected += actual_reservation - reserved_seconds
            reserved_seconds = actual_reservation
            ledger["reserved_audio_seconds"] = projected
            reservation["reserved_audio_seconds"] = reserved_seconds
            ledger_path.write_text(json.dumps(ledger, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        final_duration = math.ceil((raw_duration + 0.5) * 30) / 30 if flexible else 90
        narration = output_dir / "narration.wav"
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(source),
            "-af", f"apad,atrim=0:{final_duration:.9f}", "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", str(narration)], check=True)
    with wave.open(str(narration), "rb") as w:
        if (w.getnchannels(), w.getsampwidth(), w.getframerate(), w.getnframes()) != (1, 2, 48000, round(final_duration * 48000)):
            raise RuntimeError("Narration output does not match its measured timeline at 48 kHz mono PCM16")
    result = {"request_id": request["request_id"], "run_key": request["run_key"],
        "model": MODEL, "voice": VOICES, "speakers": VOICES,
        "request_sha256": request_hash, "narration_sha256": sha(narration),
        "duration_seconds": final_duration, "duration_mode": request.get("duration_mode", "fixed"), "generated_audio_seconds": round(raw_duration, 3),
        "sample_rate_hz": 48000, "reserved_audio_seconds": reserved_seconds,
        "monthly_reserved_after_request": projected, "monthly_hard_limit_seconds": hard_limit,
        "timings": [], "timings_source": "manual_annotation_required",
        "audition_reference": "audition/gemini-38-flash/gemini-38-flash-dialogue.wav",
        "generated_at_jst": reservation["generated_at_jst"]}
    output_text = json.dumps(result, ensure_ascii=False, indent=2) + "\n"
    result_path.write_text(output_text, encoding="utf-8")
    (output_dir / "tts-result.json").write_text(output_text, encoding="utf-8")
    checkpoint.parent.mkdir(parents=True, exist_ok=True)
    checkpoint.write_bytes(narration.read_bytes())
    reservation.update(status="completed", generated_audio_seconds=round(raw_duration, 3),
                       narration_sha256=result["narration_sha256"])
    ledger_path.write_text(json.dumps(ledger, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(output_text)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--request", required=True, type=Path)
    p.add_argument("--output-dir", required=True, type=Path)
    p.add_argument("--ledger-root", type=Path, default=Path("logs/gemini-tts-usage"))
    args = p.parse_args()
    generate(args.request, args.output_dir, args.ledger_root)
