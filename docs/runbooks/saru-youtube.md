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

## 本番: キュー投稿 (`saru-youtube-publish.yml`)
`queue/<id>/{video.mp4,meta.json}` を push → 毎日 JST 18:03 に先頭の未投稿1本を **private** で投稿 → `state/<id>.json` を記録。
公開は YouTube Studio で手動。手動実行は `dry_run`（既定 true）を false にすると実投稿。ワークフロー自体の push は常に dry-run（チャンネル確認のみ）。
投稿が途中失敗すると state が `started` のまま残り、二重投稿防止のため次回以降は停止する → Studio で確認し `state/<id>.json` を手で修正。
注: schedule は既定ブランチ(main)でのみ動作する。

### 一度に複数本を投稿する（2026-12-06 追加）
手動実行の `max_items`（既定 1）で本数を指定できる。**定期実行は常に 1 本**。YouTube Data API の `videos.insert` は 1 本 1,600 ユニットで、既定の 1 日の割り当ては 10,000 ユニット → **1 日に 6 本まで**（超えると 403。この場合は状態ファイルを自動で消すので、翌日そのまま再実行できる）。
実装した：`--max` と割り当て超過時の状態の巻き戻し。検査した：構文・ドライラン。投稿の実機は下の記録を参照。

### 公開と毎日の定期実行（2026-12-06）
`meta.json` の `"privacy": "public"` で公開、省略か `"private"` で非公開。定期実行は **毎日 JST 12:00・17:00・19:00、各最大 1 本**（2026-12-14 夕方から。同日昼は 12:00・19:00・21:00 の予定だった。2026-12-08〜13 は 07:00・12:00・19:00、それ以前は 17:00 に最大 3 本）。手動実行の既定は 1 本。公開を要求しても YouTube が非公開に固定した場合は、警告を出して続行する（審査前の API プロジェクトで起こりうる。Studio で変更可否を確認）。毎日の制作は `docs/runbooks/daily-vox.md`。

### 非公開素材から3Dショートを作る

- 実装した。非公開の映像・台本・音声を扱う場合は、`Saru private 3D Short` を使う。`promos/private-shorts/<id>/job.json` に入力アーカイブの SHA-256 だけを記録し、main に1件 push する。実行ごとの `saru-transfer/<run_id>-<attempt>` に公開証明書が置かれたら、同じブランチにその証明書で暗号化した `payload.cms` を追加する。OpenSSL の CMS と AES-256-GCM を使用する。入力 tar には `base.mp4`、`meta.json`、`request.json`、確認用の公開証明書 `review.pem` を入れる。現在の編集コードは47秒の3章構成（14秒・14秒・19秒）を受け付ける。
- 実装した。台帳とチャンネル確認は既存の処理を使う。登録済みの GitHub Secrets だけで生成と投稿を行い、平文の映像と音声はランナー内で扱う。YouTube に明示的に非公開で1本投稿し、API の公開設定を読み返す。定期投稿のキューは経由しない。
- 検査した。ローカルで入力の整合性、映像の書き出し、既存テストを確認する。初回の実機結果は Actions と `state/<id>.json` で確認する。
- アップロードの結果が不明な場合は、YouTube Studio と `state/<id>.json` を照合する。同じ依頼IDで自動再生成・再課金しない。
