#!/usr/bin/env python3
"""Publish the next queued video to 退屈しない猿 as PRIVATE (owner publishes manually).

queue/<id>/video.mp4 + queue/<id>/meta.json   (dirs starting with _ or . are ignored; sorted by name)
state/<id>.json                                (written by this script; committed by the workflow)

Safety: always uploads as private (never public); verifies the channel first; writes a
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


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true", help="verify channel and pick item, upload nothing")
    args = ap.parse_args()

    job = next((d for d in pending() if not (load_state(d.name) or {}).get("video_id")), None)
    if job is None and not args.dry_run:
        print("Queue empty: nothing to publish.")
        return
    if job is not None:
        st = load_state(job.name)
        if st and st.get("status") == "started":
            sys.exit(f"ERROR: {job.name}: previous insert outcome uncertain. Check Studio, then fix state/{job.name}.json by hand.")
        meta, video = validate(job)
        print(f"Next item: {job.name} (title: {meta['title']})")
    else:
        print("Queue empty (dry run: verifying channel only).")

    from googleapiclient.errors import HttpError
    from googleapiclient.http import MediaFileUpload
    sys.path.insert(0, str(Path(__file__).parent))
    from saru_common import build_youtube, verify_channel

    try:
        yt = build_youtube()
        cid, ch_title = verify_channel(yt)
        print(f"Channel verified: {ch_title} ({cid})")
        if args.dry_run or job is None:
            print("Dry run: no upload.")
            return
        marker = f"automation-job: {job.name}"
        # guard against a lost state: look for an existing upload carrying our marker
        uploads = yt.channels().list(part="contentDetails", mine=True).execute()["items"][0]["contentDetails"]["relatedPlaylists"]["uploads"]
        for it in yt.playlistItems().list(part="snippet", playlistId=uploads, maxResults=50).execute().get("items", []):
            if marker in it["snippet"].get("description", ""):
                save_state(job.name, {"status": "uploaded", "video_id": it["snippet"]["resourceId"]["videoId"], "recovered": True})
                print("Already on channel; state recovered. No upload.")
                return
        save_state(job.name, {"status": "started"})
        body = {
            "snippet": {"title": meta["title"], "description": f"{meta.get('description', '')}\n\n{marker}",
                        "tags": meta.get("tags", []), "categoryId": str(meta.get("categoryId", "22")),
                        "defaultLanguage": meta.get("language", "ja")},
            "status": {"privacyStatus": "private", "selfDeclaredMadeForKids": bool(meta.get("madeForKids", False)),
                       "containsSyntheticMedia": bool(meta.get("syntheticMedia", False))},
        }
        req = yt.videos().insert(part="snippet,status", body=body, notifySubscribers=False,
                                 media_body=MediaFileUpload(str(video), mimetype="video/mp4", chunksize=8 * 1024 * 1024, resumable=True))
        resp = None
        while resp is None:
            _, resp = req.next_chunk()
        vid = resp["id"]
        priv = yt.videos().list(part="status", id=vid).execute()["items"][0]["status"]["privacyStatus"]
        save_state(job.name, {"status": "uploaded", "video_id": vid, "privacy": priv})
        print(f"Uploaded {job.name}: video ID {vid}, privacy={priv}")
        print(f"Studio: https://studio.youtube.com/video/{vid}/edit")
        if priv != "private":
            sys.exit("ERROR: video is not private!")
    except HttpError as e:
        sys.exit(f"YouTube API error: HTTP {e.resp.status} {e._get_reason()}")


if __name__ == "__main__":
    main()
