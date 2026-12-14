"""Exercise the speech pipeline without a network connection or API credits."""

import importlib.util
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

spec = importlib.util.spec_from_file_location("audio", Path(__file__).with_name("generate-audio.py"))
audio = importlib.util.module_from_spec(spec)
spec.loader.exec_module(audio)


class NarrationTest(unittest.TestCase):
    def test_invalid_late_scene_does_not_spend_credits(self):
        lesson = {"voiceId": "test", "scenes": [
            {"narration": ["One."]}, {"narration": [{"caption": "Two.", "speech": ""}]}
        ]}
        with patch.object(audio, "synthesize") as request:
            with self.assertRaisesRegex(ValueError, "scene 2"):
                audio.build(Path("."), lesson, "unused")
            request.assert_not_called()

    def test_voice_substitution_stops_generation(self):
        with patch.object(audio.http.client, "HTTPSConnection") as connection:
            response = connection.return_value.getresponse.return_value
            response.status = 200
            response.getheader.return_value = "true"
            with self.assertRaisesRegex(RuntimeError, "substituted"):
                audio.synthesize("Example", "test", "unused")
            response.read.assert_not_called()

    def test_unauthorized_request_is_not_retried(self):
        with patch.object(audio.http.client, "HTTPSConnection") as connection:
            connection.return_value.getresponse.return_value.status = 401
            with self.assertRaisesRegex(RuntimeError, "HTTP 401"):
                audio.synthesize("Example", "test", "unused")
            self.assertEqual(connection.call_count, 1)

    def test_cues_follow_clip_lengths_and_preserve_captions(self):
        phrases = ["First.", {"caption": "hi", "speech": "high"}, "Last."]
        lesson = {"voiceId": "test", "scenes": [{"narration": phrases}]}
        # A repeating PCM signal provides unequal clip lengths for real FFmpeg.
        tone = b"\x00\x10" * 24 + b"\x00\xf0" * 24
        with tempfile.TemporaryDirectory() as work, patch.object(audio, "synthesize") as request:
            request.side_effect = [tone * 500, tone * 1000, tone * 500]
            result = audio.build(Path(work), lesson, "unused")
        self.assertEqual([args.args[0] for args in request.call_args_list], ["First.", "high", "Last."])
        track = result["scenes"][0]
        self.assertEqual(track["narration"], phrases)
        self.assertEqual(track["durationInFrames"], 1050)
        self.assertEqual(track["cues"][0], 0)
        self.assertAlmostEqual(track["cues"][1], 33, delta=2)
        self.assertAlmostEqual(track["cues"][2], 100, delta=2)
        self.assertLess(track["cues"][2], track["audioFrames"])


if __name__ == "__main__":
    unittest.main()
