# kit-regress-e — regression proof of the shared E engine (not a film to publish)

`promos/vox-obey` rebuilt on `promos/studio/engine/e` (E engine v1, 2026-12-18):

| file | origin |
|---|---|
| `film/index.html` | engine/e iso3d + world + beats, `config.js`, the two scene files, engine/e main.js last |
| `film/config.js` | every film-specific constant that was hard-coded in `vox-obey/film/world.js` / `main.js`: islands + set pieces, line islands, hero look, the console (`panel`), CAM0, glyphs, the 8 caption lines (copied verbatim), sources, the music-cue defaults (function form, same code) |
| `film/s1234.js`, `film/s5678.js` | **unchanged** copies of vox-obey's scene files (`cmp` identical) |
| `film/phrases.json`, `film/timing.json`, `narration/narration.wav`, `style.json`, `build/vo_tight.wav` | vox-obey's voice and timing (copied; never upload this folder) |
| `sound.py` | the template's thin sound.py with `PLAN = {"preset": "tension"}` |

If a scene file ever needs a change to run here, that is an API break: fix the engine, not the scene.

## How to re-run (PORT = your own port)

```bash
T=0.0,1.0,2.5,4.0,5.2,7.0,9.0,10.5,12.4,14.0,16.5,18.5,20.25,21.5,23.0,25.0,27.3,29.0,31.6,33.5,36.0,38.5,41.5,45.15
PORT=8901 SHEET_DIR=$PWD/promos/kit-regress-e/build/sheet-obey node promos/studio/render.cjs vox-obey sheet $T
PORT=8901 SHEET_DIR=$PWD/promos/kit-regress-e/build/sheet-reg  node promos/studio/render.cjs kit-regress-e sheet $T
# mean |a-b| per frame over the 24 PNGs (numpy + PIL), then:
PORT=8901 node promos/studio/render.cjs kit-regress-e export       # build/events.json + music.json
cmp promos/vox-obey/build/events.json promos/kit-regress-e/build/events.json && cmp promos/vox-obey/build/music.json promos/kit-regress-e/build/music.json
```

## Result (2026-12-18, after the last engine change of v1)

- Pixels: 24 frames (every line and hand-off, 0.0–45.15 s): mean absolute difference **0.000 / 255** on every frame, max pixel
  difference 0 (target was ≤ 1.5 average).
- `events.json` (224 SFX) and `music.json` (24 cues): byte-identical to vox-obey's.
- Score: `score(m, events, {"preset": "tension"})` vs `promos/vox-obey/sound.py` `music(m, events)` on vox-obey's music.json: max abs
  sample difference 0.0 (2,168,640 × 2 samples); `{"preset": "bright"}` vs `promos/vox-loss/sound.py` on vox-loss's: 0.0. SFX names,
  recipe sources, GAIN and MIX identical to vox-obey's.
- Not done: a full 60 fps render of this folder (the sheets + export cover the same code paths; the full render is ~4.5 min).
