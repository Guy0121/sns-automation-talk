import fnmatch
import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TRIGGERS = ["image-request*.json", "narration-request*.json"]   # basenames that start paid workflows on main


class VoxDeskSafetyTest(unittest.TestCase):
    def test_template_and_draft_names_never_trigger_paid_generation(self):
        names = [p.name for p in (ROOT / "promos/vox-shorts/template").rglob("*.json")]
        names += re.findall(r'"(draft-[a-z-]+\.json)"', (ROOT / "promos/vox-shorts/make.py").read_text(encoding="utf-8"))
        self.assertIn("draft-image-request.json", names)
        for n in names:
            for pat in TRIGGERS:
                self.assertFalse(fnmatch.fnmatch(n, pat), f"{n} would start a paid workflow")

    def test_workflow_triggers_are_the_ones_this_test_guards(self):
        wf = (ROOT / ".github/workflows/gemini-image-generation.yml").read_text(encoding="utf-8")
        self.assertIn("promos/**/image-request*.json", wf)

    def test_template_requests_keep_placeholders(self):
        for f in ("template-image-request.json", "template-narration-request.json"):
            txt = (ROOT / "promos/vox-shorts/template" / f).read_text(encoding="utf-8")
            self.assertIn("__", txt)
            json.loads(txt)

    def test_bundle_is_current(self):
        bundle = (ROOT / "docs/VOX_DESK_BUNDLE.md").read_text(encoding="utf-8")
        for rel in ("promos/vox-shorts/engine/desk.js", "promos/vox-shorts/vox.py", "promos/vox-shorts/make.py"):
            self.assertIn((ROOT / rel).read_text(encoding="utf-8").rstrip("\n"), bundle, f"run scripts/make_vox_bundle.py ({rel} changed)")

    def test_handover_lists_every_film_and_has_previews(self):
        works = (ROOT / "docs/vox-handover/WORKS.md").read_text(encoding="utf-8")
        readme = (ROOT / "docs/vox-handover/README.md").read_text(encoding="utf-8")
        self.assertIn("vox-desk-spec.md", readme)
        for d in sorted((ROOT / "promos").glob("vox-*")):
            if (d / "narration-request.json").exists() and not (d / "WIP.md").exists():   # WIP.md = 制作中（ナレーションは生成済みで、動画が未完成）。仕上げるときに消す
                self.assertIn(f"## {d.name} ", works, f"run scripts/make_vox_handover.py ({d.name} missing)")
                self.assertTrue((ROOT / f"docs/vox-handover/previews/{d.name}.mp4").exists(), f"preview missing for {d.name}")


if __name__ == "__main__":
    unittest.main()
