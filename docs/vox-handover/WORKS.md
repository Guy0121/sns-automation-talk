# 作品一覧（自動生成）

`python3 scripts/make_vox_handover.py` が、各 `promos/vox-*/` のファイルから作る。手で編集しない。手書きの説明は README.md。
見本の動画は確認用の縮小版。本番の書き出し（1080×1920）は、コミット済みの入力から `make.py render <slug>` で同じものが作れる（約 3 分）。

## vox-sky — 空はなぜ青いのか（夕焼けは赤いのに）

最初の Vox 風。机版ではなく平らなコラージュ版。ここで作った机の紙 `generated-images/paper-bg.jpg` を全作品が使う。QA の記録ファイルなし。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-sky/film/`（`make.py render vox-sky` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-sky/narration-request.json`（vox-sky-v1）、`promos/vox-sky/image-request.json`（vox-sky-parts-v1） |
| 生成物（コミット済み） | `promos/vox-sky/narration/narration.wav`、`promos/vox-sky/generated-images/` |
| 検査 | 記録なし |
| 音声の実測 | 46.45 秒（声 Charon） |
| 画像 | 6 枚、約 0.20 ドル（paper-bg, sky-photo, sunset-photo, prism-photo, journal, globe） |
| 見本 | [previews/vox-sky.mp4](previews/vox-sky.mp4)（720×1280、確認用の縮小版） |
| 使った部品 | — |

台本（ナレーションの全文）:

1. 空は、なぜ青いのでしょうか。夕焼けは、赤いのに。
2. この謎に、数式で答えを出したのは、千八百七十一年の、一本の論文でした。
3. 書いたのは、のちのレイリーきょう。
4. 光は、空気の粒にぶつかると、散らばります。
5. 波の短い青は、波の長い赤より、およそ六倍も、散らばりやすい。
6. だから昼間は、散らばった青い光が、空いっぱいに広がります。
7. ところが夕方、太陽の光は、地平線すれすれから届きます。
8. 通り抜ける空気は、真上からの、数十倍。青は、途中で散りきってしまう。
9. 残った赤だけが、目に届く。それが、夕焼けの色です。

## vox-greenland — 地図でグリーンランドがアフリカと同じ大きさに見えるのはなぜか（メルカトル図法）

机版の基準作（お手本）。`film` は平らな初版。地図は Natural Earth をモーフ、ティソーの指示円。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-greenland/film2/`（`make.py render vox-greenland` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-greenland/narration-request.json`（vox-greenland-v1）、`promos/vox-greenland/image-request.json`（vox-greenland-parts-v1） |
| 生成物（コミット済み） | `promos/vox-greenland/narration/narration.wav`、`promos/vox-greenland/generated-images/` |
| 検査 | 記録なし |
| 音声の実測 | 50.33 秒（声 Charon） |
| 画像 | 5 枚、約 0.17 ドル（compass-chart, ship, ice, savanna, orange-peel） |
| 見本 | [previews/vox-greenland.mp4](previews/vox-greenland.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-greenland-contact.jpg) |
| 使った部品 | `arrow`, `clipping`, `cover`, `hand`, `leader`, `loop`, `map`, `mono`, `numeral`, `print`, `ring`, `serif`, `sheet`, `squares`, `tab`, `table`, `tape` |
| 画面の出典 | 地図データ：Natural Earth（PD）　面積：アフリカ3037万km²／グリーンランド216万km² ／ 写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 地図で見ると、グリーンランドは、アフリカとほぼ同じ大きさです。
2. でも実際の面積は、アフリカのほうが、およそ十四倍も大きい。
3. 犯人は、千五百六十九年に作られた、メルカトル図法。
4. 船乗りのための地図でした。コンパスの角度を変えずに進む航路が、まっすぐの線になる。
5. その代わりに、北や南へ行くほど、陸地を大きく引き伸ばします。
6. 北緯六十度では、面積がおよそ四倍。北緯八十度では、三十倍を超えます。
7. だから、北の果てのグリーンランドは、実物よりずっと大きく描かれるのです。
8. 丸い地球を平らな紙にすると、どこかが必ず、ゆがみます。
9. 地図は、何かを正しく見せるために、何かを、ゆがめているのです。

## vox-comet — 飛行機の窓はなぜ丸いのか（コメット機の事故）

`film` は初版。写真に ring、亀裂の写真の上に描く線、応力の流れの図。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-comet/film2/`（`make.py render vox-comet` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-comet/narration-request.json`（vox-comet-v1）、`promos/vox-comet/image-request.json`（vox-comet-parts-v1） |
| 生成物（コミット済み） | `promos/vox-comet/narration/narration.wav`、`promos/vox-comet/generated-images/` |
| 検査 | 記録なし |
| 音声の実測 | 51.12 秒（声 Charon） |
| 画像 | 5 枚、約 0.17 ドル（airliner, square-window, oval-window, crack, sea） |
| 見本 | [previews/vox-comet.mp4](previews/vox-comet.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-comet-contact.jpg) |
| 使った部品 | `clipping`, `cover`, `hand`, `map`, `mapDefs`, `mono`, `numeral`, `pin`, `print`, `ring`, `rule`, `sans`, `serif`, `sheet`, `stamp`, `sticky`, `timeline` |
| 画面の出典 | 出典：FAA Lessons Learned（Comet 1）、英国の事故調査報告（HMSO, 1955） ／ 写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 飛行機の窓は、なぜ丸いのか。
2. その理由は、七十年あまり前の、二つの墜落事故にあります。
3. 千九百五十四年。世界初のジェット旅客機コメットが、三か月のうちに二機、空の上で、ばらばらになりました。
4. 原因を探るため、イギリスの研究所は、機体を丸ごと、水槽に沈めました。
5. 水の圧力で、離陸と着陸を、何千回もくり返す。飛行を、まねしたのです。
6. すると、四角い窓の角から、ひびが走りました。
7. 角があると、そこに力が集まる。くり返されるうちに金属が疲れて、裂けるのです。
8. それ以来、旅客機の窓は、角のない、丸い形になりました。
9. あの丸い窓は、事故から学んだ形なのです。

## vox-night — 夜空はなぜ暗いのか（オルバースのパラドックス）

パブリックドメインの肖像（ポー 1848）を `archival/` に。星・光が満ちる `s.anim`、赤方偏移の波。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-night/film2/`（`make.py render vox-night` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-night/narration-request.json`（vox-night-v1）、`promos/vox-night/image-request.json`（vox-night-parts-v1） |
| 生成物（コミット済み） | `promos/vox-night/narration/narration.wav`、`promos/vox-night/generated-images/` |
| 検査 | 記録なし |
| 音声の実測 | 56.65 秒（声 Charon） |
| 画像 | 4 枚、約 0.13 ドル（night-sky, forest, telescope, deep-field） |
| 見本 | [previews/vox-night.mp4](previews/vox-night.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-night-contact.jpg) |
| 使った部品 | `clipping`, `cover`, `hand`, `loop`, `mono`, `numeral`, `plate`, `print`, `sticky`, `tab`, `tape` |
| 画面の出典 | 出典：E. A. Poe『Eureka』(1848)、H. W. M. Olbers (1823)、Planck 2018 ／ ポーの写真：1848年（PD）　その他の写真：AI生成イメージ（Gemini）を網点加工 |

台本（ナレーションの全文）:

1. 宇宙に星が無数にあるなら、夜空は、なぜ暗いのでしょうか。
2. どの方向を見ても、視線の先には、いつか必ず星があるはず。
3. それなら夜空は、太陽の表面のように、まぶしく光っていても、おかしくない。
4. この矛盾は、オルバースのパラドックスと呼ばれ、長く天文学者を悩ませました。
5. 千八百四十八年。答えに近づいたのは、作家の、エドガー・アラン・ポーでした。
6. 遠すぎる星の光は、まだ、ここに届いていないのではないか。
7. いまの答えも、その方向です。宇宙には、およそ百三十八億年前という、始まりがある。
8. それより遠くの光は、まだ届かない。しかも宇宙が膨らむせいで、遠い光ほど、弱く引き伸ばされる。
9. 夜空の暗さは、宇宙に始まりがあったことを、静かに物語っているのです。

## vox-signal — 緑なのに、なぜ青信号か（色名と法令）

信号の緑だけ 3 色目のインク（`--spot-hue/--spot-ink`）。色名の範囲の帯は模式図。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-signal/film/`（`make.py render vox-signal` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-signal/narration-request.json`（vox-signal-v1）、`promos/vox-signal/image-request.json`（vox-signal-parts-v1） |
| 生成物（コミット済み） | `promos/vox-signal/narration/narration.wav`、`promos/vox-signal/generated-images/` |
| 検査 | 記録なし |
| 音声の実測 | 60.96 秒（声 Charon） |
| 画像 | 4 枚、約 0.13 ドル（signal-green, signal-1930, aoringo, leaves） |
| 見本 | [previews/vox-signal.mp4](previews/vox-signal.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-signal-contact.jpg) |
| 使った部品 | `clipping`, `cover`, `hand`, `map`, `mono`, `numeral`, `pin`, `print`, `rule`, `sans`, `serif`, `sheet`, `stamp`, `sticky`, `tab`, `tape`, `wobble` |
| 画面の出典 | 出典：道路交通法施行令（青色の灯火）、各県警察・交通安全団体の信号機の歴史の解説 ／ 色の帯は模式図　写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 信号の「青」は、どう見ても緑色です。なのに、なぜ青と呼ぶのでしょうか。
2. 日本で最初の電気式の信号機は、千九百三十年、東京の日比谷の交差点に置かれました。
3. アメリカ製で、色は赤、黄、そして緑。当時の決まりでも「緑信号」と書かれていました。
4. ところが人々は、その緑の光を、青信号と呼びました。
5. 日本語の「青」は、もともと緑まで含む言葉です。青葉、青りんご、青虫。どれも緑色です。
6. 千九百四十七年。呼び名に合わせて、法令のほうが「青色」に書き換えられました。
7. 色は変えずに、言葉のほうを変えたのです。
8. さらに千九百七十三年。国際的に緑と認められる範囲で、できるだけ青に近い色にすると決めました。
9. 青信号は、日本語の「青」の広さが、交差点に残した色なのです。

## vox-summit — 宇宙にいちばん近い山頂（チンボラソ対エベレスト、WGS84 で距離を計算）

写真を作り直した v2（`image-request-v2.json`）で再書き出し。v1 の 2 枚はコラージュ風の絵で採用しなかった。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-summit/film/`（`make.py render vox-summit` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-summit/narration-request.json`（vox-summit-v1）、`promos/vox-summit/image-request.json`（vox-summit-parts-v1） |
| 生成物（コミット済み） | `promos/vox-summit/narration/narration.wav`、`promos/vox-summit/generated-images/` |
| 検査 | 記録なし |
| 音声の実測 | 56.06 秒（声 Charon） |
| 画像 | 3 枚、約 0.10 ドル（chimborazo, everest, earth-limb） |
| 見本 | [previews/vox-summit.mp4](previews/vox-summit.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-summit-contact.jpg) |
| 使った部品 | `cover`, `hand`, `leader`, `map`, `mono`, `numeral`, `pin`, `print`, `sans`, `serif`, `sheet`, `stamp`, `sticky`, `table`, `tape` |
| 画面の出典 | 出典：NOAA「Earth\ |

台本（ナレーションの全文）:

1. 地球でいちばん宇宙に近い山頂は、どこでしょう。エベレストではありません。
2. エベレストは、海面からの高さなら世界一。八千八百四十八メートルです。
3. でも、地球の中心から測ると、もっと遠い山頂があります。
4. 南米エクアドルの火山、チンボラソ。高さは、六千二百六十三メートルしかありません。
5. 秘密は、地球の形です。地球は回っているので、赤道のあたりが少し、ふくらんでいます。
6. 赤道までの半径は、北極までより、およそ二十一キロも長いのです。
7. チンボラソは、赤道のすぐ近く。ふくらみの、てっぺんに立っています。
8. その山頂は、地球の中心から六千三百八十四キロ。エベレストより、およそ二キロ遠いのです。
9. どの物差しで測るかで、世界一は入れ替わるのです。

## vox-hertz — 日本の電気はなぜ東西で周波数が違うのか（50/60 Hz）

日本を東西に塗り分けた地図、波の図。12/3 に残高切れ（HTTP 402）で止まり、12/5 にチャージ後に再実行して完成。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-hertz/film/`（`make.py render vox-hertz` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-hertz/narration-request.json`（vox-hertz-v1）、`promos/vox-hertz/image-request.json`（vox-hertz-parts-v1） |
| 生成物（コミット済み） | `promos/vox-hertz/narration/narration.wav`、`promos/vox-hertz/generated-images/` |
| 検査 | 記録なし |
| 音声の実測 | 61.0 秒（声 Charon） |
| 画像 | 4 枚、約 0.13 ドル（dynamo, pylons, bulb, converter） |
| 見本 | [previews/vox-hertz.mp4](previews/vox-hertz.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-hertz-contact.jpg) |
| 使った部品 | `bars`, `clipping`, `cover`, `hand`, `leader`, `map`, `mono`, `numeral`, `print`, `sans`, `serif`, `sheet`, `stamp`, `sticky`, `tab`, `tape` |
| 画面の出典 | 出典：電気学会『電気技術史』第83号（2020）「日本に50Hzと60Hzとが並存する理由」、資源エネルギー庁・電力広域的運営推進機関の資料 ／ 境界線はおおよそ　地図データ：Natural Earth（PD）　写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 日本の電気は、東と西で違います。東は五十ヘルツ、西は六十ヘルツ。
2. 一つの国の中で、電気の周波数が二つに分かれている。世界でも珍しい国です。
3. 始まりは明治。千八百九十五年、東京電灯が、ドイツ製の発電機で送電を始めます。五十ヘルツでした。
4. いっぽう大阪電灯は、千八百九十七年、アメリカ製の発電機を入れます。こちらは六十ヘルツでした。
5. 町ごとに電気が広がるほど、機械が増えて、もう揃えられなくなりました。
6. その重さが見えたのは、二千十一年。東日本大震災のときです。
7. 西から東へ送れる電気は、周波数を変える設備を通る、およそ百万キロワットまででした。
8. いまは設備を増やし、二百十万キロワットまで送れるようになっています。
9. 百三十年前の、発電機の買い物が、いまも日本の電気を、二つに分けているのです。

## vox-concrete — 「何かを残したいんだよね」はなぜ浅く聞こえるのか（話の解像度）

研究→切り口→台本の 3 段で作った最初の作品（`RESEARCH.md`）。v1（遠い・解釈レベル理論）→ v2（解像度、実験の手順、島田紳助の趣旨）→ v3（共感の例を戻す、付箋の再設計、机 3×3）。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-concrete/film/`（`make.py render vox-concrete` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-concrete/narration-request.json`（vox-concrete-v3）、`promos/vox-concrete/image-request.json`（vox-concrete-parts-v2） |
| 生成物（コミット済み） | `promos/vox-concrete/narration/narration.wav`、`promos/vox-concrete/generated-images/` |
| 検査 | 記録なし |
| 音声の実測 | 85.64 秒（声 Charon） |
| 画像 | 5 枚、約 0.17 ドル（road, cinnamon, pond, prom, mic） |
| 見本 | [previews/vox-concrete.mp4](previews/vox-concrete.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-concrete-contact.jpg) |
| 使った部品 | `clipping`, `hand`, `mono`, `plate`, `print`, `rule`, `sans`, `serif`, `sheet`, `stamp`, `sticky`, `tab` |
| 画面の出典 | 出典：Stephens, Silbert & Hasson (2010, PNAS)、González et al. (2006, NeuroImage)、Rozenblit & Keil (2002, Cognitive Science)、島田紳助『自己プロデュース力』(2009) の趣旨（要約） ／ 図は模式図、例文と一部の単語は例　写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 「死ぬまでに、何かを残したいんだよね」。そう言われると、なぜか浅く感じる。なぜでしょうか。
2. 話の解像度が、低いからです。「何か」には、何も映っていません。
3. 島田紳助さんも、うまい話は、聞き手の頭の中に映像を作る、という趣旨のことを語っています。
4. これは、脳でも確かめられています。プリンストン大学で、ある女性が、高校のプロムの思い出を、台本なしで語り、その脳を測りました。
5. その録音を十一人に聞かせると、聞き手の脳は、少し遅れて、話し手と同じように動いたのです。
6. しかも、話をよく理解できた人ほど、その重なりは大きかった。体験の話は、聞き手の脳を、話し手の脳に重ねていきます。
7. 単語ひとつでも、脳は動きます。スペインの研究チームの実験では、「シナモン」という文字を読むだけで、においを扱う場所が働きました。
8. 「嫌いなところがある」「具体的には？」。説明させると、わかったつもりは崩れます。
9. これは、実験でも確かめられています。ファスナーの仕組みを「わかる」と答えた人も、説明を書かせると、自信を下げました。
10. だから、「何かを残したい」ではなく、「いつ、どこで、何を見て、そう思ったか」を話す。それが、相手の頭に、映像を作ります。

## vox-mirror — 鏡の自分はなぜ写真より盛れて見えるのか（向き・盛り・距離）

オーナーのテスト依頼（2026-12-06）で作った、定期実行（`docs/runbooks/daily-vox.md`）の型の最初の 1 本。3 つの原因を研究の手順つきで。図は模式図、数値は出典の測定値のみ。投稿は非公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-mirror/film/`（`make.py render vox-mirror` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-mirror/narration-request.json`（vox-mirror-v1）、`promos/vox-mirror/image-request.json`（vox-mirror-parts-v1） |
| 生成物（コミット済み） | `promos/vox-mirror/narration/narration.wav`、`promos/vox-mirror/generated-images/` |
| 検査 | 記録なし |
| 音声の実測 | 70.51 秒（声 Charon） |
| 画像 | 3 枚、約 0.10 ドル（hero-photo, phone, handmirror） |
| 見本 | [previews/vox-mirror.mp4](previews/vox-mirror.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-mirror-contact.jpg) |
| 使った部品 | `clipping`, `cover`, `hand`, `leader`, `mono`, `numeral`, `print`, `rule`, `sans`, `serif`, `sheet`, `stamp`, `sticky` |
| 画面の出典 | 出典：Mita, Dermer & Knight (1977, J. Personality and Social Psychology)、Epley & Whitchurch (2008, Personality and Social Psychology Bulletin)、Amirlak ら (2022, Plastic and Reconstructive Surgery：30人を約30cm・約46cm・約150cmで撮影し比較) ／ 図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 鏡の中の自分は、イケている。なのに写真だと、なぜか残念です。
2. 原因は、目のせいではありません。犯人は、三つあります。
3. 一つ目は、向き。鏡の顔は左右が逆で、ほかの人が見るのは、写真と同じ向きです。
4. 千九百七十七年、ミタらは、自分の顔写真を二枚、見せました。正しい向きと、反転です。
5. 好んだのは、本人が反転、親しい人は正しい向き。人は、見慣れた顔が好きなのです。
6. 二つ目は、盛り。二千八年の実験で、人は、少し魅力的に加工した自分の顔を、自分だと選びがちでした。
7. 三つ目は、距離。三十センチで撮ると、百五十センチより、鼻が平均六・四パーセント長く、あごが約十二パーセント短く写りました。
8. つまり鏡は、見慣れた向きで、少し盛った顔を見せています。写真は、そのどちらもしません。
9. 写真が残念なのではありません。鏡の中のあなたに、慣れすぎているだけです。

## vox-frozen — 写真だけ残念に見えるのはなぜか（動き・写真ごとのばらつき・自撮りの距離・鏡の凝視）

オーナーの指摘（2026-12-07：左右反転は決め手でなく、動きが大事）を受けて、vox-mirror を作り直した版。研究 4 本（Post 2012、Todorov & Porter 2014、Amirlak 2022、Caputo 2010）を手順つきで。投稿は公開（オーナー指示）。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-frozen/film/`（`make.py render vox-frozen` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-frozen/narration-request.json`（vox-frozen-v1）、`promos/vox-frozen/image-request.json`（vox-frozen-parts-v1） |
| 生成物（コミット済み） | `promos/vox-frozen/narration/narration.wav`、`promos/vox-frozen/generated-images/` |
| 検査 | 記録なし |
| 音声の実測 | 64.29 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（camera, strip） |
| 見本 | [previews/vox-frozen.mp4](previews/vox-frozen.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-frozen-contact.jpg) |
| 使った部品 | `clipping`, `cover`, `hand`, `leader`, `mono`, `numeral`, `print`, `sans`, `sheet`, `sticky` |
| 画面の出典 | 出典：Post ら (2012, Frontiers in Psychology)、Todorov & Porter (2014, Psychological Science)、Amirlak ら (2022, Plastic and Reconstructive Surgery：30人を約30cm・約46cm・約150cmで撮影し比較)、Caputo (2010, Perception) ／ 図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 実物は普通なのに、写真だと、なぜか残念に見える。気のせいではありません。
2. 二千十二年の実験で、人は、動画のほうを、切り出した静止画より、好印象だと評価しました。
3. コマを並べ替えて動きを壊すと、効果は弱まりました。
4. 写真は、動くあなたの、たまたま半目になった一コマかもしれません。
5. しかも、同じ人の写真どうしでも、印象のばらつきは、別の人との差と、同じくらい大きいことがあります。
6. 自撮りは近すぎます。三十センチで撮ると、百五十センチより、鼻は平均六・四パーセント長く、あごは約十二パーセント短く写りました。
7. では、鏡を長く見つめて歪んで見えるのは、真実でしょうか。
8. 薄暗い部屋で十分間見つめると、六十六パーセントが、顔が大きく変わって見えたと答えました。
9. 写真も、見つめた鏡も、あなたのすべてではありません。動くあなたが、実物です。

## vox-onion — 玉ねぎを切ると、なぜ涙が出るのか（専用の酵素と二段階の反応）

毎日の定期実行（2026-12-07）の 1 本目。Imai ら 2002（Nature）と Eady ら 2008（Plant Physiology）。細胞の図・二段階の図・涙の図は模式図。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-onion/film/`（`make.py render vox-onion` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-onion/narration-request.json`（vox-onion-v1）、`promos/vox-onion/image-request.json`（vox-onion-parts-v1） |
| 生成物（コミット済み） | `promos/vox-onion/narration/narration.wav`、`promos/vox-onion/generated-images/` |
| 検査（`make.py qa`） | 54.2 秒、1080×1920、30/1 fps、-14.1 LUFS、ピーク -1.2 dBFS、合格 |
| 音声の実測 | 58.68 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（onion, whole） |
| 見本 | [previews/vox-onion.mp4](previews/vox-onion.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-onion-contact.jpg) |
| 使った部品 | `clipping`, `cover`, `hand`, `mono`, `print`, `sans`, `sheet`, `sticky` |
| 画面の出典 | 出典：Imai ら (2002, Nature 419:685)、Eady ら (2008, Plant Physiology) ／ 図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 玉ねぎを切ると、なぜ涙が出るのでしょう。辛いものを食べても、泣かないのに。
2. 実は玉ねぎは、切られた瞬間に、目を刺激する気体を作り出しています。
3. 二千二年、日本の研究チームが、その仕組みを科学誌ネイチャーに報告しました。
4. 細胞の中で、材料と、それを分解する酵素は、別々の場所にしまわれています。
5. 包丁で細胞が壊れると、両者が混ざり、まず不安定な物質ができます。
6. ここまでは知られていました。新しかったのは、その先に、涙の素だけを作る専用の酵素があったことです。
7. できた気体が目に届くと、刺激を受けた目は、涙を出します。
8. 二千八年には、この酵素の働きを抑えた玉ねぎで、涙の素が大きく減ったと報告されました。
9. 玉ねぎの涙は、切られた瞬間に始まる、二段階の化学反応だったのです。

## vox-moonface — 月はなぜ、いつも同じ顔を向けるのか（潮汐固定）

毎日の定期実行（2026-12-07）の 2 本目。公転の図（plate）、潮汐の膨らみ（誇張した模式図）、アポロ 11 号の反射板（AI 生成の再現イメージと明記）と年約 3.8 cm の後退。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-moonface/film/`（`make.py render vox-moonface` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-moonface/narration-request.json`（vox-moonface-v1）、`promos/vox-moonface/image-request.json`（vox-moonface-parts-v1） |
| 生成物（コミット済み） | `promos/vox-moonface/narration/narration.wav`、`promos/vox-moonface/generated-images/` |
| 検査（`make.py qa`） | 63.1 秒、1080×1920、30/1 fps、-14.0 LUFS、ピーク -1.4 dBFS、合格 |
| 音声の実測 | 68.05 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（moon, reflector） |
| 見本 | [previews/vox-moonface.mp4](previews/vox-moonface.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-moonface-contact.jpg) |
| 使った部品 | `cover`, `hand`, `mono`, `numeral`, `plate`, `print`, `sans`, `sheet`, `stamp`, `sticky` |
| 画面の出典 | 出典：NASA Goddard / JPL（月レーザー測距、アポロ11号の反射板 1969年、後退は年約3.8cm）。自転・公転の周期は約27.3日 ／ 図は模式図。写真：AI生成イメージ（Gemini、反射板は再現）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 月は、いつも同じ顔を地球に向けています。裏側の大部分は、地上からは見えません。
2. でも月は、回っていないわけではありません。約二十七日で一回、自転しています。
3. 地球の周りを回る公転も、同じ約二十七日。二つの周期が、ぴったりそろっているのです。
4. 原因は、地球の引力です。月は、地球側と反対側に、わずかに引き伸ばされています。
5. その膨らみに引力がブレーキをかけ、月の自転は、長い時間をかけて遅くなりました。
6. 自転と公転がそろったところで、落ち着きます。これを、潮汐固定と呼びます。
7. 千九百六十九年、アポロ十一号は月面に反射板を置きました。地球からレーザーを当て、往復の時間で距離を測ります。
8. わかったのは、月が一年に約三・八センチずつ、地球から遠ざかっていることでした。
9. 月がいつも同じ顔なのは、偶然ではありません。引力が、長い時間をかけて作った形なのです。

## vox-sixty — 1時間はなぜ60分なのか（60進法とプトレマイオス）

毎日の定期実行（2026-12-07）の 3 本目。約数は計算して描く。60 が選ばれた理由は確定していないので「理由の一つとされる」と言い分けた。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-sixty/film/`（`make.py render vox-sixty` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-sixty/narration-request.json`（vox-sixty-v1）、`promos/vox-sixty/image-request.json`（vox-sixty-parts-v1） |
| 生成物（コミット済み） | `promos/vox-sixty/narration/narration.wav`、`promos/vox-sixty/generated-images/` |
| 検査（`make.py qa`） | 54.6 秒、1080×1920、30/1 fps、-14.0 LUFS、ピーク -1.3 dBFS、合格 |
| 音声の実測 | 58.93 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（astrolabe, watch） |
| 見本 | [previews/vox-sixty.mp4](previews/vox-sixty.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-sixty-contact.jpg) |
| 使った部品 | `clipping`, `cover`, `hand`, `mono`, `print`, `sans`, `serif`, `sheet`, `stamp`, `sticky`, `timeline` |
| 画面の出典 | 出典：NIST（時間の単位の歴史）、Scientific American、Live Science。60が選ばれた理由は確定していない（割り切りやすさは有力な説明） ／ 約数は計算。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 一日は二十四時間、一時間は六十分。なぜ、十や百ではないのでしょう。
2. 理由の一つとされるのが、割り切りやすさ。六十は、二でも、三でも、四でも、五でも、六でも割り切れます。
3. 六十をひとまとまりに数えたのは、古代メソポタミア。四千年ほど前の、六十進法です。
4. この数え方は、古代ギリシャの天文学に受け継がれました。
5. 二世紀の天文学者プトレマイオスは、角度の一度を六十に分け、それをさらに六十に分けました。
6. のちのラテン語訳で、最初の小さな部分はミヌタ・プリマ、二番目はセクンダと呼ばれます。
7. これが、ミニットとセカンド。英語で分と秒を表す言葉の語源です。
8. ただ、時計が分を刻むようになったのは、ずっと後。十六世紀の終わりごろです。
9. 毎日見る時計の目盛りは、四千年前から続く、割り算の工夫なのです。

## vox-index — プロより「何もしない」が勝つのはなぜか（インデックス投資）

朝昼夜の運用の初回（2026-12-08 朝）。オーナー指定の候補から。SPIVA 2024、Sharpe 1991、Samuelson 1974、ボーグル 1976。「必勝法ではない」「投資の助言ではない」を台本・画面・説明文に入れた。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-index/film/`（`make.py render vox-index` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-index/narration-request.json`（vox-index-v1）、`promos/vox-index/image-request.json`（vox-index-parts-v1） |
| 生成物（コミット済み） | `promos/vox-index/narration/narration.wav`、`promos/vox-index/generated-images/` |
| 検査（`make.py qa`） | 63.7 秒、1080×1920、30/1 fps、-14.0 LUFS、ピーク -1.1 dBFS、合格 |
| 音声の実測 | 68.97 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（city, coins） |
| 見本 | [previews/vox-index.mp4](previews/vox-index.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-index-contact.jpg) |
| 使った部品 | `bars`, `clipping`, `cover`, `hand`, `mono`, `numeral`, `print`, `sans`, `sheet`, `stamp`, `sticky` |
| 画面の出典 | 出典：S&P Dow Jones Indices「SPIVA U.S. Year-End 2024」、Sharpe (1991, Financial Analysts Journal)、Samuelson (1974, Journal of Portfolio Management)、Morningstar (2026) ／ 投資の助言ではありません。元本割れのおそれがあります。図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. プロが選んだ株より、何も選ばず、市場を丸ごと買うほうが、成績が良い。本当でしょうか。
2. 二千二十四年、アメリカの大型株の投資信託の、六十五パーセントが、指数のエスアンドピー五百に負けました。
3. 十五年で見ても、どの分類でも、指数に勝てたのは半分未満です。
4. 理由は、算数です。参加者全員の成績を平均すると、市場の平均そのものになります。
5. 選んで売り買いする人も、平均すれば市場と同じ。そこから手数料を引かれる分、平均では負けるのです。
6. 千九百七十四年、経済学者のサミュエルソンは、指数をなぞる運用を作るべきだと書きました。
7. 二年後、ボーグルが、個人向けの最初のインデックスファンドを始めます。集まったのは目標の一割にも届かず、ボーグルの愚行と笑われました。
8. ただし、必勝法ではありません。市場が下がれば、一緒に下がります。勝つのではなく、平均に負けないだけです。
9. プロに勝とうとしないことが、多くのプロに勝つ方法だったのです。

## vox-ugly — 「B専」は本当にいるのか（顔の好みの半分は個人差）

朝昼夜の運用（2026-12-08 昼）。Hönekopp 2006（共通の好みと個人の好みはほぼ同じ重さ）と Germine 2015（双子、一致 48%、遺伝 22%）。実在の顔は出さず、模式の顔だけ。梨の切り抜きの緑を `asset/pears.rekey.png` で抜いた。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-ugly/film/`（`make.py render vox-ugly` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-ugly/narration-request.json`（vox-ugly-v1）、`promos/vox-ugly/image-request.json`（vox-ugly-parts-v1） |
| 生成物（コミット済み） | `promos/vox-ugly/narration/narration.wav`、`promos/vox-ugly/generated-images/` |
| 検査（`make.py qa`） | 68.1 秒、1080×1920、30/1 fps、-14.0 LUFS、ピーク -1.4 dBFS、合格 |
| 音声の実測 | 73.63 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（prints, pears） |
| 見本 | [previews/vox-ugly.mp4](previews/vox-ugly.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-ugly-contact.jpg) |
| 使った部品 | `bars`, `clipping`, `cover`, `hand`, `mono`, `numeral`, `print`, `sans`, `sheet`, `sticky` |
| 画面の出典 | 出典：Hönekopp (2006, J. Exp. Psychol.: Human Perception and Performance)、Germine ら (2015, Current Biology：一卵性547組・二卵性214組の双子) ／ 顔の絵と図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 世間でいう美人に、ぴんとこない。いわゆる「ビーせん」は、本当にいるのでしょうか。
2. 研究によると、顔の好みの、およそ半分は、その人だけのものです。
3. 二千六年の実験では、三十一人が、七十七枚の顔写真を七段階で採点し、一週間後に、もう一度採点しました。
4. 自分自身との一致と、他人との一致を比べると、みんなに共通する好みと、その人だけの好みは、ほぼ同じ重さでした。
5. 二千十五年、アメリカの研究チームは、千五百人ほどの双子に、顔の好みを答えてもらいました。
6. でたらめに選んだ二人の好みが一致したのは、四十八パーセント。一卵性の双子でさえ、かなり違いました。
7. 好みの違いのうち、遺伝で説明できたのは約二割。家族で共有する環境は、ほぼゼロ。残りは、その人だけの経験や、測定の誤差でした。
8. みんなに共通する好みも、確かにあります。でも、それは半分だけです。
9. 「ビーせん」は、変わり者ではありません。好みの半分は、もともと、一人ひとり違うのです。

## vox-vomit — 酒を飲むと、なぜ吐くのか（アセトアルデヒドと二段階の分解）

朝昼夜の運用（2026-12-08 夜）。昼の「B専」と分野をばらすため、候補表の「失恋」より先に作った。e-ヘルスネットと NIH（ジスルフィラム）。日本人の割合は確認できず使わない。「医療の助言ではない」「20歳未満の飲酒は禁止」を画面と説明文に。瓶の中の緑を `asset/bottle.rekey.png` で灰色に。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-vomit/film/`（`make.py render vox-vomit` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-vomit/narration-request.json`（vox-vomit-v1）、`promos/vox-vomit/image-request.json`（vox-vomit-parts-v1） |
| 生成物（コミット済み） | `promos/vox-vomit/narration/narration.wav`、`promos/vox-vomit/generated-images/` |
| 検査（`make.py qa`） | 58.4 秒、1080×1920、30/1 fps、-14.1 LUFS、ピーク -1.1 dBFS、合格 |
| 音声の実測 | 63.01 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（beer, bottle） |
| 見本 | [previews/vox-vomit.mp4](previews/vox-vomit.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-vomit-contact.jpg) |
| 使った部品 | `clipping`, `cover`, `mono`, `print`, `sans`, `sheet`, `sticky` |
| 画面の出典 | 出典：e-ヘルスネット（厚生労働省）「アルコールの吸収と分解」ほか、NIH（ジスルフィラム） ／ 医療の助言ではありません。20歳未満の飲酒は法律で禁止されています。図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. お酒を飲みすぎると、吐く。でも、主な犯人とされるのは、お酒そのものではありません。
2. 体の中で、アルコールは、二段階で分解されます。
3. まず肝臓で、アセトアルデヒドという有害な物質に変わり、次に別の酵素で、無害な酢酸に変わります。
4. この途中の物質、アセトアルデヒドが、顔の赤みや吐き気、二日酔いの原因とされています。
5. 二段目の酵素、エーエルディーエイチツーの働きが、弱い人やない人は、東アジアに多いことが知られています。
6. こうした人は、ビールをコップ一杯ほど飲んだだけで、顔が赤くなったり、吐き気が出たりします。
7. お酒をやめる治療に使われてきた薬は、この二段目を止めます。服用中に飲むと、吐き気や嘔吐が起きます。
8. もう一つは、飲み方です。空腹で強いお酒を飲むと、血液中のアルコールの濃さが、ぐっと高くなります。
9. 吐き気は、分解が追いついていないことを知らせる、体の反応だと考えられています。

## vox-bsen — なぜ「B専」は、崩れた顔に惹かれるのか（vox-ugly の作り直し）

オーナーの指摘（2026-12-08「変にコンプライアンス重視して全然面白くない」「B専ってどんな人か、どのくらいいるか、なぜ好きになるのか」）で作り直した。定義→量→理由の順。新しい画像は作らず vox-ugly の写真を使い回し、有料はナレーションだけ。親の顔の刷り込み（2025 年の追試で否定）とトラウマ説（研究なし）は使わない。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-bsen/film/`（`make.py render vox-bsen` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-bsen/narration-request.json`（vox-bsen-v1） |
| 生成物（コミット済み） | `promos/vox-bsen/narration/narration.wav` |
| 検査（`make.py qa`） | 82.7 秒、1080×1920、30/1 fps、-14.1 LUFS、ピーク -1.2 dBFS、合格 |
| 音声の実測 | 89.3 秒（声 Charon） |
| 画像 | 0 枚、約 0.00 ドル（なし） |
| 見本 | [previews/vox-bsen.mp4](previews/vox-bsen.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-bsen-contact.jpg) |
| 使った部品 | `bars`, `clipping`, `cover`, `hand`, `mono`, `print`, `sans`, `sheet`, `sticky` |
| 画面の出典 | 出典：Langlois & Roggman (1990)、Rhodes (2006, Annu. Rev. Psychol.)、OkCupid「The Mathematics of Beauty」(2011, 査読なしの分析)、Germine ら (2015)、Kniffin & Wilson (2004)、Nelson & Morrison (2005)、Little ら (2001) ／ 顔と体の絵は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 世間の美人より、なぜか崩れた顔に惹かれる。いわゆる「ビーせん」。そもそも、美人とビーは、何が違うのでしょう。
2. 千九百九十年の研究では、たくさんの顔を重ねた平均顔が、元のほとんどの顔より、美しいと評価されました。
3. 美人の条件は、平均に近いこと、左右対称なこと、男らしさや女らしさがはっきりしていること。ビーとは、そこから外れた顔です。
4. では、外れた顔を好む人は、どれくらいいるのか。出会い系サイトの分析では、男性の評価が割れる女性ほど、多くのメッセージを受け取っていました。
5. 全員がそこそこと思う顔より、好きと無理に割れる顔のほうが、選ばれていたのです。
6. なぜ、外れた顔を好きになるのか。双子の研究では、好みの違いのうち、遺伝で説明できたのは、約二割でした。
7. 効いていたのは、経験です。好かれ、尊敬されている人ほど、知り合いには、顔まで美しく見えていました。
8. 状態でも変わります。空腹の男性は、満腹の男性より、太めの女性の体を、魅力的だと評価しました。
9. 自分を魅力的だと思う女性ほど、男らしく左右対称な顔を好む、という報告もあります。
10. 好みを決めるのは、遺伝より、経験と、その時の状態と、自分の立ち位置。あなたが惹かれる顔は、あなたが生きてきた跡なのです。

## vox-heartbreak — 失恋すると、なぜ胸が痛いのか（痛み・渇望・偽薬・男女差）

朝昼夜の運用（2026-12-09 朝）。深掘りの型（何か→どれくらい→なぜ→刺さる一言）の最初の回。Kross 2011、Fisher 2010、Koban 2017、Morris 2015。「11 週間で立ち直る」は資料ごとに人数が食い違うので使わない。割れたハートの切り抜きは緑の影が抜けず不採用。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-heartbreak/film/`（`make.py render vox-heartbreak` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-heartbreak/narration-request.json`（vox-heartbreak-v1）、`promos/vox-heartbreak/image-request.json`（vox-heartbreak-parts-v1） |
| 生成物（コミット済み） | `promos/vox-heartbreak/narration/narration.wav`、`promos/vox-heartbreak/generated-images/` |
| 検査（`make.py qa`） | 73.2 秒、1080×1920、30/1 fps、-14.0 LUFS、ピーク -1.4 dBFS、合格 |
| 音声の実測 | 79.3 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（rose, heart） |
| 見本 | [previews/vox-heartbreak.mp4](previews/vox-heartbreak.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-heartbreak-contact.jpg) |
| 使った部品 | `clipping`, `cover`, `hand`, `mono`, `numeral`, `print`, `sans`, `sheet`, `stamp`, `sticky` |
| 画面の出典 | 出典：Kross ら (2011, PNAS)、Fisher ら (2010, J Neurophysiol)、Koban ら (2017, J Neurosci)、Morris・Reiber・Roman (2015, Evolutionary Behavioral Sciences。96か国は報道による) ／ 図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 失恋すると、なぜ胸が痛いのか。比喩ではありません。脳は、本当に痛がっています。
2. 二千十一年、アメリカの研究チームは、望まない別れを経験した四十人に、元恋人の写真を見せ、脳を測りました。
3. 反応したのは、腕に熱い刺激を受けたときと同じ、体の痛みを感じる場所でした。
4. さらに、振られても、まだ好きな十五人の脳では、コカインを欲しがるときと同じ、報酬と渇望の回路が動いていました。
5. 失恋は、痛みであり、禁断症状に近いのです。
6. では、忘れられるのか。二千十七年の実験では、失恋した人に、痛み止めだと言って、ただの鼻スプレーを使わせると、心の痛みまで軽くなりました。
7. 効くと信じることが、痛みを和らげたのです。
8. 男女差はあるのか。九十六か国の調査では、別れた直後の心と体の痛みは、女性のほうが強かった。
9. ただし、より立ち直るのも女性。男性は、痛みは小さくても、長く引きずることがあると、研究者は述べています。
10. 失恋の痛みは、相手が、それだけ深く、自分の脳の一部になっていた、というしるしなのかもしれません。

## vox-crash — 暴落で消えたお金は、誰のポケットに入ったのか

朝昼夜の運用（2026-12-09 昼）。企画メモ（`PLAN.md`）から作った最初の回。本音の疑問「私の損は誰かの儲け？」を主題に、値段は最後の 1 回で決まる仕組みを 1,000 株の計算例で見せる。2024-08-05 の過去最大の下げ（4,451 円）と翌日前場の戻し。「投資の助言ではない」を画面と説明文に。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-crash/film/`（`make.py render vox-crash` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-crash/narration-request.json`（vox-crash-v1）、`promos/vox-crash/image-request.json`（vox-crash-parts-v1） |
| 生成物（コミット済み） | `promos/vox-crash/narration/narration.wav`、`promos/vox-crash/generated-images/` |
| 検査（`make.py qa`） | 78.0 秒、1080×1920、30/1 fps、-14.0 LUFS、ピーク -1.3 dBFS、合格 |
| 音声の実測 | 84.27 秒（声 Charon） |
| 画像 | 1 枚、約 0.03 ドル（floor） |
| 見本 | [previews/vox-crash.mp4](previews/vox-crash.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-crash-contact.jpg) |
| 使った部品 | `cover`, `hand`, `mono`, `numeral`, `print`, `sans`, `sheet`, `sticky` |
| 画面の出典 | 出典：日経平均プロフィル、SBI証券（2024年8月5日・6日の値動き）、CNN Money・NASDAQ・Motley Fool（時価総額の仕組み） ／ 投資の助言ではありません。元本割れのおそれがあります。1,000株の話は計算例。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 株が暴落して、あなたの資産が減った。でも、その消えたお金は、実は、誰のポケットにも入っていません。
2. 二千二十四年八月五日。日経平均は一日で四千四百五十一円下がり、下げ幅は、過去最大になりました。
3. 画面は真っ赤。巨額の資産が消えた、と報じられる。じゃあ、そのお金は、どこへ行ったのか。
4. 鍵は、株の値段の決まり方です。値段は、最後に売り買いが成立した、その一回で決まります。
5. 例えば、千株ある会社で、一株だけが、千円から九百円で売買されたとします。
6. すると、残りの九百九十九株も、全部九百円で数え直される。動いたお金は九百円なのに、評価額は十万円減るのです。
7. 消えたのは、お金ではなく、値段という目盛りでした。
8. ただし、得をする人もいます。株を借りて先に売る、空売りをした人は、下がるほど儲かる。逆に、借金で買っていた人は、底値で売らされることもあります。
9. 目盛りは、戻ることもあります。翌日の日経平均は、午前だけで、約三千円戻しました。
10. あなたの損は、誰かに奪われたわけではない。売った瞬間に、初めて、本物の損になるのです。

## vox-crash2 — 暴落で消えたお金は、誰のポケットに入ったのか（図解版）

オーナー指摘（2026-12-09「解説が分かりづらい」「点が赤くなるだけでは何がどう減ったか分からない」）で図だけ作り直した版。日経平均の折れ線（8/2→8/5 の落差に −4,451 円、8/6 前引けの戻し）、100 株ずつの棒 10 本が 1 本の売買で 9 万円の線に切り落とされる（縦軸は 8 万円から、波線で省略を明示）。ナレーションは vox-crash の録音を流用（有料なし）。依頼は起動しない名前 `draft-narration-request.json` で置き、`vox.py` 用の `narration-request.json` はローカルだけ（.gitignore）。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-crash2/film/`（`make.py render vox-crash2` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-crash2/narration-request.json`（vox-crash-v1） |
| 生成物（コミット済み） | `promos/vox-crash2/narration/narration.wav` |
| 検査（`make.py qa`） | 78.0 秒、1080×1920、30/1 fps、-14.1 LUFS、ピーク -1.3 dBFS、合格 |
| 音声の実測 | 84.27 秒（声 Charon） |
| 画像 | 0 枚、約 0.00 ドル（なし） |
| 見本 | [previews/vox-crash2.mp4](previews/vox-crash2.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-crash2-contact.jpg) |
| 使った部品 | `cover`, `hand`, `mono`, `print`, `sans`, `sheet`, `sticky` |
| 画面の出典 | 出典：日経平均プロフィル、SBI証券（2024年8月5日・6日の値動き）、CNN Money・NASDAQ・Motley Fool（時価総額の仕組み） ／ 投資の助言ではありません。元本割れのおそれがあります。1,000株の話は計算例。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 株が暴落して、あなたの資産が減った。でも、その消えたお金は、実は、誰のポケットにも入っていません。
2. 二千二十四年八月五日。日経平均は一日で四千四百五十一円下がり、下げ幅は、過去最大になりました。
3. 画面は真っ赤。巨額の資産が消えた、と報じられる。じゃあ、そのお金は、どこへ行ったのか。
4. 鍵は、株の値段の決まり方です。値段は、最後に売り買いが成立した、その一回で決まります。
5. 例えば、千株ある会社で、一株だけが、千円から九百円で売買されたとします。
6. すると、残りの九百九十九株も、全部九百円で数え直される。動いたお金は九百円なのに、評価額は十万円減るのです。
7. 消えたのは、お金ではなく、値段という目盛りでした。
8. ただし、得をする人もいます。株を借りて先に売る、空売りをした人は、下がるほど儲かる。逆に、借金で買っていた人は、底値で売らされることもあります。
9. 目盛りは、戻ることもあります。翌日の日経平均は、午前だけで、約三千円戻しました。
10. あなたの損は、誰かに奪われたわけではない。売った瞬間に、初めて、本物の損になるのです。

## vox-datsumo — 脱毛サロンは、なぜ広告を出しまくって潰れるのか

朝昼夜の運用（2026-12-09 夜）。企画メモから。前払いのお金を水槽で見せる（契約で一気に入る→施術で少しずつ出る→新規が止まると干上がり、未施術の約束だけ残る）。TSR の倒産件数と前払金被害約 30 万人、厚労省 2001 年通知（毛乳頭を光で壊すのは医師だけ）、2025 年の前払金保証制度。店名は出さない。機器の切り抜きの緑の影を `asset/device.rekey.png` で抜いた。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-datsumo/film/`（`make.py render vox-datsumo` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-datsumo/narration-request.json`（vox-datsumo-v1）、`promos/vox-datsumo/image-request.json`（vox-datsumo-parts-v1） |
| 生成物（コミット済み） | `promos/vox-datsumo/narration/narration.wav`、`promos/vox-datsumo/generated-images/` |
| 検査（`make.py qa`） | 71.0 秒、1080×1920、30/1 fps、-14.1 LUFS、ピーク -1.2 dBFS、合格 |
| 音声の実測 | 76.22 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（salon, device） |
| 見本 | [previews/vox-datsumo.mp4](previews/vox-datsumo.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-datsumo-contact.jpg) |
| 使った部品 | `bars`, `clipping`, `cover`, `hand`, `leader`, `mono`, `numeral`, `print`, `sans`, `sheet`, `stamp`, `sticky` |
| 画面の出典 | 出典：東京商工リサーチ（エステ業の倒産件数、前払金の被害、2024年11月）、厚生労働省 医政医発第105号（2001年）、前払金保証制度（2025年〜）の報道 ／ 図は模式図。特定の店舗を指すものではありません。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 脱毛サロンに、三十万円を前払いした。その店が潰れたら、お金は、まず戻ってきません。
2. 脱毛サロンなど、エステの倒産は、二千二十三年に八十八件で過去最多。翌年は、十月までで八十七件に達しました。
3. 二千二十二年度以降、前払いのお金が返ってこなかった人は、延べ約三十万人とされます。
4. なぜ、こんなに潰れるのか。そして、なぜ、あんなに広告を出すのか。答えは、同じ仕組みにあります。
5. 前払いでは、お金は、契約した日に一気に入ります。でも、施術の費用は、何年もかけて、少しずつ出ていく。
6. 新しいお客さんの前払いが入り続けるかぎり、店は回る。でも契約が止まった瞬間、残るのは、まだやっていない施術の約束だけ。だから、広告を止めにくいのです。
7. もう一つ。毛を作る根っこを、光で壊していいのは、医師だけ。厚生労働省の通知です。
8. 二千二十五年からは、倒産に備える、前払いの保証制度も始まりました。ただし、入るかどうかは、店しだいです。
9. 安い前払いは、あなたのお金が、店の明日を支えている、ということでもあるのです。

## vox-iroke — 色気の正体は、顔ではなかった

朝昼夜の運用（2026-12-10 朝）。企画メモから。Hess 1965（瞳を大きくした写真が魅力的）、Kellerman 1989（2 分見つめ合う）、赤い服の効果（Elliot & Niesta 2008）はメタ分析で水増し・追試で再現されず、声の高さ（結果は一様でない）。瞳が興味で開く動き。スカーフの穴の緑を `asset/scarf.rekey.png` で抜いた。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-iroke/film/`（`make.py render vox-iroke` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-iroke/narration-request.json`（vox-iroke-v1）、`promos/vox-iroke/image-request.json`（vox-iroke-parts-v1） |
| 生成物（コミット済み） | `promos/vox-iroke/narration/narration.wav`、`promos/vox-iroke/generated-images/` |
| 検査（`make.py qa`） | 70.2 秒、1080×1920、30/1 fps、-14.0 LUFS、ピーク -1.4 dBFS、合格 |
| 音声の実測 | 76.01 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（glass, scarf） |
| 見本 | [previews/vox-iroke.mp4](previews/vox-iroke.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-iroke-contact.jpg) |
| 使った部品 | `clipping`, `cover`, `hand`, `mono`, `numeral`, `print`, `sans`, `sheet`, `stamp`, `sticky` |
| 画面の出典 | 出典：Hess (1965, Scientific American)、Kellerman ら (1989, J. Research in Personality)、Elliot & Niesta (2008, JPSP)、Lehmann ら (2018, メタ分析)、Peperkoorn ら (2023, 追試)、声の高さの研究（Puts、Feinberg ほか。結果は一様でない） ／ 図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. あの人には色気があって、自分にはない。でも、色気の正体は、顔でも体でもないかもしれません。
2. 千九百六十五年、心理学者のヘスは、同じ女性の写真を二枚用意し、片方だけ、瞳を大きく修正しました。
3. 男性たちは、瞳の大きいほうを、より魅力的だと評価しました。
4. 瞳は、興味のあるものを見ると、大きく開きます。つまり人は、相手の興味のサインに、惹かれていたのです。
5. 千九百八十九年の実験では、初対面の男女に、二分間、黙って見つめ合ってもらいました。
6. 相手の手を見ていた組に比べ、見つめ合った組は、相手への恋愛感情が高まったと答えました。
7. では、赤い服は。赤を着ると魅力的に見える、という有名な研究は、まとめて調べ直すと、効果が水増しされていて、追試でも、うまく再現されませんでした。
8. 声はどうか。女性は低い男性の声を、男性は高い女性の声を、魅力的と評価しやすい、という研究が多くあります。
9. 色気とは、生まれつきの顔ではなく、相手に向けた興味が、目や声から、漏れ出したものなのかもしれません。

## vox-copy — 「ピアノ売ってちょうだい」は、なぜ頭から消えないのか

朝昼夜の運用（2026-12-10 昼）。企画メモから。タケモトピアノの CM（1997〜2023、年表の帯）、イヤーワーム 9 割以上（10 人の絵）、短い一部分のループ、韻で正確に聞こえる（McGlone 2000）、忘れようとすると逆効果・ガムで減る（レディング大学）。アイフルと「ハイカラ」は事実を確認できず使わない。ガムの銀紙の緑の映り込みを `asset/gum.rekey.png` で灰色に。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-copy/film/`（`make.py render vox-copy` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-copy/narration-request.json`（vox-copy-v1）、`promos/vox-copy/image-request.json`（vox-copy-parts-v1） |
| 生成物（コミット済み） | `promos/vox-copy/narration/narration.wav`、`promos/vox-copy/generated-images/` |
| 検査（`make.py qa`） | 74.2 秒、1080×1920、30/1 fps、-14.0 LUFS、ピーク -1.2 dBFS、合格 |
| 音声の実測 | 80.29 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（piano, gum） |
| 見本 | [previews/vox-copy.mp4](previews/vox-copy.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-copy-contact.jpg) |
| 使った部品 | `clipping`, `cover`, `mono`, `print`, `sans`, `serif`, `sheet`, `sticky` |
| 画面の出典 | 出典：タケモトピアノ（@Press・AdverTimes 2024）、McGlone & Tofighbakhsh (2000, Psychological Science)、英レディング大学（ガムの実験）、Harvard Health、D. Levitin の解説 ／ 図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 「ピアノ売ってちょーだい」。聞きたくもないのに、頭の中で、勝手に流れる。それは、脳の故障ではありません。
2. このシーエムは、千九百九十七年に関西で始まり、二千二十三年まで、二十年以上流れ続けました。
3. 頭から離れない曲は、イヤーワームと呼ばれ、九割以上の人が経験するとされます。
4. 残りやすいのは、単純で短いフレーズ。脳は、そのほんの一部分を、ループ再生してしまうと考えられています。
5. しかも、言葉は、韻を踏むだけで、正しく聞こえる。二千年の実験では、同じ意味でも、韻を踏んだほうが、正確だと判断されました。
6. だから、残るコピーは、短く、リズムがあって、声に出したくなる。覚えやすさは、信じやすさにもなるのです。
7. では、止めたいときは。無理に忘れようとすると、かえって逆効果だと言われます。
8. イギリスの大学の実験では、ガムをかむと、その曲を思い出す回数が減りました。口を動かすと、頭の中で歌いにくくなるからだと考えられています。
9. あなたの頭に住みついた言葉は、あなたが弱いからではない。作り手が、脳の仕組みを、よく知っていたからなのです。

## vox-copy2 — 「ピアノ売ってちょうだい」は、なぜ頭から消えないのか（ビート版）

オーナー依頼（2026-12-10「ラップとかヒップホップレベルでリズミカルに」）で作ったビート版の最初の作品。`style: 'beat'`（ブーンバップ 92 BPM、hit・scratch・pop・swish・thud、カットのホイップと白フラッシュ、キックごとのバウンス、パンチ文字 `s.punch`、字幕が行ごとに弾む）と `style.json`（ナレーション 1.15 倍、行間 0.12〜0.28 秒）。録音と画像は vox-copy を流用（有料なし。依頼は `draft-narration-request.json`、`vox.py` 用の `narration-request.json` はローカルだけ）。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-copy2/film/`（`make.py render vox-copy2` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-copy2/narration-request.json`（vox-copy-v1） |
| 生成物（コミット済み） | `promos/vox-copy2/narration/narration.wav` |
| 検査（`make.py qa`） | 67.8 秒、1080×1920、30/1 fps、-14.0 LUFS、ピーク -1.3 dBFS、合格 |
| 音声の実測 | 80.29 秒（声 Charon） |
| 画像 | 0 枚、約 0.00 ドル（なし） |
| 見本 | [previews/vox-copy2.mp4](previews/vox-copy2.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-copy2-contact.jpg) |
| 使った部品 | `clipping`, `cover`, `mono`, `print`, `sans`, `serif`, `sheet`, `sticky` |
| 画面の出典 | 出典：タケモトピアノ（@Press・AdverTimes 2024）、McGlone & Tofighbakhsh (2000, Psychological Science)、英レディング大学（ガムの実験）、Harvard Health、D. Levitin の解説 ／ 図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 「ピアノ売ってちょーだい」。聞きたくもないのに、頭の中で、勝手に流れる。それは、脳の故障ではありません。
2. このシーエムは、千九百九十七年に関西で始まり、二千二十三年まで、二十年以上流れ続けました。
3. 頭から離れない曲は、イヤーワームと呼ばれ、九割以上の人が経験するとされます。
4. 残りやすいのは、単純で短いフレーズ。脳は、そのほんの一部分を、ループ再生してしまうと考えられています。
5. しかも、言葉は、韻を踏むだけで、正しく聞こえる。二千年の実験では、同じ意味でも、韻を踏んだほうが、正確だと判断されました。
6. だから、残るコピーは、短く、リズムがあって、声に出したくなる。覚えやすさは、信じやすさにもなるのです。
7. では、止めたいときは。無理に忘れようとすると、かえって逆効果だと言われます。
8. イギリスの大学の実験では、ガムをかむと、その曲を思い出す回数が減りました。口を動かすと、頭の中で歌いにくくなるからだと考えられています。
9. あなたの頭に住みついた言葉は、あなたが弱いからではない。作り手が、脳の仕組みを、よく知っていたからなのです。

## vox-lost — 真面目に働いても、給料が30年上がらないのはなぜか（失われた30年）

朝昼夜の運用（2026-12-10 夜）。ビート版を標準にした最初の新作。企画メモから。財務総研（1997 年がピーク、時給は +9%）、日経平均の 34 年ぶり更新（計算した棒）、デフレと値上げの回避（首藤若菜教授）、生産性 +40% と実質賃金 −2%（R. Katz の試算）。政党・政策は評価しない。字幕を最新 3 行までにするエンジン修正をこの作品で入れた。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-lost/film/`（`make.py render vox-lost` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-lost/narration-request.json`（vox-lost-v1）、`promos/vox-lost/image-request.json`（vox-lost-parts-v1） |
| 生成物（コミット済み） | `promos/vox-lost/narration/narration.wav`、`promos/vox-lost/generated-images/` |
| 検査（`make.py qa`） | 67.2 秒、1080×1920、30/1 fps、-14.1 LUFS、ピーク -1.3 dBFS、合格 |
| 音声の実測 | 79.08 秒（声 Charon） |
| 画像 | 1 枚、約 0.03 ドル（desk） |
| 見本 | [previews/vox-lost.mp4](previews/vox-lost.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-lost-contact.jpg) |
| 使った部品 | `cover`, `mono`, `print`, `sans`, `sheet`, `sticky` |
| 画面の出典 | 出典：財務総合政策研究所 Public Policy Review（名目賃金の推移）、日経平均（1989年12月29日・2024年2月22日の終値）、CNN（首藤若菜・立教大教授）、R. Katz の試算（生産性と実質賃金） ／ 賃金の曲線は模式図、棒は計算値。特定の政党・政策を評価するものではありません。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 真面目に働いてきたのに、給料が上がらない。それは、あなたのせいではありません。
2. 日本の一人あたりの名目賃金は、千九百九十七年がピーク。二千二十四年でも、まだ少し下回っています。
3. その間に、株価は戻りました。千九百八十九年の最高値を、二千二十四年に、三十四年ぶりに超えたのです。
4. じゃあ、なぜ給料だけが、戻らないのか。
5. 一つ目は、値上げへの恐れ。九十年代半ばから物価が下がり続け、企業は値上げを避けて、その分、賃金を抑えてきた、と指摘されています。
6. 二つ目は、成果の行き先。ある試算では、千九百九十五年から二千二十四年に、一人が生み出す価値は四割増えたのに、実質賃金は二パーセント減りました。
7. 増えた分は、給料ではなく、会社の中にためこまれてきた、という見方があります。
8. ただし、一時間あたりで見ると、話は変わります。時給は、二千二十四年に、九十七年より約九パーセント高くなりました。短い時間で働く人が増えたことも、一人あたりを押し下げてきたのです。
9. 給料が上がらなかったのは、あなたが怠けたからではない。仕組みが、値上げを止めていたからなのです。

## vox-platonic — 「プラトニックな関係」は、本当に成り立つのか

朝昼夜の運用（2026-12-11 朝）、ビート版。企画メモから。『饗宴』のはしご（体から始まる、点が段を登る）、フィチーノと 1630 年代のイギリス（年表は手で間隔を詰め、波線で約 1800 年を省略）、Bleske-Rechek 2012（88 組、男性のほうが惹かれる、負担は得の 5 倍）。行が 9 つなので机は 3×3、引きは fit .72。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-platonic/film/`（`make.py render vox-platonic` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-platonic/narration-request.json`（vox-platonic-v1）、`promos/vox-platonic/image-request.json`（vox-platonic-parts-v1） |
| 生成物（コミット済み） | `promos/vox-platonic/narration/narration.wav`、`promos/vox-platonic/generated-images/` |
| 検査（`make.py qa`） | 65.2 秒、1080×1920、30/1 fps、-14.1 LUFS、ピーク -1.1 dBFS、合格 |
| 音声の実測 | 76.32 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（cafe, ladder） |
| 見本 | [previews/vox-platonic.mp4](previews/vox-platonic.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-platonic-contact.jpg) |
| 使った部品 | `clipping`, `cover`, `mono`, `print`, `sans`, `sheet`, `sticky` |
| 画面の出典 | 出典：プラトン『饗宴』（ディオティマのはしご）、M. フィチーノ（15世紀）、W. ダヴェナント『The Platonick Lovers』（1630年代）、Bleske-Rechek ら (2012, J. Social and Personal Relationships)、BPS Research Digest ／ 図は模式図（1対5は数）。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 体の関係はない。でも、特別な人。その「プラトニック」、実は、プラトンが言った意味とは、逆かもしれません。
2. プラトンの『饗宴』で語られる恋は、一人の美しい体を愛することから始まります。
3. そこから、すべての美しい体、心、知識へと、はしごを登るように、美そのものへ向かう。体は、出発点だったのです。
4. 体を抜きにした恋、という意味を広めたのは、十五世紀のフィレンツェの学者、フィチーノ。千六百三十年代のイギリスでは、からかいの言葉にもなりました。
5. では、体の関係のない男女は、本当に、ただの友達でいられるのか。
6. 二千十二年、アメリカの研究チームは、異性の友達どうし八十八組に、別々に、相手への気持ちを聞きました。
7. 男性は、女性より、友達に強く惹かれていました。そして、相手も自分に気がある、と思い込みがちでした。
8. しかも、友情の中の恋心は、得よりも、負担として挙げられることが、五倍多かったのです。
9. プラトニックは、体を捨てた恋ではない。体から始まって、その先を見る恋。あなたの気持ちは、そのはしごの、どの段ですか。

## vox-trump — 破産6回の男が、なぜ2度も大統領に？

朝昼夜の運用（2026-12-11 昼）、ビート版。音ハメの作り直し（全体で 1 本の拍の格子、パンチ文字は 3 つで赤は答えの 1 語だけ）の最初の作品。企画メモから。経歴（1946・1983）、企業の破産法申請 6 回（PolitiFact）、アプレンティス初回シーズン平均 2,070 万人、2016 出口調査「変化」39% の 8 割超（100 マスの図）、得票数と選挙人を同じ物差しで、2016・2020・2024 の選挙人、Pew のヒスパニック系 28→36→48%。政治的な評価はしない（負けも同じ重さで出す）。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-trump/film/`（`make.py render vox-trump` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-trump/narration-request.json`（vox-trump-v1）、`promos/vox-trump/image-request.json`（vox-trump-parts-v1） |
| 生成物（コミット済み） | `promos/vox-trump/narration/narration.wav`、`promos/vox-trump/generated-images/` |
| 検査（`make.py qa`） | 75.1 秒、1080×1920、30/1 fps、-14.1 LUFS、ピーク -1.3 dBFS、合格 |
| 音声の実測 | 86.72 秒（声 Charon） |
| 画像 | 3 枚、約 0.10 ドル（tv, chips, ballot） |
| 見本 | [previews/vox-trump.mp4](previews/vox-trump.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-trump-contact.jpg) |
| 使った部品 | `clipping`, `mono`, `numeral`, `print`, `sans`, `serif`, `sheet`, `sticky` |
| 画面の出典 | 出典：PolitiFact (2016)、NBC/Nielsen（The Apprentice 2004）、2016年・2024年 全米出口調査（ABC・Fox News・Brookings 報道）、CNN、NPR、CFR、Pew Research Center (2025, validated voters) ／ 政治的な評価はしていません。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 会社を六回、破産させた男が、世界一の権力者に、二度選ばれた。なぜアメリカは、トランプを選ぶのか。
2. 千九百四十六年、ニューヨークの不動産業者の家に生まれ、千九百八十三年、マンハッタンに自分の名前のタワーを建てます。
3. ところが、カジノなどの会社は、千九百九十一年から、六回、破産法の適用を申請しました。
4. 転機は、テレビでした。二千四年、番組「アプレンティス」の司会に。最初のシーズンは、毎週平均二千七十万人が見ました。
5. 二千十六年。一番重視したのは「変化を起こせるか」という人が、三十九パーセント。その八割以上が、トランプに入れました。
6. ただし得票数では、クリントン氏が約二百九十万票多かった。勝てたのは、州ごとの勝者総取りで、選挙人を三百四対二百二十七で取ったから。
7. 二千二十年は負けました。でも二千二十四年、戻ってきた。今度は得票数でも勝ち、共和党では二千四年以来です。
8. ピュー研究所の調べでは、ヒスパニック系の有権者のトランプ票は、二十八、三十六、四十八パーセントと、増え続けました。
9. 二千二十四年も、「変化」を一番に選んだ人の、四人に三人がトランプへ。票は、好き嫌いより先に、「今を変えてくれそうか」で動くのです。

## vox-voice — 録音した自分の声は、なぜ気持ち悪いのか

朝昼夜の運用（2026-12-11 夜）、ビート版。オーナー「ちゃんとクリックしたくなるようにしてね」を受けた最初の作品：題名は 1.4 の型（誰もがやったことが実は変）、0 フレーム目から全面の問い（cold open）。企画メモから。空気と骨の二つの道（横顔の図）、骨は低い音を運ぶ（周波数の棒、模式図）、録音で骨の分が切り落とされる、Holzman & Rousey 1966、Hughes & Harrison 2013（80 人、自分の声を知らせずに混ぜる、自分に高い点）。マイクの緑を `asset/mic.rekey.png` で灰色に。天気（vox-weather2026）は気象庁の秋のまとめを確認できず見送り。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-voice/film/`（`make.py render vox-voice` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-voice/narration-request.json`（vox-voice-v1）、`promos/vox-voice/image-request.json`（vox-voice-parts-v1） |
| 生成物（コミット済み） | `promos/vox-voice/narration/narration.wav`、`promos/vox-voice/generated-images/` |
| 検査（`make.py qa`） | 62.5 秒、1080×1920、30/1 fps、-14.1 LUFS、ピーク -1.3 dBFS、合格 |
| 音声の実測 | 74.21 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（phone, mic） |
| 見本 | [previews/vox-voice.mp4](previews/vox-voice.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-voice-contact.jpg) |
| 使った部品 | `clipping`, `cover`, `mono`, `print`, `sans`, `sheet`, `sticky` |
| 画面の出典 | 出典：The Conversation (2021)、ライフハッカー日本版 (2016)、Holzman & Rousey (1966, J. Personality and Social Psychology)、Hughes & Harrison (2013, Perception) ／ 周波数と点数の図は模式図（80人は数）。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 録音した自分の声、気持ち悪い。でも残念ながら、周りの人が毎日聞いているのは、そっちの声です。
2. 話すとき、あなたは自分の声を、二つの道で聞いています。空気を伝わる音と、頭の骨を伝わる音。
3. 骨は、低い音をよく伝えます。だから自分にだけ、声が低く、太く聞こえる。
4. 録音には、骨の道がありません。高くて細い、空気だけの声。それが、他人の耳に届く声です。
5. 千九百六十六年の心理学の実験では、自分の録音を聞かされた人の多くが、強い居心地の悪さを見せました。
6. でも、話には続きがあります。
7. 二千十三年、アメリカの研究で、八十人に、いろいろな人の声の録音を聞かせ、魅力を点数にしてもらいました。自分の声が混ざっていることは、知らせずに。
8. すると、自分の声だと気づかないとき、人は自分の声に、他人がつけるより高い点をつけたのです。
9. 嫌いなのは、声そのものではなく、思っていた声との差。周りの人にとっては、それが、いつものあなたの声です。

## vox-schaden — 他人の不幸は、なぜ蜜の味なのか

朝昼夜の運用（2026-12-12 朝）、ビート版、cold open。企画メモから。シャーデンフロイデ（損害＋喜び）、Takahashi ら 2009（Science、19 人、妬むほど前帯状皮質、妬んだ相手の不幸で線条体：散布図と 3 段の棒は模式図）、Cikara ら 2011（野球ファン、ライバルが別チームに負けても報酬の場所、反応が強いほどやじりたい）。この作品で `grow` の原点を棒自身の左端に直した（以前は紙の左端から滑ってきた）。はちみつのしずくの緑を `asset/honey.rekey.png` で金色に。天気は気象庁の秋のまとめを確認できず見送り。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-schaden/film/`（`make.py render vox-schaden` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-schaden/narration-request.json`（vox-schaden-v1）、`promos/vox-schaden/image-request.json`（vox-schaden-parts-v1） |
| 生成物（コミット済み） | `promos/vox-schaden/narration/narration.wav`、`promos/vox-schaden/generated-images/` |
| 検査（`make.py qa`） | 68.7 秒、1080×1920、30/1 fps、-14.0 LUFS、ピーク -1.3 dBFS、合格 |
| 音声の実測 | 81.35 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（honey, ball） |
| 見本 | [previews/vox-schaden.mp4](previews/vox-schaden.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-schaden-contact.jpg) |
| 使った部品 | `clipping`, `cover`, `mono`, `rule`, `sans`, `serif`, `sheet`, `sticky` |
| 画面の出典 | 出典：Takahashi ら (2009, Science)、Cikara, Botvinick & Fiske (2011, Psychological Science) ／ 散布図と棒の高さは模式図（19人は数）。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 知り合いの失敗を聞いて、ちょっとだけ、気分がいい。最低ですか？　いいえ、それは、脳の報酬の仕組みで説明がつきます。
2. ドイツ語には、この気持ちの名前があります。シャーデンフロイデ。「損害」と「喜び」。日本語なら、他人の不幸は蜜の味。
3. 二千九年、日本の研究チームが、十九人の脳を、MRIで調べました。
4. 自分より恵まれた人の話を読ませると、妬みが強いほど、痛みにもかかわる場所、前帯状皮質が強く働きました。
5. 次に、その人に不幸が起きる話を読ませると、今度は報酬の場所、線条体が働いた。妬みが強かった人ほど、強く。
6. つまり、蜜の味がするのは、誰の不幸でもない。妬んでいた相手の不幸です。
7. 二千十一年のアメリカの研究では、野球ファンの脳の報酬の場所が、ライバル球団の負けに反応しました。相手が、別のチームに負けた試合でさえ。
8. しかも、その反応が強いファンほど、相手のファンを、やじったり、けなしたりしたい、と答えていました。
9. 蜜の味は、あなたが何を妬んでいるかの印。その甘さに気づいたら、自分が本当に欲しいものが、一つ分かったということです。

## vox-planefood — 機内食は、なぜまずいのか

朝昼夜の運用（2026-12-12 昼）、ビート版、cold open。企画メモから。機内の気圧は約 2,400 m 相当（富士山と同じ物差しの高度図）、Fraunhofer IBP（ルフトハンザの依頼、塩 20〜30%・甘 15〜20% 弱く、酸・苦は不変：同じ物差しで地上 100 の棒を削る）、乾燥で香りが届かない、Yan & Dando 2015（Cornell、85 dB で甘味が弱く、うま味は強く）、トマトジュース。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-planefood/film/`（`make.py render vox-planefood` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-planefood/narration-request.json`（vox-planefood-v1）、`promos/vox-planefood/image-request.json`（vox-planefood-parts-v1） |
| 生成物（コミット済み） | `promos/vox-planefood/narration/narration.wav`、`promos/vox-planefood/generated-images/` |
| 検査（`make.py qa`） | 60.3 秒、1080×1920、30/1 fps、-14.0 LUFS、ピーク -1.1 dBFS、合格 |
| 音声の実測 | 71.93 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（tray, tomato） |
| 見本 | [previews/vox-planefood.mp4](previews/vox-planefood.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-planefood-contact.jpg) |
| 使った部品 | `clipping`, `cover`, `mono`, `print`, `sans`, `sheet`, `stamp`, `sticky` |
| 画面の出典 | 出典：Fraunhofer IBP（ルフトハンザの依頼による試験）、Springer (2010)、Yan & Dando (2015, J. Exp. Psychol.: HPP / Cornell) ／ 塩味・甘味の棒は報告された範囲の中央、騒音の棒は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 機内食がまずいのは、安い食材のせいではありません。まずくなっているのは、上空の、あなたの舌です。
2. 飛んでいる旅客機の中は、富士山の五合目くらいと同じ気圧。しかも空気は、とても乾いています。
3. ドイツのフラウンホーファー研究所は、航空会社の依頼で、機内と同じ環境を地上に作り、味を比べました。
4. すると、塩味は二割から三割、甘味は一割五分から二割、弱く感じられた。酸っぱさや苦さは、ほとんど変わりません。
5. 乾いた空気で鼻も利きにくくなり、香りが届かない。だから、味がぼやけるのです。
6. そこへ、追い打ちをかけるのが、音。
7. 二千十五年、アメリカのコーネル大学は、機内と同じ八十五デシベルの騒音の中で、味を測りました。甘味は、弱くなりました。
8. ところが、うま味だけは、逆に強く感じられた。機内でトマトジュースがおいしく感じるのは、そのせいかもしれない、と研究者は言います。
9. 機内食がまずいのは、あなたの舌が、空の上にいるから。空で頼むなら、うま味の濃いものを。

## vox-names — 人の名前だけ、なぜ思い出せないのか

朝昼夜の運用（2026-12-12 夜）、ビート版、cold open。企画メモから。覚えている物の○×、McWeeny ら 1987（Baker さんより baker）、つながりの図（パン屋には 5 本、ベイカーさんは 0 本）、Young, Hay & Ellis 1985 の日誌（900 回以上、職業は分かるが名前が出ないは多く、逆はほぼ無い）、舌先現象は週に一度ほどで一番多いのは人の名前（A. S. Brown 1991）、Brenner 1973（輪になって読み上げ、自分の番の直前を覚えていない：8 人の輪の図）。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-names/film/`（`make.py render vox-names` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-names/narration-request.json`（vox-names-v1）、`promos/vox-names/image-request.json`（vox-names-parts-v1） |
| 生成物（コミット済み） | `promos/vox-names/narration/narration.wav`、`promos/vox-names/generated-images/` |
| 検査（`make.py qa`） | 71.6 秒、1080×1920、30/1 fps、-14.1 LUFS、ピーク -1.1 dBFS、合格 |
| 音声の実測 | 83.26 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（bread, tag） |
| 見本 | [previews/vox-names.mp4](previews/vox-names.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-names-contact.jpg) |
| 使った部品 | `clipping`, `cover`, `mono`, `sans`, `sheet`, `sticky` |
| 画面の出典 | 出典：McWeeny ら (1987)・Young, Hay & Ellis (1985)（British Journal of Psychology）、A. S. Brown (1991, Psychological Bulletin)、Brenner (1973) ／ 棒とつながりの図は模式図（900回は数）。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 顔も、仕事も、話した内容も覚えている。なのに、名前だけ出てこない。それ、あなたの記憶力が悪いわけではありません。
2. 千九百八十七年、イギリスの研究。同じ「ベイカー」という言葉でも、名字として覚えるより、パン屋という職業として覚えるほうが、思い出しやすかった。
3. パン屋には、パンの匂い、早起き、白い帽子と、つながる記憶がたくさんある。名字のベイカーには、何もつながっていない。
4. 日常のど忘れ、九百回以上を記録した研究では、職業は分かるのに名前が出ない失敗はたくさんあった。でも、名前だけ分かって職業が分からない失敗は、ほとんど無かったのです。
5. 喉まで出かかっているのに出てこない、舌先現象。週に一度ほど起き、一番多いのが、人の名前です。
6. しかも、覚える瞬間から、邪魔が入っています。
7. 千九百七十三年の実験。輪になって順番に言葉を読み上げると、自分の番の直前に読まれた言葉ほど、覚えていなかった。
8. 自己紹介で、隣の人の名前が残らないのは、自分の番の準備で、頭がいっぱいだから、と考えられています。
9. 名前を忘れるのは、相手を軽く見ているからではない。名前は、意味のないラベルだから。覚えるなら、名前に意味を一つ、くっつけて。

## vox-jerk — 寝る瞬間、なぜ体がビクッとなるのか

朝昼夜の運用（2026-12-13 朝）、ビート版、cold open。企画メモから。入眠時ぴくつき（0.075〜0.25 秒を 1 秒の物差しで）、6〜7 割（10 人の図）、起きている→眠るで筋肉の力が抜ける線、脳が落ちていると読み違える説（線の跳ね）、Coolidge & Wynn 2006 の仮説（類人猿の寝床 10〜20 m を人の背と同じ物差しで）、194 人の調査（不安・ストレスで多い）。仮説は仮説と言い、医療の助言はしない。天気は気象庁の秋のまとめと理由の説明を確認できず見送り。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-jerk/film/`（`make.py render vox-jerk` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-jerk/narration-request.json`（vox-jerk-v1）、`promos/vox-jerk/image-request.json`（vox-jerk-parts-v1） |
| 生成物（コミット済み） | `promos/vox-jerk/narration/narration.wav`、`promos/vox-jerk/generated-images/` |
| 検査（`make.py qa`） | 60.5 秒、1080×1920、30/1 fps、-14.1 LUFS、ピーク -1.2 dBFS、合格 |
| 音声の実測 | 70.99 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（train, branch） |
| 見本 | [previews/vox-jerk.mp4](previews/vox-jerk.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-jerk-contact.jpg) |
| 使った部品 | `clipping`, `cover`, `mono`, `print`, `sans`, `sheet`, `stamp`, `sticky` |
| 画面の出典 | 出典：All About（入眠時ぴくつき）、Sleep Medicine (2016) の記載、Coolidge & Wynn (2006, Before Farming)、PLOS Mental Health の194人調査（Neuroscience News） ／ 木の上の説は仮説。筋肉の線と不安の棒は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 電車でうとうと、ビクッ。周りに見られて恥ずかしい。でもあの一瞬、あなたの脳は、木から落ちかけたと勘違いしているのかもしれません。
2. 名前は、入眠時ぴくつき。眠りに落ちる瞬間、体が勝手に動く。長さは、〇・〇七五秒から〇・二五秒ほど。
3. 人の六割から七割が経験するとされる、ありふれた現象です。
4. 起きているモードから、眠るモードへ。脳が切り替わる途中で、筋肉の力が、すっと抜けます。
5. その力の抜け方を、脳が「落ちている」と読み違える、という説があります。落ちる夢と一緒に来ることが多いのは、そのためかもしれません。
6. では、なぜ「落ちる」なのか。
7. アメリカの心理学者、クーリッジとウィンは、木の上で眠っていた祖先の名残だ、という仮説を出しました。類人猿の寝床は、地上十メートルから二十メートルの高さです。
8. ドイツとオーストリアの百九十四人の調査では、不安が強い人ほど、そしてストレスの多い時期ほど、ビクッが多いと答えていました。
9. ビクッは、恥ずかしい失敗じゃない。疲れた夜に脳が鳴らす、木の上の時代の、落下警報です。

## vox-dejavu — デジャヴは、なぜ起きるのか

朝昼夜の運用（2026-12-13 昼）、ビート版、cold open。企画メモから。約 6 割が経験し若い人ほど多い（Brown 2003、年齢の棒は模式図）、疲れとストレス、Cleary ら 2012（ゲームで作った部屋、配置だけ同じ忘れた部屋を線で結ぶ）、Cleary & Claxton 2018（予感の自信は高いが当たりはふつう）、O'Connor ら 2021（記憶のくい違いの場所、2 つの箱がぶつかる）。前世などは扱わない。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-dejavu/film/`（`make.py render vox-dejavu` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-dejavu/narration-request.json`（vox-dejavu-v1）、`promos/vox-dejavu/image-request.json`（vox-dejavu-parts-v1） |
| 生成物（コミット済み） | `promos/vox-dejavu/narration/narration.wav`、`promos/vox-dejavu/generated-images/` |
| 検査（`make.py qa`） | 61.7 秒、1080×1920、30/1 fps、-14.0 LUFS、ピーク -1.2 dBFS、合格 |
| 音声の実測 | 72.94 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（room, chair） |
| 見本 | [previews/vox-dejavu.mp4](previews/vox-dejavu.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-dejavu-contact.jpg) |
| 使った部品 | `clipping`, `cover`, `mono`, `print`, `sans`, `sheet`, `stamp`, `sticky` |
| 画面の出典 | 出典：Brown (2003, Psychological Bulletin)、Cleary ら (2012, Consciousness and Cognition)、Cleary & Claxton (2018, Psychological Science)、Urquhart, O\ |

台本（ナレーションの全文）:

1. 初めての場所なのに、来たことがある気がする。予知？　いいえ。それは、あなたの記憶が、自分のまちがいに気づいた瞬間なのかもしれません。
2. デジャヴを経験したことがある人は、六割ほど。十五歳から二十五歳に一番多く、年をとるにつれて減っていきます。
3. 疲れているときや、ストレスがあるときにも、起きやすいとされます。
4. 二千十二年、アメリカのコロラド州立大学は、ゲームで作った部屋を、次々に人に見せました。
5. 見た目はまったく違うのに、家具の配置だけが、前に見て忘れた部屋と同じ。そのとき、デジャヴが一番多く起きたのです。
6. 「この先、何が起きるか分かる」。そんな感じも、よく一緒に来ます。
7. 二千十八年の実験では、その予感がした人は、自信満々でした。でも実際には、当たっていませんでした。
8. イギリスの研究では、デジャヴの最中、記憶のくい違いを調べる脳の場所が働いていました。「なじみがある」と「覚えがない」の、ぶつかり合いです。
9. デジャヴは、予知でも、不思議な力でもない。あなたの脳が、記憶のまちがいに気づいた合図です。

## vox-lottery — 宝くじは、なぜ当たらないのに買うのか

朝昼夜の運用（2026-12-13 夜）。NEXT-PLAN.md の新しい型の 1 本目：8 行・約 300 字、机 4×2、写真が見えたままの cold open（veil .45）、「つまり答えは、お金としては損」の行と答えのカード、専門用語なし、数字は 300 円・150 円・2,000 万の 3 つ、最後の場面で最初の写真に戻る。当せん金付証票法 第 5 条（当たりは売上の半分まで）、年末ジャンボ 1 等は 2,000 万枚に 1 枚、小さな確率を大きく感じる脳（模式図）。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-lottery/film/`（`make.py render vox-lottery` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-lottery/narration-request.json`（vox-lottery-v1）、`promos/vox-lottery/image-request.json`（vox-lottery-parts-v1） |
| 生成物（コミット済み） | `promos/vox-lottery/narration/narration.wav`、`promos/vox-lottery/generated-images/` |
| 検査（`make.py qa`） | 48.2 秒、1080×1920、30/1 fps、-14.1 LUFS、ピーク -1.2 dBFS、合格 |
| 音声の実測 | 56.89 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（tickets, jar） |
| 見本 | [previews/vox-lottery.mp4](previews/vox-lottery.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-lottery-contact.jpg) |
| 使った部品 | `mono`, `numeral`, `print`, `rule`, `sans`, `sheet`, `sticky` |
| 画面の出典 | 出典：当せん金付証票法 第5条、総務省「宝くじ」資料、年末ジャンボ宝くじ 2026 の発売案内、Kahneman & Tversky (1979) ／ 「何万年」は 2000万÷365 の計算。感じ方の棒は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. あなたが払った三百円。戻ってくるのは、平均で百五十円以下。宝くじは、買った瞬間に半分を失う仕組みです。
2. これは法律で決まっています。当たりに回せるのは、売り上げの半分まで。残りは、自治体の事業や経費に回ります。
3. しかも、年末ジャンボの一等は、二千万枚に一枚。
4. 毎日一枚ずつ買っても、当たるまでに何万年もかかる確率です。
5. では、なぜ買うのか。人の脳は、とても小さな確率を、実際より大きく感じるからです。
6. 二千万分の一も、頭の中では「もしかしたら」に変わるのです。
7. つまり答えは、お金としては損。でも人は、「もしかしたら」を買っている。
8. 当たらないのに買うのは、バカだからではない。脳が、小さな夢を大きく見せるからです。

## vox-queue — 隣のレジは、なぜ速く見えるのか

朝昼夜の運用（2026-12-14 朝）、NEXT-PLAN の型。3 列ともたつく客、3 回の勝ち負けの例（あなたが 1 位は 1 回）、3 回に 2 回は負ける、道路の実験で 7 割が「隣が速い」（隣が少し遅い映像でも、車が抜いていく動き）、答えのカード、フォーク並びで運の差が消える。Hammack 2004、Redelmeier & Tibshirani 1999。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-queue/film/`（`make.py render vox-queue` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-queue/narration-request.json`（vox-queue-v1）、`promos/vox-queue/image-request.json`（vox-queue-parts-v1） |
| 生成物（コミット済み） | `promos/vox-queue/narration/narration.wav`、`promos/vox-queue/generated-images/` |
| 検査（`make.py qa`） | 48.6 秒、1080×1920、30/1 fps、-14.1 LUFS、ピーク -1.2 dBFS、合格 |
| 音声の実測 | 56.11 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（checkout, basket） |
| 見本 | [previews/vox-queue.mp4](previews/vox-queue.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-queue-contact.jpg) |
| 使った部品 | `mono`, `print`, `rule`, `sans`, `sheet`, `stamp`, `sticky` |
| 画面の出典 | 出典：B. Hammack「Mathematics of Lines」(2004)、Redelmeier & Tibshirani (1999, Nature)、トロント大学の紹介記事 ／ 3回の勝ち負けの図は説明のための例。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. あなたが並んだレジだけ、なぜか遅い。気のせいではありません。本当に、隣の方が速いことが多いのです。
2. 列が三つあるとします。どの列にも、もたつく客がランダムに現れる。
3. すると、あなたの列が一番速い確率は、三回に一回だけ。
4. つまり三回に二回は、どこかの列に負ける。運が悪いのではなく、数の問題です。
5. しかも、脳がそれを大げさにします。
6. 道路の実験では、隣の車線が実は少し遅いのに、七割の人が隣の方が速いと答えました。抜かれる場面ばかり、目に残るからです。
7. だから答えは、隣のレジは本当に速いことが多く、しかも実際以上に速く見える。
8. 負けない並び方は一つ。一本の列から空いたレジへ進む、フォーク並び。そこでは、運の差が消えます。

## vox-beast — なぜ「美女と野獣」はいるのに、逆はいないのか

朝昼夜の運用（2026-12-14 昼）。心理学に特化・オーナー指定の順の 1 本目、冒頭ささやき（hook_whisper）の 1 本目。45 か国 14,399 人の調査（Walter ら 2020：男は見た目・若さ、女は稼ぐ力を重く見る差がどの国でも残る、棒は模式図）、見た目で負けた男の別の武器（お金・地位・性格）、男性の採点では見た目が大きく効く、長く知り合うほど中身で決まる（Hunt ら 2015、交差する線は模式図）、答えのカード。「逆が実際に少ない」数のデータは無いので、印象と好みの差を分けて言う。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-beast/film/`（`make.py render vox-beast` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-beast/narration-request.json`（vox-beast-v1）、`promos/vox-beast/image-request.json`（vox-beast-parts-v1） |
| 生成物（コミット済み） | `promos/vox-beast/narration/narration.wav`、`promos/vox-beast/generated-images/` |
| 検査（`make.py qa`） | 49.5 秒、1080×1920、30/1 fps、-14.1 LUFS、ピーク -1.4 dBFS、合格 |
| 音声の実測 | 57.69 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（cups, watch） |
| 見本 | [previews/vox-beast.mp4](previews/vox-beast.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-beast-contact.jpg) |
| 使った部品 | `mono`, `print`, `rule`, `sans`, `sheet`, `sticky` |
| 画面の出典 | 出典：Walter ら (2020, Psychological Science, 45か国・14,399人)、Buss (1989)、Hunt, Eastwick & Finkel (2015, Scientific American の紹介) ／ 好みの棒と時間の図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 美女の隣に、冴えない男。でも逆は、なかなか見ない。気づいてましたよね。
2. 四十五の国の一万四千人に、恋人に求めるものを聞いた調査があります。
3. 男性は見た目と若さを重く見て、女性は稼ぐ力を重く見る。この差は、どの国でも消えませんでした。
4. だから、見た目で負けた男にも、お金や地位、性格という別の武器がある。
5. でも、見た目で負けた女性の別の武器は、男性の採点に入りにくい。
6. ところが研究では、長く知り合うほど、魅力は見た目より中身で決まっていきます。
7. つまり答えは、男は見た目を、女は見た目以外を重く見るから。その差が、美女と野獣を生むのです。
8. そして見た目で負けても、時間は味方になる。それは、男も女も同じです。

## vox-firstsight — 一目惚れと、時間をかけた恋は何が違うのか

昼1・夜2の運用（2026-12-14 夜1、夜を 2 時間前倒しした最初の回）。心理学・オーナー指定の順の 2 本目、冒頭ささやき。約 400 人の出会いの瞬間（Zsok ら 2017：一目惚れの決め手は見た目、評価 1 段ごとにオッズ約 9 倍、親しさ・ずっと一緒にいたい気持ちは強くない、出会いのパーティーで両思いゼロ）、友達から始まると性格が似ていて見た目の釣り合いは弱い（Barelds & Barelds-Dijkstra 2007、Hunt ら 2015）、答えのカード「入り口が違う」、続いているカップルでは幸せさはほぼ同じ。棒とメーターは模式図。砂時計の切り抜きは緑の映り込みを抜いた asset/hourglass.rekey.png。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-firstsight/film/`（`make.py render vox-firstsight` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-firstsight/narration-request.json`（vox-firstsight-v1）、`promos/vox-firstsight/image-request.json`（vox-firstsight-parts-v1） |
| 生成物（コミット済み） | `promos/vox-firstsight/narration/narration.wav`、`promos/vox-firstsight/generated-images/` |
| 検査（`make.py qa`） | 45.2 秒、1080×1920、30/1 fps、-14.0 LUFS、ピーク -1.1 dBFS、合格 |
| 音声の実測 | 52.96 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（glasses, hourglass） |
| 見本 | [previews/vox-firstsight.mp4](previews/vox-firstsight.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-firstsight-contact.jpg) |
| 使った部品 | `mono`, `print`, `rule`, `sans`, `sheet`, `sticky` |
| 画面の出典 | 出典：Zsok ら (2017, Personal Relationships, 396人)、Barelds & Barelds-Dijkstra (2007, 137組)、Hunt ら (2015, Psychological Science) ／ 棒とメーターは模式図。「約9倍」は見た目の評価1段ごとのオッズ比。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. あなたの一目惚れ。それ、恋というより、ほぼ見た目への反応です。
2. オランダの大学が、およそ四百人の、出会いの瞬間を調べました。
3. 決め手は見た目。見た目の点が一段上がるごとに、一目惚れは約九倍起きやすくなりました。
4. しかもその瞬間、親しさや、ずっと一緒にいたい気持ちは、強くありませんでした。
5. だから、出会いのパーティーの一目惚れに、両思いは一つもありませんでした。
6. では、時間をかけた恋は？友達から始まった二人は、見た目より、性格が似ていました。
7. つまり答えは、一目惚れは見た目から、時間をかけた恋は中身から始まる。入り口が違うのです。
8. ところが、続いているカップルで比べると、幸せさはほぼ同じ。一目惚れも、育てれば恋になります。

## vox-marshmallow — 我慢できる子は、本当に成功するのか

昼1・夜2の運用（2026-12-14 夜2）。心理学・オーナー指定の順の 3 本目、冒頭ささやき。お菓子を一人で我慢できたらもう一つ（Mischel ら 1989）、長く待てた子ほど後の成績が良かった（棒は模式図）、900 人超のやり直しで差は小さく、家の豊かさ・もともとの学力をそろえるとさらに縮む（Watts ら 2018、縮む棒は模式図）、約束を破られた子は平均 3 分・守られた子は 12 分（Kidd ら 2013、28 人）、答えのカード「育った環境」。Watts への「統制しすぎ」批判があるので「ほとんどノー」「縮んだ」と言い、ゼロとは言わない。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-marshmallow/film/`（`make.py render vox-marshmallow` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-marshmallow/narration-request.json`（vox-marshmallow-v1）、`promos/vox-marshmallow/image-request.json`（vox-marshmallow-parts-v1） |
| 生成物（コミット済み） | `promos/vox-marshmallow/narration/narration.wav`、`promos/vox-marshmallow/generated-images/` |
| 検査（`make.py qa`） | 42.8 秒、1080×1920、30/1 fps、-14.0 LUFS、ピーク -1.5 dBFS、合格 |
| 音声の実測 | 49.16 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（plate, timer） |
| 見本 | [previews/vox-marshmallow.mp4](previews/vox-marshmallow.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-marshmallow-contact.jpg) |
| 使った部品 | `mono`, `print`, `rule`, `sans`, `sheet`, `sticky` |
| 画面の出典 | 出典：Mischel ら (1989, Science)、Watts, Duncan & Quan (2018, Psychological Science, 900人超)、Kidd, Palmeri & Aslin (2013, Cognition, 28人・平均の待ち時間) ／ 成績の差の棒は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 待てない子は、将来しくじる。あなたも、そう思わされてきましたよね。
2. 一人きりの部屋で、お菓子を我慢できたら、もう一つもらえる。有名な実験です。
3. 長く待てた子ほど、後の成績が良かった。だから、我慢は才能だと言われてきました。
4. ところが、九百人を超える子どもで追試すると、その差はぐっと小さくなりました。
5. しかも、家の豊かさや、もともとの学力をそろえると、差はさらに縮みました。
6. 別の実験では、約束を破られた子は三分で食べ、守られた子は十二分待てました。
7. つまり答えは、ほとんどノー。成功とつながっていたのは、我慢強さより、育った環境でした。
8. 待てなかった子は、ダメなんじゃない。待つ理由が、なかっただけです。

## vox-scent — 好きな人の匂いは、なぜいい匂いなのか

昼1・夜2の運用（2026-12-15 昼）。心理学・オーナー指定の順の 4 本目、冒頭ささやき。男性が 2 晩着た T シャツを女性が嗅ぐ実験（Wedekind ら 1995：免疫の遺伝子が違う人ほどいい匂い、今の・昔の恋人を思い出す）、大きな調べ直しではつながらない（Havlíček ら 2020 のメタ分析）、恋人のシャツで体が落ち着いたのは恋人の匂いだと気づいた人（Hofer ら 2018、Spengler ら 2026 も同じ傾向）、答えのカード「好きな人の匂いだと分かっているから」。棒はすべて模式図。2026 の研究で恋人の匂いのストレス低下は全体では再現しなかったので「落ち着く近道」とは言わない。ピルの話は入れない。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-scent/film/`（`make.py render vox-scent` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-scent/narration-request.json`（vox-scent-v1）、`promos/vox-scent/image-request.json`（vox-scent-parts-v1） |
| 生成物（コミット済み） | `promos/vox-scent/narration/narration.wav`、`promos/vox-scent/generated-images/` |
| 検査（`make.py qa`） | 43.7 秒、1080×1920、30/1 fps、-14.0 LUFS、ピーク -1.2 dBFS、合格 |
| 音声の実測 | 51.29 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（shirt, jar） |
| 見本 | [previews/vox-scent.mp4](previews/vox-scent.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-scent-contact.jpg) |
| 使った部品 | `mono`, `print`, `rule`, `sans`, `sheet`, `sticky` |
| 画面の出典 | 出典：Wedekind ら (1995, Proc. R. Soc. B)、Havlíček, Winternitz & Roberts (2020, Phil. Trans. R. Soc. B)、Hofer ら (2018, JPSP)、Spengler ら (2026) ／ 棒はすべて模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 好きな人の服の匂い、こっそり嗅いだこと、ありますよね。理由があるんです。
2. 男性が二晩着たTシャツを、女性が嗅いで点をつける実験があります。
3. すると女性は、自分と免疫の遺伝子が違う男性の匂いほど、いい匂いだと答えた。
4. しかもその匂いは、今の恋人や昔の恋人を思い出させることが多かったのです。
5. ところが、もっと大きな調べ直しでは、遺伝子と匂いの好みは、つながらなかった。
6. 別の実験では、恋人のシャツで体が落ち着いたのは、それが恋人の匂いだと気づいた女性でした。
7. つまり答えは、遺伝子より、それが好きな人の匂いだと分かっているから、いい匂いなのです。
8. 嗅いでいたあなたは、変じゃない。鼻は、相手が誰かを覚えているのです。

## vox-jealous — 浮気で許せないのは、男女で違うのか

昼1・夜2の運用（2026-12-15 夜1）。心理学・オーナー指定の順の 5 本目、冒頭ささやき。6 万人超に 2 択（Frederick & Fales 2016：体の浮気がつらいのは男性 54%・女性 35%、数が増える棒）、体と心の帯（内訳は 2 択の残り）、研究者の説明（男は父親が分からない不安・女は相手を失う不安、Buss ら 1992）、別々に点数にすると男女とも両方に傷つく（DeSteno ら 2002、Harris 2003、棒は模式図）、答えのカード「どちらも許せない」。Buss の女性側の数字は確かめきれなかったので使わない。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-jealous/film/`（`make.py render vox-jealous` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-jealous/narration-request.json`（vox-jealous-v1）、`promos/vox-jealous/image-request.json`（vox-jealous-parts-v1） |
| 生成物（コミット済み） | `promos/vox-jealous/narration/narration.wav`、`promos/vox-jealous/generated-images/` |
| 検査（`make.py qa`） | 48.6 秒、1080×1920、30/1 fps、-14.1 LUFS、ピーク -1.2 dBFS、合格 |
| 音声の実測 | 56.93 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（phone, heart） |
| 見本 | [previews/vox-jealous.mp4](previews/vox-jealous.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-jealous-contact.jpg) |
| 使った部品 | `mono`, `print`, `rule`, `sans`, `sheet`, `sticky` |
| 画面の出典 | 出典：Frederick & Fales (2016, Archives of Sexual Behavior, 63,894人・2択)、Buss ら (1992, Psychological Science)、DeSteno ら (2002, JPSP)、Harris (2003, PSPR) ／ 帯の内訳と点数の棒は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 恋人の浮気。体だけなら、許せますか。心だけなら、許せますか。
2. アメリカで、六万人以上に、どちらの浮気がつらいかを選んでもらいました。
3. 体の浮気がつらいと選んだのは、男性の五十四パーセント、女性の三十五パーセント。
4. 女性は、心が離れるほうがつらい人が多い。男女で、許せない所がずれているのです。
5. 根っこには、男は自分の子か分からなくなる不安、女は相手を失う不安があると言われます。
6. ところが、一つを選ばせず、それぞれのつらさを点数にすると、男女とも両方に深く傷つく。
7. つまり答えは、男は体、女は心に傾く。でもそれは傾きで、どちらも許せないのが本音です。
8. だから、体だけ、心だけという言い訳は、どちらにも通じません。

## vox-matching — 人は、自分と釣り合う人を選ぶのか

昼1・夜2の運用（2026-12-15 夜2）。心理学・オーナー指定の順の 6 本目、冒頭ささやき。くじで組ませたダンス（Walster ら 1966、752 人：また会いたいかは相手の見た目だけ、自分の見た目は関係なし）、現実のカップルは見た目が似ている（Feingold 1988）、ネットでは少し上に声をかけ上すぎると返事がない（Taylor ら 2011、模式図）、釣り合いは返事の結果（4 段の流れ）、答えのカード（価値観 r=.58・見た目 .39・性格 .08：Horwitz ら 2023、Feingold 1988）。学歴の数字は確かめきれず外した。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-matching/film/`（`make.py render vox-matching` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-matching/narration-request.json`（vox-matching-v1）、`promos/vox-matching/image-request.json`（vox-matching-parts-v1） |
| 生成物（コミット済み） | `promos/vox-matching/narration/narration.wav`、`promos/vox-matching/generated-images/` |
| 検査（`make.py qa`） | 44.6 秒、1080×1920、30/1 fps、-14.1 LUFS、ピーク -1.3 dBFS、合格 |
| 音声の実測 | 52.46 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（shoes, scale） |
| 見本 | [previews/vox-matching.mp4](previews/vox-matching.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-matching-contact.jpg) |
| 使った部品 | `mono`, `print`, `rule`, `sans`, `sheet`, `sticky` |
| 画面の出典 | 出典：Walster ら (1966, JPSP, 752人)、Feingold (1988, Psychological Bulletin)、Taylor ら (2011, PSPB)、Horwitz ら (2023, Nature Human Behaviour, 199研究) ／ 答えの棒はカップルの似かたの相関（価値観・性格は Horwitz ら、見た目は Feingold）。そのほかの図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. あなたの恋人、正直、釣り合ってますか。そこには、残酷な仕組みがあります。
2. 新入生およそ七百五十人を、くじで組ませてダンスパーティーをした実験があります。
3. また会いたいかを決めたのは、相手の見た目だけ。自分の見た目は、関係なかった。
4. なのに現実のカップルは、見た目が似ている。なぜでしょう。
5. ネットの出会いでは、誰もが少し上の相手に声をかける。でも、上すぎると返事が来ない。
6. だから釣り合いは、望んだ結果ではなく、返事をくれる相手と結ばれた結果なのです。
7. つまり答えは、選ばれる範囲で釣り合う。一番そろうのは、見た目より価値観です。
8. だから、性格まで同じ人を探さなくていい。夫婦でも、性格はほとんど似ていません。

## vox-spotlight — あなたの失敗、周りは覚えているのか

昼1・夜2の運用（2026-12-16 昼）。心理学・オーナー指定の順の 7 本目、冒頭ささやき。恥ずかしい T シャツで教室へ（Gilovich ら 2000：本人の予想は約半分、実際に気づいたのはおよそ 2 割、棒は模式図）、スポットライトを倍明るく感じる（光の図は模式図）、人前の失敗で周りの評価を厳しく予想（Savitsky ら 2001、模式図）、あなたは失敗だけ・周りはほかの面も（✕と点の図）、答えのカード「ほとんど覚えていない」。元論文の細かい割合は原文で確かめられず「およそ」で言う。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-spotlight/film/`（`make.py render vox-spotlight` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-spotlight/narration-request.json`（vox-spotlight-v1）、`promos/vox-spotlight/image-request.json`（vox-spotlight-parts-v1） |
| 生成物（コミット済み） | `promos/vox-spotlight/narration/narration.wav`、`promos/vox-spotlight/generated-images/` |
| 検査（`make.py qa`） | 44.8 秒、1080×1920、30/1 fps、-14.1 LUFS、ピーク -1.4 dBFS、合格 |
| 音声の実測 | 52.73 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（room, shirt） |
| 見本 | [previews/vox-spotlight.mp4](previews/vox-spotlight.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-spotlight-contact.jpg) |
| 使った部品 | `mono`, `print`, `rule`, `sans`, `sheet`, `sticky` |
| 画面の出典 | 出典：Gilovich, Medvec & Savitsky (2000, JPSP)、Savitsky, Epley & Gilovich (2001, JPSP) ／ 棒と光の図は模式図（割合は「およそ」）。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. あの日のあなたの失敗。あれ、まだみんな覚えてると思ってませんか。
2. 恥ずかしいTシャツを着せて、学生を教室に入らせる実験があります。
3. 本人は、半分くらいの人が気づくと予想しました。でも実際に気づいたのは、およそ二割だけ。
4. 人は、自分に当たるスポットライトを、実際の倍ほど明るく感じているのです。
5. しかも、人前で問題に失敗した人は、周りの評価を、実際より厳しく予想しました。
6. なぜなら、あなたは失敗の瞬間だけを見ている。でも周りは、あなたの他の面も見ているから。
7. つまり答えは、周りはほとんど覚えていない。覚えていても、あなたが思うほど厳しくはないのです。
8. だから、あの失敗を覚えているのは、たぶん、あなただけです。

## vox-bridge — 吊り橋で、恋は生まれるのか

昼1・夜2の運用（2026-12-16 夜1）。心理学・オーナー指定の順の 8 本目、冒頭ささやき。揺れる高い吊り橋と頑丈な低い橋（Dutton & Aron 1974：電話は 18 人中 9 人 対 16 人中 2 人、点の図）、恐怖と恋のドキドキの取り違え、ドキドキすると魅力的な相手はもっと好かれ・そうでない相手はもっと嫌われる（White ら 1981、上下の棒は模式図）、印象を大きくするだけ（円の図）、答えのカード「魅力的に見える時だけ」。橋は本人が選んだ・男性の聞き手では差なし、は画面の出典に。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-bridge/film/`（`make.py render vox-bridge` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-bridge/narration-request.json`（vox-bridge-v1）、`promos/vox-bridge/image-request.json`（vox-bridge-parts-v1） |
| 生成物（コミット済み） | `promos/vox-bridge/narration/narration.wav`、`promos/vox-bridge/generated-images/` |
| 検査（`make.py qa`） | 44.8 秒、1080×1920、30/1 fps、-14.0 LUFS、ピーク -1.2 dBFS、合格 |
| 音声の実測 | 53.16 秒（声 Charon） |
| 画像 | 2 枚、約 0.07 ドル（bridge, phone） |
| 見本 | [previews/vox-bridge.mp4](previews/vox-bridge.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-bridge-contact.jpg) |
| 使った部品 | `mono`, `print`, `rule`, `sans`, `sheet`, `sticky` |
| 画面の出典 | 出典：Dutton & Aron (1974, JPSP：電話は18人中9人 対 16人中2人、橋は本人が選んだ)、White, Fishbein & Rutstein (1981, JPSP) ／ 好き・嫌いの棒と円の図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工 |

台本（ナレーションの全文）:

1. 好きな人をお化け屋敷に誘えば、恋が生まれる。そう思っていませんか。
2. 揺れる高い吊り橋と、頑丈な低い橋。渡り終えた男性に、女性が電話番号を渡しました。
3. 後で電話してきたのは、揺れる橋で半分。頑丈な橋では、八人に一人だけでした。
4. 恐怖のドキドキを、恋のドキドキと取り違えたのです。
5. でも別の実験では、ドキドキさせると、魅力的な相手はもっと好かれ、そうでない相手はもっと嫌われました。
6. ドキドキは恋を作らない。もともとの印象を、大きくするだけなのです。
7. つまり答えは、生まれることはある。でもそれは、相手がもともと魅力的に見えている時だけ。
8. だから、お化け屋敷の前に、まず普通に好かれること。順番を間違えると、逆効果です。

## vox-jam — 選択肢が多いと、なぜ選べないのか（新しい作り方の 1 本目）

オーナー依頼（2026-12-16「一旦今までの作り方を忘れて超ハイクオリティな解説動画」）。机コラージュではなく `promos/studio/`（HTML/SVG＋GSAP を 1 本の止めたタイムラインで 60 fps に書き出し、効果音と曲は場面が書き出すイベントから Python で合成）。設計は `promos/studio/SPEC-vox-jam.md`。軌道で回るプロフィールカード、7 区切りの輪が手がかりで埋まる問いの欄（なぜ選べない？→犯人は多すぎ？→じゃあ、なぜ？→答え！）、回転台のジャム（Iyengar & Lepper 2000：買った割合は 10 分の 1、100 個の点）、24 人と 6 人の双子と満足のハート（D'Angelo & Toma 2017、追試では逆の結果も）、49 枚のタイルが平均の山になる（Scheibehenne ら 2010、ほぼ 0）、比べる線が絡む 6 枚と方位磁針（Chernev ら 2015）、答え「何で選ぶか」、物差しで並べ替え、最後のフレームが最初に戻るループ。曲は 120 BPM、Dm→E♭→F の転調。ナレーション `vox-jam-v1` は最初 HTTP 402（残高切れ、課金なし）、補充後に成功。見本は本番の書き出しの縮小版。投稿は公開（2026-12-16 夜2、遅れて）。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-jam/film/`（`make.py render vox-jam` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-jam/narration-request.json`（vox-jam-v1） |
| 生成物（コミット済み） | `promos/vox-jam/narration/narration.wav` |
| 検査（`make.py qa`） | 47.5 秒、1080×1920、60/1 fps、-14.5 LUFS、ピーク -3.3 dBFS、合格 |
| 音声の実測 | 55.67 秒（声 Charon） |
| 画像 | 0 枚、約 0.00 ドル（なし） |
| 見本 | [previews/vox-jam.mp4](previews/vox-jam.mp4)（720×1280、確認用の縮小版） |
| 使った部品 | — |

台本（ナレーションの全文）:

1. アプリにいい人が多すぎて、だれも選べない。それ、あなたのせいじゃない。
2. 試食のジャムを、二十四種類にした日と、六種類にした日を比べた実験があります。
3. 足を止めた人は、二十四種類の日が多かった。でも、そこから買った人の割合は、十分の一でした。
4. 恋人選びでも、二十四人から選んだ人は、六人から選んだ人より、後の満足が低かった。
5. ところが、似た実験をたくさん集めて平均すると、多すぎる悪さは、ほぼゼロでした。
6. 選べなくなるのは、比べにくい時や、自分の好みがはっきりしない時です。
7. つまり答えは、数が多いからではなく、何で選ぶかが決まっていないから、選べないのです。
8. だから選ぶ前に、一つだけ決める。顔か、優しさか。それだけで、選びやすくなります。

## vox-loss — 失う痛みは、得る喜びより大きいのか

昼1・夜2の運用（2026-12-17 昼、大きく遅れて投稿）。オーナーの選択「CDEを使い分けて。Eが多め」の最初の全編で、E ミニチュア3D（`promos/studio/`、絵はすべてコード、画像生成なし）。全編用の世界 `film/world.js`（6 つの浮島、カメラの巡回、ピン人形、字幕、出典）を作り、ほかの E 作品の土台にする。マグカップの実験（Kahneman, Knetsch & Thaler 1990：もらった人は約 7 ドルでないと売らない、もらっていない人は約 3 ドル）、損は得のおよそ 2 倍（Brown, Imai, Vieider & Camerer 2024：607 の推定の平均 1.955）、小さな額では差がほとんど出ないという研究（Gal & Rucker 2018、反論もあり）、答え「大きい」、「持っていなかったら買うか」。最後のコインが最初に戻るループ。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-loss/film/`（`make.py render vox-loss` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-loss/narration-request.json`（vox-loss-v1） |
| 生成物（コミット済み） | `promos/vox-loss/narration/narration.wav` |
| 検査（`make.py qa`） | 43.6 秒、1080×1920、60/1 fps、-14.2 LUFS、ピーク -3.2 dBFS、合格 |
| 音声の実測 | 50.75 秒（声 Charon） |
| 画像 | 0 枚、約 0.00 ドル（なし） |
| 見本 | [previews/vox-loss.mp4](previews/vox-loss.mp4)（720×1280、確認用の縮小版） |
| 使った部品 | — |

台本（ナレーションの全文）:

1. 拾ったお金はすぐ忘れるのに、落としたお金は、何日も頭から離れない。
2. アメリカの大学で、半分の学生にだけ、マグカップを配った実験があります。
3. もらった人は、約七ドルでないと売らない。もらっていない人は、約三ドルしか払わない。
4. 同じカップなのに、自分の物になったとたん、手放すのが損に感じるのです。
5. たくさんの研究をまとめると、失う痛みは、得る喜びの、およそ二倍でした。
6. ところが、小さな額では、この差がほとんど出ないという研究もあります。
7. つまり答えは、大きい。特に、大事な物や大きなお金ほど、失う痛みが勝ちます。
8. だから手放せない時は、自分に聞く。今それを持っていなかったら、買うだろうか。

## vox-obey — 人は、命令されたらどこまでやるのか

昼1・夜2の運用（2026-12-17 夜1、遅れて）。E ミニチュア3D の 2 本目（`vox-loss` の世界 `film/world.js` を土台に、実験室のコンソール・仕切りの壁・白衣の人形・メガホンなどを足した）。電気ショックの実験（Milgram 1963：40 人中 26 人が最大まで。相手は役者で電気は流れていない。マンガ的な表現で、痛がる描写はしない）、46 年後のやり直し（Burger 2009：相手が叫んだ 150 ボルトを超えて続けようとしたのは 7 割。150 ボルトで止める設計）、「選ぶ権利はない、続けなさい」と命令されると全員がやめた（Burger, Girgis & Manning 2011）、人を動かしたのは「研究のために必要」という言葉（Haslam, Reicher & Birney 2014）。答え「ずっと先まで。ただし命令ではなく、良いことのためだと信じた時」。最後に一時停止して最初のコンソールの構図に戻るループ。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-obey/film/`（`make.py render vox-obey` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-obey/narration-request.json`（vox-obey-v1） |
| 生成物（コミット済み） | `promos/vox-obey/narration/narration.wav` |
| 検査（`make.py qa`） | 45.2 秒、1080×1920、60/1 fps、-14.4 LUFS、ピーク -3.4 dBFS、合格 |
| 音声の実測 | 53.7 秒（声 Charon） |
| 画像 | 0 枚、約 0.00 ドル（なし） |
| 見本 | [previews/vox-obey.mp4](previews/vox-obey.mp4)（720×1280、確認用の縮小版） |
| 使った部品 | — |

台本（ナレーションの全文）:

1. あなたも、白衣の人に頼まれたら、たぶん最後のボタンまで押す。
2. 隣の部屋の人が答えを間違えるたび、電気ショックを強くしていく実験がありました。
3. 相手は役者で、押す人は知りません。それでも三人に二人が、一番強いボタンまで押しました。
4. 四十年以上あとにやり直しても、相手が叫んだあと、七割の人が続けようとしました。
5. ところが、選ぶ権利はない、続けなさい、とはっきり命令された人は、全員がやめました。
6. 人を動かしたのは命令ではなく、研究のために必要です、という言葉でした。
7. つまり答えは、ずっと先まで。ただし命令ではなく、良いことのためだと信じた時です。
8. だから、みんなのため、と言われた時ほど、一度止まって、自分に聞いてみて。

## vox-mere — 何度も見ると、なぜ好きになるのか

昼1・夜2の運用（2026-12-17 夜2、遅れて）。C 紙のジオラマの最初の全編（`lab-paper` の紙の舞台を、全編用の世界 `film/world.js` に作り直した：重ねた紙の舞台、紙の人形、切り紙の文字、紙の帯の字幕）。授業に話しかけない女性が 0・5・10・15 回出席した実験（Moreland & Beach 1992：来た回数が多いほど魅力的と評価。評価の数値は確かめきれず画面に出さない）、見慣れて処理が楽になった気持ちを好きと取り違えるという説明（Bornstein & D'Agostino 1992）、見せすぎると飽きて効果が止まる（Bornstein, Kale & Cornell 1990）、答え「見慣れて楽になった気持ちを、好きと取り違えるから」、「少しずつ何度も会う」。最後に幕が下りて最初のバス停に戻るループ。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-mere/film/`（`make.py render vox-mere` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-mere/narration-request.json`（vox-mere-v1） |
| 生成物（コミット済み） | `promos/vox-mere/narration/narration.wav` |
| 検査（`make.py qa`） | 39.3 秒、1080×1920、60/1 fps、-14.5 LUFS、ピーク -3.2 dBFS、合格 |
| 音声の実測 | 46.88 秒（声 Charon） |
| 画像 | 0 枚、約 0.00 ドル（なし） |
| 見本 | [previews/vox-mere.mp4](previews/vox-mere.mp4)（720×1280、確認用の縮小版） |
| 使った部品 | — |

台本（ナレーションの全文）:

1. 最初はなんとも思わなかった人を、いつの間にか好きになっていた。
2. 大学の授業に、話しかけない女性を、来る回数を変えて座らせた実験があります。
3. 一度も来なかった人より、十五回来た人のほうが、魅力的だと評価されました。
4. 一言も話していないのに、見た回数だけで、好きの気持ちが上がったのです。
5. 見慣れた物は、頭が楽に処理できる。その楽さを、好きだと勘違いすると考えられています。
6. ところが、見せすぎると飽きて、この効果が止まるという研究もあります。
7. つまり答えは、見慣れて楽になった気持ちを、好きと取り違えるからです。
8. だから好きな人には、少しずつ何度も会う。長く居すぎず、また会いたいで終わること。

## vox-handsome — 顔がいい人は、なぜ得をするのか

昼1・夜2の運用（2026-12-18 昼、大きく遅れて）。E ミニチュア3D を**共通エンジン `promos/studio/engine/e/` とテンプレート `promos/studio/templates/E/`** で作った最初の全編（`make.py new --style E`）。顔写真だけで性格・結婚・仕事を想像させる実験（Dion, Berscheid & Walster 1972）、給料の差（Hamermesh & Biddle 1994：見た目が良い人は約 5% 多く、平均より下とされた人は約 9% 少ない。9%・5% は要約資料の数字で、元の論文の言い方は損が 5〜10%）、答え「思い込み」、顔のあと中身の証拠を探す。最後に最初の構図へ戻るループ。投稿は公開。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-handsome/film/`（`make.py render vox-handsome` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-handsome/narration-request.json`（vox-handsome-v1） |
| 生成物（コミット済み） | `promos/vox-handsome/narration/narration.wav` |
| 検査（`make.py qa`） | 45.8 秒、1080×1920、60/1 fps、-14.6 LUFS、ピーク -1.8 dBFS、合格 |
| 音声の実測 | 53.72 秒（声 Charon） |
| 画像 | 0 枚、約 0.00 ドル（なし） |
| 見本 | [previews/vox-handsome.mp4](previews/vox-handsome.mp4)（720×1280、確認用の縮小版） |
| 使った部品 | — |

台本（ナレーションの全文）:

1. 顔がいい人を見ると、性格まで良さそうに見える。あなたも、そうでしょう。
2. 大学生に顔写真だけを見せて、その人の性格や将来を想像してもらう実験がありました。
3. 見た目がいい人ほど、優しくて、幸せな結婚をして、いい仕事につくと答えたのです。
4. 顔の良さが、見えない中身まで、良く見せてしまうのです。
5. 実際の給料を調べた研究でも、見た目がいい人は、約五パーセント多くもらっていました。
6. ところが、もっと大きかったのは、平均より下とされた人の損。約九パーセント少なかったのです。
7. つまり答えは、顔の良さで、中身まで良いと思い込まれるから。逆の損も、同時に起きています。
8. だから人を見る時は、顔を見たあとに、一つだけ、中身の証拠を探してみて。

## vox-conform — 人は、なぜ周りに合わせてしまうのか

2026-12-18 夜1。E ミニチュア3D。アッシュの線の比較実験（Asch 1951, 1956）で、少なくとも一度は周囲の誤答に合わせたのは約4人に3人。正答を言う人が一人いると同調は減った。ひとりになる怖さを描き、最初に声を上げる主人公に二人が続いて冒頭に戻る。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-conform/film/`（`make.py render vox-conform` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-conform/narration-request.json`（vox-conform-v1） |
| 生成物（コミット済み） | `promos/vox-conform/narration/narration.wav` |
| 検査（`make.py qa`） | 43.3 秒、1080×1920、60/1 fps、-14.7 LUFS、ピーク -3.4 dBFS、合格 |
| 音声の実測 | 50.64 秒（声 Charon） |
| 画像 | 0 枚、約 0.00 ドル（なし） |
| 見本 | [previews/vox-conform.mp4](previews/vox-conform.mp4)（720×1280、確認用の縮小版） |
| 使った部品 | — |

台本（ナレーションの全文）:

1. 本当は違うと思ったのに、みんなに合わせて、うなずいたことはありませんか。
2. 線の長さを比べるだけの簡単なテストを、周りが全員サクラの部屋でやらせた実験があります。
3. サクラがわざと間違えた答えを言うと、四人に三人が、少なくとも一度は合わせました。
4. 一人なら、ほとんど誰も間違えない問題なのに、です。
5. ところが、正しい答えを言う味方が一人いるだけで、合わせる人は大きく減りました。
6. 仲間外れになる怖さが、目に見える答えさえ、曲げてしまうのです。
7. つまり答えは、ひとりになるのが怖いから。でも、味方が一人いれば、人は本当のことを言える。
8. だから、違うと思ったら、最初に言う。あなたの一言が、誰かの味方になります。

## vox-bystander — 人が多いと、なぜ誰も助けないのか

2026-12-18 夜2。E ミニチュア3D。インターホン実験（Darley & Latané 1968）での個人の報告率と、街頭の争い（Philpot ら 2020）で誰かが介入した場面の割合を区別する。責任が分かれる様子を光で示し、最後に一人を指名して冒頭の広場に戻る。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-bystander/film/`（`make.py render vox-bystander` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-bystander/narration-request.json`（vox-bystander-v1） |
| 生成物（コミット済み） | `promos/vox-bystander/narration/narration.wav` |
| 検査 | 記録なし |
| 音声の実測 | 54.48 秒（声 Charon） |
| 画像 | 0 枚、約 0.00 ドル（なし） |
| 見本 | [previews/vox-bystander.mp4](previews/vox-bystander.mp4)（720×1280、確認用の縮小版） |
| 使った部品 | — |

台本（ナレーションの全文）:

1. 人がたくさんいる場所で倒れたら、誰かが助けてくれる。そう思っていませんか。
2. インターホンの向こうで、相手が発作を起こしたように聞こえる実験がありました。
3. 一人だと思った人は八割以上が動いたのに、ほかに四人いると思うと、三割ほどでした。
4. 誰かがやるだろう、と責任が薄まって、体が動かなくなるのです。
5. ところが、町の防犯カメラの映像を調べると、ほとんどのケンカで、誰かが止めに入っていました。
6. しかも、周りの人が多いほど、助ける人が出やすかったのです。
7. つまり答えは、責任が分かれるから。でも本当に危ない場面では、人は思ったより助け合う。
8. だから助けを呼ぶ時は、そこの黒い服の人、と一人を指名する。それだけで、人は動きます。

## vox-dirty-key — うんこがついた手、何持ってた？

2026-12-19 臨時枠。E ミニチュア3D。ホテルの接客に抜き打ちの記憶クイズを仕込んだ。Fernandes ら（2021）実験3で、全体では汚れた手に載った物がより多く思い出された。チョコと下痢の説明で効果が変わるかは不明。受付、鍵、無料サービスは寸劇。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-dirty-key/film/`（`make.py render vox-dirty-key` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-dirty-key/narration-request.json`（vox-dirty-key-v1） |
| 生成物（コミット済み） | `promos/vox-dirty-key/narration/narration.wav` |
| 検査 | 記録なし |
| 音声の実測 | 53.9 秒（声 Charon） |
| 画像 | 0 枚、約 0.00 ドル（なし） |
| 見本 | [previews/vox-dirty-key.mp4](previews/vox-dirty-key.mp4)（720×1280、確認用の縮小版） |
| 使った部品 | — |

台本（ナレーションの全文）:

1. 当ホテルへようこそ。あ、すみません。この手、うんこついてます。
2. 今、ちょっと手を引っ込めた人。大学で、こんな実験がありました。
3. 学生に、きれいな手や、茶色く汚れた手が、いろんな物を持ってる写真を見せます。
4. 汚れの正体は、チョコとピーナッツバター。ここから、研究者がひどい。
5. 同じ写真なのに、片方のグループには、チョコです。もう片方には、感染症の人の下痢です。
6. そして抜き打ちテスト。さっき写真に写ってた物、いくつ思い出せますか。
7. 答えは、汚れた手の物のほうが、記憶に残りました。下痢の説明が効いたかは、不明です。
8. では、お客様。最初にお渡しした物は？うんこ？鍵です。うんこは当館のサービスです。

## vox-one-star — 「一生忘れません」なぜ星ひとつ？

2026-12-20 改訂版。E ミニチュア3D。星ひとつの口コミを起点に、新人が心理学の研究を接客に応用するまでを追う。Fernandes ら（2021）実験3の、両群を合わせた汚れた手と清潔な手の比較。ホテルと口コミは創作。公開済みの旧版とは別に保存。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-one-star/film/`（`make.py render vox-one-star` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-one-star/narration-request.json`（vox-one-star-v1） |
| 生成物（コミット済み） | `promos/vox-one-star/narration/narration.wav` |
| 完成版 | [1080×1920](previews/vox-one-star-1080p.mp4) |
| 検査 | 記録なし |
| 音声の実測 | 51.6 秒（声 Charon） |
| 画像 | 0 枚、約 0.00 ドル（なし） |
| 見本 | [previews/vox-one-star.mp4](previews/vox-one-star.mp4)（720×1280、確認用の縮小版） |
| 使った部品 | — |

台本（ナレーションの全文）:

1. 一生忘れません。星、ひとつ。このホテル、何をやらかしたんでしょう。
2. 支配人が言いました。お客様の記憶に残る接客を。そこで新人が開いたのは、心理学の論文。
3. 学生に、日用品を持つ手の写真を見せます。きれいな手と、茶色い何かでベッタベタの手。
4. まさか、うんこ？ご安心ください。チョコとピーナッツバターです。
5. 学生は、誰がどの品物に触ったかを覚えます。ところが最後に、抜き打ちテスト。
6. 写真にあった物を、書けるだけ書いて。どっちの手の物を、多く思い出したでしょう。
7. 答えは、汚れた手のほう。これだ。新人、両手をチョコに突っ込みます。
8. お客様、お部屋の鍵でございます。先に大浴場へどうぞ。あなたが。

## vox-pay-per-view — サルはどんな写真に課金する？

2026-12-22 夕方。E ミニチュア3D。写真屋に置き換え、写真と引き換えにジュースが減り、ある写真では逆に増える様子を液面で示す。Deaner ら（2005）と Watson ら（2009）。店と領収書は創作。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-pay-per-view/film/`（`make.py render vox-pay-per-view` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-pay-per-view/narration-request.json`（vox-pay-per-view-v1） |
| 生成物（コミット済み） | `promos/vox-pay-per-view/narration/narration.wav` |
| 検査 | 記録なし |
| 音声の実測 | 49.58 秒（声 Charon） |
| 画像 | 0 枚、約 0.00 ドル（なし） |
| 見本 | [previews/vox-pay-per-view.mp4](previews/vox-pay-per-view.mp4)（720×1280、確認用の縮小版） |
| 使った部品 | — |

台本（ナレーションの全文）:

1. サルのお尻の写真が売れました。お買い上げいただいたのも、サルです。
2. 実験で、オスのアカゲザルが選びます。ジュースだけか、ジュースと写真か。
3. 写真つきのほうは、ジュースが少なめ。それでも見たい写真は、あるのか。
4. まず、メスのお尻。売れました。続いて、群れで偉いサルの顔。これも売れた。
5. ところが、順位の低いサルの顔。お値段、無料。客、無言で押し返します。
6. ジュースを増やして、やっと釣り合った。見る側に、ギャラが出ます。
7. 偉いサルの顔なら全員に売れる？　別の実験の答えは、ノー。好みは分かれました。
8. あ、お客様。こちらのお会計は済んでます。あなたの時間から引いときました。

## vox-mic-thief — 自分の話をするために、いくら損した？

2026-12-23 昼。D マンガ。失恋相談を乗っ取った友人の裁判で、裁判長にも同じ癖が出る。Tamir & Mitchell（2012）研究2で、自分について答えるために手放した報酬は、得られたはずの額の平均17％。法廷は創作。4対3セントは説明用の例。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-mic-thief/film/`（`make.py render vox-mic-thief` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-mic-thief/narration-request.json`（vox-mic-thief-v1） |
| 生成物（コミット済み） | `promos/vox-mic-thief/narration/narration.wav` |
| 検査 | 記録なし |
| 音声の実測 | 52.19 秒（声 Charon） |
| 画像 | 0 枚、約 0.00 ドル（なし） |
| 見本 | [previews/vox-mic-thief.mp4](previews/vox-mic-thief.mp4)（720×1280、確認用の縮小版） |
| 使った部品 | — |

台本（ナレーションの全文）:

1. 「昨日、彼氏に振られてさ」「わかる。俺なんかさ」……はい、そこまで。
2. 「わかる」から「俺」までが早すぎます。話を盗んだ現行犯。マイクを押収します。
3. お金を損してまで、自分の話がしたいのか。これを調べた実験があります。
4. たとえば、雑学に答えるか、自分の好みを答えるか。選んで答えると報酬が出ます。
5. 雑学なら四セント。自分の話なら三セント。あなたなら、どっちを選ぶ？
6. 金額を変えて繰り返すと、報酬が少なくても自分の話を選ぶ人が。どれだけ損したか。
7. 答えは、もらえたはずの額の、平均十七パーセント。話すこと自体が、ご褒美かも。
8. 「以上で閉廷します。ちなみに私が振られた時は」「裁判長。マイクを。」

## vox-ex-weather — 元カレのSNS、見た翌日もつらい？

2026-12-23 夕方。E ミニチュア3D。未練の天気予報。元恋人のSNSを自分から見に行った日と翌日のつらさとの関連を、晴天の島で予報士だけが雨に降られる絵で表した。Marshall（2026）研究3・4、Marshall（2012）。因果の向きは未確定。パフェ二つの投稿と速報は創作。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-ex-weather/film/`（`make.py render vox-ex-weather` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-ex-weather/narration-request.json`（vox-ex-weather-v1） |
| 生成物（コミット済み） | `promos/vox-ex-weather/narration/narration.wav` |
| 検査 | 記録なし |
| 音声の実測 | 53.84 秒（声 Charon） |
| 画像 | 0 枚、約 0.00 ドル（なし） |
| 見本 | [previews/vox-ex-weather.mp4](previews/vox-ex-weather.mp4)（720×1280、確認用の縮小版） |
| 使った部品 | — |

台本（ナレーションの全文）:

1. 元カレの投稿。満面の笑みと、パフェが二つ。ちょっと待って。誰と食べたの？
2. 未練の天気予報です。写真を見に行った私の心は、局地的に土砂降りです。
3. この雨、明日にはやむんでしょうか。別れた人たちの日記を見てみましょう。
4. ある研究で、元恋人のSNSを自分から見に行ったか、毎日記録してもらいました。
5. 別れがどれくらいつらいかも記録。見に行った日は、つらさが強い傾向に。
6. でも、つらいから見たのかも。では、一晩寝たら、どうだったんでしょう。
7. 答えは、翌日も雨。見に行った次の日も、別れのつらさは強めでした。
8. あ、続報です。元カレが一言。「二つとも俺が食った」。じゃあ、写真、誰が撮ったの？

## vox-gift — 高いプレゼントほど、喜ばれるのか

2026-12-25 夜。E ミニチュア3D（共通エンジン）、クリスマスの夜の広場。あげた人は高い物ほど感謝されたはずだと思い、もらった人の感謝は値段と結びついていなかった（Flynn & Adams 2009。**大学の紹介記事と検索結果で確認。本文は未確認、人数は使わない**）。婚約指輪でも同じ向き。仕組みは「あげる人は開ける瞬間、もらう人はそのあとの毎日を見る」（Galak ほか 2016）。逆の結果の研究もあるので、答えは「高いほど喜ばれるとは限らない」。ハートの階段が平らになる場面が見せ場。Gino & Flynn 2011 は共著論文の点検対象のため使わなかった。最後に最初の構図へ戻るループ。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-gift/film/`（`make.py render vox-gift` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-gift/narration-request.json`（vox-gift-v1） |
| 生成物（コミット済み） | `promos/vox-gift/narration/narration.wav` |
| 検査（`make.py qa`） | 39.5 秒、1080×1920、60/1 fps、-14.6 LUFS、ピーク -3.4 dBFS、合格 |
| 音声の実測 | 51.35 秒（声 Charon） |
| 画像 | 0 枚、約 0.00 ドル（なし） |
| 見本 | [previews/vox-gift.mp4](previews/vox-gift.mp4)（720×1280、確認用の縮小版） |
| 使った部品 | — |

台本（ナレーションの全文）:

1. 高いプレゼントほど喜ばれる。それ、実は、あげる側の思い込みです。
2. 誕生日の贈り物を、あげた人と、もらった人の、両方に聞いた調査があります。
3. あげた人は、高い物ほど、相手は感謝したはずだと思っていました。
4. ところが、もらった人の感謝は、値段とは、結びついていなかったんです。
5. 婚約指輪でも同じ。高いほど喜ばれると思っていたのは、贈った男性のほうだけ。
6. あげる人は、箱を開ける瞬間を。もらう人は、そのあとの毎日を見ていると考えられています。
7. つまり答えは、高いほど喜ばれるとは限らない。見るべきは、そのあとの毎日。
8. だから、値段で迷ったら、想像してみて。それ、来週も使っていますか。

## vox-sunk — 元を取ろうとして、なぜ損を重ねるのか

2026-12-25 昼。E ミニチュア3D（共通エンジン）。食べ放題で苦しいのに皿を取る場面から、劇場の年間チケットを三つの値段でランダムに売った実験（Arkes & Blumer 1985。割引なしで買った人のほうが劇場に多く通った。**要旨を確認。回数は本文未確認のため使わない**）。時間や手間では効果が弱いという研究もあると画面と語りで添える（二次資料）。答え「払った分が惜しくて、戻らないお金を取り返そうとするから」、最後は「今日が初めてでも、お金を払ってこれをやりますか」。皿・コイン・道具は説明のための創作。最後に最初の構図へ戻るループ。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-sunk/film/`（`make.py render vox-sunk` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-sunk/narration-request.json`（vox-sunk-v1） |
| 生成物（コミット済み） | `promos/vox-sunk/narration/narration.wav` |
| 検査（`make.py qa`） | 38.9 秒、1080×1920、60/1 fps、-14.1 LUFS、ピーク -2.3 dBFS、合格 |
| 音声の実測 | 46.62 秒（声 Charon） |
| 画像 | 0 枚、約 0.00 ドル（なし） |
| 見本 | [previews/vox-sunk.mp4](previews/vox-sunk.mp4)（720×1280、確認用の縮小版） |
| 使った部品 | — |

台本（ナレーションの全文）:

1. もう苦しいのに、元を取ろうと、まだ食べ放題の皿を取っていませんか。
2. 劇場の年間チケットを、三つの値段のどれかで、ランダムに売った実験がありました。
3. 割引なしで買った人のほうが、そのあと、劇場にたくさん通いました。
4. 同じ劇なのに、高く払った人ほど、行かないと損だと感じたと考えられています。
5. ところが、時間や手間をつぎ込んだだけだと、この効果は弱いという研究もあります。
6. 払ったお金は戻らないのに、払ったという事実だけが、次の判断を引っ張るのです。
7. つまり答えは、払った分が惜しくて、もう戻らないお金を、取り返そうとするから。
8. だから迷ったら聞いてみて。今日が初めてでも、お金を払ってこれをやりますか。

## vox-split-bill — 割り勘だと、なぜ高いものを頼んでしまうのか

2026-12-24 昼。E ミニチュア3D（共通エンジン）。六人の食事で会計の方法を変えると、割り勘では注文が増え全員の会計が上がった（Gneezy, Haruvy & Yafe 2004。**要旨を確認。一人あたりの金額は本文未確認のため使わない**）。事前に聞くと多くは自分の分だけ払いたいと答えた（二次資料、要旨ベースと画面に表示）。仕組みは、頼んだ分の代金が六人で割られ自分には六分の一しか返らないため（標準的な説明として「考えられています」）。ステーキ・皿の山・コイン・レシートは説明のための創作。答え「得は自分のもの、損は六人で分ける」、最後は「自分の分だけにしませんか」と言ってみる。最後に最初の構図へ戻るループ。この枠は昼の枠を前日のうちに確保して作った（旧い定期実行から、オーナーの「これまでは忘れてこれから作れば」で）。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-split-bill/film/`（`make.py render vox-split-bill` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-split-bill/narration-request.json`（vox-split-bill-v1） |
| 生成物（コミット済み） | `promos/vox-split-bill/narration/narration.wav` |
| 検査（`make.py qa`） | 42.4 秒、1080×1920、60/1 fps、-14.7 LUFS、ピーク -3.4 dBFS、合格 |
| 音声の実測 | 48.99 秒（声 Charon） |
| 画像 | 0 枚、約 0.00 ドル（なし） |
| 見本 | [previews/vox-split-bill.mp4](previews/vox-split-bill.mp4)（720×1280、確認用の縮小版） |
| 使った部品 | — |

台本（ナレーションの全文）:

1. 割り勘と言われた瞬間、メニューの一番高い所を探していませんか。
2. 六人の食事で、お金の払い方だけを変えて、何を頼むか調べた実験がありました。
3. 自分の分だけ払う時より、みんなで割る時のほうが、一人ひとりが多く頼みました。
4. 全員が少しずつ頼みすぎて、結局、全員の会計が上がったのです。
5. ところが、先に聞かれると、多くの人は、自分の分だけ払うほうがいいと答えました。
6. 頼んで増えた代金は、六人で割られます。自分に返るのは、六分の一だけだと考えられています。
7. つまり答えは、得は自分のもの、損は六人で分けるから。みんなが同じ計算をします。
8. だから割り勘の前に、一言。自分の分だけにしませんか、と言ってみてください。

## vox-search-archive — 検索した答え、なぜ忘れる？

2026-12-24 夕方。E ミニチュア3D。検索履歴の廃棄係員が消し方をまた検索する寸劇。Sparrow、Liu、Wegner（2011）で、後で参照できると思うと中身より参照先を覚えることがある。書庫と妖怪は創作。原著要旨を確認した。

| 項目 | 値 |
|---|---|
| 書き出しに使った film | `promos/vox-search-archive/film/`（`make.py render vox-search-archive` は既定 `film`。机版は `--film film2`） |
| 台本・画像の依頼 | `promos/vox-search-archive/narration-request.json`（vox-search-archive-v1） |
| 生成物（コミット済み） | `promos/vox-search-archive/narration/narration.wav` |
| 検査 | 記録なし |
| 音声の実測 | 54.15 秒（声 Charon） |
| 画像 | 0 枚、約 0.00 ドル（なし） |
| 見本 | [previews/vox-search-archive.mp4](previews/vox-search-archive.mp4)（720×1280、確認用の縮小版）、[一覧画像](previews/vox-search-archive-contact.jpg) |
| 使った部品 | — |

台本（ナレーションの全文）:

1. 遺品整理です。検索履歴だけは、ご親族が来る前に燃やしときますね。
2. 最後の検索は、「靴下を片方だけ盗む妖怪」。調べたのは覚えてる。答え、何だっけ。
3. ある研究では、雑学をパソコンに打ち込んで、後で思い出してもらいました。
4. また見られると思った人は、見られなくなると思った人より、中身を思い出す割合が低かったんです。
5. でも、記憶が空っぽ？　別の実験では、保存した場所も聞いてみました。
6. すると、雑学の中身は出てこなくても、どこに保存したかは覚えていることがありました。
7. 答えは、また見られると思うと、中身より、見に行く場所を覚えることがある、です。
8. さて、履歴の消し方は、何だっけ。ちょっと検索しますね。……ええと、履歴の消し方。

