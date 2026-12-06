#!/usr/bin/env python3
"""Gemini image generation (Nano Banana) for video parts: one paid call per image, ledger-guarded.

Request (promos/<name>/image-request*.json):
  {"project": "...", "request_id": "...", "artifact_name": "...",
   "model": "gemini-nano-banana-2.1", "aspect_ratio": "9:16", "image_size": "1K", "mime_type": "image/jpeg",
   "style": "<shared direction prepended to every prompt>",
   "images": [{"id": "paper-doc", "prompt": "...", "cutout": true, "references": ["promos/<name>/asset/ref.png"],
               "aspect_ratio": "1:1", "image_size": "2K"}]}      # per-image aspect_ratio / image_size override the request

Outputs, next to the request (generated-images/):
  <id>.jpg                the generated image (exact bytes returned by the API, no re-encode)
  <id>.cutout.png         only when "cutout": true. Gemini documents no transparent output, so the prompt asks for a flat
                          key-colour background and scripts/cutout_chroma.py removes it. Review every cutout by eye.
  image-result.json       per-image sha256, size, prompt hash, attempt, estimated cost, synthetic-media flag
The shared monthly ledger (logs/gemini-image-usage/YYYY-MM.json) is reserved BEFORE every paid call and reconciled after it.
API shape verified against https://ai.google.dev/gemini-api/docs/image-generation on 2026-12-02 (Interactions API, same
endpoint family as the TTS scripts). All outputs carry a SynthID watermark and must be labelled as AI-generated.
No fallback to other models. Never retry an unknown paid outcome.
"""

import argparse
import base64
import hashlib
import json
import os
import re
import struct
from datetime import datetime, timedelta, timezone
from pathlib import Path

import requests

ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions"
API_REVISION = "2026-05-20"
JST = timezone(timedelta(hours=9))
# Standard-tier estimates from https://ai.google.dev/gemini-api/docs/pricing (USD per output image, 2026-12-02).
# Only listed combinations may be requested; anything else is rejected before spending.
PRICE_USD = {
    "gemini-nano-banana-2.1": {"1K": 0.0336, "2K": 0.0504, "4K": 0.113},
    "gemini-3.1-flash-lite-image": {"1K": 0.0336},
}
ASPECTS = {"1:1", "1:4", "1:8", "2:3", "3:2", "3:4", "4:1", "4:3", "4:5", "5:4", "8:1", "9:16", "16:9", "21:9"}
# Live API 2026-12-02: response_format.mime_type accepts only image/jpeg (image/png -> HTTP 400 "Supported values: 'image/jpeg'").
MIME = {"image/jpeg": ".jpg"}
REF_MIME = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp"}
# PROVISIONAL ceilings chosen by the implementer, not by the owner: change here (and note why) once the owner decides.
LIMIT_IMAGES = 40
LIMIT_USD = 3.0
# 2026-12-06: owner approved, in chat (answer to "12月の生成の上限を、毎日3本に必要な分まで上げてよいですか？"):
#   「画像420枚・約15ドル／音声5,600秒に上げる」 -> 2026-12 images 40 -> 420, USD 3.0 -> 15.0 (daily 3 Vox shorts, 12/7-12/31, ~5 images each).
#   Do not raise again without a new owner approval quoted here.
MONTHLY_LIMITS = {"2026-12": (420, 15.0)}  # YYYY-MM -> (images, usd) owner-approved overrides
MAX_IMAGES_PER_REQUEST = 8
MAX_ATTEMPTS_PER_IMAGE = 3
MAX_PROMPT_CHARS = 2000
MAX_REF_BYTES = 7_000_000
ID_RE = re.compile(r"^[a-z0-9][a-z0-9-]{0,40}$")
HEX_RE = re.compile(r"^#[0-9A-Fa-f]{6}$")
KEY_SUFFIX = (" Place the subject alone on a perfectly flat, uniform, {name} ({key}) background: no shadows, no gradient, "
              "no floor, no reflections, none of that colour anywhere on the subject, and keep the whole subject inside the frame with a margin.")
RETRIABLE = {"rejected_no_image", "no_image_returned"}
BLOCKING = {"reserved", "unknown_outcome"}


def sha(data):
    return hashlib.sha256(data).hexdigest()


def validate(request, repo_root=None):
    root = Path(repo_root or Path(__file__).resolve().parents[1]).resolve()
    allowed = {"project", "request_id", "artifact_name", "model", "aspect_ratio", "image_size", "mime_type", "style", "images"}
    extra = set(request) - allowed
    if extra:
        raise ValueError(f"unknown request keys: {sorted(extra)}")
    for key in ("project", "request_id", "artifact_name", "style"):
        if not isinstance(request.get(key), str) or not request[key].strip():
            raise ValueError(f"{key} is required")
    model = request.get("model")
    if model not in PRICE_USD:
        raise ValueError(f"model must be one of {sorted(PRICE_USD)}")
    if request.get("aspect_ratio") not in ASPECTS:
        raise ValueError(f"aspect_ratio must be one of {sorted(ASPECTS)}")
    if request.get("image_size") not in PRICE_USD[model]:
        raise ValueError(f"image_size for {model} must be one of {sorted(PRICE_USD[model])} (uppercase K)")
    if request.get("mime_type", "image/jpeg") not in MIME:
        raise ValueError(f"mime_type must be one of {sorted(MIME)}")
    images = request.get("images")
    if not isinstance(images, list) or not 1 <= len(images) <= MAX_IMAGES_PER_REQUEST:
        raise ValueError(f"images must hold 1..{MAX_IMAGES_PER_REQUEST} items")
    seen = set()
    for image in images:
        extra = set(image) - {"id", "prompt", "cutout", "key", "references", "aspect_ratio", "image_size"}
        if extra:
            raise ValueError(f"unknown image keys: {sorted(extra)}")
        if not ID_RE.match(str(image.get("id", ""))) or image["id"] in seen:
            raise ValueError(f"image id must be unique lowercase [a-z0-9-]: {image.get('id')!r}")
        seen.add(image["id"])
        if image.get("aspect_ratio") is not None and image["aspect_ratio"] not in ASPECTS:
            raise ValueError(f"{image['id']}: aspect_ratio must be one of {sorted(ASPECTS)}")
        if image.get("image_size") is not None and image["image_size"] not in PRICE_USD[model]:
            raise ValueError(f"{image['id']}: image_size for {model} must be one of {sorted(PRICE_USD[model])}")
        prompt = image.get("prompt")
        if not isinstance(prompt, str) or not prompt.strip() or len(prompt) > MAX_PROMPT_CHARS:
            raise ValueError(f"{image['id']}: prompt must be 1..{MAX_PROMPT_CHARS} characters")
        if image.get("key") is not None and not HEX_RE.match(image["key"]):
            raise ValueError(f"{image['id']}: key must be #RRGGBB")
        refs = image.get("references", [])
        if not isinstance(refs, list) or len(refs) > 4:
            raise ValueError(f"{image['id']}: at most 4 references")
        for ref in refs:
            path = (root / ref).resolve()
            if root not in path.parents or not path.is_file() or path.suffix.lower() not in REF_MIME:
                raise ValueError(f"{image['id']}: reference must be an existing png/jpg/webp inside the repository: {ref}")
            if path.stat().st_size > MAX_REF_BYTES:
                raise ValueError(f"{image['id']}: reference too large: {ref}")


def prompt_for(request, image):
    text = request["style"].strip() + "\n\n" + image["prompt"].strip()
    if image.get("cutout"):
        key = (image.get("key") or "#00FF00").upper()
        text += KEY_SUFFIX.format(key=key, name="pure green" if key == "#00FF00" else "pure solid key-colour")
    return text


def body_for(request, image, root):
    content = [{"type": "text", "text": prompt_for(request, image)}]
    for ref in image.get("references", []):
        path = Path(root) / ref
        content.append({"type": "image", "mime_type": REF_MIME[path.suffix.lower()],
                        "data": base64.b64encode(path.read_bytes()).decode("ascii")})
    return {"model": request["model"], "input": content,
            "response_format": {"type": "image", "mime_type": request.get("mime_type", "image/jpeg"),
                                "aspect_ratio": image.get("aspect_ratio") or request["aspect_ratio"],
                                "image_size": image.get("image_size") or request["image_size"]}}


def extract_image(payload):
    """Last generated image block of the response, like the SDK's interaction.output_image. Returns (bytes, mime) or None."""
    found = None
    for step in payload.get("steps", []) or []:
        if step.get("type") != "model_output":
            continue
        for block in step.get("content", []) or []:
            if block.get("type") == "image" and block.get("data"):
                found = (base64.b64decode(block["data"]), block.get("mime_type", "image/jpeg"))
    return found


def image_size_of(data):
    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return struct.unpack(">II", data[16:24])
    if data[:2] == b"\xff\xd8":
        i = 2
        while i + 9 < len(data):
            if data[i] != 0xFF:
                i += 1
                continue
            marker = data[i + 1]
            if 0xC0 <= marker <= 0xCF and marker not in (0xC4, 0xC8, 0xCC):
                h, w = struct.unpack(">HH", data[i + 5:i + 9])
                return w, h
            i += 2 + struct.unpack(">H", data[i + 2:i + 4])[0]
    return None, None


def safe_excerpt(payload):
    """Response summary for the attempt log without any base64 image data."""
    texts = [b.get("text", "")[:300] for s in payload.get("steps", []) or [] if s.get("type") == "model_output"
             for b in s.get("content", []) or [] if b.get("type") == "text"]
    return {"top_level_keys": sorted(payload), "status": payload.get("status"), "text": texts[:2]}


def load_ledger(ledger_root, month):
    path = Path(ledger_root) / f"{month}.json"
    images, usd = MONTHLY_LIMITS.get(month, (LIMIT_IMAGES, LIMIT_USD))
    ledger = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {
        "month": month, "reserved_images": 0, "reserved_usd": 0.0, "requests": []}
    ledger["hard_limit_images"], ledger["hard_limit_usd"] = images, usd
    return path, ledger


def save_ledger(path, ledger):
    path.parent.mkdir(parents=True, exist_ok=True)
    ledger["reserved_usd"] = round(ledger["reserved_usd"], 4)
    path.write_text(json.dumps(ledger, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def reserve(ledger, request, image, prompt_hash, cost):
    size, aspect = image.get("image_size") or request["image_size"], image.get("aspect_ratio") or request["aspect_ratio"]
    key = f"{request['request_id']}/{image['id']}"
    prior = [e for e in ledger["requests"] if e["key"] == key]
    if any(e["status"] in BLOCKING for e in prior):
        raise RuntimeError(f"{key}: an earlier attempt is {prior[-1]['status']} (paid outcome unknown); check it, do not rebill")
    if any(e["status"] == "generated" for e in prior):
        raise RuntimeError(f"{key}: already generated; reuse the checkpoint")
    if len(prior) >= MAX_ATTEMPTS_PER_IMAGE:
        raise RuntimeError(f"{key}: {MAX_ATTEMPTS_PER_IMAGE} attempts used; change the prompt and request_id")
    if ledger["reserved_images"] + 1 > ledger["hard_limit_images"]:
        raise RuntimeError(f"Monthly Gemini image hard stop: {ledger['reserved_images'] + 1} images exceeds {ledger['hard_limit_images']}")
    if ledger["reserved_usd"] + cost > ledger["hard_limit_usd"] + 1e-9:
        raise RuntimeError(f"Monthly Gemini image hard stop: ${ledger['reserved_usd'] + cost:.3f} exceeds ${ledger['hard_limit_usd']:.2f}")
    entry = {"key": key, "request_id": request["request_id"], "image_id": image["id"], "attempt": len(prior) + 1,
             "run_key": f"promo:{request['project']}", "prompt_sha256": prompt_hash, "model": request["model"],
             "image_size": size, "aspect_ratio": aspect, "estimated_usd": cost,
             "status": "reserved", "generated_at_jst": datetime.now(JST).isoformat(timespec="seconds")}
    ledger["reserved_images"] += 1
    ledger["reserved_usd"] += cost
    ledger["requests"].append(entry)
    return entry


def refund(ledger, entry):
    ledger["reserved_images"] -= 1
    ledger["reserved_usd"] -= entry["estimated_usd"]
    entry["refunded"] = True


def generate(request_path, output_dir, ledger_root, root=None, post=requests.post):
    root = Path(root or Path(__file__).resolve().parents[1]).resolve()
    request_path = Path(request_path)
    request = json.loads(request_path.read_bytes())
    validate(request, root)
    out_dir = request_path.parent / "generated-images"
    out_dir.mkdir(parents=True, exist_ok=True)
    Path(output_dir).mkdir(parents=True, exist_ok=True)
    result_path = out_dir / "image-result.json"
    result = json.loads(result_path.read_text(encoding="utf-8")) if result_path.exists() else {"images": {}}
    result.update({"request_id": request["request_id"], "project": request["project"], "model": request["model"],
                   "synthetic_media": True, "synthid_watermark": True})
    month = datetime.now(JST).strftime("%Y-%m")
    ledger_path, ledger = load_ledger(ledger_root, month)
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    attempts, failures = [], []

    for image in request["images"]:
        body = body_for(request, image, root)
        cost = PRICE_USD[request["model"]][body["response_format"]["image_size"]]
        refs = [sha((root / r).read_bytes()) for r in image.get("references", [])]
        prompt_hash = sha(json.dumps([body["model"], prompt_for(request, image), body["response_format"], refs],
                                     ensure_ascii=False).encode("utf-8"))
        have = result["images"].get(image["id"])
        target = out_dir / have["file"] if have else None
        if have and have.get("prompt_sha256") == prompt_hash and target.exists() and sha(target.read_bytes()) == have["sha256"]:
            print(f"{image['id']}: checkpoint HIT (no API call)")
            (Path(output_dir) / have["file"]).write_bytes(target.read_bytes())
            continue
        if not api_key:
            raise RuntimeError("GEMINI_API_KEY secret is missing; nothing was reserved or generated")
        entry = reserve(ledger, request, image, prompt_hash, cost)
        save_ledger(ledger_path, ledger)
        try:
            r = post(ENDPOINT, json=body, timeout=300,
                     headers={"x-goog-api-key": api_key, "Content-Type": "application/json", "Api-Revision": API_REVISION})
        except requests.RequestException as exc:
            entry["status"] = "unknown_outcome"
            entry["error"] = type(exc).__name__
            save_ledger(ledger_path, ledger)
            raise RuntimeError(f"{image['id']}: request failed ({type(exc).__name__}); outcome unknown, not retrying") from exc
        attempt = {"image_id": image["id"], "attempt": entry["attempt"], "http_status": r.status_code}
        if r.status_code in (400, 422):
            entry["status"] = "rejected_no_image"
            refund(ledger, entry)
            attempt["message"] = r.text[:400]
            failures.append(image["id"])
        elif r.status_code == 402:   # payment_required: the API refused the call (prepaid credit depleted); nothing was billed
            entry["status"] = "rejected_payment_required"
            refund(ledger, entry)
            save_ledger(ledger_path, ledger)
            attempts.append({**attempt, "message": r.text[:400]})
            (Path(output_dir) / "attempts.json").write_text(json.dumps(attempts, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            raise RuntimeError(f"Gemini API HTTP 402 (refused, not billed; top up the prepaid credit, then push the request again): {r.text[:400]}")
        elif not r.ok:
            entry["status"] = "unknown_outcome"
            save_ledger(ledger_path, ledger)
            attempts.append({**attempt, "message": r.text[:400]})
            (Path(output_dir) / "attempts.json").write_text(json.dumps(attempts, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            raise RuntimeError(f"Gemini API HTTP {r.status_code} (outcome unknown, not retrying): {r.text[:400]}")
        else:
            payload = r.json()
            got = extract_image(payload)
            if got is None:
                entry["status"] = "no_image_returned"
                attempt["response"] = safe_excerpt(payload)
                failures.append(image["id"])
            else:
                data, mime = got
                name = image["id"] + {"image/png": ".png"}.get(mime, ".jpg")
                (out_dir / name).write_bytes(data)
                (Path(output_dir) / name).write_bytes(data)
                width, height = image_size_of(data)
                record = {"file": name, "sha256": sha(data), "bytes": len(data), "mime_type": mime, "width": width,
                          "height": height, "prompt_sha256": prompt_hash, "attempt": entry["attempt"],
                          "estimated_usd": cost, "generated_at_jst": datetime.now(JST).isoformat(timespec="seconds")}
                if image.get("cutout"):
                    import cutout_chroma
                    cut = cutout_chroma.cutout(data, key=cutout_chroma.parse_hex(image["key"]) if image.get("key") else None)
                    cname = image["id"] + ".cutout.png"
                    (out_dir / cname).write_bytes(cut)
                    (Path(output_dir) / cname).write_bytes(cut)
                    record["cutout_file"], record["cutout_sha256"] = cname, sha(cut)
                result["images"][image["id"]] = record
                entry["status"], entry["output_sha256"] = "generated", record["sha256"]
        attempts.append(attempt)
        save_ledger(ledger_path, ledger)
        result_path.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    (Path(output_dir) / "attempts.json").write_text(json.dumps(attempts, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    result_path.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if failures:
        raise RuntimeError(f"No image for: {', '.join(failures)} (see attempts.json); successful images were kept")
    print(f"Generated/verified {len(request['images'])} image(s); ledger {ledger['reserved_images']}/{ledger['hard_limit_images']} images, "
          f"${ledger['reserved_usd']:.3f}/${ledger['hard_limit_usd']:.2f}")


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("--request", required=True)
    parser.add_argument("--output-dir", required=True)
    parser.add_argument("--ledger-root", default="logs/gemini-image-usage")
    args = parser.parse_args()
    generate(Path(args.request), Path(args.output_dir), Path(args.ledger_root))


if __name__ == "__main__":
    main()
