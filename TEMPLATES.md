# Reel Themes & Scene Templates

Every lesson JSON under `lessons/` can mix and match **5 visual themes** and **9 scene types**.

## 1. Visual Themes (`"theme"`)
Set `"theme"` at the top level of any lesson JSON (defaults to `"cream"`):
- `"cream"` — Neo-brutalist warm cream + yellow/mint/blue (`@PallaviCodesAI`)
- `"midnight"` — Dark cyber/tech `#0d111a` + electric blue/neon mint (`@AIwithSamyak`)
- `"slate"` — Clean editorial slate `#f4f6fb` + indigo/emerald (great for SaaS/screen demos)
- `"terminal"` — Retro dev terminal `#08120d` + phosphor green/cyan
- `"cinematic"` — Dark amber `#0c0806` + gold/ember accents (for full-bleed AI story reels)

## 2. Scene Types (`"type"`)
1. `hook` — Bold tilted title + underline + token row + magnifying glass scan
2. `array` — Animated array/bucket blocks with sliding pointers and focus highlights
3. `code` — Syntax-highlighted Java/code card with line-by-line yellow highlight
4. `compare` — 2-card complexity or approach comparison (`Time` / `Space` badges)
5. `steps` — Vertical 2–5 step pipeline cards (`badge`, `title`, `detail`) synced to cues (great for RAG, workflows, system design)
6. `terminal` — Animated CLI / prompt terminal with `cmd`, `out`, `ok`, and `warn` lines
7. `screen` — **Screen-recording & screenshot walkthrough** inside a browser frame with smooth interpolated `zoom`, `panX`, `panY`, optional `pointer: {x, y}` spotlight ring, and bottom step callout.
   - Put your `.mp4` or `.png` under `public/clips/...` and set `"src": "clips/your-recording.mp4"`.
   - Starter example: `lessons/templates/screen-demo-template.json`
8. `cinematic` — **Full-bleed AI Story / Talking-Head scene** (matches Kling-style storytelling reels):
   - Full-screen 1080×1920 video/image clips (`public/clips/...`) with smooth Ken Burns zoom/pan, warm vignette, optional speaker badge, and **animated floating fire embers**.
   - Generate realistic talking-head / action clips for free on Google Colab T4 GPU using `colab/generate_ai_clips.ipynb` (SadTalker / LTX-Video), then assemble with GitHub Actions.
   - Starter example: `lessons/templates/cinematic-story-template.json`
9. `outro` — Quiz/takeaway card + channel CTA + `@handle`

## 3. Channel Presets
- **`@PallaviCodesAI`**: `"voiceId": "mrqlb7inbd"`, `"speed": 1.05`, `"theme": "cream"`
- **`@AIwithSamyak`**: `"voiceId": "72ly9crx9v"`, `"speed": 0.9`, `"theme": "midnight"`
