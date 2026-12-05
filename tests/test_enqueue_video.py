import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import enqueue_video as eq  # noqa: E402

HAVE_FF = bool(shutil.which("ffmpeg") and shutil.which("ffprobe"))


class MetaTest(unittest.TestCase):
    def test_meta_has_required_fields_and_is_synthetic(self):
        m = eq.build_meta("vox-hertz", "題名")
        self.assertEqual((m["title"], m["language"], m["madeForKids"], m["syntheticMedia"]), ("題名", "ja", False, True))
        self.assertIn("AI で生成", m["description"])
        self.assertIn("電気学会", m["description"])
        self.assertNotIn("<br", m["description"])


@unittest.skipUnless(HAVE_FF, "ffmpeg/ffprobe not available")
class EnqueueTest(unittest.TestCase):
    def make(self, tmp, size):
        out = Path(tmp) / "promos" / "demo" / "out"
        out.mkdir(parents=True)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "lavfi", "-i", f"color=c=black:s={size}:d=1:r=10",
                        "-pix_fmt", "yuv420p", str(out / "demo.mp4")], check=True)

    def test_enqueue_copies_and_writes_meta(self):
        with tempfile.TemporaryDirectory() as tmp:
            self.make(tmp, "1080x1920")
            eq.main(["demo", "--title", "T", "--date", "2026-12-06", "--root", tmp])
            d = Path(tmp) / "queue" / "2026-12-06-demo"
            self.assertTrue((d / "video.mp4").is_file())
            self.assertEqual(json.loads((d / "meta.json").read_text(encoding="utf-8"))["title"], "T")

    def test_wrong_size_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            self.make(tmp, "640x360")
            with self.assertRaises(SystemExit):
                eq.main(["demo", "--title", "T", "--root", tmp])
            self.assertFalse((Path(tmp) / "queue").exists())


if __name__ == "__main__":
    unittest.main()
