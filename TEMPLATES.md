# Reel Themes & Scene Templates

Every lesson JSON under `lessons/` can mix and match **4 visual themes** and **8 scene types**.

## 1. Visual Themes (`"theme"`)
Set `"theme"` at the top level of any lesson JSON (defaults to `"cream"`):
- `"cream"` — Neo-brutalist warm cream + yellow/mint/blue (great for `@PallaviCodesAI`)
- `"midnight"` — Dark cyber/tech `#0d111a` + electric blue/neon mint (great for `@AIwithSamyak`)
- `"slate"` — Clean editorial slate `#f4f6fb` + indigo/emerald
- `"terminal"` — Retro dev terminal `#08120d` + phosphor green/cyan

## 2. Scene Types (`"type"`)
1. `hook` — Bold tilted title + underline + token row + magnifying glass scan
2. `array` — Animated array/bucket blocks with sliding pointers and focus highlights
3. `code` — Syntax-highlighted Java/code card with line-by-line yellow highlight
4. `compare` — 2-card complexity or approach comparison (`Time` / `Space` badges)
5. `steps` — Vertical 2–5 step pipeline cards (`badge`, `title`, `detail`) synced to cues (great for RAG, workflows, system design)
6. `terminal` — Animated CLI / prompt terminal with `cmd`, `out`, `ok`, and `warn` lines
7. `screen` — **Screen-recording & screenshot walkthrough** inside a browser frame with smooth interpolated `zoom`, `panX`, `panY`, optional `pointer: {x, y}` spotlight ring, and bottom step callout!
   - Put your `.mp4` or `.png` under `public/clips/...` and set `"src": "clips/your-recording.mp4"`.
   - Starter examples: `lessons/templates/screen-demo-template.json` and `lessons/templates/ai-pipeline-template.json`.
8. `outro` — Quiz/takeaway card + channel CTA + `@handle`

## 3. Channel Presets
- **`@PallaviCodesAI`**: `"voiceId": "mrqlb7inbd"`, `"speed": 1.05`, `"theme": "cream"`
- **`@AIwithSamyak`**: `"voiceId": "72ly9crx9v"`, `"speed": 0.9`, `"theme": "midnight"`
