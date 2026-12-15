// dazzle.js - "Why Warships Were Painted Like Zebras" - INTEGRATED story: dazzleworld (harbour diorama, ship with paint mask,
// studio with turntable + periscope, meadow, U-boat cabin behind the plinth flap) + dazzlecast (6 figures) + overlays
// (periscope ring with crosshair, loop brush wipe). Plan: shorts/dazzle/REGIE.md. Contract: ./dazzle_layout.js.
// Frames: engine F = voice f + PRE. Render F 0..END+PRE-1; story frame END == frame 0 (loop under the brush wipe).
//   cd templates/engine_v2 && bash run_seq.sh t_story.html out_dazzle 0 1252 "story=dazzle"
//   dev: "story=dazzle&pick=0,27,99,..." renders those VOICE frames as engine frames 0,1,2,...
import * as THREE from "three";
import { buildDazzleWorld } from "../dazzleworld.js";
import { makeDazzleCast } from "../dazzlecast.js";
import { camTrack as camTrackM } from "../camera.js";
import { outdoorLook } from "../outdoor.js";
import { addSunFlare, sunPath, RimLight } from "../sunfx.js";
import { PlanarReflection, planarMaterial, reflectFrame, noReflect, NOREFL } from "../reflect.js";
import { thumbVariant, thumbLight, thumbDof } from "../thumb.js";
import * as L from "./dazzle_layout.js";
const { PRE, END, K, SEA, TT, SCOPE, UBOAT, CABIN, MODEL_K, LANE_Z, SHIP, RINGCUT, shipPose, BOARD, SLOW, sceneF, TORP, torpZ } = L;

export { PRE, END };
export const frames = END + PRE, fps = 30, preset = "day";
// THUMBNAIL SCENES (?tn=A|B&pick=<voice frame>): own camera, never used by the video (thumb_build.py)
export const THUMBS = {
  _base: { frame: 27, emo: "strain", bokeh: 2.2, fill: 1.1 },
  // V1 thumbnail A kept (V2 attempt with the new hook staging: backs / figures at the edge; own camera round later). `hide: [...]` hides cast or props.
  A: { label: "Zwei Pinsel am Zebraschiff", frame: 88, cam: { pos: [-5.0, 1.25, 2.5], look: [1.2, 2.0, -1.0], fov: 58, roll: -2 }, text: ["WHY ZEBRA", "STRIPES?"] },
  B: { label: "Ring: Bug oder Heck?", frame: 800, cam: null, text: ["WHICH WAY?"] },
  C: { label: "Torpedo verfehlt das Heck", frame: 1036, cam: null, text: ["MISSED?"] },
};

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hyp3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const D2R = Math.PI / 180;
const wrap = (f) => (f < 0 ? f + END : f >= END ? f - END : f);
const LOOPCUT = 1238;                                   // brush covers the lens: hidden cut to the hook state
const sfOf = (fw) => (fw >= LOOPCUT ? fw - END : fw);   // story frame (-12..1237)
const S = (pos, look, fov = 44, roll = 0) => ({ pos, look, fov, roll });

// ================================================================ camera plan (voice frames; REGIE.md scene plan)
const HOOK = S([-5.0, 1.3, 2.6], [0.61, 0.75, -0.26], 54);   // V6: bow end: zigzag + bristles left, painter 3/4 + officer right, both faces inside (head y ~0.95)
const HOOKE = S([-3.6, 1.3, 3.4], [0.85, 0.78, 0.17], 58);   // V6: arc to the camera side -> officer's eyes + grip together, Malerin passes left
const BROAD = S([4, 3.2, 24], [0.5, 2.1, -3.5], 48);                 // pull back: the whole zebra ship
const BROAD2 = S([3.6, 3.0, 22.5], [0.5, 2.1, -3.5], 48);
const RAG = S([2.4, 1.45, 9.6], [1.0, 1.55, -1.4], 36);              // officer + rag at the zig edge; periscope wake passes in front
const RAG2 = S([2.3, 1.45, 9.0], [1.0, 1.55, -1.4], 36);
const SINK = S([5.4, 3.1, 26.4], [1.0, -1.9, 13.6], 50);   // looking down: water + fleet fill the frame, no finished zebra ship in the background   // V5: low beside the officer on the jetty, the fleet behind him                      // V2: oblique top-down -> ship silhouettes readable                        // top-down: the grey fleet sinks
const SINK2 = S([5.35, 3.0, 26.0], [1.05, -1.88, 13.65], 48.5);
const STU = S([30.1, 2.25, 37.4], [30.1, 1.4, 29.6], 47);   // V5: figures in front of the table   // V4: blinds + model + both figures (heads lower third)              // V2: tighter (no empty table, Wilkinson inside the frame)            // studio: grey model in front of light/dark card
const STU2 = S([30.1, 2.25, 37.4], [30.25, 1.4, 29.6], 49.5);   // V5: gentle push only, both figures stay whole
const PAINT = S([26.4, 1.75, 31.6], [30.77, 1.3, 29.6], 46);   // V6: free side = the model's stern end, along the painted side -> Malerin at the bow end faces the lens in 3/4
const SPINC = S([29.0, 2.8, 38.4], [29.85, 1.2, 30.2], 50);           // flick, spin, finger follows the bow (V6: Wilkinson fully inside)
const SCP = S([35.6, 2.4, 36.6], [30.2, 1.7, 34.6], 40);             // Wilkinson at the periscope
const PNT = S([30, 2.0, 41.5], [30, 1.45, 35.4], 54);                // both point opposite ways
const OUT1 = S([0, -1.6, 52], [0, -3.6, 38], 50);                    // plinth front: the flap drops open
const CAB = S([-1.2, -4.7, 41.8], [0.7, -5.2, 37.2], 48);                 // cabin through the open flap
const CAB2 = S([-1.0, -4.75, 41.2], [0.7, -5.2, 37.2], 46);
const ZEBC = S([-29, 2.0, 45], [-29, 1.0, 31.5], 50);                // meadow: zebra herd
const ZEBC2 = S([-27.5, 1.8, 43.5], [-29.5, 1.0, 31.5], 48);
const FIREC = S([-0.6, -4.9, 40.6], [0.9, -5.3, 37.4], 44);             // captain nods + fires
const NOTE = S([TT.x - 0.9, 2.3, TT.z + 2.8], [TT.x - 2.0, 0.85, TT.z + 0.95], 36);   // pencil over the empty box
const NOTE2 = S([TT.x - 0.95, 2.2, TT.z + 2.55], [TT.x - 2.0, 0.85, TT.z + 0.95], 36);
const ENDC = S(L.ENDCAM, [27, -0.6, -3.5], 62);   // V3: ~6 % wider (ChatGPT V2: left pointing hand left the frame at 40,5 s)                       // V2 end: figures large left/right, ship sails between them                  // end: both figures pointing, ship sails right
const ENDC2 = S([L.ENDCAM[0] + 0.35, L.ENDCAM[1], L.ENDCAM[2] - 0.3], [27, -0.6, -3.5], 60);
const camTrack = (keys) => camTrackM(keys, { end: END });
const cam = camTrack([
  [-12, HOOK], [96, HOOKE, "linear", 0, 1],
  [99, BROAD, "cut"], [140, BROAD2, "linear"],   // QA 3,33 s: 3-frame burst left one smeared in-between frame (F100) -> clean cut
  [141, RAG, "cut"], [254, RAG2, "linear", 0, 1],
  [255, SINK, "cut"], [344, SINK2, "linear", 0, 1],   // V5: no auto-creep (it pushed the officer out of frame)
  [345, STU, "cut"], [435, STU2, "linear", 0, 1],
  [436, PAINT, "cut"], [491, PAINT, "hold", 0, 1],
  [492, SPINC, "cut"], [551, SPINC, "hold", 0, 1],
  [552, SCP, "cut"], [584, SCP, "hold", 0, 1],
  [624, PNT, "cut"], [656, PNT, "hold", 0, 1],
  [681, (f) => S(RS.pos, [RS.look[0] + 0.48, RS.look[1], RS.look[2]], RFOV), "cut"], [686, S([0, 3.0, 44.5], [0, -2, 36], 56), "inOutSine"], [695, OUT1, "inOutSine"], [708, CAB, "inOutSine"], [737, CAB2, "linear", 0, 1],
  [828, ZEBC, "cut"], [965, ZEBC2, "linear", 0, 1],
  [966, FIREC, "cut"], [1007, FIREC, "hold", 0, 1],
  [1062, NOTE, "cut"], [1115, NOTE2, "linear", 0, 1],
  [1158, ENDC, "cut"], [1237, ENDC2, "inOutSine"],
]);
// --- ring views: studio scope (model) and U-boat scope (ship) share one angle (hidden cut at RINGCUT)
const RM = { pos: [SCOPE.x, SCOPE.objY, SCOPE.z - 0.31], look: [TT.x, TT.y + 0.13, TT.z] };
const toShip = (p) => [(p[0] - TT.x) / MODEL_K, (p[1] - TT.y) / MODEL_K + SEA.y, (p[2] - TT.z) / MODEL_K + LANE_Z];
const RS = { pos: toShip(RM.pos), look: toShip(RM.look) };
const RFOV = 64;
const RING = [[585, 624], [657, 693], [738, 828]];
const inRing = (f) => RING.some(([a, b]) => f >= a && f < b);
const aimX = (f) => { const sx = shipPose(f).x, wob = 0.9 * Math.sin(f * 0.21) + 0.5 * Math.sin(f * 0.53), j = sm(L.K.aim - 1, L.K.aim + 5, f);
  return lerp(sx + wob * (1 - sm(K.guess - 6, K.aim, f) * 0.6), sx + SHIP.L / 2 + 5.5, j); };
const ringCam = (f) => {
  if (f < RINGCUT) return S(RM.pos, RM.look, RFOV);
  if (f < 681) return S(RS.pos, [RS.look[0] + 0.03 * (f - RINGCUT), RS.look[1], RS.look[2]], RFOV);
  return S(RS.pos, [aimX(f), RS.look[1], RS.look[2]], RFOV);
};
// --- stern follow shots (torpedo + safer): relative to the moving ship
const sternCam = (f, near) => { const sx = shipPose(f).x - SHIP.L / 2;
  return near ? S([sx + 4.2, 5.6, LANE_Z + 6.8], [sx + 2.0, 4.4, LANE_Z + 1.4], 42) : S([sx - 4.4, 7.2, LANE_Z + 12.5], [sx + 0.6, 2.2, LANE_Z + 0.5], 56); };
const herdCam = (f) => { const b = L.zebAt(L.ZBENT, f), k = sm(K.run, K.many, f);   // V3: low dolly beside the bent-ear zebra, pushes into the passing flank, rolls to the hull diagonal
  return S([b.x + 1.2 + 0.9 * k, 1.05 + 0.1 * k, 38.8 - 1.0 * k], [b.x + 0.3 + 2.4 * k, 1.12, 33.2 + 2.6 * k], 52 - 8 * k, -38 * sm(K.run + 2, K.many, f)); };
// V3 match cut: the zebra flank -> the painted hull ("So many stripes"); the camera glides along the hull against the ship's motion
const HULL0 = K.many, HULL1 = K.heading - 5;   // V4: glide 0,5 s shorter (ChatGPT V3)
const hullCam = (f) => { const sx = shipPose(f).x, k = sm(HULL0, HULL1, f), x = sx + lerp(7.2, -2.6, k);
  return S([x, lerp(0.75, 1.25, k), 5.4], [x - 1.4, lerp(1.45, 1.6, k), -1.2], 50); };
// V3 climax: captain extreme close-up (eyes dart, then narrow; slow motion lets the sweat drop go, slow orbit), hard cut to the
// button on "fires", then the slow-motion stern shot from aft at water level (torpedo crosses the frame, spray hangs, cap lifts)
const CAP0 = HULL1;
const capCam = (f) => { const a = 0.95 + 0.18 * sm(CAP0, SLOW.btn, f) + 0.12 * sm(SLOW.cap0, SLOW.btn, f), r = 1.9 - 0.3 * sm(CAP0, SLOW.btn, f), hx = UBOAT.x + 0.98, hy = CABIN.y0 + 1.55, hz = UBOAT.z;
  return S([hx - r * Math.cos(a), hy + 0.1, hz + r * Math.sin(a)], [hx, hy - 0.05, hz], 40); };
const btnCam = (f) => { const j = Math.max(0, 1 - (f - SLOW.btn - 2) / 6) * (f >= SLOW.btn + 2 ? 1 : 0), sh = 0.02 * j * Math.sin(f * 5.3);
  return S([UBOAT.x + 1.95 + sh, CABIN.y0 + 1.5 + sh, UBOAT.z + 1.55], [UBOAT.x + 1.25, CABIN.y0 + 1.06, UBOAT.z + 0.85], 40, 3 * j * Math.sin(f * 3.1)); };
// V4 (ChatGPT V3 review + Creator): ONE continuous chase shot after the button. The camera skims the water right behind the
// torpedo (real speed, drops rush past), the stern grows on the right, the slow motion bites as the torpedo slips under the stern,
// the camera cranes up the hull to the two at the rail (side by side), real speed returns, cap drops, freeze, hard cut.
const torpAt = (f) => { const sf = sceneF(f); return [shipPose(sf).x - SHIP.L / 2 + TORP.dx, SEA.y, torpZ(sf)]; };
const crewAt = (f) => { const st = shipPose(sceneF(f)).x - SHIP.L / 2; return [st + 2.35, 3.95, LANE_Z + 1.6]; };
const CR0 = SLOW.dec1 + 3, CR1 = SLOW.back0 + 8;   // crane up the hull (V5: longer, eases out - ChatGPT V4 'last part like a fast zoom')
const slowCam = (f) => { const tp = torpAt(f), cr = crewAt(f), st = cr[0] - 2.35, k = 1 - Math.pow(1 - sm(CR0, CR1, f), 1.6), arc = Math.sin(Math.PI * k) * 0.5;
  const hold = sm(SLOW.dec0 - 4, SLOW.dec1 + 2, f);   // chase -> the camera lets the torpedo slip away under the stern, crew above
  const chP = [lerp(tp[0] - 1.25, st - 3.9, hold), SEA.y + lerp(0.34, 0.95, hold), Math.max(tp[2] + 2.5, LANE_Z + 7.4 - 0.8 * hold)];
  const mid = [st + 0.6, lerp(SEA.y + 0.75, 1.95, hold), LANE_Z + 1.3], chL = [lerp(tp[0] + 1.0, mid[0], hold), mid[1], lerp(tp[2] - 4.0, mid[2], hold)];
  const enP = [cr[0] - 3.98, cr[1] + 0.75, cr[2] + 3.31], enL = [cr[0] - 0.13, cr[1] - 0.05, cr[2] - 0.14];   // V5b: a touch to screen-left, sailor's head off the edge   // V5: both fully in frame, cap against the sky
  const pos = [lerp(chP[0], enP[0], k) - arc * 0.4, lerp(chP[1], enP[1], k), lerp(chP[2], enP[2], k) + arc];
  const fast = 1 - sm(SLOW.dec0, SLOW.dec1, f);   // a little life in the real-speed part, steady in the slowest moment
  return S(pos, [lerp(chL[0], enL[0], k), lerp(chL[1], enL[1], k), lerp(chL[2], enL[2], k)], lerp(lerp(58, 62, hold), 45, k), (-5 + 1.5 * Math.sin(f * 0.9)) * fast); };
const camR = (f) => {
  if (inRing(f) && f < 681) return ringCam(f);
  if (f >= 681 && f < 693) return cam(f);
  if (inRing(f)) return ringCam(f);
  if (f >= 828 && f < K.many) return herdCam(f);
  if (f >= HULL0 && f < HULL1) return hullCam(f);
  if (f >= CAP0 && f < SLOW.btn) return capCam(f);
  if (f >= SLOW.btn && f < SLOW.ship) return btnCam(f);
  if (f >= SLOW.ship && f < SLOW.end) return slowCam(f);
  if (f >= 1116 && f < 1158) return sternCam(f, true);
  return cam(f);
};
const CUTS = [99, 141, 255, 345, 436, 492, 552, 585, 624, 657, RINGCUT, 681, 738, 828, 897, HULL1, SLOW.btn, SLOW.ship, 1062, 1116, 1158, LOOPCUT];

export async function build({ scene, look, camera, renderer, w, h, overlay }) {
  const LAY = overlay || scene;
  const QS = new URLSearchParams(globalThis.location?.search || "");
  const TN = thumbVariant(QS, THUMBS);
  globalThis.__DIO = true;
  const W = buildDazzleWorld(scene, look, { renderer });
  const C = makeDazzleCast(scene, W);

  const placeHud = (o, cm, dist) => { const v = V(0, 0, 0.5).unproject(cm).sub(cm.position).normalize().multiplyScalar(dist); o.position.copy(cm.position).add(v); o.quaternion.copy(cm.quaternion); };
  const hudMat = (o) => new THREE.MeshBasicMaterial({ depthTest: false, depthWrite: false, toneMapped: false, transparent: true, ...o });
  // ---------------- periscope ring: black field with a round hole, brass rim, crosshair with ticks
  const RINGO = (() => { const g = new THREE.Group(); g.visible = false; LAY.add(g);
    const field = new THREE.Mesh(new THREE.RingGeometry(1.0, 60, 128, 1), hudMat({ color: 0x07080a })); field.renderOrder = 70; field.frustumCulled = false; g.add(field);
    const rim = new THREE.Mesh(new THREE.RingGeometry(0.965, 1.0, 128, 1), hudMat({ color: 0x8a6a32 })); rim.renderOrder = 71; rim.frustumCulled = false; g.add(rim);
    const vig = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.965, 128, 1), hudMat({ map: (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 4; const x = c.getContext("2d");
      const gr = x.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,0.55)"); x.fillStyle = gr; x.fillRect(0, 0, 256, 4); const t = new THREE.CanvasTexture(c); return t; })() }));
    { const p = vig.geometry.attributes.position, uv = vig.geometry.attributes.uv; for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getY(i)); uv.setXY(i, (r - 0.7) / 0.265, 0.5); } }
    vig.renderOrder = 70; vig.frustumCulled = false; g.add(vig);
    const cross = new THREE.Group(); g.add(cross); const cm = hudMat({ color: 0x0d0f10, opacity: 0.85 });
    const bar = (w0, h0, x, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w0, h0), cm); m.position.set(x, y, 0.001); m.renderOrder = 72; m.frustumCulled = false; cross.add(m); };
    bar(1.9, 0.008, 0, 0); bar(0.008, 1.9, 0, 0); for (let i = -4; i <= 4; i++) if (i) { bar(0.006, 0.05, i * 0.16, 0); bar(0.05, 0.006, 0, i * 0.16); }
    return { g, cross, set(cm2, R, xo = 0, crossOn = 1) { g.visible = true; const dist = 1, halfW = Math.tan((cm2.fov * D2R) / 2) * dist * cm2.aspect; placeHud(g, cm2, dist);
      g.scale.setScalar(halfW * R); cross.visible = crossOn > 0.02; cross.position.x = xo; } }; })();
  // ---------------- loop brush wipe: a navy stroke sweeps right -> left across the lens, the turquoise brush leads
  const WIPE = (() => { const c = document.createElement("canvas"); c.width = 512; c.height = 912; const x = c.getContext("2d"), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), hudMat({ map: t })); m.renderOrder = 75; m.frustumCulled = false; m.visible = false; LAY.add(m); let last = -1;
    // V6 brief 41.0-41.77 s: diagonal brush, handle trailing to the RIGHT like the painter's pole in frame 0; pass 1 paints the lens shut,
    // only ~2 fully covered frames around the hidden cut, pass 2 wipes the paint off and the harbour appears right behind the bristles
    const SL = 0.25, W0 = 512, H0 = 912, E = (u, y) => W0 * (1 - u) + SL * (H0 / 2 - y);
    const head = (u, dir) => { const N = 24, pts = []; for (let i = 0; i <= N; i++) { const y = 50 + (i / N) * (H0 - 100); pts.push([E(u, y), y]); }
      x.fillStyle = "#f1ead8"; x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px - 4 * dir, py) : x.moveTo(px - 4 * dir, py))); for (let i = N; i >= 0; i--) x.lineTo(pts[i][0] + 30 * dir, pts[i][1]); x.closePath(); x.fill();   // bristles
      x.fillStyle = "#b8bcc2"; x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px + 30 * dir, py + 0) : x.moveTo(px + 30 * dir, py))); for (let i = N; i >= 0; i--) x.lineTo(pts[i][0] + 62 * dir, pts[i][1]); x.closePath(); x.fill();   // ferrule
      const cx = E(u, H0 / 2) + 62 * dir, cy = H0 / 2; x.strokeStyle = "#2bb3b0"; x.lineWidth = 46; x.lineCap = "round"; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + 420, cy - 90); x.stroke();   // handle: right + slightly up (frame-0 pole)
      x.strokeStyle = "rgba(255,255,255,0.25)"; x.lineWidth = 6; x.beginPath(); x.moveTo(cx + 10, cy - 14); x.lineTo(cx + 420, cy - 104); x.stroke(); };
    const draw = (lead, tail) => { const key = Math.round(lead * 400) * 1000 + Math.round(tail * 400); if (key === last) return; last = key; x.clearRect(0, 0, W0, H0);
      const band = (a, b) => { x.fillStyle = "#1b2233"; x.beginPath(); const N = 40;
        for (let i = 0; i <= N; i++) { const y = (i / N) * H0, jj = 10 * Math.sin(i * 1.7) + 6 * Math.sin(i * 4.1); x.lineTo(a(y) + jj, y); }
        for (let i = N; i >= 0; i--) { const y = (i / N) * H0; x.lineTo(b(y), y); } x.closePath(); x.fill();
        x.fillStyle = "rgba(236,230,214,0.16)"; for (let i = 0; i < 16; i++) { const y = 40 + i * 54; const xa = Math.max(0, a(y)), xb = Math.min(W0, b(y)); if (xb > xa) x.fillRect(xa, y, xb - xa, 3); } };
      if (tail <= 0.001) { band((y) => E(lead, y) - 8, () => W0 + 30); if (lead < 1.33) head(lead, 1); }   // pass 1: paint behind the brush (right)
      else { band(() => -30, (y) => E(tail, y) + 8); if (tail < 1.33) head(tail, 1); }                     // pass 2: paint ahead (left), harbour behind
      t.needsUpdate = true; };
    return { m, set(cm2, f) { const lin = (a, b) => Math.min(1, Math.max(0, (f - a) / (b - a))), lead = lin(1229, 1236.6) ** 1.6, tail = f >= LOOPCUT ? 1 - (1 - lin(1238, 1245)) ** 1.8 : 0;; /* ease-in cover, ease-out reveal: ~2 fully covered frames */ m.visible = lead > 0.001 && tail < 0.999; if (!m.visible) return;
      draw(lead * 1.35, tail * 1.35); const dist = 1, hh = Math.tan((cm2.fov * D2R) / 2) * dist; placeHud(m, cm2, dist); m.scale.set(hh * 2 * cm2.aspect * 1.02, hh * 2 * 1.02, 1); } }; })();

  // ================================================================ light: sun LEFT-front (az 300, el 40)
  const LOOKO = { sunAz: 300, sunEl: 40, sunI: 4.4, exposure: 1.0, shadowSoft: 4, ao: { radius: 1.2, intensity: 2.4 } };
  const lookAt = () => outdoorLook({ preset: "day", over: LOOKO });
  // focus windows [a, b, point(f), bokeh, rangeK]
  const FOC = [
    [-12, 96, () => [-0.2, 1.7, 0.3], 1.6, 0.18],
    [141, 255, () => [1.1, 1.6, 0.2], 1.6, 0.18],
    [436, 492, () => [TT.x, TT.y + 0.3, TT.z], 2.2, 0.12],
    [700, 828, () => [UBOAT.x, CABIN.y0 + 1.6, UBOAT.z - 0.9], 1.8, 0.14],
    [HULL1, SLOW.btn, () => [UBOAT.x + 0.9, CABIN.y0 + 1.66, UBOAT.z], 2.4, 0.1],
    [SLOW.btn, SLOW.ship, () => [UBOAT.x + 1.25, CABIN.y0 + 1.1, UBOAT.z + 0.85], 2.4, 0.1],
    [SLOW.ship, CR0 + 8, (f) => torpAt(f), 1.6, 0.3],          // V4: rack torpedo -> faces while the camera cranes up
    [CR0 + 2, SLOW.end, (f) => crewAt(f), 1.8, 0.25],
    [1158, LOOPCUT, () => [L.ENDCAM[0] + 4.5, 1.15, L.ENDCAM[2] - 3.1], 1.5, 0.35],   // V4: calmer end meadow - figures sharp, grass soft
    [1062, 1116, () => { const n = W.note.position; return [n.x + 0.28, n.y + 0.1, n.z + 0.18]; }, 2.6, 0.1],
  ];
  const focK = (f) => { let k = 0, P = null, bo = 0, rk = 0.1; for (const [a, b, fn, o, r] of FOC) { const wv = (f >= a && f < b ? 1 : 0) * (1 - sm(b - 6, b, f)); if (wv > k) { k = wv; P = fn(f); bo = o; rk = r; } } return { k, P, bo, rk }; };

  const rigV = TN && TN.cam ? () => S(TN.cam.pos, TN.cam.look, TN.cam.fov, TN.cam.roll || 0) : (fv) => camR(sfOf(wrap(fv)));
  const API = {
    rig: rigV, lookAt,
    timeAt: (f) => sfOf(wrap(f)) / 30,
    shadowFocus: (f) => { const r = rigV(f); return [r.look[0], Math.max(-6, Math.min(r.look[1] - 1, 20)), r.look[2]]; },
    shadowRadius: (f) => { const r = rigV(f), d = hyp3(r.pos, r.look); return cl(d * 1.1, 6, 80); },
    dofAt: (f) => { const r = rigV(f), d = hyp3(r.pos, r.look), sf = sfOf(wrap(f)), c = focK(sf);
      if (inRing(sf)) return { focus: d, range: 1e4, bokeh: 0 };
      if (c.k > 0 && c.P) { const fd = hyp3(r.pos, c.P); return { focus: lerp(d, fd, c.k), range: lerp(Math.max(4, d * 0.3), Math.max(0.12, fd * c.rk), c.k), bokeh: lerp(0, c.bo, c.k) }; }
      return { focus: d, range: Math.max(4, d * 0.3), bokeh: 0 }; },
    mbAt: (f) => { const sf = sfOf(wrap(f)); if (CUTS.includes(sf) || inRing(sf)) return 0;
      const a = rigV(f - 1), b = rigV(f), da = [0, 1, 2].map((i) => a.look[i] - a.pos[i]), db = [0, 1, 2].map((i) => b.look[i] - b.pos[i]), la = Math.hypot(...da), lb = Math.hypot(...db);
      const ang = Math.acos(cl((da[0] * db[0] + da[1] * db[1] + da[2] * db[2]) / (la * lb), -1, 1)) / D2R, tr = hyp3(a.pos, b.pos) / Math.max(1, lb) / D2R, sp = ang + tr + Math.abs(b.fov - a.fov) * 0.3;
      return Math.min(lerp(0.22, 0.38, sm(2.2, 5.5, sp)), 1.3 / Math.max(sp, 0.1)); },
    update(fv, cm) {
      const fw = TN ? TN.frame ?? 27 : wrap(fv), f = TN ? fw : sfOf(fw), t = f / 30;
      // sinking shot: a cloud shadow dims the sun (danger), back to full sun in the studio
      sunPath(look, f, [[-12, LOOKO.sunAz, LOOKO.sunEl, 1, 0], [K.german - 4, LOOKO.sunAz, LOOKO.sunEl, 1, 0], [K.german + 6, LOOKO.sunAz, LOOKO.sunEl - 4, 0.72, 0],
        [K.norman - 4, LOOKO.sunAz, LOOKO.sunEl - 4, 0.72, 0], [K.norman, LOOKO.sunAz, LOOKO.sunEl, 1, 0],
        [HULL0, LOOKO.sunAz - 14, LOOKO.sunEl + 4, 1, 0], [HULL1 - 1, LOOKO.sunAz + 30, LOOKO.sunEl - 12, 1.08, 0.3], [HULL1, LOOKO.sunAz, LOOKO.sunEl, 1, 0]]);   // V3: light wanders over the fresh paint
      const r = rigV(fv), dLook = hyp3(r.pos, r.look);
      W.od.update(f, cm, dLook, r.fov > 80 ? 0.04 : 25);
      const fs = sceneF(f), ts = fs / 30;   // V3: slow motion = scene time (camera stays real time)
      W.update(fs, ts);
      C.act(fs, ts, { cam: cm });
      if (TN && TN.hide) for (const n of TN.hide) { if (C.P[n]) C.P[n].object.visible = false; else if (C.props[n]) C.props[n].g.visible = false; }
      // ring overlay
      RINGO.g.visible = false;
      if (!TN && inRing(f)) { const open = f >= 681 && f < 693 ? sm(681, 693, f) : 0, R = lerp(0.97, 3.2, open);
        RINGO.set(cm, R, 0, f >= 657 && f < 738 ? 0 : 1); }
      if (TN && TN.frame >= 738 && TN.frame < 828) RINGO.set(cm, 0.97, 0, 1);
      WIPE.m.visible = false; if (!TN) WIPE.set(cm, fw);
    },
  };
  if (TN && !TN.cam) TN.cam = (() => { const s = TN.frame >= 1000 ? sternCam(TN.frame, false) : ringCam(TN.frame); return { pos: s.pos, look: s.look, fov: s.fov, roll: 0 }; })();

  // ================================================================ LIGHT FX: planar mirror on the sea, rim, flare
  camera.layers.enable(NOREFL); noReflect(W.water); if (QS.get("oldwater")) W.water.userData.U.uWQ.value = 0;   // V4 before/after
  const RF = new PlanarReflection(renderer, scene, { y: SEA.y, w, h, res: 0.5 });
  planarMaterial(W.water.material, RF, { strength: 0.6, f0: 0.05, fmax: 0.5, distort: 0.11, tint: "#dcefff", key: "rfDz" });
  const RIM = new RimLight(scene, { color: "#cfe0ff", intensity: 2.0, elev: -6 });
  let FL = null;
  if (TN) thumbLight(scene, TN, { fillUp: TN.fillUp ?? 18 });
  API.afterLook = (f, c) => { W.od.fitShadow(look, API.shadowRadius(f)); const sf = sfOf(wrap(f)); reflectFrame(renderer, QS.get("norf") || (sf >= 700 && sf < 738) || (sf >= 948 && sf < 997) ? [] : [RF], c);
    if (FL) FL.track(c, look); RIM.update(c, look, V(...API.shadowFocus(f))); };

  const PICK = QS.get("pick") ? QS.get("pick").split(",").map(Number) : null;
  const mapF = (F) => (PICK ? PICK[Math.min(PICK.length - 1, F)] : F - PRE);
  const out = {}; for (const [k, v] of Object.entries(API)) out[k] = typeof v === "function" ? (F, ...a) => v.call(API, mapF(F), ...a) : v;
  if (TN) out.dofAt = () => thumbDof(TN, TN.cam.pos, TN.frame < 100 ? [-0.2, 1.7, 0.3] : TN.cam.look, 1);
  const mbRaw = out.mbAt; out.mbAt = (F) => (PICK ? 0 : mbRaw(F));
  out.post = (post) => {
    { const m = post.dof.cocMaterial; const a0 = "smoothstep(0.0,focusRange,abs(signedDistance))";
      if (m.fragmentShader.includes(a0)) { m.fragmentShader = m.fragmentShader.replace(a0, "smoothstep(0.4*focusRange,focusRange,abs(signedDistance))"); m.needsUpdate = true; } }
    if (!QS.get("nofl") && !TN) FL = addSunFlare(post, camera, { intensity: 0.7, rays: 0.6, ghosts: 0.5, veil: 0.05 });
    post.sunMesh.scale.setScalar(2.0); const u0 = post.update; post.update = (o) => { u0(o); post.sunMesh.material.color.multiplyScalar(2.5); post.rays.blendMode.opacity.value = 0.18 * (FL ? FL.near : 0); }; };
  globalThis.__DZ = { W, C, rig: rigV };
  globalThis.__CAST = Object.values(C.P);
  return out;
}
