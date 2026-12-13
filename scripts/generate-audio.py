"""Build one voice track per scene and a frame-accurate Remotion timeline."""

import asyncio
import json
import math
import subprocess
import tempfile
from decimal import Decimal
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parents[1]
FPS = 30
TOTAL_FRAMES = 35 * FPS
VOICE = "en-IN-PrabhatNeural"
TICKS_PER_SECOND = 10_000_000


def probe(path: Path) -> Decimal:
    output = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", str(path)], text=True
    )
    seconds = Decimal(output.strip())
    if not seconds.is_finite() or seconds <= 0:
        raise ValueError(f"Invalid duration for {path.name}")
    return seconds


def cue_frames(phrases, boundaries, tempo):
    """Use the first spoken word in each caption. Ignore punctuation and case."""
    def normalize(text):
        return "".join(c for c in text.casefold() if c.isalnum())

    words = [w for w in boundaries if normalize(w["text"])]
    spoken = "".join(normalize(w["text"]) for w in words)
    if not spoken or spoken != normalize(" ".join(phrases)):
        raise ValueError("Could not align Edge word marks. Spell out symbols or abbreviations.")

    frames = [0]
    cursor = 0
    position = 0
    for phrase in phrases[:-1]:
        position += len(normalize(phrase))
        while cursor < len(words) and position > 0:
            position -= len(normalize(words[cursor]["text"]))
            cursor += 1
        if position != 0 or cursor == len(words):
            raise ValueError(f"Missing word boundary after {phrase!r}")
        start = round(words[cursor]["offset"] * FPS / TICKS_PER_SECOND / tempo)
        if start <= frames[-1]:
            raise ValueError(f"Overlapping caption after {phrase!r}")
        frames.append(start)
    return frames


async def build(work: Path, scenes: list[dict]):
    sources = []
    for i, scene in enumerate(scenes):
        phrases = scene["narration"]
        if not isinstance(phrases, list) or not phrases or not all(
            isinstance(p, str) and p.strip() for p in phrases
        ):
            raise ValueError(f"Scene {i + 1} needs a nonempty list of narration phrases")
        raw = work / f"raw-{i}.mp3"
        marks = work / f"words-{i}.jsonl"
        print(f"Speaking scene {i + 1} ({scene['type']})", flush=True)
        await edge_tts.Communicate(
            " ".join(phrases), VOICE, rate="+12%", boundary="WordBoundary"
        ).save(str(raw), str(marks))
        words = [json.loads(line) for line in marks.read_text(encoding="utf-8").splitlines()]
        sources.append((raw, phrases, words, probe(raw)))

    # Leave room for MP3 encoder padding, whole-frame rounding and a short CTA hold.
    seconds = sum(float(track[3]) for track in sources)
    tempo = max(0.9, seconds / (TOTAL_FRAMES / FPS - 0.6))
    if tempo > 1.25:
        raise ValueError(f"Speech is {seconds:.1f}s. Shorten the narration to fit 35s.")

    timeline = []
    for i, (raw, phrases, words, _) in enumerate(sources):
        target = work / f"scene-{i + 1:02d}.mp3"
        subprocess.run(
            ["ffmpeg", "-nostdin", "-v", "error", "-i", str(raw),
             "-af", f"atempo={tempo:.9f}", "-c:a", "libmp3lame", "-b:a", "96k",
             str(target)], check=True
        )
        duration = probe(target)
        frames = math.ceil(duration * FPS)
        cues = cue_frames(phrases, words, tempo)
        if cues[-1] >= frames:
            raise ValueError(f"Caption outside scene {i + 1}")
        timeline.append({"audio": f"audio/{target.name}", "audioFrames": frames,
                         "durationInFrames": frames, "cues": cues, "narration": phrases})
        print(f"{target.name}  {duration}s  {frames} frames")

    spare = TOTAL_FRAMES - sum(track["audioFrames"] for track in timeline)
    if spare < 0:
        raise ValueError("Audio exceeds 35s after encoding. Shorten the narration.")
    # Very short scripts get breathing room across scenes instead of a long silent outro.
    hold, tail = divmod(spare, len(timeline)) if spare > FPS else (0, spare)
    for track in timeline:
        track["durationInFrames"] += hold
    timeline[-1]["durationInFrames"] += tail
    return {"fps": FPS, "scenes": timeline}


async def main():
    scenes = json.loads((ROOT / "lesson.json").read_text(encoding="utf-8"))["scenes"]
    if not scenes:
        raise ValueError("lesson.json needs at least one scene")
    audio = ROOT / "public" / "audio"
    audio.mkdir(parents=True, exist_ok=True)
    # Publish only after all synthesis, alignment and duration checks pass.
    with tempfile.TemporaryDirectory(dir=ROOT) as temp:
        work = Path(temp)
        timing = await build(work, scenes)
        manifest = work / "timings.json"
        manifest.write_text(json.dumps(timing, indent=2) + "\n", encoding="utf-8")
        for track in timing["scenes"]:
            dest = ROOT / "public" / track["audio"]
            (work / dest.name).replace(dest)
        manifest.replace(ROOT / "src" / "timings.json")
    print(f"Timeline ready: {TOTAL_FRAMES} frames at {FPS} fps")


if __name__ == "__main__":
    asyncio.run(main())
