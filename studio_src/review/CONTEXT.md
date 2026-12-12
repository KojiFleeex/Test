# Review round – shared context (read fully first)

## Goal
We make original ~58 s vertical history shorts ("The Chess Machine That Beat Napoleon", S02) rendered with three.js.
The reference channel ("the ref channel") is our QUALITY benchmark: 2D cartoon characters in detailed, stylized,
colourful 3D worlds, constant camera motion, one-word captions. We want to MATCH OR BEAT its quality and polish,
while our characters now have their OWN look: faceted LOW-POLY 2D cards (polygon heads/bodies, facet shading,
mitred limbs) instead of the ref's round bean heads. Everything else (world, light, camera, captions, pacing) should
reach the ref's level. Never suggest copying the ref's specific characters, props or shots — derive general rules.

## Material
- Ref frames (private study only, never upload anywhere): `/root/.claude/skills/cartoon-3d-short/references/frames/*.jpg`
  (540x960, 2 frames each from 18 shorts) and contact sheets `/root/.claude/skills/cartoon-3d-short/references/sheets/*.jpg`.
  Earlier written analyses: `/root/.claude/skills/cartoon-3d-short/references/reports/*.md`,
  `/home/user/Test/studio/STYLE_BIBLE.md` (measured numbers: captions, cut rate, luma, saturation, loudness...).
- OUR current state (low-poly characters, first pass):
  - `review/ours/tNN.NN.png` – 1080x1920 PNG stills, 3 per shot (start, middle, end; name = time in s). Stills at a
    shot start/end may sit inside a 13-frame dissolve – that is intended, judge it as a transition.
  - `review/ours_sheet.jpg` – middle frame of every shot. `review/clip_22-30s.mp4` – 8 s rendered clip (no audio),
    `review/clip_sheet.jpg` (6 fps sheet of it).
  - `review/script.json`, `timeline.json` (word timings), `cues.json` (SFX/music cues).
  - Source (read only): `/home/user/Test/studio/episodes/s02_chess_turk/world.js` (shots/cameras), `sets.js` (sets),
    `/home/user/Test/studio/engine3d/lowpoly.js` (low-poly character SVG), `cast.js`, `charanim.js`, `camrig.js`,
    `vfx.js`, `lookfx.js`, `core.js`, `props.js`, `textures.js`, `stylize.js`.
  (`review/` = `/tmp/claude-0/s/693773757659/scratchpad/review/`)
- Tools: python3 (numpy, PIL), ffmpeg/ffprobe. Do NOT pip-install, download, render, or edit any file outside
  `review/work/<your-topic>/`. Do not edit the repo — the lead applies fixes.

## Deliverable
1. Write `review/reports/<your-topic>.md`: measured numbers where possible (ours vs ref), what is worse than the ref,
   what is already as good or better, and a ranked list of at most 6 concrete fixes for OUR code (file, function,
   exact parameter values / snippet). Be specific and implementable; no vague advice.
2. Give a score 0–10 for your topic: how close our video is to the ref's quality level in that aspect
   (10 = indistinguishable or better, 9 = only nitpicks left, 7 = clearly behind, 5 = amateur).
3. Final message: `SCORE x/10` on the first line, then ≤120 words summary with the top 3 fixes.
