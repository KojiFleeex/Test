// eiffel_tower_test.js - TEST story for eiffeltower.js (fixed cameras, one tower state per still). Render:
//   cd templates/engine_v2 && bash run_seq.sh t_story.html out_eiffeltower 0 7 "story=eiffel_tower_test"
// 0 front 3/4 low (full tower) · 1 hook framing (top platform) · 2 bend [1.3,0] grow .35 front · 3 heat+sun+shade front ·
// 4 strut=1 bend [1.3,0] front · 5 = 0 (thumbnail card) · 6 mid close (arch + platform 1) · 7 hook framing with strut + bend
// 8 front-left (sun side, lit lattice colour check)
import * as THREE from "three";
import { buildEiffelTower } from "../eiffeltower.js";
import { outdoorLook } from "../outdoor.js";
import { TOWER, SPOT } from "./eiffel_layout.js";

export const frames = 9, fps = 30, preset = "day";
const TZ = TOWER.z;
// [pos, look, vFOV, state]
const FRONT = [[0, 19.5, 78], [0, 19.5, TZ], 40];
const SH = [
  [[30, 5, 62], [0, 19.5, TZ], 40, {}],
  [[5, 36.5, 9], [1, 37.5, 0], 46, {}],
  [...FRONT, { bend: [1.3, 0], grow: 0.35 }],
  [...FRONT, { heat: 1, sun: 1, shade: 1, time: 1.2 }],
  [...FRONT, { strut: 1, bend: [1.3, 0] }],
  [[30, 5, 62], [0, 19.5, TZ], 40, {}],
  [[17, 4, 24], [0, 6.5, TZ], 50, {}],
  [[5, 36.5, 9], [1, 37.5, 0], 46, { strut: 1, bend: [1.3, 0], grow: 0.2, heat: 1, sun: 1, shade: 1 }],
  [[-38, 9, 30], [0, 15, TZ], 44, {}],
];

export async function build({ scene, look }) {
  // simple ground: pale gravel lawn at y = 0 + far grass
  const ground = new THREE.Mesh(new THREE.CircleGeometry(400, 64), new THREE.MeshStandardMaterial({ color: "#a9b483", roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: "#d9ccae", roughness: 0.95 }));
  pad.rotation.x = -Math.PI / 2; pad.position.set(TOWER.x, 0.01, TZ); pad.receiveShadow = true; scene.add(pad);
  scene.add(new THREE.HemisphereLight("#fff4e4", "#a4b070", 1.25));
  // stand-in engineer (1.8 tall cylinder) at SPOT.engineer, read as tower-relative AND as world, to check the cabin never hides it
  const eng = (x, z, c) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 1.8, 16), new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 })); m.position.set(x, TOWER.p3 + 0.9, z); m.castShadow = true; scene.add(m); return m; };
  const engRel = eng(TOWER.x + SPOT.engineer[0], TZ + SPOT.engineer[1], "#d23a2b");

  const t0 = performance.now();
  const T = buildEiffelTower(scene, { look });
  console.log("[eiffeltower] build ms", Math.round(performance.now() - t0), JSON.stringify(T.stats()));
  // T.set timing (bend changes every call = worst case)
  { const n = 60, a = performance.now(); for (let i = 0; i < n; i++) T.set({ bend: [1.3 * Math.sin(i * 0.3), 0.4 * Math.cos(i * 0.2)], grow: 0.35 * (i / n), heat: 0.5, sun: 1, shade: 1, strut: i % 2 }); console.log("[eiffeltower] T.set ms (bend changing, strut toggling)", ((performance.now() - a) / n).toFixed(3));
    const b = performance.now(); for (let i = 0; i < n; i++) T.set({ bend: [1, 0], grow: 0.2, heat: i / n }); console.log("[eiffeltower] T.set ms (cached)", ((performance.now() - b) / n).toFixed(4)); }
  T.set({});
  globalThis.__T = T;
  const S = (f) => SH[Math.max(0, Math.min(SH.length - 1, Math.round(f)))];
  return {
    rig: (f) => { const s = S(f); return { pos: s[0], look: s[1], fov: s[2], roll: 0 }; },
    lookAt: () => outdoorLook({ preset: "day", over: { sunAz: 225, sunEl: 38, sunI: 4.4, exposure: 1.1, shadowSoft: 3, ao: { radius: 0.8, intensity: 2.2 } } }),
    shadowFocus: (f) => (f === 1 || f === 7 ? [0, 34, TZ] : [0, 16, TZ]), shadowRadius: (f) => (f === 1 || f === 7 ? 8 : 30),
    dofAt: () => ({ focus: 10, range: 6, bokeh: 0 }), mbAt: () => 0,
    update(f, cam) {
      look.p.relAz = undefined;            // world-fixed sun: left-behind (-x, -z)
      const st = S(f)[3];
      T.set({ bend: [0, 0], grow: 0, heat: 0, sun: 0, shade: 0, strut: 0, ...st });
      if (Math.round(f) === 1 || Math.round(f) === 7) { engRel.position.y = T.deckY() + 0.9; }
      const p = S(f);
      const d = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1], p[0][2] - p[1][2]);
      cam.near = Math.max(0.05, d * 0.01); cam.far = 3000; cam.updateProjectionMatrix();
      if (f === 4 || f === 2) { const L = T.edge(-1), R = T.edge(1); const len = (a) => a.reduce((s, p, i) => s + (i ? p.distanceTo(a[i - 1]) : 0), 0);
        console.log("[eiffeltower] f", f, "tip", T.tip().toArray().map((v) => v.toFixed(2)).join(","), "deckY", T.deckY().toFixed(3), "edge L/R", len(L).toFixed(3), len(R).toFixed(3)); }
    },
  };
}
