# cartoon-3d-short (v2)

Vertical 55-70 s cartoon story shorts: 2D stick-figure characters in a softly lit, detailed 3D world, rendered with
three.js in Remotion. v2 (2026-12) = new render core measured against Segment-Zero-style references:
sky light + soft shadows + AO instead of toon/ink, terrain with grass and trees, bevelled buildings and vehicles,
animated 2D puppet rig, continuous drone/FPV camera with motion blur. Quality control since 2026-12-13: `docs/SHORTS_REGIE.md`
(visual check with contact sheets, recommendation cards, motion probes, before/after - `templates/scripts/regie_qa.py`).

- `SKILL.md` - pipeline and rules (read first)
- `PROMPTS.md` - what to write to Claude
- `templates/regie/` - REGIE.md / QA.md / qa_plan.json templates for every new episode
- `templates/engine_v2/` - render core (`v2/*.js`), demo story, Remotion wrapper, headless test harness
- `templates/scripts/` - lookcheck.py, motion_profile.py, voice_env.py, plus v1 QA scripts
- `templates/bridge/`, `templates/audio/` - v1 toon engine and the sound pipeline (still used)
- `references/` - style bible, measured reports (incl. `reports/v2_measurements.md`), v1 reference frames

Quick test (needs Node + Playwright Chromium):
    cd templates/engine_v2 && npm i && ./run_seq.sh t_demo.html out_demo 0 149
Based on the MIT-licensed claude-animated-shorts skill (see LICENSE).
- `../../../MASTER_PROMPT.md` - copy-paste prompt for every new chat; `LEARNINGS.md` - per-short log (read first, append last)
