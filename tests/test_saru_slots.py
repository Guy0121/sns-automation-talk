import json
import tempfile
import unittest
from datetime import datetime
from pathlib import Path
from unittest.mock import Mock, patch

from scripts import enqueue_video as eq
from src.youtube_saru import publish_queue as pub


class SlotTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.job = self.root / "queue" / "2026-12-20-demo"
        self.now = datetime(2026, 12, 20, 9, tzinfo=pub.JST)
        self.meta = {"privacy": "public", "publish_at": "2026-12-20T12:00:00+09:00"}
        state = patch.object(pub, "STATE", self.root / "state")
        state.start()
        self.addCleanup(state.stop)

    @patch.object(eq, "probe", return_value=(1080, 1920))
    def test_enqueue_guards(self, _probe):
        args = ["--title", "T", "--date", "2026-12-20", "--root", str(self.root), "--slot", "12:00"]
        for slug in ("demo", "second"):
            out = self.root / "promos" / slug / "out"
            out.mkdir(parents=True)
            (out / f"{slug}.mp4").touch()
        with self.assertRaises(SystemExit):
            eq.main(["demo", *args])
        eq.main(["demo", *args, "--privacy", "public"])
        self.assertEqual(json.loads((self.job / "meta.json").read_text())["publish_at"], self.meta["publish_at"])
        with self.assertRaisesRegex(SystemExit, "slot already taken"):
            eq.main(["second", *args, "--privacy", "public"])

    def test_both_jst_slots(self):
        for hour, utc in ((12, "03"), (17, "08")):
            stamp = f"2026-12-20T{hour}:00:00+09:00"
            st = pub.upload_status(self.job, dict(self.meta, publish_at=stamp), self.now)
            self.assertEqual(st["privacyStatus"], "private")
            self.assertEqual(st["publishAt"], f"2026-12-20T{utc}:00:00Z")

    def test_due_and_legacy(self):
        st = pub.upload_status(self.job, self.meta, self.now.replace(hour=12))
        self.assertEqual(st["privacyStatus"], "public")
        self.assertNotIn("publishAt", st)
        self.assertEqual(pub.upload_status(self.job, {}, self.now)["privacyStatus"], "private")
        self.assertEqual(pub.upload_status(self.job, {"privacy": "public"}, self.now)["privacyStatus"], "public")

    def test_invalid_slots(self):
        for meta in (dict(self.meta, privacy="private"), dict(self.meta, publish_at="2026-12-20T19:00:00+09:00"),
                     dict(self.meta, publish_at="2026-12-21T12:00:00+09:00")):
            with self.assertRaises(SystemExit):
                pub.release_time(self.job, meta)

    def test_confirmed_and_unconfirmed_reservations(self):
        yt = Mock()
        status = {"privacyStatus": "private", "publishAt": "2026-12-20T03:00:00Z"}
        yt.videos().list().execute.return_value = {"items": [{"status": status}]}
        pub.record_upload(yt, self.job, self.meta, "v1")
        self.assertEqual(pub.load_state(self.job.name)["status"], "scheduled")
        del status["publishAt"]
        with self.assertRaisesRegex(SystemExit, "mismatch"):
            pub.record_upload(yt, self.job, self.meta, "v1")
        self.assertEqual(pub.load_state(self.job.name), {"status": "uploaded", "video_id": "v1", "privacy": "private"})

    def test_conflict_at_publish_even_if_one_uploaded(self):
        for name in (self.job.name, "2026-12-20-other"):
            folder = self.job.parent / name
            folder.mkdir(parents=True)
            (folder / "meta.json").write_text(json.dumps(self.meta))
        pub.save_state(self.job.name, {"video_id": "v1"})
        with patch.object(pub, "QUEUE", self.job.parent), patch("sys.argv", ["publish_queue.py"]):
            with self.assertRaisesRegex(SystemExit, "duplicate slot"):
                pub.main()
