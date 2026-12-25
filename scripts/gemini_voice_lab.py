#!/usr/bin/env python3
"""映像スタイル比較のための声の実験室（GitHub Actions 専用、gemini-voice-lab.yml）。

依頼 promos/studio/styles/voice/req-<名前>.json の mode で動きが変わる：
  list    使える声とモデルの一覧を取る（生成なし＝音声の課金なし） → voice/catalog/voices.json, models.json
  speak   clips: [{id, voice, style, est, lines: [{text, style?}]}] を 1 本ずつ作る → voice/<request_id>/<id>.wav + result.json
          台帳は logs/gemini-tts-usage/YYYY-MM.json（作る前に予約、作った後に実測へ直す）。同じ id は二度と請求しない
  listen  items: [{id, files: [repo 内の音声], prompt}] をモデルに聞かせ、講評や書き起こしを返す → voice/<request_id>/listen.json
          使用量は logs/gemini-listen-usage/YYYY-MM.json。1 か月の音声の上限は LISTEN_LIMIT_SECONDS
"""
import argparse, base64, hashlib, json, math, os, re, subprocess, sys, tempfile, time, wave
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from pathlib import Path
from threading import Lock

sys.path.insert(0, str(Path(__file__).resolve().parent))
import gemini_38_flash_narration as base

ROOT = Path(__file__).resolve().parents[1]
API = "https://generativelanguage.googleapis.com/v1beta"
LISTEN_LIMIT_SECONDS = 20000        # 32 トークン/秒 × 1.5 ドル/100 万 = 約 1 ドル
SPEAK_SECONDS = 25 * 60             # これを過ぎたら新しい clip を送らず、できた分を保存して終わる（job の 40 分より先に）
ID = re.compile(r"[A-Za-z0-9._-]+")


def validate(q):
    if q.get("mode") not in ("list", "speak", "listen") or not ID.fullmatch(str(q.get("request_id", ""))):
        raise ValueError("mode or request_id invalid")
    items = q.get("clips" if q["mode"] == "speak" else "items", [])
    if q["mode"] == "list":
        return
    if not isinstance(items, list) or not 1 <= len(items) <= 90 or len({i.get("id") for i in items}) != len(items):
        raise ValueError("1..90 items with unique ids expected")
    for i in items:
        if not ID.fullmatch(str(i.get("id", ""))):
            raise ValueError("bad id")
        if q["mode"] == "speak":
            if not ID.fullmatch(str(i.get("voice", ""))) or not isinstance(i.get("style", ""), str) or len(i.get("style", "")) > 400:
                raise ValueError(f"{i['id']}: voice/style")
            if type(i.get("est")) not in (int, float) or not 1 <= i["est"] <= 60:
                raise ValueError(f"{i['id']}: est 1..60")
            if not i.get("lines") or any(not str(x.get("text", "")).strip() or len(x["text"]) > 300 for x in i["lines"]):
                raise ValueError(f"{i['id']}: lines")
        else:
            for f in i.get("files", []):
                p = (ROOT / f).resolve()
                if not p.is_relative_to(ROOT / "promos") or p.suffix not in (".wav", ".mp3", ".ogg", ".flac"):
                    raise ValueError(f"file must be audio under promos/: {f}")
            if not i.get("files") or not i.get("prompt"):
                raise ValueError(f"{i['id']}: files/prompt")


def key():
    k = os.environ.get("GEMINI_API_KEY", "").strip()
    if not k:
        raise RuntimeError("GEMINI_API_KEY missing")
    return {"x-goog-api-key": k}


def load(p, d):
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else d


def dump(p, d):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def do_list(q, out):
    import requests
    for name, field in (("voices", "voices"), ("models", "models")):
        rows, token = [], None
        for _ in range(60):
            r = requests.get(f"{API}/{name}", headers=key(), params={"page_size" if name == "voices" else "pageSize": 1000, **({"page_token" if name == "voices" else "pageToken": token} if token else {})}, timeout=60)
            if not r.ok:
                print(name, r.status_code, r.text[:400]); break
            j = r.json(); rows += j.get(field, []); token = j.get("next_page_token") or j.get("nextPageToken")
            if not token:
                break
        if name == "voices":                 # 持ち主が自分で作った声（prompted 等）は公開リポジトリに書かない。日本語の声と、どの言語でも使える定番 30 人だけ残す
            print("all prebuilt", sum(x.get("type") == "prebuilt" for x in rows), "ja-JP", sum(x.get("type") == "prebuilt" and x.get("language_code") == "ja-JP" for x in rows))
            rows = [{k: v for k, v in x.items() if k != "sample_audio"} for x in rows if x.get("type") == "prebuilt" and (x.get("language_code") == "ja-JP" or not re.match(r"[a-z]{2,3}-", str(x.get("id"))))]
        dump(out.parent / "catalog" / f"{name}.json", rows)
        print(name, len(rows))


def do_speak(q, out, ledger_root):
    import requests
    month = datetime.now(base.JST).strftime("%Y-%m")
    lp, cap = ledger_root / f"{month}.json", base.MONTHLY_LIMITS.get(month, base.LIMIT)
    led, lock = load(lp, {"month": month, "hard_limit_audio_seconds": cap, "reserved_audio_seconds": 0, "requests": []}), Lock()
    known = {r["request_id"]: r for r in led["requests"]}
    res = load(out / "result.json", {"request_id": q["request_id"], "clips": {}})
    todo = []
    for c in q["clips"]:
        rid = f"{q['request_id']}--{c['id']}"
        old = known.get(rid)
        if old and old["status"] not in ("rejected_no_audio", "rejected_payment_required"):
            print("skip (already reserved)", rid); continue
        if old:
            led["requests"].remove(old)
        todo.append((c, {"request_id": rid, "run_key": f"voicelab:{q['request_id']}", "request_sha256": hashlib.sha256(json.dumps(c, ensure_ascii=False, sort_keys=True).encode()).hexdigest(),
                         "reserved_audio_seconds": math.ceil(c["est"]), "model": base.MODEL, "voice": {"NARRATOR": c["voice"]}, "status": "reserved", "generated_at_jst": datetime.now(base.JST).isoformat(timespec="seconds")}))
    need = sum(e["reserved_audio_seconds"] for _, e in todo)
    if led["reserved_audio_seconds"] + need > cap:
        raise RuntimeError(f"Monthly Gemini TTS hard stop: {led['reserved_audio_seconds'] + need:g}s exceeds {cap}s")
    led["hard_limit_audio_seconds"] = cap; led["reserved_audio_seconds"] += need; led["requests"] += [e for _, e in todo]; dump(lp, led)
    h, stop, t0 = key(), [], time.monotonic()     # stop: 以後の clip を送らない理由（402＝残高切れ、429＝回数の上限、time＝時間切れ）

    def settle(e, status, secs):
        with lock:
            led["reserved_audio_seconds"] += secs - e["reserved_audio_seconds"]; e.update(status=status, reserved_audio_seconds=secs); dump(lp, led)

    def one(ce):
        c, e = ce
        if not stop and time.monotonic() - t0 > SPEAK_SECONDS:
            stop.append("time")
        if stop:
            return settle(e, "rejected_payment_required" if stop[0] == 402 else "rejected_no_audio", 0)
        content = []
        for x in c["lines"]:
            s = " ".join(v for v in (c.get("style", ""), x.get("style", "")) if v)
            content.append({"type": "text", "text": x["text"], **({"annotations": [{"type": "speech_metadata", "style": s}]} if s else {})})
        body = {"model": base.MODEL, "input": [{"type": "user_input", "content": content}], "response_format": {"type": "audio", "mime_type": "audio/wav", "sample_rate": 24000},
                "generation_config": {"speech_config": [{"voice": c["voice"], "language": "ja-JP"}]}}
        for k in range(6):
            r = requests.post(f"{API}/interactions", json=body, headers=h, timeout=240)
            if r.status_code != 429 or stop or re.search(r"per.?day|daily", r.text, re.I):
                break                        # 1 日の上限なら待っても無駄
            time.sleep(8 * (k + 1))          # 429 は断られただけ（課金なし）なので待って出し直す
        if not r.ok:
            info = {"http": r.status_code, "message": r.text[:300]}
            if r.status_code in (402, 429):
                stop.append(r.status_code)
            settle(e, {402: "rejected_payment_required"}.get(r.status_code, "rejected_no_audio" if r.status_code in (400, 404, 422, 429) else "unknown_outcome"), 0 if r.status_code in (400, 402, 404, 422, 429) else e["reserved_audio_seconds"])
            with lock:
                res["clips"][c["id"]] = {"voice": c["voice"], "error": info}; dump(out / "result.json", res)
            print(c["id"], info, flush=True); return
        bl = [x for s in r.json().get("steps", []) if s.get("type") == "model_output" for x in s.get("content", []) if x.get("type") == "audio"]
        if not bl:
            settle(e, "unknown_outcome", e["reserved_audio_seconds"]); print(c["id"], "no audio"); return
        w = out / f"{c['id']}.wav"; w.write_bytes(base64.b64decode(bl[-1]["data"], validate=True))
        with wave.open(str(w), "rb") as f:
            sec = f.getnframes() / f.getframerate()
        settle(e, "completed", math.ceil(sec)); e.update(generated_audio_seconds=round(sec, 3))
        if q.get("format") in ("flac", "mp3"):       # flac＝本番（劣化なし）、mp3＝オーディション
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(w), *(["-b:a", "64k"] if q["format"] == "mp3" else []), str(w.with_suffix("." + q["format"]))], check=True); w.unlink()
        with lock:
            res["clips"][c["id"]] = {"voice": c["voice"], "style": c.get("style", ""), "seconds": round(sec, 3), "lines": c["lines"]}; dump(out / "result.json", res)
        print(c["id"], round(sec, 2), flush=True)

    out.mkdir(parents=True, exist_ok=True)
    try:
        with ThreadPoolExecutor(4) as ex:
            list(ex.map(one, todo))
    finally:                                 # 残高切れ（402、課金なし）の行は台帳に残さない。同じ依頼をそのまま出し直せる
        led["requests"] = [r for r in led["requests"] if not (r["status"] == "rejected_payment_required" and r["request_id"].startswith(q["request_id"] + "--"))]
        dump(lp, led); dump(out / "result.json", res)


def do_listen(q, out):
    import requests
    month = datetime.now(base.JST).strftime("%Y-%m")
    lp = ROOT / "logs" / "gemini-listen-usage" / f"{month}.json"
    led = load(lp, {"month": month, "limit_seconds": LISTEN_LIMIT_SECONDS, "seconds": 0, "requests": []})
    res, h, lock = load(out / "listen.json", {"request_id": q["request_id"], "items": {}}), key(), Lock()
    model = q.get("model", "gemini-helium")

    def one(i):
        if "text" in res["items"].get(i["id"], {}):
            return
        content, sec = [{"type": "text", "text": i["prompt"]}], 0
        with tempfile.TemporaryDirectory() as tmp:
            for n, f in enumerate(i["files"]):
                m = Path(tmp) / f"{n}.mp3"
                subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(ROOT / f), "-ar", "44100", "-b:a", "128k", str(m)], check=True)
                sec += float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(m)], capture_output=True, text=True, check=True).stdout)
                content += [{"type": "text", "text": f"[audio {n + 1}: {Path(f).stem}]"}, {"type": "audio", "data": base64.b64encode(m.read_bytes()).decode(), "mime_type": "audio/mp3"}]
        with lock:
            if led["seconds"] + sec > LISTEN_LIMIT_SECONDS:
                print("listen limit"); return
            led["seconds"] = round(led["seconds"] + sec, 1); led["requests"].append({"id": f"{q['request_id']}--{i['id']}", "seconds": round(sec, 1), "model": model}); dump(lp, led)
        for k in range(5):
            r = requests.post(f"{API}/interactions", json={"model": model, "input": [{"type": "user_input", "content": content}]}, headers={**h, "Api-Revision": "2026-05-20"}, timeout=300)
            if r.status_code not in (429, 503):
                break
            time.sleep(10 * (k + 1))
        if r.ok:
            j = r.json(); v = {"files": i["files"], "text": "".join(x.get("text", "") for s in j.get("steps", []) if s.get("type") == "model_output" for x in s.get("content", []) if x.get("type") == "text"), "usage": j.get("usage")}
        else:
            v = {"error": {"http": r.status_code, "message": r.text[:400]}}
        with lock:
            res["items"][i["id"]] = v; dump(out / "listen.json", res)
        print(i["id"], v.get("error") or len(v["text"]))

    with ThreadPoolExecutor(4) as ex:
        list(ex.map(one, q["items"]))


def main():
    p = argparse.ArgumentParser(); p.add_argument("--request", required=True, type=Path); p.add_argument("--ledger-root", type=Path, default=ROOT / "logs/gemini-tts-usage"); p.add_argument("--check", action="store_true", help="形だけ確かめる（通信なし）")
    a = p.parse_args(); q = json.loads(a.request.read_text(encoding="utf-8")); validate(q)
    if a.check:
        n = q.get("clips", []); print("ok", q["mode"], len(n) or len(q.get("items", [])), "est", sum(c["est"] for c in n)); return
    out = a.request.resolve().parent / q["request_id"]
    {"list": lambda: do_list(q, out), "speak": lambda: do_speak(q, out, a.ledger_root), "listen": lambda: do_listen(q, out)}[q["mode"]]()


if __name__ == "__main__":
    main()
