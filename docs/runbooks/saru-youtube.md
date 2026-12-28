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
心理学ショートは毎日 JST 12:00・17:00 各 1 本。2026-12-28 から 12:00 枠は Claude Code、17:00 枠は Codex が担当する。[日次手順](daily-vox.md#担当と公開枠2026-12-28) に沿い、各担当が自分の枠の `--date YYYY-MM-DD --privacy public --slot 12:00` または `--slot 17:00` を指定する。時刻なしの従来の投稿は privacy を省略すると非公開。

- GitHub の cron は既定ブランチだけで動く。制作側で最新の main を指定して `saru-youtube-publish.yml` を dispatch（`dry_run=false`、`max_items=1`）。他の未送信があれば先頭を誤送信しないよう停止する。
- 例として `publish_at=2026-12-20T12:00:00+09:00` なら API には private と `publishAt=2026-12-20T03:00:00Z` を送る。YouTube の応答で一致した時だけ state に scheduled を記録。開始時刻を過ぎた同じ枠は即時公開。昼は 17 時、夕方は日付変更で未送信分を失効させる。
- 公開時刻に同じ main で `dry_run=true` にして当日分の ID と実際の privacy をログで照合。予約中は公開済みと数えない。public を確認してから対象の state を uploaded / public に更新し、実績を記録する。ID がある、started、処理中、成否不明の場合は再投稿しない。

- **実装した**　日次の各担当が 1 本を YouTube の予約公開に設定し、公開時刻に自分の枠の実際の公開状態を照合する。
- **検査した**　定期実行 2 件の有効化、両枠の時差変換、重複拒否、予約確認と不一致時の動画 ID 保存をテストで確認。
- **検査した（2026-12-28 17:00 枠）**　Codex 担当の初回は予約後、17:03:48 JST に動画 `wsw53Blgfk0` の公開を照合し、対象の state を `uploaded` / `public` に反映。[照合ログ](https://github.com/Guy0121/sns-automation-talk/actions/runs/52252841378)。

### 非公開素材から3Dショートを作る

- 実装した。main の `saru-private-short.yml` を手動実行する。`narrate` は登録済みシークレットでナレーションを作り、暗号化した成果物を返す。作業環境で合成した MP4 は `prepare` が発行する投稿セッションへ直接送る。映像と音声の平文は作業環境に置く。
- 実装した。manifest の `meta.privacy` は `public` または `private` を明示する。オーナー承認（2026-12-15）により、今後の毎日の3Dショートは `public` を指定し、日本時間17:00以降に送信する。`verify` に同じ公開設定を渡す。チャンネルと当日の投稿マーカー、実際の公開設定が一致した場合に `state/<id>.json` に結果を記録する。実行入力にトークンや秘密鍵は入れない。確認用の公開証明書を使い、復号は作業環境で行う。
- 検査した。公開・非公開のそれぞれについて、投稿リクエストの設定と、YouTubeの応答が一致した場合の記録をローカルで確認した。実際の公開結果は次回の定期投稿後に Actions と `state/<id>.json` で確認する。
- アップロードの結果が不明な場合は、YouTube Studio と状態ファイルを照合する。同じ依頼IDで自動再生成・再課金しない。
