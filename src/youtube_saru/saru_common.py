"""Shared helpers for the 「退屈しない猿」 YouTube channel (isolated from the existing channel).

Only the SARU_YOUTUBE_* environment variables are read here. The existing
YOUTUBE_TOKEN_JSON / YOUTUBE_CLIENT_SECRET_JSON secrets are never touched.
Credential values are never printed.
"""
import os
import sys

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build

TOKEN_URI = "https://oauth2.googleapis.com/token"
SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube.readonly",
]
EXPECTED_TITLE = "退屈しない猿"
# Existing channel (Tech&Art). The saru tooling must never operate on it.
FORBIDDEN_CHANNEL_IDS = {"UChzfLpvrnLb_W1viMNqICGg"}
FORBIDDEN_CHANNEL_TITLES = {"Tech&Art"}


def require_env(name):
    value = os.environ.get(name, "").strip()
    if not value:
        sys.exit(f"ERROR: environment variable {name} is missing or empty")
    return value


def build_youtube():
    creds = Credentials(
        token=None,
        refresh_token=require_env("SARU_YOUTUBE_REFRESH_TOKEN"),
        client_id=require_env("SARU_YOUTUBE_CLIENT_ID"),
        client_secret=require_env("SARU_YOUTUBE_CLIENT_SECRET"),
        token_uri=TOKEN_URI,
        scopes=SCOPES,
    )
    creds.refresh(Request())
    return build("youtube", "v3", credentials=creds, cache_discovery=False)


def verify_channel(youtube):
    """Return (channel_id, title). Exit non-zero unless it is exactly 退屈しない猿."""
    items = youtube.channels().list(part="snippet", mine=True).execute().get("items", [])
    if len(items) != 1:
        sys.exit(f"ERROR: expected exactly 1 channel for this token, got {len(items)}")
    channel_id = items[0]["id"]
    title = items[0]["snippet"]["title"]
    if channel_id in FORBIDDEN_CHANNEL_IDS or title in FORBIDDEN_CHANNEL_TITLES:
        sys.exit("ERROR: token belongs to the EXISTING channel, not 退屈しない猿. Aborting.")
    if title != EXPECTED_TITLE:
        sys.exit(f"ERROR: channel title mismatch: expected={EXPECTED_TITLE!r} actual={title!r}")
    expected_id = os.environ.get("SARU_EXPECTED_CHANNEL_ID", "").strip()
    if expected_id and expected_id != channel_id:
        sys.exit(f"ERROR: channel ID mismatch: expected={expected_id} actual={channel_id}")
    return channel_id, title
