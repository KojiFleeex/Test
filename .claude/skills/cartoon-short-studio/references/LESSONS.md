# Lessons (measured numbers + every trap that cost a render)

## Reference channel — measured (5 full shorts, 10 fps strips, 2026-12-07)
- New framing every 2.5-3.5 s (mean 2.2-3.6 s per short; ours was 1.9 s → too choppy). Hard cuts and ~5-13 f
  dissolves mixed; the camera NEVER stops inside a shot (slow push-ins 0.15-0.35 %/frame, drifts, quick fly moves
  between areas of the same world).
- Acting is pose-to-pose: pose/expression changes land ON the stressed word and snap in 2-3 frames, usually with a
  blink; then a hold with small life (sway, hat/prop lag 2-3 f, sweat drops). Yell = lean-in + biggest mouth.
  Props perform on the key word (lid opens on "nothing", clock on "ticking"). Over-the-shoulder shots with a big
  blurred foreground head are normal there.
- Every short has a continuous music bed from frame 0, ~20 LU under the voice, ±2 dB, 3-7 dB louder in the last 5 s;
  mood mysterious/curious, never sad (user rejected sad music twice).
- Captions: one-two words, white, black stroke, at ~70 % height (core.captionSVG already matches).
- STYLE_BIBLE (studio/STYLE_BIBLE.md) has luma/saturation/cut statistics of 20 refs.

## Scores history (bundled review agents)
- S02 v2 (before travel camera): 6.5-8.5. S02 v3 round 1: chars 7, integration 7, animation 6, lighting 7, world 7,
  composition 7, vfx 7, camera 7, story 7, captions 8, sound 7.
- Biggest wins so far: travel camera instead of dissolves; automatic snap/overshoot/blink + weight shift (charanim.js);
  crowd snap reactions; fixing accumulating card transforms; saturated blue skies + clouds; PNG frame grabs, no
  bitrate cap (washed-out complaint); music with 2-4 kHz content (phones).
- Still open across episodes (do these in a new episode from the start): thicker near-black card outline + flat mitt
  hands on low-poly cards, contact shadows on all cards, portraits/sconces on empty upper walls, per-beat palette
  variety (cool → warm → dusk), at least one 3 s "rest" shot, no shots < 1.15 s.

## Traps (each one happened)
1. Card lying flat / spinning: card not reset → CA.act's rotation.z/scale accumulate. Reset ALL cards + props in reset().
2. Camera outside the room → frame full of wall colour (MS distance 2.4 m vs room radius 3.2 m; fc 'ms' too far).
3. Travel flies through a face/wall: views facing each other (auto-rejected now), pull-back pushing through a wall
   (`travelBack:0`), or a character standing between camera and the CU target (frame the prop from the side).
4. Furniture between camera and character (chair backs at the operator's spot) → move/remove; check every MS/MCU.
5. Edge-on loops/planes read as straight white bars (field lines at the camera bearing) → rotate them 30°.
6. Satellites/small props near the camera become huge blurred bars → hide props outside their shot.
7. Sun/key object outside a 9:16 frame: horizontal fov is only ~0.56× vertical — stack subjects vertically.
8. Exact-boundary singular frame (t = 17.300 dropped the beach) → page.html renders at t + 0.1 ms (keep it).
9. Positions read at module load before `scene.updateMatrixWorld(true)` are local, not world.
10. Window/backlight + point light right at the glass → blown out; keep fill lights ≥ 0.8 m into the room, aurora/glow
    alpha ≤ .6 indoors.
11. Splice seams jump when the camera rig of that shot changed outside the re-rendered range → re-render whole shots.
12. render3d --from/--dur renders ceil((dur-from)*30) frames: often one extra → count frames (splice.py does).
13. Negative modulo in JS (`x % 1` < 0 before t0) → NaN positions → crash in dry pass; use `((x % 1) + 1) % 1`.
14. Wikimedia 429 for hours; jamendo blocked; incompetech unreachable → use freesound CC0 via Openverse.
15. voice.wav is gitignored → force-add it or it is lost with the container.
16. Gemini raw takes vary in pace (2.9-3.3 w/s) → always measure and set --tempo for 3.5 w/s.
17. Stop hook: committed `engine/__pycache__/*.pyc` churn → `git checkout -- engine/__pycache__/` before commits.
18. world.js SETOF map (shot name → set letter) left from the previous episode → travels between different sets or
    none at all. Rewrite it with the shot list.
19. ES modules are cached per page load only — render3d starts a fresh browser each run, no cache issue; but a
    syntax error shows only as `Failed to fetch dynamically imported module` →
    `cp world.js /tmp/w.mjs && node --check /tmp/w.mjs` (same for sets.js) shows the line.
20. `render3d.js <ep> --list` WITHOUT `--still` starts a FULL render (4 workers) — use `--still shots --list`.
21. Wide interiors went milky white: a SpotLight with decay 0 + an unlit floor spot pushed the floor to HDR >> 1 and
    bloom veiled the whole lower frame. Keep sunbeam spots ≤ ~3.5 (decay 0) / unlit ≤ .7, beam cylinders opacity ≤ .1,
    hemi ≤ .4 in big pale rooms, and darken pale stone textures (beige albedo > .8 reads washed out).
22. A 28 m room makes a 1.7 m card tiny in a "wide": put the wide camera 6-8 m from the subject, not at the door.
23. Two cards < 1.7 m apart in an MS → both cut by the 9:16 frame; frame the midpoint with frameAt size ≈ 3.
24. Crack lines from box segments show gaps at the zigzag joints → add a disc at every joint (sets.js crackLine in S04).

25. word(sb, prefix) matches by PREFIX: 'a' hits "And" first → a shot started before its neighbour. Use a longer
    neighbour word (word('clue.a','forward') - .16) for one-letter words.
26. Sprites/meshes added to a set group need LOCAL coordinates — W(SET, ...) world coords double the offset (X icons
    vanished in S05).
27. Ring-scattered reeds/grass around a lake right in front of the camera = a wall of blades; move the lake aside.
28. Walking objects (statue, fridge): world.js `walker(obj, t, beats)` — rock onto alternate base edges on word beats,
    twist, advance; inner group carries roll/yaw/lift, outer group moves. Ropes = 3 thin cylinders per rope with sag.

29. Sheets of start/mid/END stills: the end still of a shot is often inside the next shot's travel window → it shows
    the NEXT shot's state (cards "vanish"). Check with a single still mid-shot before chasing a bug.
30. Debug without guessing: a temporary `console.error('DBG', ...)` in post() for chosen t prints in render3d's output
    (positions, visibility, map); remove it afterwards.
31. follow(): look at the subject (look [0, 1.2, 0]); a sideways look offset loses a fast runner out of 9:16 frame.
32. Dust/smoke the colour of the ground disappears: darker fill + ink, size ≥ 1.2 m, rise ≥ 1 m (vfx.dustTrail default).
33. Hitch-hiker / bystander must stand between the lane and the camera, never behind the vehicle that stops.

34. Pose blends are keys too: `A>B.k` in the pose field; HANDS[...] resolves them (Proxy), so props parented to a hand
    follow tweens. Unknown base pose names fall back to idle silently — check spelling in POSES (cast.js).
35. A cyclic arm loop on every crowd card × every role × expr mix multiplied looks 3x (513 → 1540 in S06); `lod`
    blends (3 levels) brought it to ~1150. Count with a keys dump (page import of core.js `missingCards`).
36. Eager card canvases cost ~2 MB per look per worker; lazy texOf() in core.js (decode up front, canvas on first
    setLook) keeps 4 workers inside 16 GB.
37. Contact sheet for new card art: node script importing cast.js (setCastStyle('lowpoly')) → data-URI <img> grid →
    playwright screenshot; check gait phases 0-7 in one row before rendering (S07 run arms first looked like wings).

38. With 1000+ looks a full 4-worker render crashed a worker ("Target crashed") at ~350 of 457 frames per worker even
    with lazy + LRU textures (page memory grows per frame). Render in sequential 20 s chunks (`--from A --dur B`,
    move video_noaudio.mp4 away after each, concat with ffmpeg -f concat -c copy); each worker then sees ≤150 frames.

39. Render speed (S07 profile): WebGL ~1.6-1.9 s/frame/worker (MSAA ×4 ≈ 40 %, outline/look/bloom/finish passes
    ~0.1-0.4 s each), PNG grab 0.14 s. The 2-3 h renders were page bloat, not the GPU: fresh pages every 150 frames
    (render3d BLOCK) + veryfast intermediate encode → ~20 min per minute of video.
40. Vertical frames are narrow: an over-the-shoulder offset > 0.4 m at 3 m pushes the subject out of frame, and
    looking UP at a tall landmark drops a nearby subject out of the bottom. Keep both with keepInFrame.
41. Camera far plane: core cam.far is 400 — a sky dome / landmark further away renders BLACK. Set cam.far (S07: 1600).
42. Props carried by a card: add them as children of the card at CA.handLocal(pose, side, H) (+z .05) — they billboard
    with it (newspaper, envelope); world-space props (suitcase) follow CA.handWorld each frame.
43. Seated meetings: put everyone on the FAR side of the table (camera side free); near-side cards fill the lens.

44. Auto-framing must be continuous: switching the keep list or dropping a subject when post() culls it near the lens
    made the camera snap (qa_scan: luma spikes ±25-45 + a false hard cut). keepInFrame v2 always counts subjects,
    clamps points behind the lens and blends extra targets.
45. Background walkers must not share the hero's sidewalk lane — they walk straight through passBehind/follow cameras.
    Hero lane −8.8, walkers −10 (under the awnings) and on the far sidewalk.
46. Never start two renders of the same episode (a chained `&& (...) &` that looked failed had in fact started): 8
    workers OOM-crash one ("Target crashed"). `pgrep -f render3d.js` before starting.
47. S07 numbers: 830 card looks, full render 850 s with 4 workers (page recycling), stills pass ~3 min, framecheck ~2 min.

48. Never lerp a look POINT between a near subject and a far target (head 2 m, tower 260 m): 1 % of the blend moves the
    aim > 2 m and the subject leaves the frame (qa_scan spike + keepInFrame fov snap). Blend the view DIRECTION
    (quaternion slerp) — passBehind does this since S07.

49. A sky dome that writes depth is NOT "sky" for lookfx: its far pixels get the full haze + sun inscatter and the
    sky reads grey-beige (S08 day + dawn looked overcast). Sky domes: `depthWrite: false, renderOrder: -10`.
50. Painted cumulus on the dome: ≤9 small clouds (cw 26-72 px on a 1024 canvas) in the band v .22-.42. 16 big ones
    covered the whole band and the sky read as overcast. 3D N.clouds: high (y ≥ 95) and small, or they become a ceiling.
51. Label textures must fit their canvas: long VFX.label texts ("THOUSANDS OF LIVES") were clipped INSIDE the
    texture — vfx.js now measures + shrinks the font; labels are also clamped into a 90 % title-safe box per frame.
52. R.handheld(t, amp) takes RADIANS: passing a multiplier (.3) tilted the frame 17°. Use
    `R.DEFAULTS.handheld.amp * k` (runCam ko.hh).
53. Hedgerow lanes are narrow: a camera > 2.6 m from the road centre sits INSIDE the hedge bank (green wall frame).
    Check every camera position against hedge/wall coordinates; put hero action in the open gap.
54. Big props left in a set between shots photobomb other shots (parked tank in the cheer revolve, lifted tank in the
    night shot): reset() hides/parks every hero prop per light/set; shots opt in.
55. Billboard OTS: with 2D cards the "over the shoulder" foreground card shows its FACE, huge and blurred. Prefer a
    clean two-shot / MCU from the side, or keep the foreground card ≤ 1/4 of the frame and in focus.
56. Explainer paper boards: make the board 25 % larger than the view (camera push + handheld reveal its edges) and
    keep the drawing inside the central 80 % (top text ≥ y .2, nothing in the caption band y .65-.75).
57. Review loop that worked (S08): critic agent vs ref frames, 2 rounds on stills (5 → 7) then 3 rounds on the RENDERED
    video at 2 fps + 10 fps spot checks (7.6 → 8.0 → 8.4). Each round: fix the top-8 list, full render (12 min), next.
    Video rounds find what stills cannot: dead frames mid-move, gags too fast to read, label flicker, 2-frame collapses.
58. S08 numbers: 27 shots, ~1100 card looks, stills pass ~3.5 min (81 stills), still debug of 4-8 frames ~1 min.

59. Vertical frames are ~22° wide at fov 40: anything you add for a narrated noun ("+ trucks") must be placed within
    ±10° of the look direction or it never appears; when the hero prop fills the frame, cut to a wider insert instead.
60. Gags need time on screen: a deflate/collapse under 0.5 s reads as a glitch. Anticipate (wobble 0.3 s), act
    (0.6-0.8 s with bounce easing), hold ≥0.4 s, then the reaction cut.
61. A camera that cranes UP past a foreground character makes him "sink" out of the bottom of the frame (reads as a
    bug). Dolly PAST him laterally (≥1.2 m so post() doesn't cull him) or keep him at constant frame height.
62. A card overlapping a big prop (rubber tank around the guard) clips ugly; draw the card in front
    (`renderOrder 5, material.depthTest = false` for that shot only, reset() restores it) and tilt the prop behind.
63. Group lifts: put the lifters at the ENDS of the long prop, not along its side, or the camera sees only the hull.

64. Cartoon physics beats realism for a punchline: the deflating rubber tank SHRINKS (scale 1 → .13) as the air
    leaves and lands on the helmet with a squash bounce — a 6 m flat slab across the frame read as a letterbox bar.
65. Put DoF focus on the character who REACTS (cyclist at 4.8 m), not on the prop being reacted to.
66. A static hold > 2.5 s on the same framing reads as stalled; add a 1.2× push-in and one expression change.
67. Small round props flying (helmets) read as grenades without their silhouette detail (brim); add the one feature
    that identifies them.

68. "Vanish" gags at 30 fps: every hidden/visible phase must last ≥ 4 frames (.13 s), and the last phase must hold
    empty until the cut. 2-frame toggles read as a dropped-frame glitch. Mark each blink with a soft tinted
    `VFX.screenFlash` (peak .4-.55, 0.25 s) so it reads as deliberate magic.
69. Key-word labels must be roughly as big as the title label (size ≥ 1.2). Labels of .8 next to a 1.0 title read as
    "small text" in review. Centre them; never park them at a frame edge.
70. Paper/map inserts: put the payoff number ABOVE the caption band (canvas y ≈ .55 of height), at most ~85 % of the
    frame width. Check it with a still, because the paper plane is cropped differently from the canvas.
71. Under a big overhead prop (tank held aloft), pushing in or tilting down hides the holder's face behind the belly.
    Keep the low wide angle and frame the faces with keepInFrame. Don't chase "bigger faces" there.
72. Start the hook already close (≤ 4 m to the subject). A wide establishing frame at 0 s costs retention.

73. World ink outlines: the default outline pass fades with distance (fadeFar 40), so mid and far props lose
    their contours and the cards look pasted onto a plain 3D scene. In world.js, `export const OUTLINE = { thickness: 3.4,
    minAlpha: .7, fadeNear: 10, fadeFar: 90, thinFar: .8, depthK: .025, normalK: .18 }`; page.html merges it.
    The critic rated this the biggest light/world gap compared with the references.
74. 2D zoom (`cam.setViewOffset`, anchored on a face) is a cheap "bigger face" fix when a 3D push-in would hide
    the face. Clear it in reset(). The NEXT shot must be a clearly different framing (cut-in or reverse).
    A same-angle cut without the zoom reads as a camera snap.
75. Coplanar glass on a box face (windshield) z-fights into a moiré at a distance. Offset it ≥ .02 and give it a flat
    material.
76. A flattened prop seen edge-on reads as a stick or rotor. Turn its face to the camera (rotation 'YXZ',
    yaw = atan2(dx,dz) toward the camera, pitch ~1 rad) so the silhouette and the star stay readable.
77. "Poof" flashes: 2-3 frames of white at most (hold .033, fade .07, peak ≤ .45). A 0.25 s milky fade reads as a glitch.

78. Light as story: the same exterior set gets three moods for free. Use morning (warm, low key) for the hook,
    neutral day for exposition, and golden hour for the emotional payoff ("saved thousands"). Add LIGHT + GR entries
    (`morning`, `golden`) and map them to the set in SETOF_L. Turn off night-only props (lanterns) for every day key.
79. Every field shot needs a built skyline: a barn with a red roof, a steeple in the tree line, a fence line, haystacks.
    The references always show structures; an empty green field caps light/world around 8.9.
80. A reaction partner beats a solo line. If a character exists in the set (spy, waiter), put them in the
    keepInFrame list so the shot becomes a two-shot.
81. A vanish gag that works: ONE disappearance, a 2-frame white flash (peak .8), and cartoonSmoke puffs (n 6, spread
    1.6, size 1.1) where the objects stood. The bystanders stay, and the label pops after the flash.

82. REGRESSION TRAP: adding light keys (`morning`, `golden`) silently hid the hook's lifted tank, because reset()
    had `visible = light === 'day'`. Before rendering, `grep -n "=== 'day'" world.js sets.js` and switch every hit to a list.
    Always re-still the hook after a global change. One missing key prop cost 0.2 overall.
83. A warm light needs a warm SKY too (a separate dome built with the 'dawn' palette) and warm lookfx haze. Changing only
    the key-light colour reads as "slightly darker", not "morning".

84. COLD OPEN (+0.12 on hook): flash the payoff image for 0.45 s at frame 0, then cut to the story's first shot.
    Wrap the payoff shot's body as `const H3 = (T, t) => {...}` and register `shot(0, (T, t) => H3(Tp, tp))`. Start
    story shot 1 at .45 and shift its camera (`runCam(rig, T + .45, …)`) so its framing does not change. Add a boing at 0 and a
    whoosh on the cut. Keep the cold open caption-free with `export const CAPTION_MIN_START = .45` (page.html clamps
    the chunks), and give the prop a 3-frame pop so the SFX is visible.
85. Remaining "wheel shimmer" on a held vehicle comes from the outline pass on small cylinders under sub-pixel
    motion. Mipmaps don't help; calming the bob (no rotation.x) does.

86. 3D characters (S09): faces must be GEOMETRY sized for the phone. Eyes ≈ .08 of height wide (1.18× scale), pupils
    centred, and a dark rim sphere behind a noInk white, because outline-pass edges on eye whites read as heavy mascara.
    Mouth ×1.35. Pure-white MeshBasic materials bloom. Keep whites ≤ #E6E2DA.
87. Flat-shaded MeshStandard with the room envMap puts a bloom hotspot on upward facets (forehead, hat).
    Use roughness 1 and envMapIntensity ≤ .15.
88. Slouch hat: the pinned-up side must be a half-disc HINGED AT ITS DIAMETER (flap). A half-disc rotated about an
    off-centre pivot pushes its inner part down through the face.
89. Wheat or long grass is taller than a low lens. Clear a patch (exclude fn) where characters stand, or raise the lens
    to ≥ .7 m, otherwise the hook frame is only blades.
90. In vertical 9:16 a side-tracking shot can't hold a vehicle AND the animals overtaking it. Shoot diagonally from
    behind-side (cam behind+beside, look ahead) so the race reads in depth.

91. S09 round 1 (5/10): 3D cast first renders read as a "static diorama". What fixed it most:
    - a cartoon emu face (eyes ≈ .5 of head width, facing forward, tan beak wedge, crown tuft). A dark head
      with small orange eyes read as creepy.
    - a reaction FACE in every shot. Back-of-head over-shoulder shots are allowed only when the enemy is in frame.
    - cheap merged-geometry crowds (1 mesh per extra, ~140 of them) whenever the narration says a big number.
    - distinct silhouettes per character (tall/thin vs short/round, big moustache + red collar tabs) and a
      uniform colour that separates from the ground (olive on khaki land).
    - a 0.5 s gun-jam INSERT (macro on the gun, smoke, CLICK) and then "everyone turns to the lens… and bolts".
92. Rig bug class: animation code that SETS a scale (eyes: scale.set(es, lid·es)) silently overrides a base scale
    from the builder. Store the base in userData.k and multiply it in.
93. Low hero shots: check what stands between the lens and the subject (a camp table at .78 m became a black beam
    across the frame). Keep set dressing out of the camera axis or move it per shot.

94. Vertical-frame maths (S09: the "framing emus" were invisible twice). Horizontal half-width at distance d is
    d·tan(vfov/2)·0.5625. At 2.7 m and fov 38 that is only ±.49 m, so foreground framing objects must sit within ±.5 m.
    Check with a still before you trust a layout.
95. Paths vs lens: any walk/run path that crosses the camera position produces solid-colour frames. Before
    rendering, compute the distance from each path line to the camera (> 2 m) and to the hidden characters (> 1.5 m).
96. Euler order matters for raised limbs. With XYZ order, Rz (raise) then Rx: a NEGATIVE x sends a raised wing BACKWARD.
    The forward salute needed x = +1.0. Verify limb directions with a still from the front.
98. Long-take camera paths (S09 v10): 29 hard cuts → 18 shots, each a spline move. Check stills at the MIDDLE keys,
    not only at the ends: an orbit's middle key easily loses the actors in the narrow 9:16 width (keep look targets
    within ±1 m of the actors' x), and an over-the-shoulder key closer than 3 m turns the head into a wall.
99. New set dressing (stooks, mounds) must also exclude every low-camera spot (camp radius 18), or a 1.4 m cone fills the frame.
104. S11 Hannibal (mountain journey, realistic world): critic 4 → 5.2 → 6.0 → … The fixes that moved the score most:
    (a) camPath must interpolate the look DIRECTION (+ log distance), never look POINTS: averaging a 5 m target with a
    200 m target tips the view into the ground ("staring at grass" frames). Same for the Gaussian smoothing.
    (b) Mood cross-fades need [start, mood, fadeSeconds]; pick the current mood by START time, fade the next one in before it.
    Picking by fade-start made every transition jump. Swap the PMREM env map at k=.5 with an intensity dip, or it pops.
    (c) Long journeys: keep the distances short enough for the voice (Italy 340 m behind the pass forced 200 m/s flights).
    Move the geography, not the camera. (d) Check the height field offline (scripts in scratchpad: hillshade PPM + max slope
    near the path); flattening a path through a massif makes 100 m vertical walls; carve a side profile blended over ~80 m.
    (e) Every narrated action must be framed: put the camera where the action happens (below a cliff edge for a fall).
    (f) `//` comments inserted into one-line code silently comment out the rest of the line; use /* */ (bit twice).
103. S10 realism pass (v14→v17): world realism 4 → 5.5 → 5 → 6, overall 6 → 6.5 → 6 → 7. The biggest single wins were the HDRI sky
    and photo facades. The traps were glossy roughness maps on the ground (v16 regression), texture rotation swapping the repeat axes
    (mud became 57 m × 0.6 m tiles), vertex colours lifted ×1.7 turning the prairie into desert, and mist sprites that rendered as dark slabs.
    The open cartoon tells are reed billboards, glowing shop cards, plastic awnings and the plain railway car.
102. S10 overnight polish (v6→v12): 8.0 → 7.3 (!) → 7.6 → 8.0 → 8.3 → 8.4 → 8.5. Landscape + city life first DROPPED the
    score because new keys added whips and clips. What made it work:
    (a) MEASURE the camera every round with a script that evaluates the real camPath + smoothing (scratchpad camcheck/cam.mjs):
        turn ≤ 45°/s, ≤ 6–9 m/s below 3 m, ≤ 60 m/s at altitude. QA's cut detector cannot see whips or near-lens passes.
    (b) A 180° look flip between adjacent beats (mud shot looking west, sewer looking east) always reads as a whip. Plan each beat's
        viewing direction so neighbours differ by ≤ 90°, and split bigger turns across 2 keys.
    (c) Keys < 0.5 s apart while > 40 m apart create 100+ m/s spikes. Space aerial keys evenly.
    (d) Extras near the camera path (< 2 m) become giant blurred heads: after every key change, check the stills for near-lens figures.
    (e) Chicago is flat: no mountains on the horizon (critic: "visually false"). Use low swells + tree lines + an open lake horizon.
    (f) The finale must show the story's subject (the city), not the last prop (the lake).
    (g) Containers can restart mid-render: commit before every render, and restart the render after a reboot (the scratchpad survived).
101. S10 one-take (Raising of Chicago): critic 5.5 → 6.5 → 7.0 → 7.5 → 8.0 in 5 renders. The biggest gains came from:
    (v1→v2) killing the beige haze (fog + bloom + emissive windows) and adding a blue sky; (v2→v3) a wide side-on shot of the lift
    WITH an unlifted neighbour; (v3→v4) labels above the heads, not near the caption band; (v4→v5) a finale looking straight down
    the busy street axis. Recurring traps: the camera z inside the building rows (keep |z| ≤ 4.6 on a 10 m street), a pit or raised
    walk hiding the action (keep the action at the camera's ground level), lamp posts and awnings on the camera path, and
    localToWorld on a group moved this frame (call updateMatrixWorld first).
100. Long-take rework S09 v10→v12: 7.2 → 6.8 (!) → 7.0 → 7.4. The first long-take pass scored LOWER because spline
    moves drift onto empty ground between keys. Rules: (a) every key must frame the subject, a move is only allowed
    to change angle and scale, never to leave the actors; (b) an OTS camera at least 3.5 m behind and 2.5 m up, 30° off
    the back; (c) no low camera with a road or bare sand in the lower half — raise the look target instead; (d) scatter
    and run paths short enough that the actors stay inside the final key's frame; (e) labels sit above the heads.
    Open next time: a static stat card of 6.5 s is too long, the same shrug pose repeats, and actors in wide shots are specks (add a foreground actor).
97. 3D critic loop S09: 5.0 → 5.5 → 6.0. Each round found NEW camera/clipping bugs introduced by the previous fixes.
    Render 3+ stills per touched shot (start, middle, end) before each full render.

## Cue generator pattern (S03, deterministic ticks synced to the animation)
```python
import json, math
TL = json.load(open(ep + '/timeline.json')); segs = TL['segments']
alpha = lambda w: ''.join(c for c in w.lower() if c.isalpha())
def W(sb, pre, n=1):
    s, b = sb.split('.'); g = next(x for x in segs if x['scene'] == s and x['beat'] == b)
    return [w['start'] for w in g['words'] if alpha(w['w']).startswith(pre)][n - 1]
cues = []
def cue(sb, pre, sfx, gain, off=0., n=1, why='', dur=None): ...   # append {"word": f"{sb}:{pre}#n", ...}
def at(t, sfx, gain, why=''): ...   # absolute time -> nearest preceding word anchor + off
h = lambda n: (lambda s: s - math.floor(s))(math.sin(n * 127.1 + 311.7) * 43758.5453)   # == core.hash
def clicks(t0, t1, rate, gain):     # rising edges of world.js morse(): hash(floor(t*9*rate)*1.7) < .55
    prev = 0
    for f in range(math.floor(t0 * 9 * rate), math.floor(t1 * 9 * rate) + 1):
        on = h(f * 1.7) < .55; t = f / (9 * rate)
        if on and not prev and t0 <= t < t1: at(t, 'tick', gain)
        prev = on
```
Full version: `/home/user/test/studio/episodes/s03_sun_telegram/cues.json` was produced by it (96 cues). Levels that
worked: ticks .42-.55, impacts .42-.5, sparkle/whoosh .3-.5, beds (waves/wind) .4-.5 with dur.

## Episode file sizes (for estimating effort)
S06 (1904 marathon): sets.js ~300 lines (3 big sets, 512 card looks), world.js ~520 lines (26 shots), 85 cues; 3 still rounds.
S05 (walking moai): sets.js ~330 lines (6 sets, mostly nature.js calls), world.js ~470 lines (26 shots), 79 cues.
S04 (Roman concrete): sets.js ~400 lines (6 sets), world.js ~520 lines (25 shots), 90 cues; stills rounds: 3 (75 + 24 + 3 stills).
S03: sets.js ~420 lines (6 locations), world.js ~420 lines (21 shots), cues 96. Stills pass ~3 min, full render
~62 min, partial re-render ~1 min per second of video.
