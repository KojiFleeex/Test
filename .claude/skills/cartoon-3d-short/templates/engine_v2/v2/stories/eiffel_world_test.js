// eiffel_world_test.js - TEST story for eiffelworld.js. Frame f = still index (fixed cameras); each still samples the world at
// its own voice frame SF. Uses the real tower (eiffeltower.js) when present. Render:
//   cd templates/engine_v2 && bash run_seq.sh t_story.html out_eiffelworld 0 10 "story=eiffel_world_test"
import { buildEiffelWorld } from "../eiffelworld.js";
import { buildEiffelTower } from "../eiffeltower.js";
import { outdoorLook } from "../outdoor.js";
import { PlanarReflection, planarMaterial, reflectFrame, noReflect, NOREFL } from "../reflect.js";
import { SNOW } from "../snow.js";
import { SEINE, SPOT, BOARD, LUPE, bendAt, growAt, tipN } from "./eiffel_layout.js";

export const frames = 13, fps = 30, preset = "day";
const [fx, fz] = SPOT.frame, [jx, jz] = SPOT.coaster;
const RIVX = fx - 2.25 + 0.24 + 3.35 - 0.12;            // rivet x at k = 0 (demo frame geometry)
// [name, pos, look, vFOV, shadow focus, shadow radius, voice frame, snow]
const SH = [
  ["overview", [22, 125, 190], [16, -8, 8], 40, [12, 0, 4], 110, 99, 0],
  ["quayKnee", [-1.9, 1.4, 43.6], [1.2, 15, -2], 84, [0, 0, 20], 30, 200, 0],
  ["drawerHalf", [0, 15.5, 74.3], [0, -5.4, 47.5], 42, [0, -5, 46], 16, 250, 0],
  ["drawerTop", [0, 29, 48.0], [0, -5.4, 47.5], 42, [0, -5, 47], 12, 292, 0],
  ["rivetBefore", [RIVX + 0.12, 1.5, fz + 3.0], [RIVX + 0.12, 1.37, fz], 24, [fx, 1, fz], 5, 490, 0],
  ["rivetAfter", [RIVX + 0.12, 1.5, fz + 3.0], [RIVX + 0.12, 1.37, fz], 24, [fx, 1, fz], 5, 530, 0],
  ["jar", [80, -11.5, 30], [55, -8, 7], 88, [62, BOARD.tableY, 10], 30, 600, 0],
  ["lidMacro", [jx, -2.4, jz + 13.2], [jx, -3.9, jz + 3.9], 44, [jx, -3, jz], 8, 650, 0],
  ["lupeHook", [5, 36.5, 9], [1, 37.5, 0], 46, [3, 36, 0], 10, 84, 0],
  ["snow", [0, 70, 105], [0, 3, 2], 44, [0, 0, 2], 80, 1030, 1],
  ["reveal", [100, -6, 22], [43.2, 12.5, 27], 98, [20, 0, 6], 100, 1150, 0],
  ["kettlePour", [86, 1, 33], [67, -7, 8], 50, [68, BOARD.tableY, 8], 20, 600, 0],
  ["crankFromLid", [65.5, 0.2, 19.8], [61, -2.4, 12.6], 46, [62, -6, 11], 12, 600, 0],
];

export async function build({ scene, look, camera, renderer, w, h }) {
  const W = buildEiffelWorld(scene, look, { renderer, w, h });
  globalThis.__EW = W;
  const T = buildEiffelTower(scene, { look });
  // perf probe: update cost
  { const t0 = performance.now(); for (let f = 200; f < 260; f++) W.update(f, f / 30); console.log("[probe] update ms/frame", ((performance.now() - t0) / 60).toFixed(2));
    W.update(0, 0); console.log("[probe] lever", W.drawer.lever().toArray().map((v) => v.toFixed(2)).join(","), "crank", W.kettle.crank().toArray().map((v) => v.toFixed(2)).join(","),
      "lid", W.jar.lidPos().toArray().map((v) => v.toFixed(2)).join(","), "lupe", W.lupe.center().toArray().map((v) => v.toFixed(2)).join(","), "sand", W.drawer.center().toArray().map((v) => v.toFixed(2)).join(","));
    W.update(650, 650 / 30); console.log("[probe] spout", W.kettle.spoutTip().toArray().map((v) => v.toFixed(2)).join(","), "h(0,27)", W.heightAt(0, 27), "h(10,27)", W.heightAt(10, 27), "h(60,10)", W.heightAt(60, 10), "lidTop", W.heightAt(64, 10).toFixed(2), "cork", W.heightAt(64, 15).toFixed(2), "crank", W.kettle.crank().toArray().map((v) => v.toFixed(2)).join(","), "lidPos", W.jar.lidPos().toArray().map((v) => v.toFixed(2)).join(",")); }
  camera.layers.enable(NOREFL); noReflect(W.water);
  const RF = new PlanarReflection(renderer, scene, { y: SEINE.y, w, h, res: 0.5 });
  planarMaterial(W.water.material, RF, { strength: 0.7, f0: 0.06, fmax: 0.6, distort: 0.04, tint: "#e8f6ff", key: "rfEf" });
  const S = (f) => SH[Math.max(0, Math.min(SH.length - 1, Math.round(f)))];
  return {
    rig: (f) => { const s = S(f); return { pos: s[1], look: s[2], fov: s[3], roll: 0 }; },
    lookAt: () => outdoorLook({ preset: "day", over: { sunAz: 295, sunEl: 38, sunI: 4.4, exposure: 1.1, shadowSoft: 4, ao: { radius: 1.2, intensity: 2.4 } } }),
    shadowFocus: (f) => S(f)[4], shadowRadius: (f) => S(f)[5],
    dofAt: () => ({ focus: 10, range: 6, bokeh: 0 }), mbAt: () => 0,
    afterLook: (f, cam) => { W.od.fitShadow(look, S(f)[5]); reflectFrame(renderer, [RF], cam); },
    update(f, cam) {
      look.p.relAz = undefined;            // world-fixed sun (contract: sunAz 295 = left-front), not camera-relative
      const s = S(f), sf = s[6], d = Math.hypot(s[1][0] - s[2][0], s[1][1] - s[2][1], s[1][2] - s[2][2]);
      W.od.update(f, cam, d, s[3] > 80 ? 0.05 : 25);
      SNOW.value = s[7];
      W.update(sf, sf / 30, cam);
      T.set({ bend: bendAt(sf), grow: growAt(sf), time: sf / 30 });
    },
  };
}
