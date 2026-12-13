# Java DSA reels

Edit [lesson.json](lesson.json) to make a 35-second vertical reel. The first lesson shows binary search on an ascending array. The root Remotion composition is `Main` at 1080 by 1920, 30 fps. The existing promo project in `template/` is separate.

## Get the MP4 from GitHub

1. Add a repository secret named `SONEXLABS_API_KEY` under **Settings > Secrets and variables > Actions**. Only the speech step receives it. If GitHub prompts you to enable workflows, do that before merging.
2. Merge the lesson into `main`. Every push to `main` that changes the root `lesson.json` starts [Render Java DSA reel](.github/workflows/render.yml). For a rerun, select **Actions > Render Java DSA reel > Run workflow** once the workflow is on `main`.
3. Download **java-dsa-reel** from the run's **Artifacts** section and unzip it to get `video.mp4`, the matching `voiceover.m4a`, scene MP3s in `audio/` and `timings.json`.

Opening a PR alone does not render the reel. Generated speech and video stay out of Git. Each new render sends spoken text to [SonexLabs](https://docs.sonexlabs.com/quickstart) and uses API credits. Use text you can share with that service. Keep keys out of lesson files, commits and logs.

## Write another lesson

Set `series`, `episode` and `handle`, then edit or reorder `scenes`. Each scene needs a `type`, a short section `label`, a `title` and `narration`. Each string in the narration array is a caption. Use a plain string to show and speak the same words. For different pronunciations, use an object such as `{"caption":"hi ghatao.","speech":"high घटाओ।"}`. The sample uses Amit, a Hindi voice. Change `voiceId` at the top of the file to select another voice from your SonexLabs workspace. Keep each phrase to one or two short lines. Cues are zero-based positions in that array.

| Type | What to change |
| --- | --- |
| `hook` | Put the highlighted word in `keyword`, the next line in `title` and the language in `tag`. The lens moves to `focus` in `tokens`. |
| `array` | Set `subtitle` and `values`. Each step has a `cue`, a map of pointer names to indices, an inclusive `range`, the highlighted `focus`, a `note` and a `detail`. Start at cue 0 and increase. Use `success: true` for a match. Try `{"front": 0, "rear": 3}` for a queue. |
| `code` | Set `file` and up to 15 Java `lines`. Each entry in `highlights` lists the **one-based** line numbers to highlight for that caption, in order. Short lines stay legible. |
| `compare` | Each of the two `cards` has a `label`, `method`, `time`, `space` and `detail`. The second appears at cue `revealAt`. |
| `outro` | Set a practice `prompt`, `tokens` and a short `cta`. The last caption brings in the account handle. |

Use 1 to 9 short strings for tokens or values. All array positions start at zero. The lesson controls the demonstration, so update the array, steps, narration and Java together when changing the example.

## Check locally without producing a video

Use Node 24, Python 3.12 and FFmpeg with ffprobe on PATH. Set `SONEXLABS_API_KEY` in the local process environment from your secret manager. To reuse a cloud render without API calls, copy the downloaded `audio/` folder into `public/` and `timings.json` into `src/`, then skip the Python command.

```sh
npm ci
python -m unittest discover -s scripts
python scripts/generate-audio.py
npm run typecheck
npm test
npm run studio
```

The script requests a WAV for each spoken phrase and adjusts tempo uniformly with FFmpeg, then levels each phrase to keep playback volume consistent. Caption boundaries come from the actual sample counts after tempo adjustment. It concatenates the phrases into one MP3 per scene. It probes each final MP3 in `public/audio/` and writes `src/timings.json`. Each audio length rounds up to the next frame. A short hold on the final card fills any remaining frames up to 1,050. Shorter scripts share longer holds across scenes. If speech would require more than a 25% tempo increase over the configured voice rate, the script asks for shorter narration.

The checked-in timing file is the sample's measured timeline. Regenerate after editing narration. The workflow regenerates it on every run, so editing only `lesson.json` is enough for a new cloud render. If synthesis fails, check the secret, voice ID and available credits. The script stops when SonexLabs substitutes a different voice.
