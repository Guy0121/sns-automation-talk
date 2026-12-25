"""映像スタイル基盤（promos/studio/styles）の決まり：13 種の登録、再現性（乱数・実時間なし）、film と音の対応。"""
import json
import re
import shutil
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "promos" / "studio" / "styles"
IDS = {f"R{i:02d}" for i in (2, 3, 4, 5, 6, 8, 9, 10)} | {"A05", "P01", "P02", "P03", "P04"}      # R01・R07・A15 は 2026-12-25 にオーナーの指示で削除


class StudioStyles(unittest.TestCase):
    def test_films_match_registry_and_score(self):
        score = (ROOT / "sound.py").read_text()
        films = sorted((ROOT / "films").glob("*.js"))
        self.assertEqual({f.stem.split("-")[0] for f in films}, IDS)
        for f in films:
            src = f.read_text()
            with self.subTest(f.stem):
                self.assertIn(f"id: '{f.stem}'", src)
                self.assertIn(f"style: '{f.stem.split('-')[0]}'", src)
                self.assertIn(f'"{f.stem}":', score)

    def test_deterministic(self):
        for f in [*(ROOT / "films").glob("*.js"), *(ROOT / "core").glob("*.js")]:
            code = re.sub(r"/\*.*?\*/|//[^\n]*", "", f.read_text(), flags=re.S)
            with self.subTest(f.name):
                self.assertIsNone(re.search(r"Math\.random|Date\.now|new Date|setTimeout|requestAnimationFrame|performance\.now", code))

    @unittest.skipUnless(shutil.which("node"), "node がない")
    def test_registry_fields(self):
        out = subprocess.run(["node", "-e", "console.log(JSON.stringify(require('./registry.js')))"], cwd=ROOT, capture_output=True, text=True, check=True).stdout
        reg = json.loads(out)
        self.assertEqual(set(reg), IDS)
        for k, s in reg.items():
            with self.subTest(k):
                for key in ("name", "learn", "fonts", "palette", "camera", "motion", "subtitle", "forbid", "post"):
                    self.assertIn(key, s)
                self.assertGreaterEqual(len(s["scenes"]), 3)
                self.assertGreaterEqual(len(s["transitions"]), 3)


if __name__ == "__main__":
    unittest.main()
