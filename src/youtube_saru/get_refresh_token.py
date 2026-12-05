#!/usr/bin/env python3
"""Obtain a refresh token for the 「退屈しない猿」 channel (run on YOUR OWN PC).

  pip install google-auth-oauthlib google-api-python-client
  export SARU_YOUTUBE_CLIENT_ID=...        # or you will be prompted (hidden input)
  export SARU_YOUTUBE_CLIENT_SECRET=...
  python src/youtube_saru/get_refresh_token.py --set-github-secret OWNER/REPO

A browser opens; sign in and pick the 退屈しない猿 channel (brand account) on the
consent screen. The refresh token is NEVER printed. It is either sent straight to
GitHub Secrets (--set-github-secret, needs `gh auth login`) or written to a
0600 file (--out). OAuth client type must be "Desktop app".
"""
import argparse
import getpass
import os
import subprocess
import sys

from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from saru_common import EXPECTED_TITLE, FORBIDDEN_CHANNEL_IDS, FORBIDDEN_CHANNEL_TITLES, SCOPES, TOKEN_URI  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--set-github-secret", metavar="OWNER/REPO",
                    help="store SARU_YOUTUBE_REFRESH_TOKEN via `gh secret set` (token never shown)")
    ap.add_argument("--out", metavar="FILE", help="write token to FILE (mode 0600) instead")
    ap.add_argument("--port", type=int, default=8080)
    args = ap.parse_args()
    if not args.set_github_secret and not args.out:
        sys.exit("Specify --set-github-secret OWNER/REPO or --out FILE")

    client_id = os.environ.get("SARU_YOUTUBE_CLIENT_ID") or getpass.getpass("SARU_YOUTUBE_CLIENT_ID: ")
    client_secret = os.environ.get("SARU_YOUTUBE_CLIENT_SECRET") or getpass.getpass("SARU_YOUTUBE_CLIENT_SECRET: ")

    flow = InstalledAppFlow.from_client_config(
        {"installed": {"client_id": client_id.strip(), "client_secret": client_secret.strip(),
                       "auth_uri": "https://accounts.google.com/o/oauth2/auth", "token_uri": TOKEN_URI,
                       "redirect_uris": ["http://localhost"]}},
        SCOPES)
    # access_type=offline + prompt=consent guarantees a refresh token is issued.
    creds = flow.run_local_server(port=args.port, access_type="offline", prompt="consent")
    if not creds.refresh_token:
        sys.exit("No refresh token returned. Revoke the app at myaccount.google.com/permissions and retry.")

    items = build("youtube", "v3", credentials=creds, cache_discovery=False) \
        .channels().list(part="snippet", mine=True).execute().get("items", [])
    if len(items) != 1:
        sys.exit(f"Expected 1 channel, got {len(items)}. Nothing saved.")
    cid, title = items[0]["id"], items[0]["snippet"]["title"]
    print(f"Authorized channel: {title} ({cid})")
    if cid in FORBIDDEN_CHANNEL_IDS or title in FORBIDDEN_CHANNEL_TITLES or title != EXPECTED_TITLE:
        sys.exit(f"Wrong channel (expected {EXPECTED_TITLE}). Nothing saved. Re-run and choose the right channel.")

    if args.set_github_secret:
        subprocess.run(["gh", "secret", "set", "SARU_YOUTUBE_REFRESH_TOKEN", "--repo", args.set_github_secret],
                       input=creds.refresh_token.encode(), check=True)
        print("Saved SARU_YOUTUBE_REFRESH_TOKEN to GitHub Secrets.")
    else:
        fd = os.open(args.out, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        with os.fdopen(fd, "w") as f:
            f.write(creds.refresh_token)
        print(f"Wrote token to {args.out} (0600). Register it as a secret, then delete the file.")
    print(f"Channel ID for the optional SARU_EXPECTED_CHANNEL_ID variable: {cid}")


if __name__ == "__main__":
    main()
