# 退屈しない猿 YouTube API setup / test

Isolated from the existing channel: separate `SARU_YOUTUBE_*` secrets, separate `src/youtube_saru/`,
separate workflow `saru-youtube-test.yml` (manual only). Existing `YOUTUBE_TOKEN_JSON` /
`YOUTUBE_CLIENT_SECRET_JSON` and publish workflows are untouched. The code refuses to run if the
token resolves to the existing channel (Tech&Art) or any title other than 退屈しない猿.

## 1. Register the secrets (repo Settings → Secrets and variables → Actions)
- `SARU_YOUTUBE_CLIENT_ID`, `SARU_YOUTUBE_CLIENT_SECRET`: from the Google Cloud OAuth client (type: Desktop app).
  CLI: `gh secret set SARU_YOUTUBE_CLIENT_ID --repo OWNER/REPO` (value is read from the prompt, not shown in history).
## 2. Get the refresh token (on your own PC)
```
pip install google-auth-oauthlib google-api-python-client
python src/youtube_saru/get_refresh_token.py --set-github-secret OWNER/REPO
```
Choose the 退屈しない猿 channel in the consent screen. The token goes straight into
`SARU_YOUTUBE_REFRESH_TOKEN`; it is never printed. The OAuth consent screen must be "In production",
otherwise the refresh token expires after 7 days.
## 3. Test
Actions → "Saru YouTube API Test" → Run workflow: `verify` (channel name/ID), then `upload`
(5 s synthetic video, `private`). Optionally set repo variable `SARU_EXPECTED_CHANNEL_ID` (value printed by step 2/verify)
to pin the channel ID. Delete the test video in YouTube Studio afterwards (scopes are upload+readonly only).
