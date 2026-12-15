// eiffel_layout.js - SHARED CONTRACT for "Why The Eiffel Tower Grows In Summer" (shorts/eiffel/REGIE.md).
// Every module (eiffeltower.js, eiffelworld.js, eiffelcast.js, eiffelfx.js, stories/eiffel.js) reads positions + timing ONLY
// from here. Units = model cm (1 unit = 1 cm of the real garden table). Board surface y = 0, +Z points to the camera side
// (front golden rim, Seine), +X = right. The SUN stands LEFT-FRONT (sunAz ~295: -x, slightly +z, high) so the front faces get light:
// shadows fall right-back, the tower tip leans RIGHT (+x) = away from the sun.
// f = VOICE frame (30 fps, words.json); engine frame = f + PRE. Beats hang on WORDS (K = word start, KE = word end) generated
// from words.json by shorts/eiffel/gen_keys.py -> a new voice take only re-runs gen_keys.py.
import { K, KE, LAST_WORD_END } from "./eiffel_keys.js";
export { K, KE, LAST_WORD_END };

export const PRE = 3;
export const FPS = 30;
export const END = 1196;                  // frames 0..END-1 rendered; frame END == frame 0 (loop through the lupe ring)

// ------------------------------------------------------------------ board + garden table
export const BOARD = { x0: -45, x1: 45, z0: -36, z1: 40, tableY: -14 };   // plinth bounds (golden rim on top); table top at tableY
export const SEINE = { z0: 23, z1: 32, y: -0.45 };                       // water band across the whole board width (planar reflection)
export const QUAY = { z0: 32, z1: 39.2 };                                // promenade between Seine and front rim (tourist, knob)
export const BRIDGE = { x0: -2.6, x1: 2.6, deckY: 0.9 };                 // Pont d'Iena: from the tower lawn over the Seine to the quay
export const LAWN = { z0: 7, z1: 23 };                                   // Champ-de-Mars-like lawn + avenue in front of the tower
export const HOUSES = { rowA: [-12, -17], rowB: [-22, -28] };            // two low Haussmann rows BEHIND the tower (z ranges), gap at x -3..3

// ------------------------------------------------------------------ tower (eiffeltower.js builds it at TOWER.x/z)
export const TOWER = {
  x: 0, z: -2,
  H: 42,                // tip of the antenna (model, undeformed)
  base: 16,             // leg footprint: leg centres at (+-8, +-8) around x/z
  p1: 7.2, p2: 14.4,    // platform heights (deck top)
  p3: 34.4,             // top platform deck top (oversized: radius 2.8, engineer stands on it)
  p3R: 2.8,
  arch: 5.4,            // first-level arch crown height
  // half width of the lattice at height y (outer edge of the leg pair), used by world/cast/camera to stay OUTSIDE (CM-08)
};
export function towerHalfW(y) {
  const t = Math.max(0, Math.min(1, y / 36));
  return 8.6 * Math.pow(1 - t, 1.85) + 0.9;      // 9.5 at the ground, ~3.6 at p2, ~0.95 at the top platform
}

// ------------------------------------------------------------------ measuring mast + lupe (eiffelworld.js)
export const MAST = { x: 10.5, z: -2, top: 40.2 };                       // independent wooden survey mast from the board
export const LUPE = { pos: [3.6, 38.4, 0.7], R: 1.55, armY: 38.4 };       // dial disc centre (faces +z), radius; brass arm mast->lupe
export const NOTCH_Y = -0.22;                                            // winter notch on the dial (normalised, radius 1)

// ------------------------------------------------------------------ props on the board / table
export const SPOT = {
  engineer: [1.5, -0.6],            // WORLD x/z on the top platform (tower centre (0,-2), deck radius 2.8), y = deck; faces +z / lupe
  tourist: [2.6, 37.2],             // quay, right next to the drawer knob (hook 3.3-9.9 s, wind 9.9-14.7 s)
  touristPush: [-9.8, 7.7],         // front-left tower foot (push 14.7-16 s); she crossed the bridge off-camera
  knob: [0, 39.5],                  // brass PULL LEVER standing up through the front golden rim (base y = 0); pulling it (toward +z)
                                    // slides the sand drawer out of the plinth front face below it
  frame: [14.5, 11],                // demonstration frame (iron bar + rivet + notch) on the lawn, right of the right leg
  coaster: [64, 10],                // jar on a cork coaster on the GARDEN TABLE (y = BOARD.tableY)
  kettle: [74, 3],                  // copper kettle on a tilting stand (crank), spout over the lid
  helper: [58.5, 15.5],             // helper in blue apron on the table next to the jar
  queue: [[-11, 12], [-12.6, 13.4], [-14.2, 14.2]],  // tourists queueing at the left leg
  walkers: [[-26, 15], [24, 18]],   // two walkers on the avenue (x drifts)
  boat: [-30, 27.5],                // excursion boat on the Seine (x drifts right)
};
export const DRAWER = { x0: -8, x1: 8, y: -4.6, depth: 13, openZ: 12, leverTilt: 0.5 };   // lever tilts toward +z by leverTilt rad while the drawer opens   // slides out of the FRONT plinth face (+z)
export const JAR = { R: 4.1, H: 10.5, lidR: 4.3, lidH: 1.5 };            // glass jar + red ribbed lid on SPOT.coaster

// ------------------------------------------------------------------ helpers
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { const k = cl(x); return k * k * (3 - 2 * k); };
const ramp = (f, a, b) => sm((f - a) / Math.max(1, b - a));
export { cl, sm, ramp };

// ------------------------------------------------------------------ shots (voice frames) - REGIE.md Sinneinheiten
export const SHOTS = [
  ["hook", 0],               // L3 platform, lupe + engineer + tip
  ["totale", 99],            // L2 sun left, tower leans right
  ["drawer", 195],           // knee ultra-wide at the knob -> top-down sand (from 214)
  ["wind", 297],             // match cut on the path -> pinwheel hub, gust comparison
  ["still", 390],            // warm, pinwheel still, point keeps moving
  ["push", 441],             // tourist pushes the front-left leg
  ["rivet", 480],            // macro demonstration frame
  ["jar", 543],              // helper + jar on the garden table
  ["lid", 609],              // L5 lid rim, plop on "loose"
  ["sunny", 675],            // L2 heat layer, sunny side ochre
  ["shady", 744],            // same camera, shady side blue
  ["tips", 801],             // two-strut model, tip tips away
  ["again", 903],            // same view as the hook: grows straight, finger gap
  ["winter", 999],           // snow, point back to the notch
  ["reveal", 1056],          // L3 -> L1: board + jar + sun
];
export const shotAt = (f) => { let n = SHOTS[0][0]; for (const s of SHOTS) if (f >= s[1]) n = s[0]; return n; };
export const shot = (name) => SHOTS.find((s) => s[0] === name);
export const CUTS = [297, 543, 872];   // match cut path->hub, form cut rivet->lid ribs; + 872: cut from the tipping tower to the lupe (review Nr. 2)
export const TIPCUT = 872, EXR = [680, 698];   // EXR: unseen reset of the dial to the cold neutral point (camera on the lid)

// ------------------------------------------------------------------ the daily tip path (normalised, top view; x right, z toward camera)
// Irregular, almost closed loop ~ "15 cm wide": morning sun east... we only need a readable, non-perfect loop that starts at the
// neutral point, bulges RIGHT (away from the sun on the left), dips toward the camera and returns. u in [0,1].
export function pathN(u) {
  const a = 2 * Math.PI * cl(u) * 0.94;                     // 0.94: does NOT fully close (ChatGPT: no perfect circle)
  const r = 0.62 + 0.07 * Math.sin(3 * a + 0.6) + 0.04 * Math.sin(5 * a + 1.3);
  return [r * Math.sin(a) * 1.08 + 0.05 * Math.sin(2 * a), -r * (1 - Math.cos(a)) * 0.5 * 0.92 + 0.03 * Math.sin(4 * a)];
}

// drawer + plotter: open 0..1, drawing progress u 0..1 (time-lapse while "traces a circle ... wide")
export const drawerOpen = (f) => ramp(f, K.over - 2, K.over + 16);
export const drawU = (f) => ramp(f, K.traces - 4, KE.wide + 6);

// wind gust (only in the cool comparison) and the stillness after it
export const gustK = (f) => ramp(f, K.wind2 - 4, K.wind2 + 8) * (1 - ramp(f, KE.cm9 - 2, K.but + 4));

// ------------------------------------------------------------------ tip offset on the LUPE dial (normalised, radius 1, MOTION MAGNIFIED)
// x = lateral (right = away from the sun), y = height (NOTCH_Y = winter mark). Hook: rises over the notch, then on "weird" bends right.
export function tipN(f) {
  let x = 0, y = NOTCH_Y;
  y += 0.47 * ramp(f, K.every + 2, KE.taller);                               // summer: above the winter notch
  x += 0.42 * ramp(f, K.weird - 3, K.weird + 9);                             // ...and then sideways (A @ 2.8 s: clearly off the line)
  y -= 0.06 * ramp(f, K.weird - 3, K.weird + 9);
  if (f >= K.traces - 4 && f < K.wind2) { const p = pathN(drawU(f)); x = 0.42 + p[0] * 0.55; }     // daily loop (lateral part)
  if (f >= K.wind2) x = 0.42 + pathN(1)[0] * 0.55 + 0.12 * ramp(f, K.wind2, K.so1);              // keeps creeping, wind or not
  if (f >= K.wind2 && f < K.but + 8) x += 0.2 * Math.sin((f - K.wind2) / 30 * 2 * Math.PI * 0.9) * gustK(f);   // ONE swing in the gust
  // explanation (ChatGPT review Nr. 2): reset unseen to the cold neutral point (EXR, camera on the lid), then on "tips away" the dot
  // leaves the dashed centre line sideways (trail), "heat all of it" centres it, "taller" lifts it to the summer height
  const rs = ramp(f, EXR[0], EXR[1]);
  if (rs > 0) { const xs = 0.55 * ramp(f, K.tips - 2, K.away2 + 10) * (1 - ramp(f, K.heat - 2, K.heat + 10));
    const ys = NOTCH_Y + 0.47 * ramp(f, K.heat + 8, K.taller2 + 4);
    x += (xs - x) * rs; y += (ys - y) * rs; }
  // winter shrinks it back to the notch
  y = y + (NOTCH_Y - y) * ramp(f, K.winter, KE.back);
  // loop: frame END == frame 0
  return [x, y];
}

// ------------------------------------------------------------------ tower deformation (wide shots, honest small exaggeration)
// bend = horizontal offset of the tip in model units (max ~1.3 = ~1.8 deg), grow = extra height of the tip (model units)
export function bendAt(f) {
  const n = tipN(f), k = 1.25;
  let bx = n[0] * k, bz = 0;
  if (f >= K.traces - 4 && f < K.wind2) bz = pathN(drawU(f))[1] * k * 0.55;
  // two-strut explanation: tip visibly tips away on "tips away"
  bx += 1.9 * ramp(f, K.tips - 4, KE.away2) * (1 - ramp(f, K.heat - 6, K.heat + 12));
  return [bx, bz];
}
export const growAt = (f) => 0.35 * (tipN(f)[1] - NOTCH_Y) / 0.47;          // 0 winter .. ~0.35 summer (model units)

// heat layer: overlay visibility + which side is warm (sun left = -x side)
export const heatK = (f) => ramp(f, K.sunny2 - 6, K.sunny2 + 8) * (1 - ramp(f, K.heat - 8, K.heat + 6));
export const sunSideK = (f) => ramp(f, K.sunny2 - 2, K.heats + 6);
export const shadeSideK = (f) => ramp(f, K.shady - 2, K.shady + 8);
export const strutK = (f) => ramp(f, K.one - 4, K.one + 10) * (1 - ramp(f, K.heat - 8, K.heat + 6));   // two edge struts highlighted

// winter + loop
export const snowK = (f) => ramp(f, K.winter - 6, K.winter + 6) * (1 - ramp(f, K.turns + 10, K.jar2));   // 12 f in, melts in the reveal
export const coolK = (f) => Math.max(gustK(f) * 0.85, snowK(f));                                        // cool grade

// jar: helper fails, hot water, lid turns + plop
export const waterK = (f) => ramp(f, K.hot2 - 2, K.water + 4) * (1 - ramp(f, K.stretches - 4, K.stretches + 8));
export const lidTurn = (f) => 0.08 * Math.sin(Math.max(0, f - K.stuck) * 0.9) * (1 - ramp(f, K.hot2, K.hot2 + 6)) * ramp(f, K.stuck, K.stuck + 4)
  + 1.35 * ramp(f, K.stretches, K.loose + 2);                                                            // radians
export const PLOP = K.loose;                 // lid pops: sound + tiny hop
export const rivetK = (f) => ramp(f, K.grows - 2, KE.hot + 4);           // rivet slides past the notch on the demo bar
export const GLINT = K.sun2;                 // sun glint on the lid in the reveal
