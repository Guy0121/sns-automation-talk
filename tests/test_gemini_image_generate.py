import base64
import io
import json
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import cutout_chroma  # noqa: E402
import gemini_image_generate as gi  # noqa: E402
import requests  # noqa: E402
from PIL import Image  # noqa: E402


def png(color=(200, 30, 30), bg=None, size=(64, 48)):
    img = Image.new("RGB", size, bg or color)
    if bg:
        for x in range(20, 44):
            for y in range(12, 36):
                img.putpixel((x, y), color)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def request(**over):
    base = {"project": "demo", "request_id": "demo-v1", "artifact_name": "demo-v1", "model": "gemini-nano-banana-2.1",
            "aspect_ratio": "9:16", "image_size": "1K", "mime_type": "image/jpeg", "style": "flat paper collage",
            "images": [{"id": "paper-doc", "prompt": "a torn paper document"}]}
    base.update(over)
    return base


class Resp:
    def __init__(self, status=200, payload=None, text=""):
        self.status_code, self._payload, self.text = status, payload or {}, text
        self.ok = 200 <= status < 300

    def json(self):
        return self._payload


def image_payload(data):
    return {"steps": [{"type": "model_output", "content": [{"type": "image", "mime_type": "image/png",
                                                            "data": base64.b64encode(data).decode()}]}]}


class ValidateTest(unittest.TestCase):
    def test_valid_request_passes(self):
        gi.validate(request())

    def test_rejections(self):
        for over in ({"model": "gemini-3.8-flash"}, {"aspect_ratio": "7:5"}, {"image_size": "1k"}, {"image_size": "2K", "model": "gemini-3.1-flash-lite-image"},
                     {"mime_type": "image/gif"}, {"mime_type": "image/png"}, {"images": []}, {"images": [{"id": f"i{n}", "prompt": "x"} for n in range(9)]},
                     {"images": [{"id": "A_b", "prompt": "x"}]}, {"images": [{"id": "a", "prompt": "x"}, {"id": "a", "prompt": "y"}]},
                     {"images": [{"id": "a", "prompt": ""}]}, {"images": [{"id": "a", "prompt": "x", "key": "green"}]}, {"extra": 1},
                     {"images": [{"id": "a", "prompt": "x", "aspect_ratio": "2:1"}]},
                     {"model": "gemini-3.1-flash-lite-image", "images": [{"id": "a", "prompt": "x", "image_size": "2K"}]}):
            with self.subTest(over=over), self.assertRaises(ValueError):
                gi.validate(request(**over))

    def test_reference_must_stay_inside_repository(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "ok.png").write_bytes(png())
            gi.validate(request(images=[{"id": "a", "prompt": "x", "references": ["ok.png"]}]), root)
            for ref in ("../etc/passwd", "missing.png"):
                with self.assertRaises(ValueError):
                    gi.validate(request(images=[{"id": "a", "prompt": "x", "references": [ref]}]), root)


class BodyTest(unittest.TestCase):
    def test_body_matches_interactions_image_shape(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "ref.png").write_bytes(png())
            image = {"id": "a", "prompt": "a rubber duck", "cutout": True, "references": ["ref.png"]}
            body = gi.body_for(request(), image, root)
            self.assertEqual(body["model"], "gemini-nano-banana-2.1")
            self.assertEqual(body["response_format"], {"type": "image", "mime_type": "image/jpeg", "aspect_ratio": "9:16", "image_size": "1K"})
            text, ref = body["input"]
            self.assertEqual(text["type"], "text")
            self.assertTrue(text["text"].startswith("flat paper collage"))
            self.assertIn("#00FF00", text["text"])
            self.assertEqual((ref["type"], ref["mime_type"]), ("image", "image/png"))
            self.assertEqual(base64.b64decode(ref["data"]), png())

    def test_prompt_without_cutout_has_no_key_instruction(self):
        self.assertNotIn("#00FF00", gi.prompt_for(request(), {"id": "a", "prompt": "x"}))


class ExtractTest(unittest.TestCase):
    def test_last_image_block_wins_and_missing_is_none(self):
        a, b = png((1, 2, 3)), png((4, 5, 6))
        payload = {"steps": [{"type": "model_output", "content": [
            {"type": "text", "text": "hi"}, {"type": "image", "mime_type": "image/png", "data": base64.b64encode(a).decode()},
            {"type": "image", "mime_type": "image/png", "data": base64.b64encode(b).decode()}]}]}
        self.assertEqual(gi.extract_image(payload)[0], b)
        self.assertIsNone(gi.extract_image({"steps": [{"type": "model_output", "content": [{"type": "text", "text": "no"}]}]}))
        self.assertIsNone(gi.extract_image({}))

    def test_png_dimensions(self):
        self.assertEqual(gi.image_size_of(png(size=(64, 48))), (64, 48))


class GenerateTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.req = self.root / "promos" / "demo" / "image-request.json"
        self.req.parent.mkdir(parents=True)
        self.out, self.ledger = self.root / "out", self.root / "ledger"
        self.env = mock.patch.dict(os.environ, {"GEMINI_API_KEY": "test-key"})
        self.env.start()
        # tests exercise the default caps; ignore the owner-approved per-month overrides
        self.limits = mock.patch.object(gi, "MONTHLY_LIMITS", {})
        self.limits.start()

    def tearDown(self):
        self.limits.stop()
        self.env.stop()
        self.tmp.cleanup()

    def write(self, **over):
        self.req.write_text(json.dumps(request(**over)), encoding="utf-8")

    def run_gen(self, post):
        gi.generate(self.req, self.out, self.ledger, root=self.root, post=post)

    def ledger_data(self):
        return json.loads(next(self.ledger.glob("*.json")).read_text(encoding="utf-8"))

    def test_success_writes_files_ledger_and_checkpoint_blocks_second_call(self):
        self.write()
        data = png()
        post = mock.Mock(return_value=Resp(payload=image_payload(data)))
        self.run_gen(post)
        sent = post.call_args
        self.assertEqual(sent.args[0], gi.ENDPOINT)
        self.assertEqual(sent.kwargs["headers"]["x-goog-api-key"], "test-key")
        self.assertEqual(sent.kwargs["headers"]["Api-Revision"], gi.API_REVISION)
        out = self.req.parent / "generated-images"
        self.assertEqual((out / "paper-doc.png").read_bytes(), data)
        result = json.loads((out / "image-result.json").read_text(encoding="utf-8"))
        rec = result["images"]["paper-doc"]
        self.assertEqual((rec["width"], rec["height"], rec["attempt"]), (64, 48, 1))
        self.assertTrue(result["synthetic_media"] and result["synthid_watermark"])
        led = self.ledger_data()
        self.assertEqual((led["reserved_images"], led["reserved_usd"], led["requests"][0]["status"]), (1, 0.0336, "generated"))
        self.run_gen(post)  # exact same inputs and valid output: no second paid call
        self.assertEqual(post.call_count, 1)
        self.assertEqual(self.ledger_data()["reserved_images"], 1)

    def test_changed_prompt_calls_again_as_new_attempt(self):
        self.write()
        post = mock.Mock(return_value=Resp(payload=image_payload(png())))
        self.run_gen(post)
        self.write(images=[{"id": "paper-doc", "prompt": "a different torn document"}])
        with self.assertRaisesRegex(RuntimeError, "already generated"):
            self.run_gen(post)
        self.assertEqual(post.call_count, 1)

    def test_http_400_is_refunded_and_retriable(self):
        self.write()
        self.run_gen_expect_error(mock.Mock(return_value=Resp(400, text="bad shape")))
        led = self.ledger_data()
        self.assertEqual((led["reserved_images"], led["requests"][0]["status"]), (0, "rejected_no_image"))
        self.run_gen(mock.Mock(return_value=Resp(payload=image_payload(png()))))
        led = self.ledger_data()
        self.assertEqual((led["reserved_images"], [e["attempt"] for e in led["requests"]]), (1, [1, 2]))

    def test_http_402_payment_required_is_refunded_and_retriable(self):
        self.write()
        with self.assertRaisesRegex(RuntimeError, "402"):
            self.run_gen(mock.Mock(return_value=Resp(402, text='{"error":{"code":"payment_required"}}')))
        led = self.ledger_data()
        self.assertEqual((led["reserved_images"], led["requests"][0]["status"]), (0, "rejected_payment_required"))
        self.run_gen(mock.Mock(return_value=Resp(payload=image_payload(png()))))
        self.assertEqual(self.ledger_data()["reserved_images"], 1)

    def run_gen_expect_error(self, post):
        with self.assertRaises(RuntimeError):
            self.run_gen(post)

    def test_http_503_is_unknown_outcome_and_blocks_rebilling(self):
        self.write()
        self.run_gen_expect_error(mock.Mock(return_value=Resp(503, text="UNAVAILABLE")))
        self.assertEqual((self.ledger_data()["reserved_images"], self.ledger_data()["requests"][0]["status"]), (1, "unknown_outcome"))
        post = mock.Mock(return_value=Resp(payload=image_payload(png())))
        with self.assertRaisesRegex(RuntimeError, "do not rebill"):
            self.run_gen(post)
        post.assert_not_called()

    def test_network_exception_is_unknown_outcome(self):
        self.write()
        self.run_gen_expect_error(mock.Mock(side_effect=requests.Timeout()))
        self.assertEqual(self.ledger_data()["requests"][0]["status"], "unknown_outcome")

    def test_ok_response_without_image_stays_counted_and_is_logged_without_data(self):
        self.write()
        post = mock.Mock(return_value=Resp(payload={"status": "completed", "steps": [{"type": "model_output", "content": [
            {"type": "text", "text": "I cannot draw that"}]}]}))
        self.run_gen_expect_error(post)
        led = self.ledger_data()
        self.assertEqual((led["reserved_images"], led["requests"][0]["status"]), (1, "no_image_returned"))
        attempts = json.loads((self.out / "attempts.json").read_text(encoding="utf-8"))
        self.assertEqual(attempts[0]["response"]["text"], ["I cannot draw that"])

    def test_monthly_image_cap_stops_after_first_image_and_keeps_it(self):
        self.write(images=[{"id": "a", "prompt": "x"}, {"id": "b", "prompt": "y"}])
        post = mock.Mock(return_value=Resp(payload=image_payload(png())))
        with mock.patch.object(gi, "LIMIT_IMAGES", 1), self.assertRaisesRegex(RuntimeError, "hard stop"):
            self.run_gen(post)
        self.assertEqual(post.call_count, 1)
        self.assertTrue((self.req.parent / "generated-images" / "a.png").exists())

    def test_per_image_aspect_and_size_override_request_and_cost(self):
        self.write(images=[{"id": "a", "prompt": "x", "aspect_ratio": "1:1", "image_size": "2K"}, {"id": "b", "prompt": "y"}])
        post = mock.Mock(return_value=Resp(payload=image_payload(png())))
        self.run_gen(post)
        formats = [c.kwargs["json"]["response_format"] for c in post.call_args_list]
        self.assertEqual([(f["aspect_ratio"], f["image_size"]) for f in formats], [("1:1", "2K"), ("9:16", "1K")])
        led = self.ledger_data()
        self.assertEqual([e["estimated_usd"] for e in led["requests"]], [0.0504, 0.0336])
        self.assertAlmostEqual(led["reserved_usd"], 0.084)

    def test_monthly_cost_cap(self):
        self.write()
        with mock.patch.object(gi, "LIMIT_USD", 0.01), self.assertRaisesRegex(RuntimeError, "hard stop"):
            self.run_gen(mock.Mock())

    def test_missing_key_reserves_nothing(self):
        self.write()
        with mock.patch.dict(os.environ, {"GEMINI_API_KEY": ""}), self.assertRaisesRegex(RuntimeError, "missing"):
            self.run_gen(mock.Mock())
        self.assertFalse(self.ledger.exists())

    def test_cutout_image_is_written_with_alpha(self):
        self.write(images=[{"id": "duck", "prompt": "duck", "cutout": True}])
        self.run_gen(mock.Mock(return_value=Resp(payload=image_payload(png(color=(200, 30, 30), bg=(0, 255, 0))))))
        cut = Image.open(self.req.parent / "generated-images" / "duck.cutout.png")
        self.assertEqual(cut.mode, "RGBA")
        self.assertEqual(cut.getpixel((1, 1))[3], 0)
        self.assertEqual(cut.getpixel((32, 24))[3], 255)


class CutoutTest(unittest.TestCase):
    def test_background_transparent_subject_opaque_and_spill_removed(self):
        img = Image.new("RGB", (64, 48), (0, 255, 0))
        for x in range(20, 44):
            for y in range(12, 36):
                img.putpixel((x, y), (200, 30, 30))
        for x in range(18, 20):  # anti-aliased fringe mixing subject and key colour
            for y in range(12, 36):
                img.putpixel((x, y), (110, 150, 15))
        buf = io.BytesIO()
        img.save(buf, format="PNG")
        out = Image.open(io.BytesIO(cutout_chroma.cutout(buf.getvalue())))
        self.assertEqual(out.getpixel((2, 2))[3], 0)
        self.assertEqual(out.getpixel((32, 24)), (200, 30, 30, 255))
        r, g, b, a = out.getpixel((19, 24))
        self.assertLessEqual(g, max(r, b))

    def test_auto_key_handles_uneven_generated_green(self):
        img = Image.new("RGB", (80, 80))
        for x in range(80):
            for y in range(80):
                d = int(40 * (abs(x - 40) + abs(y - 40)) / 80)  # darker toward the corners, like a generated backdrop
                img.putpixel((x, y), (10, 230 - d * 2, 30))
        for x in range(28, 52):
            for y in range(28, 52):
                img.putpixel((x, y), (40, 70, 160))
        buf = io.BytesIO()
        img.save(buf, format="PNG")
        out = Image.open(io.BytesIO(cutout_chroma.cutout(buf.getvalue())))
        self.assertEqual(out.getpixel((0, 0))[3], 0)
        self.assertEqual(out.getpixel((14, 40))[3], 0)
        self.assertEqual(out.getpixel((40, 40))[3], 255)

    def test_green_inside_the_subject_stays_opaque(self):
        img = Image.new("RGB", (80, 80), (0, 255, 0))
        for x in range(16, 64):
            for y in range(16, 64):
                img.putpixel((x, y), (30, 70, 140))
        for x in range(32, 48):
            for y in range(32, 48):
                img.putpixel((x, y), (60, 200, 60))  # a green continent on a blue planet
        buf = io.BytesIO()
        img.save(buf, format="PNG")
        out = Image.open(io.BytesIO(cutout_chroma.cutout(buf.getvalue())))
        self.assertEqual(out.getpixel((40, 40))[3], 255)
        self.assertEqual(out.getpixel((2, 2))[3], 0)

    def test_enclosed_backdrop_pocket_is_transparent(self):
        img = Image.new("RGB", (80, 80), (0, 255, 0))
        for x in range(10, 70):
            for y in range(10, 70):
                if not (30 <= x < 50 and 30 <= y < 50):
                    img.putpixel((x, y), (230, 120, 30))  # a ring of orange peel around a backdrop-coloured hole
        buf = io.BytesIO()
        img.save(buf, format="PNG")
        out = Image.open(io.BytesIO(cutout_chroma.cutout(buf.getvalue())))
        self.assertEqual(out.getpixel((40, 40))[3], 0)
        self.assertEqual(out.getpixel((20, 20))[3], 255)

    def test_parse_hex(self):
        self.assertEqual(cutout_chroma.parse_hex("#FF00aa"), (255, 0, 170))


if __name__ == "__main__":
    unittest.main()
