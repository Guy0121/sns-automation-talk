"""formats/（動画の型の指示書とひな形）が、実物とずれていないか"""
import importlib.util
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("format_tool", ROOT / "formats" / "format.py")
tool = importlib.util.module_from_spec(spec)
spec.loader.exec_module(tool)


class FormatsTest(unittest.TestCase):
    def test_guides_point_to_real_files_and_templates_match_scripts(self):
        self.assertEqual(tool.problems(), [])

    def test_each_format_is_complete(self):
        for folder in tool.KIT.values():
            base = ROOT / "formats" / folder
            for name in ("README.md", "preview.jpg", "template-preview.jpg", "template/work.py", "template/film.js", "template/score.py", "theme-examples.js"):
                self.assertTrue((base / name).exists(), f"{folder}/{name}")
            self.assertIn("w-__SLUG__", (base / "template" / "film.js").read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
