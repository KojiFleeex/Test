// cats.js - "Why Ships Carried Cats" - INTEGRATED story: catsworld (quay + sailing ship + hold dollhouse + river/Amethyst) + catscast (cat, Simon,
// sailors, rats) + camera/light/focus. Plan: shorts/cats/REGIE.md. Contract: ./cats_layout.js.
// Frames: engine F = voice f + PRE. Render F 0..END+PRE-1; story state at f = END-1 continues into f = 0 (loop).
//   cd templates/engine_v2 && bash run_seq.sh t_story.html out_cats 0 1304 "story=cats"
//   dev: "story=cats&pick=0,27,99,..." renders those VOICE frames as engine frames 0,1,2,...
import * as THREE from "three";
import { buildCatsWorld } from "../catsworld.js";
import { makeCatsCast } from "../catscast.js";
import { camTrack as camTrackM } from "../camera.js";
import { outdoorLook } from "../outdoor.js";
import { addSunFlare, sunPath, RimLight } from "../sunfx.js";
import { PlanarReflection, planarMaterial, reflectFrame, noReflect, NOREFL } from "../reflect.js";
import { thumbVariant, thumbLight, thumbDof } from "../thumb.js";
import * as L from "./cats_layout.js";
const { PRE, END, K, SEA, HOLD, ramp } = L;

export { PRE, END };
export const frames = END + PRE, fps = 30, preset = "day";
// THUMBNAIL SCENES (?tn=A|B|C&pick=<voice frame>): own camera, never used by the video (thumb_build.py)
export const THUMBS = {
  _base: { frame: 1240, emo: "calm", bokeh: 2.0, fill: 1.0 },
  A: { label: "Ein Auge gegen Knickohr", frame: 1240, cam: { pos: [-12.5, 1.9, 24.2], look: [-9.5, 1.5, 18.5], fov: 26, roll: 0 }, text: [] },
  B: { label: "Sänfte mit Kapitän", frame: 226, cam: { pos: [-7, 5.4, 19.5], look: [-12.5, 3.6, 10], fov: 50, roll: 0 }, text: [] },
  C: { label: "Simon und die Medaille", frame: 1080, cam: { pos: [-28.5, 2.6, 36.5], look: [-28, 1.8, 31], fov: 40, roll: 0 }, text: ["HERO?"] },
};

const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hyp3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const D2R = Math.PI / 180;
const S = (pos, look, fov = 44, roll = 0) => ({ pos, look, fov, roll });
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ================================================================ camera plan (voice frames; REGIE.md Sinneinheiten)
const HOOK0 = S([-12.6, 1.5, 25.2], [-7.6, 1.1, 19.9], 70);   // V3 Bildregie: 0.5x-type paw/cushion height, rope diagonal, faces mid-frame                  // front-left of the pullers: faces readable, cushion bottom left
const HOOK1 = S([-12.6, 1.5, 24.4], [-9.0, 1.1, 19.7], 64);
const GAPC = S([-9.5, 3.5, 25.5], [-9.5, 0.9, 18.5], 38);                   // the gap + cat on her back
const SCR = S([-10.5, 2.4, 27.2], [-12.9, 1.7, 22.3], 42);
const SCR2 = S([-10.5, 2.4, 27.0], [-13.2, 1.7, 22.0], 40);
const LOOK = S([-7.5, 5.0, 13.5], [-7.6, 4.8, 7.4], 34);                   // lookout nods off
const LOOK2 = S([-7.5, 5.0, 13.7], [-7.6, 4.8, 7.4], 33);
const NAP = S([-12.6, 0.9, 17.0], [-9.5, 1.2, 18.7], 72);
const NAP2 = S([-12.2, 0.95, 17.4], [-9.5, 1.2, 18.7], 66);
const SED = S([-7, 6, 19], [-13, 3, 12], 56);                              // sedan up the plank
const SED2 = S([-7.4, 5.8, 18.4], [-13, 3.3, 11.5], 52);
const SAL = S([-8, 5.4, 15.5], [-12.5, 4.4, 6.0], 48);
const SAL2 = S([-8.2, 5.4, 15.3], [-12.5, 4.4, 6.0], 47);
const WHYC = S([-13.6, 4.3, 13.4], [-14.0, 4.1, 8.6], 30), WHYC2 = S([-13.8, 4.3, 13.0], [-14.0, 4.1, 8.6], 28);
const RAMP0 = S([-30, 4.5, 30], [-33, 1.6, 16.5], 60);
const RAMP1 = S([-30, 4.4, 29], [-31.5, 1.6, 16.5], 58);
const COOK0 = S([-24, 3.4, 27], [-24, 1.0, 16.5], 55);
const CRK0 = S([-17, 2.4, 25], [-18, 0.6, 16.5], 45);
const CRK1 = S([-17, 2.2, 24], [-18, 0.6, 16.5], 42);
const HFL = S([24, 9, 58], [24, 3.4, 28], 42);                             // hold flap folds down
const HFL2 = S([24, 7, 54], [24, 3.0, 27], 46);
const HEYE = S([22, 6, 37], [22, 1.2, 25], 50);                          // eyes in the dark
const HEYE2 = S([30, 6, 37], [30, 1.2, 23], 50);
const HCOOK = S([21.6, 0.9, 29.6], [21.6, 1.0, 24.8], 82);                   // fat rat on the cookie
const HCOOK2 = S([21.6, 0.95, 29.0], [21.6, 1.0, 24.8], 78);
const HWOOD = S([24.6, 5.0, 38], [24.6, 0.8, 31.1], 32);
const HWOOD2 = S([24.6, 4.8, 37.5], [24.6, 0.8, 31.1], 31);
const HROPE = S([28.8, 3.0, 40.5], [32.3, 1.3, 34.8], 32);                   // rope macro (fibres)
const HROPE2 = S([29.0, 2.9, 40], [32.3, 1.3, 34.8], 30);
const HCK = S([14.0, 3.2, 32.5], [16.6, 2.5, 26.4], 40);                       // cook at the barrel
const HCK2 = S([14.4, 3.1, 32.0], [16.8, 2.5, 26.4], 39);
const HLID = S([21, 6, 42], [19, 3.6, 26], 42);
const HLID2 = S([20, 5.4, 41], [17.5, 2.6, 27.5], 42);
const HTRT = S([14.5, 2.4, 29], [17.8, 1.0, 21.2], 36);                    // cat and the treat
const HTRT2 = S([15, 2.5, 29.5], [18.2, 1.0, 21.6], 38);
const HCLX = S([18.5, 7.5, 34], [17.5, 2.0, 20], 42);                      // CLIMAX: both ways in one frame, camera calm
const HCLX2 = S([19.5, 7.5, 34], [19.5, 2.4, 20], 42);
const HEXIT = S([30.5, 9, 34], [31.5, 1.2, 20.5], 46), HEXIT2 = S([30.3, 9, 33.5], [31.8, 1.2, 20.5], 45);
const RSIGN = S([-12, 6, 54], [-13.2, 3.5, 34], 40);                        // river: the 1949 sign at the bank
const RNAME = S([-20, 4, 46], [-30, 1.0, 31], 40);
const RIVA = S([-31, 3.0, 40], [-31, 2.2, 31], 40);
const RIVB = S([-31, 2.8, 39], [-30.5, 2.2, 31], 42);
const CLXB = S([29, 3.5, 33], [31.5, 1.0, 20.5], 48), CLXB2 = S([29.6, 3.4, 32.6], [31.6, 1.0, 20.5], 47);   // V4: calm side view, cat + rat in one frame
const CLXL = S([36.4, 1.3, 26.5], [30.2, 1.5, 20.2], 74), CLXL2 = S([36.4, 1.35, 26.2], [30.8, 1.5, 20.2], 72);   // V3: low from the right: cat sits at the exit, rat comes along the floor strip
const SIML = S([-21.5, 2.1, 31.6], [-32, 1.9, 31.6], 60), SIML2 = S([-22.6, 2.0, 31.6], [-31, 1.9, 31.6], 58);   // V3: deck height along the sprint
const ENDL = S([-8.1, 0.7, 25.8], [-7.3, 0.85, 20.6], 74), ENDL2 = S([-8.0, 0.8, 24.8], [-7.6, 1.0, 20.6], 66);   // V3: tooth height at the nibbled rope
const RIVC = S([-32, 12, 43], [-32, 1.6, 31.6], 44), RIVD = S([-26, 12, 43], [-26, 1.6, 31.8], 44);
const MED0 = S([-28.5, 2.6, 36.5], [-28, 1.8, 31], 40);
const MED1 = S([-28.4, 2.5, 35.5], [-28, 1.8, 31], 36);
const MED2 = S([-28.5, 2.6, 36.5], [-28, 1.8, 31], 46);
const CB0 = S([-6.8, 1.7, 29.5], [-7.2, 1.4, 20], 58);                       // callback wide
const CB1 = S([-6.8, 1.65, 28.5], [-7.2, 1.4, 20], 54);
const CEYE = S([-8.0, 5.4, 29.5], [-8.0, 1.1, 20.2], 36);                 // the one open eye
const CEYE2 = S([-8.0, 5.1, 28.8], [-8.0, 1.1, 20.2], 33);
const CRAT = S([-1.5, 2.3, 27], [-5.2, 1.4, 20.8], 40);                    // blau + rat at the rope
const CRAT2 = S([-2.0, 2.3, 26.5], [-5.4, 1.4, 20.8], 38);

const CLOOP = [1260, 1296];
const camTrack = (keys) => camTrackM(keys, { end: END });
const cam = camTrack([
  [0, HOOK0], [38, HOOK1, "linear", 0, 1],
  [39, GAPC, "cut"], [99, GAPC, "hold", 0, 1],
  [100, SCR, "cut"], [128, SCR2, "linear", 0, 1],
  [129, LOOK, "cut"], [158, LOOK2, "linear", 0, 1],
  [159, NAP, "cut"], [187, NAP2, "linear", 0, 1],
  [188, SAL, "cut"], [215, SAL2, "linear", 0, 1],
  [216, SED, "cut"], [251, SED2, "linear", 0, 1],
  [252, WHYC, "cut"], [263, WHYC2, "linear", 0, 1],
  [264, RAMP0, "cut"], [316, RAMP1, "linear", 0, 1],
  [317, COOK0, "cut"], [339, COOK0, "hold", 0, 1],
  [340, CRK0, "cut"], [377, CRK1, "linear", 0, 1],
  [378, HFL, "cut"], [410, HFL2, "linear", 0, 1],
  [411, HEYE, "cut"], [466, HEYE2, "linear", 0, 1],
  [467, HCOOK, "cut"], [502, HCOOK2, "linear", 0, 1],
  [503, HWOOD, "cut"], [538, HWOOD2, "linear", 0, 1],
  [539, HROPE, "cut"], [571, HROPE2, "linear", 0, 1],
  [572, HCK, "cut"], [620, HCK2, "linear", 0, 1],
  [621, HLID, "cut"], [682, HLID2, "linear", 0, 1],
  [683, HTRT, "cut"], [752, HTRT2, "linear", 0, 1],
  [753, HCLX, "cut"], [799, HEXIT, "linear"],
  [800, CLXB, "cut"], [840, CLXB2, "linear", 0, 1],
  [838, RSIGN, "cut"], [867, RSIGN, "hold", 0, 1],
  [868, RNAME, "cut"], [900, RNAME, "hold", 0, 1],
  [901, RIVA, "cut"], [968, RIVB, "linear", 0, 1],
  [969, SIML, "cut"], [1027, SIML2, "linear", 0, 1],
  [1028, MED0, "cut"], [1090, MED1, "linear", 0, 1], [1091, MED2, "inOutSine"], [1135, MED2, "hold", 0, 1],
  [1136, CB0, "cut"], [1190, CB1, "linear", 0, 1],
  [1191, ENDL, "cut"], [1221, ENDL2, "linear", 0, 1],
  [1222, CEYE, "cut"], [1282, CEYE2, "linear", 0, 1],
  [1283, CB0, "cut"], [1301, HOOK0, "inOutSine"],
]);
const CUTS = [39, 100, 129, 159, 188, 216, 252, 264, 317, 340, 378, 411, 467, 503, 539, 572, 621, 683, 753, 838, 868, 901, 969, 1028, 1136, 1191, 1222, 1283];
// exit insert: tight camera on the exit while the cat sits and the rat comes (inside the climax window, same cut family)
const camR = (f) => {
  if (f >= 252 && f < 264) { const Cc = globalThis.__CATS && globalThis.__CATS.C; if (Cc) { const h = Cc.head("blau", f); return S([h[0] + 2.6, h[1] + 0.2, h[2] + 3.4], h, 30); } }   // 'Why?': Blau's face, camera relative to his head (head() is analytic, CM-29)
  return cam(f);
};

export async function build({ scene, look, camera, renderer, w, h }) {
  const QS = new URLSearchParams(globalThis.location?.search || "");
  const TN = thumbVariant(QS, THUMBS);
  globalThis.__DIO = true;
  const W = buildCatsWorld(scene, look, { renderer });
  W.anchors.holdRope = [31.4, 0.45, 35.2];   // the cut fibres sit on the FRONT (+z) side of the coil (r 2.3); the cast used the coil centre = the rat sat inside the rope
  W.anchors.notch = [-6.8, 0.65, 21.5];   // ChatGPT V1 review: cat, rat and notch in ONE frame -> the bitten place sits on the tow rope next to the cat, not on the far coil
  W.tow.notchG.position.set(...W.anchors.notch);
  W.anchors.barrelR = 2.0; W.anchors.barrelH = 3.4;   // world barrels are r 2.0 / h 3.4 (the cast assumed 1.1 / 1.7): the cook stood INSIDE the barrel
  const C = makeCatsCast(scene, W);
  if (W.hold && W.hold.lidObj) W.hold.lidObj.visible = false;   // the cast owns the barrel lid (avoid two lids)

  // ================================================================ light: sun LEFT-front; grade per place
  const LOOKO = { sunAz: 300, sunEl: 40, sunI: 4.4, exposure: 1.0, shadowSoft: 4, ao: { radius: 1.2, intensity: 2.4 } };
  const lookAt = () => outdoorLook({ preset: "day", over: LOOKO });
  // focus windows [a, b, point(f), bokeh, rangeK]
  const FOC = [
    [0, 99, () => [-9.6, 1.2, 19.6], 2.4, 0.3],
    [539, 571, () => [32.3, 1.1, 34.8], 2.4, 0.1],
    [467, 538, () => [22.5, 0.9, 27], 1.8, 0.14],
    [1222, 1282, () => C.head("cat", 1240), 2.6, 0.08],
    [1191, 1222, () => [-6.8, 0.7, 21.5], 2.6, 0.08],
  ];
  const focK = (f) => { let k = 0, P = null, bo = 0, rk = 0.1; for (const [a, b, fn, o, r] of FOC) { const wv = (f >= a && f < b ? 1 : 0) * (1 - sm(b - 6, b, f)); if (wv > k) { k = wv; P = fn(f); bo = o; rk = r; } } return { k, P, bo, rk }; };

  const DBGC = QS.get("cam") ? QS.get("cam").split(",").map(Number) : null;   // dev: ?cam=px,py,pz,lx,ly,lz,fov overrides the camera
  const rigV = DBGC ? () => S(DBGC.slice(0, 3), DBGC.slice(3, 6), DBGC[6] || 50) : TN && TN.cam ? () => S(TN.cam.pos, TN.cam.look, TN.cam.fov, TN.cam.roll || 0) : (fv) => camR(Math.max(0, Math.min(END, fv)));
  const API = {
    rig: rigV, lookAt,
    timeAt: (f) => Math.max(0, f) / 30,
    shadowFocus: (f) => { const r = rigV(f); return [r.look[0], Math.max(-6, Math.min(r.look[1] - 1, 20)), r.look[2]]; },
    shadowRadius: (f) => { const r = rigV(f), d = hyp3(r.pos, r.look); return cl(d * 1.1, 6, 80); },
    dofAt: (f) => { const r = rigV(f), d = hyp3(r.pos, r.look), sf = Math.max(0, f), c = focK(sf);
      if (c.k > 0 && c.P) { const fd = hyp3(r.pos, c.P); return { focus: lerp(d, fd, c.k), range: lerp(Math.max(4, d * 0.3), Math.max(0.12, fd * c.rk), c.k), bokeh: lerp(0, c.bo, c.k) }; }
      return { focus: d, range: Math.max(4, d * 0.3), bokeh: 0 }; },
    mbAt: (f) => { const sf = Math.max(0, f); if (CUTS.includes(sf)) return 0;
      const a = rigV(f - 1), b = rigV(f), da = [0, 1, 2].map((i) => a.look[i] - a.pos[i]), db = [0, 1, 2].map((i) => b.look[i] - b.pos[i]), la = Math.hypot(...da), lb = Math.hypot(...db);
      const ang = Math.acos(cl((da[0] * db[0] + da[1] * db[1] + da[2] * db[2]) / (la * lb), -1, 1)) / D2R, tr = hyp3(a.pos, b.pos) / Math.max(1, lb) / D2R, sp = ang + tr + Math.abs(b.fov - a.fov) * 0.3;
      return Math.min(lerp(0.22, 0.38, sm(2.2, 5.5, sp)), 1.3 / Math.max(sp, 0.1)); },
    update(fv, cm) {
      const f = TN ? TN.frame : Math.max(0, fv), t = f / 30;
      // light path: afternoon sun sinks in the hold (22.9-27 s: day -> evening), grey river, full sun again on the quay
      sunPath(look, f, [[0, LOOKO.sunAz, LOOKO.sunEl, 1, 0], [K.you - 6, LOOKO.sunAz, LOOKO.sunEl, 1, 0], [K.patrols, LOOKO.sunAz - 20, LOOKO.sunEl - 22, 0.8, 0.45],
        [K.night2 + 4, LOOKO.sunAz - 26, LOOKO.sunEl - 26, 0.7, 0.55], [K.warship - 4, LOOKO.sunAz, LOOKO.sunEl - 4, 0.45, 0], [K.first, LOOKO.sunAz, LOOKO.sunEl - 4, 0.5, 0],
        [K.laziest - 6, LOOKO.sunAz, LOOKO.sunEl, 1, 0], [END, LOOKO.sunAz, LOOKO.sunEl, 1, 0]]);
      const r = rigV(fv), dLook = hyp3(r.pos, r.look);
      W.od.update(f, cm, dLook, r.fov > 80 ? 0.04 : 25);
      W.update(f, t);
      C.act(f, t, { cam: cm });
      if (f < 106 || f >= 1137) { const hnd = C.ropeHands(f); W.tow.set(hnd.a, hnd.b); }
      W.tow.notch(f >= K.laziest ? sm(K.laziest + 30, K.laziest + 85, f) * (1 - sm(END - 26, END - 2, f)) : 0); W.tow.notchG.scale.multiplyScalar(0.6);
      // warm lamp light for the hold (its interior is dark): only while the hold is the picture
      if (W.hold.flapG) W.hold.flapG.visible = f < 430 || f >= 838;   /* the folded-down side plate blocks the high hold cameras after the reveal */
      if (W.hold.roofG) W.hold.roofG.visible = f < 378 || f >= 838;
      HLAMP.visible = f >= 378 && f < 838; HLAMP.intensity = HLAMP.visible ? 70 : 0;
      if (TN && TN.hide) for (const n of TN.hide) { if (C.P[n]) C.P[n].object.visible = false; }
    },
  };
  const HLAMP = new THREE.PointLight("#ffd9a0", 0, 60, 1.6); HLAMP.position.set((HOLD.x0 + HOLD.x1) / 2, HOLD.y + 5.2, HOLD.z0 + 9); HLAMP.visible = false; scene.add(HLAMP);

  // ================================================================ light fx: planar mirrors on harbour and river, rim, flare
  camera.layers.enable(NOREFL); noReflect(W.water); noReflect(W.riverWater);
  const RF = new PlanarReflection(renderer, scene, { y: SEA.y, w, h, res: 0.5 });
  planarMaterial(W.water.material, RF, { strength: 0.6, f0: 0.05, fmax: 0.5, distort: 0.05, tint: "#dcefff", key: "rfCats" });
  planarMaterial(W.riverWater.material, RF, { strength: 0.35, f0: 0.04, fmax: 0.4, distort: 0.05, tint: "#e0e4e8", key: "rfCatsR" });
  const RIM = new THREE.Object3D(); void RIM;
  const RIML = new RimLight(scene, { color: "#cfe0ff", intensity: 1.6, elev: -6 });
  const RIMW = new RimLight(scene, { color: "#ffd2a0", intensity: 3.2, elev: -4 });   // V3: warm contour on the orange fur (hook, ending) + bright edge on Simon's black fur
  let FL = null, POSTH = null;
  if (TN) thumbLight(scene, TN, { fillUp: TN.fillUp ?? 18 });
  API.afterLook = (f, c) => { W.od.fitShadow(look, API.shadowRadius(f)); reflectFrame(renderer, QS.get("norf") ? [] : [RF], c); if (FL) FL.track(c, look); RIML.update(c, look, new THREE.Vector3(...API.shadowFocus(f))); { RIMW.update(c, look, new THREE.Vector3(...API.shadowFocus(f))); const hk = f < 100 || f >= 1136, sm2 = f >= 969 && f < 1136; RIMW.light.intensity *= hk ? 1 : sm2 ? 1.6 : 0; } };

  const PICK = QS.get("pick") ? QS.get("pick").split(",").map(Number) : null;
  const mapF = (F) => (PICK ? PICK[Math.min(PICK.length - 1, F)] : F - PRE);
  const out = {}; for (const [k, v] of Object.entries(API)) out[k] = typeof v === "function" ? (F, ...a) => v.call(API, mapF(F), ...a) : v;
  if (TN) out.dofAt = () => thumbDof(TN, TN.cam.pos, TN.cam.look, 1);
  const mbRaw = out.mbAt; out.mbAt = (F) => (PICK ? 0 : mbRaw(F));
  out.post = (post) => { POSTH = post;
    { const m = post.dof.cocMaterial; const a0 = "smoothstep(0.0,focusRange,abs(signedDistance))";
      if (m.fragmentShader.includes(a0)) { m.fragmentShader = m.fragmentShader.replace(a0, "smoothstep(0.4*focusRange,focusRange,abs(signedDistance))"); m.needsUpdate = true; } }
    if (!QS.get("nofl") && !TN) FL = addSunFlare(post, camera, { intensity: 0.6, rays: 0.5, ghosts: 0.4, veil: 0.05 }); };
  globalThis.__CATS = { W, C, rig: rigV, POSTH: () => POSTH };
  globalThis.__CAST = Object.values(C.P);
  return out;
}
