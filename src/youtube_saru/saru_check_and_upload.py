#!/usr/bin/env python3
"""Verify the 退屈しない猿 connection; optionally upload a PRIVATE test video.

  python saru_check_and_upload.py verify
  python saru_check_and_upload.py upload --video test.mp4
"""
import argparse
import os
import sys

from googleapiclient.errors import HttpError
from googleapiclient.http import MediaFileUpload

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from saru_common import build_youtube, verify_channel  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("mode", choices=["verify", "upload"])
    ap.add_argument("--video")
    args = ap.parse_args()
    try:
        yt = build_youtube()
        print("OAuth refresh: OK")
        cid, title = verify_channel(yt)
        print(f"Channel ID: {cid}")
        print(f"Channel title: {title}")
        print("Channel verification: OK (退屈しない猿)")
        if args.mode == "verify":
            return
        if not args.video or not os.path.isfile(args.video):
            sys.exit("ERROR: --video file is required for upload")
        body = {
            "snippet": {"title": "[TEST] API連携テスト（非公開）",
                        "description": "自動投稿のAPI連携テスト用動画です。非公開のまま削除してください。",
                        "categoryId": "22"},
            "status": {"privacyStatus": "private", "selfDeclaredMadeForKids": False},
        }
        req = yt.videos().insert(
            part="snippet,status", body=body, notifySubscribers=False,
            media_body=MediaFileUpload(args.video, mimetype="video/mp4", chunksize=-1, resumable=True))
        resp = None
        while resp is None:
            _, resp = req.next_chunk()
        vid = resp["id"]
        check = yt.videos().list(part="status,snippet", id=vid).execute()["items"][0]
        priv = check["status"]["privacyStatus"]
        print(f"Uploaded video ID: {vid}")
        print(f"privacyStatus: {priv}  uploadStatus: {check['status'].get('uploadStatus')}")
        print(f"Studio: https://studio.youtube.com/video/{vid}/edit")
        if priv != "private":
            sys.exit("ERROR: video is not private!")
        print("Upload test: OK")
    except HttpError as e:
        sys.exit(f"YouTube API error: HTTP {e.resp.status} {e._get_reason()}")


if __name__ == "__main__":
    main()
