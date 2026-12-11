---
name: cartoon-short-studio
description: Make a ~58-62 s vertical (1080x1920) history/science story short with faceted LOW-POLY 2D character cards in a stylized three.js 3D world, Gemini TTS voice, word-synced captions/acting/SFX, CC0/CC-BY music bed — using THIS repo's engine (studio/engine3d + studio/engine). Proven on S02-S08 (chess Turk, Carrington telegram, Roman concrete, walking moai, 1904 marathon, Eiffel con, Ghost Army). Use for any new short ("neues Short", "next episode", "make a video about …"), for reworking an episode, or when asked to apply the channel style. Supersedes the generic cartoon-3d-short (Remotion) skill for this repo.
---

# Cartoon short studio (repo engine, low-poly cast)

Everything lives in `studio/`. Reference build = `studio/episodes/s03_sun_telegram/` (copy its structure for a new
episode). Reply to the user in **German**; video, voice and captions are **English**. Work on the branch the user
named, commit + push after every step (`git add -f` for voice.wav), never commit mp4s (out/ is gitignored), no PRs.
Read `references/LESSONS.md` once per new episode: it has the measured numbers behind every rule here.

## Budget (the user wants max quality for minimal usage)
- Iterate on **stills** (`--still shots`, ~2.5 s/still) and 10-fps clips (`--fps 10 --from A --dur B`), never full
  renders. One full render (~60 min, 4 CPUs, run in background) at the end, then partial re-renders + `splice.py`.
- Look at sheets (one image) instead of many single images. Reviews: max 3 bundled Sonnet agents (see Review).
- Don't re-derive: the APIs/patterns below are final; copy from S03 code.

## Start a new episode (5 min)
1. `cp -r studio/episodes/s03_sun_telegram studio/episodes/<sNN_slug>` and delete its voice.wav, timeline.json,
   mix.wav, video_noaudio*.mp4, stills/ (nothing in the engine is hard-wired to an episode name).
2. Rewrite in this order: script.json → (voice → timeline.json) → sets.js → world.js (K map, shots, **SETOF map at the
   end**) → cues.json (generator) → credits.txt. Reuse helpers/header blocks unchanged.
3. Phase budget: script ≤1 draft; voice 1-2 TTS requests; stills ≤3 rounds (~3 min each); 10-fps clip only to check
   motion/travels; ONE full render; ≤2 partial re-render rounds. Don't stop to ask (exceptions: a missing TTS key, or the user asked to
   approve the script); report the idea + script summary in the final message.

## Pipeline
### 1. Topic + facts (pick for VISUAL cause→effect)
One surprising true story with a physical mechanism + an everyday analogy (bridge/swing, dynamo, spring). Needs 4-6
distinct, drawable places/props. Write facts + sources into `script.json` `meta.facts`; mark legends ("they say").
### 2. Script (`episodes/<ep>/script.json`)
~190-205 words → 58-62 s at 3.3-3.6 words/s. Segments `{scene, beat, text, gap, visual, words}`; scene.beat ids are
the anchors for everything (`word('hook.a','telegram')`). Beat formula: hook (absurd fact, ≤8 words) → setting
(who/when/where) → 3-4 escalating beats → the twist/joke fact → explanation via analogy → consequence → callback line.
Numbers as words ("eighteen fifty-nine"). Every line must be showable; never narrate what is on screen.
### 3. Voice (Gemini TTS, voice "Algenib", user-chosen) → creates voice.wav + timeline.json
`tts_gemini.py` aligns the ASR words to script.json's segment texts and WRITES `timeline.json` (segments with
scene/beat/start/end/words[{w,start,end}] + `duration`); world.js and cues.json read only that file. If the key is
missing, ask the user for a Google AI Studio key (never use another TTS without asking).
- Key: user supplies per session → save ONLY to scratchpad (`umask 077`), never print/commit. The cloud container
  CAN reach generativelanguage.googleapis.com with the key (free-voice skill's voice.py; copy voice.py+config.json+
  key.txt into one scratchpad dir). Quota 10 requests/day/model.
- `python3 voice.py speak --text-file script.txt --out raw.wav --voice Algenib --style "like a brisk, warm, playful
  storyteller who can't wait to tell you the twist, lively pace"` (ONE request for the whole script).
- ASR model once per container: `curl -L https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/
  sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8.tar.bz2 | tar xj -C <scratch>/p2/voice/models/`;
  `pip install sherpa-onnx soundfile scipy pyloudnorm`. free-voice files: `~/.claude/skills/synced/*/free-voice/`.
- `PARAKEET_DIR=<scratch>/p2/voice/models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8 python3 engine/tts_gemini.py
  episodes/<ep> raw.wav --maxp 0.15 --tempo T --natural`; run once with T=1.0, read the printed words/s, then
  T = 1.0 × 3.5 / wps (typ. 1.13). Pad to last word end + 0.45 s:
  `python3 -c "import json,soundfile as sf,numpy as np;d=json.load(open('timeline.json'));e=[w for g in d['segments'] for w in g['words']][-1]['end']+.45;x,r=sf.read('voice.wav');n=int(e*r);sf.write('voice.wav',np.pad(x,(0,max(0,n-len(x))))[:n],r);d['duration']=round(e,3);json.dump(d,open('timeline.json','w'),indent=1)"`
  (run inside episodes/<ep>). `git add -f episodes/<ep>/voice.wav` (gitignored, was lost once).
### 4. Cast (`engine3d/cast.js` ROLES + `engine3d/lowpoly.js` hats/costumes)
`setCastStyle('lowpoly')` in world.js. New role = one line in ROLES (coat, hw, legs, shoe, hat, hair, fringe/tufts/
wig/bun/tall, stache, beard, specs, costume frock|apron|tabard|labcoat|doublet|robe|dress|kaftan, trim). Hats:
crown beret kettle goggles tricorn bicorn turban tophat visor slouch (add new ones in lowpoly.js `hat()` as gem()
polygons ~±200 px wide). Poses: idle raise strike hold laugh shrug point hips carry wave think gesture gesture2 fists
cheeks swing_up swing_down hold_out pinch. Exprs: neutral happy smug angry worried sad sleepy shocked laugh.
### 4b. REAL 3D low-poly characters (S09+, `engine3d/char3d.js`) — the user's preferred cast from S09 on
Instead of 2D cards: `const C3 = makeChar3D(THREE, core)`. `C3.person({hat:'slouch'|'akubra'|'cap'|'none', hatCol, band,
skin, shirt, pants, boots, hair, brows, mustache, beard, medal, girth, nose:'big'|'ball'|'none', seed})` gives a flat-shaded
chibi (head ≈ 1/3 height, icosahedron head, cylinder limbs, mitten hands) with a joint rig. Faces are GEOMETRY: big
eyes with a dark rim (noInk whites + rim sphere), pupils that follow `gaze`, box brows (angle and lift per expression),
10 swappable flat mouth shapes (smile/big/open/O/flat/frown/smirk/wavy/teeth/ee) with teeth/tongue, and blush discs.
`C3.act(c, t, {pose, expr, gaze:'L|R|U|D', look:V3, talk, walk:{from,to,t0,t1,run,stopFace}, face:yaw|V3, legs:'crouch'|'wide',
hop, shake, laugh, lean, recoil:[t…], pump, armSwing, y})`. Here **pose / expr take keys** `[[t0,'idle'],[K.x,'point']]`
(eased 0.22 s back-out blend, anticipation squash and a blink on change). Every frame is a pure function of t.
Poses: idle hips point pointL pointUp raise cheer wave shrug cheeks think salute aim hold carry fists facepalm cover
reach flail binoc. Expressions: neutral happy laugh proud smug shocked surprised scared angry determined worried sad
confused excited exhausted dizzy grit. `C3.emu({seed,s})` plus `C3.emuAct(e,t,{mode:'idle'|'peck'|'alert', run:{from,to,t0,t1,walk},
trot, expr:'smug'|'angry'|'shocked'|'happy'|'curious', look, tilt, hop})`. It is the template for any 3D animal:
a body blob, a 3-segment neck chain, a head with cartoon eyes and a brow, and 2-joint legs.
- Yaw 0 faces +z. For "face the target", use `face: Math.atan2(dx, dz)` (S09 dam bug: .75 vs 2.37).
- Emu head level: n0+n1+n2+hx ≈ 0, otherwise the beak points at the sky and low cameras see only the chin.
- Rigs need no card preload: `neededCards(){return []}`. Contact blobs are built in. Outlines come from the pass.
- Hats re-parent fine (S09 gag: the Major's slouch hat on the emu).
- **Funny proportions (S09 v10, user: "nicht proportional, längerer Körper")**: `person({torsoK:1.55, legK:.62, armK:1.42,
  handK:1.4, footK:1.4, neckK:1.7, belly:0..1})` are the defaults: a long pear torso on stubby legs, ape arms, mitten hands,
  clown boots and a neck stalk. Vary them per character (tall thin sergeant = torsoK 1.8, round gunner = belly .8) so the
  silhouettes differ. The hat lags on hops and bobs while running; emus pigeon-bob their head while walking.
- **REALISTIC WORLD + low-poly characters (user S10: "Figuren 3D low poly, aber in einer realistischen Welt")**:
  - Textures: CC0 Poly Haven photo PBR in `studio/assets/textures` (hosts api.polyhaven.com + dl.polyhaven.org are allowed).
    `const PT = await loadPhoto(THREE, names)` (`engine3d/phototex.js`, top-level await in world.js), then `PT.mat(name, {rx, ry, tint})`.
    Use one GPU texture per image (clones share the Source). Leave the roughness map OFF by default (Poly Haven floors are glossy and mirror
    the sky at grazing angles = white/blue streets) and get the wet look from puddles instead.
  - Facades: `makeCity(..., { photo: { brick, plaster }, mats: { stone, roof } })` paints windows over a real photo wall.
  - Sky: a CC0 HDRI (`assets/hdri`, RGBELoader) as `scene.background` (backgroundIntensity ~.55) AND the PMREM environment. Hide the
    cartoon sky dome and clouds. Use NO ridge cones (they look like snowy mountains) and a natural grade (contrast ~1.06, saturation ~1.04).
  - Outlines and toon shading on characters ONLY: traverse the set and set `userData.noOutline = true` and `material.userData.noToon = true`
    (stylize.toonify respects noToon).
  - Flicker from above = z-fighting: set `cam.near = .15` (not .01), keep decals ≥3 cm above the ground, and use polygonOffset on puddles.
  - Never use Sprites over water or ground: the post passes render them as dark slabs.
  - Mountains (S11): `makeLandscape({ heightFn, triplanar: { grass, rock, snow, scale, snowLine, rockSlope, tint, rockTint } })` gives
    smooth-normal terrain with photo grass/rock(by slope)/snow(by height); animate `LS.terrain.material.userData.uni.snowLine` for snowfall.
    Several HDRIs cross-faded on a sky sphere (two equirect samplers, k) + per-beat sun/fog/grade table = reference-style mood lighting.
  - Animals: `C3.elephant/elephantAct` and `C3.horse/horseAct` (char3d.js). Ride with `localToWorld` on the mount each frame.
  - Labels: pass `band: [.4, .78], marginX: .83` (NDC) to VFX.label to keep them in the top band, out of the captions.
- **LANDSCAPE IN EVERY EPISODE (user S10: "von oben sieht man nur grün = nichts; immer flache Fläche ist langweilig")**:
  `makeLandscape(THREE, core, N, { flat: [[x0,z0,x1,z1],…], marsh, river, lake, farms, groves, windmills })`
  (`engine3d/landscape.js`) keeps the set areas flat and surrounds them with rolling hills rising toward the horizon,
  farms (fields, barns, haystacks), groves, windmills, a real marsh (water in terrain hollows, reed clumps, cattails, snags,
  lily pads, mist), a river with banks, an animated lake/sea with beach, and three haze-faded ridge rings. Use `LS.y(x,z)`
  to put props on the ground. Set `cam.far` and the fog far plane to about 2600 so the ridges show. Every aerial or crane-up must show
  this world: never let one end on a flat colour plane.
- **Life in the city**: traffic on lanes the camera never crosses (horses with trotting legs, rolling wheels), extras of
  both sexes (`person({dress, apron, hat:'bonnet'})` = hoop skirt + bonnet), waving flags, chimney smoke, birds.
- **Camera smoothing**: average the spline over ±0.45 s with a Gaussian kernel (13 samples). It eases every start and stop,
  so there are no whips. Hold each beat about 1 s before the next move.
- **AO**: `export async function setupPost(core)` in world.js (page.html calls it) inserts a GTAOPass after the render pass.
  It gives contact shadows under awnings, in doorways and at the feet, and costs about 30% render time.
- **ONE-TAKE episodes (S10, user: "nicht immer cutten, 1 Kamera die in die nächste Szene rübergeht")**: build ONE continuous
  set in story order along one axis (S10: a 300 m street with marsh → mud → sewer → stairs → block → hotel → rail yard),
  render ONE shot `[{start:0, fn}]` with a global `camPath` over the whole timeline, and stage each beat's cast only while
  the camera is near it (`near(t,a,b)`). The sun follows the look target, and the shadow frustum grows with distance.
  A flash-forward hook is fine: crane away over the roofs and fly back to the start of the street.
- **Look (S10 critic: "beige haze = AI slop")**: clean daylight (white sun ~55° high, cool hemisphere, blue sky dome), light fog
  (density ≤ .0009, aerials ≤ .0004), bloom ≤ .15, shop/window emissives × .35 in daylight, a per-beat grade table (`LOOKS`)
  with visible shifts (cool swamp, warm work, crisp block, golden hotel, warm finale). Texture the side and back walls too
  (brick/plaster with metre-true repeats); never leave a flat-colour wall in frame.
- **Show the physical change, don't narrate it**: a lifted building needs a visible gap + cribbing + jacks AND an unlifted
  neighbour or a ground line in the same frame (wide, side-on, ~12 m out), held for ≥3 s.
- **CAMERA = LONG TAKES (user keeps asking: "Kamerafahrten statt immer neue Shots")**: use `camPath(keys, rel?)` in world.js
  (centripetal CatmullRom through `[t,[pos],[look],fov]` keys, ease in on the first segment and out on the last). One
  shot per story beat of 4–8 s with 3–7 keys: crane from a high, far wide shot down to the actors; orbit from behind
  to the faces; pull back and crane up for reveals; tracking relative to a moving vehicle (`rel = t => vehiclePos(t)`).
  Target: at most ~18 shots per minute, every one of them moving, and at least 4 wide shots from >25 m away.
### 5. Sets (`episodes/<ep>/sets.js`, pattern = S03)
- Each location is a Group far apart (e.g. origin, [60,0,0], [0,0,200], [0,0,400], [0,0,-700]); `use(name)` toggles
  visibility + per-set LIGHT table (sun pos/colour/intensity, hemi, fog). Return `{…A objects, use, update, bindLights}`.
- Build rich: textured floor/walls (TX.woodPlanks, canvasTex wallpaper), 6-10 props per interior (P.bookshelf, chair,
  globe, candle, curtains …), something glowing/animated in every set (flames, aurora shader, lamps), sky dome
  (canvas gradient + stars) + layered low-poly hills/peaks (flatShading cones) outside. Signs/screens = MeshBasic.
- Cards: `card(h)`, `hgt`, `role`, `name` unique, child of its set group; store `home`.
- **Exteriors (user: "outside often a lot is missing") — never a flat plane + sky.** Use `engine3d/nature.js`
  (`const N = makeNature(seed)` in buildSets, `N.update(t)` in sets.update): `N.terrain` (rolling vertex-coloured
  ground with a flat zone for the action; returns `y(x,z)` — put cards/props on it), `N.grass` 6-12k wind-swaying
  tufts (exclude roads/work areas AND the camera paths: tall grass in front of the lens hides everyone), `N.flowers`,
  `N.rocks`, `N.bushes`, `N.reeds`, `N.ridges` (2 rings of hills fading to the haze colour), `N.clouds` (3D, drifting),
  `N.birds` (flapping), `N.ocean` (animated waves, optional foam ring), `N.sky` (gradient + sun glow), `N.add(obj, fn)`
  for anything else that moves (surf lines, smoke, flags). Each exterior: terrain + grass + ≥2 of flowers/rocks/bushes
  + ridges + clouds + birds + 1 moving element. Pass `amp` to terrain when a custom height function has big heights
  (it scales the colour bands). Recipes: S05 sets.js (slope, island, quarry crater, coast village, grass road).
- Big props as **extruded side profiles** (`THREE.ExtrudeGeometry` of a profile polygon, see S05 `moai()`) read far
  better than stacked boxes (boxes = "cardboard" look); give stone a canvas texture with speckles.
- Keep cameras INSIDE rooms: interior radius ≥ camera distance (MS at fov 44 ≈ 2.4 m from the face). Octagon walls are
  boxes → a camera outside sees a beige wall.
- Use `noOutline` (userData) on sky, glow, shader, decal meshes.
### 6. World (`episodes/<ep>/world.js`, pattern = S03 — copy the whole header/helpers block)
- `K = { key: word('scene.beat','prefix', n) }` for every word anything reacts to. Never hardcode seconds.
- `shot(start, (T,t) => { reset(t,'set'); …acting…; runCam(rig,T,…layers); post(t,'vfxGroup'); return {focus, fx} },
  {name, cut?, fx?, travelBack?, travelArc?})`. Start = word − 0.1…0.25 s. `scene.updateMatrixWorld(true)` right after
  buildSets (positions are read at module load).
- **reset() must restore EVERY card** (position=home, rotation 0, scale ±1) — CA.act ADDS rotation/scale each frame;
  a card you forget accumulates and ends up lying flat. Also reset every animated prop.
- **Shot rhythm (measured on refs):** a new framing every 2.5-3.5 s → ~18-22 shots per minute; camera never stops
  inside a shot (dolly/push/flyTo/chain/orbit, `R.handheld` always on). Same-set boundaries become camera TRAVELS
  automatically (block at file end: `travel = g<1.3 ? .4 : clamp(.3*g,.35,.7)`; it only fires when `SETOF(name)` of
  both shots is equal — **edit the SETOF shot-name→set map for every new episode**); location changes dissolve (13 f);
  hard cuts for inserts/impacts/punchlines (`cut:true`). core.composite rejects a travel when the two views face
  opposite ways (→dissolve); if a travel still flies through a wall or face, set `travelBack: 0` or make it a cut.
- **Acting (refs, 10 fps study):** poses/expressions change ON the key word and snap in 2-3 frames (charanim does
  anticipation + overshoot + blink automatically on every change), then HOLD with life (idle sway + weight shift are
  automatic). Give every character a reaction on each stressed word: expr change, `hop:{t0,h}`, `shake:{t0,t1}`,
  `lean`, `talk: TALK` for the "speaker", `gaze` toward the event. Props act on the key word too (door opens, egg
  pops, lamp lights). Background people react staggered (0.07 s × index).
- **Towns + framing (user S07: "backgrounds often empty, little texture on buildings, few details; characters not
  properly in the shot; camera should go BEHIND the person so something new appears in front of him")**:
  - Streets: `engine3d/city.js` (`const C = makeCity(THREE, core, seed)`, `C.update(t)` in sets.update):
    `C.row(g,{x0,x1,z,side,floors,styles,gaps})` lines a street with joined, textured buildings (facade texture with
    framed windows, reflections, curtains, shutters, rails + 3D cornices, iron balconies, mansard roof + dormers +
    chimneys, lit shopfront with sign + striped awning); `C.building` for hero facades (hotel, police); `C.street`
    cobbles + paving + kerbs; furniture `lamp tree kiosk morris cafe bench flowerBox sign`; `C.car` (1920s), `C.pigeons`,
    `C.eiffel({H})` lattice tower. Fill the vista END of every street (a landmark, a park, a ring of background
    buildings) — never sky at the end of a street. Walkers on both sidewalks (deterministic wrap in x), cars on lanes.
  - `DR.passBehind(subj, target, t0, {r, h, h1, side, dur, fov, fov1, shoulder, lookMix})`: start on the face, swing
    round to over the shoulder and reveal the target (tower, Poisson, Capone, police door). Pick `side` so the arc
    passes the OPEN side (street, room centre), never through a wall. Use it in ≥4 shots per episode.
  - `runCam(rig, T, keep, opts)` → `DR.keepInFrame(cam, keep, {x, y, maxFov})` re-aims/widens the camera so the listed
    cards (and Vector3 targets) stay inside the safe box (heads above the caption band). For reveals pass
    `extra: [V(target top)], extraW: (t - K.word + .7) / .8` (blended in; NEVER switch keep lists, the camera snaps).
    Every shot gets a keep list.
  - `node render3d.js <ep> --framecheck` (no images, ~2 min): lists every big card whose head is cut, at the frame edge,
    in the caption band, or hidden behind geometry (raycast). Run it after every stills round; extras at the edge are
    OK, principals are not.
- **Body + face motion (user S07: "better leg/arm movement, more and smoother, more facial expressions")** — the
  engine does most of it; the episode must USE it:
  - Legs: any `walk:{..}` now drives an 8-phase gait (`g0-g7` walk, `r0-r7` run with knee lift, toe tilt and a flight
    phase). With `pose:'idle'` the arms swing opposite the legs (run = bent pumping arms) automatically. Runners keep
    `pose:'idle'` unless the beat needs a gesture (`cheeks`, `raise`); `walk.classic:true` restores the old 3 frames.
  - Arms: every authored pose change gets a 4-frame eased in-between with overshoot (`A>B.k` keys, `tween:false` off).
    Cyclic arm loops: `wave` always flaps; `pump:{hz}` makes raise/point/fists/clap/gesture/shrug/laugh oscillate with
    their partner pose (POSE_CYCLE in cast.js: raise2, point2, fists2, clap2, gesture3, shrug2, wave2); a talker on
    `idle` gets auto gestures on stressed words (`gest:false` off) and gesture/point/shrug loop while talking.
    Give each principal ≥1 pose change per shot and a `pump` on excited beats (cheer, point at the car, clap).
  - Faces: 18 expressions. Classic: neutral happy laugh smug angry worried sad sleepy shocked. New (lowpoly): excited
    (sparkle eyes, open grin, stars), surprised (round eyes, small o), scared (tiny pupils, clenched wobble mouth,
    sweat), determined (lids down, tight mouth), exhausted (droopy lids, tongue out, sweat both sides), dizzy (spiral
    eyes that spin, orbiting stars), suspicious (slit eyes, cocked brow), proud (closed smiling eyes, sparkle),
    disgusted (squint + wavy mouth). Talkers flash brows on stressed words (`brows:false` off). Pick the most
    SPECIFIC face per beat (runner = determined → exhausted, poisoned = dizzy, caught = scared, winner = proud) and
    mix 2-3 faces in crowds (`expr:['excited','laugh','happy']`) — never one face for a whole group.
  - Crowds: crowdAct pumps arms in time with cheering hops and lets idle crowds fidget (idle/hips/think/gesture every
    2.5-5 s); crowd cards run in `lod` mode (3-level blends, 2-frame tweens, lite blinks).
  - Check new card art first: `node .claude/skills/cartoon-short-studio/scripts/cards_sheet.mjs out.png <role>...`.
  - Texture budget: S06 went 513 → ~1150 looks; core.js builds textures lazily, one worker page peaks ~5 GB — OK for 4 workers
    at 16 GB only in 20 s chunks (LESSONS 38). Check `cards N` in the `--still` output; if > 1600, give big crowds `lod` + fewer expr mixes.
- **Reference study (user S08: "learn everything from the refs — camera, building, figures, transitions, faces")**
  — read `references/REF_STUDY.md` once per episode. Rules that moved the critic scores most:
  - Shot grammar quota per 10 s: 1 macro/insert, 1 low hero (lens .3-.6 m, sky behind), 1 aerial/high or POV;
    helpers in S08 world.js: `lowHero(target,{d,yaw,h,lookY})`, `macro(point,{d,yaw,fov})`, binocular `mask`.
  - Default = hard cuts (`shot(..., {cut})` defaults to true in S08); travels only within a set.
  - Per-mood grade + card tint table (S08 world.js `GR` + sets `LIGHT.tint`): day / dusk / night / dawn / interior;
    the sun is placed RELATIVE to each shot's target (`reset(t, light, at)`), low (elevation 10-35°) for long shadows.
  - War-era kit: `engine3d/military.js` (`makeMil(THREE, core, TX)`): sherman({inflatable}) with inflate(k)/wobble(),
    halftrack({speakers}), truck, cannon, bulldozer, bicycle, boat, tent, sandbags, crate, jerrycan, easel, compressor,
    hose, radio, lantern (glow + flicker light), stringLights, pennant (waving), folder (animated TOP SECRET stamp),
    hedgerow (bocage), farmhouse (stone texture), haystack, fence, appleTree, poppies, bunker, wire, tracks (tread
    decals with reveal(k)), paper(w,h,draw) explainer boards + `inkLine`/`inkText` (stroke-by-stroke drawing).
  - Cast added: guard gi1-4 sarge painter designer radioman general cyclist1/2 scout scout2 villager spy; hats m1
    (net, m1gen stars) stahl garrison headset flatcap; costume `fatigues` (pockets, belt, stripes, medals).
  - Sky: dome `depthWrite:false` (else lookfx hazes it grey), ≤9 small painted clouds.
  - Premium card light (core.js `cardLight`): every card gets a lit side / shadow side (shade ~.16) and a warm rim on
    the sun-facing silhouette; the episode's post() sets `cardLight.dir` from the sun direction in screen space and
    `rim` stronger when back-lit (S08 world.js post()). Set `rimCol` to the set's sun colour; paper inserts: rim 0.
  - `engine3d/shotkit.js` (`makeKit({ core, R, VFX })`) bundles the S08 helpers for new episodes: lowHero, macro,
    grade(row), cardLight(sun, L) for post(), binocular mask + placeMask(), ghost(objects) → flicker fn, bounce, punch.
  - Process: follow `references/CRITIC_LOOP.md` (render → 2 fps frames → critic agent → top-8 fixes → render).
  - Poses added for specific beats: `salute`, `listen` (hand cupped at the ear), `shush` (finger on lips), `flex`.
    Use the most specific gesture per beat (scout hears → listen, 1,100 men → salute, "very strong" → flex).
  - Review loop: stills → critic agent compares with ref frames → fix top-10 → repeat (3 rounds) → render.
- **Camera tools** (`engine3d/camrig.js` as R): `R.frameAt(point,{size,frac,fov,yaw,dy,screen})`,
  `R.frameChar` via the world.js helper `fc(pos,h,{size:'mcu'|'ms'|'cu'|'fs'|'ws', yaw, x, eyeY, height, fov})`, `dolly({from,look,fov0,scale,dur,ease})`, `flyTo(A,B,{dur,ease,drift})`,
  `chain([{at,rig}])`, `orbit({center,radius,a0,a1,…})`, `state(pos,look,fov)`, layers `R.dutch(t,ang,t0,dur)`;
  VFX.applyCam(cam, VFX.screenShake(t,[hits]), VFX.zoomPunch(t,t0,{amount})). yaw = bearing of the camera around
  the point (0 = +Z side). Composition: subject eyes at ~.3-.36 of height, keep the caption band (y≈.70-.74) clear
  of faces, foreground prop or OTS head in ~1/3 of shots, no big faces < 1.9 m from the lens unless intended.
- **VFX** (word-keyed, module level, with `group` = the shot's post() group): VFX.impactBurst(t,pos,{scale,sparks,
  sparkColor,puffs,flash,normal}), emphasis(t,pos,'shock'|'exclaim'|'question'|'sweat'|'anger'|'stars',{size,dur}),
  cartoonSmoke, speedLines, screenFlash, ambient('motes'|'embers'|'snow'|'rain',Box3,{n}). Flames: P.addFlame(group,
  x,y,z,h) (sets.update() flickers them via userData.h).
- **Camera with intent (user S06: "camera moves can still get better")** — `engine3d/director.js` as DR:
  `DR.follow(getPos, t0, {offset, offset1, look, lead, dur})` tracks anything that moves (runner, car, dog, statue;
  getPos(absT) → world Vector3; offset→offset1 swings the camera round the subject while tracking),
  `DR.arcMove(A, B, {arc, rise})` curved glide (parallax instead of a straight slide), `DR.revolve(center, {r, r1, h,
  h1, a0, a1})` spiral orbit (reveals, two-shots, finales), `DR.speedRamp(rig, {at, dur, factor})` whoosh-in then
  glide. Per episode aim for ≥4 follow shots on moving subjects, ≥4 arcs/revolves, ≤1/3 plain dollies, 1 speed-ramped
  reveal, 1 whip (chain + 0.3 s flyTo) on a "spotted/look!" beat, 1 big crane/revolve finale. Keep follow cameras
  INSIDE fences/corridors (fence between lens and subject = blocked shot) and never path a camera through a vehicle
  (arc from ahead to behind at ≥4 m lateral). post() hides cards < 1.2 m from the lens (no giant face pops).
- **Word details (user S06: "small details when the narrator says something, more VFX")** — every noun/number/verb
  the narrator stresses gets a 0.6-1.4 s pop at its world position (module level, group = shot): `VFX.iconPop(t, pos,
  'coin'|'bolt'|'heart'|'drop'|'clock'|'bulb'|'check'|'cross'|'fire'|'apple'|'sun'|'medal'|'flag'|'car'|'dog'|'skull'|
  'note', {size, ss})`, `VFX.label(t, pos, 'TEXT' | '', {count:[0, 25], suffix:' MILES', ss})` (numbers count up),
  `VFX.ringPulse`, `VFX.confetti`, `VFX.dustTrail(t0, t1, getPos)` behind anything moving on dirt. Pass `ss: 10`
  (constant screen size) so labels stay readable at any distance; label width = 4×size — keep size ≤ .9.
  Density target: ~1 word-detail per 1.5-2 s of narration, plus emphasis icons on reactions. Grade tricks for
  states (S06 "hallucinated": tint/sat wobble per frame in that shot).
- **Crowds (user S06: "more figures so it isn't lifeless")** — `DR.crowd(core, parent, {n, area|ring|line, roles,
  h, y, seed, prefix})` makes varied cards (add them to CARDS); `DR.crowdAct(act, cards, t, {expr:[..], cheer, hopAt,
  pose})` gives staggered reactions / periodic cheering hops. Fill distant stands with instanced body+head blobs that
  bounce when `cheer` (S06 sets.js stadium). Every exterior shot should show ≥3 people or animals unless it is a
  deliberate lonely beat; background people react to the beat word (stagger .07 s).
- **Look rules (from reviews):** palette shifts per story beat (cool → warm → dusk/night; no two adjacent shots
  with the same grade+scale), ≥1 rest shot ≥3 s, no shot < 1.15 s, contact blobs on every card (post() helper),
  saturated skies with clouds/stars, ≥1 light source or glow per frame, faces never in the caption band.
- Grades per set (LOOK table: exposure, contrast 1.12-1.16, sat 1.28-1.36, vignette .22-.32, tint); bloom .4/thr .95;
  raise bloom only for HDR emissives (flares, lamps). fx presets: interiorWarm | exteriorDay | night | off.
### 7. Look-check loop (stills)
`cd studio/engine3d && (test -d node_modules || npm i) && NODE_PATH=$(npm root -g) node render3d.js <ep> --still shots`
(3 stills per shot: start/mid/end → `episodes/<ep>/stills/t12.40.png`; `--still 12.4,45.4` for chosen times;
`--list` prints SHOTLIST with cut/travel per shot) →
`scripts/sheet.sh studio/episodes/<ep> sheet.jpg 9 all` (start/mid/end of every shot; omit `9 all` for mids) → read ONE image. Fix by checklist (`references/LESSONS.md` §Traps)
then re-render only the changed times (`--still 12.4,45.4`). 2-3 rounds are normally enough.
### 8. Sound
- `cues.json`: `sfx` list of `{word:"scene.beat:prefix#n", off, sfx, gain(.25-.6), dur?, _why}`; generate it with a
  small Python script (pattern: `references/LESSONS.md` §Cue generator) so repeated sounds (telegraph ticks, steps)
  follow the same deterministic pattern as the animation. Synth names (engine/sfx2.py `sfx()`): boom shatter slam whoosh
  whoosh_down riser clang thud crack pop pop_big boing press sizzle rewind fail chime notif clunk reelstop ting tick
  tick_loop desat sparkle steps run_steps bubbles counter reel clockspin laughs impact rubble bloop clink swish
  waves wind rustle furnace drone crackle_rise murmur (beds like waves/wind take `dur`). Workhorses: tick, whoosh, pop, sparkle, impact, sizzle,
  crack, boing, chime, riser + one ambience bed per location; ~1-1.6 cues/s, never stack >3 at one word. `fx_gain` 1.0.
- Music bed (refs: continuous from frame 0, ~20 LU under voice, never sad, pizzicato/marimba/glockenspiel, louder in
  the last 4-5 s): search `https://api.openverse.org/v1/audio/?q=pizzicato&license=cc0,by&page_size=20&source=
  freesound` (freesound CDN downloads work; jamendo blocked; upload.wikimedia.org rate-limits 429 for hours). Prefer
  tags playful/mischief/quirky/curious; check 2-4.5 kHz presence ≥ -22 dB rel. full band (phone audibility).
  `python3 -I scripts/music_bed.py track.mp3 assets/openverse/<name>.flac DUR [--gapless]` → `music_bed` block
  `{file, lu_re_voice:-19, duck_db:2, tail_s:5, tail_db:4, fade_out:.4, hpf:160, peq:[[2500,3-4,.8]], level:.3}` —
  all read by engine/audio.py: lu_re_voice = bed loudness vs voice, duck_db = dip under speech, tail_* = lift over the
  last seconds, level = slow leveller (0-1) that fills quiet gaps of staccato tracks.
  Credit in `studio/ATTRIBUTION.md` + `episodes/<ep>/credits.txt` (even CC0).
- `python3 engine/audio.py episodes/<ep>` → mix.wav (bed should report ≈ -20 LU re voice).
### 9. Render + QA + deliver
1. Full render in background: `node render3d.js <ep> --workers 4` (pages are recycled every 150 frames: ~20 min for
   60 s since S07; before that pages bloated and the same render took 2-3 h or crashed).
2. `python3 scripts/qa_scan.py episodes/<ep>/video_noaudio.mp4` → inspect every SPIKE (not steps/cuts) with a 5-frame
   strip. Fix the cause, re-render only affected ranges (whole shot + its travel window), `scripts/splice.py`.
3. Mux: `ffmpeg -i video_noaudio.mp4 -i mix.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p
   -af "volume=-2.4dB,alimiter=limit=0.84:level=false" -ar 48000 -c:a aac -b:a 192k -shortest out/<ep>_SHORT.mp4`;
   check `ebur128` I = -14.0 ±0.3 LUFS (adjust the volume dB). Never cap the bitrate.
4. 4K: `-vf scale=2160:3840:flags=lanczos -crf 18 -c:a copy`. SendUserFile both (display attach), update
   `studio/HANDOFF.md`, commit + push. Report in German with the music credit.

## Review (only when asked to polish; cheap version)
Build `review/` in the scratchpad (stills, sheet, a 8 s clip, mix.wav, script/timeline/cues, a CONTEXT.md like
`studio/review/CONTEXT.md` + paths to the user's ref videos). Launch 3 Sonnet agents in parallel, each owning topics:
(a) characters-design/integration/animation, (b) lighting/world/composition/vfx, (c) camera/story/captions/sound.
Ask each for `topic: SCORE x/10` lines + ≤150-word top-5 fixes. Apply the cheap high-impact fixes, re-check stills.
Typical first-round scores of this pipeline: 7/10 across topics; the levers that moved scores: card bug fixes,
stronger idle/anticipation, saturated skies, travel camera, removing occluders.

## Hard rules
Original characters/stories only; never copy ref shots or name the ref channel; refs are private study material
(never commit ref frames/videos). Facts must be accurate. Music CC0/CC-BY only. No sad music. Keep the low-poly look.


### World outlines (S08 round 17)
Every episode should `export const OUTLINE = {...}` from world.js (see LESSONS 73). Without it, distant props lose their ink lines.
