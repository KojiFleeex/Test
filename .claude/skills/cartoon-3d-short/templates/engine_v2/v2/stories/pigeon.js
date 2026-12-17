// pigeon.js - "How A Pigeon Saved 194 Soldiers" - INTEGRATED story: pigeonworld (pocket, ridge, battery, wings + walkway, loft) + pigeoncast
// (Cher Ami, basket flock, soldiers, keeper) + camera/light/focus. Plan: shorts/pigeon/REGIE.md. Contract: ./pigeon_layout.js.
// Frames: engine F = voice f + PRE. Render F 0..END+PRE-1.
//   cd templates/engine_v2 && bash run_seq.sh t_story.html out_pigeon 0 1438 "story=pigeon"
//   dev: "story=pigeon&pick=0,27,99,..." renders those VOICE frames as engine frames 0,1,2,...
import * as THREE from "three";
import { buildPigeonWorld } from "../pigeonworld.js";
import { makePigeonCast } from "../pigeoncast.js";
import { camTrack as camTrackM } from "../camera.js";
import { outdoorLook } from "../outdoor.js";
import { addSunFlare, RimLight } from "../sunfx.js";
import { thumbVariant, thumbLight, thumbDof } from "../thumb.js";
import * as L from "./pigeon_layout.js";
const { PRE, END, K, T, BK, WR, MJ, YT, LOFT, slowT } = L;

export { PRE, END };
export const frames = END + PRE, fps = 30, preset = "day";
// THUMBNAIL SCENES (?tn=A|B|C&pick=<voice frame>): own camera, never used by the video
export const THUMBS = {
  _base: { frame: 1390, emo: "content", bokeh: 2.0, fill: 1.0 },
  A: { label: "Eine Hand (Vogel vor dem Steg)", frame: 1390, cam: { pos: [32.4, 1.95, 26.0], look: [30.95, 1.75, 24.75], fov: 34, roll: 0 }, text: [] },
  B: { label: "LAST (letzter Kopf im Korb)", frame: 552, cam: { pos: [-14.55, 0.35, 23.0], look: [-14.86, -0.05, 21.85], fov: 34, roll: 0 }, text: ["LAST"] },
  C: { label: "Steigflug mit Kapsel", frame: 930, cam: null, text: [] },
};

const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hyp3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const D2R = Math.PI / 180;
const S = (pos, look, fov = 44, roll = 0) => ({ pos, look, fov, roll });
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// ================================================================ fixed camera states (REGIE.md Sinneinheiten)
const RIMY = -0.12, BOXY = -0.17;
const HK0 = S([-14.85, 0.34, 23.05], [-15.0, -0.35, 17.6], 64), HK1 = S([-14.85, 0.32, 22.8], [-14.95, -0.3, 17.6], 58);
const OS0 = S([-14.6, -0.05, 22.65], [-14.4, -0.5, 16.5], 60), OS1 = S([-14.95, 0.95, 23.45], [-13.6, -0.65, 15.0], 66);   // V2: bird stays in the lower foreground
const KS0 = S([-14.0, 36, 27], [-14, -2, 15.2], 66), KS1 = S([-14.0, 34.5, 26.4], [-14, -2, 15.2], 64);   // V2: overhead, whole ring, canopy lifted (pigeonworld LIFT)   // V2: steeper, front crowns out of frame
const SC0 = S([-14.2, -0.85, 15.9], [-12.5, 0.9, 7.5], 60), SC1 = S([-14.15, -0.85, 15.6], [-12.5, 0.8, 7.8], 58);
const YT0 = S([-19.6, 0.7, 16.2], [-10.8, 0.4, 12.4], 52), YT1 = S([-19.3, 0.7, 16.0], [-10.8, 0.4, 12.4], 50);
const BA0 = S([24.6, 4.5, -15.0], [27.5, 4.0, -18.0], 40), BA1 = S([22.0, 5.6, -14.2], [27.4, 4.9, -20.6], 56);
const OW0 = S([-20.8, 0.2, 24.4], [-16.2, 0.9, 17.6], 49), OW1 = S([-20.6, 0.25, 24.0], [-16.2, 0.9, 17.6], 47);
const BK0 = S([-15.3, 0.25, 24.0], [-15.5, -0.35, 20.6], 80), BK1 = S([-15.3, 0.3, 23.6], [-15.5, -0.3, 20.6], 70);
const SN0 = S([-14.6, 0.7, 24.6], [-15.4, 0.1, 20.8], 55), SN1 = S([-14.65, 0.75, 24.6], [-15.4, 0.6, 20.6], 55);
const LB0 = S([-14.3, 1.1, 24.2], [-14.85, -0.25, 21.7], 38), LB1 = S([-14.4, 0.95, 23.8], [-14.85, -0.2, 21.7], 34);
const EY0 = S([-14.2, 0.5, 22.85], [-15.1, 0.45, 20.6], 42), EY1 = S([-14.25, 0.5, 22.7], [-15.1, 0.45, 20.6], 38);
const PA0 = S([-13.75, 0.78, 22.8], [-13.75, -0.17, 21.6], 44), PA1 = S([-13.75, 0.75, 22.7], [-13.75, -0.17, 21.6], 42);
const ST0 = S([-13.88, 0.62, 22.42], [-13.84, BOXY, 21.74], 54), ST1 = S([-13.88, 0.6, 22.38], [-13.84, BOXY, 21.74], 52);   // V2: whole "stop it." in frame
const CP0 = S([-12.75, 0.32, 21.95], [-14.0, -0.02, 21.35], 40), CP1 = S([-12.8, 0.44, 21.9], [-14.15, 0.2, 21.22], 38);   // V2: capsule side (+x), paper roll lower left   // V2: from the capsule (left-leg) side, paper roll in frame
const BR0 = S([0.4, 5.1, 24.3], [2.9, 5.8, 20.8], 46), BR1 = S([0.55, 5.15, 24.1], [3.1, 5.9, 20.9], 44);
const WIDE = S([1.5, 8.5, 32.5], [15, 1.5, 22.6], 60);
const SIL0 = S([-11.25, 0.45, 11.1], [-13.9, -0.95, 17.6], 58), SIL1 = S([-11.3, 0.5, 11.3], [-13.9, -0.85, 17.6], 56);   // V2: lower, the scout's face carries the silence
const HO0 = S([22.0, 4.2, 26.8], [32.4, 2.6, 23.0], 68), HO1 = S([26.8, 3.3, 25.3], [32.4, 2.6, 23.0], 60);
const LD0 = S([27.9, 2.7, 22.2], [31.0, 1.6, 24.0], 48), LD1 = S([28.05, 2.65, 22.3], [31.0, 1.65, 24.0], 46);
const HU0 = S([-12.2, 0.6, 20.6], [-13.6, 1.0, 17.2], 62), HU1 = S([-12.5, 0.65, 20.95], [-13.9, 1.1, 17.3], 60);
const CO0 = S([-3.0, 1.35, 22.2], [-7.0, 1.5, 19.6], 78), CO1 = S([-2.4, 1.35, 23.2], [-5.6, 1.6, 21.2], 76);
const EN0 = S([33.0, 2.05, 26.7], [30.95, 1.75, 24.7], 46), EN1 = S([32.7, 2.0, 26.35], [30.95, 1.75, 24.7], 42);

export async function build({ scene, look, camera, renderer, w, h }) {
  const QS = new URLSearchParams(globalThis.location?.search || "");
  const TN = thumbVariant(QS, THUMBS);
  globalThis.__DIO = true;
  const W = buildPigeonWorld(scene, look, { renderer });
  const C = makePigeonCast(scene, W);

  // ---------------- bird-relative cameras (analytic flight path: C.flight(slowT(f)))
  const fdir = (f) => { const g = slowT(f), a = C.flight(g - 2), b = C.flight(g + 2); return nrm([b[0] - a[0], 0.6 * (b[1] - a[1]), b[2] - a[2]]); };
  const side = (d) => nrm([d[2], 0, -d[0]]);
  const chase = (f) => { const b = C.flight(slowT(f)), d = fdir(f), s = side(d); return S(add3(add3(add3(b, d, -1.5), [0, 0.42, 0]), s, -0.35), add3(b, d, 2.2), 80); };
  const profile = (f) => { const b = C.flight(slowT(f)), d = fdir(f), s = side(d); return S(add3(add3(b, s, -2.0), d, 0.4), add3(b, [0, -0.05, 0]), 50); };
  const belly = (f) => { const b = C.flight(slowT(f)), d = fdir(f), s = side(d); return S(add3(add3(add3(b, [0, -1.5, 0]), d, -1.2), s, 0.5), add3(add3(b, [0, -0.12, 0]), d, 0.4), 50); };
  const ahead = (f) => { const b = C.flight(slowT(f)), d = fdir(f), s = side(d); return S(add3(add3(add3(b, d, 1.7), [0, 0.35, 0]), s, 0.6), add3(b, [0, -0.05, 0]), 54); };
  // V2 hit shot: camera height FROZEN at the hit point, so the drop after the hit reads in frame (bird falls below centre)
  const hitCam = (f) => { const b0 = C.flight(T.hit), b = C.flight(slowT(f)), d = fdir(T.hit), s = side(d), u = (f - 856) / 24;
    return S(add3(add3(add3(b0, s, -2.1), d, -0.2 + 0.9 * u), [0, -0.25, 0]), [lerp(b0[0], b[0], 0.85), lerp(b0[1], b[1], 0.55) - 0.05, lerp(b0[2], b[2], 0.85)], 48); };
  // V2 leg shot: side close-up at body height, slightly below, on the capsule (left) side
  const legCam = (f) => { const b = C.flight(slowT(f)), d = fdir(f), s = side(d); return S(add3(add3(add3(b, s, -1.7), d, 0.15), [0, -0.5, 0]), add3(add3(b, [0, -0.08, 0]), d, 0.02), 34); };
  const profileR = (f) => { const b = C.flight(slowT(f)), d = fdir(f), s = side(d); return S(add3(add3(add3(b, s, -1.25), d, 0.25), [0, 0.05, 0]), add3(b, [0, -0.08, 0]), 56); };
  const flyRise = (f) => { const b = C.flight(slowT(f)), d = fdir(f), k = sm(T.wings0 - 2, T.wings0 + 40, f), near = S(add3(add3(b, d, -1.8), [0, 0.6, 0]), add3(b, d, 2.5), 60);
    return S([lerp(near.pos[0], WIDE.pos[0], k), lerp(near.pos[1], WIDE.pos[1], k), lerp(near.pos[2], WIDE.pos[2], k)], [lerp(near.look[0], WIDE.look[0], k), lerp(near.look[1], WIDE.look[1], k), lerp(near.look[2], WIDE.look[2], k)], lerp(60, WIDE.fov, k)); };

  const camTrack = (keys) => camTrackM(keys, { end: END });
  const cam = camTrack([
    [0, HK0], [92, HK1, "linear", 0, 1],
    [93, OS0, "cut"], [160, OS1, "inOutSine", 0, 1],
    [161, KS0, "cut"], [199, KS1, "linear", 0, 1],
    [200, SC0, "cut"], [235, SC1, "linear", 0, 1],
    [236, YT0, "cut"], [283, YT1, "linear", 0, 1],
    [284, BA0, "cut"], [318, BA1, "inOutSine", 0, 1],
    [319, OW0, "cut"], [360, OW1, "linear", 0, 1],
    [361, BK0, "cut"], [443, BK1, "linear", 0, 1],
    [444, SN0, "cut"], [512, SN1, "linear", 0, 1],
    [513, LB0, "cut"], [570, LB1, "linear", 0, 1],
    [571, EY0, "cut"], [621, EY1, "linear", 0, 1],
    [622, PA0, "cut"], [700, PA1, "linear", 0, 1],
    [701, ST0, "cut"], [735, ST1, "linear", 0, 1],
    [736, CP0, "cut"], [791, CP1, "linear", 0, 1],
    [792, CP1, "cut"], [812, CP1, "hold", 0, 1],
    [813, chase, "cut"], [855, chase, "linear", 0, 1],
    [856, hitCam, "cut"], [880, hitCam, "linear", 0, 1],
    [881, legCam, "cut"], [921, legCam, "linear", 0, 1],
    [922, ahead, "cut"], [944, ahead, "linear", 0, 1],
    [945, profileR, "cut"], [975, profileR, "linear", 0, 1],
    [976, flyRise, "cut"], [1048, flyRise, "linear", 0, 1],
    [1049, HO0, "cut"], [1122, HO1, "linear", 0, 1],
    [1123, LD0, "cut"], [1151, LD1, "linear", 0, 1],
    [1152, SIL0, "cut"], [1212, SIL1, "linear", 0, 1],
    [1213, HU0, "cut"], [1279, HU1, "linear", 0, 1],
    [1280, CO0, "cut"], [1339, CO1, "linear", 0, 1],
    [1340, EN0, "cut"], [END - 1, EN1, "linear", 0, 1],
  ]);
  const CUTS = [93, 161, 200, 236, 284, 319, 361, 444, 513, 571, 622, 701, 736, 792, 813, 856, 881, 922, 945, 976, 1049, 1123, 1152, 1213, 1280, 1340];

  // ================================================================ light: sun from the LEFT, slightly behind (shadows run toward the loft)
  const LOOKO = { sunAz: 250, sunEl: 42, sunI: 4.4, exposure: 1.0, shadowSoft: 4, ao: { radius: 1.2, intensity: 2.4 } };
  const lookAt = () => outdoorLook({ preset: "day", over: LOOKO });
  // focus windows [a, b, point(f), bokeh, rangeK]
  const BIRD = (f) => C.bird(f);
  const FOC = [
    [0, 93, (f) => add3(BIRD(f), [0, 0.1, 0]), 2.0, 0.18],
    [513, 571, (f) => BIRD(Math.max(f, 548)), 2.2, 0.1],
    [571, 622, (f) => BIRD(f), 2.2, 0.16],
    [622, 736, () => [WR.x - 0.22, BOXY, WR.z + 0.15], 2.4, 0.12],
    [736, 804, () => [-14.28, -0.06, 21.22], 2.2, 0.12],
    [804, 976, (f) => C.flight(slowT(f)), 1.8, 0.15],
    [1123, 1152, () => [31.4, 1.7, 23.4], 1.8, 0.15],
    [1340, END, () => [30.95, 1.75, 24.75], 2.2, 0.12],
  ];
  const focK = (f) => { let k = 0, P = null, bo = 0, rk = 0.1; for (const [a, b, fn, o, r] of FOC) { const wv = (f >= a && f < b ? 1 : 0); if (wv > k) { k = wv; P = fn(f); bo = o; rk = r; } } return { k, P, bo, rk }; };

  const DBGC = QS.get("cam") ? QS.get("cam").split(",").map(Number) : null;
  const rigV = DBGC ? () => S(DBGC.slice(0, 3), DBGC.slice(3, 6), DBGC[6] || 50) : TN && TN.cam ? () => S(TN.cam.pos, TN.cam.look, TN.cam.fov, TN.cam.roll || 0) : (fv) => cam(Math.max(0, Math.min(END - 1, fv)));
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
      const f = TN ? TN.frame : Math.max(0, Math.min(END - 1, fv)), t = f / 30;
      const r = rigV(fv), dLook = hyp3(r.pos, r.look);
      W.od.update(f, cm, dLook, r.fov > 80 ? 0.04 : 25);
      W.update(f, t);
      C.act(f, t, { cam: cm });
      if (QS.get("dbg")) { scene.updateMatrixWorld(true); const rc = new THREE.Raycaster(), o = new THREE.Vector3(...r.pos), d = new THREE.Vector3(...r.look).sub(o).normalize(); rc.set(o, d);
        const hs = rc.intersectObjects(scene.children, true).filter((h) => h.object.visible).slice(0, 5);
        console.log("DBG f" + f + " " + hs.map((h) => [h.object.name, h.object.parent && h.object.parent.name, h.object.geometry && h.object.geometry.type, h.object.material && (h.object.material.color ? "#" + h.object.material.color.getHexString() : h.object.material.type), h.object.material && h.object.material.side, h.distance.toFixed(2), [h.point.x, h.point.y, h.point.z].map((v) => v.toFixed(2)).join(","), (() => { let a = h.object, n = 0, k = []; while (a && n < 8) { k.push(a.type + (a.geometry ? "" : "") + (a === C.P.major.object ? "[MAJOR]" : "") + (Object.entries(C.P).find(([, q]) => q.object === a || q.root === a) || [""])[0]); a = a.parent; n++; } return k.join(">"); })()].join("|")).join("  ;  "));
        console.log("DBGP cam " + r.pos.map((v) => v.toFixed(2)) + " " + Object.entries(C.P).map(([n, p]) => { const o = p.object || p.root; return n + ":" + (o.visible ? [o.position.x, o.position.y, o.position.z].map((v) => v.toFixed(2)).join(",") : "-"); }).join(" ")); }
      // hide the bird-flight decal + far battery crew when irrelevant; wings stay physical
      if (TN && TN.hide) for (const n of TN.hide) { if (C.P[n] && C.P[n].object) C.P[n].object.visible = false; }
    },
  };
  const RIML = new RimLight(scene, { color: "#cfe0ff", intensity: 1.6, elev: -6 });
  const RIMW = new RimLight(scene, { color: "#ffd2a0", intensity: 3.0, elev: -4 });
  let FL = null, POSTH = null;
  if (TN) thumbLight(scene, TN, { fillUp: TN.fillUp ?? 18 });
  API.afterLook = (f, c) => { W.od.fitShadow(look, API.shadowRadius(f)); if (FL) FL.track(c, look); const sf = new THREE.Vector3(...API.shadowFocus(f)); RIML.update(c, look, sf); RIMW.update(c, look, sf); };

  const PICK = QS.get("pick") ? QS.get("pick").split(",").map(Number) : null;
  const mapF = (F) => (PICK ? PICK[Math.min(PICK.length - 1, F)] : F - PRE);
  const out = {}; for (const [k, v] of Object.entries(API)) out[k] = typeof v === "function" ? (F, ...a) => v.call(API, mapF(F), ...a) : v;
  if (TN && TN.cam) out.dofAt = () => thumbDof(TN, TN.cam.pos, TN.cam.look, 1);
  const mbRaw = out.mbAt; out.mbAt = (F) => (PICK ? 0 : mbRaw(F));
  out.post = (post) => { POSTH = post;
    { const m = post.dof.cocMaterial; const a0 = "smoothstep(0.0,focusRange,abs(signedDistance))";
      if (m.fragmentShader.includes(a0)) { m.fragmentShader = m.fragmentShader.replace(a0, "smoothstep(0.4*focusRange,focusRange,abs(signedDistance))"); m.needsUpdate = true; } }
    if (!QS.get("nofl") && !TN) FL = addSunFlare(post, camera, { intensity: 0.5, rays: 0.4, ghosts: 0.3, veil: 0.04 }); };
  globalThis.__PIGEON = { W, C, rig: rigV, POSTH: () => POSTH };
  globalThis.__CAST = Object.values(C.P).filter((p) => p.pose);
  return out;
}
