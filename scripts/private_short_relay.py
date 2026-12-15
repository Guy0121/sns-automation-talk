#!/usr/bin/env python3
"""Relay a YouTube resumable upload without staging media on GitHub."""
import json
import os
import re
import sys
import tarfile
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src" / "youtube_saru"))
HOSTS = {"www.googleapis.com", "upload.youtube.com", "youtube.googleapis.com"}
ID_PATTERN = r"[A-Za-z0-9_-]{11}"


def spec(directory):
    value = json.loads((directory / "dispatch.json").read_text())
    if not re.fullmatch(r"[a-z0-9-]{8,64}", value["job_id"]):
        raise ValueError("Invalid job ID")
    if value["meta"].get("privacy") not in ("private", "public"):
        raise ValueError("Upload privacy must be explicitly set to private or public")
    return value


def metadata(value):
    meta = value["meta"]
    title = meta.get("title", "").strip()
    description = meta.get("description", "")
    if not 0 < len(title) <= 100 or len(description) > 4750:
        raise ValueError("Invalid title or description")
    return {
        "snippet": {
            "title": title, "description": f"{description}\n\nautomation-job: {value['job_id']}",
            "tags": meta.get("tags", []), "categoryId": str(meta.get("categoryId", "27")),
            "defaultLanguage": "ja"
        },
        "status": {
            "privacyStatus": meta["privacy"],
            "selfDeclaredMadeForKids": bool(meta.get("madeForKids", False)),
            "containsSyntheticMedia": bool(meta.get("syntheticMedia", False)),
        }
    }


def safe_url(url):
    parts = urllib.parse.urlsplit(url)
    if parts.scheme != "https" or parts.netloc not in HOSTS or not urllib.parse.parse_qs(parts.query).get("upload_id"):
        raise ValueError("The upload session did not resolve to an expected YouTube API destination")
    return url


def auth():
    from saru_common import build_youtube, verify_channel
    yt = build_youtube()
    channel_id, name = verify_channel(yt)
    print(f"Channel verified: {name}")
    return yt, channel_id


def stage(directory):
    from gemini_38_promo_narration import validate
    value = spec(directory)
    metadata(value)
    validate(value["request"])
    (directory / "request.json").write_text(json.dumps(value["request"], ensure_ascii=False))
    (directory / "review.pem").write_text(value["certificate"])
    print("Narration request validated")


def prepare(directory):
    value = spec(directory)
    yt, _ = auth()
    marker = f"automation-job: {value['job_id']}"
    uploads = yt.channels().list(part="contentDetails", mine=True).execute()["items"][0]["contentDetails"]["relatedPlaylists"]["uploads"]
    entries = yt.playlistItems().list(part="snippet", playlistId=uploads, maxResults=50).execute().get("items", [])
    if any(marker in entry["snippet"].get("description", "").splitlines() for entry in entries):
        raise RuntimeError("This job marker is already on the channel")
    endpoint = "https://www.googleapis.com/upload/youtube/v3/videos?part=snippet%2Cstatus&uploadType=resumable&notifySubscribers=false"
    response, _ = yt._http.request(
        endpoint, method="POST", body=json.dumps(metadata(value)),
        headers={"Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Type": "video/mp4"}
    )
    if response.status not in (200, 201) or "location" not in response:
        raise RuntimeError(f"Could not open the YouTube upload session (HTTP {response.status})")
    (directory / "session.json").write_text(json.dumps({"url": safe_url(response["location"])}))
    print(f"Upload session ready with requested privacy: {value['meta']['privacy']}")


def package(directory):
    wave = directory / "narration" / "narration.wav"
    with tarfile.open(directory / "relay.tar", "w") as archive:
        if wave.exists():
            archive.add(wave, arcname="narration.wav")
        if (directory / "session.json").exists():
            archive.add(directory / "session.json", arcname="session.json")


def verify(directory):
    value = spec(directory)
    video_id = value["video_id"]
    if not re.fullmatch(ID_PATTERN, video_id):
        raise ValueError("Invalid YouTube video ID")
    yt, channel_id = auth()
    item, = yt.videos().list(part="status,snippet", id=video_id).execute()["items"]
    marker = f"automation-job: {value['job_id']}"
    if item["snippet"]["channelId"] != channel_id:
        raise RuntimeError("Unexpected channel for this video")
    if marker not in item["snippet"]["description"].splitlines():
        raise RuntimeError("Video does not belong to this request")
    privacy = item["status"]["privacyStatus"]
    expected_privacy = value["meta"]["privacy"]
    if privacy != expected_privacy:
        raise RuntimeError(f"YouTube reported {privacy} visibility, expected {expected_privacy}")
    data = {"status": "uploaded", "video_id": video_id, "privacy": privacy, "workflow_run_id": os.environ["GITHUB_RUN_ID"]}
    (ROOT / "state" / f"{value['job_id']}.json").write_text(json.dumps(data, indent=2) + "\n")
    print(f"YouTube privacy verified: {privacy}. Studio: https://studio.youtube.com/video/{video_id}/edit")


if __name__ == "__main__":
    mode, path = sys.argv[1:]
    {"stage": stage, "prepare": prepare, "package": package, "verify": verify}[mode](Path(path))
