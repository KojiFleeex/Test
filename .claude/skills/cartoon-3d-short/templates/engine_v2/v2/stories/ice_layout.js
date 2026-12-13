// ice_layout.js - SHARED CONTRACT for the "How He Got Rich Selling Ice" diorama short (Frederic Tudor).
// Every ice_*.js module imports its coordinates + frame windows from here. Change only with the lead's OK.
// Frames = VOICE frames at 30 fps (story f; ice.js shifts the engine frame by PRE). Voice: shorts/ice/voice.wav (63.24 s).
// Word frames: /shorts_ice_words.json ([{w, f, e}] start/end frames), mouth envelope /shorts_ice_talk.json (per frame 0..1).
// World units: "model metres" like molasses (a stick piece is ~1.8 tall on its 0.5-radius base). +X = right, +Z = toward the
// default camera / front edge of the board, -Z = back. Ground of the board y = 0, water surface y = WATER_Y.
export const PRE = 3;
export const END = 1905;                 // last story frame (voice ends 1897 + a few frames for the loop hand-over)
export const FPS = 30;

// ------------------------------------------------------------------ the board (one outdoor diorama on the garden table)
export const BOARD = { x0: -70, x1: 70, z0: -52, z1: 62, tableY: -14 };   // plinth bounds; table top at tableY
export const WATER_Y = -0.55;
// regions: [x0, x1, z0, z1] footprints (the world builder fills them; nothing else may put buildings there)
export const R = {
  boston:     [-62, -18, -48, -20],   // back left: brick houses, chimneys, snowy roofs, harbour quay facing +X/+Z
  prison:     [-66, -54, -18, -6],    // behind/next to Boston: small opening building with a BAR FRONT facing +Z (camera)
  sawmill:    [-66, -46, -2, 16],     // left middle: logs, water wheel, sawdust heaps, FREE sign
  pond:       [-60, -26, 22, 54],     // front left: frozen pond (translucent ice), snow heaps, firs, sledge
  hero:       [-9, 9, 36, 54],        // front middle: HERO DOCK (wooden jetty over water), giant ice block, explanation stage
  martinique: [22, 64, 26, 58],       // front right: palms, bright sand, market stalls, wooden jetty, the EMPTY shed
  ports:      [40, 66, -18, 18],      // right middle: Havana (z -12), Charleston (z 0), New Orleans (z 12), each with an ice house
  calcutta:   [16, 66, -50, -26],     // back right: wide ghat steps down to the water, trading houses, market, ships
};
// the waterway: one winding channel/sea from Boston harbour across the middle of the board to Martinique, the ports and Calcutta.
// Snow rocks along its left banks turn into sand + palms toward the right (winter -> tropics gradient along x).
export const WATERWAY = [[-30, -24], [-18, -6], [-6, 10], [0, 28], [6, 40], [20, 44], [34, 38], [44, 22], [46, 0], [42, -20], [36, -34]];
export const WATER_W = 16;                // channel width; open sea in the middle (x -10..40, z -10..34) may be wider

// ------------------------------------------------------------------ key spots (x, z) - pieces stand here, cameras aim here
export const SPOT = {
  heroBlock:   [1.2, 44],    // giant hero ice block on the dock (~3.2 wide, 2.8 tall), drop forms on its right (+X) edge
  tudorHero:   [-1.8, 46.5], // Tudor beside it (opening + loop pose)
  laughers:    [[-0.1, 46.3], [0.75, 47.0], [1.5, 46.2]],   // (lead r2) close beside Tudor: his face + 3 laughers in one vertical frame   // 3 Bostoners on the dock (hook/laugh beat) - lead may move them to Boston quay
  pondSaw:     [-42, 38],    // Tudor saws ice here
  pondHorse:   [-36, 30],    // horse + cutter run along +X here (harvest triples)
  bostonQuay:  [-24, -18],   // brig moors here (Tudor buys ship, waves)
  newsboy:     [-30, -24],   // newsboy jumps in here
  martDock:    [36, 40],     // brig arrives at Martinique jetty
  martShed:    [48, 46],     // the EMPTY shed (doors open toward -X/+Z)
  prisonDoor:  [-60, -6],    // Tudor sits behind the bars, jailer in front
  crate:       [3, 46],      // fruit crate + later the sawdust crate cross-section stand on the hero dock
  sawPile:     [-54, 8],     // sawdust heap with FREE sign
  icehouses:   [[56, -12], [56, 0], [56, 12]],   // Havana, Charleston, New Orleans ice houses (doors face -X)
  calcDock:    [30, -36],    // ship to Calcutta lands, merchants stand on the ghat at [34,-40]
  calcMerch:   [[33.6, -40.7], [32.7, -40.25]],   // (r4) left of the crate, facing it   // (lead r2) both in front of the crate opening
};
// ships (pure path functions live in the world module): brig A Boston -> Martinique (frames 300-470), brig B Boston -> Calcutta (1430-1590)
export const SHIP_A = { from: "bostonQuay", to: "martDock", f0: 300, f1: 470 };
export const SHIP_B = { from: "bostonQuay", to: "calcDock", f0: 1486, f1: 1590 };   // (lead r2) stays moored while "a ship carries 180 tons"

// ------------------------------------------------------------------ shot windows (voice frames; camera + acting beats)
// [name, f0, f1, text]. f0 = sentence start (the image reacts 0-3 frames BEFORE f0 of the key word).
export const SHOTS = [
  ["hook",      0,    68,  "Why would anyone ship ice to the tropics?"],
  ["laugh",     73,   167, "In 1806, one Boston man did, and the whole town laughed."],
  ["tudor23",   172,  208, "Frederic Tudor is 23."],
  ["cutsail",   212,  331, "He cuts ice from his family's frozen pond, buys a ship, and sails for Martinique."],
  ["nojoke",    336,  373, "The newspaper writes, no joke."],
  ["slippery",  379,  452, "Then it hopes this won't be a slippery speculation."],
  ["arrive",    457,  550, "Three weeks later, the ice arrives, but the island has nowhere to keep it cold."],
  ["melt",      556,  622, "It melts away, and Tudor loses $4,500."],
  ["prison",    629,  681, "By 1812, he's in debtor's prison."],
  ["fruit",     689,  731, "Next, he ships fruit packed in ice."],
  ["rots",      741,  770, "The fruit rots."],
  ["wait",      775,  841, "Wait, so how do you keep ice from melting in the heat?"],
  ["noCold",    844,  883, "You see, ice doesn't need cold."],
  ["warmAir",   883,  945, "It needs to be kept away from warm air."],
  ["cooler",    950,  970, "Think of a picnic cooler."],
  ["sawdust",   976,  1106,"So Tudor stacks the blocks tight like bricks and buries them in sawdust."],
  ["free",      1112, 1144,"Free trash from the lumber mills."],
  ["horse",     1151, 1268,"A horse-drawn blade cuts perfect square blocks, and his harvest triples."],
  ["ports",     1274, 1423,"He builds ice houses in Havana, Charleston, and New Orleans, and the tropics learn to love cold drinks."],
  ["calcutta",  1430, 1579,"Then in 1833, a ship carries 180 tons of ice to Calcutta four months away."],
  ["joke",      1583, 1616,"People there think it's a joke."],
  ["frozen",    1621, 1672,"100 tons are still frozen."],
  ["king",      1676, 1780,"Calcutta becomes his richest market, and Boston calls him the Ice King."],
  ["sawFree",   1785, 1905,"Turns out, the secret to selling ice in the tropics was a pile of free sawdust."],
];
export const shot = (name) => SHOTS.find((s) => s[0] === name);
// hero-effect sub-timeline (sawdust crate cross-section), voice frames
export const HERO = { cooler: 950, crate: 1002, slide0: 1020, lastBlock: 1044, slowmo: [1044, 1052], pour0: 1062, close: 1090, heat: [1098, 1122], rack: 1124, shaving: 1130 };
// loop: last frames must hand over to frame 0 (same camera transform, block/sun/palm/ship positions, drop phase continuous)
export const LOOP = { hatLift: 1745, toSawdust: 1790, gust: 1832, dropSpot: 1856, scarfWipe: 1878, reset: 1897 };
