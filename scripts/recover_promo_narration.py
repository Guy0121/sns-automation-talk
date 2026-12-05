#!/usr/bin/env python3
"""Restore a paid promo narration from its Actions artifact without another API call.

Used when a promo narration run generated audio but could not persist it (e.g. the
ledger push conflicted). The artifact must belong to exactly this request (same
request_id and request bytes) and its WAV must match the recorded hash. The
artifact ledger's completed entry is merged once into the current monthly ledger.
"""
import argparse
import hashlib
import json
from pathlib import Path


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def find_one(root, pattern):
    hits = sorted(Path(root).rglob(pattern))
    if len(hits) != 1:
        raise RuntimeError(f"expected one {pattern} in the artifact, found {len(hits)}")
    return hits[0]


def recover(request_path, artifact_dir, ledger_root, run_id):
    request_path = Path(request_path)
    request = json.loads(request_path.read_text(encoding="utf-8"))
    result = json.loads(find_one(artifact_dir, "narration-result.json").read_text(encoding="utf-8"))
    wav = find_one(artifact_dir, "narration.wav")
    if result.get("request_id") != request["request_id"] or result.get("request_sha256") != sha(request_path):
        raise RuntimeError("artifact does not belong to this request")
    if sha(wav) != result.get("narration_sha256"):
        raise RuntimeError("artifact WAV does not match its recorded hash")
    month = result["generated_at_jst"][:7]
    art_ledger = json.loads(find_one(artifact_dir, f"{month}.json").read_text(encoding="utf-8"))
    entry = next((x for x in art_ledger["requests"] if x.get("request_id") == request["request_id"]), None)
    if not entry or entry.get("status") != "completed" or entry.get("narration_sha256") != result["narration_sha256"]:
        raise RuntimeError("artifact ledger has no matching completed entry")

    ledger_path = Path(ledger_root) / f"{month}.json"
    ledger = json.loads(ledger_path.read_text(encoding="utf-8"))
    prior = next((x for x in ledger["requests"] if x.get("request_id") == request["request_id"]), None)
    if prior and prior.get("status") == "completed":
        if prior.get("narration_sha256") != result["narration_sha256"]:
            raise RuntimeError("ledger already holds a different completed result for this request")
    else:
        if prior:  # a stale reservation for the same request: replace it, keep the total consistent
            ledger["reserved_audio_seconds"] -= float(prior.get("reserved_audio_seconds", 0))
            ledger["requests"].remove(prior)
        ledger["requests"].append({**entry, "recovered_from_run_id": str(run_id)})
        ledger["reserved_audio_seconds"] = float(ledger.get("reserved_audio_seconds", 0)) + float(entry["reserved_audio_seconds"])
        ledger_path.write_text(json.dumps(ledger, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if ledger["reserved_audio_seconds"] > ledger["hard_limit_audio_seconds"]:
        print(f"WARNING: recorded paid audio exceeds the monthly ceiling ({ledger['reserved_audio_seconds']:g}s)")

    out = request_path.parent / "narration"
    out.mkdir(parents=True, exist_ok=True)
    (out / "narration.wav").write_bytes(wav.read_bytes())
    result.update(monthly_reserved_after_request=ledger["reserved_audio_seconds"], recovered_from_run_id=str(run_id))
    (out / "narration-result.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"recovered {request['request_id']} ({result['generated_audio_seconds']}s) from run {run_id}; "
          f"ledger {ledger['reserved_audio_seconds']:g}/{ledger['hard_limit_audio_seconds']}s")


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--request", required=True)
    p.add_argument("--artifact-dir", required=True)
    p.add_argument("--run-id", required=True)
    p.add_argument("--ledger-root", default="logs/gemini-tts-usage")
    a = p.parse_args()
    recover(a.request, a.artifact_dir, a.ledger_root, a.run_id)
