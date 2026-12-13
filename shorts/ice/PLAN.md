# Ice King short - build plan v1 (Astra GPT-6.3 director plan, re-timed to the real voice)
Source: ChatGPT Work chat "Regiekonzept für Eisverkauf" (2026-12-13). Concept sheet: `.claude/skills/cartoon-3d-short/refs/astra_ice_v1/concepts_sheet.jpg`
(3 images: 01 giant ice block on dock next to tiny Tudor, palm + snow at once; 02 open crate cross-section, 6 ice blocks in golden
sawdust, shovel pouring, sawmill behind; 03 same as 01 with crown + gold sawdust/coins = loop). Use as light/composition targets only.

Voice: `voice.wav` (Gemini Algenib, cut gaps + atempo 1.05) = 63.24 s, `words.json` (faster-whisper word timings).
Render 30 fps (our standard), ~1905 frames (63.5 s). Voice from frame 0 (no silent pre-roll).

## Director idea
The ICE BLOCK is the 2nd main character: we follow it, watch it vanish, watch it survive the trip.
Colour motif: ice blue / turquoise vs warm wood / GOLD sawdust (sawdust has the same gold as the coins at the end).
Board must read as a miniature every 6-8 s (edge, table slats, scale).

## Board (ONE outdoor diorama on the garden table, ~180x120 model cm)
| where | place | details |
|---|---|---|
| back left | Boston 1806 | brick houses, chimneys, harbour, snowy roofs |
| front left | frozen pond | translucent ice, snow heaps, firs, sledge |
| left middle | sawmill | logs, water wheel, sawdust heaps, FREE sign |
| middle | Atlantic | turquoise water, small waves, brig (sails) - winding waterway across the board |
| front middle | HERO DOCK | big ice blocks, Tudor, space for explanation shots |
| front right | Martinique | palms, bright sand, market stalls, wooden jetty, empty shed |
| right middle | Havana / Charleston / New Orleans | 3 small port modules, each with an ice house (different architecture + colours) |
| back right | Calcutta | wide ghat steps, trading houses, market, several ships |
| behind Boston | prison | opening miniature building with bar front |
Snow rocks turn into sand + palms along the waterway (winter -> tropics). Sun fixed upper right ~35°, glints on water/ice/windows.
Blurred real garden, mountains, blue sky. Leaves in the foreground of some moves. Board edge = layered wood with brass details.

## Cast (our stick pieces on round bases, `stick3d.js`)
| piece | look | acting |
|---|---|---|
| Frederic Tudor | dark blue coat, YELLOW scarf, top hat (slightly crooked), teal base | very confident; completely slumped after failures |
| Bostoner 1 | brown waistcoat, tall hat, moustache | points + laughs |
| Bostoner 2 | dark red coat, round glasses | holds belly laughing |
| Bostoner 3 | grey clothes, newspaper | nearly tips off base laughing |
| newsboy | rust cap, beige waistcoat, oversized paper | jumps in, big grin |
| Martinique merchant | light shirt, green waistcoat, key ring | looks at ice, then at empty store |
| jailer | grey-blue uniform, oversized key | tired, no emotion |
| Wyeth (unnamed) + horse | brown work clothes, rolled sleeves; chestnut horse piece with harness | gives start signal, nod |
| Calcutta merchant(s) | cream robe, dark blue accents, ledger | sceptic -> amazed -> wants to buy |
Tudor faces: idea (brow up, grin, finger) / confident (half-closed eyes, hands on hips) / laughed at (side glance, shoulders up)
/ shock (big eyes, O mouth) / defeat (droopy lids, head+arms down) / thinking (brows together, hand on chin) / realisation (eyes
wide, snaps upright) / success (smug smile, lifts hat). Face change every 0.8-1.5 s.

## Shot plan (times = real voice)
| t (s) | line | camera | acting / props | SFX | overlay / transition |
|---|---|---|---|---|---|
| 0.00-2.26 | Why would anyone ship ice... | 0.5 ultra-wide knee height beside Tudor, fast push-in | Tudor amazed -> panic, points up at GIANT ice block on the hero dock; drop grows on the edge, palm reflected in it | ice crack at 0, glitter, scarf whoosh, drop | none; pan behind the ice |
| 2.44-5.56 | In 1806... whole town laughed | 24 mm half orbit round Tudor | Tudor proud -> irritated; 3 Bostoners point + laugh staggered | laughs, base clacks | wooden sign BOSTON · 1806; move through the crowd |
| 5.72-6.92 | Frederic Tudor is 23 | 65 mm face CU | straightens top hat, confident grin | cloth rustle, pop | "23" beside head; scarf leads on |
| 7.06-11.02 | He cuts ice... sails for Martinique | 0.5 at pond height -> 28 mm follow | saws ice -> frees block -> hands over coins -> waves from the ship | saw, ice chips, coins, sail flap | destination board MARTINIQUE; sail wipes camera |
| 11.20-12.44 | The newspaper writes, no joke | 85 mm macro, rack focus | newsboy jumps in, snaps paper open | paper snap, music dips | NO JOKE. printed ON the paper |
| 12.64-15.06 | ...slippery speculation | 50 mm side move over the paper | boy grins, Tudor slips on ice in the background | slip, flutter | SLIPPERY SPECULATION on paper; paper flies at lens |
| 15.24-18.32 | Three weeks later... nowhere to keep it cold | 0.5 on deck, then move to merchant | Tudor thrilled -> unsure; merchant opens EMPTY shed, shrugs | waves, gull, docking, hinge, empty room | 3 WEEKS LATER, sign MARTINIQUE |
| 18.54-20.74 | It melts away... $4,500 | 100 mm macro, fast pull-back | ice collapses in time-lapse, Tudor loses smile, coins fall from purse | melt, coin rain | -$4,500 red; last coin fills frame |
| 20.96-22.70 | By 1812, debtor's prison | 35 mm pull-back through bars | Tudor sits, crooked hat; jailer shuts door | metal slam (strong), keys, music stops briefly | 1812; crate slides in |
| 22.96-24.36 | Next he ships fruit packed in ice | 40 mm angled into crate | Tudor hopeful, lays fruit between ice | crate clack, ice rustle | lid opens |
| 24.70-25.68 | The fruit rots. | 90 mm macro, NO camera move once rotten | fruit discolours, fly lands, Tudor gags; hold reaction ~.2 s | squelch, fly, single low note, music out | short stillness |
| 25.82-28.02 | Wait, so how... | 0.5 slow 120° orbit | Tudor freezes mid-move, scratches head, looks sun -> ice | reverse suck, soft tick | question mark as a physical game piece |
| 28.14-29.44 | ice doesn't need cold | 85 mm macro rack focus | Tudor points at ice; blue snowflake sign flips away | glassy click | focus to ice surface |
| 29.44-31.50 | kept away from warm air | 100 mm cross-section slow approach | ORANGE heat waves hit bare ice, surface gets wet | airflow, drips | thin orange arrows, no text |
| 31.68-32.34 | Think of a picnic cooler | 50 mm slight top-down | Tudor shuts a mini cooler, smug brow | lid clack | cooler morphs into wooden crate |
| 32.54-38.14 | So Tudor stacks... sawdust. Free trash from the lumber mills | 65 -> 90 mm macro -> 28 mm | HERO EFFECT (below); Tudor realises + presents the heap | ice clicks, sawdust pour, bright chord | FREE at the sawmill; camera follows a flying shaving |
| 38.36-42.28 | A horse-drawn blade... harvest triples | 0.5 beside hooves, then crane up | Wyeth signals, horse pulls cutter, square grid appears in the pond ice, Tudor amazed | hooves, scrape, ice break | x3 on the crane up |
| 42.48-47.44 | ice houses in Havana, Charleston, New Orleans... cold drinks | 24 mm side move along the ports | 3 ice houses pop open one after another; pieces drink, surprised -> delighted | wood clack, ice in glass, slurp | HAVANA -> CHARLESTON -> NEW ORLEANS port signs |
| 47.66-52.62 | 1833... 180 tons... Calcutta, four months away | 0.5 at the bow -> 32 mm over water | workers load ice, Tudor checks list, waves ship off; calendar pages flip | ropes, ship bell, waves, calendar flutter | 1833 -> 180 TONS -> 4 MONTHS; sail leads to Calcutta |
| 52.78-53.86 | People there think it's a joke | 55 mm rack between two heads | merchant laughs sceptically, 2nd crosses arms | giggle, music thins | CALCUTTA |
| 54.02-55.74 | 100 tons are still frozen | 80 mm slow push-in then fast pull-out | crate opens, ice sparkles, eyes huge, jaw drops | ~.25 s silence (voice stays) -> BIGGEST crystal hit | 100 TONS; light flare across lens |
| 55.88-59.34 | richest market... Ice King | 0.5 hero orbit round Tudor | coins stack, the Bostoners from before applaud, crown lands on Tudor's hat | coins, applause, crown ting | ICE KING; camera sinks to the dock |
| 59.50-63.24 | Turns out... free sawdust | 70 mm on sawdust -> 14 mm = OPENING composition | Tudor presents sawdust; wind lifts shavings + scarf; notices the drop | sawdust, wind, glitter, ice crack starts | FREE price tag; scarf covers lens -> loop |

## Hero effect: golden sawdust cross-section (32.5-38.1 s)
cooler swapped for same-size wooden crate, front wall folds away -> 6 ice blocks slide together in 2 rows -> last block lands in
slow-mo (0.3x ~.25 s, crystals jump) -> golden sawdust (InstancedMesh 3-6k curved shavings, mixed sizes, NOT sand) pours into the
gaps -> top layer closes, camera nears -> orange heat arrows get weaker/slower IN the sawdust layer (some heat still gets through -
physically honest) -> rack focus blue ice core -> Tudor's knowing grin -> follow one shaving to the sawmill FREE sign.
Ice: bevelled box, transmission, slight roughness, trapped bubbles (must not look like blue plastic).

## Loop end
57.7 Tudor lifts hat (crowned) -> 58.6 camera to golden sawdust heap with coins -> 59.5 gust lifts shavings, ice block fully visible
again -> 60.4 Tudor spots the big drop on the block edge, smile drops -> 61.1 yellow scarf blows over the lens -> under it crown/coins/
sawdust gone, Tudor back in opening pose -> frame 0. Same camera transform start/end, same block/sun/palm/ship positions, drop
motion continuous across the loop, no black frame, last frame just before the opening pose.

## Captions
Word by word, our standard font (Segoe UI Black, H*.05, outline). Colour words: ice blue = ICE FROZEN COLD; gold = FREE TRIPLES
RICHEST KING; red = MELTS LOSES PRISON ROTS. Numbers live IN the model world (signs, paper, crate stencils), not as floating text.

## Sound
Real samples (reuse `shorts/molasses/sfx_dl/raw/` + Openverse CC0/CC BY), ~76 hits (list above). Key moments: ice crack at 0;
music dips for "No joke"; strong metal slam 1812; music out for "The fruit rots"; acoustic reset on "Wait"; deep satisfying last
block; ~.25 s silence before the 100-tons reveal; biggest crystal hit at the reveal; crown accent. Music ≥16 LU under voice (user),
approved tracks only (`references/MUSIC.md`), -14 LUFS.

## Astra's pre-emptive critique (check in our first render)
too much empty sky / figures too small; pieces static >1.5 s; camera always fast (keep explaining macros calm); whoosh on every move;
figures look too 3D; cities look alike; sawdust looks like sand; ice looks like blue plastic; board edge too rarely visible;
numbers competing with captions.
