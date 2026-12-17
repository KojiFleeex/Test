// pigeon3.js - Cher Ami V3 "Why He Opened a Bird Basket Under Fire" (shorts/pigeon/v3/REGIE_V3.md).
// New narration (shorts/pigeon/v3/voice.wav, words.json) and new cut order. The V2 world + cast (pigeonworld.js, pigeoncast.js)
// are reused through the SHARED timewarp (timewarp.js): every shot maps voice frame v -> story frame g of the V2 action, so the
// acting keeps its tested timing while the edit follows the new script. Slow motion around the hit is a rate table in the
// same warp (one time curve for body, wings, feathers, leg, surroundings; voice + captions stay real time).
// New in V3: lid trembles at every impact and stays still at the end, identical U.S. plates on the squad's ammo box and on the
// battery, loft sign "RAMPONT" (established at v470, recognised at v1073), map + finger insert, battery officer whose fire
// command never comes, five 0.5x low perspectives, camShots splines, temporal shutter (engine.js SHUTTER), light A/B (?light=A|B).
//   cd templates/engine_v2 && bash run_seq.sh t_story.html out_pigeon3 0 1429 "story=pigeon3"
//   dev: "story=pigeon3&pick=0,30,..." renders those VOICE frames as engine frames 0,1,2,...
import * as THREE from "three";
import * as L from "./pigeon_layout.js";
globalThis.__PIGEON_V3 = true;   // pigeon_layout.slowT -> identity (slow motion lives in the warp below)
import { buildPigeonWorld } from "../pigeonworld.js";
import { makePigeonCast, setNote } from "../pigeoncast.js";
import { camShots } from "../camera.js";
import { outdoorLook } from "../outdoor.js";
import { addSunFlare, RimLight } from "../sunfx.js";
import { makeWarp, rateKnots } from "../timewarp.js";
import { canvasTex } from "../worldkit.js";
import { StickPuppet } from "../stick3d.js";
const { T, BK, WR, MJ, LOFT, GUNS, IMPACTS, FIRE, heightAt } = L;

export const PRE = 3, END = 1429;                 // voice frames 0..END-1 (47.6 s, voice.wav 47.58 s)
export const frames = END + PRE, fps = 30, preset = "day";

const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hyp3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const S = (pos, look, fov = 44, roll = 0) => ({ pos, look, fov, roll });
const gy = (x, z) => heightAt(x, z);

// ================================================================ the edit: shots in voice frames + their story time (V2 action)
// HIT = V2 story frame of the hit (layout T.hit). Slow motion (review section 4, remapped to the new voice: "hit" = v823):
//   v815 cut to the parallel profile | v823-829 dry impulse 28 % | v829-845 arc lead 35 % | v845-867 capsule + leg apart 40 %
//   (22 frames) | v867-883 speed returns 40 -> 100 % | then real time with the lag (g = v + 67.3 - ...)
const HIT = T.hit, VHIT = 823;
const SLOW = rateKnots(VHIT, HIT, [[6, 0.28], [16, 0.35], [22, 0.4], [16, [0.4, 1.0]]]);
const gAfter = SLOW[SLOW.length - 1];   // [883, ~890]
export const SHOTS = [
  // id, v0, story-time knots [[v, g]...], low = planned 0.5x perspective
  { id: "hook",   v: 0,    g: [[0, 407], [69, 447]], low: true },          // lid snaps up beside the lens, bird looks up, impact behind
  { id: "army",   v: 70,   g: [[70, 296], [104, 330]] },                     // "his own army": battery, U.S. plate on the shield
  { id: "boom",   v: 104,  g: [[104, 323], [137, 356]] },                    // pocket impact behind the squad's U.S. box
  { id: "ring",   v: 137,  g: [[137, 140], [206, 209]] },                    // "German troops surrounded": overhead, canopy lifts
  { id: "scout",  v: 206,  g: [[206, 170], [293, 236]], low: true },         // plinth level, scout climbs, slides back
  { id: "tree",   v: 293,  g: [[293, 240], [321, 268]] },                    // "Then their own artillery"
  { id: "gun",    v: 321,  g: [[321, 270], [365, 314]], low: true },         // ground level at the gun, U.S. free, fires
  { id: "duck",   v: 365,  g: [[365, 346], [392, 373]] },                    // "by mistake": helmet + duck
  { id: "wave",   v: 392,  g: [[392, 319], [430, 357]] },                    // "had to tell the gunners": major waves
  { id: "send",   v: 430,  g: [[430, 447], [470, 487]] },                    // staggered departures (birds sent before)
  { id: "loft",   v: 470,  g: [[470, 955], [500, 985]] },                    // loft sign RAMPONT + keeper scanning the sky
  { id: "last",   v: 500,  g: [[500, 536], [537, 573]] },                    // "one pigeon left"
  { id: "eye",    v: 537,  g: [[537, 573], [574, 622]] },                    // "Cher Ami."
  { id: "paper",  v: 574,  g: [[574, 622], [651, 701]] },                    // "scribbled down his position"
  { id: "stop",   v: 651,  g: [[651, 701], [683, 735]] },                    // "For heaven's sake, stop it."
  { id: "caps",   v: 683,  g: [[683, 736], [754, 804]] },                    // capsule on the leg, "let go"
  { id: "rise",   v: 754,  g: [[754, 804], [806, 848]], low: true },         // up out of the basket
  { id: "chase",  v: 806,  g: [[806, 848], [815, 855]] },
  { id: "hit",    v: 815,  g: [[815, 855], ...SLOW, [925, gAfter[1] + 42]] },// parallel profile, slow motion
  { id: "leg",    v: 925,  g: [[925, gAfter[1] + 42], [961, gAfter[1] + 78]] },
  { id: "kept",   v: 961,  g: [[961, 970], [1020, 1022]] },                  // "kept flying"
  { id: "where",  v: 1020, g: [[1020, 1022], [1073, 1068]] },                // "how would it know where to go?" (no loft in frame)
  { id: "home",   v: 1073, g: [[1073, 1068], [1114, 1126]] },                // sign recognised, final approach
  { id: "land",   v: 1114, g: [[1114, 1126], [1170, 1182]], low: true },     // backwards over the landing edge, focus -> keeper
  { id: "map",    v: 1170, g: [[1170, 1182], [1224, 1236]] },                // finger finds 276.4 on the map
  { id: "order",  v: 1224, g: [[1224, 1236], [1318, 1330]] },                // battery: the fire command that does not come
  { id: "still",  v: 1318, g: [[1318, 1160], [1368, 1210]] },                // basket again: flinch, the lid stays still
  { id: "hand",   v: 1368, g: [[1368, 1370], [END, 1431]] },                 // bandaged bird in a hand
];
const WARP = makeWarp(SHOTS.map((s) => s.g));
export const CUTS = SHOTS.slice(1).map((s) => s.v);
const shotAt = (v) => { let s = SHOTS[0]; for (const x of SHOTS) if (v >= x.v) s = x; return s; };
// impacts the basket feels (story frames, V2 world) + the far battery shots (smaller)
const BOOMS_G = IMPACTS.map((i) => [i[0], 1.0]).concat(FIRE.map((F) => [F, 0.35]));

export async function build({ scene, look, camera, renderer, w, h }) {
  const QS = new URLSearchParams(globalThis.location?.search || "");
  const LIGHT = QS.get("light") || "B";
  const FX = QS.get("fx") || "final", SHUT = +(QS.get("shutter") || 144);
  globalThis.__DIO = true;
  setNote(["We are along the road", "parallel 276.4.", "For heaven's sake,", "stop it."]);   // historical note: position first
  const W = buildPigeonWorld(scene, look, { renderer });
  const C = makePigeonCast(scene, W);
  T.wings0 = 1e6; T.wings1 = 1e6;   // AFTER the cast built its flight path: the walkway wings stay closed (no homing explanation before arrival)
  const { basket, WRbox } = C.props;
  const boxTop = C.boxTop, rimY = basket.rimY, LAND = C.LAND;

  // ---------------- identical U.S. plates: squad ammo box (front + left) and both gun shields
  const usPlate = () => canvasTex(256, 160, (x, w2, h2) => { x.fillStyle = "#b08a58"; x.fillRect(0, 0, w2, h2); x.fillStyle = "rgba(50,30,15,0.5)"; x.fillRect(0, 0, w2, 6); x.fillRect(0, h2 - 6, w2, 6);
    x.fillStyle = "#2a2a20"; x.font = "bold 96px Georgia, serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("U.S.", w2 / 2, h2 / 2 + 6); }, { srgb: true });
  const plateM = new THREE.MeshStandardMaterial({ map: usPlate(), roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 });
  const plate = (wd, ht, pos, ry, par = scene) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(wd, ht), plateM); m.position.set(...pos); m.rotation.y = ry; m.receiveShadow = true; par.add(m); return m; };
  plate(0.78, 0.46, [WR.x, gy(WR.x, WR.z) + WR.h * 0.55, WR.z + WR.d / 2 + 0.012], 0);
  plate(0.6, 0.38, [WR.x - WR.w / 2 - 0.012, gy(WR.x, WR.z) + WR.h * 0.55, WR.z], -Math.PI / 2);
  W.guns.forEach((g) => plate(0.95, 0.56, [0, 1.3, 0.25 + 0.05], 0, g.grp));

  // ---------------- loft sign (established v470, recognised v1073): plank above the entry hole, pigeon + RAMPONT
  const x0 = LOFT.x - LOFT.wx / 2, ly0 = gy(LOFT.x, LOFT.z) - 0.1;
  const signTex = canvasTex(512, 200, (x, w2, h2) => { x.fillStyle = "#e9dcc0"; x.fillRect(0, 0, w2, h2); x.strokeStyle = "#5a3e22"; x.lineWidth = 14; x.strokeRect(7, 7, w2 - 14, h2 - 14);
    x.fillStyle = "#7a2a22"; x.beginPath(); x.ellipse(96, 100, 46, 30, -0.2, 0, 6.3); x.fill(); x.beginPath(); x.arc(140, 74, 20, 0, 6.3); x.fill(); x.beginPath(); x.moveTo(158, 72); x.lineTo(178, 78); x.lineTo(158, 84); x.fill();
    x.beginPath(); x.moveTo(56, 96); x.lineTo(18, 118); x.lineTo(60, 116); x.fill();
    x.fillStyle = "#2a2018"; x.font = "bold 62px Georgia, serif"; x.textBaseline = "middle"; x.fillText("RAMPONT", 192, 104, 300); }, { srgb: true });
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.66, 1.7), [0, 1, 2, 3, 4, 5].map((i) => i === 1 ? new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.7 }) : new THREE.MeshStandardMaterial({ color: "#6b4a2a", roughness: 0.8 })));
  sign.position.set(x0 - 0.16, ly0 + LOFT.holeY + LOFT.holeR + 0.55, LOFT.z); sign.castShadow = true; scene.add(sign);
  signTex.center.set(0.5, 0.5);

  // ---------------- map board beside the keeper + pointing hand (insert v1170-1224)
  const MAPP = [29.35, 0, 25.75]; MAPP[1] = gy(MAPP[0], MAPP[2]) + 1.05;
  const mapTex = canvasTex(512, 384, (x, w2, h2) => { x.fillStyle = "#efe4c8"; x.fillRect(0, 0, w2, h2);
    x.strokeStyle = "rgba(90,110,80,0.35)"; x.lineWidth = 1; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(0, i * 48); x.lineTo(w2, i * 48); x.stroke(); x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h2); x.stroke(); }
    x.fillStyle = "rgba(80,120,60,0.35)"; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc((i * 97) % w2, (i * 53) % h2, 18 + (i % 4) * 6, 0, 6.3); x.fill(); }
    x.strokeStyle = "#8a5a2a"; x.lineWidth = 6; x.beginPath(); x.moveTo(20, 300); x.bezierCurveTo(160, 250, 260, 200, 500, 170); x.stroke();
    x.fillStyle = "#2a2018"; x.font = "bold 26px Georgia, serif"; x.fillText("276.4", 300, 150); x.font = "20px Georgia, serif"; x.fillText("Charlevaux", 40, 60);
    x.strokeStyle = "#b02a22"; x.lineWidth = 4; x.beginPath(); x.arc(330, 190, 22, 0, 6.3); x.stroke(); }, { srgb: true });
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 0.05), [0, 1, 2, 3, 4, 5].map((i) => i === 4 ? new THREE.MeshStandardMaterial({ map: mapTex, roughness: 0.85 }) : new THREE.MeshStandardMaterial({ color: "#6b4a2a", roughness: 0.8 })));
  board.position.set(...MAPP); board.rotation.y = -0.5; board.castShadow = true; scene.add(board);
  for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 6), new THREE.MeshStandardMaterial({ color: "#5a3e22" })); leg.position.set(MAPP[0] + s * 0.45 * Math.cos(0.5), MAPP[1] - 0.55, MAPP[2] - s * 0.45 * Math.sin(-0.5) - 0.05); scene.add(leg); }
  const handG = new THREE.Group(); scene.add(handG);
  { const sk = new THREE.MeshStandardMaterial({ color: "#f2efe8", roughness: 0.6 }), sl = new THREE.MeshStandardMaterial({ color: "#8a7a52", roughness: 0.85 }), ink = new THREE.MeshBasicMaterial({ color: "#121010", side: THREE.BackSide });
    const add = (geo, m, p, r = [0, 0, 0]) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.rotation.set(...r); o.castShadow = true; handG.add(o); const i = new THREE.Mesh(geo, ink); i.scale.setScalar(1.1); o.add(i); return o; };
    add(new THREE.CylinderGeometry(0.075, 0.08, 0.5, 12), sl, [0, 0, 0.3], [Math.PI / 2, 0, 0]);
    add(new THREE.SphereGeometry(0.085, 14, 10), sk, [0, 0, 0.02]);
    add(new THREE.CapsuleGeometry(0.022, 0.12, 4, 8), sk, [0.01, 0, -0.1], [Math.PI / 2, 0, 0]); }
  const mapN = new THREE.Vector3(Math.sin(-0.5), 0, Math.cos(-0.5));   // board front normal (+z face rotated)
  const mapPt = (u, v) => { const r = new THREE.Vector3(Math.cos(-0.5), 0, -Math.sin(-0.5)); return [MAPP[0] + r.x * (u - 0.5) * 1.2, MAPP[1] + (0.5 - v) * 0.9, MAPP[2] + r.z * (u - 0.5) * 1.2]; };
  const TARGET = mapPt(330 / 512, 190 / 384);

  // ---------------- battery officer (fire command that never comes) + lanyard
  const OFF = C.P.offizier;
  const g0 = GUNS[0], gyaw = Math.atan2(L.PK.x - g0.x, L.PK.z - g0.z);
  // gunner spot = the cast's own formula, set explicitly every frame (no position inherited from earlier shots [CM-33]);
  // officer 1.4 m to the RIGHT of the gunner as seen from the order camera (V3 first export: both on one sight line = two hats)
  const BDP = [g0.x - Math.sin(gyaw) * 1.6 + Math.cos(gyaw) * 1.25, 0, g0.z - Math.cos(gyaw) * 1.6 - Math.sin(gyaw) * 1.25]; BDP[1] = gy(BDP[0], BDP[2]);
  const OP = [BDP[0] + 1.52, 0, BDP[2] + 0.18]; OP[1] = gy(OP[0], OP[2]);
  const OH = Math.atan2(BDP[0] - OP[0], BDP[2] - OP[2]) + 0.5;   // turned between gunner and lens
  const lanyard = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 5), new THREE.MeshStandardMaterial({ color: "#c9b48a" })); scene.add(lanyard);
  const pose3 = (p, f, o, cam) => {   // minimal put(): same state contract as pigeoncast put
    p.object.visible = o.visible !== false; if (!p.object.visible) return;
    p.object.position.set(...o.pos); p.object.rotation.set(0, 0, 0); p.update(cam);
    const s = { action: o.action || "idle", emotion: o.emo || "neutral", actionStart: (o.aS ?? f - 150) / 30, faceCam: o.fc ?? 0.3, lifeK: o.life ?? 0.5, body: o.body || {} };
    if (o.arms) s.arms = o.arms; if (o.heading != null) s.heading = o.heading; if (o.look) s.lookAtWorld = new THREE.Vector3(...o.look); if (o.look && o.headLook) s.headLookWorld = new THREE.Vector3(...o.headLook);
    if (o.faces) s.faces = o.faces; if (o.eyes) s.eyes = o.eyes; p.pose(f / 30, s); p.object.updateMatrixWorld(true); };

  // ================================================================ cameras (voice frames), camShots: position + target splines
  const BKY = gy(BK.x, BK.z), hingeX = BK.x - BK.w / 2;
  const bird = (g) => C.bird(g);
  const flight = (g) => C.flight(g);
  const fdir = (g) => { const a = flight(g - 2), b = flight(g + 2); return nrm([b[0] - a[0], 0.6 * (b[1] - a[1]), b[2] - a[2]]); };
  const side = (d) => nrm([d[2], 0, -d[0]]);
  const G = (v) => WARP(v);
  // bird-relative rigs (story time from the warp)
  const profile = (v) => { const g = G(v), b = flight(g), d = fdir(Math.min(g, HIT - 1)), s = side(d), lead = sm(VHIT + 6, VHIT + 22, v) * 0.12;   // parallel profile, bird centred, small arc lead after the impulse
    return S(add3(add3(b, s, -1.9), d, 0.1 + lead), add3(add3(b, d, 0.05 + lead), [0, -0.03, 0]), 40); };
  const chase = (v) => { const g = G(v), b = flight(g), d = fdir(g), s = side(d); return S(add3(add3(add3(b, d, -1.6), [0, 0.35, 0]), s, -0.3), add3(b, d, 2.0), 72); };
  const legC = (v) => { const g = G(v), b = flight(g), d = fdir(g), s = side(d); return S(add3(add3(add3(b, s, -1.55), d, 0.1), [0, -0.42, 0]), add3(add3(b, [0, -0.12, 0]), d, 0.02), 36); };
  const ahead = (v) => { const g = G(v), b = flight(g), d = fdir(g), s = side(d); return S(add3(add3(add3(b, d, 1.8), [0, 0.3, 0]), s, 0.7), add3(b, [0, -0.05, 0]), 52); };
  const belowSky = (v) => { const g = G(v), b = flight(g), d = fdir(g), s = side(d); return S(add3(add3(add3(b, s, -1.4), d, 0.6), [0, -0.9, 0]), add3(b, [0, 0.15, 0]), 54); };
  const above = (v) => { const g = G(v), b = flight(g), d = fdir(g), s = side(d), u = sm(1020, 1073, v); return S(add3(add3(add3(b, d, -1.2), [0, 5.5 + 1.5 * u, 0]), s, 1.0), add3(add3(b, d, 1.4), [0, -3.0, 0]), 50); };   // high above the canopy: small bird, endless forest
  const homeC = (v) => { const k = sm(1073, 1114, v); return S([lerp(29.2, 30.7, k), lerp(LAND[1] + 1.6, LAND[1] + 0.7, k), lerp(17.6, 20.4, k)], [lerp(x0 - 0.3, LAND[0] - 0.1, k), lerp(LAND[1] + 1.1, LAND[1] + 0.55, k), LOFT.z], lerp(52, 46, k)); };   // north of the wing tent: sign + bird arriving from the left
  const riseC = (v) => { const g = G(v), b = bird(g), up = sm(758, 800, v); return S([-15.05, rimY - 0.02, 22.05], [lerp(-14.2, b[0], 0.7 * up), lerp(rimY + 1.6, b[1] + 0.3, up), lerp(21.0, b[2], 0.7 * up)], 86); };   // from the basket corner: major lower right, bird climbs past him
  const RIG = camShots([
    { f: 0, keys: [[0, S([hingeX + 0.36, rimY + 0.62, BK.z + 0.9], [BK.x + 0.45, rimY - 0.25, BK.z - 0.3], 80)], [69, S([hingeX + 0.4, rimY + 0.68, BK.z + 0.86], [BK.x + 0.5, rimY - 0.1, BK.z - 0.4], 78)]] },   // inside the hinge line: the lid rises at the left edge, birds below
    { f: 70, keys: [[70, S([24.2, 4.6, -14.6], [26.9, 4.1, -18.6], 38)], [104, S([23.6, 4.9, -14.2], [26.9, 4.2, -18.8], 36)]] },
    { f: 104, keys: [[104, S([WR.x + 0.55, boxTop + 0.3, WR.z + 2.7], [-13.2, -0.6, 11.6], 56)], [137, S([WR.x + 0.5, boxTop + 0.36, WR.z + 2.55], [-13.2, -0.5, 11.6], 54)]] },
    { f: 137, keys: [[137, S([-14.0, 37, 27.4], [-14, -2, 15.2], 66)], [206, S([-14.0, 34.2, 26.3], [-14, -2, 15.2], 63)]] },
    { f: 206, keys: [[206, S([-13.45, gy(-13.45, 12.7) + 0.25, 12.7], [-12.4, gy(-12.4, 9.0) + 1.5, 9.0], 76)], [292, S([-13.35, gy(-13.35, 12.5) + 0.3, 12.5], [-12.4, gy(-12.4, 9.0) + 1.3, 9.0], 72)]] },
    { f: 293, keys: [[293, S([-19.6, 0.7, 16.2], [-10.8, 0.4, 12.4], 52)], [320, S([-19.3, 0.7, 16.0], [-10.8, 0.4, 12.4], 50)]] },
    { f: 321, keys: [[321, S([24.25, gy(24.25, -17.6) + 0.3, -17.6], [25.6, gy(25.6, -20) + 1.5, -20.2], 84)], [364, S([24.4, gy(24.4, -17.8) + 0.3, -17.8], [25.6, gy(25.6, -20) + 1.6, -20.2], 80)]] },
    { f: 365, keys: [[365, S([-11.9, gy(-11.9, 19.2) + 1.05, 19.2], [-13.9, gy(-13.9, 17.4) + 1.1, 17.4], 56)], [391, S([-12.0, gy(-12, 19.4) + 1.0, 19.4], [-13.9, gy(-13.9, 17.4) + 1.0, 17.4], 54)]] },
    { f: 392, keys: [[392, S([-15.45, gy(-15.45, 18.75) + 1.35, 18.75], [MJ.x, gy(MJ.x, MJ.z) + 1.9, MJ.z], 50)], [429, S([-15.3, gy(-15.3, 18.6) + 1.45, 18.6], [MJ.x - 0.1, gy(MJ.x, MJ.z) + 2.05, MJ.z], 48)]] },
    { f: 430, keys: [[430, S([-14.6, 0.7, 24.6], [-15.4, 0.1, 20.8], 55)], [469, S([-14.65, 0.75, 24.6], [-15.4, 0.6, 20.6], 55)]] },
    { f: 470, keys: [[470, S([30.7, LAND[1] + 0.35, 20.6], [x0 - 0.2, LAND[1] + 1.15, LOFT.z + 0.2], 50)], [499, S([30.85, LAND[1] + 0.4, 20.8], [x0 - 0.2, LAND[1] + 1.15, LOFT.z + 0.25], 48)]] },
    { f: 500, keys: [[500, S([-14.3, 1.1, 24.2], [-14.85, -0.25, 21.7], 38)], [536, S([-14.4, 0.95, 23.8], [-14.85, -0.2, 21.7], 34)]] },
    { f: 537, keys: [[537, S([-14.2, 0.5, 22.85], [-15.1, 0.45, 20.6], 42)], [573, S([-14.25, 0.5, 22.7], [-15.1, 0.45, 20.6], 38)]] },
    { f: 574, keys: [[574, S([-13.75, 0.78, 22.8], [-13.75, -0.17, 21.6], 44)], [650, S([-13.75, 0.75, 22.7], [-13.75, -0.17, 21.6], 42)]] },
    { f: 651, keys: [[651, S([-13.88, 0.62, 22.42], [-13.84, -0.17, 21.74], 54)], [682, S([-13.88, 0.6, 22.38], [-13.84, -0.17, 21.74], 52)]] },
    { f: 683, keys: [[683, S([-12.75, 0.32, 21.95], [-14.0, -0.02, 21.35], 40)], [753, S([-12.8, 0.44, 21.9], [-14.15, 0.2, 21.22], 38)]] },
    { f: 754, keys: [[754, riseC], [805, riseC]] },
    { f: 806, keys: [[806, chase], [814, chase]] },
    { f: 815, keys: [[815, profile], [924, profile]] },
    { f: 925, keys: [[925, legC], [960, legC]] },
    { f: 961, keys: [[961, belowSky], [1019, belowSky]] },
    { f: 1020, keys: [[1020, above], [1072, above]] },
    { f: 1073, keys: [[1073, homeC], [1113, homeC]] },
    { f: 1114, keys: [[1114, S([29.5, gy(29.5, 22.5) + 0.3, 22.5], [31.3, gy(31.3, 23.6) + 1.95, 23.7], 84)], [1169, S([29.6, gy(29.6, 22.6) + 0.32, 22.6], [31.0, gy(31, 24) + 1.7, 24.0], 80)]] },   // 0.5x from the ground: board + bird above, keeper reaches up
    { f: 1170, keys: [[1170, S(add3(TARGET, [mapN.x * 1.25 + 0.3, 0.35, mapN.z * 1.25]), mapPt(0.55, 0.5), 40)], [1223, S(add3(TARGET, [mapN.x * 0.95 + 0.15, 0.22, mapN.z * 0.95]), TARGET, 36)]] },
    { f: 1224, keys: [[1224, S([25.6, OP[1] + 1.5, -15.4], [28.35, OP[1] + 1.3, -20.0], 50)], [1317, S([25.9, OP[1] + 1.45, -15.8], [28.35, OP[1] + 1.3, -20.0], 48)]] },   // officer faces the gunner and the lens, gun left
    { f: 1318, keys: [[1318, S([hingeX + 0.4, rimY + 0.68, BK.z + 0.86], [BK.x + 0.5, rimY - 0.1, BK.z - 0.4], 78)], [1367, S([hingeX + 0.42, rimY + 0.7, BK.z + 0.84], [BK.x + 0.5, rimY - 0.05, BK.z - 0.4], 76)]] },   // same low basket view as the hook: the lid stays still
    { f: 1368, keys: [[1368, S([33.0, 2.05, 26.7], [30.95, 1.75, 24.7], 46)], [END - 1, S([32.7, 2.0, 26.35], [30.95, 1.75, 24.7], 42)]] },
  ], { end: END });

  // ================================================================ focus (leading eye / subject) per shot
  const cherHead = () => { const o = new THREE.Vector3(); C.P.cher.headG.getWorldPosition(o); return [o.x, o.y, o.z]; };
  const headOf = (n) => C.head(n);
  const FOC = {
    hook: () => cherHead(), boom: () => [WR.x, boxTop - 0.1, WR.z + 0.45], scout: () => headOf("spaeher"), duck: () => headOf("gestuerzter"), wave: () => headOf("major"),
    loft: () => [x0 - 0.16, LAND[1] + 1.2, LOFT.z], last: () => cherHead(), eye: () => cherHead(), paper: () => [WR.x - 0.22, -0.17, WR.z + 0.15], stop: () => [WR.x - 0.1, -0.17, WR.z + 0.1],
    caps: () => [-14.28, -0.06, 21.22], rise: () => cherHead(), chase: () => cherHead(), hit: () => cherHead(), leg: (v) => add3(flight(G(v)), [0, -0.16, 0]), kept: () => cherHead(),
    land: (v) => (v < 1136 ? cherHead() : headOf("wart")), map: () => TARGET, order: () => headOf("offizier"), still: () => [BK.x + 0.4, rimY, BK.z], hand: () => cherHead(),
  };
  const BOKEH = { hook: 2.0, boom: 1.6, scout: 1.6, duck: 1.6, wave: 1.8, loft: 1.4, last: 2.2, eye: 2.2, paper: 2.4, stop: 2.2, caps: 2.2, rise: 1.6, chase: 1.6, hit: 1.8, leg: 2.0, kept: 1.4, land: 2.0, map: 2.2, order: 1.6, still: 1.8, hand: 2.2 };

  // ================================================================ light A/B (review: forest light test)
  const LOOK_A = { sunAz: 250, sunEl: 42, sunI: 4.4, exposure: 1.0, shadowSoft: 4, ao: { radius: 1.2, intensity: 2.4 } };
  const LOOK_B = { relAz: 150, sunEl: 30, sunI: 4.8, exposure: 1.04, shadowSoft: 4, ao: { radius: 1.2, intensity: 2.2 } };   // warm sun behind-side, rim on helmets/necks
  const lookAt = () => outdoorLook({ preset: "day", over: LIGHT === "A" ? LOOK_A : LOOK_B });
  const RIML = new RimLight(scene, { color: "#bcd4ff", intensity: LIGHT === "A" ? 1.6 : 2.1, elev: -6 });   // cool fill toward the eyes
  const RIMW = new RimLight(scene, { color: "#ffcf96", intensity: LIGHT === "A" ? 3.0 : 4.6, elev: -4 });   // warm rim (helmet edge, neck)

  let shake = 0;
  const API = {
    rig: (v) => RIG(Math.max(0, Math.min(END - 1, v))), lookAt,
    timeAt: (v) => Math.max(0, v) / 30,
    shadowFocus: (v) => { const r = RIG(v); return [r.look[0], Math.max(-6, Math.min(r.look[1] - 1, 20)), r.look[2]]; },
    shadowRadius: (v) => { const r = RIG(v); return cl(hyp3(r.pos, r.look) * 1.1, 6, 80); },
    dofAt: (v) => { const r = RIG(v), sh = shotAt(v), fn = FOC[sh.id], d = hyp3(r.pos, r.look);
      if (!fn || FX === "none") return { focus: d, range: Math.max(4, d * 0.3), bokeh: 0 };
      const P = fn(v), fd = hyp3(r.pos, P); return { focus: fd, range: Math.max(0.12, fd * 0.14), bokeh: BOKEH[sh.id] ?? 1.6 }; },
    motionPx: (v) => { const sh = shotAt(v).id; return ["chase", "hit", "leg", "kept", "where", "home", "rise", "send"].includes(sh) ? 140 : 6; },   // wing tips at 1080: ~120-150 px/frame
    cutAt: (v) => CUTS.includes(Math.round(v)),
    shutterAt: () => (FX === "none" || FX === "dof" ? { n: 1 } : { deg: SHUT }),   // review comparison: ?fx=none|dof|final, ?shutter=90|144
    update(vRaw, cm) {
      const v = Math.max(0, Math.min(END - 1, vRaw)), g = WARP(v), t = g / 30, sh = shotAt(v);
      const r = RIG(v), dLook = hyp3(r.pos, r.look);
      W.od.update(g, cm, dLook, r.fov > 80 ? 0.04 : 25);
      W.update(g, t);
      C.act(g, t, { cam: cm });
      // lid trembles with every impact (story time), not at all in the final basket shot
      let tr = 0; for (const [F, a] of BOOMS_G) { const u = g - F; if (u >= 0 && u < 24) tr += a * Math.exp(-u * 0.16) * Math.sin(u * 2.3); }
      if (sh.id === "still") tr = 0;
      basket.lid.rotation.z += 0.09 * tr; shake = tr;
      // hook: the bird looks UP at the lid (gaze before head, 3 frames), then to the impact
      if (sh.id === "hook") { const up = sm(8, 14, v) * (1 - sm(30, 40, v)), to = sm(33, 40, v); C.P.cher.headG.rotation.x -= 0.55 * up; C.P.cher.headG.rotation.y += 0.6 * to; }
      // battery officer + lanyard (order shot); hidden elsewhere
      const ord = sh.id === "order";
      OFF.object.visible = ord; lanyard.visible = ord;
      if (ord) {
        const down = sm(1290, 1308, v), take = sm(1236, 1250, v);
        pose3(OFF, v, { pos: OP, heading: OH, emo: v < 1290 ? "determined" : v < 1310 ? "surprised" : "neutral", fc: 0.35, look: add3(BDP, [0, 2.1, 0]),
          arms: [[0.4 + 2.2 * (1 - down), 1.9 * (1 - down) + 0.3, 0.4], [0.3, 0.45, 0.3]], faces: [[1291 / 30, "surprised"]] }, cm);
        const bd = C.P.bediener, rel = sm(1306, 1320, v); bd.object.updateMatrixWorld(true);
        pose3(bd, v, { pos: BDP, heading: gyaw + 0.3, emo: v < 1306 ? "determined" : "content", fc: 0.3, body: { leanF: 0.15 * (1 - rel), bodyY: -0.15 * (1 - rel) },
          arms: [[1.2 - 0.8 * rel, 0.6, 1.1], [0.4, 0.4, 0.3]], look: v < 1300 ? add3(OP, [0, 2.2, 0]) : null }, cm);
        const hA = toA(bd.anchor("handA", new THREE.Vector3())), gb = W.guns[0].grp.localToWorld(new THREE.Vector3(0, 1.0, -0.6)), tail = [gb.x, gb.y, gb.z];
        const sag = 0.25 * rel, mid = [(hA[0] + tail[0]) / 2, (hA[1] + tail[1]) / 2 - sag, (hA[2] + tail[2]) / 2];
        const dv = new THREE.Vector3(tail[0] - hA[0], tail[1] - hA[1], tail[2] - hA[2]); lanyard.scale.y = dv.length(); lanyard.position.set(...mid);
        lanyard.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dv.normalize());
      }
      // final basket shot: the major flinches at the expected boom (v1326), eyes shut, then slowly opens - the lid stays still
      if (sh.id === "still") { const fl = sm(1324, 1328, v) * (1 - sm(1340, 1356, v));
        const MW = [WR.x, 0, 20.55]; MW[1] = gy(MW[0], MW[2]);
        pose3(C.P.major, v, { pos: MW, heading: Math.atan2(BK.x - MW[0], BK.z + 1.2 - MW[2]), body: { bodyY: -0.35 - 0.3 * fl, leanF: 0.2 + 0.2 * fl, nod: 0.25 * fl }, emo: fl > 0.3 ? "wince" : v > 1350 ? "surprised" : "worried",
          eyes: fl > 0.3 ? "x" : v > 1350 ? null : "half", look: v > 1350 ? [BK.x - 0.5, rimY + 0.9, BK.z] : [BK.x, rimY, BK.z], fc: 0.4, faces: [[1352 / 30, "surprised"]] }, cm); }
      // map insert: the keeper's finger travels to the circled position
      handG.visible = sh.id === "map";
      if (handG.visible) { const k = sm(1176, 1206, v), a = mapPt(0.15, 0.85), p = [lerp(a[0], TARGET[0], k), lerp(a[1], TARGET[1], k) + 0.04 * Math.sin(Math.PI * k), lerp(a[2], TARGET[2], k)], tap = 0.02 * Math.max(0, Math.sin((v - 1206) * 0.5)) * sm(1206, 1210, v) * (1 - sm(1214, 1218, v));
        handG.position.set(p[0] + mapN.x * (0.1 + tap), p[1] + 0.02, p[2] + mapN.z * (0.1 + tap)); handG.lookAt(p[0] - mapN.x, p[1] - 0.6, p[2] - mapN.z); }
    },
  };
  const toA = (v) => [v.x, v.y, v.z];
  API.afterLook = (v, c) => { W.od.fitShadow(look, API.shadowRadius(v)); if (FL) FL.track(c, look); const sf = new THREE.Vector3(...API.shadowFocus(v)); RIML.update(c, look, sf); RIMW.update(c, look, sf); };
  let FL = null;

  const PICK = QS.get("pick") ? QS.get("pick").split(",").map(Number) : null;
  const mapF = (F) => { if (!PICK) return F - PRE; const i = Math.max(0, Math.min(PICK.length - 1, Math.floor(F))); return PICK[i] + (F - Math.floor(F)); };   // fractional F (shutter samples) stay inside the picked frame
  const out = {}; for (const [k, v] of Object.entries(API)) out[k] = typeof v === "function" ? (F, ...a) => v.call(API, mapF(F), ...a) : v;
  out.cutAt = (F) => (PICK ? true : API.cutAt(F - PRE));   // picks are independent stills: never blend across them
  out.post = (post) => { const m = post.dof.cocMaterial; const a0 = "smoothstep(0.0,focusRange,abs(signedDistance))";
    if (m.fragmentShader.includes(a0)) { m.fragmentShader = m.fragmentShader.replace(a0, "smoothstep(0.4*focusRange,focusRange,abs(signedDistance))"); m.needsUpdate = true; }
    if (!QS.get("nofl")) FL = addSunFlare(post, camera, { intensity: 0.5, rays: 0.4, ghosts: 0.3, veil: 0.04 }); };
  globalThis.__PIGEON = { W, C, rig: (F) => RIG(mapF(F)), warp: WARP, SHOTS, END };
  globalThis.__CAST = Object.values(C.P).filter((p) => p.pose);
  return out;
}
