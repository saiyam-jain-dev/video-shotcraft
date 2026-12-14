"""Generate SonexLabs speech and sample-aligned cues for the 35-second reel."""

import http.client
import io
import json
import math
import os
import subprocess
import tempfile
import time
import wave
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FPS = 30
TOTAL_FRAMES = 35 * FPS
RATE = 24_000
BYTES_PER_SAMPLE = 2  # Mono signed 16-bit PCM
PCM = ["-f", "s16le", "-ar", str(RATE), "-ac", "1"]


def probe(path: Path) -> Decimal:
    output = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", str(path)], text=True
    )
    seconds = Decimal(output.strip())
    if not seconds.is_finite() or seconds <= 0:
        raise ValueError(f"Invalid duration for {path.name}")
    return seconds


def synthesize(text: str, voice: str, key: str, speed: float = 0.9) -> bytes:
    body = json.dumps({"text": text, "voice_id": voice, "speed": speed,
                       "language": "auto", "output_format": "wav",
                       "sample_rate": RATE}).encode()
    headers = {"Authorization": f"Bearer {key}", "Content-Type": "application/json"}
    for attempt in range(3):
        conn = http.client.HTTPSConnection("api.sonexlabs.com", timeout=60)
        try:
            conn.request("POST", "/v1/speech", body, headers)
            response = conn.getresponse()
            if response.status == 200:
                if response.getheader("X-Voice-Fallback", "").lower() == "true":
                    raise RuntimeError("SonexLabs substituted a voice. Check voiceId in lesson.json.")
                with wave.open(io.BytesIO(response.read())) as wav:
                    if (wav.getframerate(), wav.getnchannels(), wav.getsampwidth()) != (RATE, 1, 2):
                        raise ValueError("Expected mono 24 kHz 16-bit WAV from SonexLabs")
                    samples = wav.readframes(wav.getnframes())
                    if not samples or not any(samples):
                        raise ValueError("SonexLabs returned empty speech")
                    return samples
            if response.status not in (429, 502, 503, 504) or attempt == 2:
                raise RuntimeError(f"SonexLabs HTTP {response.status}. Check the key and quota.")
        finally:
            conn.close()
        time.sleep(2 ** (attempt + 1))


def spoken(phrase) -> str:
    if isinstance(phrase, str):
        return phrase.strip()
    if isinstance(phrase, dict) and isinstance(phrase.get("caption"), str) and phrase["caption"].strip():
        if isinstance(phrase.get("speech"), str):
            return phrase["speech"].strip()
    return ""


def build(work: Path, lesson: dict, key: str):
    voice = lesson.get("voiceId")
    if not isinstance(voice, str) or not voice.strip():
        raise ValueError("Set voiceId in lesson.json")
    scenes = lesson.get("scenes")
    if not isinstance(scenes, list) or not scenes:
        raise ValueError("lesson.json needs at least one scene")
    # Validate every phrase before consuming any speech credits.
    for i, scene in enumerate(scenes):
        phrases = scene.get("narration")
        if not isinstance(phrases, list) or not phrases or not all(
            0 < len(spoken(p)) <= 5000 for p in phrases
        ):
            raise ValueError(f"Invalid narration in scene {i + 1}")

    speed = lesson.get("speed", 0.9)
    if not isinstance(speed, (int, float)) or speed <= 0:
        raise ValueError("speed in lesson.json must be a positive number")

    sources = []
    for i, scene in enumerate(scenes):
        print(f"Speaking scene {i + 1} of {len(scenes)} with SonexLabs", flush=True)
        sources.append([synthesize(spoken(p), voice.strip(), key, float(speed)) for p in scene["narration"]])

    # Reserve room for MP3 padding, frame rounding and the final hold.
    seconds = sum(len(clip) for clips in sources for clip in clips) / BYTES_PER_SAMPLE / RATE
    tempo = max(1.0, seconds / (TOTAL_FRAMES / FPS - 0.6))
    if tempo > 1.25:
        raise ValueError(f"Speech is {seconds:.1f}s. Shorten the narration to fit 35s.")

    timeline = []
    for i, clips in enumerate(sources):
        audio = bytearray()
        cues = []
        for clip in clips:
            # Measure actual tempo-adjusted PCM, including the voice's natural pauses.
            cue = round(len(audio) * FPS / (BYTES_PER_SAMPLE * RATE))
            if cues and cue <= cues[-1]:
                raise ValueError(f"Overlapping captions in scene {i + 1}")
            cues.append(cue)
            audio.extend(subprocess.check_output(
                ["ffmpeg", "-v", "error", *PCM, "-i", "pipe:0",
                 "-af", f"atempo={tempo:.9f},loudnorm=I=-16:TP=-2:LRA=7",
                 *PCM, "pipe:1"], input=clip
            ))

        target = work / f"scene-{i + 1:02d}.mp3"
        subprocess.run(
            ["ffmpeg", "-v", "error", *PCM, "-i", "pipe:0",
             "-c:a", "libmp3lame", "-b:a", "128k", str(target)], input=audio, check=True
        )
        duration = probe(target)
        frames = math.ceil(duration * FPS)
        if cues[-1] >= frames:
            raise ValueError(f"Caption outside scene {i + 1}")
        timeline.append({"audio": f"audio/{target.name}", "audioFrames": frames,
                         "durationInFrames": frames, "cues": cues,
                         "narration": scenes[i]["narration"]})
        print(f"{target.name}  {duration}s  {frames} frames")

    spare = TOTAL_FRAMES - sum(track["audioFrames"] for track in timeline)
    if spare < 0:
        raise ValueError("Audio exceeds 35s after encoding. Shorten the narration.")
    hold, tail = divmod(spare, len(timeline)) if spare > FPS else (0, spare)
    for track in timeline:
        track["durationInFrames"] += hold
    timeline[-1]["durationInFrames"] += tail
    return {"voiceId": voice, "fps": FPS, "scenes": timeline}


def main():
    # Keep the API key out of FFmpeg's environment.
    key = os.environ.pop("SONEXLABS_API_KEY", "").strip()
    if not key:
        raise SystemExit("Set SONEXLABS_API_KEY in the environment or GitHub Actions secrets.")
    lesson = json.loads((ROOT / "lesson.json").read_text(encoding="utf-8"))
    audio = ROOT / "public" / "audio"
    audio.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=ROOT) as temp:
        work = Path(temp)
        timing = build(work, lesson, key)
        manifest = work / "timings.json"
        manifest.write_text(json.dumps(timing, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        for track in timing["scenes"]:
            dest = ROOT / "public" / track["audio"]
            (work / dest.name).replace(dest)
        manifest.replace(ROOT / "src" / "timings.json")
    print(f"Timeline ready: {TOTAL_FRAMES} frames at {FPS} fps")


if __name__ == "__main__":
    main()
