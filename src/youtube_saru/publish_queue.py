#!/usr/bin/env python3
"""Publish queued videos to 退屈しない猿 (private unless meta.json says "privacy": "public").

queue/<id>/video.mp4 + queue/<id>/meta.json   (dirs starting with _ or . are ignored; sorted by name)
state/<id>.json                                (written by this script; committed by the workflow)

Safety: private by default; public only when meta.json says "privacy": "public" (owner approved 2026-12-06 for the daily shorts); verifies the channel first; writes a
'started' state before inserting, and refuses to retry an item whose outcome is uncertain.
"""
import argparse
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
QUEUE, STATE = ROOT / "queue", ROOT / "state"


def pending():
    for d in sorted(QUEUE.iterdir() if QUEUE.exists() else []):
        if d.is_dir() and not d.name.startswith(("_", ".")) and (d / "meta.json").exists():
            yield d


def load_state(job):
    p = STATE / f"{job}.json"
    return json.loads(p.read_text()) if p.exists() else None


def save_state(job, data):
    STATE.mkdir(exist_ok=True)
    (STATE / f"{job}.json").write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")


def validate(d):
    meta = json.loads((d / "meta.json").read_text())
    video = d / "video.mp4"
    if not video.is_file():
        sys.exit(f"ERROR: {d.name}: video.mp4 missing")
    title = (meta.get("title") or "").strip()
    if not title or len(title) > 100:
        sys.exit(f"ERROR: {d.name}: title required, max 100 chars")
    if len(meta.get("description", "")) > 4900:
        sys.exit(f"ERROR: {d.name}: description too long")
    return meta, video


def publish_one(yt, job, meta, video):
    from googleapiclient.http import MediaFileUpload
    marker = f"automation-job: {job.name}"
    # guard against a lost state: look for an existing upload carrying our marker
    uploads = yt.channels().list(part="contentDetails", mine=True).execute()["items"][0]["contentDetails"]["relatedPlaylists"]["uploads"]
    for it in yt.playlistItems().list(part="snippet", playlistId=uploads, maxResults=50).execute().get("items", []):
        if marker in it["snippet"].get("description", ""):
            save_state(job.name, {"status": "uploaded", "video_id": it["snippet"]["resourceId"]["videoId"], "recovered": True})
            print(f"{job.name}: already on channel; state recovered. No upload.")
            return
    save_state(job.name, {"status": "started"})
    body = {
        "snippet": {"title": meta["title"], "description": f"{meta.get('description', '')}\n\n{marker}",
                    "tags": meta.get("tags", []), "categoryId": str(meta.get("categoryId", "22")),
                    "defaultLanguage": meta.get("language", "ja")},
        "status": {"privacyStatus": meta.get("privacy", "private") if meta.get("privacy") in ("private", "public") else "private", "selfDeclaredMadeForKids": bool(meta.get("madeForKids", False)),
                   "containsSyntheticMedia": bool(meta.get("syntheticMedia", False))},
    }
    req = yt.videos().insert(part="snippet,status", body=body, notifySubscribers=False,
                             media_body=MediaFileUpload(str(video), mimetype="video/mp4", chunksize=8 * 1024 * 1024, resumable=True))
    resp = None
    try:
        while resp is None:
            _, resp = req.next_chunk()
    except Exception as e:
        # A 4xx rejection (e.g. daily quota exceeded) means no video was created: clear the 'started' marker so a later run can retry.
        if getattr(getattr(e, "resp", None), "status", 0) in (400, 401, 403):
            (STATE / f"{job.name}.json").unlink(missing_ok=True)
        raise
    vid = resp["id"]
    priv = yt.videos().list(part="status", id=vid).execute()["items"][0]["status"]["privacyStatus"]
    save_state(job.name, {"status": "uploaded", "video_id": vid, "privacy": priv})
    print(f"Uploaded {job.name}: video ID {vid}, privacy={priv}")
    print(f"Studio: https://studio.youtube.com/video/{vid}/edit")
    want = meta.get("privacy", "private")
    if want == "private" and priv != "private":
        sys.exit("ERROR: video is not private!")
    if want == "public" and priv != "public":
        print(f"WARNING: {job.name} was requested public but YouTube set it to {priv} (an unaudited API project can be locked to private; the owner can change it in Studio).")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true", help="verify channel and pick items, upload nothing")
    ap.add_argument("--max", type=int, default=1, help="how many queued items to publish in this run (default 1)")
    args = ap.parse_args()

    jobs = []
    for d in pending():
        st = load_state(d.name) or {}
        if st.get("video_id"):
            continue
        if st.get("status") == "started":
            sys.exit(f"ERROR: {d.name}: previous insert outcome uncertain. Check Studio, then fix state/{d.name}.json by hand.")
        jobs.append(d)
    jobs = jobs[:max(args.max, 1)]
    if not jobs and not args.dry_run:
        print("Queue empty: nothing to publish.")
        return
    items = [(d, *validate(d)) for d in jobs]
    for d, meta, _ in items:
        print(f"Next item: {d.name} (title: {meta['title']})")
    if not items:
        print("Queue empty (dry run: verifying channel only).")

    from googleapiclient.errors import HttpError
    sys.path.insert(0, str(Path(__file__).parent))
    from saru_common import build_youtube, verify_channel

    try:
        yt = build_youtube()
        cid, ch_title = verify_channel(yt)
        print(f"Channel verified: {ch_title} ({cid})")
        if args.dry_run or not items:
            print("Dry run: no upload.")
            return
        for d, meta, video in items:
            publish_one(yt, d, meta, video)
    except HttpError as e:
        sys.exit(f"YouTube API error: HTTP {e.resp.status} {e._get_reason()}")


if __name__ == "__main__":
    main()
