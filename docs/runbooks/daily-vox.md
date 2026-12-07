# 毎日の Vox ショート 3 本（定期実行）

オーナー依頼（2026-12-06）：**2026-12-07 以降、毎日 JST 16:00 から、好奇心を引くテーマで、既存と被らないショート動画を 3 本作り、17:00 ごろに「退屈しない猿」へ投稿する。公開で投稿する。**
予算（オーナー承認、チャットの引用は `scripts/gemini_*` のコメント）：2026-12 は画像 420 枚・15 ドル、音声 5,600 秒。1 日の目安は 3 本で、画像 ≤15 枚、音声 ≤225 秒（1 本あたり 画像 ≤5、音声 ≤75 秒）。**上限はこの手順では絶対に上げない。**足りなければ止めて報告する。

## 手順（上から順に。1 本ずつ）
0. `git pull origin main`。道具をそろえる（コンテナが作り直されると消えるので毎回）：`python3 -m pip install -q scipy`、`bash promos/vox-shorts/fetch_fonts.sh`（`fonts/` は git 対象外）。`docs/vox-handover/README.md`（ルール）、`docs/runbooks/vox-desk-spec.md`（作り方）、`docs/runbooks/gemini-images.md`、`docs/runbooks/gemini-narration.md`、`docs/vox-handover/TOPICS.md` を読む。
1. **テーマ選び（3 本、分野をばらす）**：**まず `docs/vox-handover/TOPICS.md` の「候補（オーナー指定）」から上の順に選ぶ**（その行の「注意」を守る）。候補が尽きたら自分で選ぶ。「なぜ〜？」型の、聞いた人が答えを知りたくなる問い。**問いの型（オーナー指摘 2026-12-07「あんまり問いが惹かれない」。教科書の見出しのような問い、答えをみんな知っている問いは避ける）**：①常識が裏返る（「〜は、実は逆だった」）②自分の経験を言い当てる（「なぜ、あなたは〜してしまうのか」）③数字と矛盾（「◯◯より△△のほうが多い、なぜ？」）④損・禁止（「〜してはいけない、本当の理由」）。数字から始める、早めに「知っていることとの差」を作る（運営側のブログの経験則で、確かなデータではない：英語圏ショート約 3.2 万本の分析で数字始まり 1.19 倍、Why 始まり 1.08 倍、相関のみ）。**題を決める前に、出典を確認できるか先に調べ、確認できない面白い話は捨てる。**出典を確認できる事実だけ。`TOPICS.md` と `promos/vox-*/` と `queue/`・`state/` の題と被らない。医療・投資の助言、政治的主張、特定の個人・団体への中傷、確認できない数字・発言は使わない。WebSearch 等で一次資料に近い出典を確認し、誰が・何を・いつ・どう測ったかを台本に入れる。確認できなかった話は使わないか「という趣旨」と書く。
2. **制作**：`make.py new <slug> --title ...`（slug は `vox-<短い英語>`、request_id は一意）。台本は 9〜10 行の型（仕様書 §5）。写真が要る場面だけ画像を作り（≤5 枚）、図は計算で描く。`make.py check <slug>` で見積もり・検査。
3. **有料生成は GitHub Actions だけ**：`draft-image-request.json` → `image-request.json` を **1 push（main）に 1 依頼**。実行が終わるまで待つ（`gh api repos/Guy0121/sns-automation-talk/actions/runs`、check-runs で結論を見る）。成功したら `git pull`、画像を全部目で見る。次に `narration-request.json` を同様に push して待つ。**失敗しても同じ request_id で再請求しない**（原因を読み、台帳を確認。402 は残高切れ→その日の残りを中止して報告）。
4. **書き出し**：`make.py prints / timing / sheet / render / qa`（`vox-hertz` などの作り方に従う）。`sheet` の画像を**全部目で見て**、文字のはみ出し・重なり・誤字・事実の誤りを直す。`qa` が不合格なら公開しない（その動画は捨てて報告）。
5. **キューへ**：`python3 scripts/enqueue_video.py <slug> --title "題名" --privacy public`。説明文は film の出典＋AI 生成の注記（スクリプトが作る）。
6. **記録**：`docs/vox-handover/TOPICS.md` に 1 行足す。`git grep -n '^<<<<<<<'` と `python3 -m unittest discover -s tests` を通し、queue・promos・TOPICS をまとめて main へ push（依頼ファイルは含めない：依頼は手順 3 で別 push 済み）。
7. **投稿**：3 本そろったら（または JST 16:50 になったら、できた分だけ）、`gh api -X POST repos/Guy0121/sns-automation-talk/actions/workflows/saru-youtube-publish.yml/dispatches -f ref=main -f 'inputs[dry_run]=false' -f 'inputs[max_items]=3'`。結果は `state/` と実行ログ（動画 ID、privacy）。JST 17:00 の定期実行が取りこぼしを拾う。
8. **報告（短く、確認済みと未確認を分ける）**：作った 3 本の題と動画 ID、実際の公開状態（YouTube が非公開に固定した場合は理由を書く）、使った画像枚数・音声秒数と台帳の残り、失敗・中止があればその理由。

## 守ること
- 1 回の push に有料依頼は 1 つ。前の実行が終わってから次を push。
- 台帳と上限を変えない。秘密・個人情報（メールアドレス等）をコミットしない（この repo は public）。
- 既存の作品の台本・画像・音声を変更しない。
- 動画が 3 本できなくても、できた分を投稿し、できなかった理由を報告する。

## オーナーの指示（2026-12-07）
「今後は勝手に投稿までしてください。絶対に勝手にやめないでね」。定期実行では確認を待たず、手順 0〜8 を投稿まで進める（守ることと予算の上限は変わらない）。

## 実績
- 2026-12-07（初回の実機）：`vox-onion`（WIOTjWVBMhg）、`vox-moonface`（mTaXIo-3jlQ）、`vox-sixty`（fbrCb3STYuQ）。3 本とも QA 合格、手動の dispatch で投稿し、実行ログは `privacy=public`。画像 6 枚（約 0.20 ドル）、音声 185.66 秒。1 本目の有料依頼の push が一度セッションの権限確認で拒否され、オーナーの返事を待ったため、投稿は JST 17:00 を過ぎた（約 18:00）。
- 注意：依頼を push する前に、別の push（下書きなど）で起動した失敗の実行が残っていると、待ちの監視で取り違える。`head_sha` で自分の実行を選ぶ。`promos/vox-*/` に `narration-request.json` がある作品は、`scripts/make_vox_handover.py` の一覧と見本がないとテストが落ちる（書き出し後に再生成する）。

## 検査の状態（2026-12-06）
実装した：公開指定（`meta.json` の `privacy`）、17:00 JST の定期実行（最大 3 本）、本手順。定期実行は、リポジトリ付きの専用セッション（受け口）へ毎日メッセージを送る方式（2026-12-06：新規セッション方式では push 権限が付かず失敗したため変更）。検査した：`publish_queue.py` のドライラン（非公開）。検査した（2026-12-07）：公開での実投稿 3 本（実行ログで `privacy=public`）、手順 0〜8 の実機。**未了：YouTube の画面で公開になっているかの目視確認（YouTube が審査前のプロジェクトを非公開に固定する場合がある）、JST 16:00 の定期実行から 17:00 までに 3 本そろうか**。
