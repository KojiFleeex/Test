// copper.js - "Why Old Ships Wore Copper Pants" - the INTEGRATED story: copperworld (board + ships) + copperfx (macro props,
// signs, splash, smoke) + coppercast (pieces + acting), one camera track (flights + 3 planned hard cuts), DOF windows, light, loop.
// Frames: engine F = voice f + PRE. Render F 0..END+PRE-1 (1933 frames); story frame END == frame 0 (loop).
//   cd templates/engine_v2 && bash run_seq.sh t_story.html out_copper 0 1932 "story=copper"
//   dev: "story=copper&pick=120,450,..." renders the listed VOICE frames as engine frames 0,1,2,...
import * as THREE from "three";
import { buildCopperWorld } from "../copperworld.js";
import { makeCopperFX } from "../copperfx.js";
import { makeCopperCast } from "../coppercast.js";
import { ease, camTrack as camTrackM } from "../camera.js";
import { outdoorLook } from "../outdoor.js";
import { addSunFlare, sunPath, RimLight } from "../sunfx.js";
import { PlanarReflection, planarMaterial, reflectFrame, noReflect, NOREFL, sceneEnv, envToMetals, studioEnv, glossBand } from "../reflect.js";
import { PRE, END, SPOT, WATER_Y, BOARD } from "./copper_layout.js";
import { thumbVariant, thumbLight, thumbDof } from "../thumb.js";

export { PRE, END };
export const frames = END + PRE, fps = 30, preset = "day";
// THUMBNAIL SCENE (thumb.js, ?tn=A|B|C&pick=20): own camera, bigger pants, own face + light, never used by the video.
// pantsAt = waistband relative to the head; cam absolute (hook spot -3.0/51.5). Render: templates/scripts/thumb_build.py
export const THUMBS = {
  _base: { frame: 20, emo: "curious", face: { eyes: "wide", mouth: "oh", brow: [-0.42, 0.08], look: [0.55, -0.75] }, pantsScale: 1.4, pantsAt: [0.2, -0.26, 0.16], bokeh: 3.0, fill: 1.1, gloss: 0.32 },
  A: { label: "Authentisch", cam: { pos: [-3.1, 1.3, 53.75], look: [-2.76, 1.3, 51.5], fov: 42, roll: 1 } },
  B: { label: "Dynamisch", emo: "surprised", face: { eyes: "wide", mouth: "oh", brow: [-0.62, -0.12], look: [0.6, -0.8] }, pantsScale: 1.55, pantsAt: [0.22, -0.24, 0.22],
       cam: { pos: [-3.2, 0.95, 53.55], look: [-2.76, 1.35, 51.5], fov: 48, roll: -4 } },
  // D (Creator-Wahl): Untersicht aus B + Aufbau/Schrift aus C; Hand sichtbar am Bund, Gesicht UND Hose scharf
  D: { label: "Final", emo: "surprised", face: { eyes: "wide", mouth: "oh", brow: [-0.62, -0.12], look: [0.6, -0.8] }, pantsScale: 1.4, pantsAt: [0.18, -0.27, 0.2], grip: [0.13, -0.02, -0.03],
       cam: { pos: [-3.14, 0.85, 53.95], look: [-2.77, 1.5, 51.5], fov: 50, roll: -4 }, fill: 1.4, fillUp: 3, focusBoth: 1, range: 0.3, bokeh: 2.4, text: ["COPPER", "PANTS?!"] },
  C: { label: "Neugier", cam: { pos: [-3.1, 1.3, 54.0], look: [-2.74, 1.45, 51.5], fov: 50, roll: 1 }, text: ["COPPER", "PANTS?!"] },
};
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const s5 = (k) => { k = cl(k); return k * k * k * (k * (6 * k - 15) + 10); };
const L3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const nrm3c = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const A3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const hyp3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const toA = (v) => [v.x, v.y, v.z];
const D2R = Math.PI / 180, TAU = Math.PI * 2;
const wrap = (f) => (f < 0 ? f + END : f >= END ? f - END : f);   // voice frame -> [0, END)
export const CUTS = [352, 404, 475, 622, 692, 861, 920, 950, 1106, 1250, 1325, 1896, 1918];                           // hard cuts (voice frames): beach (Alarm teleports), soap, battery
const TY = BOARD.tableY;

// ----------------------------------------------------------------- camera: camTrack lives in camera.js since Copper V2 (identical code, end = END)
const camTrack = (keys) => camTrackM(keys, { end: END });
const S = (pos, look, fov = 44, roll = 0) => ({ pos, look, fov, roll });

// thumbnail-only copper pants: bigger, per-part tone, seam rivets, a riveted patch, darker worn hems, fine scratches
function thumbPants(pz, TN) {
  if (!pz) return; pz.scale.multiplyScalar(TN.pantsScale || 1);
  const k = 1.25; let base = null, brass = null, i = 0;
  pz.traverse((o) => { if (!o.isMesh || !(o.material?.metalness > 0.5)) return;
    if (o.geometry.type === "SphereGeometry") { o.userData.rivet = 1; return; }
    base = base || o.material; const m = o.material.clone(), t = [0, 0.05, -0.04, 0.03][i++ % 4];
    m.color.set("#c9682e").offsetHSL(0.004 * Math.sign(t), 0.02 * t, t * 0.6); m.roughness = Math.min(0.6, 0.24 + (t < 0 ? 0.08 : 0)); o.material = m;
    (TN._gb = TN._gb || []).push(glossBand(m)); });
  if (!base) return;
  const add = (g, m, x, y, z, rz = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.z = rz; o.castShadow = true; pz.add(o); return o; };
  const dark = base.clone(); dark.color.set("#7a3a1e"); dark.roughness = 0.55;
  const patch = base.clone(); patch.color.offsetHSL(-0.01, -0.06, -0.06); patch.roughness = 0.42;
  const scr = new THREE.MeshStandardMaterial({ color: "#f3c39a", metalness: 0.6, roughness: 0.35, envMap: base.envMap });
  const rv = new THREE.SphereGeometry(0.011, 8, 6), bm = base.clone(); bm.color.set("#a8582a"); bm.roughness = 0.38;   // copper rivets, no gold look
  pz.traverse((o) => { if (o.userData.rivet) o.material = bm; });
  for (const s of [-1, 1]) {
    add(new THREE.CylinderGeometry(0.06 * k, 0.06 * k, 0.03, 14, 1, true), dark, s * 0.104 * k, -0.375 * k, 0, s * 0.1);                  // worn hem band
    for (let j = 0; j < 3; j++) add(rv, bm, s * 0.152 * k - s * j * 0.006, (-0.17 - j * 0.07) * k, 0.03 * k);                            // outer seam rivets
  }
  const P = add(new THREE.BoxGeometry(0.085, 0.075, 0.012), patch, -0.096 * k, -0.27 * k, 0.07 * k, 0.08);                                // riveted patch, left leg
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(rv, bm, P.position.x + dx * 0.032, P.position.y + dy * 0.027, P.position.z + 0.008).scale.setScalar(0.7);
  for (const [x, y, r] of [[0.03, -0.1, 0.5], [0.07, -0.13, 0.2], [0.11, -0.28, -0.3]]) add(new THREE.BoxGeometry(0.05, 0.004, 0.003), scr, x * k, y * k, 0.067 * k, r);   // fine scratches
  if (TN.grip) for (const c of pz.children) c.position.add(new THREE.Vector3(...TN.grip));   // AFTER all details: grip point -> waistband corner (hand visible)
}

export async function build({ scene, look, camera, renderer, w, h, overlay }) {
  const LAY = overlay || scene;
  const QS = new URLSearchParams(globalThis.location?.search || "");
  const TN = thumbVariant(QS, THUMBS);
  const words = await (await fetch("/shorts_copper_words.json")).json(), talk = await (await fetch("/shorts_copper_talk.json")).json();
  globalThis.__DIO = true; if (QS.get("pdbg")) globalThis.__PDBG = 1;
  const W = buildCopperWorld(scene, look, { renderer, w, h });
  const FX = makeCopperFX(scene, LAY, { renderer });
  const CC = makeCopperCast(scene, { words, talk, tn: TN });
  CC.env.remedyGrip = (f) => FX.remedy.userData.gripAt(f);
  CC.env.firstCrumb = (f) => toA(FX.bolt.userData.firstCrumbAt(f, groundAt(BW[0], BW[2] + 0.4) + 0.02));   // V2 remedy bench: carpenter's hands follow brush / jug / hammer / board
  const cast = CC.cast;
  const groundAt = (x, z) => W.heightAt(x, z);
  const ctxBase = { groundAt };
  const where = (n, f) => CC.where(n, wrap(f), ctxBase);
  const head = (n, f, dy = 1.45) => { const p = where(n, f); return p ? [p[0], p[1] + dy, p[2]] : [0, 1.5, 50]; };

  // ================================================================ ALIGN the three modules (real world points -> cast tune + FX)
  const _p = V(), _q = new THREE.Quaternion(), _n = V();
  // V2 copper material: capture the REAL quay + sky + basin once (hull hidden) so the sheathing + pants mirror bright sky over a dark quay
  // (the real quay paving is pale -> its capture mirrors as flat orange; a studio env with bright sky / sharp horizon / DARK quay gives
  //  the broad soft gloss band along the bilge + readable metal, CM-15 warmth kept by the plate shader)
  const cuEnv = () => studioEnv(renderer);   // reflect.js studioEnv (defaults = this copper env)
  // ?glosstest=1: proves the shared reflect.js glossBand on the pants (off by default, the video does not use it)
  const GBT = QS.get("glosstest") ? (() => { let m = null; CC.props.pants?.traverse((o) => { if (!m && o.isMesh && o.material.metalness > 0.5) m = o.material; }); console.log("[glosstest] material", !!m); return m ? glossBand(m) : null; })() : null;
  { const envQ = QS.get("noenv") ? null : QS.get("quayenv") ? (W.update(20, 20 / 30), sceneEnv(renderer, scene, look, { at: V(-1.0, 1.2, 50.5), size: 128, hide: [W.alarm] })) : cuEnv();
    if (envQ) { let n = 0; W.alarm.traverse((o) => { if (o.name === "copperPlates") { o.material.envMap = envQ; o.material.needsUpdate = true; n++; } });
      for (const k of ["pants", "pantsLine"]) CC.props[k]?.traverse((o) => { if (o.isMesh && o.material.metalness > 0.5) { o.material.envMap = envQ; o.material.needsUpdate = true; } });
      console.log("[copper] quay env on", n, "plate meshes"); } }
  if (TN) thumbPants(CC.props.pants, TN);
  // (1) iron bolt on the careened hull: world boltSpot (local +Z = outward normal)
  W.update(950, 950 / 30); W.alarm.updateMatrixWorld(true);
  const BS = W.alarm.userData.boltSpot; BS.getWorldPosition(_p); BS.getWorldQuaternion(_q); _n.set(0, 0, 1).applyQuaternion(_q);
  const BW = toA(_p), BN = toA(_n), BQ = _q.clone();
  CC.tune.boltWorld = BW.slice(); CC.tune.hullN = BN.slice();
  // (2) last copper plate on the docked hull: raycast the hull side at the worker's spot
  W.update(100, 100 / 30); W.alarm.updateMatrixWorld(true);
  { const rc = new THREE.Raycaster(V(-27.5, -1.3, 40), V(0, 0, -1), 0, 20), hit = rc.intersectObject(W.alarm, true).find((x) => x.face);
    if (hit) { const nW = hit.face.normal.clone().transformDirection(hit.object.matrixWorld); nW.y = 0; nW.normalize();
      CC.tune.dockPlate = toA(hit.point.clone().addScaledVector(nW, 0.025)); CC.tune.dockN = toA(nW); }
    console.log("[copper] dockPlate", JSON.stringify(CC.tune.dockPlate), "bolt", JSON.stringify(BW), "boltN", JSON.stringify(BN.map((x) => +x.toFixed(2)))); }
  // (3) soap note: FX note hangs from (-1.3, 1.95, front) on the soap, 1.0 tall -> Jack presses its centre
  const SOAPF = SPOT.soap[1] + 3.0;
  CC.tune.note = [SPOT.soap[0] - 1.3, TY + 1.42, SOAPF + 0.01]; CC.tune.soapFrom = [SPOT.soap[0] - 1.6, SOAPF + 2.0];
  // (4) plank: FX plank (museum cutaway) scaled to the carpenter's grip, mirrored so the held piece A is in his right hand
  const PS = 0.42, PB = SPOT.bench, PLANK0 = [PB[0], 0.95, PB[1]];
  CC.tune.plankRest = [PB[0], 0.95 + 0.175 * PS, PB[1]];
  FX.plank.scale.set(-PS, PS, PS); FX.plankCrumbs.scale.set(-PS, PS, PS); FX.plankCrumbs.position.set(...PLANK0);
  const T = CC.targets();
  console.log("[copper] stands", JSON.stringify(T.stands));
  FX.bolts2.visible = false; FX.pants.visible = false;

  // hook glint (Review Nr. 3): a light reflex wanders along the copper plates and peaks on "pants?" (voice ~48)
  const glT = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); const q = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    q.addColorStop(0, "rgba(255,250,225,1)"); q.addColorStop(0.12, "rgba(255,220,150,0.85)"); q.addColorStop(0.4, "rgba(255,170,90,0.18)"); q.addColorStop(1, "rgba(255,150,80,0)"); g.fillStyle = q; g.fillRect(0, 0, 256, 256);
    g.globalCompositeOperation = "lighter"; for (const [w, h] of [[256, 10], [10, 200]]) { const r = g.createLinearGradient(128 - w / 2, 0, 128 + w / 2, 0); g.fillStyle = "rgba(255,240,200,0.55)"; g.fillRect(128 - w / 2, 128 - h / 2, w, h); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const GLINT = new THREE.Sprite(new THREE.SpriteMaterial({ map: glT, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 })); GLINT.renderOrder = 20; scene.add(GLINT);
  const glintAt = (f) => { const E = f > 1000, u = E ? sm(1897, 1916, f) : sm(30, 58, f), a = E ? sm(1896, 1899, f) * (1 - sm(1914, 1918, f)) : sm(28, 36, f) * (1 - sm(56, 64, f));
    const x = E ? lerp(-1.6, 0.3, u) : lerp(-5.6, 0.6, u), y = E ? 0.62 + 0.12 * Math.sin(u * 3) : 0.75 + 0.3 * Math.sin(u * 3), pk = E ? 1905 : 48;   // V2: glint runs behind the lowering pants; 2nd pass on the match cut
    if (f >= 1799 && f < 1836) {   // V2: the new bolt's highlight carries over into the pants (1799-1809 bolt head, 1822-1835 pants)
      const B = f < 1812, k = B ? sm(1799, 1802, f) * (1 - sm(1806, 1810, f)) : sm(1822, 1825, f) * (1 - sm(1830, 1836, f)); GLINT.visible = k > 0.01; if (!GLINT.visible) return;
      const P = B ? [CC.tune.brassHole[0], CC.tune.brassHole[1] + CC.env.brassBoltY(f) + 0.26, CC.tune.brassHole[2]] : toA(CC.handPos("jack", "handA", _h).clone().add(V(0.2, -0.1, 0.06)));
      if (globalThis.__PDBG) console.log("[glint]", f, JSON.stringify(P.map((v) => +v.toFixed(2))), k.toFixed(2)); GLINT.position.set(...P); GLINT.material.opacity = k; GLINT.material.depthTest = false; GLINT.scale.setScalar(B ? 0.32 : 0.5); return; }
    GLINT.material.depthTest = true;
    GLINT.visible = a > 0.01; if (!GLINT.visible) return; GLINT.position.set(x, y, 44.95); GLINT.material.opacity = a; GLINT.scale.setScalar((E ? 0.45 : 0.9) + (E ? 0.5 : 0.9) * Math.exp(-Math.pow((f - pk) / 4, 2))); };

  // signs (wooden, springy pop on the word)
  const SIGNS = [];
  const addSign = (text, x, z, f0, opts = {}, scale = 1, yaw = 0) => { const s = FX.sign(text, opts); s.position.set(x, groundAt(x, z), z); s.scale.setScalar(scale); s.rotation.y = yaw; scene.add(s); SIGNS.push([s, f0]); return s; };
  addSign("1761", -26.2, 36.6, 66, {}, 1.0, Math.atan2(-23.6 + 26.2, 37.0 - 36.6));   // dock floor, left foreground of the dock shot
  addSign("1781", SPOT.fleetSign[0] - 1.1, SPOT.fleetSign[1], 1470, {}, 2.2, 0.25);
  addSign("ALMOST 400", SPOT.fleetSign[0] + 3.6, SPOT.fleetSign[1] - 0.6, 1501, FX.SIGNPAINT ? { paint: FX.SIGNPAINT.gold } : {}, 2.2, 0.25);
  addSign("1782", SPOT.saintesSign[0], SPOT.saintesSign[1], 1646, {}, 2.4, 0.35);

  // ================================================================ CAMERA PLAN (voice frames) - REGIE.md table
  const PK = [PB[0] - 0.97 * PS, 0.95 + 0.17 * PS, PB[1] + 0.12 * PS];          // shipworm head in the cutaway pocket (mirrored plank)
  const FP = SPOT.macroStage, GV = [FP[0] + 4, FP[1]], MY = 1.0;            // macro props yawed MY toward the sun (grazing light, CM-15)
  FX.filmPlate.rotation.y = MY; FX.galvanic.rotation.y = MY;
  const RY = (o, d) => [o[0] + d[0] * Math.cos(MY) + d[2] * Math.sin(MY), o[1] + d[1], o[2] - d[0] * Math.sin(MY) + d[2] * Math.cos(MY)];
  const FPo = [FP[0], 0, FP[1]], GVo = [GV[0], 0, GV[1]];
  const JB = T.stands.jackBeach, JP = T.stands.jackPants, SM = T.stands.smith;
  const gB = groundAt(JB[0], JB[1]);
  const carpAt = (f) => where("carpenter", f) || [PB[0], 0, PB[1] + 1.6];
  // follow cam for the voyage: 3/4 rear, camera side (+Z), low
  const VOY = (f) => { const a = W.alarmAt(Math.min(860, Math.max(734, f))), y = a.yaw, d = [Math.sin(y), 0, Math.cos(y)], sd = [-d[2], 0, d[0]], p = a.pos;
    return S([p[0] - d[0] * 9 + sd[0] * 6.5, WATER_Y + 2.4, p[2] - d[2] * 9 + sd[2] * 6.5], [p[0] + d[0] * 5, p[1] + 1.4, p[2] + d[2] * 5], 55); };
  const HOOK0 = S([-4.2, 0.45, 54.8], [0.0, 2.4, 43.2], 92);      // Jack lower left 3.9 in front, hull + copper centre, left sheerleg right third
  const HOOKE = S([-4.3, 0.5, 54.6], [-1.2, 2.0, 43.2], 86);       // V1 (kept for reference)
  // V2 (REGIE_V2 Test 1): Jack 3/4 left, mini pants beside his face (frame right), hull behind; no wash line / post in the silhouette
  const HK0 = S([-2.45, 0.95, 55.3], [-2.95, 1.35, 44.5], 50);
  const HKE = S([-2.15, 0.72, 56.3], [-2.45, 1.05, 44.5], 58);    // "pants?": pants drop, the copper band behind them opens up
  const HKW = S([-1.9, 1.05, 57.2], [-2.6, 1.4, 44.5], 56);       // end: Jack + pants + hull, wider
  const OTS = S([-3.25, 1.62, 52.95], [-0.7, 0.62, 44.5], 40);    // "pair of": over his shoulder, pants held out in front of the copper band
  const SH0 = S([-0.55, 0.72, 48.9], [-0.7, 0.66, 44.5], 40), SH1 = S([-0.45, 0.7, 48.4], [-0.7, 0.66, 44.5], 38);   // "copper pants": match cut to the real sheathing
  const CARP = (d, hh, fov, ly = 1.15) => (f) => { const p = carpAt(f), a = 15 * D2R; return S([p[0] + Math.sin(a) * d, p[1] + hh, p[2] + Math.cos(a) * d], [p[0], p[1] + ly, p[2]], fov); };
  const CNT = (x, o = 0.17) => S([x - 1.45, 0.8, 55.4], [x - o, 0.35, 53.0], 38);   // from the left: the carpenter (right of the props) stays out
  const JB3Q = (f) => { const p = head("jack", f, 1.2); return S([p[0] + 2.2, p[1] - 0.35, p[2] + 2.0], [p[0] + 0.15, p[1] + 0.1, p[2] + 0.2], 42); };   // low: the bolt reads against the dark hull band   // Review Nr. 1: 3/4 front-right
  const BWC = (() => { const o = new THREE.Object3D(); o.position.set(...BW); o.quaternion.copy(BQ); o.updateMatrixWorld(true); return toA(o.localToWorld(V(0.25, 0, 0.05))); })();   // between rotten + intact bolt
  // V2 drill macro cameras (FX.drill: block cut face z = 58, entry on the top at x 35.64)
  const DE = FX.drill.userData.entry, DRW = S([DE[0] + 0.12, DE[1] + 0.06, DE[2] + 1.05], [DE[0] + 0.1, DE[1] - 0.16, DE[2]], 30);
  const DRF = (f) => { const h = FX.drill.userData.headAt(f), hl = FX.drill.userData.headAt(f - 7); return S([hl[0] + 0.06, hl[1] + 0.07, hl[2] + 0.78], [h[0] * 0.6 + hl[0] * 0.4, h[1] * 0.6 + hl[1] * 0.4 - 0.01, h[2]], 30); };
  // V2 plate-edge cameras (worker's last plate, dockPlate / dockN from the raycast above)
  let DPn = CC.tune.dockN, DPp = CC.tune.dockPlate;
  { W.update(180, 6); W.alarm.updateMatrixWorld(true); const o = V(-24.6, -0.35, 38.6), d = V(-27.6, -0.75, 33.6).sub(o).normalize(), hit = new THREE.Raycaster(o, d, 0, 12).intersectObject(W.alarm, true).find((x) => x.face && x.object.name === "copperPlates");
    if (hit) { const nW = hit.face.normal.clone().transformDirection(hit.object.matrixWorld).normalize(); if (nW.dot(d) > 0) nW.negate(); DPp = toA(hit.point); DPn = toA(nW); console.log("[copper] sunPlate", JSON.stringify(DPp.map((v) => +v.toFixed(2))), JSON.stringify(DPn.map((v) => +v.toFixed(2)))); } }
  const DPa = nrm3c([DPn[2], 0, -DPn[0]]);
  const PL0 = S(A3(A3(A3(DPp, DPn, 0.95), DPa, -0.8), [0, 1, 0], 0.12), A3(DPp, DPa, -0.1), 32);
  const PL1 = S(A3(A3(A3(DPp, DPn, 0.8), DPa, -0.25), [0, 1, 0], 0.02), A3(DPp, DPa, 0.3), 30);
  // V2 clean-hull close (return): low, grazing along the sheathing just above the sand, hull fills the upper frame
  const CTn = nrm3c([BN[2], 0, -BN[0]]), CLA = A3(A3(BW, [0, 1, 0], -1.3), CTn, -1.2);
  const CLN0 = S(A3(A3(A3(CLA, BN, 1.3), CTn, 1.0), [0, 1, 0], 0.05), A3(CLA, [0, 1, 0], -0.05), 42);
  const CLN1 = S(A3(A3(A3(CLA, BN, 1.2), CTn, 0.85), [0, 1, 0], 0.05), A3(CLA, [0, 1, 0], -0.05), 41);
  // V2 smithy: both bolts side by side, close + shallow focus (calm, blurred forge behind)
  const SMM = (f) => { const h = head("smith", f, 1.12); return [h[0] + 0.06, 1.4, h[2]]; };   // between the two raised bolts (held ~1 m apart along z at y 1.4); pure, no stale hand reads
  const SMB = (f) => { const M = SMM(f); return S([M[0] + 3.3, 1.52, M[2] + 0.05], [M[0], 1.36, M[2]], 42); };
  const JPOR = (f) => { const p = head("jack", f, 1.3); return S([p[0] + 1.3, p[1] + 0.1, p[2] + 3.2], p, 40); };
  const cam = camTrack([
    [0, HK0],
    [46, HK0, "linear", 0, 1],                                   // [.., 0, 1] = no baked creep/arc (V2: Jack must stay framed)
    [60, HKE, "inOutSine"],
    // --- dock (UW 2): knee height beside the worker, slide along the plate rows, pull back on "whole bottom"
    [84, S([-22.8, -2.0, 35.6], [-30.0, -1.25, 33.4], 85), "burst", 6],       // clear of the plate stack at (-24.5, 37.2)
    [126, S([-23.9, -1.95, 35.4], [-31.5, -1.1, 33.3], 82), "linear"],
    // V2: between two shores, the year sign readable; then onto the edge of ONE plate: on "shiny copper" the broad gloss band runs over the curve
    [146, S([-24.3, 0.25, 39.6], [-28.6, -0.55, 34.4], 52), "inOutSine"],
    [166, S([-24.5, 0.22, 39.3], [-28.7, -0.55, 34.3], 50), "linear", 0, 1],
    [178, PL0, "inOutSine"],
    [203, PL1, "linear", 0, 1],
    // --- shipworm: along the plank, around the cut edge, macro on the shells
    [226, S([PB[0] + 1.2, 1.55, PB[1] + 1.5], [PB[0] - 0.1, 1.02, PB[1]], 46), "burst", 4],   // V2: no orbit key at 272 - one straight push to the macro
    [298, S([PB[0] - 0.45 * PS + 0.05, 0.95 + 1.0 * PS, PB[1] + 1.55 * PS], PK, 26), "inOutSine"],
    [350, S([PB[0] - 0.5 * PS + 0.04, 0.95 + 0.92 * PS, PB[1] + 1.4 * PS], PK, 24), "linear"],
    // --- V2 drill macro (REGIE_V2 Test 2): cut-open section, the shell bores, the bright tunnel grows behind it; camera follows on "drills"
    [352, DRW, "cut"],
    [376, DRW, "linear", 0, 1],
    [386, DRF, "inOutSine"],
    [403, DRF, "linear", 0, 1],
    // --- the SAME hole in the carpenter's board: ECU -> pull back; tilt into the light; peek through the hole; break
    [404, S([-53.57, 1.27, 49.6], [-53.70, 1.216, 49.03], 30), "cut"],          // ECU: the same (bright-lined) hole, then pull back
    [413, CARP(2.4, 1.35, 38, 1.2), "inOutSine"],
    [419, S([-53.66, 1.75, 49.95], [-53.91, 1.734, 48.81], 28), "inOutSine"],    // on the hole axis: his eye appears behind it
    [432, S([-53.68, 1.75, 49.85], [-53.91, 1.734, 48.81], 27), "linear", 0, 1],
    [440, CARP(3.6, 1.45, 42), "inOutSine"],
    [470, CARP(3.9, 1.4, 42), "linear"],
    // --- countermeasures: lateral dolly along the four props
    // V2 remedy bench (REGIE_V2): ONE fixed workbench view - trough (front), board, carpenter + oil cask (frame)
    [475, S([-45.0, 1.5, 57.4], [-45.0, 1.0, 53.3], 40), "cut"],
    [621, S([-45.0, 1.46, 57.0], [-45.0, 0.95, 53.4], 39), "linear", 0, 1],
    // V2 (REGIE_V2 Test 3): fixed waterline time-lapse on the old ship's planks (barnacles -> clusters -> weed), then the twin race past a buoy
    [622, S([-8.0, WATER_Y + 0.5, 26.9], [-8.9, WATER_Y + 0.32, 22.9], 42), "cut"],
    [691, S([-8.0, WATER_Y + 0.5, 26.9], [-8.9, WATER_Y + 0.32, 22.9], 42), "hold"],
    [692, S([26, WATER_Y + 1.4, 19.5], [0, WATER_Y + 0.9, 19.5], 40), "cut"],
    [733, S([26, WATER_Y + 1.4, 19.5], [0, WATER_Y + 0.9, 19.5], 40), "hold"],
    // --- voyage: follow the Alarm
    [752, VOY, "inOutSine"],
    [860, VOY, "linear", 0, true],
    // --- beach (CUT 861, UW 3): knee height right of Jack, push to the copper, rack to the bolt
    [861, S([BW[0] + 1.9, gB + 0.45, BW[2] + 3.8], [BW[0] + 0.5, BW[1] - 0.5, BW[2]], 90), "cut"],      // front-right of Jack: bolt beside his head, not behind it
    [919, S([BW[0] + 1.73, gB + 0.5, BW[2] + 3.52], [BW[0] + 0.36, BW[1] - 0.41, BW[2]], 87.5), "linear"],
    // V2 (REGIE_V2 return): "No worms. No weed." - the clean copper at the waterline, framed like the fouling seam at 21 s
    [920, CLN0, "cut"],
    [949, CLN1, "linear", 0, 1],
    [950, S([BW[0] + 1.75, BW[1] - 0.48, BW[2] + 3.1], [BW[0] + 0.12, BW[1] - 0.5, BW[2] + 0.25], 46), "cut"],      // V2: tight on Jack + bolt - the first rust crumb, his eyes follow it, then up
    [962, S([BW[0] + 1.68, BW[1] - 0.44, BW[2] + 2.95], [BW[0] + 0.12, BW[1] - 0.42, BW[2] + 0.25], 45), "linear", 0, 1],
    [1000, S(A3(BWC, [1.25, -0.05, 0.9]), A3(BWC, [-0.15, 0, 0]), 44), "inOutSine"],     // close on both bolts: intact neighbour + rotten one, Jack's hand reaching in
    [1022, S(A3(BWC, [1.3, 0.0, 1.0]), A3(BWC, [-0.2, 0.02, 0.05]), 44), "linear"],
    [1040, JB3Q, "inOutSine"],                                                                     // 3/4 on Jack: face + the eaten bolt beside it
    [1056, JB3Q, "linear"],
    // --- wait: portrait
    [1062, JPOR, "inOutSine"],
    [1104, JPOR, "linear", 0, true],
    // --- film macro
    // V2 (REGIE_V2 surface): grazing camera over the plate edge; flakes + the larva drift off to frame right (same direction as the soap note)
    [1106, S(RY(FPo, [1.3, 0.8, 0.62]), RY(FPo, [-0.3, 0.6, 0.02]), 30), "cut"],
    [1249, S(RY(FPo, [1.12, 0.76, 0.55]), RY(FPo, [-0.35, 0.6, 0.02]), 28), "linear", 0, 1],
    // --- soap (CUT 1250): giant soap on the garden table, size change, board in the background
    [1250, S([SPOT.soap[0] + 4.2, TY + 1.7, SOAPF + 5.4], [SPOT.soap[0] - 1.6, TY + 1.25, SOAPF], 35), "cut"],
    [1324, S([SPOT.soap[0] + 7.0, TY + 3.2, SOAPF + 9.0], [SPOT.soap[0] - 2.4, TY + 1.0, SOAPF - 1.0], 50), "inOutSine"],
    // --- battery (CUT 1325): galvanic cutaway
    [1325, S(RY(GVo, [0.1, 1.05, 4.6]), RY(GVo, [0.05, 0.7, 0]), 26), "cut"],
    [1460, S(RY(GVo, [0.08, 0.98, 3.9]), RY(GVo, [0.04, 0.7, 0]), 26), "linear"],
    // --- fleet: crane up from a mast to the rows
    [1482, S([12.5, 3.8, -0.5], [3.5, 1.0, -13.5], 55), "burst", 10],
    // V2 (REGIE_V2 fleet): crane ends earlier; signs sit mid-frame ABOVE the caption band, fleet fills the top, open water under the caption
    [1552, S([4.0, 20, 14], [2.2, -2.0, -13], 50), "inOutSine"],
    [1638, S([4.2, 19.6, 13.4], [2.6, -2.0, -13], 49), "linear", 0, 1],
    // --- saintes: descend into the gap
    [1662, S([60, 17, -12], [43, 0, -31], 46), "burst", 6],          // high 3/4: the French line + the gap read as a line with a hole
    [1728, S([57, 13, -13], [44, 0, -31], 48), "linear"],   // V2: stays slightly raised: both lines + open water between them
    // --- bolts: half-near at the anvil, forge glows behind
    // V2 (REGIE_V2 smithy): low, looking up: old + new bolt side by side against calm sky, then down to the hammer blow
    [1752, SMB, "burst", 20],
    [1778, SMB, "linear", 0, 1],
    [1790, S([SM[0] + 2.9, 1.45, SM[1] + 2.4], [SM[0] - 0.2, 0.95, SM[1] - 0.3], 36), "inOutSine"],
    [1808, S([SM[0] + 2.75, 1.4, SM[1] + 2.25], [SM[0] - 0.2, 0.95, SM[1] - 0.3], 35), "linear", 0, 1],
    // --- pants (UW 4) -> back to HOOK0 (loop)
    [1822, HKW, "burst", 10],
    [1864, S([-2.2, 1.0, 55.9], [-2.75, 1.38, 44.5], 52), "linear", 0, 1],
    [1895, S([-2.0, 1.12, 54.7], [-2.95, 1.42, 44.5], 42), "inOutSine", 0, 1],   // slow push: pants held out in front of the copper band
    [1896, SH0, "cut"],
    [1917, SH1, "linear", 0, 1],
    [1918, HK0, "cut"],
    [END, HK0, "hold"],
  ]);
  // thumbnail camera (Review Nr. 6): ?thumb=x,y,z,lx,ly,lz,fov overrides the rig (dev/thumbnail only)
  const TH = QS.get("thumb") ? QS.get("thumb").split(",").map(Number) : null;
  const rigV = TN ? () => S(TN.cam.pos, TN.cam.look, TN.cam.fov, TN.cam.roll || 0) : TH ? () => S(TH.slice(0, 3), TH.slice(3, 6), TH[6]) : (fv) => cam(wrap(fv));

  // ================================================================ DOF windows (voice frames)
  const rackP = (A, B, r0, r1) => (f) => L3(typeof A === "function" ? A(f) : A, typeof B === "function" ? B(f) : B, s5((f - r0) / (r1 - r0)));
  const HULLMID = A3(BW, [1.0, -0.25, -0.1]);
  const BWI = (() => { const o = new THREE.Object3D(); o.position.set(...BW); o.quaternion.copy(BQ); o.updateMatrixWorld(true); return toA(o.localToWorld(V(...FX.bolt.userData.intactLocal))); })();
  const CUF = [   // [a, b, focus(f), range k, min band]
    [282, 351, () => PK, 0.07, 0.08],                                              // shipworm shells
    [352, 403, (f) => FX.drill.userData.headAt(f), 0.08, 0.1],                     // V2 drill macro: shell + tunnel sharp, block edges soft
    [985, 1034, () => BW, 0.08, 0.14],   // V2 (REGIE_V2 bolt): focus stays on the rotten bolt, the intact neighbour drops out of focus                          // intact neighbour -> rotten bolt (Review Nr. 1)
    [1106, 1250, () => RY(FPo, [-0.1, 0.58, 0.04]), 0.3, 0.35],             // V2 grazing: plate edge sharp across the frame             // film edge
    [1325, 1461, () => RY(GVo, [0.035, 0.7, 0]), 0.14, 0.45],                   // copper/iron contact + both labels sharp (Review Nr. 2)
    [1752, 1788, SMM, 0.08, 0.16],   // V2: both bolts sharp, forge soft
    [1788, 1810, (f) => head("smith", f, 1.0), 0.12, 0.3],
  ];
  const CHR = [   // [a, b, focus(f), bokeh]
    [413, 474, (f) => head("carpenter", f, 1.3), 3.6],
    [1030, 1106, (f) => head("jack", f, 1.3), 4.2],                            // face + bolt beside it share one focal plane
    [1262, 1324, (f) => head("jack", f, 1.3), 3.0],
    [1824, 1868, (f) => head("jack", f, 1.3), 2.4],
  ];
  const cuK = (f) => { let k = 0, P = null, rk = 0.07, mn = 0.12; for (const [a, b, fn, r = 0.07, m = 0.12] of CUF) { const wv = sm(a, a + 8, f) * (1 - sm(b - 8, b, f)); if (wv > k) { k = wv; P = fn(f); rk = r; mn = m; } } return { k, P, rk, mn }; };
  const chK = (f) => { let k = 0, P = null, bo = 4.2; for (const [a, b, fn, o = 4.2] of CHR) { const wv = sm(a, a + 8, f) * (1 - sm(b - 8, b, f)); if (wv > k) { k = wv; P = fn(f); bo = o; } } return { k, P, bo }; };
  const BSC = () => (globalThis.innerHeight || 1280) / 1280;

  // ================================================================ per-frame module drive
  const _h = V(), _hA = V();
  const _X = V(), _Y = V(), _Z = V(), _m = new THREE.Matrix4();
  const basis = (o, Y, Z) => { _Y.set(...Y).normalize(); _Z.set(...Z); _Z.addScaledVector(_Y, -_Z.dot(_Y)).normalize(); _X.crossVectors(_Y, _Z); _m.makeBasis(_X, _Y, _Z); o.quaternion.setFromRotationMatrix(_m); };
  function placePlank(f) {
    const P = FX.plank;
    P.position.set(...PLANK0); P.quaternion.identity(); P.userData.set(f, { floorY: 0 });
    if (f >= 388) P.visible = false;   // lifted: the cast board takes over (readable holes + break at half-total size)
    return;
    const pc = CC.P.carpenter, ff = Math.min(f, 440.99), k = sm(388, 396, f);
    const ppF = CC.env.plankPose(Math.max(ff, 396), pc), pp = CC.env.plankPose(ff, pc);
    const Y = L3([0, 1, 0], ppF.Y, k), Z = L3([0, 0, 1], ppF.Z, k);
    const c0 = [PLANK0[0], PLANK0[1] + 0.175 * PS, PLANK0[2]], rest = CC.tune.plankRest;
    const cen = A3(pp.pos, [c0[0] - rest[0], c0[1] - rest[1], c0[2] - rest[2]], 1 - k);
    basis(P, Y, Z);
    let pos = A3(cen, toA(_Y), -0.175 * PS);
    if (f >= 441) { const tgt = A3(A3(A3(pp.pos, toA(_X), 0.34), toA(_Y), -0.06), toA(_Z), -0.05); CC.handPos("carpenter", "handA", _hA);
      pos = A3(pos, [_hA.x - tgt[0], _hA.y - tgt[1], _hA.z - tgt[2]]); }
    P.position.set(...pos);
    P.userData.set(f, { floorY: (0.02 - pos[1]) / PS });
  }
  const smokeEm = (f) => { const S2 = W.saintesAt(f), em = []; [1666, 1684, 1700, 1714].forEach((f0, i) => { const b = S2.british[i % 3], y = b.yaw, d = [Math.sin(y), 0, Math.cos(y)];
      for (const sd of [1, -1]) em.push({ pos: [b.pos[0] - d[2] * sd * 1.2, b.pos[1] + 0.75, b.pos[2] + d[0] * sd * 1.2], dir: [-d[2] * sd, 0.05, d[0] * sd], f0: f0 + (sd > 0 ? 0 : 3), size: 0.55 }); });
    return em; };
  function driveFX(f) {
    placePlank(f);
    FX.drill.userData.set(f);
    // V2 broad soft gloss band over the curved sheathing: dock plate edge on "shiny copper", hook "pants?" and the end match cut
    { const U = W.alarm.userData.cuU, A = U.uSwA.value, P = U.uSwP.value; P.w = 0;
      if (f >= 168 && f < 206) { const d = nrm3c([DPa[0], 0.45, DPa[2]]), k = sm(168, 176, f) * (1 - sm(198, 206, f)); A.set(d[0], d[1], d[2], lerp(-0.9, 1.1, sm(170, 200, f))); P.set(DPp[0], DPp[1], DPp[2], 0.24 * k); }
      else if (f >= 40 && f < 66) { A.set(0.94, 0.34, 0, lerp(-5.5, 1.5, sm(42, 62, f))); P.set(0, 0.6, 44.5, 0.22 * sm(40, 46, f) * (1 - sm(60, 66, f))); }
      else if (f >= 1896 && f < 1918) { A.set(0.94, 0.34, 0, lerp(-2.0, 0.8, sm(1897, 1916, f))); P.set(0, 0.6, 44.5, 0.24 * sm(1896, 1899, f) * (1 - sm(1913, 1918, f))); } }
    FX.counters.userData.set(f); FX.remedy.userData.set(f);
    { const I = FX.counters.userData.items, v2 = f >= 470 && f < 622; for (const k of ["tar", "hair", "skin"]) if (v2) I[k].visible = false;
      if (v2) { I.oil.visible = true; I.oil.position.set(-45.66, 0, 52.72); I.oil.userData.inner.scale.set(1, 1, 1); I.oil.userData.inner.rotation.z = 0; } else I.oil.position.set(SPOT.counters[1][0], 0, SPOT.counters[1][1]); } FX.filmPlate.userData.set(f); FX.soap.userData.set(f); FX.galvanic.userData.set(f);
    // iron bolt on the careened hull, head into Jack's hand
    FX.bolt.position.set(...BW); FX.bolt.quaternion.copy(BQ);
    const hand = f >= 1003 && f < 1107 ? CC.handPos("jack", "handA", _h).clone() : null;
    FX.bolt.userData.set(f, { hand, up: V(0.3, 1, 0.15), groundY: groundAt(BW[0], BW[2] + 0.4) + 0.02 });   // held upright: head on top, eaten neck between hand and head
    FX.bolt.visible = f >= 861 && f < 1250;
    if (f >= 36 && f < 66) { W.alarm.updateMatrixWorld(true); FX.splash.userData.set(f, { hull: W.alarm.children[0], waterY: WATER_Y }); } else FX.splash.visible = false;
    if (f >= 1640 && f < 1800) FX.smoke.userData.set(f, smokeEm(f)); else FX.smoke.visible = false;
    for (const [s, f0] of SIGNS) s.userData.set(f, f0);
    glintAt(f);
    if (GBT) { const c = new THREE.Box3().setFromObject(CC.props.pants).getCenter(V()); GBT.set([1, 0.3, 0], 0, toA(c), 0.6); console.log("[glosstest]", toA(c).map((v) => v.toFixed(2)).join(",")); }
  }
  function hideDupes(f) {   // cast stand-ins replaced by the FX hero props
    const PR = CC.props; for (const k of ["note", "boltHead"]) if (PR[k]) PR[k].visible = false;
    if (f < 388 && PR.plank) PR.plank.visible = false;
  }

  // ================================================================ light
  const LOOKO = { sunAz: 125, sunEl: 32, sunI: 4.4, exposure: 1.0, shadowSoft: 4, ao: { radius: 1.2, intensity: 2.4 } };
  const lookAt = () => { const L = outdoorLook({ preset: "day", over: LOOKO }); L.over.grade = { ...L.over.grade, sat: (L.over.grade?.sat ?? 1.09) + 0.05 }; return L; };
  const API = {
    rig: rigV, lookAt,
    timeAt: (f) => wrap(f) / 30,
    shadowFocus: (f) => { const r = rigV(f); return [r.look[0], Math.max(TY, r.look[1] - 1), r.look[2]]; },
    shadowRadius: (f) => { const r = rigV(f), d = hyp3(r.pos, r.look); return cl(d * 1.1, 4, 110); },
    dofAt: (f) => { const r = rigV(f), d = hyp3(r.pos, r.look), c = cuK(wrap(f)), hh = chK(wrap(f));
      if (c.k >= hh.k && c.k > 0 && c.P) { const fd = hyp3(r.pos, c.P); return { focus: lerp(d, fd, c.k), range: lerp(Math.max(4, d * 0.3), Math.max(c.mn, fd * c.rk), c.k), bokeh: lerp(0, 6.2, c.k) * BSC() }; }
      if (hh.k > 0 && hh.P) { const fd = hyp3(r.pos, hh.P); return { focus: lerp(d, fd, hh.k), range: lerp(Math.max(4, d * 0.3), Math.max(1.6, fd * 0.2), hh.k), bokeh: lerp(0, hh.bo, hh.k) * BSC() }; }
      return { focus: d, range: Math.max(4, d * 0.3), bokeh: 0 }; },
    mbAt: (f) => { const fw = wrap(f); if (CUTS.includes(fw)) return 0;
      const a = rigV(f - 1), b = rigV(f), da = [0, 1, 2].map((i) => a.look[i] - a.pos[i]), db = [0, 1, 2].map((i) => b.look[i] - b.pos[i]), la = Math.hypot(...da), lb = Math.hypot(...db);
      const ang = Math.acos(cl((da[0] * db[0] + da[1] * db[1] + da[2] * db[2]) / (la * lb), -1, 1)) / D2R, tr = hyp3(a.pos, b.pos) / Math.max(1, lb) / D2R, sp = ang + tr + Math.abs(b.fov - a.fov) * 0.3;
      return Math.min(lerp(0.22, 0.38, sm(2.2, 5.5, sp)), 1.3 / Math.max(sp, 0.1)); },
    update(fv, cm) {
      const f = wrap(fv), t = f / 30;
      sunPath(look, f, [[0, 125, 32, 1, 0]]);
      const r = rigV(fv), dLook = hyp3(r.pos, r.look); if (globalThis.__PDBG && fv > 940 && fv < 965) console.log("[crumb]", fv, JSON.stringify(CC.env.firstCrumb(fv).map((v) => +v.toFixed(2))), JSON.stringify(BW.map((v) => +v.toFixed(2)))); if (globalThis.__PDBG) console.log("[cam]", fv, r.pos.map((v) => v.toFixed(2)).join(","), r.look.map((v) => v.toFixed(2)).join(","), r.fov.toFixed(1));
      W.od.update(f, cm, dLook, r.fov > 80 ? 0.04 : 25);
      W.update(f, t, cm);
      CC.act(f, t, { ...ctxBase, cam: cm });
      hideDupes(f);
      driveFX(f);
      if (TN?._gb) { const c = new THREE.Box3().setFromObject(CC.props.pants).getCenter(V()); for (const g of TN._gb) g.set([0.55, -0.8, 0.25], 0, toA(c), TN.gloss ?? 0.3);  if (globalThis.__PDBG) { const bb = new THREE.Box3().setFromObject(CC.props.pants); const jk = CC.cast.find((p) => p.name === "jack"); const h = jk ? jk.anchor("head", V()) : V(); console.log("[tn]", "pants", toA(bb.min).map((v) => v.toFixed(2)).join(","), toA(bb.max).map((v) => v.toFixed(2)).join(","), "head", toA(h).map((v) => v.toFixed(2)).join(",")); } }   // soft diagonal sheen over the pants (thumbnail)
    },
  };

  // ================================================================ LIGHT FX: sun flare, rim, planar mirror on the water
  camera.layers.enable(NOREFL); noReflect(W.water);
  const RF = new PlanarReflection(renderer, scene, { y: WATER_Y, w, h, res: 0.5 });
  planarMaterial(W.water.material, RF, { strength: 0.65, f0: 0.05, fmax: 0.55, distort: 0.05, tint: "#e2f4ff", key: "rfCu" });
  const RIM = new RimLight(scene, { color: "#cfe0ff", intensity: 2.0, elev: -6 });
  let FL = null;
  if (TN) thumbLight(scene, TN, { fillUp: TN.fillUp ?? 18 });
  API.afterLook = (f, c) => { W.od.fitShadow(look, API.shadowRadius(f)); reflectFrame(renderer, QS.get("norf") ? [] : [RF], c); if (FL) FL.track(c, look); RIM.update(c, look, V(...API.shadowFocus(f))); };

  // engine frames -> voice frames (dev: ?pick=v0,v1,... renders those voice frames as engine frames 0,1,...)
  const PICK = QS.get("pick") ? QS.get("pick").split(",").map(Number) : null;
  const mapF = (F) => (PICK ? PICK[Math.min(PICK.length - 1, F)] : F - PRE);
  const out = {}; for (const [k, v] of Object.entries(API)) out[k] = typeof v === "function" ? (F, ...a) => v.call(API, mapF(F), ...a) : v;
  // ---- DOF: focus the REAL head of the biggest piece in character windows, blur off when empty
  const dofRaw = out.dofAt, _bx = new THREE.Box3(), _v = V(), _hd = V();
  const figsNow = () => { camera.updateMatrixWorld(); const r = [];
    for (const p of cast) { if (!p.object.visible) continue; p.object.updateMatrixWorld(true); _bx.setFromObject(p.object);
      let y0 = 9, y1 = -9, x0 = 9, x1 = -9, front = false;
      for (const x of [_bx.min.x, _bx.max.x]) for (const y of [_bx.min.y, _bx.max.y]) for (const z of [_bx.min.z, _bx.max.z]) { _v.set(x, y, z).project(camera); if (_v.z < 1) front = true; y0 = Math.min(y0, _v.y); y1 = Math.max(y1, _v.y); x0 = Math.min(x0, _v.x); x1 = Math.max(x1, _v.x); }
      if (!front || y1 < -1 || y0 > 1 || x1 < -1 || x0 > 1) continue;
      p.anchor("head", _hd); const z = -_hd.clone().applyMatrix4(camera.matrixWorldInverse).z; _v.copy(_hd).project(camera);
      if (z <= 0 || Math.abs(_v.x) > 1 || Math.abs(_v.y) > 1) continue;
      r.push({ z, sz: (Math.min(1, y1) - Math.max(-1, y0)) / 2, H: _bx.max.y - _bx.min.y }); }
    return r.filter((g) => g.sz >= 0.06); };
  out.dofAt = (F) => { if (TN) { const hj = head("jack", wrap(mapF(F)), 1.3); let fp = hj;
      if (TN.focusBoth) { const c = new THREE.Box3().setFromObject(CC.props.pants).getCenter(V()); fp = L3(hj, toA(c), 0.5); }   // face + pants share the focal plane
      return thumbDof(TN, TN.cam.pos, fp, BSC()); }
    const d = dofRaw(F); if (!(d.bokeh > 0.05)) return d;
    const f = wrap(mapF(F)), c = cuK(f).k, hk = chK(f).k, mode = c >= hk ? "cu" : "chr", G = figsNow(), nr = camera.near;
    let focus = d.focus, R = d.range, bokeh = d.bokeh;
    if (mode === "chr") { if (!G.length) bokeh = 0; else { const s = G.reduce((a, b) => (b.sz > a.sz ? b : a)); focus = s.z; R = Math.max(R, 0.6 * s.H); } }
    if (QS.get("nob")) bokeh = 0;
    if (QS.get("dbg")) console.log("[dof]", f, mode, JSON.stringify({ d0: d, focus, R, bokeh, nr, far: camera.far, G: G.length }));
    return { focus, range: Math.max(R, 3 * nr, 0.08), bokeh }; };
  const mbRaw = out.mbAt; out.mbAt = (F) => { if (PICK) return 0; const v = mbRaw(F), G = figsNow(); const big = G.length ? Math.max(...G.map((g) => g.sz)) : 0;
    return Math.min(0.38, v * (1 - 0.75 * Math.min(1, Math.max(0, (big - 0.2) / 0.3)))); };
  out.post = (post) => {
    { const m = post.dof.cocMaterial; const a0 = "smoothstep(0.0,focusRange,abs(signedDistance))";
      if (m.fragmentShader.includes(a0)) { m.fragmentShader = m.fragmentShader.replace(a0, "smoothstep(0.4*focusRange,focusRange,abs(signedDistance))"); m.needsUpdate = true; } }
    if (!QS.get("nofl") && !TN) FL = addSunFlare(post, camera, { intensity: 0.8, rays: 0.7, ghosts: 0.6, veil: 0.06 });
    post.sunMesh.scale.setScalar(2.0); const u0 = post.update; post.update = (o) => { u0(o); post.sunMesh.material.color.multiplyScalar(2.5); post.rays.blendMode.opacity.value = 0.18 * (FL ? FL.near : 0); }; };
  globalThis.__CU = { W, FX, CC, rig: rigV, T };
  globalThis.__CAST = cast;
  return out;
}
