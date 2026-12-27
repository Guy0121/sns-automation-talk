# 使っていない型（戻すときの入口）

| 型 | 使わない理由 | どこ |
|---|---|---|
| R10-B 極限まで削いだモーション、R04-A・R04-C 落書きの笑い、A05-A 手描き図解 | オーナーが 2026-12-27 に 4 つへ絞った。1 本ずつ公開済み。作りは 4 つの型と同じ道具なので、すぐ戻せる | 見本 `promos/studio/styles/works/clap/`・`promos/studio/styles/works/yotei/`・`promos/studio/styles/works/iji/`・`promos/studio/styles/works/mikka/`、表は `promos/studio/styles/ADOPTED.md` |
| P04-A、R02-C、R05-C、R06-B、R08-A、R09-C | オーナーが最初に選んだ 13 のうち、本編を作っていない物 | 8 秒の試作 `promos/studio/styles/films/`、`promos/studio/styles/previews/` |
| 机コラージュ（Vox 風） | 2026-12-17 に C・D・E へ替えた。40 本以上ある | `docs/vox-handover/README.md`、`docs/runbooks/vox-desk-spec.md`、作品 `promos/vox-*/` |
| キネティック・黒板・テロップ | オーナー 2026-12-13「良くなかった」 | `docs/vox-handover/FORMATS.md` |
| 毎日の 3D ショート（12/14〜18） | 別の作り方で、YouTube へ直接送った。**素材はこのリポジトリに無い** | 投稿の記録 `state/3d-daily-20261214.json` など、仕組みは `docs/runbooks/saru-youtube.md` |

4 つの型と同じ道具で新しい型を足すときは、`promos/studio/styles/README.md` の「本編の作り方」のとおりに、8 秒の試作から `core/kit-….js` と `audio/kits/….py` を切り出し、`formats/<型>/` に README とひな形を置く。
