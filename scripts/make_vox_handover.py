#!/usr/bin/env python3
"""Regenerate the facts part of docs/vox-handover/: WORKS.md (one section per finished film, read from the repo files) and,
when the local renders exist (promos/*/out is git-ignored), the preview copies in docs/vox-handover/previews/.
docs/vox-handover/README.md is hand-written. Run after rendering or changing a film:  python3 scripts/make_vox_handover.py
No network, no paid call."""
import json
import re
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs/vox-handover"
PREV = OUT / "previews"

# slug -> (film dir that produced the committed render, one-line theme, notes that no file records)
WORKS = [
    ("vox-sky", "film", "空はなぜ青いのか（夕焼けは赤いのに）",
     "最初の Vox 風。机版ではなく平らなコラージュ版。ここで作った机の紙 `generated-images/paper-bg.jpg` を全作品が使う。QA の記録ファイルなし。"),
    ("vox-greenland", "film2", "地図でグリーンランドがアフリカと同じ大きさに見えるのはなぜか（メルカトル図法）",
     "机版の基準作（お手本）。`film` は平らな初版。地図は Natural Earth をモーフ、ティソーの指示円。"),
    ("vox-comet", "film2", "飛行機の窓はなぜ丸いのか（コメット機の事故）",
     "`film` は初版。写真に ring、亀裂の写真の上に描く線、応力の流れの図。"),
    ("vox-night", "film2", "夜空はなぜ暗いのか（オルバースのパラドックス）",
     "パブリックドメインの肖像（ポー 1848）を `archival/` に。星・光が満ちる `s.anim`、赤方偏移の波。"),
    ("vox-signal", "film", "緑なのに、なぜ青信号か（色名と法令）",
     "信号の緑だけ 3 色目のインク（`--spot-hue/--spot-ink`）。色名の範囲の帯は模式図。"),
    ("vox-summit", "film", "宇宙にいちばん近い山頂（チンボラソ対エベレスト、WGS84 で距離を計算）",
     "写真を作り直した v2（`image-request-v2.json`）で再書き出し。v1 の 2 枚はコラージュ風の絵で採用しなかった。"),
    ("vox-hertz", "film", "日本の電気はなぜ東西で周波数が違うのか（50/60 Hz）",
     "日本を東西に塗り分けた地図、波の図。12/3 に残高切れ（HTTP 402）で止まり、12/5 にチャージ後に再実行して完成。"),
    ("vox-concrete", "film", "「何かを残したいんだよね」はなぜ浅く聞こえるのか（話の解像度）",
     "研究→切り口→台本の 3 段で作った最初の作品（`RESEARCH.md`）。v1（遠い・解釈レベル理論）→ v2（解像度、実験の手順、島田紳助の趣旨）→ v3（共感の例を戻す、付箋の再設計、机 3×3）。"),
    ("vox-mirror", "film", "鏡の自分はなぜ写真より盛れて見えるのか（向き・盛り・距離）",
     "オーナーのテスト依頼（2026-12-06）で作った、定期実行（`docs/runbooks/daily-vox.md`）の型の最初の 1 本。3 つの原因を研究の手順つきで。図は模式図、数値は出典の測定値のみ。投稿は非公開。"),
    ("vox-frozen", "film", "写真だけ残念に見えるのはなぜか（動き・写真ごとのばらつき・自撮りの距離・鏡の凝視）",
     "オーナーの指摘（2026-12-07：左右反転は決め手でなく、動きが大事）を受けて、vox-mirror を作り直した版。研究 4 本（Post 2012、Todorov & Porter 2014、Amirlak 2022、Caputo 2010）を手順つきで。投稿は公開（オーナー指示）。"),
    ("vox-onion", "film", "玉ねぎを切ると、なぜ涙が出るのか（専用の酵素と二段階の反応）",
     "毎日の定期実行（2026-12-07）の 1 本目。Imai ら 2002（Nature）と Eady ら 2008（Plant Physiology）。細胞の図・二段階の図・涙の図は模式図。投稿は公開。"),
    ("vox-moonface", "film", "月はなぜ、いつも同じ顔を向けるのか（潮汐固定）",
     "毎日の定期実行（2026-12-07）の 2 本目。公転の図（plate）、潮汐の膨らみ（誇張した模式図）、アポロ 11 号の反射板（AI 生成の再現イメージと明記）と年約 3.8 cm の後退。投稿は公開。"),
    ("vox-sixty", "film", "1時間はなぜ60分なのか（60進法とプトレマイオス）",
     "毎日の定期実行（2026-12-07）の 3 本目。約数は計算して描く。60 が選ばれた理由は確定していないので「理由の一つとされる」と言い分けた。投稿は公開。"),
    ("vox-index", "film", "プロより「何もしない」が勝つのはなぜか（インデックス投資）",
     "朝昼夜の運用の初回（2026-12-08 朝）。オーナー指定の候補から。SPIVA 2024、Sharpe 1991、Samuelson 1974、ボーグル 1976。「必勝法ではない」「投資の助言ではない」を台本・画面・説明文に入れた。投稿は公開。"),
    ("vox-ugly", "film", "「B専」は本当にいるのか（顔の好みの半分は個人差）",
     "朝昼夜の運用（2026-12-08 昼）。Hönekopp 2006（共通の好みと個人の好みはほぼ同じ重さ）と Germine 2015（双子、一致 48%、遺伝 22%）。実在の顔は出さず、模式の顔だけ。梨の切り抜きの緑を `asset/pears.rekey.png` で抜いた。投稿は公開。"),
    ("vox-vomit", "film", "酒を飲むと、なぜ吐くのか（アセトアルデヒドと二段階の分解）",
     "朝昼夜の運用（2026-12-08 夜）。昼の「B専」と分野をばらすため、候補表の「失恋」より先に作った。e-ヘルスネットと NIH（ジスルフィラム）。日本人の割合は確認できず使わない。「医療の助言ではない」「20歳未満の飲酒は禁止」を画面と説明文に。瓶の中の緑を `asset/bottle.rekey.png` で灰色に。投稿は公開。"),
    ("vox-bsen", "film", "なぜ「B専」は、崩れた顔に惹かれるのか（vox-ugly の作り直し）",
     "オーナーの指摘（2026-12-08「変にコンプライアンス重視して全然面白くない」「B専ってどんな人か、どのくらいいるか、なぜ好きになるのか」）で作り直した。定義→量→理由の順。新しい画像は作らず vox-ugly の写真を使い回し、有料はナレーションだけ。親の顔の刷り込み（2025 年の追試で否定）とトラウマ説（研究なし）は使わない。投稿は公開。"),
    ("vox-heartbreak", "film", "失恋すると、なぜ胸が痛いのか（痛み・渇望・偽薬・男女差）",
     "朝昼夜の運用（2026-12-09 朝）。深掘りの型（何か→どれくらい→なぜ→刺さる一言）の最初の回。Kross 2011、Fisher 2010、Koban 2017、Morris 2015。「11 週間で立ち直る」は資料ごとに人数が食い違うので使わない。割れたハートの切り抜きは緑の影が抜けず不採用。投稿は公開。"),
    ("vox-crash", "film", "暴落で消えたお金は、誰のポケットに入ったのか",
     "朝昼夜の運用（2026-12-09 昼）。企画メモ（`PLAN.md`）から作った最初の回。本音の疑問「私の損は誰かの儲け？」を主題に、値段は最後の 1 回で決まる仕組みを 1,000 株の計算例で見せる。2024-08-05 の過去最大の下げ（4,451 円）と翌日前場の戻し。「投資の助言ではない」を画面と説明文に。投稿は公開。"),
    ("vox-crash2", "film", "暴落で消えたお金は、誰のポケットに入ったのか（図解版）",
     "オーナー指摘（2026-12-09「解説が分かりづらい」「点が赤くなるだけでは何がどう減ったか分からない」）で図だけ作り直した版。日経平均の折れ線（8/2→8/5 の落差に −4,451 円、8/6 前引けの戻し）、100 株ずつの棒 10 本が 1 本の売買で 9 万円の線に切り落とされる（縦軸は 8 万円から、波線で省略を明示）。ナレーションは vox-crash の録音を流用（有料なし）。依頼は起動しない名前 `draft-narration-request.json` で置き、`vox.py` 用の `narration-request.json` はローカルだけ（.gitignore）。投稿は公開。"),
    ("vox-datsumo", "film", "脱毛サロンは、なぜ広告を出しまくって潰れるのか",
     "朝昼夜の運用（2026-12-09 夜）。企画メモから。前払いのお金を水槽で見せる（契約で一気に入る→施術で少しずつ出る→新規が止まると干上がり、未施術の約束だけ残る）。TSR の倒産件数と前払金被害約 30 万人、厚労省 2001 年通知（毛乳頭を光で壊すのは医師だけ）、2025 年の前払金保証制度。店名は出さない。機器の切り抜きの緑の影を `asset/device.rekey.png` で抜いた。投稿は公開。"),
    ("vox-iroke", "film", "色気の正体は、顔ではなかった",
     "朝昼夜の運用（2026-12-10 朝）。企画メモから。Hess 1965（瞳を大きくした写真が魅力的）、Kellerman 1989（2 分見つめ合う）、赤い服の効果（Elliot & Niesta 2008）はメタ分析で水増し・追試で再現されず、声の高さ（結果は一様でない）。瞳が興味で開く動き。スカーフの穴の緑を `asset/scarf.rekey.png` で抜いた。投稿は公開。"),
    ("vox-copy", "film", "「ピアノ売ってちょうだい」は、なぜ頭から消えないのか",
     "朝昼夜の運用（2026-12-10 昼）。企画メモから。タケモトピアノの CM（1997〜2023、年表の帯）、イヤーワーム 9 割以上（10 人の絵）、短い一部分のループ、韻で正確に聞こえる（McGlone 2000）、忘れようとすると逆効果・ガムで減る（レディング大学）。アイフルと「ハイカラ」は事実を確認できず使わない。ガムの銀紙の緑の映り込みを `asset/gum.rekey.png` で灰色に。投稿は公開。"),
    ("vox-copy2", "film", "「ピアノ売ってちょうだい」は、なぜ頭から消えないのか（ビート版）",
     "オーナー依頼（2026-12-10「ラップとかヒップホップレベルでリズミカルに」）で作ったビート版の最初の作品。`style: 'beat'`（ブーンバップ 92 BPM、hit・scratch・pop・swish・thud、カットのホイップと白フラッシュ、キックごとのバウンス、パンチ文字 `s.punch`、字幕が行ごとに弾む）と `style.json`（ナレーション 1.15 倍、行間 0.12〜0.28 秒）。録音と画像は vox-copy を流用（有料なし。依頼は `draft-narration-request.json`、`vox.py` 用の `narration-request.json` はローカルだけ）。投稿は公開。"),
    ("vox-lost", "film", "真面目に働いても、給料が30年上がらないのはなぜか（失われた30年）",
     "朝昼夜の運用（2026-12-10 夜）。ビート版を標準にした最初の新作。企画メモから。財務総研（1997 年がピーク、時給は +9%）、日経平均の 34 年ぶり更新（計算した棒）、デフレと値上げの回避（首藤若菜教授）、生産性 +40% と実質賃金 −2%（R. Katz の試算）。政党・政策は評価しない。字幕を最新 3 行までにするエンジン修正をこの作品で入れた。投稿は公開。"),
    ("vox-platonic", "film", "「プラトニックな関係」は、本当に成り立つのか",
     "朝昼夜の運用（2026-12-11 朝）、ビート版。企画メモから。『饗宴』のはしご（体から始まる、点が段を登る）、フィチーノと 1630 年代のイギリス（年表は手で間隔を詰め、波線で約 1800 年を省略）、Bleske-Rechek 2012（88 組、男性のほうが惹かれる、負担は得の 5 倍）。行が 9 つなので机は 3×3、引きは fit .72。投稿は公開。"),
    ("vox-trump", "film", "破産6回の男が、なぜ2度も大統領に？",
     "朝昼夜の運用（2026-12-11 昼）、ビート版。音ハメの作り直し（全体で 1 本の拍の格子、パンチ文字は 3 つで赤は答えの 1 語だけ）の最初の作品。企画メモから。経歴（1946・1983）、企業の破産法申請 6 回（PolitiFact）、アプレンティス初回シーズン平均 2,070 万人、2016 出口調査「変化」39% の 8 割超（100 マスの図）、得票数と選挙人を同じ物差しで、2016・2020・2024 の選挙人、Pew のヒスパニック系 28→36→48%。政治的な評価はしない（負けも同じ重さで出す）。投稿は公開。"),
    ("vox-voice", "film", "録音した自分の声は、なぜ気持ち悪いのか",
     "朝昼夜の運用（2026-12-11 夜）、ビート版。オーナー「ちゃんとクリックしたくなるようにしてね」を受けた最初の作品：題名は 1.4 の型（誰もがやったことが実は変）、0 フレーム目から全面の問い（cold open）。企画メモから。空気と骨の二つの道（横顔の図）、骨は低い音を運ぶ（周波数の棒、模式図）、録音で骨の分が切り落とされる、Holzman & Rousey 1966、Hughes & Harrison 2013（80 人、自分の声を知らせずに混ぜる、自分に高い点）。マイクの緑を `asset/mic.rekey.png` で灰色に。天気（vox-weather2026）は気象庁の秋のまとめを確認できず見送り。投稿は公開。"),
    ("vox-schaden", "film", "他人の不幸は、なぜ蜜の味なのか",
     "朝昼夜の運用（2026-12-12 朝）、ビート版、cold open。企画メモから。シャーデンフロイデ（損害＋喜び）、Takahashi ら 2009（Science、19 人、妬むほど前帯状皮質、妬んだ相手の不幸で線条体：散布図と 3 段の棒は模式図）、Cikara ら 2011（野球ファン、ライバルが別チームに負けても報酬の場所、反応が強いほどやじりたい）。この作品で `grow` の原点を棒自身の左端に直した（以前は紙の左端から滑ってきた）。はちみつのしずくの緑を `asset/honey.rekey.png` で金色に。天気は気象庁の秋のまとめを確認できず見送り。投稿は公開。"),
    ("vox-planefood", "film", "機内食は、なぜまずいのか",
     "朝昼夜の運用（2026-12-12 昼）、ビート版、cold open。企画メモから。機内の気圧は約 2,400 m 相当（富士山と同じ物差しの高度図）、Fraunhofer IBP（ルフトハンザの依頼、塩 20〜30%・甘 15〜20% 弱く、酸・苦は不変：同じ物差しで地上 100 の棒を削る）、乾燥で香りが届かない、Yan & Dando 2015（Cornell、85 dB で甘味が弱く、うま味は強く）、トマトジュース。投稿は公開。"),
    ("vox-names", "film", "人の名前だけ、なぜ思い出せないのか",
     "朝昼夜の運用（2026-12-12 夜）、ビート版、cold open。企画メモから。覚えている物の○×、McWeeny ら 1987（Baker さんより baker）、つながりの図（パン屋には 5 本、ベイカーさんは 0 本）、Young, Hay & Ellis 1985 の日誌（900 回以上、職業は分かるが名前が出ないは多く、逆はほぼ無い）、舌先現象は週に一度ほどで一番多いのは人の名前（A. S. Brown 1991）、Brenner 1973（輪になって読み上げ、自分の番の直前を覚えていない：8 人の輪の図）。投稿は公開。"),
    ("vox-jerk", "film", "寝る瞬間、なぜ体がビクッとなるのか",
     "朝昼夜の運用（2026-12-13 朝）、ビート版、cold open。企画メモから。入眠時ぴくつき（0.075〜0.25 秒を 1 秒の物差しで）、6〜7 割（10 人の図）、起きている→眠るで筋肉の力が抜ける線、脳が落ちていると読み違える説（線の跳ね）、Coolidge & Wynn 2006 の仮説（類人猿の寝床 10〜20 m を人の背と同じ物差しで）、194 人の調査（不安・ストレスで多い）。仮説は仮説と言い、医療の助言はしない。天気は気象庁の秋のまとめと理由の説明を確認できず見送り。投稿は公開。"),
    ("vox-dejavu", "film", "デジャヴは、なぜ起きるのか",
     "朝昼夜の運用（2026-12-13 昼）、ビート版、cold open。企画メモから。約 6 割が経験し若い人ほど多い（Brown 2003、年齢の棒は模式図）、疲れとストレス、Cleary ら 2012（ゲームで作った部屋、配置だけ同じ忘れた部屋を線で結ぶ）、Cleary & Claxton 2018（予感の自信は高いが当たりはふつう）、O'Connor ら 2021（記憶のくい違いの場所、2 つの箱がぶつかる）。前世などは扱わない。投稿は公開。"),
    ("vox-lottery", "film", "宝くじは、なぜ当たらないのに買うのか",
     "朝昼夜の運用（2026-12-13 夜）。NEXT-PLAN.md の新しい型の 1 本目：8 行・約 300 字、机 4×2、写真が見えたままの cold open（veil .45）、「つまり答えは、お金としては損」の行と答えのカード、専門用語なし、数字は 300 円・150 円・2,000 万の 3 つ、最後の場面で最初の写真に戻る。当せん金付証票法 第 5 条（当たりは売上の半分まで）、年末ジャンボ 1 等は 2,000 万枚に 1 枚、小さな確率を大きく感じる脳（模式図）。投稿は公開。"),
    ("vox-queue", "film", "隣のレジは、なぜ速く見えるのか",
     "朝昼夜の運用（2026-12-14 朝）、NEXT-PLAN の型。3 列ともたつく客、3 回の勝ち負けの例（あなたが 1 位は 1 回）、3 回に 2 回は負ける、道路の実験で 7 割が「隣が速い」（隣が少し遅い映像でも、車が抜いていく動き）、答えのカード、フォーク並びで運の差が消える。Hammack 2004、Redelmeier & Tibshirani 1999。投稿は公開。"),
    ("vox-beast", "film", "なぜ「美女と野獣」はいるのに、逆はいないのか",
     "朝昼夜の運用（2026-12-14 昼）。心理学に特化・オーナー指定の順の 1 本目、冒頭ささやき（hook_whisper）の 1 本目。45 か国 14,399 人の調査（Walter ら 2020：男は見た目・若さ、女は稼ぐ力を重く見る差がどの国でも残る、棒は模式図）、見た目で負けた男の別の武器（お金・地位・性格）、男性の採点では見た目が大きく効く、長く知り合うほど中身で決まる（Hunt ら 2015、交差する線は模式図）、答えのカード。「逆が実際に少ない」数のデータは無いので、印象と好みの差を分けて言う。投稿は公開。"),
    ("vox-firstsight", "film", "一目惚れと、時間をかけた恋は何が違うのか",
     "昼1・夜2の運用（2026-12-14 夜1、夜を 2 時間前倒しした最初の回）。心理学・オーナー指定の順の 2 本目、冒頭ささやき。約 400 人の出会いの瞬間（Zsok ら 2017：一目惚れの決め手は見た目、評価 1 段ごとにオッズ約 9 倍、親しさ・ずっと一緒にいたい気持ちは強くない、出会いのパーティーで両思いゼロ）、友達から始まると性格が似ていて見た目の釣り合いは弱い（Barelds & Barelds-Dijkstra 2007、Hunt ら 2015）、答えのカード「入り口が違う」、続いているカップルでは幸せさはほぼ同じ。棒とメーターは模式図。砂時計の切り抜きは緑の映り込みを抜いた asset/hourglass.rekey.png。投稿は公開。"),
    ("vox-marshmallow", "film", "我慢できる子は、本当に成功するのか",
     "昼1・夜2の運用（2026-12-14 夜2）。心理学・オーナー指定の順の 3 本目、冒頭ささやき。お菓子を一人で我慢できたらもう一つ（Mischel ら 1989）、長く待てた子ほど後の成績が良かった（棒は模式図）、900 人超のやり直しで差は小さく、家の豊かさ・もともとの学力をそろえるとさらに縮む（Watts ら 2018、縮む棒は模式図）、約束を破られた子は平均 3 分・守られた子は 12 分（Kidd ら 2013、28 人）、答えのカード「育った環境」。Watts への「統制しすぎ」批判があるので「ほとんどノー」「縮んだ」と言い、ゼロとは言わない。投稿は公開。"),
    ("vox-scent", "film", "好きな人の匂いは、なぜいい匂いなのか",
     "昼1・夜2の運用（2026-12-15 昼）。心理学・オーナー指定の順の 4 本目、冒頭ささやき。男性が 2 晩着た T シャツを女性が嗅ぐ実験（Wedekind ら 1995：免疫の遺伝子が違う人ほどいい匂い、今の・昔の恋人を思い出す）、大きな調べ直しではつながらない（Havlíček ら 2020 のメタ分析）、恋人のシャツで体が落ち着いたのは恋人の匂いだと気づいた人（Hofer ら 2018、Spengler ら 2026 も同じ傾向）、答えのカード「好きな人の匂いだと分かっているから」。棒はすべて模式図。2026 の研究で恋人の匂いのストレス低下は全体では再現しなかったので「落ち着く近道」とは言わない。ピルの話は入れない。投稿は公開。"),
    ("vox-jealous", "film", "浮気で許せないのは、男女で違うのか",
     "昼1・夜2の運用（2026-12-15 夜1）。心理学・オーナー指定の順の 5 本目、冒頭ささやき。6 万人超に 2 択（Frederick & Fales 2016：体の浮気がつらいのは男性 54%・女性 35%、数が増える棒）、体と心の帯（内訳は 2 択の残り）、研究者の説明（男は父親が分からない不安・女は相手を失う不安、Buss ら 1992）、別々に点数にすると男女とも両方に傷つく（DeSteno ら 2002、Harris 2003、棒は模式図）、答えのカード「どちらも許せない」。Buss の女性側の数字は確かめきれなかったので使わない。投稿は公開。"),
    ("vox-matching", "film", "人は、自分と釣り合う人を選ぶのか",
     "昼1・夜2の運用（2026-12-15 夜2）。心理学・オーナー指定の順の 6 本目、冒頭ささやき。くじで組ませたダンス（Walster ら 1966、752 人：また会いたいかは相手の見た目だけ、自分の見た目は関係なし）、現実のカップルは見た目が似ている（Feingold 1988）、ネットでは少し上に声をかけ上すぎると返事がない（Taylor ら 2011、模式図）、釣り合いは返事の結果（4 段の流れ）、答えのカード（価値観 r=.58・見た目 .39・性格 .08：Horwitz ら 2023、Feingold 1988）。学歴の数字は確かめきれず外した。投稿は公開。"),
    ("vox-spotlight", "film", "あなたの失敗、周りは覚えているのか",
     "昼1・夜2の運用（2026-12-16 昼）。心理学・オーナー指定の順の 7 本目、冒頭ささやき。恥ずかしい T シャツで教室へ（Gilovich ら 2000：本人の予想は約半分、実際に気づいたのはおよそ 2 割、棒は模式図）、スポットライトを倍明るく感じる（光の図は模式図）、人前の失敗で周りの評価を厳しく予想（Savitsky ら 2001、模式図）、あなたは失敗だけ・周りはほかの面も（✕と点の図）、答えのカード「ほとんど覚えていない」。元論文の細かい割合は原文で確かめられず「およそ」で言う。投稿は公開。"),
    ("vox-bridge", "film", "吊り橋で、恋は生まれるのか",
     "昼1・夜2の運用（2026-12-16 夜1）。心理学・オーナー指定の順の 8 本目、冒頭ささやき。揺れる高い吊り橋と頑丈な低い橋（Dutton & Aron 1974：電話は 18 人中 9 人 対 16 人中 2 人、点の図）、恐怖と恋のドキドキの取り違え、ドキドキすると魅力的な相手はもっと好かれ・そうでない相手はもっと嫌われる（White ら 1981、上下の棒は模式図）、印象を大きくするだけ（円の図）、答えのカード「魅力的に見える時だけ」。橋は本人が選んだ・男性の聞き手では差なし、は画面の出典に。投稿は公開。"),
    ("vox-jam", "film", "選択肢が多いと、なぜ選べないのか（新しい作り方の 1 本目）",
     "オーナー依頼（2026-12-16「一旦今までの作り方を忘れて超ハイクオリティな解説動画」）。机コラージュではなく `promos/studio/`（HTML/SVG＋GSAP を 1 本の止めたタイムラインで 60 fps に書き出し、効果音と曲は場面が書き出すイベントから Python で合成）。設計は `promos/studio/SPEC-vox-jam.md`。軌道で回るプロフィールカード、7 区切りの輪が手がかりで埋まる問いの欄（なぜ選べない？→犯人は多すぎ？→じゃあ、なぜ？→答え！）、回転台のジャム（Iyengar & Lepper 2000：買った割合は 10 分の 1、100 個の点）、24 人と 6 人の双子と満足のハート（D'Angelo & Toma 2017、追試では逆の結果も）、49 枚のタイルが平均の山になる（Scheibehenne ら 2010、ほぼ 0）、比べる線が絡む 6 枚と方位磁針（Chernev ら 2015）、答え「何で選ぶか」、物差しで並べ替え、最後のフレームが最初に戻るループ。曲は 120 BPM、Dm→E♭→F の転調。**未投稿**：ナレーション `vox-jam-v1` が HTTP 402（Gemini のプリペイド残高切れ、課金なし）。見本は声なし・推定タイミング（provisional）の仮版。"),
]


def load(path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return None


def sh(cmd):
    return subprocess.run(cmd, check=True, capture_output=True, text=True).stdout


def make_preview(slug):
    src = ROOT / f"promos/{slug}/out/{slug}.mp4"
    if not src.exists():
        return False
    dst = PREV / f"{slug}.mp4"
    if dst.exists() and dst.stat().st_mtime >= src.stat().st_mtime:   # already up to date: do not re-encode
        return True
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-vf", "scale=720:1280", "-c:v", "libx264", "-preset", "slow", "-crf", "27",
                    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-ar", "44100", "-movflags", "+faststart", str(dst)], check=True)
    contact = ROOT / f"promos/{slug}/build/qa_contact.png"
    if contact.exists():
        from PIL import Image
        Image.open(contact).convert("RGB").save(PREV / f"{slug}-contact.jpg", quality=82)
    return True


def section(slug, film, theme, notes):
    base = ROOT / f"promos/{slug}"
    nr = load(base / "narration-request.json") or {}
    nres = load(base / "narration/narration-result.json") or {}
    ir = load(base / "image-request.json") or {}
    ires = load(base / "generated-images/image-result.json") or {}
    qa = load(base / "build/qa.json")
    scenes = (base / film / "scenes.js").read_text(encoding="utf-8") if (base / film / "scenes.js").exists() else ""
    foot = re.search(r"foot:\s*'([^']*)'", scenes)
    comps = sorted(set(re.findall(r"\bH\.(\w+)\(", scenes)) | ({"sticky"} if "H.sticky" in scenes else set()))
    img = ires.get("images", {}) if isinstance(ires, dict) else {}
    usd = sum(v.get("estimated_usd", 0) for v in img.values())
    lines = nr.get("lines", [])
    L = [f"## {slug} — {theme}", "", notes, ""]
    L += ["| 項目 | 値 |", "|---|---|"]
    L += [f"| 書き出しに使った film | `promos/{slug}/{film}/`（`make.py render {slug}` は既定 `film`。机版は `--film film2`） |",
          f"| 台本・画像の依頼 | `promos/{slug}/narration-request.json`（{nr.get('request_id')}）、`promos/{slug}/image-request.json`（{ir.get('request_id')}） |",
          f"| 生成物（コミット済み） | `promos/{slug}/narration/narration.wav`、`promos/{slug}/generated-images/` |"]
    if qa:
        L.append(f"| 検査（`make.py qa`） | {qa['duration']:.1f} 秒、{qa['width']}×{qa['height']}、{qa['fps']} fps、{qa['loudness_lufs']} LUFS、ピーク {qa['true_peak_dbfs']} dBFS、{'合格' if qa.get('pass') else '不合格'} |")
    else:
        L.append("| 検査 | 記録なし |")
    if nres.get("wav_seconds"):
        L.append(f"| 音声の実測 | {nres.get('wav_seconds')} 秒（声 {nr.get('voice')}） |")
    L.append(f"| 画像 | {len(img)} 枚、約 {usd:.2f} ドル（{', '.join(img) or 'なし'}） |")
    if (PREV / f"{slug}.mp4").exists():
        L.append(f"| 見本 | [previews/{slug}.mp4](previews/{slug}.mp4)（720×1280、確認用の縮小版）" + (f"、[一覧画像](previews/{slug}-contact.jpg)" if (PREV / f"{slug}-contact.jpg").exists() else "") + " |")
    L.append(f"| 使った部品 | {', '.join('`' + c + '`' for c in comps) or '—'} |")
    if foot:
        L.append("| 画面の出典 | " + re.sub(r"<br>", " ／ ", foot.group(1)) + " |")
    L += ["", "台本（ナレーションの全文）:", ""]
    L += [f"{i + 1}. {ln['text']}" for i, ln in enumerate(lines)]
    L += [""]
    return "\n".join(L)


def main():
    PREV.mkdir(parents=True, exist_ok=True)
    made = [s for s, *_ in WORKS if make_preview(s)]
    out = ["# 作品一覧（自動生成）", "",
           "`python3 scripts/make_vox_handover.py` が、各 `promos/vox-*/` のファイルから作る。手で編集しない。手書きの説明は README.md。",
           "見本の動画は確認用の縮小版。本番の書き出し（1080×1920）は、コミット済みの入力から `make.py render <slug>` で同じものが作れる（約 3 分）。", ""]
    out += [section(*w) for w in WORKS]
    (OUT / "WORKS.md").write_text("\n".join(out) + "\n", encoding="utf-8")
    print("wrote WORKS.md; previews rebuilt for:", ", ".join(made) or "none (no local renders)")


if __name__ == "__main__":
    main()
