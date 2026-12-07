# Style Bible v2 - cartoon-3D vertical shorts (flat 2D bean-head cards in a painted 3D world)
Basis: 7 measured reference shorts (v01-v07; **v05 = comparison baseline**), plus the 20-short study of v1 (STYLE_BIBLE.md).
Sources: animation/analysis/{audio,script,shots_v01..v07,motion,color,world,characters,effects}.md. Rules only, no story/character content.
Units: px @1080x1920 unless stated; f = frames @30 fps; "n=7" means seven shorts, so numbers are guides (+-10 %), not law.
Conflicts between reports: both values are given, then **Rec:** = what we use and why. Code lives in animation/skill/templates/kit/.

## 1. Format & Audio
- 1080x1920, 30 fps, 39-67 s (target 55-65 s). Voice starts at 0.1 s (3 f); video ends 0.15-0.3 s after the last word, hard stop. No intro card, logo, outro, CTA, fade from/to black.
- Voice: one narrator, F0 ~200 Hz (p10 130, p90 300), warm (only 3-6 % energy >4 kHz, no presence boost). Pace 3.65 w/s (3.3-3.8); words = seconds x 3.65 (55 s = 200 w, 65 s = 235 w).
- Pauses: 7-15 word gaps >0.25 s per video (one per 4-6 s), typical 0.3 s at sentence ends, max 0.62 s, sum <= 5 s. Rhythm comes from cuts, not silence. Never digital silence/dropouts.
- Loudness: reference -17.1 LUFS (-17.0..-18.7), TP -2.2 dBTP (-1.3..-3.1), LRA 1.8-3.3. v1 bible said -14 LUFS; our old mix.py used -15. **Rec: -16.5 LUFS, TP -2.0, LRA 2-3** (platform normalises anyway; quieter = less pumping).
- Music: beatless ambient bed, no drums/bassline/march, one key per video (pad/drone octaves 60-300 Hz, 2-4 chord tones, soft pluck/mallet notes 0.8-2.4 kHz every 0.5-2 s off-grid, 4-8 kHz shimmer; chord change every 8-16 s). Level **<= -14 LU under voice** (range -13 hook/payoff .. -16 calm); constant +-2 dB, no crescendo. Not locked to cuts.
- Ducking: none audible in reference. **Rec: -1.5 dB, release 0.25 s**, dips only on <= 2 payoff words (old: -3 dB / 0.45 s pumped).
- SFX: only 1-3 clearly broadband whoosh/impact events (0.2-0.5 s, peak -3 dB under voice peak) per video were separable; SFX under the voice is not separable, so the count is a lower bound. **Rec: <= 1 per 10-20 s (3-6 per 60 s)**, placed in word gaps >= 0.25 s at 0 dB, on-voice ones at -6 dB. Transition SFX starts 6-8 f BEFORE the dissolve (2 cases, uncertain). No ambience beds louder than -30 LUFS; no foley carpet (old bridge short had 100+ cues).
- Captions: optional, off unless requested (see section 9).

## 2. Script formula
Structure (62 s example = 225 w; % of runtime, words, sentences):
| Beat | Time | % runtime | Words | Rule |
|---|---|---|---|---|
| Hook | 0-4 s (<= 5 s) | 0-7 | 10-16 (range 7-19, median 14) | sentence 1, fact tone, concrete verb + object + contrast/number; no "Imagine/Today", no name/year opener; never states the mechanism |
| Reaction | 4-7 s | 7-11 | 5-8 | mock/laugh/doubt line; mandatory for "he does absurd thing" hooks |
| Setting | 7-17 s | 11-27 | 25-40 | 1 place, 1 rival, 1 number, 1 stake; early "You see," allowed as setting marker (5-11 %) |
| Escalation | 17-42 s | 27-68 | 90-140 | 3-5 steps, each = new picture + escalation word (but/then/so/meanwhile); 2-3 doubter dialogue lines (<= 12 w); 1-2 jokes; one fake-win step |
| Mystery | ~65-72 % | 1 sentence | 8-15 | a statement ("something odd happens", effect before cause), questions only 0-3 per video |
| Pivot | 67-78 % (range 60-82, median 71) | - | 7-14 | "You see, <core fact>." name the principle in <= 5 words. Reveal never before 60 % |
| Analogy (optional) | +10-15 % | 8-10 | 20-30 | everyday object, 1 question + 3 short sentences, reuse the hook object (callback); only 1 of 7 had it |
| Payoff | last 8-10 s | 87-100 | 14-25 (1-2 sentences) | visual, concrete, ironic or callback; ends on a noun; no moral/question/CTA/"and that's why" |
- Alternative "picture instead of explanation" (2 of 7): skip pivot+analogy, reveal in 2 long sentences (26-38 w) in the last quarter; only if the picture explains itself.
- Sentences: 10-27 per video, mean 11-15 w (median 11), >= 20 % short (<= 6 w) as punchlines, none > 26 w except the reveal (max 2 sentences up to 40 w). Modes: 3rd person "he" present (4/7), 2nd person (3/7). Figures nameless ("he", "the captain", "your boss").
- Title names the object/topic gap ("The X That ...", "Why X ..."), 4-8 w; hook names the action gap; neither resolves.
- Checklist before TTS: (1) hook <= 16 w, <= 5 s, word 1 at 0.00; (2) words = s x 3.6 +-5 %; (3) pauses <= 0.6 s, sum <= 5 s; (4) >= 20 % short sentences; (5) 2-3 dialogue lines; (6) 1-2 jokes, one in 2nd half; (7) mystery ~65-72 %, pivot 67-78 %; (8) mechanism in <= 3 sentences / <= 40 w; (9) payoff 14-25 w with callback; (10) every sentence has >= 1 picture change and a visible verb; (11) numbers spelled out for TTS.

## 3. Shot plan
- Count: 13-26 shots/min-ish; measured 26 (64.8 s), 20 (60.2), 23 (66.5), 14 (64.9), 18 (64.4), 13 (45.0), 14 beats (39.1). **Rec for 60-65 s: 16-20 shots, median 2.9-3.2 s (range of medians 1.8-4.2), mean 3.0-3.6 s**, 3-4 long shots (6-8.5 s: hook, explanation interior, finale), 3 reaction shots 0.4-1.0 s, max 8.5-12 s, never > 4 s without a camera beat.
- Share of runtime (v05): hook 8 %, conflict 20 %, escalation 38 %, explanation 20 %, payoff 13 %; explanation starts at 2/3 of the video.
- Location/mood change every ~9 s (6-9 per 60 s; v02: 9 real changes + 10 same-set cuts in 19 joins; v03: 12 distinct places in 23 shots). Each change shifts mood: delta luma >= 20 or saturation >= 25 (0-255 scale). Per video: >= 1 interior, >= 1 macro (top-down / insert), darkest shot luma <= 55, brightest >= 190 (0-255).
- Joins (n=7, ~140 joins): crossfade 70-85 %, hard cut <= 15 % (v05 12 %, v06 0, v04 2/13, v03 ~4/23, v01 4/25), plus 0-2 special joins per video.
| Join type | Frames | Use |
|---|---|---|
| Crossfade (place/mood/time change) | **6 default (4-11), 8 if camera keeps moving or mood jump** | smootherstep alpha; both cameras keep moving; centred on the sentence start +-2 f |
| Hard cut | 0 | max 2 per video: cut-on-action (throw/hit) or face-fills-frame -> match shape; salvo of 4-6 cuts only in finale |
| Occluder wipe | 4 | foreground head/object sweeps across as natural mask, 1x per video |
| Match dissolve | 6-8 | same shape across places (porthole over distant ships; top-down bowl -> sea) |
| Zoom-through | 8 + move | push until frame = flat colour (luma 211 -> 90 in 8 f), then alpha ramp |
| Vertical whip | 7-18 total | cut hidden in peak-blur frame, see section 4 |
| Flash/black | - | no flash after hook, no fade to black; end on a frozen frame at the effect peak |
- **Crossfade length conflict:** motion/v01/v04/v06 measure median 5-6 f (v06 3-6, v01 4-6, v04 6-8, v02 5-11 median 7); v05 + effects.md measure 8 f core (ramp 10-14, never > 14), kit fx2.ts FX_TIMING.dissolve = 8, camera.ts says 6. **Rec: 6 f default, 8 f for place+mood jumps or while the camera is moving, never > 11; set FX_TIMING.dissolve to 6.** Reason: 5 of 7 shorts sit at 5-7 f and 6 f is within the 8 f videos' own 6-10 f spread; difference is 0.07 s.
- Alpha curve: linear (effects, v01 measurement) vs smoothstep (v05, motion). **Rec: smootherstep** (invisible at 6 f, avoids pop at both ends).
- Word sync: image leads its sentence by 0-8 f (usually 0-0.25 s before the word); 22 of 29 sentences (75 %) shown literally with word-to-picture lag <= 5 f; the rest = context picture. Fade centre within +-2 f of sentence start (v02: mean 0.06 s, 17/19 within 0.1 s); fade starts 5-10 f before the sentence change. Hard cuts land 5-8 f before the next word. Effects start 0-3 f before the trigger word. Cuts in pauses only 2 of 19.

## 4. Camera (kit/camera.ts)
| Stat | Value |
|---|---|
| Frames holding still (< 0.3 px/f @720p) | 2-3 % (v06 1 %, v01 4 %) |
| Slow drift (0.3-2 px/f) | ~22 % |
| Visible move (>= 2 px/f) | ~75 % |
| Bursts per 10 s | ~8 (range 2.5 v06 .. 10 v03), median burst peak 21 px/f (p25 12, p75 35, p90 57) |
| Path per move | ~600-700 px; duration ~ path / peak x 0.9; fast = shorter, not longer |
| Attack/release | median 19/20 f (fast moves 14/15; slow 31/31) |
| Move shapes | 41 % ease-out, 39 % ease-in, 21 % symmetric (ratio 0.67-1.5) |
- **Ease conflict:** old skill = quartic ease-out (peak in frame 1-3), v1 bible "ease-out bursts decaying over 8-10 f", v05 notes "reveal pans up to 26 px/f in 6-10 f", new 7-video fit = peak mid-move (median attack 19 f), only 32 % of path in first third. **Rec: smootherstep default (T 18-40 f, <= 25 px/f), ~40 % easeOutSoft "nudges", ~40 % easeInSoft into cuts/whips, easeOutExpo only for snaps (use T 30 not 14).** Reason: mixed distribution measured; no single ease is "the style".
- Holds never static: pushIn r 0.002-0.006 (median 0.003 = +9 % in 30 f), punch words 0.006-0.012 from word onset -3 f; 85 % push-in / 15 % pull-out; no hand-held float (median jitter 0.06-0.09 px).
- Beat structure inside a shot (v05): hold 0.5-1.5 s -> move 0.5-1.5 s -> hold; follow-object tilt/pan 30 f replaces cuts; max hold without beat 3.8 s.
- Whips: ~1.2 per min with real blur (old 0.45), 7/8 vertical tilts, 7-18 f, peak 55-134 px/f, blur 30-60 px along motion; v05 uses none -> 0-2 per video. `whip()`.
- Fly-through / crane zoom (|zoom| >= 80 %): 2-3 per video, 40-70 f, 2-6 %/f; macro zoom-through ~1.4 %/f (1x->3x in 76 f).
- Kicks (impact): sign flips every frame, A 5-15 px (never > 15), decay x0.7/f, 4-7 f, roll 0.35 deg, zoom pulse 0.6 %, push-in paused during kick; single 1-f kick allowed. Vehicle rumble: groups of 5-8 f with pauses, horizontal +-10-28 px. `flipKick`, `kicksAt`, `rumble`.
- Roll **conflict:** moves with roll 0.4-2.4 per 10 s, median 2-4 deg (max 10-40 only for one fall/spin) vs hand-read static dutch 3-8 deg in ~40 % of shots (static tilt is not measurable from frame deltas) vs 10-25 deg in storms. **Rec: static dutch 3-8 deg in ~40 % of shots, roll moves 2-4 deg, 10-25 deg only for storm/ship tilt, never in dialogue close-ups, never permanent.**
- Heights: low camera for groups/opponents (ground/rail level), 45 deg high angle for night overview, 90 deg top-down for macro, eye level only interiors/wides. Pitch -8..-12 deg on wides (horizon 25-33 %).
- Lightning (storm only): 2 f on / 1 f off / 2 f on, +30-40 luma (0-255), blue-white, ~1 per 3 s, on sentence accents.

## 5. Light moods (kit/looks.ts MOODS, GRADES_V2, DOF_V2)
Shadows are coloured, never grey/brown; black point never 0; night has no white (p98 0.70). Values: median Y', black/white point, light hi / shadow lo.
| Mood | Y' / sat | Black pt / white pt | Hi (light) / Lo (shadow) | Sky top / horizon | Vignette, bloom int, DOF (wide/ms/cu) | Story use |
|---|---|---|---|---|---|---|
| day | .46 / .51 | #2c1827 / #e9eaea | #d7d8da / #382232 violet | #3d78cf / #cfe3f5 | .84, 0, 0/4/12 | hook + setting, bright escalation |
| overcast | .41 / .37 | #312025 / #d9dae3 | #c3c7d5 / #3a2b30 | #7a8bb7 / #afbfe3 | .73, 0, 0/4/10 | grim/stakes escalation |
| canyon | .48 / .52 | #3d131a / #f5e7db | #e5c6ad / #471c21 bordeaux | #4f8ad1 / #d5e8f9 | .75, 0, 0/3/10 | desert/rock set, strongest sat (C* p90 72) |
| golden | .59 / .43 | #3c1e24 / #fdf6dc | #fae9ce / #49272b wine | #8a82b4 / #f3e4d1 | .82, .45, 3/8/13 | late escalation, payoff, time passing; sun disc #fffce6, r 6-9 % width |
| stormNight | .31 / .70 | #16185a / #9fa4dd | #7787d8 / #19206f (monochrome) | #0d3397 / #3f5db3 | .73, .55, 4/10/13 | danger peak, explanation night; C* p50 66 |
| bulb | .26 / .47 | #25131a / #e7d8c6 | #cdb8a2 warm / #2d1a21, fill #2833a0 | none | .51, .60, 6/11/14 | interior explanation; bulb core #fff2c8, halo ~90 px |
| neon | .18 / .57 | #13112c / #d3c6c1 | #ac959b / #161635 indigo | #10234e / #4e4772 | .38, .80, 6/11/14 | night street; signs #e0409a #30d0e8 #ffb030, wet floor reflect .6 |
| underwater | .34 / .57 | #0f152b / #9ab4c7 | #7a9eaf teal / #121a32 | - | .42, .30, 8/12/14 | dream/infographic; caustics white 40 %, beam #97aec5 |
| office | .62 / .38 | #211e30 / #e6ded4 | #d8d4c1 / #353c60 cobalt fill | - | .91, 0, 0/4/10 | flat fluorescent interior; ceiling near-white |
- Story arc: day (hook/setting) -> overcast/day (escalation) -> **explanation switches place AND mood** (night-blue / bulb / underwater) -> golden or return-to-day payoff. v05 path: day (luma 110-130, sat 140-157) -> storm (sat 190-210, luma 50-105) -> warm interior (luma 119) -> macro (luma 199) -> storm finale.
- Bloom only where light is a source: neon +.20 excess, moon/lamp +.16, bulb +.13, sun +.10; day/overcast/canyon 0 (never glow on white cards).
- Haze: far band darkest = 0.33-0.40 of horizon luma (old 0.15); golden needs near/far gradient (median 0.83 far -> 0.39 near), day does not. Upper third 15-25 % less saturated.
- DOF: day sharp (~15-20 % of frames soft edge), night/neon/bulb/underwater soft background in 60-90 % of frames even at medium size, bokeh light discs.

## 6. World & ink (kit: ink/paint live in the project's ink.ts / paint.ts; values below)
- **Ink width by distance** (@1080, v1 said constant ~3 px): near/mid (~6 m) **3.6 px** (3.0-3.9); far (~90 m: towers, shelves) **1.7 px** (1.6-1.9); close-up hero props < 2 m **x2.5 = 7-9 px** (cupboard CU 9). Edge 10-90 % = 2-3 px, fully opaque; crease lines x0.8; opacity 1.0 < 40 m, 0.55 from 90 m (core luma 45-55 % of surface far, 17-30 % near).
- **Ink colour is tinted**, never #000: day `#1a0a02`-`#320400` (warm brown), mid-day dark `#000200`, night/blue `#060a2e`/`#00042c`, violet night `#221439`; formula per pixel mix(#0a0504, albedo x 0.18, 0.5).
- **Lines on:** silhouettes against sky/background, object edges, wood seams, mortar, window mullions, rivets/knobs. **No lines:** sky, clouds, water surface (foam only), horizon, floor rings/carpet patterns, room corners wall/ceiling, rock edge against sky, gravel/grass, large glows (NOINK layer).
- Wood seams 4.5 px gap (FWHM), colour #320400, depth -80 % luma, one plank edge +6 L* (wear only on rails, planks, brass).
- **Textures:** flat painted colour fields + **1 hotspot per shot** of high detail (gravel, bark, scales: HF std 18-22 at 480p); everything else <= 8 (wall 4, sky 0.6). Near textures sharper than far. No film grain. Gravel: single stones 6-12 px, dL 10-20, 400/m2; bark: vertical comb strokes.
- Specular is **painted**, not Phong: flat ellipse dL +20 covering 18 % (stools, metal), brass dot + stripe, glass diagonal double stripes 4-6 % area; none on wood/stone. Fabric: 1-2 soft strokes, no fold lines.
- Props 1.5-2.5x oversize (lens, bowl, newspaper), stools 1.3x, knobs/handles 2-3x, desks ~0.7x height; readable signs (section 8).
- **Water:** day = pale #cef5fe/#8ad8fc/#4bb5f8, foam bands 45 % area, aspect ~4, width 40-120 px, no line; calm: no reflections, wave strokes dL +8; storm = #2951d8/#1c3ac5, crest #3b74ed (+10 L), rain strokes 1.5x30 px at 30 deg alpha .5, white spray, no ink. Horizon = hard colour edge, no line.
- **Sky:** day #3d78cf -> #cfe3f5; sunset 8 stops `#e7747d #f98683 #ff9989 #ffad90 #ffc28e #ffd396 #ffda98` + sun disc + 12 conic rays (alpha .05-.10); night flat #1f56c2 + moon halo. **Clouds:** crown #d7daeb / mid #9ca9cf, 16-20 px soft edge, no ink; storm = one flat wall #36457f.
- Shadows: contact shadow dark soft (edge 1-2 px) 20-35 %; outdoors cast shadows hard (edge 1 px), blue-violet on pavement; indoors AO soft.
- **Composition** (head centre = % of frame height from top; n=25 heads): median **44 %** (IQR 39-49, range 32-61; spec 35-50); head width 12-16 % of frame width (wide), 21 % (medium), 26-28 % (CU); figure x median 52 %.
- Horizon **25-33 %** from top on wides (range 20-35), ground/water fills 65-80 %, leading lines (rails, seams) toward the upper-third line; sunset hills 60-65 % (exception).
- **Foreground element conflict:** v1 ~1/3 of shots; new hand count ~60 % (v05 57 %, v03 77 %, v04 71 %, v01 55 %, v06 60 %, v02/v07 ~50 %) but v05 shot notes list only 4/18 (22 %) as clear parallax objects. **Rec: >= 50 % of shots with a foreground element (15-35 % of area, bottom/side edge, DOF-soft); >= 20 % of shots with true parallax occluder.** Reason: the 60 % count includes head/shoulder crops and edges, the strict count excludes them.
- **Caption safe zone:** caption box = 66-75 % of height (centre 70-71 %, baseline 71.7 %); faces/eyes always above 60 % (never 62-78 %); feet/ground texture may sit below; key props at 20-55 % or > 78 %.

## 7. Characters (flat cards; faces in kit/faces2.ts)
- Head h/w **0.88** (0.80-0.95), egg -0.12 (round chin, flat broad forehead); wide-jaw option nBot 2.4, egg -0.05. Eye spacing 0.28 W (0.26-0.32), eye height 0..+0.04 W; face offset 0.05-0.12 W toward gaze (3/4 views 0.1-0.2).
- Body: bean/capsule 0.65-0.9 W wide, **3.3-3.8 heads tall** (children/side figures 2.8), 1 stroke legs 0.04-0.07 W (no knee), arms 0.04-0.06 W, hands = ink dot 0.06-0.10 W, feet short hooks 0.25-0.35 W. No nose, ears, neck. 1-2 strong costume marks per figure, rest neutral; hats cover the top third (toque 0.9 W tall, bowler 1.2 W wide).
- **Ink styles** (`INK_STYLES`): **plum** (v1-v5 look): `#241726` (range #1f1721-#311a20), width 0.055 W (0.035-0.07); **warm** (v6/v7 look): face `#3e2934`, outline/hair brown `#4d3020-#5e3318`, width 0.09 W (0.08-0.10), hair `#5a3a26`. Modulation w(theta) = w0 x (1 + 0.6 cos(theta - 64 deg)): thick/thin ~2.5-4x, thickest at lower right. Pick one style per video.
- Fill: white heads #fff/#fff8fc, cream #fdf2e0, skin #f5d7bf (shadow #ecd0b9), small heads yellow #ffe9b0. **No catchlights (0/30)**, blush only as rare option (1/30, #f6b8c0, r 0.07 W).
- Brows: y -0.19 W, 0.2 W long, 0.045 W thick, tapered 1 -> 0.6; skeptic = one brow 0.03-0.04 W higher. Mouth tiny 0.07-0.12 W at y +0.20..+0.28 W; grin 0.30-0.40 W with white teeth box (5x2 grid, line 0.015 W).
| Expression | Eyes | Brows | Mouth | Use |
|---|---|---|---|---|
| deadpan | 2 flat lids/dashes 0.16 W | straight 0.2 W | tick 0.09 W | default, hero/narrator-type |
| smirk | dot, side glance | one up one down | crooked arc 0.12 W | punchline, knowing |
| stern | small dots | V, inner low, thick | frown arc / teeth | boss, anger |
| shock | white rings 0.22-0.26 W, pupil 0.05 | high | O or teeth | key reveal |
| worried | cross/dot | inner high (roof) | down arc | doubt |
| happy | ^ ^ arcs 0.14 W | follow arc | wide D + teeth | laugh |
| grin | dots | high | 0.35 W D + teeth | triumph |
| calm | closed U arcs | relaxed | small o | sleep |
| cool | black rounded rect 0.55 W x 0.16 W #141121, no highlight | - | small smile | cool role |
| sweat | deadpan/stern + drop | - | - | stress; drop #9fd4ff, ink ring, 0.09 x 0.13 W |
- Animation: blink dot -> dash for 4 f; pop-in overshoot scaleY 1.12 -> 0.94 -> 1.0 in 8 f; head tilt 5-20 deg; gestures = one arm lifts prop, other hangs; walk = bean bob + alternating bent legs; mouth flap only for exaggerated opponents (narrator is off-screen). Ground shadow ellipse 0.9 W x 0.1 W, rgba(10,10,20,.4), blur 0.05 W; long slanted shadow in low sun.
- **Lighting on cards:** not emissive; colour = base x light colour. Night blue white-head factor (0.61, 0.65, 0.85), luma floor 0.55-0.60 (vs 0.93 day). Shadow side only -2..-8 % luma (no hard cel); hat/hair cast shadow on forehead **-15..-35 %** (rgba(60,30,40,.25) over top 0.28 H); rim 0.03 W, light colour, alpha .45, night only (rare). Faces pick up scene colour (violet in purple light, blue at night).

## 8. Effects (kit/fx2.ts; FX_TIMING)
- Density: **1 effect event per 2-3 s**, 22-35 per video (v06 22 .. v03 34); every video **ends on a payoff effect** (explosion / crack + infographic / steam / sign / idea card). Effects are 2D sprites/overlays on the NOINK layer, quantised to 30 fps, deterministic (`rnd`, no Math.random).
| Effect | Frames | Lead before word | Spec |
|---|---|---|---|
| dissolve | 6 (8) | 0 | see section 3 |
| sweat drop(s) | 30 | 2 | pop 5 f, slides ~0.5 drop height, fade; 1-2 drops (2nd +4 f); `fxSweat` |
| speed lines | 10 | 0 | 18-24 lines, reseed every 2 f, 1-3 px, alpha .85, centre clear r 0.45 H, longer at edges; `fxSpeedlines` |
| puff/dust/steam | 20 | 1 | 4-7 soft circles alpha .3-.5, scale 0.4 -> 1.2, rises 0.4 px/f; tones dust #efe3c4 / sunset #fcb783 / night #6a7aa0; inked (#4b3c47, 2 px) only for cartoon steam; `fxPuff2` |
| anger fill + steam | 24 (+10 fill) | 4 | violet #8a3fd0 rises chin -> crown in 10 f (easeInOut), then 2x3 steam clouds pop 6 f, wobble period 8 f |
| rings (sound/crash) | 12 | 0 | 3 arcs 130 deg, 2-3 px white, radius 0.3 -> 1.2, 4 f apart, alpha .8 -> 0 |
| sparks | 14 | 0 | star flash f0-2, 12-15 streaks #ffd35a, g 0.4 px/f2, streak = 3x speed |
| hit chain | 24 | 0 | yellow spark 8 f -> ink cracks 3 segs x 2 f (f14-16) -> white shock ring + 8-10 shards (f18) |
| toon explosion | 40 | 0 | puffs f0-6, 6-8-point star f10 (scale .2 -> 1 in 3 f), fireball f12-16 (#f4a03e, #e8742c, ink 3 px), smoke column 80 px/20 f; shake 4 px decaying 10 f; `boomToon` |
| big explosion (finale 1x) | 25+ | 0 | hold 1 f, white flash 3 f (f12-14), 40-60 soft sprites #fdf2ab -> #c04a20, mushroom cap, 80 spark streaks |
| splash crown | 35 | 0 | ring f0-8, crown f8-14 (5-7 spikes, ink 2 px), 12 droplets, ellipse ring grows f14-40 |
| zzz | 30 loop | 0 | 3-4 Z, sizes 100/75/55/40 %, rise 40 px, +-10 deg, 8 f stagger |
| god rays | 12 fade-in | 0 | 3 bands 8-14 % width, 25-35 deg, alpha .35-.6, additive, parallax; #adaffa night / #ffe6a0 day; finale from ~92 % runtime |
| glow/halo | pulse sin(2pi f/90) +-8 % | - | additive disc r 20-60 px @480, core white, edge = light colour; neon adds floor mirror; `fxGlow` |
| flash white | 3 | 0 | only before the big payoff |
- Pop curve (easeOutBack): scale 0 -> 1.15-1.25 -> 1.0 in 5-6 f, then wobble +-5-8 %; ink width stays constant 2 px (do not scale). Burst: peak frame = max size/contrast, decay 6-10 f.
- Chain order for compound hits: spark -> cracks -> ring+shards over ~24 f.
- X-ray/scan reveal: body alpha .55 #69a7cc, rim #296589 3 px, light pulse down the spine 20 f x2, cyan scan bar #7fe0ff 4 px sweeps bottom -> top in 12 f, opaque body behind it.
- **Diegetic text props** (never 2D titles; only 1 overlay title per video at most, 28-40 f): 3-8 per video (signs, newspaper, calendar, phone UI, price boards, door plates); height >= 9 % of frame (8-10 %), heavy sans, high contrast, 1 line + 1 small second-language/sub line, tape corners/pins, contact-shadow blob; shown 30-60 f (`FX_TIMING.sign` 45, lead 6), camera pushes 0.1 %/f. `makeSign`.
- **Infographic** (0-2 per video, usually the explanation or payoff): full-frame in world style (painted + ink), 3-5 labels (4-5 % of frame height), one number/layer per step, 75-90 f, **one single motion** (sink, pan, growing wave), dissolve in 6-8 f, no character animation. Heat gradient on metal: #ffe04a -> #ff4aa0 -> #7a3fd0.
- **Payoff effect:** last 1.5-3 s, biggest effect of the video, synced to the last 1-2 words (+-1 f), hold the final frame, no fade. Not seen in 7 shorts: music notes, stars around head, sweat spray, muzzle-fire sprite.

## 9. Captions (optional, kit/Captions.tsx; default OFF)
Present 98-100 % of frames when on. Montserrat/Poppins ExtraBold (800) 73 px, fill #ffffff, outside outline black 6.5 px (stroke 13 px, paint-order stroke fill, round join), optional hard shadow 0 2px 0; no blur, no box, no animation (hard swap). Centred x 540, **baseline y 1376 (71.7 %)**, box centre 70.6 % (v05 69 %, v07 70 %). Groups 1-3 words (mean 1.8; 36 % one word, 33 % two, 15 % three), <= ~20 chars, function word stays with content word, break at punctuation, never across sentence start. Sentence case with , . ? visible, "!" shown as ".". Swap 0.6 f before word onset; shown median 9-13 f (p10 3-5, p90 20-27); last group stays. v1 said "one word at a time, lower-middle": replaced.

## 10. Changed vs v1
| Topic | v1 (20 shorts / old skill) | v2 (7 shorts) |
|---|---|---|
| Loudness | -14 LUFS, TP -1.2 | -16.5 LUFS, TP -2.0 (ref -17.1/-2.2) |
| Music | march 120 BPM, +3 dB, ducks -3 dB | beatless pad/pluck <= -14 LU, duck -1.5 dB, no dropouts |
| SFX | 100+ cues, ambience beds | <= 1 per 10-20 s, in word gaps |
| Hook length | 10-16 w | 7-19 w, median 14, <= 5 s |
| Pivot "You see" | 14/20 | in 7/7 but real pivot only 4/7 at 67-82 %; early use = setting marker; reveal >= 60 % |
| Mystery / analogy | question ~1x, analogy common | statement more often than question; analogy 1/7 -> optional |
| Dialogue / shorts | 1-2 jokes | + 2-3 dialogue lines, >= 20 % short sentences, reaction line after hook |
| Crossfade | 6-8 f | 6 default (4-11), 8 for mood jumps |
| Hard cuts | 0-1 per video | <= 15 % of joins, cut-on-action/match only |
| Camera hold | 10 % hold, ease-out bursts 8-10 f | 2-3 % hold, creep 0.3 %/f, mixed ease, peak mid-move 19 f |
| Whips | 0.45/min | ~1.2/min, vertical, 7-18 f |
| Roll | 3.2/10 s, 4-5 deg | 0.4-2.4/10 s, 2-4 deg; static dutch 3-8 deg in 40 % shots |
| Moods | day / golden | 9 moods with black/white points, coloured shadows, per-mood bloom/vignette/DOF |
| Night | dark | coloured (C* p50 66), no white, blue black point #16185a |
| Ink width | ~3 px constant | 3.6 near / 1.7 far / 7-9 hero; tinted brown/navy |
| Foreground | ~1/3 of shots | >= 50 % (hand count 60 %, strict 22 %) |
| Head height | not specified | 44 % (35-50), horizon 25-33 % |
| Textures | even flat | flat + 1 hotspot per shot, painted specular |
| Character ink | 5 % W plum | plum 5.5 % W or warm 9 % W; hat shadow -15..-35 % |
| Faces | few | 10-expression catalog, no catchlight |
| Effects | list | density 1 per 2-3 s, timing table, diegetic text, payoff always |
| Captions | 1 word, lower-middle | 1-3 words, 71.7 % baseline, 73 px, 6.5 px outline |

## 11. Top-15 rules ranked by visual impact
1. Camera never still: ~75 % visible moves, ~8 bursts/10 s, every hold creeps 0.3 %/f (`pushIn`).
2. Cross-dissolve place changes (6-8 f), hard cuts <= 15 %; no flash/black fades (`camera.ts`, `FX_TIMING`).
3. Mood per beat with coloured shadows and non-zero black point; explanation switches place AND mood (`looks.ts`).
4. Ink tinted and distance-scaled: measured 3.6 px near / 1.7 px far on 480p sources; template uses 4.2 / 2.4 (visual check at 540x960), 7-9 px hero props; none on sky/water/horizon.
5. Foreground occluder in >= 50 % of shots, 15-35 % of area, DOF-soft; props 1.5-2.5x oversize.
6. Head at 44 % height, horizon 25-33 %, faces never in the 62-78 % caption band.
7. 1 effect per 2-3 s on the trigger word (lead 0-3 f), ending on a payoff effect with a held last frame (`fx2.ts`).
8. Picture mirrors the sentence: >= 75 % literal, image leads word by 0-8 f, fade centre at sentence start.
9. Flat characters lit by the scene: tint, luma floor 0.55 at night, hat shadow on forehead, ground shadow (`cardshade`).
10. Expression catalog with deadpan default, thick tapered brows, tiny mouths, no catchlight (`faces2.ts`).
11. Vertical blur whips ~1/min and 2-3 fly-through zooms as reveals (`whip`).
12. One high-detail hotspot texture per shot, rest flat; painted ellipse specular.
13. Diegetic readable text props (>= 9 % height, 30-60 f), 3-8 per video; infographic with one motion.
14. Script skeleton: hook <= 16 w, reveal at 67-78 %, 3.65 w/s, >= 20 % short sentences, 2-3 dialogue lines, ironic payoff.
15. Audio bed: -16.5 LUFS, beatless music <= -14 LU, ducking -1.5 dB, sparse SFX in word gaps, hard stop 0.15-0.3 s after last word.
