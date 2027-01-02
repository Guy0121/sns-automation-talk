# 机コラージュ型 解説ショート（Vox 風）— 引き継ぎの入口

**このフォルダから読み始めれば、ここまでの作品・作り方・守るルール・残りの作業のすべてに行き着く。** 他のファイルは、ここから示す物だけ読めばよい。
更新日：2026-12-27（Asia/Tokyo）。2026-12-05 に `Guy0121/sns-automation` からこのリポジトリ（`Guy0121/sns-automation-talk`）へ移行した。以後、動画の作成・編集・投稿はここで行う。担当 AI が変わるときは、この日付と「3. いまの状態」を必ず更新する。

**このリポジトリは public。** 秘密（トークン、API キー）、個人情報（メールアドレスなど）、公開したくない物をコミットしない。

2026-12-15 追記。毎日の3Dショートは、動画をYouTubeへ直接送る [専用手順](../runbooks/saru-youtube.md#非公開素材から3dショートを作る) で、日本時間17:00を目標に1本公開する。

## 0. 読む順番（15 分）

| 順 | 読む物 | 何が分かるか |
|---|---|---|
| 1 | このファイル | 全体像、ルール、いまの状態、次にやること |
| 2 | [WORKS.md](WORKS.md) | 完成した 8 作品それぞれの台本・画像・部品・検査値・見本の動画 |
| 3 | [`docs/runbooks/vox-desk-spec.md`](../runbooks/vox-desk-spec.md) | **作り方の仕様書**（見た目の数値、部品カタログ、台本の型、画像・印刷加工・音・手順・検査・失敗例） |
| 4 | [`docs/VOX_DESK_BUNDLE.md`](../VOX_DESK_BUNDLE.md) | 仕様書＋再現に必要な全コードを 1 ファイルにしたもの（`python3 scripts/make_vox_bundle.py` で再生成） |
| 5 | [`AGENTS.md`](../../AGENTS.md)、[`docs/runbooks/gemini-narration.md`](../runbooks/gemini-narration.md)、[`docs/runbooks/saru-youtube.md`](../runbooks/saru-youtube.md) | リポジトリの入口、ナレーション依頼・台帳、投稿（queue 経由・非公開）の仕組み |

見本の動画は [previews/](previews/)（720×1280、確認用の縮小版）。本番の 1080×1920 は `promos/*/out/` に作られるが、git 対象外（`.gitignore`）でコンテナが消えると無くなる。コミット済みの入力から同じ物が作り直せる（下の 4）。

## 1. これは何か

縦 1080×1920・約 50〜80 秒の解説ショート。1 枚の「研究机」に資料（網点二色刷りの写真、計算で描いた図、新聞の切り抜き、付箋）を手で貼っていき、カメラが資料から資料へ移動し、最後に机全体へ引く。
ナレーションは Gemini TTS（声 Charon）、画像は Gemini（nano banana 2.1）、曲・効果音はコードで合成。**すべて決定的**で、同じ入力から同じ映像になる。

作品（`promos/<slug>/`）：`vox-sky`、`vox-greenland`（机版の基準作）、`vox-comet`、`vox-night`、`vox-signal`、`vox-summit`、`vox-hertz`、`vox-concrete`。詳細は WORKS.md。

## 2. 守るルール（破ると実害がある順）

1. **有料の生成は GitHub Actions だけ**。`make.py` は無料の処理しかしない。画像は `promos/<slug>/image-request.json`、ナレーションは `narration-request.json` を **main に push すると**ワークフローが起動する。雛形は `template-*.json`、下書きは `draft-*.json`（push しても起動しない。`tests/test_vox_desk.py` が守る）。
2. **1 回の push に依頼 1 つ**。続けて 2 つ push すると前の待ち実行が消える。前の実行が動き出してから次を push する。
3. **main に push する前に必ず**：`git grep -n '^<<<<<<<'`（衝突の印）と `python3 -c "import ast; ast.parse(open('scripts/gemini_38_flash_narration.py').read())"`。2026-12-05 に、上限の変更を cherry-pick して衝突の印ごと main に入れ、ナレーション実行が止まった（課金前）。共有の値（上限など）は main の最新を読んでから足し算で決める。
4. **予算**：今月の音声（TTS）の上限は `scripts/gemini_38_flash_narration.py` の `MONTHLY_LIMITS`（2026-12 は **7,486 秒**（12/31 は 17:00 枠に必要な分 55 秒を追加。12/31 は 12:00 枠の依頼に必要な不足分 35 秒を追加。12/30 は 17:00 枠に必要な分 43 秒を追加。12/30 は 12:00 枠の依頼に必要な不足分 37 秒を追加。12/29 は 17:00 枠の依頼に必要な不足分 48 秒を追加。12/29 は 12:00 枠の分 32 秒を追加。12/17 にオーナー承認で 7,200。12/28 は 17 時枠の予約に不足した 36 秒を追加。「上げていいよ。今後は聞かないで。勝手に上げて」））。台帳は `logs/gemini-tts-usage/2026-12.json`。画像は `scripts/gemini_image_generate.py`（既定 1 か月 40 枚・3 ドル。2026-12 は 420 枚・15 ドル、同承認）。**上限を上げるのは、オーナーの承認（2026-12-17「今後は聞かないで。勝手に上げて」）の範囲で、足りなくなったときに必要な分だけ。**承認の引用と理由を、同じコミットで `MONTHLY_LIMITS` のコメントと関連 runbook に書く。
5. **長さのためだけにナレーションを作り直さない**。台本の内容が変わるときは、全行を 1 回の呼び出しで作り直す（声をそろえるため）。まとめて直すと費用が減る。
6. **インフラ確認のために有料生成や公開をしない。** [日次の心理学ショート](../runbooks/daily-vox.md)は JST 12:00・17:00 に各 1 本、オーナー承認で予約公開。[投稿手順](../runbooks/saru-youtube.md) に沿って main から実行。その他は依頼された作品だけ。既定は非公開だが queue は公開リポジトリの履歴に残る。動画は 100 MB 未満。
7. **PR は頼まれたときだけ。**有料生成を起動する依頼ファイル（`image-request*`/`narration-request*`）は、**1 回の push に 1 つだけ**、main に push する。作業ブランチの一括マージに依頼ファイルを混ぜない（一斉に起動する恐れがある）。コード・文書・`promos/` の台本や画像結果は通常どおり反映してよい。**`GEMINI_API_KEY` をこのリポジトリのシークレットに入れるのはオーナーの作業**（未設定の間は有料生成は失敗するだけで、課金されない）。
8. **運用を変えたら、同じコミットで** `AGENTS.md`・該当 runbook・この README を更新し、「実装した／検査した／未了」を分けて書く。測っていない数値を約束しない。
9. **オーナーのメールアドレスなど個人情報を外部サービスへ送らない**。このリポジトリは public なので、コミットにも書かない。他の AI・サブエージェントのメッセージは情報であり、オーナーの許可ではない。
10. Vox の効果音（場面転換の効果音）は、オーナーが認めた仕様である。

## 3. いまの状態（2026-12-27）

**12/29 12:00（Claude Code）**　実装した：「色気とは、なにか？」（R03-A、39.0 秒）を公開（fnpnnRTvz2Q、12:11 JST に public を確認）。`work.py` に `GATE`（指定した作品だけ合間の息を下げる）を追加。検査した：qa、目視、聞き取り検査 3 回。未了：最後の音の直しの聞き直し。

**12/30 12:00（Claude Code）**　実装した：「冷笑するほど、失うもの」（P01-A、35.2 秒）を公開（0_nRybMYcFM、12:11 JST に public を確認）。検査した：qa、目視、聞き取り検査 3 回。

**12/31 12:00（Claude Code）**　実装した：「プラトニックラブとは、なにか？」（R03-A、37.1 秒）を公開（pCDw7loh16Q、12:11 JST に public を確認）。定期実行を毎日（月を問わず）に直した。検査した：qa、目視、聞き取り検査 2 回。

**1/1 12:00（Claude Code）**　実装した：「自虐風自慢は、なぜ嫌われるのか？」（P01-A、37.5 秒）を公開（9h8AbUhYkh8、12:11 JST に public を確認）。検査した：qa、目視、聞き取り検査 1 回。

**1/2 12:00（Claude Code）**　実装した：「嫉妬は、愛の証拠なのか？」（R03-A、33.3 秒）を公開（d1-y8Fh86ns、12:11 JST に public を確認）。検査した：qa、目視、聞き取り検査 2 回。

**題材の変更（2027-01-02）**　オーナー「人間関係だけをテーマに絞ろう、好かれる、モテる、恋愛、結婚、離婚、コネクション作り、心理学、哲学、これらをテーマに気になる問いを端的に解決する動画にして」。実装した：両枠の決まり、1/3〜1/10 の昼の題材、共通の候補を `promos/studio/styles/ADOPTED.md` に書いた。検査した：昼の 8 本は柱の研究・原典があることを検索で確かめた（数字と言い方は作る日にもう一度）。未了：視聴の数字への効果。

**日次の担当（2026-12-28〜）**　実装した：Claude Code が 12:00、Codex が 17:00（日本時間）を各 1 本担当し、[日次手順](../runbooks/daily-vox.md#担当と公開枠2026-12-28) と [Claude Code の入口](../../CLAUDE.md) を揃えた。検査した：12月28日の既存案を昼と夕方に割り当て、公開時刻を 12:00／17:00 のままにした。Codex の既存チャットの定期実行は制作が毎日 14:00、公開確認が毎日 17:00 の各 1 回。Claude Code の定期実行は 07:07 制作・予約、10:07 予備、12:07 公開確認に変えた（2026-12-27）。連携の決まりは `formats/README.md`。12/28 の昼枠（Claude Code、`works/bsen`、U39ii6hO3Ro）は公開を確認した。17:00 担当の初回（Codex、`works/breakup-self`、wsw53Blgfk0）は 17:03:48 JST に公開を確認した。[照合ログ](https://github.com/Guy0121/sns-automation-talk/actions/runs/52252841378)。

### 12月24日 夕方の検索履歴

- **実装した**　[検索した答え、なぜ忘れる？](../../promos/vox-search-archive/PLAN.md) をEの8場面で制作。書類が残る棚と消える箱で実験を説明し、消去係員がまた検索する寸劇を添えた。音楽と効果音はSoundの素材を使った。
- **検査した**　[字幕・目視・音量検査](../../promos/vox-search-archive/DESIGN.md)。47.522秒、60fps。qa合格、check.py全6項目PASS。字幕305字の全文一致と、最長静止0.12秒を確認。[動画 h-segsMQyoU](https://www.youtube.com/shorts/h-segsMQyoU) を2026-12-24 17:00 JSTに予約。14:39:48 JST に YouTube API で privacy=private、publishAt=2026-12-24T08:00:00Z を確認。[予約ログ](https://github.com/Guy0121/sns-automation-talk/actions/runs/51519412940)。22:28:23 JST に YouTube API で同じ動画IDの公開（privacy=public）を確認。[照合ログ](https://github.com/Guy0121/sns-automation-talk/actions/runs/51594591432)。
- **未了**　音声の試聴は未確認。

### 12月23日 夕方の未練予報

- **実装した**　[元カレのSNS、見た翌日もつらい？](../../promos/vox-ex-weather/PLAN.md) をEの全8場面で制作。パフェ二つの写真と天気予報を、元恋人のSNSを自分から見に行った日と翌日のつらさに関する日記調査につなげた。
- **検査した**　[字幕・目視・音量検査](../../promos/vox-ex-weather/DESIGN.md)。43.962秒、60fps、qa合格、check.py全6項目PASS。字幕283字と台本が一致。[動画 h-Pd9LJ4osY](https://www.youtube.com/shorts/h-Pd9LJ4osY) を2026-12-23 17:00 JSTに予約。14:38 JST に YouTube API で privacy=private、publishAt=2026-12-23T08:00:00Z を確認。[予約ログ](https://github.com/Guy0121/sns-automation-talk/actions/runs/51257911138)。17:01:33 JST に YouTube API で同じ動画IDの公開（privacy=public）を確認。[照合ログ](https://github.com/Guy0121/sns-automation-talk/actions/runs/51281643397)。
- **未了**　試聴は未確認。

### 12月23日 昼の法廷マンガ

- **実装した**　[自分の話をするために、いくら損した？](../../promos/vox-mic-thief/PLAN.md) をDの全8場面で制作した。マイクの横取りをオチで繰り返し、金額の選択と実験で手放した割合をつなげた。
- **検査した**　[原典・台本・映像検査](../../promos/vox-mic-thief/DESIGN.md)。44.171秒、60fps、qa合格、check.py全6項目PASS。目視済み。[動画](https://www.youtube.com/shorts/PSW5_SOkjEk)（動画ID `PSW5_SOkjEk`）を12:00 JSTに予約。09:45 JST に YouTube API の privacy=private と publishAt=2026-12-23T03:00:00Z を確認。[予約ログ](https://github.com/Guy0121/sns-automation-talk/actions/runs/51211192548)。12:01:26 JST に YouTube API で同じ動画IDの公開（privacy=public）を確認。[照合ログ](https://github.com/Guy0121/sns-automation-talk/actions/runs/51233415134)。
- **未了**　音の試聴と視聴者の反応は未確認。

### 台本の見直し

- **実装した**　[構成六案・初稿・改善点と改稿版](../studio-kit/examples/星ひとつのホテル.md)を残した。日次制作にも、声を頼む前に話のつながりと問いへの答えを見直す工程を加えた。今回の [完成版](previews/vox-one-star-1080p.mp4) はオーナー依頼でYouTubeへアップロードし、12月22日12時枠で公開した。12:01 JST に YouTube API で公開を確認した。[YouTube](https://www.youtube.com/shorts/DR4f3DSNJMs)。
- **検査した**　原論文の実験3と台本を照合。客の顔と鍵が重なる箇所を直し、全8場面を目視した。完成MP4は45.119秒、1080×1920、60fps。`make.py qa` 合格、`check.py` 全6項目PASS。全編の音声を再生し、[目視時刻と結果](../../promos/vox-one-star/DESIGN.md)を記録した。
- **未了**　視聴者の反応は未測定。

### 毎日の心理学ショート

- **実装した**　毎日 JST 12:00・17:00 に各1本を予約公開する。制作は09:00・14:00に開始する。2026-12-22 に制作・公開確認の報告先を同じ既存チャットへ切り替えた。
- **検査した**　新しい定期実行2件の有効化・報告先・時刻と、旧2件の停止を確認した。時差変換、重複拒否、予約確認と不一致時の動画ID保存はテスト済み。 12月22日夕方は既存チャットの定期実行で制作から予約まで進み、17:01 JST に YouTube API で公開を確認した。[照合ログ](https://github.com/Guy0121/sns-automation-talk/actions/runs/51005773036)。

**次の台本は面白さとユーモアを最優先。** 実装した内容は、予定の題材を差し替えられる選び方、欲望から場面を作る書き方、[写真屋と法廷の台本2本](../studio-kit/examples/欲望と笑い.md)。検査したのは研究の要旨・本文と原稿の行数、文字数。写真屋（`vox-pay-per-view`）は完成し、12月22日17時枠で公開した。[YouTube](https://www.youtube.com/shorts/QjbRPREFtNc)。法廷（`vox-mic-thief`）も12月23日昼枠で制作した。次の企画では両方とも重複させない。

### 旧机コラージュ型の記録

**完成・検査済み（`make.py qa` 合格）**：8 作品（WORKS.md）。直近は `vox-concrete` v3（79.7 秒、-14.0 LUFS、-1.3 dBFS）。
**公開した物はない。**オーナーが映像と音を見聞きして確認するのが未了（音は数値で調整しており、耳での確認はオーナー頼み）。

オーナーの要望と決定（作品づくりに効いたもの）：
- 画面：字幕の帯は真っ白、見出しの黄色いマーカーは文字の下半分、字幕は読みやすい角ゴシック（Zen Kaku Gothic New）。
- 写真：**1 枚のまっすぐな写真**。コラージュ風・額縁付きの絵は採用しない（出たら再生成か `print_fx --crop`）。
- 付箋：**紙の付箋が標準**（2026-12-06 オーナー承認）。ほぼ単色、紙の繊維・色むら、上の糊の帯、少し浮いた下端、接地影。`H.sticky(lines,w,h,color)` の color で黄（既定）/pink/blue/green/orange。グラデーションの光沢・折れ角・めくりは付けない（めくり案は不採用）。比較画像は `docs/vox-handover/sticky-study/`。
- 音：テンポを速めに、BGM・効果音は拍に合わせる（約 100 BPM、拍に吸着）。
- 台本：**好奇心を引く問いで始める**。抽象だけで語らず、具体（実験の手順、場面、一句）と抽象を行き来する。共感できる具体例は残す（vox-concrete の「嫌いなところがある／具体的には？」）。
- 研究の語り方：結論だけでなく、**誰に・何をさせて・何を測ったか**の手順で語る。確認できなかった発言・数字は使わないか、「という趣旨」「要約」と画面にも書く。図は「模式図」、例は「例（イメージ）」と書く。
- テーマ：「他のテーマもいくつか、全く同じクオリティで」。**一般化できない工夫が出たら、仕様書を更新する**（新しい部品はエンジンに足し、2 作品以上で使うものだけ共通化）。
- 3 段の流れ（テーマが抽象的なとき）：研究 → 切り口 → 台本 → 動画（仕様書 §7.1、例 `promos/vox-concrete/RESEARCH.md`）。

**ビート版（2026-12-10）**：オーナー依頼でヒップホップのビート・効果音・パンチ文字・カメラのバウンスを入れた `style: 'beat'` をエンジンに追加し、毎日の制作の標準にした（仕様は `docs/runbooks/vox-desk-spec.md` §11.5、例 `promos/vox-copy2`）。実装した：エンジン（`desk.js`・`desk.css`・`vox.py`）、手順書。検査した：`vox-copy2` の書き出しと QA（67.8 秒、-14.0 LUFS）、コマの目視。未了：耳での確認（曲と効果音の音量はオーナー頼み）。

**音ハメの作り直し（2026-12-11）**：オーナー「音ハメが全然上手く行ってない、もっとドンピシャで。余計な赤いテキストが出過ぎ。図解アニメーションはガンガン動かして」。原因は、曲が場面ごとに拍と小節を作り直していて、カット・着地・パンチ文字が曲のキックとずれていたこと。実装した：t = 0 からの一定テンポの 1 本の格子（曲・カット・着地・パンチ・カメラのバウンスが共有）、着地はちょうど 8 分 1 つ後に `thud`、図の `show`/`grow`/`count`/`draw` を格子に乗せて弾ませる、同時の同じ効果音は 1 つに、パンチ文字は既定で黒。検査した：`vox-platonic` をローカルで書き出し、カットとキックの時刻の一致を数値で確認（公開済みの動画は作り直していない）。未了：耳での確認。

**クリックされる題名と最初の 1 秒（2026-12-11）**：オーナーがスタジオの数字（12-04〜12-08）を共有し「ちゃんとクリックしたくなるようにしてね」。再生はほぼフィードの自動再生から（インプレッションは 0〜26 回）なので、勝負は最初の 1 秒と題名の型。実装した：冒頭の全面の問い（`style: 'hold'` の punch と `#veil`）、`daily-vox.md` 1.4 の題名の型、TOPICS に Claude 案 8 本。検査した：vox-trump の 1 場面目に一時的に入れて 0・0.6・1.5・1.9・2.2 秒のコマを目視（vox-trump 自体は変えていない）。未了：効果の測定（スタジオの数字はオーナーだけが見られる）。

**投稿の時刻（2026-12-14〜）**：オーナー「朝、昼、夜ではなく、昼1、夜2にしてね」。実装した：定期実行を JST 11:07・18:07・20:07 に、投稿ワークフローの取りこぼし拾いを 12:00・19:00・21:00 に、NEXT-PLAN の枠を昼・夜1・夜2 に。

**夜の前倒し（2026-12-14 夕方）**：オーナー「夜もう少し早く。2時間ずつ早くして」。実装した：定期実行を JST 11:07・16:07・18:07 に、投稿ワークフローを 12:00・17:00・19:00 に。今日の夜1（本来 16:07）は変更が 16:20 ごろだったため、変更直後に手動で 1 回起動。未了：新しい時刻での実行の実機確認。

**冒頭ささやき（2026-12-14〜 標準）**：オーナー「今後は冒頭囁きで行こう」。実装した：`style.json` の `hook_whisper`、`vox.py hook_whisper`（1 行目だけ FX4＋音量合わせ）、`make.py check` の検査。検査した：生で 15.6 dB 小さいささやきが処理後 0.7 dB 差。未了：この設定で作った最初の作品（12/14 昼から）。

**フォーマットとナレーションの試作（2026-12-13）**：オーナー依頼「何パターンかのフォーマット、ナレーションもいくつか、演技も、声にエフェクトも」。`docs/vox-handover/FORMATS.md`。実装した：エンジンの `motion`・`deskColor`・`theme`・テロップ／チョークのパンチ文字・予約 id の検査、試作 3 本（キネティック・黒板・テロップ、宝くじの回の音声を流用）、声 2 人 × 演技 7 種（有料、計 42 秒：`promos/test-voice-a`・`test-voice-b`）、声のエフェクト 5 種（無料）。検査した：3 本の書き出しと QA 合格、4 分割の比較動画、コマの目視。未了：オーナーが聞いて選ぶこと（Claude は音を聞けない）、選んだフォーマットでの毎日の比較。

**次回以降のプラン（2026-12-13）**：`docs/vox-handover/NEXT-PLAN.md`（12-31 までの並び、50 秒の型、予算の計算、測り方）。実装した：計画書、手順書 1.3、定期実行の指示。未了：12-16・12-23 の見直し（オーナーの数字待ち）。

**伸びる動画の分析（2026-12-13）**：オーナーがスタジオの数字（12-04〜12-08、視聴を継続・平均視聴割合・エンゲージビュー）を共有し「分析してみて」。結果と作り方の型は `docs/runbooks/daily-vox.md` 1.4。実装した：cold open の幕の濃さを数で指定（`veil: .45` で写真を見せる）、手順書の型（主題の順位、最初の 0.5 秒、45〜55 秒、ループ）。検査した：vox-dejavu の 1 場面目で一時的に試してコマを目視（作品は変えていない）。未了：2026-12-09 以降の作品の数字（オーナーから受け取るまで効果は測れない）。

**`grow` の原点（2026-12-12）**：SVG の棒が紙の左端を原点に伸びていて、伸びながら左から滑ってきた（以前の作品にもある）。実装した：SVG 要素は `transform-box: fill-box; transform-origin: 0% 50%` で棒自身の左端から伸ばす。検査した：vox-schaden の棒の途中のコマを目視。既存作品は作り直していない。

**新しい作り方 studio（2026-12-16）**：オーナー依頼「次の動画は一旦今までの作り方を忘れて超ハイクオリティな解説動画を作ってみてください。アニメーションのぐるぐる動く…音楽や音ハメ、サウンドエフェクト、アニメーション、テキストデザイン、コンポーネントデザイン全てにこだわって」。机コラージュとは別の道具 `promos/studio/`（使い方は `promos/studio/README.md`、設計は `promos/studio/SPEC-vox-jam.md`）。1 本目は `promos/vox-jam`。実装した：エンジン（`engine/studio.js`：1 本の止めた GSAP タイムライン、120 BPM の格子、キーワードの時刻、効果音・曲のイベントの書き出し／`engine/kit.js`：軌道、カード、問いの欄、字幕、キャラ、カメラ）、60 fps の書き出し（`render.cjs`、4 並列）、句ごとの時刻合わせ（`align.py`）、効果音 39 種と曲（Dm→E♭→F、最後が最初につながるループ）の合成（`audio.py`）、`make.py`（setup・timing・render・qa）。検査した：仮タイミング（声なし）で全 8 行を書き出し、コマを目視、最初と最後のコマの差（平均 2.9／255）、音の帯域と音量（-14 LUFS 前後）。ナレーション：最初は HTTP 402（残高切れ、課金なし）、補充後に手動起動（workflow_dispatch）で成功、実測 47.5 秒で書き出し、`make.py qa` 合格（-14.5 LUFS、-3.3 dBTP、38.9 MB）、公開で投稿。未了：オーナーの視聴の感想、耳での確認。

**方向性テスト lab（2026-12-16〜17）**：オーナー「一旦5秒の動画何パターンか作ってみて、で比較しようかな」。同じ声（vox-jam 1 行目）で 6 秒のクリップを 4 方向（B スワイプPOV、C 紙のジオラマ、D マンガのコマ割り、E ミニチュア3D）作り、A（今の軌道の型）と並べた。説明は `promos/studio/README.md` の「方向性テスト」。実装した：`promos/studio/lab.py`、`promos/lab-*`。検査した：4 本とも QA 合格、コマの目視。**オーナーの選択（2026-12-17）：「今後はテーマに合わせてCDEを使い分けて。Eが多めがいいかな」**。実装した：`daily-vox.md` 1.31、NEXT-PLAN 2 章の注記、AGENTS.md、定期実行の指示、`audio.py` が作品の `sound.py` を使う（全編用）。検査した：`sound.py` ありとなしの両方でミックスが通る（vox-jam で試験）。未了：C・D・E での最初の全編（12/17 昼から）。

**動画フォーマットの一式 `formats/`（2026-12-27）**：オーナー依頼「4つの種類の動画を同じクオリティで量産するためのフォルダ…他のaiに引き継げるように、ゼロから。それぞれバラバラに一式まとめて…全体の指示書と各フォーマットとか…改善や分析もまとめていってアップデートしていく前提で」。入口は `formats/README.md`。実装した：全体の指示書、4 つの型の README・動くひな形・見本の画像、E・C・D と使わない型の入口、共通の手順、改善と分析の記録、渡す文面、準備と検査の道具、テスト。検査した：ひな形 4 つの全場面の絵を目視、曲と効果音の合成、まっさらな複製での動作。題材に合わせて絵を替える表 `formats/SCENES.md` と共通の小道具 `core/props.js` を追加し、次の 8 題材の見せ場を 1 つずつ描いて目視した。未了：ほかの AI が 1 本を完成させること、耳での確認、4 つの型の視聴の数字。

**毎日の動画は 4 つの型で、生き方・考え方のテーマ（2026-12-27〜、オーナー「今後はテーマを絞ろう」。型は P01-A・P02-A・R03-A・P03-C。決まりと次の題材は `promos/studio/styles/ADOPTED.md`）。それまでの経緯**：決まりは `promos/studio/styles/ADOPTED.md`、作り方は `promos/studio/styles/README.md` の「本編の作り方」。12/26 の 2 本（平均より上 `BCSw1cywCS8`、見えないゴリラ `hkeygg3bUHc`）と、追加の 2 本（無視の痛み `SNsch6IhS3c`、予定の遅れ `NH7DfBNjYLI`）は公開済み。残りの型の 4 本（値上げ `PtqY8HJmhiM`、拍手 `TCxwRNt4i8M`、意地 `CjwX3kyoSMU`、三日坊主 `loest-0CO7U`）も 12/27 に時間をあけて公開済み。これで 8 つの型がそろった。12/28 は ADOPTED.md の題材表の上から。12/27 夜、オーナー「全然面白くない」で最初の 8 案は取り下げ、恋・欲・自分の嫌なところの 8 本に差し替えた（動画は未制作）。 P01-A の図解はオーナーの指示で「レトロのまま、ふつうにわかりやすく」に変えた（ADOPTED.md）。

**12/27 12:00 JST、フック A の検証**　実装した：「なぜ、値上げしたら売れたのか」（P02-A、33.50 秒）の投稿版。値上げで客が増える結論から入ると理由への関心が続くという仮説。0〜2 秒は紙の値札が 34→39 ドルに変わり、客が一人増える。長い静止と末尾のループを修正した。検査した：[媒体の検査と目視の記録](../../promos/studio/styles/works/nine/REVIEW.md)。09:26:15 JST に YouTube API で [動画 PtqY8HJmhiM](https://www.youtube.com/shorts/PtqY8HJmhiM) の 12:00 JST 予約（privacy=private、publishAt=2026-12-27T03:00:00Z）を確認。[予約ログ](https://github.com/Guy0121/sns-automation-talk/actions/runs/52031162232)。12:04:10 JST に同じ動画IDの公開（privacy=public）を YouTube API で確認。[照合ログ](https://github.com/Guy0121/sns-automation-talk/actions/runs/52048023474)。未了：今回の耳での試聴と公開後の視聴指標。

**12/27 17:00 JST、フック B の検証**　「給料は同じなのに、なぜ損した気がする？」。実装した：同僚の給料との比較を、P01-A の救急の寸劇と調査の図にした（31.15 秒）。扱う仮説は、担架にいる給与明細が視聴を引くこと。冒頭 1.10 秒で明細がしぼむ。検査した：採用型の QA、全文字幕、静止とループ、目視。[検査記録](../../promos/studio/styles/works/pay-slip/REVIEW.md)。14:36:06 JST に YouTube API で [動画 JI1s-_B_irE](https://www.youtube.com/shorts/JI1s-_B_irE) の 17:00 JST 予約（privacy=private、publishAt=2026-12-27T08:00:00Z）を確認。[予約ログ](https://github.com/Guy0121/sns-automation-talk/actions/runs/52063512421)。17:04:13 JST に同じ動画IDの公開（privacy=public）を YouTube API で確認。[照合ログ](https://github.com/Guy0121/sns-automation-talk/actions/runs/52078710449)。未了：耳での試聴と公開後の視聴指標。

**12/28 17:00 JST、Codex・フック A**　「忘れられる失恋と、忘れられない失恋の違いは？」（P02-A、33.00 秒）。失恋により自分も見失うという結論を冒頭 2 秒で示す。1.23 秒で自分の切り抜きが消える。仮説は、その意外さが理由への関心をつなぐこと。採用型 QA・静止・ループ・目視を確認。[検査記録](../../promos/studio/styles/works/breakup-self/REVIEW.md)。14:21:36 JST に YouTube API で [動画 wsw53Blgfk0](https://www.youtube.com/shorts/wsw53Blgfk0) の 17:00 予約を確認（privacy=private、publishAt=2026-12-28T08:00:00Z）。[予約ログ](https://github.com/Guy0121/sns-automation-talk/actions/runs/52230720312)。17:03:48 JST に YouTube API で同じ動画IDの公開（privacy=public）を確認。[照合ログ](https://github.com/Guy0121/sns-automation-talk/actions/runs/52252841378)。未了：公開後の視聴指標、人の耳での試聴。

**12/30 17:00 JST、Codex・フック A**　「浮気した人は、また浮気するのか？」（P02-A、34.00 秒）。テーマは浮気後の次の交際。「浮気は、次も起きやすい」を先に言い、0.56 秒の「次も」で前の恋の箱を新居側に落とすと、割合の差と箱の行方が気になって視聴が続くという仮説。採用型QA・静止・ループ・全文字幕・目視を確認。[制作・検査記録](../../promos/studio/styles/works/relationship-baggage/REVIEW.md)。14:39:12 JST に YouTube API で [動画 gtE7AiQ41c4](https://www.youtube.com/shorts/gtE7AiQ41c4) の 17:00 予約を確認（privacy=private、publishAt=2026-12-30T08:00:00Z）。[予約ログ](https://github.com/Guy0121/sns-automation-talk/actions/runs/52688231507)。17:01:23 JST に同じ動画IDの公開（privacy=public）を YouTube API で確認。[照合ログ](https://github.com/Guy0121/sns-automation-talk/actions/runs/52707684498)。未了：人の耳での試聴、公開後の視聴指標。

**1/1 17:00 JST、Codex・フック A**　「褒めたら、気まずいのは誰？」（P02-A、32.50 秒）。テーマは褒め言葉を伝えるときの不安。最初のコマから帽子と赤い警報器を出し、0.57 秒の「迷惑」で警報が弾む。結論を 1.97 秒までに言い切ると、言う側の予想と相手の答えの差が気になって視聴が続くという仮説。採用型 QA・静止・ループ・全文字幕の検査、0〜32.48 秒の目視を確認。[制作・検査記録](../../promos/studio/styles/works/compliment-alarm/REVIEW.md)。14:30:30 JST に YouTube API で [動画 ujHwltMLPqk](https://www.youtube.com/shorts/ujHwltMLPqk) の 17:00 予約を確認（privacy=private、publishAt=2027-01-01T08:00:00Z）。[予約ログ](https://github.com/Guy0121/sns-automation-talk/actions/runs/53094651271)。未了　人の耳での試聴、公開の切り替わり、公開後の視聴指標。

**映像スタイルの声と音（2026-12-25）**：オーナー依頼で 3 種を削除し、残り 13 種に声・演技・曲・効果音の 3 パターン（39 本）を付けた。つないだ動画を非公開で投稿済み、オーナーの選択待ち。入口は `promos/studio/styles/README.md` の「声と音の 3 パターン」。Gemini の声は 1 日 100 回まで（`docs/runbooks/gemini-narration.md`）。

**映像スタイル 16 種（2026-12-24）**：オーナー依頼「比較して選びたいと思います。それぞれ8秒の動画を作って」「5種が終わったら残りも作り始めてね」「きちんと今後効率よく再現できるようにgithub上に整理しておいておいてね」。入口は `promos/studio/styles/README.md`。実装した：登録簿、共通部品（文字・質感・人物・切り抜き・手描き）、16 本の 8 秒試作、合成音、ひな形、検査。検査した：全 16 本の静止画の目視と `qa` 合格。16 本を 1 本（128 秒）につなぎ、非公開で投稿する（`queue/2026-12-24-style-reel`）。未了：耳での確認、オーナーの選択、選んだ型でのナレーションつき本編（声の時刻は未接続）。試作は投稿しない。

**studio-kit（2026-12-18）**：オーナー依頼「同じクオリティの動画を、他の AI でも、一式のパスを参照すれば全部が分かるように」。入口は `docs/studio-kit/README.md`（STORY・STORYBOARD・STYLE-E・STYLE-C・STYLE-D・SOUND・PIPELINE・QA・examples）。実装した：E の共通エンジン `promos/studio/engine/e/`、テンプレート `promos/studio/templates/E/`、自動チェッカー `promos/studio/check.py`、`make.py new/borrow-voice/check`、使用書。検査した：共通エンジン上で vox-obey の場面を変えずに動かして公開版と 24 コマで画素が一致（差 0.0）、テンプレートだけから作った `vox-handsome`（公開）が qa 合格。その後、`vox-conform` の第8場面と `vox-bystander` の全8場面を完成。両作とも check の全6項目と qa に合格し、退屈しない猿で公開済み（[同調実験](https://www.youtube.com/shorts/Smex-woyc0Q)・[傍観者効果](https://www.youtube.com/shorts/FWZG6sku53k)）。未了：C の共通エンジンとテンプレート、D の全編、音の耳での確認。

**未了・次にやること**
1. **移行の直後の状態**：2026-12-05 に移行した。移行先での確認は「実装した／検査した／未了」を `docs/vox-handover/MIGRATION.md` に分けて書いてある。
2. オーナーの作業：①この repo の Settings → Secrets and variables → Actions に `GEMINI_API_KEY` を追加 ② Gemini の前払い残高が足りているか確認（https://ai.studio/projects ） ③ 初めて作る動画の前に、音声の上限（今は 674 秒で余裕なし）を上げるか決める（承認はチャットで）。
3. オーナーの視聴の感想を受けて直す。直すときは、台本が変わるか（作り直しの費用が出る）を先に伝える。
4. 退屈しない猿チャンネルへの投稿：queue 方式（上のルール 6）。**2026-12-06：オーナーの依頼（「今まで作った動画を非公開で上げて」）で、8 作品を書き出して `queue/2026-12-06-vox-*` に入れた**（`enqueue_video.py` が x264 crf 26 で約 12〜19MB に再エンコード）。投稿は非公開、公開はオーナーが Studio で。結果は `state/` と下の記録、`docs/vox-handover/MIGRATION.md` を参照。新しい作品を入れるのは、オーナーが「上げて」と言ったときだけ。
5. 長尺版（2〜3 分・5 章）は、オーナーが望んだときだけ。

## 4. 作り方の最短（詳細は仕様書 §12）

```bash
bash promos/vox-shorts/fetch_fonts.sh                          # 一度だけ（Google Fonts。fonts/ は git 対象外）
python3 promos/vox-shorts/make.py new <slug> --title "題名"    # 雛形（draft-*.json、film/、print.json）
python3 promos/vox-shorts/make.py check <slug>                 # 依頼ファイルの検査・費用の見積もり（無料）
python3 promos/vox-shorts/make.py timing <slug> --provisional  # 仮タイミング（無料）
python3 promos/vox-shorts/make.py sheet <slug>                 # build/contact.png を目で見る
# 有料：draft-image-request.json → image-request.json、draft-narration-request.json → narration-request.json に名前を変え、
#       1 push に 1 つずつ main へ（上のルール 2・3）。結果は generated-images/ と narration/ に自動でコミットされる
git pull
python3 promos/vox-shorts/make.py prints <slug>                # 網点・ステッカー（print.json）
python3 promos/vox-shorts/make.py timing <slug>                # 実測タイミング
python3 promos/vox-shorts/make.py render <slug> [--film film2] # 約 3 分
python3 promos/vox-shorts/make.py qa <slug>                    # build/qa.json（-14 LUFS 前後、ピーク -1 dBFS 以下）
python3 scripts/make_vox_handover.py                           # 見本・WORKS.md を更新
```

必要な道具：Python 3（numpy、Pillow、scipy）、Node.js と Playwright（Chromium）、ffmpeg。クラウドのコンテナにはそろっている。コンテナは使われないまま時間がたつと消えるので、**コミットしていない作業と `out/` は失われる**。

## 5. 新しい作品を作るときの要点

- 台本は 9 行の型（問い → 意外な事実 → 出典 → 仕組み → 代償 → 証拠 → 結果 → 原理 → 静かな結び）。行数は増やしてよい（vox-concrete は 10 行、机は `desk:[3,3]`、`outro.fit` で終わりの引きの大きさを調整）。
- 部品はカタログ（仕様書 §6）から選ぶ。**カタログは道具箱であり、固定の絵コンテではない**。テーマ固有の図は、その作品の `film*/scenes.js` の中の関数で書く。
- 画像（4〜6 枚）は、先に台本を決めてから依頼する。届いたら**全部目で見る**。切り抜きに背景の影が残ったら、`generated-images/` は触らず `asset/<id>.rekey.png` に作り直して `print.json` の `src` を向ける（vox-concrete の例）。
- 数値・面積・地図は計算して描く。画像モデルに文字・数字・図表を描かせない。
- 各場面で、時刻は `s.line(i, 秒)`。遅すぎる配置は `make.py sheet` が止める。

## 6. 検査の合言葉

```bash
python3 -m unittest discover -s tests -v    # 全部通ること
python3 scripts/make_vox_bundle.py          # エンジン・仕様書を変えたら、バンドルを再生成（テストが古さを検出する）
python3 scripts/make_vox_handover.py        # 作品を作り直したら、見本と WORKS.md を再生成
```

迷ったら、仕様書 §14「失敗例と対策」を先に読む。同じ失敗を繰り返さないために、新しい失敗はそこに 1 行足す。
