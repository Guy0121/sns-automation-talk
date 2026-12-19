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
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
QUEUE, STATE = ROOT / "queue", ROOT / "state"
JST = timezone(timedelta(hours=9))


def release_time(job, meta):
    if "publish_at" not in meta:
        return None
    stamp = meta["publish_at"]
    valid = [f"{job.name[:10]}T{hour}:00:00+09:00" for hour in (12, 17)]
    if meta.get("privacy") != "public" or stamp not in valid:
        sys.exit(f"ERROR: {job.name}: invalid daily slot or privacy")
    return datetime.fromisoformat(stamp)


def upload_status(job, meta, now):
    release = release_time(job, meta)
    status = {"privacyStatus": "public" if meta.get("privacy") == "public" else "private",
              "selfDeclaredMadeForKids": bool(meta.get("madeForKids", False)),
              "containsSyntheticMedia": bool(meta.get("syntheticMedia", False))}
    if release and release > now:
        status.update(privacyStatus="private", publishAt=release.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"))
    return status


def read_status(yt, job, vid):
    status = yt.videos().list(part="status", id=vid).execute()["items"][0]["status"]
    print(f"{job.name}: video ID {vid}, privacy={status['privacyStatus']}, publishAt={status.get('publishAt')}")
    return status


def record_upload(yt, job, meta, vid, recovered=False):
    state = {"status": "uploaded", "video_id": vid}
    if recovered:
        state["recovered"] = True
    save_state(job.name, state)  # Keep the ID even if the status lookup fails.
    status = read_status(yt, job, vid)
    state["privacy"] = status["privacyStatus"]
    save_state(job.name, state)
    release = release_time(job, meta)
    if release:
        actual = status.get("publishAt")
        if state["privacy"] == "private" and actual and datetime.fromisoformat(actual.replace("Z", "+00:00")) == release:
            state.update(status="scheduled", publish_at=meta["publish_at"])
            save_state(job.name, state)
        elif state["privacy"] != "public" or datetime.now(JST) < release:
            sys.exit(f"ERROR: {job.name}: YouTube release time or visibility mismatch. Check Studio, do not re-upload.")
    elif meta.get("privacy") != "public" and state["privacy"] != "private":
        sys.exit("ERROR: video is not private!")
    elif meta.get("privacy") == "public" and state["privacy"] != "public":
        print(f"WARNING: {job.name} is not public. Check Studio.")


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
            record_upload(yt, job, meta, it["snippet"]["resourceId"]["videoId"], recovered=True)
            print(f"{job.name}: already on channel; state recovered. No upload.")
            return
    save_state(job.name, {"status": "started"})
    body = {
        "snippet": {"title": meta["title"], "description": f"{meta.get('description', '')}\n\n{marker}",
                    "tags": meta.get("tags", []), "categoryId": str(meta.get("categoryId", "22")),
                    "defaultLanguage": meta.get("language", "ja")},
        "status": upload_status(job, meta, datetime.now(JST)),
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
    record_upload(yt, job, meta, vid)
    print(f"Studio: https://studio.youtube.com/video/{vid}/edit")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true", help="verify channel and pick items, upload nothing")
    ap.add_argument("--max", type=int, default=1, help="how many queued items to publish in this run (default 1)")
    args = ap.parse_args()

    jobs = []
    checks = []
    slots = {}
    now = datetime.now(JST)
    for d in pending():
        release = release_time(d, json.loads((d / "meta.json").read_text()))
        if release:
            if release in slots:
                sys.exit(f"ERROR: duplicate slot: {slots[release]} and {d.name}")
            slots[release] = d.name
        st = load_state(d.name) or {}
        if st.get("video_id"):
            if args.dry_run and release and release.date() == now.date():
                checks.append((d, st["video_id"]))
            continue
        if st.get("status") == "started":
            sys.exit(f"ERROR: {d.name}: previous insert outcome uncertain. Check Studio, then fix state/{d.name}.json by hand.")
        if release and (release.date() < now.date() or (release.hour == 12 and now >= release.replace(hour=17))):
            print(f"Expired slot: {d.name}, skipping.")
            continue
        jobs.append(d)
    jobs = jobs[:max(args.max, 1)]
    if not jobs and not args.dry_run:
        print("Queue empty: nothing to publish.")
        return
    items = [(d, *validate(d)) for d in jobs]
    for d, meta, _ in items:
        print(f"Next item: {d.name} (title: {meta['title']})")
    if not items:
        print("No pending uploads.")

    from googleapiclient.errors import HttpError
    sys.path.insert(0, str(Path(__file__).parent))
    from saru_common import build_youtube, verify_channel

    try:
        yt = build_youtube()
        cid, ch_title = verify_channel(yt)
        print(f"Channel verified: {ch_title} ({cid})")
        for job, vid in checks:
            read_status(yt, job, vid)
        if args.dry_run or not items:
            print("Dry run: no upload.")
            return
        for d, meta, video in items:
            publish_one(yt, d, meta, video)
    except HttpError as e:
        sys.exit(f"YouTube API error: HTTP {e.resp.status} {e._get_reason()}")


if __name__ == "__main__":
    main()
