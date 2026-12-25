"""声の実験室：依頼の検査、二重請求の防止、上限で止まること（通信なし）。"""
import base64, io, json, sys, tempfile, types, unittest, wave
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
sys.modules.setdefault("requests", types.SimpleNamespace(post=None, get=None))
import gemini_voice_lab as lab


def clip(i="a", est=3):
    return {"id": i, "voice": "Kore", "style": "calm", "est": est, "lines": [{"text": "こんにちは"}]}


def wav(sec=2):
    b = io.BytesIO()
    with wave.open(b, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(b"\0\0" * int(24000 * sec))
    return base64.b64encode(b.getvalue()).decode()


class VoiceLab(unittest.TestCase):
    def test_validate(self):
        lab.validate({"mode": "speak", "request_id": "x", "clips": [clip()]})
        for bad in ({"mode": "x", "request_id": "x"}, {"mode": "speak", "request_id": "x", "clips": [clip(), clip()]}, {"mode": "speak", "request_id": "x", "clips": [clip(est=0)]},
                    {"mode": "listen", "request_id": "x", "items": [{"id": "a", "files": ["../secret.wav"], "prompt": "p"}]}):
            with self.assertRaises(ValueError):
                lab.validate(bad)

    def test_ledger_no_rebill_and_cap(self):
        ok = types.SimpleNamespace(ok=True, status_code=200, json=lambda: {"steps": [{"type": "model_output", "content": [{"type": "audio", "data": wav()}]}]})
        q = {"mode": "speak", "request_id": "x", "clips": [clip("a"), clip("b")]}
        with tempfile.TemporaryDirectory() as d, mock.patch.dict("os.environ", GEMINI_API_KEY="k"):
            d = Path(d); post = mock.Mock(return_value=ok)
            with mock.patch.object(sys.modules["requests"], "post", post):
                lab.do_speak(q, d / "o", d / "l"); lab.do_speak(q, d / "o", d / "l")
                self.assertEqual(post.call_count, 2)
                led = json.loads(next((d / "l").glob("*.json")).read_text())
                self.assertEqual((led["reserved_audio_seconds"], {r["status"] for r in led["requests"]}), (4, {"completed"}))
                with mock.patch.dict(lab.base.MONTHLY_LIMITS, {led["month"]: 5}), self.assertRaises(RuntimeError):
                    lab.do_speak({**q, "request_id": "y"}, d / "o", d / "l")
                self.assertEqual(post.call_count, 2)

    def test_daily_quota_stops_without_billing_and_can_resume(self):
        no = types.SimpleNamespace(ok=False, status_code=429, text="Quota exceeded: requests per day")
        q = {"mode": "speak", "request_id": "x", "clips": [clip(str(i)) for i in range(30)]}
        with tempfile.TemporaryDirectory() as d, mock.patch.dict("os.environ", GEMINI_API_KEY="k"), mock.patch.object(lab.time, "sleep") as nap:
            d = Path(d); post = mock.Mock(return_value=no)
            with mock.patch.object(sys.modules["requests"], "post", post):
                lab.do_speak(q, d / "o", d / "l")
                self.assertLessEqual(post.call_count, 4); nap.assert_not_called()
                led = json.loads(next((d / "l").glob("*.json")).read_text())
                self.assertEqual((led["reserved_audio_seconds"], {r["status"] for r in led["requests"]}), (0, {"rejected_no_audio"}))
                n = post.call_count; post.return_value = types.SimpleNamespace(ok=True, status_code=200, json=lambda: {"steps": [{"type": "model_output", "content": [{"type": "audio", "data": wav()}]}]})
                lab.do_speak(q, d / "o", d / "l"); self.assertEqual(post.call_count - n, 30)

    def test_requests_in_repo_are_valid(self):
        for f in (ROOT / "promos/studio/styles/voice").glob("req-*.json"):
            with self.subTest(f.name):
                lab.validate(json.loads(f.read_text(encoding="utf-8")))


if __name__ == "__main__":
    unittest.main()
