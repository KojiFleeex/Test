// copper_world.js - TEST story for copperworld.js (the whole HMS Alarm board). Frame f = still index (fixed cameras); each still
// samples the world at its own voice frame SF so the Alarm / old ship / Saintes show their state. Render:
//   cd templates/engine_v2 && bash run_seq.sh t_story.html out_copperworld 0 9 "story=copper_world"
import { buildCopperWorld } from "../copperworld.js";
import { outdoorLook } from "../outdoor.js";
import { PlanarReflection, planarMaterial, reflectFrame, noReflect, NOREFL } from "../reflect.js";
import { WATER_Y, SPOT, PILE, BOARD } from "./copper_layout.js";

export const frames = 11, fps = 30, preset = "day";
const [hx, hz] = SPOT.sailorHook, [bx, bz] = SPOT.bench;
// [name, pos, look, vFOV, shadow focus, shadow radius, voice frame]
const SH = [
  ["board", [0, 96, 152], [0, -6, 6], 40, [0, 0, 5], 100, 47],
  ["hook", [hx - 0.4, 0.35, hz + 0.6], [0.4, 2.6, 43.2], 95, [0, 0, 47], 16, 47],
  ["dock", [-22.5, 0.9, 41.2], [-31, -0.6, 32], 70, [-31, 0, 32], 18, 120],
  ["yard", [-51.5, 4.2, 55.5], [-57, 0.8, 37], 48, [-56, 0, 38], 16, 330],
  ["fouling", [-4.5, WATER_Y + 0.35, 28.2], [5.5, -0.1, 21.5], 50, [3, 0, 23], 14, 700],
  ["voyage", [-8, 5.5, 31], [24, 1.5, 17], 55, [8, 0, 22], 24, 800],
  ["beach", [40.2, 0.8, 47.4], [44.5, 1.5, 40], 80, [44, 0, 41], 14, 950],
  ["fleet", [4, 26, 6], [2, -2, -27], 58, [2, 0, -27], 30, 1550],
  ["saintes", [36, 18, 2], [46, -1, -28], 50, [45, 0, -28], 28, 1690],
  ["soap", [104, 6, 56], [76, -11, 20], 50, [72, BOARD.tableY, 26], 50, 1900],
  ["beachWide", [58, 10, 60], [43, 0, 40], 50, [44, 0, 42], 22, 950],
];

export async function build({ scene, look, camera, renderer, w, h }) {
  const t0 = performance.now();
  const W = buildCopperWorld(scene, look, { renderer, w, h });
  console.log("[copperworld] build ms", Math.round(performance.now() - t0));
  globalThis.__CW = W;
  { // probe: contract points (printed once into the render log)
    const v = (o) => { o.updateWorldMatrix(true, false); const p = o.getWorldPosition(o.position.clone()); return [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)]; };
    for (const f of [0, 47, 120, 800, 860, 950, 1930]) { W.update(f, f / 30); const A = W.alarmAt(f); console.log("[probe] f", f, "mode", A.mode, "pos", A.pos.map((x) => +x.toFixed(2)).join(","), "bolt", v(W.alarm.userData.boltSpot).join(",")); }
    W.update(950, 950 / 30); const bb = new (W.alarm.position.constructor)(); const box = new (await import("three")).Box3().setFromObject(W.alarm.children[0]); console.log("[probe] beach hull box", box.min.toArray().map((x) => x.toFixed(2)).join(","), box.max.toArray().map((x) => x.toFixed(2)).join(","));
  }
  camera.layers.enable(NOREFL); noReflect(W.water);
  const RF = new PlanarReflection(renderer, scene, { y: WATER_Y, w, h, res: 0.5 });
  planarMaterial(W.water.material, RF, { strength: 0.65, f0: 0.05, fmax: 0.55, distort: 0.05, tint: "#e2f4ff", key: "rfCu" });
  const S = (f) => SH[Math.max(0, Math.min(SH.length - 1, Math.round(f)))];
  const rig = (f) => { const s = S(f); return { pos: s[1], look: s[2], fov: s[3], roll: 0 }; };
  return {
    rig,
    lookAt: () => outdoorLook({ preset: "day", over: { sunAz: 120, sunEl: 32, sunI: 4.4, exposure: 1.12, shadowSoft: 4, ao: { radius: 1.2, intensity: 2.6 } } }),
    shadowFocus: (f) => S(f)[4], shadowRadius: (f) => S(f)[5],
    dofAt: () => ({ focus: 10, range: 6, bokeh: 0 }), mbAt: () => 0,
    afterLook: (f, cam) => { W.od.fitShadow(look, S(f)[5]); reflectFrame(renderer, [RF], cam); },
    update(f, cam) {
      const s = S(f), sf = s[6], d = Math.hypot(s[1][0] - s[2][0], s[1][1] - s[2][1], s[1][2] - s[2][2]);
      W.od.update(f, cam, d, s[3] > 80 ? 0.05 : 25);
      W.update(sf, sf / 30, cam);
    },
  };
}
