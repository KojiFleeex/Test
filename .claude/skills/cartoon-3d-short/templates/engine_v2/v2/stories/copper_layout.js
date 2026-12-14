// copper_layout.js - SHARED CONTRACT for "Why Old Ships Wore Copper Pants" (copper sheathing, HMS Alarm 1761).
// Every copper*.js module imports coordinates + frame windows from here. Change only with the lead's OK.
// Frames = VOICE frames at 30 fps (story f; copper.js shifts the engine frame by PRE). Voice: shorts/copper/voice.wav (63.72 s).
// Word frames: /shorts_copper_words.json ([{w, f, e}]), mouth envelope /shorts_copper_talk.json (per frame 0..1).
// Units = model cm (outdoor.js: 1 unit = 1 cm of real table; a stick piece is ~1.8 tall on its 0.5-radius base).
// +X right, +Z toward the default camera / front edge, -Z back. Board ground y = 0 (quays, beach, yard), water surface y = WATER_Y.
// Ship convention (as iceworld.js): bow = local +Z, yaw = rotation.y = atan2(dx, dz)  ->  bow toward +X  <=>  yaw = +PI/2.
export const PRE = 3;
export const END = 1930;                 // story frames 0..END-1 rendered; frame END == frame 0 (seamless loop)
export const FPS = 30;
const PI = Math.PI;

// ------------------------------------------------------------------ the board (one outdoor diorama on the garden table)
export const BOARD = { x0: -70, x1: 70, z0: -52, z1: 62, tableY: -14 };   // plinth bounds; garden table top at tableY
export const WATER_Y = -0.55;
// region footprints [x0, x1, z0, z1]; the world builder fills them, nothing else puts buildings there.
// LAND: england (left), yard, hoistQuay (front middle strip), caribbean (front right), headland (tongue into the channel).
// WATER: hoistBasin, channel (middle band), the whole back half (fleet + saintes), the shallows in front of the beach.
export const R = {
  england:    [-66, -20, -48, 10],    // back left: grey stone dockyard town, storehouses, church tower, ropewalk, cranes; cool + grey
  drydock:    [-46, -16, 18, 46],     // left front: stone DRY DOCK pit (stepped walls, floor y = DOCK_Y), Alarm on keel blocks
  yard:       [-66, -46, 18, 58],     // far left front: carpenter's bench (plank macro), smithy with forge + anvil, timber stacks
  hoistQuay:  [-14, 14, 50, 60],      // front middle: stone quay (top y 0) with SHEERLEGS hoist + wash line; the hook + loop stage
  hoistBasin: [-14, 14, 30, 50],      // water basin in front of the quay, opens to the channel at z < 30
  channel:    [-20, 30, 8, 30],       // open water band left -> right; fixed PILE for the fouling shot; voyage route
  headland:   [14, 26, 20, 34],       // small rocky tongue with 2 palms between hoist basin and caribbean (voyage passes it)
  caribbean:  [26, 66, 24, 58],       // front right: turquoise shallows + bright sand beach, palms, huts, careened Alarm
  fleet:      [-20, 22, -48, -12],    // back middle water: rows of coppered warships (1781)
  saintes:    [24, 66, -48, -10],     // back right water: French battle line with a gap, 3 British ships cut through (1782)
};
export const DOCK_Y = -2.6;              // dry-dock floor height (keel blocks stand on it)

// ------------------------------------------------------------------ the frigate (HMS Alarm, 32 guns) - built by copperworld.frigate()
// hull length L, beam, keel depth below the waterline (draft); 3 masts. Copper = individual plates (rows of rivets) from the keel
// up to the waterline + 0.15. setCopper(k): plates appear row by row from the keel (k 0..1); setFoul(k): weed + barnacles (0..1).
export const FRIGATE = { L: 14, beam: 3.8, draft: 1.5, deckY: 1.15 };   // deckY = deck height above the waterline (local)
// ALARM pose windows (world module implements alarmAt(f) as a PURE function of these; teleports happen off-camera)
export const ALARM = {
  hoist:   { f: [0, 62], pos: [0, 43], yaw: PI / 2, lift0: 0.55, lift1: 2.0, liftF: [6, 47] },   // hangs in slings; keel rises from
           // WATER_Y - draft + lift0 (copper strip already visible) to + lift1 (whole bottom free) by f 47 "pants"; slow sway after
  dock:    { f: [63, 733], pos: [-31, 32], yaw: PI / 2, copperK: [[63, 0.62], [140, 1.0]] }, // on keel blocks in the dry dock
  voyage:  { f: [734, 860], path: [[-12, 22], [2, 19], [16, 17], [28, 22], [38, 30], [44, 36]], sail: 1 },   // sails England -> beach
  beach:   { f: [861, 1250], pos: [44, 40], yaw: PI / 2, heel: 0.5, sink: 0.25 },   // careened: lies on the sand, heeled toward +Z
           // (roll so the copper bottom faces the camera side +Z), keel ~ at y 0.35, the waterline side up in the air
  hoistEnd:{ f: [1810, 1930], pos: [0, 43], yaw: PI / 2 },   // back in the hoist slings, lifted (lift1) -> at END identical to f 0
};
// the OLD uncoppered ship (dark tarred bottom, same frigate builder, copper off) for the countermeasure + fouling beats
export const OLDSHIP = {
  moored: { f: [475, 621], pos: [-8, 24], yaw: PI / 2 },          // in the channel behind the countermeasure props
  fouling:{ f: [622, 733], x: [-16, 12], z: 21, yaw: PI / 2, speed: "slows to ~25 % by f 721" },   // V1 (kept for reference)
  // V2 (REGIE_V2 Test 3): 622-692 moored time-lapse at the waterline (fixed cam), 692-733 race past a BUOY: twin clean ship (lane zC)
  //  and the fouled ship (lane zF) start level, the fouled one drops back from "slowed" (704)
  moorV2: { f: [622, 692], pos: [-9, 21.0], lift: 0.22 },   // lift: a little more of the fouled band above the water
  race:   { f: [692, 733], x0: -9, v: 0.42, zF: 22.4, zC: 16.6, slowF: [700, 716], vSlow: 0.12, buoy: [9.5, 19.5] },
};
export const PILE = [-1.5, 25.5];        // fixed wooden mooring pile (fouling shot foreground reference), top y 1.8

// ------------------------------------------------------------------ key spots [x, z] (pieces stand here, cameras aim here)
export const SPOT = {
  sailorHook:  [-3.0, 51.5],   // hero sailor on the quay edge (lower left of the hook frame), looking at the ship   // hero sailor ("Jack", red scarf + striped shirt) on the quay edge, looking at the ship
  hoistTop:    [0, 50.6],      // sheerlegs foot on the quay (legs lean over the basin to ~[0, 10.5 high, 43])
  noWashLine:  true,           // V2: Jack holds the pants himself; line + posts removed from the hook silhouette
  washLine:    [[3.2, 53.4], [7.4, 53.4]],   // two posts, line at y 1.55; the mini copper pants hang at [5.3, 53.4]
  dockWorker:  [-27.5, 36.4],  // worker on the dry-dock floor (y DOCK_Y) beside the hull, hammering plates
  plateStack:  [-24.5, 37.2],  // stack of copper sheets on the dock floor
  dockSign:    [-19.5, 44.5],  // "1761" sign on the dock rim (y 0)
  bench:       [-54, 47],      // carpenter's bench (top y 0.95) along X; the PLANK cutaway lies on it at [-54, 0.95, 47]
  carpenter:   [-54, 48.6],    // carpenter stands in front of the bench (toward the camera)
  counters:    [[-48.6, 53.0], [-46.4, 53.2], [-44.2, 53.0], [-41.6, 53.1]],   // tar bucket, whale-oil can, hair tuft, sacrificial board
  smith:       [-58.5, 28.6],  // smith at the anvil
  anvil:       [-58.5, 27.0],  forge: [-61.5, 25.5],
  beachSailor: [41.6, 43.6],   // Jack on the sand in front of the careened hull (bottom faces him)
  beachMates:  [[47.2, 44.4], [38.0, 41.0]],   // two mates scraping / holding a lantern
  boltWorld:   [42.4, 1.15, 42.15],   // where the rotting IRON BOLT head sits on the careened hull (lead adjusts to the real plate)
  macroStage:  [30, 55],       // standalone macro props (copper FILM plate + GALVANIC cutaway) on the beach front, hidden otherwise
  soap:        [84, 22],       // giant soap bar on the GARDEN TABLE (y = BOARD.tableY) right of the board; Jack beside it at [81.6, 24.2]
  fleetSign:   [2, -10.5],     // "1781" / "ALMOST 400" sign posts on a small rock island in front of the fleet
  saintesSign: [44, -8.5],     // "1782" sign on a rock in front of the battle
};

// ------------------------------------------------------------------ shot windows (voice frames; camera + acting beats)
// [name, f0, f1, text]. Reactions land 0-3 frames BEFORE the key word frame (KEY).
export const SHOTS = [
  ["hook",     0,    62,   "Why did old warships wear copper pants?"],
  ["dock",     63,   202,  "In 1761, the Royal Navy covered the whole bottom of a frigate in shiny copper."],
  ["eating",   203,  293,  "Because something was eating their ships. The shipworm."],
  ["clam",     294,  375,  "It looks like a worm, but it's a clam that eats wood."],
  ["tunnels",  376,  474,  "It drills tunnels through the planks. They're called the termites of the sea."],
  ["counter",  475,  621,  "Ships tried tar, whale oil, hair, even a spare skin of wood for the worms to eat first."],
  ["fouling",  622,  733,  "But weed and barnacles grew on everything and slowed the ships down."],
  ["voyage",   734,  860,  "So the frigate Alarm put on copper and sailed the warm Caribbean for two years."],
  ["beach",    861,  962,  "When they pulled her up on the beach, the hull was clean. No worms, no weed."],
  ["bolt",     963,  1054, "But the iron fastenings near the copper were rotting away."],
  ["wait",     1055, 1106, "Wait, so what was the copper doing?"],
  ["film",     1107, 1249, "You see, in seawater, copper grows a thin, poisonous film that keeps washing away so nothing can take hold,"],
  ["soap",     1250, 1324, "like trying to stick a note on a wet bar of soap."],
  ["battery",  1325, 1427, "But touch copper to iron in salt water, and they act like a tiny battery."],
  ["eaten",    1428, 1460, "The iron gets eaten."],
  ["fleet",    1461, 1639, "Still, by 1781, almost 400 Navy ships wore copper, and they could stay at sea far longer without cleaning."],
  ["saintes",  1640, 1728, "A year later, those copper ships beat the French at the Battle of the Saintes."],
  ["bolts",    1729, 1809, "Then the Navy swapped the iron for bolts of copper and zinc."],
  ["pants",    1810, 1930, "Turns out, the best armor for a wooden warship was a pair of copper pants."],
];
export const shot = (name) => SHOTS.find((s) => s[0] === name);
// key word frames (voice) - acting / effects land 0-3 frames before
export const KEY = {
  pants: 47, whole: 129, bottom: 137, copper1: 188, eating: 239, shipworm: 274, clam: 334, tunnels: 385, termites: 443,
  tar: 488, whaleOil: 509, hair: 530, skin: 562, eatFirst: 602, weed: 628, barnacles: 647, slowed: 704,
  alarm: 763, caribbean: 820, twoYears: 838, beach: 886, clean: 911, worms: 929, weed2: 949, but: 963, iron: 974, rotting: 1022,
  wait: 1055, film: 1175, washing: 1195, takeHold: 1238, note: 1285, soap: 1304, touch: 1330, iron2: 1351, saltWater: 1366,
  battery: 1414, eaten: 1447, y1781: 1473, n400: 1505, cleaning: 1627, beat: 1679, french: 1693, saintes: 1723,
  swapped: 1748, bolts: 1774, zinc: 1798, armor: 1832, pair: 1884, pants2: 1904,
};
// hero-effect sub-timelines (voice frames)
export const HERO = {
  hoistSplash: [40, 62],          // water sheets + splash ring as the hull leaves the basin (peak on "pants" 47)
  plates: [66, 140],              // last plate rows pressed on (2 hammer hits each ~ 70/76, 96/102)
  plankBreak: 441,                // plank cracks along the tunnels on "termites" (pieces fall 441-470)
  wormEats: [590, 618],           // the worm chews through the sacrificial board ("eat first")
  foul: [636, 690],               // V2: single barnacles (647) -> clusters (660) -> long weed (675-690)               // weed + barnacles grow (time-lapse), bow wave shrinks
  boltBreak: 1020,                // bolt head comes off in Jack's hand (just before "rotting" 1022), crumbs 1020-1034
  filmFlake: [1150, 1245],        // film flakes off the plate edge; larva drifts in at 1190, slides off 1225-1245
  noteSlide: [1300, 1322],        // the note slides down the soap
  galvOpen: [1316, 1317],         // Review Copper Nr. 2: cutaway is fully opaque + already open at the cut (no sliding/translucent slab)
  ironEat: [[1350, 1400], [1404, 1455]],   // Review Nr. 2: first rust at the contact from ~45 s, then the shank visibly thins; copper stays intact
  smoke: [1650, 1725],            // cannon puffs (dosed, silhouettes free)
  brassIn: 1796,                  // new brass bolt driven in with a solid clack on "zinc" 1798
  pantsClip: [1836, 1870],        // Jack pins the mini copper pants on the wash line; swing out until END
};
// cuts (hard, planned): film -> soap (match cut, same slide direction), soap -> bolt head (shape match). Voice frames.
export const CUTS = [1250, 1325];
