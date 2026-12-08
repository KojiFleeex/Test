# W04 "What If You Lived in 10x Gravity?" — Team brief (read fully)

Goal: a ~2:21 min 16:9 (1920x1080) YouTube video in the style of the channel Miko (@MikoIf): real 3D toon characters,
thick black ink outlines, 2-step hard cel shading, saturated colours, dramatic light, smooth camera, characters animated
on twos (12 fps), impacts on ones. Quality target 9/10 vs Miko. Zed's look is FINAL (user approved): do not change his design.

Read first: `/home/user/Test/channel/video02_gravity_script.md` (script + shot list; the VO text there is slightly
outdated, the real VO lines + timings are in `sentences.txt`/`words.json` here), `/home/user/Test/channel/ref/REF_TARGETS.md`
(measured style targets), and the files of this folder you touch.

## Folder `/home/user/studio/studio/episodes/w04_gravity/` (MAIN — never edit it; orchestrator merges)
- `world.js` assembler, `lights.js` shared light rig + grade (sets give mood presets), `camkit.js` (glide/impact/flash/cam/twos),
  `cues.js` (voice cue helper), `words.json`, `sentences.txt` (sentence times + word indices), `audio/vo.wav` (final voice).
- `sets/bedroom.js` (A, origin x=0), `sets/street.js` (B, origin x=200), `sets/lab.js` (C, origin x=400).
  Contract: `build(ctx) -> { group, origin, anchors:{name: world Vector3}, mood:{lights.js keys}, fx:'interiorWarm'|'exteriorDay'|'night', update(t), ...extra documented props/functions }`.
  Everything of a set lives inside `group` (world.js toggles visibility). Up = +y, metres, Zed is ~1.55 m tall.
- `chars/zed.js` (+ zed_model.js, zed_face.js), `chars/nutmeg.js`, `chars/body.js`.
  Contract: `build(ctx) -> { root, pose(p, t), info:{height, headY}, ... }`. `pose` is called every frame by shots with a
  plain object `p` (documented at the top of the char file) and must set root.visible = true. Pure function of (p, t): no state between frames.
- `fxlib.js` Contract: `build(ctx) -> { reset(), <effect>(...)}`; reset() hides everything each frame, shots call effects.
- `shots/act1.js` (0-48.6 s), `act2.js` (48.6-90.4), `act3.js` (90.4-141.4): `build(S) -> [ {start, cut, fx, name, fn(T, t)} ]`.
  S = { core, R, V, THREE, sets, chars, lights, fx, cue, use(setKey, t, {mood}), glide, impact, flash, cam, seg, twos, ones, ease, L, L3 }.
  A shot fn: `const st = S.use('A', t)` (shows set, hides chars, applies mood) -> pose characters -> `S.lights.focus(v)` on the
  main character -> `S.cam(rig, T, layer)` -> `return { focus: V(...) }` (DoF focus point).

## Rules
- Work ONLY in your sandbox: `cp -r` MAIN to `/home/user/studio/studio/episodes/w04_<role>/` (if it does not exist yet), edit only your own
  files there. You may edit the act/test shot files in YOUR sandbox to preview your work (they are not merged unless you own them).
- Keep contracts. New options = document them at the top of your file.
- Stills only (max ~25): `cd /home/user/studio/studio/engine3d && NODE_PATH=/opt/node22/lib/node_modules node render3d.js w04_<role> --wide --still 5,60.5`
  -> PNGs in `episodes/w04_<role>/stills/`. Syntax check: `node --input-type=module --check < file.js`. Look at your stills yourself and judge vs the style.
- Deterministic: no Math.random (use core.hash or fixed tables). Performance: one frame should render in < 3 s.
- No commits, no pushes, no secrets, do not read .mp4 files. Scratch files only in your sandbox.
- Final answer: German, max 150 words: what you built, the API for shot authors, self-score /10, open issues, still paths.

## Phase 2 (shots + sound)
Merged in MAIN now: chars/zed.js (+model/face), chars/nutmeg.js, chars/body.js, sets/bedroom.js, sets/street.js, sets/lab.js,
fxlib.js. Every API is documented at the top of its file: read those headers before writing shots.
Script changes vs video02_gravity_script.md: NO archive rocket-sled scene: Stapp (99.8-107.9 s) is told in the lab with
the chalk board (board stage 3 = rocket sled) + Nutmeg. The real VO is `sentences.txt` (narrator off screen; on-screen talking:
b3 = The Body 39.9-43.1, u9 = Nutmeg 124.5-128.0, z9 = Zed 137.3-139.6 -> lip-sync with mouth talk / cue.talking(t, seg)).
Music stops hard at the blackout (~31.4 s) and at the bonk (~130.6 s).

SFX cues: each act writes `audio/sfx_actN.json` = [ {"t": seconds, "name": "<name>", "gain_db": 0} ] in its sandbox, names ONLY from:
heartbeat, heartbeat_fast, mattress_creak, wood_creak, joint_crack, groan, strain, bass_hit, whoosh, whoosh_big, thud_heavy,
body_fall, floor_break, plaster_fall, drop_plop, plate_crack, water_pour_heavy, gulp, cough, chalk, ui_blip, counter_click,
rocket_rumble, sigh, clock_tick_fast, metal_ping, dial_click, dial_spin, centrifuge_down, bonk, door_open, crawl_scrape,
footsteps_light, sting_brass, riser, impact_boom, tinnitus, gasp, pizza_box, swoosh_up, sparkle.
Loops (ambience) are handled by SOUND from the set timeline, do not cue them.
