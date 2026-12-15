// eiffel.js - "Why The Eiffel Tower Grows In Summer" - INTEGRATED story: eiffelworld (board, Paris, mast + lupe, sand drawer,
// demo frame, jar + kettle) + eiffeltower (deformable lattice, heat layer, strut model) + eiffelcast (engineer, tourist, helper,
// extras) + story-side overlays (bracket "~15 cm", loop iris). Plan: shorts/eiffel/REGIE.md. Contract: ./eiffel_layout.js.
// Frames: engine F = voice f + PRE. Render F 0..END+PRE-1; story frame END == frame 0 (loop through the lupe ring).
//   cd templates/engine_v2 && bash run_seq.sh t_story.html out_eiffel 0 1198 "story=eiffel"
//   dev: "story=eiffel&pick=0,84,172,..." renders those VOICE frames as engine frames 0,1,2,...
import * as THREE from "three";
import { buildEiffelWorld, LID_TOP } from "../eiffelworld.js";
import { buildEiffelTower } from "../eiffeltower.js";
import { makeEiffelCast } from "../eiffelcast.js";
import { camTrack as camTrackM } from "../camera.js";
import { outdoorLook } from "../outdoor.js";
import { addSunFlare, sunPath, RimLight } from "../sunfx.js";
import { PlanarReflection, planarMaterial, reflectFrame, noReflect, NOREFL } from "../reflect.js";
import { SNOW } from "../snow.js";
import { thumbVariant, thumbLight, thumbDof } from "../thumb.js";
import * as L from "./eiffel_layout.js";
const { PRE, END, K, KE, BOARD, SEINE, TOWER, LUPE, SPOT, DRAWER, CUTS, TIPCUT } = L;

export { PRE, END };
export const frames = END + PRE, fps = 30, preset = "day";
// THUMBNAIL SCENES (?tn=A|B&pick=<voice frame>): own camera, never used by the video (thumb_build.py)
export const THUMBS = {
  _base: { frame: 84, emo: "surprised", bokeh: 2.6, fill: 1.15 },
  A: { label: "Stift an alter Marke", frame: 84, cam: { pos: [2.4, 35.0, 10.4], look: [2.9, 37.3, 0.6], fov: 50, roll: -3 } },
  // review: B as base, low camera so the upper lattice stands against the sky (tree no longer behind it), text from A
  B: { label: "Totale vor Himmel", frame: 172, cam: { pos: [13, 3, 50], look: [-1, 24, -2], fov: 56, roll: 0 }, text: ["TALLER IN", "SUMMER?"] },
};
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hyp3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const toA = (v) => [v.x, v.y, v.z];
const D2R = Math.PI / 180;
const wrap = (f) => (f < 0 ? f + END : f >= END ? f - END : f);
const TY = BOARD.tableY;
const S = (pos, look, fov = 44, roll = 0) => ({ pos, look, fov, roll });

// ================================================================ camera plan (voice frames; REGIE.md Sinneinheiten)
const LP = LUPE.pos;
const HK0 = S([3.0, 36.9, 12.4], [2.8, 37.5, 0.6], 46);          // hook: tip left, lupe right-up, engineer right-low
const HKE = S([3.1, 37.0, 12.0], [2.85, 37.5, 0.6], 46);
// ChatGPT review Nr. 3: hook = WHOLE tower left + big lupe inset upper right (HUD) with a thin line to the tip
const HOOK = S([8.2, 17, 66], [5.2, 21, -2], 46);
const HOOKE = S([7.8, 17.2, 64.5], [5.2, 21.2, -2], 46);
const TOT = S([15, 14, 60], [-1, 20, -2], 54);                     // L2 totale, sun from the left, lean to the right
const TOT2 = S([14, 13.5, 56.5], [-1, 20.5, -2], 54);
const KNEE = S([4.6, 0.9, 44.2], [0.6, 2.4, 36.5], 94);           // knee ultra-wide at the lever (quay), drawer below
const SAND = S([0, 27, 49.4], [0, -5.4, 47.4], 42);              // top-down onto the sand (drawer open toward +z)
const SAND2 = S([0, 26, 49.3], [0, -5.4, 47.4], 42);
const WIND = S([5.6, 1.1, 42.6], [1.8, 3.1, 33.5], 96);            // tourist + pinwheel, tower behind
const WIND2 = S([5.3, 1.15, 42.2], [1.8, 3.2, 33.5], 96);
const UPL = S([9.2, 30, 9], [2.4, 37.2, 0.6], 50);                 // crane up the right side (outside the lattice, CM-08)
const LUPC = S([3.0, 37.4, 8.8], [3.2, 37.9, 0.7], 40);            // lupe closer: point + flag
const LUPC2 = S([3.1, 37.45, 8.2], [3.2, 37.9, 0.7], 40);
const PUSH = S([-6.4, 0.7, 11.0], [-9.6, 2.6, 7.2], 84);          // low front-right of the tourist: base, strained face, leg (QA 15,3 s: tree hid her)
const RIVA = S([4.5, 1.2, 16.0], [15.2, 1.2, 11.2], 58);           // under the front arch toward the demo frame
const RIV = S([15.84, 1.52, 14.1], [15.84, 1.37, 11.0], 26);         // macro: rivet + notch
const RIV2 = S([15.84, 1.5, 13.95], [15.84, 1.37, 11.0], 24);
const JAR = S([51.3, 0.6, 14.2], [63.2, -1.0, 11.4], 60);             // QA 18,4 s: helper on the lid (crank beside him, not in front), spout + kettle pouring at right
const JAR2 = S([52.0, 0.55, 13.9], [63.2, -1.0, 11.4], 58);
const LID = S([65.0, 0.5, 20.6], [62.4, -1.7, 12.9], 48);             // lid rim macro
const LID2 = S([64.9, 0.4, 20.1], [62.6, -1.7, 12.9], 46);
const BT = S([0.5, 19, 60], [0, 20.5, -2], 42);                    // B: whole tower front, heat layer
const BT2 = S([0.5, 19.5, 55.5], [0, 21, -2], 42);
const REVA = S([22, 36, 52], [2, 18, -2], 50);                       // QA 35,8 s: pull-out keeps the whole tower in frame (was empty lawn)
// review Nr. 4: end frame from behind-right of the jar: whole tower left (far), jar large right (near), kettle fully out of frame
const REV = S([99, 10, 45], [38, -2.5, 1.5], 57);
const REV2 = S([98.4, 9.9, 44.6], [38, -2.5, 1.5], 57);

const camTrack = (keys) => camTrackM(keys, { end: END });
const cam = camTrack([
  [0, HOOK],
  [95, HOOKE, "linear", 0, 1],
  [150, TOT, "inOutSine"],              // drift into the totale (inset already shrank into the tip)
  [193, TOT2, "linear"],
  [214, KNEE, "burst", 2],               // the Seine reflection leads down to the lever
  [215, KNEE, "hold", 0, 1],
  [230, SAND, "inOutSine"],              // review Nr. 6 + V2 review: top-down 6 f before "circle" (first trace visible ON the word)
  [296, SAND2, "linear", 0, 1],
  [297, WIND, "cut"],                    // match cut: sand loop -> pinwheel hub
  [338, WIND2, "linear", 0, 1],
  [362, UPL, "burst", 3],                // crane up with the gust to the lupe
  [380, LUPC, "inOutSine"],
  [440, LUPC2, "linear", 0, 1],
  [441, PUSH, "cut"],
  [472, PUSH, "hold", 0, 1],
  [500, RIVA, "burst", 1.6],             // review Nr. 7: lift over the grass tuft (camcheck F477)             // under the arch toward the demonstration frame
  [522, RIV, "inOutSine"],
  [542, RIV2, "linear", 0, 1],
  [543, JAR, "cut"],                     // form cut: rivet dome -> lid ribs
  [606, JAR2, "linear", 0, 1],
  [622, LID, "burst", 1],
  [674, LID2, "linear", 0, 1],
  [700, BT, "burst", 6],                 // whip from the lid ribs up to the lattice edge -> whole tower
  [900, BT2, "linear", 0, 1],
  [930, HK0, "burst", 3],                // back up: same view as the hook
  [998, HKE, "linear", 0, 1],
  [1054, HKE, "hold", 0, 1],             // winter: same frame
  [1100, REVA, "inOutSine", 4],
  [1145, REV, "inOutSine", 3],           // L3 -> L1 reveal, stops early: >= 1 s readable hold before the iris
  [1185, REV2, "linear", 0, 1],
  [1186, HOOK, "cut"],                   // loop iris: inside the closing lupe ring = frame 0
  [1196, HOOK, "hold", 0, 1],
]);
// review Nr. 2: on "tips away" cut from the tipping tower (BT, dashed neutral line) to the lupe; the dot leaves the centre line,
// "heat all of it" centres it, "taller" lifts it; then glide into the callback view (rejoins the track at TIPJ[1])
const LUPT = S([3.5, 37.2, 12.9], [3.55, 37.75, 0.7], 40), LUPT2 = S([3.5, 37.25, 12.2], [3.55, 37.8, 0.7], 40), TIPJ = [922, 952];   // whole dial in frame, engineer below
const mixS = (a, b, k) => S(a.pos.map((v, i) => lerp(v, b.pos[i], k)), a.look.map((v, i) => lerp(v, b.look[i], k)), lerp(a.fov, b.fov, k), lerp(a.roll, b.roll, k));
const camR = (f) => { if (f < TIPCUT || f >= TIPJ[1]) return cam(f);
  const lu = mixS(LUPT, LUPT2, cl((f - TIPCUT) / (TIPJ[0] - TIPCUT))); return f < TIPJ[0] ? lu : mixS(lu, cam(f), sm(TIPJ[0], TIPJ[1], f)); };
const DASH = [849, TIPCUT];              // dashed vertical through the old (neutral) tip position in the whole-tower shot
const IRIS = [1176, 1196];               // lupe-ring iris wipe (overlay); fully closed at 1186 = hidden cut

// ================================================================ build
export async function build({ scene, look, camera, renderer, w, h, overlay }) {
  const LAY = overlay || scene;
  const QS = new URLSearchParams(globalThis.location?.search || "");
  const TN = thumbVariant(QS, THUMBS);
  globalThis.__DIO = true;
  const W = buildEiffelWorld(scene, look, { renderer, w, h });
  const T = buildEiffelTower(scene, { look });
  const C = makeEiffelCast(scene, { tn: TN });
  const cast = C.cast;
  C.tune.lidTopY = LID_TOP; C.tune.helperMode = "lid";   // helper stands ON the lid (jar is 6x his height)

  // --- overlays: "~15 cm" bracket over the sand loop, loop iris ring
  const mkCanvasSprite = (cw, ch, draw, hgt) => { const c = document.createElement("canvas"); c.width = cw; c.height = ch; draw(c.getContext("2d"), cw, ch);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
    s.scale.set(hgt * cw / ch, hgt, 1); s.renderOrder = 60; s.visible = false; LAY.add(s); return s; };
  const BRK = mkCanvasSprite(1024, 300, (x, cw) => {
    x.lineCap = "round"; x.lineJoin = "round";
    const br = (col, lw) => { x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); x.moveTo(60, 150); x.lineTo(60, 230); x.moveTo(60, 230); x.lineTo(cw - 60, 230); x.moveTo(cw - 60, 230); x.lineTo(cw - 60, 150); x.stroke(); };
    br("rgba(20,16,12,0.85)", 30); br("#fff4d6", 14);
    x.font = "bold 132px Georgia, serif"; x.textAlign = "center"; x.textBaseline = "alphabetic";
    x.lineWidth = 22; x.strokeStyle = "rgba(20,16,12,0.9)"; x.strokeText("≈ 15 cm", cw / 2, 150); x.fillStyle = "#fff4d6"; x.fillText("≈ 15 cm", cw / 2, 150); }, 2.2);
  const DSH = mkCanvasSprite(64, 1024, (x, cw, ch) => { x.lineCap = "butt"; x.setLineDash([70, 44]);
    for (const [c, lw] of [["rgba(20,16,12,0.85)", 26], ["#fff4d6", 13]]) { x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); x.moveTo(cw / 2, 8); x.lineTo(cw / 2, ch - 8); x.stroke(); } }, 16);
  const IR = (() => { const g = new THREE.RingGeometry(1, 1.32, 96, 1); const c = document.createElement("canvas"); c.width = 512; c.height = 64; const x = c.getContext("2d");
    const gr = x.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, "#c8963e"); gr.addColorStop(0.18, "#8a5a2b"); gr.addColorStop(0.5, "#6b4423"); gr.addColorStop(1, "#3d2714"); x.fillStyle = gr; x.fillRect(0, 0, 512, 64);
    for (let i = 0; i < 40; i++) { x.strokeStyle = `rgba(30,18,8,${0.15 + 0.2 * Math.random()})`; x.beginPath(); x.moveTo(i * 13, 10); x.lineTo(i * 13 + 30, 60); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, depthTest: false, depthWrite: false, toneMapped: false, transparent: true })); m.renderOrder = 70; m.visible = false; m.frustumCulled = false;
    // QA 39,7 s: the ring alone shrank to a donut; an opaque wood field outside the rim makes it a real iris (closed = full cover)
    const out = new THREE.Mesh(new THREE.RingGeometry(1.3, 400, 96, 1), new THREE.MeshBasicMaterial({ color: 0x3d2714, depthTest: false, depthWrite: false, toneMapped: false, transparent: true }));   // transparent: sorted by renderOrder AFTER the hook HUD (else opaque pass draws it first)
    out.renderOrder = 70; out.frustumCulled = false; m.add(out); LAY.add(m); return m; })();
  // --- hook inset (review Nr. 3): the real dial texture in a wooden ring, upper right, thin line + circle to the tower tip
  const HUD = (() => { const g = new THREE.Group(); g.visible = false; LAY.add(g); const mats = [];
    const mk = (geo, o, ro) => { const mt = new THREE.MeshBasicMaterial({ depthTest: false, depthWrite: false, toneMapped: false, transparent: true, ...o }); mt.userData.op = o.opacity ?? 1; mats.push(mt);
      const m = new THREE.Mesh(geo, mt); m.renderOrder = ro; m.frustumCulled = false; g.add(m); return m; };
    const shadow = mk(new THREE.CircleGeometry(1.26, 96), { color: 0x000000, opacity: 0.3 }, 61);
    const ring = mk(new THREE.RingGeometry(0.98, 1.24, 96), { color: 0x7a4d24 }, 62);
    const rimO = mk(new THREE.RingGeometry(1.2, 1.26, 96), { color: 0x3d2714 }, 63);
    const rimI = mk(new THREE.RingGeometry(0.97, 1.03, 96), { color: 0xc8963e }, 63);
    const dial = mk(new THREE.CircleGeometry(0.985, 128), { map: W.lupe.tex }, 62);
    const lnD = mk(new THREE.PlaneGeometry(1, 1), { color: 0x1a120a, opacity: 0.8 }, 64), lnL = mk(new THREE.PlaneGeometry(1, 1), { color: 0xfff4d6 }, 65);
    // V2 review: no ring at the tip (read as a 2nd small measuring circle) - the line ends ON the tip in a small dot
    const tipD = mk(new THREE.CircleGeometry(1, 24), { color: 0x1a120a, opacity: 0.8 }, 64), tipL = mk(new THREE.CircleGeometry(0.62, 24), { color: 0xfff4d6 }, 65);
    // HUD-only big dot (the shared dial dot is ~3 px on a 160 px card): dark rim + red + highlight
    const dotD = mk(new THREE.CircleGeometry(1, 40), { color: 0x4a0804 }, 66), dotR = mk(new THREE.CircleGeometry(0.8, 40), { color: 0xe0281c }, 67), dotH = mk(new THREE.CircleGeometry(0.26, 20), { color: 0xffd0c0 }, 68);
    const disc = [shadow, ring, rimO, rimI, dial];
    // u: 0 = full inset, 1 = shrunk into the tip (exit); k = opacity
    const set = (cm, u, k, n) => { cm.updateMatrixWorld(); const dist = 2, hh = Math.tan((cm.fov * D2R) / 2) * dist, hw = hh * cm.aspect;
      g.position.copy(cm.position); g.quaternion.copy(cm.quaternion);
      const p = T.tip().project(cm), tx = p.x * hw, ty = p.y * hh, rt = 0.012 * hw, q = W.lupe.center().project(cm);
      const cx = lerp(0.5 * hw, q.x * hw, u), cy = lerp(0.6 * hh, q.y * hh, u), r = lerp(0.34 * hw, 0.03 * hw, u);   // exit: shrinks INTO the real lupe
      for (const m of disc) { m.position.set(cx, cy, -dist); m.scale.setScalar(r); } shadow.position.x += 0.05 * r; shadow.position.y -= 0.07 * r;
      for (const [m, o] of [[dotD, [0, 0]], [dotR, [0, 0]], [dotH, [-0.3, 0.32]]]) { const rd = 0.11 * r; /* V2 review: +30 % */ m.position.set(cx + (n[0] * 0.985 + o[0] * 0.11) * r, cy + (n[1] * 0.985 + o[1] * 0.11) * r, -dist); m.scale.setScalar(rd); }
      for (const m of [tipD, tipL]) { m.position.set(tx, ty, -dist); m.scale.setScalar(rt); }
      const dx = cx - tx, dy = cy - ty, Ln = Math.hypot(dx, dy) || 1, ux = dx / Ln, uy = dy / Ln, a0 = 0, b0 = Ln - r * 1.24, len = Math.max(0, b0 - a0);
      for (const [m, wd] of [[lnD, 0.011 * hw], [lnL, 0.005 * hw]]) { m.visible = len > 0.001; m.position.set(tx + ux * (a0 + len / 2), ty + uy * (a0 + len / 2), -dist); m.scale.set(Math.max(1e-4, len), wd, 1); m.rotation.set(0, 0, Math.atan2(uy, ux)); }
      for (const mt of mats) mt.opacity = mt.userData.op * k; g.visible = k > 0.005; };
    return { g, set }; })();
  const placeHud = (o, cm, ndcX, ndcY, dist) => { const v = V(ndcX, ndcY, 0.5).unproject(cm).sub(cm.position).normalize().multiplyScalar(dist); o.position.copy(cm.position).add(v); o.quaternion.copy(cm.quaternion); };

  // --- ctx for the cast (hand targets live in the world / tower modules)
  const groundAt = (x, z) => W.heightAt(x, z);
  const ctxBase = {
    groundAt,
    deckY: () => T.deckY(),
    deckShift: (f) => L.bendAt(f).map((v) => v * (TOWER.p3 / TOWER.H) ** 2),   // deck follows the (y/H)^2 bend of eiffeltower.js
  };

  // ================================================================ light: sun LEFT-front (az 295 = -x side, slightly +z)
  const LOOKO = { sunAz: 295, sunEl: 38, sunI: 4.4, exposure: 1.0, shadowSoft: 4, ao: { radius: 1.2, intensity: 2.4 } };
  const lookAt = () => { const L0 = outdoorLook({ preset: "day", over: LOOKO }); L0.over.grade = { ...L0.over.grade, sat: (L0.over.grade?.sat ?? 1.09) + 0.04 }; return L0; };
  let G0 = null;   // base grade copy (cool grade = blend toward a cooler grade, never mutates the preset)
  const gradeAt = (f) => { if (!look.p.grade) return; if (!G0 || look.p._g0 !== G0) { G0 = structuredClone(look.p.grade); look.p._g0 = G0; }
    const k = L.coolK(f), g = look.p.grade;
    g.sat = lerp(G0.sat, G0.sat * 0.85, k); g.warmHi = lerp(G0.warmHi, 0.05, k); g.coolLo = lerp(G0.coolLo, 0.22, k);
    g.gain = [lerp(G0.gain[0], 0.9, k), lerp(G0.gain[1], 0.97, k), lerp(G0.gain[2], 1.08, k)]; };

  // ================================================================ focus windows [a, b, focusPoint(f) -> [x,y,z], bokeh, rangeK]
  const FOC = [
    [214, 246, () => [0.6, 1.2, 39.3], 3.2, 0.1],
    [230, 297, () => toA(W.drawer.center()), 1.8, 0.14],
    [297, 362, () => { const p = C.where("tourist", 320, {}); return p ? [p[0] + 0.5, 2.0, p[2] + 0.4] : [3, 2, 37.6]; }, 3.6, 0.1],
    [380, 441, () => [LP[0], LP[1], LP[2]], 2.4, 0.12],
    [TIPCUT, 952, () => [LP[0], LP[1], LP[2]], 2.4, 0.12],
    [441, 498, () => [-9.4, 2.0, 7.9], 3.4, 0.1],
    [522, 543, () => [15.8, 1.38, 11.05], 5.0, 0.06],
    [543, 622, () => [61.2, -1.4, 12.8], 3.0, 0.12],
    [622, 675, () => [62.4, -1.4, 13.2], 3.6, 0.1],
    [930, 1054, () => [LP[0] - 0.6, LP[1] - 0.8, LP[2]], 2.6, 0.12],
  ];
  const focK = (f) => { let k = 0, P = null, bo = 0, rk = 0.1; for (const [a, b, fn, o, r] of FOC) { const wv = sm(a, a + 6, f) * (1 - sm(b - 6, b, f)) + (f >= a && f < a + 1 && CUTS.includes(a) ? 1 : 0); const kk = Math.min(1, wv); if (kk > k) { k = kk; P = fn(f); bo = o; rk = r; } } return { k, P, bo, rk }; };

  const rigV = TN ? () => S(TN.cam.pos, TN.cam.look, TN.cam.fov, TN.cam.roll || 0) : (fv) => camR(wrap(fv));
  const API = {
    rig: rigV, lookAt,
    timeAt: (f) => wrap(f) / 30,
    shadowFocus: (f) => { const r = rigV(f); return [r.look[0], Math.max(TY, Math.min(r.look[1] - 1, 30)), r.look[2]]; },
    shadowRadius: (f) => { const r = rigV(f), d = hyp3(r.pos, r.look); return cl(d * 1.1, 5, 120); },
    dofAt: (f) => { const r = rigV(f), d = hyp3(r.pos, r.look), c = focK(wrap(f));
      if (c.k > 0 && c.P) { const fd = hyp3(r.pos, c.P); return { focus: lerp(d, fd, c.k), range: lerp(Math.max(4, d * 0.3), Math.max(0.12, fd * c.rk), c.k), bokeh: lerp(0, c.bo, c.k) }; }
      return { focus: d, range: Math.max(4, d * 0.3), bokeh: 0 }; },
    mbAt: (f) => { const fw = wrap(f); if (CUTS.includes(fw) || fw === 1186) return 0;
      const a = rigV(f - 1), b = rigV(f), da = [0, 1, 2].map((i) => a.look[i] - a.pos[i]), db = [0, 1, 2].map((i) => b.look[i] - b.pos[i]), la = Math.hypot(...da), lb = Math.hypot(...db);
      const ang = Math.acos(cl((da[0] * db[0] + da[1] * db[1] + da[2] * db[2]) / (la * lb), -1, 1)) / D2R, tr = hyp3(a.pos, b.pos) / Math.max(1, lb) / D2R, sp = ang + tr + Math.abs(b.fov - a.fov) * 0.3;
      return Math.min(lerp(0.22, 0.38, sm(2.2, 5.5, sp)), 1.3 / Math.max(sp, 0.1)); },
    update(fv, cm) {
      const f = TN ? TN.frame ?? 84 : wrap(fv), t = f / 30;
      sunPath(look, f, [[0, LOOKO.sunAz, LOOKO.sunEl, 1, 0], [K.winter - 6, LOOKO.sunAz, LOOKO.sunEl, 1, 0], [K.winter + 6, LOOKO.sunAz, LOOKO.sunEl - 6, 0.82, 0], [K.turns + 10, LOOKO.sunAz, LOOKO.sunEl - 6, 0.82, 0], [K.jar2, LOOKO.sunAz, LOOKO.sunEl, 1, 0.15]]);
      gradeAt(f);
      const r = rigV(fv), dLook = hyp3(r.pos, r.look);
      W.od.update(f, cm, dLook, r.fov > 80 ? 0.04 : 25);
      SNOW.value = L.snowK(f);
      // tower state from the contract
      T.set({ bend: L.bendAt(f), grow: L.growAt(f), heat: L.heatK(f), sun: L.sunSideK(f), shade: L.shadeSideK(f), strut: L.strutK(f), time: t });
      W.update(f, t, cm);
      const n = L.tipN(f); W.lupe.set({ x: n[0], y: n[1], trail: W.tipTrail(f).slice(0, -1) });   // deterministic trail (pick/patch renders)
      // V2 review: the small real lupe is hidden while the inset is up (one measuring circle only); it appears where the inset lands
      W.lupe.group.visible = !!TN || (f >= 114 && f < 1186);
      { const on = f < 120 || f >= 1186; HUD.g.visible = false;
        if (!TN && on) { const u = f >= 1186 ? 0 : sm(98, 118, f); HUD.set(cm, u, f >= 1186 ? 1 : 1 - sm(108, 118, f), n); } }
      W.drawer.set(L.drawerOpen(f), L.drawU(f));
      W.demo.set(L.rivetK(f));
      // review Nr. 5: lid rim glows in the tower's sun ochre while heated, the lid widens a little, then turns + plop
      const jOff = 1 - sm(K.loose + 12, K.loose + 30, f);
      W.jar.set({ lidAngle: L.lidTurn(f), hop: 0.25 * Math.max(0, Math.sin(Math.PI * cl((f - L.PLOP) / 7))), glint: sm(L.GLINT - 6, L.GLINT, f) * (1 - sm(L.GLINT + 14, L.GLINT + 26, f)),
        heat: sm(K.hot2 - 2, K.hot2 + 8, f) * jOff, grow: sm(K.stretches - 4, K.stretches + 8, f) * jOff });
      // review Nr. 4: the same steam once more on "hot water" in the reveal
      W.kettle.set({ tilt: L.waterK(f), water: L.waterK(f), steam: sm(K.water2 - 6, K.water2, f) * (1 - sm(K.water2 + 14, K.water2 + 24, f)) });
      C.act(f, t, { ...ctxBase, cam: cm, lever: W.drawer.lever(), crank: W.kettle.crank() });
      // bracket "~15 cm" on the sand while "15 centimeters" (K.cm15 .. KE.wide + 12)
      { const k = sm(K.cm15 - 3, K.cm15 + 3, f) * (1 - sm(KE.wide + 8, KE.wide + 14, f)); BRK.visible = !TN && k > 0.01 && f >= 230 && f < 297;
        if (BRK.visible) { const c = W.drawer.center(); BRK.position.set(c.x, c.y + 0.3, c.z - 4.6); BRK.material.opacity = k; } }
      // dashed neutral line at the undeformed tip (BT shot until the cut to the lupe)
      { const k = sm(DASH[0], DASH[0] + 6, f); DSH.visible = !TN && f >= DASH[0] && f < DASH[1]; if (DSH.visible) { DSH.position.set(TOWER.x, TOWER.H - 3, TOWER.z + 1.2); DSH.material.opacity = k; } }
      // loop iris: wooden lupe ring closes over the reveal (hidden cut at 1186) and opens onto frame 0
      { const fw = f; IR.visible = !TN && fw >= IRIS[0] && fw < IRIS[1];
        if (IR.visible) { const u = fw < 1186 ? sm(IRIS[0], 1186, fw) : 1 - sm(1186, IRIS[1], fw);   // 0 open .. 1 closed
          const dist = 2, half = Math.tan((cm.fov * D2R) / 2) * dist, R = lerp(half * 2.4, half * 0.02, u);
          placeHud(IR, cm, 0, 0, dist); IR.scale.setScalar(Math.max(0.0001, R)); } }
    },
  };

  // ================================================================ LIGHT FX: planar mirror on the Seine, rim, flare
  camera.layers.enable(NOREFL); noReflect(W.water);
  const RF = new PlanarReflection(renderer, scene, { y: SEINE.y, w, h, res: 0.5 });
  planarMaterial(W.water.material, RF, { strength: 0.6, f0: 0.05, fmax: 0.5, distort: 0.05, tint: "#dcefff", key: "rfEf" });
  const RIM = new RimLight(scene, { color: "#cfe0ff", intensity: 2.0, elev: -6 });
  let FL = null;
  if (TN) thumbLight(scene, TN, { fillUp: TN.fillUp ?? 18 });
  API.afterLook = (f, c) => { W.od.fitShadow(look, API.shadowRadius(f)); reflectFrame(renderer, QS.get("norf") ? [] : [RF], c); if (FL) FL.track(c, look); RIM.update(c, look, V(...API.shadowFocus(f))); };

  const PICK = QS.get("pick") ? QS.get("pick").split(",").map(Number) : null;
  const mapF = (F) => (PICK ? PICK[Math.min(PICK.length - 1, F)] : F - PRE);
  const out = {}; for (const [k, v] of Object.entries(API)) out[k] = typeof v === "function" ? (F, ...a) => v.call(API, mapF(F), ...a) : v;
  if (TN) out.dofAt = () => thumbDof(TN, TN.cam.pos, [LP[0] - 0.6, LP[1] - 0.8, LP[2]], 1);
  const mbRaw = out.mbAt; out.mbAt = (F) => (PICK ? 0 : mbRaw(F));
  out.post = (post) => {
    { const m = post.dof.cocMaterial; const a0 = "smoothstep(0.0,focusRange,abs(signedDistance))";
      if (m.fragmentShader.includes(a0)) { m.fragmentShader = m.fragmentShader.replace(a0, "smoothstep(0.4*focusRange,focusRange,abs(signedDistance))"); m.needsUpdate = true; } }
    if (!QS.get("nofl") && !TN) FL = addSunFlare(post, camera, { intensity: 0.8, rays: 0.7, ghosts: 0.6, veil: 0.06 });
    post.sunMesh.scale.setScalar(2.0); const u0 = post.update; post.update = (o) => { u0(o); post.sunMesh.material.color.multiplyScalar(2.5); post.rays.blendMode.opacity.value = 0.18 * (FL ? FL.near : 0); }; };
  globalThis.__EF = { W, T, C, rig: rigV };
  globalThis.__CAST = cast;
  return out;
}
