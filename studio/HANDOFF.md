# Handoff: S01 "The Glass Drop That Survives a Hammer" (v4 → v5)

## Channel and style
- English YouTube Shorts in the style of "Ricks Clips": 2D cartoon cards in detailed, stylized 3D worlds; history and science stories; about 60 s, 9:16.
- Original characters, worlds and wording only. Facts must be accurate.
- The user writes in German. Reply in German.
- Commit and push to branch `claude/keen-davinci-m6izt7`. No PRs.
- Never commit files over 100 MB (`out/*.mp4` is gitignored).

## Pipeline
- **Pictures:** three.js 0.170, headless Chromium/SwiftShader.
  - Render: `cd engine3d && NODE_PATH=$(npm root -g) node render3d.js s01_glass_drop --workers 4`
  - Gives `episodes/s01_glass_drop/video_noaudio.mp4`. A full render takes about 15 min.
  - Stills: `--still t1,t2` writes to `episodes/<ep>/stills/`.
  - If `engine3d/node_modules` is missing: `cd engine3d && npm install`.
- **World:** `episodes/s01_glass_drop/world.js`, with sets in `sets.js`. Modules in `engine3d/`:
  - characters: `cast.js`, `charanim.js`
  - the drop: `rupert.js`, `glass.js`
  - effects and camera: `vfx.js`, `camrig.js`, `grades.js`
  - look: `textures.js`, `lookfx.js`, `stylize.js`, `props.js`
- **Voice:** final Gemini TTS voice "Fenrir" (Google AI Studio), already in `episodes/s01_glass_drop/voice.wav`, which is committed.
  - `timeline.json` has real ASR word timings. Duration is 58.10 s, padded so the cut lands 0.26 s after "pinch".
  - Do NOT regenerate the voice. The Gemini key is not in the repo.
  - `engine/tts_gemini.py` is only the post-processing step.
- **Audio:**
  - `cues.json` is the corrected cue list: SFX median −13 dB re speech, the burst at +5, no end sting.
  - `engine/sfx2.py` holds the synthesized SFX.
  - `engine/autocue.py` is the auto-cue tool. Do not re-run it over cues.json.
  - Build the mix with `python3 engine/audio.py episodes/s01_glass_drop`, which writes mix.wav.
  - Mux, from the episode dir:
    `ffmpeg -y -i video_noaudio.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -af "volume=-2.4dB,alimiter=limit=0.84:level=false" -ar 48000 -c:a aac -b:a 192k ../../out/s01_glass_drop_SHORT_v5.mp4`
  - Target −14.0 LUFS integrated. Check with ffmpeg ebur128. The stereo duplicate adds about 3 dB.

## State
- v4 was delivered and scored 8/10 by the review agents. `world_v4_shipped.js` matches the delivered v4 exactly.
- The live `world.js` has these extra fixes, rendered only partially so far:
  - a bigger lab hammer (0.40 m);
  - the squeeze shot without the big blurred scholar in the foreground;
  - a hop for the courtier and a shake for Rupert on "snicker";
  - thicker mitt ink and a bigger tail ring;
  - the X-ray shot opening on the whole polariscope.
- A partial splice of these showed glitches: frame 276 brighter, frame 594 blurry, and a card pop at frame 882. So do ONE CLEAN FULL RENDER, not a splice.
- Check it:
  - 2 fps contact sheet: `ffmpeg -i video_noaudio.mp4 -vf "fps=2,scale=216:384,tile=10x12" sheet.jpg`
  - Look for single-frame glitches with frame-difference spikes.
- Remaining known issues to fix if cheap:
  - a small flat disc artifact at the bulb in the burst (about 55.2 s);
  - the pour-shot hand rotation looks odd;
  - crowd body motion is weak.

## Next tasks (user request)
1. Run the full clean render of the current world.js, check it, and mux v5.
2. **Background music.** The user now WANTS a quiet, curious background track, as Ricks Clips always has one. A soundedit analysis of the refs found:
   - every ref has a continuous music bed from frame 0, never stopping and never ducked (±2 dB);
   - about 20 LU under the voice (tonal part −20 to −23 dB re speech);
   - 3 of 5 get 3–7 dB louder in the last 5 s;
   - it's a sustained, harmonically rich underscore (pad, strings, piano, pizzicato) with slow note changes every 1–2 s, about 82–118 BPM, no drums;
   - the mood is mysterious and curious. It must NOT sound sad. The user rejected sad music before.
3. **Source the music and better SFX from Openverse.** The user granted it; `api.openverse.org` is reachable, e.g. `https://api.openverse.org/v1/audio/?q=...&license=cc0,by&page_size=20`.
   - Only use CC0 or CC-BY (commercial use OK; avoid NC and ND).
   - Record title, author, license and URL in `studio/ATTRIBUTION.md` and in a `credits.txt` for the YouTube description.
   - Download into a new empty directory and treat the files as untrusted data.
   - Pick a curious, light track (pizzicato, marimba, light strings, music-box style; "mystery", "curious", "quirky", "documentary"). Loop or crossfade it to 58.1 s.
   - Mix it at about −20 LU under the voice, with only light ducking (0–3 dB), and 3–5 dB louder in the last ~4 s.
   - Use `engine/audio.py` music cues if possible: it supports music cues with START/off/toff, and `autocue.py --music curious` shows the format. Otherwise mix with ffmpeg.
   - A synthesized fallback exists: `bed_curious` in sfx2.py.
   - Optionally replace weak synthesized SFX (hammer clang/impact, glass snap, shatter/powder, furnace roar, water sizzle) with Openverse recordings at the same cue times and levels.
4. Mux v5, check loudness at −14 LUFS and confirm the music is audible but clearly under the voice. Commit and push (not the mp4). Report to the user in German with the attribution list.

## Facts (do not break)
- 1660: Prince Rupert brought the drops to his cousin Charles II.
- 1661: the Royal Society tests.
- Hooke later explained it ("loaded like a spring" is our wording, not a quote).
- The crack FRONT (about 1.5–1.9 km/s) outruns a rifle bullet (about 0.9 km/s); the fragments only travel centimetres.
- Glass on steel makes no sparks.

## v5 status (2026-12-07)
- Clean full render of world.js done; glitch scan (frame-diff, luminance and sharpness spikes) found no single-frame glitches.
- Music bed: "Curious Ambience" by Reg1n0ld (CC0), `cues.json` -> `music_bed` (−19 LU target, ~−20 LU after 2 dB duck, +4 dB over the last 4 s).
- Recorded SFX (CC0): anvil hits, glass burst and sizzle use `"file"` cues, matched to the synth version's loudest 50 ms.
- Credits: `studio/ATTRIBUTION.md` and `episodes/s01_glass_drop/credits.txt`.
- v5 delivered as `out/s01_glass_drop_SHORT_v5.mp4`: −14.0 LUFS, x264 CRF 20 with a 14 Mbit/s cap (~104 MB). The stream-copy master is 206 MB.
- Python deps for audio.py: `pip install soundfile scipy pyloudnorm`.

## v5b status (2026-12-07, supersedes v5)
- **Voice:** now Gemini "Algenib" (user pick), replacing Fenrir.
  - Brisk-pace take, made with the free-voice skill.
  - Built with `tts_gemini.py ... --maxp 0.15 --tempo 1.045 --natural`. The user preferred the raw sound, so there is no de-ess or presence lift; `--clean` is an alternative.
  - Padded to 58.34 s, ending 0.26 s after "pinch".
  - Parakeet ASR model: sherpa-onnx release `sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8` (set PARAKEET_DIR).
  - The Gemini key is NOT in the repo; the user supplies it per session.
- **Music:** "Sneaky Snitch" by Kevin MacLeod (CC BY 4.0, credit required). The user rejected the ambient track and wanted pizzicato.
- **Picture:** the user found v5 washed out. Fixes:
  - PNG frame grabs instead of JPEG q92;
  - part encode at CRF 12;
  - grain .012 (was .03) and sharpen .55 (was .4).
- **Delivery:** `out/s01_glass_drop_SHORT_v5b.mp4`: x264 CRF 16 slow with no bitrate cap (~111 MB), −14.1 LUFS. Do not cap the bitrate, because that made v5 look smeared.

## S02 "The Chess Machine That Beat Napoleon" (2026-12-07)
- **Story:** the Turk (Kempelen 1770 for Maria Theresa; Franklin 1783; Napoleon at Schönbrunn 1809, illegal-move anecdote marked "they say"; Poe 1836; hidden player on a sliding seat, magnets, lever, candle; destroyed by fire 1854, so 84 years). Fact notes are in `episodes/s02_chess_turk/script.json` → `meta.facts`.
- **Voice:** Gemini "Algenib" with the brisk storyteller style, `tts_gemini.py ... --maxp 0.15 --tempo 1.055 --natural`, padded to 58.0 s (cut 0.4 s after "player"). 205 words.
- **World:** `episodes/s02_chess_turk/sets.js` + `world.js`.
  - Sets: a rococo hall with the cabinet at the origin, ROAD (0,0,200), STUDY (60,0,0).
  - The automaton API is `SETS.turk`: `openDoor(i|'back', k)`, `cutaway(on)`, `spinGears`, `magnetPull`, `setLever`, `pieces`, `sqPos`, and the figure card `fig`.
  - There are 30 shots.
  - New cast roles in `engine3d/cast.js`: napoleon, empress, franklin, poe, showman, master, turk. They add a `turban` hat, a `kaftan` costume and `beard`, and S01 is unaffected.
  - Crowd cards within 1.9 m of the camera are hidden in `post()`, which avoids blurred giant heads.
- **Audio:**
  - `cues.json` has 68 synthesized SFX cues: median about −13 dB re speech, the reveal on "right" about −6 dB, and the sweep hits about −8 dB.
  - Music bed: "Investigations" by Kevin MacLeod (CC BY 3.0, credit in `credits.txt`).
  - Wikimedia rate-limits downloads (429): wait a minute and retry. incompetech.com is not reachable from the cloud container.
- **Render:** one clean full render with 4 workers takes about 60 min on 4 CPUs (the hall is heavier than S01). The first render had a brightness pop at 47.9 s because the camera flew through the candle-flame glow in the magnets shot. The candle was moved, and the second full render scans clean.
- **Delivery:**
  - `out/s02_chess_turk_SHORT.mp4`: 1080×1920, x264 CRF 16 slow, no cap, −14 LUFS.
  - `out/s02_chess_turk_SHORT_4K.mp4`: 2160×3840 lanczos, for upload.

## Next session: low-poly look + review loop (state 2026-12-07)
User request (German): characters get our OWN look = low-poly (rest of the style stays); ≥10 review agents compare our
video with the ref channel, we polish continuously, score 0–10 each round, repeat until EVERY topic is ≥ 9/10.
Save usage: compare with stills / short clips (`--from X --dur Y`), not full renders. Voice stays Gemini TTS
(user dropped ElevenLabs; its network secret holds only a key ID and is unusable).
- Done: `engine3d/lowpoly.js` (faceted polygon cards: facet overlay lit from upper-left, mitred limbs, hexagon hands,
  per-role head cut, red angry face). `cast.js` `setCastStyle('lowpoly')` switches it on; S02 `world.js` uses it.
  S01 and old episodes stay 'bean' (default).
- Round 1 was started with 11 Sonnet agents (read-only; one report each to `review/reports/<topic>.md`, first line
  `SCORE x/10`) but they all hit the usage limit before writing reports. Restart them in the new session:
  1. Rebuild the material in the scratchpad `review/` dir: `cd engine3d && NODE_PATH=$(npm root -g) node render3d.js
     s02_chess_turk --still shots` -> copy `episodes/s02_chess_turk/stills/*.png` to `review/ours/`; clip:
     `--from 22 --dur 30 --workers 4` (writes video_noaudio.mp4, 22–30 s) -> `review/clip_22-30s.mp4`; ours_sheet.jpg =
     middle still of each shot; copy script.json, timeline.json, cues.json. Context file: `studio/review/CONTEXT.md`
     (fix its paths to the new scratchpad).
  2. Topics: characters-design, character-integration, lighting-grade, world-detail (incl. style coherence of
     low-poly chars vs world), composition-depth, camera-transitions, character-animation, vfx-polish, captions,
     story-pacing (visual/edit fixes only, audio is recorded), sound-design.
  3. Apply fixes, re-render only affected stills/clips, re-run the agents (SendMessage-continue or fresh), until all ≥ 9.
  Then one clean full render, glitch scan, mux −14 LUFS, 4K upscale, send to the user, commit + push.
- Ref material: `~/.claude/skills/cartoon-3d-short/references/{frames,sheets,reports}` (installed by the env setup script).
- `episodes/s02_chess_turk/video_noaudio_bean_v1.mp4` (not committed) = the delivered bean-style render.

### Review loop status (after round 2, 2026-12-07)
Scores r1 -> r2: characters-design 7->8, captions 7->8, vfx-polish 7->7.5, story-pacing 7->7, composition 6->7,
camera 5.5->6.5, world-detail 6.5->6.5, animation 5.5->6.5, lighting 6->6.5, integration 6->6.5, sound 6->6.
Reports: scratchpad `review/reports/<topic>.md` and `<topic>_r2.md` (scratchpad, not durable).
Applied after r2: pupils 15x21, skin #F9C998 first tone, neutral brows, off-white stockings; captions chunk len<=12,
merge <=11 chars/2 words, pull up to .18 s; hook queen arcs .12 high with focus on it; napEnter slower; cheat3 low
'ms' from the other side; putBack flyTo ease.fly; Napoleon/Franklin talk; wall panels #9CCBB6/#E9D2A8; anisotropy 16;
sharpen .5; interiorWarm maxBlur 13; road golden-hour sun; bloom .38/.84/.6; coolFill .85; audio: de-ess −5 @6.5k,
−1.2 @4.2k, fx gain 1.1 + 4 dB @6.5k, bed peq 1.8k +8/4k +5, bed leveller (level .45), tail 5 s/+5 dB, fade 1.0.
Still open (largest gaps): ROAD set variety (layered hills/trees/sky, foreground bush), hall light shaping (window
shafts, floor pools), study warm lamp pool, more crowd spots + staggered crowd reactions, napoleon MCU repetition
(napEnter low full-body), clue plant at the doors beat (knock SFX + '?' emphasis on a courtier), orbit/crane shot,
card skin luma (+10 %), cool-dominant frames (~20 %). Dissolve stays 13 frames (measured on refs).

### After round 3 (scores r3: chars 8, captions 8, composition 7.5, animation 7.5, vfx 7.5, story 7, world 7, camera 7,
sound 7, lighting 6.5, integration 6.5). Applied after r3: crowd +6 spots, staggered crowd reactions (ph*.07 s) + blinks;
'?' clue on a sceptic at "clockwork" + quiet clunk SFX; captions pull ≤.26 s, lead .05 s; mouthAt open bias (env*.95+.1);
outline thickness 3.0 minAlpha .4 depthK .03 normalK .2; card colour 1.13; sat hall 1.16 / road 1.18; cool night study grade;
bloom threshold .9; 'famous' shot is now an orbit; putBack flyTo 1.0 s; bed peq 1.8k +10 / 4k +7, leveller .6, fx_gain 1.2.

### After round 4 (r4: captions 8.5, chars 8, composition 8, animation 8, camera 7.5, vfx 7.5, story 7, world 7,
integration 7, lighting 7, sound 7). Applied after r4: octagon eyes/pupils, head facets hi .38 lo .22, 1/3 of extras
smile, lighter skin palette (#FDD6AA lead), card colour 1.04 (1.13 bloomed close-ups), sat 1.24 hall/road, 1.16 inside/
study, study exposure .86 + lamp 7.5, sharpen .62, showman cycles gestures every 1.1 s with punch, doors shot yaw .7
(3/4 view), magnets fov 54/50 + key k 6, amused 'ms' yaw −.45, captions letter-spacing −2.2 / pull ≤.32, bed hpf 230,
leveller .75.
- 2026-12-07: delivered S02 v2 low-poly (clean full render, no single-frame spikes, −14.0 LUFS after mux at −2.6 dB,
  CRF 16 slow, 4K lanczos): out/s02_chess_turk_SHORT_v2_lowpoly(.mp4|_4K.mp4) (not committed). Round 5 was cut short by
  the usage limit (only story-pacing scored: 7). Next: resume the loop in a new chat after the user's go-ahead.

## NEXT CHAT – user brief (2026-12-07, verbatim intent, German original summarised)
Continue the review loop until EVERY topic is ≥ 9/10, in a new chat, with as little usage as possible but the best output.
The user's new demands:
1. **Change the music** (replace "Investigations"; its 2-4 kHz is empty, so it is inaudible on phones). Playful/curious,
   NOT sad, pizzicato liked, CC0/CC-BY only via Openverse (api.openverse.org), update ATTRIBUTION.md + credits.txt.
2. **Really study the ref channel's world building and animation**: which animation/gesture it uses on which words, how the
   characters move (acting beats per word, anticipation, holds), how the camera travels. Sources:
   `~/.claude/skills/cartoon-3d-short/references/{sheets,frames,reports}` (sheets = consecutive frames, motion.md,
   characters.md) + `studio/STYLE_BIBLE.md`. Derive general rules, never copy specific shots/characters.
3. **Fewer cuts / dissolves; the camera keeps moving to reach the next place** (continuous travelling moves through the
   same world between beats instead of shot changes; e.g. chain/flyTo rigs across several beats, whip-pans only as accents).
4. Animation currently looks "stumpf"/cheap: make it alive (word-synced gestures, anticipation/overshoot, secondary motion,
   weight shifts, walk-ins, reactions rippling through the crowd, props reacting), world richer.
5. Keep and refine our **low-poly character style**; whole look should feel like a 100-person studio made it, far above the ref.
Plan for the new chat: read this HANDOFF + STYLE_BIBLE + ref reports, pick the new music, restructure world.js into fewer,
longer travelling camera moves with word-keyed acting beats, re-render only stills/short clips while iterating, re-run the
11 Sonnet review agents (topics + CONTEXT.md in studio/review/; rebuild scratchpad review/ material), loop to ≥ 9/10,
then one clean full render, glitch scan, mux −14 LUFS (CRF 16 slow), 4K lanczos, send both files, commit + push.

## v3 progress (2026-12-08)
- **Ref motion study (5 new user-uploaded Ricks Clips videos, 10 fps sheets):** shot change every 2.5-3.5 s (ours was 1.9 s);
  inside a shot the camera NEVER stops (slow push/drift, fly moves between areas). Acting is pose-to-pose: poses/expressions
  SNAP in 2-3 frames on the key word (often with a blink), then hold with small life (sway, hat/prop secondary lag,
  sweat drops); props act on the key word (lid opens on "nothing"); yells = lean-in + big mouth; dissolves ~5-13 frames;
  over-shoulder shots with a big blurred foreground head are normal.
- **Continuous camera:** `core.composite` supports shot option `travel` (s): the camera flies from the outgoing shot's
  live framing to the incoming one (smootherstep, pull-back away from the subjects + arc, fov breath); world state
  switches mid-move with a same-camera blend. Rejected automatically (-> normal dissolve) when the two view directions
  oppose (dot < .25) so it never flies through characters. world.js: every same-set non-cut boundary travels (.7 s);
  dissolves only on location changes (road/franklin/poe). `runCam` calls `core.camHook`.
- **Alive acting (charanim.js, all episodes):** automatic snap-change overshoot + blink on every pose/expr change
  (history per shot+card, recorded in page.html's ordered dry pass -> deterministic), weight shifts every ~2.4 s,
  talkers dip/nod on narrator word onsets (stronger on long words). Crowd (sets.js): staggered snap reactions with
  squash, hop on shock, bounce on joy, idle 'chatting' leans.
- **Music:** "Short Pizzicato Song" by DanJFilms (CC0, freesound 529008), mischievous pizzicato + glockenspiel, re-edited
  seamlessly to 57.93 s (`assets/openverse/music_short_pizzicato_song_danjfilms_bed58.flac`, splice script logic in
  cues.json `_why`). Wikimedia upload.wikimedia.org returned 429 for >12 h; jamendo is blocked; freesound CDN works.
- **BLOCKER:** `episodes/s02_chess_turk/voice.wav` (Algenib) is gitignored and was lost with the old container. Need the
  user's WAV (upload) or a regenerated take (free-voice skill runs on the user's PC) + new ASR timeline. Visual work
  is word-keyed, so it adapts to a new timeline automatically.
- Next: review round (stills + clips), fix, full render, glitch scan, mix (`pip install soundfile scipy pyloudnorm`), mux.
- 2026-12-08: voice regenerated (Gemini Algenib, raw tempo slower -> `--tempo 1.135`, 3.53 w/s, padded to 58.64 s = 0.4 s
  after "player"); voice.wav now force-committed. Key is user-supplied per session (never commit; kept in scratchpad).
  Review round v3-r1 (3 bundled Sonnet agents): chars 7, integration 7, animation 6, lighting 7, world 7, composition 7,
  vfx 7, camera 7, story 7, captions 8, sound 7. Applied: stronger idle/anticipation, road set (blue sky, clouds, lower cam,
  card rotation accumulation bug fixed = lying-down cart cards), sat 1.34/1.36, bloom thr .95, cheat3 MCU, travel length
  scaled to shot length, fx_gain 1.0 and ticks/clinks -3 dB. Open (from reports): mitt hands/thicker outline on low-poly
  cards, hall upper walls (portraits/sconces), per-beat palette variety, merge sub-1.15 s shots at 28.9-33 s, ghosting on
  location dissolves.
- Delivered S02 v3: out/s02_chess_turk_SHORT_v3(.mp4|_4K.mp4) (not committed): clean full render, glitch scan clean
  (only the intended "swept" flash), -14.1 LUFS, CRF 16 slow, 4K lanczos CRF 18. Fixes after r1 not re-scored yet.

## S03 "The Day the Sun Sent a Telegram" (Carrington Event 1859) — delivered 2026-12-08
- Script/facts: `episodes/s03_sun_telegram/script.json` (194 words, sources in meta.facts). Voice Gemini Algenib
  (`--tempo 1.13 --natural`), padded to 60.45 s (0.45 s after "again"); voice.wav committed.
- World: `sets.js` = OFFICE (origin), OBS [60,0,0], COAST [0,0,400], CAMP [0,0,200], SPACE [0,0,-700], DYN [-80,0,0];
  aurora = animated additive ShaderMaterial curtains. `world.js` 21 word-keyed shots, travels on same-set boundaries,
  `travelBack`/`travelArc` per shot (core.composite). New roles in cast.js: carrington, operator(2), miner(2); hats
  tophat/visor/slouch in lowpoly.js.
- Audio: 96 synth SFX cues generated by a script (telegraph ticks = rising edges of world.js morse()); music bed
  "Celestial Journey Of Phaethon (Mythology, Pizzicato)" by younoise (CC0), last 60.6 s.
- Render: page.html renders at t+0.1 ms (an exact t=17.300 frame dropped the beach). Final was a full render plus
  re-rendered ranges spliced framewise (3.0-9.0, 14-21, 34.4-40.5, 40.5-47.2, 53.2-56.5 s); scan clean (only cuts and
  intended flashes). out/s03_sun_telegram_SHORT(.mp4|_4K.mp4) (not committed), -14.0 LUFS.
- Known weak spots (not reviewed by agents yet): dynamo insert is plain; camp "making breakfast" framing is tight.

## S04 "The Concrete That Heals Itself" (delivered 2026-12-08, made with the cartoon-short-studio skill)
- Story: Pantheon (largest unreinforced concrete dome) → modern concrete crumbles → white lime clasts thought sloppy →
  MIT 2023 (Seymour/Masic, Sci. Adv.): hot-mixed quicklime = calcium reservoirs; rain dissolves them, calcite seals
  cracks (2-week test) → Pliny NH 35.166 harbour concrete → callback in the Pantheon. Facts in script.json meta.facts.
- 6 sets (Pantheon, overpass, Roman site, lab, micro, harbour), 25 shots, 90 cues, music "bird on a fence" (CC0).
- Output (not committed): studio/out/s04_roman_concrete_SHORT(.mp4|_4K.mp4), -14.0 LUFS.
- QA fixes after the full render: harb1->harb2 travel went through the mole (now a cut), beam cylinder popped when
  the camera entered it (fade in end2), lean snap in lab3 (lean 5). Not reviewed by agents (usage).

## S05 "The Statues That Walked" (delivered 2026-12-09)
- Story: Rapa Nui moai: ~900 statues, carved in the Rano Raraku crater, moved up to 18 km without wheels/cranes/animals;
  islanders said they "walked"; visitors' sledge/log theory (sepia); Hunt & Lipo 2012 replica (3 m, 4.35 t, 3 ropes,
  18 people) walked by rocking; fridge analogy; D-shaped bases, forward lean, fallen moai along the roads; callback.
- NEW engine module `studio/engine3d/nature.js` (terrain, wind grass, flowers, rocks, bushes, reeds, ridges, 3D clouds,
  birds, animated ocean, sky) — answers "exteriors look empty". New hats feathers/sunhat/pith, 14 new roles.
- Moai = extruded side-profile model (sets.js moai()); walker() in world.js rocks objects on word beats (statue + fridge).
- Music "Curious loop" by BloodPixelHero (CC BY 4.0). Output (not committed): studio/out/s05_walking_moai_SHORT(.mp4|_4K.mp4).
- QA fixes: camera flew through the hero moai in slope2 (hero hidden there), vil1->vil2 travel past the elder (now a cut).

## S06 "The Craziest Race in Olympic History" (delivered 2026-12-09)
- Story: 1904 St. Louis marathon — Lorz rode 11 miles in a car and was nearly given gold; one water stop (Sullivan's
  dehydration "study"); dust from officials' cars nearly killed Garcia; Hicks won on egg whites, brandy and strychnine,
  half carried; Carvajal (lost money gambling, hitch-hiked, cut-off trousers, rotten apples, nap, 4th); Taunyane chased
  by wild dogs; 14 of 32 finished, slowest Olympic marathon.
- Engine additions: `engine3d/director.js` (follow/arcMove/revolve/speedRamp camera rigs + crowd/crowdAct),
  vfx.js word details (iconPop, label with count-up, ringPulse, confetti, dustTrail; `ss` constant screen size),
  nature.trees (round/pine/fruit). Roles: lorz, hicks, trainers, carvajal, taunyane, runners, sullivan, official,
  driver, ladies/gents/boy; hats boater + bowler. Car + dog models in S06 sets.js.
- Music "MM Project - 3 Old Marvel Player Piano" by RTB45 (CC BY 4.0). Output (not committed): studio/out/s06_*.
- QA fixes: hidden road cars in garcia/lorz1 (car flew through the lens in a travel), cuts at lorz1/apples, nap camera
  off the fence, whip lands on the car earlier. Known minor: a telegraph pole crosses the chase follow-cam briefly.

## S06 v2 — motion pass (2026-12-09)
- User: "better leg/arm movement, more and smoother, more facial expressions; put it in the skill".
- Engine: 8-phase gait (g0-g7 / r0-r7) with knee lift, toe tilt, flight phase; idle arms swing/pump with the legs;
  eased 4-frame pose tweens (`A>B.k` keys); cyclic arm loops (wave, `pump:{hz}`, talk gestures); brow flash on
  stressed words; 9 new expressions (excited surprised scared determined exhausted dizzy suspicious proud disgusted);
  crowds pump arms with hops and fidget when idle (`lod`); lazy + LRU card textures.
- S06 re-acted with the new faces/pumps; 1157 looks. Full 4-worker render crashed twice (OOM) → rendered in three
  20 s chunks + concat (LESSONS 38). QA spikes identical to v1 (all intended cuts/whips).
- Output (not committed): out/s06_marathon_1904_SHORT_v2_motion(.mp4|_4K.mp4), −13.9 LUFS.
- Skill: SKILL.md "Body + face motion" block, LESSONS 34-38, scripts/cards_sheet.mjs.

## S07 — "The Man Who Sold the Eiffel Tower" (2026-12-09)
- Story: Victor Lustig sells the Eiffel Tower (1925, Hôtel de Crillon meeting, André Poisson, bribe, Vienna), tries
  again, escapes to the USA, cons Al Capone, Alcatraz. Facts + sources in script.json meta.facts. 196 words, 60.2 s.
- User asks addressed: richer backgrounds (new engine3d/city.js: textured facades, shops, street life, Eiffel lattice
  tower), characters properly framed (DR.keepInFrame v2 + render3d --framecheck), camera moves behind a character to
  reveal what is in front (DR.passBehind, 5 shots), faster rendering (page recycling: full render 850 s vs 2-3 h).
- Gemini key: the first key's project had no prepaid credits (HTTP 402); the user supplied a new key (scratchpad only).
- QA: two full renders found camera snaps (keep-list switching, point-lerp to a far target, a target behind the lens);
  all fixed in the engine (lessons 44-48); final = 3rd full render + 2 spliced shots, qa_scan clean except intended cuts.
- Output (not committed): out/s07_eiffel_con_SHORT(.mp4|_4K.mp4), −13.8 LUFS. Music: eyenorth (CC BY 4.0).

## S08 — "The Army Made of Air" (US Ghost Army 1944-45, final 2026-12-10)
- Episode `episodes/s08_ghost_army` (29 shots incl. 0.45 s cold open, 109 cues, 60.75 s, -14.0 LUFS). Out: `out/s08_ghost_army_SHORT.mp4` + `_4K`.
- New engine: `engine3d/military.js` (vehicles incl. inflatable sherman with inflate/wobble, half-track speakers,
  bulldozer + tread decals, camp kit, bocage hedgerows, stone farmhouse, paper explainer boards with ink drawing),
  WWII cast (GIs, general, radioman, cyclists, scouts) + hats m1/stahl/garrison/headset/flatcap, costume fatigues,
  poses salute/listen/shush/flex. `engine3d/shotkit.js` (lowHero, macro, grade, card light, mask, bounce, punch).
  core.js card light (lit side + sun rim on every card). vfx.js labels shrink to fit, are clamped to a title-safe
  box, and support tilt/bubble; screenFlash; cartoonSmoke "poof".
- page.html now merges `world.OUTLINE` (per-episode ink-outline options). S08 uses strong world outlines.
- Light keys `morning` / `golden` (warm sky dome + warm haze + grade) bookend the story; `day` is for exposition.
- Process: reference study + 28 critic rounds against the user's reference shorts. Scores: stills 5 → 7;
  video 7.6 → … → 9.5 → 9.56 → 9.62 → 9.66 (28 rounds). Each full render takes about 12 minutes (4 workers).
  See `.claude/skills/cartoon-short-studio/references/CRITIC_LOOP.md` and LESSONS 49-83.
- Known leftovers: the final wide is still a little small on a phone (every 2D zoom cropped a cyclist); faint
  outline shimmer on the lifted tank's road wheels.

## S09 — "The War Australia Lost to Birds" (Great Emu War 1932) — first episode with REAL 3D low-poly characters
- Episode `episodes/s09_emu_war` (29 shots, 113 cues, 58.77 s, -14.1 LUFS). Out: `out/s09_emu_war_SHORT.mp4` (+ `_4K`).
- New engine `engine3d/char3d.js`: procedural flat-shaded chibi PEOPLE (joint rig, pose keys with eased blends,
  geometric faces with eyes/brows/10 mouth shapes/blush, talk/blink, walk/run, hop/shake/laugh/recoil, hats incl.
  Australian slouch hat) and a 3D EMU (neck chain, cartoon eyes + lids, wings 'up'/'salute', run/peck/alert).
  See skill SKILL.md §4b and LESSONS 86-97.
- Sets (`sets.js`): wheat farm with weatherboard homestead, windmill, tank stand, gum trees, dune crest; earth dam;
  paddock track; army camp; explainer paper. Cheap merged-geometry CROWD emus (140) in world.js.
- Process: 8 critic rounds on full renders (5.0 → 5.5 → 6.0 → 6.5 → 6.8 → 6.9 → 7.0 → 7.2), final v9.
- Known leftovers: the salute pose barely reaches the brow (big chibi heads vs short arms; the right arm is stretched
  ×1.45 during the salute); emu wing salute is subtle; crowd emus are static silhouettes.

### S09 v12 (long-take rework)
Spline `camPath` long takes (17 cuts instead of 29), wide crane shots, a fuller world (tree belts, telegraph line, stooks, shed, barn,
termite mounds), funny proportions (long torso, legs .42, arms 1.42, hands 1.7, boots 1.8, neck stalk), hat lag, emu head bob.
Critic: v10 6.8 → v11 7.0 → v12 7.4. Open points: dam 28 s still has a lot of sand, the stat card is long, Meredith's camp is bare, shrug poses repeat.

### S10 The City That Lifted Itself (Raising of Chicago 1860), v5, critic 8/10
One continuous camera (no cuts) through a single 300 m street set (episodes/s10_raising_chicago). Optional polish: put lifters into the Tremont base shot (42–44 s), remove the barrel at 56 s, fix the crop at 18 s.

### S10 v12 (overnight polish, critic 8.5)
Landscape module (engine3d/landscape.js), horses + carriages, ladies (dress/bonnet in char3d), flags, GTAO (world.setupPost), smoothed camera (±.45 s Gaussian), critic-directed camera keys checked with a speed script. Remaining nice-to-haves: crisper sky saturation, more expressive crowd acting.
