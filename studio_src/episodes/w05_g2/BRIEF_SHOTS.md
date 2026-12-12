# Shot brief – Video 03 (episode folder w05_g2)

Read BRIEF_BUILD.md (engine, stills, house style) and SCRIPT.md (§2 shot list S01–S22, §3 VO lines 1–51).
Built modules (read the API header of each, don't edit others' files unless you own them):
- chars/zed.js (+zed_model/zed_face; Zed's look is FIXED), chars/body.js (The Body heart), chars/mom.js (exports folkRig), pete.js, brock.js, plum.js, biscuit.js, crowd.js
- sets/house.js (origin 600,0,-15: bedroom/stairs/kitchen, cutaway modes, damage states, anchors), sets/town.js (origin 600,0,0: street, 7 houses, Plum's yard, park/gym, rooftops, g10 damage, hop(k)), old sets bedroom/street/lab are obsolete (don't use lab; no owl/Nutmeg anywhere)
- text.js / mg.js / hud.js via fx.text.callout(...) and fx.mg.<insert>(...) (fxlib.js), fonts/
- lights.js moods, camkit.js (glide, impact, flash, cam), cues.js
Reference test scenes showing how each module is wired: ref_tests/{chars,sets,mg}_index.js.

## TIMING CONTRACT (important)
Voice is NOT final yet. vo_lines.json holds per-line {i, spk, text, start, end} (placeholder times now, real times later) and words.json per-word {w,s,e,line}.
Never hard-code absolute seconds. Every shot start/end and every action must be expressed relative to line times, e.g. `Ls(12)` = start of line 12, `Le(12)` = end, `W(12,'Bump')` = time of that word in line 12, plus small offsets. When real VO arrives only these JSON files change and everything retimes. Shot cuts sit on line boundaries (± offsets). Each shot = {start, name, fx(mood), fn(T,t)}.
Lip sync: every speaking character uses its talk/viseme API driven by the words of its own lines only.

## Quality bar (user feedback on the last video – fix ALL of these)
- Cameras were "cheap", too close, not showing the whole shot → prefer establishing wides, full-body framing, cranes, tracking dollies, orbits, dollhouse cutaways; close-ups only for punchlines. Every shot has purposeful smooth camera motion (no static holds > 1 s, no shake except impact kicks).
- Funnier: land every gag visually (timing, reaction shots, squash/stretch, takes), side characters interact with Zed.
- More information: use [TEXT] callouts and [MG] inserts from the script generously (G values, kg, DAY/WEEK/MONTH/YEAR cards, counters).
- More VFX: dust, debris, shockwaves, cracks, speed lines, impact frames, sparkles, sweat, motion trails.
- 10G world logic: everybody except Zed (once strong) struggles: crawl/lie flat, things sag/crack.
- Zed's tuft must always be visible, teal hoodie, white head.

## Process
Write your act file(s) (you own only those, plus anything the brief assigns you), render stills at key moments of EVERY shot (batch them, downscale, contact sheets) and fix what looks wrong (clipping, empty frames, unreadable staging, characters off-frame, near-lens blobs). Reply ≤200 words: shots done, still times checked, open issues.
