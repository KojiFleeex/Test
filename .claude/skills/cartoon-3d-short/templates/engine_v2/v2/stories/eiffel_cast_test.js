// eiffel_cast_test.js - look-dev / acting test for v2/eiffelcast.js: every piece with simple stand-ins for what it touches
// (box board + garden table, top deck cylinder at deckY, lupe ring + dot, pull lever, front-left leg block, jar + red lid + crank).
// Engine frame i renders still STILLS[i] (voice frame f, camera framing the piece). Pink dots = IK hand targets reached.
// "lineup" = engineer (975) + tourist (1120) + helper (1120) side by side (3 extra cast instances in offset groups) for the
// silhouette check at 160x284.
// Render: bash run_seq.sh t_story.html out_eiffelcast 0 <STILLS.length-1> "story=eiffel_cast_test"
import * as THREE from "three";
import { makeEiffelCast } from "../eiffelcast.js";
import { outdoorLook } from "../outdoor.js";
import { SPOT, BOARD, TOWER, LUPE, JAR, DRAWER, tipN, growAt, drawerOpen, lidTurn } from "./eiffel_layout.js";
// [f, piece, azimuth deg (0 = camera on +Z of the piece), distance, cam height, look height, fov]
export const STILLS = [
  [0, "engineer", -20, 3.3, 2.3, 1.15, 40], [50, "engineer", -20, 3.3, 2.3, 1.15, 40], [84, "engineer", -20, 3.3, 2.3, 1.15, 40], [720, "engineer", 0, 4.4, 2.2, 1.1, 40],
  [880, "engineer", -10, 3.8, 2.0, 1.25, 40], [945, "engineer", -20, 3.3, 2.3, 1.15, 40], [975, "engineer", -20, 3.3, 2.3, 1.2, 40], [1040, "engineer", -20, 3.3, 2.3, 1.15, 40],
  [150, "tourist", 40, 4.0, 1.6, 1.1, 40], [185, "tourist", 30, 4.2, 1.7, 1.0, 40], [205, "tourist", 60, 3.8, 1.8, 0.9, 40], [305, "tourist", 15, 3.6, 1.4, 1.15, 40],
  [345, "tourist", 15, 3.6, 1.4, 1.15, 40], [405, "tourist", 15, 3.4, 1.4, 1.15, 40], [455, "tourist", 20, 3.6, 1.5, 1.0, 40], [472, "tourist", 20, 3.6, 1.5, 1.0, 40], [1030, "tourist", 10, 4.0, 1.6, 1.3, 40],
  [1120, "tourist", 10, 4.0, 1.5, 1.3, 40],
  [570, "helper", -35, 3.6, 2.0, 0.8, 40], [595, "helper", 50, 3.6, 2.0, 0.9, 40], [640, "helper", -35, 3.6, 2.0, 0.8, 40], [655, "helper", -35, 3.6, 2.0, 0.8, 40], [664, "helper", -35, 3.6, 2.0, 0.9, 40],
  [1120, "helper", 10, 3.8, 1.5, 1.1, 40],
  [0, "lineup", 0, 8.5, 1.4, 1.05, 34], [160, "wide", 0, 0, 0, 0, 50], [1196, "engineer", -20, 3.3, 2.3, 1.15, 40],
];
export const frames = STILLS.length, fps = 30, preset = "day";
const TY = BOARD.tableY, LIDTOP = TY + JAR.H + JAR.lidH;
const groundAt = (x, z) => (Math.hypot(x - SPOT.coaster[0], z - SPOT.coaster[1]) < JAR.lidR ? LIDTOP : x >= BOARD.x0 && x <= BOARD.x1 && z >= BOARD.z0 && z <= BOARD.z1 ? 0 : TY);
const LINE = [-31, 0, 28];   // lineup spot (board ground)
export async function build({ scene }) {
  const mat = (c, r = 0.85, m = 0, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
  const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
  // board plinth (top y 0) + garden table plane
  add(new THREE.BoxGeometry(BOARD.x1 - BOARD.x0, -TY, BOARD.z1 - BOARD.z0), mat("#a9b47a"), (BOARD.x0 + BOARD.x1) / 2, TY / 2, (BOARD.z0 + BOARD.z1) / 2);
  const table = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat("#9c7a56")); table.rotation.x = -Math.PI / 2; table.position.y = TY; table.receiveShadow = true; scene.add(table);
  // top deck stand-in (follows the default deckY), lupe ring + dot
  const deck = add(new THREE.CylinderGeometry(3.6, 3.6, 0.3, 40), mat("#6b4a33", 0.7), TOWER.x, 0, TOWER.z);
  const lupe = add(new THREE.TorusGeometry(LUPE.R, 0.12, 10, 48), mat("#8a5a30", 0.5), ...LUPE.pos);
  const dial = add(new THREE.CircleGeometry(LUPE.R, 40), mat("#f4efe0", 0.9), LUPE.pos[0], LUPE.pos[1], LUPE.pos[2] - 0.02);
  const dot = add(new THREE.SphereGeometry(0.12, 12, 8), new THREE.MeshBasicMaterial({ color: "#e0201a" }), 0, 0, 0);
  // pull lever (pivot at SPOT.knob, y 0) + front-left leg block + jar, lid, crank
  const lever = new THREE.Group(); lever.position.set(SPOT.knob[0], 0, SPOT.knob[1]); scene.add(lever);
  { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 8), mat("#d8a640", 0.3, 0.9)); r.position.y = 0.55; r.castShadow = true; lever.add(r);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), mat("#d8a640", 0.3, 0.9)); b.position.y = 1.1; lever.add(b); }
  const CC = makeEiffelCast(scene); globalThis.__EC = CC;
  const ctx0 = { groundAt };
  { const T = CC.targets(ctx0), L = T.legPush, d = [L[0] - SPOT.touristPush[0], 0, L[2] - SPOT.touristPush[1]], n = Math.hypot(d[0], d[2]);
    const leg = add(new THREE.BoxGeometry(1.4, 7, 1.4), mat("#6b4a33", 0.7), L[0] + (d[0] / n) * 0.72, 3.5, L[2] + (d[2] / n) * 0.72); leg.rotation.y = Math.atan2(d[0], d[2]); }
  const glass = add(new THREE.CylinderGeometry(JAR.R, JAR.R, JAR.H, 48), mat("#cfe6e8", 0.1, 0, { transparent: true, opacity: 0.35 }), SPOT.coaster[0], TY + JAR.H / 2, SPOT.coaster[1]);
  const lid = add(new THREE.CylinderGeometry(JAR.lidR, JAR.lidR, JAR.lidH, 48), mat("#d23a2b", 0.5), SPOT.coaster[0], TY + JAR.H + JAR.lidH / 2, SPOT.coaster[1]);
  { const mk = new THREE.Mesh(new THREE.BoxGeometry(0.15, JAR.lidH + 0.02, 0.4), mat("#ffffff")); mk.position.set(JAR.lidR * 0.98, 0, 0); lid.add(mk); }
  const crank = new THREE.Group(); scene.add(crank);
  const crankPost = add(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), mat("#7a5a3a"), 0, 0, 0);
  const crankArm = add(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), mat("#b0b0b0", 0.3, 0.8), 0, 0, 0);
  const crankKnob = add(new THREE.SphereGeometry(0.07, 10, 8), mat("#7a2a1a"), 0, 0, 0);
  // lineup: 3 extra cast instances in offset groups (engineer at deck height 0, others on the ground)
  const LU = [["engineer", 975, -0.85], ["tourist", 1120, 0], ["helper", 1120, 0.85]].map(([n, f, dx]) => { const C = makeEiffelCast(scene);
    C.tune.touristSpot = [LINE[0] + dx, LINE[2]]; C.tune.helperSpot = [LINE[0] + dx, LINE[2]]; return { n, f, dx, C }; });
  const marks = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), new THREE.MeshBasicMaterial({ color: "#ff2fb0", depthTest: false })); m.renderOrder = 9; scene.add(m); return m; });
  const vf = (i) => STILLS[Math.min(STILLS.length - 1, i)];
  const rig = (i) => { const [f, who, az, d, h, ly, fov] = vf(i), a = (az * Math.PI) / 180;
    if (who === "wide") return { pos: [6, 14, 62], look: [-4, 3, 20], fov };
    const p = who === "lineup" ? LINE : CC.where(who, f, ctx0) || [0, 0, 0];
    return { pos: [p[0] + Math.sin(a) * d, p[1] + h, p[2] + Math.cos(a) * d], look: [p[0], p[1] + ly, p[2]], fov }; };
  return { rig, lookAt: () => outdoorLook({ preset: "day", over: { relAz: 35, exposure: 1.05 } }),
    shadowFocus: (i) => rig(i).look, shadowRadius: (i) => (vf(i)[1] === "wide" ? 40 : 8), mbAt: () => 0,
    update(i, camera) { const [f, who] = vf(i), ctx = { cam: camera, groundAt };
      const t0 = performance.now(); CC.act(f, f / 30, ctx); const ms = performance.now() - t0;
      deck.position.y = TOWER.p3 + growAt(f) - 0.15;
      const n = tipN(f); dot.position.set(LUPE.pos[0] + n[0] * LUPE.R, LUPE.pos[1] + n[1] * LUPE.R, LUPE.pos[2] + 0.05);
      lever.rotation.x = DRAWER.leverTilt * drawerOpen(f); lid.rotation.y = lidTurn(f);
      { const T = CC.targets(ctx), c = T.crank, ax = CC.env.crankStand && T.crank; void ax;   // crank stand-in from the default axle
        const tn = CC.tune, A = tn.jarAxis, dd = [SPOT.kettle[0] - A[0], SPOT.kettle[1] - A[1]], L = Math.hypot(dd[0], dd[1]);
        const axl = [A[0] + (dd[0] / L) * (tn.lidR + tn.crankOut), tn.lidTopY + tn.crankH, A[1] + (dd[1] / L) * (tn.lidR + tn.crankOut)];
        crankPost.position.set(axl[0], (TY + axl[1]) / 2, axl[2]); crankPost.scale.y = axl[1] - TY;
        const v = [c[0] - axl[0], c[1] - axl[1], c[2] - axl[2]], vl = Math.hypot(...v); crankArm.position.set((c[0] + axl[0]) / 2, (c[1] + axl[1]) / 2, (c[2] + axl[2]) / 2); crankArm.scale.y = vl;
        crankArm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...v).normalize()); crankKnob.position.set(...c); }
      for (const L of LU) { if (who === "lineup") { L.C.act(L.f, L.f / 30, { cam: camera, groundAt: () => 0, deckY: () => 0, deckShift: () => [LINE[0] + L.dx - SPOT.engineer[0], LINE[2] - SPOT.engineer[1]] });
        for (const p of L.C.cast) if (p.name !== L.n) p.object.visible = false; if (L.n !== "engineer") for (const k of ["clipboard", "pencil", "pinch", "puffs"]) L.C.props[k].visible = false; if (L.n !== "tourist") L.C.props.pinwheel.visible = false; }
        else { for (const p of L.C.cast) p.object.visible = false; for (const o of Object.values(L.C.props)) o.visible = false; } }
      if (who === "lineup") for (const p of CC.cast) p.object.visible = false;
      marks.forEach((m) => (m.visible = false));
      console.log(`still ${i} f${f} ${who} act=${ms.toFixed(2)}ms reachErr=${JSON.stringify(Object.fromEntries(Object.entries(CC.reachErr).map(([k, v]) => [k, +v.toFixed(3)])))}`);
      for (const k in CC.reachErr) CC.reachErr[k] = 0;
    } };
}
