// ice_fx.js - look-dev bench for icefx.js (ice hero effects + story props). One still per frame index (see TESTS).
// node stills.cjs _run_t_story.html out_icefx 0,1,2,... 540 960 "story=ice_fx"
import * as THREE from "three";
import * as P from "../props.js";
import { makeIceFX } from "../icefx.js";
import { stick } from "../stick3d.js";
import { outdoorLook } from "../outdoor.js";
import { woodTexture } from "../tabletop.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const HB = [0, 0, 0], CR = [7, 0, 0];
// [name, cam pos, look, fov, voice frame, extra]
const TESTS = [
  ["heroClose", [2.9, 1.5, 5.4], [0.3, 1.4, 0], 45, 20],
  ["heroWide", [-1.2, 1.3, 9.5], [-0.4, 1.3, 0], 50, 40],
  ["melt50", [2.6, 1.9, 6.2], [0, 0.6, 0], 45, 590, { melt: 0.5 }],
  ["drop", [3.3, 2.35, 1.9], [1.68, 2.45, 0.47], 35, 30],
  ["slide", [7, 1.4, 5.4], [7, 0.9, 0], 45, 1032],
  ["lastBlock", [7, 1.4, 5.4], [7, 0.9, 0], 45, 1046],
  ["pour", [7, 1.6, 6.0], [7, 1.2, 0], 45, 1077],
  ["close", [7, 1.4, 5.4], [7, 0.9, 0], 45, 1094],
  ["crateHeat", [7, 1.6, 7.2], [7, 1.1, 0], 50, 1112],
  ["bareHeat", [3.4, 2.1, 7.4], [0.3, 1.4, 0], 50, 915, { wet: 0.7 }],
  ["newspaper", [-7, 1.4, 3.9], [-7, 1.3, 0.5], 45, 360],
  ["rotFruit", [12, 1.3, 1.7], [12, 0.4, 0], 45, 765],
  ["crownCoins", [-10.0, 1.0, 2.6], [-10.0, 0.55, 0.4], 40, 1760],
  ["lineup", [20.9, 1.7, 11.5], [20.9, 0.7, 0], 50, 60],
  ["cooler", [7, 1.3, 4.2], [7, 0.5, 0], 45, 947],
  ["morph", [7, 1.4, 5.4], [7, 0.9, 0], 45, 997],
  ["frontFold", [7, 1.4, 5.4], [7, 0.9, 0], 45, 1008],
  ["scarf", [-1.2, 1.3, 9.5], [-0.4, 1.3, 0], 50, 1886],
  ["scarfOut", [-1.2, 1.3, 9.5], [-0.4, 1.3, 0], 50, 1901],
  ["purseTag", [23.0, 1.3, 2.6], [23.0, 0.5, 0.2], 45, 0],
  ["sawMacro", [7.7, 1.25, 2.0], [7.2, 1.05, 0.4], 45, 1104],
];
export const frames = TESTS.length, fps = 30, preset = "day";

export async function build({ scene, overlay, renderer }) {
  // sunny dock over water
  const water = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: "#2f8fa0", roughness: 0.08, metalness: 0.2 }));
  water.rotation.x = -Math.PI / 2; water.position.y = -0.55; water.receiveShadow = true; scene.add(water);
  const sand = new THREE.Mesh(new THREE.CircleGeometry(60, 48), P.M("#e8d6a8", 0.95)); sand.rotation.x = -Math.PI / 2; sand.position.set(0, -0.5, -70); scene.add(sand);
  const wt = woodTexture(1); wt.repeat.set(1, 0.2);
  const dock = new THREE.Group(); scene.add(dock); const r = P.rng(3);
  for (let z = -4; z <= 5; z += 0.42) { const m = new THREE.Mesh(P.rbox(40, 0.14, 0.4, 0.03), new THREE.MeshStandardMaterial({ map: wt, color: P.tint("#d9b08a", r, 0.08), roughness: 0.75 })); m.position.set(8, -0.07, z); dock.add(m); }
  for (let x = -10; x <= 26; x += 4) for (const z of [-4, 5]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 2, 10), P.M("#6a4a30", 0.85)); p.position.set(x, -0.6, z); dock.add(p); }
  P.shadowAll(dock);
  const tudor = stick({ accent: "#1f2f5a", hat: "top", seed: 1, baseCol: "#2a8a8a" }); tudor.position.set(-2.6, 0, 1.3); tudor.rotation.y = 0.5; scene.add(tudor);

  const FX = makeIceFX(scene, overlay, { renderer });
  FX.heroBlock.position.set(...HB); FX.crate.position.set(...CR);
  const paperHome = V(-7, 0.75, 0.5); FX.newspaper.position.copy(paperHome);
  FX.fruit.position.set(12, 0, 0); FX.fruit.rotation.y = -0.2;
  FX.crown.position.set(-9.55, 0.55, 0.4); const ped = FX.iceBlock(0.6); ped.position.set(-9.55, 0, 0.4); scene.add(ped);
  FX.coinStack.position.set(-10.35, 0, 0.6);
  FX.qmark.position.set(18.6, 0, 0); FX.snowSign.position.set(19.9, 0, 0); FX.calendar.position.set(21.3, 0, 0); FX.calendar.rotation.y = -0.15;
  FX.tag.position.set(22.6, 1.0, 0.2); FX.coinPurse.position.set(23.2, 0, 0.3);
  const s1 = FX.sign("BOSTON · 1806"); s1.position.set(-4.2, 0, -2.2); s1.rotation.y = 0.3; scene.add(s1);
  const s2 = FX.sign("180 TONS", { posts: 1, paint: "#f2c14e" }); s2.position.set(4.2, 0, -2.6); scene.add(s2);
  const s3 = FX.sign("FREE", { w: 1.0, h: 0.5, posts: 1, postH: 0.4 }); s3.position.set(9.4, 0, -0.4); s3.rotation.y = -0.4; scene.add(s3);
  const smalls = [0.7, 0.85, 0.6].map((s, i) => { const b = FX.iceBlock(s); b.position.set(14.8 + i * 0.95, 0, 0.4 * i); b.rotation.y = i * 0.4; scene.add(b); return b; });

  const rig = (f) => { const T = TESTS[f] || TESTS[0]; return { pos: T[1], look: T[2], fov: T[3] }; };
  return {
    rig,
    lookAt: () => outdoorLook({ preset: "day", over: { relAz: 40, sunEl: 38, exposure: 1.05 } }),
    shadowFocus: (f) => (TESTS[f] || TESTS[0])[2], shadowRadius: () => 9, mbAt: () => 0,
    update(f, camera) {
      const T = TESTS[f] || TESTS[0], vf = T[4], ex = T[5] || {};
      FX.heroBlock.userData.setMelt(ex.melt || 0); FX.heroBlock.userData.setWet(ex.wet || 0);
      FX.update(vf, camera);
      FX.heat.set(vf);
      FX.crateAt(vf);
      FX.shaving.userData.set(vf);
      FX.newspaper.userData.set(vf, { open: 340, home: paperHome });
      FX.fruit.userData.set(vf);
      FX.crown.userData.set(vf, 1735); FX.coinStack.userData.set(0.8);
      // line-up: each prop at its own telling moment
      if (T[0] === "lineup" || T[0] === "purseTag") { FX.qmark.userData.set(820, 790); FX.snowSign.userData.set(866, 862); FX.calendar.userData.set(1545, 1530, 1570); FX.tag.userData.set(625, 610); FX.coinPurse.userData.set(T[0] === "lineup" ? 612 : 606, 590); }
      else { FX.qmark.userData.set(820, 790); FX.snowSign.userData.set(800, 862); FX.calendar.userData.set(1500); FX.tag.userData.set(625, 610); FX.coinPurse.userData.set(640, 590); }
      s1.userData.set(vf, -100); s2.userData.set(vf, -100); s3.userData.set(vf, -100);
    },
  };
}
