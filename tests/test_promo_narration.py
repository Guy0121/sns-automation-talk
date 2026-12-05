import json
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import gemini_38_promo_narration as promo  # noqa: E402


def request(**over):
    base = {"project": "demo", "request_id": "demo-v1", "artifact_name": "demo-v1", "model": "gemini-3.8-flash-tts", "voice": "Kore",
            "style": "calm and precise", "duration_seconds": 30,
            "lines": [{"id": f"n{i}", "text": f"line {i}"} for i in range(3)]}
    base.update(over)
    return base


class Resp:
    def __init__(self, status, text=""):
        self.status_code, self.text, self.ok = status, text, 200 <= status < 300


class PromoNarrationTest(unittest.TestCase):
    def test_http_402_payment_required_is_refunded_and_retriable(self):
        with tempfile.TemporaryDirectory() as tmp:
            tmp = Path(tmp)
            req = tmp / "promos" / "demo" / "narration-request.json"
            req.parent.mkdir(parents=True)
            req.write_text(json.dumps(request()), encoding="utf-8")
            ledger = tmp / "ledger"
            post = mock.Mock(return_value=Resp(402, '{"error":{"code":"payment_required"}}'))
            with mock.patch.dict(os.environ, {"GEMINI_API_KEY": "k"}), mock.patch.object(promo.requests, "post", post):
                with self.assertRaisesRegex(RuntimeError, "402"):
                    promo.generate(req, tmp / "out", ledger)
                self.assertEqual(post.call_count, 1)
                led = json.loads(next(ledger.glob("*.json")).read_text(encoding="utf-8"))
                self.assertEqual((led["reserved_audio_seconds"], led["requests"][0]["status"]), (0, "rejected_payment_required"))
                with self.assertRaisesRegex(RuntimeError, "402"):   # retry is allowed (no "already reserved" stop)
                    promo.generate(req, tmp / "out", ledger)
                self.assertEqual(post.call_count, 2)

    def test_valid_request_passes(self):
        promo.validate(request())

    def test_wrong_model_rejected(self):
        with self.assertRaises(ValueError):
            promo.validate(request(model="gemini-3.1-flash-tts"))

    def test_duplicate_line_ids_rejected(self):
        with self.assertRaises(ValueError):
            promo.validate(request(lines=[{"id": "a", "text": "x"}, {"id": "a", "text": "y"}, {"id": "b", "text": "z"}]))

    def test_checked_in_request_is_valid(self):
        path = Path(__file__).resolve().parents[1] / "promos" / "banner-studio" / "narration-request.json"
        promo.validate(json.loads(path.read_text(encoding="utf-8")))

    def test_single_speaker_shapes_use_one_narrator_and_never_other_models(self):
        shapes = promo.shapes("Kore")
        self.assertGreaterEqual(len(shapes), 3)
        for name, config, with_speaker in shapes:
            self.assertIn("Kore", json.dumps(config))
            if with_speaker:
                self.assertIn(promo.NARRATOR, json.dumps(config))

    def test_body_marks_every_line_with_narrator_and_style(self):
        req = request()
        body = promo.body_for(req, promo.shapes("Kore")[0][1], True)
        items = body["input"][0]["content"]
        self.assertEqual(len(items), 3)
        for item in items:
            meta = item["annotations"][0]
            self.assertEqual((meta["speaker"], meta["style"]), (promo.NARRATOR, req["style"]))
        self.assertEqual(body["model"], "gemini-3.8-flash-tts")

    def test_optional_line_style_is_appended_for_that_line_only(self):
        lines = [{"id": "n0", "text": "a"}, {"id": "n1", "text": "b", "style": "spoken as the old man"}, {"id": "n2", "text": "c"}]
        req = request(lines=lines)
        promo.validate(req)
        items = promo.body_for(req, promo.shapes("Kore")[0][1], False)["input"][0]["content"]
        styles = [i["annotations"][0]["style"] for i in items]
        self.assertEqual(styles, [req["style"], req["style"] + " spoken as the old man", req["style"]])

    def test_unknown_line_keys_and_bad_line_style_rejected(self):
        with self.assertRaises(ValueError):
            promo.validate(request(lines=[{"id": "a", "text": "x", "speaker": "B"}, {"id": "b", "text": "y"}, {"id": "c", "text": "z"}]))
        with self.assertRaises(ValueError):
            promo.validate(request(lines=[{"id": "a", "text": "x", "style": "no"}, {"id": "b", "text": "y"}, {"id": "c", "text": "z"}]))


if __name__ == "__main__":
    unittest.main()
