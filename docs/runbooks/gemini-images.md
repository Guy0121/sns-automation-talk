# Gemini image generation for video parts

Owner request 2026-12-02: make video parts (for the Vox-style document collage and similar formats) with the same `GEMINI_API_KEY` that already produces narration, through a repository script and an Action, like the TTS route. Outside the daily YouTube pipeline: the daily rule "main-video images <= 2 calls / 2 new assets" is unchanged and still governs daily runs unless the owner raises it.

## What it is
- `scripts/gemini_image_generate.py` + `.github/workflows/gemini-image-generation.yml`. A committed `promos/<name>/image-request*.json` pushed to main (or a manual dispatch with that path) runs one job. The key stays in the Actions secret; nothing is generated from an agent sandbox.
- Live result 2026-12-02 (vox-sky-parts-v1, attempt 1): `response_format.mime_type` accepts only `image/jpeg`; `image/png` returned HTTP 400 for all six images, refunded by the ledger (nothing billed). The script now allows JPEG only; cutouts are written as PNG with alpha.
- API (verified against the official docs on 2026-12-02, <https://ai.google.dev/gemini-api/docs/image-generation>, not against a live call): `POST https://generativelanguage.googleapis.com/v1beta/interactions` with `x-goog-api-key` and `Api-Revision: 2026-05-20`, body `{"model", "input": [{"type":"text"}, {"type":"image","mime_type","data"}...], "response_format": {"type":"image","mime_type","aspect_ratio","image_size"}}`; the image is the last `image` block of the `model_output` steps (base64 in `data`). Same endpoint family as the TTS scripts.
- Models (exact IDs, docs 2026-12-02): `gemini-nano-banana-2.1` (docs: primary workhorse; 1K/2K/4K) and `gemini-3.1-flash-lite-image` (cheapest; script allows 1K only). Estimated standard-tier cost per image: 1K $0.0336, 2K $0.0504, 4K $0.113 (Nano Banana 2.1); Lite 1K $0.0336. Image output has no free tier; the key's project must have billing. 9:16 at 1K is 768x1376, 16:9 is 1376x768. `image_size` needs an uppercase K. No fallback to other models.
- Every output carries a SynthID watermark. Label such parts AI-generated in ASSET_MANIFEST (source, model, prompt, sha256) and in the video description when they appear on screen.

## Request
`{"project", "request_id", "artifact_name", "model", "aspect_ratio", "image_size", "mime_type", "style", "images": [{"id", "prompt", "cutout"?, "key"?, "references"?}]}`. 1-8 images, ids `[a-z0-9-]`, prompt <= 2000 chars, up to 4 repository reference images (png/jpg/webp, <= 7 MB) per image. `style` is prepended to every prompt so one request gives one consistent look. Outputs land in `promos/<name>/generated-images/` (`<id>.jpg`, `<id>.cutout.png`, `image-result.json`, `image-error.json` on failure).

## Guards
- Ledger `logs/gemini-image-usage/YYYY-MM.json`: reserve before each paid call, refund on HTTP 400/422 (no image) and on HTTP 402 `payment_required` (prepaid credit depleted: refused, not billed; status `rejected_payment_required`, the run stops, retry after the owner tops up the credit; the promo narration script does the same), keep counted on HTTP 200 without an image (`no_image_returned`, retriable), keep counted and block on any other status or network error (`unknown_outcome`, never auto-retried; inspect, then fix the ledger by hand). At most 3 attempts per image id; same request + same prompt hash + valid output is a cache hit with no call.
- Ceilings are PROVISIONAL, chosen by the implementer, not the owner: 40 images and USD 3.00 per month (`LIMIT_IMAGES`, `LIMIT_USD`, owner overrides in `MONTHLY_LIMITS` with the reason). Raise only on the owner's word, like the TTS ceiling.
- No generation merely to test infrastructure. The first live run is a deliberate, owner-approved request.

## Parts rules (Vox-style collage and similar)
- Generate parts, not finished scenes: paper textures, objects, silhouettes, backgrounds. Exact text, numbers, charts, maps and captions are drawn in Remotion, never trusted to the image model (docs themselves advise generating text separately).
- No transparent output is documented, so cutouts are requested on a flat key colour (`"cutout": true`, default #00FF00) and keyed by `scripts/cutout_chroma.py` (soft alpha, 3 px despill band, 1 px shrink). Review every cutout on a dark and a light background; hair, glass and key-coloured subjects need a human look or a re-take.
- Do not generate real people's likenesses, logos or look-alike official documents, news pages or screenshots; "document" parts are labelled illustrations. Record source/rights as usual.

## Cutouts (scripts/cutout_chroma.py)
The generated "green" backdrop is not flat (it darkens toward the corners), so the key colour and the lower threshold are measured from the image border; only background connected to the border becomes transparent (flood fill), so green-ish colours inside the subject (land on a globe, foliage, teal glass) stay opaque unless they are within 4 px of real background; green spill is clamped in a 6 px band. Pillow note: draw on `Image.fromarray(...).copy()`, a fromarray image can share read-only memory and silently ignore floodfill. Re-keying an existing `.jpg` needs no API call: `python3 scripts/cutout_chroma.py <id>.jpg <id>.cutout.png`.

## Status
- Implemented: script, cutout module, workflow, ledger, request validation, per-image aspect/size, docs.
- Tested offline (tests/test_gemini_image_generate.py with a mocked API: request body, response parsing, ledger reserve/refund/cap/unknown-outcome/idempotence, cutout incl. uneven key and green subject interiors).
- Live 2026-12-02, `promos/vox-sky` (owner-approved, 6 images): attempt 1 all HTTP 400 on PNG output, refunded; attempt 2 generated all six (JPEG, 768x1376 for 9:16, 896x1200 for 3:4, 1024x1024 for 1:1), ledger 6 images / USD 0.2016 (estimate; the real bill is not visible to the repository). The Action's checkout of this large repository took most of the ~15-minute run. First-pass cutouts showed a haze (uneven backdrop) and a translucent globe; fixed as above and re-keyed locally.
- Pending: owner decision on the ceilings; recovery of paid-but-unpersisted images from the run artifact; a stale `image-error.json` from a failed attempt is not removed by a later success (harmless, historical).
