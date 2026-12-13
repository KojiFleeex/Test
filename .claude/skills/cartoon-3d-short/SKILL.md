---
name: cartoon-3d-short
description: Use when the user says "bloky short", "blocky short" or "3D cartoon short" (then follow MASTER_PROMPT.md + LEARNINGS.md). Makes a ~55-70 s vertical cartoon story short - 2D bean-head stick-figure characters in a lush, softly lit 3D game-engine-style world (PBR + sky light + soft shadows + AO, rolling terrain with dense grass, detailed bevelled buildings and vehicles, drone/FPV camera flights with motion blur, no hard cuts) rendered with three.js inside Remotion. v2 (2026-12) replaces the v1 toon/ink look. Use when the user asks for a history/science story short with cartoon characters in 3D, "like the bridge video", "like those Segment-Zero-style shorts", or says "use the cartoon short skill".
---

# Cartoon 3D story short - v2 "soft game-engine" look

v2 was built 2026-12-11 after measuring two new reference shorts (snow railway loop, war-cart army) against v1.
Measured gap (`scripts/lookcheck.py`, references vs the v1 look):

| metric | new refs | v1 | meaning |
|---|---|---|---|
| luma mean | .48 | .37 | v1 too dark |
| saturation | .36 | .46 | v1 over-saturated paint |
| shadow blue-red | +.056 | +.005 | v1 shadows brown, refs lavender/blue |
| micro detail | 7.9 | 4.9 | v1 blocky, refs grass/bevels/textures |
| camera hold | 15-24 % | ~80 % | v1 static, refs fly constantly |
| hard cuts | 0 | some | refs: every change is a camera flight |

So v2 changes the RENDER CORE (`templates/v2/`) and keeps the script formula, voice, sound and QA of v1.
v1 (`templates/bridge/`, toon + ink) stays available for the flat "storybook" look if the user asks for it.

Rules that still apply (user):
- English voice, one steady tone; jokes are researched real facts; captions ON since 2026-12-12 (user asked: word-by-word like the refs, captions.py).
- Background music: ONLY the approved tracks in `references/MUSIC.md` ("Unsere Tracks": soft, curious Pixabay tracks, no credit needed).
- Mix: music QUIET in the background (user 2026-12-12): integrated ~16 LU under the voice, extra -3 dB duck on words; SFX -6 dB, voice unchanged. Final 2K vertical 1440x2560 (`--scale 1.3333`).
- Story, characters and voice are always OUR OWN. Reference videos are private study material: never upload them,
  never copy their scripts/characters/shots, never say a channel name in voice-over or description.
- Save after every step. "Just do it" once the script is approved.

## WORKFLOW: Claude + ChatGPT "GPT-6.3 Astra" together (user decision 2026-12-13, for EVERY new video)
Astra = director/ideas, Claude = builds. Astra's own video edits are NOT usable as final (test 2026-12-13: concept
images with zooms only, Pixar look clashes with our low-poly board, rough Blender renders, own figure redesigns).
- Where: built-in browser pane, chatgpt.com (user logged in), switch to **Work** tab (Astra only exists there),
  turn OFF the "Bild erstellen" chip, raise the reasoning level (menu goes Mittel/Hoch/.../Ultra/Ausdauernd).
- Browser pane cannot upload files: type the prompt, ask the user to attach the video, then send.
  Downloads open a save dialog for the user: ask them to save into `C:\Users\ionli\Videos\bloky`.
- Loop per video: (1) script/storyboard → Astra: hooks, shot plan, figure acting, SFX list with frames, loop ending,
  3 concept images (9:16); (2) Claude builds it in three.js/Remotion in OUR style, concept images only as light/
  composition targets; (3) preview render → Astra critiques with timestamps → Claude fixes; repeat until good.
- Prompt template that worked: the "Short verbessern" prompt (critique + swipe risks, 3 hooks, shot table with
  camera/acting/props/SFX/music/overlays/transitions, figures, hero effect, SFX list, loop, 3 concept images;
  facts + narration stay the same; never copy other creators).
- First result: molasses V7 plan = `refs/astra_molasses_v7/` (Boston_V7.xlsx + astra_v7_1_hook/2_welle/3_ende.png; copies also in `Videos\bloky`).

## CURRENT DIRECTION: DIORAMA look (2026-12-12, user liked it: "gefällt mir sogar gut, aber verbesserungswürdig")
**Since 2026-12-13 the board stands OUTDOORS** (user: "Brett soll draußen stehen, Himmel, Sonne, Berge"): use
`buildTabletop(..., {outdoor:true})` + `outdoor.js` `buildOutdoor(scene, look, {bounds, tableY})` / `outdoorLook(L)` instead of
the workshop + `dioramaLook`. City content: `buildings1919.js` (detailed merged brick rows, warehouse, firehouse, courthouse,
tankSkin) and `streetlife1919.js` (`applyGround` cobbles + `buildStreetLife` traffic/flags/smoke/birds/passers-by).
Camera = moving shots blended + macro close-ups with rack focus on every explaining line (see `stories/molasses.js`).
Light: `sunfx.js` (visible sun/glare/rim) + `reflect.js` (planar reflections, wet ground, scene env for metals).
Acting: `charprops.js` + the extra `stick3d.js` actions - every narration line is acted with a prop.
Reference: `stories/molasses.js`, LEARNINGS (9) + (10).

### STANDARD since Molasses v6 (2026-12-13, measured against the reference "Second Draw" at 30 fps) - apply in EVERY new short
Details + numbers: LEARNINGS (11)-(13). Reference implementation: `stories/molasses.js` (v6).
- **Characters alive** (`stick3d.js` v10): every featured piece gets a `faces` timeline (expression change every 0.8-1.5 s,
  matched to the words, pops on the frame), `beats` on stressed words, `faceCam` ~.6-.85, `lookCam` when it "talks to us";
  listeners react. Pose -> hold -> fast spring move (no sine drift). Faces must be READABLE: head ≥10 % of frame height in
  ≥60 % of runtime, no backs of heads on lines about that person, hats never cover brows. Look-dev page: `story=chartest`.
- **Camera**: character close-ups wide-and-close (vFOV 45-55, not tele); 4+ "0.5" ultra-wide shots (vFOV ~100, camera at
  knee height beside a piece, near plane ≤.05 there); background blur on every character shot (`CHR` windows); 2-3
  character->character rack focuses (11 f s5, landing ON the word); calm drift (.8°); motion blur ≤.38 and damped when a
  piece is big in frame; aerial/board shots ≤20 % of frames.
- **DOF engine rules (bugs fixed in the core, keep them)**: `post.js` sets the CoC near/far uniforms every frame (near
  changes per frame!); story `out.dofAt` wrapper focuses the REAL head of the biggest piece (`anchor("head")`), two-shots
  keep all dominant pieces sharp, CoC shader has a sharp zone (smoothstep(.4R, R)), range ≥ 3×near, blur off as soon as no
  piece / CU target is in frame. After ANY camera/DOF change run the blur probe: `node templates/scripts/blur_probe.cjs out.json <story>` +
  `python templates/scripts/blur_report.py out.json` (per-frame head CoC, ~30 s, no render). Reference sheets at 30 fps:
  `templates/scripts/ref_sheets.py <dir with f/*.jpg>`.
- **Labels/plaques/UI** go into `ctx.overlay` (drawn after post): never blurred, never motion-blurred.
- **Time effects**: slow motion / freeze / rewind as pure time remaps (`SF`, `WF`), voice stays on real f, compensate
  elsewhere so sync returns; anything that should stay alive through a freeze (birds!) needs its own real-time clock.
  Rewinds ≥45 frames, eased, with visible reassembly (pieces on arcs, staggered, overshoot + settle).
- **Props on the table**: check every table-scale prop's bounds against the garden table (`buildOutdoor({table})`).
- **Sound**: real samples (Openverse, CC0/CC BY only, credits file) cleaned by `shorts/molasses/sfxlib.py`; reuse the
  library `shorts/molasses/sfx_dl/raw/` before downloading new ones (local only: `*.wav` is git-ignored; every
  file's source URL is in `sfx_dl/CREDITS.md` to re-download). ~10-15 hits per 10 s: steps/tok,
  whooshes on moves, props, crowd, birds per flock, liquids, label pops, build/destroy. SFX bus ≥6 dB under the voice
  (sidechain), music ≥16 LU under the voice, -14 LUFS, no hiss. All animation-tied times in ONE `TIMINGS` dict.
- **Captions**: Segoe UI Black, H×.05, outline fs×.12, hold until the next word.
- **Team setup that worked on Ice (2026-12-13)**: write a shared CONTRACT file first (`stories/<name>_layout.js`: board
  bounds, regions, SPOT coords, SHOTS frame windows from words.json, effect timelines) -> 4 parallel agents on separate
  modules (world / hero fx / cast+acting / sound+captions), each with its own test story -> 1 integrator (story, camera, DOF,
  light, render) -> a FRESH evaluator per round. Copy `camTrack` from `stories/ice.js` (creep baked into the segment end key;
  the molasses version jumps at every linear key). Max 3 object wipes (hook, "Wait" reset, loop), never covering a key word.
- **Workflow that worked**: 4 analysis agents (characters / camera / look+sound / code audit) -> 3-4 build agents on
  SEPARATE files -> lead integrates, measures, renders 1080 -> 720p + phone copy < 30 MB.
The story world is a hand-built tabletop model; our own stick figures are game pieces on round bases. Turn it on with
`?dio=1` (`globalThis.__DIO`). Reference implementation: `stories/bigben.js` (search `DIO`), clean demo: `stories/diorama.js`.
- `tabletop.js`: `buildTabletop(scene,{clipRoot, heightAt, bounds, tableY, resin})` (clip-plane plinth, earth-strata skirt
  following the terrain profile, resin where rivers hit the edge, workshop table/walls/window/pots/pencil),
  `dioramaLook(L, inside)` for lookAt (NO fog/god rays, warm workshop env, neutral grade), `tiltShift(rig(f), inside)` for
  dofAt, `makePenny()/pennyDrop()` (pure-function coin drop with bounce + wobble).
- `stick3d.js`: `StickPuppet` (same API as Puppet: actions -> arm poses, emotions -> mouth/brows, walk = hop of the whole
  piece) - `cast3d.Puppet` returns one automatically under `__DIO`. `stick()` for hand-animated pieces.
- Camera: open on the table wide and DIVE into the model; end by flying back OUT to the table with a payoff object
  (penny). These two moments sell the miniature most. `hand.js` (giant maker's hand) exists but is OFF (`?hand=1`) -
  the user preferred the short without it.
- **Interiors = DOLLHOUSE** (`dollhouse(room, {y0, ax, az, open, keep, hide})` in `tabletop.js`): front wall (behind the
  camera) removed, ONE slanted clip plane cuts walls/ceiling/dial backs (full height at the back-left, knee-high at the
  front-right), cut faces = cream foam board (BackSide twin), room on a painted base board + green cutting mat, giant 1:20
  workshop around it (mug, desk lamp, pencil, ruler, glue, books, spool, brush jar, shelves, BRIGHT WINDOW behind the model).
  Put 2-3 camera keys OUTSIDE the open front (high wide, ~22 m back, fov 40-42) - inside close-ups alone never show the cut.
  Interior tilt-shift: band 7.5 % of the focus distance, bokeh 4.8.
- Pieces (`stick3d.js`): posable legs (hip + knee), `sit`/`swing` hide the base and sit on the hips (object origin = seat
  top); emotions map to mouth + brows + eyes (`open wide half happy`) + extras (sweat drop, blush); every new action gives a
  squash pop; `shock` jumps; gestures `scratch count beat clap tada hips holdup wave` besides the old ones.
- **Transitions (v4, stories/bigben.js `ENTERS/EXITS/POPS`)**: ENTER a building = its dial/door swings open like a watch
  lid on a hinge (spring overshoot, warm glow + turning gear silhouettes + point light behind, warm flash at the swap;
  start the opening only when the camera is close enough to see it). EXIT = focus pull (tilt-shift band collapses, bokeh
  +11, then the outside comes back into focus) instead of a white flash. POP-UP = scenery springs up from the board
  (scale.y 0 -> 1 with overshoot, staggered by distance) when the camera lands: intro builds London around the tower,
  playground pops up. Sounds for all of them in `audio/sfx_gen.py` (DIORAMA kit: `tok` (piece lands on wood, on every
  hop), `boing` (shock jump), `popup`, `latch`, `hinge`, `swell` (focus pull), `coin_wobble`).
- **Grade (v4, `dioramaLook` inside)**: day interior = cool sky-blue env from the workshop window + warm key, sat 1.16,
  contrast 1.16, coolLo .24, bloom .3, sun 7.5 (the open dollhouse lets the sun in - full sun blows out the floor), cool
  window DirectionalLight from behind (room-local coords! lights that are children of the room must NOT add IY).
- **v5 (2026-12-12)**: intro/outro frame the WHOLE board (log-distance dive, `logMix`); ENTER = the whole clock-stage front
  is one watch lid (`DOOR` in bigben.js), the tower is hollowed by a clip box (`clipIntersection`) and the real room stands
  inside - continuous fly-in, dollhouse cut slides down after entering (`cutK`); ONE shared grade for all diorama shots
  (`dioramaLook` GR, only exposure per beat); pieces have emotion body language + anticipation + loudness lip sync (`EMO`).
- **v6 (2026-12-12)**: `PRE` pre-roll (story API shifted, voice starts at 2 s), calmer camera (no outExpo burst), gilded
  `ornateFrame` + mahogany table (`buildTabletop({frame})`), board life (boats/cars/walkers/birds), real CC0 coin sample
  via Openverse, word-by-word captions (`shorts/bigben/captions.py`, burn with ffmpeg `ass=`). Captions are ON now (user).
- **v8 (2026-12-12)**: voice from frame 3 (`PRE = 3`, intro dive runs UNDER the first line - never a silent pre-roll);
  blur only to highlight (`EMPH` windows, gentle depth falloff otherwise, no focus-pull exits); EXIT = reverse of ENTER
  (walls rise, camera backs out through the open lid, lid closes, `CLOSE`); holds orbit .2°/f + 12 % push-in; stick pieces
  have an always-on LIFE layer (arm drift, gestures, weight shift, base turn, fidget hops); render 1080x1920 -> 720p.
- Still open: night interior (1260-1366) has no outside view; kids on the swing sit in the blur (focus = swing-set centre).
- v3 light (default, `?v3=0` = old v2): ACES tone map, dark AO tint, camera-relative key + rim indoors, ink hull on figures.

## Modules (`templates/v2/`, plain three.js r170 ES modules - same code in harness and Remotion)
| file | what | key API |
|---|---|---|
| `look.js` | sky dome (gradient + sun + fbm clouds), sun with SOFT VSM shadows fitted to the camera focus, IBL env map baked from our own sky, exp fog (aerial perspective), presets `day golden snow overcast night interior` | `new Look(renderer,'day').attach(scene)`, `look.apply({sunEl:8})`, `look.update(cam, focus, radius, t)`, `look.addLamp(parent,pos)`, `mat(color,{rough,metal})`, `shadows(obj)` |
| `post.js` | N8AO ambient occlusion → DOF → camera motion blur (depth reprojection) → god rays + bloom → AgX → split-tone grade → vignette. **No world ink.** | `makePost(renderer,scene,cam,look,w,h)`, `post.update({focus,range,bokeh,prevVP,mb})` |
| `camera.js` | continuous camera language: `hold` (always creeps), `move` (outExpo burst), `flyThrough(Path)` (FPV, banks into turns), `drone`, `follow` (analytic lag), `orbit`, `whipPan`, `crane`, `dollyZoom`, `sequence` (blended hand-overs, no dead stops), `withShake`, `auditRig` | `sequence([{f:0,rig},{f:90,rig,blend:20}])`, `applyCam`, `vpAt` |
| `terrain.js` | FBM hills, flattened stages (`flat`), carved roads/rails/dirt tracks (`paths`, optional fences), biomes `meadow farmland snow desert`, per-pixel field/snow/rock texturing, dense wind-swayed grass (sector areas in front of the lens), soft trees (pine/broadleaf/snowpine/poplar, `points` for hand placement), far ridges | `makeTerrain` → `{group, heightAt, normalAt, pathAt, inFlat}`, `scatterGrass(ter,{area:{x,z,r,angle,spread}}).update(t)`, `scatterTrees`, `makeRidges({look}).update(cam)`, `scatterRocks` |
| `props.js` | bevelled, detailed assets (instanced masonry, planks, rivets): `stoneWall tower gate house cabin tunnelPortal track locomotive railCar cart kitchen lantern barrel crate fence bench`; helpers `rbox M rng shadowAll` | `locomotive().userData.animate(t,speed)` (+`headlampPos`, `smokeOrigin`), `tunnelPortal().userData.lampPositions` (local: add the object's transform), `house/cabin({lit}).userData.setLit(k)`, `track().userData.railTop` ; **`campanile({tilt via userData.set({tilt, built, curve, sink}), doorA})`** (Pisa-style round tower: blind arcade, loggias with arch panels, belfry with bells, storey-by-storey build + banana curve + auto-sink so a tilted base never floats), **`scaffold({R, y0, y1, skip})`** (poles, ledgers, plank decks, braces, ladders) |
| `clock.js` | Gothic clock tower + clockwork interior: `clockTower({W,dialY,R})` (shaft with tracery skin `gothicPanelTexture`, clock stage, belfry, spire, 4 lit dials), `dialFace`, `clockMovement()` (flatbed, brass gears, escapement), `pendulum({L,maxCoins})` (tray, coins, centre-of-mass marker, ghost ring), `clockRoom({S,H,dialY})` (walls with dial holes, glowing dial backs, beams + motes, stair hole, workbench + tin, chalkboard `board.set(text,color,sub)`, lamps, regulator clock) | `T.userData.setTime(h) / setLit(k) / dials[i].userData.minute`, `pend.userData.setAngle/setCoins/setMarker/setGhost`, `room.userData.updateBeams(sunDir,k,t)` |
| `city.js` | town / riverside kit: `lampStandard`, `bridge({z0,z1,deckY,waterY,spans})` (elliptic ribs, piers, balustrade, lamps), `parliament({x0,L,D,H})` (+ waving `userData.flag`), `bus().userData.animate`, `swingSet({h,seats})` (`setAngle`, `seatWorld`), `embankment` | |
| `fx.js` | `snowfall(n,{box,size})` (flakes near the lens shrink away), `fireworks(bursts)`, `flock(n)` (birds with head/beak/tail, land on target points, `face` = perch yaw), `flash()` (white plane for glass fly-throughs), `water`, `label(text)` (sprite, always on top; place it camera-relative from the rig: `cp + fw*d + up*h`) | `.userData.update(...)` each frame |
| `rig2d.js` | (legacy, only if a 2D look is asked for) 2D puppet characters on lit camera-facing cards with silhouette shadows: 2-bone IK, curved tapered limbs, analytic springs (anticipation, overshoot, hat/hair lag), walk/run with planted feet, 13 actions (`idle walk run talk point shrug cheer facepalm shock sit hold push climb`), 8 emotions, blinks, eye darts, talk flaps; outfits overalls/plaid/armour/tunic/suit/tshirt, hats, hair, beard | `new Puppet(spec)`; per frame FIRST `p.update(cam, look.sunDir())` THEN `p.pose(t,{action,emotion,actionStart,prev,talk,lookAt,speed,dist,heading,turn})`; `p.anchor('handA')` for props |
| **`cast3d.js` + `char3d.js` + `facet3d.js`** (DEFAULT cast; since 2026-12-12 in the **FACET** style: grown-up low-poly figures, ~5.7 heads, hard facets with per-facet tone jitter, layered clothes - open jacket + hood + accent drawstrings, rolled cuffs, chunky sneakers - small readable face with exaggerated expressions, body build + height varied by seed; `style:"classic"` in a Puppet spec = old chibi; new outfit kind `jacket` with `outfit.shirt`, `accent`; look-dev page `t_cast.html` frames 0-7) | REAL 3D low-poly figures from the studio branch (faceted, joint rig, geometric eyes/brows/10 mouth shapes, blush, walk/run, hop/shake/laugh, contact blob) behind the SAME API as rig2d `Puppet`; hats `none cap beanie hardhat helm top bowler slouch akubra bonnet` | `import { Puppet } from "../cast3d.js"` - same `new Puppet(spec)`, `update(cam)`, `pose(t,{action,emotion,actionStart,prev,talk,lookAt,speed,dist,heading})`, `anchor('handA')`; no `heading` = turns 3/4 to the camera. Raw API: `makeChar3D(THREE).person({...})` + `act(c,t,{pose,expr,...})` |
| `tabletop.js` / `stick3d.js` / `hand.js` | DIORAMA kit, dollhouse interiors, stick game pieces, optional giant hand - see "CURRENT DIRECTION" above | `buildTabletop`, `dollhouse`, `dioramaLook`, `tiltShift`, `pennyDrop`, `StickPuppet`, `giantHand().userData.pose(k)/pinch()` |
| `engine.js` | renderer + scene + look + post + story → `renderFrame(f)`; `localClippingEnabled` on (cut-aways); optional story hooks `timeAt(f)` (sky/cloud time, e.g. time-lapse) and `afterLook(f, cam)` (override light after look.update, e.g. sweeping sun) | `createEngine(canvas, story, {w,h})` |
| `remotion/V2Short.tsx` | Remotion composition: plain canvas, `delayRender` per frame | see file header |

All animation is a pure function of the frame (Remotion renders out of order). Seed every random.

## Pipeline
1. **Topic + facts** (`SCRIPT.md`, sources on top) - one surprising true story with a physical cause → effect.
   **Title first, How/Why format** (`shorts/TITLES.md`: formula, rules, idea backlog): e.g. "Why Big Ben Runs On
   Pennies". Line 1 of the script states the odd fact from the title; the payoff answers the title's question.
2. **Script** ~3.7 words/s, 55-70 s: hook paradox → setting → 3-6 escalation beats → "You see," mechanism with an
   everyday analogy → ironic payoff (see `references/STYLE_BIBLE.md`).
3. **Voice** `voice.wav` + word timings `words.json` (hand-fixed) + per-frame loudness for mouth flaps
   (`python3 scripts/voice_env.py voice.wav talk.json`).
4. **Shot plan = camera plan.** Write `src/stories/<name>.js` (copy `templates/v2/stories/demo.js`):
   - one continuous `sequence()` for the whole short - **no hard cuts**. Place changes are camera flights:
     fly through a gate/tunnel/window, follow the moving object (train, cart, arrow) to the next subject,
     rise-and-drop over a wall, whip pan (8-14 f) with motion blur.
   - Speed budget (reference): hold <1.5 px/f only ~20 % of frames, slow creep ~20 %, fast (>12 px/f) ~30-40 %,
     push-in on ~40 % of frames, 2-4 camera moves per 10 s, ~60 % of moves peak in their first third (`outExpo`).
   - Check with `auditRig(rig, 0, frames, camera)` before rendering anything.
   - Every visual reaction lands 0-3 frames before its word.
5. **World**: `makeTerrain` + `props.js` builders + `scatterGrass/Trees` where the camera actually looks.
   Low camera heights (0.4-1.6 m) through grass for character shots; 15-40 m drone passes for establishing.
   One light preset per beat via `lookAt(f)` (day → golden → night for the explanation, like the refs).
6. **Characters**: one `Puppet` per role; drive `pose(t,{action,emotion,talk,lookAt,actionStart})` from the word
   timeline. Gestures land on the punch word with anticipation 3-5 f before.
7. **Look check + self-correction loop** (mandatory, max 4 rounds per shot):
   1. Targets: `references/targets.json` (stored medians, always available) and/or frames/mp4s in `refs/` (git-ignored).
   2. Render 1 still per shot (`harness/run_seq.sh` on the story page, or `npx remotion still`).
   3. `python3 scripts/lookcheck.py --targets references/targets.json --biome snow|green|all --ours out/<name>/stills/*.png` (or `--ref refs/*`) → numbers + concrete knobs.
   4. `python3 scripts/sbs_sheet.py out.jpg --ours ... --ref ...` and LOOK at it (Read tool / eyes skill).
   5. Apply the knobs (`look.apply`, preset values, AO, grade, prop density), re-render, repeat until lookcheck
      passes AND the side-by-side looks right. Report the final table (ref / ours / status) to the user.
   6. Motion: render the whole short at 0.5 scale, `python3 scripts/motion_profile.py ours.mp4` vs the refs;
      fix the camera plan if hold % > 30 or fast % < 20.
8. **Sound** (unchanged from v1, `templates/audio/`): event table → synthesized SFX + original score, ducked.
9. **Final render** 2K, encode with a light unsharp (`-vf unsharp=13:13:0.8:5:5:0` at 1440 w, `5:5:0.8` at 540 w:
   lookcheck `detail` 5.5 → 7.0). At 2K the darks come out deeper than in 540 previews (Y_p10 .13 → .06): run lookcheck on
   frames of the ENCODED 2K file and lift with `curves=all='0/0.085 0.15/0.235 0.5/0.535 1/1',eq=saturation=1.17` if needed. Interior-heavy shorts (orange highlights, dull p90): `curves=all='0/0.03 0.15/0.165 0.5/0.54 0.8/0.9 1/1':r='0/0 1/0.98':b='0/0.015 1/1',eq=saturation=0.96` (p90 .64 -> .70); do NOT pull red down further / lift blue lows more - it turns whites teal. Mux `-map 0:v:0 -map 1:a:0`, `short_qa.py` frame QA, deep visual audit, deliver.

## Harness tools
- **Schatten-Lesbarkeit:** Sonne so drehen, dass der Hauptschatten diagonal zur Kamera fällt; prüfen mit `probe_top.cjs <frame> out.png` (Draufsicht). Figurennahe Szenen auf Eigenschatten prüfen.
 (engine_v2)
- GPU by default: `shot.cjs`/`seq.cjs` launch Chromium with `--use-angle=d3d11 --enable-gpu --ignore-gpu-blocklist`
  (~0.15 s/frame at 540x960 on an RTX 3060); `GL=sw` falls back to SwiftShader.
- `t_story.html?story=<name>` loads `v2/stories/<name>.js` (generic page, no per-story html needed).
- `node stills.cjs <page> <outdir> 10,60,... [w h] [query]` → `s_00010.png …` (only those frames; fast look loop).
- `python sheet.py <dir> out.jpg cols width` labelled contact sheet; `scripts/review_sheets.py <frames> <prefix> 30 24`
  = 1 frame/s sheets for the evaluator agent.

## Camera + light continuity (learned on Pisa, 2026-12-11) - motion_profile "cuts" 39 → 8
- Keyed camera tracks: slerp the look DIRECTION (lerping the look point swings through 180° in 1-2 frames).
- Never use raw `outExpo` for a burst: it covers ~20 % of the distance in frame 1 = a visible jump. Use a burst
  ease with a 3-frame ramp, then exponential settle (`burst` in stories/pisa.js).
- Add a continuous drone drift (slow orbit ±5° + 0.1 m bob as a pure function of f) on top of all keys: no dead
  holds, no seams.
- Light presets must CROSS-FADE (~12 frames, interpolate every numeric/colour field of the two presets); lamps,
  fill lights and props tied to a beat fade with the same weight. A one-frame preset or lamp switch reads as a cut.
- Leaving a hole/pit: rise first (camera up and out, looking down), then fly away - a burst from inside skims
  through the turf lip.
- Keep motion blur ≤ .25 and DOF only on held close-ups: the evaluator scored whole-frame blur as "unreadable".
- Cut-away pits: clip terrain + grass with 4 planes (`clipIntersection`), one-sided wall planes with a strata canvas
  texture, a warm PointLight fill inside (the pit is in its own shadow), camera ABOVE ground at the front-right corner.
- `relAz: undefined` in a light override = world-fixed sun (the shadows do not swing with the camera).

## Look recipe (why v2 looks expensive - keep these when tuning)
- **Light = sun + sky.** Warm sun (#fff1dc day, #ffbe7a golden), camera-relative `relAz` ~35° (front-3/4 key)
  for character shots, backlight (`relAz` 140-160) for golden drama; IBL from our own sky makes shade blue.
- **Soft shadows** (VSM radius 7-14) + **AO** (N8AO radius ~2 m outdoors, ~0.9 m interiors) ground everything.
- **No world ink lines.** Edges come from bevels (RoundedBox / extrude bevel), AO and shadow, not from outlines.
  Only the 2D characters carry their own thin ink.
- **Aerial perspective**: fog colour = horizon colour, density .004-.008; far ridges fade into the sky.
- **Moderate saturation** (refs .36): richness comes from light, texture and detail, not from paint.
- **Detail density**: grass blades in every low shot, planks/stones/rivets on every asset, props in foreground.
- **Bloom** only on HDR sources (sun disc, lamps, windows at night), god rays at golden/snow.
- **Motion blur** on fast moves at strength .15-.25 (Pisa evaluators: .5 smeared whole frames into "unreadable").
- **DOF** only on close-ups/medium shots (focus on the eyes); establishing shots and flights stay sharp.

## Reference numbers (measured 2026-12-11)
- Colour (top 60 % of frame): YAVG 116-122/255, YLOW 57, YHIGH 181-187, SATAVG 17-22 (ffmpeg signalstats).
- lookcheck medians: Y .48, p10 .18, p90 .75, sat .36, shadow_cool +.056, hi_warm +.083, detail 7.9, sky .48.
- Motion: hold 15-24 %, creep 17-20 %, fast 29-41 %, median 5.5-7.8 px/f (1080 w), max 91-113,
  moves 1.7-3.6 per 10 s, zoom-in frames 27-53 %, hard cuts 0.

## Gotchas
- GPU-less renders need ANGLE/SwiftShader (`--gl=angle`); expect seconds per frame there. On a GPU box it is fast.
- Remotion renders frames out of order: no state carried between frames. Springs/lag = analytic functions of t.
- Motion blur needs the PREVIOUS camera: `vpAt(rig, f-1, camera)` - never cache the last rendered frame.
- VSM shadow light-bleed on thin overhangs: raise `normalBias` or lower `shadowSoft` for that shot.
- The env map re-bakes only when the preset changes (look.apply) - cheap, but not per frame.
- Grass counts explode render time: scatter only inside the camera's view corridor (area param).
- v1 disk rules still apply: render with TEMP/TMP on a big drive; delete `remotion-webpack-bundle-*` when done.
- v1 readability traps still apply (two-rope swings, period-correct flags, no cut-off foreground blobs,
  rails crossing legs not torsos).

## Lessons from the v2 demo (self-correction loop, 2026-12-11)
- Round 1 → 3 on the snow demo: lookcheck FIX count 7 → 4 (snow preset: envI .9, sunI 5, exposure 1.12,
  sat 1.32, contrast 1.13, warmHi .3, coolLo .11). Over-correcting in one round (envI 1.15 → .8) made it too
  dark: change 2-3 knobs per round, by half the suggested step if the last round overshot.
- `detail` and `sky_blue` FIXes are SCENE problems (bare snow plane, camera tilted down), not light problems:
  add props/rocks/footprints/grass and tilt wides up - do not try to fix them with the grade.
- motion_profile flagged a "cut" that was the shadow frustum switching shots: glide shadowFocus/radius.
- It also flagged a camera diving through the rails: never `blend` two moving rigs across a distance; start the
  next move from the previous rig's state at the hand-over frame (`move(prevRig(f0), target, f0, dur, e, arc)`)
  with `blend: 0`, and use `arc` to swoop OVER the scene.
- Optical flow under-reads on featureless snow/sky (hold % too high): check fast moves by eye as well.
- Bug fixed: re-baking the env map whenever the camera yaw changed cost ~50 s/frame. Only re-bake on preset change.
