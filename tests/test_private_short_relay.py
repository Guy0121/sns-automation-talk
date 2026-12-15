import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

from scripts import private_short_relay as relay


class ShortVisibilityTest(unittest.TestCase):
    job_id = "3d-daily-20261216"
    video_id = "abc123DEF45"
    channel_id = "expected-channel"

    def write_manifest(self, root, privacy):
        value = {
            "job_id": self.job_id,
            "video_id": self.video_id,
            "meta": {"title": "3Dショート", "privacy": privacy},
        }
        (root / "dispatch.json").write_text(json.dumps(value), encoding="utf-8")

    def youtube(self, privacy):
        youtube = Mock()
        youtube.videos.return_value.list.return_value.execute.return_value = {"items": [{
            "status": {"privacyStatus": privacy},
            "snippet": {"channelId": self.channel_id, "description": f"automation-job: {self.job_id}"},
        }]}
        return youtube

    def test_requested_visibility_is_sent_and_confirmed(self):
        for privacy in ("public", "private"):
            with self.subTest(privacy=privacy), tempfile.TemporaryDirectory() as tmp:
                root = Path(tmp)
                (root / "state").mkdir()
                self.write_manifest(root, privacy)
                self.assertEqual(relay.metadata(relay.spec(root))["status"]["privacyStatus"], privacy)
                with patch.object(relay, "ROOT", root), patch.object(relay, "auth", return_value=(self.youtube(privacy), self.channel_id)), patch.dict("os.environ", {"GITHUB_RUN_ID": "123"}):
                    relay.verify(root)
                state = json.loads((root / "state" / f"{self.job_id}.json").read_text(encoding="utf-8"))
                self.assertEqual(state["privacy"], privacy)

    def test_private_response_does_not_confirm_public_upload(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "state").mkdir()
            self.write_manifest(root, "public")
            with patch.object(relay, "ROOT", root), patch.object(relay, "auth", return_value=(self.youtube("private"), self.channel_id)):
                with self.assertRaisesRegex(RuntimeError, "reported private visibility, expected public"):
                    relay.verify(root)
            self.assertEqual(list((root / "state").iterdir()), [])
